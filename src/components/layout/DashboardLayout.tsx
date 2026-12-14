import { ReactNode, useState, useEffect } from 'react';
import auth from '@/lib/shared/kliv-auth.js';
import db from '@/lib/shared/kliv-database.js';
import DashboardSidebar from './DashboardSidebar';
import DashboardPopup from '@/components/dashboard/DashboardPopup';
import { Menu, X, Bell } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { LanguageToggle } from '@/lib/i18n';

interface DashboardLayoutProps {
  children: ReactNode;
  labelName?: string;
  unreadNotificationCount?: number;
  onNotificationsClick?: () => void;
}

const DashboardLayout = ({ children, labelName, unreadNotificationCount = 0, onNotificationsClick }: DashboardLayoutProps) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [gate, setGate] = useState<'check' | 'ok' | 'need'>('check');
  useEffect(() => {
    (async () => {
      try {
        if (window.location.pathname.startsWith('/dashboard/subscription')) { setGate('ok'); return; }
        const u: any = await auth.getUser();
        const admins = ['rbstudiosmusic@proton.me', 'adegajanan819@gmail.com'];
        if (!u || admins.includes((u.email || '').toLowerCase())) { setGate('ok'); return; }
        const ids = [u.uuid, u.id, u.user_id].filter(Boolean);
        const em = (u.email || '').toLowerCase();
        const all: any[] = (await db.query('subscriptions', {})) || [];
        const r = all.filter((x) => ids.includes(x.user_id) || (x.email || x.user_email || '').toLowerCase() === em);
        const okSub = r.some((x) => x.status === 'active' && (!x.expires_at || new Date(x.expires_at) > new Date()));
        if (okSub) setGate('ok'); else { setGate('need'); window.location.replace('/dashboard/subscription'); }
      } catch { setGate('ok'); }
    })();
  }, []);
  if (gate !== 'ok') return <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white"><div className="w-8 h-8 rounded-full border-2 border-amber-400 border-t-transparent animate-spin" /></div>;

  return (
    <div className="rb-bright min-h-screen relative bg-gradient-to-br from-slate-950 via-purple-950 to-slate-900 overflow-x-hidden">
      {/* Admin ka notice popup — artist/label dashboard par stylish card */}
      <DashboardPopup />
      {/* Decorative background design */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-900/30 via-transparent to-pink-900/20" />
        <div className="absolute -top-32 right-0 w-96 h-96 bg-amber-400/15 rounded-full blur-3xl" />
        <div className="absolute top-1/3 left-1/3 w-80 h-80 bg-fuchsia-500/20 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-cyan-400/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-24 -left-24 w-[28rem] h-[28rem] bg-purple-500/25 rounded-full blur-3xl animate-pulse" />
        <div className="absolute top-10 left-1/2 w-72 h-72 bg-pink-500/15 rounded-full blur-3xl animate-pulse" />
        <div className="absolute inset-0 opacity-[0.07]" style={{ backgroundImage: "radial-gradient(#fff 1px, transparent 1px)", backgroundSize: "28px 28px" }} />
      </div>


      {/* Desktop Sidebar */}
      <div className="hidden lg:block">
        <DashboardSidebar />
      </div>
      {/* Mobile Header */}
      <div className="lg:hidden fest-shift fixed top-0 left-0 right-0 h-16 z-50 flex items-center px-4 justify-between bg-gradient-to-r from-purple-900 via-purple-800 to-pink-800 border-b border-amber-300/40 shadow-lg shadow-purple-900/40">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="p-2 rounded-lg hover:bg-white/10 transition-colors"
          >
            <Menu className="w-6 h-6 text-white" />
          </button>
          <div className="flex items-center gap-2 ml-2">
            <img 
              src="/content/brand/rb-logo.png" 
              alt="Royal Banjara Studios" 
              className="w-8 h-8 object-contain"
            />
            <span className="font-display font-bold text-purple-100 text-sm truncate max-w-[160px]">Royal Banjara Studio</span>
          </div>
        </div>
        
        {/* Header Actions - Mobile (Language switch + Notifications) */}
        <div className="flex items-center gap-2">
          <LanguageToggle />
          {onNotificationsClick && (
            <button
              onClick={onNotificationsClick}
              className="relative p-2 rounded-lg hover:bg-white/10 transition-colors"
            >
              <Bell className="w-6 h-6 text-white" />
              {unreadNotificationCount > 0 && (
                <Badge className="absolute -top-0.5 -right-0.5 h-5 w-5 flex items-center justify-center p-0 bg-red-500 text-white text-[10px] font-bold rounded-full animate-pulse">
                  {unreadNotificationCount > 9 ? '9+' : unreadNotificationCount}
                </Badge>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      <div 
        className={cn(
          "lg:hidden fixed inset-0 bg-black/60 z-50 transition-opacity duration-300",
          mobileMenuOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
        onClick={() => setMobileMenuOpen(false)}
      />

      {/* Mobile Sidebar */}
      <div 
        className={cn(
          "lg:hidden fest-shift-full fixed top-0 left-0 h-full w-72 z-50 transform transition-transform duration-300",
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex items-center justify-between h-16 border-b border-purple-500/20 bg-gradient-to-r from-purple-900 to-purple-800 px-4">
          <div className="flex items-center gap-2">
            <img 
              src="/content/brand/rb-logo.png" 
              alt="Royal Banjara Studios" 
              className="w-10 h-10 object-contain"
            />
            <span className="font-display font-bold text-purple-100 text-sm">Royal Banjara</span>
          </div>
          <button
            onClick={() => setMobileMenuOpen(false)}
            className="p-2 rounded-lg hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5 text-white" />
          </button>
        </div>
        <DashboardSidebar isMobile onItemClick={() => setMobileMenuOpen(false)} />
      </div>

      {/* Main Content */}
      <main className={cn(
        "min-h-screen p-4 sm:p-6 transition-all duration-300",
        "pt-20 lg:pt-6",
        "lg:ml-64",
        "overflow-y-auto"
      )}>
        {/* Desktop Header — Royal Banjara branded gradient bar */}
        <div className="hidden lg:flex items-center justify-between mb-6 rounded-2xl px-5 py-4 bg-gradient-to-r from-purple-900 via-purple-800 to-pink-800 border border-amber-300/40 shadow-lg shadow-purple-900/30 relative overflow-hidden">
          <div className="absolute -top-16 -right-10 w-48 h-48 bg-pink-500/15 rounded-full blur-3xl pointer-events-none" />
          <div className="flex items-center gap-3 relative">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl blur-lg opacity-50" />
              <img 
                src="/content/brand/rb-logo.png" 
                alt="Royal Banjara Studios" 
                className="relative w-11 h-11 object-contain"
              />
            </div>
            <div>
              <h1 className="text-xl font-bold text-purple-100">Royal Banjara Studio</h1>
              <p className="text-sm text-purple-300/80 flex items-center gap-2">
                {labelName ? 'Label Dashboard' : 'Artist Dashboard'}
                <span className="inline-flex items-center gap-1 text-[10px] text-green-300 bg-green-500/10 border border-green-400/30 px-2 py-0.5 rounded-full">
                  <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" /> LIVE
                </span>
              </p>
            </div>
          </div>
          
          {/* Desktop Header Actions — Hindi/English switch + Notifications */}
          <div className="flex items-center gap-3 relative">
            <LanguageToggle className="!text-xs !px-4 !py-2" />
            {onNotificationsClick && (
              <button
                onClick={onNotificationsClick}
                className="relative p-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 transition-all hover:scale-105 group"
                title="Notifications"
              >
                <Bell className="w-5 h-5 text-gray-100 group-hover:text-white transition-colors" />
                {unreadNotificationCount > 0 && (
                  <Badge className="absolute -top-1 -right-1 h-6 w-6 flex items-center justify-center p-0 bg-red-500 text-white text-xs font-bold rounded-full animate-pulse shadow-lg shadow-red-500/50">
                    {unreadNotificationCount > 9 ? '9+' : unreadNotificationCount}
                  </Badge>
                )}
              </button>
            )}
          </div>
        </div>
        
        <div className="max-w-7xl mx-auto pb-8">
          {children}
        </div>

        {/* Bottom branded design strip */}
        <div className="max-w-7xl mx-auto pb-6">
          <div className="rounded-2xl relative overflow-hidden border border-purple-400/20 bg-gradient-to-r from-purple-900 via-purple-800 to-pink-800 px-6 py-4 flex items-center justify-between">
            <div className="absolute inset-0 opacity-30 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImciIHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTTQwIDBMMCAwTDAgNDAiIGZpbGw9Im5vbmUiIHN0cm9rZT0icmdiYSgyNTUsMjU1LDI1NSwwLjEpIiBzdHJva2Utd2lkdGg9IjEiLz48L3BhdHRlcm4+PC9kZWZzPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9InVybCgjZykiLz48L3N2Zz4=')]" />
            <div className="relative flex items-center gap-2">
              <img src="/content/brand/rb-logo.png" alt="Royal Banjara Studios" className="w-8 h-8 object-contain" />
              <span className="font-display font-bold text-sm text-purple-100">Royal Banjara Studio</span>
            </div>
            <p className="relative text-xs text-purple-200/70">© {new Date().getFullYear()} Royal Banjara Studio • All rights reserved</p>
          </div>
        </div>
      </main>

    </div>
  );
};

export default DashboardLayout;
