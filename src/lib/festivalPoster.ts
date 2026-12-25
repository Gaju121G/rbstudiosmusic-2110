import type { FestivalTheme } from './festival';

/**
 * FESTIVAL POSTER ENGINE v3 — jis din jo festival hai, uska stylish poster
 * (WhatsApp Status ready). v3 upgrades:
 *  - TEXT GUARANTEE: computePosterLayout() har size ke liye positions
 *    calculate karta hai aur wish-lines clamp karta hai — koi bhi text
 *    kabhi footer se overlap nahi karega, sab saaf dikhega
 *  - name bada + dark outline + glow (har colour theme par readable)
 *  - dark glass panels naam + wish ke peeche (readability pakki)
 *  - more stylish: sunburst emoji ring + sparkles, corner mandala arcs,
 *    gold double frame, fireworks, bokeh orbs, top ribbon, bottom strip
 */

export interface PosterSize {
  key: 'status' | 'square' | 'banner';
  label: string;
  hint: string;
  w: number;
  h: number;
}

export const POSTER_SIZES: PosterSize[] = [
  { key: 'status', label: '📱 Status (9:16)', hint: 'WhatsApp Status / Story ke liye perfect', w: 1080, h: 1920 },
  { key: 'square', label: '🖼️ Square (1:1)', hint: 'Feed post / share karne ke liye', w: 1080, h: 1080 },
  { key: 'banner', label: '🏷️ Banner (16:9)', hint: 'YouTube / WhatsApp broadcast banner', w: 1920, h: 1080 },
];

export const COMPANY_NAME = 'ROYAL BANJARA STUDIO';
export const COMPANY_TAGLINE = 'Music Distribution • Artist & Label Partner';
export const COMPANY_SITE = 'www.rbstudiosmusic.us.ci';
export const LOGO_URL = '/content/brand/rb-logo.png';

const GOLD = '#d4af37';
const GOLD_SOFT = 'rgba(212, 175, 55, 0.55)';

/** deterministic pseudo-random — har baar same poster layout */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function posterFileName(label: string): string {
  const slug = (label || 'festival')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '') || 'festival';
  return `royal-banjara-${slug}-poster.png`;
}

export interface PosterLayout {
  status: boolean;
  brandY: number;
  wishSmallY: number;
  emojiY: number;
  emojiR: number;
  emojiFont: number;
  nameY: number;
  nameH: number;
  nameFont: number;
  dateY: number;
  wishBlockY: number;
  wishLineH: number;
  wishFont: number;
  maxWishLines: number;
  divY: number;
  footerY: number;
  logoSize: number;
}

/**
 * HAR size ke liye guaranteed-fit layout. wishLinesWanted jitni lines chahiye,
 * utni hi aayengi jitni footer ke upar jagah hai — isliye poster par SAARA
 * text hamesha poora dikhega (kabhi overlap nahi).
 */
