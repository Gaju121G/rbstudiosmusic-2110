import { useCallback, useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, Megaphone, Send, Sparkles, Mail, MessageSquare, MessageCircle, Bot, Bell, FlaskConical, History } from 'lucide-react';
import functions from '@/lib/shared/kliv-functions.js';
import { toast } from 'sonner';

type StatusRes = {
  ok?: boolean;
  audience?: { all: number; artists: number; labels: number };
  reach?: { phone: number; email: number; telegram: number };
  channels?: { email?: boolean; sms?: boolean; whatsapp?: boolean; telegram?: boolean };
  history?: Array<{ id: number; title: string; emoji: string; audience: string; counts: string; recipients: number; at: number }>;
  error?: string;
};

type SendRes = {
  ok?: boolean;
  recipients?: number;
  message?: string;
  result?: { email?: { ok: number; fail: number }; sms?: { ok: number; fail: number }; whatsapp?: { ok: number; fail: number }; telegram?: { ok: number; fail: number }; inapp?: number };
  error?: string;
};

const STYLES: Array<{ key: string; name: string; c: string[] }> = [
  { key: 'purple', name: 'Royal Purple', c: ['#7c3aed', '#db2777', '#f59e0b'] },
  { key: 'royal', name: 'Royal Gold', c: ['#1c0b3a', '#d4af37', '#f5d97a'] },
  { key: 'green', name: 'Emerald', c: ['#065f46', '#10b981', '#fde047'] },
  { key: 'blue', name: 'Ocean Blue', c: ['#0c4a6e', '#0284c7', '#67e8f9'] },
  { key: 'sunset', name: 'Sunset', c: ['#7c2d12', '#ea580c', '#fbbf24'] },
  { key: 'rose', name: 'Rose', c: ['#9d174d', '#f43f5e', '#fbcfe8'] },
];
const EMOJIS = ['📢', '🎵', '🎉', '⚠️', '💰', '🔔', '🚀', '🙏'];
const CHANNELS = [
  { key: 'email', label: 'Email', icon: Mail },
  { key: 'sms', label: 'SMS', icon: MessageSquare },
  { key: 'whatsapp', label: 'WhatsApp', icon: MessageCircle },
  { key: 'telegram', label: 'Telegram', icon: Bot },
  { key: 'inapp', label: 'Dashboard', icon: Bell },
] as const;

