// @ts-nocheck
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
import db from '@/lib/shared/kliv-database.js';
import auth from '@/lib/shared/kliv-auth.js';
import { getPopupStyle, popupIsLive, popupTargetsUser, isPopupDismissed, dismissPopup } from '@/lib/popupHelpers';

/**
 * DASHBOARD NOTICE POPUP v2 — admin jab "Notice Popup" se popup banata hai, ye
 * artist/label dashboard par premium modal ban kar dikhta hai: header me
 * udte confetti, shine-sweep title, rotating icon ring, glow border.
 * User ✕ ya "Close" se band kar sakta hai; admin re-show kare to wapas.
 */
const DashboardPopup = () => {
  const [popup, setPopup] = useState(null);
  const [show, setShow] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const [user, rows] = await Promise.all([
          auth.getUser(),
          db.query('dashboard_popups', {}),
        ]);
        if (!alive || !user) return;
        const uid = user.userUuid || user.uuid;
        let accType = 'artist';
        try {
          const profiles = await db.query('user_profiles', { user_id: `eq.${uid}` });
          if (profiles && profiles.length > 0) accType = profiles[0].account_type || 'artist';
        } catch { /* default artist */ }

        const live = (rows || [])
          .filter((p) => popupIsLive(p) && popupTargetsUser(p.target, accType))
          .sort((a, b) => (b._row_id || 0) - (a._row_id || 0));
        for (const p of live) {
          if (!isPopupDismissed(p._row_id, p.show_counter || 1)) {
            setPopup(p);
            // dashboard settle hone ke baad thoda dramatic entry
            setTimeout(() => alive && setShow(true), 900);
            return;
          }
        }
      } catch {
        /* popup optional hai — dashboard kabhi nahi rukega */
      }
    })();
    return () => { alive = false; };
  }, []);

  if (!popup || !show) return null;

  const style = getPopupStyle(popup.style);
  const close = () => {
    dismissPopup(popup._row_id, popup.show_counter || 1);
    setShow(false);
  };

  return (
    <div
      data-testid="dashboard-popup-overlay"
      className="fixed inset-0 z-[92] flex items-center justify-center bg-black/70 backdrop-blur-sm px-4"
      role="dialog"
      aria-label={popup.title}
      onClick={close}
    >
      {/* popup card */}
      <div
        data-testid="dashboard-popup"
        onClick={(e) => e.stopPropagation()}
        className={`relative w-full max-w-md rounded-3xl border-2 ${style.border} bg-gradient-to-b ${style.bg} shadow-[0_25px_80px_-15px_rgba(0,0,0,0.9)] overflow-hidden`}
        style={{ animation: 'rbsPopupIn 450ms cubic-bezier(0.16, 1, 0.3, 1), rbsCardGlow 3s ease-in-out infinite' }}
      >
        <style>{`
          @keyframes rbsPopupIn { from { opacity: 0; transform: scale(0.86) translateY(24px); } to { opacity: 1; transform: scale(1) translateY(0); } }
          @keyframes rbsCardGlow { 0%,100% { box-shadow: 0 25px 80px -15px rgba(0,0,0,0.9), 0 0 0px rgba(255,255,255,0); } 50% { box-shadow: 0 25px 80px -15px rgba(0,0,0,0.9), 0 0 28px rgba(255,255,255,0.18); } }
          @keyframes rbsConfetti { 0% { transform: translateY(-10px) rotate(0deg); opacity: 0; } 20% { opacity: 1; } 100% { transform: translateY(46px) rotate(220deg); opacity: 0; } }
          @keyframes rbsFloat { 0%,100% { transform: translateY(0) rotate(-3deg); } 50% { transform: translateY(-7px) rotate(3deg); } }
          @keyframes rbsSpinSlow { to { transform: rotate(360deg); } }
          @keyframes rbsTitleShine { 0% { background-position: -200% center; } 100% { background-position: 200% center; } }
        `}</style>

        {/* header gradient band */}
        <div className={`relative bg-gradient-to-r ${style.grad} px-6 pt-8 pb-16 overflow-hidden`}>
          <div className="absolute -top-10 -left-8 w-40 h-40 rounded-full bg-white/15 blur-2xl" />
          <div className="absolute -bottom-14 -right-6 w-44 h-44 rounded-full bg-black/20 blur-2xl" />

          {/* udta hua confetti header me */}
          {['✦', '✧', '•', '✦', '✧', '•', '✦'].map((c, i) => (
            <span key={i} className="absolute text-white/70 text-[10px] pointer-events-none select-none"
              style={{
                left: `${8 + i * 13}%`,
                top: `${10 + (i % 3) * 12}%`,
                animation: `rbsConfetti ${2.6 + (i % 4) * 0.7}s ease-in ${i * 0.45}s infinite`,
              }}>
              {c}
            </span>
          ))}

          <span className="absolute top-2.5 left-4 text-[10px] font-bold uppercase tracking-[0.3em] text-white/85 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" /> Studio Notice
          </span>
          <button
            onClick={close}
            data-testid="dashboard-popup-close"
            aria-label="Close popup"
            className="absolute top-3 right-3 p-2 rounded-xl bg-black/25 hover:bg-black/45 border border-white/25 text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="relative flex justify-center mt-4">
            {/* rotating gradient ring + floating icon */}
            <div className="relative w-[92px] h-[92px]">
              <div className="absolute -inset-1.5 rounded-3xl opacity-80"
                style={{ background: 'conic-gradient(from 0deg, rgba(255,255,255,0.85), rgba(255,255,255,0.1), rgba(255,255,255,0.85))', animation: 'rbsSpinSlow 7s linear infinite', filter: 'blur(3px)' }} />
              <div className={`absolute inset-0 rounded-3xl bg-gradient-to-br ${style.ring} flex items-center justify-center text-4xl shadow-xl border border-white/30`}
                style={{ animation: 'rbsFloat 3s ease-in-out infinite' }}>
                {popup.emoji || '📣'}
              </div>
            </div>
          </div>
        </div>

        {/* body */}
        <div className="px-6 pb-6 -mt-10 relative">
          <div className={`rounded-2xl border ${style.border} bg-black/45 backdrop-blur-xl p-5 text-center shadow-xl`}>
            <h2
              data-testid="dashboard-popup-title"
              className="text-xl font-black leading-snug text-white"
            >
              {popup.title}
            </h2>
            {popup.message && (
              <p data-testid="dashboard-popup-message" className="mt-2.5 text-sm text-gray-300 leading-relaxed whitespace-pre-line">
                {popup.message}
              </p>
            )}

            <div className="mt-4 flex items-center gap-2.5">
              <span className="flex-1 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent" />
              <span className="text-[10px] uppercase tracking-[0.25em] text-gray-400">Royal Banjara Studio</span>
              <span className="flex-1 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent" />
            </div>

            <div className="mt-4 flex flex-col gap-2">
              {popup.cta_url && (
                <Link
                  to={popup.cta_url}
                  onClick={close}
                  data-testid="dashboard-popup-cta"
                  className={`relative overflow-hidden w-full px-4 py-3 rounded-xl bg-gradient-to-r ${style.cta} text-white font-bold text-sm transition-all hover:scale-[1.02] active:scale-[0.98] shadow-lg`}
                >
                  <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/25 to-transparent" style={{ animation: 'rbsTitleShine 2.6s linear infinite' }} />
                  <span className="relative">{popup.cta_label || 'Open'} →</span>
                </Link>
              )}
              <button
                onClick={close}
                data-testid="dashboard-popup-close-btn"
                className="w-full px-4 py-2.5 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white font-medium text-sm transition"
              >
                Close ✕
              </button>
            </div>
            <p className="mt-2.5 text-[10px] text-gray-500">Ye message sirf ek baar dikhega — close karne par hatt jayega</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPopup;
