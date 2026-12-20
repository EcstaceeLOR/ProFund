import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "You must be signed in." }, { status: 401 });
  const body = await request.json() as Record<string, unknown>;
  const action = ["accept", "decline", "revise", "confirm", "decline_revision", "withdraw"].includes(String(body.action)) ? String(body.action) : null;
  if (!action) return NextResponse.json({ error: "Choose an available offer action." }, { status: 400 });
  const { data: offer } = await supabase.from("support_offers").select("id,status,supporter_id,projects(owner_id)").eq("id", params.id).maybeSingle();
  if (!offer) return NextResponse.json({ error: "Offer not found." }, { status: 404 });
  const project = Array.isArray(offer.projects) ? offer.projects[0] : offer.projects;
  const isOwner = project?.owner_id === user.id;
  const isSupporter = offer.supporter_id === user.id;
  const isResearcherAction = ["accept", "decline", "revise"].includes(action);
  if (isResearcherAction && !isOwner) return NextResponse.json({ error: "Only the project owner can review this offer." }, { status: 403 });
  if (["confirm", "decline_revision", "withdraw"].includes(action) && !isSupporter) return NextResponse.json({ error: "Only the supporter can respond to this offer." }, { status: 403 });
  const status = offer.status;
  if (action === "revise" && status !== "pending") return NextResponse.json({ error: "Only a pending offer can be revised." }, { status: 409 });
  if (action === "accept" && status !== "pending") return NextResponse.json({ error: "This offer is no longer pending." }, { status: 409 });
  if (action === "confirm" && status !== "revised") return NextResponse.json({ error: "There are no revised terms to confirm." }, { status: 409 });
  if (action === "decline_revision" && status !== "revised") return NextResponse.json({ error: "There are no revised terms to decline." }, { status: 409 });
  if (action === "decline" && !["pending", "revised"].includes(status)) return NextResponse.json({ error: "This offer is no longer open for a decision." }, { status: 409 });
  if (action === "withdraw" && !["pending", "revised"].includes(status)) return NextResponse.json({ error: "This offer can no longer be withdrawn." }, { status: 409 });

  const responseNote = typeof body.responseNote === "string" ? body.responseNote.trim().slice(0, 1000) || null : null;
  const agreedTerms = typeof body.agreedTerms === "string" ? body.agreedTerms.trim().slice(0, 2000) || null : null;
  if (action === "revise" && !agreedTerms) return NextResponse.json({ error: "Describe the terms you are proposing." }, { status: 400 });
  const nextStatus = action === "revise" ? "revised" : action === "accept" || action === "confirm" ? "accepted" : action === "withdraw" ? "withdrawn" : "declined";
  const update: Record<string, unknown> = { status: nextStatus, updated_at: new Date().toISOString() };
  if (isResearcherAction) update.researcher_response = responseNote;
  if (action === "revise") update.agreed_terms = agreedTerms;
  if (action === "accept") { update.agreed_terms = agreedTerms; update.response_note = responseNote; }
  if (action === "confirm") update.response_note = responseNote;
  if (["decline", "decline_revision", "withdraw"].includes(action)) update.response_note = responseNote;
  const { error } = await supabase.from("support_offers").update(update).eq("id", params.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
