export type Country = {
  code: string;
  name: string;
  flagEmoji: string;
};

export type MatchRound = {
  id: "group" | "r16" | "qf" | "sf" | "final";
  name: string;
};

export type Formation = {
  id: "433" | "442" | "352" | "4231" | "343" | "4141" | "451" | "541";
  name: string;
  positions: string[];
};

export type Player = {
  id: string;
  name: string;
  position: string;
  rating: number;
  clubName?: string;
  avatarUrl?: string;
  avatarCutoutPath?: string;
  squadStatus?: "preliminary" | "final" | "fallback";
  source?: string;
};

export type TacticSettings = {
  attack: number;
  possession: number;
  press: number;
};

export type TacticProfile = {
  name: string;
  summary: string;
  tags: string[];
};

export const countries: Country[] = [
  { code: "POR", name: "葡萄牙", flagEmoji: "🇵🇹" },
  { code: "FRA", name: "法国", flagEmoji: "🇫🇷" },
  { code: "BRA", name: "巴西", flagEmoji: "🇧🇷" },
  { code: "ARG", name: "阿根廷", flagEmoji: "🇦🇷" },
  { code: "GER", name: "德国", flagEmoji: "🇩🇪" },
  { code: "MAR", name: "摩洛哥", flagEmoji: "🇲🇦" },
  { code: "ENG", name: "英格兰", flagEmoji: "🏴" },
  { code: "MEX", name: "墨西哥", flagEmoji: "🇲🇽" },
  { code: "NED", name: "荷兰", flagEmoji: "🇳🇱" },
];

export const matchRounds: MatchRound[] = [
  { id: "group", name: "小组赛" },
  { id: "r16", name: "1/8 决赛" },
  { id: "qf", name: "1/4 决赛" },
  { id: "sf", name: "半决赛" },
  { id: "final", name: "决赛" },
];

export const defaultTactics: TacticSettings = {
  attack: 54,
  possession: 56,
  press: 58,
};

export function describeTactics(tactics: TacticSettings): TacticProfile {
  const attackTag = tactics.attack >= 66 ? "主动进攻" : tactics.attack <= 34 ? "防守优先" : "攻守均衡";
  const possessionTag = tactics.possession >= 66 ? "控球推进" : tactics.possession <= 34 ? "快速反击" : "控反结合";
  const pressTag = tactics.press >= 66 ? "高位压迫" : tactics.press <= 34 ? "低位保护" : "中位拦截";

  let name = "均衡压迫";
  if (tactics.attack >= 66 && tactics.press >= 62) name = "强攻压迫";
  else if (tactics.attack <= 34 && tactics.possession <= 44) name = "低位反击";
  else if (tactics.possession >= 66 && tactics.press <= 58) name = "控球消耗";
  else if (tactics.possession <= 34 && tactics.press >= 60) name = "高位抢反";
  else if (tactics.attack >= 62 && tactics.possession <= 42) name = "纵深冲击";

  const summary = `${attackTag}、${possessionTag}、${pressTag}。这套战术会影响机会数量、传球规模、失误风险和比赛节奏。`;

  return {
    name,
    summary,
    tags: [attackTag, possessionTag, pressTag],
  };
}

export const formations: Formation[] = [
  {
    id: "433",
    name: "4-3-3",
    positions: ["GK", "LB", "LCB", "RCB", "RB", "LCM", "CM", "RCM", "LW", "ST", "RW"],
  },
  {
    id: "442",
    name: "4-4-2",
    positions: ["GK", "LB", "LCB", "RCB", "RB", "LM", "LCM", "RCM", "RM", "ST1", "ST2"],
  },
  {
    id: "352",
    name: "3-5-2",
    positions: ["GK", "LCB", "CB", "RCB", "LWB", "LCM", "CM", "RCM", "RWB", "ST1", "ST2"],
  },
  {
    id: "4231",
    name: "4-2-3-1",
    positions: ["GK", "LB", "LCB", "RCB", "RB", "LDM", "RDM", "LAM", "CAM", "RAM", "ST"],
  },
  {
    id: "343",
    name: "3-4-3",
    positions: ["GK", "LCB", "CB", "RCB", "LM", "LCM", "RCM", "RM", "LW", "ST", "RW"],
  },
  {
    id: "4141",
    name: "4-1-4-1",
    positions: ["GK", "LB", "LCB", "RCB", "RB", "DM", "LM", "LCM", "RCM", "RM", "ST"],
  },
  {
    id: "451",
    name: "4-5-1",
    positions: ["GK", "LB", "LCB", "RCB", "RB", "LM", "LCM", "CM", "RCM", "RM", "ST"],
  },
  {
    id: "541",
    name: "5-4-1",
    positions: ["GK", "LB", "LCB", "CB", "RCB", "RB", "LM", "LCM", "RCM", "RM", "ST"],
  },
];

const portugalSquadSource = "FourFourTwo Portugal World Cup 2026 squad, last updated 2026-05-19";

