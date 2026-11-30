import { useState, type FormEvent } from "react";
import type { Product } from "../types";
import { assistantMode, parseSupplyDescription, type DraftMode, type SupplyDraft } from "../lib/supply-assistant";

interface Props {
  mode: DraftMode;
  products: Product[];
  onDraft: (draft: SupplyDraft) => void;
}

export function SupplyDescription({ mode, products, onDraft }: Props) {
  const [description, setDescription] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const source = assistantMode();

  async function createDraft(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const draft = await parseSupplyDescription(description, products, mode);
      onDraft(draft);
      setMessage(`${draft.source === "firebase" ? "Firebase AI" : "Local parser"} filled the fields below. ${draft.note}`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not prepare a draft. Enter the fields manually.");
    } finally {
      setBusy(false);
    }
  }

  return <form className="supply-description" onSubmit={createDraft}>
    <div className="assistant-heading"><span className="assistant-spark">✳</span><div><strong>Describe {mode === "request" ? "what you need" : "what you can share"}</strong><small>{source === "firebase" ? "Firebase AI drafts the listing for your review" : "Local parsing preview · Firebase AI is not connected"}</small></div></div>
    <label htmlFor={`supply-description-${mode}`} className="visually-hidden">Supply description</label>
    <textarea id={`supply-description-${mode}`} value={description} onChange={event => setDescription(event.target.value)} maxLength={1000} rows={3} placeholder={mode === "request" ? "e.g. We need 40 boxes of surgical masks by 2026-12-03" : "e.g. We have 25 packs of sterile gauze, batch GZ-2702, expiry 2027-02-28"} />
    <div className="assistant-foot"><span>Check every field. Do not enter patient details.</span><button type="submit" disabled={busy || description.trim().length < 8}>{busy ? "Preparing…" : "Fill the form →"}</button></div>
    {message && <p className="assistant-message" role="status">{message}</p>}
  </form>;
}
