// FESTIVAL GREETINGS ENGINE — aaj ka festival detect karke teeno channels
// (Email / SMS / WhatsApp) ke liye stylish message banata hai. Ye lib pure
// logic hai — server function me same logic embedded hai (seed JSON common).
// Seed source: src/lib/festival.tsx ke FESTIVALS se generate (169 festivals).

import SEED from './festivalSeed.json';

export interface FestivalSeedRow {
  m: number; // month 1-12
  d: number; // day 1-31
  k: string; // key
  n: string; // label
  e: string; // emoji
  c: [string, string, string]; // colors
}

export const FESTIVAL_SEED = SEED as FestivalSeedRow[];

export const COMPANY = 'Royal Banjara Studio Music Distribution Company';
export const SITE = 'www.rbstudiosmusic.us.ci';
export const LOGO_URL = 'https://rbstudiosmusic.kliv.site/content/brand/rb-logo-email.png';

/** IST me aaj ki date (server/client kahin bhi chale, India time se chalega) */
export function istToday(): { y: number; m: number; d: number; key: string } {
  const t = new Date(Date.now() + 5.5 * 3600 * 1000);
  const y = t.getUTCFullYear();
  const m = t.getUTCMonth() + 1;
  const d = t.getUTCDate();
  return { y, m, d, key: `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}` };
}

/** Kis date par kaunse festivals START hote hain (greeting start-day par jaati hai) */
export function festivalsStartingOn(m: number, d: number): FestivalSeedRow[] {
  return FESTIVAL_SEED.filter((f) => f.m === m && f.d === d);
}

/** Aaj se agla festival + kitne din baaki (circular — saal ke hisaab se) */
export function nextFestivalFrom(today: { y: number; m: number; d: number }): { fest: FestivalSeedRow; daysLeft: number } | null {
  if (!FESTIVAL_SEED.length) return null;
  const nowMs = Date.UTC(today.y, today.m - 1, today.d);
  let best: { fest: FestivalSeedRow; daysLeft: number } | null = null;
  for (const f of FESTIVAL_SEED) {
    let target = Date.UTC(today.y, f.m - 1, f.d);
    if (target < nowMs) target = Date.UTC(today.y + 1, f.m - 1, f.d);
    const daysLeft = Math.round((target - nowMs) / 86400000);
    if (!best || daysLeft < best.daysLeft) best = { fest: f, daysLeft };
  }
  return best;
}

/** Top festivals ke liye khaas wish line; baaki ke liye warm generic line */
const CUSTOM_WISH: Record<string, string> = {
  diwali: 'Diwali ki is diwali aapke gaane duniya bhar me ujle karein — Deepawali ki hardik shubhkamnayein!',
  holi: 'Rang aur sangeet ka ye tyohar aapke life me khushiyon ke rang bhar de — Holi hai!',
  eid: 'Eid Mubarak! Allah aapke gaanon ko duniya bhar me izzat aur mohabbat de.',
  christmas: 'May your Christmas be merry and your music be bright — Merry Christmas!',
  newyear: 'Naya saal aapke liye naye records, naye fans aur nayi kamyabiyon laaye — Happy New Year!',
  navratri: 'Navratri ki shakti aapke sangeet me dhamaka kare — Jai Mata Di!',
  durgapuja: 'Maa Durga aapke gaanon me barkatein bhar dein — Shubho Durga Puja!',
  ganesh: 'Ganpati Bappa aapke har gaane me safalta ki aashirwad dein — Ganpati Bappa Morya!',
  rakhi: 'Raksha Bandhan ki is bandhan me bhai-behen ka pyaar sangeet ban jaye — Shubhkamnayein!',
  independence: 'Azadi ke jashn me aapke sangeet ka jhanda bulandi par rahe — Jai Hind!',
  republic: 'Gantantra Diwas ki shubhkamnayein — aapke sangeet desh ka naam roshan karein!',
  gandhi: 'Bapu ke sangeet-prem se prerit — satya, prem aur sangeet ke saath aage badhein.',
  onam: 'Onam ki pookalam ki tarah aapke gaane bhi rangin hon — Happy Onam!',
  pongal: 'Pongal ke parv se aapke mehnat ka phal meetha ho — Happy Pongal!',
  worldmusicday: 'Aaj ka din toh aapka hi hai — World Music Day par aapke sangeet ko dher saara pyaar!',
  karvachauth: 'Karva Chauth ki is vrat me aapke gaanon me sukoon aur sneh barse!',
  bhaidooj: 'Bhai Dooj ka pyaar aapke sangeet me bhi jhalke — Shubhkamnayein!',
  dhanteras: 'Dhanteras par Dhan-Lakshmi aapke sangeet ko dhan den — Shubh Dhanteras!',
  valentine: "Valentine's Day par aapke gaane kisi ke dil ki dhadkan banen!",
  makarsankranti: 'Makar Sankranti ki patangon ki tarah aapke gaane buland hawa me urrain!',
};

export function wishLine(f: FestivalSeedRow): string {
  return CUSTOM_WISH[f.k] || `Aaj ${f.n} ka shubh din hai — aapko, aapke parivaar aur aapke sabhi fans ko is tyohar ki dher saari shubhkamnayein!`;
}

/** SMS — chhota, emoji ke saath, automatic company footer (300 char limit) */
export function buildSmsText(f: FestivalSeedRow, name: string): string {
  const base = `${f.e} ${f.n} ki hardik shubhkamnayein, ${name}! ${wishLine(f)}`;
  const msg = base.includes(SITE) ? base : `${base} — ${COMPANY} · ${SITE}`;
  return msg.slice(0, 300);
}

