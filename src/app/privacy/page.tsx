import type { Metadata } from "next";
import { PublicPageShell } from "../../components/PublicChrome";

export const metadata: Metadata = { title: "Privacy Policy | Supply Bridge", description: "How the Supply Bridge prototype handles account and operational information." };

export default function PrivacyPage() {
  return <PublicPageShell>
    <section className="policy-header"><span className="section-label">LEGAL</span><h1>Privacy policy</h1><p>Effective 30 November 2026 · Prototype version</p></section>
    <article className="legal-copy">
      <section><h2>1. Information we handle</h2><p>The prototype stores account details, organization information, inventory listings, supply requests, transfer records, supplier orders, contact enquiries and session information needed to operate the workspace.</p></section>
      <section><h2>2. How information is used</h2><p>Information is used to authenticate users, enforce organization access, match requests with eligible stock, coordinate handoffs, demonstrate payment status and maintain operational records.</p></section>
      <section><h2>3. Sensitive information</h2><p>Do not enter patient records, clinical notes, payment-card details or unnecessary personal information. Supply Bridge is designed around organizational supply data rather than patient data.</p></section>
      <section><h2>4. Sharing</h2><p>Relevant listing, request and transfer information may be visible to participating organizations when needed for network matching and fulfilment. We do not sell personal information.</p></section>
      <section><h2>5. Security and retention</h2><p>The prototype uses authenticated sessions and organization-level authorization. Production deployment will require additional security, audit, retention, backup and incident-response controls.</p></section>
      <section><h2>6. Your choices</h2><p>You may request correction or deletion of prototype account information, subject to records required for security and operational integrity.</p></section>
      <section><h2>7. Contact</h2><p>Privacy questions can be sent to <a href="mailto:privacy@supplybridge.care">privacy@supplybridge.care</a>.</p></section>
    </article>
  </PublicPageShell>;
}
