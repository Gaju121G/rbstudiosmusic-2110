import { useCallback, useEffect, useState } from 'react';
import {
  Rocket, Globe2, Archive, FileDown, Send, RefreshCw, CheckCircle2, XCircle,
  Clock, ExternalLink, Music2, ShieldCheck,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import functions from '@/lib/shared/kliv-functions.js';
import { chipClass, chipStatus, PLATFORMS, type Delivery } from '@/lib/distribution';

interface FnResult {
  ok?: boolean;
  message?: string;
  error?: string;
  detail?: string;
  xml?: string;
  filename?: string;
  publicUrl?: string;
}
const call = (name: string, data: Record<string, unknown>): Promise<FnResult> =>
  functions.post(name, data) as unknown as Promise<FnResult>;

interface ReleaseRow {
  id: number;
  trackId: number;
  title: string;
  artist: string;
  upc: string;
  isrc: string;
  status: string;
  at: number;
  iaUrl?: string;
  deliveries: Delivery[];
}

interface OverviewData {
  ok: boolean;
  channels: {
    distributor: { ready: boolean; host: string };
    internetArchive: { ready: boolean };
  };
  stats: {
    liveReleases: number;
    takedownReleases: number;
    approvedPending: number;
    pendingPush: number;
    sent: number;
    failed: number;
    ready: number;
    withdrawn: number;
  };
  recent: ReleaseRow[];
  approvedTracks: Array<{ id: number; title: string; singer: string }>;
}

/**
 * ADMIN DISTRIBUTION CENTER — Real song delivery ka control room.
 * - Distributor API (200+ stores) status + Deliver All / per-release deliver
 * - Internet Archive free public release (approved songs 1-click)
 * - DDEX ERN 4.3 package download (kisi bhi distributor portal par upload)
 * - Har release ka platform-wise asli delivery status
 */
const AdminDistributionCenter = () => {
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState('');
  const [autopilot, setAutopilot] = useState<any>(null);

  const loadAuto = useCallback(async () => {
    try {
      const res = await call('auto-release-engine', { action: 'status' });
      if (res?.ok) setAutopilot(res as unknown as Record<string, unknown>);
    } catch { setAutopilot(null); }
  }, []);

  const runAuto = async () => {
    setBusy('auto-run');
    try {
      const res = await call('auto-release-engine', { action: 'run', force: true });
      toast.success(res?.message || 'Auto-run complete ✓');
      await Promise.all([loadAuto(), load()]);
    } catch { toast.error('Run fail — dobara try karein'); }
    finally { setBusy(''); }
  };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await call('dsp-direct', { action: 'admin-overview' });
      if (res?.ok) setData(res as unknown as OverviewData);
    } catch { /* silent */ }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); loadAuto(); }, [load, loadAuto]);

  const deliverAll = async () => {
    setBusy('all');
    try {
      let res = await call('dsp-distributor-api', { action: 'deliver-all' });
      let guard = 0;
      while (res?.ok && ((res as unknown as { outcomes?: Array<Record<string, unknown>> }).outcomes || []).some((o) => o.needBrowserUpload || o.needBrowserArtwork) && guard < 6) {
        guard++;
        for (const o of ((res as unknown as { outcomes?: Array<Record<string, unknown>> }).outcomes || []).filter((x) => x.needBrowserUpload || x.needBrowserArtwork)) {
          try {
            if (o.needBrowserUpload) {
              const fileRes = await fetch(String(o.masterPath));
              if (!fileRes.ok) continue;
              const fd = new FormData();
              fd.append('audio', await fileRes.blob(), 'master.wav');
              const up = await fetch(String(o.uploadUrl), { method: 'POST', headers: { Authorization: `Bearer ${o.apiKey}` }, body: fd });
              if (up.ok) await call('dsp-distributor-api', { action: 'deliver', release_id: o.releaseId, audioDone: true });
              else toast.error(`Audio upload fail (${o.title}): HTTP ${up.status}`);
            } else if (o.needBrowserArtwork) {
              const imgRes = await fetch(String(o.coverPath));
              if (!imgRes.ok) continue;
              const bmp = await createImageBitmap(await imgRes.blob());
              const canvas = document.createElement('canvas');
              canvas.width = 3000; canvas.height = 3000;
              const c2d = canvas.getContext('2d');
              if (!c2d) continue;
              c2d.imageSmoothingEnabled = true;
              c2d.imageSmoothingQuality = 'high';
              c2d.drawImage(bmp, 0, 0, 3000, 3000);
              const jpeg = await new Promise<Blob | null>((rj) => canvas.toBlob((b) => rj(b), 'image/jpeg', 0.92));
              if (!jpeg) continue;
              const fd = new FormData();
              fd.append('artwork', jpeg, 'cover.jpg');
              const up = await fetch(String(o.artworkUrl), { method: 'POST', headers: { Authorization: `Bearer ${o.apiKey}` }, body: fd });
              if (up.ok) await call('dsp-distributor-api', { action: 'deliver', release_id: o.releaseId, audioDone: true, artworkDone: true });
              else toast.error(`Cover upload fail (${o.title}): HTTP ${up.status}`);
            }
          } catch { /* next */ }
        }
        res = await call('dsp-distributor-api', { action: 'deliver-all', audioDone: true, artworkDone: true });
      }
      if (res?.ok) toast.success(res.message || 'Deliver ho gaye');
      else toast.error(res?.error || 'Delivery fail — distributor API credentials check karein');
      await load();
    } catch { toast.error('Delivery fail'); } finally { setBusy(''); }
  };

  const deliverOne = async (id: number, title: string) => {
    setBusy(`deliver-${id}`);
    try {
      let res = await call('dsp-distributor-api', { action: 'deliver', release_id: id }) as unknown as Record<string, unknown>;
      let guard = 0;
      while ((res?.needBrowserUpload || res?.needBrowserArtwork) && guard < 6) {
        guard++;
        try {
          if (res.needBrowserUpload) {
            const fileRes = await fetch(String(res.masterPath));
            if (!fileRes.ok) break;
            const fd = new FormData();
            fd.append('audio', await fileRes.blob(), 'master.wav');
            const up = await fetch(String(res.uploadUrl), { method: 'POST', headers: { Authorization: `Bearer ${res.apiKey}` }, body: fd });
            if (up.ok) {
              toast.info(`"${title}" ka master upload ho gaya — aage badh raha hai…`);
              res = await call('dsp-distributor-api', { action: 'deliver', release_id: id, audioDone: true }) as unknown as Record<string, unknown>;
              continue;
            }
            toast.error(`Audio upload fail: HTTP ${up.status}`);
            break;
          } else if (res.needBrowserArtwork) {
            const imgRes = await fetch(String(res.coverPath));
            if (!imgRes.ok) break;
            const bmp = await createImageBitmap(await imgRes.blob());
            const canvas = document.createElement('canvas');
            canvas.width = 3000; canvas.height = 3000;
            const c2d = canvas.getContext('2d');
            if (!c2d) break;
            c2d.imageSmoothingEnabled = true;
            c2d.imageSmoothingQuality = 'high';
            c2d.drawImage(bmp, 0, 0, 3000, 3000);
            const jpeg = await new Promise<Blob | null>((rj) => canvas.toBlob((b) => rj(b), 'image/jpeg', 0.92));
            if (!jpeg) break;
            const fd = new FormData();
            fd.append('artwork', jpeg, 'cover.jpg');
            const up = await fetch(String(res.artworkUrl), { method: 'POST', headers: { Authorization: `Bearer ${res.apiKey}` }, body: fd });
            if (up.ok) {
              toast.info(`"${title}" ka cover 3000x3000 upload ho gaya — submit ho raha hai…`);
              res = await call('dsp-distributor-api', { action: 'deliver', release_id: id, audioDone: true, artworkDone: true }) as unknown as Record<string, unknown>;
              continue;
            }
            toast.error(`Cover upload fail: HTTP ${up.status}`);
            break;
          }
        } catch { break; }
      }
      if (res?.ok) toast.success(`"${title}" distributor API par deliver ✓`);
      else toast.error(String(res?.error || res?.detail || 'Delivery fail'));
      await load();
    } catch { toast.error('Delivery fail'); } finally { setBusy(''); }
  };

  const downloadDdex = async (id: number, upc: string) => {
    setBusy(`ddex-${id}`);
    try {
      const res = await call('dsp-direct', { action: 'ddex', release_id: id });
      if (res?.ok && res.xml) {
        const blob = new Blob([String(res.xml)], { type: 'application/xml' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = String(res.filename || `RB-${upc}-ERN43.xml`);
        a.click();
        URL.revokeObjectURL(url);
        toast.success('DDEX ERN 4.3 package download — kisi bhi distributor portal par upload kar sakte hain');
      } else {
        toast.error(res?.error || 'DDEX package nahi bana');
      }
    } catch { toast.error('DDEX package nahi bana'); } finally { setBusy(''); }
  };

  const iaPublish = async (trackId: number, title: string) => {
    setBusy(`ia-${trackId}`);
    try {
      const res = await call('dsp-direct', { action: 'ia-publish', trackId });
      if (res?.ok) toast.success(`"${title}" archive.org par PUBLIC LIVE — ${res.publicUrl || ''}`);
      else toast.error(res?.error || res?.detail || 'Publish fail');
      await load();
    } catch { toast.error('Publish fail'); } finally { setBusy(''); }
  };

  const st = data?.stats;
  const distReady = data?.channels?.distributor?.ready;
  const iaReady = data?.channels?.internetArchive?.ready;

  return (
    <div className="space-y-4 animate-fadeIn" data-testid="admin-distribution-center">
      {/* 🤖 AUTOPILOT BANNER — automatic all-platform release */}
      <div className="rounded-xl border border-violet-500/30 bg-gradient-to-r from-violet-500/10 via-fuchsia-500/10 to-blue-500/10 px-4 py-3" data-testid="admin-autopilot-banner">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="relative flex h-2.5 w-2.5 shrink-0">
              {autopilot?.enabled && <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-violet-400 opacity-75" />}
              <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${autopilot?.enabled ? 'bg-violet-400' : 'bg-gray-500'}`} />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-black text-white flex items-center gap-2">
                🤖 Automatic Release Autopilot
                <span className={`text-[10px] px-2 py-0.5 rounded-full border font-bold ${autopilot?.enabled ? 'bg-violet-500/25 text-violet-200 border-violet-400/40' : 'bg-gray-500/20 text-gray-400 border-white/10'}`}>
                  {autopilot ? (autopilot.enabled ? 'ON' : 'OFF') : '…'}
                </span>
              </p>
              <p className="text-[11px] text-gray-300 truncate">
                {autopilot?.ready
                  ? `Approved songs har 2 ghante me khud ${autopilot.host || 'distributor API'} par 200+ platforms ko jaate hain — auto-retry ke saath, "failed" nahi.`
                  : 'Distributor API connect karein (Super Admin Release Center) — phir sab kuch automatic.'}
                {autopilot?.queue ? ` · ✓ ${autopilot.queue.sent} delivered · ⏳ ${autopilot.queue.queued + autopilot.queue.pending} queue me` : ''}
              </p>
            </div>
          </div>
          <Button size="sm" onClick={runAuto} disabled={busy === 'auto-run' || !autopilot?.ready} data-testid="admin-autopilot-run"
            className="bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white font-bold h-8">
            {busy === 'auto-run' ? <RefreshCw className="w-3.5 h-3.5 mr-1.5 animate-spin" /> : '⚡'} Abhi Run Karein
          </Button>
        </div>
      </div>
      {/* Header */}
      <div className="relative overflow-hidden rounded-2xl border border-emerald-500/30 bg-gradient-to-br from-emerald-600/20 via-teal-500/10 to-blue-500/10 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/30">
              <Rocket className="w-6 h-6 text-black" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2 flex-wrap">
                Real Distribution Center
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-green-500/20 border border-green-400/40 text-green-300 font-semibold">200+ PLATFORMS</span>
              </h2>
              <p className="text-xs text-gray-300">Spotify · Apple Music · YouTube Music · JioSaavn · Gaana · Amazon… — asli delivery, asli HTTP status</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button size="sm" variant="outline" disabled={loading} onClick={load} className="border-white/20 text-gray-200 hover:bg-white/10 h-9">
              <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
            </Button>
            <Button
              size="sm"
              disabled={busy === 'all' || !distReady}
              onClick={deliverAll}
              data-testid="admin-dist-deliverall"
              className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white h-9"
            >
              <Send className="w-3.5 h-3.5 mr-1.5" />{busy === 'all' ? 'Deliver ho rahe hain…' : 'Deliver All Pending'}
            </Button>
          </div>
        </div>

        {/* Stats tiles */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 mt-4">
          {[
            { label: 'Live Releases', value: st?.liveReleases ?? 0, tone: 'text-green-300', icon: <CheckCircle2 className="w-3.5 h-3.5" /> },
            { label: 'Delivered ✓', value: st?.sent ?? 0, tone: 'text-emerald-300', icon: <Send className="w-3.5 h-3.5" /> },
            { label: 'Ready (queue)', value: st?.ready ?? 0, tone: 'text-amber-300', icon: <Clock className="w-3.5 h-3.5" /> },
            { label: 'Failed', value: st?.failed ?? 0, tone: 'text-red-300', icon: <XCircle className="w-3.5 h-3.5" /> },
            { label: 'Pending Push', value: st?.pendingPush ?? 0, tone: 'text-cyan-300', icon: <Globe2 className="w-3.5 h-3.5" /> },
            { label: 'Approved (release baki)', value: st?.approvedPending ?? 0, tone: 'text-purple-300', icon: <Music2 className="w-3.5 h-3.5" /> },
          ].map((t) => (
            <div key={t.label} className="rounded-xl bg-black/25 border border-white/10 p-3">
              <p className={`text-xl font-bold flex items-center gap-1.5 ${t.tone}`}>{t.icon}{t.value}</p>
              <p className="text-[10px] text-gray-400 mt-0.5">{t.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Channels — connection status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className={`rounded-2xl border p-4 ${distReady ? 'border-emerald-500/40 bg-emerald-500/10' : 'border-amber-500/30 bg-amber-500/5'}`} data-testid="admin-dist-channel-api">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Globe2 className={`w-5 h-5 ${distReady ? 'text-emerald-300' : 'text-amber-300'}`} />
              <p className="font-bold text-white text-sm">Distributor API — 200+ Stores</p>
            </div>
            {distReady
              ? <span className="text-[10px] px-2 py-1 rounded-full bg-green-500/20 border border-green-400/40 text-green-300 font-bold">LIVE · {data?.channels?.distributor?.host}</span>
              : <span className="text-[10px] px-2 py-1 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-300 font-bold">SETUP BAKI</span>}
          </div>
          {distReady ? (
            <p className="text-xs text-gray-300 mt-2">Jud chuka hai — "Deliver All Pending" ya per-release <b>Deliver</b> button se songs seedha unki 200+ store pipeline par REAL HTTP delivery hote hain. Label: <b>Royal Banjara Studio Music Distribution Company</b>.</p>
          ) : (
            <div className="text-xs text-gray-300 mt-2 space-y-1.5">
              <p><b className="text-amber-200">1.</b> LabelGrid (self-service signup + free sandbox, DDEX 4.3) ya ToneGrid par account banayein — dono licensed distributors hain jo Spotify/Apple/JioSaavn sab par deliver karte hain.</p>
              <p><b className="text-amber-200">2.</b> Unse <b>API Base URL + API Key</b> le kar Super Admin → Release Center me paste karein (credentials sirf Super Admin save karta hai).</p>
              <p><b className="text-amber-200">3.</b> Uske baad yahin se 1-click me sab pending releases push — asli HTTP status ke saath.</p>
              <p className="text-[11px] text-gray-500">Tab tak: har release ka DDEX package + UPC/ISRC ready hai — niche <b>DDEX</b> button se download karke kisi bhi distributor portal par direct upload kar sakte hain.</p>
            </div>
          )}
        </div>

        <div className={`rounded-2xl border p-4 ${iaReady ? 'border-emerald-500/40 bg-emerald-500/10' : 'border-white/10 bg-gray-900/50'}`} data-testid="admin-dist-channel-ia">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Archive className={`w-5 h-5 ${iaReady ? 'text-emerald-300' : 'text-gray-400'}`} />
              <p className="font-bold text-white text-sm">Free Public Channel — Internet Archive</p>
            </div>
            {iaReady
              ? <span className="text-[10px] px-2 py-1 rounded-full bg-green-500/20 border border-green-400/40 text-green-300 font-bold">LIVE · FREE</span>
              : <span className="text-[10px] px-2 py-1 rounded-full bg-white/10 border border-white/20 text-gray-300 font-bold">KEYS BAKI</span>}
          </div>
          <p className="text-xs text-gray-300 mt-2">
            {iaReady
              ? 'Approved songs neeche 1-click me archive.org par public live hote hain — apna page, stream, Google searchable. Bilkul free.'
              : 'archive.org → free account → Settings → S3 API Keys → Generate → keys Super Admin panel me paste karein. Phir approved songs yahin se 1-click public release.'}
          </p>
        </div>
      </div>

      {/* Recent releases — platform-wise real status */}
      <div className="rounded-2xl border border-white/10 bg-gray-900/50 p-4">
        <div className="flex items-center justify-between gap-2 mb-3">
          <p className="text-sm font-bold text-white flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-cyan-300" /> Recent Releases — asli delivery status</p>
          <span className="text-[11px] text-gray-500">{data?.recent?.length || 0} latest</span>
        </div>
        {loading && !data ? (
          <p className="text-xs text-gray-500 py-6 text-center">Load ho raha hai…</p>
        ) : !data?.recent?.length ? (
          <p className="text-xs text-gray-500 py-6 text-center">Abhi koi release nahi — Super Admin "Release to All Platforms" se songs release hote hain.</p>
        ) : (
          <div className="space-y-2">
            {data.recent.map((r) => {
              const dels = r.deliveries || [];
              return (
                <div key={r.id} className="rounded-xl border border-white/10 bg-black/25 p-3" data-testid={`admin-dist-release-${r.id}`}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-white truncate">{r.title} <span className="text-gray-400 font-normal">· {r.artist}</span></p>
                      <p className="text-[11px] text-gray-500">UPC {r.upc || '—'} · ISRC {r.isrc || '—'} · {r.status === 'live' ? '🟢 Live' : r.status === 'takedown' ? '⚪ Withdrawn' : r.status}</p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Button size="sm" variant="outline" disabled={busy === `ddex-${r.id}`} onClick={() => downloadDdex(r.id, r.upc)} data-testid={`admin-dist-ddex-${r.id}`} className="border-cyan-500/40 text-cyan-300 hover:bg-cyan-500/10 h-8 text-[11px]">
                        <FileDown className="w-3.5 h-3.5 mr-1" /> DDEX
                      </Button>
                      <Button size="sm" variant="outline" disabled={busy === `deliver-${r.id}` || !distReady} onClick={() => deliverOne(r.id, r.title)} data-testid={`admin-dist-deliver-${r.id}`} className="border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/10 h-8 text-[11px]">
                        <Send className="w-3.5 h-3.5 mr-1" /> Deliver
                      </Button>
                      {r.iaUrl && (
                        <a href={r.iaUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[11px] text-cyan-300 hover:text-cyan-200 border border-cyan-500/30 rounded-md px-2 py-1.5">
                          <ExternalLink className="w-3 h-3" /> Live
                        </a>
                      )}
                    </div>
                  </div>
                  {dels.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {dels.map((d) => {
                        const label = PLATFORMS.find((p) => p.key === d.dsp)?.label || d.dsp.replace(/_/g, ' ');
                        return (
                          <span key={d.dsp} className={`text-[10px] px-2 py-0.5 rounded-full border font-medium ${chipClass(chipStatus(d.status))}`} title={d.detail || d.status}>
                            {label} · {chipStatus(d.status)}
                          </span>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Approved songs — free public release */}
      <div className="rounded-2xl border border-amber-500/25 bg-gradient-to-br from-amber-600/10 to-orange-500/5 p-4">
        <p className="text-sm font-bold text-white mb-1">Approved Songs — Free Public Release (archive.org)</p>
        <p className="text-[11px] text-gray-400 mb-3">Release to All Platforms Super Admin karta hai; tab tak in approved songs ko FREE public channel par turant live kar sakte hain.</p>
        {!data?.approvedTracks?.length ? (
          <p className="text-xs text-gray-500 py-3 text-center">Koi approved-pending song nahi hai ✓</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {data.approvedTracks.map((t) => (
              <div key={t.id} className="flex items-center justify-between gap-2 rounded-xl bg-black/25 border border-white/10 p-2.5">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-white truncate">{t.title}</p>
                  <p className="text-[11px] text-gray-500 truncate">{t.singer || 'Unknown'}</p>
                </div>
                <Button size="sm" disabled={busy === `ia-${t.id}` || !iaReady} onClick={() => iaPublish(t.id, t.title)} data-testid={`admin-dist-ia-${t.id}`} className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white h-8 text-[11px]">
                  <Archive className="w-3.5 h-3.5 mr-1" />{busy === `ia-${t.id}` ? '…' : 'Public Release'}
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>

      <p className="text-[11px] text-gray-500 px-1">
        Imaandaari se: Spotify/Apple/JioSaavn koi free public upload API nahi dete — wahan pahunch licensed distributor se hoti hai (DistroKid/TuneCore bhi yahi route use karte hain). Yahan distributor API, DDEX package aur free public channel — teeno real raaste ready hain.
      </p>
    </div>
  );
};

export default AdminDistributionCenter;