const portugalAvatarUrls: Record<string, string> = {
  "por-diogo-costa": "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c3/Portugal_national_football_team_0866_%28Diogo_Costa%29.jpg/330px-Portugal_national_football_team_0866_%28Diogo_Costa%29.jpg",
  "por-jose-sa": "https://upload.wikimedia.org/wikipedia/commons/thumb/3/38/Jos%C3%A9_S%C3%A1_USMNT_v_Portugal_Mar_31_2026-185_%28cropped%29.jpg/330px-Jos%C3%A9_S%C3%A1_USMNT_v_Portugal_Mar_31_2026-185_%28cropped%29.jpg",
  "por-rui-silva": "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9f/Rui_Silva_USMNT_v_Portugal_Mar_31_2026-14_%28cropped%29.jpg/330px-Rui_Silva_USMNT_v_Portugal_Mar_31_2026-14_%28cropped%29.jpg",
  "por-ricardo-velho": "https://upload.wikimedia.org/wikipedia/commons/thumb/2/28/Ricardo_Velho_USMNT_v_Portugal_Mar_31_2026-9.jpg/330px-Ricardo_Velho_USMNT_v_Portugal_Mar_31_2026-9.jpg",
  "por-ruben-dias": "https://upload.wikimedia.org/wikipedia/commons/9/9a/Portugal_national_football_team_0866_%28R%C3%BAben_Dias%29.jpg",
  "por-joao-cancelo": "https://upload.wikimedia.org/wikipedia/commons/thumb/2/28/Jo%C3%A3o_Cancelo_USMNT_v_Portugal_Mar_31_2026-30_%28cropped%29.jpg/330px-Jo%C3%A3o_Cancelo_USMNT_v_Portugal_Mar_31_2026-30_%28cropped%29.jpg",
  "por-nelson-semedo": "https://upload.wikimedia.org/wikipedia/commons/thumb/6/68/Mex-por-14_%28cropped%29.jpg/330px-Mex-por-14_%28cropped%29.jpg",
  "por-nuno-mendes": "https://upload.wikimedia.org/wikipedia/commons/7/7b/Portugal_national_football_team_0866_%28cropped%29.jpg",
  "por-diogo-dalot": "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1f/Diogo_Dalot_USMNT_v_Portugal_Mar_31_2026-12.jpg/330px-Diogo_Dalot_USMNT_v_Portugal_Mar_31_2026-12.jpg",
  "por-goncalo-inacio": "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0a/Gon%C3%A7alo_In%C3%A1cio_USMNT_v_Portugal_Mar_31_2026-42_%28cropped%29.jpg/330px-Gon%C3%A7alo_In%C3%A1cio_USMNT_v_Portugal_Mar_31_2026-42_%28cropped%29.jpg",
  "por-renato-veiga": "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3a/Renato_Veiga_USMNT_v_Portugal_Mar_31_2026-20.jpg/330px-Renato_Veiga_USMNT_v_Portugal_Mar_31_2026-20.jpg",
  "por-tomas-araujo": "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f5/Tom%C3%A1s_Ara%C3%BAjo_USMNT_v_Portugal_Mar_31_2026-40_%28cropped%29.jpg/330px-Tom%C3%A1s_Ara%C3%BAjo_USMNT_v_Portugal_Mar_31_2026-40_%28cropped%29.jpg",
  "por-bernardo-silva": "https://upload.wikimedia.org/wikipedia/commons/thumb/c/cf/Bernardo_Silva_%28Isto_%C3%89_Gozar_Com_Quem_Trabalha%2C_2024%29.png/330px-Bernardo_Silva_%28Isto_%C3%89_Gozar_Com_Quem_Trabalha%2C_2024%29.png",
  "por-bruno-fernandes": "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c7/Bruno_Fernandes_USMNT_v_Portugal_Mar_31_2026-27_%28cropped%29.jpg/330px-Bruno_Fernandes_USMNT_v_Portugal_Mar_31_2026-27_%28cropped%29.jpg",
  "por-ruben-neves": "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b8/Ruben_Neves_USMNT_v_Portugal_Mar_31_2026-25.jpg/330px-Ruben_Neves_USMNT_v_Portugal_Mar_31_2026-25.jpg",
  "por-vitinha": "https://upload.wikimedia.org/wikipedia/commons/thumb/4/44/Vitinha_USMNT_v_Portugal_Mar_31_2026-50_%28cropped%29.jpg/330px-Vitinha_USMNT_v_Portugal_Mar_31_2026-50_%28cropped%29.jpg",
  "por-joao-neves": "https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/Jo%C3%A3o_Neves_USMNT_v_Portugal_Mar_31_2026-18_%28cropped%29.jpg/330px-Jo%C3%A3o_Neves_USMNT_v_Portugal_Mar_31_2026-18_%28cropped%29.jpg",
  "por-matheus-nunes": "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6e/Matheus_Nunes_USMNT_v_Portugal_Mar_31_2026-21_%28cropped%29.jpg/330px-Matheus_Nunes_USMNT_v_Portugal_Mar_31_2026-21_%28cropped%29.jpg",
  "por-francisco-trincao": "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c7/Francisco_Trinc%C3%A3o_USMNT_v_Portugal_Mar_31_2026-55_%28cropped%29.jpg/330px-Francisco_Trinc%C3%A3o_USMNT_v_Portugal_Mar_31_2026-55_%28cropped%29.jpg",
  "por-samu-costa": "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4d/Sam%C3%BA_Costa_USMNT_v_Portugal_Mar_31_2026-54_%28cropped%29.jpg/330px-Sam%C3%BA_Costa_USMNT_v_Portugal_Mar_31_2026-54_%28cropped%29.jpg",
  "por-cristiano-ronaldo": "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9c/President_Donald_Trump_meets_with_Cristiano_Ronaldo_in_the_Oval_Office_%2854933344262%29_%28cropped_and_rotated%29.jpg/330px-President_Donald_Trump_meets_with_Cristiano_Ronaldo_in_the_Oval_Office_%2854933344262%29_%28cropped_and_rotated%29.jpg",
  "por-joao-felix": "https://upload.wikimedia.org/wikipedia/commons/thumb/5/55/Jo%C3%A3o_F%C3%A9lix_USMNT_v_Portugal_Mar_31_2026-22_%28cropped%29.jpg/330px-Jo%C3%A3o_F%C3%A9lix_USMNT_v_Portugal_Mar_31_2026-22_%28cropped%29.jpg",
  "por-rafael-leao": "https://upload.wikimedia.org/wikipedia/commons/thumb/0/02/RafaelLe%C3%A3oPortugal23.jpg/330px-RafaelLe%C3%A3oPortugal23.jpg",
  "por-goncalo-guedes": "https://upload.wikimedia.org/wikipedia/commons/thumb/0/09/Gon%C3%A7alo_Guedes_USMNT_v_Portugal_Mar_31_2026-64_%28cropped%29.jpg/330px-Gon%C3%A7alo_Guedes_USMNT_v_Portugal_Mar_31_2026-64_%28cropped%29.jpg",
  "por-goncalo-ramos": "https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/Gon%C3%A7alo_Ramos_USMNT_v_Portugal_Mar_31_2026-32_%28cropped%29.jpg/330px-Gon%C3%A7alo_Ramos_USMNT_v_Portugal_Mar_31_2026-32_%28cropped%29.jpg",
  "por-pedro-neto": "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f1/Pedro_Neto_USMNT_v_Portugal_Mar_31_2026-48.jpg/330px-Pedro_Neto_USMNT_v_Portugal_Mar_31_2026-48.jpg",
  "por-francisco-conceicao": "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3e/Francisco_Concei%C3%A7%C3%A3o_USMNT_v_Portugal_Mar_31_2026-62_%28cropped%29.jpg/330px-Francisco_Concei%C3%A7%C3%A3o_USMNT_v_Portugal_Mar_31_2026-62_%28cropped%29.jpg",
};

