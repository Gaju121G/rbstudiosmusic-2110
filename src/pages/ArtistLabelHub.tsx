// @ts-nocheck
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Music, Upload, Play, DollarSign, BarChart3, Share2, Award, Sparkles, Zap, Target,
  Disc, CheckCircle, Video, FileText, Shield, Wallet, TrendingUp, Heart, Star,
  HelpCircle, BookOpen, Lightbulb, Rocket, Gift, Users, Globe, Headphones,
  MessageCircle, Mail, Phone, Clock, Calendar, Crown, Gem, Medal, Flame,
  ArrowRight, ExternalLink, Download, Megaphone, Radio, Mic2, Music2,
  GraduationCap, FileQuestion, Send, ChevronRight, Building2, Layers, Podcast,
  Eye, AlertCircle, Loader, IndianRupee, Bell, RefreshCw, ArrowUpRight, Trophy,
  XCircle, PlayCircle
} from 'lucide-react';
import { toast } from 'sonner';
import db from '@/lib/shared/kliv-database.js';
import auth from '@/lib/shared/kliv-auth.js';

interface Track {
  _row_id: number;
  title: string;
  status: string;
  streams?: number;
  earnings?: number;
  singer?: string;
  cover_art?: string;
  _created_at?: number;
}

interface UserProfile {
  display_name?: string;
  label_name?: string;
  account_type?: string;
  verification_status?: string;
}

interface Stats {
  totalTracks: number;
  liveTracks: number;
  pendingTracks: number;
  totalStreams: number;
  totalEarnings: number;
  pendingWithdrawals: number;
}

