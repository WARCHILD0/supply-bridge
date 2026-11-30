import { useEffect, useState, type FormEvent } from "react";
import { useApp } from "../context";
import { SupplyDescription } from "../components/SupplyDescription";
import { SelectedSupply } from "../components/SupplyIcon";
import type { SupplyDraft } from "../lib/supply-assistant";
import {
  currency,
  Empty,
  Field,
  Heading,
  ProductOptions,
  RequestCard,
} from "../components";
import type { Need } from "../types";

export function Requests() {
  const { data, organizationId, run, navigate, requestsView, startRequest, fulfilmentRequest, listStockForRequest, clearFulfilmentRequest } = useApp();
  const [offer, setOffer] = useState<Need | null>(null);
  const [order, setOrder] = useState<Need | null>(null);
  const [details, setDetails] = useState<Need | null>(null);
  const [offerInventoryId, setOfferInventoryId] = useState<number | null>(null);
  const [offerQuantity, setOfferQuantity] = useState("");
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
  const selectedOfferStock = stock.find(item => item.id === offerInventoryId) || stock[0];

  function openOffer(request: Need) {
    const firstEligibleStock = data.inventory.find(
      item => item.organization_id === organizationId && item.product_id === request.product_id && item.quantity > item.reserved && (!item.expiry || item.expiry >= request.needed_by),
    );
    setOffer(request);
    setOfferInventoryId(firstEligibleStock?.id ?? null);
    setOfferQuantity(firstEligibleStock ? String(Math.min(firstEligibleStock.quantity - firstEligibleStock.reserved, request.available_need)) : "");
  }

  useEffect(() => {
    if (!fulfilmentRequest || fulfilmentRequest.organization_id === organizationId) return;
    const hasEligibleStock = data.inventory.some(item => item.organization_id === organizationId && item.product_id === fulfilmentRequest.product_id && item.quantity > item.reserved && (!item.expiry || item.expiry >= fulfilmentRequest.needed_by));
    if (hasEligibleStock) {
      openOffer(fulfilmentRequest);
      clearFulfilmentRequest();
    }
  }, [fulfilmentRequest, data.inventory, organizationId]);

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
    ) {
      setOffer(null);
      navigate("transfers");
    }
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
        title={requestsView === "network" ? "Network needs" : "Requests"}
        description={requestsView === "network" ? "Choose a facility need to review or fulfil with stock you have available." : "Create and manage the items your facility needs from the network."}
      />
      {requestsView === "network" ? (
        <>
          <section className="panel">
            <div className="panel-title"><div><span className="section-label">SHARED NETWORK</span><h3>Requests from other facilities</h3></div><button className="button secondary small" onClick={startRequest}>Create my request</button></div>
            {others.length ? (
              others.map((request) => (
                <RequestCard
                  key={request.id}
                  request={request}
                  action={<><button className="button secondary small" onClick={() => setDetails(request)}>View request</button><button className="button dark small" onClick={() => openOffer(request)}>Fulfil request</button></>}
                />
              ))
            ) : <Empty>No open requests right now.</Empty>}
          </section>
        </>
      ) : <>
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
                action={<><button className="button secondary small" onClick={() => setDetails(request)}>View request</button>{request.available_need > 0 && supplier && <button className="button dark small" onClick={() => setOrder(request)}>Source from supplier</button>}</>}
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
              action={<><button className="button secondary small" onClick={() => setDetails(request)}>View request</button><button className="button dark small" onClick={() => openOffer(request)}>Offer stock</button></>}
            />
          ))
        ) : (
          <Empty>No open requests right now.</Empty>
        )}
      </section>
      </>}
      {offer && (
        <div className="modal-backdrop">
          <div
            className="panel modal"
            role="dialog"
            aria-modal="true"
            aria-label="Offer stock"
          >
            <h2>Offer {offer.product_name}</h2>
            <p>Fulfil part or all of {offer.organization_name}'s request. Supply Bridge records the agreed transfer value and holds it in simulated escrow until the recipient confirms the labeled package.</p>
            {stock.length ? (
              <form className="fields" onSubmit={offerStock}>
                <Field label="Available batch">
                  <select name="inventory_id" value={selectedOfferStock?.id || ""} onChange={event => { const id = Number(event.target.value); const nextStock = stock.find(item => item.id === id); setOfferInventoryId(id); setOfferQuantity(nextStock ? String(Math.min(nextStock.quantity - nextStock.reserved, offer.available_need)) : ""); }}>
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
                    max={Math.min(offer.available_need, selectedOfferStock ? selectedOfferStock.quantity - selectedOfferStock.reserved : offer.available_need)}
                    required
                    value={offerQuantity}
                    onChange={event => setOfferQuantity(event.target.value)}
                  />
                </Field>
                {selectedOfferStock && <div className="offer-value full"><span>Recorded transfer price</span><strong>{currency(selectedOfferStock.unit_price)} / {selectedOfferStock.unit}</strong><small>Estimated value: {currency((Number(offerQuantity) || 0) * selectedOfferStock.unit_price)}. Funds are held in simulated escrow until the recipient confirms the label.</small></div>}
                <div className="form-actions">
                  <button
                    type="button"
                    className="button secondary"
                    onClick={() => setOffer(null)}
                  >
                    Cancel
                  </button>
                  <button className="button dark">Create transfer &amp; print label</button>
                </div>
              </form>
            ) : (
              <>
                <Empty>List this product now and we will bring you back here ready to offer it.</Empty>
                <div className="form-actions"><button className="button secondary" onClick={() => { setOffer(null); listStockForRequest(offer); }}>Add matching stock</button><button className="button secondary" onClick={() => setOffer(null)}>Cancel</button></div>
              </>
            )}
          </div>
        </div>
      )}
      {details && (
        <div className="modal-backdrop">
          <div className="panel modal request-detail" role="dialog" aria-modal="true" aria-label="Request details">
            <button className="dialog-close" onClick={() => setDetails(null)} aria-label="Close request details">×</button>
            <span className="section-label">REQUEST #{details.id}</span>
            <h2>{details.product_name}</h2>
            <div className="request-detail-grid"><div><small>STATUS</small><strong>{details.status}</strong></div><div><small>REMAINING</small><strong>{details.available_need} {details.unit}</strong></div><div><small>NEEDED BY</small><strong>{details.needed_by}</strong></div><div><small>REQUESTED BY</small><strong>{details.organization_name}</strong></div></div>
            <p>{details.organization_id === organizationId ? "This request is visible to eligible network holders. You can source its outstanding quantity directly from a supplier." : "If you have eligible stock, create a transfer offer. The recipient can then track dispatch and receipt."}</p>
            <div className="form-actions"><button className="button secondary" onClick={() => setDetails(null)}>Close</button>{details.organization_id === organizationId && details.available_need > 0 && supplier && <button className="button dark" onClick={() => { setDetails(null); setOrder(details); }}>Source from supplier</button>}{details.organization_id !== organizationId && <button className="button dark" onClick={() => { setDetails(null); openOffer(details); }}>Offer stock</button>}</div>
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
            <p>Supplier: {supplier.name}. Confirm the quoted price to turn this open request into a tracked supplier order.</p>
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
