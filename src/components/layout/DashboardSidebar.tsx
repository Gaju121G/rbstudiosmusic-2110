// @ts-nocheck
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard,
  Search, 
  Upload, 
  User, 
  FileText, 
  Music,
  Settings,
  ChevronLeft,
  ChevronRight,
  BarChart3,
  HelpCircle,
  DollarSign,
  LogOut,
  Building2,
  Mic2,
  Users,
  AlertTriangle,
  Link2,
  ExternalLink,
  Wallet,
  Play,
  Bell,
  Shield,
  BadgeCheck,
  ShieldCheck,
  Send,
  Star,
  Headphones,
  Video,
  Sparkles,
  Globe,
  FileSignature,
  Award,
  Youtube,
  Bot,
  Trash2,
  Megaphone,
  Heart,
  MessageCircle,
  PhoneCall,
  Calendar as CalendarIcon,
  Trophy,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useState, useEffect } from 'react';
import { Badge } from '@/components/ui/badge';
import auth from '@/lib/shared/kliv-auth.js';
import db from '@/lib/shared/kliv-database.js';

// Menu item type
interface MenuItem {
  icon: typeof LayoutDashboard;
  label: string;
  path: string;
  highlight?: boolean;
}

interface MenuGroup {
  title: string;
  items: MenuItem[];
}

// Menu items for ARTISTS only — grouped
const artistMenuGroups: MenuGroup[] = [
  {
    title: 'Main',
    items: [
      { icon: LayoutDashboard, label: 'Overview', path: '/dashboard' },
      { icon: Megaphone, label: 'Notice Board', path: '/dashboard/notices', highlight: true },
      { icon: FileText, label: 'Takedown Policy', path: '/takedown-policy' },
      { icon: Music, label: 'My Releases', path: '/dashboard/releases-pro', highlight: true },
      { icon: Upload, label: 'Upload', path: '/dashboard/upload' },
      { icon: BarChart3, label: 'Analytics', path: '/dashboard/analytics' },
      { icon: DollarSign, label: 'Royalties', path: '/dashboard/royalties' },
      { icon: BarChart3, label: 'Streaming', path: '/dashboard/streaming-data' },
      { icon: Wallet, label: 'Withdrawals', path: '/dashboard/withdrawals-page' },
      { icon: DollarSign, label: 'Payout History', path: '/dashboard/payout-history' },
    ],
  },
  {
    title: 'Distribution',
    items: [
      { icon: FileSignature, label: 'Distribution Agreement', path: '/dashboard/distribution-agreement', highlight: true },
      { icon: Youtube, label: 'VEVO Distribution', path: '/dashboard/vevo-distribution', highlight: true },
      { icon: Video, label: 'Video Distribution', path: '/dashboard/video-distribution' },
      { icon: Play, label: 'Web Series', path: '/dashboard/webseries-distribution', highlight: true },
      { icon: Globe, label: 'Film Distribution', path: '/dashboard/film-distribution', highlight: true },
      { icon: Link2, label: 'Song Links', path: '/dashboard/song-links' },
      { icon: Headphones, label: 'Song Live DSPs', path: '/dashboard/song-live-dsps' },
    ],
  },
  {
    title: 'Tools',
    items: [
      { icon: DollarSign, label: 'Withdrawals', path: '/dashboard/withdrawals-page', highlight: true },
      { icon: Trophy, label: 'Achievements', path: '/dashboard/achievements-page', highlight: true },
      { icon: Mic2, label: 'Artist Hub', path: '/dashboard/artist-hub', highlight: true },
      { icon: Bot, label: 'AI Tools', path: '/dashboard/ai-tools', highlight: true },
      { icon: Shield, label: 'AI Song Check', path: '/dashboard/ai-song-check', highlight: true },
      { icon: Globe, label: 'Social Media', path: '/dashboard/social-media', highlight: true },
      { icon: Link2, label: 'Smart Links (Odesli)', path: '/dashboard/songlinks', highlight: true },
      { icon: Award, label: 'Certificate', path: '/dashboard/certificate', highlight: true },
      { icon: Trash2, label: 'Delete Tracks', path: '/dashboard/track-delete', highlight: true },
      { icon: Megaphone, label: 'Marketing Hub', path: '/dashboard/marketing-hub', highlight: true },
      { icon: Heart, label: 'Fan Zone', path: '/dashboard/fan-zone', highlight: true },
    ],
  },
  {
    title: 'Account & Legal',
    items: [
      { icon: Shield, label: 'Takedown', path: '/dashboard/takedown' },
      { icon: FileSignature, label: 'NOC', path: '/dashboard/noc', highlight: true },
      { icon: BadgeCheck, label: 'OAC Request', path: '/dashboard/oac-request', highlight: true },
      { icon: AlertTriangle, label: 'Copyright', path: '/dashboard/copyright' },
      { icon: Send, label: 'Request', path: '/dashboard/submit-request' },
      { icon: ExternalLink, label: 'Services', path: '/dashboard/external-links' },
      { icon: Star, label: 'Upload Guidelines', path: '/dashboard/song-uploading-guidelines' },
      { icon: MessageCircle, label: 'WhatsApp Updates', path: '/dashboard/whatsapp-updates', highlight: true },
      { icon: FileText, label: 'My Invoices', path: '/dashboard/invoices', highlight: true },
      { icon: Star, label: 'Subscription', path: '/dashboard/subscription', highlight: true },
      { icon: Star, label: 'Master Rights', path: '/dashboard/master-rights' },
      { icon: Star, label: 'Agreement Maker', path: '/dashboard/master-agreement' },
      { icon: Bell, label: 'Notifications', path: '/dashboard/notifications' },
      { icon: User, label: 'Profile', path: '/dashboard/profile' },
      { icon: ShieldCheck, label: 'KYC Verification', path: '/dashboard/kyc', highlight: true },
      { icon: FileText, label: 'Contracts', path: '/dashboard/contracts' },
      { icon: HelpCircle, label: 'Support', path: '/dashboard/support' },
      { icon: PhoneCall, label: 'Customer Care', path: '/customer-care', highlight: true },
      { icon: Settings, label: 'Settings', path: '/dashboard/settings' },
    ],
  },
];

