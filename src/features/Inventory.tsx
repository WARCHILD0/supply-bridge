import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useApp } from "../context";
import { SupplyDescription } from "../components/SupplyDescription";
import { SelectedSupply, SupplyIcon } from "../components/SupplyIcon";
import type { SupplyDraft } from "../lib/supply-assistant";
import {
  currency,
  Empty,
  Field,
  Heading,
  ProductOptions,
  type LabelData,
} from "../components";

export function Inventory({ print }: { print: (label: LabelData) => void }) {
  const { data, organizationId, run, fulfilmentRequest, openOfferForRequest } = useApp();
  const [productId, setProductId] = useState<number | "">("");
  const [quantity, setQuantity] = useState("");
  const [batch, setBatch] = useState("");
  const [expiry, setExpiry] = useState("");
  const [unitPrice, setUnitPrice] = useState("");
  const mine = data.inventory.filter(
    (stock) => stock.organization_id === organizationId,
  );
  const selectedProduct = data.products.find((product) => product.id === productId);
  const matchingNeeds = useMemo(() => data.requests.filter(request => request.organization_id !== organizationId && request.status === "open" && request.available_need > 0 && mine.some(stock => stock.product_id === request.product_id && stock.quantity > stock.reserved && (!stock.expiry || stock.expiry >= request.needed_by))), [data.requests, mine, organizationId]);

  useEffect(() => {
    if (fulfilmentRequest) {
      setProductId(fulfilmentRequest.product_id);
      setQuantity(String(fulfilmentRequest.available_need));
    }
  }, [fulfilmentRequest]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    const saved = await run("/inventory", {
      organization_id: organizationId,
      product_id: productId,
      batch: String(values.get("batch") || "").trim(),
      quantity: Number(values.get("quantity")),
      expiry: values.get("expiry") || null,
      unit_price: Number(values.get("unit_price")),
    });
    if (saved) {
      form.reset();
      setProductId("");
      setQuantity("");
      setBatch("");
      setExpiry("");
      setUnitPrice("");
      if (fulfilmentRequest) openOfferForRequest(fulfilmentRequest);
    }
  }

  function applyDraft(draft: SupplyDraft) {
    setProductId(draft.productId ?? "");
    setQuantity(draft.quantity === null ? "" : String(draft.quantity));
    setBatch(draft.batch);
    setExpiry(draft.expiry);
    setUnitPrice(draft.unitPrice === null ? "" : String(draft.unitPrice));
  }

  function scan(value: string) {
    const product = data.products.find(
      (item) => item.code.toLowerCase() === value.trim().toLowerCase(),
    );
    setProductId(product?.id ?? "");
  }

  return (
    <>
      <Heading
        title="My inventory"
        description="List available stock using its product code or product name."
      />
      {fulfilmentRequest && <div className="notice workflow-notice"><strong>Ready to fulfil {fulfilmentRequest.organization_name}'s request.</strong> The item and recommended quantity are filled in below. Save this stock line and you will return to the offer.</div>}
      {matchingNeeds.length > 0 && <section className="panel inventory-matches"><div className="panel-title"><div><span className="section-label">READY TO OFFER</span><h3>Network needs your stock can fulfil</h3></div><span className="count-chip">{matchingNeeds.length}</span></div>{matchingNeeds.slice(0, 3).map(request => <div className="record compact-record" key={request.id}><div><strong>{request.product_name}</strong><div className="muted">{request.organization_name} · {request.available_need} {request.unit} needed by {request.needed_by}</div></div><button className="button dark small" onClick={() => openOfferForRequest(request)}>Offer stock →</button></div>)}</section>}
      <div className="grid">
        <section className="panel">
          <h3>Add stock</h3>
          <SupplyDescription mode="stock" products={data.products} onDraft={applyDraft} />
          <form className="fields" onSubmit={submit}>
            <Field label="Scan or enter product code">
              <input
                placeholder="e.g. SUP-MASK-50"
                onChange={(event) => scan(event.target.value)}
              />
            </Field>
            <Field label="Product">
              <select
                required
                value={productId}
                onChange={(event) => setProductId(event.target.value ? Number(event.target.value) : "")}
              >
                <ProductOptions products={data.products} />
              </select>
            </Field>
            <div className="field full">
              <SelectedSupply product={selectedProduct} />
            </div>
            <Field label="Batch / lot">
              <input
                name="batch"
                required
                maxLength={80}
                placeholder="Printed on package"
                value={batch}
                onChange={event => setBatch(event.target.value)}
              />
            </Field>
            <Field label="Quantity">
              <input name="quantity" type="number" min="1" required value={quantity} onChange={event => setQuantity(event.target.value)} />
            </Field>
            <Field label="Expiry date">
              <input name="expiry" type="date" value={expiry} onChange={event => setExpiry(event.target.value)} />
            </Field>
            <Field label="Unit transfer price (₦)">
              <input
                name="unit_price"
                type="number"
                min="0"
                step="0.01"
                required
                value={unitPrice}
                onChange={event => setUnitPrice(event.target.value)}
              />
            </Field>
            <div className="form-actions">
              <button className="button dark">List available stock</button>
            </div>
          </form>
        </section>
        <section className="panel">
          <h3>Available from your facility</h3>
          {mine.length ? (
            mine.map((stock) => (
              <div className="record" key={stock.id}>
                <div className="record-head">
                  <div className="record-product">
                    <SupplyIcon name={stock.product_name} category={stock.category} code={stock.product_code} />
                    <div>
                    <h3>{stock.product_name}</h3>
                    <div className="muted">
                      {stock.label_code} · Batch {stock.batch}
                    </div>
                    </div>
                  </div>
                  <span
                    className={`pill ${stock.category === "Medicine" ? "amber" : "green"}`}
                  >
                    {stock.category}
                  </span>
                </div>
                <div className="details">
                  <span>
                    {stock.quantity - stock.reserved} {stock.unit} available
                  </span>
                  <span>
                    {currency(stock.unit_price)} / {stock.unit}
                  </span>
                  <span>Expiry {stock.expiry || "N/A"}</span>
                </div>
                <div className="actions">
                  <button
                    className="button secondary small"
                    onClick={() =>
                      print({
                        type: "Stock",
                        code: stock.label_code,
                        product: stock.product_name,
                        batch: stock.batch,
                        quantity: `${stock.quantity} ${stock.unit}`,
                        from: stock.organization_name,
                        to: "Inventory listing",
                        declaredValue: currency(stock.quantity * stock.unit_price),
                      })
                    }
                  >
                    Print label
                  </button>
                </div>
              </div>
            ))
          ) : (
            <Empty>No stock listed yet.</Empty>
          )}
        </section>
      </div>
    </>
  );
}
