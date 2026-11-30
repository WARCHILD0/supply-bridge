import type { ReactNode } from "react";
import type { Need, Product } from "./types";
import { SupplyIcon } from "./components/SupplyIcon";

export const currency = (amount: number) =>
  new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN" }).format(
    amount,
  );
export const displayDate = (value: string) => new Date(value).toLocaleString();

export function Heading({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="heading">
      <div>
        <h2>{title}</h2>
        <p>{description}</p>
      </div>
    </div>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <div className="empty">{children}</div>;
}

export function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  );
}

export function ProductOptions({ products }: { products: Product[] }) {
  return <>
    <option value="" disabled>Choose a product</option>
    {products.map((product) => (
      <option value={product.id} key={product.id}>
        {product.name} · {product.unit}
      </option>
    ))}
  </>;
}

export function Status({ value }: { value: string }) {
  return (
    <span
      className={`pill ${value === "fulfilled" || value === "received" ? "green" : "amber"}`}
    >
      {value}
    </span>
  );
}

export function RequestCard({
  request,
  action,
}: {
  request: Need;
  action?: ReactNode;
}) {
  return (
    <div className="record">
      <div className="record-head">
        <div className="record-product">
          <SupplyIcon name={request.product_name} category={request.category} />
          <div>
          <h3>{request.product_name}</h3>
          <div className="muted">
            Request #{request.id} · {request.organization_name}
          </div>
          </div>
        </div>
        <Status value={request.status} />
      </div>
      <div className="details">
        <span>
          {request.available_need} {request.unit} still needed
        </span>
        <span>Needed by {request.needed_by}</span>
        <span>{request.category}</span>
      </div>
      {action && <div className="actions">{action}</div>}
    </div>
  );
}

export interface LabelData {
  type: string;
  code: string;
  product: string;
  batch: string;
  quantity: string;
  from: string;
  to: string;
  declaredValue?: string;
}

export function RoutingLabel({ label }: { label: LabelData | null }) {
  if (!label) return null;
  return (
    <div className="labelprint">
      <header className="labelprint-brand">
        <img src="/brand/supplybridge-logo.png" alt="Supply Bridge" />
        <span>{label.type}</span>
      </header>
      <h2>Transfer handoff label</h2>
      <p>
        <code>{label.code}</code>
      </p>
      <p>
        <b>{label.product}</b>
        <br />
        Batch {label.batch} · {label.quantity}
      </p>
      <p>
        From {label.from}
        <br />
        To {label.to}
      </p>
      {label.declaredValue && <p><b>Declared transfer value:</b> {label.declaredValue}</p>}
      <section className="handoff-record">
        <h3>Handoff confirmation</h3>
        <div><span>Prepared by</span><i /></div>
        <div><span>Pickup / dispatch date &amp; time</span><i /></div>
        <div><span>Carrier or driver reference</span><i /></div>
        <div><span>Sender signature</span><i /></div>
        <div><span>Receiver signature</span><i /></div>
      </section>
      <p>
        Verify package, batch, quantity and handling requirements before
        acceptance.
      </p>
    </div>
  );
}
