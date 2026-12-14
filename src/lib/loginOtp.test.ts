import { describe, it, expect } from 'vitest';
import {
  routeForAccount,
  sentChannelNames,
  channelSummaryLine,
  otpComplete,
  maskEmail,
  formatCountdown,
  EMPTY_CHANNELS,
} from './loginOtp';

// @kliv-spec-derived — user intent: "otp verify hone ke baad login ho aur
// artist/label/admin ko APNA dashboard dikhe"
describe('routeForAccount — verify ke baad sahi dashboard', () => {
  it('artist ko artist dashboard milta hai', () => {
    expect(routeForAccount('artist')).toBe('/dashboard');
  });

  it('label ko label dashboard milta hai', () => {
    expect(routeForAccount('label')).toBe('/dashboard/label');
  });

  it('admin ko admin dashboard milta hai', () => {
    expect(routeForAccount('admin')).toBe('/admin');
  });

  it('super_admin ko super admin command center milta hai', () => {
    expect(routeForAccount('super_admin')).toBe('/superadmin');
  });

  it('unknown/empty type artist dashboard par fallback karta hai', () => {
    expect(routeForAccount('')).toBe('/dashboard');
    expect(routeForAccount(undefined)).toBe('/dashboard');
    expect(routeForAccount('LABEL')).toBe('/dashboard/label');
  });
});

// @kliv-spec-derived — user intent: "email whatsapp sms teeno par otp jaye"
describe('sentChannelNames / channelSummaryLine', () => {
  it('sirf email chale to Email hi dikhata hai', () => {
    const c = { email: { sent: true }, sms: { sent: false }, whatsapp: { sent: false } };
    expect(sentChannelNames(c)).toEqual(['Email']);
    expect(channelSummaryLine(c)).toBe('Email par code bhej diya gaya ✅');
  });

  it('email + whatsapp chale to dono dikhata hai', () => {
    const c = { email: { sent: true }, sms: { sent: false }, whatsapp: { sent: true } };
    expect(sentChannelNames(c)).toEqual(['Email', 'WhatsApp']);
    expect(channelSummaryLine(c)).toBe('Email aur WhatsApp par code bhej diya ✅');
  });

  it('teeno channels chale to teeno ka summary deta hai', () => {
    const c = { email: { sent: true }, sms: { sent: true }, whatsapp: { sent: true } };
    expect(channelSummaryLine(c)).toBe('Email, WhatsApp aur SMS par code bhej diya ✅');
  });

  it('koi channel na chale to neutral line', () => {
    expect(channelSummaryLine(EMPTY_CHANNELS)).toBe('Code bhejne ki koshish jaari hai…');
    expect(channelSummaryLine(null)).toBe('Code bhejne ki koshish jaari hai…');
  });
});

describe('otpComplete', () => {
  it('6 digits complete', () => {
    expect(otpComplete('123456')).toBe(true);
  });
  it('kam/zyada ya non-digit reject', () => {
    expect(otpComplete('12345')).toBe(false);
    expect(otpComplete('1234567')).toBe(false);
    expect(otpComplete('12a456')).toBe(false);
    expect(otpComplete('')).toBe(false);
  });
});

describe('maskEmail', () => {
  it('local part mask hota hai, domain visible rehta hai', () => {
    expect(maskEmail('gajanan@gmail.com')).toBe('ga•••••@gmail.com');
  });
  it('chhote/ajeeb email aise hi wapas', () => {
    expect(maskEmail('a@b.c')).toBe('a@b.c');
  });
});

describe('formatCountdown', () => {
  it('mm:ss format', () => {
    expect(formatCountdown(10 * 60 * 1000)).toBe('10:00');
    expect(formatCountdown(65 * 1000)).toBe('1:05');
    expect(formatCountdown(0)).toBe('0:00');
    expect(formatCountdown(-5)).toBe('0:00');
  });
});
