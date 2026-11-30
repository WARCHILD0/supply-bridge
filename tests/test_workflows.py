import tempfile
import unittest
from datetime import date, timedelta
from pathlib import Path
from unittest.mock import patch

from fastapi.testclient import TestClient

import db
from app import app


class SupplyWorkflowTest(unittest.TestCase):
    def test_public_contact_message_is_validated_and_stored(self):
        with tempfile.TemporaryDirectory() as directory, patch.object(db, "DB_PATH", Path(directory) / "test.db"):
            db.initialize()
            client = TestClient(app)
            message = {
                "name": "Ada Support",
                "email": "ada@example.test",
                "organization": "Riverside Clinic",
                "topic": "network",
                "message": "We would like to understand how our clinic can join the network.",
                "website": "",
            }
            response = client.post("/api/contact", json=message)
            self.assertEqual(response.status_code, 201)
            self.assertTrue(response.json()["reference"].startswith("SB-CON-"))
            self.assertEqual(client.post("/api/contact", json={**message, "message": "Too short"}).status_code, 422)
            with db.database() as connection:
                stored = connection.execute("SELECT * FROM contact_messages").fetchone()
            self.assertEqual(stored["email"], "ada@example.test")
            self.assertEqual(stored["status"], "new")

    def test_authenticated_transfer_and_supplier_order(self):
        with tempfile.TemporaryDirectory() as directory, patch.object(db, "DB_PATH", Path(directory) / "test.db"):
            db.initialize()
            sender, receiver, supplier = TestClient(app), TestClient(app), TestClient(app)

            def register(client, name, role):
                response = client.post("/api/auth/signup", json={
                    "name": name, "email": f"{name.lower()}@example.test",
                    "password": "a-long-demo-password", "organization_name": name,
                    "organization_type": role, "location": "Lagos",
                    "address": f"{len(name) + 10} Pilot Road, Lagos",
                })
                self.assertEqual(response.status_code, 200)
                return client.get("/api/auth/me").json()["organization_id"]

            sender_id = register(sender, "Sender", "facility")
            receiver_id = register(receiver, "Receiver", "facility")
            supplier_id = register(supplier, "Supplier", "supplier")
            self.assertEqual(TestClient(app).get("/api/state").status_code, 401)

            stock = sender.post("/api/inventory", json={
                "organization_id": sender_id, "product_id": 1, "batch": "S-01",
                "quantity": 40, "unit_price": 16.5,
            })
            request = receiver.post("/api/requests", json={
                "organization_id": receiver_id, "product_id": 1, "quantity": 20,
                "needed_by": str(date.today() + timedelta(days=3)),
            })
            self.assertEqual(stock.status_code, 200)
            self.assertEqual(request.status_code, 200)
            referral = receiver.post("/api/referrals", json={
                "actor_id": receiver_id, "request_id": request.json()["id"], "inventory_id": stock.json()["id"],
            })
            self.assertEqual(referral.status_code, 200)
            self.assertEqual(len(sender.get("/api/state").json()["referrals"]), 1)
            offer = sender.post(f"/api/requests/{request.json()['id']}/offer", json={
                "actor_id": sender_id, "inventory_id": stock.json()["id"], "quantity": 20,
            })
            transfer_id = offer.json()["id"]
            self.assertEqual(receiver.post(f"/api/transfers/{transfer_id}/dispatch", json={"actor_id": sender_id}).status_code, 403)
            self.assertEqual(sender.post(f"/api/transfers/{transfer_id}/dispatch", json={"actor_id": sender_id}).status_code, 409)
            self.assertEqual(receiver.post(f"/api/transfers/{transfer_id}/fund-escrow", json={"actor_id": receiver_id}).status_code, 200)
            self.assertEqual(sender.post(f"/api/transfers/{transfer_id}/dispatch", json={"actor_id": sender_id}).status_code, 200)
            self.assertEqual(receiver.post(f"/api/transfers/{transfer_id}/receive", json={"actor_id": receiver_id, "label_code": offer.json()["label_code"]}).status_code, 200)
            self.assertEqual(receiver.post(f"/api/transfers/{transfer_id}/receive", json={"actor_id": receiver_id, "label_code": offer.json()["label_code"]}).status_code, 409)

            escrow = receiver.get("/api/state").json()["escrows"]
            self.assertEqual(escrow[0]["status"], "released")

            second_request = receiver.post("/api/requests", json={
                "organization_id": receiver_id, "product_id": 4, "quantity": 10,
                "needed_by": str(date.today() + timedelta(days=3)),
            })
            order = receiver.post("/api/orders", json={
                "request_id": second_request.json()["id"], "supplier_id": supplier_id,
                "actor_id": receiver_id, "quantity": 10, "unit_price": 28,
            })
            order_id = order.json()["id"]
            self.assertEqual(supplier.post(f"/api/orders/{order_id}/dispatch", json={"actor_id": supplier_id}).status_code, 200)
            self.assertEqual(receiver.post(f"/api/orders/{order_id}/receive", json={"actor_id": receiver_id, "batch": "SC-01"}).status_code, 200)
            self.assertEqual(receiver.post(f"/api/orders/{order_id}/receive", json={"actor_id": receiver_id, "batch": "SC-01"}).status_code, 409)

            inventory = receiver.get("/api/state").json()["inventory"]
            self.assertEqual(sum(item["quantity"] for item in inventory if item["organization_id"] == receiver_id and item["product_id"] == 1), 20)
            self.assertEqual(sum(item["quantity"] for item in inventory if item["organization_id"] == receiver_id and item["product_id"] == 4), 10)


if __name__ == "__main__":
    unittest.main()
