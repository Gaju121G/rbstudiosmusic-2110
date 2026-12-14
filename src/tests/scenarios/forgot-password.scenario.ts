import { scenario, step, expect } from 'kliv-scenario';

// @kliv-spec-derived — user intent: "login page forget password page real working
// create karo jo password change ho jaye" — email step, code step, aur real
// server-side code check (galat code reject hota hai)
scenario('forgot password — email par code ka flow working hai', {
  setup: {
    users: {
      artist: { name: 'Forgetful Artist' },
    },
  },
}, async ({ users }) => {
  const { artist } = users;

  await step('login page se forgot password page khulta hai', async () => {
    await artist.page.goto('/login');
    await artist.page.getByText('Forgot password?').click();
    await expect(artist.page.getByTestId('forgot-step-email')).toBeVisible();
  });

  await step('email daal kar code request karta hai — code step khulta hai', async () => {
    await artist.page.getByTestId('forgot-email-input').fill(artist.email);
    await artist.page.getByTestId('forgot-send-code').click();
    await expect(artist.page.getByTestId('forgot-step-reset')).toBeVisible();
  });

  await step('galat code par server reject karta hai (real verification)', async () => {
    await artist.page.getByTestId('forgot-otp-input').fill('000000');
    await artist.page.getByTestId('forgot-newpass-input').fill('NewStrongPass#123');
    await artist.page.getByTestId('forgot-confirmpass-input').fill('NewStrongPass#123');
    await artist.page.getByTestId('forgot-reset-btn').click();
    // server-side check fail — done step par nahi jaata + inline error dikhta hai
    await expect(artist.page.getByTestId('forgot-step-done')).toBeHidden();
    await expect(artist.page.getByTestId('forgot-reset-error')).toBeVisible();
  });

  await step('resend option available hai', async () => {
    await expect(artist.page.getByTestId('forgot-resend')).toBeVisible();
  });
});
