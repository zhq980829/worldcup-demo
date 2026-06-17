type ApiRequest = {
  method?: string;
  body?: unknown;
};

type ApiResponse = {
  status: (code: number) => ApiResponse;
  json: (payload: unknown) => void;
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

async function callGeminiText(args: {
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
        temperature: args.temperature ?? 0.35,
      },
    }),
  });

  if (!resp.ok) {
    const text = await resp.text();
    throw new Error(text || `Gemini request failed: ${resp.status}`);
  }

  const data = (await resp.json()) as GeminiResponse;
  const text = extractText(data);
  if (!text) throw new Error("Gemini returned empty text");
  return text;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === "object" && !Array.isArray(value));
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
  const question = String(body?.question || "").trim();
  if (!question) {
    res.status(400).json({ error: "Missing question" });
    return;
  }

  const context = body?.context || {};
  const system = [
    "你是一个世界杯比赛预测助手。",
    "你只能基于用户提供的结构化上下文回答，不要编造真实历史战绩、伤病、赔率或最新新闻。",
    "回答中文，保持简洁，最多 160 字。",
    "如果用户问到上下文没有的数据，直接说明当前版本没有该数据，并基于已有预测给出解释。",
  ].join("\n");

  const user = [
    "当前比赛上下文：",
    JSON.stringify(context, null, 2),
    "",
    "用户追问：",
    question,
  ].join("\n");

  try {
    const answer = await callGeminiText({ system, user, temperature: 0.35 });
    res.status(200).json({ answer });
  } catch (e: unknown) {
    res.status(500).json({ error: e instanceof Error ? e.message : "Gemini chat failed" });
  }
}
