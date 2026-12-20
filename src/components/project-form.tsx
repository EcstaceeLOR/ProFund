"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { labelResourceKind, resourceKinds, type ResourceKind } from "@/lib/project-constants";
import type { PublicProject } from "@/lib/projects";

type GapInput = { kind: ResourceKind; description: string; targetAmount: string };
type MilestoneStatus = "planned" | "in_progress" | "submitted" | "accepted" | "blocked";
type MilestoneInput = { title: string; dueDate: string; status: MilestoneStatus; evidenceUrl: string };

type ProjectFormProject = Pick<PublicProject, "id" | "title" | "summary" | "researchArea" | "impactStatement" | "supporterBenefits" | "resourceGaps" | "milestones"> & { status?: "draft" | "published" | "archived" };

const emptyGap = (): GapInput => ({ kind: "funding", description: "", targetAmount: "" });
const emptyMilestone = (): MilestoneInput => ({ title: "", dueDate: "", status: "planned", evidenceUrl: "" });

export function ProjectForm({ initialProject }: { initialProject?: ProjectFormProject | null }) {
  const router = useRouter();
  const [title, setTitle] = useState(initialProject?.title ?? "");
  const [summary, setSummary] = useState(initialProject?.summary ?? "");
  const [researchArea, setResearchArea] = useState(initialProject?.researchArea ?? "");
  const [impactStatement, setImpactStatement] = useState(initialProject?.impactStatement ?? "");
  const [supporterBenefits, setSupporterBenefits] = useState(initialProject?.supporterBenefits ?? "");
  const [gaps, setGaps] = useState<GapInput[]>(initialProject?.resourceGaps.map((gap) => ({ kind: gap.kind, description: gap.description, targetAmount: gap.targetAmount?.toString() ?? "" })) ?? [emptyGap()]);
  const [milestones, setMilestones] = useState<MilestoneInput[]>(initialProject?.milestones.map((milestone) => ({ title: milestone.title, dueDate: milestone.dueDate ?? "", status: milestone.status as MilestoneStatus, evidenceUrl: milestone.evidenceUrl ?? "" })) ?? [emptyMilestone()]);
  const [message, setMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  function updateGap(index: number, field: keyof GapInput, value: string) {
    setGaps((current) => current.map((gap, gapIndex) => gapIndex === index ? { ...gap, [field]: value } : gap));
  }

  function updateMilestone(index: number, field: keyof MilestoneInput, value: string) {
    setMilestones((current) => current.map((milestone, milestoneIndex) => milestoneIndex === index ? { ...milestone, [field]: value } : milestone));
  }

  async function save(status: "draft" | "published") {
    setMessage("");
    setIsSaving(true);
    try {
      const response = await fetch(initialProject ? `/api/projects/${initialProject.id}` : "/api/projects", {
        method: initialProject ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, summary, researchArea, impactStatement, supporterBenefits, status, resourceGaps: gaps, milestones }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Could not save the project.");
      router.push("/dashboard");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save the project.");
    } finally {
      setIsSaving(false);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await save("draft");
  }

  return (
    <form className="project-form" onSubmit={submit}>
      <section className="project-form-section">
        <div className="form-section-heading"><p className="eyebrow">01 / THE RESEARCH</p><span>Required</span></div>
        <label>Project title<input required maxLength={140} value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Give the work a clear, memorable name" /></label>
        <label>Research area<input required maxLength={100} value={researchArea} onChange={(event) => setResearchArea(event.target.value)} placeholder="e.g. public health, climate science, fintech" /></label>
        <label>What are you researching?<textarea required minLength={20} rows={6} maxLength={2000} value={summary} onChange={(event) => setSummary(event.target.value)} placeholder="Describe the problem, approach, and expected outcome in plain language." /></label>
        <label>Expected social or commercial impact<textarea rows={4} maxLength={2000} value={impactStatement} onChange={(event) => setImpactStatement(event.target.value)} placeholder="What changes if this research succeeds?" /></label>
        <label>What can supporters expect in return? <span className="field-hint">Optional and transparent</span><textarea rows={4} maxLength={2000} value={supporterBenefits} onChange={(event) => setSupporterBenefits(event.target.value)} placeholder="For example: progress updates, acknowledgement, a findings briefing, collaboration, or no specific return. Be clear about what you can offer." /></label>
      </section>

      <section className="project-form-section">
        <div className="form-section-heading"><div><p className="eyebrow">02 / OPEN GAPS</p><span>What could move this forward?</span></div><button className="button button-reset form-add-button" type="button" onClick={() => setGaps((current) => [...current, emptyGap()])}>+ Add gap</button></div>
        <div className="repeatable-list">
          {gaps.map((gap, index) => <div className="repeatable-item" key={`gap-${index}`}><div className="repeatable-item-top"><span className="repeatable-number">0{index + 1}</span>{gaps.length > 1 && <button className="button-reset remove-button" type="button" onClick={() => setGaps((current) => current.filter((_, gapIndex) => gapIndex !== index))}>Remove</button>}</div><label>Resource type<select value={gap.kind} onChange={(event) => updateGap(index, "kind", event.target.value)}>{resourceKinds.map((kind) => <option key={kind} value={kind}>{labelResourceKind(kind)}</option>)}</select></label><label>What is needed?<textarea rows={3} value={gap.description} onChange={(event) => updateGap(index, "description", event.target.value)} placeholder="Be specific about the access, item, or expertise needed." /></label><label>Target amount in Naira <span className="field-hint">Optional</span><input type="number" min="0" step="1000" value={gap.targetAmount} onChange={(event) => updateGap(index, "targetAmount", event.target.value)} placeholder="e.g. 150000" /></label></div>)}
        </div>
      </section>

      <section className="project-form-section">
        <div className="form-section-heading"><div><p className="eyebrow">03 / MILESTONES</p><span>Show supporters how progress will look.</span></div><button className="button button-reset form-add-button" type="button" onClick={() => setMilestones((current) => [...current, emptyMilestone()])}>+ Add milestone</button></div>
        <div className="repeatable-list">
          {milestones.map((milestone, index) => <div className="repeatable-item milestone-input" key={`milestone-${index}`}><div className="repeatable-item-top"><span className="repeatable-number">0{index + 1}</span>{milestones.length > 1 && <button className="button-reset remove-button" type="button" onClick={() => setMilestones((current) => current.filter((_, milestoneIndex) => milestoneIndex !== index))}>Remove</button>}</div><label>Milestone title<input value={milestone.title} onChange={(event) => updateMilestone(index, "title", event.target.value)} placeholder="e.g. Complete field data collection" /></label><label>Target date <span className="field-hint">Optional</span><input type="date" value={milestone.dueDate} onChange={(event) => updateMilestone(index, "dueDate", event.target.value)} /></label><label>Progress status<select value={milestone.status} onChange={(event) => updateMilestone(index, "status", event.target.value)}><option value="planned">Planned</option><option value="in_progress">In progress</option><option value="submitted">Submitted for review</option><option value="accepted">Accepted / complete</option><option value="blocked">Blocked</option></select></label><label>Evidence link <span className="field-hint">Optional</span><input type="url" value={milestone.evidenceUrl} onChange={(event) => updateMilestone(index, "evidenceUrl", event.target.value)} placeholder="https://..." /></label></div>)}
        </div>
      </section>

      {message && <p className="form-message" role="alert">{message}</p>}
      <div className="project-form-actions"><button className="button button-dark" disabled={isSaving} type="submit">{isSaving ? "Saving..." : "Save draft"}</button><button className="button button-lime" disabled={isSaving} type="button" onClick={() => save("published")}>{isSaving ? "Publishing..." : "Publish project"}</button></div>
      <p className="project-form-note">Publishing makes the project visible in the public discovery index. You can edit it later.</p>
    </form>
  );
}
