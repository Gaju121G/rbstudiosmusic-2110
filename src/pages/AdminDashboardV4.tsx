// @ts-nocheck
import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import DistributionAgreementsUltra from '@/components/admin/DistributionAgreementsUltra';
import { 
  Music, CheckCircle, XCircle, Search, LogOut, User, Loader, Eye, DollarSign, Users, Download, Edit,
  BarChart3, Shield, MessageSquare, RefreshCw, Bell, Settings, Mail, Phone, AlertCircle, Clock,
  TrendingUp, TrendingDown, Upload, Play, Pause, Volume2, Globe, Star, Crown, Zap, Target, Flame,
  Award, Gift, Trophy, Medal, FileText, Send, Building2, ChevronRight, ChevronLeft, Home, Radio,
  Youtube, Instagram, ExternalLink, Calendar, Mic2, Film, Video, Wallet, CreditCard, PieChart,
  Activity, Layers, Filter, Grid, List, LayoutGrid, Bot, Wand2, Palette, Image, Brush, Guitar,
  Piano, Headphones, Hash, Tv, Monitor, Smartphone, Tablet, Globe2, MapPin, Languages, HelpCircle,
  MoreHorizontal, Trash2, Copy, Share2, ArrowUpRight, ArrowDownRight, Sparkles, Heart, Bookmark,
  ShieldCheck, ScanFace, UserCheck, FileCheck, AlertTriangle, Info, CheckCircle2, XOctagon,
  Ban, Unlock, Lock, Key, Database, Server, Cpu, HardDrive, Wifi, WifiOff, Power, Maximize2,
  Minimize2, RotateCcw, RotateCw, ZoomIn, ZoomOut, Move, Crosshair, Menu, X, Plus, Minus,
  ChevronDown, ChevronUp, ArrowRight, ArrowLeft, ArrowUp, ArrowDown, LayoutDashboard, FileSignature
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import db from '@/lib/shared/kliv-database.js';
import auth from '@/lib/shared/kliv-auth.js';

// Types
interface Track {
  _row_id: number;
  title: string;
  status: string;
  streams?: number;
  earnings?: number;
  singer?: string;
  genre?: string;
  cover_art?: string;
  label?: string;
  release_date?: string;
  _created_at?: number;
  _created_by?: string;
  rejection_reason?: string;
}

interface UserProfile {
  _row_id: number;
  user_id: string;
  account_type: string;
  display_name?: string;
  label_name?: string;
  email?: string;
  phone?: string;
  kyc_status?: string;
  verification_status?: string;
  blue_tick_verified?: boolean;
  _created_at?: number;
}

interface Withdrawal {
  _row_id: number;
  user_id: string;
  amount: number;
  payment_method: string;
  status: string;
  account_details?: string;
  _created_at?: number;
}

interface SupportTicket {
  _row_id: number;
  user_id: string;
  subject: string;
  message: string;
  status: string;
  priority: string;
  _created_at?: number;
}

interface Notification {
  _row_id: number;
  title: string;
  message: string;
  type: string;
  target_users: string;
  _created_at?: number;
}

const AdminDashboardV4 = () => {
  // State Management
  const [tracks, setTracks] = useState<Track[]>([]);
  const [userProfiles, setUserProfiles] = useState<UserProfile[]>([]);
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([]);
  const [supportTickets, setSupportTickets] = useState<SupportTicket[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [processingId, setProcessingId] = useState<number | null>(null);
  
  // UI State
  const [activeTab, setActiveTab] = useState('pending');
  const [mainView, setMainView] = useState<string>('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  
  // Dialog States
  const [selectedTrack, setSelectedTrack] = useState<Track | null>(null);
  const [showDetailDialog, setShowDetailDialog] = useState(false);
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [rejectTrackId, setRejectTrackId] = useState<number | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [showNotificationDialog, setShowNotificationDialog] = useState(false);
  const [newNotification, setNewNotification] = useState({ title: '', message: '', type: 'info', target: 'all' });
  const [showUserDetailDialog, setShowUserDetailDialog] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const [showWithdrawalDialog, setShowWithdrawalDialog] = useState(false);
  const [selectedWithdrawal, setSelectedWithdrawal] = useState<Withdrawal | null>(null);
  
  // Animation State
  const [animatedStats, setAnimatedStats] = useState({ tracks: 0, users: 0, earnings: 0, streams: 0 });
  
  const navigate = useNavigate();
  const { toast } = useToast();

  // Admin Access Check
  useEffect(() => {
    const checkAccess = async () => {
      const user = await auth.getUser();
      const adminUuids = ['us0v1448s7532v483e995v3838sv0q287q', 'us8e6780f5593f4376sv0f940e3t9e6qf1'];
      const userId = user?.userUuid || user?.uuid;
      
      if (!adminUuids.includes(userId)) {
        toast({ title: 'Access denied', description: 'Admin access required.', variant: 'destructive' });
        navigate('/admin/login');
      }
    };
    checkAccess();
    fetchAllData();
  }, [navigate, toast]);

  // Animated Counter Effect
  useEffect(() => {
    const totalEarnings = tracks.reduce((sum, t) => sum + (t.earnings || 0), 0);
    const totalStreams = tracks.reduce((sum, t) => sum + (t.streams || 0), 0);
    
    const duration = 2000;
    const steps = 60;
    const stepDuration = duration / steps;
    let currentStep = 0;
    
    const interval = setInterval(() => {
      currentStep++;
      const progress = currentStep / steps;
      const easeOut = 1 - Math.pow(1 - progress, 3);
      
      setAnimatedStats({
        tracks: Math.floor(tracks.length * easeOut),
        users: Math.floor(userProfiles.length * easeOut),
        earnings: Math.floor(totalEarnings * easeOut),
        streams: Math.floor(totalStreams * easeOut)
      });
      
      if (currentStep >= steps) clearInterval(interval);
    }, stepDuration);
    
    return () => clearInterval(interval);
  }, [tracks, userProfiles]);

  // Fetch All Data
  const fetchAllData = async () => {
    try {
      setLoading(true);
      const [tracksData, usersData, withdrawalsData, ticketsData, notificationsData] = await Promise.all([
        db.query('tracks', { order: '_created_at.desc' }),
        db.query('user_profiles', { order: '_created_at.desc' }),
        db.query('withdrawals', { order: '_created_at.desc' }),
        db.query('support_tickets', { order: '_created_at.desc' }).catch(() => []),
        db.query('notifications', { order: '_created_at.desc' }).catch(() => [])
      ]);
      
      setTracks(tracksData || []);
      setUserProfiles(usersData || []);
      setWithdrawals(withdrawalsData || []);
      setSupportTickets(ticketsData || []);
      setNotifications(notificationsData || []);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Track Status Change
  const handleStatusChange = async (trackId: number, newStatus: string, reason?: string) => {
    setProcessingId(trackId);
    try {
      const updateData: Record<string, unknown> = { status: newStatus };
      if (newStatus === 'rejected' && reason) {
        updateData.rejection_reason = reason;
      }
      await db.update('tracks', { _row_id: `eq.${trackId}` }, updateData);

      toast({
        title: newStatus === 'live' ? '✅ Track Approved!' : '❌ Track Rejected',
        description: newStatus === 'live' ? 'Track is now live on all platforms.' : 'Artist has been notified.',
      });
      
      fetchAllData();
      setShowRejectDialog(false);
      setRejectionReason('');
      setRejectTrackId(null);
    } catch (error) {
      console.error('Error updating track:', error);
      toast({ title: 'Update failed', variant: 'destructive' });
    } finally {
      setProcessingId(null);
    }
  };

  // Withdrawal Status Change
  const handleWithdrawalStatus = async (withdrawalId: number, newStatus: string) => {
    try {
      await db.update('withdrawals', { _row_id: `eq.${withdrawalId}` }, { status: newStatus });
      toast({ title: `Withdrawal ${newStatus}` });
      fetchAllData();
      setShowWithdrawalDialog(false);
    } catch (error) {
      toast({ title: 'Failed to update withdrawal', variant: 'destructive' });
    }
  };

  // Send Notification
  const handleSendNotification = async () => {
    try {
      await db.insert('notifications', {
        title: newNotification.title,
        message: newNotification.message,
        type: newNotification.type,
        target_users: newNotification.target
      });
      toast({ title: '📢 Notification Sent!' });
      setShowNotificationDialog(false);
      setNewNotification({ title: '', message: '', type: 'info', target: 'all' });
      fetchAllData();
    } catch (error) {
      toast({ title: 'Failed to send notification', variant: 'destructive' });
    }
  };

  // User Verification
  const handleUserVerification = async (userId: number, field: string, value: boolean | string) => {
    try {
      await db.update('user_profiles', { _row_id: `eq.${userId}` }, { [field]: value });
      toast({ title: `✅ User ${field} updated!` });
      fetchAllData();
    } catch (error) {
      toast({ title: 'Update failed', variant: 'destructive' });
    }
  };

  const handleLogout = async () => {
    await auth.signOut();
    navigate('/admin/login');
  };

  // Stats Calculations
  const pendingCount = tracks.filter(t => t.status === 'pending').length;
  const liveCount = tracks.filter(t => t.status === 'live' || t.status === 'approved').length;
  const rejectedCount = tracks.filter(t => t.status === 'rejected').length;
  const totalStreams = tracks.reduce((sum, t) => sum + (t.streams || 0), 0);
  const totalEarnings = tracks.reduce((sum, t) => sum + (t.earnings || 0), 0);
  const pendingWithdrawals = withdrawals.filter(w => w.status === 'pending');
  const pendingKYC = userProfiles.filter(u => u.kyc_status === 'pending').length;
  const verifiedUsers = userProfiles.filter(u => u.blue_tick_verified).length;

  // Sidebar Menu Items
  const sidebarItems = [
    { id: 'overview', label: 'Dashboard', icon: LayoutDashboard, badge: null, color: 'from-violet-500 to-purple-600' },
    { id: 'tracks', label: 'Tracks', icon: Music, badge: pendingCount, color: 'from-blue-500 to-cyan-600' },
    { id: 'users', label: 'Users', icon: Users, badge: pendingKYC, color: 'from-pink-500 to-rose-600' },
    { id: 'withdrawals', label: 'Withdrawals', icon: Wallet, badge: pendingWithdrawals.length, color: 'from-green-500 to-emerald-600' },
    { id: 'verification', label: 'Verification', icon: ShieldCheck, badge: null, color: 'from-yellow-500 to-amber-600' },
    { id: 'kyc', label: 'KYC Manager', icon: ScanFace, badge: pendingKYC, color: 'from-orange-500 to-red-600' },
    { id: 'agreements', label: 'Agreements', icon: FileSignature, badge: null, color: 'from-purple-500 to-pink-600' },
    { id: 'support', label: 'Support', icon: MessageSquare, badge: supportTickets.filter(t => t.status === 'open').length, color: 'from-indigo-500 to-purple-600' },
    { id: 'notifications', label: 'Notifications', icon: Bell, badge: null, color: 'from-cyan-500 to-blue-600' },
    { id: 'analytics', label: 'Analytics', icon: BarChart3, badge: null, color: 'from-teal-500 to-green-600' },
    { id: 'vevo', label: 'VEVO Manager', icon: Youtube, badge: null, color: 'from-red-500 to-red-600' },
    { id: 'certificates', label: 'Certificates', icon: Award, badge: null, color: 'from-purple-500 to-violet-600' },
    { id: 'forms', label: 'Forms Manager', icon: FileText, badge: null, color: 'from-emerald-500 to-teal-600' },
    { id: 'takedowns', label: 'Takedowns', icon: AlertCircle, badge: null, color: 'from-red-500 to-pink-600' },
    { id: 'email', label: 'Email System', icon: Mail, badge: null, color: 'from-blue-500 to-indigo-600' },
    { id: 'settings', label: 'Settings', icon: Settings, badge: null, color: 'from-gray-500 to-slate-600' },
  ];

  const statusColors: Record<string, string> = {
    live: 'bg-green-500/20 text-green-400 border-green-500/30',
    approved: 'bg-green-500/20 text-green-400 border-green-500/30',
    pending: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
    review: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    rejected: 'bg-red-500/20 text-red-400 border-red-500/30',
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#05030f] via-[#0d0a24] to-[#1a0b2e] flex">
      {/* Sidebar - Desktop */}
      <aside className={`hidden lg:flex flex-col ${sidebarCollapsed ? 'w-20' : 'w-72'} bg-black/40 backdrop-blur-xl border-r border-white/10 transition-all duration-300`}>
        {/* Logo Section */}
        <div className="p-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <img 
              src="/content/brand/rb-logo.png" 
              alt="Royal Banjara Studio" 
              className="w-12 h-12 object-contain"
            />
            {!sidebarCollapsed && (
              <div>
                <h1 className="font-bold text-lg bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400 bg-clip-text text-transparent">
                  RBS Admin
                </h1>
                <p className="text-[10px] text-gray-400">v4.0.0 Ultra</p>
              </div>
            )}
          </div>
        </div>
        
        {/* Navigation */}
        <ScrollArea className="flex-1 p-3">
          <div className="space-y-1">
            {sidebarItems.map((item) => {
              const Icon = item.icon;
              const isActive = mainView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setMainView(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-300 group relative ${
                    isActive 
                      ? `bg-gradient-to-r ${item.color} text-white shadow-lg` 
                      : 'text-gray-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${isActive ? 'bg-white/20' : 'bg-white/5 group-hover:bg-white/10'}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  {!sidebarCollapsed && (
                    <>
                      <span className="text-sm font-medium">{item.label}</span>
                      {item.badge && item.badge > 0 && (
                        <span className="ml-auto px-2 py-0.5 text-[10px] font-bold rounded-full bg-red-500 text-white animate-pulse">
                          {item.badge}
                        </span>
                      )}
                    </>
                  )}
                  {sidebarCollapsed && item.badge && item.badge > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 flex items-center justify-center text-[10px] font-bold rounded-full bg-red-500 text-white animate-pulse">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </ScrollArea>
        
        {/* Collapse Button */}
        <div className="p-3 border-t border-white/10">
          <button
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
          >
            {sidebarCollapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
            {!sidebarCollapsed && <span className="text-sm">Collapse</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Menu Overlay */}
      {showMobileMenu && (
        <div className="lg:hidden fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/80" onClick={() => setShowMobileMenu(false)} />
          <aside className="absolute left-0 top-0 bottom-0 w-72 bg-slate-900 border-r border-white/10 p-4 overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <img src="/content/brand/rb-logo.png" alt="RBS" className="w-10 h-10" />
                <span className="font-bold text-white">RBS Admin</span>
              </div>
              <button onClick={() => setShowMobileMenu(false)} className="text-gray-400">
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="space-y-1">
              {sidebarItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => { setMainView(item.id); setShowMobileMenu(false); }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all ${
                      mainView === item.id ? `bg-gradient-to-r ${item.color} text-white` : 'text-gray-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="text-sm">{item.label}</span>
                    {item.badge && item.badge > 0 && (
                      <span className="ml-auto px-2 py-0.5 text-xs rounded-full bg-red-500 text-white">{item.badge}</span>
                    )}
                  </button>
                );
              })}
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-16 border-b border-white/10 bg-black/20 backdrop-blur-xl flex items-center justify-between px-4 lg:px-6 sticky top-0 z-40">
          <div className="flex items-center gap-4">
            <button onClick={() => setShowMobileMenu(true)} className="lg:hidden text-gray-400 hover:text-white">
              <Menu className="w-6 h-6" />
            </button>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Search tracks, users, withdrawals..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-64 lg:w-80 pl-10 bg-white/5 border-white/10 text-white placeholder:text-gray-500"
              />
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm" onClick={fetchAllData} className="border-purple-500/50 text-purple-400 hover:bg-purple-500/10">
              <RefreshCw className="w-4 h-4 mr-2" />
              <span className="hidden sm:inline">Refresh</span>
            </Button>
            <Button variant="outline" size="sm" onClick={() => setShowNotificationDialog(true)} className="border-blue-500/50 text-blue-400 hover:bg-blue-500/10">
              <Bell className="w-4 h-4 mr-2" />
              <span className="hidden sm:inline">Notify</span>
            </Button>
            <Link to="/">
              <Button variant="ghost" size="sm" className="text-gray-400 hover:text-white">
                <Home className="w-4 h-4 mr-2" />
                <span className="hidden sm:inline">Site</span>
              </Button>
            </Link>
            <Button variant="outline" size="sm" onClick={handleLogout} className="border-red-500/50 text-red-400 hover:bg-red-500/10">
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          {loading ? (
            <div className="flex flex-col items-center justify-center h-full">
              <div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mb-4"></div>
              <p className="text-gray-400">Loading admin dashboard...</p>
            </div>
          ) : (
            <>
              {/* Overview Section */}
              {mainView === 'overview' && (
                <div className="space-y-6 animate-fade-in">
                  {/* Welcome Banner */}
                  <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-violet-600/30 via-purple-600/20 to-pink-600/30 border border-white/10">
                    <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIvPjwvZz48L2c+PC9zdmc+')] opacity-50" />
                    <div className="relative p-6 lg:p-8">
                      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                        <div>
                          <Badge className="mb-3 bg-gradient-to-r from-yellow-500 to-orange-500 text-white border-0">
                            <Crown className="w-3 h-3 mr-1" /> Admin Panel v4.0.0
                          </Badge>
                          <h1 className="text-3xl lg:text-4xl font-bold text-white mb-2">
                            Welcome Back, <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">Admin</span>
                          </h1>
                          <p className="text-gray-400">Manage your music distribution platform with powerful tools.</p>
                        </div>
                        <div className="flex flex-wrap gap-3">
                          <Button onClick={() => setMainView('tracks')} className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700">
                            <Music className="w-4 h-4 mr-2" /> Review Tracks
                            {pendingCount > 0 && <span className="ml-2 px-2 py-0.5 text-xs bg-white/20 rounded-full">{pendingCount}</span>}
                          </Button>
                          <Button variant="outline" onClick={() => setMainView('withdrawals')} className="border-green-500/50 text-green-400 hover:bg-green-500/10">
                            <Wallet className="w-4 h-4 mr-2" /> Payments
                            {pendingWithdrawals.length > 0 && <span className="ml-2 px-2 py-0.5 text-xs bg-green-500/20 rounded-full">{pendingWithdrawals.length}</span>}
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Stats Grid */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    {[
                      { label: 'Total Tracks', value: animatedStats.tracks, icon: Music, color: 'from-violet-500 to-purple-600', change: `${pendingCount} pending`, trend: 'up' },
                      { label: 'Active Users', value: animatedStats.users, icon: Users, color: 'from-pink-500 to-rose-600', change: `${verifiedUsers} verified`, trend: 'up' },
                      { label: 'Total Earnings', value: `₹${animatedStats.earnings.toLocaleString()}`, icon: DollarSign, color: 'from-green-500 to-emerald-600', change: '+12% this month', trend: 'up' },
                      { label: 'Total Streams', value: animatedStats.streams.toLocaleString(), icon: Play, color: 'from-cyan-500 to-blue-600', change: '+18% this week', trend: 'up' }
                    ].map((stat, idx) => {
                      const Icon = stat.icon;
                      return (
                        <Card key={idx} className="bg-white/5 backdrop-blur-xl border-white/10 hover:border-white/30 transition-all duration-300 group hover:scale-[1.02]">
                          <CardContent className="p-5">
                            <div className="flex items-start justify-between mb-3">
                              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform`}>
                                <Icon className="w-6 h-6 text-white" />
                              </div>
                              <div className="flex items-center gap-1 text-green-400 text-sm">
                                <ArrowUpRight className="w-4 h-4" />
                              </div>
                            </div>
                            <p className="text-2xl lg:text-3xl font-bold text-white mb-1">{stat.value}</p>
                            <div className="flex items-center justify-between">
                              <p className="text-sm text-gray-400">{stat.label}</p>
                              <span className="text-xs text-green-400">{stat.change}</span>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>

                  {/* Quick Actions */}
                  <Card className="bg-white/5 backdrop-blur-xl border-white/10">
                    <CardHeader>
                      <CardTitle className="text-white flex items-center gap-2">
                        <Zap className="w-5 h-5 text-yellow-400" /> Quick Actions
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                        {[
                          { label: 'Review Tracks', icon: Music, color: 'from-violet-500 to-purple-600', action: () => setMainView('tracks') },
                          { label: 'User Management', icon: Users, color: 'from-pink-500 to-rose-600', action: () => setMainView('users') },
                          { label: 'Withdrawals', icon: Wallet, color: 'from-green-500 to-emerald-600', action: () => setMainView('withdrawals') },
                          { label: 'KYC Verification', icon: ScanFace, color: 'from-orange-500 to-amber-600', action: () => setMainView('kyc') },
                          { label: 'Blue Tick', icon: ShieldCheck, color: 'from-blue-500 to-cyan-600', action: () => setMainView('verification') },
                          { label: 'Send Notification', icon: Bell, color: 'from-indigo-500 to-purple-600', action: () => setShowNotificationDialog(true) },
                          { label: 'VEVO Manager', icon: Youtube, color: 'from-red-500 to-red-600', action: () => setMainView('vevo') },
                          { label: 'Certificates', icon: Award, color: 'from-yellow-500 to-amber-600', action: () => setMainView('certificates') },
                          { label: 'Support Tickets', icon: MessageSquare, color: 'from-cyan-500 to-blue-600', action: () => setMainView('support') },
                          { label: 'Email System', icon: Mail, color: 'from-purple-500 to-violet-600', action: () => setMainView('email') },
                          { label: 'Analytics', icon: BarChart3, color: 'from-teal-500 to-green-600', action: () => setMainView('analytics') },
                          { label: 'Settings', icon: Settings, color: 'from-gray-500 to-slate-600', action: () => setMainView('settings') }
                        ].map((action, idx) => {
                          const Icon = action.icon;
                          return (
                            <button
                              key={idx}
                              onClick={action.action}
                              className="group p-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 transition-all duration-300 hover:scale-105 text-center"
                            >
                              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${action.color} flex items-center justify-center mx-auto mb-2 group-hover:scale-110 group-hover:rotate-6 transition-all duration-300 shadow-lg`}>
                                <Icon className="w-6 h-6 text-white" />
                              </div>
                              <p className="text-xs text-white/80 group-hover:text-white font-medium">{action.label}</p>
                            </button>
                          );
                        })}
                      </div>
                    </CardContent>
                  </Card>

                  {/* Recent Activity */}
                  <div className="grid lg:grid-cols-2 gap-6">
                    {/* Recent Tracks */}
                    <Card className="bg-white/5 backdrop-blur-xl border-white/10">
                      <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle className="text-white flex items-center gap-2">
                          <Music className="w-5 h-5 text-purple-400" /> Recent Tracks
                        </CardTitle>
                        <Button variant="ghost" size="sm" onClick={() => setMainView('tracks')} className="text-purple-400">
                          View All <ChevronRight className="w-4 h-4 ml-1" />
                        </Button>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          {tracks.slice(0, 5).map((track) => (
                            <div key={track._row_id} className="flex items-center gap-3 p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-all group cursor-pointer">
                              <div className="w-12 h-12 rounded-lg overflow-hidden bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center flex-shrink-0">
                                {track.cover_art ? (
                                  <img src={track.cover_art} alt={track.title} className="w-full h-full object-cover" />
                                ) : (
                                  <Music className="w-6 h-6 text-white/50" />
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-white truncate">{track.title}</p>
                                <p className="text-xs text-gray-400 truncate">{track.singer || 'Unknown'}</p>
                              </div>
                              <Badge className={`text-xs ${statusColors[track.status]}`}>{track.status}</Badge>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>

                    {/* Pending Withdrawals */}
                    <Card className="bg-white/5 backdrop-blur-xl border-white/10">
                      <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle className="text-white flex items-center gap-2">
                          <Wallet className="w-5 h-5 text-green-400" /> Pending Withdrawals
                        </CardTitle>
                        <Button variant="ghost" size="sm" onClick={() => setMainView('withdrawals')} className="text-green-400">
                          View All <ChevronRight className="w-4 h-4 ml-1" />
                        </Button>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          {pendingWithdrawals.length > 0 ? pendingWithdrawals.slice(0, 5).map((w) => (
                            <div key={w._row_id} className="flex items-center justify-between p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-all">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center">
                                  <DollarSign className="w-5 h-5 text-green-400" />
                                </div>
                                <div>
                                  <p className="text-sm text-white font-medium">₹{w.amount.toLocaleString()}</p>
                                  <p className="text-xs text-gray-400">{w.payment_method}</p>
                                </div>
                              </div>
                              <div className="flex gap-2">
                                <Button size="sm" className="bg-green-600 hover:bg-green-700 h-8" onClick={() => handleWithdrawalStatus(w._row_id, 'approved')}>
                                  <CheckCircle className="w-4 h-4" />
                                </Button>
                                <Button size="sm" variant="destructive" className="h-8" onClick={() => handleWithdrawalStatus(w._row_id, 'rejected')}>
                                  <XCircle className="w-4 h-4" />
                                </Button>
                              </div>
                            </div>
                          )) : (
                            <div className="text-center py-8">
                              <Wallet className="w-12 h-12 text-gray-500 mx-auto mb-3" />
                              <p className="text-gray-400">No pending withdrawals</p>
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              )}

              {/* Tracks Management */}
              {mainView === 'tracks' && (
                <div className="space-y-6 animate-fade-in">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                      <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                        <Music className="w-6 h-6 text-purple-400" /> Track Management
                      </h2>
                      <p className="text-gray-400 text-sm mt-1">{tracks.length} total tracks • {pendingCount} pending review</p>
                    </div>
                  </div>

                  <Tabs value={activeTab} onValueChange={setActiveTab}>
                    <TabsList className="bg-black/20 border border-white/10">
                      <TabsTrigger value="pending" className="text-white data-[state=active]:bg-yellow-500/20">
                        Pending ({pendingCount})
                      </TabsTrigger>
                      <TabsTrigger value="live" className="text-white data-[state=active]:bg-green-500/20">
                        Live ({liveCount})
                      </TabsTrigger>
                      <TabsTrigger value="rejected" className="text-white data-[state=active]:bg-red-500/20">
                        Rejected ({rejectedCount})
                      </TabsTrigger>
                      <TabsTrigger value="all" className="text-white data-[state=active]:bg-purple-500/20">
                        All ({tracks.length})
                      </TabsTrigger>
                    </TabsList>

                    <TabsContent value={activeTab} className="mt-4">
                      <div className="space-y-3">
                        {tracks.filter(track => {
                          const matchesStatus = activeTab === 'all' || track.status === activeTab || (activeTab === 'live' && track.status === 'approved');
                          const matchesSearch = track.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                                               track.singer?.toLowerCase().includes(searchQuery.toLowerCase());
                          return matchesStatus && matchesSearch;
                        }).map((track) => (
                          <Card key={track._row_id} className="bg-white/5 border-white/10 hover:border-white/20 transition-all">
                            <CardContent className="p-4">
                              <div className="flex items-center gap-4">
                                <div className="w-16 h-16 rounded-xl overflow-hidden bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center flex-shrink-0">
                                  {track.cover_art ? (
                                    <img src={track.cover_art} alt={track.title} className="w-full h-full object-cover" />
                                  ) : (
                                    <Music className="w-8 h-8 text-white/50" />
                                  )}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <h3 className="font-semibold text-white truncate">{track.title}</h3>
                                  <p className="text-sm text-gray-400">by {track.singer || 'Unknown'} • {track.genre || 'Unknown'}</p>
                                  <div className="flex items-center gap-4 mt-1">
                                    <span className="text-xs text-gray-500 flex items-center gap-1">
                                      <Play className="w-3 h-3" /> {(track.streams || 0).toLocaleString()}
                                    </span>
                                    <span className="text-xs text-gray-500 flex items-center gap-1">
                                      <DollarSign className="w-3 h-3" /> ₹{(track.earnings || 0).toFixed(2)}
                                    </span>
                                    {track.label && (
                                      <span className="text-xs text-gray-500 flex items-center gap-1">
                                        <Building2 className="w-3 h-3" /> {track.label}
                                      </span>
                                    )}
                                  </div>
                                </div>
                                <div className="flex items-center gap-2 flex-shrink-0">
                                  <Badge className={`${statusColors[track.status]}`}>{track.status}</Badge>
                                  {track.status === 'pending' && (
                                    <>
                                      <Button
                                        size="sm"
                                        onClick={() => handleStatusChange(track._row_id, 'live')}
                                        disabled={processingId === track._row_id}
                                        className="bg-green-600 hover:bg-green-700"
                                      >
                                        {processingId === track._row_id ? <Loader className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                                      </Button>
                                      <Button
                                        size="sm"
                                        variant="destructive"
                                        onClick={() => { setRejectTrackId(track._row_id); setShowRejectDialog(true); }}
                                        disabled={processingId === track._row_id}
                                      >
                                        <XCircle className="w-4 h-4" />
                                      </Button>
                                    </>
                                  )}
                                  <Button size="sm" variant="outline" onClick={() => { setSelectedTrack(track); setShowDetailDialog(true); }}>
                                    <Eye className="w-4 h-4" />
                                  </Button>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                        {tracks.filter(t => activeTab === 'all' || t.status === activeTab).length === 0 && (
                          <div className="text-center py-12">
                            <Music className="w-16 h-16 text-gray-500 mx-auto mb-4" />
                            <p className="text-gray-400">No tracks found in this category</p>
                          </div>
                        )}
                      </div>
                    </TabsContent>
                  </Tabs>
                </div>
              )}

              {/* Users Management */}
              {mainView === 'users' && (
                <div className="space-y-6 animate-fade-in">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                      <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                        <Users className="w-6 h-6 text-pink-400" /> User Management
                      </h2>
                      <p className="text-gray-400 text-sm mt-1">{userProfiles.length} total users • {verifiedUsers} verified</p>
                    </div>
                  </div>

                  <div className="grid gap-4">
                    {userProfiles.filter(u => 
                      u.display_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                      u.email?.toLowerCase().includes(searchQuery.toLowerCase())
                    ).map((user) => (
                      <Card key={user._row_id} className="bg-white/5 border-white/10 hover:border-white/20 transition-all">
                        <CardContent className="p-4">
                          <div className="flex items-center gap-4">
                            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-pink-500 to-rose-600 flex items-center justify-center text-white text-xl font-bold">
                              {(user.display_name || 'U')[0].toUpperCase()}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <h3 className="font-semibold text-white truncate">{user.display_name || 'Unknown User'}</h3>
                                {user.blue_tick_verified && (
                                  <Badge className="bg-blue-500 text-white text-xs">
                                    <CheckCircle2 className="w-3 h-3 mr-1" /> Verified
                                  </Badge>
                                )}
                              </div>
                              <p className="text-sm text-gray-400">{user.email}</p>
                              <div className="flex items-center gap-3 mt-1">
                                <Badge className="text-xs bg-purple-500/20 text-purple-400">{user.account_type || 'artist'}</Badge>
                                <Badge className={`text-xs ${user.kyc_status === 'verified' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'}`}>
                                  KYC: {user.kyc_status || 'pending'}
                                </Badge>
                              </div>
                            </div>
                            <div className="flex items-center gap-2 flex-shrink-0">
                              <Button
                                size="sm"
                                variant={user.blue_tick_verified ? "outline" : "default"}
                                onClick={() => handleUserVerification(user._row_id, 'blue_tick_verified', !user.blue_tick_verified)}
                                className={user.blue_tick_verified ? "border-blue-500/50 text-blue-400" : "bg-blue-600 hover:bg-blue-700"}
                              >
                                <ShieldCheck className="w-4 h-4 mr-1" />
                                {user.blue_tick_verified ? 'Verified' : 'Verify'}
                              </Button>
                              <Button size="sm" variant="outline" onClick={() => { setSelectedUser(user); setShowUserDetailDialog(true); }}>
                                <Eye className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              {/* Withdrawals */}
              {mainView === 'withdrawals' && (
                <div className="space-y-6 animate-fade-in">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                      <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                        <Wallet className="w-6 h-6 text-green-400" /> Withdrawal Requests
                      </h2>
                      <p className="text-gray-400 text-sm mt-1">{withdrawals.length} total • {pendingWithdrawals.length} pending</p>
                    </div>
                  </div>

                  <div className="grid gap-4">
                    {withdrawals.map((w) => (
                      <Card key={w._row_id} className="bg-white/5 border-white/10 hover:border-white/20 transition-all">
                        <CardContent className="p-4">
                          <div className="flex items-center gap-4">
                            <div className={`w-14 h-14 rounded-xl flex items-center justify-center ${
                              w.status === 'approved' ? 'bg-green-500/20' : w.status === 'rejected' ? 'bg-red-500/20' : 'bg-yellow-500/20'
                            }`}>
                              <DollarSign className={`w-7 h-7 ${
                                w.status === 'approved' ? 'text-green-400' : w.status === 'rejected' ? 'text-red-400' : 'text-yellow-400'
                              }`} />
                            </div>
                            <div className="flex-1">
                              <h3 className="font-bold text-2xl text-white">₹{w.amount.toLocaleString()}</h3>
                              <p className="text-sm text-gray-400">{w.payment_method} • {w.account_details || 'No details'}</p>
                            </div>
                            <Badge className={`${statusColors[w.status] || statusColors.pending}`}>{w.status}</Badge>
                            {w.status === 'pending' && (
                              <div className="flex gap-2">
                                <Button size="sm" className="bg-green-600 hover:bg-green-700" onClick={() => handleWithdrawalStatus(w._row_id, 'approved')}>
                                  <CheckCircle className="w-4 h-4 mr-1" /> Approve
                                </Button>
                                <Button size="sm" variant="destructive" onClick={() => handleWithdrawalStatus(w._row_id, 'rejected')}>
                                  <XCircle className="w-4 h-4 mr-1" /> Reject
                                </Button>
                              </div>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                    {withdrawals.length === 0 && (
                      <div className="text-center py-12">
                        <Wallet className="w-16 h-16 text-gray-500 mx-auto mb-4" />
                        <p className="text-gray-400">No withdrawal requests</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* KYC Manager */}
              {mainView === 'kyc' && (
                <div className="space-y-6 animate-fade-in">
                  <div>
                    <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                      <ScanFace className="w-6 h-6 text-orange-400" /> KYC Verification Manager
                    </h2>
                    <p className="text-gray-400 text-sm mt-1">Review and approve KYC documents</p>
                  </div>

                  <div className="grid gap-4">
                    {userProfiles.filter(u => u.kyc_status !== 'verified').map((user) => (
                      <Card key={user._row_id} className="bg-white/5 border-white/10">
                        <CardContent className="p-4">
                          <div className="flex items-center gap-4">
                            <div className="w-14 h-14 rounded-full bg-orange-500/20 flex items-center justify-center">
                              <ScanFace className="w-7 h-7 text-orange-400" />
                            </div>
                            <div className="flex-1">
                              <h3 className="font-semibold text-white">{user.display_name || 'Unknown'}</h3>
                              <p className="text-sm text-gray-400">{user.email}</p>
                              <Badge className="mt-1 bg-yellow-500/20 text-yellow-400">KYC: {user.kyc_status || 'pending'}</Badge>
                            </div>
                            <div className="flex gap-2">
                              <Button size="sm" className="bg-green-600 hover:bg-green-700" onClick={() => handleUserVerification(user._row_id, 'kyc_status', 'verified')}>
                                <CheckCircle className="w-4 h-4 mr-1" /> Approve
                              </Button>
                              <Button size="sm" variant="destructive" onClick={() => handleUserVerification(user._row_id, 'kyc_status', 'rejected')}>
                                <XCircle className="w-4 h-4 mr-1" /> Reject
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                    {userProfiles.filter(u => u.kyc_status !== 'verified').length === 0 && (
                      <div className="text-center py-12">
                        <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto mb-4" />
                        <p className="text-gray-400">All KYC applications verified!</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Blue Tick Verification */}
              {mainView === 'verification' && (
                <div className="space-y-6 animate-fade-in">
                  <div>
                    <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                      <ShieldCheck className="w-6 h-6 text-blue-400" /> Blue Tick Verification
                    </h2>
                    <p className="text-gray-400 text-sm mt-1">Manage verified artist badges</p>
                  </div>

                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {userProfiles.map((user) => (
                      <Card key={user._row_id} className={`bg-white/5 border-white/10 hover:border-white/20 transition-all ${user.blue_tick_verified ? 'border-blue-500/30' : ''}`}>
                        <CardContent className="p-5 text-center">
                          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center mx-auto mb-3 text-2xl font-bold text-white">
                            {(user.display_name || 'U')[0].toUpperCase()}
                          </div>
                          <div className="flex items-center justify-center gap-2 mb-2">
                            <h3 className="font-semibold text-white">{user.display_name || 'Unknown'}</h3>
                            {user.blue_tick_verified && <CheckCircle2 className="w-5 h-5 text-blue-400" />}
                          </div>
                          <p className="text-sm text-gray-400 mb-3">{user.account_type || 'artist'}</p>
                          <Button
                            size="sm"
                            className={user.blue_tick_verified ? "bg-red-600 hover:bg-red-700 w-full" : "bg-blue-600 hover:bg-blue-700 w-full"}
                            onClick={() => handleUserVerification(user._row_id, 'blue_tick_verified', !user.blue_tick_verified)}
                          >
                            {user.blue_tick_verified ? (
                              <><XCircle className="w-4 h-4 mr-1" /> Remove Badge</>
                            ) : (
                              <><CheckCircle2 className="w-4 h-4 mr-1" /> Give Blue Tick</>
                            )}
                          </Button>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              {/* Support Tickets */}
              {mainView === 'support' && (
                <div className="space-y-6 animate-fade-in">
                  <div>
                    <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                      <MessageSquare className="w-6 h-6 text-cyan-400" /> Support Tickets
                    </h2>
                    <p className="text-gray-400 text-sm mt-1">Manage user support requests</p>
                  </div>

                  {supportTickets.length > 0 ? (
                    <div className="grid gap-4">
                      {supportTickets.map((ticket) => (
                        <Card key={ticket._row_id} className="bg-white/5 border-white/10">
                          <CardContent className="p-4">
                            <div className="flex items-start gap-4">
                              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                                ticket.priority === 'high' ? 'bg-red-500/20' : ticket.priority === 'medium' ? 'bg-yellow-500/20' : 'bg-blue-500/20'
                              }`}>
                                <MessageSquare className={`w-6 h-6 ${
                                  ticket.priority === 'high' ? 'text-red-400' : ticket.priority === 'medium' ? 'text-yellow-400' : 'text-blue-400'
                                }`} />
                              </div>
                              <div className="flex-1">
                                <h3 className="font-semibold text-white">{ticket.subject}</h3>
                                <p className="text-sm text-gray-400 line-clamp-2">{ticket.message}</p>
                                <div className="flex gap-2 mt-2">
                                  <Badge className={ticket.status === 'open' ? 'bg-green-500/20 text-green-400' : 'bg-gray-500/20 text-gray-400'}>
                                    {ticket.status}
                                  </Badge>
                                  <Badge className={
                                    ticket.priority === 'high' ? 'bg-red-500/20 text-red-400' : 
                                    ticket.priority === 'medium' ? 'bg-yellow-500/20 text-yellow-400' : 'bg-blue-500/20 text-blue-400'
                                  }>
                                    {ticket.priority} priority
                                  </Badge>
                                </div>
                              </div>
                              <Button size="sm" variant="outline">Reply</Button>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <MessageSquare className="w-16 h-16 text-gray-500 mx-auto mb-4" />
                      <p className="text-gray-400">No support tickets</p>
                    </div>
                  )}
                </div>
              )}

              {/* Notifications */}
              {mainView === 'notifications' && (
                <div className="space-y-6 animate-fade-in">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                        <Bell className="w-6 h-6 text-yellow-400" /> Notification Manager
                      </h2>
                      <p className="text-gray-400 text-sm mt-1">Send notifications to users</p>
                    </div>
                    <Button onClick={() => setShowNotificationDialog(true)} className="bg-gradient-to-r from-yellow-500 to-orange-600">
                      <Plus className="w-4 h-4 mr-2" /> Send New
                    </Button>
                  </div>

                  <div className="grid gap-4">
                    {notifications.map((notif) => (
                      <Card key={notif._row_id} className="bg-white/5 border-white/10">
                        <CardContent className="p-4">
                          <div className="flex items-start gap-4">
                            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                              notif.type === 'success' ? 'bg-green-500/20' : notif.type === 'warning' ? 'bg-yellow-500/20' : 'bg-blue-500/20'
                            }`}>
                              <Bell className={`w-6 h-6 ${
                                notif.type === 'success' ? 'text-green-400' : notif.type === 'warning' ? 'text-yellow-400' : 'text-blue-400'
                              }`} />
                            </div>
                            <div className="flex-1">
                              <h3 className="font-semibold text-white">{notif.title}</h3>
                              <p className="text-sm text-gray-400">{notif.message}</p>
                              <div className="flex gap-2 mt-2">
                                <Badge className="bg-purple-500/20 text-purple-400">{notif.target_users}</Badge>
                                <Badge className="bg-gray-500/20 text-gray-400">{notif.type}</Badge>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                    {notifications.length === 0 && (
                      <div className="text-center py-12">
                        <Bell className="w-16 h-16 text-gray-500 mx-auto mb-4" />
                        <p className="text-gray-400 mb-4">No notifications sent yet</p>
                        <Button onClick={() => setShowNotificationDialog(true)} className="bg-gradient-to-r from-yellow-500 to-orange-600">
                          <Plus className="w-4 h-4 mr-2" /> Send First Notification
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Analytics */}
              {mainView === 'analytics' && (
                <div className="space-y-6 animate-fade-in">
                  <div>
                    <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                      <BarChart3 className="w-6 h-6 text-teal-400" /> Platform Analytics
                    </h2>
                    <p className="text-gray-400 text-sm mt-1">Detailed platform statistics</p>
                  </div>

                  <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {[
                      { label: 'Total Revenue', value: `₹${totalEarnings.toLocaleString()}`, icon: DollarSign, color: 'from-green-500 to-emerald-600', change: '+15%' },
                      { label: 'Total Streams', value: totalStreams.toLocaleString(), icon: Play, color: 'from-blue-500 to-cyan-600', change: '+22%' },
                      { label: 'Active Artists', value: userProfiles.length, icon: Users, color: 'from-pink-500 to-rose-600', change: '+8%' },
                      { label: 'Live Tracks', value: liveCount, icon: Music, color: 'from-purple-500 to-violet-600', change: '+12%' }
                    ].map((stat, idx) => {
                      const Icon = stat.icon;
                      return (
                        <Card key={idx} className="bg-white/5 border-white/10">
                          <CardContent className="p-5">
                            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center mb-3`}>
                              <Icon className="w-6 h-6 text-white" />
                            </div>
                            <p className="text-2xl font-bold text-white">{stat.value}</p>
                            <div className="flex items-center justify-between mt-1">
                              <p className="text-sm text-gray-400">{stat.label}</p>
                              <span className="text-xs text-green-400 flex items-center gap-1">
                                <ArrowUpRight className="w-3 h-3" /> {stat.change}
                              </span>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>

                  {/* Platform Distribution */}
                  <Card className="bg-white/5 border-white/10">
                    <CardHeader>
                      <CardTitle className="text-white">Platform Distribution</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {[
                        { name: 'Spotify', percent: 35, color: 'from-green-500 to-green-600' },
                        { name: 'Apple Music', percent: 25, color: 'from-pink-500 to-pink-600' },
                        { name: 'YouTube Music', percent: 20, color: 'from-red-500 to-red-600' },
                        { name: 'JioSaavn', percent: 12, color: 'from-blue-500 to-blue-600' },
                        { name: 'Others', percent: 8, color: 'from-gray-500 to-gray-600' }
                      ].map((platform, idx) => (
                        <div key={idx} className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span className="text-white">{platform.name}</span>
                            <span className="text-gray-400">{platform.percent}%</span>
                          </div>
                          <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                            <div className={`h-full bg-gradient-to-r ${platform.color} rounded-full`} style={{ width: `${platform.percent}%` }} />
                          </div>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                </div>
              )}

              {/* VEVO Manager */}
              {mainView === 'vevo' && (
                <div className="space-y-6 animate-fade-in">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                        <Youtube className="w-6 h-6 text-red-500" /> VEVO Channel Manager
                      </h2>
                      <p className="text-gray-400 text-sm mt-1">Manage VEVO distribution requests</p>
                    </div>
                    <Badge className="bg-red-500 text-white">VEVO Partner</Badge>
                  </div>

                  <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {[
                      { label: 'Active Channels', value: '24', icon: Youtube, color: 'from-red-500 to-red-600' },
                      { label: 'Total Views', value: '2.5M', icon: Eye, color: 'from-blue-500 to-cyan-600' },
                      { label: 'Subscribers', value: '45K', icon: Users, color: 'from-pink-500 to-rose-600' },
                      { label: 'Revenue', value: '₹1.2L', icon: DollarSign, color: 'from-green-500 to-emerald-600' }
                    ].map((stat, idx) => {
                      const Icon = stat.icon;
                      return (
                        <Card key={idx} className="bg-white/5 border-white/10">
                          <CardContent className="p-5">
                            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center mb-3`}>
                              <Icon className="w-6 h-6 text-white" />
                            </div>
                            <p className="text-2xl font-bold text-white">{stat.value}</p>
                            <p className="text-sm text-gray-400">{stat.label}</p>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>

                  <Card className="bg-white/5 border-white/10">
                    <CardHeader>
                      <CardTitle className="text-white">VEVO Distribution Queue</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-center py-8">
                        <Youtube className="w-16 h-16 text-red-500 mx-auto mb-4" />
                        <p className="text-gray-400">No pending VEVO requests</p>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}

              {/* Certificates */}
              {mainView === 'certificates' && (
                <div className="space-y-6 animate-fade-in">
                  <div>
                    <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                      <Award className="w-6 h-6 text-yellow-400" /> Certificate Manager
                    </h2>
                    <p className="text-gray-400 text-sm mt-1">Issue and manage artist certificates</p>
                  </div>

                  <Card className="bg-white/5 border-white/10">
                    <CardContent className="p-6 text-center">
                      <Award className="w-20 h-20 text-yellow-400 mx-auto mb-4" />
                      <h3 className="text-xl font-bold text-white mb-2">Certificate Generator</h3>
                      <p className="text-gray-400 mb-4">Generate official artist/label certificates</p>
                      <Button className="bg-gradient-to-r from-yellow-500 to-orange-600">
                        <Plus className="w-4 h-4 mr-2" /> Generate Certificate
                      </Button>
                    </CardContent>
                  </Card>
                </div>
              )}

              {/* Forms Manager */}
              {mainView === 'forms' && (
                <div className="space-y-6 animate-fade-in">
                  <div>
                    <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                      <FileText className="w-6 h-6 text-emerald-400" /> Forms Manager
                    </h2>
                    <p className="text-gray-400 text-sm mt-1">Manage artist and label forms</p>
                  </div>

                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {[
                      { label: 'Distribution Agreement', icon: FileText, count: 12 },
                      { label: 'Artist Registration', icon: User, count: 8 },
                      { label: 'Label Registration', icon: Building2, count: 5 },
                      { label: 'Copyright Forms', icon: Shield, count: 3 },
                      { label: 'Takedown Requests', icon: AlertCircle, count: 2 },
                      { label: 'VEVO Applications', icon: Youtube, count: 4 }
                    ].map((form, idx) => {
                      const Icon = form.icon;
                      return (
                        <Card key={idx} className="bg-white/5 border-white/10 hover:border-white/20 transition-all cursor-pointer group">
                          <CardContent className="p-5">
                            <div className="flex items-center gap-4">
                              <div className="w-12 h-12 rounded-xl bg-emerald-500/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                                <Icon className="w-6 h-6 text-emerald-400" />
                              </div>
                              <div className="flex-1">
                                <h3 className="font-medium text-white">{form.label}</h3>
                                <p className="text-sm text-gray-400">{form.count} submissions</p>
                              </div>
                              <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-white" />
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Takedowns */}
              {mainView === 'takedowns' && (
                <div className="space-y-6 animate-fade-in">
                  <div>
                    <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                      <AlertCircle className="w-6 h-6 text-red-400" /> Takedown Requests
                    </h2>
                    <p className="text-gray-400 text-sm mt-1">Manage content removal requests</p>
                  </div>

                  <Card className="bg-white/5 border-white/10">
                    <CardContent className="p-6 text-center">
                      <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto mb-4" />
                      <p className="text-gray-400">No pending takedown requests</p>
                    </CardContent>
                  </Card>
                </div>
              )}

              {/* Distribution Agreements */}
              {mainView === 'agreements' && (
                <DistributionAgreementsUltra />
              )}

              {/* Email System */}
              {mainView === 'email' && (
                <div className="space-y-6 animate-fade-in">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                        <Mail className="w-6 h-6 text-blue-400" /> Email System
                      </h2>
                      <p className="text-gray-400 text-sm mt-1">Send emails to users</p>
                    </div>
                    <Link to="/admin/email-management">
                      <Button className="bg-gradient-to-r from-blue-500 to-indigo-600">
                        <ExternalLink className="w-4 h-4 mr-2" /> Open Email Manager
                      </Button>
                    </Link>
                  </div>

                  <div className="grid sm:grid-cols-3 gap-4">
                    {[
                      { label: 'Welcome Email', icon: Mail, desc: 'New user registration' },
                      { label: 'Track Approved', icon: CheckCircle, desc: 'Track status update' },
                      { label: 'Payment Sent', icon: DollarSign, desc: 'Withdrawal confirmation' }
                    ].map((template, idx) => {
                      const Icon = template.icon;
                      return (
                        <Card key={idx} className="bg-white/5 border-white/10 hover:border-white/20 transition-all cursor-pointer">
                          <CardContent className="p-5">
                            <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center mb-3">
                              <Icon className="w-6 h-6 text-blue-400" />
                            </div>
                            <h3 className="font-medium text-white">{template.label}</h3>
                            <p className="text-sm text-gray-400">{template.desc}</p>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Settings */}
              {mainView === 'settings' && (
                <div className="space-y-6 animate-fade-in">
                  <div>
                    <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                      <Settings className="w-6 h-6 text-gray-400" /> Admin Settings
                    </h2>
                    <p className="text-gray-400 text-sm mt-1">Configure platform settings</p>
                  </div>

                  <div className="grid gap-4">
                    {[
                      { label: 'Platform Maintenance Mode', desc: 'Temporarily disable user access', enabled: false },
                      { label: 'Auto-approve Tracks', desc: 'Skip manual review for verified artists', enabled: false },
                      { label: 'Email Notifications', desc: 'Send automatic email updates', enabled: true },
                      { label: 'Two-Factor Authentication', desc: 'Require 2FA for admin access', enabled: true }
                    ].map((setting, idx) => (
                      <Card key={idx} className="bg-white/5 border-white/10">
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div>
                              <h3 className="font-medium text-white">{setting.label}</h3>
                              <p className="text-sm text-gray-400">{setting.desc}</p>
                            </div>
                            <Switch checked={setting.enabled} />
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {/* Reject Track Dialog */}
      <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <DialogContent className="bg-slate-900 border-white/10">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <XCircle className="w-5 h-5 text-red-400" /> Reject Track
            </DialogTitle>
            <DialogDescription className="text-gray-400">
              Provide a reason for rejection. The artist will be notified.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label className="text-gray-300">Rejection Reason</Label>
              <Textarea
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="E.g., Audio quality issues, copyright concerns..."
                className="bg-white/5 border-white/10 mt-2 min-h-[120px] text-white"
              />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowRejectDialog(false)}>Cancel</Button>
            <Button 
              variant="destructive" 
              onClick={() => rejectTrackId && handleStatusChange(rejectTrackId, 'rejected', rejectionReason)}
              disabled={!rejectionReason.trim()}
            >
              <XCircle className="w-4 h-4 mr-2" /> Reject & Notify
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Track Detail Dialog */}
      <Dialog open={showDetailDialog} onOpenChange={setShowDetailDialog}>
        <DialogContent className="bg-slate-900 border-white/10 max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <Music className="w-5 h-5 text-purple-400" /> Track Details
            </DialogTitle>
          </DialogHeader>
          {selectedTrack && (
            <div className="space-y-4">
              <div className="flex gap-4">
                <div className="w-32 h-32 rounded-xl overflow-hidden bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center flex-shrink-0">
                  {selectedTrack.cover_art ? (
                    <img src={selectedTrack.cover_art} alt={selectedTrack.title} className="w-full h-full object-cover" />
                  ) : (
                    <Music className="w-12 h-12 text-white/50" />
                  )}
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-white">{selectedTrack.title}</h3>
                  <p className="text-gray-400">{selectedTrack.singer || 'Unknown Artist'}</p>
                  <div className="flex flex-wrap gap-2 mt-3">
                    <Badge className={statusColors[selectedTrack.status]}>{selectedTrack.status}</Badge>
                    {selectedTrack.genre && <Badge className="bg-purple-500/20 text-purple-400">{selectedTrack.genre}</Badge>}
                    {selectedTrack.label && <Badge className="bg-blue-500/20 text-blue-400">{selectedTrack.label}</Badge>}
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-white/5">
                  <p className="text-sm text-gray-400">Streams</p>
                  <p className="text-2xl font-bold text-white">{(selectedTrack.streams || 0).toLocaleString()}</p>
                </div>
                <div className="p-4 rounded-xl bg-white/5">
                  <p className="text-sm text-gray-400">Earnings</p>
                  <p className="text-2xl font-bold text-green-400">₹{(selectedTrack.earnings || 0).toLocaleString()}</p>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Send Notification Dialog */}
      <Dialog open={showNotificationDialog} onOpenChange={setShowNotificationDialog}>
        <DialogContent className="bg-slate-900 border-white/10">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <Bell className="w-5 h-5 text-yellow-400" /> Send Notification
            </DialogTitle>
            <DialogDescription className="text-gray-400">
              Send a notification to all users or specific groups.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label className="text-gray-300">Title</Label>
              <Input
                value={newNotification.title}
                onChange={(e) => setNewNotification({ ...newNotification, title: e.target.value })}
                placeholder="Notification title"
                className="bg-white/5 border-white/10 mt-1 text-white"
              />
            </div>
            <div>
              <Label className="text-gray-300">Message</Label>
              <Textarea
                value={newNotification.message}
                onChange={(e) => setNewNotification({ ...newNotification, message: e.target.value })}
                placeholder="Notification message..."
                className="bg-white/5 border-white/10 mt-1 min-h-[100px] text-white"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-gray-300">Type</Label>
                <Select value={newNotification.type} onValueChange={(v) => setNewNotification({ ...newNotification, type: v })}>
                  <SelectTrigger className="bg-white/5 border-white/10 mt-1 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-900 border-white/10">
                    <SelectItem value="info">Info</SelectItem>
                    <SelectItem value="success">Success</SelectItem>
                    <SelectItem value="warning">Warning</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-gray-300">Target</Label>
                <Select value={newNotification.target} onValueChange={(v) => setNewNotification({ ...newNotification, target: v })}>
                  <SelectTrigger className="bg-white/5 border-white/10 mt-1 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-900 border-white/10">
                    <SelectItem value="all">All Users</SelectItem>
                    <SelectItem value="artists">Artists Only</SelectItem>
                    <SelectItem value="labels">Labels Only</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowNotificationDialog(false)}>Cancel</Button>
            <Button 
              onClick={handleSendNotification}
              className="bg-gradient-to-r from-yellow-500 to-orange-600"
              disabled={!newNotification.title || !newNotification.message}
            >
              <Send className="w-4 h-4 mr-2" /> Send Notification
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* User Detail Dialog */}
      <Dialog open={showUserDetailDialog} onOpenChange={setShowUserDetailDialog}>
        <DialogContent className="bg-slate-900 border-white/10 max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <User className="w-5 h-5 text-pink-400" /> User Details
            </DialogTitle>
          </DialogHeader>
          {selectedUser && (
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-pink-500 to-rose-600 flex items-center justify-center text-2xl font-bold text-white">
                  {(selectedUser.display_name || 'U')[0].toUpperCase()}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-bold text-white">{selectedUser.display_name || 'Unknown'}</h3>
                    {selectedUser.blue_tick_verified && <CheckCircle2 className="w-5 h-5 text-blue-400" />}
                  </div>
                  <p className="text-gray-400">{selectedUser.email}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-lg bg-white/5">
                  <p className="text-xs text-gray-400">Account Type</p>
                  <p className="text-white font-medium">{selectedUser.account_type || 'Artist'}</p>
                </div>
                <div className="p-3 rounded-lg bg-white/5">
                  <p className="text-xs text-gray-400">KYC Status</p>
                  <p className={`font-medium ${selectedUser.kyc_status === 'verified' ? 'text-green-400' : 'text-yellow-400'}`}>
                    {selectedUser.kyc_status || 'Pending'}
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-white/5">
                  <p className="text-xs text-gray-400">Blue Tick</p>
                  <p className={`font-medium ${selectedUser.blue_tick_verified ? 'text-blue-400' : 'text-gray-400'}`}>
                    {selectedUser.blue_tick_verified ? 'Verified' : 'Not Verified'}
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-white/5">
                  <p className="text-xs text-gray-400">Phone</p>
                  <p className="text-white">{selectedUser.phone || 'Not provided'}</p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button 
                  className={selectedUser.blue_tick_verified ? "flex-1 bg-red-600" : "flex-1 bg-blue-600"} 
                  onClick={() => handleUserVerification(selectedUser._row_id, 'blue_tick_verified', !selectedUser.blue_tick_verified)}
                >
                  {selectedUser.blue_tick_verified ? 'Remove Blue Tick' : 'Give Blue Tick'}
                </Button>
                <Button 
                  className={selectedUser.kyc_status === 'verified' ? "flex-1 bg-gray-600" : "flex-1 bg-green-600"} 
                  onClick={() => handleUserVerification(selectedUser._row_id, 'kyc_status', 'verified')}
                  disabled={selectedUser.kyc_status === 'verified'}
                >
                  {selectedUser.kyc_status === 'verified' ? 'KYC Verified' : 'Verify KYC'}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminDashboardV4;
