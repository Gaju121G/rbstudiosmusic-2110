import { scenario, step, expect } from 'kliv-scenario';

// @kliv-spec-derived — user intent: "festival theme ke istemal se music list
// aaye song play ho" — festival theme ON hone par sab pages par floating
// music dock dikhe, kholne par studio ke live songs ki playlist aaye
scenario('festival theme par music player dock khulta hai aur songs list aati hai', {
  setup: {
    database: [
      {
        table: 'site_settings',
        rows: [
          { config_key: 'festival_enabled', config_value: 'true' },
          { config_key: 'festival_name', config_value: 'Diwali' },
        ],
      },
      {
        table: 'tracks',
        rows: [
          {
            title: 'Diwali Dance Hit',
            singer: 'Test Artist',
            status: 'live',
            audio_file: '/content/music/test-diwali.mp3',
            streams: 250,
          },
        ],
      },
    ],
  },
}, async ({ page }) => {
  await step('home par festival music dock ka floating button dikhta hai', async () => {
    await page.goto('/');
    await expect(page.getByTestId('festival-music-dock')).toBeVisible();
  });

  await step('dock kholne par Diwali playlist panel khulta hai', async () => {
    await page.getByTestId('festival-music-dock').click();
    await expect(page.getByTestId('festival-music-panel')).toBeVisible();
    await expect(page.getByText('Diwali Music')).toBeVisible();
  });

  await step('studio ka live song list me aata hai — play button ke saath', async () => {
    await expect(page.getByText('Diwali Dance Hit').first()).toBeVisible();
    await expect(page.getByTestId('festival-dock-song-0')).toBeVisible();
  });
});
