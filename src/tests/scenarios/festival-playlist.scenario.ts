import { scenario, step, expect } from 'kliv-scenario';

// @kliv-spec-derived — user intent: "festival theme home page jo festival chal
// raha hain us festival related bollywood song chale all song playlist" —
// festival ON hone par home par playlist section + Play All dikhe
scenario('festival home page par Bollywood playlist section dikhta hai', {
  setup: {
    database: [
      {
        table: 'site_settings',
        rows: [
          { config_key: 'festival_enabled', config_value: 'true' },
          { config_key: 'festival_name', config_value: 'Diwali' },
        ],
      },
    ],
  },
}, async ({ page }) => {
  await step('home par festival playlist section render hota hai', async () => {
    await page.goto('/');
    await expect(page.getByTestId('festival-playlist')).toBeVisible();
    await expect(page.getByTestId('festival-playlist-title')).toContainText('Diwali Bollywood Mix');
  });

  await step('Play All + shuffle buttons maujood hain', async () => {
    await expect(page.getByTestId('festival-playlist-play')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Shuffle' })).toBeVisible();
  });
});
