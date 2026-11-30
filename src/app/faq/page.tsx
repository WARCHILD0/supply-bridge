import type { Metadata } from "next";
import Link from "next/link";
import { FAQList } from "../../components/FAQList";
import { PublicPageShell } from "../../components/PublicChrome";

export const metadata: Metadata = { title: "FAQ | Supply Bridge", description: "Answers about matching, transfers, escrow and delivery confirmation on Supply Bridge." };

export default function FAQPage() {
  return <PublicPageShell>
    <section className="info-hero compact"><span className="section-label">FREQUENTLY ASKED QUESTIONS</span><h1>Clear answers for <em>connected supply.</em></h1><p>How matching, payment protection and receipt confirmation work across the network.</p></section>
    <section className="faq-page-layout"><aside><span className="section-label">SUPPORT</span><h2>Still need help?</h2><p>Our support hours are Monday–Friday, 08:00–18:00 WAT.</p><Link href="/contact">Contact Supply Bridge →</Link></aside><FAQList /></section>
  </PublicPageShell>;
}
