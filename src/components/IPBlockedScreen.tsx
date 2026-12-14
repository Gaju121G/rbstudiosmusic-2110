// @ts-nocheck
import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert, Mail, Clock, Send, Loader2, CheckCircle2, XCircle, Eye, RefreshCw, Unlock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { getDeviceId, getPublicIp } from '@/lib/deviceGuard';
import functions from '@/lib/shared/kliv-functions.js';

interface IPBlockedScreenProps {
  remainingTime: string;
  /** approve hone par parent apna blocked state clear kar sake (Login page ke liye) */
  onUnblock?: () => void;
}

type AppealPhase =
  | { kind: 'form' }
  | { kind: 'sending' }
  | { kind: 'sent' }
  | { kind: 'pending'; notes?: string }
  | { kind: 'review' }
  | { kind: 'approved' }
  | { kind: 'rejected'; notes: string };

/**
 * BLOCKED SCREEN + DEVICE APPEAL — 2 galat login par device sirf 5 MINUTE
 * block hota hai (AUTOMATIC unlock). Appeal se admin turant bhi khul sakta hai.
 * Yahan se user admin ko appeal bhej sakta hai. Admin approve karte hi ye screen
 * khud check kar leti hai (20 sec poll) aur device TURANT unlock — login wapas.
 */
