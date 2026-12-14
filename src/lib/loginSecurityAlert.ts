// Failed-login security alert — galat login par artist/label ko full details ke saath
// alert chala jata hai: Email (security@) + WhatsApp + SMS + Telegram (sab server-side
// `login-security-alert` function me handle hote hain). Fire-and-forget: login UI kabhi
// block nahi hota, aur 20 sec me same failure par double alert nahi jata.
import functions from '@/lib/shared/kliv-functions.js';

export type LoginFailReason = 'wrong_password' | 'wrong_otp' | 'account_locked';

export function deviceInfo(): { browser: string; os: string; deviceType: 'desktop' | 'mobile' | 'tablet'; userAgent: string; timestamp: number } {
  const userAgent = navigator.userAgent;
  let browser = 'Unknown';
  let os = 'Unknown';
  let deviceType: 'desktop' | 'mobile' | 'tablet' = 'desktop';

  if (userAgent.includes('Firefox') && !userAgent.includes('Seamonkey')) browser = 'Firefox';
  else if (userAgent.includes('Seamonkey')) browser = 'Seamonkey';
  else if (userAgent.includes('Chrome') && !userAgent.includes('Chromium')) browser = 'Chrome';
  else if (userAgent.includes('Chromium')) browser = 'Chromium';
  else if (userAgent.includes('Safari') && !userAgent.includes('Chrome')) browser = 'Safari';
  else if (userAgent.includes('Opera') || userAgent.includes('OPR')) browser = 'Opera';
  else if (userAgent.includes('MSIE') || userAgent.includes('Trident/')) browser = 'Internet Explorer';
  else if (userAgent.includes('Edge')) browser = 'Edge';

  if (userAgent.includes('Windows')) os = 'Windows';
  else if (userAgent.includes('Mac OS')) os = 'macOS';
  else if (userAgent.includes('Linux')) os = 'Linux';
  else if (userAgent.includes('Android')) os = 'Android';
  else if (userAgent.includes('iOS') || userAgent.includes('iPhone') || userAgent.includes('iPad')) os = 'iOS';

  if (/Mobile|Android|iPhone|iPad/i.test(userAgent)) {
    if (/Tablet|iPad/i.test(userAgent)) deviceType = 'tablet';
    else deviceType = 'mobile';
  }

  return { browser, os, deviceType, userAgent, timestamp: Date.now() };
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
let lastFire = { at: 0, key: '' };

export function fireLoginSecurityAlert(input: { email: string; reason: LoginFailReason; attempts?: number }): void {
  const email = String(input.email || '').trim().toLowerCase();
  if (!EMAIL_RE.test(email)) return;

  const key = `${email}|${input.reason}`;
  const now = Date.now();
  if (key === lastFire.key && now - lastFire.at < 20000) return; // double-fire guard
  lastFire = { at: now, key };

  const d = deviceInfo();
  try {
    void functions
      .post('login-security-alert', {
        email,
        reason: input.reason,
        attempts: Math.max(1, Math.min(99, input.attempts ?? 1)),
        browser: d.browser,
        os: d.os,
        deviceType: d.deviceType,
      })
      .catch(() => { /* alert best-effort hai — fail hone par login flow par asar nahi */ });
  } catch { /* best-effort */ }
}
