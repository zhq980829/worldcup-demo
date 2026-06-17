type MatchEventType = "chance" | "save" | "goal" | "card" | "sub";

type ApiRequest = {
  method?: string;
  body?: unknown;
};

type ApiResponse = {
  status: (code: number) => ApiResponse;
  json: (payload: unknown) => void;
};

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

type GeminiPart = {
  text?: string;
};

type GeminiResponse = {
  candidates?: Array<{
    content?: {
      parts?: GeminiPart[];
    };
  }>;
};

function geminiApiKey() {
  return process.env.GEMINI_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY || "";
}

function geminiModel() {
  return process.env.GEMINI_MODEL || "gemini-3.1-flash-lite";
}

function extractText(data: GeminiResponse) {
  return data.candidates?.[0]?.content?.parts?.map((part) => part.text || "").join("").trim() || "";
}

async function callGeminiJson<T>(args: {
  system: string;
  user: string;
  temperature?: number;
}) {
  const apiKey = geminiApiKey();
  if (!apiKey) throw new Error("Missing GEMINI_API_KEY");

  const model = geminiModel();
  const resp = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      systemInstruction: {
        parts: [{ text: args.system }],
      },
      contents: [
        {
          role: "user",
          parts: [{ text: args.user }],
        },
      ],
      generationConfig: {
        temperature: args.temperature ?? 0.3,
        responseMimeType: "application/json",
      },
    }),
  });

  if (!resp.ok) {
    const text = await resp.text();
    throw new Error(text || `Gemini request failed: ${resp.status}`);
  }

  const data = (await resp.json()) as GeminiResponse;
  const text = extractText(data);
  if (!text) throw new Error("Gemini returned empty JSON");
  return JSON.parse(text) as T;
}

type HomeLineupItem = {
  slot?: string;
  name?: string;
  position?: string;
  rating?: number;
};

type GeminiMatchPayload = {
  events?: unknown[];
  homeScore?: number;
  awayScore?: number;
  mvpName?: string;
  lineupReviewTitle?: string;
  lineupReviewText?: string;
  lineupReviewTone?: "normal" | "playful";
  posterSlogan?: string;
  headline?: string;
  predictionReason?: string;
  mvpReason?: string;
  keyFactors?: unknown[];
  riskNotes?: unknown[];
  stats?: MatchStats;
};

