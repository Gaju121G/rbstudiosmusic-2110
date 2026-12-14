import { useEffect } from 'react';
import auth from '@/lib/shared/kliv-auth.js';
import functions from '@/lib/shared/kliv-functions.js';

declare global { interface Window { OneSignalDeferred?: any[]; __osInit?: boolean } }

// Logged-in user ko OneSignal se jodta hai (external_id = user uuid) aur push permission maangta hai.
export default function PushSubscribe() {
  useEffect(() => {
    let off = false;
    (async () => {
      try {
        const user: any = await auth.getUser();
        if (!user || off || window.__osInit) return;
        const cfg = await functions.post<{ appId?: string }>('onesignal-send', { action: 'config' });
        if (!cfg?.appId) return;
        window.__osInit = true;
        window.OneSignalDeferred = window.OneSignalDeferred || [];
        const s = document.createElement('script');
        s.src = 'https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js';
        s.defer = true;
        document.head.appendChild(s);
        window.OneSignalDeferred.push(async (OneSignal: any) => {
          await OneSignal.init({ appId: cfg.appId, allowLocalhostAsSecureOrigin: true });
          await OneSignal.login(String(user.uuid));
          if (!OneSignal.Notifications.permission) await OneSignal.Notifications.requestPermission();
        });
      } catch { /* push optional */ }
    })();
    return () => { off = true; };
  }, []);
  return null;
}
