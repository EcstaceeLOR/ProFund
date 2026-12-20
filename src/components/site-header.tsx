import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export function SiteHeader() {
  return (
    <header className="site-header">
      <Link className="brand" href="/" aria-label="ProFund home">
        ProFund<span>.</span>
      </Link>
      <nav className="top-nav" aria-label="Primary navigation">
        <Link href="/projects">Discover projects</Link>
        <Link href="/about">About ProFund</Link>
      </nav>
      <div className="header-actions">
        <Link className="header-sign-in" href="/auth/sign-in">Sign in</Link>
        <Link className="button button-lime button-small" href="/auth/sign-up">Join ProFund <ArrowUpRight size={15} strokeWidth={2.2} aria-hidden="true" /></Link>
      </div>
    </header>
  );
}
