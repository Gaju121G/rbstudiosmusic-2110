/**
 * Master Prep — real distribution ke liye browser-side master banane ka engine.
 *
 * Sonentra (aur har asli distributor) ko chahiye:
 *   1. WAV/FLAC lossless master audio  → MP3 decode karke 16-bit PCM WAV banata hai
 *   2. SQUARE cover artwork (>=1400px)  → cover ko center-crop karke square JPEG banata hai
 *
 * Ye kaam browser me hota hai (AudioContext + Canvas), kyunki server par heavy
 * decode allowed nahi — phir taiyar files /content me save hote hain aur server
 * unhe Sonentra par upload karta hai. API key kabhi browser me nahi aati.
 */

/** Float32 PCM channels ko 16-bit PCM WAV file me encode karo (44-byte RIFF header). */
export function encodeWav(channels: Float32Array[], sampleRate: number): ArrayBuffer {
  const numCh = channels.length;
  const numFrames = channels[0].length;
  const blockAlign = numCh * 2;
  const dataSize = numFrames * blockAlign;
  const buf = new ArrayBuffer(44 + dataSize);
  const dv = new DataView(buf);
  const wstr = (o: number, s: string) => { for (let i = 0; i < s.length; i++) dv.setUint8(o + i, s.charCodeAt(i)); };
  wstr(0, 'RIFF'); dv.setUint32(4, 36 + dataSize, true); wstr(8, 'WAVE');
  wstr(12, 'fmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true);
  dv.setUint16(22, numCh, true); dv.setUint32(24, sampleRate, true);
  dv.setUint32(28, sampleRate * blockAlign, true); dv.setUint16(32, blockAlign, true);
  dv.setUint16(34, 16, true); wstr(36, 'data'); dv.setUint32(40, dataSize, true);
  let o = 44;
  for (let f = 0; f < numFrames; f++) {
    for (let c = 0; c < numCh; c++) {
      const s = Math.max(-1, Math.min(1, channels[c][f]));
      dv.setInt16(o, s < 0 ? s * 0x8000 : s * 0x7fff, true);
      o += 2;
    }
  }
  return buf;
}

/** Content path ko encode karo (spaces/brackets web server 400 de deta hai). */
export function encodeContentPath(p: string): string {
  return p.split('/').map((s, i) => (i === 0 ? s : encodeURIComponent(s))).join('/');
}

/** Kisi bhi audio URL ko decode karke WAV Blob banao (44.1kHz, decoded channels). */
export async function audioToWavBlob(audioUrl: string): Promise<Blob> {
  const res = await fetch(encodeContentPath(audioUrl));
  if (!res.ok) throw new Error(`Audio load fail: HTTP ${res.status}`);
  const arr = await res.arrayBuffer();
  const AC: typeof AudioContext = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ctx = new AC();
  try {
    const decoded = await ctx.decodeAudioData(arr);
    const channels: Float32Array[] = [];
    for (let c = 0; c < Math.min(2, decoded.numberOfChannels); c++) channels.push(decoded.getChannelData(c).slice());
    if (channels.length === 1) channels.push(channels[0]); // mono → dual-mono (stereo zaroori)
    const wav = encodeWav(channels, decoded.sampleRate);
    return new Blob([wav], { type: 'audio/wav' });
  } finally {
    void ctx.close();
  }
}

/** Cover image ko SQUARE center-crop karke JPEG Blob banao (min 1400×1400). */
export async function squareCoverBlob(imgUrl: string, minSize = 1400): Promise<Blob> {
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const i = new Image();
    i.crossOrigin = 'anonymous';
    i.onload = () => resolve(i);
    i.onerror = () => reject(new Error('Cover load fail'));
    i.src = encodeContentPath(imgUrl);
  });
  const side = Math.min(img.naturalWidth, img.naturalHeight);
  const target = Math.max(minSize, side);
  const canvas = document.createElement('canvas');
  canvas.width = target;
  canvas.height = target;
  const g = canvas.getContext('2d');
  if (!g) throw new Error('Canvas fail');
  g.imageSmoothingQuality = 'high';
  g.drawImage(img, Math.floor((img.naturalWidth - side) / 2), Math.floor((img.naturalHeight - side) / 2), side, side, 0, 0, target, target);
  return await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('JPEG encode fail'))), 'image/jpeg', 0.92);
  });
}

export interface PendingRelease {
  releaseId: number;
  trackId: number;
  title?: string;
  audio?: string | null;
  cover?: string | null;
  masterFile?: string | null;
  coverSquare?: string | null;
}

export interface PrepResult {
  prep: Record<string, { master?: string; square?: string }>;
  errors: Array<{ releaseId: number; title?: string; error: string }>;
}

/**
 * Saare pending releases ke liye master (WAV) + square cover tayar karo,
 * /content me upload karo, aur prep map return karo (deliver API ke liye).
 * Agar kisi release ka master/square pehle se hai to dobara nahi banata.
 */
export async function prepareMasters(
  pending: PendingRelease[],
  upload: (blob: Blob, path: string) => Promise<string>,
  onProgress?: (msg: string) => void,
): Promise<PrepResult> {
  const prep: Record<string, { master?: string; square?: string }> = {};
  const errors: Array<{ releaseId: number; title?: string; error: string }> = [];
  for (const p of pending) {
    try {
      if (p.masterFile && p.coverSquare) continue; // already ready
      if (!p.masterFile) {
        if (!p.audio) {
          errors.push({ releaseId: p.releaseId, title: p.title, error: 'Is song ka audio file mila nahi' });
          continue;
        }
        onProgress?.(`${p.title || 'Song'}: WAV master ban raha hai…`);
        const wav = await audioToWavBlob(p.audio);
        const path = `/content/music/masters/track-${p.trackId}-master.wav`;
        prep[p.releaseId] = { ...(prep[p.releaseId] || {}), master: await upload(wav, path) };
      }
      if (!p.coverSquare) {
        if (!p.cover) {
          errors.push({ releaseId: p.releaseId, title: p.title, error: 'Is song ki cover art mila nahi' });
          continue;
        }
        onProgress?.(`${p.title || 'Song'}: square cover ban rahi hai…`);
        const sq = await squareCoverBlob(p.cover);
        const path = `/content/covers/square/track-${p.trackId}-square.jpg`;
        prep[p.releaseId] = { ...(prep[p.releaseId] || {}), square: await upload(sq, path) };
      }
    } catch (e) {
      errors.push({ releaseId: p.releaseId, title: p.title, error: String((e as Error)?.message || e).slice(0, 120) });
    }
  }
  return { prep, errors };
}
