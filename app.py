from fastapi import FastAPI

from auth import router as auth_router
from db import initialize
from routes import inventory, network, orders, requests, transfers

app = FastAPI(title="Supply Bridge demo")
initialize()
app.include_router(auth_router)
for module in (network, inventory, requests, transfers, orders):
    app.include_router(module.router)
