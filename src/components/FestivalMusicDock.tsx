import { useEffect, useRef, useState } from 'react';
import { Play, Pause, X, Music2, Headphones } from 'lucide-react';
import functions from '@/lib/shared/kliv-functions.js';
import { findFestival, useFestival } from '@/lib/festival';

interface Song {
  id: number;
  title: string;
  artist: string;
  cover: string | null;
  audio: string;
  streams: number;
}

/**
 * FESTIVAL MUSIC DOCK — festival theme ON hone par har page par ek floating
 * music button dikhta hai. Kholne par studio ke LIVE songs ki themed playlist
 * milti hai — kisi bhi song par play dabao aur gaana bajne lagega.
 * Mobile + desktop dono par visible rehta hai.
 */
const FestivalMusicDock = () => {
  const f = useFestival();
  const [open, setOpen] = useState(false);
  const [songs, setSongs] = useState<Song[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // festival chalu hote hi songs list load (ek hi baar)
  useEffect(() => {
    if (!f.enabled || !f.name || loaded) return;
    let alive = true;
    (async () => {
      try {
        const res = await functions.post<{ ok?: boolean; songs?: Song[] }>('public-songs', { action: 'list' });
        if (alive && res?.ok && Array.isArray(res.songs)) setSongs(res.songs.slice(0, 20));
      } catch { /* koi song nahi — dock list khaali dikhega */ }
      finally { if (alive) setLoaded(true); }
    })();
    return () => { alive = false; };
  }, [f.enabled, f.name, loaded]);

  if (!f.enabled || !f.name) return null;

  const theme = findFestival(f.name);
  const [c1, c2, c3] = theme.colors;
  const cur = songs[idx];

  const play = (i: number) => {
    const a = audioRef.current;
    if (!a || !songs[i]) return;
    if (i === idx) {
      if (playing) {
        a.pause();
      } else {
        a.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
      }
      return;
    }
    setIdx(i);
    a.src = songs[i].audio;
    a.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
  };

  const next = () => {
    if (songs.length > 1) {
      const n = (idx + 1) % songs.length;
      setIdx(n);
      const a = audioRef.current;
      if (a) {
        a.src = songs[n].audio;
        a.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
      }
    } else {
      setPlaying(false);
    }
  };

  return (
    <>
      {/* Floating button — mobile + desktop dono par */}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          data-testid="festival-music-dock"
          aria-label={`${f.name} music playlist kholo`}
          className="fixed bottom-4 right-4 z-40 w-14 h-14 rounded-full flex items-center justify-center text-2xl shadow-2xl hover:scale-105 active:scale-95 transition-transform border-2"
          style={{ background: `linear-gradient(135deg, ${c1}, ${c2} 60%, ${c3})`, borderColor: theme.accent, boxShadow: `0 10px 30px ${theme.glow}` }}
        >
          <span className={playing ? 'animate-pulse' : ''}>{theme.emoji}</span>
          <span
            className="absolute -top-1 -right-1 w-4 h-4 rounded-full flex items-center justify-center text-white"
            style={{ background: c2 }}
          >
            <Headphones className="w-2.5 h-2.5" />
          </span>
        </button>
      )}

      {/* Playlist panel */}
      {open && (
        <div
          data-testid="festival-music-panel"
          className="fixed bottom-4 right-4 z-40 w-[min(92vw,360px)] max-h-[70vh] flex flex-col rounded-2xl overflow-hidden border shadow-2xl bg-[#0e0819]/95 backdrop-blur-xl"
          style={{ borderColor: theme.accent, boxShadow: `0 18px 50px ${theme.glow}` }}
        >
          {/* header */}
          <div
            className="p-3.5 flex items-center justify-between gap-2 relative overflow-hidden"
            style={{ background: `linear-gradient(120deg, ${c1}, ${c2} 55%, ${c3})` }}
          >
            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-[0.2em] text-white/80 font-semibold">Royal Banjara Studio</p>
              <h3 className="text-white font-bold text-base truncate">
                {theme.emoji} {f.name} Music
              </h3>
              <p className="text-white/80 text-[11px]">{songs.length} gaane · click karke suniye 🎶</p>
            </div>
            <button
              onClick={() => setOpen(false)}
              aria-label="Playlist band karo"
              className="p-1.5 rounded-lg bg-black/25 hover:bg-black/40 text-white transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* now playing mini bar */}
          {cur && (
            <div className="px-3.5 py-2.5 border-b border-white/10 bg-white/5">
              <div className="flex items-center gap-2">
                <div className="flex items-end gap-0.5 h-4">
                  {[0, 1, 2].map((b) => (
                    <span
                      key={b}
                      className={`w-1 rounded-full ${playing ? 'animate-pulse' : ''}`}
                      style={{ height: 6 + b * 4, background: theme.accent, animationDelay: `${b * 140}ms` }}
                    />
                  ))}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-white truncate">{cur.title}</p>
                  <p className="text-[10px] text-gray-400 truncate">
                    {playing ? 'Now Playing' : 'Paused'} · {cur.artist}
                  </p>
                </div>
                <button
                  onClick={() => play(idx)}
                  aria-label={playing ? 'Pause' : 'Play'}
                  data-testid="festival-dock-play"
                  className="w-9 h-9 rounded-full flex items-center justify-center text-white shadow-lg"
                  style={{ background: `linear-gradient(135deg, ${c1}, ${c2})` }}
                >
                  {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
                </button>
              </div>
            </div>
          )}

          {/* song list */}
          <div className="flex-1 overflow-y-auto p-2" style={{ scrollbarWidth: 'thin' }}>
            {!loaded ? (
              <p className="text-center text-gray-400 text-xs py-6">Playlist load ho rahi hai…</p>
            ) : songs.length === 0 ? (
              <p className="text-center text-gray-400 text-xs py-6">
                Abhi koi live song available nahi hai —{theme.emoji} mood ke liye jaldi aa jayenge!
              </p>
            ) : (
              songs.map((s, i) => (
                <button
                  key={s.id}
                  onClick={() => play(i)}
                  data-testid={`festival-dock-song-${i}`}
                  className={`w-full flex items-center gap-2.5 p-2 rounded-xl text-left transition-all ${
                    i === idx ? 'bg-white/10' : 'hover:bg-white/5'
                  }`}
                  style={i === idx ? { boxShadow: `inset 0 0 0 1.5px ${theme.accent}` } : undefined}
                >
                  <span className="relative w-10 h-10 rounded-lg overflow-hidden shrink-0" style={{ background: `linear-gradient(135deg, ${c1}, ${c3})` }}>
                    {s.cover ? (
                      <img src={s.cover} alt={s.title} className="w-full h-full object-cover" />
                    ) : (
                      <span className="w-full h-full flex items-center justify-center text-white/90"><Music2 className="w-4 h-4" /></span>
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={`block text-[13px] font-semibold truncate ${i === idx ? 'text-white' : 'text-gray-200'}`}>{s.title}</span>
                    <span className="block text-[10px] text-gray-500 truncate">{s.artist} · {s.streams.toLocaleString('en-IN')} plays</span>
                  </span>
                  <span
                    className="w-8 h-8 rounded-full flex items-center justify-center text-white shrink-0"
                    style={{ background: i === idx && playing ? c2 : 'rgba(255,255,255,0.12)' }}
                  >
                    {i === idx && playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
                  </span>
                </button>
              ))
            )}
          </div>
        </div>
      )}

      <audio
        ref={audioRef}
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={next}
        onError={() => setPlaying(false)}
      />
    </>
  );
};

export default FestivalMusicDock;
