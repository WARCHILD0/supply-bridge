import {
  BedSingle,
  Boxes,
  Cross,
  Package,
  Pill,
  ShieldCheck,
  Shirt,
  type LucideIcon,
} from "lucide-react";
import type { Product } from "../types";

interface SupplyIconProps {
  name: string;
  category?: Product["category"];
  code?: string;
  size?: "small" | "medium" | "large";
  decorative?: boolean;
}

function iconForSupply(name: string, category?: Product["category"], code = ""): LucideIcon {
  const value = `${code} ${name}`.toLowerCase();

  if (/mask|respirator|ppe|glove|shield/.test(value)) return ShieldCheck;
  if (/gauze|bandage|dressing|wound/.test(value)) return Cross;
  if (/linen|sheet|blanket|pillow/.test(value)) return BedSingle;
  if (/scrub|gown|uniform|clothing/.test(value)) return Shirt;
  if (/medicine|tablet|capsule|paracetamol|amoxicillin|drug/.test(value) || category === "Medicine") return Pill;
  if (/kit|set|bundle|carton|case/.test(value)) return Boxes;
  return Package;
}

export function SupplyIcon({
  name,
  category,
  code,
  size = "medium",
  decorative = false,
}: SupplyIconProps) {
  const Icon = iconForSupply(name, category, code);
  const label = `${name} supply type`;

  return (
    <span
      className={`supply-icon supply-icon-${size}`}
      aria-hidden={decorative || undefined}
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : label}
    >
      <Icon aria-hidden="true" strokeWidth={1.8} />
    </span>
  );
}

export function SelectedSupply({ product }: { product?: Product }) {
  if (!product) return null;

  return (
    <div className="selected-supply" aria-live="polite">
      <SupplyIcon name={product.name} category={product.category} code={product.code} />
      <span>
        <small>Supply icon</small>
        <strong>{product.name}</strong>
      </span>
    </div>
  );
}
