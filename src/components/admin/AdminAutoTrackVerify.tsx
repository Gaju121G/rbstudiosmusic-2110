import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { ShieldCheck, RefreshCw } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import db from '@/lib/shared/kliv-database.js';
import functions from '@/lib/shared/kliv-functions.js';

type T = Record<string, any>;
const KEY = 'rbs_auto_track_verify';
const norm = (s?: string) => (s || '').toLowerCase().replace(/\s+/g, ' ').trim();

export function checkTrack(t: T, all: T[]): string[] {
  const issues: string[] = [];
  if (!t.title?.trim()) issues.push('Title missing');
  if (!(t.singer || '').trim()) issues.push('Singer missing');
  if (!t.audio_file && !t.master_file && !t.song_link) issues.push('Audio file missing');
  if (!t.cover_art) issues.push('Cover art missing');
  if (!t.genre) issues.push('Genre missing');
  if (!t.language) issues.push('Language missing');
  if (!t.consent_agreed) issues.push('Copyright consent not given');
  if (t.ai_status === 'flagged') issues.push('AI-generated flag raised');
  const dup = all.find(
    (o) => o._row_id !== t._row_id && o.status !== 'rejected' &&
      norm(o.title) === norm(t.title) && norm(o.singer) === norm(t.singer) &&
      (o.status !== 'pending' || o._row_id < t._row_id),
  );
  if (dup) issues.push('Duplicate of another track');
  const earlier = (o: T) => o._row_id !== t._row_id && o.status !== 'rejected' && (o.status !== 'pending' || o._row_id < t._row_id);
  const audio = t.audio_file || t.master_file;
  if (audio && all.some((o) => earlier(o) && (o.audio_file === audio || o.master_file === audio)))
    issues.push('Same audio file already uploaded (copyright)');
  if (t.song_link && all.some((o) => earlier(o) && o.song_link === t.song_link))
    issues.push('Same song link already uploaded');
  if (t.cover_art && all.some((o) => earlier(o) && o.cover_art === t.cover_art && norm(o.singer) !== norm(t.singer)))
    issues.push('Cover art used by another artist');
  if (t.isrc && all.some((o) => o._row_id !== t._row_id && o.isrc && o.isrc === t.isrc && o.status !== 'rejected'))
    issues.push('ISRC already used');
  return issues;
}

const tm = <R,>(p: Promise<R>, ms = 6000) =>
  Promise.race([p, new Promise<R>((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))]);

