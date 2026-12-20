import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Sign in to review verification requests." }, { status: 401 });
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (profile?.role !== "reviewer") return NextResponse.json({ error: "Only reviewer accounts can make verification decisions." }, { status: 403 });
  const body = await request.json() as Record<string, unknown>;
  const status = body.status === "verified" || body.status === "needs_changes" || body.status === "rejected" ? body.status : null;
  const reviewerNote = typeof body.reviewerNote === "string" ? body.reviewerNote.trim().slice(0, 1000) || null : null;
  if (!status) return NextResponse.json({ error: "Choose verified, needs changes, or rejected." }, { status: 400 });
  if (status === "needs_changes" && !reviewerNote) return NextResponse.json({ error: "Explain what the researcher needs to update." }, { status: 400 });
  const { data: requestRow } = await supabase.from("verification_requests").select("id,researcher_id,status").eq("id", params.id).maybeSingle();
  if (!requestRow || !["submitted", "needs_changes"].includes(requestRow.status)) return NextResponse.json({ error: "An active verification request was not found." }, { status: 404 });

  const { error } = await supabase.from("verification_requests").update({ status, reviewer_id: user.id, reviewer_note: reviewerNote, reviewed_at: new Date().toISOString(), updated_at: new Date().toISOString() }).eq("id", params.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
