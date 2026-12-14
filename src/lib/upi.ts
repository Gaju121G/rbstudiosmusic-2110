// Royal Banjara Studio — UPI payment helper
// Takedown (₹200) aur OAC Request (₹600) payments isi se UPI app kholte hain.

export const STUDIO_UPI_ID = '9370612297@ybl';
export const STUDIO_UPI_NAME = 'Royal Banjara Studio';

/**
 * Standard UPI deep link — mobile browser par kholne se GPay/PhonePe/Paytm
 * khul jaata hai, amount + note pehle se bhara hua.
 */
export function buildUpiLink(amountRupees: number, note: string): string {
  const amt = String(Math.max(0, Math.round(amountRupees)));
  const tn = encodeURIComponent(note.slice(0, 50));
  const pn = encodeURIComponent(STUDIO_UPI_NAME);
  return 'upi://pay?pa=' + STUDIO_UPI_ID + '&pn=' + pn + '&am=' + amt + '&cu=INR&tn=' + tn;
}

export function rupees(n: number): string {
  return '\u20B9' + (n || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 });
}
