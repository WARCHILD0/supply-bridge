from fastapi import APIRouter, Depends, HTTPException
from auth import current_user, require_organization
from db import actor, database, event, now, one
from schemas import ActionInput

router = APIRouter(dependencies=[Depends(current_user)])

@router.post("/api/transfers/{transfer_id}/dispatch")
def dispatch(transfer_id: int,payload: ActionInput, user: dict = Depends(current_user)):
    require_organization(user, payload.actor_id)
    with database(True) as connection:
        transfer=one(connection,"SELECT t.*,i.organization_id sender_id FROM transfers t JOIN inventory i ON i.id=t.inventory_id WHERE t.id=?",(transfer_id,))
        actor(connection,payload.actor_id)
        if transfer["sender_id"] != payload.actor_id or transfer["status"] != "offered":
            raise HTTPException(409,"Only the sender can dispatch an open offer")
        connection.execute("UPDATE transfers SET status='dispatched',dispatched_at=? WHERE id=?",(now(),transfer_id))
        event(connection,"transfer",transfer_id,"Dispatched with transfer label")
    return {"ok":True}


@router.post("/api/transfers/{transfer_id}/receive")
def receive(transfer_id: int,payload: ActionInput, user: dict = Depends(current_user)):
    require_organization(user, payload.actor_id)
    with database(True) as connection:
        transfer=one(connection,"SELECT t.*,r.organization_id receiver_id,i.product_id,i.batch,i.expiry FROM transfers t JOIN requests r ON r.id=t.request_id JOIN inventory i ON i.id=t.inventory_id WHERE t.id=?",(transfer_id,))
        actor(connection,payload.actor_id)
        if transfer["receiver_id"] != payload.actor_id or transfer["status"] != "dispatched":
            raise HTTPException(409,"Only the receiving facility can confirm dispatched stock")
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
        event(connection,"transfer",transfer_id,"Receiver confirmed quantity; inventories reconciled")
    return {"ok":True}
