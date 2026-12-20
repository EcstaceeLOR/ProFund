"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

type AuthMode = "sign-in" | "sign-up";

export function AuthForm({ mode }: { mode: AuthMode }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState<"researcher" | "supporter">("researcher");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isSignUp = mode === "sign-up";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setIsSubmitting(true);

    try {
      const supabase = createClient();
      const result = isSignUp
        ? await supabase.auth.signUp({
            email,
            password,
            options: {
              data: { full_name: fullName, role },
              emailRedirectTo: `${window.location.origin}/auth/callback`,
            },
          })
        : await supabase.auth.signInWithPassword({ email, password });

      if (result.error) throw result.error;

      if (isSignUp && !result.data.session) {
        setMessage("Check your email to confirm your account, then come back to sign in.");
        return;
      }

      router.push(isSignUp ? "/onboarding" : "/dashboard");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Authentication failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (!isSupabaseConfigured) {
    return (
      <div className="setup-notice" role="status">
        <strong>Authentication is ready to connect.</strong>
        <p>Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local to enable accounts.</p>
      </div>
    );
  }

  return (
    <form className="auth-form" onSubmit={submit}>
      {isSignUp && (
        <label>
          Full name
          <input required value={fullName} onChange={(event) => setFullName(event.target.value)} autoComplete="name" />
        </label>
      )}
      <label>
        Email address
        <input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" />
      </label>
      <label>
        Password
        <input required minLength={8} type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete={isSignUp ? "new-password" : "current-password"} />
      </label>
      {isSignUp && (
        <label>
          I am joining as
          <select value={role} onChange={(event) => setRole(event.target.value as "researcher" | "supporter")}>
            <option value="researcher">A researcher</option>
            <option value="supporter">A supporter</option>
          </select>
        </label>
      )}
      {message && <p className="form-message" role="status">{message}</p>}
      <button className="button button-dark auth-submit" disabled={isSubmitting} type="submit">
        {isSubmitting ? "Working..." : isSignUp ? "Create account" : "Sign in"}
      </button>
      <p className="auth-switch">
        {isSignUp ? "Already have an account?" : "New to ProFund?"} <Link href={isSignUp ? "/auth/sign-in" : "/auth/sign-up"}>{isSignUp ? "Sign in" : "Create an account"}</Link>
      </p>
    </form>
  );
}
