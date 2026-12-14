// @ts-nocheck
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { X, Volume2 } from 'lucide-react';
import db from '@/lib/shared/kliv-database.js';
import { parseWelcomeAds, speakWelcome, stopWelcomeVoice, WELCOME_SHOW_MS, WELCOME_AD_MS, type WelcomeAd } from '@/lib/welcome';

const WELCOME_KEY = 'rbs_welcome';

interface WelcomeFlag {
  type: 'artist' | 'label';
  name: string;
  at: number;
}

const SERVICES = [
  '🎵 Music Distribution (150+ DSPs)', '💰 Royalty Payouts', '📺 OAC Official Channel',
  '📊 Revenue Reports', '🎬 Video Distribution', '© Copyright Protection', '🎧 Smart Links',
];

/**
 * WELCOME SPLASH v2 (30s) — login ke baad cinematic full-screen welcome:
 * golden particles, rotating logo ring, shine-effect title, voice replay
 * button, rotating loading ads, services marquee, equalizer aur countdown.
 */
const WelcomeSplash = () => {
  const [flag, setFlag] = useState<WelcomeFlag | null>(null);
  const [ads, setAds] = useState<WelcomeAd[]>([]);
  const [adIdx, setAdIdx] = useState(0);
  const [leftSec, setLeftSec] = useState(Math.round(WELCOME_SHOW_MS / 1000));

  // flag + ads load
  useEffect(() => {
    let wf: WelcomeFlag | null = null;
    try {
      const raw = sessionStorage.getItem(WELCOME_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as WelcomeFlag;
        if (parsed && parsed.at && Date.now() - parsed.at < 20000) wf = parsed;
        sessionStorage.removeItem(WELCOME_KEY);
      }
    } catch {
      wf = null;
    }
    if (!wf) return;
    setFlag(wf);
    db.query('site_settings', {})
      .then((rows) => {
        const list = (rows || []) as Array<{ config_key?: string; config_value?: string | null }>;
        const row = list.find((r) => r.config_key === 'welcome_ads');
        setAds(parseWelcomeAds(row?.config_value));
      })
      .catch(() => setAds(parseWelcomeAds(null)));
  }, []);

  // voice + auto close + ad rotation + countdown
  useEffect(() => {
    if (!flag) return;
    speakWelcome(flag.name, flag.type === 'label');
    const start = Date.now();
    const closeT = window.setTimeout(() => setFlag(null), WELCOME_SHOW_MS);
    const adT = window.setInterval(() => setAdIdx((i) => i + 1), WELCOME_AD_MS);
    const secT = window.setInterval(() => {
      const left = Math.max(0, Math.ceil((WELCOME_SHOW_MS - (Date.now() - start)) / 1000));
      setLeftSec(left);
    }, 500);
    return () => {
      window.clearTimeout(closeT);
      window.clearInterval(adT);
      window.clearInterval(secT);
      stopWelcomeVoice();
    };
  }, [flag]);

  if (!flag) return null;

  const isLabel = flag.type === 'label';
  const ad = ads.length ? ads[adIdx % ads.length] : null;
  const adNo = ads.length ? (adIdx % ads.length) + 1 : 0;

  return (
    <div
      data-testid="welcome-splash"
      className="fixed inset-0 z-[95] flex items-center justify-center bg-gradient-to-br from-[#0a0418] via-[#1b0b3b] to-[#3b0f54] overflow-hidden"
      role="dialog"
      aria-label="Welcome to Royal Banjara Studio"
    >
      {/* ---- cinematic background ---- */}
      <div className="absolute inset-0" style={{ animation: 'rbsAurora 12s ease-in-out infinite alternate' }} />
      <div className="absolute top-1/4 left-1/4 w-80 h-80 bg-purple-500/30 rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-pink-500/25 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '800ms' }} />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-orange-500/10 rounded-full blur-3xl" />

      {/* stage light beams */}
      <div className="absolute -top-40 left-1/4 w-72 h-[150%] bg-gradient-to-b from-purple-400/15 via-purple-400/5 to-transparent rotate-12 blur-2xl" style={{ animation: 'rbsBeam 6s ease-in-out infinite alternate' }} />
      <div className="absolute -top-40 right-1/4 w-72 h-[150%] bg-gradient-to-b from-gold-400/15 via-amber-400/5 to-transparent -rotate-12 blur-2xl" style={{ animation: 'rbsBeam 7s ease-in-out infinite alternate-reverse' }} />

      <style>{`
        @keyframes rbsAurora { 0% { background: radial-gradient(60% 40% at 30% 20%, rgba(147,51,234,0.12), transparent); } 100% { background: radial-gradient(60% 40% at 70% 80%, rgba(236,72,153,0.14), transparent); } }
        @keyframes rbsBeam { from { opacity: 0.5; transform: rotate(10deg); } to { opacity: 1; transform: rotate(16deg); } }
        @keyframes rbsNote { 0% { transform: translateY(0) rotate(0deg); opacity: 0; } 10% { opacity: 0.8; } 90% { opacity: 0.4; } 100% { transform: translateY(-120px) rotate(20deg); opacity: 0; } }
        @keyframes rbsEq { 0%,100% { height: 12%; } 50% { height: 92%; } }
        @keyframes rbsRing { from { stroke-dashoffset: 0; } to { stroke-dashoffset: 264; } }
        @keyframes rbsGold { 0% { transform: translateY(0) scale(1); opacity: 0; } 15% { opacity: 0.9; } 85% { opacity: 0.5; } 100% { transform: translateY(-90px) scale(0.4); opacity: 0; } }
        @keyframes rbsShine { 0% { background-position: -200% center; } 100% { background-position: 200% center; } }
        @keyframes rbsSpinSlow { to { transform: rotate(360deg); } }
        @keyframes rbsMarquee { from { transform: translateX(0); } to { transform: translateX(-50%); } }
        @keyframes rbsPopupIn2 { from { transform: scale(0.7); opacity: 0; } to { transform: scale(1); opacity: 1; } }
        @keyframes rbsSplashBar { from { width: 3%; } to { width: 100%; } }
      `}</style>

      {/* golden particles — ubhar ke upar */}
      {Array.from({ length: 14 }).map((_, i) => (
        <span key={i} className="absolute rounded-full pointer-events-none select-none"
          style={{
            left: `${(i * 7 + 5) % 96}%`,
            bottom: `${(i % 5) * 12}%`,
            width: `${4 + (i % 3) * 3}px`,
            height: `${4 + (i % 3) * 3}px`,
            background: i % 2 ? '#f5d97a' : '#c084fc',
            boxShadow: `0 0 10px ${i % 2 ? '#f5d97a' : '#c084fc'}`,
            animation: `rbsGold ${4 + (i % 4)}s ease-out ${i * 0.5}s infinite`,
          }} />
      ))}

      {/* floating music notes */}
      {['🎵', '🎶', '🎤', '🎧', '🎵', '🎶'].map((n, i) => (
        <span key={i} className="absolute text-2xl select-none pointer-events-none"
          style={{
            left: `${12 + i * 14}%`,
            bottom: `${10 + (i % 3) * 8}%`,
            animation: `rbsNote ${5 + (i % 4)}s ease-in-out ${i * 0.9}s infinite`,
          }}>
          {n}
        </span>
      ))}

      <button
        onClick={() => setFlag(null)}
        aria-label="Skip welcome"
        className="absolute top-4 right-4 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-semibold transition z-20"
      >
        Skip ✕
      </button>

      {/* countdown ring — top left */}
      <div className="absolute top-4 left-4 w-16 h-16 z-20" data-testid="welcome-countdown">
        <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
          <circle cx="50" cy="50" r="42" fill="rgba(0,0,0,0.35)" stroke="rgba(255,255,255,0.15)" strokeWidth="8" />
          <circle cx="50" cy="50" r="42" fill="none" stroke="url(#rbsRingGrad)" strokeWidth="8" strokeLinecap="round"
            strokeDasharray="264" style={{ animation: `rbsRing ${WELCOME_SHOW_MS}ms linear forwards` }} />
          <defs>
            <linearGradient id="rbsRingGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#c084fc" /><stop offset="100%" stopColor="#fb923c" />
            </linearGradient>
          </defs>
        </svg>
        <span className="absolute inset-0 flex items-center justify-center text-sm font-black text-white">{leftSec}s</span>
      </div>

      <div className="relative text-center px-6 max-w-lg w-full z-10">
        {/* Animated logo — rotating conic ring + glow */}
        <div className="relative mx-auto w-40 h-40 mb-5">
          <div className="absolute -inset-4 rounded-full opacity-80"
            style={{ background: 'conic-gradient(from 0deg, #c084fc, #f5d97a, #fb7185, #c084fc)', animation: 'rbsSpinSlow 8s linear infinite', filter: 'blur(10px)' }} />
          <div className="absolute -inset-2 rounded-full border-2 border-amber-300/40 animate-ping" style={{ animationDuration: '2s' }} />
          <div className="absolute inset-0 rounded-full bg-[#12081f]" />
          <img
            src="/content/brand/rb-logo.png"
            alt="Royal Banjara Studio"
            className="relative w-40 h-40 object-contain drop-shadow-[0_0_25px_rgba(245,217,122,0.45)]"
          />
        </div>

        <h1
          data-testid="welcome-splash-title"
          className="font-display text-2xl sm:text-3xl font-black tracking-wide text-white drop-shadow-[0_2px_12px_rgba(192,132,252,0.35)]"
        >
          ROYAL BANJARA STUDIO
        </h1>
        <p className="mt-1 text-[10px] uppercase tracking-[0.4em] text-purple-300/70">Music Distribution Company</p>

        <h2 className="mt-5 text-2xl sm:text-3xl font-bold text-white">
          Welcome back{flag.name ? `, ${flag.name}` : ''}! 🎉
        </h2>
        <div className="mt-2.5 flex items-center justify-center gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-purple-500/20 border border-purple-400/40 text-purple-200">
            {isLabel ? '🏢 Record Label Account' : '🎤 Artist Account'}
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-green-500/15 border border-green-400/40 text-green-300">
            <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" /> Dashboard Loading…
          </span>
          <button
            onClick={() => speakWelcome(flag.name, flag.type === 'label')}
            data-testid="welcome-voice-replay"
            aria-label="Voice welcome dobara sunein"
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/15 border border-amber-400/40 text-amber-300 hover:bg-amber-500/25 transition"
          >
            <Volume2 className="w-3 h-3" /> Voice 🔊
          </button>
        </div>

        {/* Loading ad carousel */}
        {ad && (
          <div className="mt-7 mx-auto max-w-sm" data-testid="welcome-ad-card">
            <div className="rounded-2xl border border-white/15 bg-white/5 backdrop-blur-xl overflow-hidden shadow-2xl">
              <div className="px-4 py-2 flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.25em] text-amber-300/90 bg-amber-500/10 border-b border-white/10">
                <span>✦ Sponsored · Loading Ad</span>
                {ads.length > 1 && <span className="text-gray-400">{adNo}/{ads.length}</span>}
              </div>
              <div className="p-5 flex items-center gap-4 text-left" key={adIdx}>
                <span className="w-14 h-14 shrink-0 rounded-2xl bg-gradient-to-br from-purple-500/30 to-pink-500/30 border border-white/15 flex items-center justify-center text-3xl"
                  style={{ animation: 'rbsPopupIn2 400ms ease' }}>
                  {ad.emoji}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-white truncate">{ad.title}</p>
                  <p className="text-xs text-gray-300 line-clamp-2 mt-0.5">{ad.subtitle}</p>
                </div>
                {ad.url && (
                  <Link
                    to={ad.url}
                    onClick={() => setFlag(null)}
                    className="shrink-0 px-3.5 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:from-purple-700 hover:to-pink-700 transition"
                  >
                    Open →
                  </Link>
                )}
              </div>
            </div>
            {/* dots */}
            {ads.length > 1 && (
              <div className="flex items-center justify-center gap-1.5 mt-2.5">
                {ads.map((_, i) => (
                  <span key={i} className={`h-1.5 rounded-full transition-all ${i === adNo - 1 ? 'w-5 bg-gradient-to-r from-purple-400 to-pink-400' : 'w-1.5 bg-white/25'}`} />
                ))}
              </div>
            )}
          </div>
        )}

        {/* progress bar */}
        <div className="mt-6 mx-auto max-w-sm h-2 rounded-full bg-white/10 overflow-hidden border border-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-purple-400 via-pink-400 to-orange-300"
            style={{ animation: `rbsSplashBar ${WELCOME_SHOW_MS}ms linear forwards` }}
          />
        </div>
        <p className="mt-2 text-[11px] text-gray-400">30 second ka welcome chal raha hai 🔊 — skip karne ke liye upar button dabayein</p>
      </div>

      {/* services marquee — upar se equalizer */}
      <div className="absolute bottom-24 inset-x-0 overflow-hidden pointer-events-none">
        <div className="flex gap-8 whitespace-nowrap w-max" style={{ animation: 'rbsMarquee 22s linear infinite' }}>
          {[...SERVICES, ...SERVICES].map((s, i) => (
            <span key={i} className="text-[11px] font-semibold text-purple-200/60 tracking-wide">{s}</span>
          ))}
        </div>
      </div>

      {/* music equalizer — bottom */}
      <div className="absolute bottom-0 inset-x-0 flex items-end justify-center gap-1.5 pb-5 h-24 pointer-events-none">
        {Array.from({ length: 28 }).map((_, i) => (
          <span key={i}
            className="w-1.5 rounded-t-full bg-gradient-to-t from-purple-500 via-pink-400 to-orange-300"
            style={{ animation: `rbsEq ${0.7 + (i % 5) * 0.16}s ease-in-out ${i * 0.05}s infinite alternate`, height: '40%' }}
          />
        ))}
      </div>
    </div>
  );
};

export default WelcomeSplash;
