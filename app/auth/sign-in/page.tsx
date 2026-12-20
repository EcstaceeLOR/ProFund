import Link from "next/link";
import { AuthForm } from "@/components/auth-form";

export default function SignInPage() {
  return (
    <main className="auth-page">
      <div className="auth-mark"><Link href="/">ProFund<span>.</span></Link></div>
      <section className="auth-card">
        <p className="eyebrow">WELCOME BACK</p>
        <h1>Return to the work.</h1>
        <p className="auth-intro">Sign in to manage your profile, projects, and support commitments.</p>
        <AuthForm mode="sign-in" />
      </section>
    </main>
  );
}