// Menu items for LABELS only — grouped (includes Label Hub and Artists management)
const labelMenuGroups: MenuGroup[] = [
  {
    title: 'Main',
    items: [
      { icon: LayoutDashboard, label: 'Overview', path: '/dashboard/label' },
      { icon: Megaphone, label: 'Notice Board', path: '/dashboard/notices', highlight: true },
      { icon: FileText, label: 'Takedown Policy', path: '/takedown-policy' },
      { icon: Music, label: 'My Releases', path: '/dashboard/releases-pro', highlight: true },
      { icon: Users, label: 'Artists', path: '/dashboard/artist-management' },
      { icon: Upload, label: 'Upload', path: '/dashboard/upload' },
      { icon: BarChart3, label: 'Analytics', path: '/dashboard/analytics' },
      { icon: DollarSign, label: 'Royalties', path: '/dashboard/royalties' },
      { icon: BarChart3, label: 'Streaming', path: '/dashboard/streaming-data' },
      { icon: Wallet, label: 'Withdrawals', path: '/dashboard/withdrawals-page' },
      { icon: DollarSign, label: 'Payout History', path: '/dashboard/payout-history' },
    ],
  },
  {
    title: 'Distribution',
    items: [
      { icon: FileSignature, label: 'Distribution Agreement', path: '/dashboard/distribution-agreement', highlight: true },
      { icon: Youtube, label: 'VEVO Distribution', path: '/dashboard/vevo-distribution', highlight: true },
      { icon: Video, label: 'Video Distribution', path: '/dashboard/video-distribution' },
      { icon: Play, label: 'Web Series', path: '/dashboard/webseries-distribution', highlight: true },
      { icon: Globe, label: 'Film Distribution', path: '/dashboard/film-distribution', highlight: true },
      { icon: Link2, label: 'Song Links', path: '/dashboard/song-links' },
      { icon: Headphones, label: 'Song Live DSPs', path: '/dashboard/song-live-dsps' },
    ],
  },
  {
    title: 'Tools',
    items: [
      { icon: Search, label: 'Artist Profile Finder', path: '/dashboard/artist-finder', highlight: true },
      { icon: Wallet, label: 'All-in-One Payments', path: '/dashboard/payments', highlight: true },
      { icon: Bot, label: 'AI Tools', path: '/dashboard/ai-tools', highlight: true },
      { icon: Shield, label: 'AI Song Check', path: '/dashboard/ai-song-check', highlight: true },
      { icon: Globe, label: 'Social Media', path: '/dashboard/social-media', highlight: true },
      { icon: Link2, label: 'Smart Links (Odesli)', path: '/dashboard/songlinks', highlight: true },
      { icon: Award, label: 'Certificate', path: '/dashboard/certificate', highlight: true },
      { icon: Trash2, label: 'Delete Tracks', path: '/dashboard/track-delete', highlight: true },
      { icon: Megaphone, label: 'Marketing Hub', path: '/dashboard/marketing-hub', highlight: true },
      { icon: Heart, label: 'Fan Zone', path: '/dashboard/fan-zone', highlight: true },
      { icon: CalendarIcon, label: 'Music Events', path: '/dashboard/music-events', highlight: true },
      { icon: Trophy, label: 'Achievements', path: '/dashboard/achievements-page', highlight: true },
      { icon: FileSignature, label: 'Label Form', path: '/dashboard/label-form', highlight: true },
    ],
  },
  {
    title: 'Account & Legal',
    items: [
      { icon: Shield, label: 'Takedown', path: '/dashboard/takedown' },
      { icon: FileSignature, label: 'NOC', path: '/dashboard/noc', highlight: true },
      { icon: BadgeCheck, label: 'OAC Request', path: '/dashboard/oac-request', highlight: true },
      { icon: AlertTriangle, label: 'Copyright', path: '/dashboard/copyright' },
      { icon: Send, label: 'Request', path: '/dashboard/submit-request' },
      { icon: ExternalLink, label: 'Services', path: '/dashboard/external-links' },
      { icon: Star, label: 'Upload Guidelines', path: '/dashboard/song-uploading-guidelines' },
      { icon: MessageCircle, label: 'WhatsApp Updates', path: '/dashboard/whatsapp-updates', highlight: true },
      { icon: FileText, label: 'My Invoices', path: '/dashboard/invoices', highlight: true },
      { icon: Star, label: 'Subscription', path: '/dashboard/subscription', highlight: true },
      { icon: Star, label: 'Master Rights', path: '/dashboard/master-rights' },
      { icon: Star, label: 'Agreement Maker', path: '/dashboard/master-agreement' },
      { icon: Bell, label: 'Notifications', path: '/dashboard/notifications' },
      { icon: Building2, label: 'Label Profile', path: '/dashboard/profile' },
      { icon: ShieldCheck, label: 'KYC Verification', path: '/dashboard/kyc', highlight: true },
      { icon: FileText, label: 'Contracts', path: '/dashboard/contracts' },
      { icon: HelpCircle, label: 'Support', path: '/dashboard/support' },
      { icon: PhoneCall, label: 'Customer Care', path: '/customer-care', highlight: true },
      { icon: Settings, label: 'Settings', path: '/dashboard/settings' },
    ],
  },
];

