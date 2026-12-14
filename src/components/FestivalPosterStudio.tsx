import { useEffect, useMemo, useRef, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { ImageDown, Share2, Sparkles, CalendarDays, Loader2 } from 'lucide-react';
import { FESTIVALS, getFestivalForDate, getFestivalOrDailyTheme, festivalDateLabel, loadCustomFestival, type FestivalTheme } from '@/lib/festival';
import { POSTER_SIZES, drawFestivalPoster, posterFileName, loadCompanyLogo } from '@/lib/festivalPoster';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** jis festival ka poster chahiye — default aaj ka */
  initialFestival?: FestivalTheme | null;
}

const DEFAULT_WISH = 'Wishing you joy, prosperity & great music! May this celebration bring success to your art.';

/** canvas → PNG Blob — toBlob na ho ya fail ho to dataURL fallback (har browser me kaam karta hai) */
const canvasToPngBlob = async (canvas: HTMLCanvasElement): Promise<Blob> => {
  const viaToBlob = await new Promise<Blob | null>((resolve) => {
    try {
      if (typeof canvas.toBlob !== 'function') return resolve(null);
      canvas.toBlob((b) => resolve(b), 'image/png');
    } catch {
      resolve(null);
    }
  });
  if (viaToBlob && viaToBlob.size > 0) return viaToBlob;
  // fallback: dataURL se Blob banao
  const url = canvas.toDataURL('image/png');
  const bin = atob(url.split(',')[1] || '');
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Blob([bytes], { type: 'image/png' });
};

