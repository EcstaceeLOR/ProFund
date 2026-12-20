import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { getPublicResearcherPortfolio } from "@/lib/projects";

export const dynamic = "force-dynamic";

export default async function ResearcherPortfolioPage({ params }: { params: { id: string } }) {
  const portfolio = await getPublicResearcherPortfolio(params.id);
  if (!portfolio) notFound();
  const completedProjects = portfolio.projects.filter((project) => project.milestones.length > 0 && project.milestones.every((milestone) => milestone.status === "accepted")).length;

  return <main><SiteHeader /><section className="portfolio-hero page-wrap"><Link className="back-link" href="/projects">&lt;- Back to discover</Link><p className="eyebrow">RESEARCHER / IMPACT PORTFOLIO</p><h1>{portfolio.profile.fullName}</h1><p className="portfolio-organisation">{portfolio.profile.organisation ?? "Independent researcher"}</p>{portfolio.profile.bio && <p className="portfolio-bio">{portfolio.profile.bio}</p>}<div className="portfolio-stats"><div><strong>{portfolio.projects.length}</strong><span>Published projects</span></div><div><strong>{completedProjects}</strong><span>Completed projects</span></div><div><strong>{portfolio.profile.focusAreas.length}</strong><span>Focus areas</span></div></div></section><section className="portfolio-projects page-wrap"><div className="dashboard-section-heading"><div><p className="eyebrow">THE BODY OF WORK</p><h2>Research in motion.</h2></div></div>{portfolio.projects.length ? <div className="portfolio-grid">{portfolio.projects.map((project) => { const isComplete = project.milestones.length > 0 && project.milestones.every((milestone) => milestone.status === "accepted"); return <article className="portfolio-card" key={project.id}><div className="project-card-top"><span>{project.researchArea}</span><span>{isComplete ? "COMPLETE" : "ACTIVE"}</span></div><h3>{project.title}</h3><p>{project.summary}</p>{project.impactStatement && <div className="portfolio-impact"><span>IMPACT</span><strong>{project.impactStatement}</strong></div>}<Link className="text-link" href={`/projects/${project.id}`}>Open project -&gt;</Link></article>; })}</div> : <div className="discover-empty"><h2>No published projects yet.</h2><p>This researcher has not added public work to the ProFund network.</p></div>}</section></main>;
}
