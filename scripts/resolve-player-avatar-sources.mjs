import { readFile, writeFile } from "node:fs/promises";

const squadPath = new URL("../database/seeds/portugal-2026-squad.json", import.meta.url);
const avatarSourcesPath = new URL("../database/seeds/player-avatar-sources.json", import.meta.url);

const wikipediaSlugs = {
  "por-diogo-costa": "Diogo_Costa",
  "por-jose-sa": "Jose_Sa",
  "por-rui-silva": "Rui_Silva",
  "por-ricardo-velho": "Ricardo_Velho",
  "por-ruben-dias": "Ruben_Dias",
  "por-joao-cancelo": "Joao_Cancelo",
  "por-nelson-semedo": "Nelson_Semedo",
  "por-nuno-mendes": "Nuno_Mendes_(footballer)",
  "por-diogo-dalot": "Diogo_Dalot",
  "por-goncalo-inacio": "Goncalo_Inacio",
  "por-renato-veiga": "Renato_Veiga",
  "por-tomas-araujo": "Tomas_Araujo",
  "por-bernardo-silva": "Bernardo_Silva",
  "por-bruno-fernandes": "Bruno_Fernandes",
  "por-ruben-neves": "Ruben_Neves",
  "por-vitinha": "Vitinha_(footballer,_born_February_2000)",
  "por-joao-neves": "Joao_Neves",
  "por-matheus-nunes": "Matheus_Nunes",
  "por-francisco-trincao": "Francisco_Trincao",
  "por-samu-costa": "Samu_Costa",
  "por-cristiano-ronaldo": "Cristiano_Ronaldo",
  "por-joao-felix": "Joao_Felix",
  "por-rafael-leao": "Rafael_Leao",
  "por-goncalo-guedes": "Goncalo_Guedes",
  "por-goncalo-ramos": "Goncalo_Ramos",
  "por-pedro-neto": "Pedro_Neto",
  "por-francisco-conceicao": "Francisco_Conceicao",
};

async function getWikipediaThumbnail(playerId) {
  const slug = wikipediaSlugs[playerId];
  if (!slug) return null;

  const pageUrl = `https://en.wikipedia.org/wiki/${slug}`;
  const pageImageUrl = new URL("https://en.wikipedia.org/w/api.php");
  pageImageUrl.search = new URLSearchParams({
    action: "query",
    format: "json",
    origin: "*",
    prop: "pageimages",
    titles: slug,
    piprop: "thumbnail|name",
    pithumbsize: "480",
  }).toString();

  const response = await fetch(pageImageUrl, {
    headers: {
      "accept": "application/json",
      "user-agent": "worldcup-demo-avatar-resolver/1.0",
    },
  });

  if (!response.ok) return null;
  const data = await response.json();
  const page = Object.values(data?.query?.pages || {})[0];
  const fileName = page?.pageimage;
  const thumbnail = page?.thumbnail?.source;
  if (!fileName || typeof fileName !== "string" || !thumbnail || typeof thumbnail !== "string") return null;

  const commonsUrl = new URL("https://commons.wikimedia.org/w/api.php");
  commonsUrl.search = new URLSearchParams({
    action: "query",
    format: "json",
    origin: "*",
    prop: "imageinfo",
    titles: `File:${fileName}`,
    iiprop: "url|extmetadata",
    iiurlwidth: "480",
  }).toString();

  const commonsResponse = await fetch(commonsUrl, {
    headers: {
      "accept": "application/json",
      "user-agent": "worldcup-demo-avatar-resolver/1.0",
    },
  });

  if (!commonsResponse.ok) return null;
  const commonsData = await commonsResponse.json();
  const commonsPage = Object.values(commonsData?.query?.pages || {})[0];
  const imageInfo = commonsPage?.imageinfo?.[0];
  const metadata = imageInfo?.extmetadata || {};

  const imageUrl = imageInfo?.thumburl || imageInfo?.url || thumbnail;
  if (!imageUrl || typeof imageUrl !== "string") return null;

  const licenseName = metadata.LicenseShortName?.value || metadata.UsageTerms?.value || "";
  const licenseUrl = metadata.LicenseUrl?.value || "";
  const author = metadata.Artist?.value || "";
  const attribution = metadata.Attribution?.value || metadata.Credit?.value || author;

  return {
    avatar_url: imageUrl,
    source: pageUrl,
    license_name: licenseName,
    license_url: licenseUrl,
    author,
    attribution,
  };
}

async function main() {
  const squad = JSON.parse(await readFile(squadPath, "utf8"));
  const existing = JSON.parse(await readFile(avatarSourcesPath, "utf8"));
  const existingById = new Map(existing.players.map((player) => [player.id, player]));
  const players = [];
  let resolved = 0;

  for (const player of squad.players) {
    const current = existingById.get(player.id) || { id: player.id, avatar_url: "", source: "" };
    if (current.avatar_url) {
      players.push(current);
      continue;
    }

    try {
      const avatar = await getWikipediaThumbnail(player.id);
      if (avatar) {
        players.push({ id: player.id, ...avatar });
        resolved += 1;
      } else {
        players.push(current);
      }
    } catch {
      players.push(current);
    }
  }

  await writeFile(
    avatarSourcesPath,
    JSON.stringify(
      {
        notes: "Auto-resolved from Wikipedia/Wikimedia page thumbnails where available. Verify license before production use, or replace with Sportmonks/API-Football/internal licensed assets.",
        players,
      },
      null,
      2,
    ),
    "utf8",
  );

  console.log(`Resolved ${resolved}/${squad.players.length} avatar URLs`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
