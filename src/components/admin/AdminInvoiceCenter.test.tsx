import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import AdminInvoiceCenter from './AdminInvoiceCenter';

vi.mock('@/lib/shared/kliv-functions.js', () => ({
  default: { post: vi.fn() },
}));

import functions from '@/lib/shared/kliv-functions.js';

const invoices = [
  {
    rowId: 21,
    invoiceNo: 'INV-261009-1111',
    userId: 'u1',
    name: 'Test Artist',
    email: 'artist@example.com',
    kind: 'takedown',
    item: 'Purana Gaana',
    amount: 200,
    pdfUrl: 'https://rbstudiosmusic.kliv.site/content/invoices/INV-261009-1111.pdf',
    emailStatus: 'sent',
    waStatus: 'sent',
    tgStatus: 'sent',
    smsStatus: 'no sms route',
    adminEmailStatus: 'sent',
    adminWaStatus: 'sent',
    adminTgStatus: '',
    adminSmsStatus: '',
    createdAt: 1757500800,
  },
  {
    rowId: 20,
    invoiceNo: 'INV-261009-2222',
    userId: 'u2',
    name: 'Test Label',
    email: 'label@example.com',
    kind: 'song',
    item: 'Naya Gaana',
    amount: 0,
    pdfUrl: '',
    emailStatus: 'sent',
    waStatus: '',
    tgStatus: '',
    smsStatus: '',
    adminEmailStatus: 'sent',
    adminWaStatus: '',
    adminTgStatus: '',
    adminSmsStatus: '',
    createdAt: 1757414400,
  },
];

describe('AdminInvoiceCenter', () => {
  beforeEach(() => {
    vi.mocked(functions.post).mockReset();
  });

  // @kliv-spec-derived — user intent: admin ko har submit ki poori detail dikhe
  it('sabhi invoices artist + admin channel status ke saath dikhate hain', async () => {
    vi.mocked(functions.post).mockResolvedValue({ ok: true, invoices });
    render(<AdminInvoiceCenter />);
    await waitFor(() => expect(screen.getByTestId('admin-invoice-row-21')).toBeVisible());
    expect(screen.getByTestId('admin-invoice-row-20')).toBeVisible();
    expect(screen.getByTestId('admin-invoice-row-20')).toHaveTextContent('FREE');
    expect(screen.getByTestId('admin-invoice-row-21')).toHaveTextContent('₹200');
    expect(screen.getAllByText(/Artist ko:/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Admin ko:/).length).toBeGreaterThan(0);
  });

  it('kind filter sirf usi type ki invoices dikhata hai', async () => {
    vi.mocked(functions.post).mockResolvedValue({ ok: true, invoices });
    render(<AdminInvoiceCenter />);
    await waitFor(() => expect(screen.getByTestId('admin-invoice-row-21')).toBeVisible());
    fireEvent.click(screen.getByTestId('admin-invoice-filter-song'));
    await waitFor(() => expect(screen.queryByTestId('admin-invoice-row-21')).toBeNull());
    expect(screen.getByTestId('admin-invoice-row-20')).toBeVisible();
  });

  it('Resend dabane par dobara bhejne ka call jaata hai', async () => {
    vi.mocked(functions.post).mockImplementation(async (_name: string, body: any) => {
      if (body?.action === 'list') return { ok: true, invoices };
      if (body?.action === 'resend') return { ok: true, channels: { email: 'sent', whatsapp: 'sent', telegram: 'sent', sms: 'no sms route' } };
      return { ok: false };
    });
    render(<AdminInvoiceCenter />);
    await waitFor(() => expect(screen.getByTestId('admin-invoice-resend-21')).toBeEnabled());
    fireEvent.click(screen.getByTestId('admin-invoice-resend-21'));
    await waitFor(() =>
      expect(vi.mocked(functions.post)).toHaveBeenCalledWith('request-invoice-notify', { action: 'resend', rowId: 21 })
    );
  });
});
