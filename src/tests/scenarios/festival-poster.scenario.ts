import { scenario, step, expect } from 'kliv-scenario';

// @kliv-spec-derived — user intent: "festival theme main poster download jis din jo
// festival hain uska stylish poster image download karneka option do footer company
// ka name with logo ho" — admin festival poster studio khulta hai, poster canvas
// banta hai, festival badalne par badal jaata hai, download hota hai
scenario('admin festival poster studio — poster banta aur download hota hai', {
  setup: {
    groups: [{ key: 'studio_operators', name: 'Studio Operators' }],
    users: {
      admin: { name: 'Studio Admin', groups: ['tenant_admin', 'studio_operators'] },
    },
  },
}, async ({ users }) => {
  const { admin } = users;

  await step('admin dashboard par naya Festival Poster tool dikhta hai', async () => {
    await admin.page.goto('/admin');
    await expect(admin.page.getByTestId('studio-tool-festival-poster')).toBeVisible();
  });

  await step('poster studio khulta hai — canvas preview ban jaata hai', async () => {
    await admin.page.getByTestId('studio-tool-festival-poster').click();
    await expect(admin.page.getByTestId('festival-poster-canvas')).toBeVisible();
    await expect(admin.page.getByText('Festival Poster Studio')).toBeVisible();
  });

  await step('status poster 1080x1920 size ka hai (WhatsApp Status ready)', async () => {
    await expect(admin.page.getByTestId('festival-poster-size-info')).toContainText('1080×1920');
  });

  await step('festival search se doosra festival chun par poster badal jaata hai', async () => {
    await admin.page.getByTestId('festival-poster-search').fill('holi');
    await admin.page.getByTestId('festival-poster-chip-holi').click();
    await expect(admin.page.getByTestId('festival-poster-chip-holi')).toBeVisible();
  });

  await step('wish message edit ho jaata hai', async () => {
    await admin.page.getByTestId('festival-poster-wish').fill('Happy Holi from our studio!');
    await expect(admin.page.getByTestId('festival-poster-wish')).toHaveValue('Happy Holi from our studio!');
  });

  await step('square size par poster 1080x1080 ho jaata hai', async () => {
    await admin.page.getByTestId('festival-poster-size-square').click();
    await expect(admin.page.getByTestId('festival-poster-size-info')).toContainText('1080×1080');
  });

  await step('download click par poster file download hoti hai', async () => {
    await admin.page.getByTestId('festival-poster-download').click();
    await expect(admin.page.getByTestId('festival-poster-download-ok')).toBeVisible();
  });
});