const portugalLocalAvatarPaths: Record<string, { avatarUrl: string; avatarCutoutPath: string }> = {
  "por-diogo-costa": {
    avatarUrl: "/player-avatars/raw/por-diogo-costa.jpg",
    avatarCutoutPath: "/player-avatars/cutouts/por-diogo-costa.svg",
  },
  "por-ricardo-velho": {
    avatarUrl: "/player-avatars/raw/por-ricardo-velho.jpg",
    avatarCutoutPath: "/player-avatars/cutouts/por-ricardo-velho.svg",
  },
};

const portugalPlayerSeed: Player[] = [
  { id: "por-diogo-costa", name: "Diogo Costa", position: "GK", rating: 88, clubName: "Porto", squadStatus: "preliminary", source: portugalSquadSource },
  { id: "por-jose-sa", name: "Jose Sa", position: "GK", rating: 82, clubName: "Wolverhampton Wanderers", squadStatus: "preliminary", source: portugalSquadSource },
  { id: "por-rui-silva", name: "Rui Silva", position: "GK", rating: 80, clubName: "Sporting CP", squadStatus: "preliminary", source: portugalSquadSource },
  { id: "por-ricardo-velho", name: "Ricardo Velho", position: "GK", rating: 78, clubName: "Genclerbirligi", squadStatus: "preliminary", source: portugalSquadSource },

  { id: "por-ruben-dias", name: "Ruben Dias", position: "CB", rating: 90, clubName: "Manchester City", squadStatus: "preliminary", source: portugalSquadSource },
  { id: "por-joao-cancelo", name: "Joao Cancelo", position: "RB", rating: 87, clubName: "Barcelona", squadStatus: "preliminary", source: portugalSquadSource },
  { id: "por-nelson-semedo", name: "Nelson Semedo", position: "RB", rating: 81, clubName: "Fenerbahce", squadStatus: "preliminary", source: portugalSquadSource },
  { id: "por-nuno-mendes", name: "Nuno Mendes", position: "LB", rating: 88, clubName: "Paris Saint-Germain", squadStatus: "preliminary", source: portugalSquadSource },
  { id: "por-diogo-dalot", name: "Diogo Dalot", position: "RB", rating: 83, clubName: "Manchester United", squadStatus: "preliminary", source: portugalSquadSource },
  { id: "por-goncalo-inacio", name: "Goncalo Inacio", position: "CB", rating: 84, clubName: "Sporting CP", squadStatus: "preliminary", source: portugalSquadSource },
  { id: "por-renato-veiga", name: "Renato Veiga", position: "CB", rating: 80, clubName: "Villarreal", squadStatus: "preliminary", source: portugalSquadSource },
  { id: "por-tomas-araujo", name: "Tomas Araujo", position: "CB", rating: 79, clubName: "Benfica", squadStatus: "preliminary", source: portugalSquadSource },

  { id: "por-bernardo-silva", name: "Bernardo Silva", position: "AM", rating: 89, clubName: "Manchester City", squadStatus: "preliminary", source: portugalSquadSource },
  { id: "por-bruno-fernandes", name: "Bruno Fernandes", position: "CAM", rating: 90, clubName: "Manchester United", squadStatus: "preliminary", source: portugalSquadSource },
  { id: "por-ruben-neves", name: "Ruben Neves", position: "DM", rating: 83, clubName: "Al-Hilal", squadStatus: "preliminary", source: portugalSquadSource },
  { id: "por-vitinha", name: "Vitinha", position: "CM", rating: 89, clubName: "Paris Saint-Germain", squadStatus: "preliminary", source: portugalSquadSource },
  { id: "por-joao-neves", name: "Joao Neves", position: "CM", rating: 86, clubName: "Paris Saint-Germain", squadStatus: "preliminary", source: portugalSquadSource },
  { id: "por-matheus-nunes", name: "Matheus Nunes", position: "CM", rating: 83, clubName: "Manchester City", squadStatus: "preliminary", source: portugalSquadSource },
  { id: "por-francisco-trincao", name: "Francisco Trincao", position: "AM", rating: 82, clubName: "Sporting CP", squadStatus: "preliminary", source: portugalSquadSource },
  { id: "por-samu-costa", name: "Samu Costa", position: "DM", rating: 80, clubName: "Mallorca", squadStatus: "preliminary", source: portugalSquadSource },

  { id: "por-cristiano-ronaldo", name: "Cristiano Ronaldo", position: "ST", rating: 89, clubName: "Al-Nassr", squadStatus: "preliminary", source: portugalSquadSource },
  { id: "por-joao-felix", name: "Joao Felix", position: "AM", rating: 84, clubName: "Al-Nassr", squadStatus: "preliminary", source: portugalSquadSource },
  { id: "por-rafael-leao", name: "Rafael Leao", position: "LW", rating: 87, clubName: "Milan", squadStatus: "preliminary", source: portugalSquadSource },
  { id: "por-goncalo-guedes", name: "Goncalo Guedes", position: "LW", rating: 81, clubName: "Real Sociedad", squadStatus: "preliminary", source: portugalSquadSource },
  { id: "por-goncalo-ramos", name: "Goncalo Ramos", position: "ST", rating: 84, clubName: "Paris Saint-Germain", squadStatus: "preliminary", source: portugalSquadSource },
  { id: "por-pedro-neto", name: "Pedro Neto", position: "RW", rating: 84, clubName: "Chelsea", squadStatus: "preliminary", source: portugalSquadSource },
  { id: "por-francisco-conceicao", name: "Francisco Conceicao", position: "RW", rating: 83, clubName: "Juventus", squadStatus: "preliminary", source: portugalSquadSource },
];

