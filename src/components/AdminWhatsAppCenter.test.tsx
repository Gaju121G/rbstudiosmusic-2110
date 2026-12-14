import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import AdminWhatsAppCenter from './admin/AdminWhatsAppCenter';

// wa-notify ka fake: gateway abhi notAuthorized hai (real situation jaisa),
// gateway-qr ek asli base64 QR deta hai
const postMock = vi.fn(async (name: string, payload: unknown) => {
  const action = (payload as { action?: string })?.action || '';
  if (name === 'wa-notify' && action === 'gateway-status') {
    return { ok: true, configured: true, instanceHint: '710722…', state: 'notAuthorized' };
  }
  if (name === 'wa-notify' && action === 'gateway-qr') {
    return { ok: true, state: 'starting', qrDataUrl: 'data:image/png;base64,XYZQR' };
  }
  if (name === 'wa-notify' && action === 'overview') {
    return { ok: true, connectedCount: 1, totalUsers: 26, reachableViaGateway: 21, connected: [] };
  }
  if (name === 'wa-notify' && action === 'log') {
    return { ok: true, log: [] };
  }
  if (name === 'wa-notify' && action === 'gateway-cloud-status') {
    return { ok: true, configured: false };
  }
  if (name === 'tg-notify') return { ok: true, botSet: false };
  if (name === 'wa-verify') return { ok: true };
  return {};
});

vi.mock('@/lib/shared/kliv-functions.js', () => ({
  default: { post: (name: string, payload: unknown) => postMock(name, payload) },
}));

const renderCenter = () => render(
  <MemoryRouter>
    <AdminWhatsAppCenter />
  </MemoryRouter>
);

// @kliv-spec-derived — user intent: "automatic text nahi ja raha, error aa
// raha, real working banao" — gateway logout ho to admin ko dashboard me hi
// QR dikhna chahiye, scan karte hi LIVE
describe('AdminWhatsAppCenter v4 — QR re-link flow', () => {
  beforeEach(() => { postMock.mockClear(); });

  it('gateway notAuthorized ho to QR relink card dikhata hai (state ke saath)', async () => {
    renderCenter();
    const card = await screen.findByTestId('wa-qr-relink');
    expect(card).toBeTruthy();
    const stateChip = await screen.findByTestId('wa-qr-state');
    expect(stateChip.textContent).toContain('QR scan pending');
  });

  it('"QR dikhayein" dabane par server se QR laata hai aur image dikhata hai', async () => {
    renderCenter();
    await screen.findByTestId('wa-qr-relink');
    fireEvent.click(await screen.findByTestId('wa-qr-open'));
    const img = await screen.findByTestId('wa-qr-img');
    expect(img).toBeTruthy();
    expect((img as HTMLImageElement).src).toBe('data:image/png;base64,XYZQR');
    const qrCalls = postMock.mock.calls.filter((c: unknown[]) => c[0] === 'wa-notify' && (c[1] as { action?: string })?.action === 'gateway-qr');
    expect(qrCalls.length).toBeGreaterThanOrEqual(1);
  });

  it('QR expire ho to "Naya QR" button dobara laata hai', async () => {
    renderCenter();
    await screen.findByTestId('wa-qr-relink');
    fireEvent.click(await screen.findByTestId('wa-qr-open'));
    await screen.findByTestId('wa-qr-img');
    fireEvent.click(await screen.findByTestId('wa-qr-refresh'));
    await waitFor(() => {
      const qrCalls = postMock.mock.calls.filter((c: unknown[]) => c[0] === 'wa-notify' && (c[1] as { action?: string })?.action === 'gateway-qr');
      expect(qrCalls.length).toBeGreaterThanOrEqual(2);
    });
  });
});

