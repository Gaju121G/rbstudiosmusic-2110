import React from 'react';
import { ShieldCheck, CalendarDays, Sparkles } from 'lucide-react';
import { getFestivalOrDailyTheme } from '@/lib/festival';

interface StripChip { icon: string; label: string }

interface DashboardTopStripProps {
  role: 'artist' | 'label' | 'admin';
  chips?: StripChip[];
}

const ROLE_INFO: Record<string, { title: string; note: string; grad: string }> = {
  artist: {
    title: 'Secure Artist Session',
    note: 'OTP-verified login — aapka account double-protected hai',
    grad: 'from-purple-500/25 via-fuchsia-500/15 to-transparent',
  },
  label: {
    title: 'Secure Label Session',
    note: 'OTP-verified login — label panel double-protected hai',
    grad: 'from-orange-500/25 via-amber-500/15 to-transparent',
  },
  admin: {
    title: 'Secure Admin Session',
    note: 'OTP-verified login — admin panel double-protected hai',
    grad: 'from-cyan-500/25 via-blue-500/15 to-transparent',
  },
};

/**
 * Teeno dashboards (Artist / Label / Admin) ke liye upgraded top strip:
 * secure-login badge + aaj ki date + aaj ka festival/daily theme + live chips.
 * Pure presentational — koi hook nahi, kahin bhi safe insert ho jaata hai.
 */
const DashboardTopStrip: React.FC<DashboardTopStripProps> = ({ role, chips = [] }) => {
  const info = ROLE_INFO[role] || ROLE_INFO.artist;
  const today = new Date();
  const dateLabel = today.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' });
  let themeName = '';
  try {
    const t = getFestivalOrDailyTheme(today);
    themeName = String(t?.label || '');
  } catch { /* festival calendar optional hai */ }

  return (
    <div
      data-testid={`dashboard-top-strip-${role}`}
      className={`relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-r ${info.grad} p-3.5 sm:p-4`}
    >
      <div className="absolute -top-10 -right-10 w-36 h-36 bg-white/5 rounded-full blur-2xl pointer-events-none" />
      <div className="relative flex flex-wrap items-center gap-x-4 gap-y-2.5">
        {/* secure login badge */}
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-300 bg-emerald-500/15 border border-emerald-400/30 rounded-full px-3 py-1.5">
          <ShieldCheck className="w-3.5 h-3.5" /> {info.title}
        </span>

        <span className="hidden sm:inline-flex items-center gap-1.5 text-xs text-gray-300 bg-white/5 border border-white/10 rounded-full px-3 py-1.5">
          <CalendarDays className="w-3.5 h-3.5 text-gray-400" /> {dateLabel}
        </span>

        {themeName && (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-pink-200 bg-pink-500/15 border border-pink-400/30 rounded-full px-3 py-1.5">
            <Sparkles className="w-3.5 h-3.5" /> {themeName}
          </span>
        )}

        <div className="flex-1" />

        {/* live chips */}
        {chips.slice(0, 4).map((c, i) => (
          <span
            key={`${c.label}-${i}`}
            className="inline-flex items-center gap-1.5 text-xs text-gray-200 bg-white/[0.06] border border-white/10 rounded-full px-3 py-1.5"
          >
            <span>{c.icon}</span> {c.label}
          </span>
        ))}
      </div>
      <p className="relative text-[11px] text-gray-400 mt-2 pl-0.5">{info.note} · Code Email, WhatsApp aur SMS par</p>
    </div>
  );
};

export default DashboardTopStrip;
