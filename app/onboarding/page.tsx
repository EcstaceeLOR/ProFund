import { redirect } from "next/navigation";
import { ProfileForm } from "@/components/profile-form";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/client";

export default async function OnboardingPage() {
  if (!isSupabaseConfigured) return <main className="error-shell"><p className="eyebrow">SETUP REQUIRED</p><h1>Connect Supabase before onboarding.</h1><p>Add the public Supabase variables to run account creation locally.</p></main>;
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/sign-in");
  const metadata = user.user_metadata as { full_name?: string; role?: string };

  return (
    <main className="auth-page">
      <div className="auth-mark"><a href="/">ProFund<span>.</span></a></div>
      <section className="auth-card profile-card">
        <p className="eyebrow">YOUR PROFILE / 01</p>
        <h1>Tell the network who you are.</h1>
        <p className="auth-intro">This information powers project discovery and keeps offers relevant.</p>
        <ProfileForm initialProfile={{
          full_name: metadata.full_name ?? "",
          role: metadata.role === "supporter" ? "supporter" : "researcher",
        }} />
      </section>
    </main>
  );
}
