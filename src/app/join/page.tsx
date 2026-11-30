"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { api } from "../../api";

type OrganizationType = "facility" | "supplier";

export default function JoinPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [type, setType] = useState<OrganizationType>("facility");
  const [organizationName, setOrganizationName] = useState("");
  const [location, setLocation] = useState("");
  const [address, setAddress] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function continueToAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStep(2);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const values = new FormData(event.currentTarget);
    if (values.get("password") !== values.get("confirm_password")) {
      setError("Passwords do not match");
      setBusy(false);
      return;
    }
    try {
      await api("/auth/signup", "POST", {
        name: values.get("name"), email: values.get("email"), password: values.get("password"),
        organization_name: organizationName, organization_type: type, location, address,
      });
      router.push("/portal");
      router.refresh();
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Could not create workspace");
      setBusy(false);
    }
  }

  return <div className="auth-shell"><aside className="auth-story"><Link className="public-brand" href="/"><span className="public-mark">✳</span> supplybridge</Link><div><span className="section-label">A BETTER WAY TO SHARE SUPPLY</span><h1>Start with your organization.</h1><p>Tell us where you work. Then create your own sign-in to manage its stock, requests and orders.</p></div><span className="auth-foot">Supply Bridge · Local prototype</span></aside><main className="auth-main"><div className="auth-top">Already have a workspace? <Link href="/sign-in">Sign in →</Link></div><div className="auth-card"><div className={`step-line ${step === 2 ? "step-two" : ""}`}><span>0{step} / 02</span><div><i /></div></div><span className="section-label">{step === 1 ? "ORGANIZATION" : "YOUR ACCOUNT"}</span><h2>{step === 1 ? "Tell us about your team" : "Create your sign-in"}</h2><p>{step === 1 ? "Set up the workspace your team will use." : `You'll manage ${organizationName} as its first member.`}</p>{step === 1 ? <form key="organization" onSubmit={continueToAccount}><label>Organization type<select value={type} onChange={event => setType(event.target.value as OrganizationType)}><option value="facility">Hospital, clinic or pharmacy</option><option value="supplier">Manufacturer or supplier</option></select></label><label>Organization name<input value={organizationName} onChange={event => setOrganizationName(event.target.value)} minLength={2} required placeholder="e.g. Northside Hospital" /></label><label>City or region<input value={location} onChange={event => setLocation(event.target.value)} minLength={2} required placeholder="e.g. Lagos" /></label><label>Facility address<input value={address} onChange={event => setAddress(event.target.value)} minLength={8} required placeholder="e.g. 14 Marina Road, Lagos Island" /></label><p className="auth-note">For this pilot, we simulate nearby facilities from your address. No live map or delivery routing is used.</p><button className="public-button primary">Continue →</button></form> : <form key="account" onSubmit={submit}><label>Your full name<input name="name" minLength={2} required autoComplete="name" /></label><label>Work email<input name="email" type="email" autoComplete="email" required /></label><label>Password<input name="password" type="password" minLength={12} autoComplete="new-password" required placeholder="At least 12 characters" /></label><label>Confirm password<input name="confirm_password" type="password" minLength={12} autoComplete="new-password" required /></label>{error && <div className="auth-error" role="alert">{error}</div>}<div className="auth-actions"><button type="button" className="back-button" onClick={() => setStep(1)}>← Back</button><button className="public-button primary" disabled={busy}>{busy ? "Creating…" : "Create workspace →"}</button></div></form>}<span className="auth-note">This is a local demo. Facility and supplier verification is simulated.</span></div></main></div>;
}
