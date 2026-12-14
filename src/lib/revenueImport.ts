// Revenue Import — parsing helpers.
// Excel (.xlsx/.xls/.csv) aur PDF files se (song name, amount) rows nikalta hai,
// aur 70/30 artist/studio split calculate karta hai. Server-side matching
// authoritative hai — ye helpers sirf preview/edit ke liye hain.
// AUTO-BLOCK HATA DIYA GAYA: same song dobara import par amount ADD hota hai.
// File DECODE server-side hota hai (edge fn "parse-revenue-file"); song+amount
// detection aur split yahin client par rehte hain.

import functions from '@/lib/shared/kliv-functions.js';

export interface ParsedRow {
  song: string;
  amount: number;
  streams: number;
  include: boolean;
  /** Poora Excel row jaise upload kiya gaya tha — header => value map.
   *  Isse revenue PDF me file ki SAARI details dikh sakti hain. */
  raw?: Record<string, string>;
}

export const ARTIST_SHARE = 0.7;

/** 100% gross ko 70% artist / 30% studio mein split karta hai (2 decimal round). */
export function splitShare(gross: number, artistPct: number = ARTIST_SHARE): { artist: number; studio: number } {
  const artist = Math.round(gross * artistPct * 100) / 100;
  return { artist, studio: Math.round((gross - artist) * 100) / 100 };
}

/** Match/commit ke baad rows ko buckets me baant kar SAHI totals nikalta hai.
 *  AUTO-BLOCK HATA DI GAYA — server ab 'duplicate' status return nahi karta,
 *  sab matched rows import hoti hain (dobara import = amount ADD). dupGross/
 *  dupCount sirf purane data ke liye backward-compat me bache hain. */
export interface BucketRow {
  amount: number;
  artistShare?: number;
  streams?: number;
  status?: 'matched' | 'unmatched' | 'duplicate' | string;
}

export interface ImportBuckets {
  /** naye matched songs — yehi actually import honge */
  newGross: number;
  newArtist: number;
  newStudio: number;
  newCount: number;
  /** legacy: pehle block hote the — ab sirf purane records me dikhta hai */
  dupGross: number;
  dupCount: number;
  /** catalog me nahi mili — import me nahi jayengi */
  unmatchedGross: number;
  unmatchedCount: number;
  /** poori file ka total (sab statuses) */
  fileGross: number;
  /** naye songs jinme file se plays/views aayi */
  playsCount: number;
}

export function computeImportBuckets(rows: BucketRow[]): ImportBuckets {
  const b: ImportBuckets = {
    newGross: 0, newArtist: 0, newStudio: 0, newCount: 0,
    dupGross: 0, dupCount: 0,
    unmatchedGross: 0, unmatchedCount: 0,
    fileGross: 0, playsCount: 0,
  };
  for (const r of rows || []) {
    const amt = Number(r?.amount) || 0;
    b.fileGross = Math.round((b.fileGross + amt) * 100) / 100;
    if (r?.status === 'duplicate') {
      b.dupGross = Math.round((b.dupGross + amt) * 100) / 100;
      b.dupCount += 1;
    } else if (r?.status === 'unmatched') {
      b.unmatchedGross = Math.round((b.unmatchedGross + amt) * 100) / 100;
      b.unmatchedCount += 1;
    } else {
      // 'matched' (ya status na ho) — naya import
      b.newGross = Math.round((b.newGross + amt) * 100) / 100;
      b.newArtist = Math.round((b.newArtist + (Number(r?.artistShare) || Math.round(amt * ARTIST_SHARE * 100) / 100)) * 100) / 100;
      b.newCount += 1;
      if ((Number(r?.streams) || 0) > 0) b.playsCount += 1;
    }
  }
  b.newStudio = Math.round((b.newGross - b.newArtist) * 100) / 100;
  return b;
}

/** rupee/dollar wale amounts ko number mein badalta hai; words par null */
export function parseAmount(raw: unknown): number | null {
  if (typeof raw === 'number') return Number.isFinite(raw) ? raw : null;
  const s0 = String(raw ?? '').trim();
  if (!s0) return null;
  const s = s0
    .replace(/[\u20B9$\u20AC\u00A3]/g, '')
    .replace(/\b(rs|inr|usd)\b\.?/gi, '')
    .replace(/,/g, '')
    .replace(/[()]/g, '')
    .replace(/\s+/g, '');
  if (!/^-?\d*\.?\d+$/.test(s)) return null;
  const n = parseFloat(s);
  return Number.isFinite(n) ? n : null;
}

/** Song names ko normalize karta hai — case, spacing, brackets ignore. */
export function normalizeSongName(raw: string): string {
  return (raw || '')
    .toLowerCase()
    .replace(/\([^)]*\)/g, ' ')
    .replace(/\[[^\]]*\]/g, ' ')
    .replace(/[^a-z0-9\u0900-\u097F]+/g, ' ')
    .trim()
    .replace(/\s+/g, ' ');
}

const SONG_HDR = /(song|title|track|gaana|name)/i;
const AMT_HDR = /(amount|revenue|earning|royalt|payout|payment|gross|net\b|total|share)/i;
const STREAM_HDR = /(stream|play|view)/i;

