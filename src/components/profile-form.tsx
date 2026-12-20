"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

type Profile = {
  full_name?: string;
  role?: "researcher" | "supporter";
  organisation?: string | null;
  bio?: string | null;
  focus_areas?: string[] | null;
  is_public?: boolean;
};

export function ProfileForm({ initialProfile }: { initialProfile?: Profile | null }) {
  const router = useRouter();
  const [fullName, setFullName] = useState(initialProfile?.full_name ?? "");
  const [role, setRole] = useState<"researcher" | "supporter">(initialProfile?.role === "supporter" ? "supporter" : "researcher");
  const [organisation, setOrganisation] = useState(initialProfile?.organisation ?? "");
  const [bio, setBio] = useState(initialProfile?.bio ?? "");
  const [focusAreas, setFocusAreas] = useState((initialProfile?.focus_areas ?? []).join(", "));
  const [isPublic, setIsPublic] = useState(initialProfile?.is_public ?? true);
  const [message, setMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    setMessage("");

    const response = await fetch("/api/profile", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName,
        role,
        organisation,
        bio,
        focusAreas: focusAreas.split(",").map((item) => item.trim()).filter(Boolean),
        isPublic,
      }),
    });

    const result = await response.json();
    setIsSaving(false);

    if (!response.ok) {
      setMessage(result.error ?? "Could not save your profile.");
      return;
    }

    router.push("/dashboard");
    router.refresh();
  }

  return (
    <form className="profile-form" onSubmit={submit}>
      <label>Full name<input required value={fullName} onChange={(event) => setFullName(event.target.value)} /></label>
      <label>Role<select value={role} onChange={(event) => setRole(event.target.value as "researcher" | "supporter")}><option value="researcher">Researcher</option><option value="supporter">Supporter</option></select></label>
      <label>Institution or organisation<input value={organisation} onChange={(event) => setOrganisation(event.target.value)} /></label>
      <label>Short bio<textarea rows={4} value={bio} onChange={(event) => setBio(event.target.value)} /></label>
      <label>Focus areas <span className="field-hint">Separate with commas</span><input value={focusAreas} onChange={(event) => setFocusAreas(event.target.value)} /></label>
      <label className="privacy-choice"><input type="checkbox" checked={isPublic} onChange={(event) => setIsPublic(event.target.checked)} /><span>Show my profile and impact portfolio publicly</span></label>
      {message && <p className="form-message" role="alert">{message}</p>}
      <button className="button button-dark" disabled={isSaving} type="submit">{isSaving ? "Saving..." : "Save profile"}</button>
    </form>
  );
}
