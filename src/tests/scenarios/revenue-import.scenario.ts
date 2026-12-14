import { scenario, step, expect } from 'kliv-scenario';

// 36 tracks ka batch — module scope me bana taaki setup declaration me sirf
// plain data reference rahe (inline Array.from world setup me atka deta hai)
const BATCH_TRACKS = Array.from({ length: 36 }, (_, i) => ({
  title: 'Batch Song ' + (i + 1),
  singer: 'Bulk Artist',
  status: 'approved',
  earnings: 0,
  streams: 0,
}));

scenario('studio admin opens the revenue import page', { setup: {} }, async ({ kliv }) => {
  const admin = await kliv.actor({ name: 'Studio Admin', groups: ['tenant_admin'] });

  await step('admin revenue import page renders with steps', async () => {
    await admin.page.goto('/admin/revenue-import');
    await expect(admin.page.getByText('Step 1 — Data laao (file ya paste)')).toBeVisible();
    await expect(admin.page.getByText('Step 2 — Period & Platform')).toBeVisible();
    await expect(admin.page.getByText('Recent Imports')).toBeVisible();
  });

  await step('60/40 split explainer visible', async () => {
    await expect(admin.page.getByText('song name se automatic match')).toBeVisible();
    await expect(admin.page.getByRole('button', { name: 'Parse Pasted Data' })).toBeVisible();
  });

  await step('paste data parse button visible', async () => {
    await expect(admin.page.getByRole('button', { name: 'Parse Pasted Data' })).toBeVisible();
  });
});

scenario('admin dashboard shows revenue import & festival theme options', { setup: {} }, async ({ kliv }) => {
  const admin = await kliv.actor({ name: 'Studio Admin', groups: ['tenant_admin'] });

  await step('both studio tools visible at top of admin dashboard', async () => {
    await admin.page.goto('/admin');
    await expect(admin.page.getByTestId('studio-tool-revenue-import')).toBeVisible();
    await expect(admin.page.getByTestId('studio-tool-festival-theme')).toBeVisible();
  });

  await step('revenue import button opens the import page', async () => {
    await admin.page.getByTestId('studio-tool-revenue-import').click();
    await expect(admin.page.getByText('Step 1 — Data laao (file ya paste)')).toBeVisible();
  });

  await step('festival theme button opens the theme dialog', async () => {
    await admin.page.goto('/admin');
    await admin.page.getByTestId('studio-tool-festival-theme').click();
    await expect(admin.page.getByRole('button', { name: 'Save Theme' })).toBeVisible();
  });
});

scenario('non-admin cannot open revenue import', { setup: {} }, async ({ kliv }) => {
  const artist = await kliv.actor({ name: 'Ravi Artist' });

  await step('redirects to admin login', async () => {
    await artist.page.goto('/admin/revenue-import');
    await expect(artist.page).toHaveURL(/admin\/login/);
  });
});

scenario('festival theme banner shows on home page when enabled', {
  setup: {
    database: [
      {
        table: 'site_settings',
        rows: [
          { config_key: 'festival_enabled', config_value: 'true' },
          { config_key: 'festival_name', config_value: 'Diwali' },
        ],
      },
    ],
  },
}, async ({ page }) => {
  await step('home page shows stylish festival banner + hero', async () => {
    await page.goto('/');
    await expect(page.getByTestId('festival-banner')).toBeVisible();
    await expect(page.getByTestId('festival-banner').getByText('Diwali')).toBeVisible();
    await expect(page.getByTestId('festival-hero')).toBeVisible();
    await expect(page.getByText('Happy Diwali')).toBeVisible();
  });

  // @kliv-spec-derived — user intent: "festival home page par more attractive design"
  // — hero me medallion, CTA buttons aur wishes marquee hona chahiye
  await step('festival hero has attractive design elements', async () => {
    await expect(page.getByTestId('festival-hero-cta')).toBeVisible();
    await expect(page.getByTestId('festival-hero-cta-2')).toBeVisible();
    await expect(page.getByTestId('festival-hero-marquee')).toBeVisible();
    await expect(page.getByTestId('festival-hero-medallion')).toBeVisible();
  });
});

