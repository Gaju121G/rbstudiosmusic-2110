// @ts-nocheck
import { useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import functions from '@/lib/shared/kliv-functions.js';
import { toast } from 'sonner';

export default function ArtistProfileFinder() {
  const [q, setQ] = useState('');
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState<any>(null);

  const search = async (source?: string) => {
    if (q.trim().length < 2) return toast.error('Kam se kam 2 akshar likhiye');
    setBusy(true);
    try {
      const r: any = await functions.post('spotify-artist-search', { q: q.trim(), source });
      setRes(r?.data ?? r);
    } catch (e: any) { toast.error('Search fail: ' + (e?.message || '')); }
    setBusy(false);
  };

  return (
    <DashboardLayout>
      <div className="space-y-5 p-1">
        <div className="rounded-2xl p-6 bg-gradient-to-r from-purple-700/40 to-amber-500/20 border border-amber-400/30">
          <h1 className="text-2xl font-bold">🔎 Artist Profile Finder</h1>
          <p className="text-sm opacity-80 mt-1">Spotify / Deezer par artist ki asli profile, photo aur followers dhoondhiye — apne label ke artist ko verify karne ke liye.</p>
          <div className="flex gap-2 mt-4 flex-wrap">
            <Input value={q} onChange={e => setQ(e.target.value)} onKeyDown={e => e.key === 'Enter' && search('deezer')} placeholder="Artist ka naam likhiye…" className="max-w-md" />
            <Button disabled={busy} onClick={() => search('deezer')}>{busy ? 'Searching…' : 'Search (Deezer – free API)'}</Button>
            <Button disabled={busy} variant="outline" onClick={() => search()}>Spotify (optional)</Button>
          </div>
        </div>
        {res?.spotify_status && res?.source !== 'deezer' && (
          <div className="rounded-lg border border-amber-400/40 bg-amber-500/10 p-3 text-sm">
            ⚠️ Spotify ne search roka (code {res.spotify_status}): Spotify ke naye niyam ke mutabiq app ke owner ka Spotify Premium active hona zaroori hai. Tab tak results Deezer se aa rahe hain.
          </div>
        )}
        {res && <p className="text-xs opacity-70">Source: {res.source}</p>}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {(res?.artists || []).map((a: any) => (
            <div key={a.id} className="rounded-xl border border-amber-400/20 bg-white/5 p-4 flex gap-3 items-center">
              {a.image ? <img src={a.image} className="w-14 h-14 rounded-full object-cover" /> : <div className="w-14 h-14 rounded-full bg-purple-600/40" />}
              <div className="min-w-0 flex-1">
                <div className="font-semibold truncate">{a.name}</div>
                <div className="text-xs opacity-70">{Number(a.followers).toLocaleString()} followers</div>
                <div className="flex gap-2 mt-2">
                  <a href={a.url} target="_blank" rel="noreferrer" className="text-xs underline">Profile kholo</a>
                  <button className="text-xs underline" onClick={() => { navigator.clipboard.writeText(a.url); toast.success('Link copy ho gaya'); }}>Copy link</button>
                </div>
              </div>
            </div>
          ))}
        </div>
        {res && !(res.artists || []).length && <p className="text-sm opacity-70">Koi artist nahi mila.</p>}
      </div>
    </DashboardLayout>
  );
}
