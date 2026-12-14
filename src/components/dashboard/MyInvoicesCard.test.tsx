import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import MyInvoicesCard from './MyInvoicesCard';

vi.mock('@/lib/shared/kliv-functions.js', () => ({
  default: { post: vi.fn() },
}));
vi.mock('@/lib/shared/kliv-auth.js', () => ({
  default: { getUser: vi.fn().mockResolvedValue({ userUuid: 'u1' }) },
}));

import functions from '@/lib/shared/kliv-functions.js';

const invoices = [
  {
    rowId: 12,
    invoiceNo: 'INV-260910-1234',
    kind: 'oac',
    item: 'Royal Banjara Official',
    amount: 600,
    pdfUrl: 'https://rbstudiosmusic.kliv.site/content/invoices/INV-260910-1234.pdf',
    emailStatus: 'sent',
    waStatus: 'sent',
    tgStatus: 'sent',
    smsStatus: 'no sms route',
    createdAt: 1757500800,
  },
  {
    rowId: 11,
    invoiceNo: 'INV-260909-4321',
    kind: 'song',
    item: 'Banjara Beat',
    amount: 0,
    pdfUrl: 'https://rbstudiosmusic.kliv.site/content/invoices/INV-260909-4321.pdf',
    emailStatus: 'sent',
    waStatus: 'sent',
    tgStatus: '',
    smsStatus: '',
    createdAt: 1757414400,
  },
];

describe('MyInvoicesCard', () => {
  beforeEach(() => {
    vi.mocked(functions.post).mockReset();
  });

  // @kliv-spec-derived — user intent: "artist label dashboard me invoices aaye"
  it('dashboard card me invoices apni kind/amount ke saath dikhte hain', async () => {
    vi.mocked(functions.post).mockResolvedValue({ ok: true, invoices });
    render(<MyInvoicesCard />);
    await waitFor(() => expect(screen.getByTestId('invoice-row-0')).toBeVisible());
    expect(screen.getByText('Royal Banjara Official')).toBeVisible();
    expect(screen.getByText(/OAC Request/)).toBeVisible();
    expect(screen.getByTestId('invoice-row-1')).toHaveTextContent('FREE');
    expect(screen.getByText('My Invoices')).toBeVisible();
  });

  // @kliv-spec-derived — user intent: "invoice pdf ... automatic jaye" — PDF
  // download link har invoice par maujood hona chahiye
  it('har invoice ka PDF download link hota hai', async () => {
    vi.mocked(functions.post).mockResolvedValue({ ok: true, invoices });
    render(<MyInvoicesCard />);
    await waitFor(() => expect(screen.getByTestId('invoice-pdf-0')).toBeVisible());
    expect(screen.getByTestId('invoice-pdf-0')).toHaveAttribute(
      'href',
      'https://rbstudiosmusic.kliv.site/content/invoices/INV-260910-1234.pdf'
    );
    expect(screen.getByTestId('invoice-pdf-1')).toBeVisible();
  });

  it('koi invoice nahi hone par khali state ka message aata hai', async () => {
    vi.mocked(functions.post).mockResolvedValue({ ok: true, invoices: [] });
    render(<MyInvoicesCard />);
    await waitFor(() => expect(screen.getByText('Abhi koi invoice nahi hai')).toBeVisible());
  });

  it('load fail hone par error message dikhta hai — blank nahi', async () => {
    vi.mocked(functions.post).mockRejectedValue(new Error('network'));
    render(<MyInvoicesCard />);
    await waitFor(() => expect(screen.getByText(/load nahi hui/i)).toBeVisible());
  });
});
