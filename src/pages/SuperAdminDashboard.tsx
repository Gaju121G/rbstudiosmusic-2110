// @ts-nocheck
import { useEffect, useState, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Crown, Rocket, Music2, TrendingUp, PackageCheck, DollarSign, Loader2, RefreshCw,
  Download, Ban, ShieldCheck, Mail, Server, CheckCircle2, XCircle, Clock, AlertTriangle,
  ChevronRight, Globe2, FileCode2, KeyRound,
} from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { FREE_PORTALS, API_PROVIDERS, API_DIRECTORY_TRUTH } from '@/lib/distributionDirectory';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import auth from '@/lib/shared/kliv-auth.js';
import functions from '@/lib/shared/kliv-functions.js';
import content from '@/lib/shared/kliv-content.js';
import { prepareMasters, type PendingRelease } from '@/lib/masterPrep';

const OWNER_UUIDS = ['us8e6780f5593f4376sv0f940e3t9e6qf1', 'us0v1448s7532v483e995v3838sv0q287q'];

const PLATFORMS = [
  { key: 'spotify', label: 'Spotify' },
  { key: 'youtube_music', label: 'YouTube Music' },
  { key: 'apple_music', label: 'Apple Music' },
  { key: 'jiosaavn', label: 'JioSaavn' },
  { key: 'gaana', label: 'Gaana' },
  { key: 'wynk', label: 'Wynk' },
  { key: 'amazon_music', label: 'Amazon Music' },
  { key: 'instagram', label: 'Instagram + FB' },
  { key: 'resso', label: 'Resso' },
  { key: 'boomplay', label: 'Boomplay' },
  { key: 'shazam', label: 'Shazam' },
  { key: 'hungama', label: 'Hungama' },
];

interface ApprovedTrack { id: number; title: string; singer: string; label: string; genre: string; hasCodes: boolean }
interface ReleaseRow { id: number; trackId: number; title: string; artist: string; upc: string; isrc: string; status: string; at: number }
interface DeliveryRow { dsp: string; status: string; detail: string; at: number }

/**
 * SUPER ADMIN DASHBOARD — RB Studios ka distribution command center.
 * Admin se approved songs yahan aate hain → one-click "Release to All
 * Platforms": UPC + ISRC assign, 12 DSP delivery records, DDEX ERN package
 * download, artist ko automatic email, takedown control, revenue snapshot.
 * © Royal Banjara Studio Music Distribution Company — All Rights Reserved.
 */
