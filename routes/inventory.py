from datetime import date
from fastapi import APIRouter, Depends, HTTPException
from auth import current_user, require_organization
from db import actor, database, event, now, one
from schemas import StockInput

router = APIRouter(dependencies=[Depends(current_user)])

@router.post("/api/inventory")
def add_inventory(payload: StockInput, user: dict = Depends(current_user)):
    require_organization(user, payload.organization_id)
    if payload.expiry and payload.expiry < date.today():
        raise HTTPException(400, "Expired stock cannot be listed")
    with database(True) as connection:
        actor(connection, payload.organization_id)
        one(connection, "SELECT id FROM products WHERE id=?", (payload.product_id,))
        cursor = connection.execute(
            "INSERT INTO inventory(organization_id,product_id,batch,quantity,expiry,unit_price,label_code,created_at) VALUES (?,?,?,?,?,?,?,?)",
            (payload.organization_id,payload.product_id,payload.batch.strip(),payload.quantity,
             payload.expiry.isoformat() if payload.expiry else None,payload.unit_price,"PENDING",now()),
        )
        stock_id = cursor.lastrowid
        code = f"SB-STK-{stock_id:06d}"
        connection.execute("UPDATE inventory SET label_code=? WHERE id=?", (code,stock_id))
        event(connection,"inventory",stock_id,f"Listed {payload.quantity} units")
    return {"id": stock_id, "label_code": code}
