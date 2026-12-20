export type PotentialSignal = {
  label: string;
  score: number;
  reason: string;
};

export type SupporterMatch = {
  id: string;
  name: string;
  organisation: string | null;
  score: number;
  reason: string;
};

export type ResearchExplorerResult = {
  overallScore: number;
  confidence: "early signal" | "promising signal" | "strong signal";
  headline: string;
  summary: string;
  applicationPaths: string[];
  nextAction: string;
  signals: PotentialSignal[];
  matches: SupporterMatch[];
};