const FestivalPosterStudio = ({ open, onOpenChange, initialFestival }: Props) => {
  const { toast } = useToast();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const logoRef = useRef<HTMLImageElement | null>(null);

  const todayFestival = useMemo(() => getFestivalForDate(new Date()), []);
  const todayTheme = useMemo(() => getFestivalOrDailyTheme(new Date()), []);

  const [selected, setSelected] = useState<FestivalTheme>(initialFestival || todayFestival || todayTheme);
  const [search, setSearch] = useState('');
  const [wish, setWish] = useState(DEFAULT_WISH);
  const [sizeKey, setSizeKey] = useState<'status' | 'square' | 'banner'>('status');
  const [busy, setBusy] = useState(false);
  const [okMsg, setOkMsg] = useState('');

  useEffect(() => {
    if (open && initialFestival) setSelected(initialFestival);
  }, [open, initialFestival]);

  const size = POSTER_SIZES.find((s) => s.key === sizeKey) || POSTER_SIZES[0];

  const matches = useMemo(() => {
    const q = search.trim().toLowerCase();
    const pool: FestivalTheme[] = [...FESTIVALS];
    const custom = loadCustomFestival();
    if (custom) pool.unshift(custom);
    if (!q) return pool.slice(0, 24);
    return pool.filter((f) => f.label.toLowerCase().includes(q) || f.key.includes(q)).slice(0, 24);
  }, [search]);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    const render = (logo: HTMLImageElement | null) => {
      const canvas = canvasRef.current;
      if (!canvas || cancelled) return;
      drawFestivalPoster(canvas, {
        festival: selected,
        wishText: wish.trim() || DEFAULT_WISH,
        dateLabel: selected.date ? `${festivalDateLabel(selected)} • ${selected.label}` : `Celebration • ${selected.label}`,
        size,
        logoImg: logo,
      });
    };
    const tryDraw = () => {
      if (cancelled) return;
      // pehle TURANT draw karo (logo na ho to RB monogram footer) — poster kabhi blank nahi
      render(logoRef.current);
      if (!logoRef.current) {
        loadCompanyLogo().then((logo) => {
          if (cancelled) return;
          logoRef.current = logo;
          if (logo) render(logo); // logo aa gaya — ab uske saath redraw
        });
      }
    };
    tryDraw();
    // dialog portal mount race se bachne ke liye dobara try (draw idempotent hai)
    const t1 = setTimeout(tryDraw, 60);
    const t2 = setTimeout(tryDraw, 400);
    return () => { cancelled = true; clearTimeout(t1); clearTimeout(t2); };
  }, [selected, wish, size, open]);

  const download = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setBusy(true);
    try {
      const blob = await canvasToPngBlob(canvas);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = posterFileName(selected.label);
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      setOkMsg(`${selected.emoji} ${selected.label} ka poster download ho gaya — gallery me save hua, WhatsApp Status par laga sakte hain.`);
      toast({
        title: '🖼️ Poster download ho gaya!',
        description: `${selected.emoji} ${selected.label} — gallery me save hua, WhatsApp Status par laga sakte hain.`,
      });
    } catch {
      toast({ title: 'Download fail', description: 'Ek baar phir try karein.', variant: 'destructive' });
    } finally {
      setBusy(false);
    }
  };

  const share = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setBusy(true);
    try {
      const blob = await canvasToPngBlob(canvas);
      const file = new File([blob], posterFileName(selected.label), { type: 'image/png' });
      const navAny = navigator as any;
      if (navAny.canShare?.({ files: [file] })) {
        await navAny.share({ files: [file], title: `${selected.label} — Royal Banjara Studio`, text: `${selected.emoji} Happy ${selected.label}! ${wish.trim() || DEFAULT_WISH}` });
        setOkMsg('Share panel khul gaya — WhatsApp / Status chun kar bhej dein.');
        toast({ title: 'Share panel khul gaya', description: 'WhatsApp / Status chun kar bhej dein.' });
      } else {
        await download();
        toast({ title: '📱 WhatsApp par bhejein', description: 'Poster download ho gaya — WhatsApp kholkar Status ya chat me attach karein.' });
      }
    } catch {
      toast({ title: 'Share cancel', description: 'Poster download karke manually bhej sakte hain.', variant: 'destructive' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-card border-white/10 max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-white flex items-center gap-2">
            <ImageDown className="w-5 h-5 text-yellow-400" /> Festival Poster Studio 🖼️
          </DialogTitle>
          <DialogDescription>
            Jis din jo festival hai uska stylish poster banao — footer me studio ka logo + naam. Download karke WhatsApp Status par lagao ya send karo.
          </DialogDescription>
        </DialogHeader>

        <div className="grid md:grid-cols-[220px_1fr] gap-4">
          {/* preview */}
          <div className="space-y-2">
            <div className="rounded-xl border border-white/10 bg-black/40 p-2 flex items-center justify-center" data-testid="festival-poster-preview">
              <canvas
                ref={canvasRef}
                data-testid="festival-poster-canvas"
                className="rounded-lg max-h-[300px] w-auto"
                style={{ maxWidth: '100%' }}
              />
            </div>
            <div className="grid grid-cols-3 gap-2">
              {POSTER_SIZES.map((s) => (
                <button
                  key={s.key}
                  onClick={() => setSizeKey(s.key)}
                  data-testid={`festival-poster-size-${s.key}`}
                  className={
                    'px-2 py-2 rounded-lg border text-[11px] font-medium transition-all ' +
                    (sizeKey === s.key
                      ? 'border-yellow-400/70 bg-yellow-500/10 text-white'
                      : 'border-white/15 bg-white/5 text-gray-300 hover:border-white/40 hover:text-white')
                  }
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* controls */}
          <div className="space-y-3">
            <div className="p-2.5 rounded-lg border border-emerald-500/30 bg-emerald-500/5 flex items-center gap-2">
              <CalendarDays className="w-4 h-4 text-emerald-300 flex-shrink-0" />
              <p className="text-xs text-gray-300">
                Aaj: <span className="text-white font-semibold">{todayTheme.emoji} {todayTheme.label}</span>
                {todayFestival ? ' (festival day!)' : ' — daily music theme'}
              </p>
            </div>

            <div>
              <Label className="text-gray-300 text-sm">Festival chuno</Label>
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="🔍 Search — diwali, holi, teej, podcast…"
                className="bg-white/5 border-white/10 text-white mt-1"
                data-testid="festival-poster-search"
              />
              <div className="grid grid-cols-2 gap-2 mt-2 max-h-36 overflow-y-auto pr-1">
                {matches.map((f) => {
                  const active = selected.key === f.key && selected.label === f.label;
                  return (
                    <button
                      key={f.key + f.label}
                      onClick={() => setSelected(f)}
                      data-testid={`festival-poster-chip-${f.key}`}
                      className={
                        'px-2.5 py-2 rounded-lg border text-left transition-all ' +
                        (active
                          ? 'border-yellow-400/70 bg-white/10 text-white shadow-md'
                          : 'border-white/15 bg-white/5 text-gray-300 hover:border-white/40 hover:text-white')
                      }
                    >
                      <span className="flex items-center gap-1.5 text-xs font-medium">
                        <span className="text-base">{f.emoji}</span> {f.label}
                        <span className="ml-auto text-[9px] text-gray-500">{festivalDateLabel(f)}</span>
                      </span>
                      <span className="block h-1 rounded-full mt-1.5" style={{ background: `linear-gradient(90deg, ${f.colors.join(', ')})` }} />
                    </button>
                  );
                })}
                {matches.length === 0 && (
                  <p className="col-span-2 text-center text-xs text-gray-500 py-3">Is naam ka koi festival nahi mila</p>
                )}
              </div>
            </div>

            <div>
              <Label className="text-gray-300 text-sm" htmlFor="poster-wish">Wish message (poster par likha aayega)</Label>
              <Input
                id="poster-wish"
                value={wish}
                onChange={(e) => setWish(e.target.value)}
                maxLength={120}
                className="bg-white/5 border-white/10 text-white mt-1"
                data-testid="festival-poster-wish"
              />
            </div>

            <div className="flex items-center gap-2 text-xs text-gray-400" data-testid="festival-poster-size-info">
              <Badge className="bg-white/10 text-gray-200 border-white/10 text-[10px]">{selected.emoji} {selected.label}</Badge>
              <span>• {size.w}×{size.h}px • PNG</span>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <Button
                onClick={download}
                disabled={busy}
                data-testid="festival-poster-download"
                className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
              >
                {busy ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <ImageDown className="w-4 h-4 mr-2" />}
                Download Poster
              </Button>
              <Button
                onClick={share}
                disabled={busy}
                data-testid="festival-poster-share"
                variant="outline"
                className="border-green-500/50 text-green-300 hover:bg-green-500/10"
              >
                <Share2 className="w-4 h-4 mr-2" /> WhatsApp Share
              </Button>
            </div>
            {okMsg && (
              <div data-testid="festival-poster-download-ok" className="rounded-lg border border-green-500/40 bg-green-600/20 px-3 py-2 text-xs text-green-200 flex items-start gap-1.5">
                <span className="text-green-300">✅</span> {okMsg}
              </div>
            )}
            <p className="text-[11px] text-gray-500 flex items-start gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-yellow-400 flex-shrink-0 mt-0.5" />
              Tip: Status size (9:16) WhatsApp Status/Story ke liye best hai. Banner size (16:9) YouTube thumbnail / broadcast banner ke liye — sabse bada text.
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default FestivalPosterStudio;
