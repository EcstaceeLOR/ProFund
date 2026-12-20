import Link from "next/link";

export default function AboutPage() {
  return (
    <main>
      <header className="site-header">
        <Link className="brand" href="/">ProFund<span>.</span></Link>
        <nav className="top-nav" aria-label="Primary navigation">
          <Link href="/projects">Discover projects</Link>
          <Link className="active" href="/about">About ProFund</Link>
        </nav>
        <Link className="button button-lime button-small" href="/projects">Explore work</Link>
      </header>
      <section className="page-wrap about-page">
        <p className="eyebrow">ABOUT PROFUND</p>
        <h1>Good research deserves a route to reality.</h1>
        <p className="lede">We are building a verified research opportunity network for Nigerian students and researchers.</p>
        <div className="about-copy">
          <p>ProFund helps people discover credible projects, understand what they need next, and offer the specific resources that can move the work forward.</p>
          <p>We count funding, datasets, equipment, cloud credits, lab access, mentorship, and expertise as real forms of support.</p>
        </div>
        <Link className="button button-dark" href="/projects">Discover projects <span aria-hidden="true">-&gt;</span></Link>
      </section>
    </main>
  );
}
