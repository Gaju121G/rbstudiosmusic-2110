import { scenario, step, expect } from 'kliv-scenario';

// @kliv-spec-derived — user intent: "ek naya dashboard banao super admin jisme
// admin se approved kiya song super admin usme direct dsp main direct all
// music platform release kare" — approved song → release button → 12 DSP
// delivery records + DDEX package + LIVE status
scenario('super admin — approved song one-click sab platforms par release', {
  setup: {
    groups: [{ key: 'super-admins', name: 'Super Admins' }],
    users: {
      super: { name: 'RB Super', groups: ['super-admins'] },
    },
    database: [
      {
        table: 'tracks',
        rows: [
          { title: 'Release Test Song', singer: 'Test Singer', status: 'approved', genre: 'Pop' },
        ],
      },
      {
        table: 'app_secrets',
        rows: [
          { secret_key: 'distributor_api_url', secret_value: 'https://sonentra.com/wp-json/sonentra/v1', note: 'test' },
          { secret_key: 'distributor_api_key', secret_value: 'sn_test_fakekey123456789', note: 'test' },
        ],
      },
    ],
  },
}, async ({ users }) => {
  const sup = users.super;

  await step('super admin dashboard khulta hai', async () => {
    await sup.page.goto('/superadmin');
    await expect(sup.page.getByTestId('superadmin-dashboard')).toBeVisible();
  });

  await step('approved song Release Center me ready dikhta hai', async () => {
    await sup.page.getByRole('button', { name: /Release Center/ }).click();
    await expect(sup.page.getByTestId('superadmin-approved-list')).toBeVisible();
    await expect(sup.page.getByText('Release Test Song')).toBeVisible();
  });

  // @kliv-spec-derived — user intent: "dusra api key lo, real me release karao" — dusri key ka
  // slot + sandbox warning + key chip Release Center me dikhna chahiye
  await step('distributor card — dusri key slot + sandbox warning + key chip', async () => {
    await expect(sup.page.getByTestId('superadmin-dist-key2')).toBeVisible();
    await expect(sup.page.getByTestId('superadmin-dist-save2')).toBeVisible();
    await expect(sup.page.getByTestId('superadmin-dist-sync')).toBeVisible();
    await expect(sup.page.getByTestId('superadmin-dist-keys')).toContainText('SANDBOX');
    await expect(sup.page.getByTestId('superadmin-sandbox-warning')).toContainText('PRODUCTION');
  });

  await step('one-click release button dabate hain (sab 12 platforms par)', async () => {
    await sup.page.getByTestId('superadmin-release-btn').click();
  });

  await step('release result — batch, released count aur platforms', async () => {
    await expect(sup.page.getByTestId('superadmin-release-result')).toBeVisible();
    await expect(sup.page.getByTestId('superadmin-release-result')).toContainText('1 released');
    await expect(sup.page.getByTestId('superadmin-release-result')).toContainText('12 platforms');
  });

  await step('release LIVE + DDEX package button', async () => {
    await sup.page.getByRole('button', { name: /My Releases/ }).click();
    await expect(sup.page.getByText('Release Test Song')).toBeVisible();
    await expect(sup.page.getByText('🟢 LIVE')).toBeVisible();
    await expect(sup.page.getByRole('button', { name: 'DDEX' })).toBeVisible();
  });
});