export const portugalPlayers: Player[] = portugalPlayerSeed.map((player) => ({
  ...player,
  avatarUrl: portugalLocalAvatarPaths[player.id]?.avatarUrl || portugalAvatarUrls[player.id],
  avatarCutoutPath: portugalLocalAvatarPaths[player.id]?.avatarCutoutPath,
}));

type PlayerSeed = {
  name: string;
  position: Player["position"];
  rating: number;
  clubName: string;
  avatarUrl?: string;
};

function slugifyPlayer(name: string) {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .toLowerCase();
}

function makeTeamPlayers(countryCode: string, source: string, players: PlayerSeed[]): Player[] {
  return players.map((player) => ({
    id: `${countryCode.toLowerCase()}-${slugifyPlayer(player.name)}-${player.position.toLowerCase()}`,
    name: player.name,
    position: player.position,
    rating: player.rating,
    clubName: player.clubName,
    avatarUrl: player.avatarUrl,
    squadStatus: "preliminary",
    source,
  }));
}

const franceSquadSource = "FourFourTwo France World Cup 2026 squad, accessed 2026-06-14";
const brazilSquadSource = "FourFourTwo Brazil World Cup 2026 squad, accessed 2026-06-14";
const argentinaSquadSource = "FourFourTwo Argentina World Cup 2026 squad, accessed 2026-06-14";
const germanySquadSource = "FourFourTwo Germany World Cup 2026 squad, accessed 2026-06-14";
const moroccoSquadSource = "FourFourTwo Morocco World Cup 2026 squad, accessed 2026-06-14";
const englandSquadSource = "FourFourTwo England World Cup 2026 squad, accessed 2026-06-14";
const mexicoSquadSource = "FourFourTwo Mexico World Cup 2026 squad, accessed 2026-06-14";
const netherlandsSquadSource = "FourFourTwo Netherlands World Cup 2026 squad, accessed 2026-06-14";

const francePlayers = makeTeamPlayers("FRA", franceSquadSource, [
  { name: "Mike Maignan", position: "GK", rating: 89, clubName: "Milan" },
  { name: "Brice Samba", position: "GK", rating: 83, clubName: "Rennes" },
  { name: "Robin Risser", position: "GK", rating: 78, clubName: "Strasbourg" },
  { name: "Theo Hernandez", position: "LB", rating: 88, clubName: "Milan" },
  { name: "Jules Kounde", position: "RB", rating: 87, clubName: "Barcelona" },
  { name: "William Saliba", position: "CB", rating: 90, clubName: "Arsenal" },
  { name: "Dayot Upamecano", position: "CB", rating: 86, clubName: "Bayern Munich" },
  { name: "Ibrahima Konate", position: "CB", rating: 85, clubName: "Liverpool" },
  { name: "Lucas Hernandez", position: "CB", rating: 84, clubName: "Paris Saint-Germain" },
  { name: "Malo Gusto", position: "RB", rating: 82, clubName: "Chelsea" },
  { name: "Lucas Digne", position: "LB", rating: 81, clubName: "Aston Villa" },
  { name: "Maxence Lacroix", position: "CB", rating: 80, clubName: "Crystal Palace" },
  { name: "Aurelien Tchouameni", position: "DM", rating: 89, clubName: "Real Madrid" },
  { name: "Adrien Rabiot", position: "CM", rating: 84, clubName: "Marseille" },
  { name: "N'Golo Kante", position: "DM", rating: 84, clubName: "Al-Ittihad" },
  { name: "Manu Kone", position: "CM", rating: 83, clubName: "Roma" },
  { name: "Warren Zaire-Emery", position: "CM", rating: 84, clubName: "Paris Saint-Germain" },
  { name: "Kylian Mbappe", position: "ST", rating: 94, clubName: "Real Madrid" },
  { name: "Ousmane Dembele", position: "RW", rating: 90, clubName: "Paris Saint-Germain" },
  { name: "Marcus Thuram", position: "ST", rating: 86, clubName: "Inter" },
  { name: "Bradley Barcola", position: "LW", rating: 85, clubName: "Paris Saint-Germain" },
  { name: "Michael Olise", position: "RW", rating: 86, clubName: "Bayern Munich" },
  { name: "Maghnes Akliouche", position: "AM", rating: 82, clubName: "Monaco" },
  { name: "Desire Doue", position: "AM", rating: 84, clubName: "Paris Saint-Germain" },
  { name: "Rayan Cherki", position: "CAM", rating: 83, clubName: "Manchester City" },
  { name: "Jean-Philippe Mateta", position: "ST", rating: 82, clubName: "Crystal Palace" },
]);

