import { createClient } from "@/lib/supabase/server";
import { resourceKinds, type ResourceKind } from "@/lib/project-constants";

export { resourceKinds, labelResourceKind } from "@/lib/project-constants";
export type { ResourceKind } from "@/lib/project-constants";

export type PublicProject = {
  id: string;
  title: string;
  summary: string;
  researchArea: string;
  verificationStatus: string;
  impactStatement: string | null;
  supporterBenefits: string | null;
  createdAt: string;
  researcher: { id: string; fullName: string; organisation: string | null } | null;
  resourceGaps: Array<{ id: string; kind: ResourceKind; description: string; targetAmount: number | null; status: string }>;
  milestones: Array<{ id: string; title: string; dueDate: string | null; status: string; evidenceUrl: string | null }>;
  updates: Array<{ id: string; title: string; body: string; evidenceUrl: string | null; createdAt: string; milestoneTitle: string | null }>;
};

export type OwnedProject = PublicProject & { status: "draft" | "published" | "archived" };

type RelatedRecord = Record<string, unknown>;
type RawProject = RelatedRecord & {
  id: string;
  title: string;
  summary: string;
  research_area: string;
  verification_status: string;
  impact_statement: string | null;
  supporter_benefits: string | null;
  created_at: string;
  profiles: RelatedRecord | RelatedRecord[] | null;
  resource_gaps: RelatedRecord[] | null;
  milestones: RelatedRecord[] | null;
  project_updates: RelatedRecord[] | null;
  status?: string;
};

function firstRecord(value: RelatedRecord | RelatedRecord[] | null | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function asString(value: unknown, fallback = "") { return typeof value === "string" ? value : fallback; }
function asNullableString(value: unknown) { return typeof value === "string" ? value : null; }
function asNullableNumber(value: unknown) { return typeof value === "number" ? value : value ? Number(value) : null; }

function normalizeProject(project: RawProject): PublicProject {
  const researcher = firstRecord(project.profiles);
  return {
    id: project.id,
    title: project.title,
    summary: project.summary,
    researchArea: project.research_area,
    verificationStatus: project.verification_status,
    impactStatement: project.impact_statement,
    supporterBenefits: project.supporter_benefits,
    createdAt: project.created_at,
    researcher: researcher ? { id: asString(researcher.id), fullName: asString(researcher.full_name, "Researcher"), organisation: asNullableString(researcher.organisation) } : null,
    resourceGaps: (project.resource_gaps ?? []).map((gap) => ({
      id: asString(gap.id),
      kind: asString(gap.kind, "expertise") as ResourceKind,
      description: asString(gap.description),
      targetAmount: asNullableNumber(gap.target_amount),
      status: asString(gap.status, "open"),
    })),
    milestones: (project.milestones ?? []).map((milestone) => ({
      id: asString(milestone.id),
      title: asString(milestone.title),
      dueDate: asNullableString(milestone.due_date),
      status: asString(milestone.status, "planned"),
      evidenceUrl: asNullableString(milestone.evidence_url),
    })),
    updates: (project.project_updates ?? []).map((update) => ({
      id: asString(update.id),
      title: asString(update.title),
      body: asString(update.body),
      evidenceUrl: asNullableString(update.evidence_url),
      createdAt: asString(update.created_at),
      milestoneTitle: asNullableString(firstRecord(update.milestones as RelatedRecord | RelatedRecord[] | null)?.title),
    })),
  };
}

function isConfigured() { return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY); }
function escapeSearch(value: string) { return value.trim().replace(/[%,]/g, " ").slice(0, 80); }

export async function getPublicProjects(filters: { query?: string; area?: string; support?: string } = {}) {
  if (!isConfigured()) return { available: false, projects: [] as PublicProject[] };
  try {
    const supabase = createClient();
    let query = supabase.from("projects").select("id,title,summary,research_area,verification_status,impact_statement,supporter_benefits,created_at,profiles:owner_id(id,full_name,organisation),resource_gaps(id,kind,description,target_amount,status)").eq("status", "published").order("created_at", { ascending: false });
    const search = filters.query ? escapeSearch(filters.query) : "";
    if (search) query = query.or(`title.ilike.%${search}%,summary.ilike.%${search}%,research_area.ilike.%${search}%`);
    const area = filters.area ? escapeSearch(filters.area) : "";
    if (area) query = query.ilike("research_area", `%${area}%`);
    const { data, error } = await query;
    if (error) throw error;
    let projects = ((data ?? []) as unknown as RawProject[]).map(normalizeProject);
    if (filters.support && resourceKinds.includes(filters.support as ResourceKind)) projects = projects.filter((project) => project.resourceGaps.some((gap) => gap.kind === filters.support));
    return { available: true, projects };
  } catch {
    return { available: true, error: "The public index could not be loaded.", projects: [] as PublicProject[] };
  }
}

export async function getPublicProject(id: string) {
  if (!isConfigured()) return null;
  try {
    const supabase = createClient();
    const { data, error } = await supabase.from("projects").select("id,title,summary,research_area,verification_status,impact_statement,supporter_benefits,created_at,profiles:owner_id(id,full_name,organisation),resource_gaps(id,kind,description,target_amount,status),milestones(id,title,due_date,status,evidence_url),project_updates(id,title,body,evidence_url,created_at,milestones(title))").eq("id", id).eq("status", "published").maybeSingle();
    if (error || !data) return null;
    return normalizeProject(data as unknown as RawProject);
  } catch { return null; }
}

export async function getOwnedProject(id: string, ownerId: string): Promise<OwnedProject | null> {
  if (!isConfigured()) return null;
  try {
    const supabase = createClient();
    const { data, error } = await supabase.from("projects").select("id,title,summary,research_area,verification_status,impact_statement,supporter_benefits,created_at,status,profiles:owner_id(id,full_name,organisation),resource_gaps(id,kind,description,target_amount,status),milestones(id,title,due_date,status,evidence_url),project_updates(id,title,body,evidence_url,created_at,milestones(title))").eq("id", id).eq("owner_id", ownerId).maybeSingle();
    if (error || !data) return null;
    const project = normalizeProject(data as unknown as RawProject);
    return { ...project, status: (asString((data as Record<string, unknown>).status, "draft") as OwnedProject["status"]) };
  } catch { return null; }
}

export async function getPublicResearcherPortfolio(id: string) {
  if (!isConfigured()) return null;
  try {
    const supabase = createClient();
    const { data: profile, error: profileError } = await supabase.from("profiles").select("id,full_name,organisation,bio,focus_areas,is_public").eq("id", id).eq("is_public", true).maybeSingle();
    if (profileError || !profile) return null;
    const { data: projects, error: projectsError } = await supabase.from("projects").select("id,title,summary,research_area,verification_status,impact_statement,supporter_benefits,created_at,profiles:owner_id(id,full_name,organisation),resource_gaps(id,kind,description,target_amount,status),milestones(id,title,due_date,status,evidence_url)").eq("owner_id", id).eq("status", "published").order("created_at", { ascending: false });
    if (projectsError) return null;
    return {
      profile: { id: profile.id, fullName: profile.full_name, organisation: profile.organisation, bio: profile.bio, focusAreas: profile.focus_areas ?? [] },
      projects: ((projects ?? []) as unknown as RawProject[]).map(normalizeProject),
    };
  } catch { return null; }
}

export function formatTargetAmount(amount: number | null) { if (!amount) return null; return new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(amount); }
export function formatDate(value: string | null) { if (!value) return "Date to be confirmed"; return new Intl.DateTimeFormat("en-NG", { month: "short", day: "numeric", year: "numeric" }).format(new Date(value)); }
