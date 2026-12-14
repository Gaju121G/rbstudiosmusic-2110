// Upload page ke compact file-card helpers — lambi file names page ko bada nahi kar sakte

/** Lambi file name ko beech se kaat kar chhota karta hai — extension safe rehti hai.
 *  Poora naam tooltip (title attr) me milta hai. */
export const shortName = (name: string, max = 24): string => {
  if (!name) return '';
  if (name.length <= max) return name;
  const dot = name.lastIndexOf('.');
  const ext = dot > 0 ? name.slice(dot) : '';
  const base = dot > 0 ? name.slice(0, dot) : name;
  const head = Math.max(8, Math.floor((max - ext.length - 1) / 2));
  const tail = Math.max(5, max - head - ext.length - 1);
  return `${base.slice(0, head)}…${base.slice(-tail)}${ext}`;
};

/** Bytes ko insaan-friendly size me badalta hai (MB/KB) */
export const fmtSize = (bytes: number): string =>
  bytes / (1024 * 1024) >= 1
    ? `${(bytes / (1024 * 1024)).toFixed(2)} MB`
    : `${(bytes / 1024).toFixed(0)} KB`;

/** Audio duration seconds ko m:ss me badalta hai */
export const fmtDur = (sec: number): string => {
  if (!isFinite(sec) || sec <= 0) return '';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
};
