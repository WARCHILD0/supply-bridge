from datetime import date
from typing import Literal

from pydantic import BaseModel, Field


class SignupInput(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    email: str = Field(min_length=5, max_length=254, pattern=r"^[^\s@]+@[^\s@]+\.[^\s@]+$")
    password: str = Field(min_length=12, max_length=256)
    organization_name: str = Field(min_length=2, max_length=160)
    organization_type: str = Field(pattern=r"^(facility|supplier)$")
    location: str = Field(min_length=2, max_length=160)
    address: str = Field(min_length=8, max_length=240)


class LoginInput(BaseModel):
    email: str
    password: str


class ContactMessageInput(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    email: str = Field(min_length=5, max_length=254, pattern=r"^[^\s@]+@[^\s@]+\.[^\s@]+$")
    organization: str | None = Field(default=None, max_length=160)
    topic: Literal["general", "network", "support", "partnership"]
    message: str = Field(min_length=20, max_length=2000)
    website: str = Field(default="", max_length=200)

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


class ReferralInput(BaseModel):
    request_id: int
    inventory_id: int
    actor_id: int


class TransferInput(BaseModel):
    inventory_id: int
    quantity: int = Field(gt=0)
    actor_id: int


class ActionInput(BaseModel):
    actor_id: int


class TransferReceiptInput(ActionInput):
    label_code: str = Field(min_length=6, max_length=80)


class OrderReceiptInput(ActionInput):
    batch: str = Field(min_length=1, max_length=80)
    expiry: date | None = None


class OrderInput(BaseModel):
    request_id: int
    supplier_id: int
    actor_id: int
    quantity: int = Field(gt=0)
    unit_price: float = Field(ge=0)
