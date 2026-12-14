// @ts-nocheck
import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { KeyRound, Loader2, RefreshCw, ShieldCheck, CheckCircle2, XCircle, Clock, Mail, Smartphone } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import functions from '@/lib/shared/kliv-functions.js';

interface OtpRow {
  _row_id: number;
  email: string;
  purpose: string;
  name?: string;
  account_type?: string;
  attempts: number;
  emailed: number;
  verified: number;
  used_at: number | null;
  expires_at: number;
  _created_at: number;
}

/**
 * STUDIO ACCOUNT RECOVERY (admin) —
 * 1) Manual Password Reset: email service busy ho ya artist ka email access na ho,
 *    tab admin seedha naya password set kar sakta hai.
 * 2) OTP Log: kaunsi OTP email gayi, kaunsi busy thi, verify hui ya nahi.
 */
const AdminAccountRecovery = () => {
  const { toast } = useToast();
  const [resetEmail, setResetEmail] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [busy, setBusy] = useState(false);
  const [doneEmail, setDoneEmail] = useState('');

  const [log, setLog] = useState<OtpRow[]>([]);
  const [logBusy, setLogBusy] = useState(false);

  const loadLog = async () => {
    setLogBusy(true);
    try {
      const res = await functions.post('account-recovery', { action: 'otp-log' });
      if (res?.ok) setLog(res.rows || []);
    } catch (e) {
      toast({ title: 'OTP log load fail', description: String((e as Error)?.message || e), variant: 'destructive' });
    } finally {
      setLogBusy(false);
    }
  };

  useEffect(() => { loadLog(); /* eslint-disable-next-line */ }, []);

  const handleReset = async () => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(resetEmail.trim())) {
      toast({ title: 'Sahi email daalein', variant: 'destructive' });
      return;
    }
    if (newPass.length < 8) {
      toast({ title: 'Password chhota hai', description: 'Kam se kam 8 characters.', variant: 'destructive' });
      return;
    }
    if (newPass !== confirmPass) {
      toast({ title: 'Password match nahi hua', variant: 'destructive' });
      return;
    }
    setBusy(true);
    setDoneEmail('');
    try {
      const res = await functions.post('account-recovery', {
        action: 'reset-password',
        email: resetEmail.trim().toLowerCase(),
        newPassword: newPass,
      });
      if (res?.ok) {
        setDoneEmail(resetEmail.trim().toLowerCase());
        toast({ title: '✅ Password set ho gaya!', description: `${res.email} ab naye password se login kar sakta hai.` });
        setResetEmail(''); setNewPass(''); setConfirmPass('');
        loadLog();
      } else {
        toast({ title: 'Reset fail', description: res?.error || 'Phir try karein.', variant: 'destructive' });
      }
    } catch (e) {
      toast({ title: 'Reset fail', description: String((e as Error)?.message || e), variant: 'destructive' });
    } finally {
      setBusy(false);
    }
  };

  const fmtTime = (ms: number) => new Date(Number(ms || 0)).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-rose-500 to-red-600 flex items-center justify-center shadow-xl shadow-rose-500/30">
          <KeyRound className="w-7 h-7 text-white" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            Account Recovery
            <Badge className="bg-gradient-to-r from-rose-500 to-red-500 text-white">Admin Only</Badge>
          </h2>
          <p className="text-gray-400 text-sm">Email busy ho ya artist locked ho — yahan se turant madad</p>
        </div>
      </div>

      {/* Manual Password Reset */}
      <div className="rounded-2xl bg-gradient-to-br from-slate-800/60 to-slate-900/60 border border-rose-500/25 p-6" data-testid="acr-reset-card">
        <h3 className="text-white font-bold flex items-center gap-2 mb-1">
          <ShieldCheck className="w-5 h-5 text-rose-400" /> Manual Password Reset
        </h3>
        <p className="text-xs text-gray-400 mb-4">
          Jab OTP email nahi pahunch rahi ho (aaj ka email limit khatam), user ka password yahan seedha set kar dein —
          user ko turant naye password se login ho jayega.
        </p>
        <div className="grid md:grid-cols-3 gap-3">
          <div className="space-y-1.5">
            <Label className="text-gray-300">User ka Email</Label>
            <Input value={resetEmail} onChange={(e) => setResetEmail(e.target.value)} placeholder="artist@gmail.com"
              className="bg-white/5 border-white/10" data-testid="acr-reset-email" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-gray-300">Naya Password</Label>
            <Input type="password" value={newPass} onChange={(e) => setNewPass(e.target.value)} placeholder="Kam se kam 8 characters"
              className="bg-white/5 border-white/10" data-testid="acr-reset-pass" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-gray-300">Confirm Password</Label>
            <Input type="password" value={confirmPass} onChange={(e) => setConfirmPass(e.target.value)} placeholder="Wahi password dobara"
              className="bg-white/5 border-white/10" data-testid="acr-reset-pass2" />
          </div>
        </div>
        <Button onClick={handleReset} disabled={busy} className="mt-4 bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 hover:to-red-500" data-testid="acr-reset-btn">
          {busy ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Set ho raha hai...</> : <><KeyRound className="w-4 h-4 mr-2" /> Password Set Karo</>}
        </Button>
        {doneEmail && (
          <div className="mt-4 p-3 rounded-xl bg-green-500/10 border border-green-500/30 flex items-center gap-2" data-testid="acr-reset-done">
            <CheckCircle2 className="w-4 h-4 text-green-400" />
            <p className="text-xs text-green-300"><strong className="text-white">{doneEmail}</strong> ka password change ho gaya — user ko bolein naye password se login karein.</p>
          </div>
        )}
      </div>

      {/* OTP Log */}
      <div className="rounded-2xl bg-gradient-to-br from-slate-800/60 to-slate-900/60 border border-white/10 p-6" data-testid="acr-log-card">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
          <div>
            <h3 className="text-white font-bold flex items-center gap-2">
              <Mail className="w-5 h-5 text-cyan-400" /> OTP / Email Log
            </h3>
            <p className="text-xs text-gray-400 mt-0.5">Recent 100 code requests — kaunsi email gayi, kaunsi busy rahi</p>
          </div>
          <Button variant="outline" size="sm" onClick={loadLog} disabled={logBusy} className="border-cyan-500/40 text-cyan-300" data-testid="acr-log-refresh">
            {logBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4 mr-1" />} Refresh
          </Button>
        </div>
        {log.length === 0 ? (
          <p className="text-sm text-gray-500 py-6 text-center">Abhi koi OTP request nahi hui.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="text-gray-400 border-b border-white/10">
                  <th className="text-left py-2 pr-3">Email</th>
                  <th className="text-left py-2 pr-3">Purpose</th>
                  <th className="text-left py-2 pr-3">Email Status</th>
                  <th className="text-left py-2 pr-3">Result</th>
                  <th className="text-left py-2 pr-3">Attempts</th>
                  <th className="text-left py-2">Time</th>
                </tr>
              </thead>
              <tbody>
                {log.map((r) => {
                  const expired = Date.now() > Number(r.expires_at || 0);
                  const status = r.verified
                    ? <Badge className="bg-green-500/20 text-green-300 border-0">✅ Verified</Badge>
                    : r.used_at
                      ? <Badge className="bg-gray-500/20 text-gray-300 border-0">Used</Badge>
                      : expired
                        ? <Badge className="bg-yellow-500/20 text-yellow-300 border-0">Expired</Badge>
                        : <Badge className="bg-blue-500/20 text-blue-300 border-0">Active</Badge>;
                  return (
                    <tr key={r._row_id} className="border-b border-white/5 hover:bg-white/5">
                      <td className="py-2 pr-3 text-gray-200 max-w-[220px] truncate">{r.email}</td>
                      <td className="py-2 pr-3">
                        <Badge variant="outline" className={r.purpose === 'reset' ? 'border-pink-500/40 text-pink-300' : 'border-purple-500/40 text-purple-300'}>
                          {r.purpose === 'reset' ? 'Forgot Password' : 'Signup'}
                        </Badge>
                      </td>
                      <td className="py-2 pr-3">
                        {r.emailed
                          ? <span className="inline-flex items-center gap-1 text-green-300"><Mail className="w-3 h-3" /> Bheji</span>
                          : <span className="inline-flex items-center gap-1 text-orange-300"><XCircle className="w-3 h-3" /> Busy/Fail</span>}
                      </td>
                      <td className="py-2 pr-3">{status}</td>
                      <td className="py-2 pr-3 text-gray-400">{r.attempts || 0}/5</td>
                      <td className="py-2 text-gray-500 whitespace-nowrap">{fmtTime(r._created_at)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        <div className="mt-4 p-3 rounded-xl bg-blue-500/10 border border-blue-500/25 flex items-start gap-2">
          <Smartphone className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
          <p className="text-xs text-gray-300 leading-relaxed">
            <strong className="text-white">Tip:</strong> Forgot-password page par ab phone fallback hai — agar user ka registered phone
            profile me hai to email busy hone par bhi woh apna phone daal kar code le sakta hai. Yahan wahi cases dikhenge jinme email
            "Busy/Fail" rahi. <Clock className="w-3 h-3 inline" /> Shared server par ~2 email/din ka limit hai — unlimited ke liye Email Settings me SMTP configure karein.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AdminAccountRecovery;
