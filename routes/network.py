from fastapi import APIRouter, Depends, HTTPException
from auth import current_user
from db import database, event, now, one, rows
from schemas import ReferralInput

router = APIRouter(dependencies=[Depends(current_user)])


@router.post("/api/referrals")
def request_referral(payload: ReferralInput, user: dict = Depends(current_user)):
    if user["organization_id"] != payload.actor_id:
        raise HTTPException(403, "This request belongs to another organization")
    with database(True) as connection:
        request = one(connection, "SELECT * FROM requests WHERE id=?", (payload.request_id,))
        stock = one(connection, "SELECT * FROM inventory WHERE id=?", (payload.inventory_id,))
        if request["organization_id"] != payload.actor_id:
            raise HTTPException(403, "Only the requesting facility can contact a source")
        if request["status"] != "open" or request["product_id"] != stock["product_id"]:
            raise HTTPException(409, "This stock is no longer eligible for the request")
        if stock["organization_id"] == payload.actor_id or stock["quantity"] <= stock["reserved"]:
            raise HTTPException(409, "This source is not available")
        cursor = connection.execute(
            """INSERT OR IGNORE INTO referrals(request_id,inventory_id,requester_id,holder_id,created_at)
               VALUES (?,?,?,?,?)""",
            (request["id"], stock["id"], payload.actor_id, stock["organization_id"], now()),
        )
        if cursor.rowcount == 0:
            raise HTTPException(409, "A transfer request has already been sent to this source")
        event(connection, "request", request["id"], "Supply Finder asked a matching holder to respond")
    return {"ok": True}

@router.get("/api/state")
def state(user: dict = Depends(current_user)):
    organization_id = user["organization_id"]
    with database() as connection:
        organizations = rows(connection, "SELECT * FROM organizations WHERE verified=1 OR id=? ORDER BY id", (organization_id,))
        products = rows(connection, "SELECT * FROM products ORDER BY category, name")
        inventory = rows(connection, """
            SELECT i.*, p.name product_name, p.category, p.unit, p.code product_code,
                   p.storage, o.name organization_name, o.location organization_location,
                   o.address organization_address, o.latitude organization_latitude,
                   o.longitude organization_longitude, o.verified organization_verified
            FROM inventory i JOIN products p ON p.id=i.product_id
            JOIN organizations o ON o.id=i.organization_id
            WHERE o.verified=1 OR i.organization_id=? ORDER BY i.id DESC
        """, (organization_id,))
        requests = rows(connection, """
            SELECT r.*, p.name product_name, p.category, p.unit, o.name organization_name,
                   (r.quantity-r.fulfilled-COALESCE((SELECT SUM(t.quantity) FROM transfers t
                     WHERE t.request_id=r.id AND t.status IN ('offered','dispatched')),0)
                    -COALESCE((SELECT SUM(a.quantity) FROM orders a
                     WHERE a.request_id=r.id AND a.status='placed'),0)) available_need
            FROM requests r JOIN products p ON p.id=r.product_id
            JOIN organizations o ON o.id=r.organization_id
            WHERE r.status='open' OR r.organization_id=? ORDER BY r.id DESC
        """, (organization_id,))
        transfers = rows(connection, """
            SELECT t.*, r.organization_id requester_id, receiver.name receiver_name,
                   i.organization_id sender_id, sender.name sender_name, i.batch, i.expiry,
                   p.name product_name, p.unit FROM transfers t
            JOIN requests r ON r.id=t.request_id JOIN inventory i ON i.id=t.inventory_id
            JOIN organizations receiver ON receiver.id=r.organization_id
            JOIN organizations sender ON sender.id=i.organization_id
            JOIN products p ON p.id=i.product_id
            WHERE i.organization_id=? OR r.organization_id=? ORDER BY t.id DESC
        """, (organization_id, organization_id))
        orders = rows(connection, """
            SELECT a.*, r.organization_id requester_id, buyer.name buyer_name,
                   supplier.name supplier_name, p.name product_name, p.unit
            FROM orders a JOIN requests r ON r.id=a.request_id
            JOIN organizations buyer ON buyer.id=r.organization_id
            JOIN organizations supplier ON supplier.id=a.supplier_id
            JOIN products p ON p.id=r.product_id
            WHERE a.supplier_id=? OR r.organization_id=? ORDER BY a.id DESC
        """, (organization_id, organization_id))
        referrals = rows(connection, """
            SELECT f.*, p.name product_name, p.unit, requester.name requester_name,
                   holder.name holder_name, i.batch, i.quantity, i.reserved
            FROM referrals f JOIN requests r ON r.id=f.request_id
            JOIN products p ON p.id=r.product_id JOIN inventory i ON i.id=f.inventory_id
            JOIN organizations requester ON requester.id=f.requester_id
            JOIN organizations holder ON holder.id=f.holder_id
            WHERE f.requester_id=? OR f.holder_id=? ORDER BY f.id DESC
        """, (organization_id, organization_id))
        escrows = rows(connection, """
            SELECT e.*, t.label_code, payer.name payer_name, payee.name payee_name
            FROM escrow_payments e JOIN transfers t ON t.id=e.transfer_id
            JOIN organizations payer ON payer.id=e.payer_id
            JOIN organizations payee ON payee.id=e.payee_id
            WHERE e.payer_id=? OR e.payee_id=? ORDER BY e.id DESC
        """, (organization_id, organization_id))
        visible_ids = {
            "inventory": {item["id"] for item in inventory},
            "request": {item["id"] for item in requests if item["organization_id"] == organization_id},
            "transfer": {item["id"] for item in transfers},
            "order": {item["id"] for item in orders},
        }
        events = [item for item in rows(connection, "SELECT * FROM events ORDER BY id DESC LIMIT 200")
                  if item["reference_id"] in visible_ids.get(item["kind"], set())][:40]
    return {
        "organizations": organizations, "products": products, "inventory": inventory,
        "requests": requests, "transfers": transfers, "orders": orders, "referrals": referrals, "escrows": escrows,
        "events": events,
        "data_label": "Supply Bridge network records",
    }
