import { useEffect, useMemo, useState } from 'react';
import { MessageCircle, RefreshCw, Send, ShieldCheck, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import functions from '@/lib/shared/kliv-functions.js';
import { AUTO_MESSAGE_EVENTS, prefsFromProfileRow } from '@/lib/autoMessagePrefs';

interface AmcUser {
  user_id?: string;
  display_name?: string;
  account_type?: string;
  phone?: string;
  telegram_chat_id?: string;
  notify_status?: number;
  notify_revenue?: number;
  notify_withdrawal?: number;
  notify_festival?: number;
  notify_invoice?: number;
}

interface TgStatusRes {
  ok?: boolean;
  botSet?: boolean;
  botUsername?: string;
  botName?: string;
  botError?: string;
  connectedCount?: number;
}

// ADMIN AUTOMATIC MESSAGE CENTER — Telegram monitor (kaun juda hai, kisne kya
// update OFF kiya) + custom automatic message bhejo (ek artist/label ko ya sab
// connected ko). Server engines per-user preferences automatically respect
// karte hain, aur har message usi user ke PRIVATE chat par jaata hai.
export default function AdminAutoMessageCenter() {
  const { toast } = useToast();
  const [users, setUsers] = useState<AmcUser[]>([]);
  const [tg, setTg] = useState<TgStatusRes>({});
  const [loading, setLoading] = useState(true);
  const [audience, setAudience] = useState<'all' | 'one'>('all');
  const [targetId, setTargetId] = useState('');
  const [text, setText] = useState('');
  const [viaTg, setViaTg] = useState(true);
  const [viaWa, setViaWa] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = () => {
    setLoading(true);
    Promise.all([
      functions.post<{ ok?: boolean; users?: AmcUser[] }>('tg-notify', { action: 'list' }).catch(() => ({}) as { users?: AmcUser[] }),
      functions.post<TgStatusRes>('tg-notify', { action: 'status' }).catch(() => ({}) as TgStatusRes),
    ]).then(([l, s]) => {
      setUsers(Array.isArray(l?.users) ? (l!.users as AmcUser[]) : []);
      setTg(s || {});
      setLoading(false);
    });
  };

  useEffect(() => { load(); }, []);

  const connectedUsers = useMemo(() => users.filter((u) => String(u.telegram_chat_id || '').trim().length > 0), [users]);

  const send = async () => {
    const msg = text.trim();
    if (!msg) { toast({ title: 'Pehle message likhein', variant: 'destructive' }); return; }
    if (audience === 'one' && !targetId) { toast({ title: 'Artist/Label chunein', variant: 'destructive' }); return; }
    setBusy(true);
    const parts: string[] = [];
    try {
      if (viaTg) {
        if (audience === 'all') {
          const r = await functions.post<{ ok?: boolean; sent?: number; targets?: number; message?: string; error?: string }>('tg-notify', { action: 'notify-batch', kind: 'custom', vars: { text: msg } });
          parts.push(`Telegram: ${r?.ok ? `${r.sent ?? 0}/${r.targets ?? 0} ko chala gaya` : (r?.error || 'fail')}`);
        } else {
          const r = await functions.post<{ ok?: boolean; sent?: boolean; detail?: string; error?: string; skipped?: boolean }>('tg-notify', { action: 'notify', kind: 'custom', targetUserId: targetId, vars: { text: msg } });
          parts.push(`Telegram: ${r?.ok && r.sent ? 'chala gaya ✅' : r?.skipped ? 'user ne OFF kiya hai' : (r?.detail || r?.error || 'fail')}`);
        }
      }
      if (viaWa && audience === 'one') {
        const r = await functions.post<{ ok?: boolean; sent?: boolean; detail?: string }>('wa-notify', { action: 'notify', kind: 'broadcast', targetUserId: targetId, vars: { title: '📢 Studio Message', message: msg } });
        parts.push(`WhatsApp: ${r?.sent ? 'chala gaya ✅' : (r?.detail || 'nahi gaya')}`);
      }
      toast({ title: 'Automatic message process ho gaya', description: parts.join(' · ') || 'kuch nahi bheja' });
      setText('');
    } catch {
      toast({ title: 'Send fail hua', description: 'Thodi der baad try karein.', variant: 'destructive' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn" data-testid="admin-auto-message-center">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-2"><Send className="w-6 h-6 text-sky-400" />Automatic Message Center</h2>
          <p className="text-sm text-gray-400 mt-1 max-w-3xl">Telegram/WhatsApp par automatic messages — har artist/label ko sirf USKE messages jaate hain (private chat). Jo user koi update OFF karta hai, usko wahi message nahi jaata.</p>
        </div>
        <Button variant="outline" size="sm" onClick={load} className="border-white/20 text-gray-300 hover:bg-white/10"><RefreshCw className="w-4 h-4 mr-1.5" /> Refresh</Button>
      </div>

      {/* Monitor strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="rounded-xl bg-white/5 border border-white/10 p-4">
          <p className="text-[11px] text-gray-400 uppercase tracking-wide">Telegram Bot</p>
          <p className={`text-sm font-bold mt-1 ${tg.botSet ? 'text-emerald-300' : 'text-red-300'}`} data-testid="amc-bot-status">{tg.botSet ? `LIVE @${tg.botUsername || ''}` : 'Setup pending'}</p>
          {!tg.botSet && tg.botError ? <p className="text-[10px] text-gray-500 mt-1">{tg.botError.slice(0, 110)}</p> : null}
        </div>
        <div className="rounded-xl bg-white/5 border border-white/10 p-4">
          <p className="text-[11px] text-gray-400 uppercase tracking-wide">Total Artists/Labels</p>
          <p className="text-2xl font-bold text-white mt-1">{users.length}</p>
        </div>
        <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/25 p-4">
          <p className="text-[11px] text-emerald-300/80 uppercase tracking-wide">Telegram Connected</p>
          <p className="text-2xl font-bold text-emerald-300 mt-1" data-testid="amc-connected-count">{connectedUsers.length}</p>
        </div>
        <div className="rounded-xl bg-amber-500/10 border border-amber-500/25 p-4">
          <p className="text-[11px] text-amber-300/80 uppercase tracking-wide">Kisi na kisi update OFF</p>
          <p className="text-2xl font-bold text-amber-300 mt-1">{users.filter((u) => AUTO_MESSAGE_EVENTS.some((e) => !prefsFromProfileRow(u as Record<string, unknown>)[e.id])).length}</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-5">
        {/* Compose */}
        <div className="rounded-2xl bg-white/5 border border-white/10 p-5 space-y-4">
          <p className="text-white font-bold flex items-center gap-2"><Send className="w-4 h-4 text-sky-400" /> Message Bhejein</p>
          <div>
            <p className="text-xs text-gray-400 mb-2">Kisko</p>
            <div className="flex flex-wrap gap-2">
              <button onClick={() => setAudience('all')} className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${audience === 'all' ? 'bg-sky-500/25 border-sky-400/50 text-sky-200' : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10'}`} data-testid="amc-audience-all">Sab connected ({connectedUsers.length})</button>
              <button onClick={() => setAudience('one')} className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${audience === 'one' ? 'bg-sky-500/25 border-sky-400/50 text-sky-200' : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10'}`} data-testid="amc-audience-one">Ek artist/label</button>
            </div>
            {audience === 'one' && (
              <select value={targetId} onChange={(e) => setTargetId(e.target.value)} className="mt-2 w-full rounded-lg bg-[#12082a] border border-white/15 px-3 py-2 text-sm text-white" data-testid="amc-user-select">
                <option value="">— Artist/Label chunein —</option>
                {users.map((u) => (
                  <option key={u.user_id} value={u.user_id || ''}>
                    {u.display_name || 'User'} ({u.account_type || 'artist'}){String(u.telegram_chat_id || '').trim() ? ' · 📲 TG' : ''}
                  </option>
                ))}
              </select>
            )}
          </div>
          <div>
            <p className="text-xs text-gray-400 mb-2">Message (company branding automatic judta hai)</p>
            <textarea value={text} onChange={(e) => setText(e.target.value)} rows={4} placeholder="Namaste! Aapka naya song kal subah sabhi platforms par live hoga… 🎵" className="w-full rounded-lg bg-[#12082a] border border-white/15 px-3 py-2 text-sm text-white placeholder:text-gray-600" data-testid="amc-message" />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between rounded-lg bg-white/5 border border-white/10 px-3 py-2">
              <span className="text-sm text-gray-200 flex items-center gap-2"><Send className="w-4 h-4 text-sky-400" /> Telegram {audience === 'all' ? '(sab connected ko)' : ''}</span>
              <Switch checked={viaTg} onCheckedChange={(v) => setViaTg(!!v)} data-testid="amc-channel-tg" />
            </div>
            <div className="flex items-center justify-between rounded-lg bg-white/5 border border-white/10 px-3 py-2">
              <span className="text-sm text-gray-200 flex items-center gap-2"><MessageCircle className="w-4 h-4 text-emerald-400" /> WhatsApp {audience === 'all' ? '(sirf ek user ke liye)' : ''}</span>
              <Switch checked={viaWa && audience === 'one'} onCheckedChange={(v) => setViaWa(!!v)} disabled={audience === 'all'} data-testid="amc-channel-wa" />
            </div>
            {audience === 'all' && <p className="text-[10px] text-gray-500">Sabko WhatsApp par bhejne ke liye Announcement Center use karein — wo sab channels par broadcast karta hai.</p>}
          </div>
          <Button onClick={send} disabled={busy} className="w-full bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 font-bold" data-testid="amc-send">
            <Send className="w-4 h-4 mr-2" /> {busy ? 'Bhej rahe hain…' : 'Automatic Message Bhejein'}
          </Button>
        </div>

        {/* Monitor list */}
        <div className="rounded-2xl bg-white/5 border border-white/10 p-5">
          <p className="text-white font-bold flex items-center gap-2 mb-3"><Users className="w-4 h-4 text-purple-400" /> Artists & Labels — Telegram Status</p>
          <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1" data-testid="amc-user-list">
            {loading && <p className="text-xs text-gray-500">load ho raha…</p>}
            {!loading && users.length === 0 && <p className="text-xs text-gray-500">Koi user nahi mila.</p>}
            {users.map((u) => {
              const prefs = prefsFromProfileRow(u as Record<string, unknown>);
              const tgOk = String(u.telegram_chat_id || '').trim().length > 0;
              const offEvents = AUTO_MESSAGE_EVENTS.filter((e) => !prefs[e.id]);
              return (
                <div key={u.user_id} className="flex items-center justify-between gap-3 rounded-lg bg-white/5 border border-white/10 px-3 py-2">
                  <div className="min-w-0">
                    <p className="text-sm text-white truncate">{u.display_name || 'User'} <span className="text-[10px] text-gray-500">({u.account_type || 'artist'})</span></p>
                    {offEvents.length > 0 && (
                      <p className="text-[10px] text-amber-300/90 mt-0.5">
                        OFF: {offEvents.map((e) => `${e.emoji} ${e.label}`).join(', ')}
                      </p>
                    )}
                  </div>
                  {tgOk ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-[10px] font-bold text-emerald-300 flex-shrink-0"><ShieldCheck className="w-3 h-3" /> Telegram</span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-[10px] text-gray-500 flex-shrink-0">Not connected</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
