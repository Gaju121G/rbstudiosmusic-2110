import { describe, it, expect } from 'vitest';
import { FESTIVALS, findFestival } from './festival';
import { POSTER_SIZES, drawFestivalPoster, posterFileName, mulberry32, COMPANY_NAME } from './festivalPoster';

// @kliv-spec-derived — from user intent: "jis din jo festival hain uska stylish poster
// image download karneka option do footer company ka name with logo ho" — poster
// hona chahiye: sahi size, festival ke rang, aur non-blank image output
describe('drawFestivalPoster', () => {
  it('status size poster 1080x1920 canvas deta hai (WhatsApp Status ready)', () => {
    const canvas = document.createElement('canvas');
    drawFestivalPoster(canvas, {
      festival: findFestival('Diwali'),
      wishText: 'Happy Diwali!',
      dateLabel: '8 Nov • Diwali',
      size: POSTER_SIZES[0],
      logoImg: null,
    });
    expect(canvas.width).toBe(1080);
    expect(canvas.height).toBe(1920);
  });

  it('square size poster 1080x1080 canvas deta hai', () => {
    const canvas = document.createElement('canvas');
    drawFestivalPoster(canvas, {
      festival: findFestival('Holi'),
      wishText: 'Happy Holi!',
      dateLabel: '4 Mar • Holi',
      size: POSTER_SIZES[1],
      logoImg: null,
    });
    expect(canvas.width).toBe(1080);
    expect(canvas.height).toBe(1080);
  });

  // @kliv-spec-derived — user intent: "poster banner jaisa banao" — banner
  // size 16:9 wide canvas deta hai aur blank nahi hota
  it('banner size poster 1920x1080 canvas deta hai (16:9 banner)', () => {
    const banner = POSTER_SIZES.find((s) => s.key === 'banner')!;
    const canvas = document.createElement('canvas');
    drawFestivalPoster(canvas, {
      festival: findFestival('Diwali'),
      wishText: 'Happy Diwali! Subhkamnayein!',
      dateLabel: '8 Nov • Diwali',
      size: banner,
      logoImg: null,
    });
    expect(canvas.width).toBe(1920);
    expect(canvas.height).toBe(1080);
    const ctx = canvas.getContext('2d')!;
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let painted = 0;
    for (let i = 0; i < data.length; i += 4) {
      if (data[i] !== 0 || data[i + 1] !== 0 || data[i + 2] !== 0) painted++;
    }
    expect(painted).toBeGreaterThan((canvas.width * canvas.height) * 0.5);
  });

  it('poster blank nahi hota — pixels me colour aata hai', () => {
    const canvas = document.createElement('canvas');
    drawFestivalPoster(canvas, {
      festival: findFestival('Diwali'),
      wishText: 'Wishing you joy!',
      dateLabel: 'Diwali',
      size: POSTER_SIZES[0],
      logoImg: null,
    });
    const ctx = canvas.getContext('2d')!;
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let painted = 0;
    for (let i = 0; i < data.length; i += 4) {
      if (data[i] !== 0 || data[i + 1] !== 0 || data[i + 2] !== 0) painted++;
    }
    // background + gradient + text — canvas ka kaafi hissa bhara hona chahiye
    expect(painted).toBeGreaterThan((canvas.width * canvas.height) * 0.5);
  });

  it('dono poster sizes me dono hi canvas par kuch bana hai', () => {
    for (const size of POSTER_SIZES) {
      const canvas = document.createElement('canvas');
      drawFestivalPoster(canvas, {
        festival: FESTIVALS[0],
        wishText: 'test',
        dateLabel: 'test',
        size,
        logoImg: null,
      });
      const ctx = canvas.getContext('2d')!;
      const d = ctx.getImageData(0, 0, canvas.width, 40).data;
      const anyPainted = Array.from(d).some((v) => v !== 0);
      expect(anyPainted).toBe(true);
    }
  });
});

// @kliv-spec-derived — download hone wali file ka naam company + festival se banta hai
describe('posterFileName', () => {
  it('festival label se clean slug banata hai', () => {
    expect(posterFileName('Diwali')).toBe('royal-banjara-diwali-poster.png');
    expect(posterFileName('Ganesh Chaturthi')).toBe('royal-banjara-ganesh-chaturthi-poster.png');
    expect(posterFileName('')).toBe('royal-banjara-festival-poster.png');
  });
});

describe('mulberry32', () => {
  it('deterministic hai — same seed, same sequence', () => {
    const a = mulberry32(42);
    const b = mulberry32(42);
    const seqA = [a(), a(), a()];
    const seqB = [b(), b(), b()];
    expect(seqA).toEqual(seqB);
  });

  it('0..1 ke beech values deta hai', () => {
    const r = mulberry32(7);
    for (let i = 0; i < 50; i++) {
      const v = r();
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
  });
});

// @kliv-spec-derived — "footer company ka name with logo ho" — branding constants
describe('poster branding', () => {
  it('company naam poster engine me set hai', () => {
    expect(COMPANY_NAME).toBe('ROYAL BANJARA STUDIO');
  });
});

// @kliv-spec-derived — user intent: "festival theme poster www.rbstudiosmusic.us.ci dalo"
describe('poster branding', () => {
  it('poster me official website www.rbstudiosmusic.us.ci hi aata hai', async () => {
    const mod = await import('./festivalPoster');
    expect(mod.COMPANY_SITE).toBe('www.rbstudiosmusic.us.ci');
    expect(mod.COMPANY_NAME).toBe('ROYAL BANJARA STUDIO');
  });

  it('website pill poster canvas par sach me draw hota hai (dark pixels footer me)', () => {
    const canvas = document.createElement('canvas');
    drawFestivalPoster(canvas, {
      festival: findFestival('Diwali'),
      wishText: 'Happy Diwali!',
      dateLabel: 'Diwali',
      size: POSTER_SIZES[0],
      logoImg: null,
    });
    const ctx = canvas.getContext('2d')!;
    // footer pill area (last ~150px) me painted pixels hone chahiye
    const d = ctx.getImageData(60, canvas.height - 150, canvas.width - 120, 120).data;
    let painted = 0;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i] !== 0 || d[i + 1] !== 0 || d[i + 2] !== 0) painted++;
    }
    expect(painted).toBeGreaterThan(500);
  });

  it('festival name panel ke peeche dark overlay hai — text har theme par padha ja sake', () => {
    const canvas = document.createElement('canvas');
    drawFestivalPoster(canvas, {
      festival: findFestival('Holi'),
      wishText: 'Rangeelo Holi!',
      dateLabel: 'Holi',
      size: POSTER_SIZES[0],
      logoImg: null,
    });
    const ctx = canvas.getContext('2d')!;
    // nameY ~730 ke aas paas ka center pixel dark glass panel ke andar hona chahiye
    const px = ctx.getImageData(canvas.width / 2, 730, 1, 1).data;
    // glass panel rgba(5,5,16,0.66) + background → R+G+B kaafi low
    expect(px[0] + px[1] + px[2]).toBeLessThan(260);
  });
});
