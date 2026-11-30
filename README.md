# Supply Bridge

A local, illustrative prototype for a shared hospital and pharmacy supply network. Facilities list stock, send needs to matching holders, record a transfer, or order remaining units from a supplier. Each movement has a printable routing label and a recorded price. The interface is React and TypeScript, and the API is Python with FastAPI and SQLite.

## Run

Requires Python 3.12 and Bun 1.3 or newer. Install dependencies and build the interface once.

```powershell
cd C:\Users\Hi\Documents\Work\Hackathons\supply-bridge
python -m pip install -r requirements.txt
bun install
bun run build
python -m uvicorn app:app --host 127.0.0.1 --port 8765
```

Open http://127.0.0.1:8765. The SQLite database is created automatically. Change the selected organization in the top right to demo each side of a transaction.

For frontend development, run `bun run dev` in a second terminal. Vite serves the interface and proxies `/api` to the Python server on port 8765.

Run `bun run build` to check TypeScript and produce production assets. Run `python -m unittest discover -s tests -v` to verify the stock and supplier flows.

## Demo sequence

1. Choose Northside Hospital and review its open request for surgical masks.
2. Choose Central Medical Centre, open Requests, and offer 35 boxes of its matching stock.
3. Open Transfers, print the routing label, and mark the offer dispatched.
4. Choose Northside Hospital, open Transfers, and confirm receipt.
5. Create a second request for an item no facility holds, then use **Order from supplier**. Switch to Medline Demo Supplier to dispatch it and back to the hospital to receive it. Enter the delivered batch and expiry where applicable.
6. Open History to review quantities, partners, prices, and status.

## Data and operating limits

All inventory, organizations, catalog entries, and transactions are illustrative demo records. The hackathon Health starter data has not been imported. Its capacity, staffing, waits, and spending data could support contextual analysis, but it does not contain the batch-level inventory needed for stock matching.

This prototype has a role switcher for demonstration and no authentication. The supplier's verification flag is seeded, not independently vetted. No real medicine sale, transfer, payment, or shipment should use it. A live deployment would require organization identity checks, pharmacist approval, supplier agreements, stock provenance, storage and transport evidence, permitted transfer rules, recall handling, and access controls. The printable label is an internal routing reference, not a regulatory product identifier. Scanning works with a keyboard-style barcode scanner when its text matches a catalog product code. Prices are displayed in Nigerian naira as a demo assumption.
