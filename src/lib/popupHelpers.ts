// NOTICE POPUP helpers — admin banata hai, artist/label dashboard par stylish
// popup dikhta hai. Dismiss har user ke browser me popup id + show_counter ke
// saath track hota hai (admin "sabko phir se dikhao" kare to wapas dikhta hai).

export type PopupStyleKey =
  | 'purple'
  | 'sunset'
  | 'ocean'
  | 'emerald'
  | 'gold'
  | 'rose'
  | 'midnight'
  | 'fire'
  | 'aurora'
  | 'neon'
  | 'candy'
  | 'royal';

export interface PopupStylePreset {
  key: PopupStyleKey;
  label: string;
  /** header ka gradient (from-x to-y) */
  grad: string;
  /** poore card ka halka gradient background */
  bg: string;
  /** emoji ring ka gradient */
  ring: string;
  /** CTA button ka gradient */
  cta: string;
  /** border colour */
  border: string;
}

export const POPUP_STYLES: PopupStylePreset[] = [
  { key: 'purple', label: 'Royal Purple', grad: 'from-purple-600 via-fuchsia-600 to-pink-600', bg: 'from-purple-950/80 via-fuchsia-950/40 to-slate-950/90', ring: 'from-purple-400 to-fuchsia-500', cta: 'from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700', border: 'border-purple-400/40' },
  { key: 'sunset', label: 'Sunset Orange', grad: 'from-orange-500 via-amber-500 to-pink-500', bg: 'from-orange-950/80 via-amber-950/40 to-slate-950/90', ring: 'from-amber-400 to-orange-500', cta: 'from-orange-500 to-pink-500 hover:from-orange-600 hover:to-pink-600', border: 'border-orange-400/40' },
  { key: 'ocean', label: 'Ocean Blue', grad: 'from-blue-600 via-cyan-500 to-teal-500', bg: 'from-blue-950/80 via-cyan-950/40 to-slate-950/90', ring: 'from-cyan-400 to-blue-500', cta: 'from-blue-600 to-cyan-500 hover:from-blue-700 hover:to-cyan-600', border: 'border-cyan-400/40' },
  { key: 'emerald', label: 'Emerald Green', grad: 'from-emerald-600 via-green-500 to-lime-500', bg: 'from-emerald-950/80 via-green-950/40 to-slate-950/90', ring: 'from-green-400 to-emerald-500', cta: 'from-emerald-600 to-green-500 hover:from-emerald-700 hover:to-green-600', border: 'border-emerald-400/40' },
  { key: 'gold', label: 'Royal Gold', grad: 'from-yellow-500 via-amber-400 to-yellow-600', bg: 'from-yellow-950/70 via-amber-950/40 to-slate-950/90', ring: 'from-amber-300 to-yellow-500', cta: 'from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600', border: 'border-amber-400/50' },
  { key: 'rose', label: 'Rose Pink', grad: 'from-rose-600 via-pink-500 to-fuchsia-500', bg: 'from-rose-950/80 via-pink-950/40 to-slate-950/90', ring: 'from-pink-400 to-rose-500', cta: 'from-rose-600 to-pink-500 hover:from-rose-700 hover:to-pink-600', border: 'border-rose-400/40' },
  { key: 'midnight', label: 'Midnight Violet', grad: 'from-indigo-600 via-violet-600 to-purple-700', bg: 'from-indigo-950/80 via-violet-950/40 to-slate-950/90', ring: 'from-violet-400 to-indigo-500', cta: 'from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700', border: 'border-violet-400/40' },
  { key: 'fire', label: 'Fire Red', grad: 'from-red-600 via-rose-500 to-orange-500', bg: 'from-red-950/80 via-rose-950/40 to-slate-950/90', ring: 'from-red-400 to-orange-500', cta: 'from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600', border: 'border-red-400/40' },
  { key: 'aurora', label: 'Aurora Ice', grad: 'from-teal-400 via-sky-500 to-indigo-500', bg: 'from-slate-950/90 via-teal-950/40 to-slate-950/90', ring: 'from-teal-300 to-sky-500', cta: 'from-teal-500 to-indigo-500 hover:from-teal-600 hover:to-indigo-600', border: 'border-teal-300/50' },
  { key: 'neon', label: 'Neon Nights', grad: 'from-fuchsia-500 via-purple-500 to-cyan-400', bg: 'from-slate-950/95 via-fuchsia-950/40 to-slate-950/95', ring: 'from-fuchsia-400 to-cyan-400', cta: 'from-fuchsia-600 to-cyan-500 hover:from-fuchsia-700 hover:to-cyan-600', border: 'border-fuchsia-400/50' },
  { key: 'candy', label: 'Candy Pop', grad: 'from-pink-400 via-rose-400 to-purple-400', bg: 'from-pink-950/70 via-rose-950/40 to-slate-950/90', ring: 'from-pink-300 to-purple-400', cta: 'from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600', border: 'border-pink-400/50' },
  { key: 'royal', label: 'Royal Banjara (Tricolor)', grad: 'from-orange-500 via-emerald-500 to-indigo-500', bg: 'from-slate-950/90 via-emerald-950/40 to-slate-950/90', ring: 'from-orange-400 to-emerald-400', cta: 'from-orange-500 to-indigo-500 hover:from-orange-600 hover:to-indigo-600', border: 'border-orange-400/50' },
];

export function getPopupStyle(key: string | null | undefined): PopupStylePreset {
  return POPUP_STYLES.find((s) => s.key === key) || POPUP_STYLES[0];
}

export const POPUP_EMOJIS = ['📣', '🎉', '🎁', '🚀', '⭐', '🔥', '🎵', '🏆', '📢', '💎', '🎊', '🔔', '🎤', '📅', '💰', '✨'];

/** kya ye popup is user ke liye hai? */
export function popupTargetsUser(target: string, accountType: string): boolean {
  return target === 'all' || target === accountType;
}

/** kya popup abhi active + expire nahi hua? */
export function popupIsLive(p: { active?: number; expires_at?: number | null }, now = Date.now()): boolean {
  if (p.active !== 1) return false;
  if (p.expires_at && p.expires_at > 0 && now > p.expires_at) return false;
  return true;
}

const dismissKey = (rowId: number, counter: number) => `rbs_popup_d_${rowId}_c${counter}`;

/** user ne ye popup pehle band kar diya tha? */
export function isPopupDismissed(rowId: number, showCounter: number, storage: Pick<Storage, 'getItem'> = localStorage): boolean {
  try {
    return storage.getItem(dismissKey(rowId, showCounter)) === '1';
  } catch {
    return false;
  }
}

/** user ne band kiya — ab dobara nahi dikhega (jab tak admin re-show na kare) */
export function dismissPopup(rowId: number, showCounter: number, storage: Pick<Storage, 'setItem'> = localStorage): void {
  try {
    storage.setItem(dismissKey(rowId, showCounter), '1');
  } catch {
    /* private mode */
  }
}