// code-consistent — gateway LIVE ho to relink card ghai — upar hi khaali jagah nahi
describe('AdminWhatsAppCenter — gateway LIVE par QR card nahi', () => {
  beforeEach(() => {
    postMock.mockClear();
    postMock.mockImplementation(async (name: string, payload: unknown) => {
      const action = (payload as { action?: string })?.action || '';
      if (name === 'wa-notify' && action === 'gateway-status') {
        return { ok: true, configured: true, instanceHint: '710722…', state: 'authorized' };
      }
      if (name === 'wa-notify' && action === 'overview') {
        return { ok: true, connectedCount: 1, totalUsers: 26, reachableViaGateway: 21, connected: [] };
      }
      if (name === 'wa-notify' && action === 'log') return { ok: true, log: [] };
      if (name === 'wa-notify' && action === 'gateway-cloud-status') return { ok: true, configured: false };
      if (name === 'tg-notify') return { ok: true, botSet: false };
      if (name === 'wa-verify') return { ok: true };
      return {};
    });
  });

  it('authorized gateway par relink card render nahi hota', async () => {
    renderCenter();
    await screen.findByTestId('wa-center');
    // channel health WhatsApp card LIVE hona chahiye — usi card me dekho
    const health = await screen.findByTestId('health-whatsapp');
    await waitFor(() => expect(health.textContent).toContain('LIVE'));
    expect(screen.queryByTestId('wa-qr-relink')).toBeNull();
  });
});

// @kliv-spec-derived — user intent: "Meta cloud api details sahi dal raha
// hoon, save nahi ho raha / real send nahi ho raha" — expired token par
// badge me saaf "TOKEN INVALID" dikhna chahiye + permanent token ka guide
describe('AdminWhatsAppCenter — Cloud API expired token saaf dikhe', () => {
  beforeEach(() => {
    postMock.mockImplementation(async (name: string, payload: unknown) => {
      const action = (payload as { action?: string })?.action || '';
      if (name === 'wa-notify' && action === 'gateway-status') return { ok: true, configured: true, state: 'authorized', instanceHint: '7107…' };
      if (name === 'wa-notify' && action === 'overview') return { ok: true, connectedCount: 1, totalUsers: 26, reachableViaGateway: 21, connected: [] };
      if (name === 'wa-notify' && action === 'log') return { ok: true, log: [] };
      if (name === 'wa-notify' && action === 'gateway-cloud-status') {
        return {
          ok: true, configured: true, phoneIdHint: '138023…',
          verify: { valid: false, error: 'Error validating access token: Session has expired', isTestNumber: false },
        };
      }
      if (name === 'tg-notify') return { ok: true, botSet: false };
      if (name === 'wa-verify') return { ok: true };
      return {};
    });
  });

  it('expired token par badge me TOKEN INVALID, error box aur permanent-token guide dikhta hai', async () => {
    renderCenter();
    const badge = await screen.findByTestId('wa-cloud-badge');
    expect(badge.textContent).toContain('TOKEN INVALID');
    const guide = await screen.findByTestId('wa-cloud-token-guide');
    expect(guide.textContent).toContain('System users');
    const errBox = await screen.findByTestId('wa-cloud-token-error');
    expect(errBox.textContent).toContain('Session has expired');
  });

  it('save dabane par verify ka message user ko saaf dikhta hai (chupchaap fail nahi)', async () => {
    postMock.mockImplementation(async (name: string, payload: unknown) => {
      const action = (payload as { action?: string })?.action || '';
      if (name === 'wa-notify' && action === 'gateway-cloud-save') {
        return { ok: true, configured: true, message: 'Save hua, par Meta ne TOKEN reject kar diya ❌ — Session has expired', verify: { valid: false } };
      }
      if (name === 'wa-notify' && action === 'gateway-cloud-status') {
        return { ok: true, configured: true, phoneIdHint: '138023…', verify: { valid: false, error: 'Session has expired' } };
      }
      if (name === 'wa-notify' && action === 'gateway-status') return { ok: true, configured: true, state: 'authorized', instanceHint: '7107…' };
      if (name === 'wa-notify' && action === 'overview') return { ok: true, connectedCount: 0, totalUsers: 1, reachableViaGateway: 1, connected: [] };
      if (name === 'wa-notify' && action === 'log') return { ok: true, log: [] };
      if (name === 'tg-notify') return { ok: true, botSet: false };
      if (name === 'wa-verify') return { ok: true };
      return {};
    });
    renderCenter();
    await screen.findByTestId('wa-cloud-card');
    fireEvent.click(await screen.findByTestId('wa-cloud-save'));
    const msg = await screen.findByTestId('wa-cloud-msg');
    expect(msg.textContent).toContain('TOKEN reject');
  });
});
