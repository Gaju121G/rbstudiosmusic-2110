// Strict automatic track verification — upload se pehle chalta hai.
export interface PosterInfo { width: number; height: number; bytes: number; type: string }
export interface VerifyIssue { ok: boolean; label: string }

export function readPosterInfo(file: File): Promise<PosterInfo> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      resolve({ width: img.naturalWidth, height: img.naturalHeight, bytes: file.size, type: file.type });
      URL.revokeObjectURL(url);
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Poster image padhi nahi ja saki')); };
    img.src = url;
  });
}

export function titleFromFileName(name: string): string {
  const t = name.replace(/\.[^.]+$/, '')
    .replace(/\(\d+\)|\[[^\]]*\]/g, ' ')
    .replace(/\b(official|audio|video|lyrical|lyrics|full song|hd|mp3|wav|master|final|copy|www\.[^\s]+)\b/gi, ' ')
    .replace(/[_]+/g, ' ')
    .replace(/\s+-\s+|\s*-\s*/g, ' - ')
    .replace(/\s+/g, ' ').trim()
    .replace(/^[-\s]+|[-\s]+$/g, '');
  // Sirf number / camera / whatsapp jaise naam = real title nahi
  if (!/\p{L}{2,}/u.test(t) || /^(img|image|photo|whatsapp|screenshot|dsc|pxl|cover|poster)\b/i.test(t)) return '';
  return t.replace(/(^|\s)(\p{L})/gu, (_m, a: string, c: string) => a + c.toUpperCase());
}

/** "Artist - Song" ho to alag karta hai, warna sirf title. */
export function splitArtistTitle(name: string): { artist: string; title: string } {
  const clean = titleFromFileName(name);
  const parts = clean.split(' - ').map((s) => s.trim()).filter(Boolean);
  if (parts.length >= 2) return { artist: parts[0], title: parts.slice(1).join(' - ') };
  return { artist: '', title: clean };
}

export function verifyPoster(p: PosterInfo | null): VerifyIssue[] {
  if (!p) return [{ ok: false, label: 'Poster upload karein' }];
  const ratio = p.width / p.height;
  return [
    { ok: /^image\/(jpeg|png|webp)$/.test(p.type), label: 'Poster JPG / PNG / WEBP hona chahiye' },
    { ok: p.width >= 1000 && p.height >= 1000, label: `Poster kam se kam 1000×1000 (aapka ${p.width}×${p.height})` },
    { ok: ratio >= 0.95 && ratio <= 1.05, label: 'Poster square (1:1) hona chahiye' },
    { ok: p.bytes <= 20 * 1024 * 1024, label: 'Poster 20MB se chhota ho' },
  ];
}

export interface TrackFields {
  title: string; singers: string[]; genre: string; language: string;
  hasAudio: boolean; aiDeclaration: string; aiPlatform: string; duplicate: boolean;
}

export function verifyTrack(f: TrackFields): VerifyIssue[] {
  const ai = f.aiDeclaration === 'ai_assisted' || f.aiDeclaration === 'ai_generated';
  return [
    { ok: f.hasAudio, label: 'Audio file upload karein' },
    { ok: f.title.trim().length >= 2, label: 'Song title likhein' },
    { ok: f.singers.some((s) => s.trim().length > 1), label: 'Singer ka naam likhein' },
    { ok: !!f.genre, label: 'Genre chunein' },
    { ok: !!f.language, label: 'Language chunein' },
    { ok: !ai || !!f.aiPlatform, label: 'AI content hai to AI platform chunein' },
    { ok: !f.duplicate, label: 'Is title ka gaana aap pehle upload kar chuke hain (duplicate)' },
  ];
}
