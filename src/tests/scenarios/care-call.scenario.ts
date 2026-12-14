// @kliv-spec-derived — from user intent: "artist/label ABHI CALL MANGAO dabaye to
// automatically call lage, aur call shuru se Hindi me ho".
// Ye scenario engine ka journey guard hai — asli function, asli DB world, asli auth.
import { scenario, step } from 'kliv-scenario';

scenario('artist customer care call request', {
  setup: {
    users: { artist: { name: 'Test Artist' } },
  },
}, async ({ users }) => {
  const artist = users.artist;

  await step('care engine accepts a call request and dispatches', async () => {
    const res = await artist.request('/api/v2/function/care-call', {
      method: 'POST',
      body: { action: 'request', phone: '9370612297', name: 'Test Artist', purpose: 'revenue', lang: 'hi' },
    });
    if (res.status !== 200) throw new Error('status ' + res.status + ': ' + res.text());
    const data = res.json<{ ok?: boolean; request_id?: number; dispatch?: { provider?: string; ok?: boolean } }>();
    if (!data.ok) throw new Error('ok false: ' + JSON.stringify(data));
    if (!(Number(data.request_id || 0) > 0)) throw new Error('request_id missing: ' + JSON.stringify(data));
    // Test world me koi call provider configured nahi — system imaandaari se
    // SIM (test) mode chunta hai, nakli "call placed" ka dawa nahi karta.
    if (data.dispatch?.provider !== 'sim') throw new Error('provider: ' + JSON.stringify(data.dispatch));
    if (data.dispatch?.ok !== true) throw new Error('dispatch not ok');
  });

  await step('request appears in the artist\'s own call list', async () => {
    const res = await artist.request('/api/v2/function/care-call', {
      method: 'POST',
      body: { action: 'mine' },
    });
    if (res.status !== 200) throw new Error('status ' + res.status);
    const data = res.json<{ ok?: boolean; rows?: Array<{ phone?: string; status?: string; simulated?: number }> }>();
    if (!data.ok) throw new Error('ok false');
    const mine = (data.rows || []).find((r) => String(r.phone || '').includes('9370612297'));
    if (!mine) throw new Error('request list me nahi mili: ' + JSON.stringify(data.rows));
    if (mine.status !== 'completed') throw new Error('status: ' + mine.status);
    if (mine.simulated !== 1) throw new Error('simulated flag missing');
  });

  await step('rejects a bad phone number', async () => {
    const res = await artist.request('/api/v2/function/care-call', {
      method: 'POST',
      body: { action: 'request', phone: '12345', purpose: 'support', lang: 'hi' },
    });
    if (res.status !== 400) throw new Error('galat number 400 nahi hua: ' + res.status);
  });

  await step('one-click trigger link is protected and ready', async () => {
    const made = await artist.request('/api/v2/function/care-call', {
      method: 'POST',
      body: { action: 'request', phone: '9370612298', name: 'Test Artist', purpose: 'support', lang: 'hi' },
    });
    const rid = Number(made.json<{ request_id?: number }>().request_id || 0);
    if (!rid) throw new Error('trigger ke liye request nahi bani');

    // Bina sahi key ke link se call nahi lagni chahiye.
    const bad = await artist.request(`/api/v2/function/care-call?t=call&rid=${rid}&tk=wrong-key`, { method: 'POST' });
    if (bad.status !== 403) throw new Error('galat trigger key 403 nahi hui: ' + bad.status);
  });
});
