import { describe, it, expect } from 'vitest';
import {
  FESTIVAL_SEED, festivalsStartingOn, nextFestivalFrom, istToday,
  buildSmsText, buildWhatsappText, buildEmailSubject, buildEmailHtml, waLink, callmebotUrl,
} from './festivalGreetings';

const diwali = FESTIVAL_SEED.find((f) => f.k === 'diwali')!;
const gandhi = FESTIVAL_SEED.find((f) => f.k === 'gandhi')!;

describe('festivalGreetings — date engine', () => {
  // @kliv-spec-derived — user intent: "jis din festival hoga us din message jaye" —
  // engine ko bade festivals ki dates pehle se pata honi chahiye
  it('2 October ko Gandhi Jayanti detect karta hai', () => {
    const fests = festivalsStartingOn(10, 2);
    expect(fests.some((f) => f.n === 'Gandhi Jayanti')).toBe(true);
  });

  it('8 November ko Diwali start hota hai', () => {
    expect(festivalsStartingOn(11, 8).some((f) => f.k === 'diwali')).toBe(true);
  });

  it('26 January ko Republic Day detect karta hai', () => {
    expect(festivalsStartingOn(1, 26).some((f) => f.k === 'republic')).toBe(true);
  });

  it('ek din me multiple festivals ho sakte hain (14 April)', () => {
    expect(festivalsStartingOn(4, 14).length).toBeGreaterThanOrEqual(3);
  });

  // @kliv-spec-derived — seed data har jagah valid hona chahiye
  it('har festival ka naam, emoji aur sahi date hai', () => {
    expect(FESTIVAL_SEED.length).toBeGreaterThan(100);
    for (const f of FESTIVAL_SEED) {
      expect(f.m).toBeGreaterThanOrEqual(1);
      expect(f.m).toBeLessThanOrEqual(12);
      expect(f.d).toBeGreaterThanOrEqual(1);
      expect(f.d).toBeLessThanOrEqual(31);
      expect(f.n.length).toBeGreaterThan(1);
      expect(f.e.length).toBeGreaterThan(0);
      expect(f.c.length).toBe(3);
    }
  });

  it('agla festival hamesha aane wala hai (0 ya zyada din)', () => {
    const next = nextFestivalFrom({ y: 2026, m: 10, d: 3 });
    expect(next).not.toBeNull();
    expect(next!.daysLeft).toBeGreaterThanOrEqual(1);
  });

  it('saal ke aakhir se saal ke shuru tak wrap karta hai', () => {
    // 30 Dec ke baad agla festival New Year (1 Jan) hi hai
    const next = nextFestivalFrom({ y: 2026, m: 12, d: 30 });
    expect(next!.daysLeft).toBeGreaterThanOrEqual(1);
    expect(next!.daysLeft).toBeLessThanOrEqual(3);
  });

  it('istToday hamesha India time ke hisaab se valid date deta hai', () => {
    const t = istToday();
    expect(t.m).toBeGreaterThanOrEqual(1);
    expect(t.m).toBeLessThanOrEqual(12);
    expect(t.key).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});

describe('festivalGreetings — messages', () => {
  // @kliv-spec-derived — user intent: "artist ke naam par stylish message, company branding ke saath"
  it('SMS me artist ka naam + festival + company footer hai aur 300 char ke andar hai', () => {
    const sms = buildSmsText(diwali, 'Aarav');
    expect(sms).toContain('Aarav');
    expect(sms).toContain('Diwali');
    expect(sms).toContain('rbstudiosmusic.us.ci');
    expect(sms).toContain('Royal Banjara Studio');
    expect(sms.length).toBeLessThanOrEqual(300);
  });

  it('WhatsApp text bold naam + company + website ke saath aata hai', () => {
    const wa = buildWhatsappText(gandhi, 'Meera');
    expect(wa).toContain('*Meera*');
    expect(wa).toContain('*Gandhi Jayanti*');
    expect(wa).toContain('Royal Banjara Studio Music Distribution Company');
    expect(wa).toContain('www.rbstudiosmusic.us.ci');
  });

  it('Email subject me festival ka naam aur company hai', () => {
    expect(buildEmailSubject(diwali)).toContain('Diwali');
    expect(buildEmailSubject(diwali)).toContain('Royal Banjara Studio');
  });

  it('Email HTML stylish hai — logo, festival ke rang, naam aur dono languages', () => {
    const html = buildEmailHtml(diwali, 'Aarav');
    expect(html).toContain('rb-logo-email.png');
    expect(html).toContain('Dear Aarav');
    expect(html).toContain('Diwali');
    expect(html).toContain('#7c1d6f'); // festival ka apna rang
    expect(html).toContain('ROYAL BANJARA STUDIO');
  });

  it('wa.me link 10-digit number par 91 lagata hai', () => {
    expect(waLink('9876543210', 'hi')).toMatch(/^https:\/\/wa\.me\/919876543210\?text=/);
  });

  it('callmebot URL me phone, text aur key encoded hote hain', () => {
    const url = callmebotUrl('9876543210', 'Happy Diwali', 'abc123');
    expect(url).toContain('phone=919876543210');
    expect(url).toContain('apikey=abc123');
    expect(url).toContain(encodeURIComponent('Happy Diwali'));
  });
});
