// ROSTER helpers — songs ke "singer" field se artist roster me automatic
// entries banane ke liye pure functions (testable).

export interface TrackForRoster {
  singer?: string | null;
  featuring_artists?: string | null;
  primary_artist?: string | null;
  genre?: string | null;
}

export interface DerivedArtist {
  name: string;
  genre: string;
}

/**
 * Ek singer string ko naam me todo: "A, B & C (feat. D)" → ["A","B","C","D"]
 */
export function splitSingerNames(raw: string): string[] {
  return raw
    .replace(/\(?\s*(?:feat\.?|ft\.?|featuring|with)\s+/gi, ',')
    .replace(/[&+]/g, ',')
    .replace(/\bx\b/gi, ',')
    .split(/[,/]| (?:and|aur) /i)
    .map((n) => n.replace(/[\(\)"']/g, '').replace(/\s+/g, ' ').trim())
    .filter((n) => n.length >= 2 && n.length <= 60);
}

/**
 * Sab tracks ke singer + featuring names se unique artist list banao.
 * Case-insensitive dedupe; pehla (recent) genre saath me.
 */
export function deriveArtistsFromTracks(tracks: TrackForRoster[]): DerivedArtist[] {
  const seen = new Map<string, DerivedArtist>();
  for (const t of tracks) {
    const names = [
      ...splitSingerNames(String(t.singer || '')),
      ...splitSingerNames(String(t.featuring_artists || '')),
      ...splitSingerNames(String(t.primary_artist || '')),
    ];
    for (const name of names) {
      const k = name.toLowerCase();
      if (!seen.has(k)) seen.set(k, { name, genre: String(t.genre || '').trim() });
    }
  }
  return [...seen.values()].sort((a, b) => a.name.localeCompare(b.name));
}

/**
 * Kaunse naye artists add karne hain? roster me pehle se na hone wale.
 */
export function missingRosterArtists(derived: DerivedArtist[], existing: Array<{ artist_name?: string | null }>): DerivedArtist[] {
  const have = new Set(existing.map((a) => String(a.artist_name || '').trim().toLowerCase()).filter(Boolean));
  return derived.filter((d) => !have.has(d.name.toLowerCase()));
}
