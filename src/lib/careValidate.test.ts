// @kliv-spec-derived — from user intent: "real call lage" — sirf sahi callable number par call jaye
import { describe, it, expect } from 'vitest';
import { normalizeCallPhone, isValidCallPhone, CARE_PURPOSES } from './careValidate';

describe('normalizeCallPhone', () => {
  it('10-digit Indian mobile ko +91 me badalta hai', () => {
    expect(normalizeCallPhone('9370612297')).toBe('+919370612297');
    expect(normalizeCallPhone('0919370612297')).toBe('+919370612297');
  });

  it('91-prefix (12 digit) bhi +91 E.164 banta hai', () => {
    expect(normalizeCallPhone('919370612297')).toBe('+919370612297');
    expect(normalizeCallPhone('+91 93706 12297')).toBe('+919370612297');
  });

  it('leading 0 waala number theek hota hai', () => {
    expect(normalizeCallPhone('09370612297')).toBe('+919370612297');
  });

  it('galat/adhoora number khali deta hai — call nahi jayegi', () => {
    expect(normalizeCallPhone('12345')).toBe('');
    expect(normalizeCallPhone('')).toBe('');
    expect(normalizeCallPhone('abc')).toBe('');
    expect(normalizeCallPhone(null)).toBe('');
  });
});

describe('isValidCallPhone', () => {
  it('sahi numbers pass, galat fail', () => {
    expect(isValidCallPhone('9370612297')).toBe(true);
    expect(isValidCallPhone('+919370612297')).toBe(true);
    expect(isValidCallPhone('93706122')).toBe(false);
  });
});

describe('CARE_PURPOSES', () => {
  it('revenue aur withdrawal dono options customer care me hain', () => {
    const ids = CARE_PURPOSES.map((p) => p.id);
    expect(ids).toContain('revenue');
    expect(ids).toContain('withdrawal');
  });
});
