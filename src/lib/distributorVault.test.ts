import { describe, it, expect } from 'vitest';
import { portalDomain, vaultFieldsValid, handoffStatusMeta, maskPassword } from './distributorVault';

describe('distributorVault helpers', () => {
  it('portalDomain — URL se saaf domain nikalta hai', () => {
    expect(portalDomain('https://panel.routenote.com/login')).toBe('panel.routenote.com');
    expect(portalDomain('https://www.amuse.io/en/dashboard')).toBe('amuse.io');
    expect(portalDomain('')).toBe('');
    expect(portalDomain('kharab link')).toBe('kharab link');
  });

  it('vaultFieldsValid — sab fields bhare hone par hi true', () => {
    expect(vaultFieldsValid('RouteNote', 'https://panel.routenote.com', 'user@mail.com', 'pass1234')).toBe(true);
    // @kliv-spec-derived — user intent: "login website link username password dal ne ke baad" — bina password ke save na ho
    expect(vaultFieldsValid('RouteNote', 'https://panel.routenote.com', 'user@mail.com', 'abc')).toBe(false);
    expect(vaultFieldsValid('RouteNote', 'routenote.com', 'user@mail.com', 'pass1234')).toBe(false);
    expect(vaultFieldsValid('', 'https://panel.routenote.com', 'user@mail.com', 'pass1234')).toBe(false);
    expect(vaultFieldsValid('RouteNote', 'https://panel.routenote.com', '', 'pass1234')).toBe(false);
  });

  it('handoffStatusMeta — uploaded green, opened amber', () => {
    expect(handoffStatusMeta('uploaded').label).toBe('Uploaded ✓');
    expect(handoffStatusMeta('uploaded').cls).toContain('green');
    expect(handoffStatusMeta('opened').label).toBe('Login khula');
    expect(handoffStatusMeta('').label).toBe('—');
  });

  it('maskPassword — list me password kabhi plain na dikhe', () => {
    expect(maskPassword('secret123')).toBe('••••••');
    expect(maskPassword('')).toBe('');
  });
});
