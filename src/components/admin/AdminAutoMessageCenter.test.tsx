import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import AdminAutoMessageCenter from './AdminAutoMessageCenter';

const users = [
  { user_id: 'u1', display_name: 'Ravi', account_type: 'artist', phone: '919000000001', telegram_chat_id: '555001', notify_status: 0, notify_revenue: 1, notify_withdrawal: 1, notify_festival: 1, notify_invoice: 1 },
  { user_id: 'u2', display_name: 'Sun Labels', account_type: 'label', phone: '919000000002', telegram_chat_id: '', notify_status: 1, notify_revenue: 1, notify_withdrawal: 1, notify_festival: 1, notify_invoice: 1 },
];

const listMock = vi.fn(async () => ({ ok: true, users }));
const statusMock = vi.fn(async () => ({ ok: true, botSet: true, botUsername: 'rbstudio_bot', connectedCount: 1 }));
const notifyMock = vi.fn(async () => ({ ok: true, sent: true, detail: 'sent via Telegram (free unlimited)' }));
const batchMock = vi.fn(async () => ({ ok: true, sent: 1, targets: 1 }));

const postMock = vi.fn(async (name: string, payload: unknown) => {
  const action = (payload as { action?: string })?.action || '';
  if (name === 'tg-notify') {
    if (action === 'list') return listMock();
    if (action === 'status') return statusMock();
    if (action === 'notify') return notifyMock(name, payload);
    if (action === 'notify-batch') return batchMock(name, payload);
  }
  if (name === 'wa-notify' && action === 'notify') return { ok: true, sent: true };
  return {};
});

vi.mock('@/lib/shared/kliv-functions.js', () => ({ default: { post: (n: string, p: unknown) => postMock(n, p) } }));

describe('AdminAutoMessageCenter — Telegram monitor + custom automatic messages', () => {
  beforeEach(() => {
    postMock.mockClear();
    notifyMock.mockClear();
    batchMock.mockClear();
  });

  // @kliv-spec-derived — user intent: "jis artist/label ka ho sirf uska hi dikhe" —
  // admin ko ek nazar me dikhe kaun Telegram par juda hai aur kaun nahi
  it('monitor me total, connected count aur per-user Telegram status dikhata hai', async () => {
    render(<AdminAutoMessageCenter />);
    await waitFor(() => expect(screen.getByTestId('amc-connected-count').textContent).toBe('1'));
    const list = screen.getByTestId('amc-user-list').textContent || '';
    expect(list).toContain('Ravi');
    expect(list).toContain('Not connected');
  });

  // @kliv-spec-derived — jo user ne koi update OFF ki hai wo admin ko saaf dikhe
  it('jin updates ko user ne OFF kiya hai wo list me OFF ke saath dikhta hai', async () => {
    render(<AdminAutoMessageCenter />);
    await waitFor(() => expect((screen.getByTestId('amc-user-list').textContent || '').toLowerCase()).toContain('off'));
  });

  it('ek artist ko message bhejne par tg-notify notify targetUserId ke saath chalta hai', async () => {
    render(<AdminAutoMessageCenter />);
    await waitFor(() => expect(screen.getByTestId('amc-audience-one')).toBeTruthy());
    fireEvent.click(screen.getByTestId('amc-audience-one'));
    const select = await waitFor(() => screen.getByTestId('amc-user-select'));
    fireEvent.change(select, { target: { value: 'u1' } });
    fireEvent.change(screen.getByTestId('amc-message'), { target: { value: 'Test ho raha hai' } });
    fireEvent.click(screen.getByTestId('amc-send'));
    await waitFor(() => expect(notifyMock).toHaveBeenCalled());
    const [, payload] = notifyMock.mock.calls[0] as [string, { targetUserId?: string; kind?: string; vars?: { text?: string } }];
    expect(payload.targetUserId).toBe('u1');
    expect(payload.kind).toBe('custom');
    expect((payload.vars?.text || '')).toContain('Test ho raha hai');
  });

  it('sab connected ko bhejne par notify-batch chalta hai', async () => {
    render(<AdminAutoMessageCenter />);
    const msg = await waitFor(() => screen.getByTestId('amc-message'));
    fireEvent.change(msg, { target: { value: 'Sabko khabar' } });
    fireEvent.click(screen.getByTestId('amc-send'));
    await waitFor(() => expect(batchMock).toHaveBeenCalled());
    const payload = batchMock.mock.calls[0]?.[1] as { kind?: string } | undefined;
    expect(payload?.kind).toBe('custom');
  });
});