const IPBlockedScreen = ({ remainingTime, onUnblock }: IPBlockedScreenProps) => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [reason, setReason] = useState('');
  const [phase, setPhase] = useState<AppealPhase>({ kind: 'form' });
  const [error, setError] = useState('');
  const [checking, setChecking] = useState(false);

  // page load par purani appeal ka status check karo (refresh ke baad bhi)
  useEffect(() => {
    (async () => {
      try {
        const res = await functions.post('device-appeal', { action: 'status', deviceId: getDeviceId() });
        const st = res?.appeal?.status;
        if (st === 'pending') setPhase({ kind: 'pending', notes: res?.appeal?.adminNotes });
        else if (st === 'review') setPhase({ kind: 'review' });
        else if (st === 'approved') setPhase({ kind: 'approved' });
        else if (st === 'rejected') setPhase({ kind: 'rejected', notes: res?.appeal?.adminNotes || 'Appeal reject hui' });
      } catch { /* offline — form dikhta rahega */ }
    })();
  }, []);

  const checkNow = useCallback(async () => {
    setChecking(true);
    try {
      const res = await functions.post('device-appeal', { action: 'status', deviceId: getDeviceId() });
      const st = res?.appeal?.status;
      if (st === 'approved') setPhase({ kind: 'approved' });
      else if (st === 'review') setPhase({ kind: 'review' });
      else if (st === 'pending') setPhase({ kind: 'pending', notes: res?.appeal?.adminNotes });
      else if (st === 'rejected') setPhase({ kind: 'rejected', notes: res?.appeal?.adminNotes || 'Appeal reject hui' });
    } catch { /* network fail — agli poll me try */ }
    finally { setChecking(false); }
  }, []);

  // approve hone par turant unlock + login form wapas
  useEffect(() => {
    if (phase.kind !== 'approved') return;
    try {
      localStorage.removeItem('rbs_ip_block');
      localStorage.removeItem('rbs_login_attempts');
    } catch { /* ignore */ }
    if (onUnblock) {
      const t = setTimeout(onUnblock, 1800);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => navigate('/login', { replace: true }), 2200);
    return () => clearTimeout(t);
  }, [phase.kind, navigate, onUnblock]);

  // 20 sec me status poll — approve hote hi unlock
  useEffect(() => {
    if (phase.kind !== 'pending' && phase.kind !== 'review') return;
    const iv = setInterval(checkNow, 20000);
    return () => clearInterval(iv);
  }, [phase.kind, checkNow]);

  const submitAppeal = async () => {
    setError('');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Sahi email address daalein (wahi jo account me hai).');
      return;
    }
    if (reason.trim().length < 10) {
      setError('Kam se kam 10 characters me apni baat likhein.');
      return;
    }
    setPhase({ kind: 'sending' });
    try {
      const ua = navigator.userAgent;
      const res = await functions.post('device-appeal', {
        action: 'submit',
        deviceId: getDeviceId(),
        email: email.trim(),
        reason: reason.trim(),
        ip: await getPublicIp().catch(() => null),
        userAgent: ua,
        browser: /edg\//i.test(ua) ? 'Edge' : /chrome|crios/i.test(ua) ? 'Chrome' : /firefox/i.test(ua) ? 'Firefox' : /safari/i.test(ua) ? 'Safari' : 'Browser',
        os: /android/i.test(ua) ? 'Android' : /iphone|ipad/i.test(ua) ? 'iOS' : /windows/i.test(ua) ? 'Windows' : /mac/i.test(ua) ? 'macOS' : /linux/i.test(ua) ? 'Linux' : 'Unknown OS',
      });
      if (res?.alreadyPending) {
        setPhase({ kind: 'pending' });
      } else if (res?.ok) {
        setPhase({ kind: 'pending' });
      } else {
        setError(res?.error || 'Appeal bhej nahi paye — thodi der baad try karein.');
        setPhase({ kind: 'form' });
      }
    } catch (e) {
      setError(String((e as Error)?.message || e));
      setPhase({ kind: 'form' });
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-950 via-gray-950 to-gray-950 p-4">
      <div className="max-w-2xl w-full space-y-5">
        <div className="bg-red-950/40 border border-red-500/30 rounded-2xl p-6 md:p-8 text-center space-y-5" data-testid="device-blocked-screen">
          <div className="flex justify-center">
            <div className="w-20 h-20 rounded-full bg-red-500/20 flex items-center justify-center animate-pulse">
              <ShieldAlert className="w-10 h-10 text-red-400" />
            </div>
          </div>

          <h1 className="text-2xl md:text-3xl font-bold text-red-400">Device Temporarily Blocked</h1>
          <p className="text-gray-300 text-sm leading-relaxed">
            2 baar galat password daalne par is device par login thodi der — <strong>sirf 5 minute</strong> — ke liye band hota hai.
            Countdown khatam hote hi <strong>AUTOMATIC unlock</strong> ho jayega, kuch karne ki zaroorat nahi.
            Turant chahiye to niche <strong>Appeal</strong> bhejein — admin approve karte hi khul jayega.
          </p>

          <div className="flex items-center justify-center gap-2 text-yellow-400 bg-yellow-500/10 rounded-lg p-3">
            <Clock className="w-5 h-5 flex-shrink-0" />
            <span className="text-sm font-medium" data-testid="auto-unlock-countdown">Automatic unlock in: {remainingTime}</span>
          </div>

          <div className="flex items-center justify-center gap-2 text-gray-400">
            <Mail className="w-4 h-4" />
            <span className="text-xs">
              Email support: <a href="mailto:support@rbstudiosmusic.site" className="text-purple-400 hover:text-purple-300 underline">support@rbstudiosmusic.site</a>
            </span>
          </div>
        </div>

        {/* ---------- APPEAL CARD ---------- */}
        <div className="rounded-2xl bg-gradient-to-b from-purple-950/50 to-slate-950/60 border border-purple-500/30 p-6" data-testid="device-appeal-card">
          {(phase.kind === 'form' || phase.kind === 'sending') && (
            <div className="space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-purple-500/20 flex items-center justify-center">
                  <Send className="w-4 h-4 text-purple-300" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-white">Admin se Appeal Bhejo 🙏</h2>
                  <p className="text-[11px] text-gray-400">Sahi reason likhein — approve hote hi device turant unlock</p>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="appeal-email" className="text-xs text-gray-300">Aapka Registered Email *</Label>
                <Input id="appeal-email" type="email" placeholder="artist@example.com" value={email}
                  onChange={(e) => setEmail(e.target.value)} className="bg-white/5 border-white/10 text-white"
                  data-testid="appeal-email-input" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="appeal-reason" className="text-xs text-gray-300">Kya hua? Detail me likhein *</Label>
                <Textarea id="appeal-reason" rows={3} maxLength={400} placeholder="e.g. Password bhool gaya tha, galti se galat daala. Mera account hai — please unlock kar dein."
                  value={reason} onChange={(e) => setReason(e.target.value)} className="bg-white/5 border-white/10 text-white"
                  data-testid="appeal-reason-input" />
              </div>
              {error && <p className="text-xs text-red-400" data-testid="appeal-error">{error}</p>}
              <Button onClick={submitAppeal} disabled={phase.kind === 'sending'} data-testid="appeal-submit"
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700">
                {phase.kind === 'sending' ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Bhej rahe hain...</> : <><Send className="w-4 h-4 mr-2" /> Appeal Bhejo</>}
              </Button>
            </div>
          )}

          {phase.kind === 'pending' && (
            <div className="text-center space-y-4" data-testid="appeal-status-pending">
              <div className="w-14 h-14 mx-auto rounded-full bg-amber-500/15 border border-amber-500/40 flex items-center justify-center">
                <Clock className="w-7 h-7 text-amber-300 animate-pulse" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white">Appeal admin ke paas pahunch gayi ✅</h2>
                <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                  Admin jaldi review karenge. Approve hote hi ye page khud unlock ho jayega —
                  yahin rahiye ya baad me wapas aayein (hum har 20 second check karte hain).
                </p>
              </div>
              <Button variant="outline" size="sm" onClick={checkNow} disabled={checking} className="border-white/20 text-gray-300">
                {checking ? <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5 mr-1.5" />} Abhi check karo
              </Button>
            </div>
          )}

          {phase.kind === 'review' && (
            <div className="text-center space-y-3" data-testid="appeal-status-review">
              <div className="w-14 h-14 mx-auto rounded-full bg-blue-500/15 border border-blue-500/40 flex items-center justify-center">
                <Eye className="w-7 h-7 text-blue-300" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white">Admin aapki appeal check kar rahe hain 👀</h2>
                <p className="text-xs text-gray-400 mt-1">Thoda intezar karein — decision hote hi turant dikhega.</p>
              </div>
              <Button variant="outline" size="sm" onClick={checkNow} disabled={checking} className="border-white/20 text-gray-300">
                {checking ? <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5 mr-1.5" />} Status check karo
              </Button>
            </div>
          )}

          {phase.kind === 'approved' && (
            <div className="text-center space-y-4" data-testid="appeal-status-approved">
              <div className="w-16 h-16 mx-auto rounded-full bg-green-500/15 border border-green-500/40 flex items-center justify-center">
                <Unlock className="w-8 h-8 text-green-300" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-green-300">Device Unlock ho gaya! 🎉</h2>
                <p className="text-xs text-gray-400 mt-1">Admin ne aapki appeal approve kar di. Login page par bhej rahe hain...</p>
              </div>
              <Button onClick={() => (onUnblock ? onUnblock() : navigate('/login', { replace: true }))} data-testid="appeal-go-login"
                className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700">
                <CheckCircle2 className="w-4 h-4 mr-2" /> Login Page Par Jao
              </Button>
            </div>
          )}

          {phase.kind === 'rejected' && (
            <div className="text-center space-y-4" data-testid="appeal-status-rejected">
              <div className="w-14 h-14 mx-auto rounded-full bg-red-500/15 border border-red-500/40 flex items-center justify-center">
                <XCircle className="w-7 h-7 text-red-300" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white">Appeal reject ho gayi ❌</h2>
                <p className="text-xs text-gray-400 mt-1">Admin ka reason:</p>
                <p className="mt-2 text-sm text-red-300 bg-red-500/10 border border-red-500/25 rounded-lg px-3 py-2">"{phase.notes}"</p>
              </div>
              <Button variant="outline" size="sm" onClick={() => setPhase({ kind: 'form' })} data-testid="appeal-try-again"
                className="border-purple-500/40 text-purple-300 hover:bg-purple-500/10">
                <Send className="w-3.5 h-3.5 mr-1.5" /> Naya appeal bhejo
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default IPBlockedScreen;
