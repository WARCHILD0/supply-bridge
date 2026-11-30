import { useState, type FormEvent } from "react";
import { useApp } from "../context";
import { SupplyDescription } from "../components/SupplyDescription";
import { SelectedSupply } from "../components/SupplyIcon";
import type { SupplyDraft } from "../lib/supply-assistant";
import {
  Empty,
  Field,
  Heading,
  ProductOptions,
  RequestCard,
} from "../components";
import type { Need } from "../types";

export function Requests() {
  const { data, organizationId, run, navigate } = useApp();
  const [offer, setOffer] = useState<Need | null>(null);
  const [order, setOrder] = useState<Need | null>(null);
  const [productId, setProductId] = useState<number | "">("");
  const [quantity, setQuantity] = useState("");
  const [neededBy, setNeededBy] = useState("");
  const own = data.requests.filter(
    (request) => request.organization_id === organizationId,
  );
  const others = data.requests.filter(
    (request) =>
      request.organization_id !== organizationId &&
      request.status === "open" &&
      request.available_need > 0,
  );
  const stock = offer
    ? data.inventory.filter(
        (item) =>
          item.organization_id === organizationId &&
          item.product_id === offer.product_id &&
          item.quantity > item.reserved &&
          (!item.expiry || item.expiry >= offer.needed_by),
      )
    : [];
  const supplier = data.organizations.find(
    (item) => item.role === "supplier" && item.verified,
  );
  const selectedProduct = data.products.find((product) => product.id === productId);

  function applyDraft(draft: SupplyDraft) {
    setProductId(draft.productId ?? "");
    setQuantity(draft.quantity === null ? "" : String(draft.quantity));
    setNeededBy(draft.neededBy);
  }

  async function requestItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    if (
      await run("/requests", {
        organization_id: organizationId,
        product_id: Number(values.get("product_id")),
        quantity: Number(values.get("quantity")),
        needed_by: values.get("needed_by"),
      })
    ) {
      form.reset();
      setProductId("");
      setQuantity("");
      setNeededBy("");
      navigate("finder");
    }
  }

  async function offerStock(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!offer) return;
    const values = new FormData(event.currentTarget);
    if (
      await run(`/requests/${offer.id}/offer`, {
        actor_id: organizationId,
        inventory_id: Number(values.get("inventory_id")),
        quantity: Number(values.get("quantity")),
      })
    )
      setOffer(null);
  }

  async function placeOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!order || !supplier) return;
    const values = new FormData(event.currentTarget);
    if (
      await run("/orders", {
        actor_id: organizationId,
        request_id: order.id,
        supplier_id: supplier.id,
        quantity: Number(values.get("quantity")),
        unit_price: Number(values.get("unit_price")),
      })
    )
      setOrder(null);
  }

  return (
    <>
      <Heading
        title="Requests"
        description="Matching stock holders see each request in the network."
      />
      <div className="grid">
        <section className="panel">
          <h3>Request an item</h3>
          <SupplyDescription mode="request" products={data.products} onDraft={applyDraft} />
          <form className="fields" onSubmit={requestItem}>
            <Field label="Item">
              <select name="product_id" required value={productId} onChange={event => setProductId(event.target.value ? Number(event.target.value) : "")}>
                <ProductOptions products={data.products} />
              </select>
            </Field>
            <div className="field full">
              <SelectedSupply product={selectedProduct} />
            </div>
            <Field label="Quantity">
              <input name="quantity" type="number" min="1" required value={quantity} onChange={event => setQuantity(event.target.value)} />
            </Field>
            <Field label="Needed by">
              <input
                name="needed_by"
                type="date"
                min={new Date().toISOString().slice(0, 10)}
                required
                value={neededBy}
                onChange={event => setNeededBy(event.target.value)}
              />
            </Field>
            <div className="form-actions">
              <button className="button dark">Send request to network</button>
            </div>
          </form>
        </section>
        <section className="panel">
          <h3>My requests</h3>
          {own.length ? (
            own.map((request) => (
              <RequestCard
                key={request.id}
                request={request}
                action={
                  request.available_need > 0 &&
                  supplier && (
                    <button
                      className="button secondary small"
                      onClick={() => setOrder(request)}
                    >
                      Order from supplier
                    </button>
                  )
                }
              />
            ))
          ) : (
            <Empty>No requests yet.</Empty>
          )}
        </section>
      </div>
      <section className="panel">
        <h3>Requests from other facilities</h3>
        {others.length ? (
          others.map((request) => (
            <RequestCard
              key={request.id}
              request={request}
              action={
                <button
                  className="button dark small"
                  onClick={() => setOffer(request)}
                >
                  Offer stock
                </button>
              }
            />
          ))
        ) : (
          <Empty>No open requests right now.</Empty>
        )}
      </section>
      {offer && (
        <div className="modal-backdrop">
          <div
            className="panel modal"
            role="dialog"
            aria-modal="true"
            aria-label="Offer stock"
          >
            <h2>Offer {offer.product_name}</h2>
            <p>Fulfil part or all of {offer.organization_name}'s request.</p>
            {stock.length ? (
              <form className="fields" onSubmit={offerStock}>
                <Field label="Available batch">
                  <select name="inventory_id">
                    {stock.map((item) => (
                      <option value={item.id} key={item.id}>
                        {item.batch} · {item.quantity - item.reserved} available
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Quantity">
                  <input
                    name="quantity"
                    type="number"
                    min="1"
                    max={offer.available_need}
                    required
                  />
                </Field>
                <div className="form-actions">
                  <button
                    type="button"
                    className="button secondary"
                    onClick={() => setOffer(null)}
                  >
                    Cancel
                  </button>
                  <button className="button dark">Reserve and offer</button>
                </div>
              </form>
            ) : (
              <>
                <Empty>
                  List matching stock first, then return to this request.
                </Empty>
                <button
                  className="button secondary"
                  onClick={() => setOffer(null)}
                >
                  Close
                </button>
              </>
            )}
          </div>
        </div>
      )}
      {order && supplier && (
        <div className="modal-backdrop">
          <div
            className="panel modal"
            role="dialog"
            aria-modal="true"
            aria-label="Order from supplier"
          >
            <h2>Order {order.product_name}</h2>
            <p>Supplier: {supplier.name}. Enter the confirmed quoted price.</p>
            <form className="fields" onSubmit={placeOrder}>
              <Field label="Quantity">
                <input
                  name="quantity"
                  type="number"
                  min="1"
                  max={order.available_need}
                  defaultValue={order.available_need}
                  required
                />
              </Field>
              <Field label="Unit price (₦)">
                <input
                  name="unit_price"
                  type="number"
                  min="0"
                  step="0.01"
                  required
                />
              </Field>
              <div className="form-actions">
                <button
                  type="button"
                  className="button secondary"
                  onClick={() => setOrder(null)}
                >
                  Cancel
                </button>
                <button className="button dark">Place order</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
