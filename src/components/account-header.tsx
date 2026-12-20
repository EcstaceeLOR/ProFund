import Link from "next/link";
import { SignOutButton } from "@/components/sign-out-button";

export function AccountHeader() {
  return (
    <header className="site-header">
      <Link className="brand" href="/">ProFund<span>.</span></Link>
      <nav className="top-nav" aria-label="Account navigation">
        <Link href="/dashboard">Dashboard</Link>
        <Link href="/projects">Discover projects</Link>
        <Link href="/profile">My profile</Link>
      </nav>
      <SignOutButton />
    </header>
  );
}
