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

## 2026-11-30 09:47

- Migrated the browser application to Next.js App Router and removed the Vite and standalone HTML entry points.
- Added public landing, two-step organization onboarding, password sign-in, sign-out, and an organization-specific portal dashboard.
- Added salted password storage, hashed session tokens, HttpOnly cookies, and server-side organization authorization on protected API routes.
- Updated the integration test to exercise authenticated transfer and supplier order flows, including cross-organization rejection.
- Confirmed TypeScript checking, Next.js production build, and API workflow test pass.
- Confirmed the local browser flow through onboarding, sign-out, sign-in, and mobile portal.
- Demo enrollment still auto-verifies organizations. Real license verification, rate limiting, and production data integration remain future work.

## 2026-11-30 10:02

- Added plain-language draft entry to request and inventory forms. Local parsing fills catalog item, quantity, date, and batch fields for recognizable examples; the user must review and submit.
- Added a Firebase AI Logic adapter using structured output and App Check when configured. Model output is constrained to known catalog codes and validated before entering a form.
- Documented Firebase setup and deployment limits in `integration-notes.md` and `.env.example`. No Firebase project is connected yet.
- Extended browser smoke coverage to verify request and stock draft filling.

## 2026-11-30 10:56

- Registered the `supplybridge-56123` Firebase web app and enabled Gemini Developer API on the no-cost Spark plan.
- Confirmed Firebase AI Logic App Check enforcement in the Firebase console and saved public web app configuration in ignored local environment settings.
- App Check web registration remains pending because Google Cloud Fraud Defense did not finish loading the reCAPTCHA Enterprise key page. No live Gemini draft has been tested.
- Reduced Next.js build worker concurrency to one after page generation exhausted available memory during verification.

## 2026-11-30 11:32

- Enabled reCAPTCHA Enterprise, registered the score-based web key with Firebase App Check, and registered a localhost debug token. Verified live Firebase AI request and stock drafts in the Next.js portal; changed draft handling to leave unknown prices blank and require an explicit product selection.

## 2026-11-30 11:53

- Applied the approved cream, periwinkle, pink, blue, and peach palette across landing, onboarding, sign-in, and portal styles. Centralized CSS colour tokens, added consistent focus rings and hover states, and retained distinct success/error feedback. Production build and TypeScript passed; public routes passed desktop/tablet/mobile overflow and runtime checks. Backend workflow test is blocked by existing signup changes requiring address, which its fixture omits.

## 2026-11-30 11:54

- Reviewed desktop and mobile screenshots. Visible text contrast checks on landing, sign-in, and onboarding found one small step number below threshold; changed it to dark violet and verified its final contrast at 7.48:1. Public route layout checks covered widths 390, 768, and 1440 pixels.

## 2026-11-30 11:57

- Added address-based simulated proximity, ranked Supply Finder recommendations, holder referral records, supplier fallback, expiry-rescue visibility, and resilient Firebase AI local fallback. Verified TypeScript, production build, and the authenticated workflow regression test.

## 2026-11-30 12:08

- Added the generated transparent globe-and-wordmark logo at public/brand/supplybridge-logo.png and a shared BrandLogo component using Next.js image optimization. Replaced header branding on landing, onboarding, sign-in, and the portal. Added responsive sizing and a cream backing on account panels. Production build, TypeScript, and backend workflow tests passed. Browser checks confirmed image loading and no horizontal overflow on public routes at 320, 390, 768, and 1440 pixels; reviewed desktop and mobile screenshots.

## 2026-11-30 12:18

- Removed the cream backing and padding from the logo on sign-in and onboarding panels so the transparent asset sits directly on the purple background.

## 2026-11-30 12:28

- Polished public and portal copy, removed prototype language from the user experience, and seeded a varied network of 100 organizations with hospitals, clinics, pharmacies, laboratories, specialist centres, suppliers, stock, and open requests for realistic exploration.

## 2026-11-30 12:34

- Added supply-aware icons using the structured catalog match produced by the AI-assisted request and stock drafting flow. Icons now update immediately in forms, persist consistently on request and inventory cards, and replace the unclear landing preview starburst. Covered protective equipment, wound care, linens, uniforms, medicines, kits, and a generic supply fallback. TypeScript, production build, backend tests, icon mapping checks, and responsive landing checks passed.

