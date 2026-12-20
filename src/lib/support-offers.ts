import { createClient } from "@/lib/supabase/server";
import type { ResourceKind } from "@/lib/project-constants";

export type OfferStatus = "pending" | "revised" | "accepted" | "declined" | "withdrawn";

export type SupportOffer = {
  id: string;
  projectId: string;
  projectTitle: string;
  kind: ResourceKind;
  amount: number | null;
  details: string;
  status: OfferStatus;
  responseNote: string | null;
  supporterExpectations: string | null;
  researcherResponse: string | null;
  agreedTerms: string | null;
  createdAt: string;
  personName: string;
  personOrganisation: string | null;
  isIncoming: boolean;
};

function record(value: unknown) {
  if (Array.isArray(value)) return value[0] as Record<string, unknown> | undefined;
  return value as Record<string, unknown> | undefined;
}

function stringValue(value: unknown, fallback = "") { return typeof value === "string" ? value : fallback; }
function numberValue(value: unknown) { return typeof value === "number" ? value : value ? Number(value) : null; }

export async function getOffersForUser(userId: string, role: "researcher" | "supporter") {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) return [] as SupportOffer[];
  const supabase = createClient();

  if (role === "researcher") {
    const { data: projects, error: projectsError } = await supabase.from("projects").select("id,title").eq("owner_id", userId);
    if (projectsError || !projects?.length) return [];
    const projectTitles = new Map(projects.map((project) => [project.id, project.title]));
    const { data, error } = await supabase.from("support_offers").select("id,project_id,kind,amount,offer_details,supporter_expectations,researcher_response,agreed_terms,status,response_note,created_at,profiles:supporter_id(full_name,organisation)").in("project_id", projects.map((project) => project.id)).order("created_at", { ascending: false });
    if (error) return [];
    return (data ?? []).map((item) => {
      const offer = item as Record<string, unknown>;
      const person = record(offer.profiles);
      return { id: stringValue(offer.id), projectId: stringValue(offer.project_id), projectTitle: projectTitles.get(stringValue(offer.project_id)) ?? "Project", kind: stringValue(offer.kind) as ResourceKind, amount: numberValue(offer.amount), details: stringValue(offer.offer_details), status: stringValue(offer.status, "pending") as OfferStatus, responseNote: typeof offer.response_note === "string" ? offer.response_note : null, supporterExpectations: typeof offer.supporter_expectations === "string" ? offer.supporter_expectations : null, researcherResponse: typeof offer.researcher_response === "string" ? offer.researcher_response : null, agreedTerms: typeof offer.agreed_terms === "string" ? offer.agreed_terms : null, createdAt: stringValue(offer.created_at), personName: stringValue(person?.full_name, "Supporter"), personOrganisation: typeof person?.organisation === "string" ? person.organisation : null, isIncoming: true };
    });
  }

  const { data, error } = await supabase.from("support_offers").select("id,project_id,kind,amount,offer_details,supporter_expectations,researcher_response,agreed_terms,status,response_note,created_at,projects(title),profiles:supporter_id(full_name,organisation)").eq("supporter_id", userId).order("created_at", { ascending: false });
  if (error) return [];
  return (data ?? []).map((item) => {
    const offer = item as Record<string, unknown>;
    const project = record(offer.projects);
    return { id: stringValue(offer.id), projectId: stringValue(offer.project_id), projectTitle: stringValue(project?.title, "Project"), kind: stringValue(offer.kind) as ResourceKind, amount: numberValue(offer.amount), details: stringValue(offer.offer_details), status: stringValue(offer.status, "pending") as OfferStatus, responseNote: typeof offer.response_note === "string" ? offer.response_note : null, supporterExpectations: typeof offer.supporter_expectations === "string" ? offer.supporter_expectations : null, researcherResponse: typeof offer.researcher_response === "string" ? offer.researcher_response : null, agreedTerms: typeof offer.agreed_terms === "string" ? offer.agreed_terms : null, createdAt: stringValue(offer.created_at), personName: "You", personOrganisation: null, isIncoming: false };
  });
}
