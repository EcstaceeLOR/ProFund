import Link from "next/link";
import { redirect } from "next/navigation";
import { AccountHeader } from "@/components/account-header";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/client";

export default async function DashboardPage() {
  if (!isSupabaseConfigured) return <main className="error-shell"><p className="eyebrow">SETUP REQUIRED</p><h1>Connect Supabase before opening the dashboard.</h1><p>Add the public Supabase variables to run authenticated routes locally.</p></main>;
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/sign-in");
  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
  const { data: projects } = profile?.role === "researcher" ? await supabase.from("projects").select("id,title,research_area,status,verification_status,created_at").eq("owner_id", user.id).order("created_at", { ascending: false }) : { data: [] };

  return (
    <main>
      <AccountHeader />
      <section className="page-wrap dashboard-page">
        <p className="eyebrow">ACCOUNT / DASHBOARD</p>
        <h1>Good to have you, {profile?.full_name?.split(" ")[0] ?? "builder"}.</h1>
        {!profile ? <div className="dashboard-empty"><h2>Your profile is the next step.</h2><p>Complete it so ProFund can show the right projects and support opportunities.</p><Link className="button button-dark" href="/onboarding">Complete profile</Link></div> : <>
          <div className="dashboard-grid"><article className="dashboard-card dashboard-card-dark"><p className="eyebrow">YOUR MODE</p><h2>{profile.role === "researcher" ? "Researcher" : "Supporter"}</h2><p>{profile.organisation || "Add your organisation to make your profile more useful."}</p></article><article className="dashboard-card"><p className="eyebrow">NEXT UP</p><h2>{profile.role === "researcher" ? "Put your work on the map" : "Find a project worth backing"}</h2><p>{profile.role === "researcher" ? "Publish the research problem, resource gaps, and milestones that could move your work forward." : "Browse projects by the resource you can provide."}</p><Link className="button button-dark button-small" href={profile.role === "researcher" ? "/projects/new" : "/projects"}>{profile.role === "researcher" ? "Create a project" : "Discover projects"}</Link></article></div>
          {profile.role === "researcher" && <section className="dashboard-projects"><div className="dashboard-section-heading"><div><p className="eyebrow">YOUR RESEARCH / {projects?.length ?? 0}</p><h2>Projects in motion.</h2></div><Link className="text-link" href="/projects/new">+ New project</Link></div>{projects?.length ? <div className="owned-project-list">{projects.map((project) => <article className="owned-project" key={project.id}><div><span className="owner-label">{project.research_area}</span><h3>{project.title}</h3><p>{project.status} / {project.verification_status.replaceAll("_", " ")}</p></div><div className="owned-project-actions"><Link className="text-link" href={`/projects/${project.id}/edit`}>Edit</Link>{project.status === "published" && <Link className="text-link" href={`/projects/${project.id}`}>View public page</Link>}</div></article>)}</div> : <div className="dashboard-empty dashboard-empty-inline"><h2>Your first project starts here.</h2><p>Draft the work, add the gaps, and publish when it is ready to be discovered.</p><Link className="button button-dark button-small" href="/projects/new">Create project</Link></div>}</section>}
        </>}
      </section>
    </main>
  );
}
