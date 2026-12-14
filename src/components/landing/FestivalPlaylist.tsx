// @ts-nocheck
import { useEffect, useRef, useState } from 'react';
import { Play, Pause, SkipBack, SkipForward, Music2, Loader2, Shuffle, ListMusic, RefreshCw } from 'lucide-react';
import functions from '@/lib/shared/kliv-functions.js';
import { findFestival, useFestival } from '@/lib/festival';
import { dedupeSongs, festivalMood, festivalPlaylistKey, fmtSongTime, type FestSong } from '@/lib/festivalPlaylist';

/**
 * FESTIVAL PLAYLIST — jo festival theme chal raha hai, us se related asli
 * Bollywood songs ki poori playlist home page par. Sab gaane ek player me
 * chalte hain: play-all, auto-advance, shuffle — sab kuch.
 * (Songs server se real iTunes catalogue se aate hain — official previews.)
 */
const FestivalPlaylist = () => {
  const f = useFestival();
  const [songs, setSongs] = useState<FestSong[]>([]);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const loadedFor = useRef<string>('');

  useEffect(() => {
    if (!f.enabled || !f.name || loadedFor.current === f.name) return;
    loadedFor.current = f.name;
    const load = async (refresh = false) => {
      setLoading(true);
      setFailed(false);
      try {
        const res = await functions.post<{ ok?: boolean; songs?: FestSong[] }>('festival-playlist', {
          festival: f.name,
          key: festivalPlaylistKey(findFestival(f.name).key || f.name),
          refresh,
        });
        const list = dedupeSongs((res?.songs || []) as FestSong[]);
        if (list.length) setSongs(list);
        else setFailed(true);
      } catch {
        setFailed(true);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [f.enabled, f.name]);

  if (!f.enabled || !f.name) return null;
  const theme = findFestival(f.name);
  const [c1, c2, c3] = theme.colors;
  const cur = songs[idx];

  const playIdx = (i: number) => {
    const a = audioRef.current;
    if (!a || !songs[i]) return;
    setIdx(i);
    a.src = songs[i].preview;
    a.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
  };

  const toggle = () => {
    const a = audioRef.current;
    if (!a || !cur) return;
    if (playing) {
      a.pause();
      setPlaying(false);
    } else {
      a.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    }
  };

  const next = (auto = false) => {
    if (!songs.length) return;
    const n = shuffle
      ? Math.floor(Math.random() * songs.length)
      : (idx + 1) % songs.length;
    if (auto && !shuffle && idx === songs.length - 1) {
      setPlaying(false);
      return;
    }
    playIdx(n);
  };

  const prev = () => songs.length > 1 && playIdx((idx - 1 + songs.length) % songs.length);

  return (
    <section data-testid="festival-playlist" className="relative py-10 px-3">
      <div
        className="max-w-6xl mx-auto rounded-3xl border overflow-hidden shadow-2xl"
        style={{ borderColor: `${theme.accent}55`, boxShadow: `0 20px 60px ${theme.glow}` }}
      >
        {/* header band */}
        <div
          className="relative px-5 sm:px-8 py-6 sm:py-7 overflow-hidden"
          style={{ background: `linear-gradient(120deg, ${c1}, ${c2} 55%, ${c3})` }}
        >
          <div className="absolute -top-10 -left-10 w-44 h-44 bg-white/15 rounded-full blur-2xl" />
          <div className="absolute -bottom-14 right-10 w-52 h-52 bg-black/20 rounded-full blur-2xl" />
          <div className="relative flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-[10px] uppercase tracking-[0.3em] text-white/85 font-bold">Royal Banjara Studio presents</p>
              <h2 data-testid="festival-playlist-title" className="text-2xl sm:text-3xl font-black text-white drop-shadow-lg mt-1">
                {theme.emoji} {f.name} Bollywood Mix
              </h2>
              <p className="text-white/85 text-sm mt-1">{festivalMood(f.name)} · {songs.length} gaane ka full playlist</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShuffle((s) => !s)}
                aria-label="Shuffle"
                className={`px-3.5 py-2.5 rounded-xl border text-sm font-bold transition ${shuffle ? 'bg-white text-gray-900 border-white' : 'bg-black/25 text-white border-white/30 hover:bg-black/40'}`}
              >
                <Shuffle className="w-4 h-4 inline mr-1.5" /> Shuffle
              </button>
              <button
                data-testid="festival-playlist-play"
                onClick={() => (songs.length ? playIdx(0) : undefined)}
                className="px-5 py-2.5 rounded-xl bg-white text-gray-900 font-black text-sm hover:scale-105 active:scale-95 transition shadow-lg"
              >
                <Play className="w-4 h-4 inline mr-1.5" /> Play All
              </button>
            </div>
          </div>
        </div>

        <div className="bg-[#0b0616]/95 backdrop-blur-xl p-5 sm:p-7">
          {loading ? (
            <div className="py-14 text-center text-gray-400">
              <Loader2 className="w-7 h-7 animate-spin mx-auto mb-3" style={{ color: theme.accent }} />
              <p className="text-sm">{f.name} ke gaane laa rahe hain…</p>
            </div>
          ) : failed && !songs.length ? (
            <div className="py-12 text-center text-gray-400" data-testid="festival-playlist-empty">
              <Music2 className="w-10 h-10 mx-auto mb-3 opacity-50" />
              <p className="text-sm mb-3">Playlist network se load nahi ho payi</p>
              <button
                onClick={() => { loadedFor.current = ''; setFailed(false); window.dispatchEvent(new Event('festival-retry-playlist')); }}
                className="px-4 py-2 rounded-xl border border-white/20 text-sm text-white hover:bg-white/10 transition"
              >
                <RefreshCw className="w-4 h-4 inline mr-1.5" /> Dobara try karein
              </button>
            </div>
          ) : (
            <div className="grid lg:grid-cols-[340px_1fr] gap-6">
              {/* now playing card */}
              <div
                className="rounded-2xl border border-white/10 p-5 flex flex-col items-center text-center"
                style={{ background: `linear-gradient(160deg, ${c1}33, transparent 60%)` }}
              >
                <div className="relative w-44 h-44 mb-4">
                  <div
                    className="absolute -inset-2 rounded-full opacity-70"
                    style={{ background: `conic-gradient(from 0deg, ${c1}, ${c2}, ${c3}, ${c1})`, animation: 'rbsSpin 6s linear infinite', filter: 'blur(6px)' }}
                  />
                  {cur?.artwork ? (
                    <img src={cur.artwork} alt={cur.title} className="relative w-44 h-44 rounded-full object-cover border-4 border-black/40 shadow-2xl" />
                  ) : (
                    <div className="relative w-44 h-44 rounded-full bg-black/40 border-4 border-black/40 flex items-center justify-center">
                      <Music2 className="w-14 h-14 text-white/40" />
                    </div>
                  )}
                  <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-black/70 border border-white/30 ${playing ? 'scale-90' : ''}`} />
                </div>
                <h3 className="text-white font-bold text-lg truncate max-w-full" data-testid="festival-now-title">
                  {cur?.title || 'Koi gaana chunein'}
                </h3>
                <p className="text-gray-400 text-sm truncate max-w-full">{cur?.artist || `${songs.length} gaane ready`}</p>
                <p className="text-gray-500 text-xs mt-0.5">{cur?.album}</p>

                <div className="w-full h-1.5 rounded-full bg-white/10 mt-4 overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${progress}%`, background: `linear-gradient(90deg, ${c2}, ${theme.accent})` }} />
                </div>

                <div className="flex items-center gap-4 mt-4">
                  <button onClick={prev} aria-label="Previous" className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition">
                    <SkipBack className="w-5 h-5" />
                  </button>
                  <button
                    onClick={toggle}
                    data-testid="festival-playlist-toggle"
                    aria-label="Play/Pause"
                    className="w-14 h-14 rounded-full flex items-center justify-center text-white shadow-xl hover:scale-105 active:scale-95 transition"
                    style={{ background: `linear-gradient(135deg, ${c1}, ${c2} 60%, ${c3})` }}
                  >
                    {playing ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-0.5" />}
                  </button>
                  <button onClick={() => next()} aria-label="Next" className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition">
                    <SkipForward className="w-5 h-5" />
                  </button>
                </div>
                {cur?.durationMs ? <p className="text-gray-500 text-[11px] mt-3">preview {fmtSongTime(cur.durationMs)}</p> : null}
              </div>

              {/* songs list */}
              <div className="rounded-2xl border border-white/10 bg-black/25 overflow-hidden">
                <div className="px-4 py-3 border-b border-white/10 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-gray-400">
                  <ListMusic className="w-4 h-4" /> Poori Playlist
                </div>
                <div className="max-h-[380px] overflow-y-auto">
                  {songs.map((s, i) => (
                    <button
                      key={`${s.id}-${i}`}
                      data-testid={`festival-playlist-song-${i}`}
                      onClick={() => playIdx(i)}
                      className={`w-full flex items-center gap-3 px-4 py-3 text-left transition border-b border-white/5 ${i === idx ? 'bg-white/10' : 'hover:bg-white/5'}`}
                    >
                      <span className="w-6 text-center text-xs font-bold" style={{ color: i === idx ? theme.accent : '#8b85a0' }}>
                        {i === idx && playing ? '▶' : i + 1}
                      </span>
                      {s.artwork ? (
                        <img src={s.artwork} alt="" className="w-10 h-10 rounded-lg object-cover shrink-0" />
                      ) : (
                        <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center shrink-0"><Music2 className="w-4 h-4 text-white/40" /></div>
                      )}
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold text-white truncate">{s.title}</span>
                        <span className="block text-xs text-gray-400 truncate">{s.artist}</span>
                      </span>
                      {s.durationMs ? <span className="text-[11px] text-gray-500 shrink-0">{fmtSongTime(s.durationMs)}</span> : null}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
          <audio
            ref={audioRef}
            onTimeUpdate={(e) => {
              const a = e.currentTarget;
              if (a.duration) setProgress((a.currentTime / a.duration) * 100);
            }}
            onEnded={() => next(true)}
            onPause={() => setPlaying(false)}
            onPlay={() => setPlaying(true)}
            src={cur?.preview || undefined}
            preload="none"
          />
        </div>
      </div>
      <style>{`@keyframes rbsSpin { to { transform: rotate(360deg); } }`}</style>
    </section>
  );
};

export default FestivalPlaylist;
