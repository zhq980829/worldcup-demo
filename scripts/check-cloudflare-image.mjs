const envFiles = [".env.local", ".env"];

async function loadEnvFile(path) {
  const fs = await import("node:fs/promises");
  try {
    const text = await fs.readFile(path, "utf8");
    for (const line of text.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#") || !trimmed.includes("=")) continue;
      const index = trimmed.indexOf("=");
      const key = trimmed.slice(0, index).trim();
      const value = trimmed.slice(index + 1).trim().replace(/^['"]|['"]$/g, "");
      if (key && !(key in process.env)) process.env[key] = value;
    }
  } catch {
    // Missing env files are fine.
  }
}

for (const file of envFiles) {
  await loadEnvFile(file);
}

const accountId = process.env.CLOUDFLARE_ACCOUNT_ID || "";
const apiToken = process.env.CLOUDFLARE_API_TOKEN || "";
const model = process.env.CLOUDFLARE_IMAGE_MODEL || "@cf/black-forest-labs/flux-1-schnell";

if (!accountId || !apiToken) {
  console.error("Missing CLOUDFLARE_ACCOUNT_ID or CLOUDFLARE_API_TOKEN in .env.local");
  process.exit(1);
}

const verifyResp = await fetch("https://api.cloudflare.com/client/v4/user/tokens/verify", {
  headers: {
    authorization: `Bearer ${apiToken}`,
  },
});

if (!verifyResp.ok) {
  const text = await verifyResp.text();
  console.error(`Cloudflare token verify failed: ${verifyResp.status}`);
  console.error(text);
  console.error("Create a new Cloudflare API Token and copy the token value shown after creation, not the token name or token id.");
  process.exit(1);
}

const resp = await fetch(`https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/${model}`, {
  method: "POST",
  headers: {
    authorization: `Bearer ${apiToken}`,
    "content-type": "application/json",
  },
  body: JSON.stringify({
    prompt:
      "photorealistic cinematic football match poster background, two generic football captains facing each other, stadium floodlights, no celebrity likeness",
  }),
});

if (!resp.ok) {
  const text = await resp.text();
  console.error(`Cloudflare image check failed: ${resp.status}`);
  console.error(text);
  process.exit(1);
}

const data = await resp.json();
const image = data?.result?.image;

if (!image) {
  console.error("Cloudflare responded, but result.image is empty.");
  console.error(JSON.stringify(data, null, 2));
  process.exit(1);
}

console.log(`Cloudflare image check passed. Model: ${model}. Image bytes(base64): ${image.length}`);
