// @ts-nocheck
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ArrowLeft, Loader, KeyRound, MailCheck, CheckCircle2, Smartphone, AlertTriangle, LifeBuoy } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import functions from '@/lib/shared/kliv-functions.js';

/**
 * FORGOT PASSWORD — real working flow:
 * 1) email daalo → 6-digit code email par aata hai (10 min valid)
 * 2) code + naya password daalo → password turant change
 * 3) naye password se login
 *
 * EMAIL BUSY FIX: shared email server par din ke ~2 email ka limit hota hai.
 * Email fail ho jaye to ab dead-end nahi — user apna REGISTERED PHONE daal kar
 * code turant le sakta hai (server phone match karta hai, tabhi code deta hai).
 */
const ForgotPassword = () => {
  const [step, setStep] = useState<'email' | 'reset' | 'done'>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [resentIn, setResentIn] = useState(0);
  // email-busy fallback state
  const [emailBusy, setEmailBusy] = useState(false);
  const [phoneOnFile, setPhoneOnFile] = useState(false);
  const [phoneHint, setPhoneHint] = useState<string | null>(null);
  const [fbPhone, setFbPhone] = useState('');
  const [fbBusy, setFbBusy] = useState(false);
  const [shownCode, setShownCode] = useState<string | null>(null);
  const [resetError, setResetError] = useState('');
  const navigate = useNavigate();
  const { toast } = useToast();

  // resend cooldown tick
  React.useEffect(() => {
    if (resentIn <= 0) return;
    const t = setTimeout(() => setResentIn((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [resentIn]);

  const applySendResult = (res: any) => {
    if (res?.devCode) {
      // phone-verified fallback — code mil gaya
      setShownCode(String(res.devCode));
      setCode(String(res.devCode));
      setEmailBusy(false);
      toast({ title: '📱 Code mil gaya!', description: 'Phone verify ho gaya — code input me daal diya hai.' });
      return;
    }
    if (res?.emailed === false) {
      setEmailBusy(true);
      setPhoneOnFile(!!res?.phoneOnFile);
      setPhoneHint(res?.phoneHint || null);
      toast({
        title: 'Email service busy hai',
        description: res?.phoneOnFile
          ? 'Neeche apna registered phone daal kar code turant le sakte hain.'
          : 'Thodi der baad "Resend" try karein ya studio admin se password reset karwayein.',
        variant: 'destructive',
      });
    } else {
      setEmailBusy(false);
      setShownCode(null);
      toast({ title: '📧 Code bhej diya!', description: `${email} par 6-digit code aaya hai — 10 min valid.` });
    }
  };

  const sendCode = async () => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      toast({ title: 'Sahi email daalein', variant: 'destructive' });
      return;
    }
    setLoading(true);
    try {
      const res = await functions.post('email-otp', { action: 'send', purpose: 'reset', email: email.trim() });
      applySendResult(res);
      setStep('reset');
      setResentIn(45);
    } catch (e) {
      toast({ title: 'Code send fail', description: String((e as Error)?.message || e), variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  const getCodeByPhone = async () => {
    const digits = fbPhone.replace(/\D/g, '');
    if (digits.length < 10) {
      toast({ title: 'Poora phone number daalein', description: 'Jaisa registration ke time diya tha.', variant: 'destructive' });
      return;
    }
    setFbBusy(true);
    try {
      const res = await functions.post('email-otp', {
        action: 'send', purpose: 'reset', email: email.trim(), fallbackPhone: digits,
      });
      applySendResult(res);
      if (!res?.devCode) {
        toast({ title: 'Phone match nahi hua', description: String(res?.error || 'Registered phone hi chalega.'), variant: 'destructive' });
      }
    } catch (e) {
      toast({ title: 'Phone verify fail', description: String((e as Error)?.message || e), variant: 'destructive' });
    } finally {
      setFbBusy(false);
    }
  };

  const resetPassword = async () => {
    if (!/^\d{6}$/.test(code.trim())) {
      toast({ title: '6-digit code daalein', variant: 'destructive' });
      return;
    }
    if (newPassword.length < 8) {
      toast({ title: 'Password chhota hai', description: 'Kam se kam 8 characters ka password daalein.', variant: 'destructive' });
      return;
    }
    if (newPassword !== confirmPassword) {
      toast({ title: 'Password match nahi hua', description: 'Dono passwords same hone chahiye.', variant: 'destructive' });
      return;
    }
    setLoading(true);
    setResetError('');
    try {
      const res = await functions.post('email-otp', {
        action: 'reset', purpose: 'reset', email: email.trim(), code: code.trim(), newPassword,
      });
      if (res?.ok) {
        setStep('done');
        setResetError('');
        toast({ title: '✅ Password change ho gaya!', description: 'Ab naye password se login karein.' });
      } else {
        setResetError(String(res?.error || 'Code check karein.'));
        toast({ title: 'Reset fail', description: res?.error || 'Code check karein.', variant: 'destructive' });
      }
    } catch (e) {
      const msg = String((e as Error)?.message || e);
      setResetError(msg);
      toast({ title: 'Reset fail', description: msg, variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-slate-950 via-purple-950/30 to-slate-950">
      <div className="w-full max-w-md">
        <Link to="/login" className="inline-flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-6">
          <ArrowLeft className="w-4 h-4" /> Login par wapas
        </Link>

        <div className="rounded-3xl bg-gray-900/70 border border-white/10 p-8 backdrop-blur-xl">
          <div className="flex items-center gap-3 mb-6">
            <img src="/content/brand/rb-logo.png" alt="Royal Banjara Studios" className="w-12 h-12 object-contain" />
            <div>
              <h1 className="text-xl font-bold text-white">Forgot Password</h1>
              <p className="text-xs text-gray-400">Email par code aayega — password turant change</p>
            </div>
          </div>

          {step === 'email' && (
            <div className="space-y-5" data-testid="forgot-step-email">
              <div className="p-3.5 rounded-xl bg-blue-500/10 border border-blue-500/25 flex items-start gap-2.5">
                <MailCheck className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
                <p className="text-xs text-gray-300 leading-relaxed">
                  Apna registered email daalein. Us email par <strong>6-digit verification code</strong> aayega (10 minute valid).
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Registered Email</Label>
                <Input id="email" type="email" placeholder="artist@example.com" value={email}
                  onChange={(e) => setEmail(e.target.value)} required
                  className="bg-white/5 border-white/10 focus:border-purple-500" data-testid="forgot-email-input" />
              </div>
              <Button onClick={sendCode} disabled={loading || !email.trim()} data-testid="forgot-send-code"
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700">
                {loading ? <><Loader className="w-4 h-4 mr-2 animate-spin" /> Code bhej rahe hain...</> : 'Code Bhejo 📧'}
              </Button>
            </div>
          )}

          {step === 'reset' && (
            <div className="space-y-5" data-testid="forgot-step-reset">
              {shownCode ? (
                <div className="p-4 rounded-xl bg-green-500/10 border border-green-500/30" data-testid="forgot-phone-code-box">
                  <p className="text-xs text-gray-300">📱 Phone verify ho gaya! Aapka code:</p>
                  <p className="text-3xl font-mono font-bold text-green-300 tracking-[0.35em] text-center my-2">{shownCode}</p>
                  <p className="text-xs text-gray-400">Code input me daal diya gaya hai — ab naya password set karein.</p>
                </div>
              ) : emailBusy ? (
                <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 space-y-3" data-testid="forgot-email-busy">
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                    <p className="text-xs text-gray-300 leading-relaxed">
                      <strong className="text-white">Email service busy hai</strong> — aaj ka email limit khatam ho chuka hai.
                      {phoneOnFile ? ' Aap apna registered phone number daal kar code turant le sakte hain 👇' : ''}
                    </p>
                  </div>
                  {phoneOnFile && (
                    <div className="space-y-2">
                      <Label htmlFor="fbphone" className="text-gray-300 text-xs">
                        Registered Phone {phoneHint ? <span className="text-gray-500">(hint: {phoneHint})</span> : null}
                      </Label>
                      <div className="flex gap-2">
                        <Input id="fbphone" type="tel" inputMode="numeric" placeholder="+91 98765 43210" value={fbPhone}
                          onChange={(e) => setFbPhone(e.target.value)} className="bg-white/5 border-white/10"
                          data-testid="forgot-fallback-phone" />
                        <Button onClick={getCodeByPhone} disabled={fbBusy || fbPhone.replace(/\D/g, '').length < 10}
                          className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 shrink-0"
                          data-testid="forgot-phone-verify">
                          {fbBusy ? <Loader className="w-4 h-4 animate-spin" /> : <><Smartphone className="w-4 h-4 mr-1" /> Code lo</>}
                        </Button>
                      </div>
                    </div>
                  )}
                  {!phoneOnFile && (
                    <div className="p-2.5 rounded-lg bg-white/5 border border-white/10 flex items-start gap-2">
                      <LifeBuoy className="w-4 h-4 text-gray-400 shrink-0 mt-0.5" />
                      <p className="text-[11px] text-gray-400 leading-relaxed">
                        Is account par phone number registered nahi hai. Thodi der baad <strong>"Code dobara bhejo"</strong> dabayein,
                        ya studio admin (Royal Banjara Studio) se contact karein — admin aapka password manually reset kar sakta hai.
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-3.5 rounded-xl bg-green-500/10 border border-green-500/25">
                  <p className="text-xs text-gray-300">
                    Code bhej diya gaya: <strong className="text-white">{email}</strong> par. Inbox (aur spam folder) check karein.
                  </p>
                </div>
              )}
              <div className="space-y-2">
                <Label htmlFor="otp">6-Digit Code</Label>
                <Input id="otp" inputMode="numeric" maxLength={6} placeholder="000000" value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                  className="bg-white/5 border-white/10 text-center text-2xl font-mono tracking-[0.5em] focus:border-purple-500"
                  data-testid="forgot-otp-input" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="np">Naya Password</Label>
                <Input id="np" type="password" placeholder="Kam se kam 8 characters" value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="bg-white/5 border-white/10 focus:border-purple-500"
                  data-testid="forgot-newpass-input" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="cp">Password Confirm Karo</Label>
                <Input id="cp" type="password" placeholder="Wahi password dobara" value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="bg-white/5 border-white/10 focus:border-purple-500"
                  data-testid="forgot-confirmpass-input" />
              </div>
              {resetError && (
                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 flex items-start gap-2" data-testid="forgot-reset-error">
                  <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                  <p className="text-xs text-red-300">{resetError}</p>
                </div>
              )}
              <Button onClick={resetPassword} disabled={loading} data-testid="forgot-reset-btn"
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700">
                {loading ? <><Loader className="w-4 h-4 mr-2 animate-spin" /> Change ho raha hai...</> : <><KeyRound className="w-4 h-4 mr-2" /> Password Change Karo</>}
              </Button>
              <button onClick={sendCode} disabled={resentIn > 0 || loading} data-testid="forgot-resend"
                className="w-full text-xs text-purple-400 hover:text-purple-300 disabled:text-gray-600 transition">
                {resentIn > 0 ? `Resend (${resentIn}s)` : 'Code dobara bhejo 🔄'}
              </button>
            </div>
          )}

          {step === 'done' && (
            <div className="space-y-5 text-center" data-testid="forgot-step-done">
              <div className="w-16 h-16 mx-auto rounded-full bg-green-500/15 border border-green-500/40 flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8 text-green-400" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white">Password change ho gaya! 🎉</h2>
                <p className="text-xs text-gray-400 mt-1">Ab apne naye password se login karein.</p>
              </div>
              <Button onClick={() => navigate('/login')} data-testid="forgot-go-login"
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700">
                Login Page Par Jao →
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
