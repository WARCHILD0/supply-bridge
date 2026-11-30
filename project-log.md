# Project log

## 2026-11-29 17:22

- Created the initial Supply Bridge prototype with facility inventory, shared requests, stock offers, dispatch and receipt, supplier orders, printable routing labels, and transaction history.
- Added an illustrative SQLite data set and a browser interface.
- The starter Health data is not yet imported. The network workflow uses labeled demo records.
- Verified a complete facility transfer and supplier order through the API. Repeated receipt was rejected without changing stock twice.
- Verified that receipts create inventory for the receiving facility, and checked the browser interface on desktop and mobile viewports.

## 2026-11-29 18:12

- Replaced the single-file browser interface with a typed React application using Vite and feature pages.
- Split the Python backend into database, schema, and domain route modules while retaining the same SQLite model and API behavior.
- Added a workflow regression test covering transfer and supplier receipt, receiver inventory, and duplicate receipt rejection.
- Built the TypeScript client and checked its responsive interface in a browser.
