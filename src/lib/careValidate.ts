// CARE CALL helpers — phone normalize/validate for the real calling system.
export const CARE_PURPOSES = [
  { id: 'support', label: 'General Support / Madad' },
  { id: 'song_upload', label: 'Song Upload Help' },
  { id: 'revenue', label: 'Revenue / Royalty' },
  { id: 'withdrawal', label: 'Withdrawal / Payout' },
  { id: 'verification', label: 'Artist / Label Verification' },
  { id: 'other', label: 'Other / Kuch aur' },
] as const;

export const CARE_STATUS_LABELS: Record<string, string> = {
  requested: 'Queue me',
  dialing: 'Call ja raha hai',
  in_call: 'Call chal rahi hai',
  completed: 'Ho gayi',
  no_answer: 'Uthaya nahi',
  busy: 'Busy tha',
  failed: 'Fail hui',
  cancelled: 'Cancel',
};

/**
 * Normalize to E.164 (+91XXXXXXXXXX for Indian numbers).
 * Returns '' when the number cannot be a real callable phone.
 */
export function normalizeCallPhone(raw: unknown): string {
  const digits = String(raw ?? '').replace(/\D/g, '');
  if (!digits) return '';
  let n = digits;
  if (n.length === 10 && /^[6-9]/.test(n)) n = '91' + n; // Indian mobile
  else if (n.length === 11 && n.startsWith('0')) n = '91' + n.slice(1);
  else n = n.replace(/^0+/, '');
  if (n.length === 12 && n.startsWith('91') && /^91[6-9]/.test(n)) return '+' + n;
  if (n.length >= 10 && n.length <= 15) return '+' + n; // other countries
  return '';
}

export function isValidCallPhone(raw: unknown): boolean {
  return normalizeCallPhone(raw).length > 0;
}
