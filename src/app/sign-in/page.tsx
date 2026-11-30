"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { api } from "../../api";

export default function SignInPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const values = new FormData(event.currentTarget);
    try {
      await api("/auth/login", "POST", { email: values.get("email"), password: values.get("password") });
      router.push("/portal");
      router.refresh();
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Could not sign in");
      setBusy(false);
    }
  }

  return <div className="auth-shell"><aside className="auth-story"><Link className="public-brand" href="/"><span className="public-mark">✳</span> supplybridge</Link><div><span className="section-label">YOUR NETWORK, IN ONE PLACE</span><h1>See what care needs next.</h1><p>Pick up where your team left off. Your inventory, requests, orders and transfer history are ready.</p></div><span className="auth-foot">Supply Bridge · Local prototype</span></aside><main className="auth-main"><div className="auth-top">New to Supply Bridge? <Link href="/join">Create a workspace →</Link></div><div className="auth-card"><span className="section-label">WELCOME BACK</span><h2>Sign in to your workspace</h2><p>Enter the email and password you used when joining.</p><form onSubmit={submit}><label>Email address<input name="email" type="email" autoComplete="email" required placeholder="you@hospital.org" /></label><label>Password<input name="password" type="password" autoComplete="current-password" required /></label>{error && <div className="auth-error" role="alert">{error}</div>}<button className="public-button primary" disabled={busy}>{busy ? "Signing in…" : "Continue to workspace →"}</button></form><span className="auth-note">Only your organization can make changes to its stock and orders.</span></div></main></div>;
}
