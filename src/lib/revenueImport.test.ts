import { describe, it, expect } from 'vitest';
import {
  parseAmount,
  splitShare,
  normalizeSongName,
  extractRowsFromGrid,
  parseRowsFromText,
  extractRowsFromPdfText,
  computeImportBuckets,
} from './revenueImport';

// @kliv-spec-derived — user intent: "auto block hata do, sirf calculation
// sahi se dikhao 30% 70%" — auto-block REMOVED: same song dobara import par
// amount ADD hota hai, koi block nahi. Preview me 100% / 70% / 30% sahi dikhe.
describe('import buckets — sahi 70/30 totals (matched / unmatched alag)', () => {
  it('mixed file: import ₹100 => artist exactly ₹70, studio ₹30, unmatched alag', () => {
    const b = computeImportBuckets([
      { amount: 100, artistShare: 70, streams: 6000, status: 'matched' },
      { amount: 50, artistShare: 35, status: 'duplicate' },
      { amount: 27.16, status: 'unmatched' },
    ]);
    expect(b.newGross).toBe(100);
    expect(b.newArtist).toBe(70);
    expect(b.newStudio).toBe(30);
    expect(b.newCount).toBe(1);
    expect(b.dupGross).toBe(50);
    expect(b.dupCount).toBe(1);
    expect(b.unmatchedGross).toBe(27.16);
    expect(b.unmatchedCount).toBe(1);
    expect(b.fileGross).toBe(177.16); // 100 + 50 + 27.16
    expect(b.playsCount).toBe(1);
  });

  it('user ke jaisa case: file me ₹177.16 total par sirf ₹3.46 naya — artist card ₹2.42, 100% card ₹3.46', () => {
    const b = computeImportBuckets([
      { amount: 3.46, artistShare: 2.42, streams: 6000, status: 'matched' },
      { amount: 173.7, artistShare: 121.59, status: 'duplicate' },
    ]);
    expect(b.newGross).toBe(3.46);
    expect(b.newArtist).toBe(2.42);
    expect(b.dupGross).toBe(173.7);
    expect(b.fileGross).toBe(177.16);
  });

  it('sab matched rows import hoti hain — koi block nahi (auto-block removed)', () => {
    const b = computeImportBuckets([
      { amount: 12000, artistShare: 8400, status: 'matched' },
      { amount: 500, artistShare: 350, status: 'matched' },
    ]);
    expect(b.newGross).toBe(12500);
    expect(b.newCount).toBe(2);
    expect(b.dupGross).toBe(0);
    expect(b.dupCount).toBe(0);
    expect(b.fileGross).toBe(12500);
  });

  it('artistShare missing ho to bhi 70% khud calculate hota hai', () => {
    const b = computeImportBuckets([{ amount: 10, status: 'matched', streams: 0 }]);
    expect(b.newArtist).toBe(7);
    expect(b.newStudio).toBe(3);
    expect(b.playsCount).toBe(0);
  });

  it('empty file — sab zeros', () => {
    const b = computeImportBuckets([]);
    expect(b).toEqual({
      newGross: 0, newArtist: 0, newStudio: 0, newCount: 0,
      dupGross: 0, dupCount: 0, unmatchedGross: 0, unmatchedCount: 0,
      fileGross: 0, playsCount: 0,
    });
  });
});

// @kliv-spec-derived — user intent: "artist ka 60% hain use 70% karna" — artist ko exactly 70% mile
describe('revenue split (70% artist / 30% studio)', () => {
  it('gives the artist exactly 70% of a round gross', () => {
    expect(splitShare(1500)).toEqual({ artist: 1050, studio: 450 });
  });

  it('splits 100 exactly into 70/30', () => {
    expect(splitShare(100)).toEqual({ artist: 70, studio: 30 });
  });

  it('rounds to 2 decimals and keeps artist + studio = gross', () => {
    const s = splitShare(33.33);
    expect(s.artist).toBe(23.33);
    expect(Number((s.artist + s.studio).toFixed(2))).toBe(33.33);
  });
});

// @kliv-spec-derived — user intent: file mein song name + amount ho to automatic data fetch ho
describe('amount parsing', () => {
  it('parses rupee amounts with commas', () => {
    expect(parseAmount('\u20B91,234.56')).toBe(1234.56);
  });
  it('parses plain numbers', () => {
    expect(parseAmount(1500)).toBe(1500);
  });
  it('parses Rs prefix', () => {
    expect(parseAmount('Rs. 900')).toBe(900);
  });
  it('rejects words', () => {
    expect(parseAmount('Tere Bin')).toBeNull();
  });
});

describe('song name normalization', () => {
  it('ignores case, spacing and bracketed extras', () => {
    expect(normalizeSongName('  Tere   BIN (Remix) ')).toBe('tere bin');
  });
  it('keeps hindi letters intact', () => {
    expect(normalizeSongName('\u0924\u0947\u0930\u0947 \u092C\u093F\u0928')).toBe('\u0924\u0947\u0930\u0947 \u092C\u093F\u0928');
  });
});

