"use client";

import { useState, type FormEvent } from "react";

type SubmissionState =
  | { status: "idle" | "submitting" }
  | { status: "success"; reference: string }
  | { status: "error"; message: string };

export function ContactForm() {
  const [submission, setSubmission] = useState<SubmissionState>({ status: "idle" });

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmission({ status: "submitting" });
    const form = event.currentTarget;
    const values = new FormData(form);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: values.get("name"),
          email: values.get("email"),
          organization: values.get("organization") || null,
          topic: values.get("topic"),
          message: values.get("message"),
          website: values.get("website"),
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.detail || "Your message could not be submitted");
      form.reset();
      setSubmission({ status: "success", reference: result.reference || "received" });
    } catch (error) {
      setSubmission({ status: "error", message: error instanceof Error ? error.message : "Your message could not be submitted" });
    }
  }

  return <form className="contact-form" onSubmit={submit}>
    <div className="contact-form-fields">
      <label>Full name<input name="name" minLength={2} maxLength={120} autoComplete="name" required /></label>
      <label>Work email<input name="email" type="email" maxLength={254} autoComplete="email" required /></label>
      <label>Organization <span>Optional</span><input name="organization" maxLength={160} autoComplete="organization" /></label>
      <label>What can we help with?<select name="topic" defaultValue="general" required><option value="general">General enquiry</option><option value="network">Joining the network</option><option value="support">Workspace support</option><option value="partnership">Partnership</option></select></label>
    </div>
    <label className="contact-message">Message<textarea name="message" minLength={20} maxLength={2000} rows={7} required placeholder="Tell us what you need help with…" /></label>
    <label className="contact-honeypot" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
    <div className="contact-form-actions">
      <button className="public-button primary" disabled={submission.status === "submitting"}>{submission.status === "submitting" ? "Sending…" : "Send message →"}</button>
      <small>We usually review enquiries during support hours.</small>
    </div>
    {submission.status === "success" && <div className="contact-form-status success" role="status"><strong>Message received.</strong><span>Keep reference {submission.reference} for follow-up.</span></div>}
    {submission.status === "error" && <div className="contact-form-status error" role="alert">{submission.message}</div>}
  </form>;
}