scenario('festival theme off by default — no banner', {
  setup: {
    database: [
      // neutral seed row — festival_enabled abhi bhi set NAHI hai, test waisa hi hai
      { table: 'site_settings', rows: [{ config_key: 'world_seed', config_value: '1' }] },
    ],
  },
}, async ({ page }) => {
  await step('home page has no festival banner', async () => {
    await page.goto('/');
    await expect(page.getByTestId('festival-banner')).toHaveCount(0);
    await expect(page.getByTestId('festival-hero')).toHaveCount(0);
  });
});

scenario('festival theme does not hide the artist dashboard menu', {
  setup: {
    database: [
      {
        table: 'site_settings',
        rows: [
          { config_key: 'festival_enabled', config_value: 'true' },
          { config_key: 'festival_name', config_value: 'Diwali' },
        ],
      },
    ],
  },
}, async ({ kliv }) => {
  const artist = await kliv.actor({ name: 'Meera Artist' });

  await step('festival banner shows above dashboard', async () => {
    await artist.page.goto('/dashboard');
    await expect(artist.page.getByTestId('festival-banner')).toBeVisible();
  });

  await step('sidebar menu stays visible and usable below the banner', async () => {
    await expect(artist.page.getByRole('link', { name: 'Overview' }).first()).toBeVisible();
    await expect(artist.page.getByRole('link', { name: 'Royalties' }).first()).toBeVisible();
  });

  await step('menu navigation still works with festival on', async () => {
    await artist.page.getByRole('link', { name: 'Royalties' }).first().click();
    await expect(artist.page).toHaveURL(/royalties/);
  });
});

scenario('admin festival dialog lists every festival option', { setup: {} }, async ({ kliv }) => {
  const admin = await kliv.actor({ name: 'Studio Admin', groups: ['tenant_admin'] });

  await step('dialog opens with all festival chips', async () => {
    await admin.page.goto('/admin');
    await admin.page.getByTestId('studio-tool-festival-theme').click();
    await expect(admin.page.getByRole('button', { name: 'Save Theme' }).first()).toBeVisible();
    await expect(admin.page.getByTestId('festival-chip-diwali')).toBeVisible();
    await expect(admin.page.getByTestId('festival-chip-holi')).toBeVisible();
    await expect(admin.page.getByTestId('festival-chip-eid')).toBeVisible();
    await expect(admin.page.getByTestId('festival-chip-gurpurab')).toBeVisible();
    await expect(admin.page.getByTestId('festival-chip-shivratri')).toBeVisible();
    await expect(admin.page.getByTestId('festival-chip-dussehra')).toBeVisible();
    await expect(admin.page.getByTestId('festival-chip-lunarnewyear')).toBeVisible();
    await expect(admin.page.getByTestId('festival-chip-yogaday')).toBeVisible();
    await expect(admin.page.getByTestId('festival-chip-govardhan')).toBeVisible();
    await expect(admin.page.getByTestId('festival-chip-ramadan')).toBeVisible();
    await expect(admin.page.getByTestId('festival-chip-devdeepawali')).toBeVisible();
  });

  await step('clicking a festival chip selects it', async () => {
    await admin.page.getByTestId('festival-chip-holi').click();
    await expect(admin.page.getByTestId('festival-name-input')).toHaveValue('Holi');
  });
});

