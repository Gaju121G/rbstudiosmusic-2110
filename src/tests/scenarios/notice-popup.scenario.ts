import { scenario, step, expect } from 'kliv-scenario';

// @kliv-spec-derived — user intent: "admin popup create close kar sake jo artist
// label ke dashboard main stylish dikhe, close ka option ho" — admin popup banata
// hai → artist dashboard par dikhta hai → close karta hai → admin re-show par wapas
scenario('admin notice popup — artist dashboard par dikhta aur close hota hai', {
  setup: {
    groups: [{ key: 'studio_operators', name: 'Studio Operators' }],
    users: {
      admin: { name: 'Studio Admin', groups: ['tenant_admin', 'studio_operators'] },
      artist: { name: 'Popup Artist' },
    },
  },
}, async ({ users }) => {
  const { admin, artist } = users;

  await step('admin overview me Notice Popup tool dikhta hai', async () => {
    await admin.page.goto('/admin');
    await expect(admin.page.getByTestId('studio-tool-notice-popup')).toBeVisible();
  });

  await step('admin stylish popup banata hai — live preview ke saath', async () => {
    await admin.page.getByTestId('studio-tool-notice-popup').click();
    await expect(admin.page.getByTestId('admin-popup-manager')).toBeVisible();
    await admin.page.getByTestId('popup-title-input').fill('New Feature — Revenue Reports Live!');
    await admin.page.getByTestId('popup-message-input').fill('Aaj se aapke dashboard par revenue reports live hain — apna report check karein!');
    await admin.page.getByTestId('popup-emoji-🚀').click();
    await admin.page.getByTestId('popup-style-gold').click();
    await expect(admin.page.getByTestId('popup-preview')).toBeVisible();
    await admin.page.getByTestId('popup-save-btn').click();
    await expect(admin.page.getByText('Popup live ho gaya')).toBeVisible();
  });

  await step('artist ke dashboard par stylish popup dikhta hai', async () => {
    await artist.page.goto('/dashboard');
    await expect(artist.page.getByTestId('dashboard-popup')).toBeVisible();
    await expect(artist.page.getByTestId('dashboard-popup-title')).toContainText('Revenue Reports Live');
    await expect(artist.page.getByTestId('dashboard-popup-message')).toContainText('revenue reports');
  });

  await step('artist popup close kar deta hai — Close button se', async () => {
    await artist.page.getByTestId('dashboard-popup-close-btn').click();
    await expect(artist.page.getByTestId('dashboard-popup')).toBeHidden();
  });

  await step('page reload par popup dobara nahi dikhta (band = band)', async () => {
    await artist.page.goto('/dashboard');
    await expect(artist.page.getByTestId('dashboard-popup')).toBeHidden();
  });

  await step('admin "sabko phir se dikhao" kare to artist ko wapas dikhta hai', async () => {
    await admin.page.goto('/admin');
    await admin.page.getByTestId('studio-tool-notice-popup').click();
    await admin.page.getByTestId('popup-reshow-btn').click();
    await expect(admin.page.getByText('Sabko phir se dikhega')).toBeVisible();
    await artist.page.goto('/dashboard');
    await expect(artist.page.getByTestId('dashboard-popup')).toBeVisible();
    // cleanup: artist band kar de
    await artist.page.getByTestId('dashboard-popup-close-btn').click();
    await expect(artist.page.getByTestId('dashboard-popup')).toBeHidden();
  });
});
