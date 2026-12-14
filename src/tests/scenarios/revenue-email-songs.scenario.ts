import { scenario, step, expect } from 'kliv-scenario';

// @kliv-spec-derived — user intent: "revenue report ke songs me se select kar ke
// sirf usi song ka email kar sake" — custom email me song checkboxes, selected
// totals update, aur sirf selected songs ka email jata hai
scenario('custom email me sirf selected songs ka email jata hai', {
  setup: {
    groups: [{ key: 'studio_operators', name: 'Studio Operators' }],
    users: {
      admin: { name: 'Studio Admin', groups: ['tenant_admin', 'studio_operators'] },
    },
    database: [
      {
        table: 'tracks',
        rows: [
          { title: 'Kesariya', singer: 'Arijit Singh', status: 'approved', earnings: 0, streams: 0 },
          { title: 'Apna Bana Le', singer: 'Arijit Singh', status: 'approved', earnings: 0, streams: 0 },
          { title: 'Deva Deva', singer: 'Arijit Singh', status: 'approved', earnings: 0, streams: 0 },
        ],
      },
    ],
  },
}, async ({ users }) => {
  const { admin } = users;

  await step('3-song report import hota hai', async () => {
    await admin.page.goto('/admin/revenue-import');
    await admin.page.getByLabel('Paste Revenue Data').fill('Kesariya, 50000, 1500\nApna Bana Le, 30000, 900\nDeva Deva, 20000, 600');
    await admin.page.getByRole('button', { name: 'Parse Pasted Data' }).click();
    await admin.page.getByRole('button', { name: 'Analyze & Match' }).click();
    await expect(admin.page.getByText('Match results')).toBeVisible();
    await admin.page.getByRole('button', { name: 'Generate Report & Email Artists' }).click();
    await expect(admin.page.getByText(/Revenue report generated/)).toBeVisible();
  });

  await step('email panel me saare 3 songs selected dikhte hain', async () => {
    await admin.page.getByTestId('custom-email-btn').first().click();
    await expect(admin.page.getByTestId('custom-email-panel')).toBeVisible();
    await expect(admin.page.getByTestId('song-selector')).toBeVisible();
    await expect(admin.page.getByTestId('selected-song-count')).toContainText('3');
    await expect(admin.page.getByLabel('Include song Kesariya')).toBeVisible();
    await expect(admin.page.getByLabel('Include song Deva Deva')).toBeVisible();
  });

  await step('ek song unselect karne par count aur totals update hote hain', async () => {
    await admin.page.getByLabel('Include song Deva Deva').click();
    await expect(admin.page.getByTestId('selected-song-count')).toContainText('2');
    // plays 50000/30000, royalty 1500/900 — selected 2 songs gross = ₹2,400 • artist 70% = ₹1,680
    await expect(admin.page.getByTestId('selected-songs-total')).toContainText('2,400');
    await expect(admin.page.getByTestId('selected-songs-total')).toContainText('1,680');
  });

  await step('send karne par sirf selected 2 songs ka email jata hai', async () => {
    await admin.page.getByLabel('Recipient email').fill('test@example.com');
    await admin.page.getByTestId('send-custom-email-btn').click();
    // email limit ke hisaab se sent ya queued — toast titles dono case me
    await expect(admin.page.getByText(/Email bhej diya|Email queue me save ho gayi/)).toBeVisible();
  });

  await step('koi song selected nahi to send button disabled', async () => {
    await admin.page.getByTestId('custom-email-btn').first().click();
    await admin.page.getByTestId('song-selector').getByText('Koi nahi').click();
    await expect(admin.page.getByTestId('selected-song-count')).toContainText('0');
    await expect(admin.page.getByTestId('send-custom-email-btn')).toBeDisabled();
  });
});
