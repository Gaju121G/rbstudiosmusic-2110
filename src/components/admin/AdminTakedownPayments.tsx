import { useEffect, useState } from 'react';
import db from '@/lib/shared/kliv-database.js';
import { Loader2, RefreshCw } from 'lucide-react';

type Row = { _row_id: number; _created_at: number; order_id: string; invoice_no?: string; artist_name: string; email: string; phone?: string; country: string; song_title: string; currency?: string; charged_amount?: number; amount_inr: number; payment_status: string; email_status?: string };

export default function AdminTakedownPayments() {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const load = async () => {
    setLoading(true);
    try { setRows((await db.query('takedown_public', { order: '_created_at.desc' })) as Row[]); } catch { setRows([]); }
    setLoading(false);
  };
  useEffect(() => { load(); }, []);
  return (
    <div className="mt-4 space-y-2" data-testid="admin-takedown-payments">
      <div className="flex items-center justify-between">
        <h3 className="text-white font-semibold">Takedown Payments (guest, Cashfree)</h3>
        <button onClick={load} className="text-amber-300 text-sm flex items-center gap-1"><RefreshCw size={14} /> Refresh</button>
      </div>
      {loading ? <Loader2 className="animate-spin text-amber-300" /> : rows.length === 0 ? <p className="text-sm text-white/60">No payments yet.</p> : rows.map((r) => (
        <div key={r._row_id} className="rounded-lg border border-white/10 p-3 text-sm text-white/90">
          <div className="flex justify-between gap-2"><b>{r.artist_name}</b><span className={r.payment_status === 'paid' ? 'text-emerald-400' : 'text-amber-400'}>{r.payment_status.toUpperCase()}</span></div>
          <div>{r.song_title} · {r.country} · {r.currency || 'INR'} {r.charged_amount ?? r.amount_inr} (base INR {r.amount_inr})</div>
          <div className="text-white/60">{r.email}{r.phone ? ' · ' + r.phone : ''} · Order {r.order_id}{r.invoice_no ? ' · ' + r.invoice_no : ''}</div>
          <div className="text-white/50 text-xs">{new Date(r._created_at * 1000).toLocaleString()} · Email: {r.email_status || '-'}</div>
        </div>
      ))}
    </div>
  );
}
