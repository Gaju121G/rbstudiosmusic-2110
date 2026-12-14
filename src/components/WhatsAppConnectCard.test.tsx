import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import WhatsAppConnectCard from './WhatsAppConnectCard';
import fns from '@/lib/shared/kliv-functions.js';

// kliv-functions ka fake — status/save-phone/wa-verify sab controllable
vi.mock('@/lib/shared/kliv-functions.js', () => ({
  default: {
    post: vi.fn((_name: string, body: Record<string, unknown>) => {
      const action = body?.action;
      if (action === 'status') {
        return Promise.resolve({
          ok: true,
          connected: false,
          phoneSaved: true,
          gateway: { configured: true, state: 'notAuthorized' },
          studioLive: true,
          studioChannel: 'wuapi',
        });
      }
      if (action === 'save-phone') return Promise.resolve({ ok: true, message: 'Number save ho gaya ✅' });
      return Promise.resolve({ ok: true, verified: false });
    }),
  },
}));

const renderCard = () => render(<MemoryRouter><WhatsAppConnectCard /></MemoryRouter>);

// @kliv-spec-derived — user intent: "automatic whatsapp message jaye saved
// artist/label mobile number" — number saved + studio channel live ho to card
// ko "Automatic ON ✓" hi dikhana chahiye (chahe purana gateway logout ho)
describe('WhatsAppConnectCard v7 — studioLive (Wuapi) se Automatic ON', () => {
  it('number saved + studio live par Automatic ON badge deta hai (gateway logout hone par bhi)', async () => {
    renderCard();
    expect(await screen.findByTestId('wa-auto-badge')).toBeTruthy();
    expect(screen.getByTestId('wa-auto-badge').textContent).toContain('Automatic ON ✓');
    // gatewayDown wala misleading "LIVE ho raha" note NAHI hona chahiye
    expect(screen.queryByTestId('wa-gateway-wait-note')).toBeNull();
  });
});

// @kliv-spec-derived — user intent: "whatsapp number add EDIT karne ka option"
// — number already saved ho tab bhi naya number daal kar replace kar sake
describe('WhatsAppConnectCard v7.3 — saved number EDIT flow', () => {
  beforeEach(() => vi.clearAllMocks());

  it('saved number par edit button → naya number save → save-phone call', async () => {
    renderCard();
    // number saved hai, edit button dikhna chahiye
    const editBtn = await screen.findByTestId('wa-edit-phone-btn');
    fireEvent.click(editBtn);
    const input = await screen.findByTestId('wa-edit-phone-input');
    fireEvent.change(input, { target: { value: '98765 43210' } });
    fireEvent.click(screen.getByTestId('wa-edit-phone-save'));
    await waitFor(() => {
      expect(screen.getByTestId('wa-edit-phone-msg').textContent).toContain('Number save ho gaya');
    });
    // sahi number backend gaya (save-phone action ke saath)
    expect(fns.post).toHaveBeenCalledWith('wa-notify', { action: 'save-phone', phone: '98765 43210' });
  });
});
