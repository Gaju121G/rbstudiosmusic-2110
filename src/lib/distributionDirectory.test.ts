import { describe, it, expect } from 'vitest';
import { FREE_PORTALS, API_PROVIDERS, API_DIRECTORY_TRUTH } from './distributionDirectory';

// @kliv-spec-derived — user intent: "distribution api ... all platform ki list do jise pata chale kon key deta link ke sath"
describe('distribution directory — kis ki API key milti hai', () => {
  it('har entry me https link hai', () => {
    for (const e of [...FREE_PORTALS, ...API_PROVIDERS]) {
      expect(e.url.startsWith('https://')).toBe(true);
    }
  });

  it('free portals se API key nahi milti — sach saaf likha hai', () => {
    for (const p of FREE_PORTALS) {
      expect(p.kind).toBe('free-portal');
      expect(p.price).toContain('₹0');
      expect(p.apiKey.toLowerCase()).toContain('nahi');
    }
  });

  it('API providers ki list me LabelGrid aur ToneGrid hain — jinki keys milti hain', () => {
    const names = API_PROVIDERS.map((p) => p.name);
    expect(names).toContain('LabelGrid');
    expect(names).toContain('ToneGrid');
    for (const p of API_PROVIDERS) {
      expect(p.apiKey.length).toBeGreaterThan(3);
    }
  });

  it('seedha sach wali line exist karti hai (koi free API ka jhooth nahi)', () => {
    expect(API_DIRECTORY_TRUTH.toLowerCase()).toContain('free');
    expect(API_DIRECTORY_TRUTH).toContain('API');
  });
});
