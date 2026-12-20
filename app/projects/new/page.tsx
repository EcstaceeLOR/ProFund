import { redirect } from "next/navigation";
import { AccountHeader } from "@/components/account-header";
import { ProjectForm } from "@/components/project-form";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/client";

export default async function NewProjectPage() {
  if (!isSupabaseConfigured) return <main className="error-shell"><p className="eyebrow">SETUP REQUIRED</p><h1>Connect Supabase before creating projects.</h1><p>Add the public Supabase variables to run researcher routes locally.</p></main>;
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/sign-in");
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (profile?.role !== "researcher") return <main className="error-shell"><p className="eyebrow">RESEARCHERS ONLY</p><h1>Your account is set up for support.</h1><p>Switch to a researcher account to publish a project on ProFund.</p><a className="button button-dark" href="/dashboard">Back to dashboard</a></main>;

  return <main><AccountHeader /><section className="page-wrap project-editor-page"><p className="eyebrow">RESEARCHER / NEW PROJECT</p><h1>Put the work on the map.</h1><p className="lede">Give the right people enough context to understand the research and the next resource that could move it forward.</p><ProjectForm /></section></main>;
}
