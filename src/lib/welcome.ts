// WELCOME helpers — login ke baad 30 second ka cinematic welcome + loading ads
// aur CLEAR voice welcome. v2: voice ab voices load hone ka intezaar karta hai
// (pehle pehli call par khaali list milti thi → default robotic voice bajti
// thi), script do hisson me bolta hai natural pause ke saath, rate dheema
// (0.9) aur volume full.

export interface WelcomeAd {
  emoji: string;
  title: string;
  subtitle: string;
  url?: string;
}

/** splash kitni der dikhega (30 second — user ki demand) */
export const WELCOME_SHOW_MS = 30000;
/** ek ad kitni der tak dikhe, phir agli par jaye */
export const WELCOME_AD_MS = 4000;

/** Admin agar koi ads set nahi kiya to yahi studio promos dikhte hain */
export const DEFAULT_WELCOME_ADS: WelcomeAd[] = [
  { emoji: '🎤', title: 'Apna Music Upload Karo', subtitle: '150+ platforms par free distribution — aaj hi shuru karein', url: '/dashboard/upload' },
  { emoji: '💰', title: 'Royalty Withdrawal', subtitle: 'Aapki kamai seedha bank/UPI me — turant withdraw karein', url: '/dashboard/royalties' },
  { emoji: '📺', title: 'Official Artist Channel', subtitle: 'YouTube OAC sirf ₹600 me — channel ko official banwayein', url: '/dashboard/oac-request' },
  { emoji: '🚀', title: 'DSP Distribution', subtitle: 'Super Admin engine se sab music platforms par release', url: '/dashboard/releases' },
  { emoji: '📊', title: 'Revenue Reports', subtitle: 'Apne songs ki poori kamai ka PDF report — dashboard par live', url: '/dashboard/analytics' },
  { emoji: '🎧', title: 'Smart Links', subtitle: 'Saare streaming platforms ka ek hi shareable link', url: '/dashboard/song-links' },
];

/** site_settings ke welcome_ads JSON ko safe-parse karo — invalid ho to default */
export function parseWelcomeAds(raw: unknown): WelcomeAd[] {
  try {
    const arr = typeof raw === 'string' ? JSON.parse(raw) : raw;
    if (!Array.isArray(arr)) return DEFAULT_WELCOME_ADS;
    const clean = arr.filter(
      (a): a is WelcomeAd =>
        !!a && typeof a === 'object' && typeof (a as WelcomeAd).title === 'string' && (a as WelcomeAd).title.trim().length > 0
    ).map((a) => ({
      emoji: typeof a.emoji === 'string' && a.emoji.trim() ? a.emoji.trim().slice(0, 4) : '✨',
      title: String(a.title).trim().slice(0, 80),
      subtitle: String(a.subtitle ?? '').trim().slice(0, 140),
      url: typeof a.url === 'string' && a.url.trim() ? a.url.trim() : undefined,
    }));
    return clean.length ? clean : DEFAULT_WELCOME_ADS;
  } catch {
    return DEFAULT_WELCOME_ADS;
  }
}

export interface SimpleVoice {
  lang?: string;
  name?: string;
}

/**
 * Sabse acchi voice chuno: Hindi India > English India > koi bhi female/
 * Google voice > koi bhi English > pehli. (Chrome me hi-IN Google voice
 * sabse saaf sunai deti hai.)
 */
export function pickWelcomeVoice(voices: SimpleVoice[]): SimpleVoice | undefined {
  if (!voices.length) return undefined;
  return (
    voices.find((v) => /hi[-_]IN/i.test(v.lang || '')) ||
    voices.find((v) => /en[-_]IN/i.test(v.lang || '')) ||
    voices.find((v) => /female|google|zira|samantha|heera|kalpana|swara|priya/i.test(v.name || '')) ||
    voices.find((v) => /^en/i.test(v.lang || '')) ||
    voices[0]
  );
}

/** voice script — saaf bolne layak, do hisse (beech me natural pause) */
export function buildWelcomeScript(name: string, isLabel: boolean): string[] {
  const who = name ? `${name}, ` : '';
  const part1 =
    `Welcome back to Royal Banjara Studio! ${who}` +
    `aapka ${isLabel ? 'record label' : 'artist'} dashboard taiyaar ho raha hai.`;
  const part2 =
    `Jab tak dashboard load hota hai, hamari khaas services ka jaan lijiye. ` +
    `Apna music upload karein, royalties withdraw karein, aur official artist channel ke liye apply karein. ` +
    `Aapka music, hamari zimmedari. Enjoy your day!`;
  return [part1, part2];
}

/**
 * CLEAR voice welcome — browser voices async load hoti hain, isliye pehle
 * 1.5s tak intezaar (poll + onvoiceschanged dono), phir best voice me do
 * hisse bolta hai natural pause ke saath. Volume full, rate dheema = saaf.
 * @returns true agar bolna shuru hua
 */
export function speakWelcome(name: string, isLabel: boolean): boolean {
  try {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
    const synth = window.speechSynthesis;
    synth.cancel();
    const parts = buildWelcomeScript(name, isLabel);

    const speakWith = (voice: SimpleVoice | undefined) => {
      try { synth.resume(); } catch { /* kai browsers suspended rehte hain */ }
      parts.forEach((text, i) => {
        const u = new SpeechSynthesisUtterance(i > 0 ? ` ${text}` : text);
        if (voice) {
          u.voice = voice as SpeechSynthesisUtterance['voice'];
          u.lang = voice.lang || 'en-IN';
        }
        u.rate = 0.9;    // dheema + saaf
        u.pitch = 1.05;  // natural
        u.volume = 1;    // FULL volume
        synth.speak(u);
      });
    };

    const list = synth.getVoices();
    const immediate = pickWelcomeVoice(list);
    if (immediate && list.length > 0) {
      speakWith(immediate);
      return true;
    }
    // voices abhi load nahi hui — wait karke phir bolo (max ~1.5s)
    let tries = 0;
    const timer = window.setInterval(() => {
      tries += 1;
      const v = pickWelcomeVoice(synth.getVoices());
      if (v) {
        window.clearInterval(timer);
        speakWith(v);
      } else if (tries > 6) {
        window.clearInterval(timer);
        speakWith(undefined);
      }
    }, 250);
    if ('onvoiceschanged' in synth) {
      synth.onvoiceschanged = () => {
        const v = pickWelcomeVoice(synth.getVoices());
        if (v) {
          window.clearInterval(timer);
          synth.cancel();
          speakWith(v);
        }
      };
    }
    return true;
  } catch {
    return false;
  }
}

/** splash band hote hi voice rok do */
export function stopWelcomeVoice(): void {
  try {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.onvoiceschanged = null;
      window.speechSynthesis.cancel();
    }
  } catch {
    /* ignore */
  }
}
