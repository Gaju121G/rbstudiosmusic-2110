import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle, CheckCircle, ExternalLink, QrCode, ChevronDown, ChevronUp, Radio, KeyRound } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import functions from '@/lib/shared/kliv-functions.js';
import { WA_PROVIDERS, providerLabel, isGatewayLive, type WaProviderId } from '@/lib/whatsapp';

type StatusRes = {
  ok?: boolean;
  connected?: boolean;
  phone?: string;
  provider?: string;
  providerLabel?: string;
  state?: string;
  phoneSaved?: boolean;
  gateway?: { configured?: boolean; state?: string };
  studioLive?: boolean;
  studioChannel?: string;
};

type VerifyRes = {
  ok?: boolean;
  phoneSaved?: boolean;
  verified?: boolean;
  gatewayPhone?: string;
  waMeLink?: string;
};

// WHATSAPP CONNECT CARD v4 — FREE automatic WhatsApp + ASLI VERIFICATION:
//   1) RECOMMENDED: sirf apna WhatsApp NUMBER save karein — studio ki FREE API
//      key se har update (approve, payout, revenue, birthday, festival)
//      automatic aa jaati hai. Koi API key nahi chahiye.
//   2) VERIFY: "WhatsApp par code bhejein" dabayein — 6-digit code aapke hi
//      WhatsApp par aata hai — wahi daalne par VERIFIED ✓ lag jaata hai.
//   3) OPTIONAL (advanced): apna private free key (Green API QR).
export default function WhatsAppConnectCard({ variant = 'default' }: { variant?: 'default' | 'compact' }) {
  const [status, setStatus] = useState<StatusRes>({});
  const [verify, setVerify] = useState<VerifyRes>({});
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<WaProviderId>('greenapi');
  const [phone, setPhone] = useState('');
  const [instanceId, setInstanceId] = useState('');
  const [token, setToken] = useState('');
  const [apikey, setApikey] = useState('');
  const [busy, setBusy] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [msg, setMsg] = useState<{ text?: string; ok?: boolean }>({});
  const [code, setCode] = useState('');
  const [codeSent, setCodeSent] = useState(false);
  const [verifyBusy, setVerifyBusy] = useState(false);
  const [verifyHint, setVerifyHint] = useState('');
  // v5 — REAL LINK: code generate karke studio number par bhejna (ulti-direction)
  const [link, setLink] = useState<{ code?: string; studioPhone?: string; waMeLink?: string }>({});
  const [linkBusy, setLinkBusy] = useState(false);
  const [linkChecking, setLinkChecking] = useState(false);
  const [linkMsg, setLinkMsg] = useState<{ ok?: boolean; text?: string }>({});
  // v7.3 — number EDIT mode (number saved hone par bhi naya number daal sake)
  const [showEditPhone, setShowEditPhone] = useState(false);

  // v6 — server ke error ko jaise ka waisa dikhao; generic line sirf last resort
  const errText = (e: unknown, fallback: string): string => {
    const m = String((e as Error)?.message || '').trim();
    if (m && m.length > 0 && m.length < 200 && !/^\s*</.test(m)) return m;
    return fallback;
  };

  const refresh = () => {
    functions.post<StatusRes>('wa-notify', { action: 'status' })
      .then((r) => { setStatus(r || {}); })
      .catch(() => { setStatus({}); })
      .finally(() => { setLoading(false); });
    functions.post<VerifyRes>('wa-verify', { action: 'status' })
      .then((r) => { setVerify(r || {}); })
      .catch(() => { /* optional */ });
  };

  useEffect(() => {
    let alive = true;
    functions.post<StatusRes>('wa-notify', { action: 'status' })
      .then((r) => { if (alive) setStatus(r || {}); })
      .catch(() => { if (alive) setStatus({}); })
      .finally(() => { if (alive) setLoading(false); });
    functions.post<VerifyRes>('wa-verify', { action: 'status' })
      .then((r) => { if (alive) setVerify(r || {}); })
      .catch(() => { /* optional */ });
    return () => { alive = false; };
  }, []);

  const connected = !!status?.connected;
  // v6: gateway LIVE sirf tab jab Green API state "authorized" ho — warna jhootha
  // "Automatic ON" dikhta tha jabki messages fail ho rahe the
  const gatewayLive = isGatewayLive(status?.gateway?.state);
  // v7: studio ka PRIMARY channel ab Wuapi hai — status action sabke liye
  // studioLive bhejta hai. Wuapi linked = automatic messages pakka chal rahe.
  const studioLive = !!status?.studioLive;
  const gatewayDown = !!status?.phoneSaved && !connected && !studioLive && !gatewayLive;
  const autoActive = connected || (!!status?.phoneSaved && (studioLive || gatewayLive));
  const active = WA_PROVIDERS.find((p) => p.id === tab) || WA_PROVIDERS[0];
  const verified = !!verify.verified;

  // v3 FREE KEY MODE — sirf number save karo, studio gateway se automatic
  const savePhone = async () => {
    if (!phone.trim() || phone.replace(/\D/g, '').length < 10) { setMsg({ ok: false, text: 'Apna WhatsApp number daalein (10 digit).' }); return; }
    setBusy(true);
    try {
      const r = await functions.post<{ ok?: boolean; message?: string; error?: string }>('wa-notify', { action: 'save-phone', phone });
      setMsg({ ok: !!r?.ok, text: r?.ok ? (r.message || 'Number save ho gaya') : (r?.error || 'Save nahi hua') });
      if (r?.ok) { setPhone(''); refresh(); }
    } catch (e) {
      setMsg({ ok: false, text: errText(e, 'Number save nahi hua — thodi der baad try karein') });
    } finally { setBusy(false); }
  };

  // v4 — ASLI VERIFICATION: code WhatsApp par bhejo
  const sendCode = async () => {
    setVerifyBusy(true);
    setVerifyHint('');
    try {
      const r = await functions.post<{ ok?: boolean; message?: string; error?: string; hint?: string; waMeLink?: string }>('wa-verify', {
        action: 'send-verify-code',
        phone: phone.replace(/\D/g, '').length >= 10 ? phone : undefined,
      });
      if (r?.ok) {
        setCodeSent(true);
        setMsg({ ok: true, text: r.message || 'Code aapke WhatsApp par bhej diya gaya ✅' });
        if (r.waMeLink) setVerify((v) => ({ ...v, waMeLink: r.waMeLink }));
      } else {
        setMsg({ ok: false, text: r?.hint ? `${r.error || 'Code nahi gaya'} — ${r.hint}` : (r?.error || 'Code nahi gaya') });
        if (r?.waMeLink) setVerify((v) => ({ ...v, waMeLink: r.waMeLink }));
        if (r?.hint) setVerifyHint(r.hint);
      }
    } catch (e) {
      setMsg({ ok: false, text: errText(e, 'Code nahi bhej paye — thodi der baad try karein') });
    } finally { setVerifyBusy(false); }
  };

  const verifyCode = async () => {
    if (code.replace(/\D/g, '').length !== 6) { setMsg({ ok: false, text: '6 digit ka code daalein jo WhatsApp par aaya hai.' }); return; }
    setVerifyBusy(true);
    try {
      const r = await functions.post<{ ok?: boolean; message?: string; error?: string }>('wa-verify', { action: 'verify-code', code });
      setMsg({ ok: !!r?.ok, text: r?.ok ? (r.message || 'WhatsApp VERIFIED ✓') : (r?.error || 'Verify nahi hua') });
      if (r?.ok) { setCode(''); refresh(); }
    } catch {
      setMsg({ ok: false, text: 'Verify fail — dobara try karein' });
    } finally { setVerifyBusy(false); }
  };

  // v5 — REAL LINK START: code banao, studio number par bhejo, incoming se verify
  const startLink = async () => {
    setLinkBusy(true);
    setLinkMsg({});
    try {
      const r = await functions.post<{ ok?: boolean; code?: string; studioPhone?: string; waMeLink?: string; message?: string; error?: string }>('wa-verify', { action: 'link-start' });
      if (r?.ok && r.code) {
        setLink({ code: r.code, studioPhone: r.studioPhone, waMeLink: r.waMeLink });
        setLinkMsg({ ok: true, text: r.message || 'Code ban gaya — ab WhatsApp button se bhej dein' });
      } else {
        setLinkMsg({ ok: false, text: r?.error || 'Code nahi bana — thodi der baad try karein' });
      }
    } catch (e) {
      setLinkMsg({ ok: false, text: errText(e, 'Code nahi bana — dobara try karein') });
    } finally { setLinkBusy(false); }
  };

  // v5 — REAL LINK CHECK: studio number par pahuncha message padh kar khud verify
  const checkLink = async () => {
    setLinkChecking(true);
    try {
      for (let i = 0; i < 3; i++) {
        const r = await functions.post<{ ok?: boolean; verified?: boolean; message?: string; error?: string }>('wa-verify', { action: 'link-check' });
        if (r?.error) { setLinkMsg({ ok: false, text: r.error }); break; }
        if (r?.verified) {
          setLinkMsg({ ok: true, text: 'WhatsApp REAL me LINK ho gaya ✓ — ab sab updates isi number par automatic aayengi' });
          refresh();
          break;
        }
        if (i < 2) await new Promise((res) => setTimeout(res, 4000));
        else setLinkMsg({ ok: false, text: r?.message || 'Message abhi nahi mila — code bhej kar 10-15 second baad dobara dabayein' });
      }
    } catch (e) {
      setLinkMsg({ ok: false, text: errText(e, 'Check fail — dobara try karein') });
    } finally { setLinkChecking(false); }
  };

  const doConnect = async () => {
    if (!phone.trim()) { setMsg({ ok: false, text: 'Apna WhatsApp number daalein.' }); return; }
    if (active.needsInstance && (!instanceId.trim() || !token.trim())) {
      setMsg({ ok: false, text: 'Instance ID aur Token dono daalein (console.green-api.com se).' });
      return;
    }
    if (!active.needsInstance && !apikey.trim()) { setMsg({ ok: false, text: 'API key daalein.' }); return; }
    setBusy(true);
    try {
      const r = await functions.post<{ ok?: boolean; message?: string; error?: string; state?: string }>('wa-notify', {
        action: 'connect', phone, provider: tab, instanceId, token, apikey,
      });
      setMsg({ ok: !!r?.ok, text: r?.ok ? (r.message || 'WhatsApp connect ho gaya') : (r?.error || 'Connect fail — Instance ID / Token check karein') });
      if (r?.ok) {
        setStatus({ ...status, connected: true, provider: tab, providerLabel: providerLabel(tab), state: r.state });
        setToken('');
        setApikey('');
        refresh();
      }
    } catch (e) {
      setMsg({ ok: false, text: errText(e, 'Connect nahi hua — thodi der baad try karein') });
    } finally {
      setBusy(false);
    }
  };

  const doTest = async () => {
    setBusy(true);
    try {
      const r = await functions.post<{ ok?: boolean; sent?: boolean; detail?: string }>('wa-notify', { action: 'test' });
      setMsg({ ok: !!r?.sent, text: r?.sent ? 'Test message chala gaya — WhatsApp check karein ✅' : `Test fail — ${(r as { detail?: string })?.detail || 'QR scan pending ho sakti hai (WhatsApp → Linked Devices)'}` });
    } catch {
      setMsg({ ok: false, text: 'Test nahi chala — thodi der baad try karein' });
    } finally {
      setBusy(false);
    }
  };

  const doDisconnect = async () => {
    try {
      await functions.post('wa-notify', { action: 'disconnect' });
      refresh();
      setMsg({ ok: true, text: 'Private connect hat gaya — number saved hai, studio gateway se updates jaati rahengi' });
    } catch { /* ignore */ }
  };

  const stateBadge = connected && status.provider === 'greenapi'
    ? (status.state === 'authorized'
        ? { text: 'QR linked ✓', cls: 'text-green-300' }
        : { text: `QR scan pending (${status.state || 'unknown'})`, cls: 'text-yellow-300' })
    : null;

  // REAL LINK box — code generate karke studio number par bhejein (asli connect)
  const linkBox = !verified ? (
    <div className="mt-3 rounded-xl bg-gradient-to-br from-emerald-500/15 to-green-500/5 border border-emerald-500/35 p-3" data-testid="wa-link-box">
      <p className="text-xs font-bold text-emerald-200 mb-1 flex items-center gap-1.5">
        <CheckCircle className="w-3.5 h-3.5" /> REAL LINK — WhatsApp se sach me judein (recommended)
      </p>
      <p className="text-[11px] text-gray-300 leading-relaxed mb-2">
        Neeche <b className="text-emerald-300">code banakar studio ke WhatsApp number par bhejein</b> (button se 1-click khulega) — studio ka WhatsApp aapka message padh kar number khud <b>VERIFIED ✓</b> kar dega. Limit/band ho to bhi chalta hai.
      </p>
      {!link.code ? (
        <Button size="sm" onClick={startLink} disabled={linkBusy} className="h-8 text-xs font-bold bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-500 hover:to-green-500" data-testid="wa-link-start">
          {linkBusy ? '…' : '🔗 Code generate karein'}
        </Button>
      ) : (
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1.5 rounded-lg bg-black/40 border border-emerald-500/40 text-lg font-mono font-bold tracking-[0.3em] text-emerald-300" data-testid="wa-link-code">{link.code}</span>
            {link.waMeLink && (
              <a href={link.waMeLink} target="_blank" rel="noreferrer" className="text-[11px] font-bold text-green-300 hover:text-green-200 border border-green-500/50 bg-green-500/10 rounded-lg px-3 py-2" data-testid="wa-link-send">
                WhatsApp par bhejein ↗
              </a>
            )}
            <Button size="sm" onClick={checkLink} disabled={linkChecking} className="h-8 text-xs font-bold bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500" data-testid="wa-link-check">
              {linkChecking ? 'Check ho raha…' : 'Maine bhej diya — Verify karein'}
            </Button>
          </div>
          <p className="text-[10px] text-gray-400">{link.studioPhone ? `Studio number: +${link.studioPhone}` : ''} · code 15 minute me expire hoga</p>
        </div>
      )}
      {linkMsg.text && <p className={`text-[10px] mt-1.5 ${linkMsg.ok ? 'text-green-300' : 'text-amber-300'}`} data-testid="wa-link-msg">{linkMsg.text}</p>}
    </div>
  ) : null;

  // verify box — number save hai par verified nahi (connected ya auto, dono me)
  const verifyBox = (connected || autoActive) && !verified ? (
    <div className="mt-3 rounded-xl bg-black/25 border border-emerald-500/25 p-3" data-testid="wa-verify-box">
      <p className="text-xs font-bold text-emerald-200 mb-1 flex items-center gap-1.5">
        <KeyRound className="w-3.5 h-3.5" /> WhatsApp par verify karein (1 minute)
      </p>
      <p className="text-[11px] text-gray-300 leading-relaxed mb-2">
        Studio se <b className="text-emerald-300">aapke hi WhatsApp par 6-digit code</b> aayega — wahi neeche daal dein. Verified number par updates pakka pahunchte hain.
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" onClick={sendCode} disabled={verifyBusy} className="h-8 text-xs font-bold bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500" data-testid="wa-verify-send">
          {verifyBusy ? '…' : codeSent ? 'Code dobara bhejein' : 'WhatsApp par code bhejein'}
        </Button>
        <Input
          placeholder="6-digit code"
          value={code}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCode(e.target.value)}
          className="bg-black/30 border-white/10 h-8 w-32 text-sm"
          inputMode="numeric"
          data-testid="wa-verify-input"
        />
        <Button size="sm" variant="outline" onClick={verifyCode} disabled={verifyBusy} className="h-8 text-xs font-bold border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/10" data-testid="wa-verify-btn">
          Verify karein
        </Button>
        {verify.waMeLink && (
          <a href={verify.waMeLink} target="_blank" rel="noreferrer" className="text-[11px] font-bold text-amber-300 hover:text-amber-200 border border-amber-500/40 rounded-lg px-2.5 py-1.5" data-testid="wa-start-link">
            Pehle studio number par START bhejein ↗
          </a>
        )}
      </div>
      {verifyHint && <p className="text-[10px] text-amber-300/80 mt-1.5">{verifyHint}</p>}
    </div>
  ) : null;

  // ---------- COMPACT (dashboard ke liye patli line) ----------
  if (variant === 'compact') {
    return (
      <div className="rounded-xl bg-gradient-to-r from-[#0b2e23]/70 to-[#0d3a2c]/40 border border-green-500/25 px-3 py-2 flex flex-wrap items-center gap-2" data-testid="wa-compact-card">
        <span className="w-7 h-7 rounded-lg bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center">
          <MessageCircle className="w-4 h-4 text-white" />
        </span>
        <p className="text-xs font-bold text-white flex-1 min-w-[150px]">
          WhatsApp Updates
          {loading ? <span className="ml-2 text-[10px] text-gray-400 font-normal">check ho raha…</span>
            : verified ? <span className="ml-2 text-[10px] text-green-300 font-bold" data-testid="wa-compact-active">Verified ✓ automatic</span>
            : autoActive
              ? <span className="ml-2 text-[10px] text-green-300 font-bold" data-testid="wa-compact-active">Automatic ON ✓{connected ? '' : ' (studio se)'}</span>
              : gatewayDown
                ? <span className="ml-2 text-[10px] text-amber-300 font-bold" data-testid="wa-compact-wait">Number saved ✓ — studio WhatsApp LIVE ho raha</span>
                : <span className="ml-2 text-[10px] text-amber-300 font-bold">sirf number add karein — FREE</span>}
        </p>
        {!loading && !autoActive && !status?.phoneSaved && (
          <>
            <Input
              placeholder="WhatsApp number"
              value={phone}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPhone(e.target.value)}
              className="h-8 w-36 text-xs bg-black/30 border-white/10"
              data-testid="wa-compact-phone"
            />
            <Button size="sm" onClick={savePhone} disabled={busy} className="h-8 text-xs bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 font-bold" data-testid="wa-compact-save">
              {busy ? '…' : 'Number Save'}
            </Button>
          </>
        )}
        {!loading && autoActive && !verified && (
          <Link to="/dashboard/whatsapp-updates" className="text-[10px] font-bold text-amber-300 hover:text-amber-200" data-testid="wa-compact-verify">
            Verify karein →
          </Link>
        )}
        {!loading && autoActive && (
          <Button size="sm" variant="outline" onClick={doTest} disabled={busy} className="h-8 text-xs border-green-500/40 text-green-300 hover:bg-green-500/10" data-testid="wa-compact-test">
            Test
          </Button>
        )}
        {msg.text && <span className={`text-[10px] ${msg.ok ? 'text-green-300' : 'text-red-300'}`} data-testid="wa-compact-msg">{msg.text}</span>}
      </div>
    );
  }

  // ---------- FULL CARD ----------
  return (
    <div className="rounded-2xl bg-gradient-to-br from-[#0b2e23]/80 via-[#0d3a2c]/60 to-[#073324]/40 border border-green-500/25 p-5 relative overflow-hidden" data-testid="wa-connect-card">
      <div className="absolute -top-10 -right-10 w-36 h-36 rounded-full bg-green-500/10 blur-2xl" />
      <div className="relative">
        <div className="flex flex-wrap items-center gap-3 mb-3">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-lg shadow-green-500/30">
            <MessageCircle className="w-6 h-6 text-white" />
          </div>
          <div className="flex-1 min-w-[180px]">
            <p className="text-white font-bold text-sm sm:text-base">WhatsApp Updates — FREE Automatic</p>
            <p className="text-xs text-gray-400 mt-0.5">Approval, payout, revenue report, birthday, festival — sab khabar WhatsApp par, company branding ke saath</p>
          </div>
          {loading ? (
            <span className="text-xs text-gray-500">check ho raha…</span>
          ) : verified ? (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-green-500/20 border border-green-500/40 text-[11px] font-bold text-green-300" data-testid="wa-verified-badge">
              <CheckCircle className="w-3.5 h-3.5" /> WhatsApp Verified ✓
            </span>
          ) : connected ? (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-green-500/20 border border-green-500/40 text-[11px] font-bold text-green-300" data-testid="wa-connected-badge">
              <CheckCircle className="w-3.5 h-3.5" /> {status.providerLabel || providerLabel(status.provider) || 'Connected'} {status?.phone ? `(${status.phone})` : ''}
            </span>
          ) : autoActive ? (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-green-500/20 border border-green-500/40 text-[11px] font-bold text-green-300" data-testid="wa-auto-badge">
              <Radio className="w-3.5 h-3.5" /> Automatic ON ✓ (studio se)
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-yellow-500/10 border border-yellow-500/30 text-[11px] font-bold text-yellow-300">1 step — sirf number</span>
          )}
        </div>

        {connected ? (
          <div className="space-y-2">
            <p className="text-xs text-green-200/80">
              Aapki har activity ki update — song approve, payout, revenue report, birthday wish, festival wish — isi WhatsApp par automatic aayegi. Koi charge nahi.
            </p>
            {stateBadge && <p className={`text-[11px] font-medium ${stateBadge.cls}`}>{stateBadge.text}</p>}
            <div className="flex flex-wrap items-center gap-2">
              <Button size="sm" onClick={doTest} disabled={busy} className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 h-8" data-testid="wa-test-btn">
                {busy ? '…' : 'Test bhejein'}
              </Button>
              <Button size="sm" variant="outline" onClick={doDisconnect} className="h-8 border-white/20 text-gray-300 hover:bg-white/10">Disconnect</Button>
            </div>
          </div>
        ) : autoActive ? (
          <div className="space-y-2">
            <p className="text-xs text-green-200/80" data-testid="wa-auto-note">
              ✅ Aapka number save hai — <b>studio ki FREE API key</b> se aapko har update automatic WhatsApp par aa raha hai. Aapko kuch nahi karna.
            </p>
            {showEditPhone ? (
              <div className="rounded-xl bg-black/25 border border-emerald-500/25 p-3 space-y-2" data-testid="wa-edit-phone-box">
                <p className="text-[11px] font-bold text-emerald-200">Naya WhatsApp number daalein — purana replace ho jayega</p>
                <div className="flex flex-wrap items-center gap-2">
                  <Input placeholder="Naya WhatsApp number (10 digit)" value={phone} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPhone(e.target.value)} className="bg-black/30 border-white/10 h-9 text-sm flex-1 min-w-[180px]" data-testid="wa-edit-phone-input" />
                  <Button size="sm" onClick={savePhone} disabled={busy} className="h-9 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 font-bold" data-testid="wa-edit-phone-save">
                    {busy ? '…' : 'Naya Number Save karein'}
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => { setShowEditPhone(false); setPhone(''); }} className="h-9 border-white/20 text-gray-300 hover:bg-white/10">Cancel</Button>
                </div>
                {msg.text && <p className={`text-[10px] ${msg.ok ? 'text-green-300' : 'text-red-300'}`} data-testid="wa-edit-phone-msg">{msg.text}</p>}
              </div>
            ) : (
              <button type="button" onClick={() => setShowEditPhone(true)} className="text-[11px] font-bold text-amber-300 hover:text-amber-200 inline-flex items-center gap-1" data-testid="wa-edit-phone-btn">
                ✏️ Number badalna hai? Edit karein
              </button>
            )}
            <div className="flex flex-wrap items-center gap-2">
              <Button size="sm" onClick={doTest} disabled={busy} className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 h-8" data-testid="wa-test-btn">
                {busy ? '…' : 'Test bhejein'}
              </Button>
              <button type="button" onClick={() => setShowAdvanced((v) => !v)} className="text-[11px] font-bold text-emerald-300 hover:text-emerald-200 inline-flex items-center gap-1">
                {showAdvanced ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />} Apna private key (optional)
              </button>
            </div>
          </div>
        ) : gatewayDown ? (
          <div className="space-y-2">
            <p className="text-xs text-amber-200/90" data-testid="wa-gateway-wait-note">
              ✅ Aapka number save hai. Studio ka WhatsApp gateway is waqt logout hai — <b>Admin dashboard se QR scan hote hi</b> sab updates automatic WhatsApp par aana shuru ho jayenge. Tab tak aapki har update <b>Email/Telegram par jaati rahegi</b> — kuch miss nahi hota.
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <Button size="sm" variant="outline" onClick={doTest} disabled={busy} className="h-8 border-amber-500/40 text-amber-300 hover:bg-amber-500/10" data-testid="wa-test-btn">
                {busy ? '…' : 'Test bhejein'}
              </Button>
              <button type="button" onClick={() => setShowAdvanced((v) => !v)} className="text-[11px] font-bold text-emerald-300 hover:text-emerald-200 inline-flex items-center gap-1">
                {showAdvanced ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />} Apna private key (optional)
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {/* RECOMMENDED — sirf number, studio ki free key se automatic */}
            <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-3" data-testid="wa-number-only-box">
              <p className="text-xs font-bold text-emerald-200 mb-1">⚡ Sabse aasan (recommended) — sirf number dijiye</p>
              <p className="text-[11px] text-gray-300 leading-relaxed mb-2">
                Studio ki <b className="text-emerald-300">FREE API key</b> se aapko har update automatic WhatsApp par aa jayega — approve, payout, revenue report, birthday, festival. Aapko koi API key nahi chahiye.
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <Input placeholder="Aapka WhatsApp number (10 digit)" value={phone} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPhone(e.target.value)} className="bg-black/30 border-white/10 h-9 text-sm flex-1 min-w-[180px]" data-testid="wa-phone-input" />
                <Button size="sm" onClick={savePhone} disabled={busy} className="h-9 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 font-bold" data-testid="wa-phone-save-btn">
                  {busy ? '…' : 'Number Save karein'}
                </Button>
              </div>
              {!studioLive && !gatewayLive && (
                <p className="text-[10px] text-amber-300/90 mt-1.5" data-testid="wa-gateway-pending-note">
                  Studio WhatsApp abhi setup ho raha hai — number save karte hi automatic shuru ho jayega (tab tak Email/Telegram par updates jaati rahengi).
                </p>
              )}
            </div>

            {/* OPTIONAL — private key */}
            <button type="button" onClick={() => setShowAdvanced((v) => !v)} className="text-[11px] font-bold text-gray-400 hover:text-gray-200 inline-flex items-center gap-1" data-testid="wa-advanced-toggle">
              {showAdvanced ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />} Apna khud ka free API key (optional — advanced)
            </button>

            {showAdvanced && (
              <div className="space-y-3 rounded-xl bg-black/20 border border-white/10 p-3">
                <div className="flex flex-wrap gap-1.5" data-testid="wa-provider-tabs">
                  {WA_PROVIDERS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      data-testid={`wa-provider-tab-${p.id}`}
                      onClick={() => setTab(p.id)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold border transition ${tab === p.id ? 'bg-green-500/25 border-green-400/60 text-green-200' : 'bg-white/5 border-white/10 text-gray-400 hover:text-gray-200'}`}
                    >
                      {p.id === 'greenapi' ? '⭐ ' : ''}{p.name}
                    </button>
                  ))}
                </div>

                <p className="text-[11px] text-emerald-300/90 font-medium">{active.tagline}</p>

                <ol className="space-y-1.5">
                  {active.steps.map((s, i) => (
                    <li key={i} className="text-xs text-gray-300 flex gap-2">
                      <span className="w-4 h-4 mt-0.5 rounded-full bg-green-500/25 text-green-300 text-[10px] font-bold flex items-center justify-center flex-shrink-0">{i + 1}</span>
                      <span className="leading-relaxed">{s}</span>
                    </li>
                  ))}
                </ol>

                {active.signupUrl && (
                  <a href={active.signupUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-300 hover:text-emerald-200 border border-emerald-500/40 rounded-lg px-3 py-1.5" data-testid="wa-signup-link">
                    {active.id === 'greenapi' ? <QrCode className="w-3.5 h-3.5" /> : <ExternalLink className="w-3.5 h-3.5" />}
                    {active.id === 'greenapi' ? 'console.green-api.com — free account + QR' : active.signupUrl.replace('https://', '')}
                  </a>
                )}

                <div className="grid sm:grid-cols-2 gap-2">
                  <Input placeholder="Aapka WhatsApp number (10 digit)" value={phone} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPhone(e.target.value)} className="bg-black/30 border-white/10 h-9 text-sm" data-testid="wa-phone-input-adv" />
                  {active.needsInstance ? (
                    <>
                      <Input placeholder="Instance ID (console se)" value={instanceId} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setInstanceId(e.target.value)} className="bg-black/30 border-white/10 h-9 text-sm" data-testid="wa-instance-input" />
                      <Input placeholder="API Token (console se)" value={token} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setToken(e.target.value)} className="bg-black/30 border-white/10 h-9 text-sm" data-testid="wa-key-input" />
                    </>
                  ) : (
                    <Input placeholder="CallMeBot API key (purani)" value={apikey} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setApikey(e.target.value)} className="bg-black/30 border-white/10 h-9 text-sm" data-testid="wa-key-input" />
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Button size="sm" onClick={doConnect} disabled={busy} className="h-9 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 font-bold" data-testid="wa-connect-btn">
                    {busy ? 'Connect ho raha…' : 'Connect karein'}
                  </Button>
                  <span className="text-[10px] text-gray-500">Green API free plan me aapke apne number par hi message jaata hai — isliye hamesha free · keys kabhi expire nahi hoti</span>
                </div>
              </div>
            )}
          </div>
        )}

        {linkBox}
        {verifyBox}

        {msg.text && (
          <p className={`text-xs mt-3 ${msg.ok ? 'text-green-300' : 'text-red-300'}`} data-testid="wa-connect-msg">{msg.text}</p>
        )}
      </div>
    </div>
  );
}
