from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, HTTPException, status

from db import database, now
from schemas import ContactMessageInput


router = APIRouter()
MAX_MESSAGES_PER_HOUR = 3


@router.post("/api/contact", status_code=status.HTTP_201_CREATED)
def create_contact_message(payload: ContactMessageInput):
    # A hidden field absorbs basic automated submissions without storing them.
    if payload.website:
        return {"ok": True}

    name = payload.name.strip()
    email = payload.email.strip().lower()
    organization = payload.organization.strip() if payload.organization else None
    message = payload.message.strip()
    if len(name) < 2 or len(message) < 20:
        raise HTTPException(422, "Please provide your name and a complete message")

    cutoff = (datetime.now(timezone.utc) - timedelta(hours=1)).isoformat(timespec="seconds")
    with database(True) as connection:
        recent = connection.execute(
            "SELECT COUNT(*) FROM contact_messages WHERE email=? AND created_at>=?",
            (email, cutoff),
        ).fetchone()[0]
        if recent >= MAX_MESSAGES_PER_HOUR:
            raise HTTPException(429, "Too many messages. Please try again later")
        cursor = connection.execute(
            """INSERT INTO contact_messages(name,email,organization,topic,message,created_at)
               VALUES (?,?,?,?,?,?)""",
            (name, email, organization or None, payload.topic, message, now()),
        )
    return {"ok": True, "reference": f"SB-CON-{cursor.lastrowid:06d}"}
