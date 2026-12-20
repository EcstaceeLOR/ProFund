"use client";

import { useState } from "react";
import type { ResearchExplorerResult } from "@/lib/research-matching-types";

export function ResearchExplorer({ projectId }: { projectId: string }) {
  const [result, setResult] = useState<ResearchExplorerResult | null>(null);
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function explore() {
    setIsLoading(true);
    setMessage("");
    try {
      const response = await fetch(`/api/projects/${projectId}/explore`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Could not analyse this project.");
      setResult(data as ResearchExplorerResult);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not analyse this project.");
    } finally { setIsLoading(false); }
  }

  return <section className="explorer-panel"><div className="explorer-heading"><div><p className="eyebrow">RESEARCH POTENTIAL EXPLORER</p><h2>See where this work could travel.</h2><p>ProFund reads the project&apos;s public signals and suggests practical next conversations. It is explainable by design.</p></div><button className="button button-lime" type="button" disabled={isLoading} onClick={explore}>{isLoading ? "Exploring..." : result ? "Refresh analysis" : "Explore potential"}</button></div>{message && <p className="form-message" role="alert">{message}</p>}{result && <div className="explorer-results"><div className="explorer-score"><strong>{result.overallScore}</strong><span>/ 100 opportunity signal</span><b>{result.confidence}</b></div><div className="explorer-summary"><h3>{result.headline}</h3><p>{result.summary}</p><div className="explorer-paths"><span>APPLICATION PATHS</span>{result.applicationPaths.map((path) => <b key={path}>{path}</b>)}</div></div><div className="explorer-signals">{result.signals.map((signal) => <article key={signal.label}><div><strong>{signal.label}</strong><span>{signal.score}</span></div><div className="signal-track"><i style={{ width: `${signal.score}%` }} /></div><p>{signal.reason}</p></article>)}</div><div className="explorer-next"><span>NEXT BEST ACTION</span><strong>{result.nextAction}</strong></div><div className="explorer-matches"><div><p className="eyebrow">SUPPORTER MATCHES / {result.matches.length}</p><h3>People who may understand the gap.</h3></div>{result.matches.length ? result.matches.map((match) => <article className="match-card" key={match.id}><div><strong>{match.name}</strong><span>{match.organisation ?? "Independent supporter"}</span></div><b>{match.score}% fit</b><p>{match.reason}</p></article>) : <p className="empty-detail">No public supporter profiles match yet. The analysis still recommends the best next action from the project data.</p>}</div></div>}</section>;
}
