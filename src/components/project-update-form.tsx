"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

type MilestoneOption = { id: string; title: string };

export function ProjectUpdateForm({ projectId, milestones }: { projectId: string; milestones: MilestoneOption[] }) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [milestoneId, setMilestoneId] = useState("");
  const [evidenceUrl, setEvidenceUrl] = useState("");
  const [message, setMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setIsSaving(true);
    try {
      const response = await fetch(`/api/projects/${projectId}/updates`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title, body, milestoneId, evidenceUrl }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Could not publish the update.");
      setTitle(""); setBody(""); setMilestoneId(""); setEvidenceUrl("");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not publish the update.");
    } finally { setIsSaving(false); }
  }

  return <form className="update-form" onSubmit={submit}><div className="form-section-heading"><div><p className="eyebrow">SHARE PROGRESS</p><span>Make the next proof point visible.</span></div></div><label>Update title<input required minLength={3} maxLength={140} value={title} onChange={(event) => setTitle(event.target.value)} placeholder="e.g. Field data collection is complete" /></label><label>What changed?<textarea required minLength={10} rows={4} maxLength={2000} value={body} onChange={(event) => setBody(event.target.value)} placeholder="Tell supporters what moved, what you learned, or what is blocked." /></label><label>Related milestone <span className="field-hint">Optional</span><select value={milestoneId} onChange={(event) => setMilestoneId(event.target.value)}><option value="">Choose a milestone</option>{milestones.map((milestone) => <option key={milestone.id} value={milestone.id}>{milestone.title}</option>)}</select></label><label>Evidence link <span className="field-hint">Optional</span><input type="url" value={evidenceUrl} onChange={(event) => setEvidenceUrl(event.target.value)} placeholder="https://..." /></label>{message && <p className="form-message" role="alert">{message}</p>}<button className="button button-dark" disabled={isSaving} type="submit">{isSaving ? "Publishing..." : "Publish update"}</button></form>;
}
