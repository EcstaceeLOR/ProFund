"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import type { VerificationRequest } from "@/lib/verification";

export function VerificationForm({ latest }: { latest?: VerificationRequest }) {
  const router = useRouter();
  const [institution, setInstitution] = useState(latest?.institution ?? "");
  const [department, setDepartment] = useState(latest?.department ?? "");
  const [supervisorName, setSupervisorName] = useState(latest?.supervisorName ?? "");
  const [evidenceType, setEvidenceType] = useState<string>(latest?.evidenceType ?? "institution_email");
  const [evidenceUrl, setEvidenceUrl] = useState(latest?.evidenceUrl ?? "");
  const [researcherNote, setResearcherNote] = useState(latest?.researcherNote ?? "");
  const [message, setMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setIsSaving(true); setMessage("");
    try {
      const response = await fetch("/api/verifications", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ institution, department, supervisorName, evidenceType, evidenceUrl, researcherNote }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Could not submit verification.");
      router.refresh(); setMessage("Your evidence is submitted for review.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not submit verification."); } finally { setIsSaving(false); }
  }

  return <form className="verification-form" onSubmit={submit}><div className="form-section-heading"><div><p className="eyebrow">AFFILIATION EVIDENCE</p><span>Only assigned reviewers can see the evidence link.</span></div></div><label>Institution<input required minLength={2} maxLength={180} value={institution} onChange={(event) => setInstitution(event.target.value)} placeholder="University or research organisation" /></label><label>Department<input required minLength={2} maxLength={180} value={department} onChange={(event) => setDepartment(event.target.value)} placeholder="Department, faculty, or lab" /></label><label>Supervisor name <span className="field-hint">Optional</span><input maxLength={180} value={supervisorName} onChange={(event) => setSupervisorName(event.target.value)} /></label><label>Evidence type<select value={evidenceType} onChange={(event) => setEvidenceType(event.target.value)}><option value="institution_email">University email</option><option value="student_id">Student or researcher ID</option><option value="supervisor_confirmation">Supervisor confirmation</option><option value="approved_proposal">Approved research proposal</option><option value="other">Other affiliation evidence</option></select></label><label>Private evidence link<input required type="url" value={evidenceUrl} onChange={(event) => setEvidenceUrl(event.target.value)} placeholder="https://..." /></label><label>Note for the reviewer <span className="field-hint">Optional</span><textarea rows={3} maxLength={1000} value={researcherNote} onChange={(event) => setResearcherNote(event.target.value)} placeholder="Add context that helps verify your affiliation." /></label>{message && <p className={message.startsWith("Your evidence") ? "success-message" : "form-message"} role="status">{message}</p>}<button className="button button-dark" disabled={isSaving} type="submit">{isSaving ? "Submitting..." : latest ? "Submit updated evidence" : "Submit for verification"}</button></form>;
}
