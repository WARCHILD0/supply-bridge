# Firebase AI Logic integration

## Current behavior

The request and inventory forms accept plain-language descriptions. The local development app now uses Firebase AI Logic to fill reviewed drafts. If Firebase configuration is absent, a labeled local parser fills recognizable catalog items, quantities, ISO dates, and stock batch codes. The user reviews editable fields and submits explicitly. No model or parser can publish a request or reserve stock by itself.

When the five required `NEXT_PUBLIC_FIREBASE_*` values in `.env.example` are supplied, the browser uses Firebase AI Logic to generate a structured draft. It sends the user's description and the current public product catalog. Returned product codes are accepted only when they match an existing catalog code. Quantity and dates are validated again before they populate the form. FastAPI applies its existing contract and organization authorization on submission.

## Configuration

1. Create a Firebase project and register the web app.
2. Enable Firebase AI Logic with a Gemini API provider.
3. Enable App Check for the web app with reCAPTCHA Enterprise and register its site key.
4. Copy `.env.example` to `.env.local` and fill the project values. Restart Next.js.
5. For local development, the app enables App Check debug mode. Register the debug token shown in the browser console in Firebase App Check before using AI Logic.
6. For deployment, use a production App Check attestation provider and review model quotas, billing, and usage monitoring.

The `supplybridge-56123` Firebase web app is registered and its public web configuration is stored locally in ignored `.env.local`. Gemini Developer API, reCAPTCHA Enterprise API, and Firebase AI Logic were enabled on 2026-11-30. A score-based Web key restricted to `supplybridge-56123.web.app` is registered in Firebase App Check, and the current localhost browser's debug token is registered there. App Check enforcement remains active. Live request and stock drafts were verified in the portal. Firebase does not replace the Python API, its authentication, or stock reservation transactions.

The production domain must be added to the score-based Web key if deployment uses a domain other than `supplybridge-56123.web.app`. Do not add `localhost` to the production key. Each new development browser needs its own App Check debug token registered before live AI requests work. Keep debug tokens out of source control and revoke unused ones. Review usage, quotas, and billing before a public deployment.

## Next AI capabilities

- **Directory normalization:** suggest catalog matches and flag unknown products for human catalog review, preserving package size and formulation.
- **Network referral:** rank eligible holders using verified stock, location, expiry, and fulfillment history; show reasons and require holder confirmation.
- **Shortage triage:** summarize unmet requests and likely supplier fallback. Do not infer real availability from historical data.

Medicine substitutions, cold-chain suitability, license eligibility, and clinical appropriateness need explicit rules and professional review. Model output cannot decide these alone.
Supply descriptions should never include patient identifiers; when Firebase is configured, descriptions are sent to an external model service.
