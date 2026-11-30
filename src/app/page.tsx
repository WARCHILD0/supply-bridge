import Image from "next/image";
import Link from "next/link";
import { FAQList } from "../components/FAQList";
import { PublicFooter, PublicHeader } from "../components/PublicChrome";
import { SupplyIcon } from "../components/SupplyIcon";

export default function LandingPage() {
  return <div className="public-page">
    <PublicHeader />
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
      <section className="landing-feature" id="how-it-works" aria-labelledby="workflow-title">
        <div><span className="section-label">ONE CONNECTED WORKFLOW</span><h2 id="workflow-title">Know what is available.<br/><em>Act before it is wasted.</em></h2></div>
        <p>Inventory, requests, transfers and supplier orders live in one workspace. Your team sees what it owns, what others need, and where every movement stands.</p>
        <ol className="workflow-rail">
          <li><span>01</span><div><strong>Share or request</strong><p>List usable stock or tell the network exactly what your facility needs.</p></div></li>
          <li><span>02</span><div><strong>Accept an offer</strong><p>Review eligible nearby stock, agree the quantity and accept the transfer.</p></div></li>
          <li><span>03</span><div><strong>Fund protected escrow</strong><p>Your payment stays held while the sending facility prepares and dispatches the stock.</p></div></li>
          <li><span>04</span><div><strong>Scan and release</strong><p>Confirm the package on arrival to complete the transfer and release payment.</p></div></li>
        </ol>
      </section>
      <section className="brand-stories" aria-label="How Supply Bridge helps">
        <article className="brand-story">
          <div className="brand-story-copy">
            <span className="section-label">HAVE MORE THAN YOU NEED?</span>
            <h2>Put excess stock <em>where care needs it.</em></h2>
            <p>List sealed, usable supplies your team can share. Supply Bridge finds matching needs nearby and keeps the handoff visible from offer to receipt.</p>
            <div className="brand-story-points" aria-label="Benefits of listing excess stock">
              <span><i aria-hidden />Match surplus to verified requests</span>
              <span><i aria-hidden />Protect value before stock expires</span>
              <span><i aria-hidden />Track dispatch, receipt and payment</span>
            </div>
          </div>
          <div className="brand-story-media">
            <Image src="/brand-stories/lagos-dispatch-team.png" alt="Healthcare logistics team preparing sealed supplies for dispatch" fill sizes="(max-width: 950px) 100vw, 52vw" />
          </div>
        </article>
        <article className="brand-story">
          <div className="brand-story-copy">
            <span className="section-label">NEED SOMETHING URGENTLY?</span>
            <h2>Find it nearby. <em>Keep care moving.</em></h2>
            <p>Describe what you need and when. We surface eligible stock from nearby facilities, explain each match, and provide supplier fallback when transfers cannot cover the request.</p>
            <div className="brand-story-points" aria-label="Benefits of requesting urgent stock">
              <span><i aria-hidden />Rank nearby eligible stock</span>
              <span><i aria-hidden />See quantity, shelf life and distance</span>
              <span><i aria-hidden />Use tracked supplier fallback when needed</span>
            </div>
          </div>
          <div className="brand-story-media">
            <Image src="/brand-stories/lagos-clinic-receipt.png" alt="Clinic staff receiving a sealed medical supply delivery" fill sizes="(max-width: 950px) 100vw, 52vw" />
          </div>
        </article>
        <article className="brand-story brand-story-scan">
          <div className="brand-story-copy">
            <span className="section-label">PAYMENT PROTECTION + DELIVERY PROOF</span>
            <h2>Payment stays protected <em>until receipt.</em></h2>
            <p>After an offer is accepted, the requesting facility funds the transfer. Supply Bridge holds the payment in simulated escrow while the stock is prepared and delivered.</p>
            <p>The sending facility receives the funds only after the receiving team scans the package label and confirms that the correct stock has arrived.</p>
            <div className="scan-sequence" aria-label="Escrow and receipt sequence">
              <span><b>01</b> Offer accepted</span>
              <span><b>02</b> Payment held in escrow</span>
              <span><b>03</b> Recipient scans and confirms stock</span>
              <span><b>04</b> Funds released to the sending facility</span>
            </div>
          </div>
          <div className="brand-story-media">
            <Image src="/proof/delivery-scan-preview-branded.png" alt="Supply Bridge shipment label for Paracetamol 500 mg with QR code and barcode beside a countertop scanner" fill sizes="(max-width: 950px) 100vw, 52vw" />
          </div>
        </article>
      </section>
      <section className="landing-faq" aria-labelledby="landing-faq-title">
        <div className="landing-faq-intro"><span className="section-label">COMMON QUESTIONS</span><h2 id="landing-faq-title">Understand every step <em>before you join.</em></h2><p>Clear answers about matching, payment protection and delivery confirmation.</p><Link href="/faq">View all questions →</Link></div>
        <FAQList limit={5} />
      </section>
    </main>
    <PublicFooter />
  </div>;
}
