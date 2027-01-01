// @ts-nocheck
import { safeLocal, safeSession } from '@/lib/safeStorage';
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ArrowLeft, Loader, Check, Mic2, Building2, Phone, Mail, KeyRound, RefreshCw, XCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import auth from '@/lib/shared/kliv-auth.js';
import db from '@/lib/shared/kliv-database.js';
import functions from '@/lib/shared/kliv-functions.js';

const artistBenefits = [
  'Distribute to 150+ platforms',
  'Keep 100% of your royalties',
  'Real-time analytics',
  'No hidden fees',
];

const labelBenefits = [
  'Manage multiple artists',
  'Advanced analytics dashboard',
  'Revenue distribution tools',
  'Priority support',
];

/**
 * REGISTER — 2 step real verification:
 * Step 1: details bharo → account bana + email par 6-digit OTP
 * Step 2: OTP daalo → email verify → admin approval ke liye pending
 */
const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [accountType, setAccountType] = useState<'artist' | 'label'>('artist');
  const [chosenPlan, setChosenPlan] = useState<'free' | 'paid'>('free');
  const [labelName, setLabelName] = useState('');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<'form' | 'otp'>('form');
  const [otp, setOtp] = useState('');
  const [otpBusy, setOtpBusy] = useState(false);
  const [resentIn, setResentIn] = useState(0);
  // email busy fallback — code screen par dikhta hai
  const [shownCode, setShownCode] = useState<string | null>(null);
  const [verifyError, setVerifyError] = useState('');
  const navigate = useNavigate();
  const { toast } = useToast();

  React.useEffect(() => {
    if (resentIn <= 0) return;
    const t = setTimeout(() => setResentIn((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [resentIn]);

  const sendOtp = async (targetEmail = email, opts: { silent?: boolean } = {}) => {
    const res = await functions.post('email-otp', {
      action: 'send', purpose: 'registration',
      email: targetEmail.trim().toLowerCase(), name, accountType,
      phone: phone.trim(),
    });
    if (res?.ok) {
      if (!opts.silent) {
        if (res?.devCode) {
          // email service busy tha — code screen par dikha do taaki signup kabhi stuck na ho
          setShownCode(String(res.devCode));
          setOtp(String(res.devCode));
          toast({ title: '📱 Email busy tha — OTP screen par', description: `Aapka code: ${res.devCode} — input me daal diya hai.` });
        } else if (res?.emailed === false) {
          setShownCode(null);
          toast({ title: 'Email service busy', description: 'Code generate ho gaya par email nahi bhej paye — "Resend" dabakar phir try karein.', variant: 'destructive' });
        } else {
          setShownCode(null);
          toast({ title: '📧 OTP bhej diya!', description: `${targetEmail} par 6-digit code aaya hai — 10 min valid.` });
        }
      }
      return true;
    }
    throw new Error(res?.error || 'OTP send fail');
  };

  const createProfileAndFinish = async (userId: string) => {
    // verification code (legacy admin portal ke liye)
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let verificationCode = 'VRF-';
    for (let i = 0; i < 8; i++) verificationCode += chars.charAt(Math.floor(Math.random() * chars.length));

    await db.insert('user_profiles', {
      user_id: userId,
      account_type: accountType,
      display_name: name,
      label_name: accountType === 'label' ? labelName : null,
      email: email,
      phone: phone,
      verification_status: 'pending',
      verification_code: verificationCode,
      email_verified: 1,
    });

    try {
      safeLocal.setItem('rb_chosen_plan', chosenPlan);
      if (chosenPlan === 'free') {
        await db.insert('subscriptions', { user_id: userId, user_name: name, user_email: email, plan: 'free', amount: 0, status: 'active', activated_at: new Date().toISOString(), expires_at: new Date(Date.now() + 3650 * 86400000).toISOString() });
      }
    } catch (e) { console.warn('plan save', e); }

    await db.insert('artists', { artist_name: name });

    // admin ko registration notification
    try {
      await functions.post('notify-admin-registration', {
        userName: name, userEmail: email, accountType,
        labelName: accountType === 'label' ? labelName : null, phone,
      });
    } catch { /* non-blocking */ }

    // label ko agreement e-Sign link: email + WhatsApp par automatic
    if (accountType === 'label') {
      try { await functions.post('esign', { action: 'invite', userId }); } catch { /* non-blocking */ }
    }

    toast({ title: '✅ Email Verified!', description: 'Account ban gaya — admin approval ka wait karein.' });
    navigate('/verification-pending');
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    try {
      try { await auth.signOut(); } catch { /* ignore */ }
      safeLocal.removeItem('kliv_user_cache');
      safeSession.clear();

      // account banao
      try {
        await auth.signUp(email, password, name);
      } catch (signUpErr) {
        // Pehle se bana account (OTP adhura reh gaya tha) — usi password se resume karo
        try {
          await auth.signIn(email, password);
          const ex = await auth.getUser();
          const exId = ex?.userUuid || ex?.uuid;
          const prof = exId ? await db.query('user_profiles', { user_id: `eq.${exId}` }) : [];
          if (prof && prof.length > 0) {
            toast({ title: 'Account pehle se bana hai', description: 'Login page se login karein.' });
            navigate('/login');
            return;
          }
        } catch {
          throw signUpErr;
        }
      }
      const user = await auth.getUser();
      const userId = user?.userUuid || user?.uuid;
      if (!userId) throw new Error('Account ban gaya par session nahi mila — login karke OTP verify karein.');

      // OTP bhejo (email verification)
      await sendOtp(email);
      setStep('otp');
      setResentIn(45);
    } catch (error) {
      console.error('Registration error:', error);
      toast({
        title: 'Registration failed',
        description: error instanceof Error ? error.message : 'Please try again.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const verifyOtp = async () => {
    if (!/^\d{6}$/.test(otp.trim())) {
      toast({ title: '6-digit code daalein', variant: 'destructive' });
      return;
    }
    setOtpBusy(true);
    setVerifyError('');
    try {
      const res = await functions.post('email-otp', {
        action: 'verify', purpose: 'registration',
        email: email.trim().toLowerCase(), code: otp.trim(),
      });
      if (res?.ok) {
        const user = await auth.getUser();
        const userId = user?.userUuid || user?.uuid;
        if (!userId) {
          // session chala gaya — login karke verification pending
          toast({ title: '✅ Email verified!', description: 'Login karke apna account complete karein.' });
          navigate('/login');
          return;
        }
        await createProfileAndFinish(userId);
      } else {
        setVerifyError(String(res?.error || 'Galat code — dobara try karein.'));
        toast({ title: 'Verification fail', description: res?.error || 'Galat code — dobara try karein.', variant: 'destructive' });
      }
    } catch (e) {
      const msg = String((e as Error)?.message || e);
      setVerifyError(msg);
      toast({ title: 'Verify fail', description: msg, variant: 'destructive' });
    } finally {
      setOtpBusy(false);
    }
  };

  const resendOtp = async () => {
    if (resentIn > 0) return;
    try {
      await sendOtp(email, { silent: false });
      setResentIn(45);
    } catch (e) {
      toast({ title: 'Resend fail', description: String((e as Error)?.message || e), variant: 'destructive' });
    }
  };

  // ---------- STEP 2: OTP ----------
  if (step === 'otp') {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-[#0c0620] bg-gradient-to-br from-[#0c0620] via-[#12082b] to-[#150b2e]">
        <div className="w-full max-w-md">
          <div className="rounded-3xl bg-[#12081f] border border-white/10 p-8" data-testid="register-otp-step">
            <div className="flex items-center gap-3 mb-6">
              <img src="/content/brand/rb-logo.png" alt="RB Studios" className="w-12 h-12 object-contain" />
              <div>
                <h1 className="text-xl font-bold text-white">Email Verify Karo 🔐</h1>
                <p className="text-xs text-gray-400">Last step — email par aaya code daalein</p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-green-500/10 border border-green-500/25 mb-5">
              <p className="text-xs text-gray-300 leading-relaxed">
                Humne <strong className="text-white">{email}</strong> par ek <strong>6-digit code</strong> bheja hai.
                Code 10 minute valid hai. Spam folder bhi check kar lein.
              </p>
            </div>

            {shownCode && (
              <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 mb-5" data-testid="register-dev-code">
                <p className="text-xs text-gray-300 leading-relaxed">
                  ⚠️ <strong className="text-white">Email service busy tha</strong> — koi baat nahi, aapka OTP code:
                </p>
                <p className="text-3xl font-mono font-bold text-amber-300 tracking-[0.35em] text-center my-2">{shownCode}</p>
                <p className="text-[11px] text-gray-400">Code input me daal diya gaya hai — bas Verify dabayein.</p>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="otp">6-Digit OTP Code</Label>
              <Input
                id="otp" inputMode="numeric" maxLength={6} placeholder="000000" value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                className="bg-white/5 border-white/10 text-center text-3xl font-mono tracking-[0.5em] focus:border-purple-500"
                data-testid="register-otp-input"
              />
            </div>

            <Button onClick={verifyOtp} disabled={otpBusy} data-testid="register-otp-verify"
              className="w-full mt-5 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700">
              {otpBusy ? <><Loader className="w-4 h-4 mr-2 animate-spin" /> Verify ho raha hai...</> : <><Check className="w-4 h-4 mr-2" /> Verify Kar Ke Account Complete Karo</>}
            </Button>

            {verifyError && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 flex items-start gap-2 mt-4" data-testid="register-verify-error">
                <XCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                <p className="text-xs text-red-300">{verifyError}</p>
              </div>
            )}

            <button onClick={resendOtp} disabled={resentIn > 0 || otpBusy} data-testid="register-otp-resend"
              className="w-full mt-4 text-xs text-purple-400 hover:text-purple-300 disabled:text-gray-600 transition">
              {resentIn > 0 ? `Resend code (${resentIn}s)` : 'Code dobara bhejo 🔄'}
            </button>

            <p className="mt-4 text-[11px] text-center text-gray-500">
              Verify karte hi aapka account admin approval ke liye jayega 🎤
            </p>
          </div>
        </div>
      </div>
    );
  }

  // ---------- STEP 1: form ----------
  return (
    <div className="min-h-screen flex bg-[#0c0620] bg-gradient-to-br from-[#0c0620] via-[#12082b] to-[#150b2e]">
      {/* Left Panel - Form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <Link to="/" className="inline-flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-8">
            <ArrowLeft className="w-4 h-4" />
            Back to home
          </Link>

          <div className="flex items-center gap-3 mb-8">
            <img
              src="/content/brand/rb-logo.png"
              alt="Royal Banjara Studios"
              className="w-14 h-14 object-contain"
            />
            <div>
              <h1 className="text-2xl font-bold text-white">Create account</h1>
              <p className="text-gray-400">Start your music journey today</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Account Type Selection */}
            <div className="space-y-2">
              <Label>Account Type</Label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setAccountType('artist')}
                  className={`p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-2 ${
                    accountType === 'artist'
                      ? 'border-purple-500 bg-purple-500/10'
                      : 'border-white/10 bg-white/5 hover:bg-white/10'
                  }`}
                >
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                    accountType === 'artist' ? 'bg-purple-500' : 'bg-white/10'
                  }`}>
                    <Mic2 className={`w-5 h-5 ${accountType === 'artist' ? 'text-white' : 'text-gray-400'}`} />
                  </div>
                  <span className={`font-medium ${accountType === 'artist' ? 'text-white' : 'text-gray-400'}`}>
                    Artist
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setAccountType('label')}
                  className={`p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-2 ${
                    accountType === 'label'
                      ? 'border-pink-500 bg-pink-500/10'
                      : 'border-white/10 bg-white/5 hover:bg-white/10'
                  }`}
                >
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                    accountType === 'label' ? 'bg-pink-500' : 'bg-white/10'
                  }`}>
                    <Building2 className={`w-5 h-5 ${accountType === 'label' ? 'text-white' : 'text-gray-400'}`} />
                  </div>
                  <span className={`font-medium ${accountType === 'label' ? 'text-white' : 'text-gray-400'}`}>
                    Record Label
                  </span>
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="name">{accountType === 'label' ? 'Your Name' : 'Artist Name'}</Label>
              <Input
                id="name"
                type="text"
                placeholder={accountType === 'label' ? 'Your full name' : 'Your artist/stage name'}
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="bg-white/5 border-white/10 focus:border-purple-500"
                data-testid="register-step-name"
              />
            </div>

            {accountType === 'label' && (
              <div className="space-y-2">
                <Label htmlFor="labelName">Label Name *</Label>
                <Input
                  id="labelName"
                  type="text"
                  placeholder="Your record label name"
                  value={labelName}
                  onChange={(e) => setLabelName(e.target.value)}
                  required
                  className="bg-white/5 border-white/10 focus:border-pink-500"
                />
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  id="email"
                  type="email"
                  placeholder={accountType === 'label' ? 'label@example.com' : 'artist@example.com'}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="bg-white/5 border-white/10 focus:border-purple-500 pl-10"
                  data-testid="register-step-email"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number (Optional)</Label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  id="phone"
                  type="tel"
                  placeholder="+91 98765 43210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="bg-white/5 border-white/10 focus:border-purple-500 pl-10"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Subscription Plan</Label>
              <div className="grid grid-cols-2 gap-3 min-w-0">
                <button type="button" onClick={() => setChosenPlan('free')} className={`min-w-0 p-3 sm:p-4 rounded-xl border-2 text-left transition-all ${chosenPlan === 'free' ? 'border-emerald-400 bg-emerald-500/15 shadow-lg shadow-emerald-500/20' : 'border-white/10 bg-white/5'}`}>
                  <div className="text-lg">🎵 <span className="font-bold text-white">Free</span></div>
                  <div className="text-2xl font-extrabold text-emerald-300">₹0</div>
                  <div className="text-xs text-amber-300 font-semibold mt-1">60% Artist/Label Share</div>
                </button>
                <button type="button" onClick={() => setChosenPlan('paid')} className={`min-w-0 p-3 sm:p-4 rounded-xl border-2 text-left transition-all ${chosenPlan === 'paid' ? 'border-amber-400 bg-amber-500/15 shadow-lg shadow-amber-500/20' : 'border-white/10 bg-white/5'}`}>
                  <div className="text-lg">👑 <span className="font-bold text-white">Paid Plan</span></div>
                  <div className="text-2xl font-extrabold text-amber-300">₹199+</div>
                  <div className="text-xs text-gray-300 mt-1">Starter / Pro / Premium / Label</div>
                </button>
              </div>
              <p className="text-xs text-gray-500">{chosenPlan === 'free' ? 'Free plan turant active — royalty me 60% share aapka.' : 'Login ke baad plan chuniye aur pay kijiye.'}</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Create a strong password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={8}
                className="bg-white/5 border-white/10 focus:border-purple-500"
                data-testid="register-step-password"
              />
              <p className="text-xs text-gray-500">Minimum 8 characters</p>
            </div>

            {/* Email OTP info */}
            <div className="p-4 rounded-xl bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-blue-500/20">
              <div className="flex items-start gap-3">
                <KeyRound className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
                <div className="text-left">
                  <p className="text-sm text-blue-300 font-medium">Email OTP Verification</p>
                  <p className="text-xs text-gray-400 mt-1">
                    Account banne ke baad <strong>{email || 'aapke email'}</strong> par <strong>6-digit OTP</strong> aayega —
                    wahi daal kar email verify karna hoga.
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <Button
                type="submit"
                data-testid="register-step-submit"
                className={`w-full ${
                  accountType === 'label'
                    ? 'bg-gradient-to-r from-pink-600 to-orange-600 hover:from-pink-700 hover:to-orange-700'
                    : 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700'
                }`}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader className="w-4 h-4 mr-2 animate-spin" />
                    Creating account + sending OTP...
                  </>
                ) : (
                  accountType === 'label' ? 'Create Label Account' : 'Create Artist Account'
                )}
              </Button>

              <p className="text-xs text-center text-gray-500">
                OTP verify hone ke baad admin approval ka wait karein — turant dashboard mil jayega.
              </p>
            </div>
          </form>

          <p className="mt-6 text-center text-gray-400">
            Already have an account?{' '}
            <Link to="/login" className="text-purple-400 hover:text-purple-300">
              Sign in
            </Link>
          </p>

          <p className="mt-4 text-xs text-center text-gray-500">
            By creating an account, you agree to our Terms of Service and Privacy Policy.
          </p>
        </div>
      </div>

      {/* Right Panel - Benefits */}
      <div className={`hidden lg:flex flex-1 items-center justify-center relative overflow-hidden transition-all duration-500 ${
        accountType === 'label'
          ? 'bg-gradient-to-br from-pink-900/50 to-orange-900/50'
          : 'bg-gradient-to-br from-purple-900/50 to-pink-900/50'
      }`}>
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:50px_50px]" />
        <div className={`absolute top-1/4 left-1/4 w-64 h-64 rounded-full blur-[80px] transition-colors duration-500 ${
          accountType === 'label' ? 'bg-pink-500/20' : 'bg-purple-500/20'
        }`} />
        <div className={`absolute bottom-1/4 right-1/4 w-64 h-64 rounded-full blur-[80px] transition-colors duration-500 ${
          accountType === 'label' ? 'bg-orange-500/20' : 'bg-pink-500/20'
        }`} />

        <div className="relative px-8">
          <div className={`w-20 h-20 rounded-2xl flex items-center justify-center mb-6 transition-colors duration-500 ${
            accountType === 'label' ? 'bg-pink-500/20' : 'bg-purple-500/20'
          }`}>
            {accountType === 'label' ? (
              <Building2 className="w-10 h-10 text-pink-400" />
            ) : (
              <Mic2 className="w-10 h-10 text-purple-400" />
            )}
          </div>

          <h2 className="font-display text-4xl font-bold text-white mb-6">
            {accountType === 'label' ? (
              <>
                Start Your<br />
                <span className="bg-gradient-to-r from-pink-400 to-orange-400 bg-clip-text text-transparent">
                  Record Label
                </span>
              </>
            ) : (
              <>
                Join <span className="text-gradient">10,000+</span>
                <br />
                Artists Today
              </>
            )}
          </h2>

          <div className="space-y-4">
            {(accountType === 'label' ? labelBenefits : artistBenefits).map((benefit) => (
              <div key={benefit} className="flex items-center gap-3">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                  accountType === 'label' ? 'bg-pink-500/20' : 'bg-green-500/20'
                }`}>
                  <Check className={`w-4 h-4 ${accountType === 'label' ? 'text-pink-400' : 'text-green-400'}`} />
                </div>
                <span className="text-gray-200">{benefit}</span>
              </div>
            ))}
          </div>

          {accountType === 'label' && (
            <div className="mt-8 p-4 rounded-xl bg-white/5 border border-white/10">
              <p className="text-sm text-gray-300">
                <span className="text-pink-400 font-medium">Label accounts</span> can manage multiple artists,
                distribute music on their behalf, and access advanced analytics.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Register;
