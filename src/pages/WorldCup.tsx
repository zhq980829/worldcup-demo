import { useEffect, useMemo, useRef, useState } from "react";
import { allowedPositionsForSlot, countries, defaultTactics, describeTactics, formations, getPlayersForCountry, matchRounds, positionLabel } from "@/utils/worldcupData";
import type { Formation, MatchRound, Player, TacticSettings } from "@/utils/worldcupData";
import { simulateMatch } from "@/utils/matchSim";
import type { MatchEvent, MatchStats } from "@/utils/matchSim";
import { createMatchPosterDataUrl, preloadMatchPosterVisual } from "@/utils/poster";
import { generateMatchByModel } from "@/services/llmMatch";
import type { MatchModelAnalysis } from "@/services/llmMatch";
import WorldCupHeader from "@/components/worldcup/WorldCupHeader";
import type { Step } from "@/components/worldcup/WorldCupHeader";
import StepSetup from "@/components/worldcup/StepSetup";
import StepLineup from "@/components/worldcup/StepLineup";
import StepMatch from "@/components/worldcup/StepMatch";
import type { AnalysisMode, LineupAssessment } from "@/components/worldcup/StepMatch";

type Lineup = Record<string, string>;

function initLineup(f: Formation): Lineup {
  const lineup: Lineup = {};
  for (const p of f.positions) lineup[p] = "";
  return lineup;
}

function starNameByCountry(code: string) {
  const map: Record<string, string> = {
    POR: "克里斯蒂亚诺·罗纳尔多",
    GER: "托马斯·穆勒",
    FRA: "基利安·姆巴佩",
    ARG: "利昂内尔·梅西",
    BRA: "内马尔",
    ENG: "哈里·凯恩",
    MAR: "阿什拉夫·哈基米",
    MEX: "圣地亚哥·希门尼斯",
    NED: "维吉尔·范戴克",
  };
  return map[code] ?? "队内核心";
}

function lineupToPlayers(lineup: Lineup, pool: Player[]) {
  const byId = new Map(pool.map((p) => [p.id, p] as const));
  const players: Player[] = [];
  for (const id of Object.values(lineup)) {
    const p = id ? byId.get(id) : undefined;
    if (p) players.push(p);
  }
  return players;
}

function buildCommonLineup(formation: Formation, players: Player[]) {
  const next = initLineup(formation);
  const used = new Set<string>();
  const sortedPlayers = [...players].sort((a, b) => b.rating - a.rating);

  for (const slot of formation.positions) {
    const allowed = allowedPositionsForSlot(slot);
    const exact = sortedPlayers.find((p) => !used.has(p.id) && allowed.includes(p.position));
    const fallback = sortedPlayers.find((p) => !used.has(p.id));
    const selected = exact ?? fallback;

    if (selected) {
      next[slot] = selected.id;
      used.add(selected.id);
    }
  }

  return next;
}

function playerLineGroup(position: string) {
  if (position === "GK") return "goalkeeper";
  if (position === "CB" || position === "LB" || position === "RB") return "defender";
  if (position === "CM" || position === "DM" || position === "AM" || position === "CAM") return "midfielder";
  return "forward";
}

