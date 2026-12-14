// @ts-nocheck
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import functions from '@/lib/shared/kliv-functions.js';

export default function AdminPlanMessenger() {
  const [users, setUsers] = useState<any[]>([]);
  const [sel, setSel] = useState<string[]>([]);
  const [aud, setAud] = useState('selected');
  const [kind, setKind] = useState('plans');
  const [email, setEmail] = useState(true);
  const [wa, setWa] = useState(true);
  const [busy, setBusy] = useState(false);
  useEffect(() => { functions.post('sub-rights', { action: 'users' }).then((r: any) => setUsers(r?.users || [])).catch(() => {}); }, []);
  const toggle = (id) => setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const send = async () => {
    setBusy(true);
    try {
      const r: any = await functions.post('sub-rights', { action: 'bulk', audience: aud, user_ids: sel, kind, email, whatsapp: wa });
      if (r?.ok) toast.success(`${r.users} logon ko gaya — Email ${r.email} · WhatsApp ${r.whatsapp}`); else toast.error(r?.error || 'Fail');
    } catch { toast.error('Send nahi hua'); }
    setBusy(false);
  };
  const sweep = async () => { const r: any = await functions.post('sub-rights', { action: 'sweep' }); toast.success(`Auto reminders: ${r?.sent ?? 0} naye bheje`); };
  return (
    <div className="rounded-2xl border border-fuchsia-400/40 bg-gradient-to-br from-fuchsia-900/40 to-violet-900/40 p-4 space-y-3" data-testid="plan-messenger">
      <div className="text-white font-bold">📨 Plan Messages — Email + WhatsApp (automatic)</div>
      <p className="text-xs text-gray-300">Plan active, expire hone se 3 din pehle, aur expire hone par message apne aap jaata hai. Yahan se aap khud bhi sab ya chune hue artist/label ko bhej sakte hain.</p>
      <div className="flex gap-2 flex-wrap text-xs">
        {[['all', 'Sab'], ['artist', 'Sab Artists'], ['label', 'Sab Labels'], ['selected', 'Chune hue']].map(([k, l]) => (
          <button key={k} onClick={() => setAud(k)} className={`px-3 py-1 rounded-full border ${aud === k ? 'bg-amber-400 text-black' : 'text-white border-white/30'}`}>{l}</button>))}
      </div>
      <div className="flex gap-2 flex-wrap text-xs">
        {[['plans', 'Plan dikhao / renew'], ['expiring', 'Expiry reminder']].map(([k, l]) => (
          <button key={k} onClick={() => setKind(k)} className={`px-3 py-1 rounded-full border ${kind === k ? 'bg-fuchsia-400 text-black' : 'text-white border-white/30'}`}>{l}</button>))}
        <label className="text-white flex items-center gap-1"><input type="checkbox" checked={email} onChange={(e) => setEmail(e.target.checked)} />Email</label>
        <label className="text-white flex items-center gap-1"><input type="checkbox" checked={wa} onChange={(e) => setWa(e.target.checked)} />WhatsApp</label>
      </div>
      {aud === 'selected' && (
        <div className="max-h-44 overflow-y-auto grid sm:grid-cols-2 gap-1">
          {users.map((u) => (
            <label key={u.user_id} className="text-xs text-white flex items-center gap-2 bg-white/5 rounded px-2 py-1">
              <input type="checkbox" checked={sel.includes(u.user_id)} onChange={() => toggle(u.user_id)} />{u.display_name || u.email}<span className="text-gray-400">({u.account_type})</span></label>))}
        </div>)}
      <div className="flex gap-2">
        <Button onClick={send} disabled={busy || (aud === 'selected' && !sel.length)} className="bg-gradient-to-r from-amber-400 to-fuchsia-500 text-black font-bold">{busy ? 'Bhej raha...' : '🚀 Abhi bhejo'}</Button>
        <Button variant="outline" onClick={sweep}>Expiry check abhi chalao</Button>
      </div>
    </div>
  );
}
