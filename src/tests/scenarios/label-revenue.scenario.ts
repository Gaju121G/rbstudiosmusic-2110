import { scenario, step, expect } from 'kliv-scenario';

// @kliv-spec-derived — user intent: "Label Revenue Report sirf uska hi data show all nahi"
// — label dashboard ka revenue card SIRF label ke apne songs ki entries dikhata hai,
//   chahe user admin group ka ho jo access rules se sab kuch dekh sakta ho.
//   Doosre artists/labels ki seeded entries is card me nahi aa sakti.
scenario('label revenue report sirf label ka apna data dikhata hai', {
  setup: {
    database: [
      {
        table: 'revenue_entries',
        rows: [
          {
            report_id: 9001,
            artist_user_uuid: 'foreign-artist-uuid-aaaa',
            song_name_raw: 'Doosre Artist Ka Gaana',
            track_title: 'Doosre Artist Ka Gaana',
            platform: 'Spotify',
            period_start: '2026-09-01',
            period_end: '2026-09-30',
            streams: 50000,
            gross_revenue: 5000,
            artist_share: 3500,
            matched: 1,
          },
          {
            report_id: 9001,
            artist_user_uuid: 'foreign-label-uuid-bbbb',
            song_name_raw: 'Doosre Label Ki Dhun',
            track_title: 'Doosre Label Ki Dhun',
            platform: 'JioSaavn',
            period_start: '2026-09-01',
            period_end: '2026-09-30',
            streams: 30000,
            gross_revenue: 3000,
            artist_share: 2100,
            matched: 1,
          },
        ],
      },
    ],
  },
}, async ({ kliv }) => {
  // tenant_admin group wala user access rules se saari entries dekh sakta hai —
  // isliye yahi asli test hai ki dashboard apne aap sirf apna data maangta hai
  const labelOwner = await kliv.actor({ name: 'Raj Label Owner', groups: ['tenant_admin'] });

  await step('label dashboard khulta hai', async () => {
    await labelOwner.page.goto('/dashboard/label');
    await expect(labelOwner.page.getByText('Premium Record Label')).toBeVisible();
  });

  await step('dashboard ke sections load ho jaate hain', async () => {
    // ek aur page par jaake wapas aao — revenue query tak poori tarah chal chuki ho
    await labelOwner.page.goto('/dashboard');
    await labelOwner.page.goto('/dashboard/label');
    await expect(labelOwner.page.getByText('Premium Record Label')).toBeVisible();
  });

  await step('doosron ke songs ka revenue card me nahi aata', async () => {
    await expect(labelOwner.page.getByTestId('label-revenue-card')).toHaveCount(0);
    await expect(labelOwner.page.getByText('Doosre Artist Ka Gaana')).toHaveCount(0);
    await expect(labelOwner.page.getByText('Doosre Label Ki Dhun')).toHaveCount(0);
  });
});

// @kliv-spec-derived — same rule artist dashboard par bhi
scenario('artist revenue card bhi sirf apna data dikhata hai', {
  setup: {
    database: [
      {
        table: 'revenue_entries',
        rows: [
          {
            report_id: 9002,
            artist_user_uuid: 'foreign-artist-uuid-cccc',
            song_name_raw: 'Kisi Aur Ki Raat',
            track_title: 'Kisi Aur Ki Raat',
            platform: 'Gaana',
            period_start: '2026-08-01',
            period_end: '2026-08-31',
            streams: 9000,
            gross_revenue: 900,
            artist_share: 630,
            matched: 1,
          },
        ],
      },
    ],
  },
}, async ({ kliv }) => {
  const artistUser = await kliv.actor({ name: 'Meera Artist', groups: ['tenant_admin'] });

  await step('artist dashboard khulta hai', async () => {
    await artistUser.page.goto('/dashboard');
    await expect(artistUser.page.getByTestId('artist-revenue-card')).toHaveCount(0);
  });

  await step('doosre artist ka song dashboard par nahi dikhta', async () => {
    await artistUser.page.goto('/dashboard/label');
    await artistUser.page.goto('/dashboard');
    await expect(artistUser.page.getByTestId('artist-revenue-card')).toHaveCount(0);
    await expect(artistUser.page.getByText('Kisi Aur Ki Raat')).toHaveCount(0);
  });
});
