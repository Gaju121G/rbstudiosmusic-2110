// @ts-nocheck
import { useEffect, useRef, useState } from 'react';
import jsPDF from 'jspdf';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import db from '@/lib/shared/kliv-database.js';
import auth from '@/lib/shared/kliv-auth.js';
import { FileSignature, Download, PenLine, Plus, Trash2 } from 'lucide-react';

const ADMIN_UUIDS = ['us8e6780f5593f4376sv0f940e3t9e6qf1', 'us0v1448s7532v483e995v3838sv0q287q'];
const ADMIN_KEYS = ['tenant_admin', 'kliv-administrators'];
const NOC_TYPES = ['Takedown NOC', 'Artist–Label NOC', 'Song Release NOC', 'Distribution NOC', 'Copyright NOC', 'Content ID NOC', 'YouTube OAC NOC', 'Transfer / Migration NOC', 'Other NOC'];
const SIG_URL = '/signature.svg';
const refNo = (n: any) => 'RBS-NOC-' + String(n._row_id).padStart(5, '0');
const svgToPng = (u: string) => new Promise<string>((res) => { const i = new Image(); i.onload = () => { const c = document.createElement('canvas'); c.width = 600; c.height = 240; const x = c.getContext('2d'); if (!x) return res(''); x.drawImage(i, 0, 0, 600, 240); res(c.toDataURL('image/png')); }; i.onerror = () => res(''); i.src = u; });
const toData = (u: string) => fetch(u).then((r) => r.blob()).then((b) => new Promise<string>((res) => { const f = new FileReader(); f.onload = () => res(String(f.result)); f.readAsDataURL(b); })).catch(() => '');

const fmt = (t?: number) => (t ? new Date(t * (t < 1e12 ? 1000 : 1)).toLocaleDateString('en-IN') : '-');

const makePdf = async (n: any) => {
  const adminSig = await svgToPng(SIG_URL);
  const pdf = new jsPDF();
  pdf.setFontSize(18);
  pdf.text('Royal Banjara Studio Music Distribution Company', 105, 20, { align: 'center' });
  pdf.setFontSize(14);
  pdf.text(`NO OBJECTION CERTIFICATE (${n.noc_type})`, 105, 32, { align: 'center' });
  pdf.setFontSize(11);
  pdf.text(`Date: ${fmt(n._created_at)}`, 15, 48);
  pdf.text(`Issued to: ${n.recipient_name || '-'}`, 15, 56);
  if (n.track_title) pdf.text(`Song: ${n.track_title}`, 15, 64);
  pdf.text(pdf.splitTextToSize(n.body || '', 180), 15, 80);
  pdf.text(`Ref: ${refNo(n)}`, 150, 48);
  pdf.text('For Royal Banjara Studio (Admin)', 15, 200);
  if (adminSig) pdf.addImage(adminSig, 'PNG', 15, 203, 50, 20);
  const stamp = await (async () => { const i = new Image(); return new Promise<string>((res) => { i.onload = () => { const c = document.createElement('canvas'); c.width = 240; c.height = 240; const x = c.getContext('2d'); if (!x) return res(''); x.drawImage(i, 0, 0, 240, 240); res(c.toDataURL('image/png')); }; i.onerror = () => res(''); i.src = '/stamp.svg'; }); })();
  if (stamp) pdf.addImage(stamp, 'PNG', 62, 180, 36, 36);
  pdf.text('Authorised Signatory (auto-signed)', 15, 230);
  if (n.signature_data) {
    pdf.addImage(n.signature_data, 'PNG', 120, 195, 60, 25);
    pdf.text(`Signed by: ${n.signed_name || ''}`, 120, 228);
    pdf.text(`Signed on: ${fmt(n.signed_at)}`, 120, 235);
  } else {
    pdf.text('Recipient signature: (pending)', 120, 215);
  }
  pdf.save(`NOC-${n._row_id}.pdf`);
};

