import type { Metadata } from "next";
import { ContactForm } from "../../components/ContactForm";
import { PublicPageShell } from "../../components/PublicChrome";

export const metadata: Metadata = { title: "Contact | Supply Bridge", description: "Contact Supply Bridge for product, network and workspace support." };

export default function ContactPage() {
  return <PublicPageShell>
    <section className="info-hero compact"><span className="section-label">CONTACT</span><h1>Let’s keep care <em>moving.</em></h1><p>Reach the right team for product questions, network participation or workspace support.</p></section>
    <section className="contact-form-section" aria-labelledby="contact-form-title"><div><span className="section-label">SEND A MESSAGE</span><h2 id="contact-form-title">How can we help?</h2><p>Share a few details and we’ll save your enquiry for the Supply Bridge team to review.</p></div><ContactForm /></section>
    <section className="contact-grid">
      <article><span className="section-label">GENERAL ENQUIRIES</span><h2>Talk to Supply Bridge</h2><a href="mailto:hello@supplybridge.care">hello@supplybridge.care</a><p>For partnerships, participating organizations and product questions.</p></article>
      <article><span className="section-label">WORKSPACE SUPPORT</span><h2>Need operational help?</h2><a href="mailto:support@supplybridge.care">support@supplybridge.care</a><p>Include your organization and transfer reference when contacting support.</p></article>
      <article><span className="section-label">WORKING HOURS</span><h2>Monday–Friday</h2><strong>08:00–18:00 WAT</strong><p>Requests and transfer records remain available in the workspace outside support hours.</p></article>
      <article><span className="section-label">LOCATION</span><h2>Lagos, Nigeria</h2><p>Supply Bridge is being developed around the realities of connected healthcare supply in growing urban networks.</p></article>
    </section>
  </PublicPageShell>;
}
