import Image from "next/image";
import Link from "next/link";

export function BrandLogo() {
  return (
    <Link className="brand-logo-link" href="/">
      <Image
        className="brand-logo"
        src="/brand/supplybridge-logo.png"
        alt="Supply Bridge home"
        width={2172}
        height={724}
        sizes="(max-width: 600px) 184px, 234px"
        loading="eager"
      />
    </Link>
  );
}
