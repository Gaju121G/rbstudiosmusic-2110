import { scenario, step, expect } from 'kliv-scenario';

// @kliv-spec-derived — user intent: "ek naya option add karo artist label
// dashboard menu main Official Artist Channel (OAC) Request — automatic
// 600 rs payment ke upi app open ho 9370612297@ybl par" +
// "takedown oac payment ho jane ke baad hi request dashboard add karo nahi to mat karna"
scenario('artist OAC request submit karke ₹600 UPI payment khulta hai', {
  setup: {
    users: {
      artist: { name: 'Test Artist' },
    },
  },
}, async ({ users }) => {
  const { artist } = users;

  await step('sidebar me OAC Request option dikhta hai', async () => {
    await artist.page.goto('/dashboard/oac-request');
    await expect(artist.page.getByRole('link', { name: 'OAC Request' }).first()).toBeVisible();
    await expect(
      artist.page.getByRole('heading', { name: /Official Artist Channel \(OAC\) Request/ })
    ).toBeVisible();
  });

  await step('form bharkar submit karte hi ₹600 UPI payment dialog khul jaata hai', async () => {
    await artist.page.getByRole('button', { name: /New OAC Request/ }).click();
    await artist.page.getByLabel('Channel Name *').fill('Royal Banjara Official');
    await artist.page.getByLabel('YouTube Channel URL *').fill('https://youtube.com/@royalbanjara');
    await artist.page.getByLabel('Contact Email *').fill('artist@example.com');
    await artist.page.getByTestId('submit-oac-btn').click();
    // automatic ₹600 UPI payment dialog
    await expect(artist.page.getByTestId('upi-pay-btn')).toBeVisible();
    await expect(artist.page.getByTestId('upi-pay-btn')).toContainText('600');
    await expect(artist.page.getByTestId('upi-vpa')).toContainText('9370612297@ybl');
  });

  await step('bina payment confirm kiye request Payment Pending rehti hai', async () => {
    await artist.page.getByRole('button', { name: 'Close' }).click();
    await expect(artist.page.getByText('Royal Banjara Official')).toBeVisible();
    await expect(artist.page.getByTestId('oac-status-badge')).toContainText('Pending');
    // payment pending badge + pay now button
    await expect(artist.page.getByText('Payment Pending').first()).toBeVisible();
    // request abhi admin dashboard mein process ke liye nahi gayi (unpaid)
  });

  await step('Pay Now se dubara dialog khul kar payment confirm hota hai', async () => {
    await artist.page.getByRole('button', { name: /Pay ₹600 Now/ }).first().click();
    await expect(artist.page.getByTestId('upi-pay-btn')).toBeVisible();
    await artist.page.getByLabel(/UPI Transaction ID/).fill('415223987654');
    await artist.page.getByTestId('upi-paid-btn').click();
    await expect(artist.page.getByText(/Payment Confirm Ho Gaya/).first()).toBeVisible();
  });

  await step('payment ke baad request Paid mark hoti hai — UTR ke saath', async () => {
    await expect(artist.page.getByText('Royal Banjara Official')).toBeVisible();
    await expect(artist.page.getByText(/Paid ₹600/).first()).toBeVisible();
    await expect(artist.page.getByText(/UTR: 415223987654/).first()).toBeVisible();
  });
});
