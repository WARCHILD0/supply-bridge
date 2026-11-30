import tempfile
import unittest
from datetime import date, timedelta
from pathlib import Path
from unittest.mock import patch

from fastapi.testclient import TestClient

import db
from app import app


class SupplyWorkflowTest(unittest.TestCase):
    def test_transfer_and_supplier_receipt_update_inventory_once(self):
        with tempfile.TemporaryDirectory() as directory:
            with patch.object(db, "DB_PATH", Path(directory) / "test.db"):
                db.initialize()
                client = TestClient(app)

                def post(path, payload):
                    return client.post(path, json=payload)

                offer = post(
                    "/api/requests/1/offer",
                    {"actor_id": 2, "inventory_id": 1, "quantity": 35},
                )
                self.assertEqual(offer.status_code, 200)
                transfer_id = offer.json()["id"]
                self.assertEqual(post(f"/api/transfers/{transfer_id}/dispatch", {"actor_id": 2}).status_code, 200)
                self.assertEqual(post(f"/api/transfers/{transfer_id}/receive", {"actor_id": 1}).status_code, 200)
                self.assertEqual(post(f"/api/transfers/{transfer_id}/receive", {"actor_id": 1}).status_code, 409)

                request = post(
                    "/api/requests",
                    {"organization_id": 1, "product_id": 4, "quantity": 10,
                     "needed_by": str(date.today() + timedelta(days=3))},
                )
                self.assertEqual(request.status_code, 200)
                order = post(
                    "/api/orders",
                    {"request_id": request.json()["id"], "supplier_id": 4,
                     "actor_id": 1, "quantity": 10, "unit_price": 28},
                )
                self.assertEqual(order.status_code, 200)
                order_id = order.json()["id"]
                self.assertEqual(post(f"/api/orders/{order_id}/dispatch", {"actor_id": 4}).status_code, 200)
                self.assertEqual(post(f"/api/orders/{order_id}/receive", {"actor_id": 1, "batch": "SC-01"}).status_code, 200)
                self.assertEqual(post(f"/api/orders/{order_id}/receive", {"actor_id": 1, "batch": "SC-01"}).status_code, 409)

                stock = client.get("/api/state").json()["inventory"]
                self.assertEqual(next(item for item in stock if item["id"] == 1)["quantity"], 85)
                self.assertEqual(sum(item["quantity"] for item in stock if item["organization_id"] == 1 and item["product_id"] == 1), 35)
                self.assertEqual(sum(item["quantity"] for item in stock if item["organization_id"] == 1 and item["product_id"] == 4), 10)


if __name__ == "__main__":
    unittest.main()
