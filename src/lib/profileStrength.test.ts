import { describe, it, expect } from 'vitest';
import { profileStrength } from './profileStrength';

// @kliv-spec-derived — user intent: "artist/label dashboard upgrade — profile
// kitna complete hai wo REAL profile data se dikhao, fake nahi"
describe('profileStrength', () => {
  it('complete profile par 100% deta hai', () => {
    const r = profileStrength({
      display_name: 'Gajanan',
      phone: '9370612297',
      profile_image: '/content/x.jpg',
      genre: 'Bollywood',
      bio: 'Independent singer from Maharashtra',
    });
    expect(r.pct).toBe(100);
    expect(r.missing).toEqual([]);
  });

  it('khaali profile par 0% aur saare 5 items missing', () => {
    const r = profileStrength(null);
    expect(r.pct).toBe(0);
    expect(r.missing).toHaveLength(5);
    expect(r.done).toBe(0);
  });

  it('10 digit se chhota phone number complete nahi maana jaata', () => {
    const r = profileStrength({ display_name: 'A', phone: '12345' });
    expect(r.checks.find((c) => c.label === 'Phone number')?.ok).toBe(false);
  });

  it('label ke liye label_name se naam check hota hai', () => {
    const r = profileStrength({ label_name: 'RB Records' }, 'label');
    expect(r.checks.find((c) => c.label === 'Naam')?.ok).toBe(true);
  });

  it('KYC check ab profile strength ka hissa nahi (system removed)', () => {
    const r = profileStrength({ kyc_status: 'approved' });
    expect(r.checks.some((c) => c.label === 'KYC verified')).toBe(false);
  });

  it('teen items complete par 60%', () => {
    const r = profileStrength({ display_name: 'X', phone: '9999999999', profile_image: 'p' });
    expect(r.pct).toBe(60);
  });
});
