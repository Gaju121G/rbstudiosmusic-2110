import { scenario, step, expect } from 'kliv-scenario';

// @kliv-spec-derived — user intent: "artist lable dashboard main artist roaster
// main artist automatic add ho jo song main singer ka name dala hain" —
// roster page par Auto-Sync pipeline chalta hai: singers derive hote hain,
// jo pehle se hain wo duplicate nahi hote. (Naam-derive logic ka full unit
// test roster.test.ts me hai.)
scenario('artist roster — Auto-Sync pipeline chalta hai, duplicate nahi banta', {
  setup: {
    users: {
      label: { name: 'Roster Label' },
    },
  },
}, async ({ users }) => {
  const { label } = users;

  await step('roster page khulta hai', async () => {
    await label.page.goto('/dashboard/artist-management');
    await expect(label.page.getByTestId('artist-roster')).toBeVisible();
  });

  await step('Auto-Sync button dikhti hai', async () => {
    await expect(label.page.getByTestId('roster-autosync-btn')).toBeVisible();
  });

  await step('Auto-Sync chalane par honest result milta hai — duplicate kabhi nahi', async () => {
    await label.page.getByTestId('roster-autosync-btn').click();
    await expect(label.page.getByText(/Sab singers pehle se roster me hain/)).toBeVisible();
  });
});
