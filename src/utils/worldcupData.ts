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
  id: "433" | "442" | "352" | "4231";
  name: string;
  positions: string[];
};

export type Player = {
  id: string;
  name: string;
  position: string;
  rating: number;
};

export const countries: Country[] = [
  { code: "POR", name: "葡萄牙", flagEmoji: "🇵🇹" },
  { code: "GER", name: "德国", flagEmoji: "🇩🇪" },
  { code: "FRA", name: "法国", flagEmoji: "🇫🇷" },
  { code: "ARG", name: "阿根廷", flagEmoji: "🇦🇷" },
  { code: "BRA", name: "巴西", flagEmoji: "🇧🇷" },
  { code: "ESP", name: "西班牙", flagEmoji: "🇪🇸" },
  { code: "ENG", name: "英格兰", flagEmoji: "🏴" },
];

export const matchRounds: MatchRound[] = [
  { id: "group", name: "小组赛" },
  { id: "r16", name: "1/8 决赛" },
  { id: "qf", name: "1/4 决赛" },
  { id: "sf", name: "半决赛" },
  { id: "final", name: "决赛" },
];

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
];

export const portugalPlayers: Player[] = [
  { id: "por-gk-1", name: "迪奥戈·科斯塔", position: "GK", rating: 86 },
  { id: "por-gk-2", name: "鲁伊·帕特里西奥", position: "GK", rating: 83 },

  { id: "por-def-1", name: "鲁本·迪亚斯", position: "CB", rating: 88 },
  { id: "por-def-2", name: "佩佩", position: "CB", rating: 84 },
  { id: "por-def-3", name: "若昂·坎塞洛", position: "RB", rating: 86 },
  { id: "por-def-4", name: "努诺·门德斯", position: "LB", rating: 85 },
  { id: "por-def-5", name: "达洛特", position: "RB", rating: 82 },
  { id: "por-def-6", name: "安东尼奥·席尔瓦", position: "CB", rating: 82 },
  { id: "por-def-7", name: "格雷罗", position: "LB", rating: 83 },

  { id: "por-mid-1", name: "布鲁诺·费尔南德斯", position: "CAM", rating: 88 },
  { id: "por-mid-2", name: "贝尔纳多·席尔瓦", position: "AM", rating: 88 },
  { id: "por-mid-3", name: "若昂·帕利尼亚", position: "DM", rating: 84 },
  { id: "por-mid-4", name: "维蒂尼亚", position: "CM", rating: 84 },
  { id: "por-mid-5", name: "奥塔维奥", position: "AM", rating: 83 },
  { id: "por-mid-6", name: "鲁本·内维斯", position: "DM", rating: 82 },
  { id: "por-mid-7", name: "若昂·菲利克斯", position: "AM", rating: 82 },

  { id: "por-fwd-1", name: "克里斯蒂亚诺·罗纳尔多", position: "ST", rating: 88 },
  { id: "por-fwd-2", name: "拉斐尔·莱奥", position: "LW", rating: 86 },
  { id: "por-fwd-3", name: "贡萨洛·拉莫斯", position: "ST", rating: 83 },
  { id: "por-fwd-4", name: "迪奥戈·若塔", position: "ST", rating: 84 },
  { id: "por-fwd-5", name: "弗朗西斯科·孔塞桑", position: "RW", rating: 81 },
];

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
  if (slot === "LDM" || slot === "RDM") return ["DM"];
  if (slot === "LCM" || slot === "RCM" || slot === "CM") return ["CM", "AM", "DM"];
  if (slot === "LM" || slot === "RM") return ["AM", "CM"];
  if (slot === "LAM" || slot === "RAM" || slot === "CAM") return ["AM", "CAM"];
  if (slot === "ST1" || slot === "ST2") return ["ST"];
  return [slot];
}