## 2026-11-30 12:35

- Replaced the permanent Getting started dashboard card with a session-dismissible onboarding prompt for new facility workspaces. It provides direct actions for listing stock, creating a request, or exploring Supply Finder.

## 2026-11-30 12:42

- Made dashboard metrics actionable, added full request detail dialogs for own and network requests, surfaced agreed transfer value before offering stock, directed completed offers to Transfers, and expanded printable labels with a physical handoff confirmation section.

## 2026-11-30 12:54

- Added simulated escrow to transfers. A requester funds the recorded transfer amount, the holder may dispatch only after funding, and a matching Supply Bridge label scan on receipt releases the simulated escrow while reconciling inventory.

## 2026-11-30 13:05

- Added context-preserving fulfilment navigation: a holder without matching stock can add the required item with fields prefilled, then returns to the original offer. Inventory now highlights matching network needs and opens the offer directly. Added saved-card simulated escrow and delivery-proof receipt sheets, plus matched holder/requester test workspaces.

## 2026-11-30 13:11

- Added two coordinated brand-story image assets for the landing experience and clarified that offer funds remain in simulated escrow until the recipient confirms the transfer label.

## 2026-11-30 13:14

- Added the Supply Bridge wordmark to printable transfer handoff labels, alongside the label type and existing package, route, value, and signature fields.

## 2026-11-30 13:27

- Unified the public site, authentication screens, and operations portal around a restrained surface hierarchy; added paired surplus-dispatch and urgent-receipt brand stories, a globe favicon, and responsive navigation refinements.

## 2026-11-30 13:34

- Added direct request actions to the dashboard network queue: facilities can open the full requests workspace or begin fulfilment from each visible request card. The fulfil action continues through the context-preserving stock-to-offer flow.

## 2026-11-30 13:37

- Added a transfer progress timeline to make escrow funding, dispatch, and receipt confirmation visible as one guided operational sequence.

## 2026-11-30 13:39

- Upgraded the delivery-proof visual with a branded Supply Bridge medicine label containing route details, a QR code, barcode, and scanner-directed receipt confirmation cue.

## 2026-11-30 13:48

- Separated request creation from network fulfilment navigation. Open network needs, dashboard request views, and the portal hero now open a fulfilment-only network view; request intake appears only after an explicit create-request action.

## 2026-11-30 13:51

- Reorganized the landing page into a clear share, match, and scan workflow; added the branded package-label photograph as the final proof point with responsive explanatory content.

## 2026-11-30 13:56

- Expanded the public workflow story to explain offer acceptance, simulated escrow funding, receipt confirmation, and payment release to the sending facility.

## 2026-11-30 14:04

- Compacted landing-page photography, introduced shared public navigation and footer components, added an on-page FAQ, and launched About, FAQ, Contact, Terms, and Privacy routes.

## 2026-11-30 14:05

- Removed the supplier-fallback and prototype-readiness entries from the public FAQ to keep the section focused on the core matching, escrow, and receipt workflow.

## 2026-11-30 14:06

- Removed the redundant How it works links from the public header and footer because the workflow is already presented directly on the landing page.

## 2026-11-30 14:07

- Added a searchable Lagos facility quick-select to workspace creation. Selecting a recognized facility fills its organization name, city, and address; unlisted organizations can still be entered manually.

## 2026-11-30 14:12

- Implemented a functional public contact form with server-side validation, honeypot filtering, per-email rate limiting, SQLite persistence, success references, and browser-verified submission feedback.

## 2026-11-30 14:20

- Compacted the contact page by removing the decorative hero, General Enquiries, and Location sections; reduced form control heights and retained only Workspace Support and Working Hours beneath the form.

## 2026-11-30 14:24

- Strengthened public-header interaction affordance with a segmented About/FAQ control, an outlined Sign in button, and a filled Join the network primary action.

## 2026-11-30 14:28

- Created a 50-second captions-first Supply Bridge demo video covering the problem, visible need, matched stock, branded transfer label, simulated escrow, receipt confirmation, and impact. Added editable Remotion source plus a lightweight raster export pipeline for constrained environments.

## 2026-11-30 14:37

- Removed the nonfinal motion-graphics demo export after review because it did not meet the required live-product demonstration standard. Live browser capture remains pending browser-control reconnection.