/** WhatsApp — bold naam, line breaks, styling (CallMeBot/wa.me dono compatible) */
export function buildWhatsappText(f: FestivalSeedRow, name: string): string {
  return [
    `${f.e} *${f.n}* ${f.e}`,
    `Namaste *${name}* 🙏`,
    wishLine(f),
    '',
    '🎵 Aapka music, hamari zimmedari.',
    `— ${COMPANY}`,
    SITE,
  ].join('\n');
}

/** wa.me one-click manual link (admin bina key ke bhi tap karke bhej sake) */
export function waLink(phone: string, text: string): string {
  const digits = String(phone || '').replace(/\D/g, '');
  const num = digits.length === 10 ? '91' + digits : digits;
  return `https://wa.me/${num}?text=${encodeURIComponent(text)}`;
}

/** CallMeBot (free real WhatsApp API) ka URL — per-artist opt-in key ke saath */
export function callmebotUrl(phone: string, text: string, apikey: string): string {
  const digits = String(phone || '').replace(/\D/g, '');
  const num = digits.length === 10 ? '91' + digits : digits;
  return `https://api.callmebot.com/whatsapp.php?phone=${num}&text=${encodeURIComponent(text)}&apikey=${encodeURIComponent(apikey)}`;
}

export function buildEmailSubject(f: FestivalSeedRow): string {
  return `${f.e} ${f.n} ki Shubhkamnayein — Royal Banjara Studio`;
}

/** Stylish branded email — festival ke apne rangon ka gradient card */
export function buildEmailHtml(f: FestivalSeedRow, name: string, logoUrl = LOGO_URL): string {
  const [c1, c2, c3] = f.c;
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;padding:0;background:#070310;font-family:'Segoe UI',Helvetica,Arial,sans-serif">
  <div style="max-width:620px;margin:0 auto;padding:24px 14px;background:radial-gradient(1100px 480px at 50% -8%,${c1}66,transparent 62%),radial-gradient(800px 400px at 100% 112%,${c3}33,transparent 55%),#070310">
    <div style="background:linear-gradient(150deg,${c1},${c2} 55%,${c3});border-radius:26px;overflow:hidden;border:1px solid rgba(255,255,255,0.22)">
      <div style="height:6px;background:linear-gradient(90deg,#8a6d1d,#d4af37 22%,#fff2c0 50%,#d4af37 78%,#8a6d1d)">&nbsp;</div>
      <div style="text-align:center;padding:26px 26px 8px">
        <div style="display:inline-block;padding:5px;border-radius:50%;background:linear-gradient(135deg,#d4af37,#fff2c0 50%,#d4af37)"><img src="${logoUrl}" alt="Royal Banjara Studio" width="84" height="84" style="display:block;margin:0 auto;width:84px;height:84px;border-radius:50%;background:rgba(10,6,20,0.35);border:4px solid rgba(10,6,20,0.85)" /></div>
      </div>
      <div style="text-align:center;font-size:58px;line-height:1;filter:drop-shadow(0 6px 18px rgba(0,0,0,0.4))">${f.e}</div>
      <div style="padding:6px 26px 0;text-align:center">
        <h1 style="color:#ffffff;font-size:30px;margin:0 0 4px;text-shadow:0 2px 12px rgba(0,0,0,0.35)">${f.n}</h1>
        <p style="color:rgba(255,255,255,0.92);font-size:13px;margin:0 0 16px;font-weight:700;letter-spacing:4px">HAPPY ${f.n.toUpperCase()}</p>
      </div>
      <div style="margin:12px 26px 0;background:linear-gradient(90deg,#d4af37,#f7dd85 45%,#d4af37);border-radius:14px;padding:10px 16px;text-align:center"><span style="color:#241033;font-weight:900;letter-spacing:2.5px;font-size:12px">⭐ ROYAL BANJARA STUDIO ⭐</span></div>
      <div style="margin:14px 26px;background:rgba(10,6,20,0.55);border:1px solid rgba(255,255,255,0.14);border-radius:16px;padding:22px;text-align:center">
        <p style="color:#f5d97a;font-size:18px;font-weight:800;margin:0 0 10px">Dear ${name},</p>
        <p style="color:#efeaf7;font-size:15px;line-height:1.85;margin:0">${wishLine(f)}</p>
        <p style="color:rgba(239,234,247,0.75);font-size:13px;line-height:1.7;margin:14px 0 0">Aapke aur aapke sangeet ke liye hamesha saath — ${f.n} ki yeh shubhkamnayein poori RB Studios family ki taraf se. 🎵</p>
      </div>
      <div style="text-align:center;padding:16px 26px 22px">
        <a href="https://rbstudiosmusic.kliv.site" style="display:inline-block;background:linear-gradient(135deg,#d4af37,#f7dd85 50%,#d4af37);color:#241033;font-weight:900;font-size:14px;padding:13px 34px;border-radius:999px;text-decoration:none">${f.e} STUDIO DASHBOARD KHOLEIN</a>
      </div>
      <div style="padding:16px 26px 22px;background:rgba(7,3,16,0.72);border-top:1px solid rgba(255,255,255,0.16);text-align:center">
        <div style="color:#d4af37;font-size:12px;letter-spacing:6px;margin-bottom:8px">✦ ✦ ✦</div>
        <p style="color:rgba(255,255,255,0.88);font-size:12px;margin:0 0 6px;font-weight:700">ROYAL BANJARA STUDIO</p>
        <p style="color:rgba(255,255,255,0.55);font-size:10px;margin:0">&copy; ${new Date().getFullYear()} ${COMPANY} &middot; All Rights Reserved</p>
      </div>
    </div>
  </div></body></html>`;
}