export function computePosterLayout(size: PosterSize, wishLinesWanted: number): PosterLayout {
  const H = size.h;
  const status = size.key === 'status';
  if (status) {
    const footerY = H - 330;
    const wishBlockY = 1080;
    const wishLineH = 58;
    const room = Math.max(0, footerY - 70 - wishBlockY);
    const maxWishLines = Math.max(1, Math.min(wishLinesWanted, Math.floor(room / wishLineH)));
    return {
      status: true, brandY: 165, wishSmallY: 252, emojiY: 545, emojiR: 205, emojiFont: 245,
      nameY: 830, nameH: 150, nameFont: 150, dateY: 945,
      wishBlockY, wishLineH, wishFont: 38, maxWishLines,
      divY: wishBlockY + maxWishLines * wishLineH + 40,
      footerY, logoSize: 120,
    };
  }
  // banner (16:9) — wide banner layout, horizontal footer + full-width name ribbon
  if (size.key === 'banner') {
    const footerY = H - 130;
    const wishBlockY = 810;
    const wishLineH = 44;
    const room = Math.max(0, footerY - 40 - wishBlockY);
    const maxWishLines = Math.max(1, Math.min(wishLinesWanted, Math.floor(room / wishLineH)));
    return {
      status: false, brandY: 130, wishSmallY: 200, emojiY: 400, emojiR: 165, emojiFont: 195,
      nameY: 640, nameH: 150, nameFont: 124, dateY: 795,
      wishBlockY, wishLineH, wishFont: 32, maxWishLines,
      divY: Math.min(wishBlockY + maxWishLines * wishLineH + 30, footerY - 24),
      footerY, logoSize: 64,
    };
  }
  // square — sab compact, magar kuch bhi overlap nahi
  const footerY = H - 280;
  const wishBlockY = 680;
  const wishLineH = 48;
  const room = Math.max(0, footerY - 40 - wishBlockY);
  const maxWishLines = Math.max(1, Math.min(wishLinesWanted, Math.floor(room / wishLineH)));
  return {
    status: false, brandY: 118, wishSmallY: 185, emojiY: 350, emojiR: 125, emojiFont: 150,
    nameY: 545, nameH: 114, nameFont: 116, dateY: 622,
    wishBlockY, wishLineH, wishFont: 33, maxWishLines,
    divY: Math.min(wishBlockY + maxWishLines * wishLineH + 30, footerY - 24),
    footerY, logoSize: 88,
  };
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function fitFont(ctx: CanvasRenderingContext2D, text: string, startPx: number, maxWidth: number, weight = '900'): number {
  let px = startPx;
  while (px > 24) {
    ctx.font = `${weight} ${px}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;
    if (ctx.measureText(text).width <= maxWidth) break;
    px -= 4;
  }
  return px;
}

function letterspace(ctx: CanvasRenderingContext2D, text: string, cx: number, y: number, spacing: number) {
  const chars = [...text];
  const total = chars.reduce((s, c) => s + ctx.measureText(c).width + spacing, -spacing);
  let x = cx - total / 2;
  for (const c of chars) {
    ctx.fillText(c, x + ctx.measureText(c).width / 2, y);
    x += ctx.measureText(c).width + spacing;
  }
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** dark glass panel — text ke peeche, readability ke liye */
function glassPanel(ctx: CanvasRenderingContext2D, cx: number, cy: number, w: number, h: number) {
  roundRect(ctx, cx - w / 2, cy - h / 2, w, h, 26);
  ctx.fillStyle = 'rgba(5, 5, 16, 0.72)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.5)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
}

/** banner-ribbon band — festival name is par title ki tarah likha aata hai (v4) */
function nameRibbon(ctx: CanvasRenderingContext2D, cx: number, cy: number, w: number, h: number) {
  const x = cx - w / 2;
  const y = cy - h / 2;
  const tailH = Math.round(h * 0.4);
  const tailW = 26;
  // folded ribbon tails dono taraf
  ctx.fillStyle = 'rgba(8, 3, 18, 0.94)';
  ctx.strokeStyle = GOLD_SOFT;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 16, y + h - 4);
  ctx.lineTo(x - tailW, y + h + tailH);
  ctx.lineTo(x - tailW, y + h - 10);
  ctx.lineTo(x + 16, y + h - 26);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + w - 16, y + h - 4);
  ctx.lineTo(x + w + tailW, y + h + tailH);
  ctx.lineTo(x + w + tailW, y + h - 10);
  ctx.lineTo(x + w - 16, y + h - 26);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // main band — dark + gold double trim
  roundRect(ctx, x, y, w, h, 16);
  const bg = ctx.createLinearGradient(0, y, 0, y + h);
  bg.addColorStop(0, 'rgba(14, 7, 30, 0.96)');
  bg.addColorStop(0.5, 'rgba(6, 3, 16, 0.92)');
  bg.addColorStop(1, 'rgba(18, 9, 38, 0.96)');
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 3.5;
  ctx.stroke();
  ctx.strokeStyle = GOLD_SOFT;
  ctx.lineWidth = 1.5;
  roundRect(ctx, x + 8, y + 8, w - 16, h - 16, 10);
  ctx.stroke();
}

/** banner size ka horizontal footer — logo left, company center, website pill right */
function drawBannerFooter(ctx: CanvasRenderingContext2D, W: number, cy: number, logo: HTMLImageElement | null, colors: string[]) {
  const fx = 84;
  const fw = W - 168;
  const fh = 104;
  roundRect(ctx, fx, cy - fh / 2, fw, fh, 24);
  const bg = ctx.createLinearGradient(fx, 0, fx + fw, 0);
  bg.addColorStop(0, 'rgba(10, 4, 24, 0.9)');
  bg.addColorStop(1, 'rgba(16, 8, 36, 0.9)');
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 3;
  ctx.stroke();
  // logo (left)
  if (logo && logo.width > 0) {
    ctx.save();
    ctx.shadowColor = hexA(colors[2], 0.6);
    ctx.shadowBlur = 20;
    ctx.drawImage(logo, fx + 26, cy - 34, 68, 68);
    ctx.restore();
  } else {
    const r = 34;
    const mg = ctx.createLinearGradient(fx + 26, cy - 34, fx + 94, cy + 34);
    mg.addColorStop(0, colors[2]);
    mg.addColorStop(1, colors[1]);
    ctx.fillStyle = mg;
    ctx.beginPath(); ctx.arc(fx + 60, cy, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(fx + 60, cy, r, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#0a0a18';
    ctx.font = '900 30px system-ui, sans-serif';
    ctx.fillText('RB', fx + 60, cy + 4);
  }
  // company + tagline (left-aligned)
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 36px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
  ctx.shadowColor = 'rgba(0,0,0,0.7)';
  ctx.shadowBlur = 6;
  ctx.fillText('Royal Banjara Studio', fx + 116, cy - 8);
  ctx.fillStyle = 'rgba(255,255,255,0.72)';
  ctx.font = '400 22px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
  ctx.fillText(COMPANY_TAGLINE, fx + 116, cy + 26);
  ctx.shadowBlur = 0;
  // website pill (right)
  ctx.font = '700 30px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
  const siteText = `🌐  ${COMPANY_SITE}`;
  const siteW = ctx.measureText(siteText).width;
  const pw = siteW + 64;
  const ph = 56;
  const px = fx + fw - pw - 22;
  const pill = ctx.createLinearGradient(px, cy, px + pw, cy);
  pill.addColorStop(0, 'rgba(212,175,55,0.18)');
  pill.addColorStop(0.5, 'rgba(212,175,55,0.34)');
  pill.addColorStop(1, 'rgba(212,175,55,0.18)');
  roundRect(ctx, px, cy - ph / 2, pw, ph, ph / 2);
  ctx.fillStyle = pill;
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = GOLD;
  ctx.fillText(siteText, px + 32, cy + 1);
  ctx.textAlign = 'center';
}

function diamond(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x, y - r); ctx.lineTo(x + r, y); ctx.lineTo(x, y + r); ctx.lineTo(x - r, y);
  ctx.closePath();
  ctx.fill();
}

/** 4-point sparkle star */
function sparkle(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x + r * 0.18, y - r * 0.18, x + r, y);
  ctx.quadraticCurveTo(x + r * 0.18, y + r * 0.18, x, y + r);
  ctx.quadraticCurveTo(x - r * 0.18, y + r * 0.18, x - r, y);
  ctx.quadraticCurveTo(x - r * 0.18, y - r * 0.18, x, y - r);
  ctx.closePath();
  ctx.fill();
}

function drawFireworks(ctx: CanvasRenderingContext2D, cx: number, cy: number, colors: string[], rand: () => number) {
  for (let burst = 0; burst < 3; burst++) {
    const r0 = 40 + burst * 34 + rand() * 12;
    const count = 16 + burst * 4;
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + rand() * 0.12;
      const rr = r0 + rand() * 10;
      ctx.globalAlpha = 0.35 + rand() * 0.45;
      ctx.fillStyle = colors[i % colors.length];
      ctx.beginPath();
      ctx.arc(cx + Math.cos(ang) * rr, cy + Math.sin(ang) * rr, 2.2 + rand() * 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}

/** corner mandala arc — corner me elegant double arc + dots */
function cornerArc(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, a0: number, a1: number) {
  ctx.strokeStyle = GOLD_SOFT;
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(x, y, r, a0, a1); ctx.stroke();
  ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.arc(x, y, r - 16, a0, a1); ctx.stroke();
  ctx.fillStyle = GOLD;
  for (const a of [a0 + 0.35, (a0 + a1) / 2, a1 - 0.35]) {
    diamond(ctx, x + Math.cos(a) * r, y + Math.sin(a) * r, 5);
  }
}

export interface PosterOptions {
  festival: FestivalTheme;
  wishText: string;
  dateLabel: string;
  size: PosterSize;
  logoImg?: HTMLImageElement | HTMLImageElement[] | null;
}

/** poster ko canvas par draw karta hai — pure function, testable */
export function drawFestivalPoster(canvas: HTMLCanvasElement, opts: PosterOptions): void {
  const { festival, wishText, dateLabel, size, logoImg } = opts;
  const W = size.w;
  const H = size.h;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const cx = W / 2;
  const status = size.key === 'status';
  const rand = mulberry32(festival.key.split('').reduce((s, c) => s + c.charCodeAt(0), 7) * 31 + W);
  const colors = festival.colors;

  // pehle wish ki lines ka andaza (layout clamp ke saath)
  ctx.font = `italic 400 ${status ? 38 : 33}px Georgia, "Times New Roman", serif`;
  const wantedLines = Math.min(4, Math.max(1, wrapText(ctx, wishText, W - 320).length));
  const L = computePosterLayout(size, wantedLines);

  // ---- background: dark base + festival colour glows ----
  ctx.fillStyle = '#07070f';
  ctx.fillRect(0, 0, W, H);

  const g1 = ctx.createRadialGradient(W * 0.15, H * 0.12, 40, W * 0.15, H * 0.12, W * 0.85);
  g1.addColorStop(0, hexA(colors[0], 0.55));
  g1.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g1;
  ctx.fillRect(0, 0, W, H);

  const g2 = ctx.createRadialGradient(W * 0.88, H * 0.82, 40, W * 0.88, H * 0.82, W * 0.9);
  g2.addColorStop(0, hexA(colors[1], 0.5));
  g2.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g2;
  ctx.fillRect(0, 0, W, H);

  const g3 = ctx.createLinearGradient(0, 0, 0, H);
  g3.addColorStop(0, 'rgba(7,7,15,0.15)');
  g3.addColorStop(0.55, 'rgba(7,7,15,0.35)');
  g3.addColorStop(1, 'rgba(7,7,15,0.78)');
  ctx.fillStyle = g3;
  ctx.fillRect(0, 0, W, H);

  // ---- bokeh orbs (bade soft circles — depth) ----
  for (let i = 0; i < 8; i++) {
    const bx = rand() * W;
    const by = rand() * H * 0.75;
    const br = 60 + rand() * 150;
    const bg = ctx.createRadialGradient(bx, by, 0, bx, by, br);
    bg.addColorStop(0, hexA(colors[i % 3], 0.16));
    bg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fill();
  }

  // ---- confetti particles (seeded) ----
  for (let i = 0; i < 90; i++) {
    const x = rand() * W;
    const y = rand() * H;
    const c = [colors[0], colors[1], colors[2], '#ffffff', GOLD][Math.floor(rand() * 5)];
    ctx.globalAlpha = 0.12 + rand() * 0.4;
    ctx.fillStyle = c;
    const kind = rand();
    if (kind < 0.45) {
      ctx.beginPath();
      ctx.arc(x, y, 1.5 + rand() * 3.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (kind < 0.8) {
      const s = 3 + rand() * 5;
      ctx.save(); ctx.translate(x, y); ctx.rotate(rand() * Math.PI);
      ctx.fillRect(-s / 2, -s / 4, s, s / 2);
      ctx.restore();
    } else {
      ctx.save(); ctx.globalAlpha *= 0.9;
      diamond(ctx, x, y, 2 + rand() * 3);
      ctx.restore();
    }
  }
  ctx.globalAlpha = 1;

  // ---- gold double frame + corner mandala arcs + corner diamonds ----
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 6;
  ctx.strokeRect(34, 34, W - 68, H - 68);
  ctx.strokeStyle = GOLD_SOFT;
  ctx.lineWidth = 2;
  ctx.strokeRect(52, 52, W - 104, H - 104);
  cornerArc(ctx, 34, 34, 92, 0, Math.PI / 2);
  cornerArc(ctx, W - 34, 34, 92, Math.PI / 2, Math.PI);
  ctx.fillStyle = GOLD;
  for (const [px, py] of [[34, 34], [W - 34, 34], [34, H - 34], [W - 34, H - 34]] as [number, number][]) {
    diamond(ctx, px, py, 12);
  }

  // ---- fireworks dono taraf ----
  drawFireworks(ctx, W * 0.16, H * 0.24, [...colors, '#ffffff'], rand);
  drawFireworks(ctx, W * 0.84, H * 0.2, [...colors, GOLD], rand);

  // ---- top: brand + ribbon band ----
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const bandH = 74;
  const band = ctx.createLinearGradient(0, L.brandY - bandH / 2, W, L.brandY + bandH / 2);
  band.addColorStop(0, 'rgba(0,0,0,0)');
  band.addColorStop(0.18, hexA(colors[0], 0.42));
  band.addColorStop(0.5, 'rgba(5,5,16,0.65)');
  band.addColorStop(0.82, hexA(colors[1], 0.42));
  band.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = band;
  ctx.fillRect(52, L.brandY - bandH / 2, W - 104, bandH);
  ctx.fillStyle = GOLD;
  diamond(ctx, 78, L.brandY, 9);
  diamond(ctx, W - 78, L.brandY, 9);

  ctx.fillStyle = GOLD;
  ctx.font = `700 ${status ? 34 : 30}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;
  ctx.shadowColor = 'rgba(0,0,0,0.8)';
  ctx.shadowBlur = 8;
  letterspace(ctx, COMPANY_NAME, cx, L.brandY, status ? 10 : 8);
  ctx.shadowBlur = 0;
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.font = `400 ${status ? 26 : 22}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;
  ctx.shadowColor = 'rgba(0,0,0,0.7)';
  ctx.shadowBlur = 6;
  letterspace(ctx, 'WISHES YOU A VERY HAPPY', cx, L.wishSmallY, 6);
  ctx.shadowBlur = 0;

  // ---- sunburst rays + glow ring + big emoji ----
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, L.emojiY, L.emojiR, 0, Math.PI * 2);
  ctx.clip();
  for (let i = 0; i < 12; i++) {
    const ang = (Math.PI * 2 * i) / 12;
    ctx.globalAlpha = i % 2 === 0 ? 0.22 : 0.1;
    ctx.fillStyle = colors[i % 3];
    ctx.beginPath();
    ctx.moveTo(cx, L.emojiY);
    ctx.lineTo(cx + Math.cos(ang - 0.13) * L.emojiR * 2, L.emojiY + Math.sin(ang - 0.13) * L.emojiR * 2);
    ctx.lineTo(cx + Math.cos(ang + 0.13) * L.emojiR * 2, L.emojiY + Math.sin(ang + 0.13) * L.emojiR * 2);
    ctx.closePath();
    ctx.fill();
  }
  const eg = ctx.createRadialGradient(cx, L.emojiY, 0, cx, L.emojiY, L.emojiR);
  eg.addColorStop(0, 'rgba(5,5,16,0.55)');
  eg.addColorStop(1, 'rgba(5,5,16,0)');
  ctx.globalAlpha = 1;
  ctx.fillStyle = eg;
  ctx.fillRect(cx - L.emojiR, L.emojiY - L.emojiR, L.emojiR * 2, L.emojiR * 2);
  ctx.restore();
  ctx.globalAlpha = 1;

  // glow rings
  ctx.strokeStyle = hexA(colors[2], 0.5);
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(cx, L.emojiY, L.emojiR, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = GOLD_SOFT;
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(cx, L.emojiY, L.emojiR + 14, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#ffffff';
  for (const ang of [0.35, 2.2, 3.9, 5.5]) {
    const sx = cx + Math.cos(ang) * (L.emojiR + 14);
    const sy = L.emojiY + Math.sin(ang) * (L.emojiR + 14);
    ctx.globalAlpha = 0.85;
    sparkle(ctx, sx, sy, 11);
  }
  ctx.globalAlpha = 1;

  ctx.font = `${L.emojiFont}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 24;
  ctx.fillText(festival.emoji, cx, L.emojiY);
  ctx.shadowBlur = 0;

  // ---- festival name: dark panel + gradient text + outline (TEXT GUARANTEE) ----
  const namePx = fitFont(ctx, festival.label, L.nameFont, W - 340);
  ctx.font = `900 ${namePx}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;
  const nameW = Math.max(ctx.measureText(festival.label).width, 80);
  const pw = Math.min(Math.max(nameW + 170, 420), W - 150);
  nameRibbon(ctx, cx, L.nameY, pw, L.nameH);
  const grad = ctx.createLinearGradient(cx - nameW / 2, 0, cx + nameW / 2, 0);
  grad.addColorStop(0, colors[2]);
  grad.addColorStop(0.5, '#ffffff');
  grad.addColorStop(1, colors[1]);
  // dark outline pehle — kisi bhi background par naam saaf dikhe
  ctx.strokeStyle = 'rgba(0,0,0,0.85)';
  ctx.lineWidth = Math.max(6, namePx * 0.09);
  ctx.strokeText(festival.label, cx, L.nameY + 6);
  ctx.shadowColor = hexA(colors[1], 0.65);
  ctx.shadowBlur = 26;
  ctx.fillStyle = grad;
  ctx.fillText(festival.label, cx, L.nameY + 6);
  ctx.shadowBlur = 0;
  // panel corners
  ctx.fillStyle = GOLD;
  diamond(ctx, cx - pw / 2 + 14, L.nameY - L.nameH / 2 + 6, 5);
  diamond(ctx, cx + pw / 2 - 14, L.nameY - L.nameH / 2 + 6, 5);
  diamond(ctx, cx - pw / 2 + 14, L.nameY + L.nameH / 2 - 6, 5);
  diamond(ctx, cx + pw / 2 - 14, L.nameY + L.nameH / 2 - 6, 5);

  // ---- date pill ----
  if (dateLabel) {
    ctx.font = `600 ${status ? 31 : 27}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;
    const tw = ctx.measureText(dateLabel).width;
    const pwid = tw + 64;
    const phh = status ? 60 : 52;
    roundRect(ctx, cx - pwid / 2, L.dateY - phh / 2, pwid, phh, phh / 2);
    ctx.fillStyle = 'rgba(5,5,16,0.66)';
    ctx.fill();
    ctx.strokeStyle = GOLD_SOFT;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#f5f0dc';
    ctx.fillText(dateLabel, cx, L.dateY + 1);
  }

  // ---- wish text: wrapped + CLAMPED lines + dark panel ----
  ctx.font = `italic 400 ${L.wishFont}px Georgia, "Times New Roman", serif`;
  const lines = wrapText(ctx, wishText, W - 320).slice(0, L.maxWishLines);
  const maxLineW = Math.max(...lines.map((ln) => ctx.measureText(ln).width), 100);
  const blockH = lines.length * L.wishLineH + 28;
  glassPanel(ctx, cx, L.wishBlockY + (blockH - L.wishLineH) / 2 - 6, Math.min(maxLineW + 80, W - 140), blockH);
  ctx.fillStyle = '#ffffff';
  ctx.shadowColor = 'rgba(0,0,0,0.65)';
  ctx.shadowBlur = 5;
  lines.forEach((ln, i) => ctx.fillText(ln, cx, L.wishBlockY + i * L.wishLineH));
  ctx.shadowBlur = 0;

  // ---- divider ----
  ctx.strokeStyle = GOLD_SOFT;
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(cx - 160, L.divY); ctx.lineTo(cx + 160, L.divY); ctx.stroke();
  ctx.fillStyle = GOLD;
  diamond(ctx, cx, L.divY, 8);
  ctx.globalAlpha = 0.8;
  sparkle(ctx, cx - 190, L.divY, 8);
  sparkle(ctx, cx + 190, L.divY, 8);
  ctx.globalAlpha = 1;

  // ---- small confetti emojis around ----
  ctx.font = `${(status ? 44 : 34) + 16}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
  ctx.globalAlpha = 0.9;
  ctx.fillText(festival.confetti[0], cx - 300, L.nameY - (status ? 110 : 80));
  ctx.fillText(festival.confetti[1 % festival.confetti.length], cx + 300, L.nameY - (status ? 50 : 40));
  ctx.globalAlpha = 1;

  // ---- footer: logo + company + tagline + WEBSITE PILL ----
  const logo = Array.isArray(logoImg) ? logoImg[0] : logoImg;
  const logoSize = L.logoSize;
  const logoY = L.footerY;
  if (size.key === 'banner') {
    // banner size — horizontal footer band (logo left, company center, site pill right)
    drawBannerFooter(ctx, W, logoY, logo ?? null, colors);
    return;
  }
  if (logo && logo.width > 0) {
    ctx.save();
    ctx.shadowColor = hexA(colors[2], 0.6);
    ctx.shadowBlur = 26;
    ctx.drawImage(logo, cx - logoSize / 2, logoY - logoSize, logoSize, logoSize);
    ctx.restore();
  } else {
    const r = logoSize / 2;
    const mg = ctx.createLinearGradient(cx - r, logoY - logoSize, cx + r, logoY);
    mg.addColorStop(0, colors[2]);
    mg.addColorStop(1, colors[1]);
    ctx.fillStyle = mg;
    ctx.beginPath(); ctx.arc(cx, logoY - logoSize / 2, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(cx, logoY - logoSize / 2, r, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#0a0a18';
    ctx.font = `900 ${Math.round(r * 0.9)}px system-ui, sans-serif`;
    ctx.fillText('RB', cx, logoY - logoSize / 2 + 4);
  }

  ctx.fillStyle = '#ffffff';
  ctx.font = `800 ${status ? 40 : 34}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;
  ctx.shadowColor = 'rgba(0,0,0,0.7)';
  ctx.shadowBlur = 6;
  letterspace(ctx, 'Royal Banjara Studio', cx, logoY + L.logoSize * 0.28, 4);
  ctx.shadowBlur = 0;
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.font = `400 ${status ? 24 : 21}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;
  ctx.fillText(COMPANY_TAGLINE, cx, logoY + L.logoSize * 0.28 + 40);

  // ---- WEBSITE PILL — bold gold, sabse prominent ----
  const pillY = logoY + L.logoSize * 1.02;
  ctx.font = `700 ${status ? 34 : 30}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;
  const siteText = `🌐  ${COMPANY_SITE}`;
  const siteW = ctx.measureText(siteText).width;
  const pillW = siteW + 72;
  const pillH = status ? 66 : 58;
  const pill = ctx.createLinearGradient(cx - pillW / 2, pillY, cx + pillW / 2, pillY);
  pill.addColorStop(0, 'rgba(212,175,55,0.16)');
  pill.addColorStop(0.5, 'rgba(212,175,55,0.32)');
  pill.addColorStop(1, 'rgba(212,175,55,0.16)');
  roundRect(ctx, cx - pillW / 2, pillY - pillH / 2, pillW, pillH, pillH / 2);
  ctx.fillStyle = pill;
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = GOLD;
  ctx.shadowColor = 'rgba(0,0,0,0.65)';
  ctx.shadowBlur = 6;
  ctx.fillText(siteText, cx, pillY + 1);
  ctx.shadowBlur = 0;
  ctx.fillStyle = GOLD;
  diamond(ctx, cx - pillW / 2 - 18, pillY, 7);
  diamond(ctx, cx + pillW / 2 + 18, pillY, 7);

  // ---- bottom strip ----
  ctx.fillStyle = hexA(colors[0], 0.35);
  ctx.fillRect(52, H - 96, W - 104, 2);
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.font = `400 ${status ? 22 : 19}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;
  ctx.fillText('Made with ❤️ for our Artists & Fans', cx, H - 66);
}

function hexA(hex: string, alpha: number): string {
  const h = hex.replace('#', '');
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

let logoCache: HTMLImageElement | null = null;

/** company logo load karta hai (ek baar) — 4s me na aaye to null (poster rukta nahi) */
export function loadCompanyLogo(): Promise<HTMLImageElement | null> {
  if (logoCache && logoCache.width > 0) return Promise.resolve(logoCache);
  return new Promise((resolve) => {
    let settled = false;
    const done = (v: HTMLImageElement | null) => {
      if (settled) return;
      settled = true;
      resolve(v);
    };
    const timer = setTimeout(() => done(null), 4000);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      clearTimeout(timer);
      if (img.width > 0) logoCache = img;
      done(img.width > 0 ? img : null);
    };
    img.onerror = () => {
      clearTimeout(timer);
      done(null);
    };
    img.src = LOGO_URL;
  });
}
