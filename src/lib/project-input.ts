import { resourceKinds, type ResourceKind } from "@/lib/project-constants";

export type ProjectInput = {
  title: string;
  summary: string;
  researchArea: string;
  impactStatement: string | null;
  supporterBenefits: string | null;
  status: "draft" | "published";
  resourceGaps: Array<{
    kind: ResourceKind;
    description: string;
    targetAmount: number | null;
  }>;
  milestones: Array<{
    title: string;
    dueDate: string | null;
    status: "planned" | "in_progress" | "submitted" | "accepted" | "blocked";
    evidenceUrl: string | null;
  }>;
};

const allowedStatuses = new Set(["draft", "published"]);
const allowedMilestoneStatuses = new Set(["planned", "in_progress", "submitted", "accepted", "blocked"]);

function text(value: unknown, maxLength: number) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

export function parseProjectInput(body: unknown): { input?: ProjectInput; error?: string } {
  if (!body || typeof body !== "object") return { error: "A project payload is required." };
  const payload = body as Record<string, unknown>;
  const title = text(payload.title, 140);
  const summary = text(payload.summary, 2000);
  const researchArea = text(payload.researchArea, 100);
  const impactStatement = text(payload.impactStatement, 2000) || null;
  const supporterBenefits = text(payload.supporterBenefits, 2000) || null;
  const status = text(payload.status, 20);

  if (title.length < 3) return { error: "Add a project title with at least 3 characters." };
  if (summary.length < 20) return { error: "Add a research summary with at least 20 characters." };
  if (researchArea.length < 2) return { error: "Add the main research area." };
  if (!allowedStatuses.has(status)) return { error: "Choose whether to save a draft or publish the project." };

  const rawGaps = Array.isArray(payload.resourceGaps) ? payload.resourceGaps : [];
  const resourceGaps = rawGaps.slice(0, 12).flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const gap = item as Record<string, unknown>;
    const kind = text(gap.kind, 30) as ResourceKind;
    const description = text(gap.description, 500);
    const rawAmount = gap.targetAmount;
    const targetAmount = rawAmount === "" || rawAmount === null || typeof rawAmount === "undefined" ? null : Number(rawAmount);
    if (!resourceKinds.includes(kind) || !description) return [];
    const normalizedAmount = typeof targetAmount === "number" && Number.isFinite(targetAmount) && targetAmount >= 0 ? targetAmount : null;
    return [{ kind, description, targetAmount: normalizedAmount }];
  });

  const rawMilestones = Array.isArray(payload.milestones) ? payload.milestones : [];
  const milestones = rawMilestones.slice(0, 12).flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const milestone = item as Record<string, unknown>;
    const milestoneTitle = text(milestone.title, 180);
    const dueDate = text(milestone.dueDate, 20) || null;
    const status = text(milestone.status, 30);
    const evidenceUrl = text(milestone.evidenceUrl, 500) || null;
    return milestoneTitle ? [{ title: milestoneTitle, dueDate, status: allowedMilestoneStatuses.has(status) ? status as ProjectInput["milestones"][number]["status"] : "planned", evidenceUrl }] : [];
  });

  if (status === "published" && resourceGaps.length === 0) return { error: "Add at least one open resource gap before publishing." };

  return { input: { title, summary, researchArea, impactStatement, supporterBenefits, status: status as ProjectInput["status"], resourceGaps, milestones } };
}
