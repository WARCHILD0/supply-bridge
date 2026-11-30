# Capabilities and features

## Inventory

- **Product catalog and scan entry** — Select a medicine or supply, or enter its demo product code. Status: implemented. Catalog is seeded.
- **Stock listing** — Record holder, batch, quantity, expiry, and unit transfer price. Status: implemented. Stock provenance is not verified.

## Network sourcing

- **Shared requests** — Facilities post item, quantity, and need-by date. Status: implemented. Matching holders see requests in-app.
- **Stock offers and reservation** — Holders can offer matching stock and reserve a quantity. Status: implemented. Expiry and available quantity are checked.
- **Supplier ordering** — Facilities place an order for unmet demand and suppliers mark dispatch. Status: implemented. Supplier catalog and actual fulfillment are illustrative.

## Movement and records

- **Transfer and order labels** — Print internal routing labels with item, quantity, and parties. Status: implemented. These are not regulatory traceability labels.
- **Receipt confirmation** — Receiver confirms transfer or supplier order receipt, creating a receiving inventory line. Status: implemented. Physical inspection is outside the app.
- **Transaction history** — Show price, quantity, partner, and status. Status: implemented.

## Evidence and production readiness

- **Hackathon data analysis** — Contextual capacity and spending insights. Status: planned. Starter files are not imported.
- **Live organization verification and authorization** — Status: planned. Demo organizations have seeded flags and a role switcher.
- **Returns, recalls, discrepancy handling** — Status: planned.

## History

- 2026-11-29 17:22 — Initial prototype capabilities recorded and core API flows verified.
- 2026-11-29 18:12 — Rebuilt the interface with React and TypeScript and retained the transfer, order, label, and history flows.
