import { scenario, step, expect } from 'kliv-scenario';

// @kliv-spec-derived — user intent: "certificate option main song total stream
// wrong dikh rahi please fix karo sahi song stream dikhao" — certificate page ka
// Total Streams card ab tracks ke live streams se aata hai (sum logic ka unit
// test lib/streams.test.ts me hai; yahan verify hota hai ki page live path hi
// dikhata hai — profile ka stale number nahi)
scenario('certificate page live tracks se total streams dikhata hai', {
  setup: {
    users: {
      artist: { name: 'Stream Artist' },
    },
  },
}, async ({ users }) => {
  const { artist } = users;

  await step('certificate page route khulta hai', async () => {
    await artist.page.goto('/dashboard/certificate');
    // dashboard layout pehle aa jata hai — sidebar link ka naam "CertificateNEW" hai (NEW badge), isliye regex
    await expect(artist.page.getByRole('link', { name: /Certificate/ }).first()).toBeVisible();
  });

  await step('certificate page khulta hai', async () => {
    await expect(artist.page.getByText('Request Certificate')).toBeVisible();
  });

  await step('Total Streams card live-from-releases path se aata hai', async () => {
    await expect(artist.page.getByText('Total Streams')).toBeVisible();
    await expect(artist.page.getByText('live from your releases')).toBeVisible();
  });

  await step('releases + streams dono cards dikh rahe hain', async () => {
    // "Your Releases" page par do jagah aata hai (card + section heading) — .first()
    await expect(artist.page.getByText('Your Releases').first()).toBeVisible();
    await expect(artist.page.getByText('Total Streams').first()).toBeVisible();
  });
});
