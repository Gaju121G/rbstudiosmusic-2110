import { describe, it, expect } from 'vitest';
import { parseWelcomeAds, speakWelcome, DEFAULT_WELCOME_ADS } from './welcome';

// @kliv-spec-derived — user intent: "login ke baad attractive loading ads dikhe jo admin manage kare"
describe('welcome ads parsing', () => {
  it('admin ke set kiye ads hi dikhate hain', () => {
    const ads = parseWelcomeAds(
      '[{"emoji":"🎤","title":"Upload Karo","subtitle":"150+ platforms par","url":"/dashboard/upload"}]'
    );
    expect(ads).toHaveLength(1);
    expect(ads[0].title).toBe('Upload Karo');
    expect(ads[0].url).toBe('/dashboard/upload');
  });

  it('invalid ya khaali input par default promos aate hain — splash kabhi khaali nahi', () => {
    expect(parseWelcomeAds(null)).toEqual(DEFAULT_WELCOME_ADS);
    expect(parseWelcomeAds('not json')).toEqual(DEFAULT_WELCOME_ADS);
    expect(parseWelcomeAds('[]')).toEqual(DEFAULT_WELCOME_ADS);
    expect(parseWelcomeAds('[{"nope":1}]')).toEqual(DEFAULT_WELCOME_ADS);
  });

  it('sanitize karta hai — emoji lambi ya fields blank ho to safe versions bante hain', () => {
    const ads = parseWelcomeAds('[{"emoji":"🎉🎉🎉🎉🎉","title":"  T  ","subtitle":"","url":"   "}]');
    expect(ads[0].emoji.length).toBeLessThanOrEqual(4);
    expect(ads[0].title).toBe('T');
    expect(ads[0].url).toBeUndefined();
  });
});

// @kliv-spec-derived — user intent: "stylish voice se welcome karna" —
// voice support na ho to crash nahi hona chahiye, bas chup rehna chahiye
describe('speakWelcome voice guard', () => {
  it('bina speechSynthesis ke bhi crash nahi karta', () => {
    const r = speakWelcome('Test Artist', false);
    expect(typeof r).toBe('boolean');
  });
});

// @kliv-spec-derived — user intent: "welcome loading ads page 30sec tak dikhe"
describe('welcome duration', () => {
  it('splash theek 30 second ka hai', async () => {
    const mod = await import('./welcome');
    expect(mod.WELCOME_SHOW_MS).toBe(30000);
  });
});
