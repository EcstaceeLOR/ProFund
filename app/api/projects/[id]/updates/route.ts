import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

function text(value: unknown, maxLength: number) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

export async function POST(request: Request, { params }: { params: { id: string } }) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "You must be signed in." }, { status: 401 });
  const { data: project } = await supabase.from("projects").select("id").eq("id", params.id).eq("owner_id", user.id).maybeSingle();
  if (!project) return NextResponse.json({ error: "Project not found." }, { status: 404 });

  const body = await request.json() as Record<string, unknown>;
  const title = text(body.title, 140);
  const updateBody = text(body.body, 2000);
  const evidenceUrl = text(body.evidenceUrl, 500) || null;
  const milestoneId = text(body.milestoneId, 80) || null;
  if (title.length < 3 || updateBody.length < 10) return NextResponse.json({ error: "Add a title and an update with at least 10 characters." }, { status: 400 });
  if (milestoneId) {
    const { data: milestone } = await supabase.from("milestones").select("id").eq("id", milestoneId).eq("project_id", params.id).maybeSingle();
    if (!milestone) return NextResponse.json({ error: "Choose a milestone from this project." }, { status: 400 });
  }

  const { error } = await supabase.from("project_updates").insert({ project_id: params.id, author_id: user.id, milestone_id: milestoneId, title, body: updateBody, evidence_url: evidenceUrl });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true }, { status: 201 });
}
