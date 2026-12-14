// @ts-nocheck
import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import functions from '@/lib/shared/kliv-functions.js';
import { Button } from '@/components/ui/button';

export default function SignDocument() {
  const { token } = useParams();
  const [doc, setDoc] = useState<any>(null);
  const [err, setErr] = useState('');
  const [typed, setTyped] = useState('');
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<any>(null);
  const [drawn, setDrawn] = useState(false);
  const cv = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);

  useEffect(() => {
    functions.post('esign', { action: 'get', token })
      .then((r: any) => { setDoc(r); if (r.status === 'signed') setDone({ signedAt: r.signedAt, hash: r.hash }); })
      .catch((e: any) => setErr(e?.message || 'Sign link galat hai'));
  }, [token]);

  const pos = (e: any) => {
    const c = cv.current!; const r = c.getBoundingClientRect();
    return { x: (e.clientX - r.left) * (c.width / r.width), y: (e.clientY - r.top) * (c.height / r.height) };
  };
  const down = (e: any) => { drawing.current = true; const ctx = cv.current!.getContext('2d')!; const p = pos(e); ctx.beginPath(); ctx.moveTo(p.x, p.y); };
  const move = (e: any) => {
    if (!drawing.current) return;
    const ctx = cv.current!.getContext('2d')!; const p = pos(e);
    ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.strokeStyle = '#111'; ctx.lineTo(p.x, p.y); ctx.stroke(); setDrawn(true);
  };
  const up = () => { drawing.current = false; };
  const clear = () => { const c = cv.current!; c.getContext('2d')!.clearRect(0, 0, c.width, c.height); setDrawn(false); };

  const sign = async () => {
    setBusy(true); setErr('');
    try {
      const r: any = await functions.post('esign', { action: 'sign', token, typedName: typed, consent, signatureImg: cv.current!.toDataURL('image/png') });
      setDone(r);
    } catch (e: any) { setErr(e?.message || 'Sign nahi hua'); }
    setBusy(false);
  };

  if (err && !doc) return <div className="min-h-screen flex items-center justify-center p-6 text-red-500">{err}</div>;
  if (!doc) return <div className="min-h-screen flex items-center justify-center">Loading…</div>;

  return (
    <div className="min-h-screen bg-slate-100 p-4 text-slate-900">
      <div className="max-w-3xl mx-auto space-y-4">
        <div className="bg-white rounded-xl p-4 shadow">
          <h1 className="text-xl font-bold">{doc.title}</h1>
          <p className="text-sm text-slate-500">Signer: {doc.signerName} ({doc.signerEmail})</p>
        </div>
        <iframe title="Document" src={`data:application/pdf;base64,${doc.fileBase64}`} className="w-full h-[60vh] bg-white rounded-xl shadow" />
        {done ? (
          <div className="bg-emerald-50 border border-emerald-300 rounded-xl p-4" data-testid="esign-done">
            <p className="font-semibold text-emerald-700">✅ Agreement sign ho gaya</p>
            <p className="text-sm">Time: {done.signedAt}</p>
            <p className="text-xs break-all">Document SHA-256: {done.hash}</p>
          </div>
        ) : (
          <div className="bg-white rounded-xl p-4 shadow space-y-3">
            <label className="text-sm font-medium" htmlFor="tn">Poora naam likhein</label>
            <input id="tn" value={typed} onChange={(e) => setTyped(e.target.value)} className="w-full border rounded p-2" />
            <p className="text-sm font-medium">Neeche signature banayein</p>
            <canvas ref={cv} width={600} height={180} className="w-full border rounded bg-white touch-none"
              onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerLeave={up} />
            <button type="button" onClick={clear} className="text-xs underline">Signature saaf karein</button>
            <label className="flex gap-2 text-sm"><input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
              Maine agreement padh liya hai aur apni marzi se is par electronic signature karta/karti hoon.</label>
            {err && <p className="text-red-500 text-sm">{err}</p>}
            <Button disabled={busy || !typed.trim() || !drawn || !consent} onClick={sign}>{busy ? 'Signing…' : 'Sign karein'}</Button>
          </div>
        )}
      </div>
    </div>
  );
}
