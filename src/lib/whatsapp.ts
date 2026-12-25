// WHATSAPP v2 helpers — FREE multi-provider engine + Royal Banjara branding.
// Primary: Green API (free Developer plan — keys console se automatic, QR scan se
// apna WhatsApp link hota hai, kisi bot ko message karne ki zaroorat NAHI).
// Backup: UltraMsg (trial) aur CallMeBot (purana, bot ab mostly silent hai).

export const WA_COMPANY = 'Royal Banjara Studio Music Distribution Company';
export const WA_SITE = 'www.rbstudiosmusic.us.ci';
export const CALLMEBOT_NUMBER = '+34 644 66 32 62';
export const WA_GREENAPI_SIGNUP = 'https://console.green-api.com';
export const WA_ULTRAMSG_SIGNUP = 'https://ultramsg.com';

export type WaProviderId = 'greenapi' | 'ultramsg' | 'callmebot';

export interface WaProviderInfo {
  id: WaProviderId;
  name: string;
  tagline: string;
  free: string;
  signupUrl: string;
  needsInstance: boolean;
  steps: string[];
}

export const WA_PROVIDERS: WaProviderInfo[] = [
  {
    id: 'greenapi',
    name: 'Green API',
    tagline: 'Recommended — FREE, key automatic milti hai (bot chat nahi karna padta)',
    free: 'Free forever (Developer plan)',
    signupUrl: WA_GREENAPI_SIGNUP,
    needsInstance: true,
    steps: [
      'console.green-api.com par FREE account banayein (sirf email chahiye)',
      'Console me "Create instance" dabayein — plan Developer (free) select karein',
      'QR code dikhega — phone me WhatsApp kholkar Settings → Linked Devices → Link a Device se scan karein',
      'Console me Instance ID aur API Token copy karein — kabhi expire nahi hote',
      'Neeche apna WhatsApp number + Instance ID + Token paste karke Connect dabayein — bas, har update automatic',
    ],
  },
  {
    id: 'ultramsg',
    name: 'UltraMsg',
    tagline: 'Backup option — 3 din free trial',
    free: 'Free trial',
    signupUrl: WA_ULTRAMSG_SIGNUP,
    needsInstance: true,
    steps: [
      'ultramsg.com par account banayein aur instance create karein',
      'QR scan karein (WhatsApp → Settings → Linked Devices)',
      'Instance ID + Token copy karke neeche paste karein',
    ],
  },
  {
    id: 'callmebot',
    name: 'CallMeBot (purana)',
    tagline: 'Bot ab key nahi deta — sirf purani key wale log',
    free: 'Free',
    signupUrl: 'https://www.callmebot.com/blog/free-api-whatsapp-messages/',
    needsInstance: false,
    steps: [
      `WhatsApp par ${CALLMEBOT_NUMBER} ko message bhejein: I allow callmebot to send me messages`,
      'Agar bot wapas key bheje (ab mostly silent hai) to neeche paste karein — warna Green API use karein',
    ],
  },
];

// back-compat: ab default provider (Green API) ke steps
export const WA_SETUP_STEPS: string[] = WA_PROVIDERS[0].steps;

