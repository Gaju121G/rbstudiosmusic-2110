// Storage wrapper: blocked storage inside iframes falls back to memory.
function make(kind: 'localStorage' | 'sessionStorage') {
  const mem = new Map<string, string>();
  return {
    getItem(k: string): string | null {
      try { return window[kind].getItem(k); } catch { return mem.has(k) ? mem.get(k)! : null; }
    },
    setItem(k: string, v: string) {
      mem.set(k, String(v));
      try { window[kind].setItem(k, String(v)); } catch { /* blocked */ }
    },
    removeItem(k: string) {
      mem.delete(k);
      try { window[kind].removeItem(k); } catch { /* blocked */ }
    },
    clear() {
      mem.clear();
      try { window[kind].clear(); } catch { /* blocked */ }
    },
  };
}
export const safeLocal = make('localStorage');
export const safeSession = make('sessionStorage');
