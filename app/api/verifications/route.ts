import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { parseVerificationInput } from "@/lib/verification";

export async function POST(request: Request) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Sign in to submit verification evidence." }, { status: 401 });
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (profile?.role !== "researcher") return NextResponse.json({ error: "Only researcher accounts can request verification." }, { status: 403 });
  const parsed = parseVerificationInput(await request.json());
  if (parsed.error || !parsed.input) return NextResponse.json({ error: parsed.error }, { status: 400 });
  const { data: existing } = await supabase.from("verification_requests").select("id,status").eq("researcher_id", user.id).in("status", ["submitted", "needs_changes"]).maybeSingle();
  if (existing) return NextResponse.json({ error: "You already have a request awaiting review. Update it after the reviewer responds." }, { status: 409 });
  const { institution, department, supervisorName, evidenceType, evidenceUrl, researcherNote } = parsed.input;
  const { error } = await supabase.from("verification_requests").insert({
    researcher_id: user.id,
    institution,
    department,
    supervisor_name: supervisorName,
    evidence_type: evidenceType,
    evidence_url: evidenceUrl,
    researcher_note: researcherNote,
  });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true }, { status: 201 });
}
