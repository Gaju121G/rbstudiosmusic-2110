import { describe, expect, it } from 'vitest';
import { buildQuickReason, QUICK_REJECT_REASONS } from './rejectReasons';

describe('QUICK_REJECT_REASONS', () => {
  it('poster size wala option maujood hai (user ne specifically manga)', () => {
    const poster = QUICK_REJECT_REASONS.find((r) => r.id === 'poster-size');
    expect(poster).toBeTruthy();
    expect(poster!.reason).toContain('3000');
  });

  it('sab options ke unique ids + non-empty labels hain', () => {
    const ids = QUICK_REJECT_REASONS.map((r) => r.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const r of QUICK_REJECT_REASONS) {
      expect(r.label.trim().length).toBeGreaterThan(2);
      expect(r.reason.trim().length).toBeGreaterThan(5);
      expect(r.fix.trim().length).toBeGreaterThan(3);
    }
  });

  it('reason short hai taaki SMS/WhatsApp par poora point aa jaye', () => {
    for (const r of QUICK_REJECT_REASONS) {
      expect(r.reason.length).toBeLessThanOrEqual(140);
    }
  });

  it('buildQuickReason me wajah + fix dono aate hain', () => {
    const full = buildQuickReason(QUICK_REJECT_REASONS[0]);
    expect(full).toContain(QUICK_REJECT_REASONS[0].reason);
    expect(full).toContain('Fix:');
  });
});
