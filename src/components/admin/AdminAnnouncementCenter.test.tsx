import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import AdminAnnouncementCenter from './AdminAnnouncementCenter';

// send-announcement ka controllable fake
const statusMock = vi.fn(async () => ({
  ok: true,
  audience: { all: 28, artists: 24, labels: 4 },
  reach: { phone: 26, email: 28, telegram: 6 },
  channels: { email: true, sms: true, whatsapp: true, telegram: false },
  history: [],
}));
const sendMock = vi.fn(async (payload: Record<string, unknown>) => {
  if (payload.action === 'send') {
    return { ok: true, recipients: 28, result: { email: { ok: 28, fail: 0 }, sms: { ok: 24, fail: 2 }, whatsapp: { ok: 20, fail: 6 }, telegram: { ok: 0, fail: 0 }, inapp: 28 }, message: '📢 28 logon ko bheja' };
  }
  return { ok: true, test: { email: 'sent (SMTP)' }, message: 'Test bheja gaya' };
});
const postMock = vi.fn(async (name: string, payload: Record<string, unknown>) => {
  if (name !== 'send-announcement') return {};
  if (payload.action === 'status') return statusMock();
  return sendMock(payload);
});
vi.mock('@/lib/shared/kliv-functions.js', () => ({ default: { post: (n: string, p: Record<string, unknown>) => postMock(n, p) } }));

describe('AdminAnnouncementCenter — one-click announcement', () => {
  beforeEach(() => { postMock.mockClear(); sendMock.mockClear(); });

  // @kliv-spec-derived — user intent: "ek click par sabko announcement
  // jaaye" — composer bharne par send button count ke saath dikhe.
  it('audience count aur channel chips status se dikhte hain', async () => {
    render(<AdminAnnouncementCenter />);
    await waitFor(() => expect(screen.getByTestId('ann-status-strip').textContent).toContain('28 log'));
    expect(screen.getByTestId('ann-status-strip').textContent).toContain('26 mobile');
  });

  // @kliv-spec-derived — user intent: one click send
  it('title+message likh kar ONE CLICK se send payload jaata hai', async () => {
    render(<AdminAnnouncementCenter />);
    await waitFor(() => expect(screen.getByTestId('ann-status-strip')).toBeTruthy());
    fireEvent.change(screen.getByTestId('ann-title'), { target: { value: 'Naya Payout Schedule' } });
    fireEvent.change(screen.getByTestId('ann-msg'), { target: { value: 'Aaj se payout roz shaam 6 baje hoga.' } });
    fireEvent.click(screen.getByTestId('ann-send-btn'));
    await waitFor(() => expect(sendMock).toHaveBeenCalledWith(expect.objectContaining({
      action: 'send', title: 'Naya Payout Schedule', audience: 'all',
      channels: expect.objectContaining({ email: true, whatsapp: true, inapp: true }),
    })));
    await waitFor(() => expect(screen.getByTestId('ann-result')).toBeTruthy());
    expect(screen.getByTestId('ann-result').textContent).toContain('28');
  });

  // @kliv-spec-derived — user intent: channels choose kar sake
  it('channel chip off karne par send payload me wo false jaata hai', async () => {
    render(<AdminAnnouncementCenter />);
    await waitFor(() => expect(screen.getByTestId('ann-status-strip')).toBeTruthy());
    fireEvent.click(screen.getByTestId('ann-ch-sms'));
    fireEvent.change(screen.getByTestId('ann-title'), { target: { value: 'T' } });
    fireEvent.change(screen.getByTestId('ann-msg'), { target: { value: 'M' } });
    fireEvent.click(screen.getByTestId('ann-send-btn'));
    await waitFor(() => expect(sendMock).toHaveBeenCalled());
    const payload = sendMock.mock.calls[0][0] as { channels: Record<string, boolean> };
    expect(payload.channels.sms).toBe(false);
    expect(payload.channels.email).toBe(true);
  });

  // @kliv-spec-derived — user intent: sirf artists ko bhejna
  it('audience sirf-artists select karne par payload me audience=artist', async () => {
    render(<AdminAnnouncementCenter />);
    await waitFor(() => expect(screen.getByTestId('ann-status-strip')).toBeTruthy());
    fireEvent.click(screen.getByTestId('ann-aud-artist'));
    fireEvent.change(screen.getByTestId('ann-title'), { target: { value: 'T' } });
    fireEvent.change(screen.getByTestId('ann-msg'), { target: { value: 'M' } });
    fireEvent.click(screen.getByTestId('ann-send-btn'));
    await waitFor(() => expect(sendMock).toHaveBeenCalledWith(expect.objectContaining({ audience: 'artist' })));
  });

  // code-consistent — style switch preview badalta hai
  it('style swatch badalne par preview gradient update hota hai', async () => {
    render(<AdminAnnouncementCenter />);
    await waitFor(() => expect(screen.getByTestId('ann-status-strip')).toBeTruthy());
    const before = screen.getByTestId('ann-preview').style.background;
    fireEvent.click(screen.getByTestId('ann-style-royal'));
    expect(screen.getByTestId('ann-preview').style.background).not.toBe(before);
  });

  // code-consistent — empty fields par send nahi hota
  it('khali title par send fail toast, function call nahi', async () => {
    render(<AdminAnnouncementCenter />);
    await waitFor(() => expect(screen.getByTestId('ann-status-strip')).toBeTruthy());
    fireEvent.click(screen.getByTestId('ann-send-btn'));
    expect(sendMock).not.toHaveBeenCalled();
  });
});
