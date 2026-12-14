// @ts-nocheck
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import functions from '@/lib/shared/kliv-functions.js';

export default function AdminMasterRights() {
  const [rows, setRows] = useState<any[]>([]);
  const [claims, setClaims] = useState<any[]>([]);
  const [f, setF] = useState<Record<number, any>>({});
  const load = () => functions.post('sub-rights', { action: 'rights_list' }).then((r: any) => { setRows(r?.rights || []); setClaims(r?.claims || []); }).catch(() => {});
  useEffect(() => { load(); }, []);
  const review = async (id, status) => { await functions.post('sub-rights', { action: 'rights_review', id, status, notes: f[id]?.notes || '' }); toast.success('Update + artist ko message gaya'); load(); };
  const claim = async (id) => {
    const r: any = await functions.post('sub-rights', { action: 'rights_claim', id, ...f[id] });
    if (r?.ok) toast.success(`Claim ${r.sent} jagah bheja (fail ${r.failed})`); else toast.error(r?.error || 'Fail'); load();
  };
  const set = (id, k, v) => setF((s) => ({ ...s, [id]: { ...s[id], [k]: v } }));
  return (
    <div className="space-y-3" data-testid="admin-master-rights">
      <div className="text-white font-bold">🛡️ Master Copyrights & Claims</div>
      {rows.length === 0 && <p className="text-sm text-gray-300">Abhi koi agreement nahi aaya.</p>}
      {rows.map((m) => (
        <div key={m._row_id} className="rounded-xl border border-amber-400/30 bg-white/5 p-3 space-y-2">
          <div className="flex flex-wrap gap-2 items-center text-white"><b>{m.song_title}</b><span className="text-xs text-gray-300">{m.display_name} · Owner: {m.owner_name} {m.isrc && `· ${m.isrc}`}</span>
            <span className="text-xs px-2 rounded-full bg-white/10">{m.status}</span>
            <a className="text-amber-300 text-xs underline" href={m.agreement_url} target="_blank" rel="noreferrer">Agreement dekho</a></div>
          {m.status === 'pending' && <div className="flex gap-2 flex-wrap"><Input placeholder="Note (optional)" className="max-w-xs" onChange={(e) => set(m._row_id, 'notes', e.target.value)} />
            <Button size="sm" className="bg-green-600" onClick={() => review(m._row_id, 'verified')}>Verify</Button>
            <Button size="sm" variant="destructive" onClick={() => review(m._row_id, 'rejected')}>Reject</Button></div>}
          {m.status === 'verified' && <div className="grid sm:grid-cols-2 gap-2">
            <Input placeholder="Distributor ka naam" onChange={(e) => set(m._row_id, 'distributor', e.target.value)} />
            <Input placeholder="Copyright/takedown email(s), comma se" onChange={(e) => set(m._row_id, 'recipients', e.target.value)} />
            <Input placeholder="Song ke links (platforms par)" className="sm:col-span-2" onChange={(e) => set(m._row_id, 'urls', e.target.value)} />
            <Input placeholder="Karan (optional)" className="sm:col-span-2" onChange={(e) => set(m._row_id, 'reason', e.target.value)} />
            <Button className="bg-red-600 sm:col-span-2" onClick={() => claim(m._row_id)}>⚖️ Copyright claim / removal notice bhejo</Button></div>}
        </div>))}
      {claims.length > 0 && <div className="text-xs text-gray-300">Bheje gaye claims: {claims.map((c) => `${c.song_title} → ${c.recipients} (${c.sent_ok} ok)`).join(' | ')}</div>}
    </div>
  );
}
