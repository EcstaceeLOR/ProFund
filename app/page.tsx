import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { ArrowUpRight, BadgeCheck, Database, FlaskConical, MoveUpRight, Sparkles } from "lucide-react";

const principles = [
  { number: "01", title: "Verified before amplified", body: "Affiliation and evidence make promising research easier to trust.", icon: BadgeCheck },
  { number: "02", title: "Support is more than money", body: "Datasets, equipment, credits, mentorship, and expertise can close a gap.", icon: Database },
  { number: "03", title: "Progress has a proof point", body: "Accepted support connects to milestones so momentum stays visible.", icon: FlaskConical },
];

export default function HomePage() {
  return (
    <main>
      <SiteHeader />

      <section className="hero page-wrap">
        <div className="hero-copy">
          <p className="eyebrow hero-kicker"><span className="live-dot" /> RESEARCH OPPORTUNITY NETWORK / NIGERIA</p>
          <h1>
            Research <em>worth</em> backing.
          </h1>
          <p className="lede">
            ProFund connects verified student researchers with the people and organisations that can help their work move from proposal to impact.
          </p>
          <div className="hero-actions">
            <Link className="button button-dark" href="/projects">
              Discover projects <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
            <Link className="text-link" href="/about">
              Why ProFund
            </Link>
          </div>
        </div>
        <div className="hero-showcase" aria-label="How research finds support">
          <div className="showcase-top"><span>PROFUND / FIELD NOTES 001</span><MoveUpRight size={19} aria-hidden="true" /></div>
          <div className="showcase-symbol" aria-hidden="true"><Sparkles size={64} strokeWidth={1.4} /></div>
          <div className="showcase-title">An idea is<br /><em>only the start.</em></div>
          <div className="showcase-bottom"><span>01 / PUBLISH THE WORK</span><span>02 / FIND THE PEOPLE</span><span>03 / MOVE IT FORWARD</span></div>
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
          {principles.map(({ number, title, body, icon: Icon }) => (
            <article className="principle" key={number}>
              <div className="principle-top"><span className="principle-number">{number}</span><Icon size={24} strokeWidth={1.6} aria-hidden="true" /></div>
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
          Start exploring <ArrowUpRight size={18} aria-hidden="true" />
        </Link>
      </section>

      <footer className="site-footer page-wrap">
        <span>ProFund / Build research that moves.</span>
        <Link href="/health">System health</Link>
      </footer>
    </main>
  );
}
