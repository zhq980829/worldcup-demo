import { describeTactics } from "@/utils/worldcupData";
import type { MatchRound, Player, TacticSettings } from "@/utils/worldcupData";

export type MatchEventType = "chance" | "save" | "goal" | "card" | "sub";

export type MatchEvent = {
  minute: number;
  type: MatchEventType;
  text: string;
  homeScore: number;
  awayScore: number;
};

export type TeamMatchStats = {
  shots: number;
  shotsOnTarget: number;
  fouls: number;
  yellowCards: number;
  redCards: number;
  corners: number;
  offsides: number;
  possession: number;
  passes: number;
  passAccuracy: number;
};

export type MatchStats = {
  home: TeamMatchStats;
  away: TeamMatchStats;
};

function hashStringToSeed(input: string) {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pickOne<T>(rng: () => number, arr: T[]) {
  return arr[Math.floor(rng() * arr.length)];
}

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

function roundTension(round: MatchRound["id"]) {
  const map: Record<MatchRound["id"], number> = {
    group: 0.9,
    r16: 1,
    qf: 1.05,
    sf: 1.1,
    final: 1.15,
  };
  return map[round];
}

export function simulateMatch(args: {
  seedKey: string;
  homeName: string;
  awayName: string;
  round: MatchRound;
  homeLineup: Player[];
  awayStrength: number;
  tactics: TacticSettings;
}) {
  const seed = hashStringToSeed(args.seedKey);
  const rng = mulberry32(seed);

  const homeStrength = args.homeLineup.reduce((sum, p) => sum + p.rating, 0) / Math.max(1, args.homeLineup.length);
  const awayStrength = args.awayStrength;
  const bias = clamp((homeStrength - awayStrength) / 20, -0.35, 0.35);
  const tension = roundTension(args.round.id);
  const attackTilt = (args.tactics.attack - 50) / 50;
  const possessionTilt = (args.tactics.possession - 50) / 50;
  const pressTilt = (args.tactics.press - 50) / 50;
  const tacticProfile = describeTactics(args.tactics);

  const baseGoals = 2.4 / tension;
  const expectedHome = clamp(baseGoals * (0.5 + bias) + attackTilt * 0.42 + pressTilt * 0.14 - Math.max(0, -possessionTilt) * 0.08, 0.2, 3.2);
  const expectedAway = clamp(baseGoals * (0.5 - bias) + Math.max(0, attackTilt) * 0.16 + Math.max(0, pressTilt) * 0.18 - Math.max(0, -attackTilt) * 0.2, 0.2, 3.0);

  const homeGoals = clamp(Math.round(expectedHome + (rng() - 0.5) * 1.4), 0, 5);
  const awayGoals = clamp(Math.round(expectedAway + (rng() - 0.5) * 1.4), 0, 5);

  const totalKeyMoments = clamp(9 + Math.floor(rng() * 5), 8, 14);
  const rawMinutes = Array.from({ length: totalKeyMoments }, () => 3 + Math.floor(rng() * 88)).sort((a, b) => a - b);
  const minutes: number[] = [];
  for (let i = 0; i < rawMinutes.length; i++) {
    const prev = minutes[i - 1];
    const next = prev != null && rawMinutes[i] <= prev ? prev + 1 : rawMinutes[i];
    minutes.push(clamp(next, 1, 90));
  }

  const homeAttackers = args.homeLineup.filter((p) => ["LW", "RW", "ST", "AM", "CAM"].includes(p.position));
  const homeMid = args.homeLineup.filter((p) => ["CM", "DM"].includes(p.position));
  const homeDef = args.homeLineup.filter((p) => ["CB", "LB", "RB", "GK"].includes(p.position));

  const scorerPool = homeAttackers.length ? homeAttackers : args.homeLineup;
  const passerPool = homeMid.length ? homeMid : args.homeLineup;
  const defenderPool = homeDef.length ? homeDef : args.homeLineup;

  const events: MatchEvent[] = [];
  let hs = 0;
  let as = 0;
  let homeGoalsLeft = homeGoals;
  let awayGoalsLeft = awayGoals;

  const goalMinutesHome = new Set<number>();
  const goalMinutesAway = new Set<number>();
  while (goalMinutesHome.size < homeGoalsLeft) goalMinutesHome.add(pickOne(rng, minutes));
  while (goalMinutesAway.size < awayGoalsLeft) goalMinutesAway.add(pickOne(rng, minutes));

  for (const minute of minutes) {
    const goalHome = goalMinutesHome.has(minute) && homeGoalsLeft > 0;
    const goalAway = goalMinutesAway.has(minute) && awayGoalsLeft > 0;

    if (goalHome && !goalAway) {
      hs += 1;
      homeGoalsLeft -= 1;
      const scorer = pickOne(rng, scorerPool);
      const passer = pickOne(rng, passerPool);
      events.push({
        minute,
        type: "goal",
        text: `${minute}' 进球！${args.homeName} 打出快速配合，${passer.name} 送出关键传球，${scorer.name} 一脚破门，比分变为 ${hs}-${as}。`,
        homeScore: hs,
        awayScore: as,
      });
      continue;
    }

    if (goalAway && !goalHome) {
      as += 1;
      awayGoalsLeft -= 1;
      events.push({
        minute,
        type: "goal",
        text: `${minute}' 丢球！${args.awayName} 抓住反击机会完成终结，比分来到 ${hs}-${as}。`,
        homeScore: hs,
        awayScore: as,
      });
      continue;
    }

    const roll = rng();
    if (roll < 0.28) {
      const attacker = pickOne(rng, scorerPool);
      events.push({
        minute,
        type: "chance",
        text: `${minute}' ${args.homeName} 制造威胁，${attacker.name} 起脚射门，皮球擦柱而出。`,
        homeScore: hs,
        awayScore: as,
      });
      continue;
    }
    if (roll < 0.52) {
      const keeper = args.homeLineup.find((p) => p.position === "GK") ?? pickOne(rng, defenderPool);
      events.push({
        minute,
        type: "save",
        text: `${minute}' ${args.awayName} 连续传递后形成射门，${keeper.name} 做出关键扑救稳住局势。`,
        homeScore: hs,
        awayScore: as,
      });
      continue;
    }
    if (roll < 0.74) {
      const defender = pickOne(rng, defenderPool);
      events.push({
        minute,
        type: "card",
        text: `${minute}' 对抗激烈，${defender.name} 回追放倒对手，被出示黄牌。`,
        homeScore: hs,
        awayScore: as,
      });
      continue;
    }
    events.push({
      minute,
      type: "sub",
      text: `${minute}' 临场调整，${args.homeName} 延续“${tacticProfile.name}”思路，节奏和站位都开始变化。`,
      homeScore: hs,
      awayScore: as,
    });
  }

  const mvp = pickMvp(rng, args.homeLineup, hs);
  const stats = buildStats(rng, bias, tension, hs, as, args.tactics);

  const summary = [
    `${args.round.name}｜终场 ${args.homeName} ${hs}-${as} ${args.awayName}`,
    `关键点：${hs >= as ? "阵型与中场控制" : "被反击打穿的身后空间"}，以及 ${mvp.name} 的发挥。`,
  ];

  return {
    events: events.sort((a, b) => a.minute - b.minute),
    homeScore: hs,
    awayScore: as,
    mvp,
    summary,
    stats,
  };
}

function pickMvp(rng: () => number, lineup: Player[], homeGoals: number) {
  const weights = lineup.map((p) => {
    const attackBonus = ["LW", "RW", "ST", "AM", "CAM"].includes(p.position) ? 10 : 0;
    const goalBonus = homeGoals > 0 ? attackBonus : 0;
    return p.rating + goalBonus;
  });
  const sum = weights.reduce((a, b) => a + b, 0);
  const r = rng() * sum;
  let acc = 0;
  for (let i = 0; i < lineup.length; i++) {
    acc += weights[i];
    if (r <= acc) return lineup[i];
  }
  return lineup[lineup.length - 1];
}

function buildStats(rng: () => number, bias: number, tension: number, hs: number, as: number, tactics: TacticSettings): MatchStats {
  const attackTilt = (tactics.attack - 50) / 50;
  const possessionTilt = (tactics.possession - 50) / 50;
  const pressTilt = (tactics.press - 50) / 50;
  const baseShots = clamp(12 + (rng() - 0.5) * 6, 7, 22);
  const directBoost = Math.max(0, -possessionTilt) * 2;
  const homeShots = clamp(Math.round(baseShots + bias * 6 + attackTilt * 4 + directBoost + (rng() - 0.5) * 4), 6, 28);
  const awayShots = clamp(Math.round(baseShots - bias * 6 + Math.max(0, pressTilt) * 2 + Math.max(0, attackTilt) * 1.5 + (rng() - 0.5) * 4), 6, 28);

  const homeSot = clamp(Math.round(homeShots * (0.32 + rng() * 0.18)), 1, homeShots);
  const awaySot = clamp(Math.round(awayShots * (0.32 + rng() * 0.18)), 1, awayShots);

  const foulBase = 10 + Math.round((tension - 1) * 6) + Math.round(Math.max(0, pressTilt) * 4);
  const homeFouls = clamp(Math.round(foulBase + (rng() - 0.5) * 6), 6, 24);
  const awayFouls = clamp(Math.round(foulBase + (rng() - 0.5) * 6), 6, 24);

  const homeYellow = clamp(Math.round(homeFouls / 6 + rng() * 1.2), 0, 5);
  const awayYellow = clamp(Math.round(awayFouls / 6 + rng() * 1.2), 0, 5);
  const homeRed = rng() < 0.08 * tension ? 1 : 0;
  const awayRed = rng() < 0.08 * tension ? 1 : 0;

  const homeCorners = clamp(Math.round(3 + rng() * 6 + bias * 2 + attackTilt * 2), 0, 14);
  const awayCorners = clamp(Math.round(3 + rng() * 6 - bias * 2), 0, 12);

  const homeOffsides = clamp(Math.round(rng() * 4 + (hs > as ? 1 : 0) + Math.max(0, attackTilt) * 2), 0, 9);
  const awayOffsides = clamp(Math.round(rng() * 4 + (as > hs ? 1 : 0)), 0, 8);

  const homePoss = clamp(Math.round(50 + bias * 14 + possessionTilt * 13 + (rng() - 0.5) * 10), 30, 70);
  const awayPoss = 100 - homePoss;

  const passBase = 430 + Math.round((homePoss - 50) * 7) + Math.round(Math.max(0, possessionTilt) * 90);
  const homePasses = clamp(Math.round(passBase + (rng() - 0.5) * 80), 240, 840);
  const awayPasses = clamp(Math.round(860 - homePasses + (rng() - 0.5) * 60), 260, 780);

  const homeAcc = clamp(Math.round(78 + (homePoss - 50) * 0.35 + possessionTilt * 4 - Math.max(0, pressTilt) * 1.5 + rng() * 8), 68, 94);
  const awayAcc = clamp(Math.round(78 + (awayPoss - 50) * 0.35 + rng() * 8), 70, 92);

  return {
    home: {
      shots: homeShots,
      shotsOnTarget: clamp(homeSot, 0, homeShots),
      fouls: homeFouls,
      yellowCards: homeYellow,
      redCards: homeRed,
      corners: homeCorners,
      offsides: homeOffsides,
      possession: homePoss,
      passes: homePasses,
      passAccuracy: homeAcc,
    },
    away: {
      shots: awayShots,
      shotsOnTarget: clamp(awaySot, 0, awayShots),
      fouls: awayFouls,
      yellowCards: awayYellow,
      redCards: awayRed,
      corners: awayCorners,
      offsides: awayOffsides,
      possession: awayPoss,
      passes: awayPasses,
      passAccuracy: awayAcc,
    },
  };
}