const SignPad = ({ onSave, onCancel }: any) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [name, setName] = useState('');
  const drawing = useRef(false);
  const dirty = useRef(false);
  const pos = (e: any) => {
    const r = ref.current!.getBoundingClientRect();
    return { x: ((e.clientX - r.left) * 400) / r.width, y: ((e.clientY - r.top) * 150) / r.height };
  };
  return (
    <div className="mt-3 p-3 rounded-lg bg-white/5 border border-white/10 space-y-2">
      <Input placeholder="Poora naam (signer)" value={name} onChange={(e) => setName(e.target.value)} />
      <canvas
        ref={ref} width={400} height={150}
        className="w-full bg-white rounded touch-none"
        onPointerDown={(e) => { drawing.current = true; const c = ref.current!.getContext('2d')!; const p = pos(e); c.beginPath(); c.moveTo(p.x, p.y); }}
        onPointerMove={(e) => { if (!drawing.current) return; const c = ref.current!.getContext('2d')!; const p = pos(e); c.lineWidth = 2; c.lineTo(p.x, p.y); c.stroke(); dirty.current = true; }}
        onPointerUp={() => (drawing.current = false)}
        onPointerLeave={() => (drawing.current = false)}
      />
      <div className="flex gap-2">
        <Button size="sm" variant="outline" onClick={() => { ref.current!.getContext('2d')!.clearRect(0, 0, 400, 150); dirty.current = false; }}>Clear</Button>
        <Button size="sm" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button size="sm" onClick={() => dirty.current && name.trim() && onSave(ref.current!.toDataURL('image/png'), name.trim())}>Sign & Save</Button>
      </div>
    </div>
  );
};

