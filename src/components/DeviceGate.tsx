import { useEffect, useState } from 'react';
import { ShieldAlert, Loader2 } from 'lucide-react';
import { logDevice } from '@/lib/deviceGuard';

/**
 * DeviceGate — har page par chalta hai. Agar admin ne is device ya IP ko
 * block kiya hai to poora app lock ho jaata aur block screen dikhti hai.
 * Studio admin khud kabhi block nahi hota (lockout-safe).
 * Network/edge error par fail-open — app chalti rehti hai.
 */
const DeviceGate = () => {
  const [blocked, setBlocked] = useState(false);
  const [reason, setReason] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const check = async () => {
      try {
        const res = await logDevice();
        if (!cancelled) {
          setBlocked(res.blocked);
          setReason(res.reason);
        }
      } catch {
        /* temporary error — fail open */
      }
    };
    check();
    const timer = setInterval(check, 90000);
    const onFocus = () => check();
    window.addEventListener('focus', onFocus);
    return () => {
      cancelled = true;
      clearInterval(timer);
      window.removeEventListener('focus', onFocus);
    };
  }, []);

  if (!blocked) return null;

  return (
    <div
      data-testid="device-blocked-screen"
      className="fixed inset-0 z-[10000] bg-slate-950 flex items-center justify-center p-6"
      role="alertdialog"
      aria-label="Access blocked"
    >
      <div className="max-w-md w-full rounded-2xl border border-red-500/40 bg-gradient-to-br from-red-950/60 to-slate-900 p-8 text-center shadow-2xl shadow-red-900/50">
        <div className="w-20 h-20 mx-auto rounded-full bg-red-500/15 border border-red-500/40 flex items-center justify-center mb-5">
          <ShieldAlert className="w-10 h-10 text-red-400" />
        </div>
        <h1 className="text-2xl font-bold text-white mb-2">Access Blocked</h1>
        <p className="text-gray-300 text-sm mb-4">
          Aapka device ya IP Royal Banjara Studio ke admin ne block kar diya hai. Is device par app available nahi hai.
        </p>
        {reason && (
          <p className="text-xs text-red-300/80 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2 mb-4">
            Reason: {reason}
          </p>
        )}
        <p className="text-xs text-gray-500 flex items-center justify-center gap-2">
          <Loader2 className="w-3 h-3 animate-spin" />
          Agar ye galti lagi hai to studio se contact karein — block hataate hi app apne aap wapas khul jaayegi.
        </p>
      </div>
    </div>
  );
};

export default DeviceGate;
