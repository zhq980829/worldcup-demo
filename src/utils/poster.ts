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
}) {
  const w = 1080;
  const h = 1350;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  drawBackground(ctx, w, h);

  ctx.fillStyle = "rgba(255,255,255,0.95)";
  ctx.font = "700 54px -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Noto Sans', Helvetica, Arial, sans-serif";
  ctx.fillText("World Cup Special", 72, 128);

  ctx.fillStyle = "rgba(255,255,255,0.82)";
  ctx.font = "500 30px -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Noto Sans', Helvetica, Arial, sans-serif";
  ctx.fillText(args.round.name, 72, 176);

  ctx.fillStyle = "rgba(255,255,255,0.18)";
  ctx.fillRect(72, 236, w - 144, 2);

  ctx.font = "700 92px -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Noto Sans', Helvetica, Arial, sans-serif";
  ctx.fillStyle = "rgba(255,255,255,0.95)";
  ctx.fillText(`${args.homeScore}`, 420, 518);
  ctx.fillText(`${args.awayScore}`, 596, 518);

  ctx.fillStyle = "rgba(255,255,255,0.5)";
  ctx.font = "700 46px -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Noto Sans', Helvetica, Arial, sans-serif";
  ctx.fillText("-", 525, 510);

  ctx.font = "700 110px -apple-system, BlinkMacSystemFont, 'Segoe UI Emoji', 'Apple Color Emoji', sans-serif";
  ctx.fillText(args.homeFlag, 126, 520);
  ctx.fillText(args.awayFlag, 834, 520);

  ctx.font = "700 40px -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Noto Sans', Helvetica, Arial, sans-serif";
  ctx.fillStyle = "rgba(255,255,255,0.92)";
  drawCenteredText(ctx, args.homeName, 210, 610, 420);
  drawCenteredText(ctx, args.awayName, 870, 610, 420);

  const portraitY = 860;
  const r = 132;
  const homePortraitX = 278;
  const awayPortraitX = 802;

  const homeImg = await tryLoadImage(starImageUrl(args.homeName), 9000);
  const awayImg = await tryLoadImage(starImageUrl(args.awayName), 9000);

  drawPortrait(ctx, homePortraitX, portraitY, r, homeImg, args.homeStarName);
  drawPortrait(ctx, awayPortraitX, portraitY, r, awayImg, args.awayStarName);

  ctx.fillStyle = "rgba(255,255,255,0.55)";
  ctx.font = "600 28px -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Noto Sans', Helvetica, Arial, sans-serif";
  drawCenteredText(ctx, "由 seekeeAI 生成", w / 2, 1232, w - 144);

  return canvas.toDataURL("image/png");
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

function starImageUrl(countryName: string) {
  const prompt =
    `photorealistic studio portrait of a professional football player, ` +
    `wearing the ${countryName} national team jersey colors, dramatic lighting, ` +
    `shallow depth of field, ultra detailed, 85mm lens, high quality`;
  const encoded = encodeURIComponent(prompt);
  return `https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=${encoded}&image_size=portrait_4_3`;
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

function initials(name: string) {
  const cleaned = name.replace(/\s+/g, "");
  return cleaned.slice(0, 2);
}

function drawPortrait(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  img: HTMLImageElement | null,
  label: string,
) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.closePath();
  ctx.clip();
  if (img) {
    ctx.drawImage(img, cx - r, cy - r, r * 2, r * 2);
  } else {
    const g = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
    g.addColorStop(0, "rgba(16,185,129,0.95)");
    g.addColorStop(1, "rgba(56,189,248,0.92)");
    ctx.fillStyle = g;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.font = "800 64px -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Noto Sans', Helvetica, Arial, sans-serif";
    const t = initials(label || "AI");
    const w = ctx.measureText(t).width;
    ctx.fillText(t, cx - w / 2, cy + 22);
  }
  ctx.restore();

  ctx.strokeStyle = "rgba(255,255,255,0.28)";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 2, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = "rgba(255,255,255,0.92)";
  ctx.font = "700 32px -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Noto Sans', Helvetica, Arial, sans-serif";
  drawCenteredText(ctx, label, cx, cy + r + 54, 360);
}