export function normalizeWaPhone(raw: unknown): string {
  const digits = String(raw ?? '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.length === 10) return '91' + digits;
  return digits.replace(/^0+/, '');
}

// Green API chat id — "919876543210@c.us"
export function waChatId(phone: string): string {
  const num = normalizeWaPhone(phone);
  return num ? `${num}@c.us` : '';
}

export function providerLabel(p: unknown): string {
  const id = String(p || '');
  const found = WA_PROVIDERS.find((x) => x.id === id);
  if (found) return found.name;
  if (id === 'gateway') return 'Studio WhatsApp';
  if (id === 'cloudapi') return 'Meta Cloud API (official)';
  if (id === 'telegram') return 'Telegram';
  return '';
}

// one-click wa.me link (manual fallback)
export function waLink(phone: string, text: string): string {
  const num = normalizeWaPhone(phone);
  if (!num) return 'https://wa.me/';
  return `https://wa.me/${num}?text=${encodeURIComponent(text ?? '')}`;
}

// saari activities jin par branded WhatsApp jaata hai
export const WA_ACTIVITY_LABELS: Record<string, string> = {
  song_uploaded: 'Song Upload',
  upload_admin: 'Admin - New Upload',
  song_approved: 'Song Approved',
  withdrawal_requested: 'Withdrawal Request',
  withdrawal_admin: 'Admin - Withdrawal',
  withdrawal_paid: 'Payout Done',
  withdrawal_rejected: 'Withdrawal Update',
  manual_grant: 'Balance Add',
  revenue_ready: 'Revenue Report',
  otp: 'OTP Code',
  birthday: 'Birthday Wish',
  festival: 'Festival Wish',
};

export function waBrandedText(title: string): string {
  return `${title}\n\n— Royal Banjara Studio Music Distribution Company\n${WA_SITE}`;
}

// v3 — STUDIO GATEWAY: admin ki ek FREE key, sab artists ko automatic messages.
// Artist ko sirf apna WhatsApp number save karna hota hai — koi API key nahi.
export const WA_GATEWAY_STEPS: string[] = [
  'console.green-api.com kholein → FREE account (sirf email se)',
  '"Create instance" dabayein → plan "Developer" (free) chunein',
  'QR code dikhega → phone me WhatsApp → Settings → Linked Devices → Link a Device se scan karein',
  'Console me Instance ID + API Token copy karein (dono ek saath bhi copy hote hain)',
  'Neeche paste karke "Save & Live Check" dabayein — authorized dikhte hi sab artists ko automatic WhatsApp shuru',
];

// v3 — smart paste: Green API console se aaya "InstanceID:Token", URL ya JSON
// — sab se Instance ID + Token khud nikaal leta hai (galat paste ki galti khatam)
export function parseWaPaste(raw: string): { instanceId: string; token: string } {
  const s = String(raw ?? '').trim();
  if (!s) return { instanceId: '', token: '' };
  // JSON export
  if (s.startsWith('{')) {
    try {
      const o = JSON.parse(s) as Record<string, unknown>;
      const id = String(o.instanceId ?? o.idInstance ?? '');
      const tok = String(o.apiToken ?? o.token ?? '');
      if (id && tok) return { instanceId: id, token: tok };
    } catch { /* aage try karein */ }
  }
  // API URL: api.green-api.com/waInstance12345/sendMessage/abcdef
  const urlId = s.match(/waInstance(\d+)/);
  const urlTok = s.match(/\/sendMessage\/([A-Za-z0-9_-]+)/);
  if (urlId && urlTok) return { instanceId: urlId[1], token: urlTok[1] };
  // "instanceId:token" ya "instanceId | token"
  const pair = s.match(/^(\d{4,})\s*[:|]\s*([A-Za-z0-9_-]{8,})$/);
  if (pair) return { instanceId: pair[1], token: pair[2] };
  return { instanceId: '', token: '' };
}

// v4 — WhatsApp verification state (wa-verify engine ke saath):
// number save → 'code-needed' (WhatsApp par code bhejo) → 'verified'
export type WaVerifyState = 'verified' | 'code-needed' | 'not-saved';

export function waVerifyState(input: { phoneSaved?: boolean; verified?: boolean }): WaVerifyState {
  if (input?.verified) return 'verified';
  if (input?.phoneSaved) return 'code-needed';
  return 'not-saved';
}

// v6 — Green API gateway state ka friendly label (admin + artist dono UI me)
export function gatewayStateHint(state?: string): string {
  const s = String(state || '').trim();
  if (s === 'authorized') return 'LIVE ✓';
  if (s === 'notAuthorized') return 'QR scan pending — WhatsApp logout ho gaya hai';
  if (s === 'starting') return 'shuru ho raha hai…';
  if (s === 'yellowGreen') return 'phone offline — WhatsApp app kholkar rakhein';
  if (s === 'sleepMode' || s === 'sleeping') return 'sleep mode — pehla message bhejte hi khul jayega';
  return s ? `state: ${s}` : 'unknown';
}

// gateway LIVE hai ya nahi — state hi sach hai, aur kuch nahi
export function isGatewayLive(state?: string): boolean {
  return String(state || '').trim() === 'authorized';
}
