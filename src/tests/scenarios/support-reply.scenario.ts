import { scenario, step, expect } from 'kliv-scenario';

// @kliv-spec-derived — user intent: "admin support services ka reply de to
// automatic email artist/label ke email par jaaye" — poora journey:
// artist ticket bhejta hai → admin reply karta hai → jawab save + email
// dispatch → artist ko dashboard par studio ka jawab dikhta hai
scenario('support reply — artist ticket, admin jawab, automatic email', {
  setup: {
    groups: [
      { key: 'studio_operators', name: 'Studio Operators' },
      { key: 'tenant_admin', name: 'Tenant Admin' },
    ],
    users: {
      admin: { name: 'Studio Admin', groups: ['tenant_admin', 'studio_operators'] },
      artist: { name: 'Test Artist' },
    },
  },
}, async ({ users }) => {
  const { admin, artist } = users;

  await step('artist support ticket submit karta hai', async () => {
    await artist.page.goto('/dashboard/support');
    await artist.page.getByRole('button', { name: 'Payments' }).click();
    await artist.page.getByLabel('Subject').fill('Payout nahi aaya');
    await artist.page.getByLabel('Message').fill('Pichhle month ka payout abhi tak nahi mila, please check karein.');
    await artist.page.getByRole('button', { name: 'Submit Ticket' }).click();
    await expect(artist.page.getByText('Ticket Submitted!')).toBeVisible();
  });

  await step('admin ko ticket dikhta hai — reply + automatic email bhejta hai', async () => {
    await admin.page.goto('/admin');
    await admin.page.getByTestId('studio-tool-support').click();
    await expect(admin.page.getByTestId('admin-support-section')).toBeVisible();
    await expect(admin.page.getByText('Payout nahi aaya').first()).toBeVisible();
    await admin.page.getByTestId('support-reply-btn').first().click();
    await admin.page.getByTestId('support-reply-input').fill('Payout process me hai — 2 din me credit ho jaayega. Dhanyavaad!');
    await admin.page.getByTestId('support-reply-send').click();
    await expect(admin.page.getByText('Reply bhej diya')).toBeVisible();
    await expect(admin.page.getByTestId('support-status-answered').first()).toBeVisible();
    await expect(admin.page.getByText('Payout process me hai').first()).toBeVisible();
  });

  await step('artist ko dashboard par studio ka jawab dikhta hai', async () => {
    await artist.page.goto('/dashboard/support');
    await expect(artist.page.getByTestId('artist-ticket-reply')).toBeVisible();
    await expect(artist.page.getByText('Payout process me hai — 2 din me credit ho jaayega. Dhanyavaad!')).toBeVisible();
  });
});
