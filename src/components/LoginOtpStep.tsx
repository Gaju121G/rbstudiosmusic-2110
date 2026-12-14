import React, { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Loader, Mail, MessageCircle, Smartphone, ShieldCheck, RefreshCw, KeyRound } from 'lucide-react';
import { channelSummaryLine, formatCountdown, otpComplete, type LoginOtpChannels } from '@/lib/loginOtp';

interface LoginOtpStepProps {
  name: string;
  emailMasked: string;
  channels: LoginOtpChannels | null;
  devCode?: string | null;
  busy: boolean;
  sending: boolean;
  error: string;
  expiresAt: number;
  onVerify: (code: string) => void;
  onResend: () => void;
  onBack: () => void;
  allowSkip?: boolean;
  onSkip?: () => void;
  /** Resume mode (page refresh mid-OTP) par 0 — turant resend kar sakte hain */
  initialCooldown?: number;
}

const CHANNELS: Array<{ key: 'email' | 'whatsapp' | 'sms'; label: string; icon: React.ReactNode }> = [
  { key: 'email', label: 'Email', icon: <Mail className="w-4 h-4" /> },
  { key: 'whatsapp', label: 'WhatsApp', icon: <MessageCircle className="w-4 h-4" /> },
  { key: 'sms', label: 'SMS', icon: <Smartphone className="w-4 h-4" /> },
];

