import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { ResearchExplorer } from "@/components/research-explorer";
import { OfferForm } from "@/components/offer-form";
import { ReportProject } from "@/components/activity-actions";
import { formatDate, formatTargetAmount, getPublicProject, labelResourceKind } from "@/lib/projects";

export const dynamic = "force-dynamic";

export default async function ProjectDetailPage({ params }: { params: { id: string } }) {
  const project = await getPublicProject(params.id);
  if (!project) notFound();
  const isVerified = project.verificationStatus === "verified";
  const completedMilestones = project.milestones.filter((milestone) => milestone.status === "accepted").length;

  return (
    <main>
      <SiteHeader />
      <section className="project-detail-hero page-wrap">
        <Link className="back-link" href="/projects">&lt;- Back to discover</Link>
        <div className="project-detail-meta"><span className="detail-index">PROJECT / {project.id.slice(0, 6).toUpperCase()}</span><span className={isVerified ? "verification-badge" : "verification-badge verification-badge-pending"}>{isVerified ? "Verified research" : "Affiliation in review"}</span></div>
        <div className="project-detail-heading">
          <div><p className="eyebrow">{project.researchArea}</p><h1>{project.title}</h1></div>
          <div className="project-detail-owner"><span className="owner-label">RESEARCHER</span><strong>{project.researcher ? <Link href={`/researchers/${project.researcher.id}`}>{project.researcher.fullName}</Link> : "Researcher profile"}</strong><span>{project.researcher?.organisation ?? "Institution not listed"}</span>{project.researcher && <Link className="text-link" href={`/researchers/${project.researcher.id}`}>View impact portfolio -&gt;</Link>}</div>
        </div>
      </section>
      <section className="project-detail-layout page-wrap">
        <article className="project-story">
          <p className="eyebrow">THE RESEARCH</p><p className="project-summary">{project.summary}</p>
          {project.impactStatement && <div className="impact-panel"><span className="owner-label">EXPECTED IMPACT</span><p>{project.impactStatement}</p></div>}
          {project.supporterBenefits && <div className="impact-panel supporter-benefits-panel"><span className="owner-label">WHAT SUPPORTERS CAN EXPECT</span><p>{project.supporterBenefits}</p></div>}
          <ResearchExplorer projectId={project.id} />
          <div className="milestone-section"><div className="detail-section-heading"><div><p className="eyebrow">PROGRESS / {completedMilestones} OF {project.milestones.length}</p><h2>Milestones</h2></div><span className="progress-mark" aria-hidden="true">{project.milestones.length ? Math.round((completedMilestones / project.milestones.length) * 100) : 0}%</span></div>
            {project.milestones.length ? <ol className="milestone-list">{project.milestones.map((milestone, index) => <li key={milestone.id} className={milestone.status === "accepted" ? "milestone-complete" : ""}><span className="milestone-number">0{index + 1}</span><div><strong>{milestone.title}</strong><span>{milestone.status.replaceAll("_", " ")} / {formatDate(milestone.dueDate)}</span>{milestone.evidenceUrl && <a className="milestone-evidence" href={milestone.evidenceUrl} target="_blank" rel="noreferrer">View evidence -&gt;</a>}</div></li>)}</ol> : <p className="empty-detail">The researcher has not published milestones yet.</p>}
          </div>
          <div className="updates-section"><div className="detail-section-heading"><div><p className="eyebrow">FIELD NOTES / {project.updates.length}</p><h2>Progress updates</h2></div></div>{project.updates.length ? <div className="public-update-list">{project.updates.map((update) => <article className="public-update" key={update.id}><span className="update-date">{new Intl.DateTimeFormat("en-NG", { dateStyle: "medium" }).format(new Date(update.createdAt))}</span><h3>{update.title}</h3>{update.milestoneTitle && <span className="update-milestone">{update.milestoneTitle}</span>}<p>{update.body}</p>{update.evidenceUrl && <a className="text-link" href={update.evidenceUrl} target="_blank" rel="noreferrer">View evidence -&gt;</a>}</article>)}</div> : <p className="empty-detail">The researcher has not published progress notes yet.</p>}</div>
        </article>
        <aside className="support-panel"><p className="eyebrow">OPEN GAPS / {project.resourceGaps.length}</p><h2>What this work needs next.</h2><p className="support-panel-copy">Support can be practical, financial, or expertise-led. Every offer starts with a clear gap.</p>
          <div className="gap-list">{project.resourceGaps.length ? project.resourceGaps.map((gap) => <div className="gap-item" key={gap.id}><div><strong>{labelResourceKind(gap.kind)}</strong><span>{gap.status}</span></div><p>{gap.description}</p>{formatTargetAmount(gap.targetAmount) && <b>{formatTargetAmount(gap.targetAmount)}</b>}</div>) : <p className="empty-detail">No open support gaps have been added yet.</p>}</div>
          <OfferForm projectId={project.id} gaps={project.resourceGaps} />
          <ReportProject projectId={project.id} />
        </aside>
      </section>
    </main>
  );
}
