# Supply Bridge

Supply Bridge is a local prototype for finding available medical supplies across facilities, requesting stock, recording a transfer, and ordering the unmet quantity from a supplier. The browser app is Next.js, React, and TypeScript. The API is FastAPI with SQLite.

## Run locally

Requires Python 3.12 and Bun 1.3 or newer.

```powershell
cd C:\Users\Hi\Documents\Work\Hackathons\supply-bridge
python -m pip install -r requirements.txt
bun install
bun run dev
```

Open [http://localhost:3000](http://localhost:3000). `bun run dev` runs Next.js on port 3000 and FastAPI on port 8765. Next.js forwards `/api/*` to FastAPI. The database is initialized automatically. The app is served by Next.js; there is no HTML file entry point.

Run `bun run typecheck`, `bun run build`, and `bun run test` for checks. For a production style local process, build first and run `bun run start`.

The request and inventory forms include a plain-language draft assistant. It uses an explicitly labeled local parser until Firebase AI Logic and App Check are configured. See [integration-notes.md](integration-notes.md) and [.env.example](.env.example). The draft fills editable fields; it does not submit anything automatically.

## Try the product

1. Select **Create your workspace** on the landing page.
2. Enter the organization type, name, and city. Continue to create your personal sign-in.
3. In the portal, list an item and create a request. The network view shows open requests and available stock from other facilities.
4. A holder can offer matching stock; dispatch and receipt advance the movement and update inventory. If network stock is unavailable, create a supplier order.
5. Use the movement history to review quantities, prices, parties, and status.

The seeded organizations provide illustrative network activity. New sign-ups are marked verified in local demo mode so the workflow can be explored. The local account's organization is fixed by its session, and API mutations reject changes to another organization.

## Data and operating limits

All organizations, catalog entries, inventory, and transactions are illustrative. The hackathon Health starter data is not imported; it does not include the batch-level stock needed for matching. This prototype cannot prove real stock availability or reduced disposal from that data.

There is no live license vetting, payment, delivery, cold-chain evidence, recall workflow, or production audit system. The routing label is an internal movement reference, not a regulatory identifier. Do not use this demo for real medicine trade or clinical decisions. Before real use, facility and supplier verification, product provenance, storage/transport controls, applicable transfer rules, access review, and operational monitoring are required.
