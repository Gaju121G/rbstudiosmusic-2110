import { describe, it, expect } from 'vitest';
import { tgStartLink, tgBrandedText, TG_COMPANY, TG_SITE } from './telegram';

// @kliv-spec-derived — from user intent: "free unlimited message channel, company branding ke saath"
describe('telegram helpers', () => {
  it('builds a one-click start link with the bot and the user uuid payload', () => {
    expect(tgStartLink('rb_studio_bot', 'us123')).toBe('https://t.me/rb_studio_bot?start=us123');
  });

  it('strips @ from bot usernames', () => {
    expect(tgStartLink('@rb_bot', 'us9')).toBe('https://t.me/rb_bot?start=us9');
  });

  it('falls back to BotFather when no bot is configured yet', () => {
    expect(tgStartLink('', 'us123')).toBe('https://t.me/BotFather');
  });

  it('links without a payload when the user id is missing', () => {
    expect(tgStartLink('rb_bot', '')).toBe('https://t.me/rb_bot');
  });

  it('brands every message with the studio name and site', () => {
    const t = tgBrandedText('Payout done');
    expect(t).toContain('Payout done');
    expect(t).toContain(TG_COMPANY);
    expect(t).toContain(TG_SITE);
  });
});
