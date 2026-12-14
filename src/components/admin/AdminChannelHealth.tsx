import { useCallback, useEffect, useState } from 'react';
import functions from '@/lib/shared/kliv-functions.js';
import { Button } from '@/components/ui/button';
import { AlertTriangle, RefreshCw, MessageCircle, Send } from 'lucide-react';

// ADMIN CHANNEL HEALTH — WhatsApp ke automatic messages do studio routes se
// jaate hain: (1) Studio WhatsApp gateway (Green API — QR se judta hai),
// (2) Meta Cloud API (permanent token se). Dono down hon to OTP/rejection/
// payout jaise automatic WhatsApp ruk jaate hain. Ye banner admin ko TURANT
// dikhata hai ki kya down hai + 2 minute ka fix kaise hai — warna problem
// chupchap rehti thi aur lagta tha "messages nahi ja rahe".
interface WaStatusResp {
  ok: boolean;
  gateway?: { configured: boolean; state: string } | null;
  cloudGateway?: { configured: boolean; optIn?: string; template?: string; tokenValid?: boolean; tokenError?: string } | null;
  studioLive?: boolean;
  studioChannel?: string;
  counts?: { reachableViaGateway?: number } | null;
}

export default function AdminChannelHealth({ onOpenCenter }: { onOpenCenter: () => void }) {
  const [status, setStatus] = useState<WaStatusResp | null>(null);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = (await functions.post('wa-notify', { action: 'status' })) as WaStatusResp;
      setStatus(res);
    } catch {
      setStatus(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const iv = setInterval(load, 120000); // 2 min me halat refresh
    const onVis = () => { if (document.visibilityState === 'visible') load(); };
    document.addEventListener('visibilitychange', onVis);
    return () => { clearInterval(iv); document.removeEventListener('visibilitychange', onVis); };
  }, [load]);

  const runTest = async () => {
    setTesting(true);
    setTestResult('');
    try {
      const res = (await functions.post('wa-notify', { action: 'gateway-cloud-test' })) as { ok?: boolean; sent?: boolean; detail?: string };
      setTestResult(res?.detail || (res?.sent ? 'Test message chala gaya ✅' : 'Test fail hua'));
    } catch (e) {
      setTestResult(String((e as Error)?.message || e).slice(0, 160));
    } finally {
      setTesting(false);
    }
  };

  if (loading && !status) return null;

  const gw = status?.gateway || null;
  const cloud = status?.cloudGateway || null;
  const gatewayLive = !!(gw?.configured && gw.state === 'authorized');
  const cloudLive = !!(cloud?.configured && cloud.tokenValid === true);
  // v7.3: Wuapi ab PRIMARY studio route hai — studioLive status se aata hai
  const studioLive = !!status?.studioLive;
  // self-connect wale artists apne creds se bhi lete hain, par studio ke
  // automatic routes ke liye in teeno me se ek LIVE hona zaroori hai
  const whatsappLive = studioLive || gatewayLive || cloudLive;

  if (whatsappLive) {
    return (
      <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-2.5 flex items-center gap-2 text-xs text-emerald-300" data-testid="admin-wa-health">
        <MessageCircle className="w-3.5 h-3.5" />
        WhatsApp automatic messages LIVE
        {studioLive && <span className="text-emerald-200/80">· Studio number (Wuapi) LIVE</span>}
        {gatewayLive && <span className="text-emerald-200/80">· Gateway authorized</span>}
        {cloudLive && <span className="text-emerald-200/80">· Meta Cloud token valid</span>}
      </div>
    );
  }

  const reasons: string[] = [];
  if (gw?.configured && gw.state !== 'authorized') {
    reasons.push(`Studio WhatsApp gateway logout ho gaya hai (state: ${gw.state}) — WhatsApp Center me QR scan karein (2 minute me wapas LIVE)`);
  }
  if (!gw?.configured) reasons.push('Studio WhatsApp gateway ki keys save nahi hain');
  if (cloud?.configured && cloud.tokenValid === false) {
    reasons.push('Meta Cloud API ka token EXPIRE ho gaya hai — permanent token bana kar WhatsApp Center me save karein (ye kabhi expire nahi hota)');
  }
  if (!cloud?.configured) reasons.push('Meta Cloud API (official) ki keys save nahi hain');

  return (
    <div className="rounded-2xl border border-red-500/30 bg-gradient-to-r from-red-500/10 via-orange-500/10 to-amber-500/5 p-4" data-testid="admin-wa-health">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0 flex-1">
          <div className="p-2.5 rounded-xl bg-red-500/20 border border-red-400/30 shrink-0">
            <AlertTriangle className="w-5 h-5 text-red-400" />
          </div>
          <div className="min-w-0">
            <p className="text-white font-bold text-sm flex items-center gap-2">
              WhatsApp automatic messages OFFLINE hain
              <span className="text-[11px] font-normal text-gray-400">— OTP, rejection, payout, revenue ke messages abhi sirf Email/SMS/Telegram par ja rahe hain</span>
            </p>
            <ul className="mt-1.5 space-y-1">
              {reasons.map((r, i) => (
                <li key={i} className="text-xs text-red-200/90 flex gap-1.5"><span>•</span><span>{r}</span></li>
              ))}
            </ul>
            <p className="mt-2 text-[11px] text-amber-200/80">
              Fix (2 min): <b>QR scan</b> — Admin/Owner WhatsApp → Linked Devices → QR scan · ya <b>Meta permanent token</b> — business.facebook.com → Business Settings → System users → Generate token (whatsapp_business_messaging + whatsapp_business_management) → WhatsApp Center me save karein
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Button size="sm" onClick={load} variant="outline" className="border-white/20 text-gray-300" data-testid="wa-health-refresh">
            <RefreshCw className="w-3.5 h-3.5" />
          </Button>
          <Button size="sm" onClick={runTest} variant="outline" disabled={testing} className="border-white/20 text-gray-300" data-testid="wa-health-test-btn">
            <Send className="w-3.5 h-3.5 mr-1" />{testing ? 'Testing…' : 'Test'}
          </Button>
          <Button size="sm" onClick={onOpenCenter} className="bg-gradient-to-r from-emerald-600 to-green-500 hover:from-emerald-700 hover:to-green-600 text-white font-bold" data-testid="wa-health-fix-btn">
            WhatsApp Center kholein
          </Button>
        </div>
      </div>
      {testResult && (
        <p className="mt-2 text-[11px] rounded-lg bg-black/30 border border-white/10 p-2 text-gray-200 break-words" data-testid="wa-health-test-msg">
          {testResult}
        </p>
      )}
    </div>
  );
}
