"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { labelResourceKind, resourceKinds, type ResourceKind } from "@/lib/project-constants";

type Gap = { id: string; kind: ResourceKind; description: string; targetAmount: number | null };

export function OfferForm({ projectId, gaps }: { projectId: string; gaps: Gap[] }) {
  const router = useRouter();
  const [kind, setKind] = useState<ResourceKind>(gaps[0]?.kind ?? "funding");
  const [resourceGapId, setResourceGapId] = useState(gaps[0]?.id ?? "");
  const [details, setDetails] = useState("");
  const [expectations, setExpectations] = useState("");
  const [amount, setAmount] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);
  const [isSending, setIsSending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setIsSending(true);
    try {
      const response = await fetch(`/api/projects/${projectId}/offers`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind, resourceGapId, details, amount, expectations }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Could not send your offer.");
      setSent(true);
      router.refresh();
    } catch (error) {
      const text = error instanceof Error ? error.message : "Could not send your offer.";
      setMessage(text.includes("Sign in") ? `${text} Use the sign-in link below to continue.` : text);
    } finally { setIsSending(false); }
  }

  if (sent) return <div className="offer-success"><span className="owner-label">OFFER SENT</span><h3>The researcher has your offer.</h3><p>They can review the details and respond from their ProFund dashboard. No payment was taken.</p><Link className="text-link" href="/dashboard">Track your offers -&gt;</Link></div>;

  return <form className="offer-form" onSubmit={submit}><div className="form-section-heading"><div><p className="eyebrow">MAKE AN OFFER</p><span>Support beyond money.</span></div></div>{gaps.length > 0 && <label>Connect it to a gap<select value={resourceGapId} onChange={(event) => { const id = event.target.value; setResourceGapId(id); const gap = gaps.find((item) => item.id === id); if (gap) setKind(gap.kind); }}>{gaps.map((gap) => <option key={gap.id} value={gap.id}>{labelResourceKind(gap.kind)} — {gap.description.slice(0, 70)}</option>)}</select></label>}<label>Offer type<select value={kind} onChange={(event) => setKind(event.target.value as ResourceKind)}>{resourceKinds.map((resourceKind) => <option key={resourceKind} value={resourceKind}>{labelResourceKind(resourceKind)}</option>)}</select></label><label>What can you provide?<textarea required minLength={10} rows={4} maxLength={2000} value={details} onChange={(event) => setDetails(event.target.value)} placeholder="Describe the resource, access, dataset, or expertise you can provide." /></label>{kind === "funding" && <label>Amount in Naira <span className="field-hint">Optional</span><input type="number" min="0" step="1000" value={amount} onChange={(event) => setAmount(event.target.value)} placeholder="e.g. 100000" /></label>}<label>What would you like in return? <span className="field-hint">Optional</span><textarea rows={3} maxLength={1000} value={expectations} onChange={(event) => setExpectations(event.target.value)} placeholder="For example: progress updates, acknowledgement, a findings briefing, or no specific return." /></label>{message && <p className="form-message" role="alert">{message} {message.includes("sign-in") && <Link href="/auth/sign-in">Sign in</Link>}</p>}<button className="button button-lime" disabled={isSending} type="submit">{isSending ? "Sending..." : "Send support offer"}</button><p className="support-note">This is a non-binding support conversation. ProFund does not process payments or investments here.</p></form>;
}
