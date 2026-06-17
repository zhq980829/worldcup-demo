import type { LineupAssessment } from "@/components/worldcup/StepMatch";
import type { MatchRound, TacticProfile } from "@/utils/worldcupData";
import type { MatchStats } from "@/utils/matchSim";

export async function generateChatByModel(args: {
  question: string;
  context: {
    homeLabel: string;
    awayLabel: string;
    round: MatchRound;
    result: { homeScore: number; awayScore: number; mvpName: string } | null;
    stats: MatchStats | null;
    lineupAssessment: LineupAssessment;
    tacticProfile: TacticProfile;
  };
}) {
  try {
    const resp = await fetch("/api/chat", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(args),
    });

    if (!resp.ok) return null;
    const data = (await resp.json()) as { answer?: unknown };
    return typeof data.answer === "string" && data.answer.trim() ? data.answer.trim() : null;
  } catch {
    return null;
  }
}
