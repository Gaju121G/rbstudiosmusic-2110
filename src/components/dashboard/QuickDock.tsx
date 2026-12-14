import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Upload, Disc3, Wallet, BarChart3, LifeBuoy, Plus } from 'lucide-react';

/**
 * QuickDock — floating quick-action dock (artist + label dashboards)
 * Desktop par hamesha dikhta hai (labelled pills), mobile par ek FAB jo expand hota hai.
 * Har page se ek click me Upload / Releases / Royalties / Analytics / Support.
 */

export interface QuickDockAction {
  to: string;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  gradient: string;
}

const DEFAULT_ACTIONS: QuickDockAction[] = [
  { to: '/dashboard/upload', icon: Upload, label: 'Upload', gradient: 'from-purple-500 to-pink-500' },
  { to: '/dashboard/releases', icon: Disc3, label: 'Releases', gradient: 'from-blue-500 to-cyan-500' },
  { to: '/dashboard/royalties', icon: Wallet, label: 'Royalties', gradient: 'from-emerald-500 to-teal-500' },
  { to: '/dashboard/analytics', icon: BarChart3, label: 'Analytics', gradient: 'from-orange-500 to-amber-500' },
  { to: '/dashboard/support', icon: LifeBuoy, label: 'Support', gradient: 'from-cyan-500 to-blue-500' },
];

const QuickDock = ({ actions = DEFAULT_ACTIONS }: { actions?: QuickDockAction[] }) => {
  const [open, setOpen] = useState(false);

  return (
    <div className="fixed bottom-4 left-4 z-40 flex flex-col items-start gap-2 print:hidden" data-testid="quick-dock">
      {/* Mobile — expand hoke vertical pills */}
      {open && (
        <div className="sm:hidden flex flex-col items-start gap-2 animate-in fade-in slide-in-from-bottom-2 duration-200">
          {actions.map((a) => (
            <Link
              key={a.to}
              to={a.to}
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 rounded-full bg-[#160e34]/95 border border-white/15 pl-1.5 pr-4 py-1.5 shadow-lg shadow-purple-900/40 backdrop-blur hover:scale-105 transition-transform"
            >
              <span className={`w-8 h-8 rounded-full bg-gradient-to-br ${a.gradient} flex items-center justify-center`}>
                <a.icon className="w-4 h-4 text-white" />
              </span>
              <span className="text-xs font-bold text-white">{a.label}</span>
            </Link>
          ))}
        </div>
      )}

      {/* Mobile FAB */}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label="Quick actions"
        className="sm:hidden w-14 h-14 rounded-full bg-gradient-to-br from-purple-600 to-pink-600 text-white shadow-xl shadow-purple-900/50 flex items-center justify-center active:scale-95 transition-transform"
        data-testid="quick-dock-fab"
      >
        <Plus className={`w-6 h-6 transition-transform duration-300 ${open ? 'rotate-45' : ''}`} />
      </button>

      {/* Desktop — hamesha visible pill bar */}
      <div className="hidden sm:flex items-center gap-2 rounded-full bg-gradient-to-r from-[#1b0b3b]/95 via-[#2a1065]/95 to-[#1b0b3b]/95 border-2 border-amber-400/50 p-2 shadow-2xl shadow-fuchsia-600/40 backdrop-blur-xl">
        {actions.map((a) => (
          <Link
            key={a.to}
            to={a.to}
            className="flex items-center gap-2 rounded-full px-4 py-2.5 bg-white/10 border border-white/20 hover:bg-white/20 hover:border-amber-400/70 hover:scale-105 transition-all group"
            data-testid={`quick-dock-${a.label.toLowerCase()}`}
          >
            <span className={`w-7 h-7 rounded-full bg-gradient-to-br ${a.gradient} flex items-center justify-center group-hover:scale-110 transition-transform`}>
              <a.icon className="w-3.5 h-3.5 text-white" />
            </span>
            <span className="text-sm font-extrabold text-white">{a.label}</span>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default QuickDock;
