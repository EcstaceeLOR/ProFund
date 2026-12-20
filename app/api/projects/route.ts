import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { parseProjectInput } from "@/lib/project-input";

async function getResearcher() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { supabase, error: NextResponse.json({ error: "You must be signed in." }, { status: 401 }) };
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (profile?.role !== "researcher") return { supabase, error: NextResponse.json({ error: "Only researcher accounts can publish projects." }, { status: 403 }) };
  return { supabase, user };
}

export async function GET() {
  const { supabase, error, user } = await getResearcher();
  if (error) return error;
  const { data, error: queryError } = await supabase.from("projects").select("id,title,summary,research_area,status,verification_status,created_at,resource_gaps(kind),milestones(id)").eq("owner_id", user.id).order("created_at", { ascending: false });
  if (queryError) return NextResponse.json({ error: queryError.message }, { status: 500 });
  return NextResponse.json({ projects: data ?? [] });
}

export async function POST(request: Request) {
  const { supabase, error, user } = await getResearcher();
  if (error) return error;
  const parsed = parseProjectInput(await request.json());
  if (parsed.error || !parsed.input) return NextResponse.json({ error: parsed.error }, { status: 400 });
  const input = parsed.input;

  const { data: project, error: projectError } = await supabase.from("projects").insert({
    owner_id: user.id,
    title: input.title,
    summary: input.summary,
    research_area: input.researchArea,
    impact_statement: input.impactStatement,
    supporter_benefits: input.supporterBenefits,
    status: input.status,
    verification_status: "not_started",
  }).select("id").single();
  if (projectError || !project) return NextResponse.json({ error: projectError?.message ?? "Could not create the project." }, { status: 500 });

  const gapError = input.resourceGaps.length ? (await supabase.from("resource_gaps").insert(input.resourceGaps.map((gap) => ({ project_id: project.id, kind: gap.kind, description: gap.description, target_amount: gap.targetAmount })))).error : null;
  const milestoneError = !gapError && input.milestones.length ? (await supabase.from("milestones").insert(input.milestones.map((milestone) => ({ project_id: project.id, title: milestone.title, due_date: milestone.dueDate, status: milestone.status, evidence_url: milestone.evidenceUrl })))).error : null;
  if (gapError || milestoneError) {
    await supabase.from("projects").delete().eq("id", project.id).eq("owner_id", user.id);
    return NextResponse.json({ error: gapError?.message ?? milestoneError?.message ?? "Could not save project details." }, { status: 500 });
  }

  return NextResponse.json({ projectId: project.id }, { status: 201 });
}
