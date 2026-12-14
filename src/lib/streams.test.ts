import { describe, it, expect } from 'vitest';
import { sumTrackStreams } from './streams';

// @kliv-spec-derived — from user intent: "certificate option main song total stream
// wrong dikh rahi please fix karo sahi song stream dikhao" — sum tracks ke real
// streams se hi banna chahiye
describe('sumTrackStreams', () => {
  it('tracks ke streams ka sahi sum deta hai — 100 + 250 = 350', () => {
    expect(sumTrackStreams([{ streams: 100 }, { streams: 250 }])).toBe(350);
  });

  it('strings aur numbers dono handle karta hai', () => {
    expect(sumTrackStreams([{ streams: '120' }, { streams: 80 }, { streams: 5 }])).toBe(205);
  });

  it('missing/zero/null streams ko chhod deta hai', () => {
    expect(sumTrackStreams([{ title: 'a' }, { streams: 0 }, { streams: null }, { streams: 42 }])).toBe(42);
  });

  it('empty ya null list par 0 deta hai', () => {
    expect(sumTrackStreams([])).toBe(0);
    expect(sumTrackStreams(null)).toBe(0);
    expect(sumTrackStreams(undefined)).toBe(0);
  });

  it('NaN-ish values ko 0 maanta hai, sum kabhi NaN nahi hota', () => {
    expect(sumTrackStreams([{ streams: NaN }, { streams: 10 }])).toBe(10);
  });
});
