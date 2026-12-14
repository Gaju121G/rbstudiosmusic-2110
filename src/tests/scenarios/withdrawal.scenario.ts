import { scenario, step, expect } from 'kliv-scenario';

// @kliv-spec-derived — user intent: "artist lable dashboard jab withdraw karega to
// automatic 2% charge kar ke withdraw hoga" — poora payout journey end-to-end:
// balance zero → admin add → 2% fee → over-withdraw blocked (platform-enforced)
// → reject par auto-refund → paid
scenario('artist withdraw with 2% fee — sync, enforce, reject-refund, paid', {
  setup: {
    groups: [{ key: 'studio_operators', name: 'Studio Operators' }],
    users: {
      admin: { name: 'Studio Admin', groups: ['tenant_admin', 'studio_operators'] },
      artist: { name: 'Test Artist' },
    },
  },
}, async ({ users }) => {
  const { admin, artist } = users;

  await step('artist wallet starts at zero — withdraw disabled', async () => {
    await artist.page.goto('/dashboard/royalties');
    await expect(artist.page.getByTestId('royalty-wallet')).toBeVisible();
    await expect(artist.page.getByTestId('wallet-available')).toContainText('0.00');
    await expect(artist.page.getByTestId('withdraw-button')).toBeDisabled();
  });

  await step('admin opens Withdrawal Manager — earnings auto-sync runs', async () => {
    await admin.page.goto('/admin');
    await admin.page.getByTestId('studio-tool-withdrawal-manager').click();
    await expect(admin.page.getByTestId('withdrawal-manager')).toBeVisible();
    await expect(admin.page.getByTestId('pending-count')).toContainText('0');
  });

  await step('admin adds ₹1000 balance for the artist', async () => {
    await admin.page.getByTestId('grant-artist-select').click();
    await admin.page.getByRole('option', { name: artist.email }).click();
    await admin.page.getByTestId('grant-amount').fill('1000');
    await admin.page.getByTestId('manual-grant-btn').click();
    await expect(admin.page.getByText('Balance Added')).toBeVisible();
  });

  await step('artist sees ₹1000 verified balance, adds quick payout method', async () => {
    await artist.page.goto('/dashboard');
    await artist.page.goto('/dashboard/royalties');
    await artist.page.getByTestId('wallet-refresh').click();
    await expect(artist.page.getByTestId('wallet-available')).toContainText('1000.00');
    await artist.page.getByTestId('withdraw-button').click();
    await expect(artist.page.getByTestId('quick-payment-input')).toBeVisible();
    await artist.page.getByTestId('quick-payment-input').fill('9876543210');
    await artist.page.getByTestId('save-quick-payment').click();
    await expect(artist.page.getByTestId('withdraw-amount')).toBeVisible();
  });

  await step('fee breakdown shows live 2% charge (₹500 → ₹10 → ₹490)', async () => {
    await artist.page.getByTestId('withdraw-amount').fill('500');
    await expect(artist.page.getByTestId('fee-breakdown')).toBeVisible();
    await expect(artist.page.getByTestId('fee-breakdown')).toContainText('₹10.00');
    await expect(artist.page.getByTestId('fee-breakdown')).toContainText('₹490.00');
  });

  await step('submit creates pending payout — success shows fee and net', async () => {
    await artist.page.getByTestId('submit-withdrawal').click();
    await expect(artist.page.getByTestId('success-fee')).toContainText('₹10.00');
    await expect(artist.page.getByTestId('success-net')).toContainText('₹490.00');
  });

  await step('over-withdrawal attempt — ₹1000 maangta hai jab balance ₹500 hai', async () => {
    await artist.page.goto('/dashboard');
    await artist.page.goto('/dashboard/royalties');
    await artist.page.getByTestId('wallet-refresh').click();
    await expect(artist.page.getByTestId('wallet-available')).toContainText('500.00');
    await artist.page.getByTestId('withdraw-button').click();
    await artist.page.getByTestId('withdraw-amount').fill('1000');
    await artist.page.getByTestId('submit-withdrawal').click();
  });

  await step('platform rule ne over-withdrawal block kiya (server-enforced)', async () => {
    await expect(artist.page.getByTestId('withdraw-error')).toContainText('Verified withdrawable balance kam hai');
  });

  await step('admin rejects the pending request — balance auto-refunds', async () => {
    await admin.page.goto('/');
    await admin.page.goto('/admin');
    await admin.page.getByTestId('studio-tool-withdrawal-manager').click();
    await expect(admin.page.getByTestId('pending-count')).toContainText('1');
    await admin.page.getByRole('button', { name: 'Reject' }).first().click();
    await admin.page.getByPlaceholder('Reason if rejecting...').fill('Galat details');
    await admin.page.getByTestId('dialog-reject-btn').click();
    await expect(admin.page.getByText('Rejected ✓ Balance Refund')).toBeVisible();
  });

  await step('artist balance restored to ₹1000 — history shows rejected with reason', async () => {
    await artist.page.goto('/dashboard');
    await artist.page.goto('/dashboard/royalties');
    await artist.page.getByTestId('wallet-refresh').click();
    await expect(artist.page.getByTestId('wallet-available')).toContainText('1000.00');
    await expect(artist.page.getByText('Rejected')).toBeVisible();
    await expect(artist.page.getByText(/Reason: Galat details/)).toBeVisible();
  });

  await step('artist withdraws again — admin marks it paid', async () => {
    await artist.page.getByTestId('withdraw-button').click();
    await artist.page.getByTestId('withdraw-amount').fill('500');
    await artist.page.getByTestId('submit-withdrawal').click();
    await expect(artist.page.getByTestId('success-net')).toContainText('₹490.00');

    await admin.page.goto('/');
    await admin.page.goto('/admin');
    await admin.page.getByTestId('studio-tool-withdrawal-manager').click();
    await admin.page.getByRole('button', { name: 'Mark Paid' }).first().click();
    await admin.page.getByTestId('dialog-paid-btn').click();
    await expect(admin.page.getByText('Marked Paid')).toBeVisible();
  });

  await step('artist sees Paid status and ₹500 balance left', async () => {
    await artist.page.goto('/dashboard');
    await artist.page.goto('/dashboard/royalties');
    await expect(artist.page.getByText('Paid').first()).toBeVisible();
    await artist.page.getByTestId('wallet-refresh').click();
    await expect(artist.page.getByTestId('wallet-available')).toContainText('500.00');
  });
});
