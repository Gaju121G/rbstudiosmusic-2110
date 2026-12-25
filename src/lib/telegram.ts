// TELEGRAM CHANNEL helpers — FREE UNLIMITED branded notifications.
// WhatsApp (24h window / 3-chat free limit) aur SMS (DLT/quota) se bilkul alag:
// Telegram bots par per-message koi charge nahi, koi window nahi, koi limit nahi.

export const TG_COMPANY = 'Royal Banjara Studio Music Distribution Company';
export const TG_SITE = 'www.rbstudiosmusic.us.ci';
export const TG_BOTFATHER_URL = 'https://t.me/BotFather';

export const TG_SETUP_STEPS: string[] = [
  'Telegram me @BotFather kholen (upar button se khul jaata hai)',
  '/newbot type karein — naam de: Royal Banjara Studio Updates',
  'Bot ka username chunein (jaise rb_studio_updates_bot)',
  'BotFather jo token de (123456:AA…) use copy karke yahan paste karein',
  'Save dabayein — bas! Artists apne dashboard ke Telegram card se khud join kar lenge',
];

export function tgStartLink(botUsername: string, userUuid: string): string {
  const u = String(botUsername || '').trim().replace(/^@/, '');
  const id = String(userUuid || '').trim();
  if (!u) return 'https://t.me/BotFather';
  return id ? `https://t.me/${u}?start=${id}` : `https://t.me/${u}`;
}

export function tgBrandedText(title: string): string {
  return `${title}\n\n— ${TG_COMPANY}\n${TG_SITE}`;
}
