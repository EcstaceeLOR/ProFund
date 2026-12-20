import { createClient } from "@/lib/supabase/server";

export type VerificationStatus = "submitted" | "needs_changes" | "verified" | "rejected";
export type EvidenceType = "institution_email" | "student_id" | "supervisor_confirmation" | "approved_proposal" | "other";

export type VerificationRequest = {
  id: string;
  institution: string;
  department: string;
  supervisorName: string | null;
  evidenceType: EvidenceType;
  evidenceUrl: string;
  researcherNote: string | null;
  status: VerificationStatus;
  reviewerNote: string | null;
  createdAt: string;
  researcherName?: string;
  researcherOrganisation?: string | null;
};

const text = (value: unknown, max: number) => typeof value === "string" ? value.trim().slice(0, max) : "";
const evidenceTypes = new Set<EvidenceType>(["institution_email", "student_id", "supervisor_confirmation", "approved_proposal", "other"]);

export function parseVerificationInput(value: unknown) {
  if (!value || typeof value !== "object") return { error: "Enter your affiliation and evidence details." };
  const body = value as Record<string, unknown>;
  const institution = text(body.institution, 180);
  const department = text(body.department, 180);
  const supervisorName = text(body.supervisorName, 180) || null;
  const evidenceType = text(body.evidenceType, 40) as EvidenceType;
  const evidenceUrl = text(body.evidenceUrl, 500);
  const researcherNote = text(body.researcherNote, 1000) || null;
  if (institution.length < 2 || department.length < 2) return { error: "Institution and department are required." };
  if (!evidenceTypes.has(evidenceType)) return { error: "Choose a valid evidence type." };
  try {
    const url = new URL(evidenceUrl);
    if (url.protocol !== "https:" && url.protocol !== "http:") throw new Error("invalid scheme");
  } catch { return { error: "Add a valid link to an institution email, ID, approval, or confirmation record." }; }
  return { input: { institution, department, supervisorName, evidenceType, evidenceUrl, researcherNote } };
}

function normalize(row: Record<string, unknown>): VerificationRequest {
  const profile = Array.isArray(row.profiles) ? row.profiles[0] as Record<string, unknown> | undefined : row.profiles as Record<string, unknown> | undefined;
  return {
    id: String(row.id), institution: String(row.institution), department: String(row.department), supervisorName: typeof row.supervisor_name === "string" ? row.supervisor_name : null,
    evidenceType: String(row.evidence_type) as EvidenceType, evidenceUrl: String(row.evidence_url), researcherNote: typeof row.researcher_note === "string" ? row.researcher_note : null,
    status: String(row.status) as VerificationStatus, reviewerNote: typeof row.reviewer_note === "string" ? row.reviewer_note : null, createdAt: String(row.created_at),
    researcherName: typeof profile?.full_name === "string" ? profile.full_name : undefined, researcherOrganisation: typeof profile?.organisation === "string" ? profile.organisation : null,
  };
}

export async function getResearcherVerifications(userId: string) {
  const supabase = createClient();
  const { data } = await supabase.from("verification_requests").select("id,institution,department,supervisor_name,evidence_type,evidence_url,researcher_note,status,reviewer_note,created_at").eq("researcher_id", userId).order("created_at", { ascending: false });
  return (data ?? []).map((row) => normalize(row as unknown as Record<string, unknown>));
}

export async function getPendingVerifications() {
  const supabase = createClient();
  const { data } = await supabase.from("verification_requests").select("id,institution,department,supervisor_name,evidence_type,evidence_url,researcher_note,status,reviewer_note,created_at,profiles:researcher_id(full_name,organisation)").in("status", ["submitted", "needs_changes"]).order("created_at", { ascending: true });
  return (data ?? []).map((row) => normalize(row as unknown as Record<string, unknown>));
}
