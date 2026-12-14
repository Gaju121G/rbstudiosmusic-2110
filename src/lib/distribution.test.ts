import { describe, expect, it } from 'vitest';
import {
  chipClass,
  chipStatus,
  extractIaUrl,
  platformChips,
  reachedPlatforms,
  summarizeDeliveries,
} from './distribution';

describe('distribution platform status', () => {
  // @kliv-spec-derived — user intent: "har platform ka asli release status dikhe — jahan gaya wahan green, jahan nahi wahan pending"
  it('marks a platform green only when its delivery record says sent/live', () => {
    const chips = platformChips([
      { dsp: 'spotify', status: 'sent' },
      { dsp: 'apple_music', status: 'live' },
      { dsp: 'gaana', status: 'ready' },
      { dsp: 'jiosaavn', status: 'failed' },
    ]);
    const byKey = Object.fromEntries(chips.map((c) => [c.key, c.status]));
    expect(byKey['spotify']).toBe('sent');
    expect(byKey['apple_music']).toBe('live');
    expect(byKey['gaana']).toBe('ready');
    expect(byKey['jiosaavn']).toBe('failed');
    // jahan koi delivery record hi nahi — pending/none
    expect(byKey['youtube_music']).toBe('none');
    expect(byKey['wynk']).toBe('none');
  });

  // @kliv-spec-derived — user intent: "kitne platforms par song pahuncha" ka count sirf asli delivery se bane
  it('counts reached platforms only from sent/live deliveries', () => {
    expect(reachedPlatforms([
      { dsp: 'spotify', status: 'sent' },
      { dsp: 'apple_music', status: 'live' },
      { dsp: 'gaana', status: 'ready' },
      { dsp: 'jiosaavn', status: 'failed' },
      { dsp: 'hungama', status: 'withdrawn' },
    ])).toBe(2);
    expect(reachedPlatforms([])).toBe(0);
    expect(reachedPlatforms([{ dsp: 'gaana', status: 'ready' }])).toBe(0);
  });

  // @kliv-spec-derived — user intent: "free public release ka live link card par dikhe"
  it('extracts the archive.org public link from a delivery detail', () => {
    expect(extractIaUrl('Internet Archive par LIVE — https://archive.org/details/rb-studios-12-abc123'))
      .toBe('https://archive.org/details/rb-studios-12-abc123');
    expect(extractIaUrl('koi link nahi')).toBe('');
    expect(extractIaUrl(undefined)).toBe('');
  });

  it('summarizes delivery counts by status and lumps unknowns into other', () => {
    const c = summarizeDeliveries([
      { dsp: 'spotify', status: 'sent' },
      { dsp: 'apple_music', status: 'live' },
      { dsp: 'gaana', status: 'ready' },
      { dsp: 'jiosaavn', status: 'failed' },
      { dsp: 'resso', status: 'withdrawn' },
      { dsp: 'hungama', status: 'weird-status' },
    ]);
    expect(c).toEqual({ live: 1, sent: 1, ready: 1, failed: 1, withdrawn: 1, queued: 0, blocked: 0, pending_audio: 0, other: 1 });
  });

  // @kliv-spec-derived — user intent: "automatic release me fail nahi — auto-retry (queued) aur blocked alag dikhe"
  it('tracks queued/blocked/pending_audio auto-retry states separately from failed', () => {
    const c = summarizeDeliveries([
      { dsp: 'distributor_api', status: 'queued' },
      { dsp: 'internet_archive', status: 'pending_audio' },
      { dsp: 'distributor_api', status: 'blocked' },
    ]);
    expect(c.queued).toBe(1);
    expect(c.blocked).toBe(1);
    expect(c.failed).toBe(0);
    expect(chipStatus('queued')).toBe('queued');
    expect(chipStatus('pending_audio')).toBe('pending_audio');
    expect(chipStatus('blocked')).toBe('blocked');
  });

  it('treats unknown or empty statuses as none (no fake green)', () => {
    expect(chipStatus(undefined)).toBe('none');
    expect(chipStatus('')).toBe('none');
    expect(chipStatus('SENT')).toBe('sent');
    expect(chipStatus('delivered')).toBe('none');
  });

  it('gives sent/live chips a green tone and none a neutral tone', () => {
    expect(chipClass('sent')).toContain('green');
    expect(chipClass('live')).toContain('green');
    expect(chipClass('ready')).toContain('amber');
    expect(chipClass('failed')).toContain('red');
    expect(chipClass('none')).toContain('gray');
    expect(chipClass('queued')).toContain('cyan');
    expect(chipClass('pending_audio')).toContain('cyan');
    expect(chipClass('blocked')).toContain('red');
  });
});
