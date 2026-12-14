import { scenario, step, expect } from 'kliv-scenario';

// @kliv-spec-derived — user intent: "new registration email par otp padni chahiye
// Email Verification real working hona chahiye" — register karne par OTP step
// aata hai aur galat code server-side reject hota hai
scenario('registration — email OTP verification step real me aata hai', {
  setup: {
    users: {
      visitor: { name: 'Signup Visitor' },
    },
  },
}, async ({ users, page: rootPage }) => {
  const page = users.visitor?.page || rootPage;
  const testEmail = `otp-artist-${Date.now()}@rbtest.dev`;

  await step('register form bharta hai — account banta hai', async () => {
    await page.goto('/register');
    await page.getByTestId('register-step-name').fill('OTP Test Artist');
    await page.getByTestId('register-step-email').fill(testEmail);
    await page.getByTestId('register-step-password').fill('StrongPass#2026');
    await page.getByTestId('register-step-submit').click();
    await expect(page.getByTestId('register-otp-step')).toBeVisible();
  });

  await step('OTP step par 6-digit box + resend dikhta hai', async () => {
    await expect(page.getByTestId('register-otp-input')).toBeVisible();
    await expect(page.getByTestId('register-otp-resend')).toBeVisible();
    await expect(page.getByText('Email par aaya code daalein', { exact: false })).toBeVisible();
  });

  await step('galat OTP par server reject karta hai — verification fail', async () => {
    await page.getByTestId('register-otp-input').fill('999999');
    await page.getByTestId('register-otp-verify').click();
    // OTP step par hi rukta hai (verified nahi hua) + inline error dikhta hai
    await expect(page.getByTestId('register-otp-step')).toBeVisible();
    await expect(page.getByTestId('register-verify-error')).toBeVisible();
  });
});
