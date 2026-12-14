import { useState } from 'react';
import functions from '@/lib/shared/kliv-functions.js';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Link2, Copy, Search, Share2, QrCode, Loader2 } from 'lucide-react';

/** Copy that works even when the Clipboard API is blocked (iframes, http). */
export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch { /* fall through */ }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    ta.setSelectionRange(0, text.length);
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

export default function SmartLinkTool({ initialQuery = '', title = 'Smart Link (Odesli)' }: { initialQuery?: string; title?: string }) {
  const [q, setQ] = useState(initialQuery);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState('');
  const [links, setLinks] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState('');
  const [showQr, setShowQr] = useState(false);

  const find = async () => {
    if (!q.trim()) return;
    setLoading(true); setMsg(''); setPage(''); setLinks({});
    try {
      const res: any = await functions.post('odesli-links', { q: q.trim() });
      const o = res?.data ?? res;
      if (!o?.ok || !o.page) setMsg('Gaana nahi mila. Abhi kisi platform par live nahi hoga.');
      else { setPage(o.page); setLinks(o.links || {}); }
    } catch {
      setMsg('Link nahi ban paya, dobara try karein.');
    }
    setLoading(false);
  };

  const copy = async () => {
    const ok = await copyText(page);
    setMsg(ok ? 'Link copy ho gaya ✓' : 'Copy nahi hua. Link ko dabakar khud copy karein.');
  };

  const enc = encodeURIComponent(page);
  return (
    <div className="rounded-2xl bg-gray-900/50 border border-white/10 p-4 sm:p-5 space-y-3" data-testid="smart-link-tool">
      <h3 className="text-base font-bold text-white flex items-center gap-2"><Link2 className="w-4 h-4 text-pink-400" /> {title}</h3>
      <div className="flex gap-2">
        <Input value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && find()} placeholder="Gaane ka naam ya Spotify/YouTube link" className="bg-black/30 text-white" />
        <Button type="button" onClick={find} disabled={loading}>{loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}</Button>
      </div>
      {msg && <p className="text-xs text-gray-300">{msg}</p>}
      {page && (
        <div className="space-y-3">
          <div className="flex gap-2 items-center">
            <input readOnly value={page} onFocus={(e) => e.currentTarget.select()} className="flex-1 min-w-0 rounded-md bg-black/30 border border-white/10 px-3 py-2 text-sm text-white" />
            <Button type="button" size="sm" onClick={copy}><Copy className="w-4 h-4 mr-1" />Copy</Button>
          </div>
          <div className="flex flex-wrap gap-2">
            <a className="text-xs px-3 py-1.5 rounded-full bg-green-600 text-white" target="_blank" rel="noreferrer" href={`https://wa.me/?text=${enc}`}><Share2 className="inline w-3 h-3 mr-1" />WhatsApp</a>
            <a className="text-xs px-3 py-1.5 rounded-full bg-sky-600 text-white" target="_blank" rel="noreferrer" href={`https://t.me/share/url?url=${enc}`}>Telegram</a>
            <a className="text-xs px-3 py-1.5 rounded-full bg-gray-700 text-white" target="_blank" rel="noreferrer" href={`https://twitter.com/intent/tweet?url=${enc}`}>X</a>
            <a className="text-xs px-3 py-1.5 rounded-full bg-blue-600 text-white" target="_blank" rel="noreferrer" href={`https://www.facebook.com/sharer/sharer.php?u=${enc}`}>Facebook</a>
            <button type="button" onClick={() => setShowQr((v) => !v)} className="text-xs px-3 py-1.5 rounded-full bg-purple-600 text-white"><QrCode className="inline w-3 h-3 mr-1" />QR</button>
          </div>
          {showQr && <img alt="QR code" className="w-40 h-40 rounded-lg bg-white p-2" src={`https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${enc}`} />}
          {Object.keys(links).length > 0 && (
            <div className="flex flex-wrap gap-2">
              {Object.entries(links).map(([k, v]) => (
                <a key={k} href={String(v)} target="_blank" rel="noreferrer" className="text-xs px-3 py-1 rounded-full border border-white/20 text-gray-200 capitalize">{k}</a>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
