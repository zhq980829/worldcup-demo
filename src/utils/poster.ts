import type { MatchRound } from "@/utils/worldcupData";

export async function createMatchPosterDataUrl(args: {
  homeFlag: string;
  awayFlag: string;
  homeName: string;
  awayName: string;
  round: MatchRound;
  homeScore: number;
  awayScore: number;
  homeStarName: string;
  awayStarName: string;
  tacticName: string;
  slogan?: string;
  heroImage?: HTMLImageElement | null;
}) {
  const w = 1080;
  const h = 1350;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  const homeWin = args.homeScore > args.awayScore;
  const draw = args.homeScore === args.awayScore;
  const slogan = args.slogan?.trim() || posterSlogan(args.homeName, args.awayName, args.homeScore, args.awayScore, args.tacticName);
  const hero = args.heroImage ?? (await preloadMatchPosterVisual(args.homeName, args.awayName));

  if (hero) {
    drawCoverImage(ctx, hero, 0, 0, w, h);
    drawPosterOverlay(ctx, w, h, homeWin ? "home" : draw ? "draw" : "away");
  } else {
    drawBackground(ctx, w, h);
  }

  ctx.fillStyle = "rgba(255,255,255,0.95)";
  ctx.font = "900 44px -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Noto Sans', Helvetica, Arial, sans-serif";
  ctx.fillText("World Cup Prediction", 72, 112);

  ctx.fillStyle = "rgba(255,255,255,0.82)";
  ctx.font = "600 28px -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Noto Sans', Helvetica, Arial, sans-serif";
  ctx.fillText(`${args.round.name} · ${args.tacticName}`, 72, 158);

  ctx.fillStyle = "rgba(255,255,255,0.22)";
  ctx.fillRect(72, 204, w - 144, 2);

  ctx.fillStyle = "rgba(255,255,255,0.97)";
  ctx.font = "900 76px -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Noto Sans', Helvetica, Arial, sans-serif";
  drawWrappedCenteredText(ctx, slogan, w / 2, 318, w - 150, 82, 2);

  ctx.font = "900 128px -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Noto Sans', Helvetica, Arial, sans-serif";
  ctx.fillStyle = "rgba(255,255,255,0.95)";
  ctx.fillText(`${args.homeScore}`, 408, 586);
  ctx.fillText(`${args.awayScore}`, 604, 586);

  ctx.fillStyle = "rgba(255,255,255,0.5)";
  ctx.font = "900 54px -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Noto Sans', Helvetica, Arial, sans-serif";
  ctx.fillText("-", 528, 572);

  ctx.font = "700 86px -apple-system, BlinkMacSystemFont, 'Segoe UI Emoji', 'Apple Color Emoji', sans-serif";
  ctx.fillText(args.homeFlag, 118, 582);
  ctx.fillText(args.awayFlag, 850, 582);

  ctx.font = "800 36px -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Noto Sans', Helvetica, Arial, sans-serif";
  ctx.fillStyle = "rgba(255,255,255,0.92)";
  drawCenteredText(ctx, args.homeName, 210, 650, 420);
  drawCenteredText(ctx, args.awayName, 870, 650, 420);

  if (!hero) {
    drawConflictBand(ctx, w, 930, homeWin ? "home" : draw ? "draw" : "away");
    drawTeamCrest(ctx, 318, 930, args.homeFlag, args.homeName, homeWin || draw);
    drawTeamCrest(ctx, 762, 930, args.awayFlag, args.awayName, !homeWin || draw);
  }

  ctx.fillStyle = "rgba(255,255,255,0.9)";
  ctx.font = "800 30px -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Noto Sans', Helvetica, Arial, sans-serif";
  drawPillText(ctx, `${args.round.name} · ${args.tacticName}`, w / 2, 1174);
  drawCenteredText(ctx, draw ? "平局拉扯" : homeWin ? `${args.homeName} 压制 ${args.awayName}` : `${args.awayName} 反击 ${args.homeName}`, w / 2, 1230, w - 160);

  ctx.fillStyle = "rgba(255,255,255,0.55)";
  ctx.font = "600 28px -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Noto Sans', Helvetica, Arial, sans-serif";
  drawCenteredText(ctx, "由 seekeeAI 生成", w / 2, 1300, w - 144);

  return canvas.toDataURL("image/png");
}

