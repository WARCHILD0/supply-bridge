from __future__ import annotations

import os
import sqlite3
from contextlib import contextmanager
from datetime import date, datetime, timedelta, timezone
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


def seed_network(connection: sqlite3.Connection) -> None:
    """Create a varied, deterministic network so matching can be explored immediately."""
    if connection.execute("SELECT COUNT(*) FROM organizations WHERE name LIKE 'Network %'").fetchone()[0]:
        return

    facility_types = [
        "General Hospital", "Community Clinic", "Specialist Centre", "Maternity Hospital",
        "Primary Care Clinic", "Medical Laboratory", "Dialysis Centre", "Children's Hospital",
        "Teaching Hospital", "Diagnostic Centre", "Surgical Centre", "Family Health Clinic",
        "Trauma Centre", "Orthopedic Clinic", "Eye Care Centre", "Rehabilitation Centre",
        "Oncology Centre", "Cardiac Centre", "Women's Health Centre", "Community Pharmacy",
    ]
    districts = ["Ikeja", "Yaba", "Surulere", "Lekki", "Ajah", "Maryland", "Gbagada", "Agege", "Apapa", "Victoria Island"]
    unit_prices = {1: 16.5, 2: 9.0, 3: 24.0, 4: 28.0, 5: 11.5, 6: 18.0}
    today = date.today()

    for index in range(100):
        number = index + 1
        district = districts[index % len(districts)]
        facility_type = facility_types[index % len(facility_types)]
        role = "supplier" if index % 10 == 9 else "facility"
        name = f"Network {district} {('Supply Hub' if role == 'supplier' else facility_type)} {number:02d}"
        latitude = round(6.5244 + (((index * 37) % 180) - 90) / 1000, 5)
        longitude = round(3.3792 + (((index * 53) % 220) - 110) / 1000, 5)
        organization = connection.execute(
            """INSERT INTO organizations(name,role,verified,location,address,latitude,longitude)
               VALUES (?,?,?,?,?,?,?)""",
            (name, role, 1, "Lagos", f"{number * 3} Care Way, {district}, Lagos", latitude, longitude),
        )
        organization_id = organization.lastrowid

        # Most organizations list two stock lines; each product appears across the network.
        if index % 5 != 4:
            for position, product_id in enumerate(((index % 6) + 1, ((index + 2) % 6) + 1)):
                quantity = 30 + ((index * 17 + position * 11) % 170)
                expiry = None if product_id in (3, 4) else (today + timedelta(days=45 + ((index * 13) % 390))).isoformat()
                connection.execute(
                    """INSERT INTO inventory(organization_id,product_id,batch,quantity,expiry,unit_price,label_code,created_at)
                       VALUES (?,?,?,?,?,?,?,?)""",
                    (organization_id, product_id, f"NW-{number:03d}-{position + 1}", quantity, expiry,
                     unit_prices[product_id], f"SB-NET-{number:03d}-{position + 1}", now()),
                )

        # A separate group keeps open needs in the network so Finder and Requests are populated.
        if index % 3 == 0 or index % 7 == 0:
            product_id = ((index + 1) % 6) + 1
            connection.execute(
                """INSERT INTO requests(organization_id,product_id,quantity,needed_by,created_at)
                   VALUES (?,?,?,?,?)""",
                (organization_id, product_id, 20 + ((index * 9) % 90),
                 (today + timedelta(days=4 + (index % 18))).isoformat(), now()),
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
            CREATE TABLE IF NOT EXISTS escrow_payments (
                id INTEGER PRIMARY KEY,
                transfer_id INTEGER NOT NULL UNIQUE REFERENCES transfers(id) ON DELETE CASCADE,
                payer_id INTEGER NOT NULL REFERENCES organizations(id),
                payee_id INTEGER NOT NULL REFERENCES organizations(id),
                amount REAL NOT NULL CHECK(amount >= 0),
                status TEXT NOT NULL DEFAULT 'awaiting_funding',
                funded_at TEXT, released_at TEXT, created_at TEXT NOT NULL
            );
            CREATE TABLE IF NOT EXISTS contact_messages (
                id INTEGER PRIMARY KEY,
                name TEXT NOT NULL,
                email TEXT NOT NULL,
                organization TEXT,
                topic TEXT NOT NULL,
                message TEXT NOT NULL,
                status TEXT NOT NULL DEFAULT 'new',
                created_at TEXT NOT NULL
            );
            CREATE INDEX IF NOT EXISTS contact_messages_email_created_idx
                ON contact_messages(email, created_at);
        """)
        organization_columns = {row["name"] for row in connection.execute("PRAGMA table_info(organizations)")}
        if "address" not in organization_columns:
            connection.execute("ALTER TABLE organizations ADD COLUMN address TEXT NOT NULL DEFAULT ''")
        if "latitude" not in organization_columns:
            connection.execute("ALTER TABLE organizations ADD COLUMN latitude REAL")
        if "longitude" not in organization_columns:
            connection.execute("ALTER TABLE organizations ADD COLUMN longitude REAL")
        connection.execute("""
            INSERT INTO escrow_payments(transfer_id,payer_id,payee_id,amount,status,created_at)
            SELECT t.id, r.organization_id, i.organization_id, t.quantity * t.unit_price,
                   CASE WHEN t.status='received' THEN 'released'
                        WHEN t.status='dispatched' THEN 'funded'
                        ELSE 'awaiting_funding' END,
                   t.created_at
            FROM transfers t JOIN requests r ON r.id=t.request_id JOIN inventory i ON i.id=t.inventory_id
            WHERE NOT EXISTS (SELECT 1 FROM escrow_payments e WHERE e.transfer_id=t.id)
        """)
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
        if not connection.execute("SELECT COUNT(*) FROM organizations").fetchone()[0]:
            connection.executemany(
                """INSERT INTO organizations(id,name,role,verified,location,address,latitude,longitude)
                   VALUES (?,?,?,?,?,?,?,?)""",
                [(1,"Northside Hospital","facility",1,"Lagos","14 Marina Road, Lagos Island",6.4541,3.3947),
                 (2,"Central Medical Centre","facility",1,"Lagos","12 Allen Avenue, Ikeja",6.6018,3.3515),
                 (3,"Harbour Pharmacy","facility",1,"Lagos","8 Admiralty Way, Lekki",6.4380,3.4725),
                 (4,"Medline Supplier","supplier",1,"Lagos","27 Apapa-Oshodi Expressway, Ilupeju",6.5569,3.3668)],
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
        seed_network(connection)
