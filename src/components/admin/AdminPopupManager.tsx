// @ts-nocheck
import { useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Megaphone, Plus, RefreshCw, Trash2, Power, PowerOff, Loader2, Send, Eye } from 'lucide-react';
import db from '@/lib/shared/kliv-database.js';
import { POPUP_STYLES, POPUP_EMOJIS, getPopupStyle } from '@/lib/popupHelpers';

/**
 * ADMIN NOTICE POPUP MANAGER — yahan se stylish dashboard popup banti hai.
 * 8 colour styles, emoji, CTA button, target (artist/label/all) + expiry.
 * Live preview me wahi card dikhta hai jo artist/label ko dikhega.
 */
const AdminPopupManager = () => {
  const { toast } = useToast();
  const [popups, setPopups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [emoji, setEmoji] = useState('📣');
  const [style, setStyle] = useState('purple');
  const [ctaLabel, setCtaLabel] = useState('');
  const [ctaUrl, setCtaUrl] = useState('');
  const [target, setTarget] = useState('all');
  const [expiryHours, setExpiryHours] = useState('72');

  const load = async () => {
    setLoading(true);
    try {
      const rows = await db.query('dashboard_popups', {});
      setPopups((rows || []).sort((a, b) => (b._row_id || 0) - (a._row_id || 0)));
    } catch {
      toast({ title: 'Load fail', description: 'Popups load nahi hue.', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); /* eslint-disable-next-line */ }, []);

  const canSave = title.trim().length >= 3 && message.trim().length >= 3;

  const save = async () => {
    if (!canSave) {
      toast({ title: 'Thoda aur likhein', description: 'Title aur message dono kam se kam 3 characters.', variant: 'destructive' });
      return;
    }
    setSaving(true);
    try {
      const hours = parseInt(expiryHours, 10);
      await db.insert('dashboard_popups', {
        title: title.trim(),
        message: message.trim(),
        emoji,
        style,
        cta_label: ctaLabel.trim() || null,
        cta_url: ctaUrl.trim() || null,
        target,
        active: 1,
        show_counter: 1,
        expires_at: Number.isFinite(hours) && hours > 0 ? Date.now() + hours * 3600 * 1000 : null,
      });
      toast({ title: '📢 Popup live ho gaya!', description: `Ab ${target === 'all' ? 'saare artists & labels' : target === 'artist' ? 'saare artists' : 'saare labels'} ko dashboard par dikhega.` });
      setTitle(''); setMessage(''); setCtaLabel(''); setCtaUrl('');
      await load();
    } catch (e) {
      toast({ title: 'Save fail', description: String((e as Error)?.message || e), variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  const setActive = async (p: any, active: number) => {
    try {
      await db.update('dashboard_popups', { _row_id: `eq.${p._row_id}` }, { active });
      await load();
      toast({ title: active === 1 ? 'Popup live kar diya' : 'Popup band kar diya', description: p.title });
    } catch {
      toast({ title: 'Update fail', variant: 'destructive' });
    }
  };

  const reshow = async (p: any) => {
    try {
      await db.update('dashboard_popups', { _row_id: `eq.${p._row_id}` }, { show_counter: (p.show_counter || 1) + 1, active: 1 });
      await load();
      toast({ title: '🔄 Sabko phir se dikhega', description: `${p.title} — jo pehle band kar chuke hain unhe bhi wapas dikhega.` });
    } catch {
      toast({ title: 'Update fail', variant: 'destructive' });
    }
  };

  const remove = async (p: any) => {
    try {
      await db.delete('dashboard_popups', { _row_id: `eq.${p._row_id}` });
      await load();
      toast({ title: 'Delete ho gaya', description: p.title });
    } catch {
      toast({ title: 'Delete fail', variant: 'destructive' });
    }
  };

  const st = getPopupStyle(style);
  const liveCount = useMemo(() => popups.filter((p) => p.active === 1).length, [popups]);

  return (
    <div className="space-y-4" data-testid="admin-popup-manager">
      {/* header */}
      <div className="rounded-2xl bg-gradient-to-r from-indigo-900/50 via-purple-900/40 to-pink-900/40 border border-purple-500/25 p-5">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-purple-500/20 flex items-center justify-center">
            <Megaphone className="w-5 h-5 text-purple-300" />
          </div>
          <div className="flex-1">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              Notice Popup Studio <Badge className="bg-gradient-to-r from-purple-500 to-pink-500 text-white border-0">NEW</Badge>
            </h2>
            <p className="text-xs text-gray-400">Artist/label dashboard par stylish popup banao — {liveCount} live</p>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        {/* creator form */}
        <div className="rounded-2xl bg-gray-900/60 border border-white/10 p-5 space-y-3.5">
          <h3 className="text-sm font-bold text-white flex items-center gap-2"><Plus className="w-4 h-4 text-green-400" /> Naya Popup Banao</h3>

          <div>
            <Label className="text-gray-300 text-xs">Popup Title *</Label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={80} placeholder="e.g. New Feature — Revenue Reports Live!" className="bg-white/5 border-white/10 text-white mt-1" data-testid="popup-title-input" />
          </div>

          <div>
            <Label className="text-gray-300 text-xs">Message *</Label>
            <Textarea value={message} onChange={(e) => setMessage(e.target.value)} maxLength={400} rows={3} placeholder="Artist/label ko kya batana hai — 2-3 line me likhein" className="bg-white/5 border-white/10 text-white mt-1" data-testid="popup-message-input" />
          </div>

          <div>
            <Label className="text-gray-300 text-xs">Emoji chuno</Label>
            <div className="flex flex-wrap gap-1.5 mt-1.5">
              {POPUP_EMOJIS.map((em) => (
                <button key={em} type="button" onClick={() => setEmoji(em)} data-testid={`popup-emoji-${em}`}
                  className={`w-9 h-9 rounded-lg border text-lg flex items-center justify-center transition ${emoji === em ? 'border-purple-400 bg-purple-500/20 scale-110' : 'border-white/10 bg-white/5 hover:border-white/30'}`}>
                  {em}
                </button>
              ))}
            </div>
          </div>

          <div>
            <Label className="text-gray-300 text-xs">Style (rang)</Label>
            <div className="grid grid-cols-4 gap-1.5 mt-1.5">
              {POPUP_STYLES.map((s) => (
                <button key={s.key} type="button" onClick={() => setStyle(s.key)} data-testid={`popup-style-${s.key}`}
                  className={`h-9 rounded-lg border text-[10px] font-bold bg-gradient-to-r ${s.grad} transition ${style === s.key ? 'border-white shadow-lg scale-105' : 'border-white/20 opacity-70 hover:opacity-100'}`}>
                  {s.label.split(' ')[0]}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-gray-300 text-xs">CTA Button Label</Label>
              <Input value={ctaLabel} onChange={(e) => setCtaLabel(e.target.value)} maxLength={30} placeholder="e.g. Upload Karo" className="bg-white/5 border-white/10 text-white mt-1" />
            </div>
            <div>
              <Label className="text-gray-300 text-xs">CTA Link (dashboard route)</Label>
              <Input value={ctaUrl} onChange={(e) => setCtaUrl(e.target.value)} maxLength={120} placeholder="/dashboard/upload" className="bg-white/5 border-white/10 text-white mt-1" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-gray-300 text-xs">Kisko dikhe</Label>
              <Select value={target} onValueChange={setTarget}>
                <SelectTrigger className="bg-white/5 border-white/10 text-white mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">🎨 Sabko (Artist + Label)</SelectItem>
                  <SelectItem value="artist">🎤 Sirf Artists</SelectItem>
                  <SelectItem value="label">🏢 Sirf Labels</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-gray-300 text-xs">Kab tak dikhe</Label>
              <Select value={expiryHours} onValueChange={setExpiryHours}>
                <SelectTrigger className="bg-white/5 border-white/10 text-white mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="24">24 ghante</SelectItem>
                  <SelectItem value="72">3 din</SelectItem>
                  <SelectItem value="168">1 hafta</SelectItem>
                  <SelectItem value="720">30 din</SelectItem>
                  <SelectItem value="0">Kabhi expire na ho</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <Button onClick={save} disabled={saving || !canSave} data-testid="popup-save-btn"
            className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700">
            {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Send className="w-4 h-4 mr-2" />}
            Popup Live Kar Do
          </Button>
        </div>

        {/* live preview */}
        <div className="rounded-2xl bg-gray-900/60 border border-white/10 p-5">
          <h3 className="text-sm font-bold text-white flex items-center gap-2 mb-3"><Eye className="w-4 h-4 text-cyan-400" /> Live Preview — artist ko aisa dikhega</h3>
          <div className={`rounded-2xl border ${st.border} bg-gradient-to-b ${st.bg} overflow-hidden`} data-testid="popup-preview">
            <div className={`relative bg-gradient-to-r ${st.grad} px-5 pt-6 pb-10 overflow-hidden`}>
              <div className="absolute -top-8 -left-6 w-32 h-32 rounded-full bg-white/15 blur-2xl" />
              <span className="absolute top-2 left-3 text-[9px] font-bold uppercase tracking-[0.25em] text-white/80">📢 Studio Notice</span>
              <div className="relative flex justify-center">
                <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${st.ring} flex items-center justify-center text-3xl rotate-3`}>{emoji}</div>
              </div>
            </div>
            <div className="px-5 pb-5 -mt-7">
              <div className={`rounded-2xl border ${st.border} bg-black/40 p-4 text-center`}>
                <h4 className="text-base font-black text-white leading-snug">{title || 'Aapka popup title yahan aayega'}</h4>
                <p className="mt-2 text-xs text-gray-300 leading-relaxed whitespace-pre-line">{message || 'Message yahan dikhega — jaise: "Aaj se revenue reports dashboard par live hain, apna report check karein!"'}</p>
                {ctaUrl && (
                  <div className={`mt-3 px-4 py-2.5 rounded-xl bg-gradient-to-r ${st.cta} text-white font-bold text-xs`}>
                    {ctaLabel || 'Open'} →
                  </div>
                )}
                <div className="mt-2.5 px-4 py-2 rounded-xl border border-white/15 bg-white/5 text-gray-300 text-xs font-medium">Close ✕</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* existing popups */}
      <div className="rounded-2xl bg-gray-900/60 border border-white/10 p-5">
        <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
          <Megaphone className="w-4 h-4 text-yellow-400" /> Saare Popups ({popups.length})
        </h3>
        {loading ? (
          <div className="flex justify-center py-8"><Loader2 className="w-6 h-6 text-purple-400 animate-spin" /></div>
        ) : popups.length === 0 ? (
          <p className="text-center text-sm text-gray-500 py-8">Abhi koi popup nahi bana — upar se pehla popup banao 🎉</p>
        ) : (
          <div className="space-y-2.5">
            {popups.map((p) => {
              const pst = getPopupStyle(p.style);
              const expired = p.expires_at && p.expires_at > 0 && Date.now() > p.expires_at;
              return (
                <div key={p._row_id} className={`rounded-xl border ${p.active === 1 ? pst.border : 'border-white/10'} bg-white/5 p-3.5 flex items-start gap-3`}>
                  <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${pst.ring} flex items-center justify-center text-xl shrink-0`}>{p.emoji || '📣'}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-bold text-white truncate">{p.title}</p>
                      {p.active === 1 && !expired ? (
                        <Badge className="bg-green-500/20 text-green-300 border-green-500/40 text-[10px]">LIVE</Badge>
                      ) : expired ? (
                        <Badge className="bg-gray-500/20 text-gray-400 border-gray-500/40 text-[10px]">EXPIRED</Badge>
                      ) : (
                        <Badge className="bg-red-500/20 text-red-300 border-red-500/40 text-[10px]">CLOSED</Badge>
                      )}
                      <Badge className="bg-white/10 text-gray-300 border-white/10 text-[10px]">
                        {p.target === 'all' ? 'All' : p.target === 'artist' ? 'Artists' : 'Labels'}
                      </Badge>
                    </div>
                    <p className="text-xs text-gray-400 mt-0.5 line-clamp-1">{p.message}</p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {p.active === 1 ? (
                      <Button size="sm" variant="outline" onClick={() => setActive(p, 0)} className="h-8 px-2.5 border-orange-500/40 text-orange-300 hover:bg-orange-500/10" title="Popup band karo">
                        <PowerOff className="w-3.5 h-3.5" />
                      </Button>
                    ) : (
                      <Button size="sm" variant="outline" onClick={() => setActive(p, 1)} className="h-8 px-2.5 border-green-500/40 text-green-300 hover:bg-green-500/10" title="Popup live karo">
                        <Power className="w-3.5 h-3.5" />
                      </Button>
                    )}
                    <Button size="sm" variant="outline" onClick={() => reshow(p)} data-testid="popup-reshow-btn" className="h-8 px-2.5 border-cyan-500/40 text-cyan-300 hover:bg-cyan-500/10" title="Sabko phir se dikhao">
                      <RefreshCw className="w-3.5 h-3.5" />
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => remove(p)} className="h-8 px-2.5 border-red-500/40 text-red-300 hover:bg-red-500/10" title="Delete">
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminPopupManager;
