import Link from "next/link";
import type { ReactNode } from "react";
import { BrandLogo } from "./BrandLogo";

export function PublicHeader() {
  return <header className="public-header">
    <BrandLogo />
    <nav className="public-primary-nav" aria-label="Main navigation">
      <Link href="/#how-it-works">How it works</Link>
      <Link href="/about">About</Link>
      <Link href="/faq">FAQ</Link>
    </nav>
    <nav className="public-account-nav" aria-label="Account">
      <Link className="text-link" href="/sign-in">Sign in</Link>
      <Link className="public-button outline" href="/join">Join the network <span aria-hidden>↗</span></Link>
    </nav>
  </header>;
}

export function PublicFooter() {
  return <footer className="site-footer">
    <div className="site-footer-main">
      <div className="footer-brand">
        <BrandLogo />
        <p>A connected supply network helping care facilities move essential stock where it is needed.</p>
      </div>
      <div className="footer-column"><strong>Explore</strong><Link href="/#how-it-works">How it works</Link><Link href="/about">About</Link><Link href="/faq">FAQ</Link></div>
      <div className="footer-column"><strong>Legal</strong><Link href="/terms">Terms &amp; conditions</Link><Link href="/privacy">Privacy policy</Link><Link href="/contact">Contact</Link></div>
      <div className="footer-column footer-contact"><strong>Support</strong><span>Lagos, Nigeria</span><a href="mailto:hello@supplybridge.care">hello@supplybridge.care</a><span>Monday–Friday</span><span>08:00–18:00 WAT</span></div>
    </div>
    <div className="site-footer-bottom"><span>© 2026 Supply Bridge</span><span>Prototype environment — not for clinical decisions.</span></div>
  </footer>;
}

export function PublicPageShell({ children }: { children: ReactNode }) {
  return <div className="public-page"><PublicHeader /><main>{children}</main><PublicFooter /></div>;
}
