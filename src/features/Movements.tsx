import { useState, type FormEvent } from "react";
import { useApp } from "../context";
import {
  currency,
  displayDate,
  Empty,
  Field,
  Heading,
  Status,
  type LabelData,
} from "../components";
import type { SupplierOrder } from "../types";

export function Transfers({ print }: { print: (label: LabelData) => void }) {
  const { data, organizationId, run } = useApp();
  const transfers = data.transfers.filter(
    (item) =>
      item.sender_id === organizationId || item.requester_id === organizationId,
  );
  return (
    <>
      <Heading
        title="Transfers"
        description="Every movement has a routing label and receiving confirmation."
      />
      <section className="panel">
        {transfers.length ? (
          transfers.map((item) => (
            <div className="record" key={item.id}>
              <div className="record-head">
                <div>
                  <h3>{item.product_name}</h3>
                  <div className="muted">
                    {item.label_code} · {item.sender_name} →{" "}
                    {item.receiver_name}
                  </div>
                </div>
                <Status value={item.status} />
              </div>
              <div className="details">
                <span>
                  {item.quantity} {item.unit}
                </span>
                <span>Batch {item.batch}</span>
                <span>{currency(item.quantity * item.unit_price)} total</span>
                <span>Expiry {item.expiry || "N/A"}</span>
              </div>
              <div className="actions">
                <button
                  className="button secondary small"
                  onClick={() =>
                    print({
                      type: "Transfer",
                      code: item.label_code,
                      product: item.product_name,
                      batch: item.batch,
                      quantity: `${item.quantity} ${item.unit}`,
                      from: item.sender_name,
                      to: item.receiver_name,
                      declaredValue: currency(item.quantity * item.unit_price),
                    })
                  }
                >
                  Print routing label
                </button>
                {item.sender_id === organizationId &&
                  item.status === "offered" && (
                    <button
                      className="button dark small"
                      onClick={() =>
                        run(`/transfers/${item.id}/dispatch`, {
                          actor_id: organizationId,
                        })
                      }
                    >
                      Mark dispatched
                    </button>
                  )}
                {item.requester_id === organizationId &&
                  item.status === "dispatched" && (
                    <button
                      className="button dark small"
                      onClick={() =>
                        run(`/transfers/${item.id}/receive`, {
                          actor_id: organizationId,
                        })
                      }
                    >
                      Confirm received
                    </button>
                  )}
              </div>
            </div>
          ))
        ) : (
          <Empty>No transfers yet. Answer a request to create one.</Empty>
        )}
      </section>
    </>
  );
}

