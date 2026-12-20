import { createClient } from "@/lib/supabase/server";
import { getPublicProject, type PublicProject } from "@/lib/projects";
import type { ResearchExplorerResult, SupporterMatch } from "@/lib/research-matching-types";

function isConfigured() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}

function words(value: string) {
  return value.toLowerCase().split(/[^a-z0-9]+/).filter((word) => word.length > 2);
}

function unique(values: string[]) {
  return Array.from(new Set(values));
}

function applicationPaths(project: PublicProject) {
  const content = `${project.title} ${project.researchArea} ${project.summary}`.toLowerCase();
  const paths: string[] = [];
  if (/health|malaria|medical|clinical|disease|hospital|medicine/.test(content)) paths.push("Health systems", "Public health data");
  if (/climate|solar|energy|water|waste|environment|carbon/.test(content)) paths.push("Climate resilience", "Sustainable infrastructure");
  if (/agri|farm|food|crop|soil/.test(content)) paths.push("Food security", "Agricultural productivity");
  if (/education|learning|school|student|literacy/.test(content)) paths.push("Education access", "Learning outcomes");
  if (/finance|fintech|market|business|commerce|payment/.test(content)) paths.push("Financial inclusion", "Market infrastructure");
  return unique(paths).slice(0, 4).length ? unique(paths).slice(0, 4) : ["Applied research", "Local knowledge infrastructure"];
}

function buildSignals(project: PublicProject) {
  const signals = [];
  const hasImpact = Boolean(project.impactStatement && project.impactStatement.length > 30);
  const clearGaps = project.resourceGaps.filter((gap) => gap.description.length > 15).length;
  const acceptedMilestones = project.milestones.filter((milestone) => milestone.status === "accepted").length;
  const hasMilestones = project.milestones.length > 0;
  signals.push({ label: "Real-world relevance", score: hasImpact ? 88 : 58, reason: hasImpact ? "The project explains the change it wants to create." : "Add an impact statement to make the outcome easier to evaluate." });
  signals.push({ label: "Resource clarity", score: Math.min(96, 48 + clearGaps * 18), reason: clearGaps ? `${clearGaps} specific resource ${clearGaps === 1 ? "gap is" : "gaps are"} visible to potential supporters.` : "Specific gaps help supporters understand how to contribute." });
  signals.push({ label: "Execution readiness", score: hasMilestones ? Math.min(96, 60 + acceptedMilestones * 12 + project.milestones.length * 4) : 42, reason: hasMilestones ? "The project has a visible sequence of milestones." : "Add milestones so supporters can see how progress will be proven." });
  return signals;
}

function buildAnalysis(project: PublicProject, matches: SupporterMatch[]): ResearchExplorerResult {
  const signals = buildSignals(project);
  const overallScore = Math.round(signals.reduce((total, signal) => total + signal.score, 0) / signals.length);
  const confidence = overallScore >= 80 ? "strong signal" : overallScore >= 62 ? "promising signal" : "early signal";
  const nextAction = project.resourceGaps.length === 0 ? "Define the first resource gap so a supporter can take a concrete next step." : project.milestones.length === 0 ? "Map the first milestone and its proof point before asking for support." : matches.length === 0 ? "Invite one supporter with a matching focus area to start the first conversation." : `Start with ${matches[0].name}, whose public focus overlaps this project's direction.`;
  return {
    overallScore,
    confidence,
    headline: overallScore >= 75 ? "This work has a clear path to support." : "The idea is promising; sharpen the next proof point.",
    summary: `Based on the project's impact statement, resource gaps, milestones, and research language, ProFund found a ${confidence} for real-world support.`,
    applicationPaths: applicationPaths(project),
    nextAction,
    signals,
    matches,
  };
}

function matchSupporters(project: PublicProject, profiles: Array<Record<string, unknown>>): SupporterMatch[] {
  const projectWords = unique(words(`${project.title} ${project.researchArea} ${project.summary} ${project.impactStatement ?? ""}`));
  const gaps = project.resourceGaps.map((gap) => gap.kind.replaceAll("_", " "));
  return profiles.map((profile) => {
    const focusAreas = Array.isArray(profile.focus_areas) ? profile.focus_areas.filter((focus): focus is string => typeof focus === "string") : [];
    const supporterWords = unique(words(`${focusAreas.join(" ")} ${String(profile.bio ?? "")}`));
    const overlaps = projectWords.filter((word) => supporterWords.includes(word));
    const relevantGap = gaps.find((gap) => supporterWords.some((word) => gap.includes(word) || word.includes(gap.split(" ")[0])));
    const score = Math.min(98, 38 + overlaps.length * 12 + (relevantGap ? 18 : 0));
    return {
      id: String(profile.id),
      name: String(profile.full_name ?? "Supporter"),
      organisation: typeof profile.organisation === "string" ? profile.organisation : null,
      score,
      reason: overlaps.length ? `Focus overlap: ${overlaps.slice(0, 2).join(", ")}.` : relevantGap ? `May be relevant to the ${relevantGap} gap.` : "Public profile is open to relevant research conversations.",
    };
  }).sort((a, b) => b.score - a.score).slice(0, 5);
}

export async function getResearchExplorer(projectId: string) {
  if (!isConfigured()) return { available: false as const };
  const project = await getPublicProject(projectId);
  if (!project) return { available: true as const, notFound: true as const };
  try {
    const supabase = createClient();
    const { data, error } = await supabase.from("profiles").select("id,full_name,organisation,bio,focus_areas").eq("role", "supporter").eq("is_public", true).limit(100);
    if (error) throw error;
    return { available: true as const, result: buildAnalysis(project, matchSupporters(project, (data ?? []) as unknown as Array<Record<string, unknown>>)) };
  } catch {
    return { available: true as const, result: buildAnalysis(project, []) };
  }
}
