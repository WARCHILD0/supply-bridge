from fastapi import FastAPI
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from db import ROOT, initialize
from routes import inventory, network, orders, requests, transfers

app = FastAPI(title="Supply Bridge demo")
initialize()
for module in (network, inventory, requests, transfers, orders):
    app.include_router(module.router)

if (ROOT / "dist" / "assets").exists():
    app.mount("/assets", StaticFiles(directory=ROOT / "dist" / "assets"), name="assets")

@app.get("/")
def homepage():
    return FileResponse(ROOT / "dist" / "index.html")