function assessLineup(formation: Formation, lineup: Lineup, players: Player[]): LineupAssessment {
  const byId = new Map(players.map((p) => [p.id, p] as const));
  const mismatches: Array<{ slot: string; player: Player }> = [];
  const selectedPlayers: Player[] = [];
  let missing = 0;

  for (const slot of formation.positions) {
    const player = byId.get(lineup[slot] ?? "");
    if (!player) {
      missing += 1;
      continue;
    }

    selectedPlayers.push(player);
    if (!allowedPositionsForSlot(slot).includes(player.position)) {
      mismatches.push({ slot, player });
    }
  }

  const groupCounts = selectedPlayers.reduce(
    (acc, player) => {
      acc[playerLineGroup(player.position)] += 1;
      return acc;
    },
    { goalkeeper: 0, defender: 0, midfielder: 0, forward: 0 } as Record<"goalkeeper" | "defender" | "midfielder" | "forward", number>,
  );

  const structuralIssues = [
    groupCounts.goalkeeper < 1 ? "门将位置没有真正门将，开场前裁判可能会多看两眼。" : "",
    groupCounts.defender < 3 ? "防线人数偏少，后场保护会比较吃紧。" : "",
    groupCounts.midfielder < 2 ? "中场人数偏少，控球和二次落点会比较难稳住。" : "",
    groupCounts.forward < 1 ? "前场缺少真正攻击手，进攻终点不够清晰。" : "",
  ].filter(Boolean);

  const score = Math.max(0, 100 - missing * 12 - mismatches.length * 9 - structuralIssues.length * 8);
  const reasonable = score >= 76 && mismatches.length <= 2 && structuralIssues.length === 0;
  const matchCount = formation.positions.length - missing - mismatches.length;
  const avgRating = selectedPlayers.length
    ? Math.round(selectedPlayers.reduce((sum, player) => sum + player.rating, 0) / selectedPlayers.length)
    : 0;

  if (reasonable) {
    return {
      reasonable,
      score,
      title: "这套阵容可以正常开踢",
      summary: `整体排布比较顺，${matchCount}/${formation.positions.length} 个位置和球员属性匹配，平均能力值约 ${avgRating}。这套阵容适合进入正常比赛预测。`,
      points: [
        "门将、后防、中场和前场都有基本配置，阵型骨架完整。",
        mismatches.length > 0 ? "个别位置有轻微客串，但不影响整体战术成立。" : "主要位置匹配度高，预测结果会按正常战术逻辑展开。",
        "后续比分、比赛过程和 MVP 会基于这套首发进行推演。",
      ],
    };
  }

  const mismatchExamples = mismatches.slice(0, 2).map(({ slot, player }) => `${positionLabel(slot)}放了${player.name}（${positionLabel(player.position)}）`);
  const issuePoints = [
    ...structuralIssues,
    ...mismatchExamples.map((text) => `${text}，这属于明显客串。`),
    missing > 0 ? `还有 ${missing} 个位置没有填满，预测会先按当前阵容兜底处理。` : "",
  ].filter(Boolean);

  return {
    reasonable,
    score,
    title: "这套阵容有点勇敢",
    summary: "系统会继续预测，但这套排布像是把战术板横着看了一眼：能开球，教练席可能先沉默三秒。",
    points: issuePoints.length ? issuePoints.slice(0, 3) : ["位置匹配度偏低，比赛预测会保留更多娱乐化解读。"],
  };
}