const LoginOtpStep: React.FC<LoginOtpStepProps> = ({
  name, emailMasked, channels, devCode, busy, sending, error, expiresAt,
  onVerify, onResend, onBack, allowSkip, onSkip, initialCooldown = 45,
}) => {
  const [value, setValue] = useState('');
  const [focused, setFocused] = useState(false);
  const [now, setNow] = useState(Date.now());
  const [cooldown, setCooldown] = useState(initialCooldown);
  const submittedRef = useRef('');
  const prefillRef = useRef(false);

  // ticker — expiry countdown + resend cooldown
  useEffect(() => {
    const t = setInterval(() => {
      setNow(Date.now());
      setCooldown((c) => (c > 0 ? c - 1 : 0));
    }, 1000);
    return () => clearInterval(t);
  }, []);

  // backup code auto-prefill (teeno channels busy hone par)
  useEffect(() => {
    if (devCode && !prefillRef.current) {
      prefillRef.current = true;
      setValue(String(devCode).slice(0, 6));
    }
  }, [devCode]);

  // auto-verify when 6 digits complete
  useEffect(() => {
    const v = value.trim();
    if (otpComplete(v) && !busy && submittedRef.current !== v) {
      submittedRef.current = v;
      onVerify(v);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, busy]);

  const digits = value.padEnd(6, ' ').slice(0, 6).split('');
  const activeIdx = Math.min(value.length, 5);
  const expired = expiresAt > 0 && now > expiresAt;
  const mmss = formatCountdown(Math.max(0, expiresAt - now));

  const handleInput = (raw: string) => {
    const v = raw.replace(/\D/g, '').slice(0, 6);
    if (v !== submittedRef.current) submittedRef.current = '';
    setValue(v);
  };

  return (
    <div data-testid="login-otp-step" className="w-full">
      {/* gradient-border glass card */}
      <div className="rounded-3xl p-[1.5px] bg-gradient-to-br from-amber-400/70 via-fuchsia-500/50 to-purple-500/70 shadow-2xl shadow-purple-900/40">
        <div className="relative overflow-hidden rounded-3xl bg-[#12081f] p-7 sm:p-8">
          {/* ambient glows */}
          <div className="absolute -top-20 -right-16 w-56 h-56 bg-fuchsia-500/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-16 w-56 h-56 bg-amber-400/15 rounded-full blur-3xl pointer-events-none" />

          <div className="relative">
            {/* header */}
            <div className="flex items-start justify-between mb-6">
              <button
                onClick={onBack}
                data-testid="login-otp-back"
                className="inline-flex items-center gap-1.5 text-xs text-gray-400 hover:text-white border border-white/10 hover:border-white/30 rounded-full px-3 py-1.5 transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Wapas
              </button>
              <span className="inline-flex items-center gap-1.5 text-[10px] font-bold tracking-widest text-amber-300 bg-amber-400/10 border border-amber-400/30 rounded-full px-3 py-1.5 uppercase">
                <ShieldCheck className="w-3.5 h-3.5" /> Step 2 of 2
              </span>
            </div>

            <div className="flex flex-col items-center text-center mb-6">
              <div className="relative mb-4">
                <div className="absolute inset-0 bg-amber-400/30 rounded-2xl blur-lg animate-pulse" />
                <div className="relative w-16 h-16 rounded-2xl bg-gradient-to-br from-[#1c0b3a] to-[#5b1a6e] border border-amber-400/40 flex items-center justify-center overflow-hidden shadow-lg">
                  <img src="/content/brand/rb-logo.png" alt="Royal Banjara Studio" className="w-full h-full object-contain p-1.5" />
                </div>
                <div className="absolute -bottom-1.5 -right-1.5 w-6 h-6 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-full border-2 border-[#12081f] flex items-center justify-center">
                  <ShieldCheck className="w-3.5 h-3.5 text-white" />
                </div>
              </div>
              <h2 className="text-2xl font-bold text-white">Security Check 🔐</h2>
              <p className="text-sm text-gray-400 mt-1">
                Namaste <span className="text-amber-300 font-medium">{name}</span> — {emailMasked} par verification code bheja gaya hai
              </p>
              <p className="text-xs text-gray-500 mt-2">{channelSummaryLine(channels)}</p>
            </div>

            {/* channel chips */}
            <div className="flex flex-wrap justify-center gap-2 mb-6" data-testid="login-otp-channels">
              {CHANNELS.map(({ key, label, icon }) => {
                const sent = !!channels?.[key]?.sent;
                return (
                  <span
                    key={key}
                    data-testid={`login-otp-ch-${key}`}
                    className={`inline-flex items-center gap-1.5 text-xs font-medium rounded-full px-3 py-1.5 border transition-all ${
                      sent
                        ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300'
                        : 'bg-white/5 border-white/10 text-gray-500'
                    }`}
                  >
                    {icon} {label} {sent ? '✓' : '·'}
                  </span>
                );
              })}
            </div>

            {/* 6-digit segmented input */}
            <div className="relative mb-2">
              <div className="flex gap-2 sm:gap-3">
                {digits.map((d, i) => (
                  <div
                    key={i}
                    className={`flex-1 h-14 sm:h-16 rounded-xl border-2 flex items-center justify-center transition-all duration-150 ${
                      d.trim()
                        ? 'border-amber-400/70 bg-amber-400/10 shadow-[0_0_12px_rgba(251,191,36,0.15)]'
                        : focused && i === activeIdx
                        ? 'border-fuchsia-400/80 bg-fuchsia-400/5 scale-105'
                        : 'border-white/12 bg-white/[0.04]'
                    }`}
                  >
                    <span className="text-2xl sm:text-3xl font-black text-white font-mono select-none">{d.trim()}</span>
                  </div>
                ))}
              </div>
              <input
                data-testid="login-otp-input"
                aria-label="6 digit OTP code"
                value={value}
                onChange={(e) => handleInput(e.target.value)}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                autoFocus
                disabled={busy}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
            </div>

            {/* expiry line */}
            <div className="flex items-center justify-center gap-2 text-xs mb-4">
              {expiresAt === 0 ? (
                <span className="text-gray-400">📥 Code nahi mila? Neeche “Naya code bhejein” dabayein</span>
              ) : expired ? (
                <span className="text-red-400 font-medium">⏰ Code expire ho gaya — Resend karein</span>
              ) : (
                <span className="text-gray-500">
                  Code valid: <span className="text-amber-300 font-mono font-semibold">{mmss}</span>
                </span>
              )}
            </div>

            {/* backup code (teeno channels busy) */}
            {devCode && (
              <div data-testid="login-backup-code" className="rounded-xl bg-amber-500/10 border border-amber-500/30 p-3.5 mb-4 flex items-center gap-3">
                <KeyRound className="w-5 h-5 text-amber-400 shrink-0" />
                <div className="text-xs leading-relaxed">
                  <p className="text-amber-300 font-semibold">Teeno channels busy the — Backup code:</p>
                  <p className="font-mono text-lg tracking-[0.4em] text-white font-bold select-all">{devCode}</p>
                  <p className="text-gray-500">(input me daal diya gaya hai — Verify dabayein)</p>
                </div>
              </div>
            )}

            {/* error */}
            {error && (
              <div data-testid="login-otp-error" className="rounded-xl bg-red-500/10 border border-red-500/30 p-3 mb-4 flex items-center gap-2">
                <span className="text-red-400 text-sm">⚠️ {error}</span>
              </div>
            )}

            <Button
              onClick={() => otpComplete(value) && onVerify(value)}
              disabled={!otpComplete(value) || busy || sending}
              data-testid="login-otp-verify"
              className="w-full h-12 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-purple-950 font-extrabold text-base tracking-wide shadow-lg shadow-amber-500/20 disabled:opacity-40"
            >
              {busy ? (
                <><Loader className="w-4 h-4 mr-2 animate-spin" /> Verify ho raha hai…</>
              ) : (
                'Verify & Enter Dashboard'
              )}
            </Button>

            <div className="flex items-center justify-between mt-4">
              <button
                onClick={onResend}
                disabled={cooldown > 0 || sending || busy}
                data-testid="login-otp-resend"
                className="inline-flex items-center gap-1.5 text-xs text-fuchsia-300 hover:text-fuchsia-200 disabled:text-gray-600 disabled:cursor-not-allowed transition-colors"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${sending ? 'animate-spin' : ''}`} />
                {sending ? 'Bhej rahe hain…' : cooldown > 0 ? `Resend (${cooldown}s)` : 'Naya code bhejein'}
              </button>
              {allowSkip && onSkip && (
                <button
                  onClick={onSkip}
                  data-testid="login-otp-skip"
                  className="text-xs text-gray-500 hover:text-gray-300 underline underline-offset-2"
                >
                  System busy? Direct entry
                </button>
              )}
            </div>

            <p className="text-center text-[11px] text-gray-600 mt-5">
              Code Email · WhatsApp · SMS — teeno par bheja jaata hai. Kisi ko share na karein.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginOtpStep;