const brazilPlayers = makeTeamPlayers("BRA", brazilSquadSource, [
  { name: "Alisson", position: "GK", rating: 89, clubName: "Liverpool" },
  { name: "Bento", position: "GK", rating: 82, clubName: "Al-Nassr" },
  { name: "Hugo Souza", position: "GK", rating: 78, clubName: "Corinthians" },
  { name: "Marquinhos", position: "CB", rating: 88, clubName: "Paris Saint-Germain" },
  { name: "Gabriel Magalhaes", position: "CB", rating: 88, clubName: "Arsenal" },
  { name: "Eder Militao", position: "CB", rating: 87, clubName: "Real Madrid" },
  { name: "Alex Sandro", position: "LB", rating: 80, clubName: "Flamengo" },
  { name: "Alexsandro Ribeiro", position: "CB", rating: 79, clubName: "Lille" },
  { name: "Wesley", position: "RB", rating: 78, clubName: "Flamengo" },
  { name: "Vanderson", position: "RB", rating: 81, clubName: "Monaco" },
  { name: "Carlos Augusto", position: "LB", rating: 81, clubName: "Inter" },
  { name: "Caio Henrique", position: "LB", rating: 80, clubName: "Monaco" },
  { name: "Casemiro", position: "DM", rating: 84, clubName: "Manchester United" },
  { name: "Bruno Guimaraes", position: "CM", rating: 87, clubName: "Newcastle United" },
  { name: "Lucas Paqueta", position: "AM", rating: 85, clubName: "West Ham United" },
  { name: "Andrey Santos", position: "CM", rating: 82, clubName: "Chelsea" },
  { name: "Joelinton", position: "CM", rating: 82, clubName: "Newcastle United" },
  { name: "Ederson", position: "CM", rating: 82, clubName: "Atalanta" },
  { name: "Raphinha", position: "RW", rating: 90, clubName: "Barcelona" },
  { name: "Vinicius Junior", position: "LW", rating: 93, clubName: "Real Madrid" },
  { name: "Rodrygo", position: "RW", rating: 88, clubName: "Real Madrid" },
  { name: "Richarlison", position: "ST", rating: 82, clubName: "Tottenham Hotspur" },
  { name: "Gabriel Martinelli", position: "LW", rating: 84, clubName: "Arsenal" },
  { name: "Matheus Cunha", position: "ST", rating: 84, clubName: "Manchester United" },
  { name: "Joao Pedro", position: "ST", rating: 83, clubName: "Brighton & Hove Albion" },
  { name: "Estevao", position: "RW", rating: 82, clubName: "Chelsea" },
]);

const argentinaPlayers = makeTeamPlayers("ARG", argentinaSquadSource, [
  { name: "Emiliano Martinez", position: "GK", rating: 89, clubName: "Aston Villa" },
  { name: "Geronimo Rulli", position: "GK", rating: 81, clubName: "Marseille" },
  { name: "Walter Benitez", position: "GK", rating: 80, clubName: "Crystal Palace" },
  { name: "Cristian Romero", position: "CB", rating: 88, clubName: "Tottenham Hotspur" },
  { name: "Nicolas Otamendi", position: "CB", rating: 82, clubName: "Benfica" },
  { name: "Nicolas Tagliafico", position: "LB", rating: 81, clubName: "Lyon" },
  { name: "Gonzalo Montiel", position: "RB", rating: 80, clubName: "River Plate" },
  { name: "Nahuel Molina", position: "RB", rating: 83, clubName: "Atletico Madrid" },
  { name: "Leonardo Balerdi", position: "CB", rating: 82, clubName: "Marseille" },
  { name: "Facundo Medina", position: "CB", rating: 82, clubName: "Marseille" },
  { name: "Giuliano Simeone", position: "AM", rating: 81, clubName: "Atletico Madrid" },
  { name: "Leandro Paredes", position: "DM", rating: 82, clubName: "Boca Juniors" },
  { name: "Rodrigo De Paul", position: "CM", rating: 84, clubName: "Inter Miami" },
  { name: "Giovani Lo Celso", position: "CM", rating: 82, clubName: "Real Betis" },
  { name: "Alexis Mac Allister", position: "CM", rating: 88, clubName: "Liverpool" },
  { name: "Enzo Fernandez", position: "CM", rating: 86, clubName: "Chelsea" },
  { name: "Exequiel Palacios", position: "CM", rating: 83, clubName: "Bayer Leverkusen" },
  { name: "Thiago Almada", position: "AM", rating: 82, clubName: "Lyon" },
  { name: "Lionel Messi", position: "RW", rating: 90, clubName: "Inter Miami" },
  { name: "Lautaro Martinez", position: "ST", rating: 89, clubName: "Inter" },
  { name: "Julian Alvarez", position: "ST", rating: 88, clubName: "Atletico Madrid" },
  { name: "Nicolas Gonzalez", position: "LW", rating: 82, clubName: "Atletico Madrid" },
  { name: "Angel Correa", position: "AM", rating: 81, clubName: "Tigres" },
  { name: "Alejandro Garnacho", position: "LW", rating: 82, clubName: "Chelsea" },
  { name: "Facundo Buonanotte", position: "AM", rating: 80, clubName: "Chelsea" },
  { name: "Franco Mastantuono", position: "AM", rating: 80, clubName: "Real Madrid" },
]);