export default function WorldCup() {
  const [step, setStep] = useState<Step>(1);
  const [home, setHome] = useState("POR");
  const [away, setAway] = useState("GER");
  const [roundId, setRoundId] = useState<MatchRound["id"]>("group");
  const [formationId, setFormationId] = useState<Formation["id"]>("433");
  const [tactics, setTactics] = useState<TacticSettings>(defaultTactics);
  const formation = useMemo(() => formations.find((f) => f.id === formationId)!, [formationId]);
  const [lineup, setLineup] = useState<Lineup>(() => initLineup(formations.find((f) => f.id === "433")!));

  const [events, setEvents] = useState<MatchEvent[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [posterUrl, setPosterUrl] = useState<string>("");
  const [posterStatus, setPosterStatus] = useState<"idle" | "generating" | "ready" | "failed">("idle");
  const [stats, setStats] = useState<MatchStats | null>(null);
  const [result, setResult] = useState<{ homeScore: number; awayScore: number; mvpName: string } | null>(null);
  const [generationSource, setGenerationSource] = useState<"gemini" | "local" | null>(null);
  const [modelAnalysis, setModelAnalysis] = useState<MatchModelAnalysis | null>(null);
  const [analysisMode, setAnalysisMode] = useState<AnalysisMode>("casual");
  const [lineupStartedAt, setLineupStartedAt] = useState<number | null>(null);
  const [lineupChangeCount, setLineupChangeCount] = useState(0);
  const timerRef = useRef<number | null>(null);
  const shouldAutoStartRef = useRef(false);
  const matchRunRef = useRef(0);

  const homeCountry = useMemo(() => countries.find((c) => c.code === home)!, [home]);
  const awayCountry = useMemo(() => countries.find((c) => c.code === away)!, [away]);
  const homePlayers = useMemo(() => getPlayersForCountry(home), [home]);
  const round = useMemo(() => matchRounds.find((r) => r.id === roundId)!, [roundId]);

  const filledCount = useMemo(() => formation.positions.filter((p) => Boolean(lineup[p])).length, [formation.positions, lineup]);
  const canStartMatch = filledCount === formation.positions.length && !isPlaying;
  const canOpenMatchStep = filledCount === formation.positions.length;
  const hasMatchOutput = isPlaying || events.length > 0 || Boolean(result) || posterStatus !== "idle";
  const lineupAssessment = useMemo(() => assessLineup(formation, lineup, homePlayers), [formation, homePlayers, lineup]);
  const tacticProfile = useMemo(() => describeTactics(tactics), [tactics]);

  useEffect(() => {
    setLineup(initLineup(formation));
    setEvents([]);
    setPosterUrl("");
    setPosterStatus("idle");
    setStats(null);
    setResult(null);
    setGenerationSource(null);
    setModelAnalysis(null);
    setLineupStartedAt(null);
    setLineupChangeCount(0);
  }, [formation, home]);

  useEffect(() => {
    if (step === 2) {
      setLineupStartedAt((current) => current ?? Date.now());
    }
  }, [step]);

  useEffect(() => {
    if (step === 3 && shouldAutoStartRef.current) {
      shouldAutoStartRef.current = false;
      void startMatch();
    }
  }, [step]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, []);

  function resetMatch(keepLineup: boolean) {
    matchRunRef.current += 1;
    if (timerRef.current) window.clearInterval(timerRef.current);
    timerRef.current = null;
    setIsPlaying(false);
    setEvents([]);
    setPosterUrl("");
    setPosterStatus("idle");
    setStats(null);
    setResult(null);
    setGenerationSource(null);
    setModelAnalysis(null);
    if (!keepLineup) setLineup(initLineup(formation));
  }

  function inferAnalysisMode() {
    const elapsedSeconds = lineupStartedAt ? (Date.now() - lineupStartedAt) / 1000 : 0;
    const editFrequency = elapsedSeconds > 0 ? lineupChangeCount / elapsedSeconds : 0;

    if (elapsedSeconds >= 90 || lineupChangeCount >= 18 || editFrequency >= 0.28) {
      return "pro";
    }

    return "casual";
  }

  function changeHome(nextHome: string) {
    setHome(nextHome);
    if (nextHome === away) setAway(countries.find((c) => c.code !== nextHome)?.code ?? "GER");
  }

  function changeAway(nextAway: string) {
    resetMatch(true);
    setAway(nextAway);
  }

  function changeRound(nextRoundId: MatchRound["id"]) {
    resetMatch(true);
    setRoundId(nextRoundId);
  }

  function changeTactics(nextTactics: TacticSettings) {
    resetMatch(true);
    setTactics(nextTactics);
  }

  function updateLineup(next: Lineup) {
    resetMatch(true);
    setLineup(next);
    setLineupChangeCount((count) => count + 1);
  }

  function autoFillLineup() {
    resetMatch(true);
    setLineup(buildCommonLineup(formation, homePlayers));
    setLineupChangeCount((count) => count + formation.positions.length);
  }

  function goToLineup() {
    resetMatch(true);
    setStep(2);
  }

  function pickFormationAndGo(id: Formation["id"]) {
    setFormationId(id);
  }

  function proceedToResult() {
    if (!canOpenMatchStep) {
      setStep(2);
      return;
    }
    setAnalysisMode(inferAnalysisMode());
    shouldAutoStartRef.current = true;
    setStep(3);
  }

  function handleStepClick(nextStep: Step) {
    if (nextStep === 1) {
      setStep(1);
      return;
    }

    if (nextStep === 2) {
      setStep(2);
      return;
    }

    if (!canOpenMatchStep) {
      setStep(2);
      return;
    }

    if (hasMatchOutput) {
      setStep(3);
      return;
    }

    proceedToResult();
  }

  async function startMatch() {
    resetMatch(true);
    const runId = matchRunRef.current;
    setIsPlaying(true);
    setPosterStatus("generating");

    const seedKey = JSON.stringify({ home, away, roundId, formationId, lineup, tactics });
    const awayStrength = 84;
    const homeLineup = lineupToPlayers(lineup, homePlayers);
    const byId = new Map(homePlayers.map((p) => [p.id, p] as const));
    const homeLineupWithSlots = formation.positions
      .map((slot) => {
        const p = byId.get(lineup[slot] ?? "");
        return p ? { slot, player: p } : null;
      })
      .filter(Boolean) as Array<{ slot: string; player: Player }>;

    const posterVisualPromise = preloadMatchPosterVisual(homeCountry.name, awayCountry.name).catch(() => null);
    const llm = await generateMatchByModel({
      seedKey,
      homeName: homeCountry.name,
      awayName: awayCountry.name,
      round,
      awayStrength,
      tactics,
      homeLineup: homeLineupWithSlots,
    });

    if (matchRunRef.current !== runId) return;

    const sim = llm
      ? {
          events: llm.events,
          stats: llm.stats,
          homeScore: llm.homeScore,
          awayScore: llm.awayScore,
          mvp: { name: llm.mvpName },
          source: llm.source,
        }
      : simulateMatch({
          seedKey,
          homeName: homeCountry.name,
          awayName: awayCountry.name,
          round,
          homeLineup,
          awayStrength,
          tactics,
        });

    setGenerationSource(llm ? "gemini" : "local");
    setModelAnalysis(llm?.analysis ?? null);
    setStats(sim.stats);
    setResult({ homeScore: sim.homeScore, awayScore: sim.awayScore, mvpName: sim.mvp.name });

    const full = sim.events;
    let idx = 0;
    let finished = false;
    const finish = async () => {
      if (finished) return;
      finished = true;
      if (timerRef.current) window.clearInterval(timerRef.current);
      timerRef.current = null;
      setIsPlaying(false);
      try {
        const heroImage = await posterVisualPromise;
        if (matchRunRef.current !== runId) return;
        const url = await createMatchPosterDataUrl({
          homeFlag: homeCountry.flagEmoji,
          awayFlag: awayCountry.flagEmoji,
          homeName: homeCountry.name,
          awayName: awayCountry.name,
          round,
          homeScore: sim.homeScore,
          awayScore: sim.awayScore,
          homeStarName: starNameByCountry(homeCountry.code),
          awayStarName: starNameByCountry(awayCountry.code),
          tacticName: tacticProfile.name,
          slogan: llm?.analysis.posterSlogan,
          heroImage,
        });
        if (matchRunRef.current !== runId) return;
        setPosterUrl(url);
        setPosterStatus(url ? "ready" : "failed");
      } catch {
        if (matchRunRef.current !== runId) return;
        setPosterUrl("");
        setPosterStatus("failed");
      }
    };

    timerRef.current = window.setInterval(() => {
      if (idx >= full.length) {
        void finish();
        return;
      }
      const ev = full[idx];
      if (ev) setEvents((prev) => prev.concat(ev));
      idx += 1;
      if (idx >= full.length) void finish();
    }, 650);
  }

  return (
    <div className="min-h-dvh bg-zinc-50">
      <div className="mx-auto min-h-dvh w-full max-w-[430px] pb-10">
        <WorldCupHeader step={step} canOpenMatch={canOpenMatchStep} onStepClick={handleStepClick} />

        <main className="h-[calc(100dvh-118px)] overflow-hidden px-4 pt-3 sm:h-[760px]">
          {step === 1 ? (
            <StepSetup
              countries={countries}
              formations={formations}
              matchRounds={matchRounds}
              home={home}
              away={away}
              roundId={roundId}
              formationId={formationId}
              tactics={tactics}
              onHomeChange={changeHome}
              onAwayChange={changeAway}
              onRoundChange={changeRound}
              onFormationPick={pickFormationAndGo}
              onTacticsChange={changeTactics}
              onSelectPlayers={goToLineup}
            />
          ) : null}

          {step === 2 ? (
            <StepLineup
              formation={formation}
              players={homePlayers}
              lineup={lineup}
              filledCount={filledCount}
              onLineupChange={updateLineup}
              onAutoFill={autoFillLineup}
              onPrev={() => setStep(1)}
              onNext={proceedToResult}
            />
          ) : null}

          {step === 3 ? (
            <StepMatch
              homeLabel={`${homeCountry.flagEmoji} ${homeCountry.name}`}
              awayLabel={`${awayCountry.flagEmoji} ${awayCountry.name}`}
              round={round}
              analysisMode={analysisMode}
              canStart={canStartMatch}
              isPlaying={isPlaying}
              events={events}
              posterUrl={posterUrl}
              posterStatus={posterStatus}
              stats={stats}
              result={result}
              generationSource={generationSource}
              modelAnalysis={modelAnalysis}
              lineupAssessment={lineupAssessment}
              tacticProfile={tacticProfile}
              onStart={startMatch}
              onReset={() => resetMatch(true)}
              onBackEdit={() => {
                resetMatch(true);
                setStep(2);
              }}
              downloadName={`worldcup-${homeCountry.code}-vs-${awayCountry.code}.png`}
            />
          ) : null}
        </main>
      </div>
    </div>
  );
}
