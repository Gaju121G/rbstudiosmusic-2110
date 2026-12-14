import { scenario, step, expect } from 'kliv-scenario';

// @kliv-spec-derived — user intent: "home page par poster dikhe song poster slide ho song play sune"
scenario('home page shows song posters with play option', {
  setup: {
    database: [
      {
        table: 'tracks',
        rows: [
          {
            title: 'Scenario Poster Song',
            singer: 'Test Artist',
            status: 'live',
            audio_file: '/content/music/test-song.mp3',
            streams: 500,
            earnings: 12,
          },
        ],
      },
    ],
  },
}, async ({ page }) => {
  await step('song posters section render hota hai', async () => {
    await page.goto('/');
    await expect(page.getByTestId('song-posters-section')).toBeVisible();
  });

  await step('seeded song ka poster + title dikhta hai', async () => {
    await expect(page.getByTestId('now-song-title')).toContainText('Scenario Poster Song');
  });
  await step('play button maujood hai — gaana suna ja sake', async () => {
    await expect(page.getByTestId('play-btn')).toBeVisible();
  });

  // @kliv-spec-derived — user intent: "Throwback Thursday Music right side se dikhao"
  await step('throwback thursday music panel dikhta hai', async () => {
    await expect(page.getByTestId('throwback-panel')).toBeVisible();
    await expect(page.getByText('Throwback Thursday')).toBeVisible();
  });

  // @kliv-spec-derived — user intent: "Throwback Thursday music popup right dikhao"
  await step('right-side throwback popup khul kar band hota hai', async () => {
    await page.getByTestId('throwback-open-btn').click();
    await expect(page.getByTestId('throwback-popup')).toBeVisible();
    await page.getByTestId('throwback-close').click();
    await expect(page.getByTestId('throwback-open-btn')).toBeVisible();
  });

  await step('play button maujood hai — gaana suna ja sake', async () => {
    await expect(page.getByTestId('play-btn')).toBeVisible();
  });
});

// @kliv-spec-derived — user intent: "online google se real article nikal news paper ads create kare aur slide ho"
scenario('home page shows live newspaper news section', { setup: {} }, async ({ page }) => {
  await step('news ads masthead render hota hai', async () => {
    await page.goto('/');
    await expect(page.getByTestId('news-ads-section')).toBeVisible();
    await expect(page.getByText('RB MUSIC TIMES')).toBeVisible();
  });
});