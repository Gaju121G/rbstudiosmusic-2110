// LOGIN OTP helpers — pure functions (UI + dono testable)

export interface ChannelState { sent: boolean; detail?: string }
export interface LoginOtpChannels { email: ChannelState; sms: ChannelState; whatsapp: ChannelState }

export const EMPTY_CHANNELS: LoginOtpChannels = {
  email: { sent: false },
  sms: { sent: false },
  whatsapp: { sent: false },
};

/** Kaunse channels par code pahunch gaya — ['Email', 'WhatsApp', 'SMS'] */
export function sentChannelNames(c: LoginOtpChannels | null | undefined): string[] {
  if (!c) return [];
  const out: string[] = [];
  if (c.email?.sent) out.push('Email');
  if (c.whatsapp?.sent) out.push('WhatsApp');
  if (c.sms?.sent) out.push('SMS');
  return out;
}

/** Ek line ka summary: "Email aur WhatsApp par bhej diya" / fallback line */
export function channelSummaryLine(c: LoginOtpChannels | null | undefined): string {
  const names = sentChannelNames(c);
  if (names.length === 0) return 'Code bhejne ki koshish jaari hai…';
  if (names.length === 1) return `${names[0]} par code bhej diya gaya ✅`;
  if (names.length === 2) return `${names[0]} aur ${names[1]} par code bhej diya ✅`;
  return `${names[0]}, ${names[1]} aur ${names[2]} par code bhej diya ✅`;
}

/** OTP 6 digits ka complete hai ya nahi */
export function otpComplete(v: string): boolean {
  return /^\d{6}$/.test(String(v || '').trim());
}

/** email mask: ga***@gmail.com */
export function maskEmail(email: string): string {
  const e = String(email || '').trim();
  const at = e.indexOf('@');
  if (at <= 1) return e;
  const head = e.slice(0, Math.min(2, at));
  return `${head}${'•'.repeat(Math.max(2, at - head.length))}@${e.slice(at + 1)}`;
}

/** verify ke baad kaunsa dashboard — account type ke hisaab se */
export function routeForAccount(accountType?: string | null): string {
  const t = String(accountType || '').trim().toLowerCase();
  if (t === 'super_admin') return '/superadmin';
  if (t === 'admin') return '/admin';
  if (t === 'label') return '/dashboard/label';
  return '/dashboard';
}

/** expiry countdown ke liye mm:ss */
export function formatCountdown(msLeft: number): string {
  const s = Math.max(0, Math.floor(msLeft / 1000));
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, '0')}`;
}
