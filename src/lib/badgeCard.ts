/**
 * Desenha a frente e o verso do crachá num <canvas> 2D.
 * Usado como textura do crachá 3D (desktop) e como imagem do crachá em CSS (celular).
 */
export type BadgeText = {
  available: string;
  name: string;
  role: string;
  detail: string;
  site: string;
  id: string;
  backTitle: string;
  backLine: string;
};

export const BADGE_W = 640;
export const BADGE_H = 1000;

const NIGHT = "#050811";
const SURFACE = "#0b1122";
const FG = "#eef1f8";
const DIM = "#8d97b3";
const AMBER = "#ffb46a";
const CYAN = "#86d8ff";
const OK = "#6ee7b0";

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

async function fontsReady() {
  try {
    await Promise.all([
      document.fonts.load('800 64px "Sora Variable"'),
      document.fonts.load('500 20px "JetBrains Mono Variable"'),
      document.fonts.load('400 24px "Inter Variable"'),
    ]);
  } catch {
    /* sem fontes: o canvas usa as do sistema */
  }
}

function base(ctx: CanvasRenderingContext2D, scale: number) {
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  const g = ctx.createLinearGradient(0, 0, BADGE_W, BADGE_H);
  g.addColorStop(0, "#111a33");
  g.addColorStop(0.55, SURFACE);
  g.addColorStop(1, NIGHT);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, BADGE_W, BADGE_H);
  // grade sutil
  ctx.strokeStyle = "rgba(238,241,248,0.035)";
  ctx.lineWidth = 1;
  for (let x = 0; x <= BADGE_W; x += 32) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, BADGE_H); ctx.stroke();
  }
  for (let y = 0; y <= BADGE_H; y += 32) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(BADGE_W, y); ctx.stroke();
  }
  // faixa superior âmbar + furo do cordão
  ctx.fillStyle = AMBER;
  ctx.fillRect(0, 0, BADGE_W, 96);
  ctx.fillStyle = NIGHT;
  rr(ctx, BADGE_W / 2 - 70, 30, 140, 24, 12);
  ctx.fill();
}

