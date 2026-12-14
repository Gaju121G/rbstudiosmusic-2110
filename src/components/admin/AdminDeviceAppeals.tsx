// @ts-nocheck
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import functions from '@/lib/shared/kliv-functions.js';
import { ShieldAlert, Check, X, Eye, RefreshCw, Loader2, Mail, Monitor, Clock, Unlock } from 'lucide-react';

/**
 * ADMIN DEVICE APPEALS — 2 galat login par block hue devices ki appeals.
 * Approve → turant unlock (user ka blocked screen apne aap login page par
 * wapas aa jata hai). Reject → reason ke saath. Review → under review.
 */
const STATUS_META = {
  pending: { label: 'Pending', cls: 'bg-amber-500/15 text-amber-300 border-amber-500/40' },
  review: { label: 'Under Review', cls: 'bg-blue-500/15 text-blue-300 border-blue-500/40' },
  approved: { label: 'Approved • Unlocked', cls: 'bg-green-500/15 text-green-300 border-green-500/40' },
  rejected: { label: 'Rejected', cls: 'bg-red-500/15 text-red-300 border-red-500/40' },
};

const AdminDeviceAppeals = () => {
  const { toast } = useToast();
  const [appeals, setAppeals] = useState([]);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('pending');
  const [rejectFor, setRejectFor] = useState(null); // { id, title }
  const [reason, setReason] = useState('');
  const [busyId, setBusyId] = useState(null);

  const load = async (f = filter) => {
    setLoading(true);
    try {
      const res = await functions.post('device-appeal', { action: 'list', statusFilter: f === 'all' ? '' : f });
      setAppeals(res?.appeals || []);
      const c: Record<string, number> = {};
      ((res?.counts) || []).forEach((row) => { c[row.status] = row.c; });
      setCounts(c);
    } catch (e) {
      toast({ title: 'Load fail', description: String((e as Error)?.message || e), variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(filter); /* eslint-disable-next-line */ }, [filter]);

  const act = async (action: string, appeal: any, adminNotes?: string) => {
    setBusyId(appeal._row_id);
    try {
      await functions.post('device-appeal', { action, appealId: appeal._row_id, adminNotes });
      if (action === 'approve') {
        toast({ title: '✅ Device unlock ho gaya!', description: `${appeal.email} ka device turant unlock — user ab login kar sakta hai.` });
      } else if (action === 'reject') {
        toast({ title: 'Appeal reject ki', description: `Reason: ${adminNotes}` });
      } else {
        toast({ title: 'Review me liya', description: appeal.email });
      }
      setRejectFor(null);
      setReason('');
      await load(filter);
    } catch (e) {
      toast({ title: 'Action fail', description: String((e as Error)?.message || e), variant: 'destructive' });
    } finally {
      setBusyId(null);
    }
  };

  const fmt = (ts) => {
    if (!ts) return '';
    try {
      return new Date(ts).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
    } catch { return String(ts); }
  };

  return (
    <div className="space-y-4" data-testid="admin-device-appeals">
      {/* header */}
      <div className="rounded-2xl bg-gradient-to-r from-red-900/40 via-orange-900/30 to-amber-900/30 border border-red-500/25 p-5">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-red-500/20 flex items-center justify-center">
            <ShieldAlert className="w-5 h-5 text-red-300" />
          </div>
          <div className="flex-1">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              Device Block Appeals <Badge className="bg-gradient-to-r from-red-500 to-orange-500 text-white border-0">NEW</Badge>
            </h2>
            <p className="text-xs text-gray-400">2 galat login par block hue users ki appeals — approve karte hi device turant unlock</p>
          </div>
          <Button size="sm" variant="outline" onClick={() => load(filter)} className="border-white/20 text-gray-300">
            <RefreshCw className="w-3.5 h-3.5 mr-1.5" /> Refresh
          </Button>
        </div>
      </div>

      {/* summary + filters */}
      <div className="flex flex-wrap gap-2">
        {[
          { k: 'pending', icon: Clock, label: 'Pending' },
          { k: 'review', icon: Eye, label: 'Review' },
          { k: 'approved', icon: Check, label: 'Approved' },
          { k: 'rejected', icon: X, label: 'Rejected' },
          { k: 'all', icon: Monitor, label: 'All' },
        ].map((f) => (
          <button key={f.k} onClick={() => setFilter(f.k)} data-testid={`appeal-filter-${f.k}`}
            className={`px-3.5 py-2 rounded-xl border text-xs font-semibold transition flex items-center gap-1.5 ${filter === f.k ? 'border-purple-400 bg-purple-500/20 text-white' : 'border-white/10 bg-white/5 text-gray-400 hover:text-white'}`}>
            <f.icon className="w-3.5 h-3.5" /> {f.label}
            {f.k !== 'all' && counts[f.k] ? <span className="px-1.5 py-0.5 rounded-md bg-white/10 text-[10px]">{counts[f.k]}</span> : null}
          </button>
        ))}
      </div>

      {/* list */}
      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="w-7 h-7 text-red-400 animate-spin" /></div>
      ) : appeals.length === 0 ? (
        <div className="rounded-2xl bg-gray-900/60 border border-white/10 p-10 text-center">
          <ShieldAlert className="w-12 h-12 text-gray-600 mx-auto mb-3" />
          <p className="text-sm text-gray-400">Koi appeal nahi hai — sab devices shaant hain 🛡️</p>
        </div>
      ) : (
        <div className="space-y-3">
          {appeals.map((a) => {
            const meta = STATUS_META[a.status] || STATUS_META.pending;
            const busy = busyId === a._row_id;
            return (
              <div key={a._row_id} className="rounded-2xl bg-gray-900/60 border border-white/10 p-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-red-500/15 border border-red-500/30 flex items-center justify-center shrink-0">
                    <Monitor className="w-5 h-5 text-red-300" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-bold text-white flex items-center gap-1.5"><Mail className="w-3.5 h-3.5 text-gray-400" /> {a.email}</span>
                      <Badge className={`${meta.cls} text-[10px]`}>{meta.label}</Badge>
                    </div>
                    <p className="mt-1.5 text-xs text-gray-300 bg-white/5 rounded-lg px-3 py-2 border border-white/10">"{a.reason}"</p>
                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-gray-500">
                      <span>🖥️ {a.browser || 'Browser'} • {a.os || 'OS'}</span>
                      <span className="font-mono">🆔 {a.device_id}</span>
                      {a.ip && <span className="font-mono">🌐 {a.ip}</span>}
                      <span>🕐 {fmt(a._created_at)}</span>
                    </div>
                    {a.admin_notes && a.status !== 'pending' && (
                      <p className="mt-1.5 text-[11px] text-purple-300">Admin note: {a.admin_notes}{a.resolved_by_name ? ` — ${a.resolved_by_name}` : ''}</p>
                    )}
                  </div>
                  {a.status === 'pending' || a.status === 'review' ? (
                    <div className="flex flex-col gap-1.5 shrink-0">
                      <Button size="sm" disabled={busy} onClick={() => act('approve', a)} data-testid="appeal-approve-btn"
                        className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 h-8">
                        {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Unlock className="w-3.5 h-3.5 mr-1" />} Approve
                      </Button>
                      <Button size="sm" variant="outline" disabled={busy} onClick={() => setRejectFor({ id: a._row_id, email: a.email })} className="h-8 border-red-500/40 text-red-300 hover:bg-red-500/10">
                        <X className="w-3.5 h-3.5 mr-1" /> Reject
                      </Button>
                      {a.status === 'pending' && (
                        <Button size="sm" variant="outline" disabled={busy} onClick={() => act('review', a, 'Review shuru kiya')} className="h-8 border-blue-500/40 text-blue-300 hover:bg-blue-500/10">
                          <Eye className="w-3.5 h-3.5 mr-1" /> Review
                        </Button>
                      )}
                    </div>
                  ) : (
                    <Badge variant="outline" className="shrink-0 border-white/15 text-gray-400 text-[10px]">
                      {fmt(a.resolved_at)}
                    </Badge>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* reject dialog */}
      {rejectFor && (
        <div className="fixed inset-0 z-[96] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-2xl bg-gray-900 border border-red-500/30 p-5" data-testid="appeal-reject-dialog">
            <h3 className="text-sm font-bold text-white">Appeal Reject karo — {rejectFor.email}</h3>
            <p className="text-xs text-gray-400 mt-1">Reason user ke blocked screen par dikhega.</p>
            <Input value={reason} onChange={(e) => setReason(e.target.value)} maxLength={300} placeholder="e.g. Proof adhura hai — registered email se appeal karein"
              className="bg-white/5 border-white/10 text-white mt-3" data-testid="appeal-reject-reason" />
            <div className="flex gap-2 mt-4">
              <Button size="sm" disabled={reason.trim().length < 3} onClick={() => act('reject', { _row_id: rejectFor.id }, reason.trim())}
                className="flex-1 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700" data-testid="appeal-reject-confirm">
                Reject Karo
              </Button>
              <Button size="sm" variant="outline" onClick={() => { setRejectFor(null); setReason(''); }} className="flex-1 border-white/15 text-gray-300">
                Cancel
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDeviceAppeals;
