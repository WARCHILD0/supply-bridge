import type { Metadata } from "next";
import { PublicPageShell } from "../../components/PublicChrome";

export const metadata: Metadata = { title: "Terms & Conditions | Supply Bridge", description: "Terms governing use of the Supply Bridge prototype." };

export default function TermsPage() {
  return <PublicPageShell>
    <section className="policy-header"><span className="section-label">LEGAL</span><h1>Terms &amp; conditions</h1><p>Effective 30 November 2026 · Prototype version</p></section>
    <article className="legal-copy">
      <section><h2>1. About these terms</h2><p>These terms govern access to the Supply Bridge prototype. By creating or using a workspace, you agree to use the service only for lawful evaluation and authorized organizational activity.</p></section>
      <section><h2>2. Prototype status</h2><p>Supply Bridge is currently a demonstration environment. It is not approved for live clinical decisions, regulated medicine trade, real payment processing or proof of product safety, provenance or storage conditions.</p></section>
      <section><h2>3. Accounts and organizations</h2><p>You must provide accurate account information, protect your credentials and act only for an organization you are authorized to represent. Production participation may require identity, facility, supplier and licence verification.</p></section>
      <section><h2>4. Supply information and transactions</h2><p>Organizations remain responsible for the accuracy of listings, requests, quantities, batches, expiry dates and handoff records. A match is an operational lead, not a guarantee that stock is suitable, lawful or available.</p></section>
      <section><h2>5. Payments and escrow</h2><p>Payment and escrow interactions in this prototype are simulated. No real funds are collected, held or released. Production payment terms, fees, refunds and dispute procedures will require separate regulated infrastructure and agreements.</p></section>
      <section><h2>6. Acceptable use</h2><p>You may not misuse the service, access another organization’s records, submit deceptive information, interfere with security, upload unlawful content or use the prototype to bypass clinical, procurement or regulatory controls.</p></section>
      <section><h2>7. Availability and liability</h2><p>The prototype is provided for evaluation without a guarantee of uninterrupted availability or fitness for a particular purpose. Do not rely on it as the sole record for patient care, inventory control or financial settlement.</p></section>
      <section><h2>8. Changes and contact</h2><p>These terms may change as the service develops. Questions can be sent to <a href="mailto:legal@supplybridge.care">legal@supplybridge.care</a>.</p></section>
    </article>
  </PublicPageShell>;
}
