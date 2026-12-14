import { describe, it, expect } from 'vitest';
import { POPUP_STYLES, getPopupStyle, type PopupStyleKey } from './popupHelpers';

// @kliv-spec-derived — user intent: "attractive notice popup banao more
// attractive more stylish" — naye premium themes available hone chahiye
describe('popup styles v2', () => {
  it('12 themes hain — 4 naye (aurora, neon, candy, royal) shamil', () => {
    const keys = POPUP_STYLES.map((s) => s.key);
    expect(keys).toContain('aurora');
    expect(keys).toContain('neon');
    expect(keys).toContain('candy');
    expect(keys).toContain('royal');
    expect(POPUP_STYLES.length).toBeGreaterThanOrEqual(12);
  });

  it('har style ka poora preset hai — gradient, ring, cta, border sab set', () => {
    for (const s of POPUP_STYLES) {
      expect(s.grad).toMatch(/^from-/);
      expect(s.ring).toMatch(/^from-/);
      expect(s.cta).toMatch(/^from-/);
      expect(s.border).toMatch(/^border-/);
      expect(s.label.length).toBeGreaterThan(0);
    }
  });

  it('invalid key par default (pehla) style — crash nahi', () => {
    expect(getPopupStyle('nope').key).toBe(POPUP_STYLES[0].key as PopupStyleKey);
    expect(getPopupStyle('neon').label.toLowerCase()).toContain('neon');
  });
});
