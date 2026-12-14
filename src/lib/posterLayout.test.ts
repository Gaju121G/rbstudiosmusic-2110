import { describe, it, expect } from 'vitest';
import { POSTER_SIZES, computePosterLayout, posterFileName } from './festivalPoster';

// @kliv-spec-derived — user intent: "festival Poster all text properly dikhao
// all text properly download ho" — kisi bhi size par wish text footer se
// overlap nahi karega; layout ke paas har element ki apni jagah hai
describe('poster layout — text guarantee', () => {
  it('status size me wish lines kabhi footer me nahi ghusते', () => {
    const size = POSTER_SIZES[0]; // 1080x1920
    for (const wanted of [1, 2, 3, 4, 10]) {
      const L = computePosterLayout(size, wanted);
      const wishEnd = L.wishBlockY + L.maxWishLines * L.wishLineH;
      expect(wishEnd).toBeLessThanOrEqual(L.footerY);
      expect(L.maxWishLines).toBeGreaterThanOrEqual(1);
    }
  });

  it('square size me bhi wish text footer se pehle khatam hota hai', () => {
    const size = POSTER_SIZES[1]; // 1080x1080
    for (const wanted of [1, 3, 8]) {
      const L = computePosterLayout(size, wanted);
      const wishEnd = L.wishBlockY + L.maxWishLines * L.wishLineH;
      expect(wishEnd).toBeLessThanOrEqual(L.footerY);
    }
  });

  it('layout me naam emoji ke neeche aur date naam ke neeche hai (order sahi)', () => {
    for (const size of POSTER_SIZES) {
      const L = computePosterLayout(size, 2);
      expect(L.emojiY - L.emojiR).toBeGreaterThan(L.wishSmallY);
      expect(L.nameY - L.nameH / 2).toBeGreaterThan(L.emojiY + L.emojiR - 10);
      expect(L.dateY).toBeGreaterThan(L.nameY);
      expect(L.wishBlockY).toBeGreaterThan(L.dateY);
    }
  });

  it('poster filename festival label se banta hai', () => {
    expect(posterFileName('Ganesh Chaturthi')).toBe('royal-banjara-ganesh-chaturthi-poster.png');
  });

  // @kliv-spec-derived — user intent: "festival poster banner jaisa banao,
  // text properly dikhao" — banner (16:9) size me bhi saara text footer se
  // pehle khatam hoga aur naam ka font bada banner-style hoga
  it('banner size POSTER_SIZES me 16:9 ratio ke saath hai', () => {
    const b = POSTER_SIZES.find((s) => s.key === 'banner');
    expect(b).toBeTruthy();
    expect(b!.w).toBe(1920);
    expect(b!.h).toBe(1080);
  });

  it('banner size me wish text footer se pehle khatam hota hai + bada name font', () => {
    const b = POSTER_SIZES.find((s) => s.key === 'banner')!;
    for (const wanted of [1, 2, 4, 10]) {
      const L = computePosterLayout(b, wanted);
      const wishEnd = L.wishBlockY + L.maxWishLines * L.wishLineH;
      expect(wishEnd).toBeLessThanOrEqual(L.footerY);
      expect(L.maxWishLines).toBeGreaterThanOrEqual(1);
      expect(L.nameFont).toBeGreaterThanOrEqual(110);
    }
  });

  it('banner size me element order bhi sahi rehta hai', () => {
    const b = POSTER_SIZES.find((s) => s.key === 'banner')!;
    const L = computePosterLayout(b, 2);
    expect(L.emojiY - L.emojiR).toBeGreaterThan(L.wishSmallY);
    expect(L.nameY - L.nameH / 2).toBeGreaterThan(L.emojiY + L.emojiR - 10);
    expect(L.dateY).toBeGreaterThan(L.nameY);
    expect(L.wishBlockY).toBeGreaterThan(L.dateY);
    expect(L.footerY).toBeGreaterThan(L.wishBlockY + L.maxWishLines * L.wishLineH);
  });
});