/** 2D grid (excel/csv) se rows — pehle header detect, warna fallback detection.
 *  Gotcha fix: "Total Plays" / "Views" jaise headers me AMT_HDR ka /total/ match ho
 *  jata tha aur plays ki COUNT ko royalty amount samajh liya jata tha. Ab
 *  plays/views column ko sabse pehle pehchana jata hai. */
export function extractRowsFromGrid(grid: unknown[][]): { rows: ParsedRow[]; note: string } {
  let headerRow = -1;
  let songCol = -1;
  let amountCol = -1;
  let streamsCol = -1;
  const scanMax = Math.min(grid.length, 15);
  for (let i = 0; i < scanMax; i++) {
    const row = grid[i] || [];
    for (let c = 0; c < row.length; c++) {
      const h = String(row[c] ?? '').trim();
      if (!h || parseAmount(h) !== null) continue;
      // plays/views definitively COUNT hain — royalty nahi (chahe "Total" likha ho)
      const looksPlays = /play|view/i.test(h) || (STREAM_HDR.test(h) && !AMT_HDR.test(h));
      if (looksPlays && streamsCol < 0) {
        streamsCol = c;
        if (headerRow < 0) headerRow = i;
      } else if (songCol < 0 && SONG_HDR.test(h) && !AMT_HDR.test(h) && !STREAM_HDR.test(h)) {
        songCol = c;
        headerRow = i;
      } else if (amountCol < 0 && AMT_HDR.test(h)) {
        amountCol = c;
        headerRow = i;
      }
    }
    if (songCol >= 0 && amountCol >= 0) break;
  }

  const out: ParsedRow[] = [];

  if (songCol >= 0 && amountCol >= 0) {
    const headers = (grid[headerRow] || []).map((h) => String(h ?? '').trim() || '');
    for (let i = headerRow + 1; i < grid.length; i++) {
      const r = grid[i] || [];
      const song = String(r[songCol] ?? '').trim();
      const amt = parseAmount(r[amountCol]);
      const streamsRaw = streamsCol >= 0 ? Number(r[streamsCol]) : NaN;
      const streams = Number.isFinite(streamsRaw) && streamsRaw > 0 ? Math.floor(streamsRaw) : 0;
      if (song && amt !== null && amt !== 0) {
        const raw: Record<string, string> = {};
        for (let c = 0; c < r.length; c++) {
          const v = String(r[c] ?? '').trim();
          if (!v) continue;
          const key = headers[c] || 'Column ' + (c + 1);
          raw[key] = v;
        }
        if (Object.keys(raw).length === 0) raw['Song'] = song;
        out.push({ song, amount: amt, streams, include: true, raw });
      }
    }
    return {
      rows: out,
      note:
        'Columns detected — song: #' + (songCol + 1) + ', royalty: #' + (amountCol + 1) +
        (streamsCol >= 0 ? ', plays: #' + (streamsCol + 1) : ' (plays column nahi mila)'),
    };
  }

  // Fallback: koi header nahi — pehla text cell = song, AKHRI pure-number cell = royalty
  // (revenue column aksar last me hota hai), koi aur numeric cell = plays count
    // fallback rows — headers nahi the, to positional column names ke saath raw data
    for (const r of grid) {
      const cells = (r || []).filter((c) => String(c ?? '').trim() !== '');
      if (cells.length < 2) continue;
      let song = '';
      const numericIdx: number[] = [];
      const rawRow: Record<string, string> = {};
      cells.forEach((c) => {
        const asStr = String(c ?? '').trim();
        const asNum = parseAmount(c);
        if (asNum !== null && asNum !== 0 && !/[a-zA-Z\u0900-\u097F]/.test(asStr)) {
          numericIdx.push(cells.indexOf(c));
        } else if (!song && asStr.length >= 2 && /[a-zA-Z\u0900-\u097F]/.test(asStr)) {
          song = asStr;
        }
      });
      if (!song || numericIdx.length === 0) continue;
    // Paisa (royalty) pehchano: decimal wala numeric (82.25) ya ₹/Rs marker wala
    // numeric paisa hota hai — chahe wo pehle column me ho. Warna aakhri numeric hi
    // royalty hai (revenue column aksar last me hota hai). Baaki pehla numeric = plays.
    let moneyIdx = numericIdx[numericIdx.length - 1];
    for (const idx of numericIdx) {
      const raw = String(cells[idx] ?? '').trim();
      if (/\.\d{1,2}$/.test(raw.replace(/,/g, '')) || /(?:\u20B9|rs\.?|inr|\$)/i.test(raw)) {
        moneyIdx = idx;
        break;
      }
    }
    const amount = parseAmount(cells[moneyIdx]);
    if (amount === null) continue;
    let streams = 0;
    for (const idx of numericIdx) {
      if (idx === moneyIdx) continue;
      const n = Number(cells[idx]);
      if (Number.isFinite(n) && n > 0) {
        streams = Math.floor(n);
        break;
      }
    }
    cells.forEach((c) => {
      const asStr = String(c ?? '').trim();
      if (asStr) rawRow['Column ' + (cells.indexOf(c) + 1)] = asStr;
    });
    out.push({ song, amount, streams, include: true, raw: Object.keys(rawRow).length ? rawRow : { Song: song } });
  }
  return { rows: out, note: 'No header row found — song + royalty auto-detected (decimal/₹ wala paisa, warna last number column)' };
}