const germanyPlayers = makeTeamPlayers("GER", germanySquadSource, [
  { name: "Oliver Baumann", position: "GK", rating: 82, clubName: "Hoffenheim" },
  { name: "Alexander Nubel", position: "GK", rating: 81, clubName: "Stuttgart" },
  { name: "Noah Atubolu", position: "GK", rating: 78, clubName: "Freiburg" },
  { name: "Antonio Rudiger", position: "CB", rating: 88, clubName: "Real Madrid" },
  { name: "Jonathan Tah", position: "CB", rating: 86, clubName: "Bayern Munich" },
  { name: "Nico Schlotterbeck", position: "CB", rating: 85, clubName: "Borussia Dortmund" },
  { name: "Waldemar Anton", position: "CB", rating: 81, clubName: "Borussia Dortmund" },
  { name: "Robin Gosens", position: "LB", rating: 80, clubName: "Fiorentina" },
  { name: "David Raum", position: "LB", rating: 82, clubName: "RB Leipzig" },
  { name: "Joshua Kimmich", position: "RB", rating: 88, clubName: "Bayern Munich" },
  { name: "Maximilian Mittelstadt", position: "LB", rating: 81, clubName: "Stuttgart" },
  { name: "Felix Nmecha", position: "CM", rating: 82, clubName: "Borussia Dortmund" },
  { name: "Robert Andrich", position: "DM", rating: 83, clubName: "Bayer Leverkusen" },
  { name: "Nadiem Amiri", position: "CM", rating: 81, clubName: "Mainz" },
  { name: "Leon Goretzka", position: "CM", rating: 84, clubName: "Bayern Munich" },
  { name: "Aleksandar Pavlovic", position: "DM", rating: 82, clubName: "Bayern Munich" },
  { name: "Angelo Stiller", position: "DM", rating: 83, clubName: "Stuttgart" },
  { name: "Florian Wirtz", position: "CAM", rating: 92, clubName: "Liverpool" },
  { name: "Serge Gnabry", position: "RW", rating: 84, clubName: "Bayern Munich" },
  { name: "Leroy Sane", position: "LW", rating: 86, clubName: "Galatasaray" },
  { name: "Chris Fuhrich", position: "LW", rating: 81, clubName: "Stuttgart" },
  { name: "Jamie Leweling", position: "RW", rating: 80, clubName: "Stuttgart" },
  { name: "Nick Woltemade", position: "ST", rating: 81, clubName: "Bayern Munich" },
  { name: "Deniz Undav", position: "ST", rating: 82, clubName: "Stuttgart" },
  { name: "Karim Adeyemi", position: "LW", rating: 82, clubName: "Borussia Dortmund" },
  { name: "Max Beier", position: "ST", rating: 80, clubName: "Borussia Dortmund" },
]);

const moroccoPlayers = makeTeamPlayers("MAR", moroccoSquadSource, [
  { name: "Yassine Bounou", position: "GK", rating: 86, clubName: "Al-Hilal" },
  { name: "El Mehdi Benabid", position: "GK", rating: 77, clubName: "AS FAR" },
  { name: "Munir Mohamedi", position: "GK", rating: 78, clubName: "RS Berkane" },
  { name: "Achraf Hakimi", position: "RB", rating: 90, clubName: "Paris Saint-Germain" },
  { name: "Noussair Mazraoui", position: "LB", rating: 84, clubName: "Manchester United" },
  { name: "Nayef Aguerd", position: "CB", rating: 83, clubName: "Real Sociedad" },
  { name: "Jawad El Yamiq", position: "CB", rating: 78, clubName: "Al-Najma" },
  { name: "Mehdi Benatia", position: "CB", rating: 76, clubName: "Wydad AC" },
  { name: "Chadi Riad", position: "CB", rating: 80, clubName: "Crystal Palace" },
  { name: "Youssef Lekhedim", position: "LB", rating: 77, clubName: "Deportivo Alaves" },
  { name: "Bilal Nadir", position: "CM", rating: 76, clubName: "Marseille" },
  { name: "Sofyan Amrabat", position: "DM", rating: 82, clubName: "Real Betis" },
  { name: "Azzedine Ounahi", position: "CM", rating: 81, clubName: "Girona" },
  { name: "Ismael Saibari", position: "AM", rating: 82, clubName: "PSV" },
  { name: "Bilal El Khannouss", position: "CAM", rating: 81, clubName: "Stuttgart" },
  { name: "Amir Richardson", position: "CM", rating: 80, clubName: "Fiorentina" },
  { name: "Reda Belahyane", position: "DM", rating: 79, clubName: "Lazio" },
  { name: "Oussama El Azzouzi", position: "DM", rating: 78, clubName: "Bologna" },
  { name: "Hakim Ziyech", position: "RW", rating: 82, clubName: "Wydad AC" },
  { name: "Brahim Diaz", position: "AM", rating: 86, clubName: "Real Madrid" },
  { name: "Youssef En-Nesyri", position: "ST", rating: 83, clubName: "Fenerbahce" },
  { name: "Ayoub El Kaabi", position: "ST", rating: 82, clubName: "Olympiacos" },
  { name: "Soufiane Rahimi", position: "LW", rating: 81, clubName: "Al-Ain" },
  { name: "Abde Ezzalzouli", position: "LW", rating: 80, clubName: "Real Betis" },
  { name: "Ilias Akhomach", position: "RW", rating: 79, clubName: "Villarreal" },
  { name: "Elias Ben Seghir", position: "LW", rating: 82, clubName: "Bayer Leverkusen" },
]);