const ArtistLabelHub = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [tracks, setTracks] = useState<Track[]>([]);
  const [notifications, setNotifications] = useState<{
    _row_id?: number;
    title?: string;
    message?: string;
    type?: string;
    is_read?: boolean;
    _created_at?: number;
  }[]>([]);
  const [stats, setStats] = useState<Stats>({
    totalTracks: 0, liveTracks: 0, pendingTracks: 0,
    totalStreams: 0, totalEarnings: 0, pendingWithdrawals: 0
  });
  
  const [showHelpDialog, setShowHelpDialog] = useState(false);
  const [showResourceDialog, setShowResourceDialog] = useState(false);
  const [showPromoDialog, setShowPromoDialog] = useState(false);
  const [showNotificationsDialog, setShowNotificationsDialog] = useState(false);
  const [selectedResource, setSelectedResource] = useState<{
    icon: React.ElementType;
    title: string;
    desc: string;
    content: string;
    gradient: string;
    href?: string;
  } | null>(null);
  const [helpMessage, setHelpMessage] = useState('');
  const [helpEmail, setHelpEmail] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const user = await auth.getUser();
      if (!user) {
        navigate('/login');
        return;
      }
      
      const [profileData, tracksData, notificationsData, withdrawalsData] = await Promise.all([
        db.query('user_profiles', { user_id: `eq.${user.uuid}` }),
        db.query('tracks', { _created_by: `eq.${user.uuid}`, order: '_created_at.desc' }),
        db.query('admin_notifications', { user_id: `eq.${user.uuid}`, order: '_created_at.desc', limit: 10 }),
        db.query('withdrawals', { user_id: `eq.${user.uuid}`, status: 'eq.pending' })
      ]);

      if (profileData?.[0]) setProfile(profileData[0]);
      
      const allTracks = tracksData || [];
      setTracks(allTracks);
      setNotifications(notificationsData || []);
      
      const live = allTracks.filter((t: Track) => t.status === 'live' || t.status === 'approved').length;
      const pending = allTracks.filter((t: Track) => t.status === 'pending').length;
      const totalStreams = allTracks.reduce((sum: number, t: Track) => sum + (t.streams || 0), 0);
      const totalEarnings = allTracks.reduce((sum: number, t: Track) => sum + (t.earnings || 0), 0);
      
      setStats({
        totalTracks: allTracks.length,
        liveTracks: live,
        pendingTracks: pending,
        totalStreams,
        totalEarnings,
        pendingWithdrawals: withdrawalsData?.length || 0
      });
    } catch (error) {
      console.log('Error fetching data:', error);
    }
    setLoading(false);
  };

  // Quick Actions with stylish hover effects
  const quickActions = [
    { icon: Upload, label: 'Upload Music', desc: 'Distribute worldwide', href: '/dashboard/upload', gradient: 'from-purple-500 to-pink-500' },
    { icon: Video, label: 'Video Distribution', desc: 'Upload music videos', href: '/dashboard/video-distribution', gradient: 'from-red-500 to-orange-500' },
    { icon: Play, label: 'My Releases', desc: 'All your tracks', href: '/dashboard/releases', gradient: 'from-blue-500 to-cyan-500' },
    { icon: BarChart3, label: 'Analytics', desc: 'Performance stats', href: '/dashboard/analytics', gradient: 'from-emerald-500 to-teal-500' },
    { icon: DollarSign, label: 'Royalties', desc: 'View earnings', href: '/dashboard/royalties', gradient: 'from-yellow-500 to-amber-500' },
    { icon: Wallet, label: 'Withdrawals', desc: 'Request payment', href: '/dashboard/withdrawals-page', gradient: 'from-green-500 to-emerald-500' },
  ];

  // Label Tools
  const labelTools = [
    { icon: Building2, label: 'Label Dashboard', desc: 'Manage your label', href: '/dashboard/label', gradient: 'from-indigo-500 to-purple-500' },
    { icon: Users, label: 'Artist Management', desc: 'Manage roster', href: '/dashboard/artist-management', gradient: 'from-pink-500 to-rose-500' },
    { icon: FileText, label: 'Contracts', desc: 'Agreements & deals', href: '/dashboard/contracts', gradient: 'from-slate-500 to-gray-500' },
    { icon: Shield, label: 'Copyright', desc: 'Protect content', href: '/dashboard/copyright', gradient: 'from-amber-500 to-yellow-500' },
  ];

  // Artist Resources
  const artistResources = [
    { 
      icon: GraduationCap, 
      title: 'Music Distribution Guide', 
      desc: 'Learn how to distribute your music globally',
      content: 'Complete guide on music distribution including platform requirements, metadata best practices, and release strategies.',
      gradient: 'from-blue-500 to-indigo-500'
    },
    { 
      icon: Lightbulb, 
      title: 'Royalty Calculator', 
      desc: 'Estimate your earnings per stream',
      content: 'Calculate potential earnings based on streaming numbers across different platforms.',
      gradient: 'from-yellow-500 to-orange-500',
      href: '/dashboard/calculator'
    },
    { 
      icon: Target, 
      title: 'Marketing Tips', 
      desc: 'Promote your music effectively',
      content: 'Expert tips on social media promotion, playlist pitching, and building your fanbase.',
      gradient: 'from-pink-500 to-rose-500'
    },
    { 
      icon: BookOpen, 
      title: 'Copyright Basics', 
      desc: 'Understand music rights',
      content: 'Learn about copyright, licensing, and how to protect your creative work.',
      gradient: 'from-purple-500 to-violet-500'
    },
    { 
      icon: Radio, 
      title: 'Platform Requirements', 
      desc: 'Audio specs for stores',
      content: 'Technical requirements for Spotify, Apple Music, YouTube Music, and other platforms.',
      gradient: 'from-green-500 to-emerald-500'
    },
    { 
      icon: Mic2, 
      title: 'Recording Tips', 
      desc: 'Get better sound quality',
      content: 'Professional tips for recording, mixing, and mastering your tracks at home.',
      gradient: 'from-red-500 to-pink-500'
    },
  ];

  // Promo & Marketing Tools
  const promoTools = [
    { icon: Share2, label: 'Song Links', desc: 'Smart link generator', href: '/dashboard/song-links', gradient: 'from-pink-500 to-rose-500' },
    { icon: Megaphone, label: 'Promo Kit', desc: 'Marketing materials', action: () => setShowPromoDialog(true), gradient: 'from-orange-500 to-red-500' },
    { icon: Phone, label: 'Customer Care Call', desc: 'Ek click me call, agent se baat', href: '/customer-care', gradient: 'from-green-500 to-emerald-500' },
    { icon: Gift, label: 'Artist Certificate', desc: 'Download certificate', href: '/dashboard/certificate', gradient: 'from-yellow-500 to-amber-500' },
    { icon: Globe, label: 'Artist Page', desc: 'Your public profile', href: '/dashboard/profile', gradient: 'from-blue-500 to-cyan-500' },
  ];

  // Help Categories
  const helpCategories = [
    { icon: Upload, title: 'Distribution Help', desc: 'Upload & release issues' },
    { icon: DollarSign, title: 'Royalty Support', desc: 'Earnings & payments' },
    { icon: Shield, title: 'Copyright Claims', desc: 'Content ID issues' },
    { icon: FileText, title: 'Account Help', desc: 'Profile & settings' },
    { icon: Video, title: 'Video Support', desc: 'Video distribution' },
    { icon: HelpCircle, title: 'Other', desc: 'General questions' },
  ];

  // Premium Features
  const premiumFeatures = [
    { icon: Crown, title: 'Priority Review', desc: '24-48 hour release review', badge: 'PRO' },
    { icon: Star, title: 'Playlist Pitching', desc: 'Get featured on playlists', badge: 'PRO' },
    { icon: Gem, title: 'Sync Licensing', desc: 'Music in films & ads', badge: 'PREMIUM' },
    { icon: Medal, title: 'Verified Badge', desc: 'Blue tick on platforms', badge: 'PRO' },
  ];

  const handleSubmitHelp = () => {
    if (!helpMessage.trim()) {
      toast.error('Please enter your message');
      return;
    }
    toast.success('Help request submitted! We\'ll respond within 24 hours.');
    setHelpMessage('');
    setHelpEmail('');
    setShowHelpDialog(false);
  };

  const openResource = (resource: typeof artistResources[0]) => {
    if (resource.href) {
      window.location.href = resource.href;
    } else {
      setSelectedResource(resource);
      setShowResourceDialog(true);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <Loader className="w-12 h-12 text-purple-500 animate-spin" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6 pb-10">
        {/* Animated Hero Banner with Real Data */}
        <div className="relative overflow-hidden rounded-3xl p-6 sm:p-8 bg-gradient-to-r from-violet-600 via-purple-600 to-pink-600 animate-gradient-x">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(255,255,255,0.1),transparent)] pointer-events-none" />
          <div className="absolute -top-20 -right-20 w-40 h-40 bg-white/10 rounded-full blur-3xl animate-pulse" />
          <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-pink-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
          
          <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center animate-float">
                {profile?.account_type === 'label' ? (
                  <Building2 className="w-8 h-8 sm:w-10 sm:h-10 text-white" />
                ) : (
                  <Music2 className="w-8 h-8 sm:w-10 sm:h-10 text-white" />
                )}
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-display font-bold text-white">
                  {profile?.display_name || profile?.label_name || 'Artist Hub'}
                </h1>
                <p className="text-white/80 mt-1 flex items-center gap-2">
                  <span className="capitalize">{profile?.account_type || 'artist'}</span>
                  {profile?.verification_status === 'verified' && (
                    <Badge className="bg-green-500/30 text-white border-0">
                      <CheckCircle className="w-3 h-3 mr-1" /> Verified
                    </Badge>
                  )}
                </p>
                <div className="flex items-center gap-2 mt-2 flex-wrap">
                  <Badge className="bg-white/20 text-white border-0">
                    <Music className="w-3 h-3 mr-1" /> {stats.totalTracks} Tracks
                  </Badge>
                  <Badge className="bg-green-500/30 text-white border-0">
                    <PlayCircle className="w-3 h-3 mr-1" /> {stats.liveTracks} Live
                  </Badge>
                  {stats.pendingTracks > 0 && (
                    <Badge className="bg-yellow-500/30 text-white border-0 animate-pulse">
                      <Clock className="w-3 h-3 mr-1" /> {stats.pendingTracks} Pending
                    </Badge>
                  )}
                </div>
              </div>
            </div>
            <div className="flex gap-2 flex-wrap">
              <Button 
                onClick={() => setShowNotificationsDialog(true)}
                className="bg-white/20 hover:bg-white/30 text-white border-0 backdrop-blur-sm relative"
              >
                <Bell className="w-4 h-4" />
                {notifications.filter(n => !n.is_read).length > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full text-xs flex items-center justify-center animate-pulse">
                    {notifications.filter(n => !n.is_read).length}
                  </span>
                )}
              </Button>
              <Button 
                onClick={() => setShowHelpDialog(true)}
                className="bg-white/20 hover:bg-white/30 text-white border-0 backdrop-blur-sm"
              >
                <HelpCircle className="w-4 h-4 mr-2" />
                Help
              </Button>
              <Button 
                onClick={fetchData}
                className="bg-white/20 hover:bg-white/30 text-white border-0 backdrop-blur-sm"
              >
                <RefreshCw className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Live Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="glass-morphism border-purple-500/30 hover:border-purple-400/50 transition-all hover:scale-105">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-violet-600 flex items-center justify-center">
                  <Music className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-white">{stats.totalTracks}</p>
                  <p className="text-sm text-gray-400">Total Tracks</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="glass-morphism border-blue-500/30 hover:border-blue-400/50 transition-all hover:scale-105">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center">
                  <Play className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-white">{stats.totalStreams.toLocaleString()}</p>
                  <p className="text-sm text-gray-400">Total Streams</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="glass-morphism border-green-500/30 hover:border-green-400/50 transition-all hover:scale-105">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center">
                  <IndianRupee className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-white">₹{stats.totalEarnings.toLocaleString()}</p>
                  <p className="text-sm text-gray-400">Total Earnings</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="glass-morphism border-yellow-500/30 hover:border-yellow-400/50 transition-all hover:scale-105">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-yellow-500 to-orange-600 flex items-center justify-center">
                  <CheckCircle className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-white">{stats.liveTracks}</p>
                  <p className="text-sm text-gray-400">Live Tracks</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Tracks Section */}
        {tracks.length > 0 && (
          <Card className="glass-morphism border-white/10">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-white flex items-center gap-2">
                  <Disc className="w-5 h-5 text-purple-400" />
                  Recent Tracks
                </CardTitle>
                <Link to="/dashboard/releases">
                  <Button variant="outline" size="sm" className="border-white/20">
                    View All <ArrowRight className="w-4 h-4 ml-1" />
                  </Button>
                </Link>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {tracks.slice(0, 5).map((track) => (
                  <div key={track._row_id} className="flex items-center gap-3 p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors">
                    <div className="w-12 h-12 rounded-lg overflow-hidden flex-shrink-0">
                      {track.cover_art ? (
                        <img src={track.cover_art + '?w=48'} alt={track.title} className="w-full h-full object-cover" style={{ width: '48px' }} />
                      ) : (
                        <div className="w-full h-full bg-purple-500/30 flex items-center justify-center">
                          <Music className="w-5 h-5 text-purple-400" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-white font-medium truncate">{track.title}</p>
                      <p className="text-xs text-gray-400">{track.singer}</p>
                    </div>
                    <Badge className={`${
                      track.status === 'live' || track.status === 'approved' ? 'bg-green-500/20 text-green-400' : 
                      track.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400 animate-pulse' : 
                      track.status === 'review' ? 'bg-blue-500/20 text-blue-400' :
                      'bg-red-500/20 text-red-400'
                    }`}>
                      {track.status}
                    </Badge>
                    <div className="text-right hidden sm:block">
                      <p className="text-sm text-white">{(track.streams || 0).toLocaleString()}</p>
                      <p className="text-xs text-gray-400">streams</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Quick Actions Grid */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Zap className="w-5 h-5 text-yellow-400 animate-pulse" />
              Quick Actions
            </h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {quickActions.map((action, index) => (
              <Link 
                key={index}
                to={action.href}
                className="group relative overflow-hidden rounded-2xl p-4 sm:p-5 glass-morphism border border-white/10 hover:border-white/30 transition-all duration-300 hover:scale-105 hover:-translate-y-1"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className={`absolute inset-0 bg-gradient-to-br ${action.gradient} opacity-0 group-hover:opacity-20 transition-opacity duration-300`} />
                <div className="relative z-10 flex flex-col items-center text-center">
                  <div className={`w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-gradient-to-br ${action.gradient} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-300 shadow-lg`}>
                    <action.icon className="w-6 h-6 sm:w-7 sm:h-7 text-white" />
                  </div>
                  <h3 className="text-white font-semibold text-sm sm:text-base">{action.label}</h3>
                  <p className="text-xs text-gray-400 mt-1 hidden sm:block">{action.desc}</p>
                </div>
                <ChevronRight className="absolute top-1/2 right-2 -translate-y-1/2 w-4 h-4 text-white/30 group-hover:text-white/60 group-hover:translate-x-1 transition-all" />
              </Link>
            ))}
          </div>
        </section>

        {/* Main Content Grid */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Label Tools Section */}
          <section className="lg:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Building2 className="w-5 h-5 text-purple-400" />
                Label Management
              </h2>
              <Link to="/dashboard/label" className="text-sm text-purple-400 hover:text-purple-300 flex items-center gap-1">
                View All <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              {labelTools.map((tool, index) => (
                <Link
                  key={index}
                  to={tool.href}
                  className="group relative overflow-hidden rounded-2xl glass-morphism border border-white/10 hover:border-white/20 transition-all duration-300 hover:scale-[1.02]"
                >
                  <div className={`absolute inset-0 bg-gradient-to-br ${tool.gradient} opacity-5 group-hover:opacity-15 transition-opacity`} />
                  <div className="relative p-5 flex items-center gap-4">
                    <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${tool.gradient} flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform`}>
                      <tool.icon className="w-7 h-7 text-white" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-white font-semibold text-lg group-hover:text-purple-300 transition-colors">{tool.label}</h3>
                      <p className="text-gray-400 text-sm">{tool.desc}</p>
                    </div>
                    <ArrowRight className="w-5 h-5 text-gray-500 group-hover:text-white group-hover:translate-x-1 transition-all" />
                  </div>
                </Link>
              ))}
            </div>
          </section>

          {/* Premium Features */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Crown className="w-5 h-5 text-yellow-400" />
                Premium
              </h2>
              <Link to="/pricing" className="text-sm text-yellow-400 hover:text-yellow-300 flex items-center gap-1">
                Upgrade <ExternalLink className="w-3 h-3" />
              </Link>
            </div>
            <Card className="glass-morphism border-yellow-500/20 overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/10 to-amber-500/5" />
              <CardContent className="p-4 relative space-y-3">
                {premiumFeatures.map((feature, index) => (
                  <div key={index} className="flex items-center gap-3 p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors group cursor-pointer">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-yellow-500/30 to-amber-500/20 flex items-center justify-center">
                      <feature.icon className="w-5 h-5 text-yellow-400" />
                    </div>
                    <div className="flex-1">
                      <p className="text-white text-sm font-medium">{feature.title}</p>
                      <p className="text-xs text-gray-400">{feature.desc}</p>
                    </div>
                    <Badge className="bg-gradient-to-r from-yellow-500 to-amber-500 text-black border-0 text-xs">
                      {feature.badge}
                    </Badge>
                  </div>
                ))}
              </CardContent>
            </Card>
          </section>
        </div>

        {/* Artist Resources Section */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-blue-400" />
              Artist Resources & Guides
            </h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {artistResources.map((resource, index) => (
              <div
                key={index}
                onClick={() => openResource(resource)}
                className="group relative overflow-hidden rounded-2xl glass-morphism border border-white/10 hover:border-white/20 transition-all duration-300 hover:scale-[1.02] cursor-pointer animate-slideIn"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className={`absolute inset-0 bg-gradient-to-br ${resource.gradient} opacity-5 group-hover:opacity-15 transition-opacity`} />
                <div className="relative p-5">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${resource.gradient} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-lg`}>
                    <resource.icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-white font-semibold mb-1 group-hover:text-blue-300 transition-colors">{resource.title}</h3>
                  <p className="text-gray-400 text-sm">{resource.desc}</p>
                  <div className="mt-3 flex items-center text-blue-400 text-sm group-hover:text-blue-300">
                    Learn More <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Promo Tools Section */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Megaphone className="w-5 h-5 text-orange-400" />
              Promo & Marketing
            </h2>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {promoTools.map((tool, index) => (
              tool.href ? (
                <Link
                  key={index}
                  to={tool.href}
                  className="group relative overflow-hidden rounded-2xl glass-morphism border border-white/10 hover:border-white/20 p-5 transition-all duration-300 hover:scale-105"
                >
                  <div className={`absolute inset-0 bg-gradient-to-br ${tool.gradient} opacity-0 group-hover:opacity-15 transition-opacity`} />
                  <div className="relative flex flex-col items-center text-center">
                    <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${tool.gradient} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform shadow-lg`}>
                      <tool.icon className="w-7 h-7 text-white" />
                    </div>
                    <h3 className="text-white font-semibold">{tool.label}</h3>
                    <p className="text-gray-400 text-xs mt-1">{tool.desc}</p>
                  </div>
                </Link>
              ) : (
                <div
                  key={index}
                  onClick={tool.action}
                  className="group relative overflow-hidden rounded-2xl glass-morphism border border-white/10 hover:border-white/20 p-5 transition-all duration-300 hover:scale-105 cursor-pointer"
                >
                  <div className={`absolute inset-0 bg-gradient-to-br ${tool.gradient} opacity-0 group-hover:opacity-15 transition-opacity`} />
                  <div className="relative flex flex-col items-center text-center">
                    <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${tool.gradient} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform shadow-lg`}>
                      <tool.icon className="w-7 h-7 text-white" />
                    </div>
                    <h3 className="text-white font-semibold">{tool.label}</h3>
                    <p className="text-gray-400 text-xs mt-1">{tool.desc}</p>
                  </div>
                </div>
              )
            ))}
          </div>
        </section>

        {/* Help & Support Cards */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-green-400" />
              Help & Support
            </h2>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => setShowHelpDialog(true)}
              className="border-green-500/30 text-green-400 hover:bg-green-500/10"
            >
              <MessageCircle className="w-4 h-4 mr-2" />
              Contact Support
            </Button>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {helpCategories.map((category, index) => (
              <div
                key={index}
                onClick={() => setShowHelpDialog(true)}
                className="group p-5 rounded-2xl glass-morphism border border-white/10 hover:border-green-500/30 transition-all duration-300 hover:scale-[1.02] cursor-pointer"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500/30 to-emerald-500/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <category.icon className="w-6 h-6 text-green-400" />
                  </div>
                  <div>
                    <h3 className="text-white font-semibold group-hover:text-green-300 transition-colors">{category.title}</h3>
                    <p className="text-gray-400 text-sm">{category.desc}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Bottom Links */}
        <section className="grid sm:grid-cols-3 gap-4">
          <Card className="glass-morphism border-purple-500/20 hover:border-purple-500/40 transition-all hover:scale-[1.02] group cursor-pointer">
            <CardContent className="p-5">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500/30 to-violet-500/20 flex items-center justify-center">
                  <Podcast className="w-6 h-6 text-purple-400" />
                </div>
                <div>
                  <h3 className="text-white font-semibold">Podcast Distribution</h3>
                  <p className="text-gray-400 text-sm">Coming Soon</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="glass-morphism border-blue-500/20 hover:border-blue-500/40 transition-all hover:scale-[1.02] group cursor-pointer">
            <CardContent className="p-5">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500/30 to-cyan-500/20 flex items-center justify-center">
                  <Layers className="w-6 h-6 text-blue-400" />
                </div>
                <div>
                  <h3 className="text-white font-semibold">Music Catalog API</h3>
                  <p className="text-gray-400 text-sm">For Developers</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Link to="/dashboard/support">
            <Card className="glass-morphism border-pink-500/20 hover:border-pink-500/40 transition-all hover:scale-[1.02] group cursor-pointer h-full">
              <CardContent className="p-5">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-pink-500/30 to-rose-500/20 flex items-center justify-center">
                    <Heart className="w-6 h-6 text-pink-400" />
                  </div>
                  <div>
                    <h3 className="text-white font-semibold">Artist Community</h3>
                    <p className="text-gray-400 text-sm">Connect with Artists</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>
        </section>
      </div>

      {/* Help Dialog */}
      <Dialog open={showHelpDialog} onOpenChange={setShowHelpDialog}>
        <DialogContent className="glass-morphism border-white/20 max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-green-400" />
              Get Help & Support
            </DialogTitle>
            <DialogDescription className="text-gray-400">
              Choose a category and describe your issue. We'll respond within 24 hours.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 mt-4">
            <Tabs defaultValue="message" className="w-full">
              <TabsList className="grid grid-cols-2 bg-white/5">
                <TabsTrigger value="message">Send Message</TabsTrigger>
                <TabsTrigger value="contact">Contact Info</TabsTrigger>
              </TabsList>
              
              <TabsContent value="message" className="space-y-4 mt-4">
                <div>
                  <label className="text-sm text-gray-400 mb-2 block">Your Email</label>
                  <Input 
                    placeholder="Enter your email"
                    value={helpEmail}
                    onChange={(e) => setHelpEmail(e.target.value)}
                    className="bg-white/5 border-white/10"
                  />
                </div>
                <div>
                  <label className="text-sm text-gray-400 mb-2 block">Describe Your Issue</label>
                  <Textarea 
                    placeholder="Tell us how we can help..."
                    value={helpMessage}
                    onChange={(e) => setHelpMessage(e.target.value)}
                    className="bg-white/5 border-white/10 min-h-[120px]"
                  />
                </div>
                <Button onClick={handleSubmitHelp} className="w-full bg-gradient-to-r from-green-500 to-emerald-500 hover:opacity-90">
                  <Send className="w-4 h-4 mr-2" />
                  Send Message
                </Button>
              </TabsContent>
              
              <TabsContent value="contact" className="space-y-4 mt-4">
                <div className="space-y-3">
                  <div className="flex items-center gap-3 p-4 rounded-xl bg-white/5">
                    <Mail className="w-5 h-5 text-blue-400" />
                    <div>
                      <p className="text-white text-sm font-medium">Email Support</p>
                      <p className="text-gray-400 text-sm">support@rbstudiosmusic.site</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-4 rounded-xl bg-white/5">
                    <Phone className="w-5 h-5 text-green-400" />
                    <div>
                      <p className="text-white text-sm font-medium">Phone Support</p>
                      <p className="text-gray-400 text-sm">+91 XXXXXXXXXX</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-4 rounded-xl bg-white/5">
                    <Clock className="w-5 h-5 text-yellow-400" />
                    <div>
                      <p className="text-white text-sm font-medium">Support Hours</p>
                      <p className="text-gray-400 text-sm">Mon-Sat, 10 AM - 7 PM IST</p>
                    </div>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </DialogContent>
      </Dialog>

      {/* Resource Dialog */}
      <Dialog open={showResourceDialog} onOpenChange={setShowResourceDialog}>
        <DialogContent className="glass-morphism border-white/20 max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              {selectedResource && <selectedResource.icon className="w-5 h-5 text-blue-400" />}
              {selectedResource?.title}
            </DialogTitle>
          </DialogHeader>
          
          <div className="mt-4 space-y-4">
            <p className="text-gray-300 leading-relaxed">{selectedResource?.content}</p>
            
            {selectedResource?.title === 'Music Distribution Guide' && (
              <div className="space-y-3">
                <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20">
                  <h4 className="text-white font-medium mb-2">Key Steps:</h4>
                  <ul className="text-gray-300 text-sm space-y-2">
                    <li className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-green-400 mt-0.5" />
                      Prepare high-quality audio (WAV or FLAC)
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-green-400 mt-0.5" />
                      Create cover artwork (3000x3000 px)
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-green-400 mt-0.5" />
                      Fill in all metadata correctly
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-green-400 mt-0.5" />
                      Submit 2-3 weeks before release date
                    </li>
                  </ul>
                </div>
              </div>
            )}
            
            {selectedResource?.title === 'Marketing Tips' && (
              <div className="space-y-3">
                <div className="p-4 rounded-xl bg-pink-500/10 border border-pink-500/20">
                  <h4 className="text-white font-medium mb-2">Promotion Checklist:</h4>
                  <ul className="text-gray-300 text-sm space-y-2">
                    <li className="flex items-start gap-2">
                      <Star className="w-4 h-4 text-yellow-400 mt-0.5" />
                      Create teaser content for social media
                    </li>
                    <li className="flex items-start gap-2">
                      <Star className="w-4 h-4 text-yellow-400 mt-0.5" />
                      Reach out to playlist curators
                    </li>
                    <li className="flex items-start gap-2">
                      <Star className="w-4 h-4 text-yellow-400 mt-0.5" />
                      Engage with your fans daily
                    </li>
                    <li className="flex items-start gap-2">
                      <Star className="w-4 h-4 text-yellow-400 mt-0.5" />
                      Use smart links for all platforms
                    </li>
                  </ul>
                </div>
              </div>
            )}
            
            {selectedResource?.title === 'Copyright Basics' && (
              <div className="space-y-3">
                <div className="p-4 rounded-xl bg-purple-500/10 border border-purple-500/20">
                  <h4 className="text-white font-medium mb-2">Know Your Rights:</h4>
                  <ul className="text-gray-300 text-sm space-y-2">
                    <li className="flex items-start gap-2">
                      <Shield className="w-4 h-4 text-purple-400 mt-0.5" />
                      Copyright is automatic upon creation
                    </li>
                    <li className="flex items-start gap-2">
                      <Shield className="w-4 h-4 text-purple-400 mt-0.5" />
                      Register for added protection
                    </li>
                    <li className="flex items-start gap-2">
                      <Shield className="w-4 h-4 text-purple-400 mt-0.5" />
                      Content ID protects on YouTube
                    </li>
                    <li className="flex items-start gap-2">
                      <Shield className="w-4 h-4 text-purple-400 mt-0.5" />
                      Keep records of your work
                    </li>
                  </ul>
                </div>
              </div>
            )}

            <Button 
              variant="outline" 
              className="w-full border-white/20 hover:bg-white/10"
              onClick={() => setShowResourceDialog(false)}
            >
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Promo Kit Dialog */}
      <Dialog open={showPromoDialog} onOpenChange={setShowPromoDialog}>
        <DialogContent className="glass-morphism border-white/20 max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <Megaphone className="w-5 h-5 text-orange-400" />
              Artist Promo Kit
            </DialogTitle>
            <DialogDescription className="text-gray-400">
              Download marketing materials for your music promotion.
            </DialogDescription>
          </DialogHeader>
          
          <div className="mt-4 space-y-3">
            <div className="p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors cursor-pointer group">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-orange-500/20 flex items-center justify-center">
                    <FileText className="w-5 h-5 text-orange-400" />
                  </div>
                  <div>
                    <p className="text-white font-medium">Press Release Template</p>
                    <p className="text-gray-400 text-xs">Word document</p>
                  </div>
                </div>
                <Download className="w-5 h-5 text-gray-400 group-hover:text-white" />
              </div>
            </div>
            
            <div className="p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors cursor-pointer group">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-pink-500/20 flex items-center justify-center">
                    <Share2 className="w-5 h-5 text-pink-400" />
                  </div>
                  <div>
                    <p className="text-white font-medium">Social Media Graphics</p>
                    <p className="text-gray-400 text-xs">PNG templates</p>
                  </div>
                </div>
                <Download className="w-5 h-5 text-gray-400 group-hover:text-white" />
              </div>
            </div>
            
            <div className="p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors cursor-pointer group">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center">
                    <Mail className="w-5 h-5 text-purple-400" />
                  </div>
                  <div>
                    <p className="text-white font-medium">Email Templates</p>
                    <p className="text-gray-400 text-xs">For playlist pitching</p>
                  </div>
                </div>
                <Download className="w-5 h-5 text-gray-400 group-hover:text-white" />
              </div>
            </div>
            
            <div className="p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors cursor-pointer group">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center">
                    <Video className="w-5 h-5 text-blue-400" />
                  </div>
                  <div>
                    <p className="text-white font-medium">Video Promotion Guide</p>
                    <p className="text-gray-400 text-xs">PDF guide</p>
                  </div>
                </div>
                <Download className="w-5 h-5 text-gray-400 group-hover:text-white" />
              </div>
            </div>
          </div>
          
          <Button 
            variant="outline" 
            className="w-full mt-4 border-white/20 hover:bg-white/10"
            onClick={() => setShowPromoDialog(false)}
          >
            Close
          </Button>
        </DialogContent>
      </Dialog>

      {/* Notifications Dialog */}
      <Dialog open={showNotificationsDialog} onOpenChange={setShowNotificationsDialog}>
        <DialogContent className="glass-morphism border-white/20 max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <Bell className="w-5 h-5 text-blue-400" />
              Notifications
            </DialogTitle>
            <DialogDescription className="text-gray-400">
              Your latest updates and messages
            </DialogDescription>
          </DialogHeader>
          
          <ScrollArea className="h-[400px] mt-4">
            <div className="space-y-3">
              {notifications.length === 0 ? (
                <div className="text-center py-8">
                  <Bell className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                  <p className="text-gray-400">No notifications yet</p>
                </div>
              ) : (
                notifications.map((notif, idx) => (
                  <div 
                    key={idx} 
                    className={`p-4 rounded-xl border transition-colors ${
                      notif.is_read 
                        ? 'bg-white/5 border-white/10' 
                        : 'bg-blue-500/10 border-blue-500/30'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                        notif.type === 'success' ? 'bg-green-500/20' :
                        notif.type === 'error' ? 'bg-red-500/20' :
                        notif.type === 'warning' ? 'bg-yellow-500/20' :
                        'bg-blue-500/20'
                      }`}>
                        {notif.type === 'success' ? <CheckCircle className="w-5 h-5 text-green-400" /> :
                         notif.type === 'error' ? <XCircle className="w-5 h-5 text-red-400" /> :
                         notif.type === 'warning' ? <AlertCircle className="w-5 h-5 text-yellow-400" /> :
                         <Bell className="w-5 h-5 text-blue-400" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-white font-medium">{notif.title}</p>
                        <p className="text-sm text-gray-400 mt-1">{notif.message}</p>
                        <p className="text-xs text-gray-500 mt-2 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {notif._created_at ? new Date(notif._created_at * 1000).toLocaleDateString() : 'Recently'}
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </ScrollArea>
          
          <Button 
            variant="outline" 
            className="w-full mt-4 border-white/20 hover:bg-white/10"
            onClick={() => setShowNotificationsDialog(false)}
          >
            Close
          </Button>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
};

export default ArtistLabelHub;
