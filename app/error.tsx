"use client";

export default function GlobalError({ reset }: { reset: () => void }) {
  return (
    <main className="error-shell">
      <p className="eyebrow">PROFUND / RECOVERY</p>
      <h1>Something slipped out of focus.</h1>
      <p>Try the page again. If the problem continues, the health check will help us trace it.</p>
      <button className="button button-dark" onClick={reset} type="button">
        Try again
      </button>
    </main>
  );
}