// @kliv-spec-derived — from user intent: "Too many rows (max 500 per import). Please fix kijiye"
// — 500+ rows ka import analyze hona chahiye, error nahi
scenario('revenue import accepts more than 500 rows', { setup: {} }, async ({ kliv }) => {
  const admin = await kliv.actor({ name: 'Studio Admin', groups: ['tenant_admin'] });

  await step('admin pastes 600 rows of revenue data', async () => {
    await admin.page.goto('/admin/revenue-import');
    const data = Array.from({ length: 600 }, (_, i) => 'Test Song ' + (i + 1) + ', 10').join('\n');
    await admin.page.getByLabel('Paste Revenue Data').fill(data);
    await admin.page.getByRole('button', { name: 'Parse Pasted Data' }).click();
    await expect(admin.page.getByText('Rows check karo (600)')).toBeVisible();
  });

  await step('analyze succeeds — no Too many rows error', async () => {
    await admin.page.getByRole('button', { name: 'Analyze & Match' }).click();
    await expect(admin.page.getByText('Match results')).toBeVisible();
    await expect(admin.page.getByText(/Too many rows/)).toHaveCount(0);
  });
});
// @kliv-spec-derived — user intent: "jo song match hua sirf ohi show karo + platform/plays column"
scenario('preview shows only matched songs with platform and plays', {
  setup: {
    database: [
      { table: 'tracks', rows: [{ title: 'Kesariya', singer: 'Arijit Singh', status: 'approved', earnings: 0, streams: 0 }] },
    ],
  },
}, async ({ kliv }) => {
  const admin = await kliv.actor({ name: 'Studio Admin', groups: ['tenant_admin'] });

  await step('paste two songs — one matches catalog, one does not', async () => {
    await admin.page.goto('/admin/revenue-import');
    await admin.page.getByLabel('Paste Revenue Data').fill('Kesariya, 50000, 1500\nUnknown Song XYZ, 10, 200');
    await admin.page.getByRole('button', { name: 'Parse Pasted Data' }).click();
    await admin.page.getByRole('button', { name: 'Analyze & Match' }).click();
    await expect(admin.page.getByText('Match results')).toBeVisible();
  });

  await step('matched song visible with platform column, unmatched song hidden', async () => {
    await expect(admin.page.getByText('Kesariya').first()).toBeVisible();
    await expect(admin.page.getByTestId('preview-table').getByText('Unknown Song XYZ')).toHaveCount(0);
    await expect(admin.page.getByTestId('preview-platform').first()).toBeVisible();
  });

  // @kliv-spec-derived — user intent: "total song play view mat dikhao, jis song play view
  // hai uska real data dikhao" — per-song real plays visible, total plays aggregate hidden
  await step('per-song real plays visible, total plays aggregate hidden', async () => {
    await expect(admin.page.getByTestId('preview-plays').first()).toContainText('50,000');
    await expect(admin.page.getByTestId('real-plays-card')).toBeVisible();
    await expect(admin.page.getByTestId('real-plays-card').getByText('Real Plays / Views')).toBeVisible();
    await expect(admin.page.getByTestId('real-plays-card').getByText('1 songs ka data')).toBeVisible();
    await expect(admin.page.getByTestId('real-plays-card').getByText(/plays • /)).toHaveCount(0);
  });

  // @kliv-spec-derived — user intent: "auto block hta do sirf calculation sahi se
  // dikhao 30% 70%" — 100% / 70% / 30% teeno cards matched songs se hi banein,
  // aur unmatched songs ka real data bhi table ke bahar dikhe
  await step('100% / 70% / 30% cards matched songs se hi bante hain + unmatched ka real data visible', async () => {
    await expect(admin.page.getByTestId('preview-total-card')).toContainText('1,500');
    await expect(admin.page.getByTestId('preview-artist-card')).toContainText('1,050');
    await expect(admin.page.getByTestId('preview-artist-card').getByText('Artist Royalty (70%)')).toBeVisible();
    await expect(admin.page.getByTestId('preview-studio-card')).toContainText('450');
    await expect(admin.page.getByTestId('preview-studio-card').getByText('Studio Royalty (30%)')).toBeVisible();
    await expect(admin.page.getByTestId('unmatched-songs')).toBeVisible();
    await expect(admin.page.getByTestId('unmatched-songs').getByText(/Unknown Song XYZ/)).toBeVisible();
  });
});

// @kliv-spec-derived — user intent: "festival announcement stylish attractive dikhe"
scenario('festival announcement overlay shows when festival is on', {
  setup: {
    database: [
      {
        table: 'site_settings',
        rows: [
          { config_key: 'festival_enabled', config_value: 'true' },
          { config_key: 'festival_name', config_value: 'Diwali' },
        ],
      },
    ],
  },
}, async ({ page }) => {
  await step('announcement appears on home page', async () => {
    await page.goto('/');
    await expect(page.getByTestId('festival-announcement')).toBeVisible();
    await expect(page.getByTestId('festival-announcement').getByText('Happy Diwali')).toBeVisible();
  });

  await step('close button hides the announcement', async () => {
    await page.getByTestId('festival-announcement-close').click();
    await expect(page.getByTestId('festival-announcement')).toHaveCount(0);
  });
});

