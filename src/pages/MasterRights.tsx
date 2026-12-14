// @ts-nocheck
import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import functions from '@/lib/shared/kliv-functions.js';
import content from '@/lib/shared/kliv-content.js';
import { downloadMasterCertificate } from '@/lib/masterCertPdf';

export default function MasterRights() {
  const [rows, setRows] = useState<any[]>([]);
  const [claims, setClaims] = useState<any[]>([]);
  const [f, setF] = useState<any>({ declaration: false });
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const load = () => functions.post('sub-rights', { action: 'rights_list' }).then((r: any) => { setRows(r?.rights || []); setClaims(r?.claims || []); }).catch(() => {});
  useEffect(() => { load(); }, []);
  const submit = async () => {
    if (!file) return toast.error('Original agreement file chunein');
    setBusy(true);
    try {
      const up: any = await content.uploadFile(file, '/content/agreements/');
      const r: any = await functions.post('sub-rights', { action: 'rights_submit', ...f, agreement_url: up.url || up.path });
      if (r?.ok) { toast.success('Agreement jama ho gaya — admin verify karega'); setF({ declaration: false }); setFile(null); load(); } else toast.error(r?.error || 'Fail');
    } catch (e) { toast.error('Upload nahi hua: ' + (e?.message || '')); }
    setBusy(false);
  };
  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto p-4 space-y-4" data-testid="master-rights-page">
        <div className="rounded-2xl p-5 bg-gradient-to-br from-amber-500/20 to-violet-700/30 border border-amber-400/40">
          <h1 className="text-2xl font-bold text-white">🛡️ Master Copyrights</h1>
          <p className="text-sm text-gray-200 mt-1">Apna original agreement jama karein. Verify hone ke baad agar koi distributor bina aapki permission ke aapka song distribute kare, to hum copyright claim / removal notice platforms ko bhejte hain.</p>
        </div>
        <div className="rounded-2xl border border-amber-400/30 bg-gradient-to-br from-violet-950/60 to-black/40 shadow-[0_0_30px_rgba(251,191,36,0.12)] p-4 grid sm:grid-cols-2 gap-2">
          <Input placeholder="Song ka naam *" value={f.song_title || ''} onChange={(e) => setF({ ...f, song_title: e.target.value })} />
          <Input placeholder="Master rights owner ka naam *" value={f.owner_name || ''} onChange={(e) => setF({ ...f, owner_name: e.target.value })} />
          <Input placeholder="ISRC (optional)" value={f.isrc || ''} onChange={(e) => setF({ ...f, isrc: e.target.value })} />
          {[["artist_name","Artist ka naam"],["album","Album / Release"],["label","Label"],["composer","Composer"],["lyricist","Lyricist"],["producer","Producer"],["language","Language"],["genre","Genre"],["release_date","Release date"],["upc","UPC"],["territory","Territory (Worldwide)"],["ownership_pct","Ownership % (100)"],["term","Term (Perpetual)"],["email","Owner email"],["phone","Owner phone"],["address","Address"]].map(([k, p]) => <Input key={k} placeholder={p} value={f[k] || ""} onChange={(e) => setF({ ...f, [k]: e.target.value })} />)}
          <input type="file" accept=".pdf,image/*" className="text-xs text-white" onChange={(e) => setFile(e.target.files?.[0] || null)} />
          <label className="sm:col-span-2 text-xs text-white flex gap-2"><input type="checkbox" checked={f.declaration} onChange={(e) => setF({ ...f, declaration: e.target.checked })} />Main declare karta/karti hun ki ye agreement 100% original hai aur main is song ke master rights ka asli maalik hun. Jhooth hone par kaarwai ho sakti hai.</label>
          <Button className="sm:col-span-2 bg-gradient-to-r from-amber-400 to-orange-500 text-black font-bold" disabled={busy || !f.declaration} onClick={submit}>{busy ? 'Jama ho raha...' : 'Agreement jama karein'}</Button>
        </div>
        {rows.map((m) => (
          <div key={m._row_id} className="rounded-xl border border-amber-400/30 bg-gradient-to-r from-violet-900/40 to-amber-500/10 p-3 text-white flex flex-wrap gap-2 items-center">
            <b>{m.song_title}</b><span className="text-xs text-gray-300">Owner: {m.owner_name}</span>
            <span className={`text-xs px-2 rounded-full ${m.status === 'verified' ? 'bg-green-600' : m.status === 'rejected' ? 'bg-red-600' : 'bg-amber-600'}`}>{m.status === 'verified' ? '✅ Protected' : m.status}</span>
            <button className="text-xs px-3 py-1 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 text-black font-bold" onClick={() => downloadMasterCertificate(m)}>⬇ Download PDF</button>
            {m.admin_notes && <span className="text-xs text-gray-300">{m.admin_notes}</span>}
          </div>))}
        {claims.map((c) => <div key={c._row_id} className="text-xs text-amber-200">⚖️ {c.song_title}: removal notice {c.sent_ok} jagah bheja gaya</div>)}
      </div>
    </DashboardLayout>
  );
}
