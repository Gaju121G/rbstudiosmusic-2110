import { useEffect, useRef, useState } from "react";
import { useFestival, findFestival } from "@/lib/festival";

/** Festival ke din poori website par fatake, chamak aur gira hua confetti */
export default function FestivalCelebration() {
  const f = useFestival();
  const [hide, setHide] = useState(false);
  const ref = useRef<HTMLCanvasElement>(null);
  const isHome = typeof window !== "undefined" && window.location.pathname === "/";
  const active = (f.enabled && !!f.name) || isHome;
  const theme = findFestival(f.name);
  const isNewYear = theme.key.includes("newyear") || (!f.name && new Date() < new Date("2027-01-08"));

  useEffect(() => {
    if (!active) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const cv = ref.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    let w = 0, h = 0, raf = 0, last = 0, nextBurst = 0;
    const resize = () => { w = cv.width = window.innerWidth; h = cv.height = window.innerHeight; };
    resize();
    window.addEventListener("resize", resize);
    const cols = [...theme.colors, theme.accent, "#ffffff", "#fde047", "#f472b6"];
    type P = { x: number; y: number; vx: number; vy: number; life: number; max: number; c: string; r: number };
    const parts: P[] = [];
    type R = { x: number; y: number; vy: number; ty: number; c: string };
    const rockets: R[] = [];
    type C = { x: number; y: number; vy: number; vx: number; rot: number; c: string; s: number };
    const conf: C[] = [];
    const burst = (x: number, y: number) => {
      const c = cols[Math.floor(Math.random() * cols.length)];
      const n = isNewYear ? 110 : 60; const c2 = cols[Math.floor(Math.random() * cols.length)]; const ring = Math.random() < 0.4;
      for (let i = 0; i < n; i++) {
        const a = (Math.PI * 2 * i) / n, s = ring ? 4.2 : 1.5 + Math.random() * 5;
        parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0, max: 70 + Math.random() * 40, c: i % 3 === 0 ? c2 : c, r: 1.5 + Math.random() * 2 });
      }
    };
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      if (t - last < 33) return;
      last = t;
      ctx.clearRect(0, 0, w, h);
      if (t > nextBurst) {
        nextBurst = t + (isNewYear ? 450 : 1800) + Math.random() * 900;
        rockets.push({ x: w * (0.1 + Math.random() * 0.8), y: h, vy: -(9 + Math.random() * 4), ty: h * (0.12 + Math.random() * 0.3), c: theme.accent });
      }
      if (conf.length < (isNewYear ? 60 : 35)) {
        conf.push({ x: Math.random() * w, y: -10, vy: 1 + Math.random() * 2, vx: Math.random() * 2 - 1, rot: Math.random() * 6, c: cols[Math.floor(Math.random() * cols.length)], s: 5 + Math.random() * 5 });
      }
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i]; r.y += r.vy;
        ctx.globalCompositeOperation = "lighter"; const g = ctx.createLinearGradient(r.x, r.y, r.x, r.y + 40); g.addColorStop(0, "#fff"); g.addColorStop(1, "transparent"); ctx.fillStyle = g; ctx.fillRect(r.x - 1, r.y, 3, 40);
        if (r.y <= r.ty) { burst(r.x, r.y); rockets.splice(i, 1); }
      }
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i]; p.x += p.vx; p.y += p.vy; p.vy += 0.05; p.vx *= 0.985; p.life++;
        if (p.life > p.max) { parts.splice(i, 1); continue; }
        ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = (1 - p.life / p.max) * (Math.random() < 0.15 ? 1 : 0.85); ctx.fillStyle = p.c;
        ctx.shadowColor = p.c; ctx.shadowBlur = 14;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.3); ctx.fill();
      }
      ctx.shadowBlur = 0; ctx.globalCompositeOperation = "source-over";
      for (let i = conf.length - 1; i >= 0; i--) {
        const c = conf[i]; c.y += c.vy; c.x += c.vx + Math.sin(c.y / 30); c.rot += 0.1;
        if (c.y > h + 10) { conf.splice(i, 1); continue; }
        ctx.globalAlpha = 0.85; ctx.fillStyle = c.c;
        ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.rot); ctx.fillRect(-c.s / 2, -c.s / 4, c.s, c.s / 2); ctx.restore();
      }
      ctx.globalAlpha = 1;
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, [active, theme.key]);

  if (!active) return null;
  return (
    <>
      <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-1.5"
        style={{ background: `linear-gradient(90deg, ${theme.colors[0]}, ${theme.accent}, ${theme.colors[1]}, ${theme.accent}, ${theme.colors[2]})`, boxShadow: `0 0 18px 3px ${theme.glow}` }} />
      <div aria-hidden className="pointer-events-none fixed inset-0 z-[55]"
        style={{ boxShadow: `inset 0 0 40px 2px ${theme.glow}` }} />
      <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-[56] opacity-95" />
      {isNewYear && !hide && (
        <div className="pointer-events-none fixed bottom-3 right-3 z-[61] flex max-w-[260px] justify-end">
          <button onClick={() => setHide(true)} aria-label="Band karein" className="pointer-events-auto absolute -right-1 -top-1 z-10 h-6 w-6 rounded-full bg-black/80 text-xs text-white">✕</button>
          <div className="relative overflow-hidden rounded-2xl border px-3 py-2 text-center backdrop-blur-xl origin-bottom-right animate-pulse"
            style={{ borderColor: theme.accent, background: "linear-gradient(135deg, rgba(15,10,45,.85), rgba(88,28,135,.8))", boxShadow: `0 0 40px ${theme.glow}, inset 0 0 20px rgba(255,255,255,.08)` }}>
            <div className="text-[10px] font-semibold uppercase tracking-[0.4em] text-white/70">✦ Royal Banjara Studio ✦</div>
            <div className="text-2xl font-black tracking-wider sm:text-4xl"
              style={{ background: `linear-gradient(90deg, #fde047, #fff, #f472b6, #fde047)`, WebkitBackgroundClip: "text", color: "transparent" }}>
              🎆 Happy New Year 2027 🎆
            </div>
            <div className="text-[11px] text-white/80">Aapko aur aapke music ko naye saal ki dher saari shubhkamnayein 🎶</div>
          </div>
        </div>
      )}
    </>
  );
}
