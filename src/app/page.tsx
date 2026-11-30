import Link from "next/link";
import { BrandLogo } from "../components/BrandLogo";
import { SupplyIcon } from "../components/SupplyIcon";

export default function LandingPage() {
  return <div className="public-page">
    <header className="public-header">
      <BrandLogo />
      <nav aria-label="Account"><Link className="text-link" href="/sign-in">Sign in</Link><Link className="public-button outline" href="/join">Join the network <span aria-hidden>↗</span></Link></nav>
    </header>
    <main>
      <section className="landing-hero">
        <div className="landing-copy">
          <div className="landing-kicker"><span className="pulse" /> A connected supply network for care</div>
          <h1>Keep essential supplies <em>moving.</em></h1>
          <p>When one facility is short and another has stock to spare, Supply Bridge brings them together. Find the right item, coordinate a verified handoff, and keep every movement on record.</p>
          <div className="landing-actions"><Link className="public-button primary" href="/join">Create your workspace <span aria-hidden>→</span></Link><Link className="plain-link" href="/sign-in">Already part of the network? Sign in</Link></div>
          <div className="landing-proof"><span>01</span> List available stock <span className="proof-line" /><span>02</span> Match a request <span className="proof-line" /><span>03</span> Track the handoff</div>
        </div>
        <div className="landing-preview" aria-label="Preview of a supply request matched to available stock">
          <div className="preview-top"><span><i /> NETWORK ACTIVITY</span><span>LIVE VIEW</span></div>
          <div className="preview-head"><div><small>OPEN REQUEST</small><strong>Surgical masks</strong><span>Northside Hospital · 35 boxes needed</span></div><SupplyIcon name="Surgical masks" category="Supply" code="SUP-MASK-50" size="large" /></div>
          <div className="preview-connector"><span>Match found</span><b>↘</b></div>
          <div className="preview-match"><div className="match-dot">✓</div><div><strong>Central Medical Centre</strong><span>120 boxes available · Batch SM-2608</span></div><span className="match-distance">AVAILABLE</span></div>
          <div className="preview-bottom"><span>Request → Offer → Dispatch → Receive</span><span className="preview-arrow">↗</span></div>
        </div>
      </section>
      <section className="landing-band"><p>Built for the people who keep care moving.</p><div><span>HOSPITALS</span><span>PHARMACIES</span><span>MEDICAL SUPPLIERS</span></div></section>
      <section className="landing-feature"><div><span className="section-label">THE WORKFLOW</span><h2>Know what is available.<br/><em>Act before it is wasted.</em></h2></div><p>Inventory, requests, transfers and supplier orders live in one workspace. Your team sees what it owns, what others need, and where every order stands.</p></section>
    </main>
    <footer className="public-footer"><span>Supply Bridge</span><span>Connected care supply network</span></footer>
  </div>;
}
