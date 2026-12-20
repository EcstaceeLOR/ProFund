import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (profile?.role !== "reviewer") return NextResponse.json({ error: "Reviewer access required." }, { status: 403 });
  const body = await request.json() as Record<string, unknown>;
  const status = body.status === "resolved" || body.status === "dismissed" ? body.status : null;
  if (!status) return NextResponse.json({ error: "Choose resolved or dismissed." }, { status: 400 });
  const reviewerNote = typeof body.reviewerNote === "string" ? body.reviewerNote.trim().slice(0, 1000) : "";
  const { error } = await supabase.from("project_reports").update({ status, reviewer_id: user.id, reviewer_note: reviewerNote, reviewed_at: new Date().toISOString() }).eq("id", params.id).eq("status", "open");
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