export function Orders({ print }: { print: (label: LabelData) => void }) {
  const { data, organizationId, run } = useApp();
  const supplier =
    data.organizations.find((item) => item.id === organizationId)?.role ===
    "supplier";
  const orders = data.orders.filter((item) =>
    supplier
      ? item.supplier_id === organizationId
      : item.requester_id === organizationId,
  );
  const [receipt, setReceipt] = useState<SupplierOrder | null>(null);

  async function receive(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!receipt) return;
    const values = new FormData(event.currentTarget);
    if (
      await run(`/orders/${receipt.id}/receive`, {
        actor_id: organizationId,
        batch: String(values.get("batch")).trim(),
        expiry: values.get("expiry") || null,
      })
    )
      setReceipt(null);
  }

  return (
    <>
      <Heading
        title="Supplier orders"
        description={
          supplier
            ? "Dispatch orders placed with your organization."
            : "Source unmet demand through an approved supplier."
        }
      />
      <section className="panel">
        {orders.length ? (
          orders.map((item) => (
            <div className="record" key={item.id}>
              <div className="record-head">
                <div>
                  <h3>{item.product_name}</h3>
                  <div className="muted">
                    {item.label_code} · {item.supplier_name} → {item.buyer_name}
                  </div>
                </div>
                <Status value={item.status} />
              </div>
              <div className="details">
                <span>
                  {item.quantity} {item.unit}
                </span>
                <span>{currency(item.unit_price)} each</span>
                <span>{currency(item.quantity * item.unit_price)} total</span>
              </div>
              <div className="actions">
                <button
                  className="button secondary small"
                  onClick={() =>
                    print({
                      type: "Supplier order",
                      code: item.label_code,
                      product: item.product_name,
                      batch: "Check on receipt",
                      quantity: `${item.quantity} ${item.unit}`,
                      from: item.supplier_name,
                      to: item.buyer_name,
                      declaredValue: currency(item.quantity * item.unit_price),
                    })
                  }
                >
                  Print order label
                </button>
                {supplier && item.status === "placed" && (
                  <button
                    className="button dark small"
                    onClick={() =>
                      run(`/orders/${item.id}/dispatch`, {
                        actor_id: organizationId,
                      })
                    }
                  >
                    Mark dispatched
                  </button>
                )}
                {!supplier && item.status === "dispatched" && (
                  <button
                    className="button dark small"
                    onClick={() => setReceipt(item)}
                  >
                    Confirm received
                  </button>
                )}
              </div>
            </div>
          ))
        ) : (
          <Empty>No supplier orders yet.</Empty>
        )}
      </section>
      {receipt && (
        <div className="modal-backdrop">
          <div
            className="panel modal"
            role="dialog"
            aria-modal="true"
            aria-label="Confirm supplier delivery"
          >
            <h2>Receive {receipt.product_name}</h2>
            <p>
              Check the physical package before entering its batch and expiry.
            </p>
            <form className="fields" onSubmit={receive}>
              <Field label="Delivered batch">
                <input name="batch" required maxLength={80} />
              </Field>
              <Field label="Expiry date">
                <input name="expiry" type="date" />
              </Field>
              <div className="form-actions">
                <button
                  type="button"
                  className="button secondary"
                  onClick={() => setReceipt(null)}
                >
                  Cancel
                </button>
                <button className="button dark">Add to inventory</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

export function History() {
  const { data, organizationId } = useApp();
  const transfers = data.transfers
    .filter(
      (item) =>
        item.sender_id === organizationId ||
        item.requester_id === organizationId,
    )
    .map((item) => ({
      type: "Transfer",
      id: item.label_code,
      name: item.product_name,
      quantity: item.quantity,
      unit: item.unit,
      total: item.quantity * item.unit_price,
      status: item.status,
      date: item.created_at,
      partner:
        item.sender_id === organizationId
          ? item.receiver_name
          : item.sender_name,
    }));
  const orders = data.orders
    .filter(
      (item) =>
        item.supplier_id === organizationId ||
        item.requester_id === organizationId,
    )
    .map((item) => ({
      type: "Supplier order",
      id: item.label_code,
      name: item.product_name,
      quantity: item.quantity,
      unit: item.unit,
      total: item.quantity * item.unit_price,
      status: item.status,
      date: item.created_at,
      partner:
        item.supplier_id === organizationId
          ? item.buyer_name
          : item.supplier_name,
    }));
  const movements = [...transfers, ...orders].sort((a, b) =>
    b.date.localeCompare(a.date),
  );
  return (
    <>
      <Heading
        title="History"
        description="Review each movement, partner, quantity and recorded price."
      />
      <section className="panel">
        {movements.length ? (
          movements.map((item) => (
            <div className="record" key={item.id}>
              <div className="record-head">
                <div>
                  <h3>{item.name}</h3>
                  <div className="muted">
                    {item.type} · {item.id} · {item.partner}
                  </div>
                </div>
                <strong>{currency(item.total)}</strong>
              </div>
              <div className="details">
                <span>
                  {item.quantity} {item.unit}
                </span>
                <span>{item.status}</span>
                <span>{displayDate(item.date)}</span>
              </div>
            </div>
          ))
        ) : (
          <Empty>Transactions will appear here.</Empty>
        )}
      </section>
    </>
  );
}
