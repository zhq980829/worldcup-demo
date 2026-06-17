import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const root = new URL("../", import.meta.url);
const sourcePath = new URL("../database/seeds/player-avatar-sources.json", import.meta.url);
const rawDir = new URL("../public/player-avatars/raw/", import.meta.url);
const cutoutDir = new URL("../public/player-avatars/cutouts/", import.meta.url);

function escapeXml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function extFromContentType(contentType) {
  if (contentType.includes("png")) return "png";
  if (contentType.includes("webp")) return "webp";
  return "jpg";
}

async function downloadAvatar(player) {
  if (!player.avatar_url) return null;

  const response = await fetch(player.avatar_url);
  if (!response.ok) throw new Error(`Failed to download ${player.id}: ${response.status}`);

  const contentType = response.headers.get("content-type") || "image/jpeg";
  const ext = extFromContentType(contentType);
  const rawName = `${player.id}.${ext}`;
  const rawPath = new URL(rawName, rawDir);
  const rawPublicPath = `/player-avatars/raw/${rawName}`;

  await writeFile(rawPath, Buffer.from(await response.arrayBuffer()));

  const cutoutName = `${player.id}.svg`;
  const cutoutPath = new URL(cutoutName, cutoutDir);
  const cutoutPublicPath = `/player-avatars/cutouts/${cutoutName}`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160">
  <defs>
    <clipPath id="avatar">
      <circle cx="80" cy="80" r="80" />
    </clipPath>
  </defs>
  <rect width="160" height="160" rx="80" fill="#d1fae5" />
  <image href="${escapeXml(`../raw/${rawName}`)}" x="0" y="0" width="160" height="160" preserveAspectRatio="xMidYMin slice" clip-path="url(#avatar)" />
</svg>
`;

  await writeFile(cutoutPath, svg, "utf8");

  return {
    id: player.id,
    avatarUrl: rawPublicPath,
    avatarCutoutPath: cutoutPublicPath,
    avatarSource: player.source || player.avatar_url,
    licenseName: player.license_name || "",
    licenseUrl: player.license_url || "",
    author: player.author || "",
    attribution: player.attribution || "",
  };
}

async function main() {
  await mkdir(rawDir, { recursive: true });
  await mkdir(cutoutDir, { recursive: true });

  const config = JSON.parse(await readFile(sourcePath, "utf8"));
  const synced = [];

  for (const player of config.players) {
    const result = await downloadAvatar(player);
    if (result) synced.push(result);
  }

  const outPath = new URL("../database/seeds/player-avatar-manifest.json", import.meta.url);
  await writeFile(outPath, JSON.stringify({ generated_at: new Date().toISOString(), players: synced }, null, 2), "utf8");
  console.log(`Synced ${synced.length} avatars into ${path.relative(root.pathname, cutoutDir.pathname)}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
