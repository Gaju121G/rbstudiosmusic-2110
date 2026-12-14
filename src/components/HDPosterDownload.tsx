// @ts-nocheck
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Download, Image, Loader, Sparkles } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface HDPosterDownloadProps {
  imageUrl: string;
  title: string;
  variant?: 'compact' | 'full' | 'buttons';
}

const SIZES = [
  { label: '3000×3000', width: 3000, height: 3000, tag: 'HD', color: 'from-purple-600 to-pink-600' },
  { label: '4K (3840×3840)', width: 3840, height: 3840, tag: '4K', color: 'from-blue-600 to-cyan-600' },
  { label: '8K (7680×7680)', width: 7680, height: 7680, tag: '8K', color: 'from-amber-600 to-red-600' },
];

export default function HDPosterDownload({ imageUrl, title, variant = 'compact' }: HDPosterDownloadProps) {
  const [downloading, setDownloading] = useState<string | null>(null);
  const { toast } = useToast();

  const downloadPoster = async (width: number, height: number, tag: string) => {
    setDownloading(tag);
    toast({ title: `Generating ${tag} Poster...`, description: `${width}×${height}px - Please wait` });

    try {
      const img = new window.Image();
      img.crossOrigin = 'anonymous';
      img.src = imageUrl;

      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error('Image load failed'));
        setTimeout(() => reject(new Error('Timeout')), 15000);
      });

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d')!;

      // High quality rendering
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      // Draw image covering full canvas (center crop)
      const scale = Math.max(width / img.naturalWidth, height / img.naturalHeight);
      const sw = width / scale;
      const sh = height / scale;
      const sx = (img.naturalWidth - sw) / 2;
      const sy = (img.naturalHeight - sh) / 2;
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, width, height);

      const blob = await new Promise<Blob>((resolve) => {
        canvas.toBlob((b) => resolve(b!), 'image/png', 1.0);
      });

      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${title || 'poster'}_${tag}_${width}x${height}.png`;
      a.click();
      URL.revokeObjectURL(url);

      toast({ title: `✅ ${tag} Poster Downloaded!`, description: `${width}×${height}px PNG saved` });
    } catch (err) {
      console.log('Canvas download failed, falling back to direct download', err);
      // Fallback: direct download
      const a = document.createElement('a');
      a.href = imageUrl;
      a.download = `${title || 'poster'}_${tag}.jpg`;
      a.target = '_blank';
      a.click();
      toast({ title: `${tag} Poster Download Started`, description: 'Direct download (original quality)' });
    } finally {
      setDownloading(null);
    }
  };

  if (variant === 'buttons') {
    return (
      <div className="flex flex-wrap gap-1.5">
        {SIZES.map((s) => (
          <Button
            key={s.tag}
            size="sm"
            disabled={!!downloading}
            onClick={() => downloadPoster(s.width, s.height, s.tag)}
            className={`bg-gradient-to-r ${s.color} text-white text-[10px] sm:text-xs px-2 py-1 h-7 hover:scale-105 transition-all shadow-lg`}
          >
            {downloading === s.tag ? <Loader className="w-3 h-3 animate-spin mr-1" /> : <Download className="w-3 h-3 mr-1" />}
            {s.tag}
          </Button>
        ))}
      </div>
    );
  }

  if (variant === 'full') {
    return (
      <div className="space-y-2">
        <p className="text-xs text-gray-400 flex items-center gap-1"><Sparkles className="w-3 h-3 text-yellow-400" />Download Album Poster</p>
        <div className="grid grid-cols-3 gap-2">
          {SIZES.map((s) => (
            <button
              key={s.tag}
              disabled={!!downloading}
              onClick={() => downloadPoster(s.width, s.height, s.tag)}
              className={`flex flex-col items-center gap-1 p-2.5 rounded-xl bg-gradient-to-br ${s.color} text-white hover:scale-105 transition-all shadow-lg disabled:opacity-50`}
            >
              {downloading === s.tag ? <Loader className="w-4 h-4 animate-spin" /> : <Image className="w-4 h-4" />}
              <span className="text-xs font-bold">{s.tag}</span>
              <span className="text-[9px] opacity-80">{s.label}</span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // compact (default)
  return (
    <div className="flex flex-col gap-1">
      {SIZES.map((s) => (
        <button
          key={s.tag}
          disabled={!!downloading}
          onClick={() => downloadPoster(s.width, s.height, s.tag)}
          className={`flex items-center justify-center gap-1 px-2 py-1.5 text-xs rounded-lg bg-gradient-to-r ${s.color} text-white hover:scale-105 transition-all shadow-lg disabled:opacity-50`}
        >
          {downloading === s.tag ? <Loader className="w-3 h-3 animate-spin" /> : <Download className="w-3 h-3" />}
          {s.tag} Poster ({s.label})
        </button>
      ))}
    </div>
  );
}
