"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function VerificationReviewButtons({ requestId }: { requestId: string }) {
  const router = useRouter();
  const [note, setNote] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function decide(status: "verified" | "needs_changes" | "rejected") {
    setBusy(true); setMessage("");
    try {
      const response = await fetch(`/api/verifications/${requestId}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status, reviewerNote: note }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Could not save the review.");
      router.refresh();
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not save the review."); } finally { setBusy(false); }
  }
  return <div className="verification-review-actions"><label>Reviewer note<textarea rows={2} value={note} onChange={(event) => setNote(event.target.value)} placeholder="Required when requesting changes" /></label><div><button className="button button-lime button-small" disabled={busy} type="button" onClick={() => decide("verified")}>Verify</button><button className="button button-dark button-small" disabled={busy} type="button" onClick={() => decide("needs_changes")}>Request changes</button><button className="button button-outline button-small" disabled={busy} type="button" onClick={() => decide("rejected")}>Reject</button></div>{message && <p className="form-message" role="alert">{message}</p>}</div>;
}
