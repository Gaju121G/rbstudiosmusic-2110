import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import AdminChannelHealth from './AdminChannelHealth';

// wa-notify status ka controllable fake — real situation: gateway logout +
// Meta token expire (error 190). Ye dono down hote hain to automatic
// WhatsApp messages ruk jaate hain.
const statusMock = vi.fn(async () => ({
  ok: true,
  gateway: { configured: true, state: 'notAuthorized' },
  cloudGateway: { configured: true, tokenValid: false, tokenError: 'Error validating access token: Session has expired' },
}));
const postMock = vi.fn(async (name: string, payload: unknown) => {
  const action = (payload as { action?: string })?.action || '';
  if (name === 'wa-notify' && action === 'status') return statusMock();
  if (name === 'wa-notify' && action === 'gateway-cloud-test') {
    return { ok: false, sent: false, detail: 'Token/Phone-ID Meta par verify FAIL: Session has expired' };
  }
  return {};
});

vi.mock('@/lib/shared/kliv-functions.js', () => ({ default: { post: (n: string, p: unknown) => postMock(n, p) } }));

describe('AdminChannelHealth — WhatsApp offline banner', () => {
  beforeEach(() => { postMock.mockClear(); });

  // @kliv-spec-derived — user intent: "WhatsApp par OTP/messages nahi ja
  // rahe — turant pata chale kya down hai" — dono routes down to banner
  // dikhe saaf reasons ke saath.
  it('dono routes down hone par OFFLINE banner + wajah dikhta hai', async () => {
    render(<AdminChannelHealth onOpenCenter={() => undefined} />);
    await waitFor(() => expect(screen.getByTestId('admin-wa-health')).toBeTruthy());
    expect(screen.getByText(/WhatsApp automatic messages OFFLINE hain/i)).toBeTruthy();
    expect(screen.getByText(/gateway logout ho gaya/i)).toBeTruthy();
    expect(screen.getByText(/token EXPIRE ho gaya/i)).toBeTruthy();
    expect(screen.getByTestId('wa-health-fix-btn')).toBeTruthy();
  });

  // @kliv-spec-derived — fix button WhatsApp Center khole
  it('fix button WhatsApp Center dialog kholta hai', async () => {
    const open = vi.fn();
    render(<AdminChannelHealth onOpenCenter={open} />);
    await waitFor(() => expect(screen.getByTestId('wa-health-fix-btn')).toBeTruthy());
    fireEvent.click(screen.getByTestId('wa-health-fix-btn'));
    expect(open).toHaveBeenCalled();
  });

  it('test button par asli error detail dikhta hai', async () => {
    render(<AdminChannelHealth onOpenCenter={() => undefined} />);
    await waitFor(() => expect(screen.getByTestId('wa-health-test-btn')).toBeTruthy());
    fireEvent.click(screen.getByTestId('wa-health-test-btn'));
    await waitFor(() => expect(screen.getByTestId('wa-health-test-msg')).toBeTruthy());
    expect(screen.getByTestId('wa-health-test-msg').textContent).toMatch(/Session has expired/i);
  });

  // code-consistent — koi route LIVE ho to banner nahi, sirf green strip
  it('gateway authorized ho to OFFLINE banner nahi aata', async () => {
    statusMock.mockResolvedValueOnce({ ok: true, gateway: { configured: true, state: 'authorized' }, cloudGateway: { configured: true, tokenValid: false } });
    render(<AdminChannelHealth onOpenCenter={() => undefined} />);
    await waitFor(() => expect(screen.getByTestId('admin-wa-health')).toBeTruthy());
    expect(screen.getByText(/WhatsApp automatic messages LIVE/i)).toBeTruthy();
    expect(screen.queryByText(/OFFLINE/i)).toBeNull();
  });
});
