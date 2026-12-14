// @ts-nocheck
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import db from '@/lib/shared/kliv-database.js';
import { loadPlans } from '@/lib/plans';

const blank = { plan_key: '', name: '', price: 0, days: 30, emoji: '⭐', color: 'from-violet-500 to-fuchsia-600', perks: '', active: 1, sort: 9 };

export default function AdminPlanManager({ onChange }: { onChange?: () => void }) {
  const [plans, setPlans] = useState<any[]>([]);
  const [edit, setEdit] = useState<any>(null);
  const [email, setEmail] = useState('');
  const [grant, setGrant] = useState('pro');
  const load = async () => setPlans(await loadPlans(true));
  useEffect(() => { load(); }, []);

  const save = async () => {
    const d = { plan_key: edit.plan_key || edit.name.toLowerCase().replace(/\W+/g, '-'), name: edit.name, price: Number(edit.price) || 0, days: Number(edit.days) || 30, emoji: edit.emoji, color: edit.color, perks: Array.isArray(edit.perks) ? edit.perks.join('\n') : edit.perks, active: edit.active ? 1 : 0, sort: Number(edit.sort) || 0 };
    if (edit._row_id) await db.update('sub_plans', { _row_id: `eq.${edit._row_id}` }, d); else await db.insertOne('sub_plans', d);
    toast.success('Plan save ho gaya'); setEdit(null); load();
  };
  const del = async (p) => { await db.delete('sub_plans', { _row_id: `eq.${p._row_id}` }); toast.success('Plan hata diya'); load(); };

  const giveUser = async () => {
    const e = email.trim().toLowerCase();
    if (!e) return toast.error('Email likhein');
    const p = plans.find((x) => x.id === grant);
    const profs = (await db.query('user_profiles', { email: `eq.${e}` })) || [];
    const uid = profs[0]?.user_id;
    if (!uid) return toast.error('Is email ka user nahi mila');
    await db.insertOne('subscriptions', { user_id: uid, user_name: profs[0].name || profs[0].full_name || '', user_email: e, plan: p.id, amount: 0, status: 'active', utr: 'admin-grant', activated_at: new Date().toISOString(), expires_at: new Date(Date.now() + p.days * 864e5).toISOString() });
    toast.success(`${p.name} plan ${e} ko mil gaya`); setEmail(''); onChange?.();
  };

  return (
    <div className="rounded-2xl border border-amber-400/40 bg-gradient-to-br from-purple-900/60 to-slate-900/60 p-4 space-y-3" data-testid="plan-manager">
      <div className="flex items-center justify-between"><h3 className="text-white font-bold">📋 Plans (add / edit)</h3>
        <Button size="sm" onClick={() => setEdit({ ...blank })}>+ Naya plan</Button></div>
      <div className="grid sm:grid-cols-3 gap-2">
        {plans.map((p) => (
          <div key={p.id} className={`rounded-xl p-3 bg-gradient-to-br ${p.color} text-white`}>
            <div className="font-bold">{p.emoji} {p.name} {p.active ? '' : '(band)'}</div>
            <div className="text-lg font-extrabold">₹{p.price} / {p.days}d</div>
            <div className="mt-2 flex gap-2"><Button size="sm" variant="secondary" onClick={() => setEdit({ ...p, plan_key: p.id })}>Edit</Button>
              {p._row_id && <Button size="sm" variant="destructive" onClick={() => del(p)}>Delete</Button>}</div>
          </div>
        ))}
      </div>
      {edit && (
        <div className="rounded-xl bg-black/30 p-3 grid sm:grid-cols-2 gap-2">
          <Input placeholder="Naam" value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} />
          <Input placeholder="Emoji" value={edit.emoji} onChange={(e) => setEdit({ ...edit, emoji: e.target.value })} />
          <Input type="number" placeholder="Price ₹" value={edit.price} onChange={(e) => setEdit({ ...edit, price: e.target.value })} />
          <Input type="number" placeholder="Din" value={edit.days} onChange={(e) => setEdit({ ...edit, days: e.target.value })} />
          <textarea className="sm:col-span-2 rounded-md bg-white/10 text-white p-2 text-sm" rows={4} placeholder="Features (har line me ek)" value={Array.isArray(edit.perks) ? edit.perks.join('\n') : edit.perks} onChange={(e) => setEdit({ ...edit, perks: e.target.value })} />
          <label className="text-white text-sm flex gap-2 items-center"><input type="checkbox" checked={!!edit.active} onChange={(e) => setEdit({ ...edit, active: e.target.checked ? 1 : 0 })} /> Users ko dikhao</label>
          <div className="flex gap-2"><Button onClick={save} className="bg-green-600">Save</Button><Button variant="outline" onClick={() => setEdit(null)}>Cancel</Button></div>
        </div>
      )}
      <div className="rounded-xl bg-black/30 p-3 flex flex-wrap gap-2 items-center">
        <span className="text-white text-sm font-semibold">Seedha plan do:</span>
        <Input className="max-w-[240px]" placeholder="artist/label email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <select className="rounded-md bg-white/10 text-white text-sm p-2" value={grant} onChange={(e) => setGrant(e.target.value)}>
          {plans.map((p) => <option key={p.id} value={p.id} className="text-black">{p.name}</option>)}
        </select>
        <Button size="sm" className="bg-green-600" onClick={giveUser}>Activate</Button>
      </div>
    </div>
  );
}
