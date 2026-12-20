import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request, { params }: { params: { id: string } }) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Sign in to report a project." }, { status: 401 });
  const body = await request.json() as Record<string, unknown>;
  const reason = typeof body.reason === "string" ? body.reason : "";
  const details = typeof body.details === "string" ? body.details.trim().slice(0, 1000) : "";
  if (!["misleading", "unsafe", "spam", "other"].includes(reason) || details.length < 10) return NextResponse.json({ error: "Choose a reason and add at least 10 characters of context." }, { status: 400 });
  const { data: project } = await supabase.from("projects").select("id").eq("id", params.id).eq("status", "published").maybeSingle();
  if (!project) return NextResponse.json({ error: "Published project not found." }, { status: 404 });
  const { error } = await supabase.from("project_reports").insert({ project_id: params.id, reporter_id: user.id, reason, details });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true }, { status: 201 });
}