describe('grid extraction (excel/csv)', () => {
  it('detects song + revenue header columns and reads rows below', () => {
    const grid = [
      ['Spotify Statement', '', ''],
      ['Song Title', 'Streams', 'Revenue (INR)'],
      ['Tere Bin', 1000, '1,500.50'],
      ['Kesariya', 500, 900],
      ['', '', ''],
    ];
    const { rows } = extractRowsFromGrid(grid);
    expect(rows.length).toBe(2);
    expect(rows[0]).toMatchObject({ song: 'Tere Bin', amount: 1500.5, streams: 1000 });
    expect(rows[1]).toMatchObject({ song: 'Kesariya', amount: 900 });
  });

  it('falls back to first-text + money cell when no header exists', () => {
    const grid = [['Tere Bin', '', '2450.75'], ['nothing useful here'], ['2026', '300.00']];
    const { rows } = extractRowsFromGrid(grid);
    expect(rows.length).toBe(1);
    expect(rows[0].song).toBe('Tere Bin');
    expect(rows[0].amount).toBe(2450.75);
  });
});

// @kliv-spec-derived — user intent: "jo excel file upload ki thi, usi song ka
// SAARA data (same file fetch details) revenue PDF me dikhao"
describe('excel raw details capture (saare columns)', () => {
  it('har row ke saare header columns capture hote hain — ISRC/UPC/country bhi', () => {
    const grid = [
      ['Song Title', 'ISRC', 'Country', 'Streams', 'Revenue (INR)'],
      ['Tere Bin', 'IN1234000012', 'IN', 1000, '1,500.50'],
      ['Kesariya', 'IN1234000013', 'US', 500, 900],
    ];
    const { rows } = extractRowsFromGrid(grid);
    expect(rows[0].raw).toMatchObject({
      'Song Title': 'Tere Bin',
      ISRC: 'IN1234000012',
      Country: 'IN',
      Streams: '1000',
      'Revenue (INR)': '1,500.50',
    });
    expect(rows[1].raw?.ISRC).toBe('IN1234000013');
    expect(rows[1].raw?.Country).toBe('US');
  });

  it('headerless fallback me positional Column N keys ke saath saari values aati hain', () => {
    const { rows } = extractRowsFromGrid([['Tere Bin', '', '2450.75']]);
    expect(rows[0].raw).toMatchObject({ 'Column 1': 'Tere Bin', 'Column 2': '2450.75' });
  });

  it('khali cells raw me nahi aate', () => {
    const grid = [['Song', 'Extra', 'Royalty'], ['Song A', '', 10]];
    const { rows } = extractRowsFromGrid(grid);
    expect(rows[0].raw && 'Extra' in rows[0].raw).toBe(false);
    expect(rows[0].raw?.Song).toBe('Song A');
  });
});

describe('pasted text parsing', () => {
  it('parses comma and tab separated lines', () => {
    const { rows } = parseRowsFromText('Tere Bin, 1500\nKesariya\t2000.50\nthis line is bad');
    expect(rows.length).toBe(2);
    expect(rows[0].amount).toBe(1500);
    expect(rows[1].amount).toBe(2000.5);
  });
});

describe('pdf text extraction', () => {
  it('extracts song + trailing amount and skips totals', () => {
    const rows = extractRowsFromPdfText(
      'Spotify Statement Aug 2026\nTere Bin Mastaru \u20B91,500.00\nKesariya 2450.75\nTotal \u20B93,950.75\n1. First Song 500.00'
    );
    expect(rows.length).toBe(3);
    expect(rows[0]).toMatchObject({ song: 'Tere Bin Mastaru', amount: 1500 });
    expect(rows[2]).toMatchObject({ song: 'First Song', amount: 500 });
  });

  it('handles amount at line start', () => {
    const rows = extractRowsFromPdfText('\u20B9820.10 Sajni Re');
    expect(rows.length).toBe(1);
    expect(rows[0]).toMatchObject({ song: 'Sajni Re', amount: 820.1 });
  });
});

// @kliv-spec-derived — user intent: "plays/views column ko royalty mat samjho — real royalty dikhao"
describe('plays vs royalty column detection', () => {
  it('treats a Total Plays column as plays, not royalty', () => {
    const grid = [['Song Name', 'Total Plays', 'Total Revenue'], ['Kesariya', 50000, 1234.5], ['Tere Bin', 1200, 99]];
    const { rows } = extractRowsFromGrid(grid);
    expect(rows[0]).toMatchObject({ song: 'Kesariya', amount: 1234.5, streams: 50000 });
    expect(rows[1]).toMatchObject({ song: 'Tere Bin', amount: 99, streams: 1200 });
  });

  it('Views column is plays even when a royalty column also exists', () => {
    const { rows } = extractRowsFromGrid([['Track', 'Views', 'Royalty'], ['Song A', 999, 50]]);
    expect(rows[0]).toMatchObject({ song: 'Song A', amount: 50, streams: 999 });
  });

  it('headerless rows: last number column is royalty, earlier number is plays', () => {
    const { rows } = extractRowsFromGrid([['Kesariya', 50000, 1234.5]]);
    expect(rows[0]).toMatchObject({ song: 'Kesariya', amount: 1234.5, streams: 50000 });
  });

  // @kliv-spec-derived — user intent: "song ka total play view REAL dikhao — royalty se ulat mat karo"
  it('headerless: decimal paisa royalty hai, bada integer plays — chahe paisa pehle column me ho', () => {
    const { rows } = extractRowsFromGrid([['Lakhero Ghagra', 82.25, 996340]]);
    expect(rows[0]).toMatchObject({ song: 'Lakhero Ghagra', amount: 82.25, streams: 996340 });
  });

  it('pasted text: song, plays, royalty order bhi sahi parse hota hai', () => {
    const { rows } = parseRowsFromText('Lakhero Ghagra, 996340, 82.25');
    expect(rows[0]).toMatchObject({ amount: 82.25, streams: 996340 });
  });
});