// Free public APIs (no key): MusicBrainz (ISRC) + iTunes Search (title+artist). Network errors are ignored.
export async function checkExternal(t: T): Promise<string[]> {
  const issues: string[] = [];
  const singer = norm(t.singer);
  try {
    const isrc = (t.isrc || '').replace(/[^A-Za-z0-9]/g, '');
    if (isrc) {
      const r = await tm(fetch(`https://musicbrainz.org/ws/2/isrc/${isrc}?fmt=json&inc=artist-credits`));
      if (r.ok) {
        const j = await r.json();
        const recs = (j.recordings || []) as T[];
        const names = recs.flatMap((x) => (x['artist-credit'] || []).map((a: T) => norm(a.name)));
        if (recs.length && !names.some((n) => n && (n.includes(singer) || singer.includes(n))))
          issues.push('ISRC already registered to another artist (MusicBrainz)');
      }
    }
  } catch { /* ignore */ }
  try {
    if (t.title && t.singer) {
      const q = encodeURIComponent(`${t.title} ${t.singer}`);
      const r = await tm(fetch(`https://itunes.apple.com/search?term=${q}&media=music&entity=song&limit=10`));
      if (r.ok) {
        const j = await r.json();
        const hit = ((j.results || []) as T[]).find((x) => norm(x.trackName) === norm(t.title) && norm(x.artistName) === singer);
        if (hit) issues.push('Same song already on Apple Music/iTunes');
      }
    }
  } catch { /* ignore */ }
  // Cover/poster: image khulni chahiye, kam se kam 1000x1000, square; iTunes par same title ka artwork kisi aur artist ka ho to flag
  try {
    if (t.cover_art) {
      const dim = await tm(new Promise<{ w: number; h: number } | null>((res) => {
        const im = new Image();
        im.onload = () => res({ w: im.naturalWidth, h: im.naturalHeight });
        im.onerror = () => res(null);
        im.src = t.cover_art;
      }), 15000);
      if (!dim) issues.push('Cover art khul nahi rahi (broken image)');
      else {
        if (Math.min(dim.w, dim.h) < 1000) issues.push(`Cover art chhoti hai (${dim.w}x${dim.h}) — kam se kam 1000x1000 chahiye`);
        if (Math.abs(dim.w - dim.h) > 20) issues.push('Cover art square nahi hai');
      }
    }
    if (t.title) {
      const r = await tm(fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(t.title)}&media=music&entity=song&limit=10`));
      if (r.ok) {
        const j = await r.json();
        const other = ((j.results || []) as T[]).find((x) => norm(x.trackName) === norm(t.title) && norm(x.artistName) !== singer && !norm(x.artistName).includes(singer) && !singer.includes(norm(x.artistName)));
        if (other) issues.push(`Copyright check: same title "${other.trackName}" Apple Music par "${other.artistName}" ke naam se hai — admin manual check kare`);
      }
    }
  } catch { /* ignore */ }
  // ACRCloud audio fingerprint (real audio match). Errors/unavailable are ignored.
  try {
    const paths = [t.audio_file, t.master_file].filter((p, i, a) => p && a.indexOf(p) === i) as string[];
    let r: T | null = null;
    for (const path of paths) {
      try {
        const x = await tm(functions.post<T>('acr-audio-check', { path, singer: t.singer, title: t.title }), 30000);
        if (x?.checked) { r = x; break; }
      } catch { /* next file */ }
    }
    if (r?.checked && r?.match) {
      const same = norm(r.artists).includes(singer) || singer.includes(norm(r.artists));
      const score = Number(r.score ?? 0);
      if (!same) {
        if (score >= 80) issues.push(`Audio copyright match (ACRCloud, score ${score}): "${r.title}" by ${r.artists}`);
        else issues.push(`Kamzor audio match (score ${score}) "${r.title}" — admin manual check kare`);
      }
    }
    // Audio check chal hi nahi paya (file missing / ACRCloud error) — copyright clear nahi, admin ko dikhao
    if (!r || !r.checked) issues.push('Audio verify nahi chala — admin manual check kare');
  } catch { issues.push('Audio verify nahi chala — admin manual check kare'); }
  return issues;
}

export default function AdminAutoTrackVerify() {
  const { toast } = useToast();
  const [auto, setAuto] = useState(() => localStorage.getItem(KEY) === '1');
  const [busy, setBusy] = useState(false);
  const [log, setLog] = useState<{ id: number; title: string; issues: string[] }[]>([]);
  const running = useRef(false);

  const run = async (silent = false) => {
    if (running.current) return;
    running.current = true;
    setBusy(true);
    try {
      const all = ((await db.query('tracks', {})) || []) as T[];
      const pending = all.filter((t) => t.status === 'pending');
      const out: typeof log = [];
      let approved = 0;
      let rejected = 0;
      for (const t of pending) {
        const issues = checkTrack(t, all);
        issues.push(...(await checkExternal(t)));
        // Kabhi auto-approve nahi: approve admin karega. Sirf copyright issue par auto-reject.
        const copyright = issues.filter((i) => /copyright|duplicate|same |isrc|apple music|another artist|background music/i.test(i));
        if (copyright.length > 0) {
          const reason = 'Copyright issue: ' + copyright.join(', ');
          await db.update('tracks', { _row_id: `eq.${t._row_id}` }, {
            status: 'rejected',
            rejection_reason: reason,
            admin_message: 'Auto-rejected by AI: ' + reason,
          });
          rejected++;
          out.push({ id: t._row_id, title: t.title, issues: copyright });
          await Promise.allSettled([
            functions.post('status-auto-notify', { action: 'track-status', trackId: t._row_id, status: 'rejected', reason }),
            functions.post('wa-notify', { action: 'notify', kind: 'song_rejected', trackId: t._row_id, reason }),
            functions.post('sms-send', { action: 'notify', kind: 'song_rejected', trackId: t._row_id, reason }),
          ]);
        }
      }
      setLog(out);
      if (!silent || approved || rejected) toast({ title: `${rejected} track copyright reason se reject`, description: 'Baaki tracks admin approval ke liye pending hain' });
    } catch (e) {
      toast({ title: 'Verify fail', description: String((e as Error).message || e), variant: 'destructive' });
    }
    running.current = false;
    setBusy(false);
  };

  useEffect(() => {
    if (!auto) return;
    run(true);
    const i = setInterval(() => run(true), 120000);
    return () => clearInterval(i);
  }, [auto]);

  return (
    <Card data-testid="auto-track-verify" className="border-emerald-500/30">
      <CardHeader className="flex-row items-center justify-between gap-2">
        <CardTitle className="flex items-center gap-2 text-base">
          <ShieldCheck className="w-5 h-5 text-emerald-400" /> Auto Track Verification
          <Badge variant="outline">{auto ? 'ON' : 'OFF'}</Badge>
        </CardTitle>
        <div className="flex items-center gap-3">
          <Switch
            data-testid="auto-verify-switch"
            checked={auto}
            onCheckedChange={(v) => { setAuto(v); localStorage.setItem(KEY, v ? '1' : '0'); }}
          />
          <Button size="sm" onClick={() => run()} disabled={busy} data-testid="auto-verify-run">
            <RefreshCw className={`w-4 h-4 mr-1 ${busy ? 'animate-spin' : ''}`} /> Check now
          </Button>
        </div>
      </CardHeader>
      <CardContent className="text-sm space-y-2">
        <p className="text-muted-foreground">
          Pending tracks ki details, audio, cover, consent, duplicate aur ISRC check hota hai. Approve hamesha admin karta hai. Sirf copyright match mile to reason ke saath automatic Rejected + email/WhatsApp/SMS.
          Auto ON rehne par admin dashboard khula hone par har 2 minute me chalta hai.
        </p>
        {log.map((l) => (
          <div key={l.id} className="rounded border border-amber-500/30 p-2">
            <b>{l.title}</b> — {l.issues.join(', ')}
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
