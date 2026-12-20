"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function OfferDecisionButtons({ offerId }: { offerId: string }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  async function decide(action: "accept" | "decline") {
    setIsSaving(true); setMessage("");
    try {
      const response = await fetch(`/api/offers/${offerId}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Could not update the offer.");
      router.refresh();
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not update the offer."); } finally { setIsSaving(false); }
  }

  return <div className="offer-decision"><button className="button button-lime button-small" disabled={isSaving} type="button" onClick={() => decide("accept")}>Accept</button><button className="button button-outline button-small" disabled={isSaving} type="button" onClick={() => decide("decline")}>Decline</button>{message && <span className="form-message">{message}</span>}</div>;
}
