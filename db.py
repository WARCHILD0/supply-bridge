from __future__ import annotations

import os
import sqlite3
from contextlib import contextmanager
from datetime import datetime, timezone
from pathlib import Path

from fastapi import HTTPException


ROOT = Path(__file__).resolve().parent
DB_PATH = Path(os.environ.get("SUPPLY_BRIDGE_DB", ROOT / "supply-bridge.db"))

def now() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


@contextmanager
def database(write: bool = False):
    connection = sqlite3.connect(DB_PATH, timeout=10)
    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA foreign_keys = ON")
    try:
        if write:
            connection.execute("BEGIN IMMEDIATE")
        yield connection
        if write:
            connection.commit()
    except Exception:
        if write:
            connection.rollback()
        raise
    finally:
        connection.close()


def rows(connection: sqlite3.Connection, query: str, params: tuple = ()) -> list[dict]:
    return [dict(row) for row in connection.execute(query, params).fetchall()]


def one(connection: sqlite3.Connection, query: str, params: tuple = ()) -> dict:
    found = connection.execute(query, params).fetchone()
    if found is None:
        raise HTTPException(404, "Record not found")
    return dict(found)


def actor(connection: sqlite3.Connection, facility_id: int, role: str = "facility") -> dict:
    facility = one(connection, "SELECT * FROM organizations WHERE id = ?", (facility_id,))
    if facility["role"] != role or not facility["verified"]:
        raise HTTPException(403, "Organization is not an approved participant")
    return facility


def event(connection: sqlite3.Connection, kind: str, reference_id: int, detail: str) -> None:
    connection.execute(
        "INSERT INTO events(kind, reference_id, detail, created_at) VALUES (?, ?, ?, ?)",
        (kind, reference_id, detail, now()),
    )


