// ADMIN FESTIVAL GREETINGS — festival ke din automatic wishes ka control room.
// Aaj ka festival + agla festival, teeno channels (Email/SMS/WhatsApp) ka preview,
// apne par test, sabko abhi bhejo, per-artist WhatsApp (CallMeBot) key setup,
// aur manual wa.me one-click links + last sends ka log.

import { useCallback, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Loader, Send, Eye, Smartphone, Mail, MessageCircle, PartyPopper, ExternalLink, CheckCircle2, XCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import functions from '@/lib/shared/kliv-functions.js';
import { istToday, festivalsStartingOn, nextFestivalFrom, buildWhatsappText, waLink, type FestivalSeedRow } from '@/lib/festivalGreetings';

interface Recipient {
  userId: string; name: string; type: string; email: string; phone: string; waKey: boolean; waProvider?: string;
}
interface StatusRes {
  ok: boolean; dateKey: string;
  todayFestivals: Array<{ k: string; n: string; e: string }>;
  nextFestival: { k: string; n: string; e: string; daysLeft: number } | null;
  recipients?: { total: number; artists: number; labels: number; withPhone: number; withEmail: number; waOptedIn: number };
  sentToday?: number;
  channels?: { email: string; sms: string; whatsapp: string };
  recipientList?: Recipient[];
  lastLog?: Array<{ festival: string; date: string; name: string; email: string; sms: string; smsProvider: string; wa: string }>;
  limited?: boolean;
}
interface PreviewRes { ok: boolean; festival: { k: string; n: string; e: string }; subject: string; emailHtml: string; smsText: string; waText: string }

export default function AdminFestivalGreetings({ open }: { open: boolean }) {
  const { toast } = useToast();
  const [status, setStatus] = useState<StatusRes | null>(null);
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState<PreviewRes | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [busy, setBusy] = useState<'test' | 'send' | null>(null);
  const [waInput, setWaInput] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await functions.post<StatusRes>('send-festival-greetings', { action: 'status' });
      setStatus(res);
    } catch {
      setStatus(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (open) void load();
  }, [open, load]);

  // client-side festival (manual wa.me links ke liye)
  const t = istToday();
  const todayFest: FestivalSeedRow | null = festivalsStartingOn(t.m, t.d)[0] || null;
  const nextFest = nextFestivalFrom(t);
  const linkFest: FestivalSeedRow | null = todayFest || (nextFest ? nextFest.fest : null);

  const doPreview = async () => {
    try {
      const res = await functions.post<PreviewRes>('send-festival-greetings', { action: 'preview' });
      setPreview(res);
      setPreviewOpen(true);
    } catch (e) {
      toast({ title: 'Preview load nahi hua', description: String((e as Error)?.message || e), variant: 'destructive' });
    }
  };

  const doTest = async () => {
    setBusy('test');
    try {
      const res = await functions.post<{ ok: boolean; festival: string; emailStatus: string; smsStatus: string; waStatus: string }>('send-festival-greetings', { action: 'test' });
      toast({
        title: `Test: ${res.festival}`,
        description: `Email: ${res.emailStatus} · SMS: ${res.smsStatus} · WhatsApp: ${res.waStatus}`,
      });
    } catch (e) {
      toast({ title: 'Test fail', description: String((e as Error)?.message || e), variant: 'destructive' });
    } finally {
      setBusy(null);
    }
  };

  const doSend = async () => {
    setBusy('send');
    try {
      const res = await functions.post<{ ok: boolean; festival?: string; message?: string }>('send-festival-greetings', { action: 'send' });
      toast({ title: res.festival ? `${res.festival} wishes bhej diye` : 'Koi festival nahi', description: res.message || '' });
      void load();
    } catch (e) {
      toast({ title: 'Send fail', description: String((e as Error)?.message || e), variant: 'destructive' });
    } finally {
      setBusy(null);
    }
  };

  const saveWaKey = async (userId: string) => {
    const key = (waInput[userId] || '').trim();
    try {
      await functions.post('send-festival-greetings', { action: 'save-whatsapp-key', userId, key });
      toast({ title: key ? 'WhatsApp key save ho gayi ✅' : 'Key hata di gayi', description: key ? 'Ab is artist ke liye WhatsApp wish automatic jaayegi.' : undefined });
      void load();
    } catch (e) {
      toast({ title: 'Save fail', description: String((e as Error)?.message || e), variant: 'destructive' });
    }
  };

  const fests = status?.todayFestivals || [];
  const rec = status?.recipients;
  const hasFestival = fests.length > 0;
  const alreadySent = (status?.sentToday || 0) > 0;

  return (
    <div className="space-y-4" data-testid="festival-greetings-panel">
      {/* Aaj ka festival */}
      <div className={`rounded-xl border p-4 ${hasFestival ? 'bg-gradient-to-r from-amber-500/20 to-orange-500/20 border-amber-500/40' : 'bg-white/5 border-white/10'}`}>
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-wider text-gray-400 font-bold">Aaj ka Festival ({status?.dateKey || '…'})</p>
            {loading && !status ? (
              <p className="text-white text-sm mt-1">Load ho raha hai…</p>
            ) : hasFestival ? (
              <p className="text-white text-lg font-bold mt-1" data-testid="festival-today-name">
                {fests.map((f) => `${f.e} ${f.n}`).join(' + ')}
              </p>
            ) : (
              <p className="text-gray-300 text-sm mt-1" data-testid="festival-today-none">Aaj koi festival nahi hai — agla: {status?.nextFestival ? `${status.nextFestival.e} ${status.nextFestival.n} (${status.nextFestival.daysLeft} din baad)` : '…'}</p>
            )}
            <p className="text-xs text-gray-400 mt-1">
              Rozana subah 8:00 baje automatic — jis din festival hoga us din sabko wish chali jaayegi.
              {hasFestival && alreadySent ? ` Aaj ${status?.sentToday} wish already bhechi ja chuki hain.` : ''}
            </p>
          </div>
          <PartyPopper className="w-10 h-10 text-amber-400 flex-shrink-0" />
        </div>
      </div>

      {/* Recipients + channels */}
      <div className="grid grid-cols-3 gap-2">
        <div className="rounded-lg bg-white/5 border border-white/10 p-2.5 text-center">
          <p className="text-xl font-bold text-white">{rec ? rec.total : '…'}</p>
          <p className="text-[10px] text-gray-400">Artists + Labels</p>
        </div>
        <div className="rounded-lg bg-white/5 border border-white/10 p-2.5 text-center">
          <p className="text-xl font-bold text-cyan-400">{rec ? rec.withEmail : '…'}</p>
          <p className="text-[10px] text-gray-400">Email ready</p>
        </div>
        <div className="rounded-lg bg-white/5 border border-white/10 p-2.5 text-center">
          <p className="text-xl font-bold text-green-400">{rec ? rec.withPhone : '…'}</p>
          <p className="text-[10px] text-gray-400">Mobile ready</p>
        </div>
      </div>

      {(status?.channels) && (
        <div className="space-y-1.5 text-xs">
          <div className="flex items-center gap-2 p-2 rounded-lg bg-white/5 border border-white/10"><Mail className="w-4 h-4 text-cyan-400 flex-shrink-0" /><span className="text-gray-300">{status.channels.email}</span></div>
          <div className="flex items-center gap-2 p-2 rounded-lg bg-white/5 border border-white/10"><Smartphone className="w-4 h-4 text-green-400 flex-shrink-0" /><span className="text-gray-300">{status.channels.sms}</span></div>
          <div className="flex items-center gap-2 p-2 rounded-lg bg-white/5 border border-white/10"><MessageCircle className="w-4 h-4 text-emerald-400 flex-shrink-0" /><span className="text-gray-300">{status.channels.whatsapp} — {rec ? `${rec.waOptedIn} opted-in` : ''}</span></div>
        </div>
      )}

      {/* Actions */}
      <div className="grid grid-cols-3 gap-2">
        <Button data-testid="festival-preview-btn" onClick={doPreview} variant="outline" className="border-amber-500/40 text-amber-300 hover:bg-amber-500/10">
          <Eye className="w-4 h-4 mr-1.5" /> Preview
        </Button>
        <Button data-testid="festival-test-btn" onClick={doTest} disabled={busy !== null} variant="outline" className="border-cyan-500/40 text-cyan-300 hover:bg-cyan-500/10">
          {busy === 'test' ? <Loader className="w-4 h-4 mr-1.5 animate-spin" /> : <Send className="w-4 h-4 mr-1.5" />} Test (mujhe)
        </Button>
        <Button data-testid="festival-send-btn" onClick={doSend} disabled={busy !== null || !hasFestival || alreadySent} className="bg-gradient-to-r from-amber-600 to-orange-600">
          {busy === 'send' ? <Loader className="w-4 h-4 mr-1.5 animate-spin" /> : <PartyPopper className="w-4 h-4 mr-1.5" />}
          {alreadySent ? 'Aaj bhej diya ✓' : 'Sabko Bhejo'}
        </Button>
      </div>
      {!hasFestival && <p className="text-[11px] text-gray-400 text-center">Festival wale din hi "Sabko Bhejo" active hota hai — automatic schedule phir bhi rozana khud check karta hai.</p>}

      {/* Preview */}
      {previewOpen && preview && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-3 space-y-3" data-testid="festival-preview-panel">
          <div className="flex items-center justify-between">
            <p className="text-sm font-bold text-amber-300">{preview.festival.e} {preview.festival.n} — kaisa dikhega</p>
            <Button size="sm" variant="ghost" className="text-gray-400 h-6 px-2" onClick={() => setPreviewOpen(false)}>✕</Button>
          </div>
          <Tabs defaultValue="email">
            <TabsList className="grid grid-cols-3 w-full">
              <TabsTrigger value="email" className="text-xs">📧 Email</TabsTrigger>
              <TabsTrigger value="sms" className="text-xs">📱 SMS</TabsTrigger>
              <TabsTrigger value="whatsapp" className="text-xs">💬 WhatsApp</TabsTrigger>
            </TabsList>
            <TabsContent value="email">
              <iframe title="festival-email-preview" srcDoc={preview.emailHtml} className="w-full h-80 rounded-lg bg-[#0a0614] border border-white/10" />
            </TabsContent>
            <TabsContent value="sms">
              <pre className="text-xs text-gray-200 whitespace-pre-wrap p-3 rounded-lg bg-black/40 border border-white/10">{preview.smsText}</pre>
            </TabsContent>
            <TabsContent value="whatsapp">
              <pre className="text-xs text-gray-200 whitespace-pre-wrap p-3 rounded-lg bg-[#075E54]/30 border border-emerald-500/30">{preview.waText}</pre>
            </TabsContent>
          </Tabs>
        </div>
      )}

      {/* WhatsApp setup — v2 multi-provider (Green API free primary) */}
      <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-3 space-y-2">
        <p className="text-sm font-bold text-emerald-300 flex items-center gap-1.5"><MessageCircle className="w-4 h-4" /> WhatsApp Automatic — Free (Green API QR)</p>
        <p className="text-[11px] text-gray-400 leading-relaxed" data-testid="wa-v2-guide">
          CallMeBot ka bot ab API key nahi deta — isliye naya tarika <b className="text-emerald-300">Green API</b> (FREE): <b className="text-gray-200">console.green-api.com</b> par free account → instance (Developer plan) → phone se <b className="text-gray-200">QR scan</b> (WhatsApp → Linked Devices) → Instance ID + Token console me hi mil jaate hain. Koi bot chat nahi karna padta.<br />
          1) Best: artist khud apne dashboard ke <b className="text-emerald-300">WhatsApp card</b> se 2 min me connect ho jaaye<br />
          2) Ya admin yahan us artist ke liye paste karein: <b className="text-gray-200">InstanceID:Token</b> (Green API) ya purani CallMeBot key<br />
          3) Uske baad har festival ki wish us artist ke WhatsApp par <b className="text-emerald-300">automatic + free</b> jaayegi. Studio Gateway (WhatsApp Center me) set ho to sab artists ko jaayegi.
        </p>
        <div className="max-h-56 overflow-y-auto space-y-1.5">
          {(status?.recipientList || []).map((r) => (
            <div key={r.userId} className="flex flex-col gap-1.5 p-2 rounded-lg bg-white/5 border border-white/10">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm text-white truncate">{r.name || '—'} <span className="text-[10px] text-gray-500 uppercase">{r.type}</span></p>
                  <p className="text-[10px] text-gray-500 truncate">{r.phone || 'phone nahi'} · {r.email || 'email nahi'}{r.waProvider ? ` · ${r.waProvider}` : ''}</p>
                </div>
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  {r.waKey ? <Badge className="bg-emerald-500/20 text-emerald-300 border-emerald-500/40 text-[9px]"><CheckCircle2 className="w-3 h-3 mr-0.5" />WhatsApp ON</Badge> : <Badge className="bg-gray-500/20 text-gray-400 border-gray-500/40 text-[9px]"><XCircle className="w-3 h-3 mr-0.5" />No key</Badge>}
                  {linkFest && r.phone && (
                    <a
                      href={waLink(r.phone, buildWhatsappText(linkFest, r.name || 'Artist'))}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[10px] text-emerald-300 hover:text-emerald-200 flex items-center gap-0.5 border border-emerald-500/40 rounded px-1.5 py-0.5"
                      title="WhatsApp par manually bhejein (prefilled)"
                    >
                      <ExternalLink className="w-3 h-3" /> wa.me
                    </a>
                  )}
                </div>
              </div>
              <div className="flex gap-1.5">
                <Input
                  placeholder="Green API 'InstanceID:Token' ya CallMeBot key (khaali = disconnect)"
                  value={waInput[r.userId] ?? ''}
                  onChange={(e) => setWaInput((s) => ({ ...s, [r.userId]: e.target.value }))}
                  className="h-7 text-xs bg-white/5 border-white/15 text-white"
                />
                <Button size="sm" className="h-7 text-xs px-3" onClick={() => saveWaKey(r.userId)}>Save</Button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Last sends */}
      {(status?.lastLog || []).length > 0 && (
        <div className="space-y-1.5">
          <p className="text-xs font-bold uppercase tracking-wider text-gray-400">Bheje gaye wishes (recent)</p>
          <div className="max-h-40 overflow-y-auto space-y-1">
            {(status?.lastLog || []).map((l, i) => (
              <div key={i} className="flex items-center justify-between gap-2 text-[11px] p-2 rounded-lg bg-white/5">
                <span className="text-gray-300 truncate">{l.festival} → {l.name || '—'}</span>
                <span className="text-gray-500 flex-shrink-0">
                  <span className={l.email === 'smtp' || l.email === 'platform' ? 'text-cyan-400' : 'text-gray-500'}>📧{l.email}</span>{' '}
                  <span className={l.sms === 'sent' ? 'text-green-400' : 'text-gray-500'}>📱{l.sms}</span>{' '}
                  <span className={l.wa === 'sent' ? 'text-emerald-400' : 'text-gray-500'}>💬{l.wa}</span>
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
