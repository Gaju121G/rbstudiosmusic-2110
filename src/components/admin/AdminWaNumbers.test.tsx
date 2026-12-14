import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import AdminWaNumbers from './AdminWaNumbers';

// wa-notify ka controllable fake — admin-numbers list + admin-set-phone
const listMock = vi.fn(async () => ({
  ok: true,
  users: [
    { userId: 'u1', name: 'Asha Artist', type: 'artist', email: 'asha@x.com', phone: '919999900011', telegram: true, waSelf: false },
    { userId: 'u2', name: 'Bharat Label', type: 'label', email: 'bharat@x.com', phone: '', telegram: false, waSelf: false },
  ],
}));
const setPhoneMock = vi.fn(async (payload: { action?: string; userId?: string; phone?: string }) => {
  if (payload.action === 'admin-set-phone' && payload.userId === 'u2' && payload.phone === '9876543210') {
    return { ok: true, message: '✅ Bharat Label ka WhatsApp number save ho gaya' };
  }
  return { ok: false, error: 'Sahi WhatsApp number daalein (10 digit)' };
});
const postMock = vi.fn(async (name: string, payload: Record<string, unknown>) => {
  if (name !== 'wa-notify') return {};
  if (payload.action === 'admin-numbers') return listMock();
  if (payload.action === 'admin-set-phone') return setPhoneMock(payload as { action: string; userId: string; phone: string });
  return {};
});
vi.mock('@/lib/shared/kliv-functions.js', () => ({ default: { post: (n: string, p: Record<string, unknown>) => postMock(n, p) } }));

describe('AdminWaNumbers — admin WhatsApp number manager', () => {
  beforeEach(() => { postMock.mockClear(); setPhoneMock.mockClear(); });

  // @kliv-spec-derived — user intent: "admin artist/label ka WhatsApp number
  // add kar sake" — list me saved aur missing dono dikhne chahiye.
  it('saved aur missing numbers ke saath poori list dikhata hai', async () => {
    render(<AdminWaNumbers />);
    await waitFor(() => expect(screen.getAllByTestId('wa-num-row').length).toBe(2));
    expect(screen.getByText('Asha Artist')).toBeTruthy();
    expect(screen.getByTestId('wa-num-saved-chip').textContent).toContain('919999900011');
    expect(screen.getByTestId('wa-num-missing-chip')).toBeTruthy(); // Bharat missing
  });

  // @kliv-spec-derived — user intent: number add karke save karo
  it('missing number add karne par admin-set-phone save hota hai', async () => {
    render(<AdminWaNumbers />);
    await waitFor(() => expect(screen.getAllByTestId('wa-num-row').length).toBe(2));
    fireEvent.click(screen.getAllByTestId('wa-num-edit-btn')[1]);
    fireEvent.change(screen.getByTestId('wa-num-edit-input'), { target: { value: '9876543210' } });
    fireEvent.click(screen.getByTestId('wa-num-save-btn'));
    await waitFor(() => expect(setPhoneMock).toHaveBeenCalledWith(expect.objectContaining({ userId: 'u2', phone: '9876543210' })));
  });

  // code-consistent — filter chips counts ke saath
  it('missing filter sirf missing number wale dikhata hai', async () => {
    render(<AdminWaNumbers />);
    await waitFor(() => expect(screen.getAllByTestId('wa-num-row').length).toBe(2));
    expect(screen.getByTestId('wa-num-missing').textContent).toContain('1');
    fireEvent.click(screen.getByTestId('wa-num-filter-missing'));
    expect(screen.getAllByTestId('wa-num-row').length).toBe(1);
    expect(screen.getByText('Bharat Label')).toBeTruthy();
  });
});
