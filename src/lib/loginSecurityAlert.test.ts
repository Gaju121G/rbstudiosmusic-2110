// @kliv-spec-derived
// User ka kehna: "Artist/label ne login kiya, failed login hua to artist/label ko failed
// alert message chale jaye — email, WhatsApp, all par, full details ke saath."
// Ye tests assert karte hain ki galat login par alert call hota hai FULL details ke saath,
// invalid email par nahi jata, aur 20 sec me same failure par double alert nahi jata.
import { describe, it, expect, vi, beforeEach } from 'vitest';

const postMock = vi.hoisted(() => vi.fn(() => Promise.resolve({ ok: true })));
vi.mock('@/lib/shared/kliv-functions.js', () => ({ default: { post: postMock } }));

import { fireLoginSecurityAlert } from '@/lib/loginSecurityAlert';

describe('fireLoginSecurityAlert — failed login par owner ko alert', () => {
  beforeEach(() => {
    postMock.mockClear();
  });

  it('galat password par alert jata hai — email, wajah, attempts aur device details ke saath', () => {
    fireLoginSecurityAlert({ email: 'Artist@Example.com ', reason: 'wrong_password', attempts: 1 });

    expect(postMock).toHaveBeenCalledTimes(1);
    const [fn, payload] = postMock.mock.calls[0];
    expect(fn).toBe('login-security-alert');
    expect(payload.email).toBe('artist@example.com'); // clean + lowercase
    expect(payload.reason).toBe('wrong_password');
    expect(payload.attempts).toBe(1);
    // full details: device info hamesha hoti hai
    expect(typeof payload.browser).toBe('string');
    expect(payload.browser.length).toBeGreaterThan(0);
    expect(typeof payload.os).toBe('string');
    expect(['desktop', 'mobile', 'tablet']).toContain(payload.deviceType);
  });

  it('20 second ke andar same failure par dobara alert NAHI jata (double-alert guard)', () => {
    fireLoginSecurityAlert({ email: 'artist@example.com', reason: 'wrong_password', attempts: 2 });
    expect(postMock).toHaveBeenCalledTimes(0); // dedupe guard ne block kiya — koi naya call nahi
  });

  it('alag wajah (galat OTP) par alert fire hota hai', () => {
    fireLoginSecurityAlert({ email: 'artist@example.com', reason: 'wrong_otp', attempts: 1 });
    expect(postMock).toHaveBeenCalledTimes(1); // nayi wajah — alert fire hua
    expect(postMock.mock.calls[1][1].reason).toBe('wrong_otp');
  });

  it('invalid email par koi alert nahi jata', () => {
    fireLoginSecurityAlert({ email: 'not-an-email', reason: 'wrong_password', attempts: 1 });
    fireLoginSecurityAlert({ email: '', reason: 'wrong_password', attempts: 1 });
    expect(postMock).toHaveBeenCalledTimes(0); // invalid email — koi call hi nahi
  });
});
