// @ts-nocheck
import { useState, useEffect, useMemo } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Input } from '@/components/ui/input';
import { Search, Music, ExternalLink, Copy, CheckCircle, Loader, Sparkles, Link2, Barcode, Disc3 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import db from '@/lib/shared/kliv-database.js';
import auth from '@/lib/shared/kliv-auth.js';
import functions from '@/lib/shared/kliv-functions.js';

const enc = (s: string) => encodeURIComponent(s || '');

// Real working links: direct id when saved, else platform search by song + artist
const platformsFor = (t: any) => {
  const q = enc(`${t.title} ${t.singer || ''}`.trim());
  const yt = t.youtube_id
    ? (String(t.youtube_id).startsWith('http') ? t.youtube_id : `https://www.youtube.com/watch?v=${t.youtube_id}`)
    : `https://www.youtube.com/results?search_query=${q}`;
  const sp = t.spotify_id
    ? (String(t.spotify_id).startsWith('http') ? t.spotify_id : `https://open.spotify.com/track/${t.spotify_id}`)
    : `https://open.spotify.com/search/${q}`;
  const ap = t.apple_music_id && String(t.apple_music_id).startsWith('http') ? t.apple_music_id : `https://music.apple.com/search?term=${q}`;
  const am = t.amazon_id && String(t.amazon_id).startsWith('http') ? t.amazon_id : `https://music.amazon.in/search/${q}`;
  return [
    { name: 'Spotify', url: sp, grad: 'from-green-500 to-emerald-600', direct: !!t.spotify_id },
    { name: 'Apple Music', url: ap, grad: 'from-pink-500 to-rose-600', direct: !!t.apple_music_id },
    { name: 'YouTube', url: yt, grad: 'from-red-500 to-red-700', direct: !!t.youtube_id },
    { name: 'YouTube Music', url: `https://music.youtube.com/search?q=${q}`, grad: 'from-orange-500 to-red-600' },
    { name: 'Amazon Music', url: am, grad: 'from-sky-500 to-blue-600', direct: !!t.amazon_id },
    { name: 'JioSaavn', url: `https://www.jiosaavn.com/search/song/${q}`, grad: 'from-teal-500 to-cyan-600' },
    { name: 'Gaana', url: `https://gaana.com/search/${q}`, grad: 'from-orange-400 to-red-500' },
    { name: 'Wynk', url: `https://wynk.in/music/search?q=${q}`, grad: 'from-fuchsia-500 to-purple-600' },
    { name: 'Deezer', url: `https://www.deezer.com/search/${q}`, grad: 'from-violet-500 to-indigo-600' },
    { name: 'Instagram', url: `https://www.instagram.com/explore/search/keyword/?q=${q}`, grad: 'from-purple-500 to-pink-500' },
  ];
};

const SongLinks = () => {
  const [tracks, setTracks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<any>(null);
  const [copied, setCopied] = useState('');
  const { toast } = useToast();

  useEffect(() => {
    (async () => {
      try {
        const user = await auth.getUser();
        if (!user) return;
        const id = user.userUuid || user.uuid;
        const rows = await db.query('tracks', { _created_by: `eq.${id}`, order: 'title.asc' });
        setTracks(rows || []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return tracks.slice(0, 12);
    return tracks.filter((t) =>
      [t.title, t.singer, t.isrc, t.upc, t.album_name].some((v) => String(v || '').toLowerCase().includes(q))
    );
  }, [tracks, query]);

  const copy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      toast({ title: 'Copied!', description: text });
      setTimeout(() => setCopied(''), 1800);
    } catch {
      toast({ title: 'Copy failed', variant: 'destructive' });
    }
  };

  const [live, setLive] = useState<any>(null);
  const [looking, setLooking] = useState(false);
  useEffect(() => {
    setLive(null);
    if (!selected) return;
    let off = false;
    setLooking(true);
    (async () => {
      try {
        const res: any = await functions.post('odesli-links', selected.itunesUrl ? { url: selected.itunesUrl } : { q: `${selected.title} ${selected.singer || ''}`.trim() });
        const o = res?.data ?? res;
        if (!off && o?.ok) setLive({ page: o.page, links: Object.fromEntries(Object.entries(o.links || {}).map(([k, v]) => [k, { url: v }])), match: o.match || `${o.title} - ${o.artist}`, thumb: o.thumb });
      } catch (e) { console.error(e); } finally { if (!off) setLooking(false); }
    })();
    return () => { off = true; };
  }, [selected]);

  const [online, setOnline] = useState<any[]>([]);
  const [searching, setSearching] = useState(false);
  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) { setOnline([]); return; }
    let off = false;
    const h = setTimeout(async () => {
      setSearching(true);
      try {
        const r = await fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(q)}&entity=song&limit=12&country=IN`).then((x) => x.json());
        if (!off) setOnline((r.results || []).map((s: any) => ({ _row_id: "on-" + s.trackId, title: s.trackName, singer: s.artistName, album_name: s.collectionName, cover_art: (s.artworkUrl100 || "").replace("100x100", "300x300"), itunesUrl: s.trackViewUrl, isrc: "", upc: "", online: true })));
      } catch { if (!off) setOnline([]); } finally { if (!off) setSearching(false); }
    }, 500);
    return () => { off = true; clearTimeout(h); };
  }, [query]);

  const MAP: Record<string, string> = { Spotify: "spotify", "Apple Music": "appleMusic", YouTube: "youtube", "YouTube Music": "youtubeMusic", "Amazon Music": "amazonMusic", Gaana: "gaana", Deezer: "deezer", JioSaavn: "saavn" };
  const NAMES: Record<string, string> = { spotify: 'Spotify', appleMusic: 'Apple Music', itunes: 'iTunes', youtube: 'YouTube', youtubeMusic: 'YouTube Music', amazonMusic: 'Amazon Music', amazonStore: 'Amazon Store', deezer: 'Deezer', tidal: 'Tidal', soundcloud: 'SoundCloud', pandora: 'Pandora', napster: 'Napster', yandex: 'Yandex', spinrilla: 'Spinrilla', audius: 'Audius', audiomack: 'Audiomack', anghami: 'Anghami', boomplay: 'Boomplay', bandcamp: 'Bandcamp' };
  const GRADS = ['from-green-500 to-emerald-600', 'from-pink-500 to-rose-600', 'from-red-500 to-red-700', 'from-orange-500 to-red-600', 'from-sky-500 to-blue-600', 'from-violet-500 to-indigo-600', 'from-fuchsia-500 to-purple-600', 'from-teal-500 to-cyan-600'];
  const base = selected ? platformsFor(selected).map((p) => {
    const l = live?.links?.[MAP[p.name]]?.url;
    return l ? { ...p, url: l, direct: true } : p;
  }) : [];
  const known = new Set(Object.values(MAP));
  const extra = Object.entries(live?.links || {}).filter(([k]) => !known.has(k) && k !== 'itunes').map(([k, v]: any, i) => ({ name: NAMES[k] || k, url: v.url, grad: GRADS[i % GRADS.length], direct: true }));
  const platforms = [...base, ...extra];

  return (
    <DashboardLayout>
      <div className="max-w-5xl mx-auto space-y-6 p-1">
        <div className="relative overflow-hidden rounded-3xl p-6 md:p-8 bg-gradient-to-br from-purple-600/30 via-fuchsia-600/20 to-orange-500/20 border border-white/10">
          <div className="absolute -top-16 -right-16 w-56 h-56 rounded-full bg-pink-500/30 blur-3xl" />
          <div className="relative">
            <div className="flex items-center gap-2 text-sm text-pink-300 mb-2"><Sparkles className="w-4 h-4" /> All-in-one Smart Links · Powered by Odesli</div>
            <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-white to-pink-300 bg-clip-text text-transparent">Song Links</h1>
            <p className="text-sm text-muted-foreground mt-1">Apna song, ISRC ya UPC search karo — saare platform links ek jagah.</p>
            <div className="relative mt-5">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Song name, ISRC ya UPC likhein..."
                className="pl-12 h-12 rounded-2xl bg-black/30 border-white/15"
              />
            </div>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-12"><Loader className="w-6 h-6 animate-spin" /></div>
        ) : results.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <Music className="w-10 h-10 mx-auto mb-2 opacity-50" />
            Koi song nahi mila
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {results.map((t) => (
              <button
                key={t._row_id}
                onClick={() => setSelected(t)}
                className={`flex items-center gap-3 p-3 rounded-2xl text-left border transition hover:scale-[1.01] ${
                  selected?._row_id === t._row_id ? 'border-pink-400 bg-pink-500/10' : 'border-white/10 bg-white/5'
                }`}
              >
                {t.cover_art ? (
                  <img src={t.cover_art} alt="" className="w-14 h-14 rounded-xl object-cover" />
                ) : (
                  <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center"><Music className="w-6 h-6" /></div>
                )}
                <div className="min-w-0">
                  <div className="font-semibold truncate">{t.title}</div>
                  <div className="text-xs text-muted-foreground truncate">{t.singer || '—'}</div>
                  <div className="text-[11px] text-pink-300 truncate">ISRC: {t.isrc || '—'} · UPC: {t.upc || '—'}</div>
                </div>
              </button>
            ))}
          </div>
        )}

        {query.trim().length >= 2 && (
          <div className="space-y-2">
            <div className="text-sm font-semibold text-pink-300">🌐 Online songs (real data){searching ? " — searching..." : ""}</div>
            <div className="grid gap-3 sm:grid-cols-2">
              {online.map((t) => (
                <button key={t._row_id} onClick={() => setSelected(t)} className={`flex items-center gap-3 p-3 rounded-2xl text-left border transition ${selected?._row_id === t._row_id ? "border-pink-400 bg-pink-500/10" : "border-white/10 bg-white/5"}`}>
                  <img src={t.cover_art} alt="" className="w-14 h-14 rounded-xl object-cover" />
                  <div className="min-w-0"><div className="font-semibold truncate">{t.title}</div><div className="text-xs text-muted-foreground truncate">{t.singer}</div><div className="text-[11px] text-pink-300 truncate">{t.album_name}</div></div>
                </button>
              ))}
              {!searching && online.length === 0 && <div className="text-sm text-muted-foreground">Online koi song nahi mila</div>}
            </div>
          </div>
        )}

        {selected && (
          <div className="rounded-3xl border border-white/10 bg-gradient-to-b from-white/10 to-white/5 p-5 space-y-5">
            <div className="flex items-center gap-4">
              {selected.cover_art ? (
                <img src={selected.cover_art} alt="" className="w-20 h-20 rounded-2xl object-cover shadow-xl" />
              ) : (
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500" />
              )}
              <div className="min-w-0">
                <h2 className="text-xl font-bold truncate">{selected.title}</h2>
                <p className="text-sm text-muted-foreground truncate">{selected.singer}{selected.album_name ? ` · ${selected.album_name}` : ''}</p>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              {[
                { label: 'ISRC', val: selected.isrc, icon: Barcode },
                { label: 'UPC', val: selected.upc, icon: Disc3 },
              ].map((c) => (
                <div key={c.label} className="flex items-center justify-between gap-2 p-3 rounded-xl bg-black/30 border border-white/10">
                  <div className="flex items-center gap-2 min-w-0">
                    <c.icon className="w-4 h-4 text-pink-400" />
                    <div className="min-w-0">
                      <div className="text-[10px] uppercase text-muted-foreground">{c.label}</div>
                      <div className="font-mono text-sm truncate">{c.val || 'Not assigned yet'}</div>
                    </div>
                  </div>
                  {c.val && (
                    <button onClick={() => copy(c.val, c.label)}>
                      {copied === c.label ? <CheckCircle className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div className="rounded-2xl p-4 bg-gradient-to-r from-purple-600/30 to-pink-500/30 border border-pink-400/30 flex flex-wrap items-center gap-3">
              <div className="min-w-0 flex-1"><div className="text-xs text-pink-300 flex items-center gap-1"><Link2 className="w-3 h-3" /> One link - all platforms</div><div className="text-sm truncate">{looking ? "Online search ho raha hai..." : live?.page || "Online match nahi mila"}</div>{live?.match && <div className="text-[11px] text-muted-foreground truncate">Matched: {live.match}</div>}</div>
              {live?.page && (<><a href={live.page} target="_blank" rel="noreferrer" className="px-3 py-1.5 rounded-lg bg-pink-500 text-white text-xs">Open</a><button onClick={() => copy(live.page, "one")} className="px-3 py-1.5 rounded-lg bg-white/10 text-xs">Copy link</button></>)}
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {platforms.map((p) => (
                <div key={p.name} className={`rounded-2xl p-[1px] bg-gradient-to-br ${p.grad}`}>
                  <div className="rounded-2xl bg-background/90 p-3 h-full flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-sm">{p.name}</span>
                      {p.direct && <span className="text-[10px] px-1.5 rounded bg-green-500/20 text-green-400">Direct</span>}
                    </div>
                    <div className="flex gap-2 mt-auto">
                      <a href={p.url} target="_blank" rel="noreferrer" className={`flex-1 text-center text-xs py-1.5 rounded-lg bg-gradient-to-r ${p.grad} text-white flex items-center justify-center gap-1`}>
                        <ExternalLink className="w-3 h-3" /> Open
                      </a>
                      <button onClick={() => copy(p.url, p.name)} className="px-2 rounded-lg bg-white/10">
                        {copied === p.name ? <CheckCircle className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default SongLinks;
