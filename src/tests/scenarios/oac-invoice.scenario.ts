import { scenario, step, expect } from 'kliv-scenario';

// @kliv-spec-derived — user intent: "all request submit ki invoice pdf details ke
// sath artist label ke mobile number sms whatsapp number telegram email par
// automatic jaye" — OAC request submit karte hi invoice banna chahiye (toast me
// invoice number), aur baad me user ne bola: "artist label dashboard overview se
// my invoice option remove karo" — dashboard par My Invoices card NAHI dikhna
// chahiye; invoices sirf Email/WhatsApp/Telegram par automatic jaati hain.
scenario('OAC submit par invoice banti hai, dashboard se card hata diya gaya', {
  setup: {
    users: {
      artist: { name: 'Invoice Artist' },
    },
  },
}, async ({ users }) => {
  const { artist } = users;

  await step('OAC request form bharkar submit', async () => {
    await artist.page.goto('/dashboard/oac-request');
    await artist.page.getByRole('button', { name: /New OAC Request/ }).click();
    await artist.page.getByLabel('Channel Name *').fill('Invoice Test Channel');
    await artist.page.getByLabel('YouTube Channel URL *').fill('https://youtube.com/@invoicetest');
    await artist.page.getByLabel('Contact Email *').fill('invoice.artist@example.com');
    await artist.page.getByTestId('submit-oac-btn').click();
    // automatic ₹600 UPI payment dialog khula
    await expect(artist.page.getByTestId('upi-pay-btn')).toBeVisible();
    await artist.page.getByRole('button', { name: 'Close' }).click();
  });

  await step('invoice toast me invoice number dikhta hai', async () => {
    await expect(artist.page.getByText(/invoice INV-/).first()).toBeVisible();
  });

  await step('dashboard par My Invoices card ab nahi dikhta (remove ho gaya)', async () => {
    await artist.page.goto('/dashboard');
    await expect(artist.page.getByTestId('artist-activity')).toBeVisible();
    await expect(artist.page.getByTestId('my-invoices-card')).toBeHidden();
  });
});
