from datetime import date

from pydantic import BaseModel, Field

class StockInput(BaseModel):
    organization_id: int
    product_id: int
    batch: str = Field(min_length=1, max_length=80)
    quantity: int = Field(gt=0, le=100000)
    expiry: date | None = None
    unit_price: float = Field(ge=0, le=10000000)


class RequestInput(BaseModel):
    organization_id: int
    product_id: int
    quantity: int = Field(gt=0, le=100000)
    needed_by: date


class TransferInput(BaseModel):
    inventory_id: int
    quantity: int = Field(gt=0)
    actor_id: int


class ActionInput(BaseModel):
    actor_id: int


class OrderReceiptInput(ActionInput):
    batch: str = Field(min_length=1, max_length=80)
    expiry: date | None = None


class OrderInput(BaseModel):
    request_id: int
    supplier_id: int
    actor_id: int
    quantity: int = Field(gt=0)
    unit_price: float = Field(ge=0)