function buildMatchPrompt(args: {
  homeName: string;
  awayName: string;
  roundName: string;
  roundId: string;
  awayStrength: number;
  tactics: Record<string, unknown>;
  lineupText: string;
  homeAvg: number;
}) {
  const roleAndFormat = [
    "你是职业足球比赛解说与数据统计员。",
    "你必须只输出严格 JSON，不要输出 Markdown，不要输出任何额外文字。",
  ].join("\n");

  const eventRules = [
    "比赛过程规则：",
    "1) events 为 12-18 条；minute 为 1-90 的整数，严格递增。",
    "2) homeScore/awayScore 从 0 开始，只能递增；每个事件的比分必须与该时刻一致。",
    "3) 只有 type=goal 的事件允许比分变化；goal 事件一次最多+1。",
    "4) 最终比分必须等于最后一条事件的比分，并与根字段 homeScore/awayScore 一致。",
    "5) 事件要有娱乐性，但不能离谱；允许关键扑救、争议黄牌、边路冲击、临场调整。",
  ].join("\n");

  const statsRules = [
    "数据规则：",
    "1) stats 必须合理且自洽：shots>=shotsOnTarget>=进球；possession 两队相加=100；passAccuracy 0-100。",
    "2) 总进球建议 0-6；决赛/半决赛更偏保守 0-4。",
    "3) 红牌很少见 0-1；黄牌 0-5；犯规 5-22。",
    "4) 射门 6-22；射正 2-12；角球 0-12；越位 0-6。",
    "5) 传球总数 300-750，控球高的一方通常传球更多、成功率更高。",
  ].join("\n");

  const styleRules = [
    "文案风格：",
    "1) 中文解说，简洁，有画面感。",
    "2) 允许偏娱乐，但要符合足球常识。",
    "3) 不要编造真实伤病、历史交锋、真实赔率或新闻。",
    "4) 战术变量会影响比赛描述：进攻高则机会更多；控球高则传球更多；高位高则压迫和身后风险更明显。",
  ].join("\n");

  const analysisRules = [
    "预测依据规则：",
    "1) headline 是一句赛后标题，12-24 个中文字符，偏娱乐但不夸张。",
    "2) predictionReason 用 60-100 字解释为什么是这个比分，必须结合阵容、战术变量和数据倾向。",
    "3) mvpReason 用 30-60 字解释为什么 MVP 是这个人。",
    "4) keyFactors 给 3 条，每条 10-22 个中文字符。",
    "5) riskNotes 给 2 条，说明这个预测最容易被哪些变量打乱。",
  ].join("\n");

  const lineupReviewRules = [
    "阵容评价规则：",
    "1) lineupReviewTitle 是 8-16 个中文字符。",
    "2) lineupReviewText 用 50-90 字评价用户首发和战术是否匹配。",
    "3) 如果阵容大体合理，lineupReviewTone=normal，语气像专业解说。",
    "4) 如果有明显错位或阵容冒险，lineupReviewTone=playful，可以调侃但不能羞辱球员或用户。",
    "5) 调侃风格要像赛前节目吐槽，不要低俗，不要攻击现实球员。",
  ].join("\n");

  const posterRules = [
    "分享图宣传语规则：",
    "1) posterSlogan 是给分享图用的一句话，14-28 个中文字符。",
    "2) 必须突出双方矛盾、比分倾向或战术冲突。",
    "3) 风格要像体育海报标题：短、狠、有画面感。",
    "4) 不要使用博彩、稳赢、必胜、投资建议等表达。",
  ].join("\n");

  const system = [roleAndFormat, eventRules, statsRules, styleRules, analysisRules, lineupReviewRules, posterRules].join("\n\n");

  const user = [
    "给定信息：",
    `- 比赛轮次：${args.roundName} (${args.roundId})`,
    `- 主队：${args.homeName}（首发平均评分约 ${args.homeAvg}）`,
    `- 客队：${args.awayName}（整体强度参考 ${args.awayStrength}）`,
    `- 战术变量：进攻倾向 ${Number(args.tactics.attack ?? 50)}/100，控球倾向 ${Number(args.tactics.possession ?? 50)}/100，高位倾向 ${Number(args.tactics.press ?? 50)}/100`,
    "",
    "主队首发（点位: 球员(原位置, 评分)）：",
    args.lineupText || "（未提供）",
    "",
    "输出 JSON 结构（字段名必须一致）：",
    "{",
    '  "events": [',
    '    { "minute": 7, "type": "chance", "text": "7\' ...", "homeScore": 0, "awayScore": 0 }',
    "  ],",
    '  "homeScore": 0,',
    '  "awayScore": 0,',
    '  "mvpName": "必须从主队首发球员名里选一个；如果未提供首发则给出主队核心球员名",',
    '  "lineupReviewTitle": "阵容评价标题",',
    '  "lineupReviewText": "阵容评价正文",',
    '  "lineupReviewTone": "normal 或 playful",',
    '  "posterSlogan": "分享图宣传语",',
    '  "headline": "一句赛后标题",',
    '  "predictionReason": "比分预测依据",',
    '  "mvpReason": "MVP 选择理由",',
    '  "keyFactors": ["关键因素1", "关键因素2", "关键因素3"],',
    '  "riskNotes": ["风险变量1", "风险变量2"],',
    '  "stats": {',
    '    "home": { "shots": 0, "shotsOnTarget": 0, "fouls": 0, "yellowCards": 0, "redCards": 0, "corners": 0, "offsides": 0, "possession": 50, "passes": 0, "passAccuracy": 0 },',
    '    "away": { "shots": 0, "shotsOnTarget": 0, "fouls": 0, "yellowCards": 0, "redCards": 0, "corners": 0, "offsides": 0, "possession": 50, "passes": 0, "passAccuracy": 0 }',
    "  }",
    "}",
  ].join("\n");

  return { system, user };
}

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

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === "object" && !Array.isArray(value));
}

