import { describe, it, expect } from 'vitest';
import { buildUpiLink, STUDIO_UPI_ID, STUDIO_UPI_NAME } from './upi';

// @kliv-spec-derived — user intent: "takedown request ke baad automatic ₹200 UPI app open ho 9370612297@ybl par"
describe('buildUpiLink', () => {
  it('200 rupaye ka takedown link sahi UPI id, amount aur note deta hai', () => {
    const link = buildUpiLink(200, 'Takedown Payment - Kesariya');
    expect(link.startsWith('upi://pay?')).toBe(true);
    expect(link).toContain('pa=' + STUDIO_UPI_ID);
    expect(link).toContain('am=200');
    expect(link).toContain('cu=INR');
    expect(link).toContain(encodeURIComponent(STUDIO_UPI_NAME));
  });

  // @kliv-spec-derived — user intent: "OAC request par automatic ₹600 payment ka UPI app khule"
  it('600 rupaye ka OAC link deta hai', () => {
    expect(buildUpiLink(600, 'OAC Request')).toContain('am=600');
  });

  it('note me space encode ho jaata hai', () => {
    expect(buildUpiLink(200, 'Song Takedown Payment')).not.toContain(' ');
  });

  it('negative ya zero amount 0 ho jaata hai', () => {
    expect(buildUpiLink(-5, 'test')).toContain('am=0');
  });
});