def initialize() -> None:
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    with database(True) as connection:
        connection.executescript("""
            CREATE TABLE IF NOT EXISTS organizations (
                id INTEGER PRIMARY KEY, name TEXT NOT NULL, role TEXT NOT NULL,
                verified INTEGER NOT NULL DEFAULT 0, location TEXT NOT NULL,
                address TEXT NOT NULL DEFAULT '', latitude REAL, longitude REAL
            );
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE,
                password_hash TEXT NOT NULL,
                organization_id INTEGER NOT NULL REFERENCES organizations(id),
                created_at TEXT NOT NULL
            );
            CREATE TABLE IF NOT EXISTS sessions (
                token_hash TEXT PRIMARY KEY,
                user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                expires_at TEXT NOT NULL
            );
            CREATE TABLE IF NOT EXISTS products (
                id INTEGER PRIMARY KEY, name TEXT NOT NULL, category TEXT NOT NULL,
                unit TEXT NOT NULL, code TEXT NOT NULL UNIQUE, storage TEXT NOT NULL
            );
            CREATE TABLE IF NOT EXISTS inventory (
                id INTEGER PRIMARY KEY, organization_id INTEGER NOT NULL REFERENCES organizations(id),
                product_id INTEGER NOT NULL REFERENCES products(id), batch TEXT NOT NULL,
                quantity INTEGER NOT NULL CHECK(quantity >= 0), reserved INTEGER NOT NULL DEFAULT 0 CHECK(reserved >= 0),
                expiry TEXT, unit_price REAL NOT NULL CHECK(unit_price >= 0), label_code TEXT NOT NULL UNIQUE,
                created_at TEXT NOT NULL, CHECK(reserved <= quantity)
            );
            CREATE TABLE IF NOT EXISTS requests (
                id INTEGER PRIMARY KEY, organization_id INTEGER NOT NULL REFERENCES organizations(id),
                product_id INTEGER NOT NULL REFERENCES products(id), quantity INTEGER NOT NULL CHECK(quantity > 0),
                fulfilled INTEGER NOT NULL DEFAULT 0, status TEXT NOT NULL DEFAULT 'open',
                needed_by TEXT NOT NULL, created_at TEXT NOT NULL, CHECK(fulfilled <= quantity)
            );
            CREATE TABLE IF NOT EXISTS transfers (
                id INTEGER PRIMARY KEY, request_id INTEGER NOT NULL REFERENCES requests(id),
                inventory_id INTEGER NOT NULL REFERENCES inventory(id), quantity INTEGER NOT NULL CHECK(quantity > 0),
                unit_price REAL NOT NULL CHECK(unit_price >= 0), status TEXT NOT NULL DEFAULT 'offered',
                label_code TEXT NOT NULL UNIQUE, created_at TEXT NOT NULL, dispatched_at TEXT, received_at TEXT
            );
            CREATE TABLE IF NOT EXISTS orders (
                id INTEGER PRIMARY KEY, request_id INTEGER NOT NULL REFERENCES requests(id),
                supplier_id INTEGER NOT NULL REFERENCES organizations(id), quantity INTEGER NOT NULL CHECK(quantity > 0),
                unit_price REAL NOT NULL CHECK(unit_price >= 0), status TEXT NOT NULL DEFAULT 'placed',
                label_code TEXT NOT NULL UNIQUE, created_at TEXT NOT NULL, received_at TEXT
            );
            CREATE TABLE IF NOT EXISTS events (
                id INTEGER PRIMARY KEY, kind TEXT NOT NULL, reference_id INTEGER NOT NULL,
                detail TEXT NOT NULL, created_at TEXT NOT NULL
            );
            CREATE TABLE IF NOT EXISTS referrals (
                id INTEGER PRIMARY KEY, request_id INTEGER NOT NULL REFERENCES requests(id),
                inventory_id INTEGER NOT NULL REFERENCES inventory(id),
                requester_id INTEGER NOT NULL REFERENCES organizations(id),
                holder_id INTEGER NOT NULL REFERENCES organizations(id),
                status TEXT NOT NULL DEFAULT 'requested', created_at TEXT NOT NULL,
                UNIQUE(request_id, inventory_id)
            );
        """)
        organization_columns = {row["name"] for row in connection.execute("PRAGMA table_info(organizations)")}
        if "address" not in organization_columns:
            connection.execute("ALTER TABLE organizations ADD COLUMN address TEXT NOT NULL DEFAULT ''")
        if "latitude" not in organization_columns:
            connection.execute("ALTER TABLE organizations ADD COLUMN latitude REAL")
        if "longitude" not in organization_columns:
            connection.execute("ALTER TABLE organizations ADD COLUMN longitude REAL")
        demo_locations = [
            ("14 Marina Road, Lagos Island", 6.4541, 3.3947, 1),
            ("12 Allen Avenue, Ikeja", 6.6018, 3.3515, 2),
            ("8 Admiralty Way, Lekki", 6.4380, 3.4725, 3),
            ("27 Apapa-Oshodi Expressway, Ilupeju", 6.5569, 3.3668, 4),
        ]
        connection.executemany(
            """UPDATE organizations SET address=?, latitude=?, longitude=?
               WHERE id=? AND (address='' OR latitude IS NULL OR longitude IS NULL)""",
            demo_locations,
        )
        if connection.execute("SELECT COUNT(*) FROM organizations").fetchone()[0]:
            return
        connection.executemany(
            """INSERT INTO organizations(id,name,role,verified,location,address,latitude,longitude)
               VALUES (?,?,?,?,?,?,?,?)""",
            [(1,"Northside Hospital","facility",1,"Lagos","14 Marina Road, Lagos Island",6.4541,3.3947),
             (2,"Central Medical Centre","facility",1,"Lagos","12 Allen Avenue, Ikeja",6.6018,3.3515),
             (3,"Harbour Pharmacy","facility",1,"Lagos","8 Admiralty Way, Lekki",6.4380,3.4725),
             (4,"Medline Demo Supplier","supplier",1,"Lagos","27 Apapa-Oshodi Expressway, Ilupeju",6.5569,3.3668)],
        )
        connection.executemany(
            "INSERT INTO products(id,name,category,unit,code,storage) VALUES (?,?,?,?,?,?)",
            [(1,"Surgical masks","Supply","box","SUP-MASK-50","Dry room"),
             (2,"Sterile gauze","Supply","pack","SUP-GAUZE-10","Dry room"),
             (3,"Bed linen","Supply","set","SUP-LINEN-01","Dry room"),
             (4,"Surgical scrubs","Supply","set","SUP-SCRUB-01","Dry room"),
             (5,"Paracetamol 500 mg","Medicine","pack","MED-PARA-500","Dry room"),
             (6,"Amoxicillin 500 mg","Medicine","pack","MED-AMOX-500","Dry room")],
        )
        connection.executemany(
            "INSERT INTO inventory(organization_id,product_id,batch,quantity,expiry,unit_price,label_code,created_at) VALUES (?,?,?,?,?,?,?,?)",
            [(2,1,"SM-2608",120,"2027-08-31",16.50,"SB-STK-0001",now()),
             (3,2,"GZ-2702",85,"2027-02-28",9.00,"SB-STK-0002",now()),
             (2,5,"PM-2706",70,"2027-06-30",11.50,"SB-STK-0003",now()),
             (1,3,"LN-2609",30,None,24.00,"SB-STK-0004",now())],
        )
        connection.execute(
            "INSERT INTO requests(organization_id,product_id,quantity,needed_by,created_at) VALUES (?,?,?,?,?)",
            (1,1,35,"2026-12-03",now()),
        )
