// FESTIVAL PLAYLIST helpers — jo festival chal raha hai us se related
// Bollywood songs ki playlist (server se aati hai, yahan sirf helpers).

export interface FestSong {
  id: number;
  title: string;
  artist: string;
  album: string;
  artwork: string;
  preview: string;
  genre: string;
  durationMs: number;
}

/** festival naam se playlist cache key */
export function festivalPlaylistKey(name: string): string {
  return (name || '').trim().toLowerCase().replace(/[^a-z0-9]+/g, '');
}

/** same gaana do queries me aaye to ek hi baar dikhe */
export function dedupeSongs(list: FestSong[]): FestSong[] {
  const seen = new Set<string>();
  const out: FestSong[] = [];
  for (const s of list) {
    const k = `${(s.title + '|' + s.artist).toLowerCase()}`;
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(s);
  }
  return out;
}

/** har festival ka mood tagline — playlist header me dikhta hai */
export const FESTIVAL_MOODS: Record<string, string> = {
  diwali: 'Diwali party ka poora mood 🪔',
  holi: 'Rang aur dhol ki full dhamaal 🎨',
  navratri: 'Garba nights ki dhun 🔱',
  durgapuja: 'Dhak ki taal par 🌺',
  eid: 'Eid ki mithaas wale gaane 🌙',
  christmas: 'Winter celebration vibes 🎄',
  newyear: 'Naye saal ki party hits 🎊',
  ganesh: 'Ganpati Bappa ki jai 🕉️',
  rakhi: 'Bhai-behen ka pyaar 🪢',
  valentine: 'Romance ka season 💝',
  independence: 'Desh bhakti ki jhankaar 🇮🇳',
  republic: 'Tiranga lehrata rahe 🇮🇳',
};

export function festivalMood(name: string): string {
  const k = festivalPlaylistKey(name);
  return FESTIVAL_MOODS[k] || 'Festival ke superhit gaane 🎶';
}

export function fmtSongTime(ms: number): string {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
