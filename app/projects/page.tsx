import Link from "next/link";

const sampleProjects = [
  { title: "Malaria early-warning model", institution: "University of Ibadan", gap: "Dataset access", area: "AI + health" },
  { title: "Solar cold-chain monitor", institution: "Ahmadu Bello University", gap: "Sensors + credits", area: "Engineering" },
  { title: "Open lab access network", institution: "University of Lagos", gap: "Equipment", area: "Chemistry" },
];

export default function ProjectsPage() {
  return (
    <main>
      <header className="site-header">
        <Link className="brand" href="/">ProFund<span>.</span></Link>
        <nav className="top-nav" aria-label="Primary navigation">
          <Link className="active" href="/projects">Discover projects</Link>
          <Link href="/about">About ProFund</Link>
        </nav>
        <Link className="button button-lime button-small" href="/">Home</Link>
      </header>
      <section className="page-wrap page-heading">
        <p className="eyebrow">01 / DISCOVER</p>
        <h1>Find work worth backing.</h1>
        <p className="lede">A public index of research projects and the resources they need next.</p>
        <div className="filter-row" aria-label="Project filters">
          <button className="filter active" type="button">All projects</button>
          <button className="filter" type="button">Datasets</button>
          <button className="filter" type="button">Cloud credits</button>
          <button className="filter" type="button">Mentorship</button>
        </div>
      </section>
      <section className="project-grid page-wrap">
        {sampleProjects.map((project, index) => (
          <article className={`project-card ${index === 0 ? "project-card-featured" : ""}`} key={project.title}>
            <div className="project-card-top"><span>{project.area}</span><span>0{index + 1}</span></div>
            <h2>{project.title}</h2>
            <p>{project.institution}</p>
            <div className="project-gap"><span>OPEN GAP</span><strong>{project.gap}</strong></div>
            <Link className="text-link" href="/projects">View project <span aria-hidden="true">-&gt;</span></Link>
          </article>
        ))}
      </section>
    </main>
  );
}
