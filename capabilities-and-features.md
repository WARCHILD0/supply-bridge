# Capabilities and features

## Access and workspace

- **Public landing** — Explains the network workflow with a direct workspace entry point. Status: implemented. Preview records are illustrative.
- **Organization onboarding** — Collects organization type, name, and location before personal credentials. Status: implemented. Demo verification is automatic.
- **Password sign-in and session** — Salted password hashes, server-side sessions, sign-in and sign-out. Status: implemented. Rate limiting and password reset are pending.
- **Organization authorization** — API reads and mutations use the signed-in organization. Status: implemented. User roles within one organization are not yet modeled.
- **Portal dashboard** — Shows network requests, first actions, and activity. Status: implemented. Activity and matches use demo records.

## Inventory

- **Product catalog and scan entry** — Select a medicine or supply, or enter its demo product code. Status: implemented. Catalog is seeded.
- **Stock listing** — Record holder, batch, quantity, expiry, and unit transfer price. Status: implemented. Stock provenance is not verified.

## Network sourcing

- **Plain-language request drafts** — Turns a description into editable catalog item, quantity, and date fields. Status: implemented. Firebase AI Logic inference was verified with App Check in the local portal. A labeled local parser is available when Firebase is not configured.
- **Plain-language stock drafts** — Fills editable item, quantity, batch, expiry, and explicitly stated price fields. Status: implemented. Live Firebase inference was verified; unknown prices remain blank and require entry before listing. It cannot verify physical stock.
- **Shared requests** — Facilities post item, quantity, and need-by date. Status: implemented. Matching holders see requests in-app.
- **Stock offers and reservation** — Holders can offer matching stock and reserve a quantity. Status: implemented. Expiry and available quantity are checked.
- **Supplier ordering** — Facilities place an order for unmet demand and suppliers mark dispatch. Status: implemented. Supplier catalog and actual fulfillment are illustrative.

## Movement and records

- **Transfer and order labels** — Print internal routing labels with item, quantity, and parties. Status: implemented. These are not regulatory traceability labels.
- **Receipt confirmation** — Receiver confirms transfer or supplier order receipt, creating a receiving inventory line. Status: implemented. Physical inspection is outside the app.
- **Transaction history** — Show price, quantity, partner, and status. Status: implemented.

## Evidence and production readiness

- **Hackathon data analysis** — Contextual capacity and spending insights. Status: planned. Starter files are not imported.
- **Live organization verification** — Status: planned. New organizations are auto-verified only in local demo mode.
- **Returns, recalls, discrepancy handling** — Status: planned.

## History

- 2026-11-29 17:22 — Initial prototype capabilities recorded and core API flows verified.
- 2026-11-29 18:12 — Rebuilt the interface with React and TypeScript and retained the transfer, order, label, and history flows.
- 2026-11-30 09:47 — Migrated the interface to Next.js, added two-step onboarding and authenticated organization workspaces, and removed the Vite entry points.
- 2026-11-30 — Added reviewed plain-language drafts and an optional Firebase AI Logic adapter for request and stock forms.
- 2026-11-30 — Registered the Firebase web app, enabled Gemini Developer API and App Check enforcement, and stored web configuration locally.
- 2026-11-30 — Registered the reCAPTCHA Enterprise site key and localhost debug token; verified live request and stock drafts. Unknown product matches now require manual selection, and unknown prices remain blank.

- 2026-11-30 - Shared visual theme: implemented across landing, authentication, onboarding, and portal. Cream and periwinkle provide the foundation; pink marks primary actions, with blue and peach supporting accents and dark ink text.

- Supply Finder — implemented. Ranks eligible listed stock for an open facility need using simulated location, availability, shelf life, verification, and price; explains each recommendation, creates a holder referral, shows supplier fallback, and surfaces eligible near-expiry stock. It is a simulation, not live routing or logistics.

- 2026-11-30 - Connected globe branding: implemented on landing, sign-in, onboarding, and portal headers with responsive sizing and an accessible home link.

- 2026-11-30 - Refined account-page branding: removed the cream logo backing; the transparent lockup now sits directly on periwinkle.

