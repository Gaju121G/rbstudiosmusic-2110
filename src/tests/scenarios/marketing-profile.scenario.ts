import { scenario, step, expect } from 'kliv-scenario';

// @kliv-spec-derived — user intent: "social media accounts link kar diya fir bhi
// profile link nahi please activate karo marketing hub option main" — social
// accounts link karo → Marketing Hub me profile link ACTIVATE ho jaye → public
// page khule jisme links dikhen
scenario('marketing hub — social link karo, profile link activate ho jaye', {
  setup: {
    users: {
      artist: { name: 'Social Artist' },
    },
  },
}, async ({ users }) => {
  const { artist } = users;

  await step('Marketing Hub me profile link abhi INACTIVE hai', async () => {
    await artist.page.goto('/dashboard/marketing-hub');
    await expect(artist.page.getByTestId('marketing-profile-card')).toBeVisible();
    await expect(artist.page.getByTestId('marketing-profile-card')).toContainText('INACTIVE');
  });

  await step('Social Media page par Instagram account link karta hai', async () => {
    await artist.page.goto('/dashboard/social-media');
    await artist.page.getByTestId('social-instagram-input').fill('https://instagram.com/social_artist_official');
    await artist.page.getByTestId('social-save-btn').click();
    await expect(artist.page.getByText('Social accounts save ho gaye')).toBeVisible();
  });

  await step('profile link ACTIVATE ho gaya — URL + copy dikhta hai', async () => {
    await expect(artist.page.getByTestId('profile-link-card')).toBeVisible();
    await expect(artist.page.getByTestId('profile-link-card')).toContainText('ACTIVATED');
    await expect(artist.page.getByTestId('profile-link-url')).toBeVisible();
  });

  await step('Marketing Hub ab ACTIVATED dikhata hai', async () => {
    await artist.page.goto('/dashboard/marketing-hub');
    await expect(artist.page.getByTestId('marketing-profile-card')).toContainText('ACTIVATED');
  });

  await step('public profile page khulta hai — social links dikhte hain', async () => {
    await artist.page.goto(`/artist/${artist.uuid}`);
    await expect(artist.page.getByTestId('artist-page-name')).toBeVisible();
    await expect(artist.page.getByTestId('artist-page-links')).toBeVisible();
    await expect(artist.page.getByTestId('artist-page-links')).toContainText('Instagram');
  });
});