// @kliv-spec-derived — user intent: "Import failed - nothing was saved. (The compiled
// transaction is too large.)" — kai songs wala import bina transaction-too-large ke save hona chahiye
scenario('large import with many songs commits without transaction-too-large', {
  setup: {
    database: [
      { table: 'tracks', rows: BATCH_TRACKS },
    ],
  },
}, async ({ kliv }) => {
  const admin = await kliv.actor({ name: 'Studio Admin', groups: ['tenant_admin'] });

  await step('paste 36 songs and analyze', async () => {
    await admin.page.goto('/admin/revenue-import');
    const data = Array.from({ length: 36 }, (_, i) => 'Batch Song ' + (i + 1) + ', 25, 400').join('\n');
    await admin.page.getByLabel('Paste Revenue Data').fill(data);
    await admin.page.getByRole('button', { name: 'Parse Pasted Data' }).click();
    await admin.page.getByRole('button', { name: 'Analyze & Match' }).click();
    await expect(admin.page.getByText('Match results')).toBeVisible();
  });

  await step('generate report succeeds — no transaction too large error, pdf ready', async () => {
    await admin.page.getByRole('button', { name: 'Generate Report & Email Artists' }).click();
    await expect(admin.page.getByText(/Revenue report generated/)).toBeVisible();
    await expect(admin.page.getByText(/too large/i)).toHaveCount(0);
    await expect(admin.page.getByText(/Import failed/)).toHaveCount(0);
    await expect(admin.page.getByTestId('pdf-ready')).toBeVisible();
    await expect(admin.page.getByRole('button', { name: /Download Official PDF/i })).toBeVisible();
  });
});
scenario('import with duplicate song rows succeeds via merge', {
  setup: {
    database: [
      { table: 'tracks', rows: [{ title: 'Kesariya', singer: 'Arijit Singh', status: 'approved', earnings: 0, streams: 0 }] },
    ],
  },
}, async ({ kliv }) => {
  const admin = await kliv.actor({ name: 'Studio Admin', groups: ['tenant_admin'] });

  await step('same song pasted twice merges into one entry', async () => {
    await admin.page.goto('/admin/revenue-import');
    await admin.page.getByLabel('Paste Revenue Data').fill('Kesariya, 50000, 1500\nKesariya (Cover), 1000, 600');
    await admin.page.getByRole('button', { name: 'Parse Pasted Data' }).click();
    await admin.page.getByRole('button', { name: 'Analyze & Match' }).click();
    await expect(admin.page.getByText('Match results')).toBeVisible();
    await expect(admin.page.getByText(/[0-9]+ matched/).first()).toBeVisible();
    await expect(admin.page.getByText(/Import failed/)).toHaveCount(0);
  });

  await step('generate report succeeds — nothing failed', async () => {
    await admin.page.getByRole('button', { name: 'Generate Report & Email Artists' }).click();
    await expect(admin.page.getByText(/Revenue report generated/)).toBeVisible();
    await expect(admin.page.getByText(/Import failed/)).toHaveCount(0);
  });

  // @kliv-spec-derived — user intent: "successfully song import ho jane par ek official
  // Registered successfully with admin sign revenue generate ka application ho pdf main download ho"
  await step('official admin-signed pdf is ready to download', async () => {
    await expect(admin.page.getByTestId('pdf-ready')).toBeVisible();
    await expect(admin.page.getByRole('button', { name: /Download Official PDF/i })).toBeVisible();
    await expect(admin.page.getByText('Registered Successfully with Admin Sign')).toBeVisible();
  });
});