const englandPlayers = makeTeamPlayers("ENG", englandSquadSource, [
  { name: "Jordan Pickford", position: "GK", rating: 85, clubName: "Everton" },
  { name: "Dean Henderson", position: "GK", rating: 82, clubName: "Crystal Palace" },
  { name: "James Trafford", position: "GK", rating: 80, clubName: "Manchester City" },
  { name: "Kyle Walker", position: "RB", rating: 83, clubName: "Burnley" },
  { name: "Reece James", position: "RB", rating: 84, clubName: "Chelsea" },
  { name: "Ezri Konsa", position: "CB", rating: 83, clubName: "Aston Villa" },
  { name: "John Stones", position: "CB", rating: 86, clubName: "Manchester City" },
  { name: "Marc Guehi", position: "CB", rating: 84, clubName: "Crystal Palace" },
  { name: "Levi Colwill", position: "CB", rating: 83, clubName: "Chelsea" },
  { name: "Dan Burn", position: "LB", rating: 80, clubName: "Newcastle United" },
  { name: "Myles Lewis-Skelly", position: "LB", rating: 82, clubName: "Arsenal" },
  { name: "Declan Rice", position: "DM", rating: 90, clubName: "Arsenal" },
  { name: "Jude Bellingham", position: "CAM", rating: 92, clubName: "Real Madrid" },
  { name: "Adam Wharton", position: "CM", rating: 83, clubName: "Crystal Palace" },
  { name: "Curtis Jones", position: "CM", rating: 82, clubName: "Liverpool" },
  { name: "Morgan Gibbs-White", position: "AM", rating: 82, clubName: "Nottingham Forest" },
  { name: "Morgan Rogers", position: "AM", rating: 83, clubName: "Aston Villa" },
  { name: "Phil Foden", position: "AM", rating: 88, clubName: "Manchester City" },
  { name: "Bukayo Saka", position: "RW", rating: 90, clubName: "Arsenal" },
  { name: "Harry Kane", position: "ST", rating: 92, clubName: "Bayern Munich" },
  { name: "Anthony Gordon", position: "LW", rating: 84, clubName: "Newcastle United" },
  { name: "Marcus Rashford", position: "LW", rating: 83, clubName: "Manchester United" },
  { name: "Eberechi Eze", position: "LW", rating: 84, clubName: "Arsenal" },
  { name: "Noni Madueke", position: "RW", rating: 82, clubName: "Chelsea" },
  { name: "Jarrod Bowen", position: "RW", rating: 83, clubName: "West Ham United" },
  { name: "Ollie Watkins", position: "ST", rating: 84, clubName: "Aston Villa" },
]);

const mexicoPlayers = makeTeamPlayers("MEX", mexicoSquadSource, [
  { name: "Luis Malagon", position: "GK", rating: 81, clubName: "Club America" },
  { name: "Raul Rangel", position: "GK", rating: 78, clubName: "Guadalajara" },
  { name: "Carlos Moreno", position: "GK", rating: 76, clubName: "Pachuca" },
  { name: "Edson Alvarez", position: "DM", rating: 84, clubName: "West Ham United" },
  { name: "Cesar Montes", position: "CB", rating: 81, clubName: "Lokomotiv Moscow" },
  { name: "Johan Vasquez", position: "CB", rating: 81, clubName: "Genoa" },
  { name: "Israel Reyes", position: "CB", rating: 78, clubName: "Club America" },
  { name: "Jorge Sanchez", position: "RB", rating: 78, clubName: "Cruz Azul" },
  { name: "Kevin Alvarez", position: "RB", rating: 77, clubName: "Club America" },
  { name: "Jesus Gallardo", position: "LB", rating: 78, clubName: "Toluca" },
  { name: "Gerardo Arteaga", position: "LB", rating: 79, clubName: "Monterrey" },
  { name: "Erick Aguirre", position: "LB", rating: 76, clubName: "Monterrey" },
  { name: "Luis Romo", position: "CM", rating: 79, clubName: "Guadalajara" },
  { name: "Erick Sanchez", position: "CM", rating: 80, clubName: "Club America" },
  { name: "Orbelin Pineda", position: "AM", rating: 81, clubName: "AEK Athens" },
  { name: "Luis Chavez", position: "CM", rating: 80, clubName: "Dynamo Moscow" },
  { name: "Marcel Ruiz", position: "CM", rating: 79, clubName: "Toluca" },
  { name: "Carlos Rodriguez", position: "CM", rating: 78, clubName: "Cruz Azul" },
  { name: "Alexis Vega", position: "LW", rating: 80, clubName: "Toluca" },
  { name: "Hirving Lozano", position: "LW", rating: 82, clubName: "San Diego FC" },
  { name: "Uriel Antuna", position: "RW", rating: 79, clubName: "Tigres" },
  { name: "Julian Quinones", position: "LW", rating: 81, clubName: "Al-Qadsiah" },
  { name: "Santiago Gimenez", position: "ST", rating: 84, clubName: "Milan" },
  { name: "Raul Jimenez", position: "ST", rating: 81, clubName: "Fulham" },
  { name: "Henry Martin", position: "ST", rating: 79, clubName: "Club America" },
  { name: "Cesar Huerta", position: "LW", rating: 78, clubName: "Anderlecht" },
]);

