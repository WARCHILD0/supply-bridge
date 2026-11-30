import { useState, type FormEvent } from "react";
import Image from "next/image";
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
import type { EscrowPayment, SupplierOrder, Transfer } from "../types";

function TransferTimeline({ transfer, escrow }: { transfer: Transfer; escrow?: EscrowPayment }) {
  const funded = escrow?.status === "funded" || escrow?.status === "released";
  const dispatched = transfer.status === "dispatched" || transfer.status === "received";
  const received = transfer.status === "received";
  const steps = [
    { label: "Offer accepted", complete: true },
    { label: "Escrow funded", complete: funded },
    { label: "Package dispatched", complete: dispatched },
    { label: "Receipt confirmed", complete: received },
  ];
  const current = steps.findIndex(step => !step.complete);
  return (
    <ol className="transfer-timeline" aria-label="Transfer progress">
      {steps.map((step, index) => (
        <li className={step.complete ? "complete" : index === current ? "current" : ""} key={step.label}>
          <span>{step.complete ? "✓" : index + 1}</span>
          <small>{step.label}</small>
        </li>
      ))}
    </ol>
  );
}

export function Transfers({ print }: { print: (label: LabelData) => void }) {
  const { data, organizationId, run } = useApp();
  const [receipt, setReceipt] = useState<Transfer | null>(null);
  const [payment, setPayment] = useState<Transfer | null>(null);
  const transfers = data.transfers.filter(
    (item) =>
      item.sender_id === organizationId || item.requester_id === organizationId,
  );
  async function receiveTransfer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!receipt) return;
    const values = new FormData(event.currentTarget);
    if (await run(`/transfers/${receipt.id}/receive`, { actor_id: organizationId, label_code: String(values.get("label_code")).trim() })) setReceipt(null);
  }
  async function fundEscrow() {
    if (!payment) return;
    if (await run(`/transfers/${payment.id}/fund-escrow`, { actor_id: organizationId })) setPayment(null);
  }
  return (
    <>
      <Heading
        title="Transfers"
        description="Fund simulated escrow, dispatch the labeled package, then scan the label to release it."
      />
      <div className="notice">Simulated escrow records the agreed value only. No real money, cards, or bank accounts are used.</div>
      <section className="panel">
        {transfers.length ? (
          transfers.map((item) => (
            <div className="record" key={item.id}>
              {(() => {
                const escrow = data.escrows.find(payment => payment.transfer_id === item.id);
                return <>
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
                {escrow && <span>Escrow {escrow.status.replace("_", " ")}</span>}
              </div>
              <TransferTimeline transfer={item} escrow={escrow} />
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
                {item.requester_id === organizationId && item.status === "offered" && escrow?.status === "awaiting_funding" && <button className="button dark small" onClick={() => setPayment(item)}>Pay into escrow · {currency(escrow.amount)}</button>}
                {item.sender_id === organizationId &&
                  item.status === "offered" && escrow?.status === "funded" && (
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
                      onClick={() => setReceipt(item)}
                    >
                      Scan label &amp; confirm receipt
                    </button>
                  )}
              </div>
              </>;
              })()}
            </div>
          ))
        ) : (
          <Empty>No transfers yet. Answer a request to create one.</Empty>
        )}
      </section>
      {payment && <div className="modal-backdrop"><div className="panel modal payment-sheet" role="dialog" aria-modal="true" aria-label="Fund simulated escrow"><button className="dialog-close" onClick={() => setPayment(null)} aria-label="Close payment sheet">×</button><span className="section-label">SIMULATED PAYMENT</span><h2>Fund escrow</h2><p>Your funds stay protected until the receiving facility scans the Supply Bridge label and confirms delivery.</p><div className="saved-card"><div><span>VISA</span><b>•••• 4242</b></div><small>Supply Bridge test card · expires 12/30</small></div><div className="payment-total"><span>Transfer value</span><strong>{currency(data.escrows.find(escrow => escrow.transfer_id === payment.id)?.amount ?? payment.quantity * payment.unit_price)}</strong></div><div className="form-actions"><button className="button secondary" onClick={() => setPayment(null)}>Cancel</button><button className="button dark" onClick={fundEscrow}>Pay with saved card</button></div><small className="simulation-note">Simulation only — no card is charged and no financial data is stored.</small></div></div>}
      {receipt && <div className="modal-backdrop"><div className="panel modal receipt-sheet" role="dialog" aria-modal="true" aria-label="Scan Supply Bridge label"><button className="dialog-close" onClick={() => setReceipt(null)} aria-label="Close receipt confirmation">×</button><span className="section-label">DELIVERY PROOF</span><h2>Scan the Supply Bridge label</h2><p>Review the medicine and route details, then scan or enter the package label to confirm receipt and release the simulated escrow.</p><Image className="receipt-photo" src="/proof/delivery-scan-preview-branded.png" alt="Sealed paracetamol shipment with a branded Supply Bridge transfer label, QR code and barcode beside a scanner" width={1448} height={1080} priority /><form className="fields" onSubmit={receiveTransfer}><Field label="Label code"><input name="label_code" required autoFocus placeholder={receipt.label_code} /></Field><div className="form-actions"><button type="button" className="button secondary" onClick={() => setReceipt(null)}>Cancel</button><button className="button dark">Confirm receipt &amp; release</button></div></form></div></div>}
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