function drawCoverImage(ctx: CanvasRenderingContext2D, img: HTMLImageElement, x: number, y: number, w: number, h: number) {
  const scale = Math.max(w / img.width, h / img.height);
  const sw = w / scale;
  const sh = h / scale;
  const sx = (img.width - sw) / 2;
  const sy = (img.height - sh) / 2;
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

function drawPosterOverlay(ctx: CanvasRenderingContext2D, w: number, h: number, winner: "home" | "away" | "draw") {
  const dark = ctx.createLinearGradient(0, 0, 0, h);
  dark.addColorStop(0, "rgba(0,0,0,0.58)");
  dark.addColorStop(0.28, "rgba(0,0,0,0.26)");
  dark.addColorStop(0.66, "rgba(0,0,0,0.2)");
  dark.addColorStop(1, "rgba(0,0,0,0.78)");
  ctx.fillStyle = dark;
  ctx.fillRect(0, 0, w, h);

  const accent = winner === "home" ? "rgba(16,185,129,0.2)" : winner === "away" ? "rgba(244,63,94,0.2)" : "rgba(56,189,248,0.18)";
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, accent);
  g.addColorStop(0.48, "rgba(255,255,255,0)");
  g.addColorStop(1, "rgba(0,0,0,0.4)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

function drawPillText(ctx: CanvasRenderingContext2D, text: string, cx: number, cy: number) {
  ctx.font = "800 28px -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Noto Sans', Helvetica, Arial, sans-serif";
  const width = Math.min(ctx.measureText(text).width + 56, 820);
  ctx.fillStyle = "rgba(0,0,0,0.42)";
  roundedRect(ctx, cx - width / 2, cy - 28, width, 52, 26);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.26)";
  ctx.lineWidth = 2;
  roundedRect(ctx, cx - width / 2, cy - 28, width, 52, 26);
  ctx.stroke();
  ctx.fillStyle = "rgba(255,255,255,0.92)";
  drawCenteredText(ctx, text, cx, cy + 10, width - 44);
}

function roundedRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function posterSlogan(homeName: string, awayName: string, homeScore: number, awayScore: number, tacticName: string) {
  if (homeScore === awayScore) return `${tacticName}对上硬碰硬，${homeName}与${awayName}谁也不让`;
  const winner = homeScore > awayScore ? homeName : awayName;
  const loser = homeScore > awayScore ? awayName : homeName;
  const gap = Math.abs(homeScore - awayScore);
  if (gap >= 2) return `${winner}打出${tacticName}，把${loser}压进危险区`;
  return `${winner}靠${tacticName}抢下一线生机`;
}

function drawBackground(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, "#0b3d2e");
  g.addColorStop(0.55, "#0f6d4d");
  g.addColorStop(1, "#081018");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  ctx.globalAlpha = 0.16;
  for (let y = 0; y < h; y += 18) {
    ctx.fillStyle = y % 36 === 0 ? "#ffffff" : "#000000";
    ctx.fillRect(0, y, w, 8);
  }
  ctx.globalAlpha = 1;

  ctx.globalAlpha = 0.22;
  ctx.strokeStyle = "rgba(255,255,255,0.22)";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(w * 0.78, h * 0.22, 180, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 1;
}

function drawCenteredText(ctx: CanvasRenderingContext2D, text: string, cx: number, y: number, maxWidth: number) {
  const measured = ctx.measureText(text);
  if (measured.width <= maxWidth) {
    ctx.fillText(text, cx - measured.width / 2, y);
    return;
  }
  let t = text;
  while (t.length > 2 && ctx.measureText(t + "…").width > maxWidth) t = t.slice(0, -1);
  const finalText = t + "…";
  const w = ctx.measureText(finalText).width;
  ctx.fillText(finalText, cx - w / 2, y);
}

function drawWrappedCenteredText(ctx: CanvasRenderingContext2D, text: string, cx: number, y: number, maxWidth: number, lineHeight: number, maxLines: number) {
  const chars = Array.from(text);
  const lines: string[] = [];
  let line = "";
  for (const char of chars) {
    const next = line + char;
    if (ctx.measureText(next).width > maxWidth && line) {
      lines.push(line);
      line = char;
      if (lines.length >= maxLines) break;
    } else {
      line = next;
    }
  }
  if (line && lines.length < maxLines) lines.push(line);
  lines.slice(0, maxLines).forEach((item, idx) => drawCenteredText(ctx, item, cx, y + idx * lineHeight, maxWidth));
}

function drawConflictBand(ctx: CanvasRenderingContext2D, w: number, cy: number, winner: "home" | "away" | "draw") {
  ctx.save();
  ctx.globalAlpha = 0.34;
  ctx.fillStyle = winner === "home" ? "#10b981" : winner === "away" ? "#f43f5e" : "#38bdf8";
  ctx.beginPath();
  ctx.moveTo(0, cy - 245);
  ctx.lineTo(w, cy - 120);
  ctx.lineTo(w, cy + 230);
  ctx.lineTo(0, cy + 110);
  ctx.closePath();
  ctx.fill();

  ctx.globalAlpha = 0.45;
  ctx.strokeStyle = "rgba(255,255,255,0.42)";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(w / 2 - 8, cy - 260);
  ctx.lineTo(w / 2 + 8, cy + 245);
  ctx.stroke();
  ctx.restore();
}

function faceoffImageUrl(homeName: string, awayName: string) {
  const params = new URLSearchParams({ home: homeName, away: awayName });
  return `/api/poster-visual?${params.toString()}`;
}

export function preloadMatchPosterVisual(homeName: string, awayName: string) {
  return tryLoadImage(faceoffImageUrl(homeName, awayName), 18000);
}

function tryLoadImage(url: string, timeoutMs: number) {
  return new Promise<HTMLImageElement | null>((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    const t = window.setTimeout(() => resolve(null), timeoutMs);
    img.onload = () => {
      window.clearTimeout(t);
      resolve(img);
    };
    img.onerror = () => {
      window.clearTimeout(t);
      resolve(null);
    };
    img.src = url;
  });
}

function drawTeamCrest(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  flag: string,
  name: string,
  highlighted: boolean,
) {
  const w = 300;
  const h = 360;
  const x = cx - w / 2;
  const y = cy - h / 2;

  ctx.save();
  const glow = ctx.createRadialGradient(cx, cy, 70, cx, cy, 250);
  glow.addColorStop(0, highlighted ? "rgba(255,255,255,0.34)" : "rgba(255,255,255,0.1)");
  glow.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, 250, 0, Math.PI * 2);
  ctx.fill();

  const gradient = ctx.createLinearGradient(x, y, x + w, y + h);
  gradient.addColorStop(0, highlighted ? "rgba(255,255,255,0.24)" : "rgba(255,255,255,0.12)");
  gradient.addColorStop(0.45, "rgba(15,118,110,0.62)");
  gradient.addColorStop(1, "rgba(2,6,23,0.82)");
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.moveTo(cx, y);
  ctx.lineTo(x + w - 34, y + 62);
  ctx.lineTo(x + w - 66, y + h - 84);
  ctx.quadraticCurveTo(cx, y + h + 22, x + 66, y + h - 84);
  ctx.lineTo(x + 34, y + 62);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = highlighted ? "rgba(255,255,255,0.86)" : "rgba(255,255,255,0.34)";
  ctx.lineWidth = highlighted ? 8 : 5;
  ctx.stroke();

  ctx.globalAlpha = 0.16;
  ctx.strokeStyle = "rgba(255,255,255,0.8)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy + 18, 86, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 1;

  ctx.font = "800 118px 'Apple Color Emoji', 'Segoe UI Emoji', sans-serif";
  const flagWidth = ctx.measureText(flag).width;
  ctx.fillText(flag, cx - flagWidth / 2, cy - 14);

  ctx.fillStyle = "rgba(255,255,255,0.92)";
  ctx.font = "900 38px -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Noto Sans', Helvetica, Arial, sans-serif";
  drawCenteredText(ctx, name, cx, cy + 106, 240);

  ctx.fillStyle = "rgba(255,255,255,0.56)";
  ctx.font = "800 22px -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Noto Sans', Helvetica, Arial, sans-serif";
  drawCenteredText(ctx, "国家队", cx, cy + 148, 220);
  ctx.restore();
}