// One-Click Announcement Center — admin ek click par sab artists/labels ko
// stylish announcement Email + SMS + WhatsApp + Telegram + dashboard par.
export default function AdminAnnouncementCenter() {
  const [emoji, setEmoji] = useState('📢');
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [style, setStyle] = useState('purple');
  const [audience, setAudience] = useState<'all' | 'artist' | 'label'>('all');
  const [chOn, setChOn] = useState<Record<string, boolean>>({ email: true, sms: true, whatsapp: true, telegram: true, inapp: true });
  const [st, setSt] = useState<StatusRes>({});
  const [busy, setBusy] = useState(false);
  const [testBusy, setTestBusy] = useState(false);
  const [result, setResult] = useState<SendRes | null>(null);

  const loadStatus = useCallback(async () => {
    try {
      const r = await functions.post<StatusRes>('send-announcement', { action: 'status' });
      if (r?.ok) setSt(r);
    } catch { /* silent */ }
  }, []);

  useEffect(() => { loadStatus(); }, [loadStatus]);

  const styleC = useMemo(() => (STYLES.find((s) => s.key === style) || STYLES[0]).c, [style]);
  const audCount = audience === 'artist' ? st.audience?.artists : audience === 'label' ? st.audience?.labels : st.audience?.all;
  const anyChannel = Object.values(chOn).some(Boolean);

  const send = async (test: boolean) => {
    if (!title.trim() || !message.trim()) { toast.error('Title aur message dono likhein'); return; }
    if (!test && !anyChannel) { toast.error('Kam se kam ek channel on karein'); return; }
    if (test) setTestBusy(true); else setBusy(true);
    try {
      const r = await functions.post<SendRes>('send-announcement', {
        action: test ? 'test' : 'send',
        emoji, title: title.trim(), message: message.trim(), style, audience, channels: chOn,
      });
      if (r?.ok) {
        if (test) toast.success(String(r.message || 'Test bhej diya'));
        else {
          setResult(r);
          toast.success(String(r.message || 'Announcement bhej diya gaya'));
          setTitle(''); setMessage(''); loadStatus();
        }
      } else toast.error(String(r?.error || 'Bheja nahi ja saka'));
    } catch {
      toast.error('Send fail — thodi der baad try karein');
    } finally {
      setTestBusy(false); setBusy(false);
    }
  };

  return (
    <div className="space-y-3" data-testid="announcement-center">
      {/* Audience + channels live status strip */}
      <div className="rounded-xl border border-fuchsia-500/25 bg-gradient-to-r from-fuchsia-500/10 via-purple-500/10 to-pink-500/10 p-2.5 flex items-center justify-between gap-2 flex-wrap" data-testid="ann-status-strip">
        <p className="text-[11px] font-bold text-fuchsia-200 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-yellow-400" /> Audience: <span className="text-white">{audCount ?? '…'} log</span>
          <span className="text-gray-400 font-normal">({st.reach?.email ?? '–'} email · {st.reach?.phone ?? '–'} mobile · {st.reach?.telegram ?? '–'} telegram)</span>
        </p>
        <div className="flex gap-1 flex-wrap">
          {CHANNELS.map((c) => {
            const live = c.key === 'inapp' ? true : st.channels?.[c.key];
            return <span key={c.key} className={`text-[8px] font-black px-1.5 py-0.5 rounded-full border ${live ? 'border-green-500/40 bg-green-500/15 text-green-300' : 'border-white/15 text-gray-500'}`}>{c.label.toUpperCase()} {live ? '✓' : '—'}</span>;
          })}
        </div>
      </div>

      {/* Composer */}
      <div className="space-y-2.5">
        <div className="flex gap-1.5 flex-wrap" data-testid="ann-emoji-row">
          {EMOJIS.map((e) => (
            <button key={e} onClick={() => setEmoji(e)} data-testid={`ann-emoji-${e}`}
              className={`w-8 h-8 rounded-lg text-base border transition-all ${emoji === e ? 'border-yellow-400/60 bg-yellow-400/15 scale-110' : 'border-white/10 hover:bg-white/10'}`}>{e}</button>
          ))}
        </div>

        <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Announcement ka title — jaise 'Naya Payout Schedule'" className="bg-black/30 border-white/10 h-9 font-bold" data-testid="ann-title" />
        <Textarea value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Poora announcement likhein — sab artists/labels ko yahi jayega…" rows={3} className="bg-black/30 border-white/10 text-sm resize-none" data-testid="ann-msg" />

        {/* Style swatches */}
        <div className="flex items-center gap-2 flex-wrap" data-testid="ann-style-row">
          <span className="text-[9px] font-black uppercase tracking-wider text-gray-500">Style</span>
          {STYLES.map((s) => (
            <button key={s.key} onClick={() => setStyle(s.key)} title={s.name} data-testid={`ann-style-${s.key}`}
              className={`w-7 h-7 rounded-full border-2 transition-all ${style === s.key ? 'border-white scale-110' : 'border-white/20 hover:scale-105'}`}
              style={{ background: `linear-gradient(135deg, ${s.c[0]}, ${s.c[1]} 55%, ${s.c[2]})` }} />
          ))}
        </div>

        {/* Channels + audience */}
        <div className="flex gap-1.5 flex-wrap" data-testid="ann-channel-row">
          {CHANNELS.map((c) => (
            <button key={c.key} onClick={() => setChOn((p) => ({ ...p, [c.key]: !p[c.key] }))} data-testid={`ann-ch-${c.key}`}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[10px] font-bold border transition-all ${chOn[c.key] ? 'bg-gradient-to-r from-purple-600/60 to-pink-600/60 border-purple-400/50 text-white' : 'border-white/15 text-gray-500 hover:bg-white/5'}`}>
              <c.icon className="w-3 h-3" /> {c.label} {chOn[c.key] ? '✓' : ''}
            </button>
          ))}
        </div>
        <div className="flex gap-1.5" data-testid="ann-audience-row">
          {([['all', 'Sab log'], ['artist', 'Sirf Artists'], ['label', 'Sirf Labels']] as const).map(([k, label]) => (
            <button key={k} onClick={() => setAudience(k)} data-testid={`ann-aud-${k}`}
              className={`px-2.5 py-1 rounded-full text-[10px] font-bold border transition-all ${audience === k ? 'bg-gradient-to-r from-amber-500/60 to-orange-600/60 border-amber-400/50 text-white' : 'border-white/15 text-gray-400 hover:bg-white/10'}`}>{label}</button>
          ))}
        </div>
      </div>

      {/* Live preview */}
      <div className="rounded-xl overflow-hidden border border-white/15" style={{ background: `linear-gradient(150deg, ${styleC[0]}, ${styleC[1]} 55%, ${styleC[2]})` }} data-testid="ann-preview">
        <div className="p-4 text-center">
          <img src="/content/brand/rb-logo.png" alt="RB" className="w-12 h-12 rounded-xl mx-auto object-cover ring-1 ring-white/25 bg-black/30" />
          <div className="text-3xl mt-2">{emoji}</div>
          <p className="text-white font-black text-base mt-1 drop-shadow">{title || 'Aapka Title Yahan'}</p>
          <p className="text-[9px] font-bold tracking-[0.25em] text-white/80 mt-0.5">STUDIO ANNOUNCEMENT</p>
          <div className="mt-2.5 bg-black/40 rounded-lg p-2.5">
            <p className="text-white/95 text-xs leading-relaxed whitespace-pre-line">{message || 'Aapka message yahan dikhega…'}</p>
          </div>
          <p className="text-[9px] text-white/70 mt-2">ROYAL BANJARA STUDIO · www.rbstudiosmusic.us.ci</p>
        </div>
      </div>

      {/* Buttons */}
      <div className="flex gap-2">
        <Button variant="outline" size="sm" onClick={() => send(true)} disabled={testBusy} className="h-9 border-white/20 hover:bg-white/10 text-[11px] font-bold gap-1.5" data-testid="ann-test-btn">
          {testBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FlaskConical className="w-3.5 h-3.5" />} Test (mujhe)
        </Button>
        <Button size="sm" onClick={() => send(false)} disabled={busy} className="h-9 flex-1 text-xs font-black gap-1.5 bg-gradient-to-r from-fuchsia-600 via-purple-600 to-pink-600 hover:scale-[1.02] transition-all shadow-lg shadow-purple-500/25" data-testid="ann-send-btn">
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />} ONE CLICK — Sabko Bhejein ({audCount ?? '…'} log)
        </Button>
      </div>

      {/* Result */}
      {result?.result && (
        <div className="rounded-xl border border-green-500/30 bg-green-500/10 p-2.5 space-y-1.5" data-testid="ann-result">
          <p className="text-xs font-black text-green-300 flex items-center gap-1.5"><Megaphone className="w-3.5 h-3.5" /> Bhej diya gaya — {result.recipients} logon ko</p>
          <div className="grid grid-cols-5 gap-1">
            {[
              ['Email', result.result.email], ['SMS', result.result.sms], ['WhatsApp', result.result.whatsapp], ['Telegram', result.result.telegram], ['Dashboard', result.result.inapp != null ? { ok: result.result.inapp, fail: 0 } : undefined],
            ].map(([label, r]) => r ? (
              <div key={label as string} className="text-center bg-black/30 rounded-lg py-1.5">
                <p className="text-sm font-black text-green-300">{(r as { ok: number }).ok}</p>
                <p className="text-[8px] font-bold text-gray-400 uppercase">{label as string}</p>
                {(r as { fail: number }).fail > 0 && <p className="text-[8px] text-red-400">{(r as { fail: number }).fail} fail</p>}
              </div>
            ) : null)}
          </div>
        </div>
      )}

      {/* History */}
      {st.history?.length ? (
        <div className="space-y-1.5" data-testid="ann-history">
          <p className="text-[9px] font-black uppercase tracking-wider text-gray-500 flex items-center gap-1"><History className="w-3 h-3" /> Pichhle Announcements</p>
          {st.history.slice(0, 5).map((h) => (
            <div key={h.id} className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5">
              <p className="text-[11px] text-gray-200 truncate">{h.emoji} {h.title}</p>
              <p className="text-[9px] text-gray-500 flex-shrink-0">{h.recipients} log · {h.counts}</p>
            </div>
          ))}
        </div>
      ) : null}

      <p className="text-[10px] text-gray-500 leading-relaxed">
        ✅ Email (branded card) · SMS (free cascade) · WhatsApp (studio number se) · Telegram (free unlimited) · Dashboard notice — sab ek hi click par. Offline channels par jo fail hue, wo chhodkar baaki sab turant chale jaate hain.
      </p>
    </div>
  );
}
