import Link from "next/link";

const principles = [
  ["01", "Verified before amplified", "Affiliation and evidence make promising research easier to trust."],
  ["02", "Support is more than money", "Datasets, equipment, credits, mentorship, and expertise can close a gap."],
  ["03", "Progress has a proof point", "Accepted support connects to milestones so momentum stays visible."],
];

export default function HomePage() {
  return (
    <main>
      <header className="site-header">
        <Link className="brand" href="/" aria-label="ProFund home">
          ProFund<span>.</span>
        </Link>
        <nav className="top-nav" aria-label="Primary navigation">
          <Link href="/projects">Discover projects</Link>
          <Link href="/about">About ProFund</Link>
        </nav>
        <Link className="button button-lime button-small" href="/projects">
          Explore work
        </Link>
      </header>

      <section className="hero page-wrap">
        <div className="hero-copy">
          <p className="eyebrow">RESEARCH OPPORTUNITY NETWORK / NIGERIA</p>
          <h1>
            Research <em>worth</em> backing.
          </h1>
          <p className="lede">
            ProFund connects verified student researchers with the people and organisations that can help their work move from proposal to impact.
          </p>
          <div className="hero-actions">
            <Link className="button button-dark" href="/projects">
              Discover projects <span aria-hidden="true">-&gt;</span>
            </Link>
            <Link className="text-link" href="/about">
              Why ProFund
            </Link>
          </div>
        </div>
        <div className="hero-orbit" aria-hidden="true">
          <div className="orbit-core" />
          <div className="orbit-ring orbit-ring-one" />
          <div className="orbit-ring orbit-ring-two" />
          <span className="orbit-label orbit-label-one">EVIDENCE</span>
          <span className="orbit-label orbit-label-two">IMPACT</span>
        </div>
      </section>

      <section className="signal-strip" aria-label="ProFund product signal">
        <div>VERIFY</div>
        <div>CONNECT</div>
        <div>SUPPORT</div>
        <div>PROVE</div>
      </section>

      <section className="principles page-wrap">
        <div className="section-intro">
          <p className="eyebrow">THE PRODUCT PROMISE</p>
          <h2>Make the next step clear.</h2>
        </div>
        <div className="principle-grid">
          {principles.map(([number, title, body]) => (
            <article className="principle" key={number}>
              <span className="principle-number">{number}</span>
              <h3>{title}</h3>
              <p>{body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="cta-band page-wrap">
        <div>
          <p className="eyebrow">BUILT FOR PEOPLE WHO CAN HELP</p>
          <h2>Bring a resource. Find a project. Close a gap.</h2>
        </div>
        <Link className="button button-lime" href="/projects">
          Start exploring <span aria-hidden="true">-&gt;</span>
        </Link>
      </section>

      <footer className="site-footer page-wrap">
        <span>ProFund / Build research that moves.</span>
        <Link href="/health">System health</Link>
      </footer>
    </main>
  );
}
