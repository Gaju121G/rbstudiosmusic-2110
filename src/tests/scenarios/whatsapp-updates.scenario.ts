import { scenario, step, expect } from 'kliv-scenario';

// @kliv-spec-derived — user intent: "whatsapp number add edit karne ka option
// add menu main artist label dashboard" — sidebar menu me WhatsApp Updates
// dikhe → page khole → number add/save kar sake (automatic messages isi
// saved number par jaate hain)
scenario('whatsapp updates — menu me option, page se number add karo', {
  setup: {
    users: {
      artist: { name: 'Wa Artist' },
    },
  },
}, async ({ users }) => {
  const { artist } = users;

  await step('sidebar menu me WhatsApp Updates option dikhta hai', async () => {
    await artist.page.goto('/dashboard');
    await expect(artist.page.getByTestId('sidebar-menu-whatsapp-updates')).toBeVisible();
  });

  await step('menu se WhatsApp Updates page khulta hai', async () => {
    await artist.page.getByTestId('sidebar-menu-whatsapp-updates').click();
    await expect(artist.page.getByTestId('wa-updates-page')).toBeVisible();
    await expect(artist.page.getByTestId('wa-auto-list')).toBeVisible();
  });

  await step('page par number add karke save kar sakta hai', async () => {
    await artist.page.getByTestId('wa-phone-input').fill('98765 43210');
    await artist.page.getByTestId('wa-phone-save-btn').click();
    await expect(artist.page.getByText(/Number save ho gaya/i).first()).toBeVisible();
  });
});