export default function NocCenter() {
  const { toast } = useToast();
  const [isAdmin, setIsAdmin] = useState(false);
  const [uid, setUid] = useState('');
  const [rows, setRows] = useState<any[]>([]);
  const [signing, setSigning] = useState<number | null>(null);
  const [people, setPeople] = useState<any[]>([]);
  const [takedowns, setTakedowns] = useState<any[]>([]);
  const [form, setForm] = useState({ recipient_id: '', noc_type: NOC_TYPES[0], track_title: '', takedown_id: 0, body: '' });

  const load = async () => {
    const user: any = await auth.getUser();
    const id = user?.userUuid || user?.uuid || '';
    setUid(id);
    const admin = ADMIN_UUIDS.includes(id) || user?.is_admin === true ||
      (user?.groups || []).some((g: any) => ADMIN_KEYS.includes(g?.key || g?.groupKey || g));
    setIsAdmin(admin);
    const all = (await db.query('noc_documents', { order: '_created_at.desc' })) || [];
    setRows(admin ? all : all.filter((r: any) => r.recipient_id === id && (r.status === 'issued' || r.status === 'signed')));
    if (admin) {
      setPeople((await db.query('user_profiles', { order: 'display_name.asc', limit: 1000 })) || []);
      setTakedowns((await db.query('takedown_requests', { order: '_created_at.desc', limit: 200 })) || []);
    }
  };
  useEffect(() => { load().catch(console.error); }, []);

  const pickTakedown = (t: any) => {
    const p = people.find((x) => x.user_id === t.user_id);
    setForm({
      recipient_id: t.user_id, noc_type: 'Takedown NOC', track_title: t.track_title, takedown_id: t._row_id,
      body: `Royal Banjara Studio has taken down the song "${t.track_title}" from all distribution platforms at the request of ${p?.display_name || 'the artist/label'}. We have no objection to the removal and release all claims on the said content from the date of this certificate. This NOC is issued upon the recipient's request.`,
    });
  };

  const issue = async () => {
    const p = people.find((x) => x.user_id === form.recipient_id);
    if (!p || !form.body.trim()) return toast({ title: 'Recipient aur NOC text zaroori hai', variant: 'destructive' });
    await db.insertOne('noc_documents', { ...form, takedown_id: form.takedown_id || null, recipient_name: p.label_name || p.display_name || p.email, status: 'draft' });
    toast({ title: 'NOC draft ban gaya — Approve karne par hi artist/label ko dikhega' });
    setForm({ recipient_id: '', noc_type: NOC_TYPES[0], track_title: '', takedown_id: 0, body: '' });
    load();
  };

  const approve = async (n: any) => {
    await db.update('noc_documents', { _row_id: `eq.${n._row_id}` }, { status: 'issued' });
    toast({ title: 'NOC approve ho gaya ✅ — ab recipient ko dikhega' });
    load();
  };

  const sign = async (n: any, sig: string, name: string) => {
    await db.update('noc_documents', { _row_id: `eq.${n._row_id}` }, { signature_data: sig, signed_name: name, signed_at: Math.floor(Date.now() / 1000), status: 'signed' });
    setSigning(null);
    toast({ title: 'NOC sign ho gaya ✅' });
    load();
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-white flex items-center gap-2"><FileSignature className="w-6 h-6 text-amber-400" /> NOC Center</h1>

        {isAdmin && (
          <div className="rounded-xl glass-morphism p-5 space-y-3" data-testid="noc-admin-form">
            <h2 className="font-bold text-white flex items-center gap-2"><Plus className="w-4 h-4" /> Naya NOC issue karo</h2>
            {takedowns.length > 0 && (
              <select className="w-full bg-white/5 border border-white/10 rounded p-2 text-sm text-white" value="" onChange={(e) => { const t = takedowns.find((x) => String(x._row_id) === e.target.value); if (t) pickTakedown(t); }}>
                <option value="">Takedown request se auto-fill (optional)</option>
                {takedowns.map((t) => <option key={t._row_id} value={t._row_id}>{t.track_title} — {t.status}</option>)}
              </select>
            )}
            <select className="w-full bg-white/5 border border-white/10 rounded p-2 text-sm text-white" value={form.recipient_id} onChange={(e) => setForm({ ...form, recipient_id: e.target.value })}>
              <option value="">Artist / Label chuno</option>
              {people.map((p) => <option key={p.user_id} value={p.user_id}>{p.label_name || p.display_name || p.email} ({p.account_type})</option>)}
            </select>
            <select className="w-full bg-white/5 border border-white/10 rounded p-2 text-sm text-white" value={form.noc_type} onChange={(e) => setForm({ ...form, noc_type: e.target.value })}>
              {NOC_TYPES.map((t) => <option key={t}>{t}</option>)}
            </select>
            <Input placeholder="Song ka naam (optional)" value={form.track_title} onChange={(e) => setForm({ ...form, track_title: e.target.value })} />
            <Textarea placeholder="NOC ka text" className="min-h-[120px]" value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} />
            <Button onClick={issue}>Issue NOC</Button>
          </div>
        )}

        <div className="space-y-3">
          {rows.length === 0 && <div className="rounded-xl glass-morphism p-8 text-center text-gray-400">Abhi koi NOC nahi hai.</div>}
          {rows.map((n) => {
            const mine = n.recipient_id === uid;
            return (
              <div key={n._row_id} className="rounded-xl glass-morphism p-4" data-testid={`noc-${n._row_id}`}>
                <div className="flex flex-wrap justify-between gap-2">
                  <div>
                    <p className="font-bold text-white">{n.noc_type}{n.track_title ? ` — ${n.track_title}` : ''}</p>
                    <p className="text-xs text-gray-400">{n.recipient_name} • {fmt(n._created_at)}</p>
                  </div>
                  <span className={`px-3 py-1 h-fit rounded-full text-xs border ${n.status === 'signed' ? 'text-emerald-400 border-emerald-500/30 bg-emerald-500/20' : 'text-amber-400 border-amber-500/30 bg-amber-500/20'}`}>
                    {n.status === 'signed' ? '✅ Signed' : n.status === 'draft' ? '📝 Draft — approval pending' : '⏳ Approved, sign pending'}
                  </span>
                </div>
                <p className="text-[11px] text-amber-300/80 mt-1 font-mono">{refNo(n)}</p>
                <p className="text-sm text-gray-300 mt-2 whitespace-pre-wrap">{n.body}</p>
                {n.status !== 'draft' && <div className="mt-3 flex items-center gap-3 p-2 rounded-lg border border-amber-500/30 bg-gradient-to-r from-amber-500/10 to-purple-500/10 w-fit"><img src="/stamp.svg" alt="Company stamp" className="h-16 -rotate-12" /><img src={SIG_URL} alt="Admin signature" className="h-10 bg-white rounded px-2" /><div className="text-[11px] text-amber-200">Authorised Signatory<br />Royal Banjara Studio ✔ Approved</div></div>}
                <div className="flex flex-wrap gap-2 mt-3">
                  <Button size="sm" variant="outline" onClick={() => makePdf(n)}><Download className="w-4 h-4 mr-1" /> PDF</Button>
                  {isAdmin && n.status === 'draft' && <Button size="sm" className="bg-emerald-600" onClick={() => approve(n)}>✅ Approve</Button>}
                  {mine && n.status === 'issued' && <Button size="sm" onClick={() => setSigning(n._row_id)}><PenLine className="w-4 h-4 mr-1" /> Sign karo</Button>}
                  {isAdmin && <Button size="sm" variant="outline" onClick={async () => { await db.delete('noc_documents', { _row_id: `eq.${n._row_id}` }); load(); }}><Trash2 className="w-4 h-4" /></Button>}
                </div>
                {signing === n._row_id && <SignPad onSave={(s: string, nm: string) => sign(n, s, nm)} onCancel={() => setSigning(null)} />}
              </div>
            );
          })}
        </div>
      </div>
    </DashboardLayout>
  );
}
