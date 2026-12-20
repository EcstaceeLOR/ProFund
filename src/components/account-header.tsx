import Link from "next/link";
import { SignOutButton } from "@/components/sign-out-button";
import { Compass, LayoutDashboard, UserRound } from "lucide-react";

export function AccountHeader() {
  return (
    <header className="site-header">
      <Link className="brand" href="/">ProFund<span>.</span></Link>
      <nav className="top-nav" aria-label="Account navigation">
        <Link href="/dashboard"><LayoutDashboard size={15} aria-hidden="true" /> Dashboard</Link>
        <Link href="/projects"><Compass size={15} aria-hidden="true" /> Discover</Link>
        <Link href="/profile"><UserRound size={15} aria-hidden="true" /> My profile</Link>
      </nav>
      <SignOutButton />
    </header>
  );
}
