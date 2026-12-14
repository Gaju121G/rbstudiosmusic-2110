// 🧩 Profile Strength Card — profile kitna complete hai, kya missing hai,
// aur ek click me Settings par ja kar complete karne ka option.
// Real profile data (user_profiles) se chalta hai — koi fake number nahi.

import { Link } from 'react-router-dom';
import { CheckCircle2, Circle, Settings2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { profileStrength } from '@/lib/profileStrength';

interface ProfileStrengthCardProps {
  profile: Record<string, unknown> | null | undefined;
  kind?: 'artist' | 'label';
}

const ProfileStrengthCard = ({ profile, kind = 'artist' }: ProfileStrengthCardProps) => {
  const r = profileStrength(profile, kind);
  const barColor =
    r.pct >= 80
      ? 'from-green-500 to-emerald-400'
      : r.pct >= 50
        ? 'from-amber-500 to-yellow-400'
        : 'from-red-500 to-rose-400';
  const msg =
    r.pct >= 80
      ? 'Shabash! Profile almost complete hai 🎉'
      : r.pct >= 50
        ? 'Achha start — thoda aur complete karo'
        : 'Profile complete karo — approvals aur payouts fast hote hain';

  return (
    <div
      className="rounded-2xl bg-gray-900/50 border border-white/10 p-5"
      data-testid="profile-strength-card"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-fuchsia-500 to-purple-600 flex items-center justify-center">
            <Settings2 className="w-4 h-4 text-white" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">Profile Strength</h3>
            <p className="text-[11px] text-gray-400">{msg}</p>
          </div>
        </div>
        <div className="flex items-baseline gap-1">
          <span className="text-3xl font-bold text-white" data-testid="profile-strength-pct">{r.pct}</span>
          <span className="text-sm text-gray-400">%</span>
        </div>
      </div>

      {/* progress bar */}
      <div className="h-2.5 rounded-full bg-white/10 overflow-hidden mb-4">
        <div
          className={`h-full rounded-full bg-gradient-to-r ${barColor} transition-all duration-700`}
          style={{ width: `${r.pct}%` }}
          data-testid="profile-strength-bar"
        />
      </div>

      {/* items */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-4">
        {r.checks.map((c) => (
          <div
            key={c.label}
            className={`flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg border ${
              c.ok ? 'bg-green-500/10 border-green-500/25 text-green-300' : 'bg-white/5 border-white/10 text-gray-400'
            }`}
          >
            {c.ok ? <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0" /> : <Circle className="w-3.5 h-3.5 flex-shrink-0 opacity-50" />}
            <span className="truncate">{c.label}</span>
          </div>
        ))}
      </div>

      {r.pct < 100 && (
        <Link to="/dashboard/settings">
          <Button size="sm" className="bg-gradient-to-r from-fuchsia-600 to-purple-600 hover:from-fuchsia-700 hover:to-purple-700 w-full sm:w-auto" data-testid="profile-strength-complete-btn">
            Profile Complete Karo ({r.missing.length} baaki)
          </Button>
        </Link>
      )}
    </div>
  );
};

export default ProfileStrengthCard;
