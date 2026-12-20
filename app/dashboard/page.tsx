import Link from "next/link";
import { redirect } from "next/navigation";
import { SignOutButton } from "@/components/sign-out-button";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/client";

export default async function DashboardPage() {
  if (!isSupabaseConfigured) return <main className="error-shell"><p className="eyebrow">SETUP REQUIRED</p><h1>Connect Supabase before opening the dashboard.</h1><p>Add the public Supabase variables to run authenticated routes locally.</p></main>;
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/sign-in");
  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();

  return (
    <main>
      <header className="site-header">
        <Link className="brand" href="/">ProFund<span>.</span></Link>
        <nav className="top-nav" aria-label="Account navigation"><Link href="/projects">Discover projects</Link><Link href="/profile">My profile</Link></nav>
        <SignOutButton />
      </header>
      <section className="page-wrap dashboard-page">
        <p className="eyebrow">ACCOUNT / DASHBOARD</p>
        <h1>Good to have you, {profile?.full_name?.split(" ")[0] ?? "builder"}.</h1>
        {!profile ? (
          <div className="dashboard-empty"><h2>Your profile is the next step.</h2><p>Complete it so ProFund can show the right projects and support opportunities.</p><Link className="button button-dark" href="/onboarding">Complete profile</Link></div>
        ) : (
          <div className="dashboard-grid"><article className="dashboard-card dashboard-card-dark"><p className="eyebrow">YOUR MODE</p><h2>{profile.role === "researcher" ? "Researcher" : "Supporter"}</h2><p>{profile.organisation || "Add your organisation to make your profile more useful."}</p></article><article className="dashboard-card"><p className="eyebrow">NEXT UP</p><h2>{profile.role === "researcher" ? "Verify your research identity" : "Find a project worth backing"}</h2><p>{profile.role === "researcher" ? "Verification makes your work easier to trust." : "Browse projects by the resource you can provide."}</p><Link className="text-link" href={profile.role === "researcher" ? "/profile" : "/projects"}>{profile.role === "researcher" ? "Open profile" : "Discover projects"} -&gt;</Link></article></div>
        )}
      </section>
    </main>
  );
}
