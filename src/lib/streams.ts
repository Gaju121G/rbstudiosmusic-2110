/**
 * Total streams hamesha tracks ke `streams` column ke REAL sum se aata hai —
 * profile ke purane/stale `total_streams` column se nahi. Ye helper wahi
 * single source of truth hai jo certificate, dashboard sab use karte hain.
 */
export interface StreamSource {
  streams?: number | string | null;
}

export function sumTrackStreams<T extends StreamSource>(tracks: T[] | null | undefined): number {
  if (!tracks || !Array.isArray(tracks)) return 0;
  return tracks.reduce((sum, t) => sum + (Number(t?.streams) || 0), 0);
}
