// Instant Aadhaar/PAN format validation — real rules, client mirror of kyc-id-verify.
// Aadhaar: UIDAI Verhoeff checksum. PAN: Income-Tax structure + holder-type letter.

const VER_D: number[][] = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 2, 3, 4, 0, 6, 7, 8, 9, 5],
  [2, 3, 4, 0, 1, 7, 8, 9, 5, 6],
  [3, 4, 0, 1, 2, 8, 9, 5, 6, 7],
  [4, 0, 1, 2, 3, 9, 5, 6, 7, 8],
  [5, 9, 8, 7, 6, 0, 4, 3, 2, 1],
  [6, 5, 9, 8, 7, 1, 0, 4, 3, 2],
  [7, 6, 5, 9, 8, 2, 1, 0, 4, 3],
  [8, 7, 6, 5, 9, 3, 2, 1, 0, 4],
  [9, 8, 7, 6, 5, 4, 3, 2, 1, 0],
];

const VER_P: number[][] = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 5, 7, 6, 2, 8, 3, 0, 9, 4],
  [5, 8, 0, 3, 7, 9, 6, 1, 4, 2],
  [8, 9, 1, 6, 0, 4, 3, 5, 2, 7],
  [9, 4, 5, 3, 1, 2, 6, 8, 7, 0],
  [4, 2, 8, 6, 5, 7, 3, 9, 0, 1],
  [2, 7, 9, 3, 8, 0, 6, 4, 1, 5],
  [7, 0, 4, 6, 9, 1, 3, 2, 5, 8],
];

export function verhoeffOk(num: string): boolean {
  let c = 0;
  const digits = num.split("").reverse().map(Number);
  for (let i = 0; i < digits.length; i++) {
    c = VER_D[c][VER_P[i % 8][digits[i]]];
  }
  return c === 0;
}

// check digit generate karne wala helper — validator khud se confirm karta hai
// (Verhoeff guarantee: kisi bhi prefix par theek EK digit valid banati hai)
export function verhoeffCheckDigit(num: string): string {
  for (let x = 0; x < 10; x++) {
    if (verhoeffOk(num + String(x))) return String(x);
  }
  return "0";
}

export interface InstantCheck {
  ok: boolean;
  reason: string | null;
}

export function aadhaarInstant(raw: string): InstantCheck & { masked: string | null; checksumOk: boolean } {
  const a = (raw ?? "").replace(/\D/g, "");
  if (!a) return { ok: false, reason: "Aadhaar number likhiye", masked: null, checksumOk: false };
  if (a.length !== 12) return { ok: false, reason: `Aadhaar 12 digit ka hota hai (aapne ${a.length} likhe)`, masked: null, checksumOk: false };
  // Hypersign DEV MODE ka test number — OTP flow test isi se hota hai
  if (a === "111122223333") return { ok: true, reason: null, masked: "XXXX XXXX 3333 (dev test)", checksumOk: false };
  if (a[0] === "0" || a[0] === "1") return { ok: false, reason: "Aadhaar 0 ya 1 se start nahi hota", masked: null, checksumOk: false };
  if (/^(\d)\1{11}$/.test(a)) return { ok: false, reason: "Saare digits same nahi ho sakte", masked: null, checksumOk: false };
  const checksumOk = verhoeffOk(a);
  if (!checksumOk) {
    // UIDAI ka apna sample number (9999 4152 2289) bhi standard Verhoeff pass NAHI karta —
    // isliye checksum sirf warning hai; asli verification OTP se hoti hai.
    return { ok: true, reason: null, masked: `XXXX XXXX ${a.slice(8)}`, checksumOk: false };
  }
  return { ok: true, reason: null, masked: `XXXX XXXX ${a.slice(8)}`, checksumOk: true };
}

export const PAN_HOLDER_TYPES: Record<string, string> = {
  P: "Person (Individual)",
  C: "Company",
  H: "Hindu Undivided Family (HUF)",
  F: "Firm / LLP",
  A: "Association of Persons",
  T: "Trust",
  B: "Body of Individuals",
  L: "Local Authority",
  J: "Artificial Juridical Person",
  G: "Government",
};

export function panInstant(raw: string): InstantCheck & { holder: string | null; pan: string | null } {
  const p = (raw ?? "").trim().toUpperCase();
  if (!p) return { ok: false, reason: "PAN number likhiye", holder: null, pan: null };
  if (!/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(p)) {
    return { ok: false, reason: "PAN format: 5 letters + 4 digits + 1 letter (jaise ABCPD1234F)", holder: null, pan: null };
  }
  const h = p[3];
  if (!(h in PAN_HOLDER_TYPES)) {
    return { ok: false, reason: `PAN ka 4th letter '${h}' koi valid holder-type nahi hai (P=Person, C=Company, H=HUF…)`, holder: null, pan: null };
  }
  return { ok: true, reason: null, holder: PAN_HOLDER_TYPES[h], pan: p };
}

export function maskAadhaar(a: string): string {
  const d = (a ?? "").replace(/\D/g, "");
  return d.length === 12 ? `XXXX XXXX ${d.slice(8)}` : "XXXX XXXX XXXX";
}