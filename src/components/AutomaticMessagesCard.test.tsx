import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import AutomaticMessagesCard from './AutomaticMessagesCard';

const prefsMock = vi.fn(async () => ({ ok: true, prefs: { status: true, revenue: true, withdrawal: true, festival: true, invoice: true } }));
const statusMock = vi.fn(async () => ({ ok: true, botSet: true, connected: true }));
const saveMock = vi.fn(async (prefs: unknown) => ({ ok: true, prefs }));

const postMock = vi.fn(async (name: string, payload: unknown) => {
  const action = (payload as { action?: string })?.action || '';
  if (name === 'tg-notify') {
    if (action === 'prefs') return prefsMock();
    if (action === 'status') return statusMock();
    if (action === 'save-prefs') return saveMock((payload as { prefs?: unknown }).prefs);
  }
  return {};
});

vi.mock('@/lib/shared/kliv-functions.js', () => ({ default: { post: (n: string, p: unknown) => postMock(n, p) } }));

const renderCard = () =>
  render(
    <MemoryRouter>
      <AutomaticMessagesCard />
    </MemoryRouter>
  );

describe('AutomaticMessagesCard — artist/label apne updates ka ON/OFF', () => {
  beforeEach(() => {
    postMock.mockClear();
    saveMock.mockClear();
  });

  // @kliv-spec-derived — user intent: "naya feature automatic message send karne ka option"
  it('paanch update types ke toggles dikhata hai', async () => {
    renderCard();
    await waitFor(() => expect(screen.getByTestId('auto-messages-save')).toBeTruthy());
    for (const id of ['status', 'revenue', 'withdrawal', 'festival', 'invoice']) {
      expect(screen.getByTestId(`auto-msg-toggle-${id}`)).toBeTruthy();
    }
  });

  // @kliv-spec-derived — user intent: "Telegram par automatic message sirf uska hi dikhe
  // jis artist/label ka ho" — connected badge yahi privacy promise dikhata hai
  it('Telegram connected hone par "sirf aapke messages" badge dikhata hai', async () => {
    renderCard();
    await waitFor(() => expect(screen.getByTestId('amc-tg-connected')).toBeTruthy());
    expect(screen.getByTestId('amc-tg-connected').textContent).toMatch(/sirf aapke messages/i);
  });

  // @kliv-spec-derived — OFF kiya hua update save-prefs ke sahi payload se save ho
  it('toggle OFF karke save dabane par save-prefs sahi payload ke saath call hota hai', async () => {
    renderCard();
    const toggle = await waitFor(() => screen.getByTestId('auto-msg-toggle-status'));
    fireEvent.click(toggle);
    const saveBtn = screen.getByTestId('auto-messages-save');
    await waitFor(() => expect((saveBtn as HTMLButtonElement).disabled).toBe(false));
    fireEvent.click(saveBtn);
    await waitFor(() => expect(saveMock).toHaveBeenCalled());
    const arg = saveMock.mock.calls[0]?.[0] as Record<string, boolean> | undefined;
    expect(arg?.status).toBe(false);
    expect(arg?.revenue).toBe(true);
  });
});
