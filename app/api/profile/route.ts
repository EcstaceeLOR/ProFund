import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const allowedRoles = new Set(["researcher", "supporter"]);

export async function GET() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "You must be signed in." }, { status: 401 });

  const { data, error } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ profile: data });
}

export async function POST(request: Request) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "You must be signed in." }, { status: 401 });

  const body = await request.json();
  const fullName = typeof body.fullName === "string" ? body.fullName.trim() : "";
  const role = typeof body.role === "string" ? body.role : "";
  const organisation = typeof body.organisation === "string" ? body.organisation.trim() : null;
  const bio = typeof body.bio === "string" ? body.bio.trim() : null;
  const focusAreas = Array.isArray(body.focusAreas) ? body.focusAreas.filter((item: unknown): item is string => typeof item === "string").slice(0, 12) : [];
  const isPublic = typeof body.isPublic === "boolean" ? body.isPublic : true;

  if (!fullName || !allowedRoles.has(role)) {
    return NextResponse.json({ error: "Full name and a valid role are required." }, { status: 400 });
  }

  const { error } = await supabase.from("profiles").upsert({
    id: user.id,
    full_name: fullName,
    role,
    organisation,
    bio,
    focus_areas: focusAreas,
    is_public: isPublic,
    updated_at: new Date().toISOString(),
  }, { onConflict: "id" });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
