import { describe, it, expect } from 'vitest';
import { shortName, fmtSize, fmtDur } from './uploadFiles';

// @kliv-spec-derived — from user intent: "jada name wali file bohot space dikh raha hai" —
// lambi file name ko compact dikhana hai, page bada nahi hona chahiye
describe('uploadFiles — lambi file name compact ho jaye', () => {
  it('60-char lambi audio file name 24 chars se chhoti ho jati hai — extension safe', () => {
    const long = 'Banjara Old Dj Song [Part 2]- Rani Talo Music Mix Remastered Final.mp3';
    const out = shortName(long);
    expect(out.length).toBeLessThanOrEqual(25);
    expect(out.endsWith('.mp3')).toBe(true);
    expect(out).toContain('…');
  });

  it('poster ki lambi jpg name bhi truncate hoti hai — extension jpg rehta hai', () => {
    const long = 'Royal Banjara Studio Poster Design Version Final Approved 3000x3000.jpg';
    const out = shortName(long);
    expect(out.length).toBeLessThanOrEqual(25);
    expect(out.endsWith('.jpg')).toBe(true);
  });

  it('chhoti naam jaisi hi wapas aati hai', () => {
    expect(shortName('song.mp3')).toBe('song.mp3');
  });

  it('extension ke bina bhi crash nahi hota', () => {
    expect(typeof shortName('no-extension-but-very-long-file-name-here')).toBe('string');
  });
});

describe('uploadFiles — size aur duration format', () => {
  it('MB format 2 decimal me', () => {
    expect(fmtSize(8.5 * 1024 * 1024)).toBe('8.50 MB');
  });

  it('chhoti file KB me', () => {
    expect(fmtSize(300 * 1024)).toBe('300 KB');
  });

  it('195 seconds → 3:15', () => {
    expect(fmtDur(195)).toBe('3:15');
  });

  it('invalid/0 duration par khaali string', () => {
    expect(fmtDur(0)).toBe('');
    expect(fmtDur(NaN)).toBe('');
  });
});
