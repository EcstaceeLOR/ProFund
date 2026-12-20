import Link from "next/link";

export default function NotFound() {
  return (
    <main className="error-shell">
      <p className="eyebrow">404 / NOT FOUND</p>
      <h1>This research page did not ship.</h1>
      <p>The link may be outdated. Return to the ProFund home page and continue exploring.</p>
      <Link className="button button-dark" href="/">
        Back home
      </Link>
    </main>
  );
}
