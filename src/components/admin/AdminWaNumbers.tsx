import { useCallback, useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Loader2, MessageCircle, Phone, RefreshCw, Search, Save, X, User, Building2, Bot } from 'lucide-react';
import functions from '@/lib/shared/kliv-functions.js';
import { toast } from 'sonner';

type WaUser = {
  userId: string;
  name: string;
  type: string;
  email: string;
  phone: string;
  telegram: boolean;
  waSelf: boolean;
};

// Admin WhatsApp Number Manager — artist/label ka WhatsApp number yahin se
// add/edit hota hai; saved number par hi sab automatic messages jaate hain.
export default function AdminWaNumbers() {
  const [users, setUsers] = useState<WaUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<'all' | 'artist' | 'label' | 'missing'>('all');
  const [editId, setEditId] = useState<string | null>(null);
  const [editPhone, setEditPhone] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const r = await functions.post<{ ok?: boolean; users?: WaUser[]; error?: string }>('wa-notify', { action: 'admin-numbers' });
      if (r?.ok && Array.isArray(r.users)) setUsers(r.users);
      else toast.error(String(r?.error || 'List load nahi hui'));
    } catch {
      toast.error('Load fail — dobara try karein');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const save = async (userId: string) => {
    const digits = editPhone.replace(/\D/g, '');
    if (digits.length < 10) { toast.error('10-digit number daalein'); return; }
    setBusyId(userId);
    try {
      const r = await functions.post<{ ok?: boolean; message?: string; error?: string }>('wa-notify', { action: 'admin-set-phone', userId, phone: digits });
      if (r?.ok) {
        toast.success(String(r.message || 'Number save ho gaya'));
        setEditId(null);
        setEditPhone('');
        load();
      } else toast.error(String(r?.error || 'Save fail'));
    } catch {
      toast.error('Save fail — dobara try karein');
    } finally {
      setBusyId(null);
    }
  };

  const counts = useMemo(() => {
    const artists = users.filter((u) => u.type !== 'label').length;
    const labels = users.filter((u) => u.type === 'label').length;
    const withPhone = users.filter((u) => u.phone.length >= 12).length;
    return { total: users.length, artists, labels, withPhone, missing: users.length - withPhone, tg: users.filter((u) => u.telegram).length };
  }, [users]);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return users.filter((u) => {
      if (filter === 'artist' && u.type === 'label') return false;
      if (filter === 'label' && u.type !== 'label') return false;
      if (filter === 'missing' && u.phone.length >= 12) return false;
      if (needle && !`${u.name} ${u.email} ${u.phone}`.toLowerCase().includes(needle)) return false;
      return true;
    });
  }, [users, q, filter]);

  return (
    <div className="space-y-3" data-testid="admin-wa-numbers">
      {/* Summary */}
      <div className="grid grid-cols-4 gap-2">
        <div className="rounded-xl border border-green-500/25 bg-gradient-to-br from-green-500/15 to-emerald-600/10 p-2.5 text-center" data-testid="wa-num-saved">
          <p className="text-lg font-black text-green-300">{counts.withPhone}</p>
          <p className="text-[9px] font-bold uppercase tracking-wide text-green-200/70">Saved ✓</p>
        </div>
        <div className="rounded-xl border border-amber-500/25 bg-gradient-to-br from-amber-500/15 to-orange-600/10 p-2.5 text-center" data-testid="wa-num-missing">
          <p className="text-lg font-black text-amber-300">{counts.missing}</p>
          <p className="text-[9px] font-bold uppercase tracking-wide text-amber-200/70">Missing</p>
        </div>
        <div className="rounded-xl border border-purple-500/25 bg-gradient-to-br from-purple-500/15 to-pink-600/10 p-2.5 text-center">
          <p className="text-lg font-black text-purple-200">{counts.artists}</p>
          <p className="text-[9px] font-bold uppercase tracking-wide text-purple-200/70">Artists</p>
        </div>
        <div className="rounded-xl border border-blue-500/25 bg-gradient-to-br from-blue-500/15 to-indigo-600/10 p-2.5 text-center">
          <p className="text-lg font-black text-blue-200">{counts.labels}</p>
          <p className="text-[9px] font-bold uppercase tracking-wide text-blue-200/70">Labels</p>
        </div>
      </div>

      <p className="text-[11px] text-gray-400 leading-relaxed bg-white/5 border border-white/10 rounded-lg p-2.5">
        🟢 <b className="text-gray-200">Kaise kaam karta hai:</b> artist/label ka WhatsApp number add karein — uske baad song approval, payout, revenue report, birthday aur festival ke <b className="text-gray-200">sab automatic messages isi number par</b> jaayenge (studio ke linked number se). Telegram walo ko bhi saath me update milti hai.
      </p>

      {/* Search + filter */}
      <div className="flex gap-2 items-center">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-500" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Naam / email / number search karein…" className="bg-black/30 border-white/10 h-8 pl-8 text-xs" data-testid="wa-num-search" />
        </div>
        <Button size="sm" variant="outline" onClick={load} disabled={loading} className="h-8 border-white/15 hover:bg-white/10" data-testid="wa-num-refresh">
          {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
        </Button>
      </div>

      <div className="flex gap-1.5 flex-wrap">
        {([['all', `Sab (${counts.total})`], ['missing', `Number missing (${counts.missing})`], ['artist', `Artists (${counts.artists})`], ['label', `Labels (${counts.labels})`]] as const).map(([k, label]) => (
          <button key={k} onClick={() => setFilter(k)} data-testid={`wa-num-filter-${k}`}
            className={`px-2.5 py-1 rounded-full text-[10px] font-bold border transition-all ${filter === k ? 'bg-gradient-to-r from-purple-600/60 to-pink-600/60 border-purple-400/50 text-white' : 'border-white/15 text-gray-400 hover:bg-white/10'}`}>
            {label}
          </button>
        ))}
      </div>

      {/* List */}
      <div className="space-y-2 max-h-[42vh] overflow-y-auto pr-1">
        {loading && !users.length ? (
          <div className="text-center py-8"><Loader2 className="w-6 h-6 animate-spin mx-auto text-purple-400" /></div>
        ) : !filtered.length ? (
          <p className="text-center text-xs text-gray-500 py-6">Koi user nahi mila</p>
        ) : filtered.map((u) => {
          const editing = editId === u.userId;
          const hasPhone = u.phone.length >= 12;
          return (
            <div key={u.userId} className={`rounded-xl border p-2.5 transition-all ${hasPhone ? 'border-green-500/20 bg-green-500/[0.06]' : 'border-amber-500/25 bg-amber-500/[0.06]'}`} data-testid="wa-num-row">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${u.type === 'label' ? 'bg-gradient-to-br from-blue-500/40 to-indigo-600/40' : 'bg-gradient-to-br from-purple-500/40 to-pink-600/40'}`}>
                    {u.type === 'label' ? <Building2 className="w-4 h-4 text-blue-200" /> : <User className="w-4 h-4 text-purple-200" />}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-white truncate">{u.name}</p>
                    <div className="flex items-center gap-1.5 flex-wrap mt-0.5">
                      <Badge className={`text-[8px] px-1.5 py-0 ${u.type === 'label' ? 'bg-blue-500/25 text-blue-200' : 'bg-purple-500/25 text-purple-200'} border-0`}>{u.type === 'label' ? 'LABEL' : 'ARTIST'}</Badge>
                      {hasPhone ? (
                        <span className="text-[10px] text-green-300 font-semibold inline-flex items-center gap-1" data-testid="wa-num-saved-chip"><Phone className="w-2.5 h-2.5" /> +{u.phone}</span>
                      ) : (
                        <span className="text-[10px] text-amber-300 font-semibold" data-testid="wa-num-missing-chip">number add karein</span>
                      )}
                      {u.telegram && <span className="text-[9px] text-cyan-300 inline-flex items-center gap-0.5"><Bot className="w-2.5 h-2.5" />Telegram</span>}
                    </div>
                  </div>
                </div>
                <div className="flex-shrink-0">
                  {editing ? (
                    <div className="flex items-center gap-1.5" data-testid="wa-num-editbox">
                      <Input value={editPhone} onChange={(e) => setEditPhone(e.target.value)} placeholder="10-digit WhatsApp number" inputMode="numeric" className="bg-black/40 border-white/15 h-8 w-36 text-xs" data-testid="wa-num-edit-input" autoFocus />
                      <Button size="sm" onClick={() => save(u.userId)} disabled={busyId === u.userId} className="h-8 px-2.5 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 font-bold text-[10px]" data-testid="wa-num-save-btn">
                        {busyId === u.userId ? <Loader2 className="w-3 h-3 animate-spin" /> : <Save className="w-3 h-3" />}
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => { setEditId(null); setEditPhone(''); }} className="h-8 px-2 text-gray-400"><X className="w-3 h-3" /></Button>
                    </div>
                  ) : (
                    <Button size="sm" variant="outline" onClick={() => { setEditId(u.userId); setEditPhone(hasPhone ? u.phone : ''); }} className="h-8 border-white/15 hover:bg-white/10 text-[10px] font-bold gap-1" data-testid="wa-num-edit-btn">
                      <MessageCircle className="w-3 h-3" /> {hasPhone ? 'Badlein' : 'Add'}
                    </Button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
