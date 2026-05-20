import { useEffect, useMemo, useRef, useState } from "react";
import { countries, formations, matchRounds, portugalPlayers } from "@/utils/worldcupData";
import type { Formation, MatchRound, Player } from "@/utils/worldcupData";
import { simulateMatch } from "@/utils/matchSim";
import type { MatchEvent, MatchStats } from "@/utils/matchSim";
import { createMatchPosterDataUrl } from "@/utils/poster";
import { generateMatchByModel } from "@/services/llmMatch";
import WorldCupHeader from "@/components/worldcup/WorldCupHeader";
import type { Step } from "@/components/worldcup/WorldCupHeader";
import StepSelectMatch from "@/components/worldcup/StepSelectMatch";
import StepSelectFormation from "@/components/worldcup/StepSelectFormation";
import StepLineup from "@/components/worldcup/StepLineup";
import StepMatch from "@/components/worldcup/StepMatch";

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
    ESP: "佩德里",
    ENG: "哈里·凯恩",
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

export default function WorldCup() {
  const [step, setStep] = useState<Step>(1);
  const [home, setHome] = useState("POR");
  const [away, setAway] = useState("GER");
  const [roundId, setRoundId] = useState<MatchRound["id"]>("group");
  const [formationId, setFormationId] = useState<Formation["id"]>("433");
  const formation = useMemo(() => formations.find((f) => f.id === formationId)!, [formationId]);
  const [lineup, setLineup] = useState<Lineup>(() => initLineup(formations.find((f) => f.id === "433")!));

  const [events, setEvents] = useState<MatchEvent[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [posterUrl, setPosterUrl] = useState<string>("");
  const [stats, setStats] = useState<MatchStats | null>(null);
  const [result, setResult] = useState<{ homeScore: number; awayScore: number; mvpName: string } | null>(null);
  const timerRef = useRef<number | null>(null);

  const homeCountry = useMemo(() => countries.find((c) => c.code === home)!, [home]);
  const awayCountry = useMemo(() => countries.find((c) => c.code === away)!, [away]);
  const round = useMemo(() => matchRounds.find((r) => r.id === roundId)!, [roundId]);

  const filledCount = useMemo(() => formation.positions.filter((p) => Boolean(lineup[p])).length, [formation.positions, lineup]);
  const canStartMatch = filledCount === formation.positions.length && !isPlaying;

  useEffect(() => {
    setLineup(initLineup(formation));
    setEvents([]);
    setPosterUrl("");
    setStats(null);
    setResult(null);
  }, [formation]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, []);

  function resetMatch(keepLineup: boolean) {
    if (timerRef.current) window.clearInterval(timerRef.current);
    timerRef.current = null;
    setIsPlaying(false);
    setEvents([]);
    setPosterUrl("");
    setStats(null);
    setResult(null);
    if (!keepLineup) setLineup(initLineup(formation));
  }

  async function startMatch() {
    resetMatch(true);
    setIsPlaying(true);

    const seedKey = JSON.stringify({ home, away, roundId, formationId, lineup });
    const awayStrength = 84;
    const homeLineup = lineupToPlayers(lineup, portugalPlayers);
    const byId = new Map(portugalPlayers.map((p) => [p.id, p] as const));
    const homeLineupWithSlots = formation.positions
      .map((slot) => {
        const p = byId.get(lineup[slot] ?? "");
        return p ? { slot, player: p } : null;
      })
      .filter(Boolean) as Array<{ slot: string; player: Player }>;

    const llm = await generateMatchByModel({
      seedKey,
      homeName: homeCountry.name,
      awayName: awayCountry.name,
      round,
      awayStrength,
      homeLineup: homeLineupWithSlots,
    });

    const sim = llm
      ? {
          events: llm.events,
          stats: llm.stats,
          homeScore: llm.homeScore,
          awayScore: llm.awayScore,
          mvp: { name: llm.mvpName },
        }
      : simulateMatch({
          seedKey,
          homeName: homeCountry.name,
          awayName: awayCountry.name,
          round,
          homeLineup,
          awayStrength,
        });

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
        });
        setPosterUrl(url);
      } catch {
        setPosterUrl("");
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
        <WorldCupHeader step={step} />

        <main className="space-y-4 px-4 pt-4">
          {step === 1 ? (
            <StepSelectMatch
              countries={countries}
              matchRounds={matchRounds}
              home={home}
              away={away}
              roundId={roundId}
              onHomeChange={(v) => {
                setHome(v);
                if (v === away) setAway(countries.find((c) => c.code !== v)?.code ?? "GER");
              }}
              onAwayChange={setAway}
              onRoundChange={setRoundId}
              onNext={() => setStep(2)}
            />
          ) : null}

          {step === 2 ? (
            <StepSelectFormation
              formations={formations}
              value={formationId}
              onChange={setFormationId}
              onPrev={() => setStep(1)}
              onNext={() => setStep(3)}
            />
          ) : null}

          {step === 3 ? (
            <StepLineup
              formation={formation}
              players={portugalPlayers}
              lineup={lineup}
              filledCount={filledCount}
              onLineupChange={setLineup}
              onPrev={() => setStep(2)}
              onNext={() => setStep(4)}
            />
          ) : null}

          {step === 4 ? (
            <StepMatch
              homeLabel={`${homeCountry.flagEmoji} ${homeCountry.name}`}
              awayLabel={`${awayCountry.flagEmoji} ${awayCountry.name}`}
              round={round}
              canStart={canStartMatch}
              isPlaying={isPlaying}
              events={events}
              posterUrl={posterUrl}
              stats={stats}
              result={result}
              onStart={startMatch}
              onReset={() => resetMatch(true)}
              onBackEdit={() => {
                resetMatch(true);
                setStep(3);
              }}
              downloadName={`worldcup-${homeCountry.code}-vs-${awayCountry.code}.png`}
            />
          ) : null}
        </main>
      </div>
    </div>
  );
}
