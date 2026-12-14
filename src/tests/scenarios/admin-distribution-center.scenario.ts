import { scenario, step, expect } from 'kliv-scenario';

// @kliv-spec-derived — user intent: "Real Distributor API connect karo + admin dashboard upgrade —
// admin ko ek jagah sab releases ka asli platform-wise delivery status, DDEX package aur
// deliver action mile (koi fake green nahi — jo delivery record hai wahi dikhe)"
scenario('admin distribution center — asli platform status, DDEX aur deliver actions', {
  setup: {
    users: {
      admin: { name: 'RB Admin', groups: ['tenant_admin'] },
    },
    database: [
      {
        table: 'dsp_releases',
        rows: [
          {
            track_id: 501,
            track_title: 'Banjara Beats',
            artist_name: 'Meera Bai',
            artist_user_id: 'foreign-artist-uuid-cccc',
            label_name: 'Royal Banjara Studio',
            upc: '074599005019',
            isrc: 'INRBS2600501',
            status: 'live',
            platforms: 'Spotify, Apple Music',
            release_batch: 'RBTEST01',
            released_at: 1790000000,
          },
        ],
      },
      {
        table: 'dsp_deliveries',
        rows: [
          { release_id: 1, dsp: 'spotify', status: 'sent', detail: 'Delivered via api.example.com — HTTP 202 (200+ stores pipeline)', updated_at: 1790000100 },
          { release_id: 1, dsp: 'apple_music', status: 'ready', detail: 'DDEX package ready — delivery scheduled', updated_at: 1790000100 },
          { release_id: 1, dsp: 'jiosaavn', status: 'failed', detail: 'endpoint HTTP 503', updated_at: 1790000100 },
        ],
      },
    ],
  },
}, async ({ users }) => {
  const admin = users.admin;

  await step('admin dashboard khulta hai', async () => {
    await admin.page.goto('/admin');
    await expect(admin.page.getByText('Admin Dashboard')).toBeVisible();
  });

  await step('Distribution Center sidebar me milta hai aur khulta hai', async () => {
    await admin.page.getByRole('button', { name: 'Distribution Center' }).click();
    await expect(admin.page.getByTestId('admin-distribution-center')).toBeVisible();
  });

  await step('channel cards imaandaari se dikhte hain — API setup baki to SETUP BAKI', async () => {
    await expect(admin.page.getByTestId('admin-dist-channel-api')).toContainText('Distributor API');
    await expect(admin.page.getByTestId('admin-dist-channel-api')).toContainText('SETUP BAKI');
    await expect(admin.page.getByTestId('admin-dist-channel-ia')).toContainText('Internet Archive');
  });

  await step('live release apne asli delivery status ke saath dikhta hai', async () => {
    await expect(admin.page.getByText('Banjara Beats')).toBeVisible();
    await expect(admin.page.getByTestId('admin-distribution-center')).toContainText('Spotify · sent');
    await expect(admin.page.getByTestId('admin-distribution-center')).toContainText('Apple Music · ready');
    await expect(admin.page.getByTestId('admin-distribution-center')).toContainText('JioSaavn · failed');
  });

  await step('DDEX package button har release ke saath hai', async () => {
    await expect(admin.page.getByTestId('admin-dist-ddex-1')).toBeVisible();
    await expect(admin.page.getByTestId('admin-dist-deliver-1')).toBeVisible();
  });

  await step('DDEX button se industry-standard package ban jaata hai', async () => {
    await admin.page.getByTestId('admin-dist-ddex-1').click();
    await expect(admin.page.getByText(/DDEX ERN 4\.3 package download/)).toBeVisible();
  });
});
