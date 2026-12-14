import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, Music2, Radio, Headphones, Rewind, X } from 'lucide-react';
import functions from '@/lib/shared/kliv-functions.js';

interface Song {
  id: number;
  title: string;
  artist: string;
  cover: string | null;
  audio: string;
  streams: number;
  release?: string | null;
}

const GRADIENTS = [
  'from-purple-600 via-fuchsia-600 to-pink-500',
  'from-indigo-600 via-blue-600 to-cyan-500',
  'from-rose-600 via-red-600 to-orange-500',
  'from-emerald-600 via-teal-600 to-cyan-500',
  'from-violet-700 via-purple-600 to-fuchsia-500',
];

function fmtTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

function yearOf(release?: string | null): string {
  if (!release) return '';
  const d = new Date(release);
  return isNaN(d.getTime()) ? '' : String(d.getFullYear());
}

// Throwback song row — panel aur popup dono use karte hain
function TbSongRow({ t, active, playing, onPlay }: { t: Song & { pos: number }; active: boolean; playing: boolean; onPlay: () => void }) {
  return (
    <button
      onClick={onPlay}
      className={`w-full flex items-center gap-2.5 p-2.5 rounded-xl border text-left transition-all ${
        active ? 'bg-amber-500/15 border-amber-400/50' : 'bg-white/5 border-white/10 hover:border-amber-500/40 hover:bg-amber-500/10'
      }`}
      aria-label={`Throwback play ${t.title}`}
    >
      <span className="w-8 h-8 rounded-lg overflow-hidden bg-gradient-to-br from-amber-600 to-orange-800 flex items-center justify-center shrink-0">
        {t.cover ? (
          <img src={t.cover} alt={t.title} className="w-full h-full object-cover" />
        ) : (
          <Music2 className="w-4 h-4 text-amber-200" />
        )}
      </span>
      <span className="flex-1 min-w-0">
        <span className="block text-[13px] font-bold text-amber-100 truncate">{t.title}</span>
        <span className="block text-[10px] text-amber-500/70 truncate">
          {t.artist}{yearOf(t.release) ? ` · ${yearOf(t.release)}` : ''} · {(t.streams || 0).toLocaleString('en-IN')} plays
        </span>
      </span>
      <span className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center text-white shrink-0">
        {active && playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
      </span>
    </button>
  );
}

const RBMusicPlayer = () => {
  const [songs, setSongs] = useState<Song[]>([]);
  const [idx, setIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [cur, setCur] = useState(0);
  const [dur, setDur] = useState(0);
  const [vol, setVol] = useState(0.85);
  const [muted, setMuted] = useState(false);
  const [lastManual, setLastManual] = useState(0);
  const [tbOpen, setTbOpen] = useState(false);
  const touchX = useRef<number | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    let alive = true;
    const load = async () => {
      // ek transient network/edge fail par section gayab na ho — 3 try tak retry
      for (let attempt = 0; attempt < 3; attempt++) {
        try {
          const res = await functions.post<{ ok?: boolean; songs?: Song[] }>('public-songs', { action: 'list' });
          if (!alive) return;
          if (res && res.ok && Array.isArray(res.songs)) {
            setSongs(res.songs.slice(0, 24));
            return;
          }
        } catch { /* transient fail — chhota intezar aur phir try */ }
        if (attempt < 2) await new Promise(r => setTimeout(r, 700));
      }
    };
    setLoading(true);
    load().finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, []);

  const song = songs[idx];

  const go = useCallback((n: number, autoplay = false) => {
    if (!songs.length) return;
    const next = ((n % songs.length) + songs.length) % songs.length;
    setIdx(next);
    setLastManual(Date.now());
    if (autoplay && audioRef.current) {
      const a = audioRef.current;
      a.src = songs[next].audio;
      a.load();
      a.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    }
  }, [songs]);

  // Poster auto-slide — jab gaana baj raha ho ya user ne abhi manual nav kiya ho to ruke
  useEffect(() => {
    if (loading || songs.length < 2 || playing || Date.now() - lastManual < 12000) return;
    const t = setInterval(() => {
      setIdx((i) => (i + 1) % songs.length);
    }, 5000);
    return () => clearInterval(t);
  }, [loading, songs.length, playing, lastManual]);

  // Song change → naya gaana load (agar baj raha tha to continue)
  useEffect(() => {
    const a = audioRef.current;
    if (!a || !song) return;
    a.src = song.audio;
    a.load();
    if (playing) {
      a.play().catch(() => setPlaying(false));
    }
    setCur(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [song?.id]);

  useEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    a.volume = muted ? 0 : vol;
  }, [vol, muted]);

  const toggle = () => {
    const a = audioRef.current;
    if (!a || !song) return;
    if (playing) {
      a.pause();
      setPlaying(false);
    } else {
      a.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    }
  };

  // Mobile swipe — poster par ungli ghumao, gaana badal jayega
  const onTouchStart = (e: React.TouchEvent) => {
    touchX.current = e.touches[0]?.clientX ?? null;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchX.current == null) return;
    const dx = (e.changedTouches[0]?.clientX ?? touchX.current) - touchX.current;
    touchX.current = null;
    if (Math.abs(dx) > 45) go(idx + (dx < 0 ? 1 : -1));
  };

  // 💿 Throwback Thursday — sabse purane (ya sabse kam stream wale) gaane
  const throwbacks = useMemo(() => {
    if (!songs.length) return [] as Array<Song & { pos: number }>;
    const indexed = songs.map((s, i) => ({ ...s, pos: i }));
    const withDates = indexed.filter((s) => s.release && !isNaN(Date.parse(s.release as string)));
    if (withDates.length >= 3) {
      return [...withDates].sort((a, b) => Date.parse(a.release as string) - Date.parse(b.release as string)).slice(0, 5);
    }
    return [...indexed].sort((a, b) => a.streams - b.streams).slice(0, 5);
  }, [songs]);
  const isThursday = new Date().getDay() === 4;

  if (loading || !songs.length || !song) return null;

  const grad = GRADIENTS[idx % GRADIENTS.length];

  return (
    <section className="relative py-16 px-4 bg-gradient-to-b from-[#0d0618] via-[#12081f] to-[#0d0618] overflow-hidden" data-testid="song-posters-section">
      {/* glow */}
      <div className="absolute -top-24 left-1/4 w-96 h-96 bg-fuchsia-600/20 rounded-full blur-3xl" />
      <div className="absolute -bottom-24 right-1/4 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl" />

      <div className="relative max-w-6xl mx-auto">
        <div className="text-center mb-10">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r from-purple-500/20 to-fuchsia-500/20 border border-fuchsia-500/40 text-fuchsia-300 text-xs font-semibold tracking-widest uppercase">
            <Radio className="w-3.5 h-3.5" /> Slide & Play
          </span>
          <h2 className="mt-4 text-3xl md:text-5xl font-black bg-gradient-to-r from-white via-fuchsia-200 to-purple-300 bg-clip-text text-transparent">
            🎧 Song Posters — Dekho & Suno
          </h2>
          <p className="mt-2 text-gray-400 text-sm md:text-base">
            Poster slide hota hai — play dabao aur gaana wahi bajta hai, poori playlist ke saath
            <span className="block sm:hidden text-fuchsia-300/80 text-xs mt-1">📱 Mobile par poster par ungli swipe karke gaana badlo</span>
          </p>
        </div>

        <div className="grid gap-6 items-start md:grid-cols-[minmax(0,340px)_1fr] xl:grid-cols-[minmax(0,320px)_minmax(0,1fr)_minmax(0,300px)]">
          {/* Poster — swipe-able */}
          <div className="relative mx-auto w-full max-w-[340px]" style={{ touchAction: 'pan-y' }}>
            <div
              className={`relative aspect-square rounded-3xl overflow-hidden border-2 border-fuchsia-500/40 shadow-2xl shadow-fuchsia-900/40 bg-gradient-to-br ${grad} transition-transform duration-500 select-none`}
              onTouchStart={onTouchStart}
              onTouchEnd={onTouchEnd}
            >
              {song.cover ? (
                <img src={song.cover} alt={song.title} className="w-full h-full object-cover pointer-events-none" draggable={false} />
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-white/90">
                  <Music2 className="w-16 h-16 mb-3 opacity-80" />
                  <p className="px-6 text-center font-bold text-lg drop-shadow">{song.title}</p>
                </div>
              )}
              {/* vinyl peek */}
              <div className={`absolute -right-10 top-1/2 -translate-y-1/2 w-40 h-40 rounded-full bg-zinc-900 border-4 border-zinc-800 shadow-xl hidden md:flex items-center justify-center ${playing ? 'animate-spin' : ''}`} style={{ animationDuration: '4s' }}>
                <div className="w-14 h-14 rounded-full bg-gradient-to-br from-fuchsia-500 to-purple-600 flex items-center justify-center">
                  <div className="w-3 h-3 rounded-full bg-zinc-900" />
                </div>
              </div>
              {playing && (
                <div className="absolute bottom-3 left-3 flex items-end gap-1">
                  {[0, 1, 2, 3].map((b) => (
                    <span key={b} className="w-1.5 rounded-full bg-fuchsia-300 animate-pulse" style={{ height: 8 + b * 4, animationDelay: `${b * 120}ms` }} />
                  ))}
                </div>
              )}
              {/* swipe arrows — sirf mobile */}
              <div className="sm:hidden absolute top-1/2 -translate-y-1/2 left-2 text-white/50 text-lg">‹</div>
              <div className="sm:hidden absolute top-1/2 -translate-y-1/2 right-2 text-white/50 text-lg">›</div>
            </div>
            <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-black/80 border border-fuchsia-500/40 text-[11px] text-fuchsia-200 whitespace-nowrap">
              {idx + 1} / {songs.length} · {song.streams.toLocaleString('en-IN')} plays
            </div>
            {/* dots — mobile quick jump */}
            <div className="mt-6 flex items-center justify-center gap-1.5 sm:hidden">
              {songs.slice(0, 12).map((s, i) => (
                <button
                  key={s.id}
                  onClick={() => go(i)}
                  aria-label={`Poster ${i + 1}`}
                  className={`h-1.5 rounded-full transition-all ${i === idx ? 'w-5 bg-fuchsia-400' : 'w-1.5 bg-white/25'}`}
                />
              ))}
            </div>
          </div>

          {/* Player */}
          <div className="rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl p-5 sm:p-6 md:p-8">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="text-[11px] uppercase tracking-[0.25em] text-fuchsia-300/80">{playing ? 'Now Playing' : 'Up Next'}</p>
                <h3 className="mt-1 text-xl sm:text-2xl md:text-3xl font-bold text-white truncate" data-testid="now-song-title">{song.title}</h3>
                <p className="text-gray-400 truncate">{song.artist}</p>
              </div>
              <Headphones className="w-8 h-8 text-fuchsia-400/60 shrink-0" />
            </div>

            {/* progress */}
            <div className="mt-6 flex items-center gap-3 text-xs text-gray-400">
              <span>{fmtTime(cur)}</span>
              <input
                type="range"
                min={0}
                max={dur || 1}
                step={0.5}
                value={cur}
                onChange={(e) => {
                  const a = audioRef.current;
                  const v = Number(e.target.value);
                  if (a && Number.isFinite(v)) { a.currentTime = v; setCur(v); }
                }}
                className="flex-1 h-1.5 rounded-full appearance-none bg-white/15 accent-fuchsia-400 cursor-pointer"
                aria-label="Seek"
              />
              <span>{fmtTime(dur)}</span>
            </div>

            {/* controls */}
            <div className="mt-5 flex items-center justify-center gap-6">
              <button onClick={() => go(idx - 1)} className="w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition" aria-label="Previous song">
                <SkipBack className="w-5 h-5" />
              </button>
              <button
                onClick={toggle}
                className="w-16 h-16 rounded-full bg-gradient-to-br from-fuchsia-500 to-purple-600 hover:scale-105 active:scale-95 transition shadow-lg shadow-fuchsia-900/50 flex items-center justify-center text-white"
                aria-label={playing ? 'Pause' : 'Play'}
                data-testid="play-btn"
              >
                {playing ? <Pause className="w-7 h-7" /> : <Play className="w-7 h-7 ml-0.5" />}
              </button>
              <button onClick={() => go(idx + 1)} className="w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition" aria-label="Next song">
                <SkipForward className="w-5 h-5" />
              </button>
            </div>

            {/* volume */}
            <div className="mt-5 flex items-center gap-3 justify-end">
              <button onClick={() => setMuted((m) => !m)} className="text-gray-400 hover:text-white" aria-label="Mute">
                {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={muted ? 0 : vol}
                onChange={(e) => { setVol(Number(e.target.value)); setMuted(false); }}
                className="w-24 h-1 rounded-full appearance-none bg-white/15 accent-fuchsia-400 cursor-pointer"
                aria-label="Volume"
              />
            </div>

            {/* poster thumbnails */}
            <div className="mt-6 pt-5 border-t border-white/10">
              <div className="flex gap-3 overflow-x-auto pb-2" style={{ scrollbarWidth: 'thin' }}>
                {songs.map((s, i) => (
                  <button
                    key={s.id}
                    onClick={() => go(i)}
                    className={`relative shrink-0 w-14 h-14 rounded-xl overflow-hidden border-2 transition-all ${i === idx ? 'border-fuchsia-400 scale-105' : 'border-white/10 opacity-60 hover:opacity-100'}`}
                    aria-label={`Play ${s.title}`}
                    title={`${s.title} — ${s.artist}`}
                  >
                    {s.cover ? (
                      <img src={s.cover} alt={s.title} className="w-full h-full object-cover" />
                    ) : (
                      <span className={`w-full h-full flex items-center justify-center bg-gradient-to-br ${GRADIENTS[i % GRADIENTS.length]}`}><Music2 className="w-5 h-5 text-white/80" /></span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 💿 Throwback Thursday Music — right side panel */}
          {throwbacks.length > 0 && (
            <div
              className="rounded-3xl border border-amber-700/50 bg-gradient-to-b from-[#2a1608] via-[#1f1105] to-[#160c03] p-5 md:col-span-2 xl:col-span-1"
              data-testid="throwback-panel"
            >
              <div className="flex items-center gap-2 flex-wrap">
                <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-500 to-orange-700 flex items-center justify-center shadow-lg shadow-amber-900/40">
                  <Rewind className="w-5 h-5 text-white" />
                </span>
                <div className="min-w-0">
                  <h3 className="text-base font-black text-amber-200 leading-tight">💿 Throwback Thursday</h3>
                  <p className="text-[11px] text-amber-500/80">Purane superhit gaane — right side special</p>
                </div>
                {isThursday && (
                  <span className="ml-auto text-[9px] font-black bg-gradient-to-r from-amber-500 to-orange-600 text-white px-2 py-0.5 rounded-full animate-pulse">TODAY 🔥</span>
                )}
              </div>

              <div className="mt-4 space-y-2">
                {throwbacks.map((t) => (
                  <TbSongRow key={t.id} t={t} active={t.pos === idx} playing={playing} onPlay={() => go(t.pos, true)} />
                ))}
              </div>
              <p className="mt-3 text-center text-[10px] text-amber-600/70">📼 Har Thursday purane gaane yaad dilane ke liye</p>
            </div>
          )}
        </div>
      </div>

      {/* 💿 Throwback Thursday — right-side floating popup */}
      {throwbacks.length > 0 && !tbOpen && (
        <button
          onClick={() => setTbOpen(true)}
          data-testid="throwback-open-btn"
          aria-label="Throwback Thursday music popup kholo"
          className="fixed right-0 top-1/2 -translate-y-1/2 z-40 rounded-l-2xl rounded-r-none border border-r-0 border-amber-500/60 bg-gradient-to-b from-amber-500 via-orange-600 to-amber-800 px-2 py-4 text-white shadow-xl shadow-amber-900/50 hover:scale-105 active:scale-95 transition-transform"
        >
          <span className="flex flex-col items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.2em] [writing-mode:vertical-rl]">
            <Rewind className="w-3.5 h-3.5 [writing-mode:horizontal-tb]" />
            {isThursday ? 'TODAY 💿' : 'THROWBACK'}
          </span>
        </button>
      )}

      {tbOpen && throwbacks.length > 0 && (
        <div
          className="fixed right-3 sm:right-5 top-1/2 -translate-y-1/2 z-40 w-[calc(100vw-1.5rem)] max-w-[300px] rounded-3xl border border-amber-600/60 bg-gradient-to-b from-[#2a1608] via-[#1f1105] to-[#160c03] p-4 shadow-2xl shadow-black/70"
          data-testid="throwback-popup"
        >
          <div className="flex items-center gap-2">
            <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-500 to-orange-700 flex items-center justify-center shadow-lg shadow-amber-900/40 shrink-0">
              <Rewind className="w-5 h-5 text-white" />
            </span>
            <div className="min-w-0 flex-1">
              <h3 className="text-base font-black text-amber-200 leading-tight">💿 Throwback Thursday</h3>
              <p className="text-[11px] text-amber-500/80">Purane superhit gaane</p>
            </div>
            {isThursday && (
              <span className="text-[9px] font-black bg-gradient-to-r from-amber-500 to-orange-600 text-white px-2 py-0.5 rounded-full animate-pulse shrink-0">TODAY 🔥</span>
            )}
            <button onClick={() => setTbOpen(false)} aria-label="Throwback popup band karo" data-testid="throwback-close" className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-amber-200 flex items-center justify-center shrink-0">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="mt-3 space-y-2 max-h-[55vh] overflow-y-auto">
            {throwbacks.map((t) => (
              <TbSongRow key={t.id} t={t} active={t.pos === idx} playing={playing} onPlay={() => go(t.pos, true)} />
            ))}
          </div>
          <p className="mt-3 text-center text-[10px] text-amber-600/70">📼 Har Thursday purane gaane yaad dilane ke liye</p>
        </div>
      )}

      <audio
        ref={audioRef}
        preload="metadata"
        onTimeUpdate={(e) => setCur((e.target as HTMLAudioElement).currentTime)}
        onLoadedMetadata={(e) => setDur((e.target as HTMLAudioElement).duration)}
        onEnded={() => { if (songs.length > 1) { setIdx((i) => (i + 1) % songs.length); } else { setPlaying(false); } }}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => setPlaying(false)}
      />
    </section>
  );
};

export default RBMusicPlayer;