function isValidEvent(e: unknown): e is MatchEvent {
  return (
    isRecord(e) &&
    typeof e.minute === "number" &&
    typeof e.text === "string" &&
    typeof e.homeScore === "number" &&
    typeof e.awayScore === "number" &&
    (e.type === "chance" || e.type === "save" || e.type === "goal" || e.type === "card" || e.type === "sub")
  );
}

function stringList(value: unknown, max: number) {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string" && item.trim().length > 0).slice(0, max) : [];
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
    if (e.type === "goal") {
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

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY;
  if (!apiKey) {
    res.status(501).json({ error: "Missing GEMINI_API_KEY" });
    return;
  }

  const bodyRaw = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
  const body = isRecord(bodyRaw) ? bodyRaw : {};
  const round = isRecord(body.round) ? body.round : {};
  const tactics = isRecord(body.tactics) ? body.tactics : {};
  const homeName = typeof body.homeName === "string" ? body.homeName : "";
  const awayName = typeof body.awayName === "string" ? body.awayName : "";
  const roundName = typeof round.name === "string" ? round.name : typeof body.roundName === "string" ? body.roundName : "";
  const roundId = typeof round.id === "string" ? round.id : typeof body.roundId === "string" ? body.roundId : "";
  const awayStrength = typeof body.awayStrength === "number" ? body.awayStrength : 84;
  const homeLineup = (Array.isArray(body.homeLineup) ? body.homeLineup : []).filter(isRecord) as HomeLineupItem[];

  if (!homeName || !awayName || !roundName) {
    res.status(400).json({ error: "Invalid payload" });
    return;
  }

  const lineupText = homeLineup
    .map((p) => `${p.slot}: ${p.name} (${p.position}, ${p.rating})`)
    .join("\n");

  const homeAvg =
    homeLineup.length > 0
      ? Math.round(homeLineup.reduce((sum, p) => sum + (Number(p.rating) || 0), 0) / homeLineup.length)
      : 80;

  const { system, user } = buildMatchPrompt({ homeName, awayName, roundName, roundId, awayStrength, tactics, lineupText, homeAvg });

  try {
    const parsed = await callGeminiJson<GeminiMatchPayload>({ system, user, temperature: 0.28 });

    const eventsRaw = Array.isArray(parsed?.events) ? parsed.events : [];
    const events = sanitizeEvents(eventsRaw.filter(isValidEvent));
    const last = events.length ? events[events.length - 1] : null;
    const homeScore = last?.homeScore ?? 0;
    const awayScore = last?.awayScore ?? 0;
    const mvpName = typeof parsed?.mvpName === "string" ? parsed.mvpName : "";
    const lineupReviewTitle = typeof parsed?.lineupReviewTitle === "string" ? parsed.lineupReviewTitle : "";
    const lineupReviewText = typeof parsed?.lineupReviewText === "string" ? parsed.lineupReviewText : "";
    const lineupReviewTone = parsed?.lineupReviewTone === "playful" ? "playful" : "normal";
    const posterSlogan = typeof parsed?.posterSlogan === "string" ? parsed.posterSlogan : "";
    const headline = typeof parsed?.headline === "string" ? parsed.headline : "";
    const predictionReason = typeof parsed?.predictionReason === "string" ? parsed.predictionReason : "";
    const mvpReason = typeof parsed?.mvpReason === "string" ? parsed.mvpReason : "";
    const keyFactors = stringList(parsed?.keyFactors, 3);
    const riskNotes = stringList(parsed?.riskNotes, 2);
    const stats = parsed?.stats as MatchStats | undefined;

    if (!events.length || !stats || !mvpName) {
      res.status(500).json({ error: "Bad model output" });
      return;
    }

    normalizeStats(stats, homeScore, awayScore);
    res.status(200).json({
      events,
      stats,
      homeScore,
      awayScore,
      mvpName,
      lineupReviewTitle,
      lineupReviewText,
      lineupReviewTone,
      posterSlogan,
      headline,
      predictionReason,
      mvpReason,
      keyFactors,
      riskNotes,
      source: "gemini",
    });
  } catch (e: unknown) {
    res.status(500).json({ error: e instanceof Error ? e.message : "LLM failed" });
  }
}
