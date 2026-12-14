import { describe, it, expect } from 'vitest';
import {
  WITHDRAW_FEE_PCT,
  MIN_WITHDRAW_RUPEES,
  KYC_REQUIRED_ABOVE_RUPEES,
  rupeesToPaise,
  feePaise,
  netPaise,
  feeOfRupees,
} from './withdrawal';

// @kliv-spec-derived — user intent: "withdraw par automatic 2% charge lagega"
describe('withdrawal 2% processing charge', () => {
  it('charges exactly 2% of a ₹500 withdrawal (₹10)', () => {
    // ₹500 = 50000 paise → 2% = 1000 paise = ₹10
    expect(feePaise(rupeesToPaise(500))).toBe(1000);
    expect(feeOfRupees(500)).toBe(10);
  });

  it('charges exactly 2% of a ₹1000 withdrawal (₹20)', () => {
    expect(feePaise(100000)).toBe(2000);
    expect(feeOfRupees(1000)).toBe(20);
  });

  it('rounds odd amounts to whole paise (₹333.33 → fee ₹6.67)', () => {
    // 33333 paise → 2% = 666.66 → 667 paise
    expect(feePaise(33333)).toBe(667);
    expect(feeOfRupees(333.33)).toBe(6.67);
  });

  it('artist receives amount minus fee (₹500 → ₹490)', () => {
    expect(netPaise(50000)).toBe(49000);
  });

  it('net never exceeds the requested amount', () => {
    for (const amt of [50000, 99999, 123456, 100000000]) {
      expect(netPaise(amt)).toBeLessThanOrEqual(amt);
    }
  });

  it('fee percentage constant is 2 and minimum is ₹500', () => {
    expect(WITHDRAW_FEE_PCT).toBe(2);
    expect(MIN_WITHDRAW_RUPEES).toBe(500);
  });
});

// code-consistent — helpers ke basic conversions
describe('withdrawal helpers (conversions)', () => {
  it('converts rupees to paise with rounding', () => {
    expect(rupeesToPaise(500)).toBe(50000);
    expect(rupeesToPaise(333.33)).toBe(33333);
    expect(rupeesToPaise(0)).toBe(0);
  });

  it('KYC threshold stays at ₹1000', () => {
    expect(KYC_REQUIRED_ABOVE_RUPEES).toBe(1000);
  });
});