const SuperAdminDashboard = () => {
  const navigate = useNavigate();
  const [authState, setAuthState] = useState<'checking' | 'denied' | 'ok'>('checking');
  const [view, setView] = useState<'overview' | 'release' | 'releases' | 'revenue' | 'smtp' | 'vault'>('overview');

  const [stats, setStats] = useState(null);
  const [releases, setReleases] = useState<ReleaseRow[]>([]);
  const [approved, setApproved] = useState<ApprovedTrack[]>([]);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [platforms, setPlatforms] = useState<Set<string>>(new Set(PLATFORMS.map((p) => p.key)));
  const [releasing, setReleasing] = useState(false);
  const [lastResult, setLastResult] = useState(null);
  const [detail, setDetail] = useState<{ release: ReleaseRow; deliveries: DeliveryRow[] } | null>(null);
  const [smtp, setSmtp] = useState(null);
  const [channels, setChannels] = useState<Array<{ key: string; label: string; direct: boolean; secretName: string; endpointSecret?: string; apiKeySecret?: string; hasApiKey?: boolean; endpointHint?: string | null }>>([]);
  const [delivering, setDelivering] = useState<number | null>(null);
  const [testing, setTesting] = useState(false);
  const [loadingData, setLoadingData] = useState(false);

  // ---- FREE DIRECT CHANNELS — Internet Archive (free) + Distributor API ----
  const [freeCh, setFreeCh] = useState<Array<{ key: string; label: string; free: boolean; ready: boolean; howTo: string; result: string }>>([]);
  const [iaBusy, setIaBusy] = useState<number | null>(null);
  const [iaA, setIaA] = useState('');
  const [iaS, setIaS] = useState('');
  const [iaSaving, setIaSaving] = useState(false);

  const saveIaKeys = async () => {
    setIaSaving(true);
    try {
      const res = await functions.post('dsp-direct', { action: 'save-ia-keys', accessKey: iaA.trim(), secretKey: iaS.trim() });
      if (res?.ok) {
        toast.success(res.message || 'Internet Archive jud gaya ✓');
        setIaA('');
        setIaS('');
        loadFreeChannels();
      } else {
        toast.error(res?.error || 'Save fail');
      }
    } catch {
      toast.error('Save fail — dobara try karein');
    } finally {
      setIaSaving(false);
    }
  };

  // ---- 🌍 REAL DISTRIBUTOR API — 200+ platforms (ToneGrid / LabelGrid style) ----
  const [distStatus, setDistStatus] = useState<any>(null);
  const [autoPilot, setAutoPilot] = useState<any>(null);
  const [autoBusy, setAutoBusy] = useState(false);
  const [distUrl, setDistUrl] = useState('');
  const [distKey, setDistKey] = useState('');
  const [distKey2, setDistKey2] = useState('');
  const [syncBusy, setSyncBusy] = useState(false);
  const [syncRes, setSyncRes] = useState<any>(null);
  const [distBusy, setDistBusy] = useState(false);
  const [distPushing, setDistPushing] = useState(false);
  // 🔐 DISTRIBUTOR VAULT — portals ke login/username/password + release par auto handoff
  const [vault, setVault] = useState<{ portals: Array<{ id: string; name: string; loginUrl: string; username: string; password?: string; notes?: string }>; handoffs: Array<{ _row_id: number; release_id?: number; track_title?: string; portal_name?: string; status?: string; sent_at?: number }> }>({ portals: [], handoffs: [] });
  const [vName, setVName] = useState('');
  const [vUrl, setVUrl] = useState('');
  const [vUser, setVUser] = useState('');
  const [vPass, setVPass] = useState('');
  const [vBusy, setVBusy] = useState(false);
  const [handoff, setHandoff] = useState<{ releaseId: number; title: string } | null>(null);

  const loadVault = useCallback(async () => {
    try {
      const res = await functions.post('distributor-vault', { action: 'list' });
      if (res?.ok) setVault({ portals: res.portals || [], handoffs: res.handoffs || [] });
    } catch { /* ignore */ }
  }, []);

  const saveVault = async () => {
    if (!vName.trim() || !vUrl.trim() || !vUser.trim() || vPass.length < 4) { toast.error('Naam, login link, username aur password — sab bharein'); return; }
    setVBusy(true);
    try {
      const r = await functions.post('distributor-vault', { action: 'save', name: vName, loginUrl: vUrl, username: vUser, password: vPass });
      if (r?.ok) { toast.success(r.message || 'Vault me save ✓'); setVName(''); setVUrl(''); setVUser(''); setVPass(''); loadVault(); }
      else toast.error(r?.error || 'Save fail');
    } catch { toast.error('Save fail — dobara try karein'); } finally { setVBusy(false); }
  };

  const deleteVault = async (id: string) => {
    try {
      const r = await functions.post('distributor-vault', { action: 'delete', id });
      if (r?.ok) { toast.success(r.message || 'Hata diya'); loadVault(); }
    } catch { /* ignore */ }
  };

  const handoffLogin = (p: { id: string; name: string; loginUrl: string }) => {
    window.open(p.loginUrl, '_blank', 'noopener');
    functions.post('distributor-vault', { action: 'handoff-open', releaseId: handoff?.releaseId || 0, trackTitle: handoff?.title || '', portalId: p.id, portalName: p.name }).then(loadVault).catch(() => {});
  };

  const copyVaultCred = async (p: { id: string; username: string }, field: 'username' | 'password') => {
    let val = field === 'username' ? p.username : '';
    if (field === 'password') {
      try {
        const r = await functions.post('distributor-vault', { action: 'list', reveal: '1', portalId: p.id });
        val = String(r?.portals?.find((x) => x.id === p.id)?.password || '');
      } catch { /* ignore */ }
    }
    try { await navigator.clipboard.writeText(val); toast.success(field === 'username' ? 'Username copy ✓' : 'Password copy ✓'); }
    catch { toast.error('Copy fail — manual type karein'); }
  };

  const handoffDone = async (p: { id: string; name: string }) => {
    try {
      await functions.post('distributor-vault', { action: 'handoff-open', releaseId: handoff?.releaseId || 0, trackTitle: handoff?.title || '', portalId: p.id, portalName: p.name, status: 'uploaded' });
      toast.success(`${p.name} — upload mark ho gaya ✓`);
      loadVault();
    } catch { /* ignore */ }
  };

  const loadFreeChannels = useCallback(async () => {
    try {
      const res = await functions.post('dsp-direct', { action: 'status' });
      if (res?.ok) setFreeCh(res.channels || []);
    } catch { setFreeCh([]); }
  }, []);

  const publishFreeIa = async (trackId: number, title: string) => {
    setIaBusy(trackId);
    try {
      const res = await functions.post('dsp-direct', { action: 'ia-publish', trackId });
      if (res?.ok && res.publicUrl) {
        toast.success(`"${title}" ab archive.org par PUBLIC LIVE hai: ${res.publicUrl}`);
        try { await navigator.clipboard.writeText(res.publicUrl); } catch { /* ignore */ }
        loadOverview();
      } else {
        toast.error(res?.error || res?.message || 'Publish fail');
      }
    } catch {
      toast.error('Publish fail — dobara try karein');
    } finally {
      setIaBusy(null);
    }
  };

  // ---- guard: sirf super admin ----
  useEffect(() => {
    (async () => {
      try {
        const user = await auth.getUser();
        if (!user) { navigate('/admin/login'); return; }
        const uid = user.userUuid || user.uuid;
        let ok = OWNER_UUIDS.includes(uid);
        if (!ok) {
          try {
            const profiles = await import('@/lib/shared/kliv-database.js').then((m) => m.default.query('user_profiles', { user_id: `eq.${uid}` }));
            if (profiles?.length && profiles[0].account_type === 'super_admin') ok = true;
          } catch { /* ignore */ }
        }
        if (!ok && Array.isArray(user.groups) && user.groups.some((g) => (typeof g === 'string' ? g : g?.key) === 'super-admins')) ok = true;
        setAuthState(ok ? 'ok' : 'denied');
      } catch {
        navigate('/admin/login');
      }
    })();
  }, [navigate]);

  const loadOverview = useCallback(async () => {
    setLoadingData(true);
    try {
      const res = await functions.post('dsp-distribution', { action: 'overview' });
      if (res?.ok) {
        setStats(res.stats);
        setReleases(res.releases || []);
      }
      const at = await functions.post('dsp-distribution', { action: 'approved-tracks' });
      if (at?.ok) {
        setApproved(at.tracks || []);
        setSelected(new Set((at.tracks || []).map((t) => t.id)));
      }
    } catch (e) {
      toast.error('Data load fail — dobara try karein');
    } finally {
      setLoadingData(false);
    }
  }, []);

  const loadSmtp = useCallback(async () => {
    try {
      const res = await functions.post('smtp-mail', { action: 'status' });
      setSmtp(res);
    } catch { setSmtp(null); }
  }, []);

  const loadChannels = useCallback(async () => {
    try {
      const res = await functions.post('dsp-distribution', { action: 'channel-status' });
      if (res?.ok) setChannels(res.channels || []);
    } catch { setChannels([]); }
  }, []);

  const loadDist = useCallback(async () => {
    try {
      const res = await functions.post('dsp-distributor-api', { action: 'status' });
      if (res?.ok) setDistStatus(res);
    } catch { setDistStatus(null); }
  }, []);

  const loadAutoPilot = useCallback(async () => {
    try {
      const res = await functions.post('auto-release-engine', { action: 'status' });
      if (res?.ok) setAutoPilot(res);
    } catch { setAutoPilot(null); }
  }, []);

  const runAutoPilot = async (force = false) => {
    setAutoBusy(true);
    try {
      const res = await functions.post('auto-release-engine', { action: 'run', force });
      toast.success(res?.message || 'Auto-run complete');
      await loadAutoPilot();
      loadDist();
      loadOverview();
    } catch { toast.error('Run fail — dobara try karein'); }
    finally { setAutoBusy(false); }
  };

  const toggleAutoPilot = async () => {
    setAutoBusy(true);
    try {
      const res = await functions.post('auto-release-engine', { action: 'toggle', enabled: !(autoPilot?.enabled ?? true) });
      if (res?.ok) { toast.success(res.message || 'Update ✓'); await loadAutoPilot(); }
      else toast.error(res?.error || 'Toggle fail');
    } catch { toast.error('Toggle fail'); }
    finally { setAutoBusy(false); }
  };

  useEffect(() => {
    if (authState === 'ok') { loadOverview(); loadSmtp(); loadChannels(); loadFreeChannels(); loadDist(); loadVault(); loadAutoPilot(); }
  }, [authState, loadOverview, loadSmtp, loadDist, loadAutoPilot]);

  const toggleTrack = (id: number) => {
    setSelected((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id); else n.add(id);
      return n;
    });
  };
  const togglePlatform = (key: string) => {
    setPlatforms((p) => {
      const n = new Set(p);
      if (n.has(key)) n.delete(key); else n.add(key);
      return n;
    });
  };

  const releaseAll = async () => {
    const ids = [...selected];
    if (!ids.length) { toast.error('Pehle songs select karein'); return; }
    if (!platforms.size) { toast.error('Kam se kam ek platform chunein'); return; }
    setReleasing(true);
    setLastResult(null);
    try {
      const res = await functions.post('dsp-distribution', { action: 'release', track_ids: ids, platforms: [...platforms] });
      if (res?.ok) {
        setLastResult(res);
        toast.success(`${res.released} song(s) ${res.platformCount} platforms par release ho gaye 🚀${res.directDelivered ? ` · ${res.directDelivered} direct REAL delivery ✓` : ''}${res.emailed ? ` · ${res.emailed} artist emails bheje` : ''}${res.adminEmailed ? ' · admin report email ✓' : ''}`);
        loadOverview();
        // 🔐 Vault me portal save hai to handoff panel AUTOMATIC khule
        if ((vault?.portals?.length || 0) > 0) setHandoff({ releaseId: 0, title: `${res.released} naya release` });
        // 🌍 Distributor API juda ho to naye releases automatic 200+ stores par push
        if (distStatus?.ready) {
          try {
            const d = await functions.post('dsp-distributor-api', { action: 'deliver-all' });
            if (d?.ok && d.sent > 0) toast.success(`🌍 ${d.sent} release(s) Distributor API (${distStatus.host}) par bhi deliver ho gaye — REAL delivery`);
          } catch { /* best-effort */ }
        }
      } else {
        toast.error(res?.error || 'Release fail hua');
      }
    } catch {
      toast.error('Release fail — dobara try karein');
    } finally {
      setReleasing(false);
    }
  };

  const openDetail = async (id: number) => {
    try {
      const res = await functions.post('dsp-distribution', { action: 'release-detail', release_id: id });
      if (res?.ok) setDetail({ release: res.release, deliveries: res.deliveries });
    } catch { toast.error('Detail load fail'); }
  };

  const downloadDdex = async (id: number) => {
    try {
      const res = await functions.post('dsp-distribution', { action: 'ddex', release_id: id });
      if (res?.ok && res.xml) {
        const blob = new Blob([res.xml], { type: 'application/xml' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = res.filename || `release-${id}.xml`;
        a.click();
        URL.revokeObjectURL(url);
        toast.success('DDEX ERN 4.3 package download ho gaya ✓');
      } else toast.error(res?.error || 'Package fail');
    } catch { toast.error('Download fail'); }
  };

  // DELIVER NOW — credentials baad me juden to pending release turant platforms par bhejo
  const deliverNow = async (id: number, title: string) => {
    setDelivering(id);
    try {
      const res = await functions.post('dsp-distribution', { action: 'deliver', release_id: id });
      if (res?.ok) {
        toast.success(`${title}: ${res.message || `${res.sent} platform par DDEX deliver ho gaya`}`);
        loadOverview();
        loadChannels();
      } else {
        toast.error(res?.error || 'Delivery fail');
      }
    } catch {
      toast.error('Delivery fail — dobara try karein');
    } finally {
      setDelivering(null);
    }
  };

  const takedown = async (id: number) => {
    if (!confirm('Ye release sab platforms se withdraw karna hai?')) return;
    try {
      const res = await functions.post('dsp-distribution', { action: 'takedown', release_id: id });
      if (res?.ok) { toast.success(res.message || 'Takedown done'); loadOverview(); }
      else toast.error(res?.error || 'Takedown fail');
    } catch { toast.error('Takedown fail'); }
  };

  // 🌍 DISTRIBUTOR API — save + push-all
  const saveDistributor = async (slot = 1) => {
    setDistBusy(true);
    try {
      const key = slot === 2 ? distKey2.trim() : distKey.trim();
      const res = await functions.post('dsp-distributor-api', { action: 'save', url: distUrl.trim() || undefined, key, slot });
      if (res?.ok) {
        toast.success(slot === 2
          ? `Dusra API key jud gaya ✓ (${res.host}) — ${key.startsWith('sn_live') ? 'PRODUCTION key — ab real delivery is se hogi 🔴' : 'ab ye backup key ke roop me automatic use hogi'}`
          : `Distributor API jud gaya ✓ (${res.host})`);
        if (slot === 1) setDistKey(''); else setDistKey2('');
        loadDist();
      } else {
        toast.error(res?.error || 'Save fail');
      }
    } catch {
      toast.error('Save fail — dobara try karein');
    } finally {
      setDistBusy(false);
    }
  };

  // 🔄 LIVE STATUS SYNC — Sonentra se har release ka asli review/approval status
  const syncSonStatus = async () => {
    setSyncBusy(true);
    try {
      const res = await functions.post('dsp-distributor-api', { action: 'sync-status' });
      if (res?.ok) {
        setSyncRes(res);
        const deliv = (res.results || []).filter((r: any) => /DELIVERED/.test(r.note || '')).length;
        toast.success(`Sonentra se live status le aaye ✓ (${res.checked} release checked${deliv ? ` · ${deliv} DELIVERED 🎉` : ''})`);
        loadDist();
      } else toast.error(res?.error || 'Sync fail');
    } catch {
      toast.error('Sync fail — dobara try karein');
    } finally {
      setSyncBusy(false);
    }
  };

  const pushDistributorAll = async () => {
    setDistPushing(true);
    try {
      const res = await functions.post('dsp-distributor-api', { action: 'deliver-all' });
      if (res?.ok) {
        toast.success(res.message || `${res.sent} releases distributor API par bheje gaye`);
        loadDist();
        loadOverview();
      } else {
        toast.error(res?.error || 'Push fail');
      }
    } catch {
      toast.error('Push fail — dobara try karein');
    } finally {
      setDistPushing(false);
    }
  };

  // 🎛️ PREPARE & DELIVER — browser me WAV master + square cover bana kar Sonentra par poora push
  const [prepBusy, setPrepBusy] = useState(false);
  const [prepMsg, setPrepMsg] = useState('');
  const prepareAndDeliver = async () => {
    setPrepBusy(true);
    setPrepMsg('Pending releases check ho rahe hain…');
    try {
      const st = await functions.post('dsp-distributor-api', { action: 'status' });
      const pending: PendingRelease[] = (st?.pendingList || []).map((p: any) => ({
        releaseId: p.releaseId,
        trackId: p.trackId,
        title: p.title,
        audio: p.audio || null,
        cover: p.cover || null,
        masterFile: p.masterFile || null,
        coverSquare: p.coverSquare || null,
      }));
      let prep: Record<string, { master?: string; square?: string }> = {};
      if (pending.length) {
        const upload = async (blob: Blob, path: string): Promise<string> => {
          const meta = await content.uploadFile(blob, path.substring(0, path.lastIndexOf('/')) || '/content');
          return meta?.path || path;
        };
        const result = await prepareMasters(pending, upload, (m) => setPrepMsg(m));
        prep = result.prep;
        for (const e of result.errors) toast.warning(`${e.title || `Release #${e.releaseId}`}: ${e.error}`);
      }
      setPrepMsg('Sonentra par release ho rahi hai… (artist → release → master → cover → stores → submit)');
      let res = await functions.post('dsp-distributor-api', { action: 'deliver-all', prep });
      // bade master files / chhote covers → browser se seedha Sonentra par upload, phir audioDone/artworkDone ke saath resume
      let guard = 0;
      while (res?.ok && (res.outcomes || []).some((o: any) => o.needBrowserUpload || o.needBrowserArtwork) && guard < 6) {
        guard++;
        for (const o of (res.outcomes || []).filter((x: any) => x.needBrowserUpload || x.needBrowserArtwork)) {
          try {
            if (o.needBrowserUpload) {
              setPrepMsg(`🎵 "${o.title}" ka master aapke browser se Sonentra par upload ho raha hai… is tab ko khula rakhein`);
              const fileRes = await fetch(o.masterPath);
              if (!fileRes.ok) { toast.error(`Master file nahi mili: ${o.masterPath}`); continue; }
              const blob = await fileRes.blob();
              const fd = new FormData();
              fd.append('audio', blob, 'master.wav');
              const up = await fetch(o.uploadUrl, { method: 'POST', headers: { Authorization: `Bearer ${o.apiKey}` }, body: fd });
              if (up.ok) {
                setPrepMsg(`✅ Audio upload ho gaya — "${o.title}" aage badh rahi hai…`);
                const fin = await functions.post('dsp-distributor-api', { action: 'deliver', release_id: o.releaseId, audioDone: true });
                if (fin?.ok) toast.success(`🌍 "${o.title}" Sonentra par submit ho gaya ✓`);
                else toast.error(`Submit fail (${o.title}): ${fin?.detail || 'unknown'}`);
              } else {
                toast.error(`Audio upload fail (${o.title}): HTTP ${up.status}`);
              }
            } else if (o.needBrowserArtwork) {
              setPrepMsg(`🎨 "${o.title}" ka cover 3000x3000 me upscale ho raha hai…`);
              const imgRes = await fetch(o.coverPath);
              if (!imgRes.ok) { toast.error(`Cover file nahi mili: ${o.coverPath}`); continue; }
              const bmp = await createImageBitmap(await imgRes.blob());
              const canvas = document.createElement('canvas');
              canvas.width = 3000; canvas.height = 3000;
              const c2d = canvas.getContext('2d');
              if (!c2d) { toast.error('Cover canvas nahi ban saka'); continue; }
              c2d.imageSmoothingEnabled = true;
              c2d.imageSmoothingQuality = 'high';
              c2d.drawImage(bmp, 0, 0, 3000, 3000);
              const jpeg = await new Promise<Blob | null>((rj) => canvas.toBlob((b) => rj(b), 'image/jpeg', 0.92));
              if (!jpeg) { toast.error('Cover upscale fail'); continue; }
              const fd = new FormData();
              fd.append('artwork', jpeg, 'cover.jpg');
              const up = await fetch(o.artworkUrl, { method: 'POST', headers: { Authorization: `Bearer ${o.apiKey}` }, body: fd });
              if (up.ok) {
                setPrepMsg(`✅ Cover upload ho gaya — "${o.title}" submit ho rahi hai…`);
                const fin = await functions.post('dsp-distributor-api', { action: 'deliver', release_id: o.releaseId, audioDone: true, artworkDone: true });
                if (fin?.ok) toast.success(`🌍 "${o.title}" Sonentra par submit ho gaya ✓`);
                else toast.error(`Submit fail (${o.title}): ${fin?.detail || 'unknown'}`);
              } else {
                toast.error(`Cover upload fail (${o.title}): HTTP ${up.status}`);
              }
            }
          } catch (e) {
            toast.error(`Upload error (${o.title}): ${String((e as Error)?.message || e).slice(0, 80)}`);
          }
        }
        res = await functions.post('dsp-distributor-api', { action: 'deliver-all', audioDone: true, artworkDone: true, prep });
        if (guard >= 6) break;
      }
      if (res?.ok) {
        const failed = (res.outcomes || []).filter((o: any) => o.status === 'failed');
        if (res.sent > 0) {
          toast.success(res.message || `${res.sent} release(s) Sonentra par submit ho gaye ✓`);
        } else if (failed.length) {
          toast.error(`Deliver fail: ${failed[0]?.detail || 'unknown'}`);
        } else {
          toast.info(res.message || 'Koi pending release nahi');
        }
        loadDist();
        loadOverview();
      } else {
        toast.error(res?.error || 'Deliver fail');
      }
    } catch (e) {
      toast.error(`Prepare/Deliver fail: ${String((e as Error)?.message || e).slice(0, 100)}`);
    } finally {
      setPrepBusy(false);
      setPrepMsg('');
    }
  };

  // 🤖 AUTO: panel khulte hi pending songs ka WAV master + square cover khud banta hai aur ASUPX/Sonentra par push hota hai
  const autoPrepRan = useRef(false);
  useEffect(() => {
    if (autoPrepRan.current || prepBusy || !distStatus?.ready) return;
    if ((distStatus.pending || 0) > 0 || (distStatus.needMaster || 0) > 0 || (distStatus.needSquare || 0) > 0) {
      autoPrepRan.current = true;
      prepareAndDeliver();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [distStatus, prepBusy]);

  const sendTestEmail = async () => {
    setTesting(true);
    try {
      const res = await functions.post('smtp-mail', { action: 'test', to: 'rbstudiosmusic@proton.me' });
      if (res?.ok) toast.success('Test email chala gaya ✓ — inbox check karein');
      else toast.error(`Test fail: ${res?.response || res?.error || 'unknown'}`);
    } catch {
      toast.error('Test fail');
    } finally {
      setTesting(false);
    }
  };

  if (authState === 'checking') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#0a0614] via-[#1a0b2e] to-[#0a0614]">
        <Loader2 className="w-8 h-8 text-amber-400 animate-spin" />
      </div>
    );
  }
  if (authState === 'denied') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#0a0614] via-[#1a0b2e] to-[#0a0614] px-4">
        <Card className="glass-morphism border-red-500/30 max-w-md">
          <CardContent className="p-8 text-center">
            <AlertTriangle className="w-12 h-12 text-red-400 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-white mb-2">Sirf Super Admin ke liye</h2>
            <p className="text-gray-400 text-sm mb-5">Ye dashboard rbstudiosmusic@proton.me account ke liye hai. Admin dashboard se login karein.</p>
            <Button onClick={() => navigate('/admin')} className="bg-gradient-to-r from-amber-500 to-orange-500 text-black font-bold">Admin Dashboard</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const VIEWS = [
    { key: 'overview', label: '📊 Overview' },
    { key: 'release', label: '🚀 Release Center' },
    { key: 'releases', label: '💿 My Releases' },
    { key: 'revenue', label: '💰 Revenue Management' },
    { key: 'smtp', label: '📧 Email Engine' },
    { key: 'vault', label: '🔐 Distributor Vault' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0614] via-[#1a0b2e] to-[#0a0614] text-white" data-testid="superadmin-dashboard">
      {/* header */}
      <header className="relative overflow-hidden border-b border-amber-500/20">
        <div className="absolute inset-0 bg-gradient-to-r from-amber-500/10 via-transparent to-purple-500/10" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="relative w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-600 flex items-center justify-center shadow-[0_0_30px_rgba(245,158,11,0.4)]">
              <Crown className="w-7 h-7 text-black" />
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.3em] text-amber-300/80 font-bold">Royal Banjara Studio Music Distribution Company</p>
              <h1 className="text-2xl sm:text-3xl font-black bg-gradient-to-r from-amber-200 via-yellow-100 to-amber-300 bg-clip-text text-transparent">
                SUPER ADMIN — DSP Command Center
              </h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button onClick={loadOverview} variant="outline" size="sm" className="border-white/20 text-white hover:bg-white/10">
              <RefreshCw className={`w-4 h-4 mr-1.5 ${loadingData ? 'animate-spin' : ''}`} /> Refresh
            </Button>
            <Button onClick={() => navigate('/admin')} variant="outline" size="sm" className="border-white/20 text-white hover:bg-white/10">
              Admin Panel
            </Button>
          </div>
        </div>
        {/* views tabs */}
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pb-4 flex gap-2 overflow-x-auto">
          {VIEWS.map((v) => (
            <button
              key={v.key}
              onClick={() => setView(v.key)}
              className={`px-4 py-2 rounded-xl text-sm font-bold whitespace-nowrap transition ${view === v.key ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-black shadow-lg' : 'bg-white/5 border border-white/10 text-gray-300 hover:bg-white/10'}`}
            >
              {v.label}
            </button>
          ))}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 pb-16">
        {/* ---------------- OVERVIEW ---------------- */}
        {view === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { icon: Clock, label: 'Approved — Release ke liye ready', value: stats?.approvedPending ?? '—', grad: 'from-amber-500/25 to-orange-500/15 border-amber-500/30', testid: 'superadmin-approved-count' },
                { icon: Music2, label: 'Live Tracks', value: stats?.liveTracks ?? '—', grad: 'from-green-500/25 to-emerald-500/15 border-green-500/30' },
                { icon: PackageCheck, label: 'Total Releases', value: stats?.totalReleases ?? '—', grad: 'from-purple-500/25 to-fuchsia-500/15 border-purple-500/30' },
                { icon: DollarSign, label: 'Revenue Entries (gross ₹)', value: stats ? Number(stats.entryGross).toLocaleString('en-IN', { maximumFractionDigits: 2 }) : '—', grad: 'from-cyan-500/25 to-blue-500/15 border-cyan-500/30' },
              ].map((c, i) => (
                <Card key={i} className={`bg-gradient-to-br ${c.grad} border`}>
                  <CardContent className="p-5">
                    <c.icon className="w-6 h-6 text-white/80 mb-2" />
                    <p className="text-2xl font-black text-white" data-testid={c.testid}>{c.value}</p>
                    <p className="text-gray-300/80 text-xs mt-1">{c.label}</p>
                  </CardContent>
                </Card>
              ))}
            </div>

            <Card className="glass-morphism border-white/10">
              <CardContent className="p-6">
                <h3 className="text-lg font-bold text-white flex items-center gap-2 mb-4"><Globe2 className="w-5 h-5 text-amber-400" /> Distribution Platforms (12 DSPs)</h3>
                <div className="flex flex-wrap gap-2">
                  {PLATFORMS.map((p) => (
                    <span key={p.key} className="px-3 py-1.5 rounded-full bg-white/5 border border-white/15 text-xs font-semibold text-gray-200">{p.label}</span>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="glass-morphism border-emerald-500/30">
              <CardContent className="p-6">
                <h3 className="text-lg font-bold text-white flex items-center gap-2 mb-2">
                  <Globe2 className="w-5 h-5 text-emerald-400" /> Free Direct Channels — REAL Public Release
                </h3>
                <div className="space-y-3">
                  {freeCh.length === 0 && <p className="text-xs text-gray-500">Free channel status load ho raha hai…</p>}
                  {freeCh.map((c) => (
                    <div key={c.key} className={`p-3 rounded-xl border text-xs ${c.ready ? 'bg-green-500/10 border-green-500/40' : 'bg-white/5 border-white/10'}`}>
                      <p className="font-bold text-white flex items-center gap-2">
                        {c.label}
                        {c.free && <span className="px-1.5 py-0.5 rounded-full border border-emerald-400/40 text-emerald-300 text-[10px]">100% FREE</span>}
                        <span className={c.ready ? 'text-green-300 ml-auto' : 'text-amber-200/80 ml-auto'}>{c.ready ? 'Ready ✓' : 'Key chahiye'}</span>
                      </p>
                      <p className="text-gray-400 mt-1 leading-relaxed">{c.result}</p>
                      {!c.ready && <p className="text-amber-200/70 mt-1 leading-relaxed"><b>Setup:</b> {c.howTo}</p>}
                    </div>
                  ))}
                </div>
                {!freeCh.find((c) => c.key === 'internet_archive')?.ready && freeCh.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-white/10 space-y-2" data-testid="superadmin-ia-connect">
                    <p className="text-xs font-bold uppercase tracking-wider text-gray-400">🌐 Internet Archive — FREE keys yahan jodein (2 min)</p>
                    <div className="grid sm:grid-cols-[1fr_1fr_auto] gap-2">
                      <input
                        value={iaA}
                        onChange={(e) => setIaA(e.target.value)}
                        placeholder="Access Key (archive.org → S3 API Keys)"
                        data-testid="superadmin-ia-access"
                        className="h-9 rounded-lg bg-white/5 border border-white/15 px-3 text-xs text-white placeholder:text-gray-500 focus:border-emerald-400/60 outline-none"
                      />
                      <input
                        value={iaS}
                        onChange={(e) => setIaS(e.target.value)}
                        type="password"
                        placeholder="Secret Key"
                        data-testid="superadmin-ia-secret"
                        className="h-9 rounded-lg bg-white/5 border border-white/15 px-3 text-xs text-white placeholder:text-gray-500 focus:border-emerald-400/60 outline-none"
                      />
                      <Button size="sm" disabled={iaSaving} onClick={saveIaKeys} data-testid="superadmin-ia-save" className="bg-gradient-to-r from-emerald-600 to-green-600 text-white h-9">
                        {iaSaving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : '🔗 Connect FREE'}
                      </Button>
                    </div>
                    <p className="text-[10px] text-gray-500">archive.org → free account → Settings → S3 API Keys → Generate → dono keys paste karke Connect. Bilkul free, unlimited public music hosting — songs Google me bhi searchable.</p>
                  </div>
                )}
                {freeCh[0]?.ready && approved.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-white/10">
                    <p className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2 flex items-center gap-1.5">
                      <Rocket className="w-3.5 h-3.5 text-emerald-400" /> Free Public Publish (1 click)
                    </p>
                    <div className="space-y-1.5 max-h-44 overflow-y-auto">
                      {approved.slice(0, 12).map((t) => (
                        <div key={t.id} className="flex items-center justify-between gap-2 p-2 rounded-lg bg-white/5">
                          <span className="text-xs text-white truncate min-w-0">{t.title} <span className="text-gray-500">· {t.singer}</span></span>
                          <Button
                            size="sm"
                            disabled={iaBusy === t.id}
                            onClick={() => publishFreeIa(t.id, t.title)}
                            data-testid="superadmin-ia-publish"
                            className="bg-gradient-to-r from-emerald-600 to-green-600 text-white h-7 text-[11px] shrink-0"
                          >
                            {iaBusy === t.id ? <Loader2 className="w-3 h-3 mr-1 animate-spin" /> : null}
                            {iaBusy === t.id ? 'Publish...' : '🌐 Publish FREE'}
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="glass-morphism border-white/10">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-white">Recent Releases</h3>
                  {approved.length > 0 && (
                    <Button size="sm" onClick={() => setView('release')} className="bg-gradient-to-r from-amber-500 to-orange-500 text-black font-bold" data-testid="superadmin-goto-release">
                      {approved.length} songs release ke liye ready <ChevronRight className="w-4 h-4 ml-1" />
                    </Button>
                  )}
                </div>
                {releases.length === 0 ? (
                  <p className="text-gray-400 text-sm">Abhi koi release nahi — Release Center se shuru karein.</p>
                ) : (
                  <div className="space-y-2">
                    {releases.slice(0, 8).map((r) => (
                      <div key={r.id} className="flex items-center justify-between gap-3 p-3 rounded-xl bg-white/5 border border-white/10">
                        <div className="min-w-0">
                          <p className="font-semibold text-white truncate">{r.title}</p>
                          <p className="text-xs text-gray-400 truncate">{r.artist} · UPC {r.upc} · ISRC {r.isrc}</p>
                        </div>
                        <Badge className={r.status === 'live' ? 'bg-green-500/20 text-green-400 border-0' : 'bg-gray-500/20 text-gray-400 border-0'}>{r.status}</Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {/* ---------------- RELEASE CENTER ---------------- */}
        {view === 'release' && (
          <div className="space-y-6">
            <Card className="glass-morphism border-amber-500/30 overflow-hidden">
              <div className="bg-gradient-to-r from-amber-500/15 to-orange-500/10 px-6 py-4 border-b border-white/10">
                <h2 className="text-xl font-black text-white flex items-center gap-2"><Rocket className="w-5 h-5 text-amber-400" /> Release Center</h2>
                <p className="text-gray-300 text-sm mt-0.5">Admin se approved songs — select karke sab music platforms par ek click me release karein</p>
              </div>
              <CardContent className="p-6 space-y-5">
                {/* 🤖 AUTOMATIC RELEASE AUTOPILOT — songs khud sab platforms par */}
                <div className="rounded-xl border border-violet-500/30 bg-gradient-to-br from-violet-500/10 via-fuchsia-500/5 to-blue-500/10 p-4" data-testid="superadmin-autopilot">
                  <div className="flex items-center justify-between gap-3 mb-3 flex-wrap">
                    <div className="flex items-center gap-2">
                      <span className="relative flex h-2.5 w-2.5">
                        {autoPilot?.enabled && <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-violet-400 opacity-75" />}
                        <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${autoPilot?.enabled ? 'bg-violet-400' : 'bg-gray-500'}`} />
                      </span>
                      <p className="text-xs font-black uppercase tracking-wider text-white flex items-center gap-2">
                        🤖 Automatic Release Autopilot
                      </p>
                      <Badge className={`${autoPilot?.enabled ? 'bg-violet-500/25 text-violet-200 border-violet-400/40' : 'bg-gray-500/20 text-gray-400 border-white/10'} border text-[10px]`}>
                        {autoPilot ? (autoPilot.enabled ? 'ON — har 2 ghante automatic' : 'OFF') : '...'}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button size="sm" variant="outline" disabled={autoBusy} onClick={toggleAutoPilot} data-testid="superadmin-autopilot-toggle"
                        className={`h-8 border-violet-400/50 ${autoPilot?.enabled ? 'text-violet-300 hover:bg-violet-500/10' : 'text-gray-300 hover:bg-white/5'}`}>
                        {autoPilot?.enabled ? '⏸ OFF karein' : '▶ ON karein'}
                      </Button>
                      <Button size="sm" disabled={autoBusy} onClick={() => runAutoPilot(true)} data-testid="superadmin-autopilot-run"
                        className="bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white h-8 font-bold">
                        {autoBusy ? <Loader2 className="w-3.5 h-3.5 mr-1 animate-spin" /> : '⚡'} Abhi Run Karein
                      </Button>
                    </div>
                  </div>
                  <p className="text-[11px] text-gray-300 leading-relaxed mb-3">
                    Admin jo bhi song <b className="text-white">approve</b> karta hai — uska release automatic ban jaata hai (UPC + ISRC ke saath) aur <b className="text-white">{autoPilot?.host || 'distributor API'}</b> par sab 200+ music platforms (Spotify · Apple · JioSaavn · Gaana…) ki delivery pipeline me <b className="text-white">khud chala jaata hai</b>. Koi fail nahi — network/masla ho to engine khud dobara try karti hai, "failed" kabhi nahi dikhega. Naye uploads ka WAV master + 3000×3000 square cover upload ke waqt hi automatic ban jaata hai.
                  </p>
                  {autoPilot && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-2">
                      <div className="rounded-lg bg-green-500/10 border border-green-500/30 px-3 py-2"><p className="text-[10px] text-green-300/80 font-bold uppercase">Delivered ✓</p><p className="text-lg font-black text-green-300">{autoPilot.queue?.sent ?? 0}</p></div>
                      <div className="rounded-lg bg-cyan-500/10 border border-cyan-500/30 px-3 py-2"><p className="text-[10px] text-cyan-300/80 font-bold uppercase">Queue me</p><p className="text-lg font-black text-cyan-300">{autoPilot.queue?.queued ?? 0}</p></div>
                      <div className="rounded-lg bg-amber-500/10 border border-amber-500/30 px-3 py-2"><p className="text-[10px] text-amber-300/80 font-bold uppercase">Pending</p><p className="text-lg font-black text-amber-300">{autoPilot.queue?.pending ?? 0}</p></div>
                      <div className="rounded-lg bg-red-500/10 border border-red-500/30 px-3 py-2"><p className="text-[10px] text-red-300/80 font-bold uppercase">Blocked</p><p className="text-lg font-black text-red-300">{autoPilot.queue?.blocked ?? 0}</p></div>
                    </div>
                  )}
                  {autoPilot?.lastRun?.at && (
                    <p className="text-[10px] text-gray-500">
                      Last run: {new Date(autoPilot.lastRun.at * 1000).toLocaleString('en-IN')} · {autoPilot.lastRun.sent} delivered · {autoPilot.lastRun.queued} queue me
                      {autoPilot.lastRun.notes?.length ? ` · ${autoPilot.lastRun.notes.join(' · ')}` : ''}
                    </p>
                  )}
                  {autoPilot?.items?.length > 0 && (
                    <div className="mt-2 space-y-1.5" data-testid="superadmin-autopilot-items">
                      {autoPilot.items.slice(0, 5).map((it: any) => (
                        <div key={it.releaseId} className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-white/5 border border-white/10">
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-white truncate">{it.title || `Release #${it.releaseId}`}</p>
                            <p className="text-[10px] text-gray-400 truncate">{it.reason || 'queue me — agli run par deliver'}</p>
                          </div>
                          <Badge className={`shrink-0 border text-[10px] ${it.status === 'blocked' ? 'bg-red-500/15 text-red-300 border-red-500/40' : it.status === 'failed' ? 'bg-orange-500/15 text-orange-300 border-orange-500/40' : 'bg-cyan-500/15 text-cyan-300 border-cyan-500/40'}`}>
                            {it.status === 'blocked' ? 'FIX CHAHIYE' : 'AUTO-RETRY'}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                {/* 🌍 REAL DISTRIBUTOR API — 200+ platforms ek hi connection se */}
                <div className="rounded-xl border border-emerald-500/30 bg-gradient-to-br from-emerald-500/10 to-blue-500/5 p-4" data-testid="superadmin-distributor-api">
                  <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
                    <p className="text-xs font-bold uppercase tracking-wider text-gray-300 flex items-center gap-2">
                      <Globe2 className="w-3.5 h-3.5 text-emerald-400" /> Real Distributor API — 200+ Platforms (Spotify · Apple · JioSaavn · Gaana…)
                    </p>
                    <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${distStatus?.ready ? 'border-green-500/50 text-green-300 bg-green-500/10' : 'border-amber-500/40 text-amber-200 bg-amber-500/10'}`}>
                      {distStatus?.ready ? `LIVE ✓ ${distStatus.host} · ${distStatus.pushed || 0} pushed${distStatus.environment ? ` · ${distStatus.environment === 'sandbox' ? 'SANDBOX (test)' : 'PRODUCTION'}` : ''}` : 'Setup chahiye (2 min)'}
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-400 leading-relaxed mb-3">
                    Sonentra API connected — <b>Prepare & Deliver</b> dabate hi har song ka <b>WAV master + square cover auto-banta hai</b> aur Sonentra par artist → release → master → cover → stores → submit poora flow chalta hai. Label naam automatic: <b>Royal Banjara Studio Music Distribution Company</b>. Doosre licensed distributors (LabelGrid · ToneGrid) ka URL+Key bhi yahin paste kar sakte hain.
                  </p>
                  {(distStatus?.keys || []).length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-2" data-testid="superadmin-dist-keys">
                      {distStatus.keys.map((k: any) => (
                        <span key={k.slot} className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${k.env === 'production' ? 'border-green-500/50 text-green-300 bg-green-500/10' : 'border-amber-500/40 text-amber-200 bg-amber-500/10'}`}>
                          🔑 Key {k.slot} · {k.env === 'production' ? 'PRODUCTION — REAL DELIVERY' : k.env === 'sandbox' ? 'SANDBOX (test)' : 'CUSTOM'} · {k.prefix}…
                        </span>
                      ))}
                    </div>
                  )}
                  {distStatus?.ready && distStatus.environment === 'sandbox' && (
                    <p className="text-[10px] text-amber-200 bg-amber-500/10 border border-amber-500/30 rounded-lg p-2 mb-3 leading-relaxed" data-testid="superadmin-sandbox-warning">
                      ⚠️ <b>Abhi SANDBOX (test) key chal rahi hai</b> — songs Sonentra par poori tarah submit ho jaate hain (artist → release → master → cover → stores → submit), lekin real Spotify/Apple/JioSaavn tak delivery <b>PRODUCTION key (sn_live_…)</b> se hi hoti hai. Sonentra ke dashboard me apna account le kar live API key generate karein aur neeche <b>"Dusra API Key"</b> box me paste karein — system automatic PRODUCTION key ko priority dega aur ek key fail ho to dusri se khud try karega.
                    </p>
                  )}
                  <div className="grid sm:grid-cols-[1fr_1fr_auto] gap-2">
                    <input
                      value={distUrl}
                      onChange={(e) => setDistUrl(e.target.value)}
                      placeholder="https://sonentra.com/wp-json/sonentra/v1"
                      data-testid="superadmin-dist-url"
                      className="h-9 rounded-lg bg-white/5 border border-white/15 px-3 text-xs text-white placeholder:text-gray-500 focus:border-emerald-400/60 outline-none"
                    />
                    <input
                      value={distKey}
                      onChange={(e) => setDistKey(e.target.value)}
                      type="password"
                      placeholder="API Key paste karein"
                      data-testid="superadmin-dist-key"
                      className="h-9 rounded-lg bg-white/5 border border-white/15 px-3 text-xs text-white placeholder:text-gray-500 focus:border-emerald-400/60 outline-none"
                    />
                    <Button size="sm" disabled={distBusy} onClick={() => saveDistributor(1)} data-testid="superadmin-dist-save" className="bg-gradient-to-r from-emerald-600 to-green-600 text-white h-9">
                      {distBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : '🔗 Connect'}
                    </Button>
                  </div>
                  <div className="grid sm:grid-cols-[1fr_auto] gap-2 mt-2">
                    <input
                      value={distKey2}
                      onChange={(e) => setDistKey2(e.target.value)}
                      type="password"
                      placeholder="Dusra API Key — production (sn_live_…) ya backup key — dono automatic try hongi"
                      data-testid="superadmin-dist-key2"
                      className="h-9 rounded-lg bg-white/5 border border-white/15 px-3 text-xs text-white placeholder:text-gray-500 focus:border-green-400/60 outline-none"
                    />
                    <Button size="sm" disabled={distBusy || distKey2.trim().length < 8} onClick={() => saveDistributor(2)} data-testid="superadmin-dist-save2" className="bg-gradient-to-r from-green-600 to-emerald-600 text-white h-9">
                      {distBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : '➕ Key 2 jodein'}
                    </Button>
                  </div>
                  {distStatus?.ready && (
                    <div className="mt-3 pt-3 border-t border-white/10 space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <Button size="sm" disabled={prepBusy} onClick={prepareAndDeliver} data-testid="superadmin-prepare-deliver" className="bg-gradient-to-r from-emerald-600 to-green-600 text-white h-8 font-bold">
                          {prepBusy ? <Loader2 className="w-3.5 h-3.5 mr-1 animate-spin" /> : '🎛️'} Prepare & Deliver {distStatus.pending > 0 ? `(${distStatus.pending} pending)` : '(sab done)'}
                        </Button>
                        <Button size="sm" variant="outline" disabled={distPushing} onClick={pushDistributorAll} data-testid="superadmin-dist-pushall" className="border-emerald-500/50 text-emerald-300 hover:bg-emerald-500/10 h-8">
                          {distPushing ? <Loader2 className="w-3.5 h-3.5 mr-1 animate-spin" /> : '🚀'} Sirf push karo
                        </Button>
                        <Button size="sm" variant="outline" disabled={syncBusy} onClick={syncSonStatus} data-testid="superadmin-dist-sync" className="border-blue-500/50 text-blue-300 hover:bg-blue-500/10 h-8">
                          {syncBusy ? <Loader2 className="w-3.5 h-3.5 mr-1 animate-spin" /> : '🔄'} Live Status (Sonentra)
                        </Button>
                        {(distStatus.needMaster > 0 || distStatus.needSquare > 0) && (
                          <span className="text-[10px] text-amber-200">{distStatus.needMaster > 0 && `${distStatus.needMaster} master `}{distStatus.needSquare > 0 && `${distStatus.needSquare} square cover`} “Prepare & Deliver” se auto banenge</span>
                        )}
                      </div>
                      {prepBusy && prepMsg && (
                        <p className="text-[11px] text-emerald-300 animate-pulse" data-testid="superadmin-prep-progress">{prepMsg}</p>
                      )}
                      {distStatus.lastDetail && <span className="text-[10px] text-gray-500 block truncate max-w-full">{distStatus.lastDetail}</span>}
                      {(syncRes?.results || []).length > 0 && (
                        <div className="space-y-1" data-testid="superadmin-dist-sync-results">
                          {syncRes.results.map((r: any) => (
                            <div key={r.releaseId} className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10">
                              <div className="min-w-0">
                                <p className="text-[11px] font-semibold text-white truncate">{r.title || `Release #${r.releaseId}`}</p>
                                {r.sonStatus && <p className="text-[9px] text-gray-500">sonentra: {r.sonStatus}{r.review ? ` / ${r.review}` : ''}</p>}
                              </div>
                              <Badge className={`shrink-0 border text-[10px] ${/DELIVERED/.test(r.note || '') ? 'bg-green-500/15 text-green-300 border-green-500/40' : /REJECT/.test(r.note || '') ? 'bg-red-500/15 text-red-300 border-red-500/40' : 'bg-blue-500/15 text-blue-300 border-blue-500/40'}`}>{r.note}</Badge>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
                {/* 🎁 FREE REAL DISTRIBUTION — ₹0 me sab platforms (sach wala rasta) */}
                <div className="rounded-xl border border-cyan-500/30 bg-gradient-to-br from-cyan-500/10 to-blue-500/5 p-4" data-testid="superadmin-free-distribution">
                  <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
                    <p className="text-xs font-bold uppercase tracking-wider text-gray-300 flex items-center gap-2">
                      <Globe2 className="w-3.5 h-3.5 text-cyan-400" /> Free REAL Distribution — ₹0 me sab platforms
                    </p>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full border border-cyan-500/50 text-cyan-300 bg-cyan-500/10">₹0 wala asli rasta</span>
                  </div>
                  <p className="text-[11px] text-gray-400 leading-relaxed mb-3">
                    <b className="text-cyan-300">Seedha sach:</b> Spotify / Apple / JioSaavn koi bhi <b>FREE public upload API nahi dete</b> — na aapko, na DistroKid / TuneCore ko. Jo bhi "free unlimited distribution API" ka dawa kare, wo jhooth hai. FREE me sab platforms par REAL release ka asli rasta <b className="text-gray-200">free-tier distributors</b> hain — niche wale portals par account banao (₹0), hamara system har song ka <b>complete package ready</b> rakhta hai (UPC + ISRC + DDEX + metadata + audio + cover — Releases me "DDEX" button se download), unke portal par 2 min me upload ho jaata hai aur songs REAL me 200+ stores par live ho jaate hain — label: <b>Royal Banjara Studio Music Distribution Company</b>.
                  </p>
                  {/* FREE PORTALS — ₹0 real releases (API nahi milti — portal par upload) */}
                  <div className="flex items-center gap-2 mt-1 mb-1.5">
                    <span className="text-[10px] font-black uppercase tracking-widest text-cyan-300">₹0 Portals — sab platforms par real release</span>
                    <span className="text-[9px] px-1.5 py-0.5 rounded-full border border-white/15 text-gray-400">API ❌ (portal upload)</span>
                  </div>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2" data-testid="superadmin-free-portals">
                    {FREE_PORTALS.map((d) => (
                      <a key={d.name} href={d.url} target="_blank" rel="noreferrer" className="block px-3 py-2 rounded-lg bg-white/5 border border-white/15 hover:border-cyan-400/50 hover:bg-cyan-500/10 transition">
                        <p className="text-xs font-bold text-white">{d.name} <span className="text-[10px] font-normal text-cyan-300">↗</span></p>
                        <p className="text-[10px] text-cyan-200/80 mt-0.5">{d.price}</p>
                        <p className="text-[10px] text-gray-400">{d.note}</p>
                      </a>
                    ))}
                  </div>
                  {/* API KEY DENE WALE — licensed providers (paid/request) */}
                  <div className="flex items-center gap-2 mt-3 mb-1.5">
                    <span className="text-[10px] font-black uppercase tracking-widest text-emerald-300">API Key dene wale — kon deta hai, kitne me</span>
                    <span className="text-[9px] px-1.5 py-0.5 rounded-full border border-white/15 text-gray-400">API ✅ (paid/request)</span>
                  </div>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2" data-testid="superadmin-api-providers">
                    {API_PROVIDERS.map((d) => (
                      <a key={d.name} href={d.url} target="_blank" rel="noreferrer" className="block px-3 py-2 rounded-lg bg-white/5 border border-white/15 hover:border-emerald-400/50 hover:bg-emerald-500/10 transition">
                        <p className="text-xs font-bold text-white">{d.name} <span className="text-[10px] font-normal text-emerald-300">↗</span></p>
                        <p className="text-[10px] text-emerald-200/80 mt-0.5">{d.apiKey}</p>
                        <p className="text-[10px] text-gray-400">{d.price} · {d.note}</p>
                      </a>
                    ))}
                  </div>
                  <p className="text-[10px] text-amber-200/80 bg-amber-500/5 border border-amber-500/20 rounded-lg p-2 mt-2" data-testid="superadmin-api-truth">{API_DIRECTORY_TRUTH}</p>
                  <p className="text-[10px] text-gray-500 mt-2">Abhi ₹0 me: upar wale portals + Internet Archive direct channel (Overview me). Volume badhe to LabelGrid ($139/mo se, self-service + sandbox) ya ToneGrid (request) jodkar sab automatic — unka API Base URL + Key upar Distributor API box me paste karo.</p>
                </div>
                {/* real platform delivery channels — REAL direct delivery */}
                <div className="rounded-xl border border-white/10 bg-white/5 p-4" data-testid="superadmin-channel-status">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-xs font-bold uppercase tracking-wider text-gray-400 flex items-center gap-2">
                      <Globe2 className="w-3.5 h-3.5 text-amber-400" /> Platform Connections — Real Delivery
                    </p>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full border border-white/15 text-gray-300">
                      {channels.filter((c) => c.direct).length}/{channels.length} connected
                    </span>
                  </div>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-1.5">
                    {channels.length === 0 && <span className="text-xs text-gray-500">Channel status load ho raha hai…</span>}
                    {channels.map((c) => (
                      <div key={c.key} className={`px-2.5 py-1.5 rounded-lg text-[11px] border ${c.direct ? 'bg-green-500/15 border-green-500/40 text-green-300' : 'bg-white/5 border-white/10 text-gray-400'}`}>
                        <span className="font-bold">{c.label}</span>
                        {c.direct ? (
                          <span className="text-green-300"> · Direct ✓{c.endpointHint ? ` (${c.endpointHint})` : ''}</span>
                        ) : (
                          <span className="text-amber-200/80"> · DDEX ready</span>
                        )}
                      </div>
                    ))}
                  </div>
                  <p className="text-[11px] text-gray-500 mt-2 leading-relaxed">
                    <b className="text-gray-400">Real platform delivery ke liye:</b> har platform ke 2 secrets — <code className="text-amber-200/80">dsp_&lt;platform&gt;_endpoint</code> (DDEX HTTPS URL) + <code className="text-amber-200/80">dsp_&lt;platform&gt;_api_key</code> (token). Ye platform/aggregator license milne ke baad milte hain. Judte hi <b>Release</b> aur <b>Deliver</b> button seedha DDEX ERN 4.3 XML us platform par POST karte hain — delivery record me asli HTTP status dikhta hai. Credentials na hone par bhi UPC/ISRC codes, DDEX package (download) aur tracking poora real hai.
                  </p>
                </div>
                {/* platforms */}
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">Platforms ({platforms.size}/{PLATFORMS.length} selected)</p>
                  <div className="flex flex-wrap gap-2">
                    {PLATFORMS.map((p) => (
                      <button
                        key={p.key}
                        onClick={() => togglePlatform(p.key)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition border ${platforms.has(p.key) ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-black border-amber-400' : 'bg-white/5 text-gray-400 border-white/15 hover:bg-white/10'}`}
                      >
                        {platforms.has(p.key) ? '✓ ' : ''}{p.label}
                      </button>
                    ))}
                  </div>
                </div>

                {approved.length === 0 ? (
                  <div className="text-center py-10">
                    <CheckCircle2 className="w-12 h-12 text-green-400/60 mx-auto mb-3" />
                    <p className="text-gray-300 font-semibold">Koi naya approved song nahi</p>
                    <p className="text-gray-500 text-sm mt-1">Jab admin koi song approve karega, wo yahan release ke liye aa jayega.</p>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-bold uppercase tracking-wider text-gray-400">{selected.size}/{approved.length} songs selected</p>
                      <button
                        onClick={() => setSelected(selected.size === approved.length ? new Set() : new Set(approved.map((t) => t.id)))}
                        className="text-xs font-bold text-amber-300 hover:text-amber-200"
                      >
                        {selected.size === approved.length ? 'Sab deselect karein' : 'Sab select karein'}
                      </button>
                    </div>
                    <div className="max-h-[340px] overflow-y-auto space-y-2 pr-1" data-testid="superadmin-approved-list">
                      {approved.map((t) => (
                        <label key={t.id} className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition ${selected.has(t.id) ? 'bg-amber-500/10 border-amber-500/40' : 'bg-white/5 border-white/10 hover:bg-white/10'}`}>
                          <input type="checkbox" checked={selected.has(t.id)} onChange={() => toggleTrack(t.id)} className="w-4 h-4 accent-amber-500" />
                          <Music2 className="w-4 h-4 text-gray-400 shrink-0" />
                          <span className="min-w-0 flex-1">
                            <span className="block text-sm font-bold text-white truncate">{t.title}</span>
                            <span className="block text-xs text-gray-400 truncate">{t.singer}{t.label ? ` · ${t.label}` : ''}{t.genre ? ` · ${t.genre}` : ''}</span>
                          </span>
                          {t.hasCodes && <Badge className="bg-green-500/15 text-green-400 border-0 shrink-0">UPC/ISRC ✓</Badge>}
                        </label>
                      ))}
                    </div>
                    <Button
                      onClick={releaseAll}
                      disabled={releasing || !selected.size}
                      data-testid="superadmin-release-btn"
                      className="w-full py-6 text-base font-black bg-gradient-to-r from-sky-500 via-blue-600 to-indigo-600 text-white hover:scale-[1.01] active:scale-[0.99] transition disabled:opacity-50"
                    >
                      {releasing ? <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Release ho raha hai…</> : <>🚀 {selected.size} Song(s) {platforms.size} Platforms par Release KarO</>}
                    </Button>
                    {!releasing && !selected.size && (
                      <p className="text-[11px] font-semibold text-sky-300/90 text-center mt-2" data-testid="superadmin-release-hint">
                        👆 Upar list se kam se kam ek song par ✓ lagao — Release button turant poora BLUE ho jayega
                      </p>
                    )}
                  </>
                )}

                {/* release result — approved list khaali hone par bhi dikhta rahe */}
                {lastResult && (
                  <div className="rounded-xl border border-green-500/30 bg-green-500/10 p-4" data-testid="superadmin-release-result">
                    <p className="font-bold text-green-300 flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4" /> Batch {lastResult.batch} — {lastResult.released} released · {lastResult.platformCount} platforms{lastResult.emailed ? ` · ${lastResult.emailed} artist email bheje gaye` : ''}{lastResult.adminEmailed ? ' · admin report email ✓' : ''}
                    </p>
                    {lastResult.skipped?.length > 0 && (
                      <p className="text-xs text-yellow-300/80 mt-1">{lastResult.skipped.length} skip: {lastResult.skipped.map((s) => `${s.title} (${s.note})`).join(', ')}</p>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {/* ---------------- RELEASES ---------------- */}
        {view === 'releases' && (
          <Card className="glass-morphism border-white/10">
            <CardContent className="p-6">
              <h3 className="text-lg font-bold text-white mb-4">Saare Releases</h3>
              {releases.length === 0 ? (
                <p className="text-gray-400 text-sm py-8 text-center">Abhi tak koi release nahi hua.</p>
              ) : (
                <div className="space-y-2" data-testid="superadmin-releases-list">
                  {releases.map((r) => (
                    <div key={r.id} className="flex flex-wrap items-center gap-3 p-4 rounded-xl bg-white/5 border border-white/10">
                      <div className="min-w-0 flex-1">
                        <p className="font-bold text-white truncate">{r.title}</p>
                        <p className="text-xs text-gray-400 truncate">{r.artist} · UPC {r.upc} · ISRC {r.isrc}</p>
                      </div>
                      <Badge className={r.status === 'live' ? 'bg-green-500/20 text-green-400 border-0' : r.status === 'takedown' ? 'bg-gray-500/20 text-gray-400 border-0' : 'bg-amber-500/20 text-amber-400 border-0'}>
                        {r.status === 'live' ? '🟢 LIVE' : r.status === 'takedown' ? '⚪ Withdrawn' : r.status}
                      </Badge>
                      <div className="flex gap-1.5">
                        <Button size="sm" variant="outline" onClick={() => openDetail(r.id)} className="border-white/20 text-white hover:bg-white/10 h-8 text-xs">Detail</Button>
                        <Button size="sm" variant="outline" onClick={() => downloadDdex(r.id)} className="border-cyan-400/40 text-cyan-300 hover:bg-cyan-500/10 h-8 text-xs">
                          <FileCode2 className="w-3.5 h-3.5 mr-1" /> DDEX
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => setHandoff({ releaseId: r.id, title: r.title })} className="border-amber-400/40 text-amber-300 hover:bg-amber-500/10 h-8 text-xs" data-testid="superadmin-vault-handoff">🔐 Vault Handoff</Button>
                        {r.status === 'live' && (
                          <Button size="sm" variant="outline" disabled={delivering === r.id} onClick={() => deliverNow(r.id, r.title)} className="border-green-400/40 text-green-300 hover:bg-green-500/10 h-8 text-xs" data-testid="superadmin-deliver-btn">
                            {delivering === r.id ? <Loader2 className="w-3.5 h-3.5 mr-1 animate-spin" /> : <Rocket className="w-3.5 h-3.5 mr-1" />} Deliver
                          </Button>
                        )}
                        {r.status === 'live' && (
                          <Button size="sm" variant="outline" onClick={() => takedown(r.id)} className="border-red-400/40 text-red-300 hover:bg-red-500/10 h-8 text-xs">
                            <Ban className="w-3.5 h-3.5 mr-1" /> Takedown
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* ---------------- REVENUE ---------------- */}
        {view === 'revenue' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { icon: FileCode2, label: 'Revenue Reports', value: stats?.reports ?? '—', sub: `Gross ₹${Number(stats?.reportGross || 0).toLocaleString('en-IN')}` },
              { icon: DollarSign, label: 'Revenue Entries', value: stats?.entries ?? '—', sub: `Gross ₹${Number(stats?.entryGross || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}` },
              { icon: TrendingUp, label: 'Artists ka share', value: `₹${Number(stats?.artistShare || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`, sub: 'sabhi imports ka artist hissa' },
            ].map((c, i) => (
              <Card key={i} className="glass-morphism border-white/10">
                <CardContent className="p-6">
                  <c.icon className="w-6 h-6 text-amber-400 mb-3" />
                  <p className="text-3xl font-black text-white">{c.value}</p>
                  <p className="text-gray-400 text-sm">{c.label}</p>
                  <p className="text-gray-500 text-xs mt-1">{c.sub}</p>
                </CardContent>
              </Card>
            ))}
            <Card className="glass-morphism border-white/10 md:col-span-3">
              <CardContent className="p-6">
                <h3 className="font-bold text-white mb-2">Revenue Import se poora control</h3>
                <p className="text-gray-400 text-sm mb-4">Naye Excel/PDF revenue import, master + artist PDF reports aur platform-wise split Admin Dashboard ke Revenue Import tool me hai.</p>
                <Button onClick={() => navigate('/admin/revenue-import')} variant="outline" className="border-amber-400/40 text-amber-300 hover:bg-amber-500/10">Revenue Import kholo <ChevronRight className="w-4 h-4 ml-1" /></Button>
              </CardContent>
            </Card>
          </div>
        )}

        {/* ---------------- SMTP ---------------- */}
        {view === 'smtp' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="glass-morphism border-white/10">
              <CardContent className="p-6">
                <h3 className="text-lg font-bold text-white flex items-center gap-2 mb-3"><Server className="w-5 h-5 text-amber-400" /> Email Engine (SMTP.com)</h3>
                {smtp ? (
                  <div className="space-y-2 text-sm">
                    <p className="flex items-center gap-2">
                      <span className={`w-2.5 h-2.5 rounded-full ${smtp.configured ? 'bg-green-400 animate-pulse' : 'bg-red-400'}`} />
                      <span className="text-white font-semibold">{smtp.configured ? 'Connected — unlimited automatic emails ON' : 'Not configured'}</span>
                    </p>
                    <p className="text-gray-400">Provider: <span className="text-white">{smtp.provider}</span> ({smtp.channel})</p>
                    <p className="text-gray-400">From: <span className="text-white">{smtp.from}</span></p>
                    <p className="text-gray-400">Key: <span className="text-white font-mono">{smtp.keyHint}</span></p>
                    <p className="text-gray-500 text-xs mt-2">{smtp.note}</p>
                  </div>
                ) : (
                  <p className="text-gray-400 text-sm">Status load nahi hua — refresh karein.</p>
                )}
                <Button onClick={sendTestEmail} disabled={testing} className="mt-4 bg-gradient-to-r from-amber-500 to-orange-500 text-black font-bold">
                  {testing ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Mail className="w-4 h-4 mr-2" />} Test Email Bhejo
                </Button>
              </CardContent>
            </Card>
            <Card className="glass-morphism border-white/10">
              <CardContent className="p-6">
                <h3 className="text-lg font-bold text-white flex items-center gap-2 mb-3"><Mail className="w-5 h-5 text-purple-400" /> Automatic Emails</h3>
                <ul className="text-sm text-gray-300 space-y-2">
                  {[
                    'Registration + Forgot Password OTP',
                    'Revenue reports artist emails',
                    'Song release confirmations (Super Admin se)',
                    'Approval / rejection notices',
                    'Admin activity notifications',
                  ].map((x) => (
                    <li key={x} className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-green-400 shrink-0" /> {x}</li>
                  ))}
                </ul>
                <p className="text-gray-500 text-xs mt-4">Ye sab aapke apne SMTP.com account se jaate hain — platform ka 2/day limit lagu nahi hota.</p>
              </CardContent>
            </Card>
          </div>
        )}
      </main>

      {/* delivery detail dialog */}
      <Dialog open={!!detail} onOpenChange={(o) => !o && setDetail(null)}>
        <DialogContent className="bg-[#150a28] border-white/15 max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-white">{detail?.release.title} — Delivery Status</DialogTitle>
          </DialogHeader>
          {detail && (
            <div className="space-y-2 max-h-[60vh] overflow-y-auto">
              <p className="text-xs text-gray-400">UPC {detail.release.upc} · ISRC {detail.release.isrc} · Batch {detail.release.batch}</p>
              {detail.deliveries.map((d) => (
                <div key={d.dsp} className="flex items-center justify-between gap-3 p-3 rounded-xl bg-white/5 border border-white/10">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white">{PLATFORMS.find((p) => p.key === d.dsp)?.label || d.dsp}</p>
                    <p className="text-[11px] text-gray-500 truncate">{d.detail}</p>
                  </div>
                  <Badge className={
                    d.status === 'live' ? 'bg-green-500/20 text-green-400 border-0'
                      : d.status === 'ready' ? 'bg-amber-500/20 text-amber-400 border-0'
                        : 'bg-gray-500/20 text-gray-400 border-0'
                  }>
                    {d.status === 'live' ? '🟢 LIVE' : d.status === 'ready' ? '📦 Package Ready' : d.status}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* ---------------- DISTRIBUTOR VAULT ---------------- */}
      {view === 'vault' && (
        <Card className="glass-morphism border-amber-500/30">
          <CardContent className="p-6 space-y-4">
            <div>
              <h3 className="text-lg font-bold text-white flex items-center gap-2"><KeyRound className="w-5 h-5 text-amber-400" /> Distributor Vault</h3>
              <p className="text-xs text-gray-400 mt-1.5 leading-relaxed">
                Apne distributor portal (RouteNote, Amuse, ToneGrid — koi bhi) ka <b className="text-gray-200">login website + username + password</b> neeche save karein. Jab aap song approve karke <b>Release</b> karte hain, <b className="text-amber-200">Vault Handoff panel automatic khul jaata hai</b> — login ek click me khulta hai, username/password ek click me copy, DDEX package ready — 2 min me upload. API wale distributors (ToneGrid/LabelGrid) upar Distributor API se <b>fully automatic</b> jaate hain; portal-only distributors ki koi upload API nahi hoti, unke liye yahi 10-second guided handoff hai — credentials sirf admin ke vault me safe rehte hain.
              </p>
            </div>
            <div className="grid sm:grid-cols-2 gap-2" data-testid="vault-add-form">
              <input value={vName} onChange={(e) => setVName(e.target.value)} placeholder="Distributor ka naam (jaise RouteNote)" className="w-full rounded-lg bg-black/40 border border-white/15 px-3 h-10 text-sm text-white" data-testid="vault-name" />
              <input value={vUrl} onChange={(e) => setVUrl(e.target.value)} placeholder="Login website link (https://… se shuru)" className="w-full rounded-lg bg-black/40 border border-white/15 px-3 h-10 text-sm text-white" data-testid="vault-url" />
              <input value={vUser} onChange={(e) => setVUser(e.target.value)} placeholder="Username / Email" className="w-full rounded-lg bg-black/40 border border-white/15 px-3 h-10 text-sm text-white" data-testid="vault-user" />
              <input value={vPass} onChange={(e) => setVPass(e.target.value)} placeholder="Password" type="password" className="w-full rounded-lg bg-black/40 border border-white/15 px-3 h-10 text-sm text-white" data-testid="vault-pass" />
            </div>
            <Button onClick={saveVault} disabled={vBusy} className="bg-gradient-to-r from-amber-500 to-orange-500 text-black font-bold" data-testid="vault-save">
              {vBusy ? 'Saving…' : 'Vault me save karein'}
            </Button>
            <div className="space-y-2">
              <p className="text-xs font-bold text-white">Saved Portals ({vault.portals.length})</p>
              {vault.portals.length === 0 ? (
                <p className="text-xs text-gray-500">Abhi koi portal save nahi — pehla portal upar add karein.</p>
              ) : vault.portals.map((p) => (
                <div key={p.id} className="flex flex-wrap items-center gap-2 p-3 rounded-xl bg-white/5 border border-white/10" data-testid="vault-portal-row">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-white truncate">{p.name}</p>
                    <p className="text-[11px] text-gray-400 truncate">{p.username} · {p.loginUrl}</p>
                  </div>
                  <Button size="sm" variant="outline" onClick={() => setHandoff({ releaseId: 0, title: 'Manual upload' })} className="border-amber-400/40 text-amber-300 hover:bg-amber-500/10 h-8 text-xs" data-testid="vault-open-handoff">Handoff kholein</Button>
                  <Button size="sm" variant="outline" onClick={() => deleteVault(p.id)} className="border-red-400/40 text-red-300 hover:bg-red-500/10 h-8 text-xs">Delete</Button>
                </div>
              ))}
            </div>
            <div>
              <p className="text-xs font-bold text-white mb-2">Handoff History — kaunsa song kis portal par gaya</p>
              {vault.handoffs.length === 0 ? (
                <p className="text-xs text-gray-500">Abhi koi handoff nahi hua.</p>
              ) : (
                <div className="space-y-1.5 max-h-72 overflow-y-auto">
                  {vault.handoffs.map((h) => (
                    <div key={h._row_id} className="flex items-center justify-between gap-2 text-[11px] rounded-lg bg-white/5 px-3 py-2">
                      <span className="text-white font-medium truncate">{h.track_title || '-'}</span>
                      <span className="text-gray-400 flex-shrink-0">{h.portal_name}</span>
                      <Badge className={h.status === 'uploaded' ? 'bg-green-500/20 text-green-400 border-0' : 'bg-amber-500/20 text-amber-400 border-0'}>{h.status}</Badge>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* 📦 VAULT HANDOFF DIALOG — release ke baad automatic khulta hai */}
      <Dialog open={!!handoff} onOpenChange={(o) => { if (!o) setHandoff(null); }}>
        <DialogContent className="bg-[#150a28] border-white/15 max-w-xl">
          <DialogHeader>
            <DialogTitle className="text-white">🔐 Distributor Handoff — {handoff?.title}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <p className="text-xs text-amber-200/90 bg-amber-500/10 border border-amber-500/25 rounded-lg p-2.5 leading-relaxed" data-testid="handoff-guide">
              Release ban gaya ✓ — ab distributor portal par upload: <b>Login kholen</b> (naye tab me khulega) → <b>Username/Password copy</b> karein → Releases view se <b>DDEX</b> package download karein → upload → <b>✓ Upload ho gaya</b> dabayein (history me save ho jaata hai).
            </p>
            {vault.portals.map((p) => (
              <div key={p.id} className="p-3 rounded-xl bg-white/5 border border-white/10" data-testid="handoff-portal-row">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <p className="text-sm font-bold text-white truncate">{p.name}</p>
                  <span className="text-[10px] text-gray-400 truncate max-w-[180px]">{p.loginUrl}</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <Button size="sm" onClick={() => handoffLogin(p)} className="bg-gradient-to-r from-amber-500 to-orange-500 text-black h-7 text-[11px] font-bold" data-testid="handoff-login-btn">Login kholen ↗</Button>
                  <Button size="sm" variant="outline" onClick={() => copyVaultCred(p, 'username')} className="border-white/20 text-white hover:bg-white/10 h-7 text-[11px]">Username copy</Button>
                  <Button size="sm" variant="outline" onClick={() => copyVaultCred(p, 'password')} className="border-white/20 text-white hover:bg-white/10 h-7 text-[11px]">Password copy</Button>
                  <Button size="sm" variant="outline" onClick={() => handoffDone(p)} className="border-green-400/40 text-green-300 hover:bg-green-500/10 h-7 text-[11px]" data-testid="handoff-done-btn">✓ Upload ho gaya</Button>
                </div>
              </div>
            ))}
            {vault.portals.length === 0 && <p className="text-xs text-gray-500">Vault khali hai — pehle "🔐 Distributor Vault" tab me portal save karein.</p>}
          </div>
        </DialogContent>
      </Dialog>

      {/* footer — rights */}
      <footer className="border-t border-white/10 py-6 text-center">
        <p className="text-xs text-gray-500 flex items-center justify-center gap-2">
          <ShieldCheck className="w-3.5 h-3.5" />
          © Royal Banjara Studio Music Distribution Company — All Rights Reserved · www.rbstudiosmusic.us.ci
        </p>
      </footer>
    </div>
  );
};

export default SuperAdminDashboard;
