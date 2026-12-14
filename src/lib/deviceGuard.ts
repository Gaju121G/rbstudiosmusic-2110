// Device guard — admin ke IP/Device block system ka client side.
// Device ID browser ke stable signals se banta hai; public IP echo service se milti hai.

import functions from '@/lib/shared/kliv-functions.js';

const DEVICE_KEY = 'rbs_device_id';

/** FNV-1a hash — chhota, fast, deterministic fingerprint */
export function fnv1a(s: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

/** Is browser ka stable device id (localStorage me cache hota hai) */
export function getDeviceId(): string {
  try {
    const cached = localStorage.getItem(DEVICE_KEY);
    if (cached) return cached;
  } catch {
    /* private mode */
  }
  const nav = navigator as Navigator & { platform?: string };
  const raw = [
    nav.userAgent,
    nav.language,
    (nav.languages || []).join(','),
    screen.width + 'x' + screen.height + '@' + screen.colorDepth,
    new Date().getTimezoneOffset(),
    nav.hardwareConcurrency || 0,
    nav.platform || '',
  ].join('|');
  const id = 'dev-' + fnv1a(raw) + fnv1a(raw.split('').reverse().join(''));
  try {
    localStorage.setItem(DEVICE_KEY, id);
  } catch {
    /* ignore */
  }
  return id;
}

let cachedIp: string | null | undefined;

/** Browser ka public IP — fail ho to null (device block phir bhi kaam karta hai) */
export async function getPublicIp(): Promise<string | null> {
  if (cachedIp !== undefined) return cachedIp;
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 4000);
    const res = await fetch('https://api.ipify.org?format=json', { signal: ctrl.signal });
    clearTimeout(t);
    const data = (await res.json()) as { ip?: string };
    cachedIp = typeof data.ip === 'string' ? data.ip : null;
  } catch {
    cachedIp = null;
  }
  return cachedIp;
}

export interface DeviceLogResult {
  blocked: boolean;
  kind: 'ip' | 'device' | null;
  reason: string | null;
}

// chhota TTL cache — dev me StrictMode ek hi mount par do baar effect chala deta
// hai; har navigation par server call duplicate na ho (30s me ek hi check kaafi hai)
let deviceCheckCache: { at: number; res: DeviceLogResult } | null = null;

/** Server ko apni visit log karwao aur block status poocho */
export async function logDevice(): Promise<DeviceLogResult> {
  if (deviceCheckCache && Date.now() - deviceCheckCache.at < 30000) {
    return deviceCheckCache.res;
  }
  const res = await functions.post<{ blocked?: boolean; kind?: string | null; reason?: string | null }>(
    'device-guard',
    { action: 'log', deviceId: getDeviceId(), ip: await getPublicIp() }
  );
  const out: DeviceLogResult = {
    blocked: !!res?.blocked,
    kind: res?.kind === 'ip' || res?.kind === 'device' ? res.kind : null,
    reason: res?.reason ?? null,
  };
  deviceCheckCache = { at: Date.now(), res: out };
  return out;
}

/** User-agent ko chhote "Chrome • Android Mobile" type label me badlo */
export function summarizeUserAgent(ua: string | null | undefined): string {
  const s = ua || '';
  const browser = /edg\//i.test(s)
    ? 'Edge'
    : /opr\/|opera/i.test(s)
      ? 'Opera'
      : /chrome|crios/i.test(s)
        ? 'Chrome'
        : /firefox|fxios/i.test(s)
          ? 'Firefox'
          : /safari/i.test(s)
            ? 'Safari'
            : 'Browser';
  const os = /android/i.test(s)
    ? 'Android'
    : /iphone|ipad|ipod/i.test(s)
      ? 'iOS'
      : /windows/i.test(s)
        ? 'Windows'
        : /mac os x|macintosh/i.test(s)
          ? 'Mac'
          : /linux/i.test(s)
            ? 'Linux'
            : 'Unknown OS';
  const mobile = /mobile|iphone|android/i.test(s) ? ' • Mobile' : '';
  return browser + ' • ' + os + mobile;
}
