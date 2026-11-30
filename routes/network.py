from fastapi import APIRouter
from db import database, rows

router = APIRouter()

@router.get("/api/state")
def state():
    with database() as connection:
        organizations = rows(connection, "SELECT * FROM organizations ORDER BY id")
        products = rows(connection, "SELECT * FROM products ORDER BY category, name")
        inventory = rows(connection, """
            SELECT i.*, p.name product_name, p.category, p.unit, p.code product_code,
                   p.storage, o.name organization_name
            FROM inventory i JOIN products p ON p.id=i.product_id
            JOIN organizations o ON o.id=i.organization_id ORDER BY i.id DESC
        """)
        requests = rows(connection, """
            SELECT r.*, p.name product_name, p.category, p.unit, o.name organization_name,
                   (r.quantity-r.fulfilled-COALESCE((SELECT SUM(t.quantity) FROM transfers t
                     WHERE t.request_id=r.id AND t.status IN ('offered','dispatched')),0)
                    -COALESCE((SELECT SUM(a.quantity) FROM orders a
                     WHERE a.request_id=r.id AND a.status='placed'),0)) available_need
            FROM requests r JOIN products p ON p.id=r.product_id
            JOIN organizations o ON o.id=r.organization_id ORDER BY r.id DESC
        """)
        transfers = rows(connection, """
            SELECT t.*, r.organization_id requester_id, receiver.name receiver_name,
                   i.organization_id sender_id, sender.name sender_name, i.batch, i.expiry,
                   p.name product_name, p.unit FROM transfers t
            JOIN requests r ON r.id=t.request_id JOIN inventory i ON i.id=t.inventory_id
            JOIN organizations receiver ON receiver.id=r.organization_id
            JOIN organizations sender ON sender.id=i.organization_id
            JOIN products p ON p.id=i.product_id ORDER BY t.id DESC
        """)
        orders = rows(connection, """
            SELECT a.*, r.organization_id requester_id, buyer.name buyer_name,
                   supplier.name supplier_name, p.name product_name, p.unit
            FROM orders a JOIN requests r ON r.id=a.request_id
            JOIN organizations buyer ON buyer.id=r.organization_id
            JOIN organizations supplier ON supplier.id=a.supplier_id
            JOIN products p ON p.id=r.product_id ORDER BY a.id DESC
        """)
        events = rows(connection, "SELECT * FROM events ORDER BY id DESC LIMIT 40")
    return {
        "organizations": organizations, "products": products, "inventory": inventory,
        "requests": requests, "transfers": transfers, "orders": orders,
        "events": events,
        "data_label": "Inventory and transactions are illustrative demo records; hackathon data is not imported.",
    }
