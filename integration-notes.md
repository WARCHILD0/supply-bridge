# Firebase AI Logic integration

## Current behavior

The request and inventory forms accept plain-language descriptions. With no Firebase configuration, a local parser fills recognizable catalog items, quantities, ISO dates, and stock batch codes. It is labeled as local parsing. The user reviews editable fields and submits explicitly. No model or parser can publish a request or reserve stock by itself.

When the five required `NEXT_PUBLIC_FIREBASE_*` values in `.env.example` are supplied, the browser uses Firebase AI Logic to generate a structured draft. It sends the user's description and the current public product catalog. Returned product codes are accepted only when they match an existing catalog code. Quantity and dates are validated again before they populate the form. FastAPI applies its existing contract and organization authorization on submission.

## Configuration

1. Create a Firebase project and register the web app.
2. Enable Firebase AI Logic with a Gemini API provider.
3. Enable App Check for the web app with reCAPTCHA Enterprise and register its site key.
4. Copy `.env.example` to `.env.local` and fill the project values. Restart Next.js.
5. For local development, the app enables App Check debug mode. Register the debug token shown in the browser console in Firebase App Check before using AI Logic.
6. For deployment, use a production App Check attestation provider and review model quotas, billing, and usage monitoring.

The application has not been connected to a Firebase project or tested against a live model because project configuration and App Check registration are not available in this workspace. Firebase does not replace the Python API, its authentication, or stock reservation transactions.

## Next AI capabilities

- **Directory normalization:** suggest catalog matches and flag unknown products for human catalog review, preserving package size and formulation.
- **Network referral:** rank eligible holders using verified stock, location, expiry, and fulfillment history; show reasons and require holder confirmation.
- **Shortage triage:** summarize unmet requests and likely supplier fallback. Do not infer real availability from historical data.

Medicine substitutions, cold-chain suitability, license eligibility, and clinical appropriateness need explicit rules and professional review. Model output cannot decide these alone.
Supply descriptions should never include patient identifiers; when Firebase is configured, descriptions are sent to an external model service.
