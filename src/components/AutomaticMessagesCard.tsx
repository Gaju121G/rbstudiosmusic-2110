import { useEffect, useState } from 'react';
import { BellRing, Check, ExternalLink, Save } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import functions from '@/lib/shared/kliv-functions.js';
import {
  AUTO_MESSAGE_EVENTS,
  DEFAULT_AUTO_MESSAGE_PREFS,
  normalizeAutoMessagePrefs,
  type AutoMessagePrefs,
} from '@/lib/autoMessagePrefs';

type PrefsRes = { ok?: boolean; prefs?: Record<string, unknown>; error?: string };
type TgStatusRes = { ok?: boolean; connected?: boolean; botSet?: boolean; botUsername?: string };

// AUTOMATIC MESSAGES CARD — har artist/label apne updates ka ON/OFF khud set karta hai.
// Ye settings Telegram + WhatsApp + SMS par jaane wali automatic messages control
// karti hai. Email aur dashboard notice records hamesha aate hain.
// Telegram par sirf AAPKE messages aate hain — doosre artists ke nahi (private chat).
export default function AutomaticMessagesCard({ testId = 'auto-messages-card' }: { testId?: string }) {
  const { toast } = useToast();
  const [prefs, setPrefs] = useState<AutoMessagePrefs>(DEFAULT_AUTO_MESSAGE_PREFS);
  const [saved, setSaved] = useState<AutoMessagePrefs>(DEFAULT_AUTO_MESSAGE_PREFS);
  const [tgConnected, setTgConnected] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    Promise.all([
      functions.post<PrefsRes>('tg-notify', { action: 'prefs' }).catch(() => ({}) as PrefsRes),
      functions.post<TgStatusRes>('tg-notify', { action: 'status' }).catch(() => ({}) as TgStatusRes),
    ]).then(([p, s]) => {
      if (!alive) return;
      const next = normalizeAutoMessagePrefs(p?.prefs);
      setPrefs(next);
      setSaved(next);
      setTgConnected(!!s?.connected);
      setLoading(false);
    });
    return () => { alive = false; };
  }, []);

  const dirty = AUTO_MESSAGE_EVENTS.some((e) => prefs[e.id] !== saved[e.id]);

  const save = async () => {
    setBusy(true);
    try {
      const r = await functions.post<PrefsRes>('tg-notify', { action: 'save-prefs', prefs });
      if (r?.ok) {
        const next = normalizeAutoMessagePrefs(r?.prefs);
        setPrefs(next);
        setSaved(next);
        toast({ title: 'Automatic Messages settings save ho gayi ✅', description: 'Ab updates in options ke hisaab se hi jayengi.' });
      } else {
        toast({ title: 'Save nahi hua', description: r?.error || 'Thodi der baad try karein.', variant: 'destructive' });
      }
    } catch {
      toast({ title: 'Save nahi hua', description: 'Thodi der baad try karein.', variant: 'destructive' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-2xl bg-gradient-to-br from-[#0d2b3b]/80 via-[#0b3550]/60 to-[#123a5c]/40 border border-sky-500/25 p-6 relative overflow-hidden" data-testid={testId}>
      <div className="absolute -top-10 -right-10 w-36 h-36 rounded-full bg-sky-500/10 blur-2xl" />
      <div className="relative">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-1">
          <div className="flex items-center gap-2">
            <BellRing className="w-5 h-5 text-sky-400" />
            <h3 className="text-lg font-bold text-white">Automatic Messages</h3>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-sky-500/20 border border-sky-500/30 text-[10px] font-bold text-sky-300">NEW</span>
          </div>
          {loading ? (
            <span className="text-xs text-gray-500">settings check ho rahi…</span>
          ) : tgConnected ? (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-sky-500/20 border border-sky-500/40 text-[11px] font-bold text-sky-300" data-testid="amc-tg-connected">
              <Check className="w-3.5 h-3.5" /> Telegram connected — sirf aapke messages
            </span>
          ) : (
            <Link to="/dashboard/notifications" className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-yellow-500/10 border border-yellow-500/30 text-[11px] font-bold text-yellow-300 hover:bg-yellow-500/20 transition-colors">
              <ExternalLink className="w-3 h-3" /> Telegram connect karein →
            </Link>
          )}
        </div>
        <p className="text-xs text-gray-400 mb-4">
          Har update ka control aapke haath — jo ON hai wahi Telegram / WhatsApp / SMS par jayegi. Email aur dashboard notice records hamesha aate hain. Telegram par sirf AAPKE messages aate hain, kisi aur ke nahi 🔒
        </p>

        <div className="space-y-2">
          {AUTO_MESSAGE_EVENTS.map((e) => (
            <div key={e.id} className={`flex items-center gap-3 rounded-xl p-3 border transition-all ${prefs[e.id] ? 'bg-sky-500/10 border-sky-500/25' : 'bg-white/5 border-white/10'}`}>
              <span className="text-lg w-7 text-center">{e.emoji}</span>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-white font-medium">{e.label}</p>
                <p className="text-[11px] text-gray-400 truncate">{e.desc}</p>
              </div>
              <Switch
                checked={prefs[e.id]}
                onCheckedChange={(v) => setPrefs({ ...prefs, [e.id]: !!v })}
                data-testid={`auto-msg-toggle-${e.id}`}
              />
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2 mt-4">
          <Button size="sm" onClick={save} disabled={busy || loading || !dirty} className="bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-500 hover:to-blue-500 h-9 font-bold" data-testid="auto-messages-save">
            <Save className="w-3.5 h-3.5 mr-1.5" /> {busy ? 'Save ho raha…' : 'Settings Save karein'}
          </Button>
          {dirty ? (
            <span className="text-[11px] text-yellow-300">● changes pending — save dabana na bhoolein</span>
          ) : (
            !loading && <span className="text-[11px] text-emerald-300 inline-flex items-center gap-1"><Check className="w-3 h-3" /> sab save hai</span>
          )}
        </div>
      </div>
    </div>
  );
}
