# Firebase AI Logic integration

## Current behavior

The request and inventory forms accept plain-language descriptions. Until Firebase configuration and App Check registration are complete, a local parser fills recognizable catalog items, quantities, ISO dates, and stock batch codes. It is labeled as local parsing. The user reviews editable fields and submits explicitly. No model or parser can publish a request or reserve stock by itself.

When the five required `NEXT_PUBLIC_FIREBASE_*` values in `.env.example` are supplied, the browser uses Firebase AI Logic to generate a structured draft. It sends the user's description and the current public product catalog. Returned product codes are accepted only when they match an existing catalog code. Quantity and dates are validated again before they populate the form. FastAPI applies its existing contract and organization authorization on submission.

## Configuration

1. Create a Firebase project and register the web app.
2. Enable Firebase AI Logic with a Gemini API provider.
3. Enable App Check for the web app with reCAPTCHA Enterprise and register its site key.
4. Copy `.env.example` to `.env.local` and fill the project values. Restart Next.js.
5. For local development, the app enables App Check debug mode. Register the debug token shown in the browser console in Firebase App Check before using AI Logic.
6. For deployment, use a production App Check attestation provider and review model quotas, billing, and usage monitoring.

The `supplybridge-56123` Firebase web app is registered and its public web configuration is stored locally in ignored `.env.local`. Gemini Developer API and Firebase AI Logic were enabled on the Spark plan on 2026-11-30. Firebase AI Logic enforcement is active, but App Check still reports the web app as unregistered because a reCAPTCHA Enterprise score-based site key has not been created and entered. The UI therefore continues to use its local parser. Live model inference has not been tested. Firebase does not replace the Python API, its authentication, or stock reservation transactions.

The remaining console step is to create a score-based Web key in Google Cloud Fraud Defense for the eventual production domain (do not allow `localhost`), then register that key in Firebase Security > App Check > Apps for `supplybridge`. Enter the public site key in ignored `.env.local`, restart Next.js, and register the browser's App Check debug token for local testing. The Google Cloud key page did not finish loading in Brave during setup, so no key was created. Do not disable App Check enforcement to work around this.

## Next AI capabilities

- **Directory normalization:** suggest catalog matches and flag unknown products for human catalog review, preserving package size and formulation.
- **Network referral:** rank eligible holders using verified stock, location, expiry, and fulfillment history; show reasons and require holder confirmation.
- **Shortage triage:** summarize unmet requests and likely supplier fallback. Do not infer real availability from historical data.

Medicine substitutions, cold-chain suitability, license eligibility, and clinical appropriateness need explicit rules and professional review. Model output cannot decide these alone.
Supply descriptions should never include patient identifiers; when Firebase is configured, descriptions are sent to an external model service.
