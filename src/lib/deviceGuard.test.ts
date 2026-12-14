import { describe, it, expect } from 'vitest';
import { fnv1a, summarizeUserAgent } from './deviceGuard';

// code-consistent — fingerprint hash deterministic hona chahiye
describe('fnv1a', () => {
  it('is deterministic for the same input', () => {
    expect(fnv1a('chrome|1920x1080')).toBe(fnv1a('chrome|1920x1080'));
  });

  it('differs for different inputs', () => {
    expect(fnv1a('chrome|1920x1080')).not.toBe(fnv1a('firefox|1920x1080'));
  });

  it('returns 8-char lowercase hex', () => {
    expect(fnv1a('abc')).toMatch(/^[0-9a-f]{8}$/);
  });
});

// @kliv-spec-derived — from user intent: admin ko device list me readable naam dikhna chahiye
describe('summarizeUserAgent', () => {
  it('detects Chrome on Android mobile', () => {
    const out = summarizeUserAgent(
      'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36'
    );
    expect(out).toContain('Chrome');
    expect(out).toContain('Android');
    expect(out).toContain('Mobile');
  });

  it('detects Safari on iPhone', () => {
    const out = summarizeUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1');
    expect(out).toContain('Safari');
    expect(out).toContain('iOS');
  });

  it('detects Windows desktop', () => {
    const out = summarizeUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0 Safari/537.36');
    expect(out).toContain('Chrome');
    expect(out).toContain('Windows');
    expect(out).not.toContain('Mobile');
  });

  it('handles empty user-agent gracefully', () => {
    expect(summarizeUserAgent(null)).toContain('Browser');
    expect(summarizeUserAgent('')).toContain('Unknown OS');
  });
});
