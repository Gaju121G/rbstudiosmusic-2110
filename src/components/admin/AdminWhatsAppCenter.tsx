import { useCallback, useEffect, useState } from 'react';
import { MessageCircle, RefreshCw, CheckCircle, XCircle, ExternalLink, Cloud, Bot, Zap, Wand2, Megaphone, RotateCcw, Users, Smartphone, Stethoscope, QrCode, Loader2, PartyPopper, Link2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import functions from '@/lib/shared/kliv-functions.js';
import { toast } from 'sonner';
import WhatsAppConnectCard from '@/components/WhatsAppConnectCard';
import { providerLabel, parseWaPaste, WA_GATEWAY_STEPS, gatewayStateHint } from '@/lib/whatsapp';

type OverviewRes = {
  ok?: boolean;
  connectedCount?: number;
  totalUsers?: number;
  reachableViaGateway?: number;
  connected?: Array<{ userId: string; name: string; phone: string; provider?: string; providerLabel?: string }>;
};
type LogRow = { user_id?: string; phone?: string; kind?: string; status?: string; detail?: string; provider?: string; sent_at?: number };
type GatewayRes = { ok?: boolean; configured?: boolean; instanceHint?: string; state?: string };
type CloudRes = { ok?: boolean; configured?: boolean; phoneIdHint?: string; template?: string; optIn?: string; optInLink?: string; message?: string; error?: string; verify?: { valid?: boolean; displayPhone?: string; verifiedName?: string; quality?: string; error?: string; isTestNumber?: boolean } | null };
type TgStatusRes = { ok?: boolean; botSet?: boolean; botUsername?: string; botError?: string; connectedCount?: number; link?: string };
type SmsDiag = { devices?: Array<{ provider?: string; label?: string; configured?: boolean; online?: boolean; lastSeen?: string; detail?: string }>; summary?: string; onlineCount?: number; f2sBlocked?: boolean; capHit?: boolean };
type LinkListRes = { ok?: boolean; active?: Array<{ userId: string; name: string; code: string; expiresIn: number }>; verifiedCount?: number; error?: string };
type WuStatusRes = { ok?: boolean; configured?: boolean; keyHint?: string; accountId?: string; ready?: boolean; wrongIdSaved?: boolean; lastError?: string; disconnectReason?: string; message?: string; error?: string };
type WuPairRes = { ok?: boolean; code?: string; expiresAt?: string; steps?: string[]; error?: string };

// ADMIN WHATSAPP CENTER v3 — "ek FREE key, sabko automatic":
//   1) Studio apni FREE Green API key yahan save karta hai (smart paste — id:token,
//      URL ya JSON sab chalega) → LIVE check turant hota hai.
//   2) Artists/labels sirf apna number save karte hain → sabko automatic WhatsApp.
//   3) Broadcast tool — announcement sabko ek click me.
//   4) Auto-retry — fail hue messages har 2 ghante me khud dobara jaate hain.
export default function AdminWhatsAppCenter() {
  const [overview, setOverview] = useState<OverviewRes>({});
  const [log, setLog] = useState<LogRow[]>([]);
  const [gateway, setGateway] = useState<GatewayRes>({});
  const [gwInstance, setGwInstance] = useState('');
  const [gwToken, setGwToken] = useState('');
  const [gwBusy, setGwBusy] = useState(false);
  const [gwMsg, setGwMsg] = useState<{ ok?: boolean; text?: string }>({});
  const [paste, setPaste] = useState('');
  const [cloud, setCloud] = useState<CloudRes>({});
  const [cloudPhoneId, setCloudPhoneId] = useState('');
  const [cloudToken, setCloudToken] = useState('');
  const [cloudTemplate, setCloudTemplate] = useState('');
  const [cloudOptIn, setCloudOptIn] = useState('');
  const [cloudBusy, setCloudBusy] = useState(false);
  const [cloudMsg, setCloudMsg] = useState<{ ok?: boolean; text?: string }>({});
  const [cloudTestPhone, setCloudTestPhone] = useState('');
  const [cloudTestBusy, setCloudTestBusy] = useState(false);
  const [cloudTestMsg, setCloudTestMsg] = useState<{ ok?: boolean; text?: string }>({});
  const [tg, setTg] = useState<TgStatusRes>({});
  const [tgToken, setTgToken] = useState('');
  const [tgBusy, setTgBusy] = useState(false);
  const [broadcastText, setBroadcastText] = useState('');
  const [broadcastBusy, setBroadcastBusy] = useState(false);
  const [broadcastMsg, setBroadcastMsg] = useState<{ ok?: boolean; text?: string }>({});
  const [retryBusy, setRetryBusy] = useState(false);
  const [retryMsg, setRetryMsg] = useState<{ ok?: boolean; text?: string }>({});
  const [loading, setLoading] = useState(true);
  const [wv, setWv] = useState<{ gatewayPhone?: string; waMeLink?: string; verified?: boolean }>({});
  const [gwPhone, setGwPhone] = useState('');
  const [gwPhoneBusy, setGwPhoneBusy] = useState(false);
  const [smsDiag, setSmsDiag] = useState<SmsDiag | null>(null);
  const [smsBusy, setSmsBusy] = useState(false);
  // v6 — IN-APP QR RELINK: gateway logout ho jaye to console jane ki zaroorat
  // nahi — dashboard me hi QR dikhega, phone se scan karo, LIVE ho gaya
  const [qrOpen, setQrOpen] = useState(false);
  const [qrUrl, setQrUrl] = useState('');
  const [qrBusy, setQrBusy] = useState(false);
  const [qrErr, setQrErr] = useState('');
  const [qrLive, setQrLive] = useState(false);
  const [qrAuto, setQrAuto] = useState(false);
  // REAL LINK — code se asli WhatsApp verify (live codes + incoming check)
  const [linkData, setLinkData] = useState<LinkListRes>({});
  const [linkBusy, setLinkBusy] = useState(false);
  const [linkMsg, setLinkMsg] = useState<{ ok?: boolean; text?: string }>({});
  // WUAPI v7 — aapka APNA WhatsApp number (cascade me SABSE PEHLE, free 2000/month)
  const [wu, setWu] = useState<WuStatusRes>({});
  const [wuKey, setWuKey] = useState('');
  const [wuBusy, setWuBusy] = useState(false);
  const [wuMsg, setWuMsg] = useState<{ ok?: boolean; text?: string }>({});
  const [wuPairPhone, setWuPairPhone] = useState('');
  const [wuPairBusy, setWuPairBusy] = useState(false);
  const [wuPairCode, setWuPairCode] = useState('');
  const [wuPairAuto, setWuPairAuto] = useState(false);
  const [wuTestBusy, setWuTestBusy] = useState(false);
  const [wuTestMsg, setWuTestMsg] = useState<{ ok?: boolean; text?: string }>({});

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [o, l, g, c, t, w] = await Promise.all([
        functions.post<OverviewRes>('wa-notify', { action: 'overview' }).catch(() => ({}) as OverviewRes),
        functions.post<{ log?: LogRow[] }>('wa-notify', { action: 'log' }).catch(() => ({ log: [] })),
        functions.post<GatewayRes>('wa-notify', { action: 'gateway-status' }).catch(() => ({}) as GatewayRes),
        functions.post<CloudRes>('wa-notify', { action: 'gateway-cloud-status' }).catch(() => ({}) as CloudRes),
        functions.post<TgStatusRes>('tg-notify', { action: 'status' }).catch(() => ({}) as TgStatusRes),
        functions.post<WuStatusRes>('wa-notify', { action: 'wuapi-status' }).catch(() => ({}) as WuStatusRes),
      ]);
      setOverview(o || {});
      setLog(l?.log || []);
      setGateway(g || {});
      setCloud(c || {});
      setTg(t || {});
      setWu(w || {});
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    functions.post<{ gatewayPhone?: string; waMeLink?: string; verified?: boolean }>('wa-verify', { action: 'status' })
      .then((r) => { setWv(r || {}); })
      .catch(() => { /* optional */ });
  }, []);

  // QR laao — Green API se live QR base64 me aata hai
  const fetchQr = useCallback(async () => {
    setQrBusy(true); setQrErr(''); setQrLive(false);
    try {
      const r = await functions.post<{ ok?: boolean; qrDataUrl?: string; alreadyAuthorized?: boolean; state?: string; error?: string }>('wa-notify', { action: 'gateway-qr' });
      if (r?.alreadyAuthorized) {
        setQrLive(true);
        setQrUrl('');
        setGateway((g) => ({ ...g, state: 'authorized' }));
      } else if (r?.qrDataUrl) {
        setQrUrl(r.qrDataUrl);
        setQrAuto(true);
      } else {
        setQrErr(r?.error || 'QR nahi mila — thodi der baad dobara try karein');
      }
    } catch (e) {
      const m = String((e as Error)?.message || '').slice(0, 160);
      setQrErr(m || 'QR nahi mila — thodi der baad dobara try karein');
    } finally { setQrBusy(false); }
  }, []);

  const closeQr = () => { setQrOpen(false); setQrAuto(false); setQrUrl(''); setQrErr(''); };

  // Pairing code diya gaya hai to har 5s wuapi-status check karo — phone par
  // link hote hi khud LIVE detect hokar test message bhej dega
  useEffect(() => {
    if (!wuPairAuto || wu?.ready) return;
    let stop = false;
    const t = setInterval(async () => {
      try {
        const r = await functions.post<WuStatusRes>('wa-notify', { action: 'wuapi-status' });
        if (stop) return;
        setWu(r || {});
        if (r?.ready) {
          setWuPairAuto(false);
          setWuPairCode('');
          toast.success('WhatsApp LIVE ho gaya ✓ — automatic messages ab aapke number se jaayenge');
          functions.post('wa-notify', { action: 'wuapi-test' }).catch(() => {});
          load();
        }
      } catch { /* poll continue */ }
    }, 5000);
    return () => { stop = true; clearInterval(t); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wuPairAuto, wu?.ready]);

  // QR khula hai to har 3.5s state check karo — scan hote hi khud LIVE
  // detect hoga, test message jayega aur card band ho jayega
  useEffect(() => {
    if (!qrAuto || !qrOpen || qrLive) return;
    let stop = false;
    const t = setInterval(async () => {
      try {
        const r = await functions.post<GatewayRes>('wa-notify', { action: 'gateway-status' });
        if (stop) return;
        if (r?.state === 'authorized') {
          setQrLive(true);
          setGateway(r);
          toast.success('WhatsApp gateway LIVE ho gaya ✓ — automatic messages ab sabko jaayenge');
          functions.post<{ sent?: boolean }>('wa-notify', { action: 'test' }).catch(() => {});
          load();
          setTimeout(() => { closeQr(); }, 2500);
        }
      } catch { /* poll continue */ }
    }, 3500);
    return () => { stop = true; clearInterval(t); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [qrAuto, qrOpen, qrLive]);

  const saveGwPhone = async () => {
    if (gwPhone.replace(/\D/g, '').length < 10) { toast.error('Studio ka WhatsApp number daalein (10 digit)'); return; }
    setGwPhoneBusy(true);
    try {
      const r = await functions.post<{ ok?: boolean; message?: string; error?: string }>('wa-verify', { action: 'gateway-phone-save', phone: gwPhone });
      if (r?.ok) {
        toast.success(r.message || 'Studio number save ✓ — artists ko ab 1-click verify link dikhega');
        setGwPhone('');
        functions.post('wa-verify', { action: 'status' }).then((s) => setWv(s || {})).catch(() => {});
      } else toast.error(r?.error || 'Save fail');
    } catch { toast.error('Save fail — dobara try karein'); } finally { setGwPhoneBusy(false); }
  };

  const loadLinkList = async () => {
    setLinkBusy(true);
    try {
      const r = await functions.post<LinkListRes>('wa-verify', { action: 'link-list' });
      setLinkData(r || {});
      setLinkMsg(r?.ok ? {} : { ok: false, text: r?.error || 'List nahi mili' });
    } catch {
      setLinkMsg({ ok: false, text: 'List load fail — dobara try karein' });
    } finally { setLinkBusy(false); }
  };

  const adminLinkCheck = async () => {
    setLinkBusy(true);
    try {
      const r = await functions.post<{ ok?: boolean; matched?: number; scanned?: number; error?: string }>('wa-verify', { action: 'link-check' });
      if (r?.error) setLinkMsg({ ok: false, text: r.error });
      else setLinkMsg({ ok: true, text: `Check ho gaya — ${r?.matched ?? 0} naye number verify hue (${r?.scanned ?? 0} messages padhe)` });
      await loadLinkList();
    } catch {
      setLinkMsg({ ok: false, text: 'Check fail — dobara try karein' });
    } finally { setLinkBusy(false); }
  };

  const runSmsCheck = async () => {
    setSmsBusy(true);
    try {
      const r = await functions.post<SmsDiag>('sms-diagnostics', { action: 'check' });
      setSmsDiag(r || null);
    } catch { setSmsDiag(null); toast.error('Check fail — dobara try karein'); } finally { setSmsBusy(false); }
  };

  const applyPaste = () => {
    const p = parseWaPaste(paste);
    if (p.instanceId && p.token) {
      setGwInstance(p.instanceId);
      setGwToken(p.token);
      setPaste('');
      setGwMsg({ ok: true, text: 'Mil gaya ✓ — Instance ID + Token neeche fill ho gaye, ab Save & Live Check dabayein' });
    } else {
      setGwMsg({ ok: false, text: 'Samajh nahi aaya — "InstanceID:Token" format me paste karein (console me dono ek saath dikhte hain)' });
    }
  };

  const saveGateway = async () => {
    setGwBusy(true);
    setGwMsg({});
    try {
      const r = await functions.post<GatewayRes & { message?: string; error?: string }>('wa-notify', { action: 'gateway-save', instanceId: gwInstance, token: gwToken });
      if (r && !r.ok && r.error) {
        setGwMsg({ ok: false, text: r.error });
      } else {
        setGateway(r || {});
        setGwToken('');
        if (r?.state === 'authorized') {
          // LIVE hai → apne (admin) number par test bhi bhej ke confirm karein
          const t = await functions.post<{ sent?: boolean; detail?: string }>('wa-notify', { action: 'test' }).catch(() => ({}) as { sent?: boolean });
          setGwMsg({
            ok: true,
            text: `${r.message || 'LIVE ✓'}${t?.sent ? ' — aapke WhatsApp par test message bhi chala gaya ✅' : ' (test message ke liye neeche apna number connect karein)'}`,
          });
        } else {
          setGwMsg({ ok: true, text: r?.message || 'Save ho gaya' });
        }
        load();
      }
    } catch {
      setGwMsg({ ok: false, text: 'Save nahi hua — dobara try karein' });
    } finally {
      setGwBusy(false);
    }
  };

  const saveCloudGateway = async () => {
    setCloudBusy(true);
    setCloudMsg({});
    try {
      const r = await functions.post<CloudRes & { message?: string; error?: string }>('wa-notify', {
        action: 'gateway-cloud-save', phoneId: cloudPhoneId, token: cloudToken, template: cloudTemplate, optIn: cloudOptIn,
      });
      if (r?.ok) {
        setCloud(r || {});
        setCloudToken('');
        setCloudPhoneId('');
        setCloudMsg({ ok: true, text: r.message || 'Save ho gaya ✓' });
        toast.success(r?.verify?.valid ? 'Meta Cloud API verify ✓ — live hai' : 'Save hua, par token verify fail — message dekhein');
        refreshCloud();
      } else {
        setCloudMsg({ ok: false, text: r?.error || 'Save fail — dobara try karein' });
      }
    } catch (e) {
      const m = String((e as Error)?.message || 'Save fail — dobara try karein');
      setCloudMsg({ ok: false, text: m });
      toast.error(m);
    } finally {
      setCloudBusy(false);
    }
  };

  const clearCloudGateway = async () => {
    setCloudBusy(true);
    setCloudMsg({});
    try {
      await functions.post('wa-notify', { action: 'gateway-cloud-save', clear: true });
      setCloudPhoneId(''); setCloudToken(''); setCloudTemplate(''); setCloudOptIn('');
      setCloudMsg({ ok: true, text: 'Meta Cloud API disconnect ho gaya' });
      refreshCloud();
    } catch (e) {
      setCloudMsg({ ok: false, text: String((e as Error)?.message || 'Fail — dobara try karein') });
    } finally { setCloudBusy(false); }
  };

  const refreshCloud = useCallback(async () => {
    try {
      const c = await functions.post<CloudRes>('wa-notify', { action: 'gateway-cloud-status' });
      if (c?.ok) {
        setCloud(c);
        if (c.template) setCloudTemplate(c.template);
        if (c.optIn) setCloudOptIn(c.optIn);
      }
    } catch { /* best-effort */ }
  }, []);

  // CLOUD LIVE TEST — Meta Cloud API se asli message, exact wajah ke saath
  const testCloudGateway = async () => {
    setCloudTestBusy(true);
    setCloudTestMsg({});
    try {
      const r = await functions.post<{ ok?: boolean; sent?: boolean; detail?: string; hint?: string; error?: string; raw?: string }>('wa-notify', {
        action: 'gateway-cloud-test', phone: cloudTestPhone,
      });
      setCloudTestMsg({
        ok: !!r?.sent,
        text: r?.sent
          ? '✅ Test message pahunch gaya — Meta Cloud API se automatic WhatsApp LIVE hai!'
          : `${r?.error || 'Fail'} ${r?.detail ? `— ${r.detail}` : ''}${r?.raw ? `\n(Meta ka jawab: ${String(r.raw).slice(0, 180)})` : ''}${r?.hint ? `\n\n💡 ${r.hint}` : ''}`,
      });
    } catch (e) {
      setCloudTestMsg({ ok: false, text: String((e as Error)?.message || 'Test fail — dobara try karein') });
    } finally {
      setCloudTestBusy(false);
    }
  };

  const saveTgBot = async () => {
    setTgBusy(true);
    try {
      const r = await functions.post<TgStatusRes & { message?: string; error?: string }>('tg-notify', { action: 'save-bot', token: tgToken });
      if (r?.ok) { setTg({ ...tg, botSet: true, botUsername: r.botUsername }); setTgToken(''); }
    } catch { /* ignore */ } finally {
      setTgBusy(false);
    }
  };

  const sendBroadcast = async () => {
    if (broadcastText.trim().length < 3) { setBroadcastMsg({ ok: false, text: 'Pehle message likhein' }); return; }
    setBroadcastBusy(true);
    setBroadcastMsg({});
    try {
      const r = await functions.post<{ ok?: boolean; sent?: number; targets?: number; message?: string; error?: string }>('wa-notify', { action: 'broadcast', message: broadcastText });
      if (r?.ok) {
        setBroadcastMsg({ ok: true, text: r.message || `${r.sent ?? 0}/${r.targets ?? 0} users ko chala gaya ✅` });
        setBroadcastText('');
      } else {
        setBroadcastMsg({ ok: false, text: r?.error || 'Send fail — dobara try karein' });
      }
    } catch {
      setBroadcastMsg({ ok: false, text: 'Send nahi hua — thodi der baad try karein' });
    } finally {
      setBroadcastBusy(false);
    }
  };

  const doRetry = async () => {
    setRetryBusy(true);
    setRetryMsg({});
    try {
      const r = await functions.post<{ ok?: boolean; fixed?: number; failed?: number; message?: string }>('wa-notify', { action: 'retry-failed' });
      setRetryMsg({ ok: !!r?.ok, text: r?.message || 'Retry complete' });
      load();
    } catch {
      setRetryMsg({ ok: false, text: 'Retry nahi chala — thodi der baad try karein' });
    } finally {
      setRetryBusy(false);
    }
  };

  // ---- WUAPI (v7) — aapka APNA WhatsApp number: key save / pairing / test ----
  const saveWuKey = async () => {
    setWuBusy(true); setWuMsg({});
    try {
      const r = await functions.post<WuStatusRes>('wa-notify', { action: 'wuapi-save', key: wuKey.trim() });
      setWu(r || {});
      setWuMsg({ ok: !!r?.configured, text: r?.message || r?.error || '' });
      if (r?.configured) setWuKey('');
    } catch {
      setWuMsg({ ok: false, text: 'Save nahi hua — thodi der baad try karein' });
    } finally { setWuBusy(false); }
  };

  const makeWuPairCode = async () => {
    setWuPairBusy(true); setWuPairCode('');
    try {
      const r = await functions.post<WuPairRes>('wa-notify', { action: 'wuapi-pairing', phone: wuPairPhone.trim() });
      if (r?.ok && r.code) {
        setWuPairCode(r.code);
        setWuPairAuto(true); // link hote hi khud detect hoga
      } else {
        toast.error(r?.error || 'Pairing code nahi mila — dobara try karein');
      }
    } catch {
      toast.error('Pairing code nahi mila — thodi der baad try karein');
    } finally { setWuPairBusy(false); }
  };

  const wuLiveTest = async () => {
    setWuTestBusy(true); setWuTestMsg({});
    try {
      const r = await functions.post<{ ok?: boolean; sent?: boolean; detail?: string; hint?: string }>('wa-notify', { action: 'wuapi-test' });
      setWuTestMsg({ ok: !!r?.sent, text: r?.sent ? 'Test message aapke WhatsApp par chala gaya ✓' : (r?.detail || r?.hint || 'Test fail — status check karein') });
    } catch {
      setWuTestMsg({ ok: false, text: 'Test nahi chala — thodi der baad try karein' });
    } finally { setWuTestBusy(false); }
  };

  const failedCount = log.filter((r) => r.status === 'failed').length;
  const pct = overview?.totalUsers ? Math.round(((overview.connectedCount || 0) / overview.totalUsers) * 100) : 0;
  const gwLive = gateway?.state === 'authorized';

  return (
    <div className="space-y-4" data-testid="wa-center">
      {/* stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2" data-testid="wa-center-stats">
        <div className="rounded-lg bg-green-500/10 border border-green-500/25 p-3 text-center">
          <p className="text-2xl font-bold text-green-300">{overview?.connectedCount ?? '—'}</p>
          <p className="text-[10px] text-gray-400 mt-0.5">Private Connect</p>
        </div>
        <div className="rounded-lg bg-cyan-500/10 border border-cyan-500/25 p-3 text-center">
          <p className="text-2xl font-bold text-cyan-300">{overview?.reachableViaGateway ?? '—'}</p>
          <p className="text-[10px] text-gray-400 mt-0.5">Number Saved (auto)</p>
        </div>
        <div className="rounded-lg bg-white/5 border border-white/10 p-3 text-center">
          <p className="text-2xl font-bold text-white">{overview?.totalUsers ?? '—'}</p>
          <p className="text-[10px] text-gray-400 mt-0.5">Total Users</p>
        </div>
        <div className="rounded-lg bg-gradient-to-br from-green-500/15 to-emerald-500/10 border border-green-500/25 p-3 text-center">
          <p className="text-2xl font-bold text-emerald-300">{pct}%</p>
          <p className="text-[10px] text-gray-400 mt-0.5">Coverage</p>
        </div>
      </div>

      {/* 🩺 CHANNEL HEALTH — kya chal raha hai, kya atka hai — ek nazar me */}
      <div className="rounded-xl bg-gradient-to-br from-slate-500/10 via-white/5 to-emerald-500/10 border border-white/15 p-4" data-testid="channel-health">
        <p className="text-sm font-bold text-white flex items-center gap-1.5 mb-3"><Stethoscope className="w-4 h-4 text-emerald-400" /> Channel Health — kya chal raha hai, kya atka hai</p>
        <div className="grid md:grid-cols-3 gap-2">
          {/* WhatsApp gateway */}
          <div className={`rounded-lg border p-3 ${gwLive ? 'bg-green-500/10 border-green-500/30' : 'bg-amber-500/10 border-amber-500/30'}`} data-testid="health-whatsapp">
            <p className="text-[11px] font-bold text-white flex items-center gap-1.5"><MessageCircle className="w-3.5 h-3.5 text-green-400" /> WhatsApp Gateway</p>
            {gwLive ? (
              <p className="text-[10px] text-green-300 mt-1 leading-relaxed">LIVE ✓ — sab saved numbers par automatic WhatsApp ja raha hai.</p>
            ) : (
              <>
                <p className="text-[10px] text-amber-200/90 mt-1 leading-relaxed">⚠️ Gateway: {gatewayStateHint(gateway.state)} — isliye automatic WhatsApp ruka hai. Upar <b>"QR dikhayein — LIVE karein"</b> se phone se scan karein (WhatsApp → Linked Devices), 1 minute me sab phir chalu.</p>
                {!qrOpen && gateway?.configured && (
                  <button type="button" onClick={() => { setQrOpen(true); fetchQr(); }} className="mt-1.5 text-[10px] font-bold text-amber-300 hover:text-amber-200 border border-amber-500/40 rounded px-2 py-1" data-testid="health-wa-qr">
                    QR dikhayein ↗
                  </button>
                )}
              </>
            )}
            <div className="mt-2 pt-2 border-t border-white/10">
              <p className="text-[10px] text-gray-400 mb-1">Studio WhatsApp number — artists ke 1-click verify link ke liye{wv?.gatewayPhone ? ` (saved: ${wv.gatewayPhone})` : ''}</p>
              <div className="flex gap-1.5">
                <Input placeholder="10-digit studio number" value={gwPhone} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setGwPhone(e.target.value)} className="bg-black/30 border-white/10 h-7 text-[11px]" data-testid="health-gwphone" />
                <Button size="sm" onClick={saveGwPhone} disabled={gwPhoneBusy} className="h-7 text-[10px] px-2 bg-gradient-to-r from-green-600 to-emerald-600 font-bold" data-testid="health-gwphone-save">{gwPhoneBusy ? '…' : 'Save'}</Button>
              </div>
              <div className="mt-2 pt-2 border-t border-white/10" data-testid="wa-link-panel">
                <p className="text-[10px] font-bold text-emerald-300 flex items-center gap-1.5"><Link2 className="w-3 h-3" /> REAL LINK — code se asli verify</p>
                <p className="text-[9px] text-gray-400 mt-0.5 leading-relaxed">Artist apne dashboard se code generate karke studio number par bhejta hai → incoming message se number khud verify ho jaata hai (send limit khatam ho to bhi chalta hai).</p>
                <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                  <Button size="sm" onClick={loadLinkList} disabled={linkBusy} className="h-7 text-[10px] px-2 font-bold bg-gradient-to-r from-emerald-600 to-green-600" data-testid="wa-link-refresh">{linkBusy ? '…' : 'Codes dekhein'}</Button>
                  <Button size="sm" variant="outline" onClick={adminLinkCheck} disabled={linkBusy} className="h-7 text-[10px] px-2 font-bold border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/10" data-testid="wa-link-check-admin">Incoming check</Button>
                  {linkData?.verifiedCount ? <span className="text-[10px] font-bold text-green-300" data-testid="wa-link-verified-count">{linkData.verifiedCount} verified ✓</span> : null}
                </div>
                {linkData?.active && linkData.active.length > 0 && (
                  <div className="mt-1.5 space-y-1">
                    {linkData.active.map((a) => (
                      <div key={a.userId + a.code} className="flex items-center justify-between gap-2 rounded bg-black/30 border border-white/10 px-2 py-1">
                        <span className="text-[10px] text-gray-300 truncate">{a.name}</span>
                        <span className="text-[11px] font-mono font-bold text-emerald-300">{a.code}</span>
                        <span className="text-[9px] text-gray-500">{Math.ceil(a.expiresIn / 60)}m</span>
                      </div>
                    ))}
                  </div>
                )}
                {linkMsg.text && <p className={`text-[10px] mt-1 ${linkMsg.ok ? 'text-green-300' : 'text-amber-300'}`}>{linkMsg.text}</p>}
              </div>
            </div>
          </div>
          {/* Telegram */}
          <div className={`rounded-lg border p-3 ${tg?.botSet ? 'bg-sky-500/10 border-sky-500/30' : 'bg-white/5 border-white/10'}`} data-testid="health-telegram">
            <p className="text-[11px] font-bold text-white flex items-center gap-1.5"><Bot className="w-3.5 h-3.5 text-sky-400" /> Telegram Bot (FREE unlimited)</p>
            {tg?.botSet ? (
              <>
                <p className="text-[10px] text-sky-200/90 mt-1 leading-relaxed">@{tg.botUsername} live ✓ · {(tg.connectedCount ?? 0) > 0 ? `${tg.connectedCount} users jude` : 'abhi koi jude nahi — niche link se khud test karein'}</p>
                {tg.link && (
                  <a href={tg.link} target="_blank" rel="noreferrer" className="inline-block mt-1.5 text-[10px] font-bold text-sky-300 hover:text-sky-200 border border-sky-500/40 rounded px-2 py-1" data-testid="health-tg-join">Aap khud join karke test karein ↗</a>
                )}
              </>
            ) : (
              <p className="text-[10px] text-amber-200/90 mt-1 leading-relaxed">Setup pending — neeche Telegram section me BotFather ka token paste karein (2 min me live).</p>
            )}
          </div>
          {/* SMS */}
          <div className="rounded-lg border border-white/10 bg-white/5 p-3" data-testid="health-sms">
            <p className="text-[11px] font-bold text-white flex items-center gap-1.5"><Smartphone className="w-3.5 h-3.5 text-cyan-400" /> SMS Route (mobile par)</p>
            <Button size="sm" variant="outline" onClick={runSmsCheck} disabled={smsBusy} className="mt-1.5 h-7 text-[10px] px-2 border-cyan-500/40 text-cyan-300 hover:bg-cyan-500/10 font-bold" data-testid="health-sms-check">{smsBusy ? 'Check ho raha…' : 'Live Check karein'}</Button>
            {smsDiag && (
              <div className="mt-2 space-y-1" data-testid="health-sms-result">
                <p className={`text-[10px] leading-relaxed ${(smsDiag.onlineCount ?? 0) > 0 ? 'text-green-300' : 'text-amber-200/90'}`}>{smsDiag.summary}</p>
                {(smsDiag.devices || []).map((d, i) => (
                  <p key={i} className={`text-[9px] ${d.online ? 'text-green-400/80' : 'text-gray-400'}`}>• {d.label}: {d.configured ? (d.online ? 'ONLINE ✓' : 'offline') : 'not set'}</p>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 🟢 WUAPI — aapka APNA WhatsApp number (PRIMARY — sab automatic messages isi se) */}
      <div className={`rounded-xl border p-4 ${wu?.ready ? 'bg-gradient-to-br from-green-500/15 to-emerald-500/10 border-green-500/40' : 'bg-white/5 border-white/15'}`} data-testid="wuapi-card">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <p className="text-xs font-bold text-white flex items-center gap-1.5"><MessageCircle className="w-3.5 h-3.5 text-green-400" /> Aapka WhatsApp Number (Primary) — Wuapi se automatic</p>
          {wu?.ready ? (
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full border border-green-500/40 bg-green-500/15 text-green-300" data-testid="wuapi-badge">LIVE ✓ {wu.keyHint}</span>
          ) : wu?.configured ? (
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full border border-amber-500/40 bg-amber-500/10 text-amber-300" data-testid="wuapi-badge">Number link pending</span>
          ) : (
            <span className="text-[10px] text-gray-500 px-2 py-0.5 rounded-full border border-white/10" data-testid="wuapi-badge">Off</span>
          )}
        </div>
        {wu?.ready ? (
          <>
            <p className="text-[11px] text-green-200/90 leading-relaxed">Aapke apne WhatsApp number se <b>sab automatic messages ja rahe hain</b> — approval, payout, revenue, OTP sab ✓ (FREE 2000/month, koi 24h-window limit nahi).</p>
            <div className="flex flex-wrap items-center gap-2 mt-2">
              <Button size="sm" onClick={wuLiveTest} disabled={wuTestBusy} className="h-8 text-xs font-bold bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500" data-testid="wuapi-test-btn">
                {wuTestBusy ? 'Bhej rahe…' : 'Live Test bhejein'}
              </Button>
              {wuTestMsg.text && <p className={`text-[11px] ${wuTestMsg.ok ? 'text-green-300' : 'text-amber-300'}`} data-testid="wuapi-test-msg">{wuTestMsg.text}</p>}
            </div>
          </>
        ) : (
          <>
            <p className="text-[11px] text-gray-400 leading-relaxed mb-2">Aapke <b className="text-gray-200">apne WhatsApp number</b> se sabko automatic messages — koi window/opt-in rule nahi. Pehle wuapi.dev par free key banayein, phir neeche paste karein, phir pairing code se number link karein.</p>
            {!wu?.configured && (
              <div className="grid sm:grid-cols-[1fr_auto] gap-2 mb-2">
                <Input placeholder="wu_live_… key paste karein (wuapi.dev → API Keys)" value={wuKey} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setWuKey(e.target.value)} className="bg-black/30 border-white/10 h-9 text-xs" data-testid="wuapi-key" />
                <Button size="sm" onClick={saveWuKey} disabled={wuBusy || wuKey.trim().length < 10} className="h-9 text-xs font-bold bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500" data-testid="wuapi-key-save">{wuBusy ? 'Checking…' : 'Save karein'}</Button>
              </div>
            )}
            {wu?.wrongIdSaved && (
              <p className="text-[10px] text-amber-200/90 mb-2">⚠️ Link dusre account par hua hai — key dobara paste karke Save karein, sahi account khud chun lega.</p>
            )}
            <div className="grid sm:grid-cols-[1fr_auto] gap-2 mb-2">
              <Input placeholder="Jo WhatsApp number link karna hai (10 digit)" value={wuPairPhone} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setWuPairPhone(e.target.value)} className="bg-black/30 border-white/10 h-9 text-xs" data-testid="wuapi-pair-phone" />
              <Button size="sm" variant="outline" onClick={makeWuPairCode} disabled={wuPairBusy || !wu?.configured} className="h-9 text-xs border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/10 font-bold" data-testid="wuapi-pair-btn">{wuPairBusy ? '…' : 'Pairing Code banayein'}</Button>
            </div>
            {wuPairCode && (
              <div className="rounded-lg bg-black/40 border border-emerald-500/30 p-3" data-testid="wuapi-pair-panel">
                <p className="text-[10px] text-gray-400 mb-1">⚠️ Code sirf <b>~2.5 minute</b> valid — turant phone par daalein:</p>
                <p className="text-2xl font-mono font-bold text-emerald-300 tracking-widest mb-2" data-testid="wuapi-pair-code">{wuPairCode}</p>
                <ol className="text-[10px] text-gray-300 space-y-0.5 list-decimal pl-4">
                  <li>WhatsApp → Settings → <b>Linked Devices</b></li>
                  <li>Purana "Google Chrome (wuapi)" device ho to pehle <b>Log out</b> karein</li>
                  <li><b>Link a Device</b> → "Link with phone number instead"</li>
                  <li>Upar ka code type karein</li>
                </ol>
                <p className="text-[10px] text-sky-300/90 mt-2 flex items-center gap-1"><Loader2 className="w-3 h-3 animate-spin" /> Link hone ka wait kar rahe hain — phone par daalte hi khud LIVE ho jayega…</p>
              </div>
            )}
            {wuMsg.text && <p className={`text-xs mt-2 ${wuMsg.ok ? 'text-green-300' : 'text-red-300'}`} data-testid="wuapi-msg">{wuMsg.text}</p>}
            {!wu?.configured && <p className="text-[10px] text-gray-500 mt-1.5"><a href="https://wuapi.dev" target="_blank" rel="noreferrer" className="text-emerald-300 hover:text-emerald-200 font-bold">wuapi.dev ↗</a> par free account → API key (wu_live_…) copy karein — 1 number + 2000 messages/month FREE.</p>}
          </>
        )}
      </div>

      {/* 🔴 QR RELINK — gateway logout ho gaya to yahi sabse pehle dikhe */}
      {gateway?.configured && !gwLive && (
        <div className="rounded-xl bg-gradient-to-br from-amber-500/15 to-orange-500/10 border border-amber-500/40 p-4" data-testid="wa-qr-relink">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
            <p className="text-sm font-bold text-white flex items-center gap-1.5">
              <QrCode className="w-4 h-4 text-amber-400" /> WhatsApp gateway logout hai — QR scan karke 1 minute me LIVE karein
            </p>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full border border-amber-500/40 bg-amber-500/10 text-amber-300" data-testid="wa-qr-state">{gatewayStateHint(gateway.state)}</span>
          </div>
          <p className="text-[11px] text-amber-100/80 leading-relaxed mb-2.5">
            Isliye automatic WhatsApp messages ruk gaye the — <b>jo pending hain woh har 2 ghante me automatic retry hote rahenge</b>, par LIVE karne ke baad sab turant jaayenge. Neeche QR kholkar phone me <b>WhatsApp → Settings → Linked Devices → Link a Device</b> se scan karein.
          </p>
          {!qrOpen ? (
            <Button size="sm" onClick={() => { setQrOpen(true); fetchQr(); }} disabled={qrBusy} className="h-9 text-xs font-bold bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400" data-testid="wa-qr-open">
              <QrCode className="w-3.5 h-3.5 mr-1" /> QR dikhayein — LIVE karein
            </Button>
          ) : (
            <div className="rounded-lg bg-black/30 border border-white/10 p-3 space-y-2" data-testid="wa-qr-panel">
              {qrLive ? (
                <div className="flex items-center gap-2 py-2" data-testid="wa-qr-live">
                  <PartyPopper className="w-5 h-5 text-green-400" />
                  <p className="text-xs font-bold text-green-300">LIVE ho gaya ✓ — automatic WhatsApp ab sab saved numbers par jaayega</p>
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-2 text-[11px] text-gray-300">
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-400" />
                    Scan hone ka wait ho raha hai… (khud check ho raha hai)
                  </div>
                  {qrBusy ? (
                    <div className="w-44 h-44 mx-auto rounded-lg bg-white/5 border border-white/10 flex items-center justify-center">
                      <RefreshCw className="w-6 h-6 animate-spin text-gray-500" />
                    </div>
                  ) : qrUrl ? (
                    <img src={qrUrl} alt="WhatsApp QR — phone se scan karein" className="w-44 h-44 mx-auto rounded-lg bg-white p-1.5" data-testid="wa-qr-img" />
                  ) : (
                    <p className="text-[11px] text-red-300" data-testid="wa-qr-err">{qrErr || 'QR nahi aaya'}</p>
                  )}
                  <div className="flex flex-wrap items-center gap-2">
                    <Button size="sm" variant="outline" onClick={fetchQr} disabled={qrBusy} className="h-7 text-[10px] border-amber-500/40 text-amber-300 hover:bg-amber-500/10" data-testid="wa-qr-refresh">
                      <RefreshCw className={`w-3 h-3 mr-1 ${qrBusy ? 'animate-spin' : ''}`} /> Naya QR (purana expire ho sakta hai)
                    </Button>
                    <Button size="sm" variant="ghost" onClick={closeQr} className="h-7 text-[10px] text-gray-400">Band karein</Button>
                  </div>
                  <p className="text-[10px] text-gray-500">QR ~100 second me expire hota hai — scan na ho to "Naya QR" dabayein.</p>
                </>
              )}
            </div>
          )}
        </div>
      )}

      {/* ⭐ FREE API KEY WIZARD — yahi asli setup hai */}
      <div className="rounded-xl bg-gradient-to-br from-emerald-500/15 via-green-500/10 to-teal-500/5 border border-emerald-500/40 p-4" data-testid="wa-free-key-wizard" data-gateway-live={gwLive ? '1' : '0'}>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <p className="text-sm font-bold text-white flex items-center gap-1.5">
            <Wand2 className="w-4 h-4 text-emerald-400" /> FREE API KEY — 1 minute me LIVE
          </p>
          {gateway?.configured ? (
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${gwLive ? 'bg-green-500/15 border-green-500/40 text-green-300' : 'bg-yellow-500/10 border-yellow-500/30 text-yellow-300'}`} data-testid="wa-gateway-badge">
              {gwLive ? `LIVE ✓ ${gateway.instanceHint}` : `${gatewayStateHint(gateway.state)} — QR se LIVE karein`}
            </span>
          ) : (
            <span className="text-[10px] text-gray-400 px-2 py-0.5 rounded-full border border-white/10">Setup pending</span>
          )}
        </div>
        <p className="text-[11px] text-gray-300 leading-relaxed mb-3">
          Studio ki <b className="text-emerald-300">ek FREE Green API key</b> se <b className="text-gray-200">sab artists/labels</b> ko automatic WhatsApp jaayega — unhe sirf apna number save karna hota hai (unke dashboard par aisa card hai). Green API free plan me studio ke apne number par unlimited aur 3 tak chats — QR ek baar scan, key kabhi expire nahi hoti.
        </p>
        <ol className="space-y-1 mb-3" data-testid="wa-gateway-steps">
          {WA_GATEWAY_STEPS.map((s, i) => (
            <li key={i} className="text-[11px] text-gray-300 flex gap-2">
              <span className="w-4 h-4 mt-0.5 rounded-full bg-emerald-500/25 text-emerald-300 text-[10px] font-bold flex items-center justify-center flex-shrink-0">{i + 1}</span>
              <span className="leading-relaxed">{s}</span>
            </li>
          ))}
        </ol>
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <a href="https://console.green-api.com" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-300 hover:text-emerald-200 border border-emerald-500/40 rounded-lg px-3 py-1.5" data-testid="wa-console-link">
            <ExternalLink className="w-3 h-3" /> console.green-api.com kholein
          </a>
          <span className="text-[10px] text-gray-500">FREE account → Create instance (Developer) → QR scan → keys copy</span>
        </div>
        <div className="grid sm:grid-cols-[1fr_auto] gap-2 mb-2">
          <Input
            placeholder='Smart paste — "InstanceID:Token" ya pura URL paste karein'
            value={paste}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPaste(e.target.value)}
            className="bg-black/30 border-white/10 h-9 text-xs"
            data-testid="wa-gateway-paste"
          />
          <Button size="sm" variant="outline" onClick={applyPaste} className="h-9 text-xs border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/10" data-testid="wa-gateway-paste-apply">
            <Zap className="w-3 h-3 mr-1" /> Auto-fill
          </Button>
        </div>
        <div className="grid sm:grid-cols-[1fr_1fr_auto] gap-2">
          <Input placeholder="Green API Instance ID" value={gwInstance} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setGwInstance(e.target.value)} className="bg-black/30 border-white/10 h-9 text-xs" data-testid="wa-gateway-instance" />
          <Input placeholder="API Token" value={gwToken} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setGwToken(e.target.value)} className="bg-black/30 border-white/10 h-9 text-xs" data-testid="wa-gateway-token" />
          <Button size="sm" onClick={saveGateway} disabled={gwBusy} className="h-9 text-xs font-bold bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500" data-testid="wa-gateway-save">
            {gwBusy ? 'Checking…' : 'Save & Live Check'}
          </Button>
        </div>
        <p className="text-[10px] text-gray-500 mt-1.5" data-testid="wa-v2-guide">Save karte hi live check hota hai — authorized dikhe to sab ready. Khaali Save = key off.</p>
        {gwMsg.text && <p className={`text-xs mt-2 ${gwMsg.ok ? 'text-green-300' : 'text-red-300'}`} data-testid="wa-gateway-msg">{gwMsg.text}</p>}
      </div>

      {/* ⚙️ AUTO DELIVERY ENGINE + auto-retry */}
      <div className="rounded-lg bg-gradient-to-r from-purple-500/10 via-emerald-500/10 to-sky-500/10 border border-white/10 p-3" data-testid="wa-auto-engine">
        <div className="flex flex-wrap items-center gap-2 mb-1.5">
          <p className="text-xs font-bold text-white flex items-center gap-1.5"><Zap className="w-3.5 h-3.5 text-yellow-400" /> Auto Delivery Engine — hamesha ON</p>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-500/40 bg-emerald-500/10 text-emerald-300">WhatsApp → Telegram → Email</span>
        </div>
        <p className="text-[11px] text-gray-300 leading-relaxed">
          Har notification automatic is order me jaata hai: <b className="text-emerald-300">WhatsApp</b> (aapka number — Wuapi → Meta Cloud API → artist ka connect → studio gateway) → <b className="text-sky-300">Telegram</b> (FREE unlimited auto-fallback) → <b>Email</b>. Aur jo message fail ho jaata hai use <b className="text-amber-200">har 2 ghante me automatic retry</b> karke pahunchaya jaata hai.
        </p>
        <div className="flex flex-wrap items-center gap-1.5 mt-2">
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-green-500/10 border border-green-500/25 text-green-300">WhatsApp: {overview?.connectedCount ?? '—'} private + {overview?.reachableViaGateway ?? '—'} auto (number saved)</span>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-sky-500/10 border border-sky-500/25 text-sky-300">Telegram: {(tg.connectedCount ?? 0) > 0 ? `${tg.connectedCount} jude` : 'setup pending'}</span>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-500/10 border border-purple-500/25 text-purple-300">Email: always ON</span>
          {failedCount > 0 && (
            <>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-red-500/10 border border-red-500/30 text-red-300">{failedCount} failed (retry honge)</span>
              <Button size="sm" variant="outline" onClick={doRetry} disabled={retryBusy} className="h-6 px-2 text-[10px] border-red-500/40 text-red-300 hover:bg-red-500/10" data-testid="wa-retry-btn">
                <RotateCcw className={`w-3 h-3 mr-1 ${retryBusy ? 'animate-spin' : ''}`} /> {retryBusy ? 'Retrying…' : 'Abhi retry karein'}
              </Button>
            </>
          )}
        </div>
        {retryMsg.text && <p className={`text-xs mt-1.5 ${retryMsg.ok ? 'text-green-300' : 'text-red-300'}`} data-testid="wa-retry-msg">{retryMsg.text}</p>}
      </div>

      {/* 📢 BROADCAST — announcement sabko */}
      <div className="rounded-lg bg-white/5 border border-white/10 p-3" data-testid="wa-broadcast-card">
        <p className="text-xs font-bold text-white mb-1.5 flex items-center gap-1.5"><Megaphone className="w-3.5 h-3.5 text-fuchsia-400" /> Broadcast — sabko ek message</p>
        <p className="text-[11px] text-gray-400 leading-relaxed mb-2">Jo artists/labels number save ya connect rakhe hain unhe turant WhatsApp/Telegram par announcement jaayega — company branding ke saath.</p>
        <div className="grid sm:grid-cols-[1fr_auto] gap-2">
          <Textarea
            placeholder="Message likhein… jaise: Kal raat 8 baje naya release live ho raha hai — apna gaana check karein!"
            value={broadcastText}
            onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setBroadcastText(e.target.value)}
            className="bg-black/30 border-white/10 text-xs min-h-[60px]"
            data-testid="wa-broadcast-text"
          />
          <Button size="sm" onClick={sendBroadcast} disabled={broadcastBusy} className="h-9 text-xs font-bold bg-gradient-to-r from-fuchsia-600 to-purple-600 hover:from-fuchsia-500 hover:to-purple-500" data-testid="wa-broadcast-send">
            {broadcastBusy ? 'Bhej rahe…' : 'Sabko bhejein'}
          </Button>
        </div>
        {broadcastMsg.text && <p className={`text-xs mt-2 ${broadcastMsg.ok ? 'text-green-300' : 'text-red-300'}`} data-testid="wa-broadcast-msg">{broadcastMsg.text}</p>}
      </div>

      {/* ⭐ UNLIMITED ka sach — 30 second me saaf */}
      <div className="rounded-lg bg-gradient-to-br from-amber-500/10 to-yellow-500/5 border border-amber-500/30 p-3" data-testid="wa-unlimited-guide">
        <p className="text-xs font-bold text-white mb-1.5">⭐ WhatsApp "unlimited free" ka sach — 30 second me</p>
        <ul className="text-[11px] text-gray-300 leading-relaxed space-y-1 list-disc pl-4">
          <li><b className="text-amber-200">Green API free</b> = studio ke apne number par unlimited + 3 tak chats. Ye WhatsApp ki policy hai — koi bhi "unlimited free WhatsApp API" ka jhooth hai ya paid.</li>
          <li><b className="text-blue-300">Meta Official Cloud API</b> (neeche wala card) = studio ke number se sabko: artist ke reply ke 24 ghante tak FREE unlimited; window ke bahar approved template se (~₹0.15–0.40/message India — WhatsApp pe sabse sasta legal tarika).</li>
          <li><b className="text-emerald-300">Telegram Channel</b> (neeche) = asli FREE UNLIMITED — koi charge nahi, koi window nahi. Best combo: WhatsApp + Telegram + Email teeno sath.</li>
        </ul>
      </div>

      {/* Meta Cloud API (official) — studio WhatsApp Business number se */}
      <div className="rounded-lg bg-gradient-to-br from-blue-500/10 to-indigo-500/5 border border-blue-500/30 p-3" data-testid="wa-cloud-card">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <p className="text-xs font-bold text-white flex items-center gap-1.5"><Cloud className="w-3.5 h-3.5 text-blue-400" /> Meta Cloud API — Official WhatsApp Business (studio number se sabko)</p>
          {cloud?.configured ? (
            cloud?.verify?.valid ? (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full border border-green-500/40 bg-green-500/15 text-green-300" data-testid="wa-cloud-badge">LIVE ✓ {cloud.verify.displayPhone || cloud.phoneIdHint}{cloud.verify.isTestNumber ? ' · TEST number' : ''}</span>
            ) : (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full border border-red-500/40 bg-red-500/15 text-red-300" data-testid="wa-cloud-badge">Save hai par TOKEN INVALID — niche solution</span>
            )
          ) : (
            <span className="text-[10px] text-gray-500 px-2 py-0.5 rounded-full border border-white/10">Off</span>
          )}
        </div>
        {cloud?.configured && cloud?.verify?.valid && (
          <p className="text-[11px] text-green-300/90 mb-2" data-testid="wa-cloud-verified-line">✓ Meta par verified — connected number: <b>{cloud.verify.displayPhone}</b>{cloud.verify.verifiedName ? ` (${cloud.verify.verifiedName})` : ''}{cloud.verify.isTestNumber ? ' — ye TEST number hai, sirf API Setup me verified numbers par jaayega' : ' — artists ka 24h FREE window isi number par message karne se khulta hai (opt-in link isi number ka hona chahiye)'}</p>
        )}
        {cloud?.configured && cloud?.verify && !cloud.verify.valid && (
          <div className="rounded-lg bg-red-500/10 border border-red-500/30 p-2.5 mb-2" data-testid="wa-cloud-token-error">
            <p className="text-[11px] text-red-200 font-bold mb-1">⚠️ Saved token Meta par fail ho raha hai — isi wajah se message nahi ja raha tha</p>
            <p className="text-[10px] text-red-200/80 leading-relaxed">Meta ka jawab: {cloud.verify.error}</p>
          </div>
        )}
        <p className="text-[11px] text-gray-400 leading-relaxed mb-2">
          developers.facebook.com par <b className="text-gray-200">FREE account</b> → Create App (Business type) → WhatsApp product → "API Setup" me <b className="text-gray-200">Phone number ID</b> + <b className="text-gray-200">Access Token</b> copy karke neeche paste karein. <b className="text-amber-200">Zaroori:</b> API Setup ka temporary token sirf <b>24 ghante</b> chalta hai — permanent token ke liye neeche "Permanent token kaise banayein" dekhein.
        </p>
        <div className="grid sm:grid-cols-2 gap-2">
          <div className="relative">
            <Input placeholder={`Phone Number ID${cloud?.phoneIdHint ? ` (saved: ${cloud.phoneIdHint})` : ' (numeric)'}`} value={cloudPhoneId} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCloudPhoneId(e.target.value)} className="bg-black/30 border-white/10 h-8 text-xs" data-testid="wa-cloud-phoneid" />
          </div>
          <Input placeholder="Access Token (EAAG… se shuru) — khali chhoda to purana hi rahega" value={cloudToken} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCloudToken(e.target.value)} className="bg-black/30 border-white/10 h-8 text-xs" data-testid="wa-cloud-token" />
          <Input placeholder="Studio WhatsApp number (opt-in link ke liye)" value={cloudOptIn} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCloudOptIn(e.target.value)} className="bg-black/30 border-white/10 h-8 text-xs" data-testid="wa-cloud-optin" />
          <Input placeholder="Approved template ka naam (optional)" value={cloudTemplate} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCloudTemplate(e.target.value)} className="bg-black/30 border-white/10 h-8 text-xs" data-testid="wa-cloud-template" />
        </div>
        <p className="text-[10px] text-gray-500 mt-1.5">Save dabate hi <b>Meta se live verify</b> hota hai — token galat/expired ho to turant yahin dikhega (pehle save chupchap ho jaata tha, pata test fail hone par chalta tha).</p>
        <div className="flex flex-wrap items-center gap-2 mt-2">
          <Button size="sm" onClick={saveCloudGateway} disabled={cloudBusy} className="h-8 text-xs bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500" data-testid="wa-cloud-save">
            {cloudBusy ? 'Save + Verify…' : cloud?.configured ? 'Update + Verify karein' : 'Save + Verify karein'}
          </Button>
          {cloud?.configured && (
            <Button size="sm" variant="ghost" onClick={clearCloudGateway} disabled={cloudBusy} className="h-8 text-xs text-red-300 hover:text-red-200 hover:bg-red-500/10" data-testid="wa-cloud-clear">Disconnect</Button>
          )}
          {cloud?.optInLink && (
            <a href={cloud.optInLink} target="_blank" rel="noreferrer" className="text-[11px] font-bold text-emerald-300 hover:text-emerald-200 border border-emerald-500/40 rounded px-2.5 py-1" data-testid="wa-cloud-optin-link">
              Artist opt-in link (wa.me/…?text=START)
            </a>
          )}
        </div>
        {cloudMsg.text && <p className={`text-[11px] mt-2 leading-relaxed whitespace-pre-line ${cloudMsg.ok ? 'text-green-300' : 'text-red-300'}`} data-testid="wa-cloud-msg">{cloudMsg.text}</p>}
        {/* LIVE TEST — Cloud API se asli message bhej kar confirm karein */}
        <div className="mt-2.5 rounded-lg bg-black/30 border border-white/10 p-2.5" data-testid="wa-cloud-test">
          <p className="text-[11px] font-bold text-blue-200 mb-1.5">🧪 Live Test — Cloud API se asli message bhejein</p>
          <div className="flex flex-wrap gap-1.5">
            <Input placeholder="Apna WhatsApp number (jise test bhejna hai)" value={cloudTestPhone} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCloudTestPhone(e.target.value)} className="bg-black/30 border-white/10 h-8 text-xs flex-1 min-w-[180px]" data-testid="wa-cloud-test-phone" />
            <Button size="sm" onClick={testCloudGateway} disabled={cloudTestBusy || !cloud?.configured} className="h-8 text-xs bg-gradient-to-r from-blue-500 to-cyan-500 font-bold" data-testid="wa-cloud-test-btn">
              {cloudTestBusy ? 'Bhej rahe hain…' : 'Test bhejein'}
            </Button>
          </div>
          {cloudTestMsg.text && (
            <p className={`text-[11px] mt-1.5 leading-relaxed whitespace-pre-line ${cloudTestMsg.ok ? 'text-green-300' : 'text-amber-300'}`} data-testid="wa-cloud-test-msg">{cloudTestMsg.text}</p>
          )}
          {cloud?.configured && cloud?.verify && !cloud.verify.valid && (
            <div className="mt-2 rounded-lg bg-amber-500/10 border border-amber-500/30 p-2.5" data-testid="wa-cloud-token-guide">
              <p className="text-[10px] font-bold text-amber-200 mb-1">🔑 Permanent token kaise banayein (2 min, kabhi expire nahi hota)</p>
              <ol className="text-[10px] text-gray-300 leading-relaxed list-decimal pl-4 space-y-0.5">
                <li>business.facebook.com kholein → upar gear icon → <b>Business Settings</b></li>
                <li>Users → <b>System users</b> → apna admin system user (nahi hai to "Add" se banayein)</li>
                <li>User select karke <b>Add assets</b> → apna WhatsApp account assign karein</li>
                <li><b>Generate token</b> → whatsapp_business_messaging + whatsapp_business_management dono ✓ karein</li>
                <li>Jo token mile use upar "Access Token" box me paste karke Save + Verify dabayein — yahin turant verify ho jayega</li>
              </ol>
            </div>
          )}
          {!cloud?.template && (
            <p className="text-[10px] text-gray-500 mt-1.5">💡 24h window ke bahar bhi automatic message chahiye? Meta Business Manager me <b>status_update</b> naam ka UTILITY template banayein (body me ek <b>{'{{1}}'}</b> variable) — approve hone par uska naam upar "Approved template" box me save karein. Phir har artist ko hamesha message pahunchega.</p>
          )}
        </div>
        <p className="text-[10px] text-gray-500 mt-1.5">Opt-in link artists ko bhejein — woh START bhejte hi 24 ghante ki FREE unlimited window khul jaati hai.</p>
      </div>

      {/* TELEGRAM — truly free unlimited */}
      <div className="rounded-lg bg-gradient-to-br from-sky-500/10 to-cyan-500/5 border border-sky-500/30 p-3" data-testid="tg-admin-card">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <p className="text-xs font-bold text-white flex items-center gap-1.5"><Bot className="w-3.5 h-3.5 text-sky-400" /> Telegram Channel — FREE UNLIMITED (koi limit nahi)</p>
          {tg?.botSet ? (
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full border border-sky-500/40 bg-sky-500/15 text-sky-300" data-testid="tg-admin-badge">@{tg.botUsername} · {(tg.connectedCount ?? 0) > 0 ? `${tg.connectedCount} artists jude` : 'live'}</span>
          ) : (
            <span className="text-[10px] text-gray-500 px-2 py-0.5 rounded-full border border-white/10">Setup pending (2 min)</span>
          )}
        </div>
        <p className="text-[11px] text-gray-400 leading-relaxed mb-2">
          Telegram me WhatsApp/SMS wale koi rules nahi — <b className="text-emerald-300">hamesha FREE, unlimited</b>. Telegram me <b className="text-gray-200">@BotFather</b> kholen → <b className="text-gray-200">/newbot</b> → jo token mile use neeche paste karein. Artists apne dashboard ke Telegram card se khud 1-click join kar lenge.
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <Input placeholder="BotFather ka token (123456:AA…)" value={tgToken} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setTgToken(e.target.value)} className="bg-black/30 border-white/10 h-8 text-xs flex-1 min-w-[200px]" data-testid="tg-admin-token" />
          <Button size="sm" onClick={saveTgBot} disabled={tgBusy} className="h-8 text-xs bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-500 hover:to-blue-500" data-testid="tg-admin-save">
            {tgBusy ? '…' : 'Bot Save karein'}
          </Button>
          <a href="https://t.me/BotFather" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-300 hover:text-sky-200 border border-sky-500/40 rounded px-2.5 py-1">
            <ExternalLink className="w-3 h-3" /> BotFather kholein
          </a>
        </div>
      </div>

      {/* activities covered */}
      <div className="rounded-lg bg-white/5 border border-white/10 p-3">
        <p className="text-xs font-bold text-white mb-2 flex items-center gap-1.5"><MessageCircle className="w-3.5 h-3.5 text-green-400" /> Har activity par automatic branded WhatsApp</p>
        <div className="flex flex-wrap gap-1.5">
          {['Song Upload', 'Song Approved', 'Withdrawal Request', 'Payout Done', 'Payout Reject', 'Balance Add', 'Revenue Report', 'Birthday Wish', 'Festival Wish', 'Studio Broadcast'].map((a) => (
            <span key={a} className="text-[10px] px-2 py-0.5 rounded-full bg-green-500/10 border border-green-500/25 text-green-300">{a}</span>
          ))}
        </div>
        <p className="text-[10px] text-gray-500 mt-2">Har message ke saath: 🎵 Aapka music, hamari zimmedari. — Royal Banjara Studio Music Distribution Company · www.rbstudiosmusic.us.ci</p>
      </div>

      {/* admin ka apna WhatsApp */}
      <div>
        <p className="text-xs font-bold text-white mb-2">Aapka (Admin) WhatsApp — activities ki khabar yahan bhi</p>
        <WhatsAppConnectCard />
      </div>

      {/* connected artists */}
      <div className="rounded-lg bg-white/5 border border-white/10 p-3" data-testid="wa-connected-list">
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs font-bold text-white flex items-center gap-1.5"><Users className="w-3.5 h-3.5 text-gray-400" /> Connected Artists/Labels</p>
          <Button size="sm" variant="outline" onClick={load} disabled={loading} className="h-7 px-2 text-[11px] border-white/20 text-gray-300">
            <RefreshCw className={`w-3 h-3 mr-1 ${loading ? 'animate-spin' : ''}`} /> Refresh
          </Button>
        </div>
        <p className="text-[10px] text-gray-500 mb-2">
          {overview?.reachableViaGateway ?? 0} users ne number save kiya hai — unko studio key se automatic messages jaate hain. Private connect wale neeche hain.
        </p>
        {(overview?.connected || []).length === 0 ? (
          <p className="text-[11px] text-gray-500">Abhi koi private connect nahi hai — zaroori bhi nahi, number saved users studio gateway se covered hain.</p>
        ) : (
          <div className="space-y-1 max-h-40 overflow-y-auto">
            {(overview?.connected || []).map((c) => (
              <div key={c.userId} className="flex items-center justify-between text-[11px] rounded-md bg-black/20 px-2 py-1.5">
                <span className="text-white font-medium truncate">{c.name}</span>
                <span className="flex items-center gap-1.5 flex-shrink-0 ml-2">
                  {c.provider && (
                    <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300">{c.providerLabel || providerLabel(c.provider) || c.provider}</span>
                  )}
                  <span className="text-gray-400">{c.phone}</span>
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* recent log */}
      <div className="rounded-lg bg-white/5 border border-white/10 p-3" data-testid="wa-log">
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs font-bold text-white">Recent WhatsApp Activity</p>
          {failedCount > 0 && (
            <Button size="sm" variant="outline" onClick={doRetry} disabled={retryBusy} className="h-6 px-2 text-[10px] border-red-500/40 text-red-300 hover:bg-red-500/10" data-testid="wa-retry-btn-log">
              <RotateCcw className={`w-3 h-3 mr-1 ${retryBusy ? 'animate-spin' : ''}`} /> Retry failed
            </Button>
          )}
        </div>
        {log.length === 0 ? (
          <p className="text-[11px] text-gray-500">Abhi koi WhatsApp activity nahi hui.</p>
        ) : (
          <div className="space-y-1 max-h-44 overflow-y-auto">
            {log.map((row, i) => (
              <div key={i} className="flex items-center justify-between gap-2 text-[10px] rounded-md bg-black/20 px-2 py-1">
                <span className="text-gray-300 font-medium flex-shrink-0">{row.kind || '-'}{row.provider ? <span className="text-emerald-400/80"> · {providerLabel(row.provider) || row.provider}</span> : ''}</span>
                <span className="text-gray-500 truncate flex-1">{row.phone ? `****${String(row.phone).slice(-4)}` : ''} {row.status === 'sent' ? '' : `— ${row.detail || ''}`}</span>
                {row.status === 'sent'
                  ? <CheckCircle className="w-3 h-3 text-green-400 flex-shrink-0" />
                  : <XCircle className="w-3 h-3 text-red-400 flex-shrink-0" />}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