/** Pasted text (comma/tab/semicolon/pipe separated lines) se rows. */
export function parseRowsFromText(text: string): { rows: ParsedRow[]; note: string } {
  const lines = (text || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const grid = lines.map((l) => {
    const cells = l.split(/\t+|;|\||,/).map((c) => c.trim());
    if (cells.length === 1) {
      const m = cells[0].match(/^(.*?)\s+([0-9][0-9,]*(?:\.[0-9]{1,2})?)$/);
      if (m) return [m[1].trim(), m[2]];
    }
    return cells;
  });
  return extractRowsFromGrid(grid);
}

// Amount line ke end ya start mein ho sakta hai — currency prefix ya 2-decimal hona zaroori
const MONEY_TAIL = /(?:\u20B9|rs\.?|inr|\$)\s*([0-9][0-9,]*(?:\.\d{1,2})?)\s*$|([0-9][0-9,]*\.[0-9]{2})\s*$/i;
const MONEY_HEAD = /^(?:\u20B9|rs\.?|inr|\$)?\s*([0-9][0-9,]*(?:\.\d{1,2})?)\s+(.+)$/i;

/** PDF se nikala text — har line se song + amount. Totals/headers skip. */
export function extractRowsFromPdfText(text: string): ParsedRow[] {
  const out: ParsedRow[] = [];
  const lines = (text || '').split(/\r?\n/).map((l) => l.trim());
  for (const line of lines) {
    if (!line || line.length < 4) continue;
    if (/^(total|sub\s?total|grand\s?total|sum|balance|page\b|statement|period|report)/i.test(line)) continue;
    let song = '';
    let amount: number | null = null;
    const tail = line.match(MONEY_TAIL);
    if (tail && tail.index !== undefined && tail.index > 2) {
      amount = parseAmount(tail[1] ?? tail[2]);
      song = line.slice(0, tail.index);
    } else {
      const head = line.match(MONEY_HEAD);
      if (head) {
        amount = parseAmount(head[1]);
        song = head[2];
      }
    }
    if (amount === null || amount === 0) continue;
    song = song
      .replace(/[.\-\u2013\u2014:|,]+$/g, '')
      .replace(/^\s*\d+[.)]\s*/, '')
      .replace(/^(?:\u20B9|rs\.?|inr|\$)\s*/i, '')
      .trim();
    if (song.length < 2 || !/[a-zA-Z\u0900-\u097F]/.test(song)) continue;
    out.push({ song, amount, streams: 0, include: true });
  }
  return out;
}

// File decode (xlsx/pdf) server-side hota hai — npm packages edge function me
// runtime par resolve hoti hain. Grid/text yahin wapas aakar extraction client
// me hi hota hai, isliye behavior bilkul pehle jaisa hai.
function bytesToBase64(bytes: Uint8Array): string {
  let bin = '';
  const chunk = 8192;
  for (let i = 0; i < bytes.length; i += chunk) {
    const sub = bytes.subarray(i, i + chunk);
    for (let j = 0; j < sub.length; j++) bin += String.fromCharCode(sub[j]);
  }
  return btoa(bin);
}

interface SheetParseResponse {
  ok?: boolean;
  sheetNames?: string[];
  grids?: unknown[][][];
  error?: string;
}

interface PdfParseResponse {
  ok?: boolean;
  text?: string;
  error?: string;
}

/** Excel/CSV file parse — decode server-side, song+amount detection yahin (same as before). */
export async function parseSpreadsheetFile(file: File): Promise<{ rows: ParsedRow[]; note: string }> {
  const dataBase64 = bytesToBase64(new Uint8Array(await file.arrayBuffer()));
  const res = await functions.post<SheetParseResponse>('parse-revenue-file', { kind: 'sheet', dataBase64 });
  if (!res || res.ok !== true || !Array.isArray(res.grids)) {
    throw new Error(res?.error || 'File parse nahi ho payi — dobara try karein.');
  }
  const rowsAll: ParsedRow[] = [];
  let note = '';
  for (const grid of res.grids) {
    const r = extractRowsFromGrid(grid);
    rowsAll.push(...r.rows);
    if (r.rows.length > 0) note = r.note;
  }
  return { rows: rowsAll, note };
}

/** PDF file se text (server-side decode) laakar rows nikalta hai. */
export async function parsePdfFile(file: File): Promise<ParsedRow[]> {
  const dataBase64 = bytesToBase64(new Uint8Array(await file.arrayBuffer()));
  const res = await functions.post<PdfParseResponse>('parse-revenue-file', { kind: 'pdf', dataBase64 });
  if (!res || res.ok !== true || typeof res.text !== 'string') {
    throw new Error(res?.error || 'PDF parse nahi ho payi — dobara try karein.');
  }
  return extractRowsFromPdfText(res.text);
}
