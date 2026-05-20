type MatchEventType = "chance" | "save" | "goal" | "card" | "sub";

type MatchEvent = {
  minute: number;
  type: MatchEventType;
  text: string;
  homeScore: number;
  awayScore: number;
};

type TeamMatchStats = {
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

type MatchStats = {
  home: TeamMatchStats;
  away: TeamMatchStats;
};

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

function normalizeStats(stats: MatchStats, homeScore: number, awayScore: number) {
  stats.home.shots = clamp(stats.home.shots, homeScore, 30);
  stats.away.shots = clamp(stats.away.shots, awayScore, 30);
  stats.home.shotsOnTarget = clamp(stats.home.shotsOnTarget, homeScore, stats.home.shots);
  stats.away.shotsOnTarget = clamp(stats.away.shotsOnTarget, awayScore, stats.away.shots);
  stats.home.possession = clamp(stats.home.possession, 35, 65);
  stats.away.possession = 100 - stats.home.possession;
  stats.home.passAccuracy = clamp(stats.home.passAccuracy, 65, 92);
  stats.away.passAccuracy = clamp(stats.away.passAccuracy, 65, 92);
  stats.home.passes = clamp(stats.home.passes, 250, 900);
  stats.away.passes = clamp(stats.away.passes, 250, 900);
  stats.home.fouls = clamp(stats.home.fouls, 3, 25);
  stats.away.fouls = clamp(stats.away.fouls, 3, 25);
  stats.home.yellowCards = clamp(stats.home.yellowCards, 0, 6);
  stats.away.yellowCards = clamp(stats.away.yellowCards, 0, 6);
  stats.home.redCards = clamp(stats.home.redCards, 0, 2);
  stats.away.redCards = clamp(stats.away.redCards, 0, 2);
  stats.home.corners = clamp(stats.home.corners, 0, 15);
  stats.away.corners = clamp(stats.away.corners, 0, 15);
  stats.home.offsides = clamp(stats.home.offsides, 0, 10);
  stats.away.offsides = clamp(stats.away.offsides, 0, 10);
  return stats;
}

function isValidEvent(e: any): e is MatchEvent {
  return (
    e &&
    typeof e.minute === "number" &&
    typeof e.text === "string" &&
    typeof e.homeScore === "number" &&
    typeof e.awayScore === "number" &&
    (e.type === "chance" || e.type === "save" || e.type === "goal" || e.type === "card" || e.type === "sub")
  );
}

function sanitizeEvents(events: MatchEvent[]) {
  const sorted = events
    .map((e) => ({
      ...e,
      minute: Math.round(e.minute),
      homeScore: Math.max(0, Math.round(e.homeScore)),
      awayScore: Math.max(0, Math.round(e.awayScore)),
    }))
    .filter((e) => e.minute >= 1 && e.minute <= 90)
    .sort((a, b) => a.minute - b.minute);

  const out: MatchEvent[] = [];
  let lastMinute = 0;
  let hs = 0;
  let as = 0;
  for (const e of sorted) {
    const minute = e.minute <= lastMinute ? lastMinute + 1 : e.minute;
    lastMinute = clamp(minute, 1, 90);
    const nextHs = clamp(e.homeScore, hs, hs + 1);
    const nextAs = clamp(e.awayScore, as, as + 1);
    if (e.type !== "goal") {
      hs = hs;
      as = as;
    } else {
      hs = nextHs;
      as = nextAs;
    }
    out.push({
      minute: lastMinute,
      type: e.type,
      text: e.text,
      homeScore: hs,
      awayScore: as,
    });
    if (lastMinute >= 90) break;
  }
  return out;
}

async function callOpenAI(args: { baseUrl: string; apiKey: string; model: string; messages: any[] }) {
  const resp = await fetch(`${args.baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${args.apiKey}`,
    },
    body: JSON.stringify({
      model: args.model,
      messages: args.messages,
      temperature: 0.3,
      response_format: { type: "json_object" },
    }),
  });
  if (!resp.ok) {
    const text = await resp.text();
    throw new Error(text || "LLM request failed");
  }
  return (await resp.json()) as any;
}

