// Distribution status helpers — artist/label/admin cards in common.
// Yahan sirf pure functions hain taaki ye unit-testable rahen.

export interface Delivery {
  dsp: string;
  status: string;
  detail?: string;
}

export interface PlatformMeta {
  key: string;
  label: string;
}

/** 12 DSPs + 2 delivery channels — dsp-distribution/dsp-direct engines ke saath aligned */
export const PLATFORMS: PlatformMeta[] = [
  { key: 'spotify', label: 'Spotify' },
  { key: 'apple_music', label: 'Apple Music' },
  { key: 'youtube_music', label: 'YouTube Music' },
  { key: 'jiosaavn', label: 'JioSaavn' },
  { key: 'gaana', label: 'Gaana' },
  { key: 'wynk', label: 'Wynk' },
  { key: 'amazon_music', label: 'Amazon' },
  { key: 'instagram', label: 'Insta/FB' },
  { key: 'resso', label: 'Resso' },
  { key: 'boomplay', label: 'Boomplay' },
  { key: 'shazam', label: 'Shazam' },
  { key: 'hungama', label: 'Hungama' },
  { key: 'internet_archive', label: 'Archive.org' },
  { key: 'distributor_api', label: '200+ Stores' },
];

export type ChipStatus = 'live' | 'sent' | 'ready' | 'failed' | 'withdrawn' | 'queued' | 'blocked' | 'pending_audio' | 'none';

const KNOWN: readonly string[] = ['live', 'sent', 'ready', 'failed', 'withdrawn', 'queued', 'blocked', 'pending_audio'];

export function chipStatus(raw?: string): ChipStatus {
  const s = String(raw || '').toLowerCase();
  return (KNOWN as readonly string[]).includes(s) ? (s as ChipStatus) : 'none';
}

export interface PlatformChip extends PlatformMeta {
  status: ChipStatus;
  detail: string;
}

/** Har platform ka asli delivery status — jo delivery record nahi hai uska 'none' */
export function platformChips(deliveries: Delivery[]): PlatformChip[] {
  return PLATFORMS.map((p) => {
    const d = deliveries.find((x) => x && x.dsp === p.key);
    return { ...p, status: chipStatus(d?.status), detail: d?.detail || '' };
  });
}

export interface DeliveryCounts {
  live: number;
  sent: number;
  ready: number;
  failed: number;
  withdrawn: number;
  queued: number;
  blocked: number;
  pending_audio: number;
  other: number;
}

export function summarizeDeliveries(deliveries: Delivery[]): DeliveryCounts {
  const counts: DeliveryCounts = { live: 0, sent: 0, ready: 0, failed: 0, withdrawn: 0, queued: 0, blocked: 0, pending_audio: 0, other: 0 };
  for (const d of deliveries || []) {
    const s = chipStatus(d?.status);
    if (s === 'none') counts.other++;
    else counts[s]++;
  }
  return counts;
}

/** Kitne platforms par song sach me pahunch chuka hai (sirf sent/live gina jaata hai) */
export function reachedPlatforms(deliveries: Delivery[]): number {
  return (deliveries || []).filter((d) => {
    const s = chipStatus(d?.status);
    return s === 'sent' || s === 'live';
  }).length;
}

/** Internet Archive ka public link delivery detail se nikaalta hai */
export function extractIaUrl(detail?: string): string {
  const m = String(detail || '').match(/https:\/\/archive\.org\/details\/[^\s"'<>)]+/);
  return m ? m[0] : '';
}

export function chipClass(status: ChipStatus): string {
  switch (status) {
    case 'live':
    case 'sent':
      return 'bg-green-500/15 text-green-300 border-green-500/40';
    case 'ready':
      return 'bg-amber-500/15 text-amber-300 border-amber-500/40';
    case 'failed':
      return 'bg-red-500/15 text-red-300 border-red-500/40';
    case 'withdrawn':
      return 'bg-slate-500/15 text-slate-300 border-slate-500/40';
    case 'queued':
    case 'pending_audio':
      return 'bg-cyan-500/15 text-cyan-300 border-cyan-500/40';
    case 'blocked':
      return 'bg-red-500/15 text-red-300 border-red-500/40';
    default:
      return 'bg-white/5 text-gray-500 border-white/10';
  }
}
