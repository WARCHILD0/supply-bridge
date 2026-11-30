from datetime import date
from fastapi import APIRouter, Depends, HTTPException
from auth import current_user, require_organization
from db import actor, database, event, now, one
from schemas import ActionInput, OrderInput, OrderReceiptInput

router = APIRouter(dependencies=[Depends(current_user)])

@router.post("/api/orders/{order_id}/dispatch")
def dispatch_order(order_id: int, payload: ActionInput, user: dict = Depends(current_user)):
    require_organization(user, payload.actor_id)
    with database(True) as connection:
        order = one(connection, "SELECT * FROM orders WHERE id=?", (order_id,))
        actor(connection, payload.actor_id, "supplier")
        if payload.actor_id != order["supplier_id"] or order["status"] != "placed":
            raise HTTPException(409, "Only the selected supplier can dispatch this order")
        connection.execute("UPDATE orders SET status='dispatched' WHERE id=?", (order_id,))
        event(connection, "order", order_id, "Supplier dispatched labeled order")
    return {"ok": True}


@router.post("/api/orders")
def place_order(payload: OrderInput, user: dict = Depends(current_user)):
    require_organization(user, payload.actor_id)
    with database(True) as connection:
        request=one(connection,"SELECT * FROM requests WHERE id=?",(payload.request_id,))
        actor(connection,payload.actor_id)
        actor(connection,payload.supplier_id,"supplier")
        if request["organization_id"] != payload.actor_id or request["status"] != "open":
            raise HTTPException(403,"Only the requester can place this order")
        pending=connection.execute("SELECT COALESCE(SUM(quantity),0) FROM transfers WHERE request_id=? AND status IN ('offered','dispatched')",(payload.request_id,)).fetchone()[0]
        ordered=connection.execute("SELECT COALESCE(SUM(quantity),0) FROM orders WHERE request_id=? AND status='placed'",(payload.request_id,)).fetchone()[0]
        if payload.quantity > request["quantity"]-request["fulfilled"]-pending-ordered:
            raise HTTPException(409,"Order exceeds remaining need")
        cursor=connection.execute(
            "INSERT INTO orders(request_id,supplier_id,quantity,unit_price,label_code,created_at) VALUES (?,?,?,?,?,?)",
            (payload.request_id,payload.supplier_id,payload.quantity,payload.unit_price,"PENDING",now()),
        )
        order_id=cursor.lastrowid
        code=f"SB-ORD-{order_id:06d}"
        connection.execute("UPDATE orders SET label_code=? WHERE id=?",(code,order_id))
        event(connection,"order",order_id,"Order placed with verified demo supplier")
    return {"id":order_id,"label_code":code}


@router.post("/api/orders/{order_id}/receive")
def receive_order(order_id: int,payload: OrderReceiptInput, user: dict = Depends(current_user)):
    require_organization(user, payload.actor_id)
    with database(True) as connection:
        order=one(connection,"SELECT a.*,r.organization_id receiver_id,r.product_id,p.category FROM orders a JOIN requests r ON r.id=a.request_id JOIN products p ON p.id=r.product_id WHERE a.id=?",(order_id,))
        actor(connection,payload.actor_id)
        if payload.actor_id != order["receiver_id"] or order["status"] != "dispatched":
            raise HTTPException(409,"Only the requester can confirm a dispatched order")
        if payload.expiry and payload.expiry < date.today():
            raise HTTPException(400,"Expired stock cannot be received")
        if order["category"] == "Medicine" and not payload.expiry:
            raise HTTPException(400,"Medicine deliveries require an expiry date")
        connection.execute("UPDATE orders SET status='received',received_at=? WHERE id=?",(now(),order_id))
        cursor=connection.execute(
            "INSERT INTO inventory(organization_id,product_id,batch,quantity,expiry,unit_price,label_code,created_at) VALUES (?,?,?,?,?,?,?,?)",
            (payload.actor_id,order["product_id"],payload.batch.strip(),order["quantity"],
             payload.expiry.isoformat() if payload.expiry else None,order["unit_price"],"PENDING",now()),
        )
        connection.execute("UPDATE inventory SET label_code=? WHERE id=?",(f"SB-STK-{cursor.lastrowid:06d}",cursor.lastrowid))
        connection.execute("UPDATE requests SET fulfilled=fulfilled+? WHERE id=?",(order["quantity"],order["request_id"]))
        connection.execute("UPDATE requests SET status='fulfilled' WHERE id=? AND fulfilled=quantity",(order["request_id"],))
        event(connection,"order",order_id,"Supplier order received")
    return {"ok":True}
