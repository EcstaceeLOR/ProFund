import { notFound, redirect } from "next/navigation";
import { AccountHeader } from "@/components/account-header";
import { ProjectForm } from "@/components/project-form";
import { ProjectUpdateForm } from "@/components/project-update-form";
import { getOwnedProject } from "@/lib/projects";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/client";

export default async function EditProjectPage({ params }: { params: { id: string } }) {
  if (!isSupabaseConfigured) return <main className="error-shell"><p className="eyebrow">SETUP REQUIRED</p><h1>Connect Supabase before editing projects.</h1><p>Add the public Supabase variables to run researcher routes locally.</p></main>;
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/sign-in");
  const project = await getOwnedProject(params.id, user.id);
  if (!project) notFound();

  return <main><AccountHeader /><section className="page-wrap project-editor-page"><p className="eyebrow">RESEARCHER / EDIT PROJECT</p><div className="editor-heading-row"><div><h1>Keep the work current.</h1><p className="lede">Update the story, the open gaps, or the milestones as the research moves.</p></div><span className={project.status === "published" ? "editor-status editor-status-published" : "editor-status"}>{project.status}</span></div><ProjectForm initialProject={project} /><section className="updates-editor"><ProjectUpdateForm projectId={project.id} milestones={project.milestones.map((milestone) => ({ id: milestone.id, title: milestone.title }))} /><div className="editor-update-list"><div className="form-section-heading"><div><p className="eyebrow">PUBLISHED UPDATES / {project.updates.length}</p><span>Notes already shared with the network.</span></div></div>{project.updates.length ? project.updates.map((update) => <article className="editor-update" key={update.id}><div><strong>{update.title}</strong><span>{new Intl.DateTimeFormat("en-NG", { dateStyle: "medium" }).format(new Date(update.createdAt))}{update.milestoneTitle ? ` / ${update.milestoneTitle}` : ""}</span></div><p>{update.body}</p>{update.evidenceUrl && <a className="text-link" href={update.evidenceUrl} target="_blank" rel="noreferrer">View evidence -&gt;</a>}</article>) : <p className="empty-detail">No progress updates yet.</p>}</div></section></section></main>;
}
