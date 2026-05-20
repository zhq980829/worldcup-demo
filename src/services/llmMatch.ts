import type { MatchRound, Player } from "@/utils/worldcupData";
import type { MatchEvent, MatchStats } from "@/utils/matchSim";

export type LlmMatchResult = {
  events: MatchEvent[];
  stats: MatchStats;
  homeScore: number;
  awayScore: number;
  mvpName: string;
};

export async function generateMatchByModel(args: {
  seedKey: string;
  homeName: string;
  awayName: string;
  round: MatchRound;
  awayStrength: number;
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
    const obj = data as Partial<LlmMatchResult> & { result?: { homeScore: number; awayScore: number; mvpName: string } };
    const events = Array.isArray(obj.events) ? (obj.events as MatchEvent[]) : null;
    const stats = obj.stats as MatchStats | undefined;
    const homeScore = obj.homeScore ?? obj.result?.homeScore;
    const awayScore = obj.awayScore ?? obj.result?.awayScore;
    const mvpName = obj.mvpName ?? obj.result?.mvpName;
    if (!events || !stats || typeof homeScore !== "number" || typeof awayScore !== "number" || typeof mvpName !== "string") return null;
    return { events, stats, homeScore, awayScore, mvpName } satisfies LlmMatchResult;
  } catch {
    return null;
  }
}

