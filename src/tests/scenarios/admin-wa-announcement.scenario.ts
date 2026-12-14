import { scenario, step, expect } from 'kliv-scenario';

// @kliv-spec-derived — user intent: "admin me naya option — artist/label ka WhatsApp
// number add karein, sab automatic messages usi par jaayein; aur ek one-click
// announcement option jo sabko Email+SMS+WhatsApp+Telegram+dashboard par bheje"
scenario('admin wa-numbers add + one-click announcement composer', {
  setup: {
    groups: [{ key: 'studio_operators', name: 'Studio Operators' }],
    users: {
      admin: { name: 'Studio Admin', groups: ['tenant_admin', 'studio_operators'] },
    },
    database: [
      {
        table: 'user_profiles',
        rows: [
          { user_id: 'u-scen-artist-1', display_name: 'Scenario Artist', account_type: 'artist', email: 'scen-artist@t.test', phone: '' },
          { user_id: 'u-scen-label-1', display_name: 'Scenario Label', account_type: 'label', email: 'scen-label@t.test', phone: '9876500011' },
        ],
      },
    ],
  },
}, async ({ users }) => {
  const { admin } = users;

  await step('admin sidebar me WA Numbers aur Announcement options dikhte hain', async () => {
    await admin.page.goto('/admin');
    await expect(admin.page.getByTestId('studio-tool-wa-numbers')).toBeVisible();
    await expect(admin.page.getByTestId('studio-tool-announcement')).toBeVisible();
  });

  await step('WA Numbers khulta hai — artist missing, label saved dikhta hai', async () => {
    await admin.page.getByTestId('studio-tool-wa-numbers').click();
    await expect(admin.page.getByTestId('admin-wa-numbers')).toBeVisible();
    const artistRow = admin.page.getByTestId('wa-num-row').filter({ hasText: 'Scenario Artist' });
    await expect(artistRow.getByTestId('wa-num-missing-chip')).toBeVisible();
    const labelRow = admin.page.getByTestId('wa-num-row').filter({ hasText: 'Scenario Label' });
    await expect(labelRow.getByTestId('wa-num-saved-chip')).toContainText('919876500011');
  });

  await step('admin artist ka WhatsApp number add karta hai — save hote hi saved dikhta hai', async () => {
    const artistRow = admin.page.getByTestId('wa-num-row').filter({ hasText: 'Scenario Artist' });
    await artistRow.getByTestId('wa-num-edit-btn').click();
    await artistRow.getByTestId('wa-num-edit-input').fill('9812345678');
    await artistRow.getByTestId('wa-num-save-btn').click();
    await expect(artistRow.getByTestId('wa-num-saved-chip')).toContainText('919812345678');
  });

  await step('One-Click Announcement composer khulta hai — channels + preview + send button', async () => {
    await admin.page.goto('/admin');
    await admin.page.getByTestId('studio-tool-announcement').click();
    await expect(admin.page.getByTestId('announcement-center')).toBeVisible();
    await expect(admin.page.getByTestId('ann-status-strip')).toBeVisible();
    await expect(admin.page.getByTestId('ann-send-btn')).toContainText('Sabko Bhejein');
  });

  await step('title likhne par live preview update hota hai', async () => {
    await admin.page.getByTestId('ann-title').fill('Scenario Payout Update');
    await expect(admin.page.getByTestId('ann-preview')).toContainText('Scenario Payout Update');
  });

  await step('channel chip off/on hota hai — SMS band karke dobara on', async () => {
    await admin.page.getByTestId('ann-ch-sms').click();
    await admin.page.getByTestId('ann-ch-sms').click();
    await expect(admin.page.getByTestId('ann-ch-sms')).toContainText('SMS ✓');
  });
});
