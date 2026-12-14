// @ts-nocheck
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import db from '@/lib/shared/kliv-database.js';
import { PLANS, planById } from '@/lib/plans';
import AdminPlanManager from './AdminPlanManager';
import functions from '@/lib/shared/kliv-functions.js';
import AdminPlanMessenger from './AdminPlanMessenger';
import AdminMasterRights from './AdminMasterRights';

export default function AdminSubscriptions() {
  const [rows, setRows] = useState<any[]>([]);
  const [tab, setTab] = useState('paid');
  const load = async () => setRows((await db.query('subscriptions', { order: '_created_at.desc' })) || []);
  useEffect(() => { load().catch(() => {}); }, []);

  const act = async (r, status) => {
    const p = planById(r.plan);
    await db.update('subscriptions', { _row_id: `eq.${r._row_id}` }, status === 'active'
      ? { status, activated_at: new Date().toISOString(), expires_at: new Date(Date.now() + p.days * 864e5).toISOString() }
      : { status });
    toast.success(status === 'active' ? 'Subscription active ✅' : 'Update ho gaya');
    if (status === 'active') functions.post('sub-rights', { action: 'sweep' }).catch(() => {});
    load();
  };
  const sum = rows.filter((r) => r.status === 'active').reduce((a, r) => a + (r.amount || 0), 0);
  const list = rows.filter((r) => tab === 'all' || r.status === tab);

  return (
    <div className="space-y-4" data-testid="admin-subscriptions">
      <AdminPlanManager onChange={load} />
      <AdminPlanMessenger />
      <AdminMasterRights />
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {[['Awaiting', rows.filter((r) => r.status === 'paid').length, 'from-amber-500 to-orange-600'],
          ['Active', rows.filter((r) => r.status === 'active').length, 'from-green-500 to-emerald-600'],
          ['Free users', rows.filter((r) => r.plan === 'free').length, 'from-slate-500 to-slate-700'],
          ['Revenue', `₹${sum}`, 'from-violet-500 to-fuchsia-600']].map(([l, v, c]) => (
          <div key={l} className={`rounded-xl p-3 bg-gradient-to-br ${c} text-white`}><div className="text-xl font-bold">{v}</div><div className="text-xs opacity-90">{l}</div></div>
        ))}
      </div>
      <div className="flex gap-2 flex-wrap">
        {['paid', 'active', 'cancelled', 'all'].map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`px-3 py-1 rounded-full text-xs border ${tab === t ? 'bg-amber-400 text-black' : 'text-white border-white/30'}`}>{t === 'paid' ? 'Activation wait' : t}</button>
        ))}
      </div>
      {list.length === 0 && <p className="text-sm text-gray-300">Koi entry nahi.</p>}
      {list.map((r) => (
        <div key={r._row_id} className="rounded-xl border border-amber-400/30 bg-white/5 p-3 flex flex-wrap items-center gap-3" data-testid="sub-row">
          <div className="flex-1 min-w-[180px]">
            <div className="text-white font-semibold">{r.user_name || r.user_email}</div>
            <div className="text-xs text-gray-300">{r.user_email} {r.utr ? `· UTR ${r.utr}` : ''}</div>
          </div>
          <div className="text-amber-300 font-bold">{planById(r.plan).emoji} {planById(r.plan).name} · ₹{r.amount}</div>
          <span className="text-xs px-2 py-0.5 rounded-full bg-white/10 text-white">{r.status}</span>
          {r.status !== 'active' && <Button size="sm" className="bg-green-600" onClick={() => act(r, 'active')} data-testid="sub-activate">Activate</Button>}
          {r.status === 'active' && r.plan !== 'free' && <Button size="sm" variant="destructive" onClick={() => act(r, 'cancelled')}>Cancel</Button>}
        </div>
      ))}
    </div>
  );
}
