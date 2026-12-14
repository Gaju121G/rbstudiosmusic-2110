import { scenario, step, expect } from 'kliv-scenario';

// @kliv-spec-derived — user intent: "2 baar login wrong karta hain to device 24
// hour ke liye block hota hain to usme appeal ka option add karo admin ko send ho
// admin use approved kiya to turant device unlock ho jaye" — poora journey
scenario('device block appeal — block, appeal, admin approve, turant unlock', {
  setup: {
    groups: [{ key: 'studio_operators', name: 'Studio Operators' }],
    users: {
      admin: { name: 'Studio Admin', groups: ['tenant_admin', 'studio_operators'] },
      visitor: { name: 'Blocked Visitor' },
    },
  },
}, async ({ users }) => {
  const { admin, visitor } = users;

  await step('2 galat login ke baad device 5-minute ka block hota hai (auto unlock)', async () => {
    await visitor.page.goto('/login');
    await visitor.page.getByTestId('login-email').fill('wrong.account@rbstudiosmusic.site');
    await visitor.page.getByTestId('login-password').fill('TotallyWrong#99x');
    await visitor.page.getByTestId('login-submit').click();
    await visitor.page.getByTestId('login-password').fill('StillWrong#88y');
    await visitor.page.getByTestId('login-submit').click();
    await expect(visitor.page.getByTestId('device-blocked-screen')).toBeVisible();
  });

  await step('blocked screen par appeal form dikhta hai', async () => {
    await expect(visitor.page.getByTestId('device-appeal-card')).toBeVisible();
  });

  await step('visitor appeal bhejta hai — admin ke paas pahunchti hai', async () => {
    await visitor.page.getByTestId('appeal-email-input').fill(visitor.email);
    await visitor.page.getByTestId('appeal-reason-input').fill('Password bhool gaya tha, galti se galat daala. Mera account hai, please unlock karein.');
    await visitor.page.getByTestId('appeal-submit').click();
    await expect(visitor.page.getByTestId('appeal-status-pending')).toBeVisible();
  });

  await step('admin ko Device Appeals me appeal dikhti hai — approve karta hai', async () => {
    await admin.page.goto('/admin');
    await admin.page.getByTestId('studio-tool-device-appeals').click();
    await expect(admin.page.getByTestId('admin-device-appeals')).toBeVisible();
    await expect(admin.page.getByText(visitor.email).first()).toBeVisible();
    await admin.page.getByTestId('appeal-approve-btn').click();
    await expect(admin.page.getByText('Device unlock ho gaya')).toBeVisible();
  });

  await step('visitor turant unlock — login form wapas aa jaata hai', async () => {
    await visitor.page.getByRole('button', { name: 'Abhi check karo' }).click();
    await expect(visitor.page.getByTestId('appeal-status-approved')).toBeVisible();
    await expect(visitor.page.getByTestId('device-blocked-screen')).toBeHidden();
    await expect(visitor.page.getByTestId('login-email')).toBeVisible();
  });
});
