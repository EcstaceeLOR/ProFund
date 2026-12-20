import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "You must be signed in." }, { status: 401 });
  const body = await request.json() as Record<string, unknown>;
  const action = body.action === "accept" || body.action === "decline" || body.action === "withdraw" ? body.action : null;
  if (!action) return NextResponse.json({ error: "Choose accept, decline, or withdraw." }, { status: 400 });
  const { data: offer } = await supabase.from("support_offers").select("id,status,supporter_id,projects(owner_id)").eq("id", params.id).maybeSingle();
  if (!offer) return NextResponse.json({ error: "Offer not found." }, { status: 404 });
  const project = Array.isArray(offer.projects) ? offer.projects[0] : offer.projects;
  const isOwner = project?.owner_id === user.id;
  const isSupporter = offer.supporter_id === user.id;
  if (action === "withdraw" && !isSupporter) return NextResponse.json({ error: "Only the supporter can withdraw this offer." }, { status: 403 });
  if ((action === "accept" || action === "decline") && !isOwner) return NextResponse.json({ error: "Only the project owner can review this offer." }, { status: 403 });
  if (offer.status !== "pending") return NextResponse.json({ error: "This offer has already been reviewed." }, { status: 409 });

  const nextStatus = action === "accept" ? "accepted" : action === "decline" ? "declined" : "withdrawn";
  const responseNote = typeof body.responseNote === "string" ? body.responseNote.trim().slice(0, 1000) || null : null;
  const { error } = await supabase.from("support_offers").update({ status: nextStatus, response_note: responseNote, updated_at: new Date().toISOString() }).eq("id", params.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
