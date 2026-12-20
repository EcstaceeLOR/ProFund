"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export function MarkRead({ id }: { id: string }) {
  const router = useRouter();
  return <button className="button-reset text-link" type="button" onClick={async () => { await fetch(`/api/notifications/${id}`, { method: "PATCH" }); router.refresh(); }}>Mark read</button>;
}

export function ReportProject({ projectId }: { projectId: string }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("misleading");
  const [details, setDetails] = useState("");
  const [message, setMessage] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const response = await fetch(`/api/projects/${projectId}/reports`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ reason, details }) });
    const result = await response.json();
    setMessage(response.ok ? "Report sent to reviewers." : result.error ?? "Could not send report.");
    if (response.ok) setDetails("");
  }
  return <div className="report-control"><button className="button-reset text-link" type="button" onClick={() => setOpen(!open)}>Report project</button>{open && <form onSubmit={submit}><label>Reason<select value={reason} onChange={(event) => setReason(event.target.value)}><option value="misleading">Misleading claim</option><option value="unsafe">Unsafe content</option><option value="spam">Spam</option><option value="other">Other</option></select></label><label>Context<textarea required minLength={10} rows={3} value={details} onChange={(event) => setDetails(event.target.value)} /></label><button className="button button-dark button-small" type="submit">Send report</button>{message && <p role="status">{message}</p>}</form>}</div>;
}

export function ReviewReport({ id }: { id: string }) {
  const router = useRouter();
  const [note, setNote] = useState("");
  const [message, setMessage] = useState("");
  async function decide(status: "resolved" | "dismissed") {
    const response = await fetch(`/api/reports/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status, reviewerNote: note }) });
    const result = await response.json();
    if (response.ok) router.refresh(); else setMessage(result.error ?? "Could not update report.");
  }
  return <div className="report-review"><textarea rows={2} value={note} onChange={(event) => setNote(event.target.value)} placeholder="Review note" /><button className="button button-lime button-small" type="button" onClick={() => decide("resolved")}>Resolve</button><button className="button button-outline button-small" type="button" onClick={() => decide("dismissed")}>Dismiss</button>{message && <p role="alert">{message}</p>}</div>;
}
