import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { parseProjectInput } from "@/lib/project-input";

async function getOwner(id: string) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { supabase, error: NextResponse.json({ error: "You must be signed in." }, { status: 401 }) };
  const { data: project } = await supabase.from("projects").select("id").eq("id", id).eq("owner_id", user.id).maybeSingle();
  if (!project) return { supabase, error: NextResponse.json({ error: "Project not found." }, { status: 404 }) };
  return { supabase, user };
}

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const { supabase, error, user } = await getOwner(params.id);
  if (error) return error;
  const parsed = parseProjectInput(await request.json());
  if (parsed.error || !parsed.input) return NextResponse.json({ error: parsed.error }, { status: 400 });
  const input = parsed.input;
  const { error: projectError } = await supabase.from("projects").update({ title: input.title, summary: input.summary, research_area: input.researchArea, impact_statement: input.impactStatement, supporter_benefits: input.supporterBenefits, status: input.status, updated_at: new Date().toISOString() }).eq("id", params.id).eq("owner_id", user.id);
  if (projectError) return NextResponse.json({ error: projectError.message }, { status: 500 });

  const { error: gapDeleteError } = await supabase.from("resource_gaps").delete().eq("project_id", params.id);
  const { error: milestoneDeleteError } = await supabase.from("milestones").delete().eq("project_id", params.id);
  const gapError = !gapDeleteError && input.resourceGaps.length ? (await supabase.from("resource_gaps").insert(input.resourceGaps.map((gap) => ({ project_id: params.id, kind: gap.kind, description: gap.description, target_amount: gap.targetAmount })))).error : null;
  const milestoneError = !gapError && input.milestones.length ? (await supabase.from("milestones").insert(input.milestones.map((milestone) => ({ project_id: params.id, title: milestone.title, due_date: milestone.dueDate, status: milestone.status, evidence_url: milestone.evidenceUrl })))).error : null;
  if (gapDeleteError || milestoneDeleteError || gapError || milestoneError) return NextResponse.json({ error: gapDeleteError?.message ?? milestoneDeleteError?.message ?? gapError?.message ?? milestoneError?.message ?? "Could not save project details." }, { status: 500 });
  return NextResponse.json({ ok: true });
}
