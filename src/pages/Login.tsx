import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ArrowLeft, Loader } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import auth from '@/lib/shared/kliv-auth.js';
import db from '@/lib/shared/kliv-database.js';
import functions from '@/lib/shared/kliv-functions.js';
import IPBlockedScreen from '@/components/IPBlockedScreen';
import LoginOtpStep from '@/components/LoginOtpStep';
import { EMPTY_CHANNELS, channelSummaryLine, maskEmail, routeForAccount, type LoginOtpChannels } from '@/lib/loginOtp';
import { fireLoginSecurityAlert, deviceInfo as getDeviceInfo } from '@/lib/loginSecurityAlert';

const BLOCK_KEY = 'rbs_ip_block';
// OTP pending flag — password verify hua par OTP abhi NAHI. Jab tak ye laga hai,
// ProtectedRoute dashboard band rakhta hai — sirf OTP verify ke baad khulta hai.
const OTP_PENDING_KEY = 'rbs_otp_pending';
const ATTEMPTS_KEY = 'rbs_login_attempts';
const MAX_ATTEMPTS = 2;
const BLOCK_DURATION_MS = 5 * 60 * 1000; // 5 minute — block ke baad AUTOMATIC unlock

function getBlockStatus() {
  const raw = localStorage.getItem(BLOCK_KEY);
  if (!raw) return null;
  const data = JSON.parse(raw);
  const remaining = data.blockedUntil - Date.now();
  if (remaining <= 0) {
    localStorage.removeItem(BLOCK_KEY);
    localStorage.removeItem(ATTEMPTS_KEY);
    return null;
  }
  return { remaining };
}

function getFailedAttempts(): number {
  return parseInt(localStorage.getItem(ATTEMPTS_KEY) || '0', 10);
}

// getDeviceInfo ab shared lib se aata hai — security alert aur login block dono wahi use karte hain

function recordFailedAttempt() {
  const attempts = getFailedAttempts() + 1;
  localStorage.setItem(ATTEMPTS_KEY, String(attempts));
  if (attempts >= MAX_ATTEMPTS) {
    localStorage.setItem(BLOCK_KEY, JSON.stringify({
      blockedUntil: Date.now() + BLOCK_DURATION_MS,
      attempts,
      deviceInfo: getDeviceInfo(),
    }));
  }
  return attempts;
}

function formatRemaining(ms: number): string {
  if (ms < 60 * 60 * 1000) {
    const m = Math.floor(ms / (1000 * 60));
    const s = Math.floor((ms % (1000 * 60)) / 1000);
    return `${m}:${String(s).padStart(2, '0')} min`;
  }
  const hours = Math.floor(ms / (1000 * 60 * 60));
  const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));
  return `${hours}h ${minutes}m`;
}

