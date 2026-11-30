import type { Metadata } from "next";
import Link from "next/link";
import { PublicPageShell } from "../../components/PublicChrome";

export const metadata: Metadata = { title: "About | Supply Bridge", description: "Why Supply Bridge connects care facilities around available medical stock." };

export default function AboutPage() {
  return <PublicPageShell>
    <section className="info-hero"><span className="section-label">ABOUT SUPPLY BRIDGE</span><h1>Useful stock should reach care <em>before it becomes waste.</em></h1><p>Supply Bridge helps verified care organizations see nearby availability, coordinate accountable transfers and keep the full handoff visible.</p></section>
    <section className="info-split">
      <div><span className="section-label">THE PROBLEM</span><h2>Shortage and surplus can exist in the same city.</h2></div>
      <div className="info-prose"><p>One facility may be searching urgently while another has sealed stock it can safely share. Fragmented communication makes those organizations difficult to find, and untracked handoffs create operational risk.</p><p>Supply Bridge creates one structured route from request to match, accepted offer, protected payment, dispatch and confirmed receipt.</p></div>
    </section>
    <section className="principles-grid" aria-label="Supply Bridge principles"><article><span>01</span><h3>Care continuity</h3><p>Surface viable supply options early enough for teams to act.</p></article><article><span>02</span><h3>Accountable movement</h3><p>Keep parties, quantities, batches and status connected to one transfer.</p></article><article><span>03</span><h3>Responsible reuse</h3><p>Help usable stock reach another facility before its value is lost.</p></article></section>
    <section className="info-cta"><div><span className="section-label">JOIN THE NETWORK</span><h2>Build a more connected supply desk.</h2></div><Link className="public-button primary" href="/join">Create your workspace →</Link></section>
  </PublicPageShell>;
}
