from __future__ import annotations

import hashlib
import hmac
import os
import secrets
import sqlite3
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Cookie, Depends, HTTPException, Request, Response

from db import database, now
from schemas import LoginInput, SignupInput


router = APIRouter(prefix="/api/auth")
COOKIE_NAME = "supply_bridge_session"
SESSION_DAYS = 7


def simulated_coordinates(seed: str) -> tuple[float, float]:
    """Create stable pilot coordinates around Lagos without calling a geocoding service."""
    digest = hashlib.sha256(seed.strip().lower().encode()).digest()
    latitude_offset = (int.from_bytes(digest[:2], "big") / 65535 - 0.5) * 0.22
    longitude_offset = (int.from_bytes(digest[2:4], "big") / 65535 - 0.5) * 0.28
    return round(6.5244 + latitude_offset, 5), round(3.3792 + longitude_offset, 5)


def password_hash(password: str) -> str:
    salt = secrets.token_bytes(16)
    digest = hashlib.scrypt(password.encode(), salt=salt, n=16384, r=8, p=1)
    return f"{salt.hex()}:{digest.hex()}"


def password_matches(password: str, stored: str) -> bool:
    try:
        salt_hex, digest_hex = stored.split(":", 1)
        digest = hashlib.scrypt(password.encode(), salt=bytes.fromhex(salt_hex), n=16384, r=8, p=1)
        return hmac.compare_digest(digest, bytes.fromhex(digest_hex))
    except (ValueError, TypeError):
        return False


def issue_session(response: Response, request: Request, user_id: int) -> None:
    token = secrets.token_urlsafe(32)
    token_hash = hashlib.sha256(token.encode()).hexdigest()
    expires = datetime.now(timezone.utc) + timedelta(days=SESSION_DAYS)
    with database(True) as connection:
        connection.execute(
            "INSERT INTO sessions(token_hash,user_id,expires_at) VALUES (?,?,?)",
            (token_hash, user_id, expires.isoformat()),
        )
    response.set_cookie(
        COOKIE_NAME,
        token,
        max_age=SESSION_DAYS * 86400,
        httponly=True,
        samesite="strict",
        secure=request.headers.get("x-forwarded-proto", request.url.scheme) == "https",
        path="/",
    )


def current_user(token: str | None = Cookie(default=None, alias=COOKIE_NAME)) -> dict:
    if not token:
        raise HTTPException(401, "Sign in required")
    token_hash = hashlib.sha256(token.encode()).hexdigest()
    with database() as connection:
        row = connection.execute(
            """SELECT u.id,u.name,u.email,u.organization_id,o.name organization_name,
                      o.role organization_type,o.verified,o.location
               FROM sessions s JOIN users u ON u.id=s.user_id
               JOIN organizations o ON o.id=u.organization_id
               WHERE s.token_hash=? AND s.expires_at>?""",
            (token_hash, now()),
        ).fetchone()
    if row is None:
        raise HTTPException(401, "Session expired; sign in again")
    return dict(row)


def require_organization(user: dict, organization_id: int) -> None:
    if user["organization_id"] != organization_id:
        raise HTTPException(403, "This record belongs to another organization")


@router.post("/signup")
def signup(payload: SignupInput, request: Request, response: Response):
    email = payload.email.strip().lower()
    # Local demo organizations can operate immediately. Live enrollment requires license checks.
    verified = 1 if os.getenv("SUPPLY_BRIDGE_DEMO", "1") == "1" else 0
    try:
        with database(True) as connection:
            address = payload.address.strip()
            latitude, longitude = simulated_coordinates(address)
            organization = connection.execute(
                """INSERT INTO organizations(name,role,verified,location,address,latitude,longitude)
                   VALUES (?,?,?,?,?,?,?)""",
                (payload.organization_name.strip(), payload.organization_type, verified, payload.location.strip(),
                 address, latitude, longitude),
            )
            user = connection.execute(
                "INSERT INTO users(name,email,password_hash,organization_id,created_at) VALUES (?,?,?,?,?)",
                (payload.name.strip(), email, password_hash(payload.password), organization.lastrowid, now()),
            )
            user_id = user.lastrowid
    except sqlite3.IntegrityError as error:
        raise HTTPException(409, "An account with this email already exists") from error
    issue_session(response, request, user_id)
    return {"ok": True}


@router.post("/login")
def login(payload: LoginInput, request: Request, response: Response):
    with database() as connection:
        row = connection.execute("SELECT * FROM users WHERE email=?", (payload.email.strip().lower(),)).fetchone()
    if row is None or not password_matches(payload.password, row["password_hash"]):
        raise HTTPException(401, "Invalid email or password")
    issue_session(response, request, row["id"])
    return {"ok": True}


@router.post("/logout")
def logout(response: Response, token: str | None = Cookie(default=None, alias=COOKIE_NAME)):
    if token:
        with database(True) as connection:
            connection.execute("DELETE FROM sessions WHERE token_hash=?", (hashlib.sha256(token.encode()).hexdigest(),))
    response.delete_cookie(COOKIE_NAME, path="/")
    return {"ok": True}


@router.get("/me")
def me(user: dict = Depends(current_user)):
    return user
