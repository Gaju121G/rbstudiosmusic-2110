import { scenario, step, expect } from 'kliv-scenario';

// @kliv-spec-derived — user intent: "koi festival ho to automatic SMS/email/WhatsApp
// jaye — admin panel me control ho" — admin tool khulta hai, aaj ka festival/
// aane wala festival dikhata hai, teeno channels ka preview milta hai.
scenario('festival wishes — admin tool aaj ka festival dikhata hai', {
  setup: {
    groups: [{ key: 'studio_operators', name: 'Studio Operators' }],
    users: {
      admin: { name: 'Greeting Admin', groups: ['tenant_admin', 'studio_operators'] },
    },
  },
}, async ({ users }) => {
  const { admin } = users;

  await step('admin overview me Festival Wishes tool dikhta hai', async () => {
    await admin.page.goto('/admin');
    await expect(admin.page.getByTestId('studio-tool-festival-greetings')).toBeVisible();
  });

  await step('tool khulte par aaj ka festival panel dikhta hai', async () => {
    await admin.page.getByTestId('studio-tool-festival-greetings').click();
    await expect(admin.page.getByTestId('festival-greetings-panel')).toBeVisible();
    await expect(admin.page.getByText('Aaj ka Festival')).toBeVisible();
  });

  await step('teeno channels ke buttons available hain — preview, test, send', async () => {
    await expect(admin.page.getByTestId('festival-preview-btn')).toBeVisible();
    await expect(admin.page.getByTestId('festival-test-btn')).toBeVisible();
    await expect(admin.page.getByTestId('festival-send-btn')).toBeVisible();
  });

  await step('preview me Email, SMS aur WhatsApp design dikhta hai', async () => {
    await admin.page.getByTestId('festival-preview-btn').click();
    await expect(admin.page.getByTestId('festival-preview-panel')).toBeVisible();
    await expect(admin.page.getByText('Email', { exact: false }).first()).toBeVisible();
  });

  await step('WhatsApp setup instructions dikhte hain (Green API free)', async () => {
    await expect(admin.page.getByText('Green API', { exact: false }).first()).toBeVisible();
    await expect(admin.page.getByText('QR scan', { exact: false }).first()).toBeVisible();
  });
});