interface DashboardSidebarProps {
  isMobile?: boolean;
  onItemClick?: () => void;
}

interface UserProfile {
  account_type?: string;
  display_name?: string;
  label_name?: string;
  profile_image?: string;
}

interface LabelFormStatus {
  status?: string;
  form_sent?: number;
}

const DashboardSidebar = ({ isMobile = false, onItemClick }: DashboardSidebarProps) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [labelFormStatus, setLabelFormStatus] = useState<LabelFormStatus | null>(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const user = await auth.getUser();
        if (user) {
          const userId = user.userUuid || user.uuid;
          console.log('Current user:', userId);
          
          // Filter profile by user ID
          const profiles = await db.query('user_profiles', { 
            user_id: `eq.${userId}` 
          });
          if (profiles && profiles.length > 0) {
            setUserProfile(profiles[0]);
          }

          // Fetch unread notification count
          const notifications = await db.query('notifications', {
            user_id: `eq.${userId}`,
            read: 'eq.0'
          });
          setUnreadCount(notifications?.length || 0);
          
          // Check label form status
          try {
            const labelForms = await db.query('label_form_requests', {
              user_id: `eq.${userId}`
            });
            if (labelForms && labelForms.length > 0) {
              setLabelFormStatus(labelForms[0]);
            }
          } catch (e) {
            console.log('Label form check not available');
          }
        }
      } catch (error) {
        console.error('Error fetching profile:', error);
      }
    };
    fetchProfile();
  }, []);

  const handleLogout = async () => {
    sessionStorage.removeItem('rb_theme_cur');
    await auth.signOut();
    navigate('/');
  };

  const isCollapsed = isMobile ? false : collapsed;
  const accountType = userProfile?.account_type || 'artist';
  const displayName = userProfile?.display_name || userProfile?.label_name || 'User';
  const isLabel = accountType === 'label';
  
  // Check if Label Form should be hidden (approved status)
  const isLabelFormApproved = labelFormStatus?.status === 'approved';
  
  // Build menu groups based on account type
  // Artists get Artist Hub menu, Labels get Label Hub menu with artist management
  // Hide Label Form if already approved
  const baseMenuGroups = isLabel ? labelMenuGroups : artistMenuGroups;
  const menuGroups = isLabelFormApproved
    ? baseMenuGroups.map(g => ({ ...g, items: g.items.filter(item => item.path !== '/dashboard/label-form') }))
    : baseMenuGroups;

  return (
    <aside 
      className={cn(
        "h-full transition-all duration-300 border-r border-purple-500/20",
        "bg-gradient-to-b from-purple-950 via-purple-900 to-slate-950 border-r border-purple-500/30 shadow-2xl",
        "relative overflow-hidden",
        isMobile ? "w-full" : "fest-shift-full fixed left-0 top-0 z-40",
        !isMobile && (isCollapsed ? "w-16" : "w-64")
      )}
    >
      {/* Decorative glow orbs */}
      <div className="absolute -top-24 -left-24 w-56 h-56 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 -right-20 w-56 h-56 bg-pink-600/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 -left-16 w-40 h-40 bg-orange-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="flex flex-col h-full relative">
        {/* Logo - Desktop only */}
        {!isMobile && (
          <div className={cn(
            "flex items-center h-16 border-b border-purple-500/20 bg-white/[0.03] px-4",
            isCollapsed ? "justify-center" : "justify-between"
          )}>
            {!isCollapsed && (
              <Link to="/" className="flex items-center gap-2">
                <img 
                  src="/content/brand/rb-logo.png" 
                  alt="Royal Banjara Studios" 
                  className="w-10 h-10 object-contain"
                />
                <span className="font-display font-bold text-purple-200 text-sm">Royal Banjara Studio</span>
              </Link>
            )}
            {isCollapsed && (
              <Link to="/">
                <img 
                  src="/content/brand/rb-logo.png" 
                  alt="Royal Banjara Studios" 
                  className="w-8 h-8 object-contain"
                />
              </Link>
            )}
          </div>
        )}

        {/* Navigation */}
        <nav className="flex-1 py-4 px-2 space-y-1 overflow-y-auto scrollbar-none">
          {menuGroups.map((group) => (
            <div key={group.title}>
              {(!isCollapsed || isMobile) && (
                <p className="px-3 pt-3 pb-1 text-[11px] font-extrabold uppercase tracking-widest text-amber-300">
                  {group.title}
                </p>
              )}
              {(isCollapsed && !isMobile) && <div className="pt-3 border-t border-purple-500/20 mt-3" />}
              {group.items.map((item) => {
            const isActive = location.pathname === item.path || 
              (item.path !== '/dashboard' && location.pathname.startsWith(item.path));
            const showBadge = item.label === 'Notifications' && unreadCount > 0;
            const isHighlight = item.highlight;
            
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={onItemClick}
                title={item.label}
                data-testid={'sidebar-menu-' + item.path.split('/').filter(Boolean).slice(1).join('-')}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group relative",
                  isActive 
                    ? "bg-gradient-to-r from-purple-500/30 to-pink-500/20 border border-purple-400/40 text-white shadow-lg shadow-purple-500/10" 
                    : isHighlight
                    ? "text-pink-300 hover:text-white bg-gradient-to-r from-purple-500/15 to-pink-500/15 hover:from-purple-500/25 hover:to-pink-500/25 border border-purple-400/25"
                    : "text-white font-semibold bg-white/[0.06] hover:bg-gradient-to-r hover:from-amber-400/20 hover:to-fuchsia-500/20 border border-white/10 hover:border-amber-300/50 shadow-sm",
                  isCollapsed && !isMobile && "justify-center"
                )}
              >
                <div className="relative">
                  <item.icon className={cn(
                    "w-5 h-5 flex-shrink-0",
                    isActive && "text-purple-300",
                    isHighlight && !isActive && "text-pink-300 animate-pulse"
                  )} />
                  {showBadge && (
                    <Badge className="absolute -top-1 -right-2 w-4 h-4 p-0 flex items-center justify-center bg-red-500 text-white text-[10px] animate-pulse">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </Badge>
                  )}
                  {isHighlight && !isActive && (
                    <span className="absolute -top-1 -right-1 w-2 h-2 bg-pink-500 rounded-full animate-ping" />
                  )}
                </div>
                {(!isCollapsed || isMobile) && (
                  <>
                    <span className="font-medium">{item.label}</span>
                    {isHighlight && !isActive && (
                      <Badge className="ml-auto bg-gradient-to-r from-purple-500 to-pink-500 text-white text-[10px] px-1.5 py-0.5 border-0">
                        NEW
                      </Badge>
                    )}
                  </>
                )}
              </Link>
            );
          })}
            </div>
          ))}
          
        </nav>

        {/* Collapse Button - Desktop only */}
        {!isMobile && (
          <button
            onClick={() => setCollapsed(!isCollapsed)}
            className="absolute -right-3 top-20 w-6 h-6 bg-gradient-to-br from-purple-700 to-purple-950 border border-purple-400/40 rounded-full flex items-center justify-center text-gray-200 hover:text-white hover:bg-purple-500 transition-colors"
          >
            {isCollapsed ? (
              <ChevronRight className="w-3 h-3" />
            ) : (
              <ChevronLeft className="w-3 h-3" />
            )}
          </button>
        )}

        {/* User section & Logout */}
        <div className={cn(
          "border-t border-purple-500/20 bg-white/[0.03] p-4 space-y-3",
          isCollapsed && !isMobile && "flex flex-col items-center"
        )}>
          {(!isCollapsed || isMobile) ? (
            <>
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                  isLabel 
                    ? 'bg-gradient-to-br from-pink-500 to-orange-500' 
                    : 'bg-gradient-to-br from-purple-500 to-pink-500'
                }`}>
                  {isLabel ? (
                    <Building2 className="w-5 h-5 text-white" />
                  ) : (
                    <Mic2 className="w-5 h-5 text-white" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate">{displayName}</p>
                  <p className={`text-xs truncate ${isLabel ? 'text-pink-400' : 'text-purple-400'}`}>
                    {isLabel ? 'Record Label' : 'Artist'}
                  </p>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
              >
                <LogOut className="w-5 h-5" />
                <span className="font-medium">Logout</span>
              </button>
            </>
          ) : (
            <>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                isLabel 
                  ? 'bg-gradient-to-br from-pink-500 to-orange-500' 
                  : 'bg-gradient-to-br from-purple-500 to-pink-500'
              }`}>
                {isLabel ? (
                  <Building2 className="w-4 h-4 text-white" />
                ) : (
                  <Mic2 className="w-4 h-4 text-white" />
                )}
              </div>
              <button
                onClick={handleLogout}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      </div>
    </aside>
  );
};

export default DashboardSidebar;
