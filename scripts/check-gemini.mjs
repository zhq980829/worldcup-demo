import { readFile } from "node:fs/promises";
import { existsSync } from "node:fs";

function loadLocalEnv() {
  if (!existsSync(".env.local")) return;
  return readFile(".env.local", "utf8").then((content) => {
    for (const line of content.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const index = trimmed.indexOf("=");
      if (index === -1) continue;
      const key = trimmed.slice(0, index).trim();
      const value = trimmed.slice(index + 1).trim();
      if (key && value && !process.env[key]) process.env[key] = value;
    }
  });
}

await loadLocalEnv();

const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY;
const model = process.env.GEMINI_MODEL || "gemini-3.1-flash-lite";

if (!apiKey) {
  console.error("Missing GEMINI_API_KEY in .env.local");
  process.exit(1);
}

const resp = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`, {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({
    contents: [
      {
        role: "user",
        parts: [{ text: "请只回复：Gemini connected" }],
      },
    ],
    generationConfig: {
      temperature: 0,
    },
  }),
});

if (!resp.ok) {
  const text = await resp.text();
  console.error(`Gemini check failed: ${resp.status}`);
  console.error(text);
  process.exit(1);
}

const data = await resp.json();
const text = data?.candidates?.[0]?.content?.parts?.map((part) => part.text || "").join("").trim();
console.log(`Gemini check passed with model: ${model}`);
console.log(text || "No text returned");
