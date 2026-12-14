import { useCallback, useEffect, useRef, useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { content } from '@/lib/shared/kliv-content.js';
import functions from '@/lib/shared/kliv-functions.js';
import { aadhaarInstant, panInstant } from '@/lib/kycValidate';
import { BadgeCheck, Camera, CheckCircle2, CreditCard, Fingerprint, Loader2, Mail, ShieldCheck, Upload } from 'lucide-react';

type Res = { ok?: boolean; error?: string; message?: string; reason?: string; [k: string]: unknown };
type DocKind = 'aadhaar_front' | 'aadhaar_back' | 'pan' | 'selfie';
type Docs = Record<DocKind, string>;
type My = { aadhaar_status?: string; pan_status?: string; aadhaar_name?: string; kyc_status?: string; aadhaar_masked?: string | null };

const DOCS: { kind: DocKind; label: string; w: number; h: number }[] = [
  { kind: 'aadhaar_front', label: 'Aadhaar Front', w: 856, h: 540 },
  { kind: 'aadhaar_back', label: 'Aadhaar Back', w: 856, h: 540 },
  { kind: 'pan', label: 'PAN Card', w: 856, h: 540 },
  { kind: 'selfie', label: 'Selfie', w: 600, h: 600 },
];

function cropToBlob(file: File, w: number, h: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      const ctx = c.getContext('2d');
      if (!ctx) { reject(new Error('canvas')); return; }
      const s = Math.max(w / img.width, h / img.height);
      const sw = w / s, sh = h / s;
      ctx.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, 0, 0, w, h);
      URL.revokeObjectURL(url);
      c.toBlob((b) => (b ? resolve(b) : reject(new Error('blob'))), 'image/jpeg', 0.9);
    };
    img.onerror = () => reject(new Error('Photo padh nahi paye'));
    img.src = url;
  });
}

const card = 'relative overflow-hidden rounded-3xl border border-amber-400/40 bg-gradient-to-br from-[#2a1450] via-[#1b1030] to-[#120a22] p-6 shadow-2xl shadow-purple-900/50 backdrop-blur transition hover:border-amber-300/70 hover:shadow-amber-500/20';

function StepHead({ n, title, icon: Icon, done }: { n: number; title: string; icon: typeof Mail; done: boolean }) {
  return (
    <div className="mb-4 flex items-center gap-3">
      <div className={`flex h-10 w-10 items-center justify-center rounded-full ${done ? 'bg-emerald-500' : 'bg-gradient-to-br from-amber-400 via-pink-500 to-purple-600 shadow-lg shadow-amber-500/40 ring-2 ring-amber-300/40'}`}>
        {done ? <CheckCircle2 className="h-5 w-5 text-white" /> : <Icon className="h-5 w-5 text-white" />}
      </div>
      <div>
        <p className="text-[11px] uppercase tracking-widest text-amber-300">Step {n}</p>
        <h2 className="font-semibold text-white">{title}</h2>
      </div>
      {done && <span className="ml-auto rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-300">VERIFIED</span>}
    </div>
  );
}

