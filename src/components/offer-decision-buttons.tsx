"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function OfferDecisionButtons({ offerId, role, status }: { offerId: string; role: "researcher" | "supporter"; status: string }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [terms, setTerms] = useState("");
  const [note, setNote] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  async function decide(action: string) {
    setIsSaving(true); setMessage("");
    try {
      const response = await fetch(`/api/offers/${offerId}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action, agreedTerms: terms, responseNote: note }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Could not update the offer.");
      router.refresh();
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not update the offer."); } finally { setIsSaving(false); }
  }

  if (role === "supporter" && status === "revised") return <div className="offer-decision"><p className="offer-response">The researcher proposed updated terms. Review them above, then confirm or decline.</p><button className="button button-lime button-small" disabled={isSaving} type="button" onClick={() => decide("confirm")}>Confirm revised terms</button><button className="button button-outline button-small" disabled={isSaving} type="button" onClick={() => decide("decline_revision")}>Decline</button>{message && <span className="form-message">{message}</span>}</div>;
  if (role !== "researcher" || status !== "pending") return null;

  return <div className="offer-decision offer-decision-review"><label>Agreed or proposed terms <span className="field-hint">Optional when accepting; required to propose a change</span><textarea rows={3} maxLength={2000} value={terms} onChange={(event) => setTerms(event.target.value)} placeholder="Clarify what both sides have agreed, or enter the terms you want to propose." /></label><label>Message to supporter <span className="field-hint">Optional</span><textarea rows={2} maxLength={1000} value={note} onChange={(event) => setNote(event.target.value)} placeholder="Add context or a short response." /></label><div className="offer-decision-actions"><button className="button button-lime button-small" disabled={isSaving} type="button" onClick={() => decide("accept")}>Accept offer</button><button className="button button-dark button-small" disabled={isSaving || terms.trim().length < 3} type="button" onClick={() => decide("revise")}>Propose changed terms</button><button className="button button-outline button-small" disabled={isSaving} type="button" onClick={() => decide("decline")}>Decline</button></div>{message && <span className="form-message">{message}</span>}</div>;
}
