type ApiRequest = {
  method?: string;
  url?: string;
};

type ApiResponse = {
  statusCode?: number;
  setHeader?: (name: string, value: string) => void;
  end?: (payload?: unknown) => void;
  status?: (code: number) => ApiResponse;
  json?: (payload: unknown) => void;
};

type GeminiPart = {
  text?: string;
  inlineData?: {
    mimeType?: string;
    data?: string;
  };
  inline_data?: {
    mime_type?: string;
    data?: string;
  };
};

type GeminiResponse = {
  candidates?: Array<{
    content?: {
      parts?: GeminiPart[];
    };
  }>;
};

const kitMap: Record<string, string> = {
  "葡萄牙": "deep red Portugal-inspired national kit with green details",
  "阿根廷": "sky blue and white Argentina-inspired striped national kit",
  "德国": "white Germany-inspired national kit with black details",
  "法国": "dark blue France-inspired national kit",
  "巴西": "yellow Brazil-inspired national kit with green details",
  "西班牙": "red Spain-inspired national kit with yellow details",
  "英格兰": "white England-inspired national kit with navy details",
};

function sendJson(res: ApiResponse, code: number, payload: unknown) {
  if (res.status && res.json) {
    res.status(code).json(payload);
    return;
  }
  res.statusCode = code;
  res.setHeader?.("content-type", "application/json");
  res.end?.(JSON.stringify(payload));
}

function teamKitPrompt(name: string, side: "left" | "right") {
  return `${side} player wearing ${kitMap[name] || `${name} national team color football kit`}`;
}

function buildPrompt(homeName: string, awayName: string) {
  return [
    "photorealistic cinematic sports editorial image,",
    "two generic professional football captains facing each other in intense close-up confrontation,",
    "do not resemble real famous players, no recognizable celebrity likeness,",
    teamKitPrompt(homeName, "left") + ",",
    teamKitPrompt(awayName, "right") + ",",
    "stadium floodlights, blurred crowd background, sweat, dramatic tension,",
    "high contrast, shallow depth of field, 35mm sports photography, ultra detailed,",
    "wide landscape composition, empty space near top and bottom for text overlay",
  ].join(" ");
}

function cloudflareConfig() {
  return {
    accountId: process.env.CLOUDFLARE_ACCOUNT_ID || "",
    apiToken: process.env.CLOUDFLARE_API_TOKEN || "",
    model: process.env.CLOUDFLARE_IMAGE_MODEL || "@cf/black-forest-labs/flux-1-schnell",
  };
}

function hasCloudflareConfig() {
  const { accountId, apiToken } = cloudflareConfig();
  return Boolean(accountId && apiToken);
}

function geminiApiKey() {
  return process.env.GEMINI_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY || "";
}

function geminiImageModel() {
  return process.env.GEMINI_IMAGE_MODEL || "gemini-3.1-flash-image";
}

async function callGeminiImage(args: { prompt: string; timeoutMs?: number }) {
  const apiKey = geminiApiKey();
  if (!apiKey) throw new Error("Missing GEMINI_API_KEY");

  const model = geminiImageModel();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), args.timeoutMs ?? 20000);
  let resp: Response;
  try {
    resp = await fetch(`https://generativelanguage.googleapis.com/v1/models/${model}:generateContent`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-goog-api-key": apiKey,
      },
      signal: controller.signal,
      body: JSON.stringify({
        contents: [
          {
            parts: [{ text: args.prompt }],
          },
        ],
      }),
    });
  } finally {
    clearTimeout(timeout);
  }

  if (!resp.ok) {
    const text = await resp.text();
    throw new Error(text || `Gemini image request failed: ${resp.status}`);
  }

  const data = (await resp.json()) as GeminiResponse;
  const parts = data.candidates?.[0]?.content?.parts ?? [];
  const imagePart = parts.find((part) => part.inlineData?.data || part.inline_data?.data);
  const base64 = imagePart?.inlineData?.data || imagePart?.inline_data?.data || "";
  const mimeType = imagePart?.inlineData?.mimeType || imagePart?.inline_data?.mime_type || "image/png";

  if (!base64) throw new Error("Gemini image model returned no image");

  return {
    bytes: Buffer.from(base64, "base64"),
    mimeType,
    model,
  };
}

async function callCloudflareImage(prompt: string) {
  const { accountId, apiToken, model } = cloudflareConfig();
  if (!accountId || !apiToken) throw new Error("Missing Cloudflare Workers AI config");

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 18000);
  let resp: Response;
  try {
    resp = await fetch(`https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/${model}`, {
      method: "POST",
      headers: {
        authorization: `Bearer ${apiToken}`,
        "content-type": "application/json",
      },
      signal: controller.signal,
      body: JSON.stringify({ prompt }),
    });
  } finally {
    clearTimeout(timeout);
  }

  if (!resp.ok) {
    const text = await resp.text();
    throw new Error(text || `Cloudflare image request failed: ${resp.status}`);
  }

  const data = (await resp.json()) as {
    result?: {
      image?: string;
    };
    errors?: unknown[];
  };
  const base64 = data.result?.image || "";
  if (!base64) throw new Error("Cloudflare image model returned no image");

  return {
    bytes: Buffer.from(base64, "base64"),
    mimeType: "image/png",
    model,
  };
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method && req.method !== "GET") {
    sendJson(res, 405, { error: "Method not allowed" });
    return;
  }

  const base = "http://localhost";
  const url = new URL(req.url || "/api/poster-visual", base);
  const homeName = url.searchParams.get("home") || "葡萄牙";
  const awayName = url.searchParams.get("away") || "德国";

  try {
    const prompt = buildPrompt(homeName, awayName);
    const provider = process.env.IMAGE_PROVIDER || "auto";
    let image: { bytes: Buffer; mimeType: string; model: string };

    if (provider === "cloudflare") {
      image = await callCloudflareImage(prompt);
    } else if (provider === "gemini") {
      image = await callGeminiImage({ prompt, timeoutMs: 18000 });
    } else if (hasCloudflareConfig()) {
      try {
        image = await callCloudflareImage(prompt);
      } catch {
        image = await callGeminiImage({ prompt, timeoutMs: 18000 });
      }
    } else {
      image = await callGeminiImage({ prompt, timeoutMs: 18000 });
    }

    res.statusCode = 200;
    res.setHeader?.("content-type", image.mimeType);
    res.setHeader?.("cache-control", "public, max-age=3600");
    res.setHeader?.("x-image-model", image.model);
    res.end?.(image.bytes);
  } catch (error) {
    sendJson(res, 500, { error: error instanceof Error ? error.message : "Poster visual failed" });
  }
}
