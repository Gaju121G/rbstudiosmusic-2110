import { useEffect, useRef, useState } from 'react';
import { CheckCircle, Send as SendIcon, ExternalLink, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import functions from '@/lib/shared/kliv-functions.js';

type StatusRes = {
  ok?: boolean;
  botSet?: boolean;
  botUsername?: string;
  botError?: string;
  connected?: boolean;
  chat?: string;
  link?: string;
};

// TELEGRAM CONNECT CARD v2 — FREE UNLIMITED updates + AUTO-VERIFY:
// "Join karein" dabate hi hum khud har 5 second me check karte rehte hain ki
// aapka START message bot tak pahuncha — pahunchte hi AUTOMATIC connected ✅.
// Alag se "Verify karein" dabane ki zaroorat khatam.
export default function TelegramConnectCard() {
  const [status, setStatus] = useState<StatusRes>({});
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ text?: string; ok?: boolean }>({});
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const load = () => {
    functions.post<StatusRes>('tg-notify', { action: 'status' })
      .then((r) => { setStatus(r || {}); })
      .catch(() => { setStatus({}); })
      .finally(() => { setLoading(false); });
  };

  const stopPoll = () => {
    if (pollRef.current) { clearInterval(pollRef.current); pollRef.current = null; }
  };

  useEffect(() => {
    load();
    return () => { stopPoll(); };
  }, []);

  const connected = !!status?.connected;

  // AUTO-VERIFY: har 5 second me khud check (2 minute tak) — START bhejte hi jude
  const startPoll = () => {
    stopPoll();
    setMsg({ ok: true, text: 'Telegram khul gaya — START bhejein, hum khud check karte rahenge (kuch nahi dabana)' });
    let tries = 0;
    pollRef.current = setInterval(async () => {
      tries += 1;
      try {
        const r = await functions.post<{ ok?: boolean; message?: string }>('tg-notify', { action: 'verify' });
        if (r?.ok) {
          stopPoll();
          setMsg({ ok: true, text: r.message || 'Telegram connected ✅' });
          load();
        }
      } catch { /* next try */ }
      if (tries >= 24) stopPoll();
    }, 5000);
  };

  const doJoin = async () => {
    setBusy(true);
    try {
      const r = await functions.post<{ ok?: boolean; url?: string; error?: string }>('tg-notify', { action: 'link' });
      if (r?.ok && r.url) {
        window.open(r.url, '_blank', 'noopener');
        startPoll();
      } else {
        setMsg({ ok: false, text: r?.error || 'Link nahi bana — thodi der baad try karein' });
      }
    } catch {
      setMsg({ ok: false, text: 'Link nahi bana — thodi der baad try karein' });
    } finally {
      setBusy(false);
    }
  };

  const doVerify = async () => {
    setBusy(true);
    try {
      const r = await functions.post<{ ok?: boolean; message?: string; error?: string }>('tg-notify', { action: 'verify' });
      setMsg({ ok: !!r?.ok, text: r?.ok ? (r.message || 'Telegram connected ✅') : (r?.error || 'Verify nahi hua') });
      if (r?.ok) { stopPoll(); load(); }
    } catch {
      setMsg({ ok: false, text: 'Verify fail — thodi der baad try karein' });
    } finally {
      setBusy(false);
    }
  };

  const doTest = async () => {
    setBusy(true);
    try {
      const r = await functions.post<{ ok?: boolean; sent?: boolean; detail?: string }>('tg-notify', { action: 'test' });
      setMsg({ ok: !!r?.sent, text: r?.sent ? 'Test message Telegram par chala gaya ✅' : `Test fail — ${r?.detail || 'dobara try karein'}` });
    } catch {
      setMsg({ ok: false, text: 'Test nahi chala — thodi der baad try karein' });
    } finally {
      setBusy(false);
    }
  };

  const doDisconnect = async () => {
    try {
      await functions.post('tg-notify', { action: 'disconnect' });
      setStatus({ ...status, connected: false });
      setMsg({ ok: true, text: 'Telegram channel disconnect ho gaya' });
    } catch { /* ignore */ }
  };

  return (
    <div className="rounded-2xl bg-gradient-to-br from-[#0a2a4a]/80 via-[#0d3560]/60 to-[#07223d]/40 border border-sky-500/25 p-5 relative overflow-hidden" data-testid="tg-connect-card">
      <div className="absolute -top-10 -right-10 w-36 h-36 rounded-full bg-sky-500/10 blur-2xl" />
      <div className="relative">
        <div className="flex flex-wrap items-center gap-3 mb-3">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center shadow-lg shadow-sky-500/30">
            <SendIcon className="w-6 h-6 text-white" />
          </div>
          <div className="flex-1 min-w-[180px]">
            <p className="text-white font-bold text-sm sm:text-base">Telegram Updates — FREE UNLIMITED</p>
            <p className="text-xs text-gray-400 mt-0.5">Approval, payout, revenue report, festival — sab khabar Telegram par. Koi limit nahi, kabhi bhi free</p>
          </div>
          {loading ? (
            <span className="text-xs text-gray-500">check ho raha…</span>
          ) : connected ? (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-sky-500/20 border border-sky-500/40 text-[11px] font-bold text-sky-300" data-testid="tg-connected-badge">
              <CheckCircle className="w-3.5 h-3.5" /> Connected {status?.chat ? `(${status.chat})` : ''}
            </span>
          ) : status?.botSet ? (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-yellow-500/10 border border-yellow-500/30 text-[11px] font-bold text-yellow-300">1-min setup</span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-[11px] font-bold text-gray-400">Studio bot setup pending</span>
          )}
        </div>

        {connected ? (
          <div className="space-y-2">
            <p className="text-xs text-sky-200/80">
              Aapki har activity ki update — song approve, payout, revenue report, festival wish — isi Telegram par FREE UNLIMITED aayegi.
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <Button size="sm" onClick={doTest} disabled={busy} className="bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-500 hover:to-blue-500 h-8" data-testid="tg-test-btn">
                {busy ? '…' : 'Test bhejein'}
              </Button>
              <Button size="sm" variant="outline" onClick={doDisconnect} className="h-8 border-white/20 text-gray-300 hover:bg-white/10">Disconnect</Button>
            </div>
          </div>
        ) : !status?.botSet ? (
          <p className="text-xs text-gray-400">
            Studio ka Telegram bot abhi setup nahi hua hai. Admin ke WhatsApp Center (Channel Health) me bot judte hi yahan join button aa jayega.
          </p>
        ) : (
          <div className="space-y-3">
            <ol className="space-y-1.5">
              {[
                '"Join karein" dabayein — Telegram khulega studio bot ke saath',
                'Bot ka START message bhej dein (send hi kar dein)',
                'Bas! Hum khud check karte rahenge — START pahunchte hi AUTOMATIC connected ✅ (ya "Verify karein" dabayein)',
              ].map((s, i) => (
                <li key={i} className="text-xs text-gray-300 flex gap-2">
                  <span className="w-4 h-4 mt-0.5 rounded-full bg-sky-500/25 text-sky-300 text-[10px] font-bold flex items-center justify-center flex-shrink-0">{i + 1}</span>
                  <span className="leading-relaxed">{s}</span>
                </li>
              ))}
            </ol>
            <div className="flex flex-wrap items-center gap-2">
              <Button size="sm" onClick={doJoin} disabled={busy} className="bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-500 hover:to-blue-500 h-9 font-bold" data-testid="tg-join-btn">
                <ExternalLink className="w-3.5 h-3.5 mr-1.5" /> {busy ? '…' : 'Join karein (Telegram khulega)'}
              </Button>
              <Button size="sm" variant="outline" onClick={doVerify} disabled={busy} className="h-9 border-sky-500/40 text-sky-300 hover:bg-sky-500/10 font-bold" data-testid="tg-verify-btn">
                <RefreshCw className="w-3.5 h-3.5 mr-1.5" /> Verify karein
              </Button>
            </div>
          </div>
        )}

        {msg.text && (
          <p className={`text-xs mt-3 ${msg.ok ? 'text-sky-300' : 'text-red-300'}`} data-testid="tg-connect-msg">{msg.text}</p>
        )}
      </div>
    </div>
  );
}
