import type { MatchRound, Player, TacticSettings } from "@/utils/worldcupData";
import type { MatchEvent, MatchStats } from "@/utils/matchSim";

export type LlmMatchResult = {
  events: MatchEvent[];
  stats: MatchStats;
  homeScore: number;
  awayScore: number;
  mvpName: string;
  analysis: MatchModelAnalysis;
  source: "gemini";
};

export type MatchModelAnalysis = {
  lineupReviewTitle: string;
  lineupReviewText: string;
  lineupReviewTone: "normal" | "playful";
  posterSlogan: string;
  headline: string;
  predictionReason: string;
  mvpReason: string;
  keyFactors: string[];
  riskNotes: string[];
};

type MatchApiResponse = Partial<Omit<LlmMatchResult, "analysis">> &
  Partial<MatchModelAnalysis> & {
    result?: { homeScore: number; awayScore: number; mvpName: string };
  };

export async function generateMatchByModel(args: {
  seedKey: string;
  homeName: string;
  awayName: string;
  round: MatchRound;
  awayStrength: number;
  tactics: TacticSettings;
  homeLineup: Array<{ slot: string; player: Player }>;
}) {
  try {
    const resp = await fetch("/api/match", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        seedKey: args.seedKey,
        homeName: args.homeName,
        awayName: args.awayName,
        round: args.round,
        awayStrength: args.awayStrength,
        tactics: args.tactics,
        homeLineup: args.homeLineup.map((x) => ({
          slot: x.slot,
          id: x.player.id,
          name: x.player.name,
          position: x.player.position,
          rating: x.player.rating,
        })),
      }),
    });

    if (!resp.ok) return null;
    const data = (await resp.json()) as unknown;
    if (!data || typeof data !== "object") return null;
    const obj = data as MatchApiResponse;
    const events = Array.isArray(obj.events) ? (obj.events as MatchEvent[]) : null;
    const stats = obj.stats as MatchStats | undefined;
    const homeScore = obj.homeScore ?? obj.result?.homeScore;
    const awayScore = obj.awayScore ?? obj.result?.awayScore;
    const mvpName = obj.mvpName ?? obj.result?.mvpName;
    if (!events || !stats || typeof homeScore !== "number" || typeof awayScore !== "number" || typeof mvpName !== "string") return null;
    const analysis: MatchModelAnalysis = {
      lineupReviewTitle: typeof obj.lineupReviewTitle === "string" ? obj.lineupReviewTitle : "",
      lineupReviewText: typeof obj.lineupReviewText === "string" ? obj.lineupReviewText : "",
      lineupReviewTone: obj.lineupReviewTone === "playful" ? "playful" : "normal",
      posterSlogan: typeof obj.posterSlogan === "string" ? obj.posterSlogan : "",
      headline: typeof obj.headline === "string" ? obj.headline : "",
      predictionReason: typeof obj.predictionReason === "string" ? obj.predictionReason : "",
      mvpReason: typeof obj.mvpReason === "string" ? obj.mvpReason : "",
      keyFactors: Array.isArray(obj.keyFactors) ? obj.keyFactors.filter((item): item is string => typeof item === "string").slice(0, 3) : [],
      riskNotes: Array.isArray(obj.riskNotes) ? obj.riskNotes.filter((item): item is string => typeof item === "string").slice(0, 2) : [],
    };
    return { events, stats, homeScore, awayScore, mvpName, analysis, source: "gemini" } satisfies LlmMatchResult;
  } catch {
    return null;
  }
}
