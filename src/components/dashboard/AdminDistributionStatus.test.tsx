import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import AdminDistributionStatus from './AdminDistributionStatus';

vi.mock('@/lib/shared/kliv-functions.js', () => ({
  default: { post: vi.fn() },
}));

import functions from '@/lib/shared/kliv-functions.js';

const mockedPost = vi.mocked(functions.post);

const oneRelease = {
  id: 1,
  trackId: 11,
  title: 'Love File',
  artist: 'Test Artist',
  upc: '074599000903',
  isrc: 'INRBS26000011',
  status: 'live',
  at: Date.now(),
  iaUrl: 'https://archive.org/details/rb-test',
  deliveries: [
    { dsp: 'internet_archive', status: 'sent', detail: 'LIVE: https://archive.org/details/rb-test' },
  ],
};

const overview = {
  ok: true,
  channels: { distributor: { ready: true, host: 'api.sonentra.com' }, internetArchive: { ready: true } },
  stats: { liveReleases: 1, takedownReleases: 0, approvedPending: 2, pendingPush: 1, sent: 1, failed: 0, ready: 0, withdrawn: 0 },
  recent: [oneRelease],
};

describe('AdminDistributionStatus — studio-wide distribution overview (admin only)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('data na mile to card render nahi hota (khaali dabba nahi)', async () => {
    mockedPost.mockRejectedValue(new Error('down'));
    const { container } = render(<AdminDistributionStatus onOpenCenter={() => {}} />);
    await waitFor(() => expect(mockedPost).toHaveBeenCalled());
    expect(container.querySelector('[data-testid="admin-distribution-card"]')).toBeNull();
  });

  // @kliv-spec-derived — user intent: "distribution status ab admin dashboard par studio-wide dikhe"
  it('live songs, autopilot badge, platform progress, tiles aur release chips dikhata hai', async () => {
    mockedPost.mockImplementation((name: string) => {
      if (name === 'dsp-direct') return Promise.resolve(overview);
      return Promise.resolve({ ok: true, enabled: true, ready: true });
    });

    render(<AdminDistributionStatus onOpenCenter={() => {}} />);
    await waitFor(() => expect(screen.getByTestId('admin-distribution-card')).toBeTruthy());
    expect(screen.getByTestId('admin-dist-autopilot').textContent).toContain('AUTOMATIC RELEASE ON');
    // 1 release / 14 platforms = 7%
    expect(screen.getByTestId('admin-dist-progress').textContent).toBe('7%');
    expect(screen.getByTestId('admin-dist-release-1').textContent).toContain('Love File');
    expect(screen.getByTestId('admin-dist-release-1').textContent).toContain('Archive.org');
    expect(screen.getByTestId('admin-goto-center')).toBeTruthy();
    const cardText = screen.getByTestId('admin-distribution-card').textContent || '';
    expect(cardText).toContain('1 song');
    expect(cardText).toContain('Push Baaki');
    expect(cardText).toContain('Distributor: api.sonentra.com');
  });

  it('autopilot off ho to badge hi nahi dikhata', async () => {
    mockedPost.mockImplementation((name: string) => {
      if (name === 'dsp-direct') return Promise.resolve(overview);
      return Promise.resolve({ ok: true, enabled: false, ready: false });
    });

    render(<AdminDistributionStatus onOpenCenter={() => {}} />);
    await waitFor(() => expect(screen.getByTestId('admin-distribution-card')).toBeTruthy());
    expect(screen.queryByTestId('admin-dist-autopilot')).toBeNull();
  });
});
