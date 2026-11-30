# Architecture outline

## Overview

Local FastAPI API with a React and TypeScript client built by Vite. SQLite stores facility stock, demand, transfers, and supplier orders. The browser build is served by FastAPI for the local demo.

## Goals

- Demonstrate shortage-to-surplus matching and a documented transfer.
- Show supplier fulfillment when network stock is unavailable.
- Preserve a history of quantities, prices, and movement states.

## Non-goals

- Production medicine distribution, payments, shipping, or regulatory approval.
- Automated verification of facility licenses or supplier identity.

## Components

- `app.py` composes API routers and serves the built frontend.
- `db.py` owns database initialization, transactions, and shared data access functions.
- `schemas.py` defines validated request contracts.
- `routes/` separates network reads, inventory, requests, transfers, and supplier orders.
- `src/api.ts` and `src/types.ts` define typed client access to the API.
- `src/pages/` groups product screens by user workflow. Shared UI lives in `src/components.tsx`.
- SQLite tables hold organizations, products, inventory, requests, transfers, orders, and events.

## Data flow

The requester creates a need. A holder with matching catalog stock offers a quantity. The API reserves it in a write transaction. The holder records dispatch. The receiver confirms receipt, which decrements sender stock, creates a receiving inventory line, and increments fulfilled demand. A requester can order any uncommitted quantity from a seeded supplier. Supplier dispatch and receiving confirmation are separate. The receiver records the delivered batch and expiry date before it enters inventory.

## Storage model

SQLite is created on startup at `supply-bridge.db`. Initial records are illustrative. Inventory is tracked by product, organization, batch, quantity, expiry, and price. Transfers and orders each keep a routing label code. The API uses SQLite write transactions for quantity commitments.

## Jobs and workers

None. Notifications are computed for stock holders in the UI. There is no external delivery channel.

## Integrations and adapters

None. The product catalog uses demo codes and supports keyboard-style barcode scan input. Hackathon data integration is pending.

## Security considerations

The role switcher is a demonstration control. All API data is visible locally without authentication. Real use requires identity and license verification, per-organization authorization, audit trails, permitted transfer policies, product provenance, and storage evidence.

## Operational considerations

Build the TypeScript client before serving with Uvicorn. Back up the SQLite file if demo transactions need preserving. Do not expose this server as a public service. The API and client currently share one local process boundary and use no external worker or messaging service.
