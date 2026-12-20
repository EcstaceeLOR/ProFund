import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { getPublicProjects, labelResourceKind, resourceKinds } from "@/lib/projects";

export const dynamic = "force-dynamic";

export default async function ProjectsPage({ searchParams }: { searchParams: { query?: string; area?: string; support?: string } }) {
  const filters = { query: searchParams.query ?? "", area: searchParams.area ?? "", support: searchParams.support ?? "" };
  const result = await getPublicProjects(filters);

  return (
    <main>
      <SiteHeader />
      <section className="discover-hero page-wrap"><div><p className="eyebrow">01 / DISCOVER</p><h1>Find work worth backing.</h1></div><p className="discover-hero-copy">A living index of Nigerian research projects and the resources they need next.</p></section>
      <section className="discover-controls page-wrap" aria-label="Project filters">
        <form className="discover-search" action="/projects" method="get">
          <label htmlFor="project-query">Search the network</label>
          <div className="search-input-row"><input id="project-query" name="query" defaultValue={filters.query} placeholder="Try malaria, climate, or a university" /><button className="button button-dark" type="submit">Search</button></div>
          <div className="filter-selects"><label>Research area<input name="area" defaultValue={filters.area} placeholder="e.g. health or climate" /></label><label>Support needed<select name="support" defaultValue={filters.support}><option value="">Any resource</option>{resourceKinds.map((kind) => <option key={kind} value={kind}>{labelResourceKind(kind)}</option>)}</select></label></div>
        </form>
        <div className="discover-count"><span>PUBLIC INDEX</span><strong>{result.available ? result.projects.length : "—"}</strong><p>{result.available ? "published projects" : "database offline"}</p></div>
      </section>
      <section className="project-grid page-wrap" aria-live="polite">
        {!result.available ? <div className="discover-empty discover-empty-wide"><p className="eyebrow">DATABASE NOT CONNECTED</p><h2>The public index is ready for its first projects.</h2><p>Connect Supabase and publish a verified project to make it discoverable here.</p><Link className="text-link" href="/auth/sign-up">Create a researcher account -&gt;</Link></div> : result.error ? <div className="discover-empty discover-empty-wide"><p className="eyebrow">INDEX UNAVAILABLE</p><h2>We could not load the public index.</h2><p>Check the database connection and try again.</p><Link className="text-link" href="/projects">Try again -&gt;</Link></div> : result.projects.length ? result.projects.map((project, index) => <article className={`project-card ${index === 0 ? "project-card-featured" : ""}`} key={project.id}><div className="project-card-top"><span>{project.researchArea}</span><span>{String(index + 1).padStart(2, "0")}</span></div><div className="project-card-status">{project.verificationStatus === "verified" ? "VERIFIED" : "IN REVIEW"}</div><h2>{project.title}</h2><p className="project-card-summary">{project.summary}</p><p className="project-card-owner">{project.researcher?.organisation ?? "Institution not listed"}</p><div className="project-card-bottom"><div className="project-gap"><span>OPEN GAPS</span><strong>{project.resourceGaps.length ? project.resourceGaps.slice(0, 2).map((gap) => labelResourceKind(gap.kind)).join(" / ") : "To be announced"}</strong></div><Link className="text-link" href={`/projects/${project.id}`}>View project <span aria-hidden="true">-&gt;</span></Link></div></article>) : <div className="discover-empty discover-empty-wide"><p className="eyebrow">NO MATCHES</p><h2>Nothing in the index fits that search yet.</h2><p>Try a broader term or clear one of the filters to see more research.</p><Link className="text-link" href="/projects">Clear filters -&gt;</Link></div>}
      </section>
    </main>
  );
}