export default function KYCPage() {
  const { toast } = useToast();
  const [contactOk, setContactOk] = useState(false);
  const [docs, setDocs] = useState<Docs>({ aadhaar_front: '', aadhaar_back: '', pan: '', selfie: '' });
  const [my, setMy] = useState<My>({});
  const [busy, setBusy] = useState('');
  const [code, setCode] = useState('');
  const [cool, setCool] = useState(0);
  const [aadhaar, setAadhaar] = useState('');
  const [aOtp, setAOtp] = useState('');
  const [aSent, setASent] = useState(false);
  const [pan, setPan] = useState('');
  const fileRef = useRef<Record<string, HTMLInputElement | null>>({});

  const note = (title: string, description?: string, bad = false) => toast({ title, description, variant: bad ? 'destructive' : undefined });

  const load = useCallback(async () => {
    try {
      const a = await functions.invoke<Res & { contact_verified?: boolean; docs?: Docs }>('kyc-extras', { action: 'my' });
      if (a.ok) { setContactOk(!!a.contact_verified); if (a.docs) setDocs(a.docs); }
      const b = await functions.invoke<Res & { my?: My }>('kyc-id-verify', { action: 'my' });
      if (b.ok && b.my) setMy(b.my);
    } catch { /* first visit */ }
  }, []);
  useEffect(() => { void load(); }, [load]);
  useEffect(() => { if (cool <= 0) return; const t = setTimeout(() => setCool(cool - 1), 1000); return () => clearTimeout(t); }, [cool]);

  const call = async (fn: string, body: Record<string, unknown>, tag: string): Promise<Res> => {
    setBusy(tag);
    try { return await functions.invoke<Res>(fn, body); }
    catch (e) { return { ok: false, error: e instanceof Error ? e.message : 'Network error' }; }
    finally { setBusy(''); }
  };

  const sendCode = async () => {
    const r = await call('kyc-extras', { action: 'send-contact-otp' }, 'send');
    if (r.ok) { setCool(30); note('Code bheja gaya', r.message); } else note('Code nahi gaya', r.error, true);
  };
  const verifyCode = async () => {
    const r = await call('kyc-extras', { action: 'verify-contact-otp', code }, 'vcode');
    if (r.ok) { setContactOk(true); note(r.message ?? 'Verified'); } else note('Galat code', r.error, true);
  };
  const sendAadhaar = async () => {
    const c = aadhaarInstant(aadhaar);
    if (!c.ok) { note("Aadhaar theek nahi", c.reason ?? undefined, true); return; }
    const r = await call('kyc-id-verify', { action: 'aadhaar-generate', aadhaar }, 'aotp');
    if (r.ok) {
      setASent(true);
      note('Aadhaar OTP bheja', 'Email/WhatsApp par bhi suchna gayi. OTP aapke Aadhaar-linked mobile par SMS se aayega.');
      void functions.invoke('kyc-extras', { action: 'notify-aadhaar-otp', last4: aadhaar.replace(/\D/g, '').slice(-4) }).catch(() => undefined);
    }
    else note('OTP nahi gaya', r.error, true);
  };
  const verifyAadhaar = async () => {
    const r = await call('kyc-id-verify', { action: 'aadhaar-verify', otp: aOtp }, 'aver');
    if (r.ok) { note('Aadhaar VERIFIED', r.message); void load(); } else note('Verify nahi hua', r.error, true);
  };
  const checkPan = async () => {
    const c = panInstant(pan);
    if (!c.ok) { note("PAN theek nahi", c.reason ?? undefined, true); return; }
    const r = await call('kyc-id-verify', { action: 'instant-pan', pan }, 'pan');
    if (r.ok) { note('PAN structure valid', r.message); void load(); } else note('PAN galat', r.reason ?? r.error, true);
  };
  const pick = async (kind: DocKind, f: File | undefined, w: number, h: number) => {
    if (!f) return;
    setBusy(kind);
    try {
      const blob = await cropToBlob(f, w, h);
      const file = new File([blob], `${kind}-${Date.now()}.jpg`, { type: 'image/jpeg' });
      const up = await content.uploadFile(file, '/content/kyc/');
      const r = await functions.invoke<Res>('kyc-extras', { action: 'save-doc', kind, url: up.path });
      if (!r.ok) throw new Error(r.error ?? 'Save nahi hua');
      setDocs((d) => ({ ...d, [kind]: up.path }));
      note('Document save ho gaya');
    } catch (e) { note('Upload fail', e instanceof Error ? e.message : '', true); }
    finally { setBusy(''); }
  };

  const aDone = my.aadhaar_status === 'verified';
  const pDone = my.pan_status === 'verified' || my.pan_status === 'format_valid';
  const dDone = Object.values(docs).every(Boolean);
  const steps = [contactOk, aDone, pDone, dDone];
  const pct = (steps.filter(Boolean).length / 4) * 100;

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-3xl space-y-5 p-4">
        <div className="rounded-3xl border border-amber-400/30 bg-gradient-to-br from-purple-900 via-[#1b1030] to-black p-6 text-center">
          <ShieldCheck className="mx-auto h-12 w-12 text-amber-300" />
          <h1 className="mt-2 text-2xl font-bold text-white">KYC Verification</h1>
          <p className="text-sm text-purple-200">Royal Banjara Studio Music Distribution — identity verification</p>
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10">
            <div className="h-full bg-gradient-to-r from-amber-400 to-emerald-400 transition-all" style={{ width: `${pct}%` }} />
          </div>
          <p className="mt-1 text-xs text-amber-200">{steps.filter(Boolean).length}/4 steps complete</p>
        </div>

        <div className={card}>
          <StepHead n={1} title="Email + WhatsApp OTP" icon={Mail} done={contactOk} />
          {!contactOk && (
            <div className="space-y-3">
              <Button onClick={sendCode} disabled={busy === 'send' || cool > 0} className="w-full bg-gradient-to-r from-amber-500 to-purple-600 text-white">
                {busy === 'send' ? <Loader2 className="h-4 w-4 animate-spin" /> : cool > 0 ? `Dobara bhejein (${cool}s)` : 'Code Bhejein'}
              </Button>
              <div className="flex gap-2">
                <Input value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="6-digit code" className="border-purple-500/40 bg-black/30 text-center tracking-[0.4em] text-white" />
                <Button onClick={verifyCode} disabled={code.length !== 6 || busy === 'vcode'}>Verify</Button>
              </div>
            </div>
          )}
        </div>

        <div className={card}>
          <StepHead n={2} title="Aadhaar Verification" icon={Fingerprint} done={aDone} />
          {aDone ? <p className="text-sm text-emerald-300">{my.aadhaar_name} · {my.aadhaar_masked}</p> : (
            <div className="space-y-3">
              <Input value={aadhaar} onChange={(e) => setAadhaar(e.target.value.replace(/\D/g, '').slice(0, 12))} placeholder="12-digit Aadhaar number" className="border-purple-500/40 bg-black/30 text-white" />
              <Button onClick={sendAadhaar} disabled={busy === 'aotp'} className="w-full">{busy === 'aotp' ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Aadhaar OTP Bhejein'}</Button>
              {aSent && (
                <div className="flex gap-2">
                  <Input value={aOtp} onChange={(e) => setAOtp(e.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="UIDAI OTP" className="border-purple-500/40 bg-black/30 text-center tracking-[0.4em] text-white" />
                  <Button onClick={verifyAadhaar} disabled={aOtp.length !== 6 || busy === 'aver'}>Verify</Button>
                </div>
              )}
            </div>
          )}
        </div>

        <div className={card}>
          <StepHead n={3} title="PAN Verification" icon={CreditCard} done={pDone} />
          {!pDone && (
            <div className="flex gap-2">
              <Input value={pan} onChange={(e) => setPan(e.target.value.toUpperCase().slice(0, 10))} placeholder="ABCPD1234F" className="border-purple-500/40 bg-black/30 uppercase text-white" />
              <Button onClick={checkPan} disabled={busy === 'pan'}>Check</Button>
            </div>
          )}
        </div>

        <div className={card}>
          <StepHead n={4} title="Documents (auto-crop)" icon={Camera} done={dDone} />
          <div className="grid grid-cols-2 gap-3">
            {DOCS.map((d) => (
              <button key={d.kind} type="button" onClick={() => fileRef.current[d.kind]?.click()}
                className="relative flex aspect-[856/540] items-center justify-center overflow-hidden rounded-xl border border-dashed border-amber-400/40 bg-black/30 text-xs text-purple-200">
                {docs[d.kind] ? <img src={docs[d.kind]} alt={d.label} className="h-full w-full object-cover" /> : (
                  <span className="flex flex-col items-center gap-1">{busy === d.kind ? <Loader2 className="h-5 w-5 animate-spin" /> : <Upload className="h-5 w-5" />}{d.label}</span>
                )}
                {docs[d.kind] && <BadgeCheck className="absolute right-1 top-1 h-5 w-5 text-emerald-400" />}
                <input ref={(el) => { fileRef.current[d.kind] = el; }} type="file" accept="image/*" className="hidden"
                  onChange={(e) => { void pick(d.kind, e.target.files?.[0], d.w, d.h); e.target.value = ''; }} />
              </button>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
