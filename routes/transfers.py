from fastapi import APIRouter, Depends, HTTPException
from auth import current_user, require_organization
from db import actor, database, event, now, one
from schemas import ActionInput, TransferReceiptInput

router = APIRouter(dependencies=[Depends(current_user)])


@router.post("/api/transfers/{transfer_id}/fund-escrow")
def fund_escrow(transfer_id: int, payload: ActionInput, user: dict = Depends(current_user)):
    require_organization(user, payload.actor_id)
    with database(True) as connection:
        escrow = one(connection, "SELECT * FROM escrow_payments WHERE transfer_id=?", (transfer_id,))
        transfer = one(connection, "SELECT * FROM transfers WHERE id=?", (transfer_id,))
        actor(connection, payload.actor_id)
        if escrow["payer_id"] != payload.actor_id or transfer["status"] != "offered" or escrow["status"] != "awaiting_funding":
            raise HTTPException(409, "This escrow cannot be funded")
        connection.execute("UPDATE escrow_payments SET status='funded',funded_at=? WHERE id=?", (now(), escrow["id"]))
        event(connection, "transfer", transfer_id, "Simulated escrow funded; sender can dispatch")
    return {"ok": True}

@router.post("/api/transfers/{transfer_id}/dispatch")
def dispatch(transfer_id: int,payload: ActionInput, user: dict = Depends(current_user)):
    require_organization(user, payload.actor_id)
    with database(True) as connection:
        transfer=one(connection,"SELECT t.*,i.organization_id sender_id,e.status escrow_status FROM transfers t JOIN inventory i ON i.id=t.inventory_id JOIN escrow_payments e ON e.transfer_id=t.id WHERE t.id=?",(transfer_id,))
        actor(connection,payload.actor_id)
        if transfer["sender_id"] != payload.actor_id or transfer["status"] != "offered":
            raise HTTPException(409,"Only the sender can dispatch an open offer")
        if transfer["escrow_status"] != "funded":
            raise HTTPException(409,"Dispatch is available after simulated escrow is funded")
        connection.execute("UPDATE transfers SET status='dispatched',dispatched_at=? WHERE id=?",(now(),transfer_id))
        event(connection,"transfer",transfer_id,"Dispatched with transfer label")
    return {"ok":True}


@router.post("/api/transfers/{transfer_id}/receive")
def receive(transfer_id: int,payload: TransferReceiptInput, user: dict = Depends(current_user)):
    require_organization(user, payload.actor_id)
    with database(True) as connection:
        transfer=one(connection,"SELECT t.*,r.organization_id receiver_id,i.product_id,i.batch,i.expiry,e.id escrow_id,e.status escrow_status FROM transfers t JOIN requests r ON r.id=t.request_id JOIN inventory i ON i.id=t.inventory_id JOIN escrow_payments e ON e.transfer_id=t.id WHERE t.id=?",(transfer_id,))
        actor(connection,payload.actor_id)
        if transfer["receiver_id"] != payload.actor_id or transfer["status"] != "dispatched":
            raise HTTPException(409,"Only the receiving facility can confirm dispatched stock")
        if payload.label_code.strip().upper() != transfer["label_code"].upper():
            raise HTTPException(400, "Scan or enter the matching Supply Bridge label code")
        if transfer["escrow_status"] != "funded":
            raise HTTPException(409, "Escrow must be funded before receipt can release it")
        connection.execute("UPDATE transfers SET status='received',received_at=? WHERE id=?",(now(),transfer_id))
        connection.execute("UPDATE inventory SET quantity=quantity-?,reserved=reserved-? WHERE id=?",(transfer["quantity"],transfer["quantity"],transfer["inventory_id"]))
        cursor=connection.execute(
            "INSERT INTO inventory(organization_id,product_id,batch,quantity,expiry,unit_price,label_code,created_at) VALUES (?,?,?,?,?,?,?,?)",
            (payload.actor_id,transfer["product_id"],transfer["batch"],transfer["quantity"],
             transfer["expiry"],transfer["unit_price"],"PENDING",now()),
        )
        connection.execute("UPDATE inventory SET label_code=? WHERE id=?",(f"SB-STK-{cursor.lastrowid:06d}",cursor.lastrowid))
        connection.execute("UPDATE requests SET fulfilled=fulfilled+? WHERE id=?",(transfer["quantity"],transfer["request_id"]))
        connection.execute("UPDATE requests SET status='fulfilled' WHERE id=? AND fulfilled=quantity",(transfer["request_id"],))
        connection.execute("UPDATE escrow_payments SET status='released',released_at=? WHERE id=?", (now(), transfer["escrow_id"]))
        event(connection,"transfer",transfer_id,"Label scanned; receipt confirmed and simulated escrow released")
    return {"ok":True}
