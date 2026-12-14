import { describe, it, expect } from 'vitest';
import { badge, timeAgo } from './StudioUpdatesCard';

describe('StudioUpdatesCard — status badges', () => {
  // @kliv-spec-derived — user intent: "admin ne approved reject under review processing — sab messages automatic jaayein aur dashboard par dikhein"
  it('approved / live updates ko APPROVED badge milta hai', () => {
    expect(badge('success', '🎉 Track Approved!').label).toBe('APPROVED');
    expect(badge('track_approved', 'song live ho gaya').label).toBe('APPROVED');
    expect(badge(undefined, 'Your song is now Live everywhere').label).toBe('APPROVED');
  });

  it('rejected updates ko REJECTED badge milta hai', () => {
    expect(badge('error', '❌ Track Rejected').label).toBe('REJECTED');
    expect(badge('track_rejected', 'not approved').label).toBe('REJECTED');
  });

  it('under review / processing updates ko REVIEW badge milta hai', () => {
    expect(badge('info', '📋 Track Under Review').label).toBe('REVIEW');
    expect(badge(undefined, 'Processing — platforms par delivery').label).toBe('REVIEW');
  });

  it('baaki sab generic UPDATE badge', () => {
    expect(badge(undefined, 'Withdrawal update').label).toBe('UPDATE');
  });

  it('badge classes me hamesha border colour hoti hai (readable chip)', () => {
    for (const t of ['success', 'error', undefined]) {
      expect(badge(t, 'x').cls).toMatch(/border-(green|red|blue)-500\/40/);
    }
  });
});

describe('StudioUpdatesCard — time labels', () => {
  it('abhi / minute / ghante / din labels sahi format karta hai', () => {
    expect(timeAgo(undefined, Math.floor(Date.now() / 1000))).toBe('abhi');
    expect(timeAgo(undefined, Math.floor(Date.now() / 1000) - 300)).toBe('5m pehle');
    expect(timeAgo(undefined, Math.floor(Date.now() / 1000) - 3600)).toBe('1gh 0m pehle');
    expect(timeAgo(undefined, Math.floor(Date.now() / 1000) - 86400)).toBe('1 din pehle');
  });

  it('empty input par koi label nahi', () => {
    expect(timeAgo(undefined, undefined)).toBe('');
  });
});
