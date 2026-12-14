import { describe, it, expect } from 'vitest';
import {
  POPUP_STYLES, getPopupStyle, popupTargetsUser, popupIsLive,
  isPopupDismissed, dismissPopup, POPUP_EMOJIS,
} from './popupHelpers';

// @kliv-spec-derived — user intent: "admin popup jo artist label ke dashboard main dikhe"
describe('popup targeting', () => {
  it("'all' target har kisi ko dikhta hai", () => {
    expect(popupTargetsUser('all', 'artist')).toBe(true);
    expect(popupTargetsUser('all', 'label')).toBe(true);
  });

  it("'artist' target sirf artist ko, 'label' sirf label ko", () => {
    expect(popupTargetsUser('artist', 'artist')).toBe(true);
    expect(popupTargetsUser('artist', 'label')).toBe(false);
    expect(popupTargetsUser('label', 'label')).toBe(true);
    expect(popupTargetsUser('label', 'artist')).toBe(false);
  });
});

// @kliv-spec-derived — "admin popup create close kar sake" — band/expired popup kabhi nahi dikhe
describe('popupIsLive', () => {
  it('active=1 aur no expiry par live', () => {
    expect(popupIsLive({ active: 1 })).toBe(true);
  });
  it('active=0 par band', () => {
    expect(popupIsLive({ active: 0 })).toBe(false);
  });
  it('expiry beet chuki par band', () => {
    expect(popupIsLive({ active: 1, expires_at: Date.now() - 1000 }, Date.now())).toBe(false);
  });
  it('expiry aane wali par live', () => {
    expect(popupIsLive({ active: 1, expires_at: Date.now() + 3600_000 }, Date.now())).toBe(true);
  });
});

// @kliv-spec-derived — "artist label ko close popup karne ka option" — close ke baad
// dobara nahi dikhe, par admin re-show (show_counter badhne) par wapas dikhe
describe('dismiss tracking', () => {
  const make = () => {
    const store: Record<string, string> = {};
    return {
      getItem: (k: string) => store[k] ?? null,
      setItem: (k: string, v: string) => { store[k] = v; },
    };
  };

  it('close karne ke baad dismissed, naye show_counter par wapas', () => {
    const s = make();
    expect(isPopupDismissed(7, 1, s)).toBe(false);
    dismissPopup(7, 1, s);
    expect(isPopupDismissed(7, 1, s)).toBe(true);
    // admin ne "sabko phir se dikhao" — counter badla
    expect(isPopupDismissed(7, 2, s)).toBe(false);
  });

  it('storage private-mode fail par crash nahi', () => {
    const bad = {
      getItem: () => { throw new Error('denied'); },
      setItem: () => { throw new Error('denied'); },
    };
    expect(isPopupDismissed(1, 1, bad)).toBe(false);
    expect(() => dismissPopup(1, 1, bad)).not.toThrow();
  });
});

describe('style presets', () => {
  it('12 stylish styles hain aur default purple hai', () => {
    expect(POPUP_STYLES).toHaveLength(12);
    expect(getPopupStyle('nope').key).toBe('purple');
    expect(getPopupStyle('gold').key).toBe('gold');
  });
  it('emoji choices non-empty hain', () => {
    expect(POPUP_EMOJIS.length).toBeGreaterThan(8);
  });
});
