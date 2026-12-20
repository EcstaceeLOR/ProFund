import { redirect } from "next/navigation";
import { AccountHeader } from "@/components/account-header";
import { ProfileForm } from "@/components/profile-form";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/client";

export default async function ProfilePage() {
  if (!isSupabaseConfigured) return <main className="error-shell"><p className="eyebrow">SETUP REQUIRED</p><h1>Connect Supabase before opening profiles.</h1><p>Add the public Supabase variables to run authenticated routes locally.</p></main>;
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/sign-in");
  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();

  return <main><AccountHeader /><section className="page-wrap profile-page"><p className="eyebrow">ACCOUNT / PROFILE</p><h1>Make your profile useful.</h1><p className="lede">Keep the details that help ProFund connect you with the right people and projects.</p><ProfileForm initialProfile={profile} /></section></main>;
}
