type ApiRequest = {
  method?: string;
};

type ApiResponse = {
  statusCode?: number;
  setHeader?: (name: string, value: string) => void;
  end?: (payload?: unknown) => void;
  status?: (code: number) => ApiResponse;
  json?: (payload: unknown) => void;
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

export default function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method && req.method !== "GET") {
    sendJson(res, 405, { ok: false, error: "Method not allowed" });
    return;
  }

  const hasGemini = Boolean(process.env.GEMINI_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY);
  const hasCloudflare = Boolean(process.env.CLOUDFLARE_ACCOUNT_ID && process.env.CLOUDFLARE_API_TOKEN);

  sendJson(res, 200, {
    ok: true,
    service: "worldcup-demo",
    env: {
      gemini: hasGemini,
      cloudflareImage: hasCloudflare,
      imageProvider: process.env.IMAGE_PROVIDER || "auto",
    },
  });
}
