import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

vi.mock('@/lib/shared/kliv-auth.js', () => ({
  default: { getUser: vi.fn(async () => ({ uuid: 'us-artist-1', email: 'artist@example.com' })) },
}));
vi.mock('@/lib/shared/kliv-database.js', () => ({
  default: { query: vi.fn(async () => [{ display_name: 'Test Artist', phone: '9370612297' }]) },
}));
vi.mock('@/lib/shared/kliv-functions.js', () => ({
  default: { post: vi.fn(async () => ({ ok: true, rows: [] })) },
}));

import CustomerCarePage from './CustomerCarePage';

const renderPage = () =>
  render(
    <MemoryRouter>
      <CustomerCarePage />
    </MemoryRouter>,
  );

describe('CustomerCarePage — artist view', () => {
  // @kliv-spec-derived — from user intent: "artist/label dashboard se Admin — Call
  // Center Setup option hide karo" (Twilio keys/forward number artist ko nahi dikhna chahiye).
  it('never shows the admin call center setup to an artist', async () => {
    renderPage();
    await waitFor(() => expect(screen.getByTestId('care-call-submit')).toBeTruthy());
    expect(screen.queryByText(/Call Center Setup/i)).toBeNull();
    expect(screen.queryByText(/Twilio Account SID/i)).toBeNull();
    expect(screen.queryByText(/STUDIO FORWARD NUMBER/i)).toBeNull();
  });

  // @kliv-spec-derived — from user intent: "abhi call mangao option par click kiya
  // to automatically call lage" — the one-clickbutton must exist and be reachable.
  it('offers the one-click "ABHI CALL MANGAO" button', async () => {
    renderPage();
    const btn = await screen.findByTestId('care-call-submit');
    expect(btn.textContent).toContain('ABHI CALL MANGAO');
  });

  // code-consistent — the page renders the Hindi call system heading.
  it('renders the Hindi call system heading', async () => {
    renderPage();
    await waitFor(() => expect(screen.getByText(/कस्टमर केयर/)).toBeTruthy());
  });
});
