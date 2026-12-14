import { scenario, step, expect } from 'kliv-scenario';

// @kliv-spec-derived — from user intent: "ip block device admin dashboard main option dikhao,
// unblock device ka bhi all options" — admin ko dashboard se IP/Device block + unblock milna chahiye
scenario('admin can block and unblock an IP from the device security page', { setup: {} }, async ({ kliv }) => {
  const admin = await kliv.actor({ name: 'Studio Admin', groups: ['tenant_admin'] });

  await step('admin dashboard shows the IP & Device Block option at top', async () => {
    await admin.page.goto('/admin');
    await expect(admin.page.getByTestId('studio-tool-device-security')).toBeVisible();
  });

  await step('button opens the IP & Device Block page', async () => {
    await admin.page.getByTestId('studio-tool-device-security').click();
    await expect(admin.page.getByRole('heading', { name: 'IP & Device Block' })).toBeVisible();
    await expect(admin.page.getByText('Manually Block karo')).toBeVisible();
  });

  await step('admin manually blocks an IP — appears in active blocks', async () => {
    await admin.page.getByLabel('Block Value').fill('203.0.113.77');
    await admin.page.getByLabel('Block Reason').fill('Spam test');
    await admin.page.getByTestId('device-block-submit').click();
    await expect(admin.page.getByTestId('active-blocks').getByText('203.0.113.77')).toBeVisible();
  });

  await step('unblock moves the IP to history', async () => {
    await admin.page.getByTestId('active-blocks').getByRole('button', { name: 'Unblock' }).first().click();
    await expect(admin.page.getByTestId('active-blocks').getByText('203.0.113.77')).toHaveCount(0);
    await expect(admin.page.getByTestId('inactive-blocks').getByText('203.0.113.77')).toBeVisible();
  });
});

scenario('regular artist cannot manage device blocks', { setup: {} }, async ({ kliv }) => {
  const artist = await kliv.actor({ name: 'Ravi Artist' });

  await step('device security page redirects non-admin to admin login', async () => {
    await artist.page.goto('/admin/device-security');
    await expect(artist.page).toHaveURL(/admin\/login/);
  });
});
