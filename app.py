from fastapi import FastAPI

from auth import router as auth_router
from db import initialize
from routes import contact, inventory, network, orders, requests, transfers

app = FastAPI(title="Supply Bridge")
initialize()
app.include_router(auth_router)
for module in (contact, network, inventory, requests, transfers, orders):
    app.include_router(module.router)