// @kliv-spec-derived — user intent: "revenue report option main revenue report delete
// option add kardo sara clear ho jaye" — delete par entries + report + PDFs sab clear
scenario('admin can delete a revenue report — sab kuch clear ho jata hai', {
  setup: {
    database: [
      { table: 'tracks', rows: [{ title: 'Kesariya', singer: 'Arijit Singh', status: 'approved', earnings: 0, streams: 0 }] },
    ],
  },
}, async ({ kliv }) => {
  const admin = await kliv.actor({ name: 'Studio Admin', groups: ['tenant_admin'] });

  await step('import a report first', async () => {
    await admin.page.goto('/admin/revenue-import');
    await admin.page.getByLabel('Paste Revenue Data').fill('Kesariya, 50000, 1500');
    await admin.page.getByRole('button', { name: 'Parse Pasted Data' }).click();
    await admin.page.getByRole('button', { name: 'Analyze & Match' }).click();
    await admin.page.getByRole('button', { name: 'Generate Report & Email Artists' }).click();
    await expect(admin.page.getByText(/Revenue report generated/)).toBeVisible();
  });

  await step('delete button asks for confirmation first', async () => {
    await admin.page.getByTestId('delete-report-btn').first().click();
    await expect(admin.page.getByTestId('confirm-delete-report')).toBeVisible();
  });

  await step('confirm deletes the report — recent imports list clear', async () => {
    await admin.page.getByTestId('confirm-delete-report').click();
    await expect(admin.page.getByText('Abhi koi import nahi hua')).toBeVisible();
  });
});

// @kliv-spec-derived — user intent: "revenue import option add more important option"
// — har report ke saath CSV export, WhatsApp share, summary stats aur email+PDF option
scenario('recent imports me CSV export, WhatsApp share aur stats options', {
  setup: {
    database: [
      { table: 'tracks', rows: [{ title: 'Kesariya', singer: 'Arijit Singh', status: 'approved', earnings: 0, streams: 0 }] },
    ],
  },
}, async ({ kliv }) => {
  const admin = await kliv.actor({ name: 'Studio Admin', groups: ['tenant_admin'] });

  await step('import a report first', async () => {
    await admin.page.goto('/admin/revenue-import');
    await admin.page.getByLabel('Paste Revenue Data').fill('Kesariya, 50000, 1500');
    await admin.page.getByRole('button', { name: 'Parse Pasted Data' }).click();
    await admin.page.getByRole('button', { name: 'Analyze & Match' }).click();
    await admin.page.getByRole('button', { name: 'Generate Report & Email Artists' }).click();
    await expect(admin.page.getByText(/Revenue report generated/)).toBeVisible();
  });

  await step('recent imports shows summary stats + CSV + WhatsApp options', async () => {
    await expect(admin.page.getByTestId('recent-stats')).toBeVisible();
    await expect(admin.page.getByTestId('recent-stats').getByText('Total Royalty (100%)')).toBeVisible();
    await expect(admin.page.getByTestId('export-csv-btn').first()).toBeVisible();
    await expect(admin.page.getByTestId('share-whatsapp-btn').first()).toBeVisible();
  });

  await step('custom email panel opens with recipient name input + PDF send button', async () => {
    await admin.page.getByTestId('custom-email-btn').first().click();
    await expect(admin.page.getByTestId('custom-email-panel')).toBeVisible();
    await expect(admin.page.getByLabel('Recipient name (optional)')).toBeVisible();
    await expect(admin.page.getByTestId('send-custom-email-btn')).toBeVisible();
  });
});

// @kliv-spec-derived — user intent: "Generate main ek naya option add karo — email send
// open email app and send" — report generate hone ke baad email app + copy link options
scenario('generate report ke saath email app se bhejne ka option', {
  setup: {
    database: [
      { table: 'tracks', rows: [{ title: 'Kesariya', singer: 'Arijit Singh', status: 'approved', earnings: 0, streams: 0 }] },
    ],
  },
}, async ({ kliv }) => {
  const admin = await kliv.actor({ name: 'Studio Admin', groups: ['tenant_admin'] });

  await step('import a report first', async () => {
    await admin.page.goto('/admin/revenue-import');
    await admin.page.getByLabel('Paste Revenue Data').fill('Kesariya, 50000, 1500');
    await admin.page.getByRole('button', { name: 'Parse Pasted Data' }).click();
    await admin.page.getByRole('button', { name: 'Analyze & Match' }).click();
    await admin.page.getByRole('button', { name: 'Generate Report & Email Artists' }).click();
    await expect(admin.page.getByText(/Revenue report generated/)).toBeVisible();
  });

  await step('done panel me open email app + copy link options', async () => {
    await expect(admin.page.getByTestId('email-options')).toBeVisible();
    await expect(admin.page.getByTestId('open-mail-app-btn')).toBeVisible();
    await expect(admin.page.getByTestId('copy-share-link-btn')).toBeVisible();
  });

  await step('custom email panel me bhi open email app option', async () => {
    await admin.page.getByTestId('custom-email-btn').first().click();
    await expect(admin.page.getByTestId('custom-email-panel')).toBeVisible();
    await expect(admin.page.getByTestId('mail-app-custom-btn')).toBeVisible();
  });
});

