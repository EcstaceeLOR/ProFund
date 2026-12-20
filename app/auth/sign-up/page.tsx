import Link from "next/link";
import { AuthForm } from "@/components/auth-form";

export default function SignUpPage() {
  return (
    <main className="auth-page">
      <div className="auth-mark"><Link href="/">ProFund<span>.</span></Link></div>
      <section className="auth-card">
        <p className="eyebrow">JOIN THE NETWORK</p>
        <h1>Make the next step possible.</h1>
        <p className="auth-intro">Create an account as a researcher or supporter. You can update your profile later.</p>
        <AuthForm mode="sign-up" />
      </section>
    </main>
  );
}
