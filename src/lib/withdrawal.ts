// 2% payout fee helpers — artist dashboard aur server dono isi math se chalte hain.
// Amounts paise me (integer) rakhe jaate hain taaki rounding kabhi galat na ho.
export const WITHDRAW_FEE_PCT = 2;
export const MIN_WITHDRAW_RUPEES = 500;
export const KYC_REQUIRED_ABOVE_RUPEES = 1000;

/** ₹ rupees → paise (integer, rounded) */
export function rupeesToPaise(rupees: number): number {
  return Math.round(rupees * 100);
}

/** 2% processing charge, paise me */
export function feePaise(amountPaise: number): number {
  return Math.round((amountPaise * WITHDRAW_FEE_PCT) / 100);
}

/** Artist ko kitna milega (amount − 2% charge), paise me */
export function netPaise(amountPaise: number): number {
  return amountPaise - feePaise(amountPaise);
}

/** UI display ke liye: ₹ rupees me 2% charge */
export function feeOfRupees(amountRupees: number): number {
  return feePaise(rupeesToPaise(amountRupees)) / 100;
}
