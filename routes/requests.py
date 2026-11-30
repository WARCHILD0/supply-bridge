from datetime import date
from fastapi import APIRouter, Depends, HTTPException
from auth import current_user, require_organization
from db import actor, database, event, now, one
from schemas import RequestInput, TransferInput

router = APIRouter(dependencies=[Depends(current_user)])

@router.post("/api/requests")
def add_request(payload: RequestInput, user: dict = Depends(current_user)):
    require_organization(user, payload.organization_id)
    if payload.needed_by < date.today():
        raise HTTPException(400, "Need-by date has passed")
    with database(True) as connection:
        actor(connection,payload.organization_id)
        one(connection,"SELECT id FROM products WHERE id=?",(payload.product_id,))
        cursor=connection.execute(
            "INSERT INTO requests(organization_id,product_id,quantity,needed_by,created_at) VALUES (?,?,?,?,?)",
            (payload.organization_id,payload.product_id,payload.quantity,payload.needed_by.isoformat(),now()),
        )
        request_id=cursor.lastrowid
        event(connection,"request",request_id,f"Requested {payload.quantity} units; holders notified in-app")
    return {"id":request_id}


@router.post("/api/requests/{request_id}/offer")
def offer_transfer(request_id: int,payload: TransferInput, user: dict = Depends(current_user)):
    require_organization(user, payload.actor_id)
    with database(True) as connection:
        sender=actor(connection,payload.actor_id)
        request=one(connection,"SELECT * FROM requests WHERE id=?",(request_id,))
        stock=one(connection,"SELECT * FROM inventory WHERE id=?",(payload.inventory_id,))
        if stock["organization_id"] != sender["id"] or stock["organization_id"] == request["organization_id"]:
            raise HTTPException(403,"Only the stock holder may offer this stock")
        if stock["product_id"] != request["product_id"] or request["status"] != "open":
            raise HTTPException(400,"Stock does not match an open request")
        if stock["expiry"] and stock["expiry"] < request["needed_by"]:
            raise HTTPException(400,"Stock expires before the needed date")
        pending=connection.execute("SELECT COALESCE(SUM(quantity),0) FROM transfers WHERE request_id=? AND status IN ('offered','dispatched')",(request_id,)).fetchone()[0]
        ordered=connection.execute("SELECT COALESCE(SUM(quantity),0) FROM orders WHERE request_id=? AND status='placed'",(request_id,)).fetchone()[0]
        if payload.quantity > stock["quantity"]-stock["reserved"] or payload.quantity > request["quantity"]-request["fulfilled"]-pending-ordered:
            raise HTTPException(409,"Quantity exceeds available stock or remaining need")
        connection.execute("UPDATE inventory SET reserved=reserved+? WHERE id=?",(payload.quantity,stock["id"]))
        cursor=connection.execute(
            "INSERT INTO transfers(request_id,inventory_id,quantity,unit_price,label_code,created_at) VALUES (?,?,?,?,?,?)",
            (request_id,stock["id"],payload.quantity,stock["unit_price"],"PENDING",now()),
        )
        transfer_id=cursor.lastrowid
        code=f"SB-TRF-{transfer_id:06d}"
        connection.execute("UPDATE transfers SET label_code=? WHERE id=?",(code,transfer_id))
        connection.execute(
            """INSERT INTO escrow_payments(transfer_id,payer_id,payee_id,amount,created_at)
               VALUES (?,?,?,?,?)""",
            (transfer_id, request["organization_id"], sender["id"], payload.quantity * stock["unit_price"], now()),
        )
        event(connection,"transfer",transfer_id,"Offer created; awaiting simulated escrow funding")
    return {"id":transfer_id,"label_code":code}