- Explorable network — implemented. The initial data set includes more than 100 hospitals, clinics, pharmacies, laboratories, specialist centres, and suppliers, with a mix of listed inventory and open needs.

- 2026-11-30 - Supply-aware icons: implemented. AI-assisted drafts display an icon based on the validated catalog match; manual product changes update it immediately, and saved request/inventory cards reuse the same mapping.

- Workspace onboarding prompt — implemented. New facility workspaces without stock, needs, or movements see a dismissible session prompt with direct navigation to inventory, requests, or Supply Finder.

- Request detail and fulfilment — implemented. Dashboard counts route to full request cards; each request opens a detail dialog. Transfer offers show recorded unit price and estimated value before reservation. Printable labels include a handoff confirmation area for preparer, dispatch time, carrier, sender, and receiver.

- Simulated escrow — implemented. The recipient funds a recorded transfer amount before dispatch. A recipient scans the Supply Bridge transfer label on receipt; the app reconciles inventory and marks the simulated escrow released. It does not connect to real payment rails.

- Seamless fulfilment — implemented. Stock can be added directly from an unavailable offer and the user returns to that offer. Inventory surfaces matching network needs with one-step offer actions. Simulated escrow uses a saved-card presentation and a delivery-proof receipt screen.

- 2026-11-30 - Brand-story assets — implemented. Privacy-safe dispatch and receipt photography is available for landing-page storytelling without introducing user data or operational dependencies.

- 2026-11-30 - Branded transfer labels — implemented. Printed labels display the Supply Bridge logo and transfer type while preserving the scannable label code and handoff record.

- Intentional brand storytelling — implemented: the landing page now explains both excess-stock sharing and urgent sourcing with coordinated real-world imagery, operational benefits, responsive layouts, and accessible alternative text.

- 2026-11-30 - Dashboard fulfilment shortcuts — implemented. Network request cards expose View request and Fulfil request actions; fulfilment carries the selected request into the existing stock and offer workflow.

- 2026-11-30 - Guided transfers — implemented. Each transfer shows Offer accepted, Escrow funded, Package dispatched, and Receipt confirmed progress, with the current next stage highlighted.

- Branded scan-to-confirm delivery proof — implemented: receipt confirmation now illustrates the medicine, quantity, batch, sender, receiver, transfer reference, QR code, barcode, and scanner interaction.

- 2026-11-30 - Intent-aware request navigation — implemented. Network-need actions open a fulfilment-only list; create-request actions open the request intake form.

- Public scan-to-confirm story — implemented: the landing page now explains how package labels carry product and transfer details and how receiving teams scan them to verify delivery and complete the handoff.

- Escrow payment story — implemented: the public landing page now explains that the requesting facility funds an accepted offer, payment remains in simulated escrow during delivery, and funds release to the sending facility only after confirmed receipt.

- Professional public information layer — implemented: compact brand stories, About, FAQ, Contact, Terms, Privacy, support hours, email channels, legal disclaimers, and shared public navigation/footer links are available across the site.

- Public FAQ — refined: the FAQ now contains five focused questions covering participants, matching, accepted offers, payment release, and package confirmation.

- 2026-11-30 - Lagos facility onboarding — implemented. New facilities can search a practical Lagos quick-select list or enter an unlisted organization manually; selecting a listed entry pre-fills address information.

- Contact enquiry capture — implemented: visitors can submit categorized enquiries, receive a reference number, and have the message stored for later review without requiring an account.

- Contact page presentation — refined: the submission form is now the immediate focus with a shorter layout, followed only by workspace support and working hours.

- Public navigation — refined: primary informational links and account actions now use distinct button treatments with clear hover and keyboard-focus feedback.

- 2026-11-30 - Demo video — implemented. A 50-second, 854×480 H.264 demo communicates the problem, solution, fulfilment journey, escrow handoff, and confirmed receipt in a 0.84 MB upload-ready file.

- 2026-11-30 - Demo video — needs refinement. The preliminary static explainer was removed; the required final asset is a live product walkthrough.