const netherlandsPlayers = makeTeamPlayers("NED", netherlandsSquadSource, [
  { name: "Bart Verbruggen", position: "GK", rating: 84, clubName: "Brighton & Hove Albion" },
  { name: "Mark Flekken", position: "GK", rating: 81, clubName: "Bayer Leverkusen" },
  { name: "Nick Olij", position: "GK", rating: 78, clubName: "PSV" },
  { name: "Virgil van Dijk", position: "CB", rating: 90, clubName: "Liverpool" },
  { name: "Micky van de Ven", position: "CB", rating: 86, clubName: "Tottenham Hotspur" },
  { name: "Matthijs de Ligt", position: "CB", rating: 86, clubName: "Manchester United" },
  { name: "Stefan de Vrij", position: "CB", rating: 83, clubName: "Inter" },
  { name: "Jurrien Timber", position: "RB", rating: 85, clubName: "Arsenal" },
  { name: "Denzel Dumfries", position: "RB", rating: 84, clubName: "Inter" },
  { name: "Nathan Ake", position: "LB", rating: 84, clubName: "Manchester City" },
  { name: "Ian Maatsen", position: "LB", rating: 82, clubName: "Aston Villa" },
  { name: "Frenkie de Jong", position: "CM", rating: 89, clubName: "Barcelona" },
  { name: "Tijjani Reijnders", position: "CM", rating: 86, clubName: "Manchester City" },
  { name: "Ryan Gravenberch", position: "DM", rating: 86, clubName: "Liverpool" },
  { name: "Jerdy Schouten", position: "DM", rating: 82, clubName: "PSV" },
  { name: "Quinten Timber", position: "CM", rating: 81, clubName: "Feyenoord" },
  { name: "Xavi Simons", position: "CAM", rating: 86, clubName: "Tottenham Hotspur" },
  { name: "Justin Kluivert", position: "LW", rating: 82, clubName: "Bournemouth" },
  { name: "Cody Gakpo", position: "LW", rating: 86, clubName: "Liverpool" },
  { name: "Memphis Depay", position: "ST", rating: 83, clubName: "Corinthians" },
  { name: "Brian Brobbey", position: "ST", rating: 81, clubName: "Sunderland" },
  { name: "Wout Weghorst", position: "ST", rating: 80, clubName: "Ajax" },
  { name: "Donyell Malen", position: "RW", rating: 83, clubName: "Aston Villa" },
  { name: "Jeremie Frimpong", position: "RW", rating: 85, clubName: "Liverpool" },
  { name: "Noa Lang", position: "LW", rating: 82, clubName: "PSV" },
  { name: "Joshua Zirkzee", position: "ST", rating: 82, clubName: "Manchester United" },
]);

export const playersByCountry: Record<string, Player[]> = {
  POR: portugalPlayers,
  FRA: francePlayers,
  BRA: brazilPlayers,
  ARG: argentinaPlayers,
  GER: germanyPlayers,
  MAR: moroccoPlayers,
  ENG: englandPlayers,
  MEX: mexicoPlayers,
  NED: netherlandsPlayers,
};

export function getPlayersForCountry(countryCode: string) {
  return playersByCountry[countryCode] || portugalPlayers;
}

export function positionLabel(pos: string) {
  const map: Record<string, string> = {
    GK: "门将",
    LB: "左后卫",
    RB: "右后卫",
    LCB: "左中卫",
    RCB: "右中卫",
    CB: "中卫",
    LWB: "左翼卫",
    RWB: "右翼卫",
    LDM: "左后腰",
    RDM: "右后腰",
    DM: "后腰",
    LCM: "左中场",
    CM: "中场",
    RCM: "右中场",
    LM: "左前卫",
    RM: "右前卫",
    LAM: "左前腰",
    CAM: "前腰",
    RAM: "右前腰",
    LW: "左边锋",
    RW: "右边锋",
    ST: "中锋",
    ST1: "前锋",
    ST2: "前锋",
    AM: "前场",
  };
  return map[pos] ?? pos;
}

export function allowedPositionsForSlot(slot: string) {
  if (slot === "LCB" || slot === "RCB" || slot === "CB") return ["CB"];
  if (slot === "LWB") return ["LB", "RB", "CM", "AM"];
  if (slot === "RWB") return ["RB", "LB", "CM", "AM"];
  if (slot === "LDM" || slot === "RDM") return ["DM"];
  if (slot === "LCM" || slot === "RCM" || slot === "CM") return ["CM", "AM", "DM"];
  if (slot === "LM") return ["LW", "AM", "CM", "LB"];
  if (slot === "RM") return ["RW", "AM", "CM", "RB"];
  if (slot === "LAM" || slot === "RAM" || slot === "CAM") return ["AM", "CAM"];
  if (slot === "ST1" || slot === "ST2") return ["ST"];
  return [slot];
}