export async function drawBadge(t: BadgeText, photoSrc: string | null, scale = 1.6) {
  await fontsReady();
  const photo = photoSrc ? await loadImage(photoSrc) : null;
  const mk = () => {
    const c = document.createElement("canvas");
    c.width = Math.round(BADGE_W * scale);
    c.height = Math.round(BADGE_H * scale);
    return c;
  };

  // ---------- Frente ----------
  const front = mk();
  const ctx = front.getContext("2d")!;
  base(ctx, scale);
  ctx.fillStyle = NIGHT;
  ctx.font = '600 19px "JetBrains Mono Variable", monospace';
  ctx.textAlign = "left";
  ctx.fillText("DEVVICTOR.COM", 40, 84);
  ctx.textAlign = "right";
  ctx.fillText(t.id, BADGE_W - 40, 84);

  // selo de disponibilidade
  ctx.textAlign = "left";
  ctx.font = '600 19px "JetBrains Mono Variable", monospace';
  const label = t.available.toUpperCase();
  const lw = ctx.measureText(label).width;
  const pillW = lw + 70;
  ctx.fillStyle = "rgba(110,231,176,0.10)";
  ctx.strokeStyle = "rgba(110,231,176,0.55)";
  ctx.lineWidth = 2;
  rr(ctx, 40, 132, pillW, 48, 24);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = OK;
  ctx.beginPath(); ctx.arc(68, 156, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillText(label, 88, 163);

  // foto
  const px = 40, py = 210, pw = BADGE_W - 80, ph = 470;
  ctx.save();
  rr(ctx, px, py, pw, ph, 22);
  ctx.clip();
  if (photo) {
    const ir = photo.width / photo.height;
    const fr = pw / ph;
    let sw = photo.width, sh = photo.height, sx = 0, sy = 0;
    if (ir > fr) { sw = photo.height * fr; sx = (photo.width - sw) / 2; } else { sh = photo.width / fr; sy = (photo.height - sh) * 0.15; }
    ctx.drawImage(photo, sx, sy, sw, sh, px, py, pw, ph);
  } else {
    ctx.fillStyle = "#1a2442";
    ctx.fillRect(px, py, pw, ph);
    ctx.fillStyle = AMBER;
    ctx.font = '800 160px "Sora Variable", sans-serif';
    ctx.textAlign = "center";
    ctx.fillText("VA", BADGE_W / 2, py + ph / 2 + 56);
  }
  // luz âmbar no canto
  const lg = ctx.createRadialGradient(px + pw, py, 10, px + pw, py, 420);
  lg.addColorStop(0, "rgba(255,180,106,0.18)");
  lg.addColorStop(1, "rgba(255,180,106,0)");
  ctx.fillStyle = lg;
  ctx.fillRect(px, py, pw, ph);
  ctx.restore();
  ctx.strokeStyle = "rgba(255,180,106,0.55)";
  ctx.lineWidth = 2;
  rr(ctx, px, py, pw, ph, 22);
  ctx.stroke();
  // cantos de enquadramento (câmera)
  ctx.strokeStyle = AMBER;
  ctx.lineWidth = 3;
  const m = 16, L = 26;
  for (const [cx, cy, dx, dy] of [[px + m, py + m, 1, 1], [px + pw - m, py + m, -1, 1], [px + m, py + ph - m, 1, -1], [px + pw - m, py + ph - m, -1, -1]] as const) {
    ctx.beginPath(); ctx.moveTo(cx, cy + L * dy); ctx.lineTo(cx, cy); ctx.lineTo(cx + L * dx, cy); ctx.stroke();
  }

  // nome e papel
  ctx.textAlign = "left";
  ctx.fillStyle = FG;
  ctx.font = '800 62px "Sora Variable", sans-serif';
  const [first, ...rest] = t.name.split(" ");
  ctx.fillText(first ?? t.name, 40, 762);
  ctx.fillStyle = AMBER;
  ctx.fillText(rest.join(" "), 40, 826);
  ctx.fillStyle = FG;
  ctx.font = '500 25px "Inter Variable", sans-serif';
  ctx.fillText(t.role, 40, 874);
  ctx.fillStyle = DIM;
  ctx.font = '400 22px "Inter Variable", sans-serif';
  ctx.fillText(t.detail, 40, 908);

  // código de barras decorativo
  let bx = 40;
  const seed = [3, 1, 2, 1, 4, 1, 1, 3, 2, 1, 1, 2, 3, 1, 2, 2, 1, 4, 1, 2, 1, 3, 1, 1, 2, 3, 1, 2];
  ctx.fillStyle = "rgba(238,241,248,0.55)";
  for (let i = 0; bx < 330; i++) {
    const w = seed[i % seed.length]!;
    if (i % 2 === 0) ctx.fillRect(bx, 940, w * 2, 30);
    bx += w * 2 + 2;
  }
  ctx.fillStyle = CYAN;
  ctx.font = '500 17px "JetBrains Mono Variable", monospace';
  ctx.textAlign = "right";
  ctx.fillText("~/devvictor $ whoami", BADGE_W - 40, 964);

  // ---------- Verso ----------
  const back = mk();
  const b = back.getContext("2d")!;
  base(b, scale);
  b.textAlign = "center";
  b.fillStyle = NIGHT;
  b.font = '600 19px "JetBrains Mono Variable", monospace';
  b.fillText("DEVVICTOR.COM", BADGE_W / 2, 84);
  b.fillStyle = AMBER;
  b.font = '800 120px "Sora Variable", sans-serif';
  b.fillText("VA", BADGE_W / 2, 400);
  b.fillStyle = FG;
  b.font = '700 40px "Sora Variable", sans-serif';
  b.fillText(t.backTitle, BADGE_W / 2, 520);
  b.fillStyle = DIM;
  b.font = '400 24px "Inter Variable", sans-serif';
  b.fillText(t.backLine, BADGE_W / 2, 566);
  b.fillStyle = CYAN;
  b.font = '500 26px "JetBrains Mono Variable", monospace';
  b.fillText(t.site, BADGE_W / 2, 700);
  b.fillStyle = "rgba(238,241,248,0.4)";
  b.font = '500 18px "JetBrains Mono Variable", monospace';
  b.fillText("Ctrl + K", BADGE_W / 2, 900);

  return { front, back };
}