// @kliv-spec-derived — user intent: "admin dashboard main ek naya important option add karo"
// — Email Center tool jo queue status dikhati hai aur retry kar sakti hai
scenario('admin email center tool shows queue status', { setup: {} }, async ({ kliv }) => {
  const admin = await kliv.actor({ name: 'Studio Admin', groups: ['tenant_admin'] });

  await step('email center button visible on admin dashboard', async () => {
    await admin.page.goto('/admin');
    await expect(admin.page.getByTestId('studio-tool-email-center')).toBeVisible();
  });

  await step('dialog opens with queue status', async () => {
    await admin.page.getByTestId('studio-tool-email-center').click();
    await expect(admin.page.getByTestId('email-center-panel')).toBeVisible();
    await expect(admin.page.getByText(/Queue me pending emails/)).toBeVisible();
    // fresh world — queue khaali hona chahiye
    await expect(admin.page.getByTestId('email-center-empty')).toBeVisible();
  });
});

// @kliv-spec-derived — user intent: "Auto block hta do sirf calculation sahi se
// dikhao 30% 70%" — auto-block REMOVED: same song same period dobara import
// karo to naya report banta hai aur amount ADD ho jata hai (koi block nahi).
scenario('repeat song import phir se ho jata hai — koi block nahi, amount add hota hai', {
  setup: {
    groups: [{ key: 'studio_operators', name: 'Studio Operators' }],
    users: {
      admin: { name: 'Studio Admin', groups: ['tenant_admin', 'studio_operators'] },
    },
    database: [
      {
        table: 'tracks',
        rows: [
          { title: 'Kesariya', singer: 'Arijit Singh', status: 'approved', earnings: 0, streams: 0 },
        ],
      },
    ],
  },
}, async ({ users }) => {
  const { admin } = users;

  await step('pehli baar import ho jata hai', async () => {
    await admin.page.goto('/admin/revenue-import');
    await admin.page.getByLabel('Paste Revenue Data').fill('Kesariya, 12000, 500');
    await admin.page.getByRole('button', { name: 'Parse Pasted Data' }).click();
    await admin.page.getByRole('button', { name: 'Analyze & Match' }).click();
    await expect(admin.page.getByText('Match results')).toBeVisible();
    await admin.page.getByRole('button', { name: 'Generate Report & Email Artists' }).click();
    await expect(admin.page.getByText(/Revenue report generated/)).toBeVisible();
  });

  // @kliv-spec-derived — user intent: "auto block hta do" — same song same period
  // dobara paste karne par block NAHI hona chahiye, 70/30 cards normal dikhen
  // NOTE: "Kesariya, 12000, 500" me 12000 = PLAYS, 500 = ROYALTY (parser rule:
  // last number column royalty hai) — isliye cards 500/350/150 dikhate hain
  await step('same song same period dobara paste karne par bhi normal preview — koi block nahi', async () => {
    await admin.page.getByRole('button', { name: 'Import Another File' }).click();
    await admin.page.getByLabel('Paste Revenue Data').fill('Kesariya, 12000, 500');
    await admin.page.getByRole('button', { name: 'Parse Pasted Data' }).click();
    await admin.page.getByRole('button', { name: 'Analyze & Match' }).click();
    await expect(admin.page.getByText('Match results')).toBeVisible();
    // block wala koi UI element nahi hai
    await expect(admin.page.getByText(/pehle se imported/i)).toHaveCount(0);
    await expect(admin.page.getByText(/auto-block/i)).toHaveCount(0);
    // total card pura royalty dikhata hai (0.00 nahi) + 70/30 sahi
    await expect(admin.page.getByTestId('preview-total-card')).toContainText('500');
    await expect(admin.page.getByTestId('preview-artist-card')).toContainText('350');
    await expect(admin.page.getByTestId('preview-studio-card')).toContainText('150');
  });

  await step('commit par dobara report ban jata hai — amount add, koi fail nahi', async () => {
    await admin.page.getByRole('button', { name: 'Generate Report & Email Artists' }).click();
    await expect(admin.page.getByText(/Revenue report generated/)).toBeVisible();
    await expect(admin.page.getByText('Import fail hua')).toHaveCount(0);
    await expect(admin.page.getByTestId('pdf-ready')).toBeVisible();
  });

  await step('recent imports me 2 reports — totals add ho gaye', async () => {
    await expect(admin.page.getByTestId('recent-stats')).toBeVisible();
    await expect(admin.page.getByTestId('recent-stats').getByText('Total Reports')).toBeVisible();
    // dono imports ka royalty add hua: 500 + 500 = 1,000
    await expect(admin.page.getByTestId('recent-stats').getByText('₹1,000').first()).toBeVisible();
  });
});