export default async function handler(req: any, res: any) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  const apiKey = process.env.OPENAI_API_KEY || process.env.LLM_API_KEY;
  if (!apiKey) {
    res.status(501).json({ error: "Missing OPENAI_API_KEY" });
    return;
  }

  const baseUrl = process.env.OPENAI_BASE_URL || process.env.LLM_BASE_URL || "https://api.openai.com/v1";
  const model = process.env.OPENAI_MODEL || process.env.LLM_MODEL || "gpt-4o-mini";

  const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
  const homeName = body?.homeName;
  const awayName = body?.awayName;
  const roundName = body?.round?.name ?? body?.roundName;
  const roundId = body?.round?.id ?? body?.roundId;
  const awayStrength = body?.awayStrength ?? 84;
  const homeLineup = Array.isArray(body?.homeLineup) ? body.homeLineup : [];

  if (!homeName || !awayName || !roundName) {
    res.status(400).json({ error: "Invalid payload" });
    return;
  }

  const lineupText = homeLineup
    .map((p: any) => `${p.slot}: ${p.name} (${p.position}, ${p.rating})`)
    .join("\n");

  const homeAvg =
    homeLineup.length > 0
      ? Math.round(homeLineup.reduce((sum: number, p: any) => sum + (Number(p.rating) || 0), 0) / homeLineup.length)
      : 80;

  const system = [
    "你是职业足球比赛解说与数据统计员。",
    "你必须只输出严格 JSON（response_format=json_object），不要输出任何额外文字。",
    "",
    "硬性规则（必须满足）：",
    "1) events 为 12-18 条；minute 为 1-90 的整数，严格递增。",
    "2) homeScore/awayScore 从 0 开始，只能递增；每个事件的比分必须与该时刻一致。",
    "3) 只有 type=goal 的事件允许比分变化；goal 事件一次最多+1。",
    "4) 最终比分必须等于最后一条事件的比分，并与根字段 homeScore/awayScore 一致。",
    "5) stats 必须合理且自洽：shots>=shotsOnTarget>=进球；possession 两队相加=100；passAccuracy 0-100。",
    "",
    "合理范围（尽量贴近真实比赛）：",
    "- 总进球建议 0-6（决赛/半决赛更偏保守 0-4）。",
    "- 红牌很少见（0-1）；黄牌 0-5；犯规 5-22。",
    "- 射门 6-22；射正 2-12；角球 0-12；越位 0-6。",
    "- 传球总数 300-750，控球高的一方通常传球更多、成功率更高。",
    "",
    "文字风格：中文解说，简洁但符合常理（不要出现离谱剧情，如 10 分钟 5 球、90 分钟 20 张红牌等）。",
  ].join("\n");

  const user = [
    "给定信息：",
    `- 比赛轮次：${roundName} (${roundId})`,
    `- 主队：${homeName}（首发平均评分约 ${homeAvg}）`,
    `- 客队：${awayName}（整体强度参考 ${awayStrength}）`,
    "",
    "主队首发（点位: 球员(原位置, 评分)）：",
    lineupText || "（未提供）",
    "",
    "输出 JSON 结构（字段名必须一致）：",
    "{",
    '  "events": [',
    '    { "minute": 7, "type": "chance", "text": "7\' ...", "homeScore": 0, "awayScore": 0 }',
    "  ],",
    '  "homeScore": 0,',
    '  "awayScore": 0,',
    '  "mvpName": "必须从主队首发球员名里选一个；如果未提供首发则给出主队核心球员名",',
    '  "stats": {',
    '    "home": { "shots": 0, "shotsOnTarget": 0, "fouls": 0, "yellowCards": 0, "redCards": 0, "corners": 0, "offsides": 0, "possession": 50, "passes": 0, "passAccuracy": 0 },',
    '    "away": { "shots": 0, "shotsOnTarget": 0, "fouls": 0, "yellowCards": 0, "redCards": 0, "corners": 0, "offsides": 0, "possession": 50, "passes": 0, "passAccuracy": 0 }',
    "  }",
    "}",
  ].join("\n");

  try {
    const data = await callOpenAI({
      baseUrl,
      apiKey,
      model,
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
    });

    const content = data?.choices?.[0]?.message?.content;
    const parsed = typeof content === "string" ? JSON.parse(content) : content;

    const eventsRaw = Array.isArray(parsed?.events) ? parsed.events : [];
    const events = sanitizeEvents(eventsRaw.filter(isValidEvent));
    const last = events.length ? events[events.length - 1] : null;
    const homeScore = last?.homeScore ?? 0;
    const awayScore = last?.awayScore ?? 0;
    const mvpName = typeof parsed?.mvpName === "string" ? parsed.mvpName : "";
    const stats = parsed?.stats as MatchStats | undefined;

    if (!events.length || !stats || !mvpName) {
      res.status(500).json({ error: "Bad model output" });
      return;
    }

    normalizeStats(stats, homeScore, awayScore);
    res.status(200).json({ events, stats, homeScore, awayScore, mvpName });
  } catch (e: any) {
    res.status(500).json({ error: e?.message || "LLM failed" });
  }
}
