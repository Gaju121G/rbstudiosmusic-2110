// Browser-side audio fingerprint built on Web Audio (no extra package).
// It is based on the sound itself, so renaming the file does not change it.
export async function fingerprintFile(file: File): Promise<{ fingerprint: string; duration: number } | null> {
  try {
    const AC: any = (window as any).AudioContext || (window as any).webkitAudioContext;
    if (!AC) return null;
    const ctx = new AC();
    const buf: AudioBuffer = await ctx.decodeAudioData(await file.arrayBuffer());
    ctx.close?.();
    const data = buf.getChannelData(0);
    const duration = Math.round(buf.duration);
    const maxLen = Math.min(data.length, Math.floor(buf.sampleRate * 120));
    const slices = 40;
    const sliceLen = Math.floor(maxLen / slices);
    if (sliceLen < 64) return null;
    const bands = 16;
    let prev: number[] = new Array(bands).fill(0);
    let out = "";
    for (let s = 0; s < slices; s++) {
      const base = s * sliceLen;
      const per = Math.floor(sliceLen / bands);
      const cur: number[] = [];
      for (let b = 0; b < bands; b++) {
        let e = 0;
        for (let i = 0; i < per; i += 4) {
          const v = data[base + b * per + i] || 0;
          e += v * v;
        }
        cur.push(e);
      }
      let bits = 0;
      for (let b = 0; b < bands; b++) if (cur[b] > prev[b]) bits |= 1 << b;
      out += bits.toString(16).padStart(4, "0");
      prev = cur;
    }
    return { fingerprint: out, duration };
  } catch {
    return null;
  }
}
