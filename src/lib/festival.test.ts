import { describe, it, expect } from 'vitest';
import { FESTIVALS, findFestival, hexToRgba, getFestivalForDate, festivalDateLabel, DAILY_THEMES, getFestivalOrDailyTheme, saveCustomFestivalLocal, CUSTOM_FESTIVAL_KEY } from './festival';

// @kliv-spec-derived — from user intent: "festival design alag alag ho" + "festival theme aur add karo" +
// "festival theme add karo all days calendar" — har festival option ka apna alag colour set
// hona chahiye, aur calendar ke saare dino covered hon
describe('FESTIVALS catalog', () => {
  it('has at least 103 festival options', () => {
    expect(FESTIVALS.length).toBeGreaterThanOrEqual(103);
  });

  // @kliv-spec-derived — user intent: "world pharmacist day festival theme bhi add karna"
  it('includes World Pharmacist Day on 25 September with its own palette', () => {
    const pharma = FESTIVALS.find((f) => f.key === 'worldpharmacistday');
    expect(pharma).toBeDefined();
    expect(pharma?.label).toBe('World Pharmacist Day');
    expect(pharma?.date).toEqual({ m: 9, d: 25, days: 1 });
    expect(pharma?.colors.length).toBe(3);
  });

  it('includes the newly added festival themes', () => {
    const keys = FESTIVALS.map((f) => f.key);
    for (const k of ['dussehra', 'nagpanchami', 'kumbh', 'sawan', 'lunarnewyear', 'thanksgiving', 'mothersday', 'yogaday', 'earthday', 'bihu', 'puthandu', 'valmiki', 'govardhan', 'devdeepawali', 'akshayatritiya', 'gurupurnima', 'ramadan', 'ahoiashtami']) {
      expect(keys).toContain(k);
    }
  });

  // @kliv-spec-derived — user intent: "festival theme add karo festival theme option upgrade karo"
  it('includes the v3 upgrade festival additions (naye festivals + national days)', () => {
    const keys = FESTIVALS.map((f) => f.key);
    for (const k of ['hartalika', 'kojagiri', 'tulsi', 'gitajayanti', 'kargil', 'armyday', 'navyday', 'jazzday', 'boishakh', 'votersday', 'rajasthandiwas', 'bihardiwas']) {
      expect(keys).toContain(k);
    }
    expect(FESTIVALS.length).toBeGreaterThanOrEqual(143);
  });

  // @kliv-spec-derived — user intent: "festival theme more add karo upgrade karo new option ke sath"
  it('includes the v4 upgrade festival additions (aur naye festivals + national days)', () => {
    const keys = FESTIVALS.map((f) => f.key);
    for (const k of [
      'savitribai', 'netaji', 'shabebarat', 'holikadahan', 'chaitranavratri', 'parshuram', 'rabindra',
      'bakrid', 'kabir', 'muharram', 'ashadhi', 'miladunnabi', 'bhagatsingh', 'mahanavami', 'unityday',
      'ayurvedaday', 'constitutionday', 'flagday', 'mathday', 'kisandiwas'
    ]) {
      expect(keys).toContain(k);
    }
  });

  // @kliv-spec-derived — user intent: "festival theme add karo all days celender" —
  // saal bhar ke world/national days calendar me hone chahiye
  it('includes the all-days calendar additions (world + national days)', () => {
    const keys = FESTIVALS.map((f) => f.key);
    for (const k of [
      'youthday', 'radioday', 'shivajijayanti', 'scienceday', 'wildlifeday', 'poetryday', 'waterday',
      'theatreday', 'maritimeday', 'healthday', 'heritageday', 'danceday', 'phalkejayanti', 'maharashtraday',
      'techday', 'envday', 'oceansday', 'vatapurnima', 'doctorsday', 'emojiday', 'friendshipday', 'photoday',
      'sportsday', 'literacyday', 'engineersday', 'peaceday', 'anantchaturdashi', 'tourismday', 'airforceday',
      'foodday', 'unday', 'educationday', 'tvday', 'aidsday', 'humanrightsday', 'energyday'
    ]) {
      expect(keys).toContain(k);
    }
  });

  it('every festival has a unique key and label', () => {
    const keys = FESTIVALS.map((f) => f.key);
    const labels = FESTIVALS.map((f) => f.label);
    expect(new Set(keys).size).toBe(FESTIVALS.length);
    expect(new Set(labels).size).toBe(FESTIVALS.length);
  });

  it('every festival has 3 valid hex colours, emoji and design elements', () => {
    for (const f of FESTIVALS) {
      expect(f.colors.length).toBe(3);
      for (const c of f.colors) expect(c).toMatch(/^#[0-9a-f]{6}$/i);
      expect(f.emoji.length).toBeGreaterThan(0);
      expect(f.sparks.length).toBeGreaterThan(0);
      expect(f.confetti.length).toBeGreaterThan(0);
      expect(f.accent).toMatch(/^#[0-9a-f]{6}$/i);
    }
  });

  it('different festivals get genuinely different colour palettes', () => {
    const palettes = new Set(FESTIVALS.map((f) => f.colors.join('|')));
    // alag alag design — sab ka palette ek jaisa nahi hona chahiye
    expect(palettes.size).toBe(FESTIVALS.length);
  });
});

// @kliv-spec-derived — saved festival naam se sahi theme milna chahiye
describe('findFestival', () => {
  it('finds by exact label', () => {
    expect(findFestival('Diwali').key).toBe('diwali');
    expect(findFestival('Eid Mubarak').key).toBe('eid');
  });

  it('finds by partial / loose name (case-insensitive)', () => {
    expect(findFestival('eid').key).toBe('eid');
    expect(findFestival('New Year').key).toBe('newyear');
  });

  it('falls back to a safe default theme for unknown names', () => {
    expect(findFestival('Random Utsav').key).toBe('celebration');
    expect(findFestival('').key).toBe('celebration');
  });
});

// @kliv-spec-derived — user intent: "festival theme new option ke sath" — admin ka
// apna custom theme (naam, emoji, rang) bhi saved naam se milna chahiye
describe('custom festival theme', () => {
  it('saved custom theme ko exact naam se milta hai, gallery wale se nahi gholta', () => {
    saveCustomFestivalLocal({ label: 'Studio Anniversary', emoji: '🎂', colors: ['#0f766e', '#22d3ee', '#fde047'] });
    const t = findFestival('Studio Anniversary');
    expect(t.key).toBe('custom');
    expect(t.label).toBe('Studio Anniversary');
    expect(t.emoji).toBe('🎂');
    expect(t.colors.length).toBe(3);
    localStorage.removeItem(CUSTOM_FESTIVAL_KEY);
  });

  it('custom hatane ke baad unknown naam wapas safe default deta hai', () => {
    saveCustomFestivalLocal({ label: 'Ek Aur Utsav', emoji: '🎈', colors: ['#111827', '#374151', '#9ca3af'] });
    localStorage.removeItem(CUSTOM_FESTIVAL_KEY);
    expect(findFestival('Ek Aur Utsav').key).toBe('celebration');
  });
});

describe('hexToRgba', () => {
  it('converts hex + alpha to rgba', () => {
    expect(hexToRgba('#db2777', 0.5)).toBe('rgba(219, 39, 119, 0.5)');
    expect(hexToRgba('#ffffff', 0.1)).toBe('rgba(255, 255, 255, 0.1)');
  });

  it('expands short hex and clamps alpha', () => {
    expect(hexToRgba('#fff', 1.5)).toBe('rgba(255, 255, 255, 1)');
    expect(hexToRgba('#f00', -0.2)).toBe('rgba(255, 0, 0, 0)');
  });
});

// @kliv-spec-derived — user intent: "jitne calendar jaati festival day all add karo
// aur automatic jis din ho wo automatic festival change ho" — aaj ki date se
// sahi festival auto-select hona chahiye (multi-day windows ke saath)
describe('getFestivalForDate (auto calendar)', () => {
  it('Diwali ke din Diwali milta hai (8 Nov 2026)', () => {
    expect(getFestivalForDate(new Date(2026, 10, 8))?.key).toBe('diwali');
  });

  it('multi-day window me pura festival chalta hai — Navratri 9 din (11-19 Oct 2026)', () => {
    expect(getFestivalForDate(new Date(2026, 9, 11))?.key).toBe('navratri');
    expect(getFestivalForDate(new Date(2026, 9, 15))?.key).toBe('navratri');
    expect(getFestivalForDate(new Date(2026, 9, 19))?.key).toBe('navratri');
    expect(getFestivalForDate(new Date(2026, 9, 20))?.key).not.toBe('navratri'); // 20th = Dussehra
  });

  it('fixed-date festivals apne din milte hain', () => {
    expect(getFestivalForDate(new Date(2026, 9, 2))?.key).toBe('gandhi'); // 2 Oct
    expect(getFestivalForDate(new Date(2026, 1, 14))?.key).toBe('valentine'); // 14 Feb
    expect(getFestivalForDate(new Date(2026, 11, 25))?.key).toBe('christmas'); // 25 Dec
    expect(getFestivalForDate(new Date(2026, 0, 26))?.key).toBe('republic'); // 26 Jan
  });

  it('jis din koi festival nahi, wahan null milta hai', () => {
    // 10 Sep 2026 — koi festival window nahi (24 Sep ab Anant Chaturdashi hai, 30 Sep Podcast Day)
    expect(getFestivalForDate(new Date(2026, 8, 10))).toBeNull();
  });

  it('saare festivals me se sabke paas date ho (kumbh/sawan jaise rare wale chhod ke)', () => {
    const dated = FESTIVALS.filter((f) => f.date);
    expect(dated.length).toBeGreaterThanOrEqual(95);
  });
});

// @kliv-spec-derived — user intent: "festival theme add karo all days celender" — bina-festival
// dino par bhi weekday music theme milna chahiye (Har Din Theme)
describe('getFestivalOrDailyTheme (all days calendar)', () => {
  it('festival wale din festival hi jeet-ta hai — 8 Nov 2026 Diwali', () => {
    expect(getFestivalOrDailyTheme(new Date(2026, 10, 8)).key).toBe('diwali');
  });

  it('non-festival din par weekday theme milta hai — 10 Sep 2026 Thursday', () => {
    expect(getFestivalOrDailyTheme(new Date(2026, 8, 10)).key).toBe('throwbackthursday');
  });

  it('har weekday ka apna theme hai — 7 din, 7 alag keys', () => {
    expect(DAILY_THEMES.length).toBe(7);
    expect(new Set(DAILY_THEMES.map((t) => t.key)).size).toBe(7);
    // index = getDay() (0 = Sunday) — 6 Oct 2026 (Tue) → Track Tuesday;
    // 3 Oct 2026 (Sat) → Saturday Beats; 25 Oct 2026 (Sun) → Sunday Soul
    expect(getFestivalOrDailyTheme(new Date(2026, 9, 6)).key).toBe('tracktuesday');
    expect(getFestivalOrDailyTheme(new Date(2026, 9, 3)).key).toBe('saturdaybeats');
    expect(getFestivalOrDailyTheme(new Date(2026, 9, 25)).key).toBe('sundaysoul');
  });

  it('daily themes bhi FestivalTheme shape me hain — colours, emoji, sparks', () => {
    for (const t of DAILY_THEMES) {
      expect(t.colors.length).toBe(3);
      for (const c of t.colors) expect(c).toMatch(/^#[0-9a-f]{6}$/i);
      expect(t.emoji.length).toBeGreaterThan(0);
      expect(t.sparks.length).toBeGreaterThan(0);
      expect(t.label.length).toBeGreaterThan(0);
    }
  });
});

describe('festivalDateLabel', () => {
  it('date wale festivals ka chhota label deta hai', () => {
    const diwali = FESTIVALS.find((f) => f.key === 'diwali')!;
    expect(festivalDateLabel(diwali)).toBe('8 Nov+4d');
    const gandhi = FESTIVALS.find((f) => f.key === 'gandhi')!;
    expect(festivalDateLabel(gandhi)).toBe('2 Oct');
  });

  it('date ke bina festivals Manual dikhta hai', () => {
    const kumbh = FESTIVALS.find((f) => f.key === 'kumbh')!;
    expect(festivalDateLabel(kumbh)).toBe('Manual');
  });
});
