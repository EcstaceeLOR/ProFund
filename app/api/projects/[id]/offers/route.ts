import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { resourceKinds, type ResourceKind } from "@/lib/project-constants";

function text(value: unknown, maxLength: number) { return typeof value === "string" ? value.trim().slice(0, maxLength) : ""; }

export async function POST(request: Request, { params }: { params: { id: string } }) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Sign in as a supporter to send an offer." }, { status: 401 });
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (profile?.role !== "supporter") return NextResponse.json({ error: "Only supporter accounts can send offers." }, { status: 403 });
  const { data: project } = await supabase.from("projects").select("id").eq("id", params.id).eq("status", "published").maybeSingle();
  if (!project) return NextResponse.json({ error: "Published project not found." }, { status: 404 });

  const body = await request.json() as Record<string, unknown>;
  const kind = text(body.kind, 30) as ResourceKind;
  const details = text(body.details, 2000);
  const expectations = text(body.expectations, 1000) || null;
  const gapId = text(body.resourceGapId, 80) || null;
  const rawAmount = body.amount;
  const amount = rawAmount === "" || rawAmount === null || typeof rawAmount === "undefined" ? null : Number(rawAmount);
  if (!resourceKinds.includes(kind) || details.length < 10) return NextResponse.json({ error: "Choose a resource type and describe the offer with at least 10 characters." }, { status: 400 });
  if (amount !== null && (!Number.isFinite(amount) || amount < 0)) return NextResponse.json({ error: "Enter a valid non-negative amount." }, { status: 400 });
  if (gapId) {
    const { data: gap } = await supabase.from("resource_gaps").select("id").eq("id", gapId).eq("project_id", params.id).maybeSingle();
    if (!gap) return NextResponse.json({ error: "Choose an open gap from this project." }, { status: 400 });
  }

  const { data: offer, error } = await supabase.from("support_offers").insert({ project_id: params.id, resource_gap_id: gapId, supporter_id: user.id, kind, amount, offer_details: details, supporter_expectations: expectations }).select("id").single();
  if (error || !offer) return NextResponse.json({ error: error?.message ?? "Could not send the offer." }, { status: 500 });
  return NextResponse.json({ offerId: offer.id }, { status: 201 });
}
