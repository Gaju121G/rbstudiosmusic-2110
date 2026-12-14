// @ts-nocheck
import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { KeyRound, Copy, Trash2, Plus } from 'lucide-react';
import { toast } from 'sonner';
import db from '@/lib/shared/kliv-database.js';
import auth from '@/lib/shared/kliv-auth.js';

const rnd = () => 'rbs_live_' + Array.from(crypto.getRandomValues(new Uint8Array(20))).map((b) => b.toString(16).padStart(2, '0')).join('');

export default function ApiKeys() {
  const [rows, setRows] = useState<any[]>([]);
  const [name, setName] = useState('');
  const load = async () => {
    try { const u: any = await auth.getUser?.(); const r: any = await db.query('api_keys', { user_id: `eq.${u?.id}`, order: 'created_at.desc' }); setRows(r?.data ?? r ?? []); } catch { setRows([]); }
  };
  useEffect(() => { load(); }, []);
  const create = async () => {
    try {
      const u: any = await auth.getUser?.();
      await db.insert('api_keys', { user_id: u?.id, name: name || 'My key', api_key: rnd(), created_at: Date.now() });
      setName(''); toast.success('API key ban gayi'); load();
    } catch { toast.error('Key nahi ban payi'); }
  };
  const del = async (r: any) => { await db.delete('api_keys', { _row_id: `eq.${r._row_id}` }); load(); };
  return (
    <DashboardLayout>
      <div className="p-4 md:p-8 max-w-3xl mx-auto text-white space-y-4">
        <div className="rounded-3xl p-6 bg-gradient-to-br from-purple-900 via-fuchsia-800 to-amber-600 border border-amber-300/40">
          <KeyRound className="text-amber-200" /><h1 className="text-3xl font-extrabold mt-2">API Keys</h1>
          <p className="opacity-90 text-sm">Apni keys banaiye aur apne catalog ko apni app/website se jodiye.</p>
        </div>
        <div className="flex gap-2">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Key ka naam" className="flex-1 rounded-xl bg-white/10 border border-white/20 px-3 py-2" />
          <Button onClick={create}><Plus className="w-4 h-4 mr-1" />Nayi key</Button>
        </div>
        {rows.map((r) => (
          <div key={r._row_id} className="rounded-2xl bg-white/5 border border-amber-300/30 p-4 flex items-center gap-3">
            <div className="flex-1 min-w-0"><div className="font-bold">{r.name}</div><div className="text-xs font-mono truncate opacity-80">{r.api_key}</div></div>
            <Button size="sm" variant="outline" onClick={() => { navigator.clipboard.writeText(r.api_key); toast.success('Copy ho gayi'); }}><Copy className="w-4 h-4" /></Button>
            <Button size="sm" variant="destructive" onClick={() => del(r)}><Trash2 className="w-4 h-4" /></Button>
          </div>
        ))}
        {!rows.length && <p className="text-sm opacity-60">Abhi koi key nahi.</p>}
      </div>
    </DashboardLayout>
  );
}