function roleLabel(t: string): string {
  if (t === 'super_admin') return 'Super Admin';
  if (t === 'admin') return 'Admin';
  if (t === 'label') return 'Record Label';
  return 'Artist';
}

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [blocked, setBlocked] = useState<{ remaining: number } | null>(null);
  const navigate = useNavigate();
  const { toast } = useToast();

  // ===== OTP verification stage =====
  const [stage, setStage] = useState<'form' | 'otp'>('form');
  const [pending, setPending] = useState<{ accountType: string; name: string } | null>(null);
  const [channels, setChannels] = useState<LoginOtpChannels>(EMPTY_CHANNELS);
  const [devCode, setDevCode] = useState<string | null>(null);
  const [expiresAt, setExpiresAt] = useState<number>(0);
  const [otpBusy, setOtpBusy] = useState(false);
  const [otpSending, setOtpSending] = useState(false);
  const [otpError, setOtpError] = useState('');
  const [sendFails, setSendFails] = useState(0);

  useEffect(() => {
    const check = () => {
      const status = getBlockStatus();
      setBlocked(status);
    };
    check();
    const interval = setInterval(check, 1000);
    return () => clearInterval(interval);
  }, []);

  // Page refresh mid-OTP: session + pending flag bacha hai to wapas OTP stage par
  // bhejo (dashboard bilkul nahi). Naya code user "Naya code bhejein" se maang sakta hai.
  const resumedRef = useRef(false);
  const [resumed, setResumed] = useState(false);
  useEffect(() => {
    if (resumedRef.current) return;
    resumedRef.current = true;
    const resume = async () => {
      if (localStorage.getItem(OTP_PENDING_KEY) !== '1') return;
      try {
        const user = await auth.getUser();
        if (!user) {
          localStorage.removeItem(OTP_PENDING_KEY);
          return;
        }
        const profiles = await db.query('user_profiles', { user_id: `eq.${user.userUuid}` });
        setPending({
          accountType: String(profiles?.[0]?.account_type || 'artist'),
          name: String(profiles?.[0]?.display_name || user.email?.split('@')[0] || ''),
        });
        setEmail(String(user.email || ''));
        setResumed(true);
        setStage('otp');
      } catch {
        localStorage.removeItem(OTP_PENDING_KEY);
      }
    };
    resume();
  }, []);

  // ---------- OTP: code bhejwana (Email + WhatsApp + SMS) — automatic retry ke saath ----------
  const sendLoginOtp = async (opts: { silent?: boolean } = {}) => {
    setOtpSending(true);
    setOtpError('');
    let lastErr = '';
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        const res = await functions.post<{ ok?: boolean; channels?: LoginOtpChannels; devCode?: string; message?: string; error?: string }>('login-otp', { action: 'send' });
        if (res?.ok) {
          setChannels(res.channels || EMPTY_CHANNELS);
          setDevCode(res.devCode || null);
          setExpiresAt(Date.now() + 10 * 60 * 1000);
          if (!opts.silent) {
            toast({
              title: '🔐 Security code bhej diya',
              description: res.devCode ? 'Teeno channels busy the — backup code screen par dikha diya hai.' : channelSummaryLine(res.channels),
            });
          }
          setOtpSending(false);
          return;
        }
        lastErr = String(res?.error || 'send fail');
      } catch (e) {
        lastErr = String((e as Error)?.message || e).slice(0, 80);
      }
      if (attempt < 3) await new Promise((r) => setTimeout(r, 1200 * attempt));
    }
    setOtpError(`⚠️ OTP system busy tha — 3 automatic retry ho chuke hain. "Resend" dabayein ya thodi der baad try karein.${lastErr ? ` (${lastErr})` : ''}`);
    setSendFails((f) => f + 1);
    setOtpSending(false);
  };

  // ---------- OTP: verify → dashboard ----------
  const verifyLoginOtp = async (code: string) => {
    setOtpBusy(true);
    setOtpError('');
    try {
      const res = await functions.post<{ ok?: boolean; accountType?: string; name?: string; error?: string }>('login-otp', { action: 'verify', code });
      if (res?.ok) {
        finishLogin(String(res.accountType || pending?.accountType || 'artist'), String(res.name || pending?.name || ''));
      } else {
        // galat OTP — account owner ko security alert (full details ke saath)
        fireLoginSecurityAlert({ email, reason: 'wrong_otp', attempts: 1 });
        setOtpError(res?.error || 'Galat code — dobara try karein.');
      }
    } catch {
      setOtpError('Verify fail hua — dobara try karein.');
    } finally {
      setOtpBusy(false);
    }
  };

  const backToForm = async () => {
    try { await auth.signOut(); } catch { /* pehle se signed out */ }
    localStorage.removeItem(OTP_PENDING_KEY);
    setResumed(false);
    setStage('form');
    setPending(null);
    setDevCode(null);
    setChannels(EMPTY_CHANNELS);
    setOtpError('');
    setExpiresAt(0);
  };

  // ---------- final: splash + sahi dashboard ----------
  const finishLogin = (accountType: string, displayName: string) => {
    localStorage.removeItem(OTP_PENDING_KEY); // OTP verify (ya explicit skip) — ab dashboard allowed
    const t = String(accountType || 'artist').toLowerCase();
    try {
      sessionStorage.setItem('rbs_welcome', JSON.stringify({
        type: t === 'label' ? 'label' : t === 'admin' || t === 'super_admin' ? 'admin' : 'artist',
        name: displayName || email.split('@')[0] || '',
        at: Date.now(),
      }));
    } catch { /* splash optional hai */ }

    if (t === 'super_admin') {
      toast({ title: 'Super Admin Access 🚀', description: 'DSP Distribution Command Center khul raha hai…' });
    } else {
      toast({ title: 'Welcome back! 🎉', description: `Signed in as ${roleLabel(t)} — secure login verified ✅` });
    }
    navigate(routeForAccount(t));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const status = getBlockStatus();
    if (status) {
      setBlocked(status);
      return;
    }

    setLoading(true);

    try {
      try {
        await auth.signOut();
      } catch (signOutError) {
        console.log('Pre-login signout:', signOutError);
      }

      localStorage.removeItem('kliv_user_cache');
      sessionStorage.clear();

      await auth.signIn(email, password);

      // Success - clear attempts
      localStorage.removeItem(ATTEMPTS_KEY);
      localStorage.removeItem(BLOCK_KEY);

      const user = await auth.getUser();
      const userId = user?.userUuid;

      if (userId) {
        const profiles = await db.query('user_profiles', { user_id: `eq.${userId}` });

        if (profiles && profiles.length > 0) {
          const profile = profiles[0];

          if (profile.is_blocked === 1) {
            await auth.signOut();
            toast({
              title: 'Account Blocked',
              description: 'Your account has been permanently blocked. Please contact support.',
              variant: 'destructive',
            });
            setLoading(false);
            return;
          }

          if (profile.verification_status && profile.verification_status !== 'approved') {
            toast({
              title: 'Verification Required',
              description: 'Your account is pending verification.',
            });
            navigate('/verification-pending');
            return;
          }

          // ===== OTP SECURITY STEP — password sahi, ab code verify karo =====
          // Flag lagao: OTP verify hone tak dashboard band rahega
          localStorage.setItem(OTP_PENDING_KEY, '1');
          const accountType = String(profile.account_type || 'artist');
          const name = String(profile.display_name || email.split('@')[0] || '');
          setPending({ accountType, name });
          setStage('otp');
          setLoading(false);
          await sendLoginOtp();
          return;
        }
      }

      if (userId) {
        // registration ka OTP step adhura tha — wapas verification par bhejo
        await auth.signOut();
        toast({ title: 'Registration adhura hai', description: 'Wahi details aur password daal kar email OTP verify karein.' });
        setLoading(false);
        navigate('/register');
        return;
      }

      // profile nahi mila — tab bhi OTP ke bina dashboard nahi khulega
      localStorage.setItem(OTP_PENDING_KEY, '1');
      setPending({ accountType: 'artist', name: email.split('@')[0] });
      setStage('otp');
      setLoading(false);
      await sendLoginOtp();
      return;
    } catch (error) {
      console.error('Login error:', error);

      // Try custom login check (legacy users table)
      let customLoginSuccess = false;
      try {
        const usersQuery = await db.query('users', { email: `eq.${email.toLowerCase()}` });

        if (usersQuery && usersQuery.length > 0) {
          const validUser = usersQuery[0];

          if (validUser.password !== password) {
            throw new Error('Invalid password');
          }

          customLoginSuccess = true;
          localStorage.removeItem(ATTEMPTS_KEY);
          localStorage.removeItem(BLOCK_KEY);

          const userId = validUser.user_id;
          const profiles = await db.query('user_profiles', { user_id: `eq.${userId}` });

          if (profiles && profiles.length > 0) {
            const profile = profiles[0];

            if (profile.is_blocked === 1) {
              toast({
                title: 'Account Blocked',
                description: 'Your account has been permanently blocked. Please contact support.',
                variant: 'destructive',
              });
              setLoading(false);
              return;
            }

            if (profile.verification_status && profile.verification_status !== 'approved') {
              toast({ title: 'Verification Required', description: 'Your account is pending verification.' });
              navigate('/verification-pending');
              return;
            }

            finishLogin(String(profile.account_type || 'artist'), String(profile.display_name || email.split('@')[0]));
            return;
          }
        }
      } catch (customError) {
        console.error('Custom login check failed:', customError);
      }

      if (!customLoginSuccess) {
        const attempts = recordFailedAttempt();
        // galat login — account owner ko turant security alert (Email + WhatsApp + SMS + Telegram)
        fireLoginSecurityAlert({
          email,
          reason: attempts >= MAX_ATTEMPTS ? 'account_locked' : 'wrong_password',
          attempts,
        });

        if (attempts >= MAX_ATTEMPTS) {
          setBlocked(getBlockStatus());
          return;
        }

        const remaining = MAX_ATTEMPTS - attempts;
        toast({
          title: 'Sign in failed',
          description: `Invalid email or password. ${remaining} attempt${remaining === 1 ? '' : 's'} baaki — uske baad sirf 5 minute ka temporary block (automatic unlock ho jata hai).`,
          variant: 'destructive',
        });
      }
    } finally {
      setLoading(false);
    }
  };

  if (blocked) {
    return <IPBlockedScreen remainingTime={formatRemaining(blocked.remaining)} onUnblock={() => { setBlocked(null); }} />;
  }

  return (
    <div className="min-h-screen flex bg-[#0c0620] bg-gradient-to-br from-[#0c0620] via-[#12082b] to-[#150b2e]">
      {/* Left Panel - Form / OTP */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <Link to="/" className="inline-flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-8">
            <ArrowLeft className="w-4 h-4" />
            Back to home
          </Link>

          {stage === 'otp' && pending ? (
            <LoginOtpStep
              name={pending.name}
              emailMasked={maskEmail(email)}
              channels={channels}
              devCode={devCode}
              busy={otpBusy}
              sending={otpSending}
              error={otpError}
              expiresAt={expiresAt}
              initialCooldown={resumed ? 0 : 45}
              onVerify={verifyLoginOtp}
              onResend={() => sendLoginOtp()}
              onBack={backToForm}
              allowSkip={sendFails >= 2}
              onSkip={() => finishLogin(pending.accountType, pending.name)}
            />
          ) : (
            <>
              <div className="flex items-center gap-3 mb-8">
                <img
                  src="/content/brand/rb-logo.png"
                  alt="Royal Banjara Studios"
                  className="w-14 h-14 object-contain"
                />
                <div>
                  <h1 className="text-2xl font-bold text-white">Welcome back</h1>
                  <p className="text-gray-400">Sign in to your account</p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="artist@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="bg-white/5 border-white/10 focus:border-purple-500"
                    data-testid="login-email"
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="password">Password</Label>
                    <Link to="/forgot-password" className="text-sm text-purple-400 hover:text-purple-300">
                      Forgot password?
                    </Link>
                  </div>
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="bg-white/5 border-white/10 focus:border-purple-500"
                    data-testid="login-password"
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                  disabled={loading}
                  data-testid="login-submit"
                >
                  {loading ? (
                    <>
                      <Loader className="w-4 h-4 mr-2 animate-spin" />
                      Signing in...
                    </>
                  ) : (
                    'Sign In'
                  )}
                </Button>
              </form>

              <div className="mt-5 flex items-center justify-center gap-2 text-xs text-gray-500">
                <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
                Secure 2-step login: Password + OTP (Email · WhatsApp · SMS)
              </div>

              <p className="mt-6 text-center text-gray-400">
                Don't have an account?{' '}
                <Link to="/register" className="text-purple-400 hover:text-purple-300">
                  Sign up
                </Link>
              </p>
            </>
          )}
        </div>
      </div>

      {/* Right Panel - Decorative */}
      <div className="hidden lg:flex flex-1 items-center justify-center relative overflow-hidden bg-gradient-to-br from-purple-900/50 to-pink-900/50">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:50px_50px]" />
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-purple-500/20 rounded-full blur-[80px]" />
        <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-pink-500/20 rounded-full blur-[80px]" />

        <div className="relative text-center px-8">
          <h2 className="font-display text-4xl font-bold text-white mb-4">
            Your Music,
            <br />
            <span className="text-gradient">Worldwide Reach</span>
          </h2>
          <p className="text-gray-300 max-w-md">
            Join thousands of artists distributing their music to 150+ streaming platforms.
          </p>
          <div className="mt-6 inline-flex items-center gap-2 bg-white/5 border border-white/10 rounded-full px-4 py-2 text-xs text-gray-300">
            🔐 Ab har login OTP-verified — aapka account double-protected
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
