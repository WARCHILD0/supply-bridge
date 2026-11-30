# Architecture outline

## Overview and goals

Next.js App Router serves the TypeScript and React landing, onboarding, sign-in, and authenticated portal. FastAPI owns identity and domain workflows. SQLite stores users, sessions, organizations, products, inventory, requests, transfers, orders, and events. The goal is to demonstrate a traceable shortage-to-surplus workflow and supplier fallback.

## Non-goals

Live medicine distribution, payments, delivery logistics, license verification, and regulatory product traceability are outside this local prototype.

## Major components

- `src/app/` holds Next.js routes; `src/features/` contains the portal workflows. `src/api.ts` and `src/types.ts` define typed client access.
- `next.config.ts` rewrites `/api/*` to the local FastAPI service.
- `app.py` composes `auth.py` and domain routers. `schemas.py` validates input. `db.py` owns database initialization and transaction helpers.
- `routes/` separates network reads, inventory, requests, transfers, and supplier orders.
- `src/lib/supply-assistant.ts` provides local parsing and a Firebase AI Logic adapter. Both return draft fields only. Firebase is active in the configured local app and protected by App Check.

## Data flow

The user enrolls an organization and signs in. FastAPI issues an HttpOnly, SameSite cookie whose random token is stored as a hash. The portal loads `/api/auth/me` and `/api/state`; API dependencies authorize each protected request against the session's organization. Facilities list stock or create needs. A holder offers matching stock, which is reserved in a write transaction. Dispatch and receipt complete the movement and update inventory. Supplier orders cover unmet needs. Events record workflow changes.

## Storage model

SQLite at `supply-bridge.db` is created on startup. Inventory is scoped to organization, product, and batch and includes quantity, reservation, expiry, and price. Transfers and orders have separate states and internal routing label codes. Session tokens are hashed before storage.

## Jobs, integrations, and adapters

No workers. The app computes network matches from current database records. Firebase AI Logic is a browser integration for structured drafting, protected by Firebase App Check. The production reCAPTCHA key permits the Firebase Hosting domain; localhost testing uses a separately registered debug token. Barcode-style product code entry works through keyboard input. Hackathon starter data import is pending.

## Security considerations

Authentication and organization authorization are enforced server-side. Passwords use salted scrypt hashes. Cookie security flags are set for local and proxied HTTPS use. Demo enrollment automatically verifies organizations; a real deployment requires identity and license vetting, stronger roles, rate limiting, CSRF review, audit retention, and controlled onboarding. No protected data should be exposed by public endpoints.

## Operational considerations

`bun run dev` runs two local processes: Next.js on port 3000 and FastAPI on 8765. `bun run build` prepares the Next.js app. SQLite and in-process sessions suit a local demo, not a multi-instance deployment. Production use would need a managed database, migrations, secrets management, backups, health checks, structured logging, and monitoring.

- Visual styling is centralized in src/style.css with shared CSS custom properties for the approved five-colour palette, ink text, surfaces, borders, and interaction states.

- Organization addresses are stored with deterministic simulated Lagos-area coordinates for the local pilot. Supply Finder scores verified, product-compatible stock by usable quantity, expiry, simulated distance, and price; it creates a holder referral but cannot reserve or move stock without the holder workflow.

- src/components/BrandLogo.tsx owns the shared home-linked brand lockup. The transparent source asset lives in public/brand and is served through Next.js image optimization with explicit dimensions and responsive sizes.

- Startup seeds a deterministic simulated network only when it is missing. It contains 100 varied organizations, repeatable stock records, and open needs so Supply Finder can be explored without manual setup.

- src/components/SupplyIcon.tsx centrally maps trusted catalog attributes to Lucide icons. The AI continues to return a validated catalog product; UI icon selection derives from that product rather than accepting arbitrary icon names from model output.

- Transfer value is recorded from the holder inventory line and printed on the movement label. Supply Bridge does not process payment; physical handoff confirmation is captured on a printable paper record.

- Each newly offered transfer creates one escrow record. Funding and release occur in the same protected transaction flow as dispatch and receipt; receipt requires the printed label code and releases only funded escrow.

- App context now carries a pending fulfilment request between Requests and Inventory. Inventory pre-fills the requested product and returns to the offer once stock is saved. Payment and receipt simulation remains state-only and is enforced server-side by escrow status and scanned label code.

- Two static, privacy-safe brand-story image assets now live under public/brand-stories for use by the landing-page presentation layer; the receipt proof image remains isolated under public/proof for the transfer workflow.

- Printable transfer labels now reuse the shared static brand asset from public/brand so operational paperwork retains a consistent identity without adding a network dependency.

- The shared visual system is defined in src/style.css with restrained surface, border, radius, and accent roles; Next.js metadata serves the cropped globe mark from src/app/icon.png, while paired brand photography lives under public/brand-stories.

- Dashboard network cards invoke the same context-managed fulfilment intent used by Requests and Inventory, preventing a separate or divergent fulfilment flow.

- Transfer cards derive their visual progress state from existing transfer and escrow records; no duplicate workflow state is stored in the client.

- The receipt confirmation modal uses public/proof/delivery-scan-preview-branded.png as a privacy-safe workflow illustration; real confirmation remains governed by the authenticated transfer label-code endpoint rather than image content.

- The app context now carries a request-view intent (create or network). Navigation resolves that intent before rendering Requests, preventing network-need actions from landing users in their own request intake form.

- Public-facing chrome is centralized in src/components/PublicChrome.tsx, reusable FAQ content lives in src/content/public.ts, and static informational routes use the shared public shell for consistent navigation, accessibility, and footer content.

- The onboarding directory is a local, typed static dataset used only to prefill facility details. It does not assert verification status or replace facility onboarding review.

- Public contact submissions are accepted by POST /api/contact, validated through ContactMessageInput, rate-limited per email, and stored in the contact_messages SQLite table with a new status and timestamp; email delivery remains intentionally out of scope.

- The video deliverable lives in demo-output and is generated from the editable Remotion composition under video/src. A lightweight SVG-to-PNG plus FFmpeg path provides a low-storage export fallback when the full browser renderer is constrained.

- The rejected static demo-video renderer was removed. The intended demonstration asset must be derived from a live application walkthrough rather than presentation-only mockups.