// @kliv-spec-derived — user intent: "jo excel file upload ki thi usi song ka SAARA
// data (same file fetch details) revenue report PDF me dikhao"
// Import hote hi Excel ki saari rows report ke saath save honi chahiye —
// wahi rows artist PDF ke "Source File Details" section me aati hain.
scenario('import ke saath excel ki saari details save hoti hain — PDF me aane ke liye', {
  setup: {
    database: [
      { table: 'tracks', rows: [{ title: 'Kesariya', singer: 'Arijit Singh', status: 'approved', earnings: 0, streams: 0 }] },
    ],
  },
}, async ({ kliv }) => {
  const admin = await kliv.actor({ name: 'Studio Admin', groups: ['tenant_admin'] });

  await step('paste karke analyze + commit', async () => {
    await admin.page.goto('/admin/revenue-import');
    await admin.page.getByLabel('Paste Revenue Data').fill('Kesariya, 50000, 1500');
    await admin.page.getByRole('button', { name: 'Parse Pasted Data' }).click();
    await admin.page.getByRole('button', { name: 'Analyze & Match' }).click();
    await admin.page.getByRole('button', { name: 'Generate Report & Email Artists' }).click();
    await expect(admin.page.getByText(/Revenue report generated/)).toBeVisible();
  });

  await step('excel details save hone ka confirmation dikhta hai', async () => {
    await expect(admin.page.getByTestId('raw-saved-note')).toBeVisible();
    await expect(admin.page.getByTestId('raw-saved-note')).toContainText('saari details');
  });

  await step('admin dashboard par real revenue imports card imported total dikhata hai', async () => {
    await admin.page.goto('/admin');
    await expect(admin.page.getByTestId('admin-revenue-imports')).toBeVisible();
    await expect(admin.page.getByTestId('admin-revenue-imports').getByText('Imported Royalty (100%)')).toBeVisible();
    await expect(admin.page.getByTestId('admin-revenue-imports').getByText('₹1,500').first()).toBeVisible();
    await expect(admin.page.getByTestId('admin-revenue-imports').getByText('1 imports')).toBeVisible();
  });

});
// @kliv-spec-derived — user intent: "festival theme new option ke sath upgrade"
// — admin apna custom festival (naam + emoji + rang) bana kar turant laga sake
scenario('admin custom festival theme apne naam-rang ke saath lagta hai', { setup: {} }, async ({ kliv }) => {
  const admin = await kliv.actor({ name: 'Studio Admin', groups: ['tenant_admin'] });

  await step('festival dialog me custom festival panel khulta hai', async () => {
    await admin.page.goto('/admin');
    await admin.page.getByTestId('studio-tool-festival-theme').click();
    await expect(admin.page.getByTestId('custom-festival-name')).toBeVisible();
    await expect(admin.page.getByTestId('custom-festival-apply')).toBeVisible();
  });

  await step('custom naam aur emoji bharte hain', async () => {
    await admin.page.getByTestId('custom-festival-name').fill('Studio Anniversary');
    await admin.page.getByTestId('custom-festival-emoji').fill('🎂');
  });

  await step('apply karte hi home page par custom theme dikhta hai', async () => {
    await admin.page.getByTestId('custom-festival-apply').click();
    await admin.page.goto('/');
    await expect(admin.page.getByTestId('festival-banner')).toBeVisible();
    await expect(admin.page.getByTestId('festival-banner').getByText('Studio Anniversary')).toBeVisible();
    await expect(admin.page.getByTestId('festival-hero')).toBeVisible();
  });
});
