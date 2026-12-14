import { describe, it, expect } from 'vitest';
import { pickWelcomeVoice, buildWelcomeScript, parseWelcomeAds } from './welcome';

// @kliv-spec-derived — user intent: "welcome loading ads page … voice clearly
// sunayi de" — sabse saaf (Indian) voice chunni chahiye, aur script mazboot
describe('welcome voice clarity', () => {
  const voices = [
    { lang: 'en-US', name: 'Alex' },
    { lang: 'hi-IN', name: 'Google हिन्दी' },
    { lang: 'en-IN', name: 'Ravi' },
    { lang: 'fr-FR', name: 'Thomas' },
  ];

  it('Hindi-India voice ko sabse pehle priority milti hai', () => {
    expect(pickWelcomeVoice(voices)?.name).toBe('Google हिन्दी');
  });

  it('hi-IN na ho to en-IN chunta hai', () => {
    const v = pickWelcomeVoice(voices.filter((x) => !x.lang!.includes('hi')));
    expect(v?.lang).toBe('en-IN');
  });

  it('khaali voice list par undefined — crash nahi', () => {
    expect(pickWelcomeVoice([])).toBeUndefined();
  });

  it('script me studio ka naam + account type dono aate hain', () => {
    const parts = buildWelcomeScript('Ganesh', true);
    expect(parts.join(' ')).toContain('Royal Banjara Studio');
    expect(parts.join(' ')).toContain('record label');
    expect(parts.join(' ')).toContain('Ganesh');
  });

  it('ads parsing ab bhi kaam karta hai (regression)', () => {
    expect(parseWelcomeAds(null).length).toBeGreaterThan(0);
  });
});
