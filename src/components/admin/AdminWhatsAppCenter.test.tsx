import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import AdminWhatsAppCenter from './AdminWhatsAppCenter';

// Wuapi status ka controllable fake — asli scenario: number LINKED hai to card
// LIVE dikhna chahiye, pending hai to pairing UI dikhna chahiye.
const wuMock = vi.fn(async () => ({ ok: true, configured: true, keyHint: 'wu_live_d0…', accountId: 'acc1', ready: true }));
const pairMock = vi.fn(async () => ({ ok: true, code: 'ABCD-1234', expiresAt: new Date(Date.now() + 150000).toISOString(), steps: [] }));
const testMock = vi.fn(async () => ({ ok: true, sent: true, detail: 'sent via WhatsApp (aapka number — Wuapi)' }));
const postMock = vi.fn(async (name: string, payload: unknown) => {
  const action = (payload as { action?: string })?.action || '';
  if (name === 'wa-notify') {
    if (action === 'wuapi-status') return wuMock();
    if (action === 'wuapi-pairing') return pairMock();
    if (action === 'wuapi-test') return testMock();
    if (action === 'overview') return { ok: true, connectedCount: 0, totalUsers: 0, reachableViaGateway: 0 };
    if (action === 'log') return { log: [] };
    if (action === 'gateway-status') return { ok: true, configured: false };
    if (action === 'gateway-cloud-status') return { ok: true, configured: false };
  }
  if (name === 'tg-notify' && action === 'status') return { ok: true, botSet: false };
  return {};
});

vi.mock('@/lib/shared/kliv-functions.js', () => ({ default: { post: (n: string, p: unknown) => postMock(n, p) } }));

describe('AdminWhatsAppCenter — Wuapi card (aapka apna number)', () => {
  beforeEach(() => {
    postMock.mockClear(); pairMock.mockClear();
    wuMock.mockReset();
    wuMock.mockImplementation(async () => ({ ok: true, configured: true, keyHint: 'wu_live_d0…', accountId: 'acc1', ready: true }));
  });

  // @kliv-spec-derived — user intent: "link ho gaya to card LIVE dikhna chahiye"
  it('number linked ho to card LIVE badge + live test button dikhata hai', async () => {
    render(<AdminWhatsAppCenter />);
    await waitFor(() => expect(screen.getByTestId('wuapi-badge')).toBeTruthy());
    expect(screen.getByTestId('wuapi-badge').textContent).toMatch(/LIVE/i);
    expect(screen.getByTestId('wuapi-test-btn')).toBeTruthy();
  });

  // @kliv-spec-derived — user intent: "link pending ho to khud pairing code ban sake"
  it('pending state me pairing UI + code banane ka button dikhta hai', async () => {
    wuMock.mockResolvedValueOnce({ ok: true, configured: true, ready: false, lastError: 'link_timeout' });
    render(<AdminWhatsAppCenter />);
    await waitFor(() => expect(screen.getByTestId('wuapi-badge')).toBeTruthy());
    expect(screen.getByTestId('wuapi-badge').textContent).toMatch(/link pending/i);
    expect(screen.getByTestId('wuapi-pair-btn')).toBeTruthy();
  });

  // @kliv-spec-derived — pairing button naya code banata hai aur khud link detect karta hai
  it('pairing button dabate hi code dikhta hai', async () => {
    wuMock.mockResolvedValue({ ok: true, configured: true, ready: false, lastError: 'link_timeout' });
    render(<AdminWhatsAppCenter />);
    await waitFor(() => expect(screen.getByTestId('wuapi-pair-btn')).toBeTruthy());
    fireEvent.change(screen.getByTestId('wuapi-pair-phone'), { target: { value: '919146707370' } });
    fireEvent.click(screen.getByTestId('wuapi-pair-btn'));
    await waitFor(() => expect(screen.getByTestId('wuapi-pair-code')).toBeTruthy());
    expect(screen.getByTestId('wuapi-pair-code').textContent).toBe('ABCD-1234');
    expect(pairMock).toHaveBeenCalled();
  });

  // code-consistent — live test ka result inline dikhe
  it('live test ka result wahi card me dikhta hai', async () => {
    render(<AdminWhatsAppCenter />);
    await waitFor(() => expect(screen.getByTestId('wuapi-test-btn')).toBeTruthy());
    fireEvent.click(screen.getByTestId('wuapi-test-btn'));
    await waitFor(() => expect(screen.getByTestId('wuapi-test-msg')).toBeTruthy());
    expect(screen.getByTestId('wuapi-test-msg').textContent).toMatch(/chala gaya/i);
  });
});
