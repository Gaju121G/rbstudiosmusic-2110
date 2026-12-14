// AUTOMATIC MESSAGES — shared event catalog + kind→event mapping.
// Server engines (Telegram / WhatsApp / SMS) isi mapping ko follow karte hain:
// event OFF = us type ka chat message nahi jayega. Email aur dashboard notice
// records ki tarah hamesha aate hain — ye settings sirf chat/SMS control karti hai.

export type AutoMessageEventId = 'status' | 'revenue' | 'withdrawal' | 'festival' | 'invoice';

export interface AutoMessageEvent {
  id: AutoMessageEventId;
  emoji: string;
  label: string;
  desc: string;
}

export const AUTO_MESSAGE_EVENTS: AutoMessageEvent[] = [
  { id: 'status', emoji: '🎵', label: 'Song Status Updates', desc: 'Upload, review, approved, rejected — gaane ke har update par' },
  { id: 'revenue', emoji: '📊', label: 'Revenue Reports', desc: 'Revenue report aur platform-wise kamai ki khabar' },
  { id: 'withdrawal', emoji: '💸', label: 'Withdrawal & Payouts', desc: 'Payout request, paid/rejected, balance add hone par' },
  { id: 'festival', emoji: '🎉', label: 'Festival Wishes', desc: 'Studio ki taraf se festival greetings' },
  { id: 'invoice', emoji: '🧾', label: 'Invoices', desc: 'Har request ki official invoice ki khabar' },
];

export type AutoMessagePrefs = Record<AutoMessageEventId, boolean>;

export const DEFAULT_AUTO_MESSAGE_PREFS: AutoMessagePrefs = {
  status: true,
  revenue: true,
  withdrawal: true,
  festival: true,
  invoice: true,
};

// Server-side engines wahi mapping use karte hain (tg-notify / wa-notify / sms-send).
// null = ye message hamesha jaata hai (test / admin alerts / custom announcement).
export function eventForKind(kind: string): AutoMessageEventId | null {
  const k = String(kind || '');
  if (k.endsWith('_admin')) return null; // admin alerts hamesha jaate hain
  if (k.startsWith('song_')) return 'status';
  if (k.includes('revenue')) return 'revenue';
  if (k.startsWith('withdrawal') || k === 'manual_grant') return 'withdrawal';
  if (k === 'festival') return 'festival';
  if (k.includes('invoice')) return 'invoice';
  return null;
}

export function normalizeAutoMessagePrefs(raw: unknown): AutoMessagePrefs {
  const out: AutoMessagePrefs = { ...DEFAULT_AUTO_MESSAGE_PREFS };
  if (raw && typeof raw === 'object') {
    const r = raw as Record<string, unknown>;
    for (const e of AUTO_MESSAGE_EVENTS) {
      if (r[e.id] !== undefined && r[e.id] !== null) out[e.id] = !!r[e.id];
    }
  }
  return out;
}

// Database me 1/0 ints hote hain — UI ke liye boolean map
export function prefsFromProfileRow(row: Record<string, unknown> | undefined | null): AutoMessagePrefs {
  const out: AutoMessagePrefs = { ...DEFAULT_AUTO_MESSAGE_PREFS };
  if (row) {
    for (const e of AUTO_MESSAGE_EVENTS) {
      const v = row[`notify_${e.id}`];
      if (v !== undefined && v !== null) out[e.id] = Number(v) !== 0;
    }
  }
  return out;
}
