import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { formatDate, getPublicProjects, labelResourceKind, resourceKinds } from "@/lib/projects";
import { ArrowUpRight, Search } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function ProjectsPage({ searchParams }: { searchParams: { query?: string; area?: string; support?: string } }) {
  const filters = { query: searchParams.query ?? "", area: searchParams.area ?? "", support: searchParams.support ?? "" };
  const result = await getPublicProjects(filters);

  return (
    <main>
      <SiteHeader />
      <section className="discover-hero page-wrap"><div><p className="eyebrow">01 / DISCOVER</p><h1>Find work worth backing.</h1></div><div className="discover-hero-side"><p className="discover-hero-copy">A living index of Nigerian research projects and the resources they need next.</p><Link className="button button-lime" href="/projects/new">Publish your research <ArrowUpRight size={17} aria-hidden="true" /></Link></div></section>
      <section className="discover-controls page-wrap" aria-label="Project filters">
        <form className="discover-search" action="/projects" method="get">
          <label htmlFor="project-query">Search the network</label>
          <div className="search-input-row"><Search size={18} aria-hidden="true" /><input id="project-query" name="query" defaultValue={filters.query} placeholder="Try malaria, climate, or a research topic" /><button className="button button-dark" type="submit">Search</button></div>
          <div className="filter-selects"><label>Research area<input name="area" defaultValue={filters.area} placeholder="e.g. health or climate" /></label><label>Support needed<select name="support" defaultValue={filters.support}><option value="">Any resource</option>{resourceKinds.map((kind) => <option key={kind} value={kind}>{labelResourceKind(kind)}</option>)}</select></label></div>
        </form>
        <div className="discover-count"><span>PUBLIC INDEX</span><strong>{result.available ? result.projects.length : "—"}</strong><p>{result.available ? "published projects" : "database offline"}</p></div>
      </section>
      <section className="discover-feed page-wrap" aria-live="polite" aria-label="Published projects timeline">
        <div className="discover-feed-heading"><div><p className="eyebrow">THE RESEARCH TIMELINE</p><h2>Fresh from the network<span>.</span></h2></div><p>Projects appear here when researchers publish them. Newest first.</p></div>
        {!result.available ? <div className="discover-empty"><p className="eyebrow">DATABASE NOT CONNECTED</p><h2>The timeline is ready for its first projects.</h2><p>Once accounts are connected, researchers can publish their work here.</p><Link className="text-link" href="/auth/sign-up">Create a researcher account -&gt;</Link></div> : result.error ? <div className="discover-empty"><p className="eyebrow">TIMELINE UNAVAILABLE</p><h2>We could not load the projects.</h2><p>Check the database connection and try again.</p><Link className="text-link" href="/projects">Try again -&gt;</Link></div> : result.projects.length ? <ol className="research-timeline">{result.projects.map((project) => <li className="research-timeline-item" key={project.id}><div className="timeline-date"><span className="timeline-dot" aria-hidden="true" /><time dateTime={project.createdAt}>{formatDate(project.createdAt)}</time></div><article className="timeline-project"><div className="timeline-meta"><span>{project.researchArea}</span><span>{project.verificationStatus === "verified" ? "VERIFIED RESEARCHER" : "AFFILIATION PENDING"}</span></div><h3><Link href={`/projects/${project.id}`}>{project.title}</Link></h3><p className="timeline-summary">{project.summary}</p><div className="timeline-footer"><span>By {project.researcher?.fullName ?? "Researcher"}{project.researcher?.organisation ? ` · ${project.researcher.organisation}` : ""}</span><Link className="text-link" href={`/projects/${project.id}`}>Explore project <ArrowUpRight size={17} aria-hidden="true" /></Link></div></article></li>)}</ol> : <div className="discover-empty"><p className="eyebrow">NO PROJECTS YET</p><h2>{filters.query || filters.area || filters.support ? "Nothing matches those filters." : "Be the first on the timeline."}</h2><p>{filters.query || filters.area || filters.support ? "Try a broader term or clear the filters." : "Publish your research topic and invite people to support it."}</p><Link className="text-link" href={filters.query || filters.area || filters.support ? "/projects" : "/auth/sign-up"}>{filters.query || filters.area || filters.support ? "Clear filters" : "Create a researcher account"} <ArrowUpRight size={16} aria-hidden="true" /></Link></div>}
      </section>
    </main>
  );
}
