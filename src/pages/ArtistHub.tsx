// @ts-nocheck
import { Link } from 'react-router-dom';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Mic2, Music, Upload, Play, DollarSign, Calendar, BarChart3, Share2, Award, Sparkles,
  Zap, Target, Disc, Clock, CheckCircle, AlertCircle, Video, FileText, Shield, Settings,
  Wallet, Loader, TrendingUp, Heart, Star, Users, Globe, Headphones, MessageCircle,
  Mail, Gift, Crown, Gem, Medal, Flame, ArrowRight, Megaphone, Radio, GraduationCap,
  BookOpen, Lightbulb, Rocket, Brain, HelpCircle, Bell, Image, Music2, ChevronRight, 
  Trophy, Gauge, Compass, PieChart, Mic, Briefcase, AtSign, Link2, Copyright, Send, Newspaper,
  Sun, Moon, Cloud
} from 'lucide-react';
import { useState, useEffect } from 'react';
import auth from '@/lib/shared/kliv-auth.js';
import db from '@/lib/shared/kliv-database.js';
import { toast } from 'sonner';

interface Track {
  _row_id: number;
  title: string;
  status?: string;
  catalog_id?: string;
  _created_at?: number;
  streams?: number;
  earnings?: number;
}

const ArtistHub = () => {
  const [releases, setReleases] = useState<Track[]>([]);
  const [loading, setLoading] = useState(true);
  const [videoCount, setVideoCount] = useState(0);
  const [activeTab, setActiveTab] = useState('overview');
  const [currentTime, setCurrentTime] = useState(new Date());
  const [userName, setUserName] = useState('Artist');
  const [userProfile, setUserProfile] = useState<{display_name?: string; artist_name?: string; profile_image?: string; kyc_status?: string; blue_tick_verified?: boolean} | null>(null);
  const [slideIndex, setSlideIndex] = useState(0);
  const [animatedStats, setAnimatedStats] = useState({ streams: 0, earnings: 0, releases: 0 });

  // Real-time clock update
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Animate stats counter
  useEffect(() => {
    const totalStreams = releases.reduce((acc, r) => acc + (r.streams || 0), 0);
    const totalEarnings = releases.reduce((acc, r) => acc + (r.earnings || 0), 0);
    
    const duration = 2000;
    const steps = 60;
    let currentStep = 0;
    
    const interval = setInterval(() => {
      currentStep++;
      const progress = currentStep / steps;
      const easeOut = 1 - Math.pow(1 - progress, 3);
      
      setAnimatedStats({
        streams: Math.floor(totalStreams * easeOut),
        earnings: Math.floor(totalEarnings * easeOut),
        releases: Math.floor(releases.length * easeOut)
      });
      
      if (currentStep >= steps) clearInterval(interval);
    }, duration / steps);
    
    return () => clearInterval(interval);
  }, [releases]);

  // Get greeting based on time
  const getGreeting = () => {
    const hour = currentTime.getHours();
    if (hour >= 5 && hour < 12) return { text: 'Good Morning', emoji: '🌅', color: 'from-orange-400 to-yellow-500' };
    if (hour >= 12 && hour < 17) return { text: 'Good Afternoon', emoji: '☀️', color: 'from-yellow-400 to-orange-500' };
    if (hour >= 17 && hour < 21) return { text: 'Good Evening', emoji: '🌆', color: 'from-orange-500 to-pink-500' };
    return { text: 'Good Night', emoji: '🌙', color: 'from-indigo-500 to-purple-600' };
  };

  // Animated slide text messages
  const slideMessages = [
    "Welcome to your Artist Hub!",
    "Your music, your way!",
    "Reach millions worldwide!",
    "Track your success!",
    "Grow your audience!"
  ];

  useEffect(() => {
    const slideInterval = setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % slideMessages.length);
    }, 3000);
    return () => clearInterval(slideInterval);
  }, []);

  const greeting = getGreeting();
  const timeString = currentTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const dateString = currentTime.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const user = await auth.getUser();
      if (!user) return;
      const userId = user.userUuid || user.uuid;
      console.log('Fetching data for user:', userId);

      const [tracksData, videosData, profileData] = await Promise.all([
        db.query('tracks', { _created_by: `eq.${userId}` }),
        db.query('video_distributions', { _created_by: `eq.${userId}` }),
        db.query('user_profiles', { user_id: `eq.${userId}` })
      ]);
      
      console.log('Fetched tracks:', tracksData);
      setReleases(tracksData || []);
      setVideoCount(videosData?.length || 0);
      setUserProfile(profileData?.[0] || null);
      setUserName(profileData?.[0]?.display_name || profileData?.[0]?.artist_name || 'Artist');
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const liveCount = releases.filter(r => r.status === 'live').length;
  const pendingCount = releases.filter(r => r.status === 'pending').length;
  const totalStreams = releases.reduce((acc, r) => acc + (r.streams || 0), 0);
  const totalEarnings = releases.reduce((acc, r) => acc + (r.earnings || 0), 0);

  // Quick Actions - Main features
  const quickActions = [
    { icon: Upload, label: 'Upload Music', desc: 'Distribute worldwide', href: '/dashboard/upload', color: 'purple', badge: 'NEW' },
    { icon: Video, label: 'Video Distribution', desc: 'Upload music videos', href: '/dashboard/video-distribution', color: 'red', badge: null },
    { icon: Play, label: 'My Releases', desc: 'All your tracks', href: '/dashboard/releases-pro', color: 'blue', badge: null },
    { icon: BarChart3, label: 'Analytics', desc: 'Performance stats', href: '/dashboard/analytics', color: 'emerald', badge: null },
    { icon: DollarSign, label: 'Royalties', desc: 'View earnings', href: '/dashboard/royalties', color: 'yellow', badge: null },
    { icon: Wallet, label: 'Withdrawals', desc: 'Request payment', href: '/dashboard/withdrawals-page', color: 'green', badge: null },
    { icon: Share2, label: 'Song Links', desc: 'Smart links', href: '/dashboard/song-links', color: 'pink', badge: null },
    { icon: Shield, label: 'Copyright', desc: 'Protect content', href: '/dashboard/copyright', color: 'amber', badge: null },
    { icon: Music2, label: 'Streaming Data', desc: 'Platform stats', href: '/dashboard/streaming-data', color: 'cyan', badge: null },
    { icon: Bell, label: 'Notifications', desc: 'Stay updated', href: '/dashboard/notifications', color: 'orange', badge: null },
    { icon: Settings, label: 'Settings', desc: 'Manage account', href: '/dashboard/settings', color: 'slate', badge: null },
    { icon: HelpCircle, label: 'Support', desc: 'Get help', href: '/dashboard/support', color: 'indigo', badge: null },
  ];

  // Music Tools
  const musicTools = [
    { icon: Upload, label: 'Upload Track', desc: 'Release new music', href: '/dashboard/upload', color: 'purple' },
    { icon: Video, label: 'Video Upload', desc: 'Music videos', href: '/dashboard/video-distribution', color: 'red' },
    { icon: Disc, label: 'My Albums', desc: 'Album manager', href: '/dashboard/albums', color: 'blue' },
    { icon: Music, label: 'Catalog', desc: 'All releases', href: '/dashboard/catalog', color: 'pink' },
    { icon: Brain, label: 'AI Song Check', desc: 'Check originality', href: '/dashboard/ai-song-check', color: 'violet', badge: 'AI' },
    { icon: Copyright, label: 'Content ID', desc: 'Protect music', href: '/dashboard/content-id', color: 'amber', badge: 'PRO' },
    { icon: Globe, label: 'Territories', desc: 'Release regions', href: '/dashboard/territories', color: 'teal' },
    { icon: Briefcase, label: 'Royalty Split', desc: 'Split earnings', href: '/dashboard/royalty-split', color: 'green' },
  ];

  // Marketing Tools
  const marketingTools = [
    { icon: Share2, label: 'Song Links', desc: 'Smart links', href: '/dashboard/song-links', color: 'pink' },
    { icon: Megaphone, label: 'Promo Kit', desc: 'Marketing', href: '/dashboard/promo-kit', color: 'orange', badge: 'PRO' },
    { icon: Gift, label: 'Certificate', desc: 'Release cert', href: '/dashboard/certificate', color: 'yellow' },
    { icon: AtSign, label: 'Social Media', desc: 'Manage socials', href: '/dashboard/social-media', color: 'blue', badge: 'NEW' },
    { icon: Mail, label: 'Email Marketing', desc: 'Fan emails', href: '/dashboard/email-campaigns', color: 'red', badge: 'PRO' },
    { icon: Newspaper, label: 'Press Release', desc: 'Music PR', href: '/dashboard/press-release', color: 'slate' },
    { icon: Image, label: 'Media Kit', desc: 'EPK & assets', href: '/dashboard/media-kit', color: 'indigo' },
    { icon: Globe, label: 'Website', desc: 'Artist site', href: '/dashboard/website', color: 'green' },
    { icon: Calendar, label: 'Release Calendar', desc: 'Plan releases', href: '/dashboard/release-calendar', color: 'purple', badge: 'NEW' },
    { icon: Link2, label: 'External Links', desc: 'All links', href: '/dashboard/external-links', color: 'cyan' },
  ];

  // Career Tools
  const careerTools = [
    { icon: FileText, label: 'Contracts', desc: 'Agreements', href: '/dashboard/contracts', color: 'slate' },
    { icon: Shield, label: 'Takedown', desc: 'Remove content', href: '/dashboard/takedown', color: 'red' },
    { icon: Users, label: 'Profile', desc: 'Artist profile', href: '/dashboard/profile', color: 'blue' },
    { icon: Star, label: 'Upload Guidelines', desc: 'Best practices', href: '/dashboard/song-uploading-guidelines', color: 'yellow' },
    { icon: Headphones, label: 'Song Live DSPs', desc: 'Platform status', href: '/dashboard/song-live-dsps', color: 'purple' },
    { icon: Send, label: 'Submit Request', desc: 'Support ticket', href: '/dashboard/submit-request', color: 'pink' },
    { icon: Sparkles, label: 'Label Hub', desc: 'Full dashboard', href: '/dashboard/artist-label-hub', color: 'gradient', badge: 'NEW' },
  ];

  // Learning Resources
  const learningResources = [
    { icon: GraduationCap, title: 'Distribution Guide', desc: 'How to release music', color: 'blue' },
    { icon: Lightbulb, title: 'Royalty Calculator', desc: 'Estimate earnings', href: '/dashboard/earnings-calculator', color: 'yellow' },
    { icon: Target, title: 'Marketing Tips', desc: 'Grow your fanbase', color: 'pink' },
    { icon: BookOpen, title: 'Copyright Basics', desc: 'Protect your work', color: 'amber' },
    { icon: Radio, title: 'Platform Specs', desc: 'Tech requirements', color: 'red' },
    { icon: Mic, title: 'Recording Tips', desc: 'Better sound', color: 'purple' },
  ];

  // Achievement badges
  const achievements = [
    { icon: Trophy, title: 'First Release', desc: 'Upload your first track', unlocked: releases.length > 0, color: 'yellow' },
    { icon: Star, title: '5 Releases', desc: 'Upload 5 tracks', unlocked: releases.length >= 5, color: 'purple' },
    { icon: Flame, title: '10 Releases', desc: 'Upload 10 tracks', unlocked: releases.length >= 10, color: 'orange' },
    { icon: Crown, title: '1K Streams', desc: 'Get 1000 streams', unlocked: totalStreams >= 1000, color: 'blue' },
    { icon: Gem, title: '10K Streams', desc: 'Get 10000 streams', unlocked: totalStreams >= 10000, color: 'pink' },
    { icon: Medal, title: 'First Earning', desc: 'Earn your first royalty', unlocked: totalEarnings > 0, color: 'green' },
    { icon: Video, title: 'Video Star', desc: 'Upload a video', unlocked: videoCount > 0, color: 'red' },
    { icon: Award, title: 'Pro Artist', desc: 'Complete 5 achievements', unlocked: false, color: 'gradient' },
  ];

  // Career Progress
  const careerProgress = [
    { label: 'Profile Complete', value: 75 },
    { label: 'First Release', value: releases.length > 0 ? 100 : 0 },
    { label: 'Distribution Active', value: liveCount > 0 ? 100 : 50 },
    { label: 'Marketing Setup', value: 30 },
    { label: 'Fan Engagement', value: 20 },
  ];

  // Stats
  const stats = [
    { label: 'Total Releases', value: releases.length.toString(), icon: Disc, color: 'purple', trend: `${pendingCount} pending` },
    { label: 'Live Tracks', value: liveCount.toString(), icon: Play, color: 'green', trend: 'All platforms' },
    { label: 'Total Streams', value: totalStreams > 1000 ? `${(totalStreams / 1000).toFixed(1)}K` : totalStreams.toString(), icon: TrendingUp, color: 'blue', trend: '+12% growth' },
    { label: 'Est. Earnings', value: `₹${totalEarnings.toLocaleString()}`, icon: Wallet, color: 'yellow', trend: 'Pending payout' },
  ];

  // Platform stats with real logos
  const platformStats = [
    { name: 'Spotify', streams: '45%', color: 'green', icon: 'spotify' },
    { name: 'Apple Music', streams: '25%', color: 'pink', icon: 'apple' },
    { name: 'YouTube Music', streams: '20%', color: 'red', icon: 'youtube' },
    { name: 'JioSaavn', streams: '10%', color: 'blue', icon: 'jiosaavn' },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6 pb-10">
        {/* Hero Banner with Real-time Welcome & Slide Text Animation */}
        <div className="relative overflow-hidden rounded-3xl p-6 sm:p-8 bg-gradient-to-r from-purple-600 via-pink-600 to-orange-500 animate-gradient-x">
          {/* Animated Background */}
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMS41Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-30 animate-pulse" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(255,255,255,0.15),transparent)] pointer-events-none" />
          
          {/* Multiple Gradient Orbs - Enhanced */}
          <div className="absolute -top-20 -right-20 w-40 h-40 bg-white/10 rounded-full blur-3xl animate-pulse" />
          <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-yellow-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] bg-gradient-to-br from-cyan-500/10 to-blue-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '0.5s' }} />
          <div className="absolute -top-10 left-1/2 -translate-x-1/2 w-32 h-32 bg-pink-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1.5s' }} />
          
          <div className="relative z-10">
            {/* Real-time Greeting with Stylish Profile Logo */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 mb-6">
              <div className="flex items-center gap-4">
                {/* Ultra-Stylish Profile Logo */}
                <div className="relative group">
                  {/* Outer glow ring */}
                  <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-yellow-400 via-pink-500 to-purple-600 animate-spin-slow opacity-75 blur-sm" style={{ animationDuration: '3s' }} />
                  {/* Middle ring */}
                  <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-cyan-400 to-blue-500 animate-pulse" style={{ animationDuration: '2s' }} />
                  {/* Profile icon */}
                  <div className="relative w-24 h-24 rounded-2xl bg-gradient-to-br from-white/30 to-white/10 backdrop-blur-sm flex items-center justify-center animate-float shadow-2xl border-2 border-white/40 overflow-hidden">
                    {userProfile?.profile_image ? (
                      <img src={userProfile.profile_image} alt="Profile" className="w-full h-full object-cover" />
                    ) : (
                      <div className="text-center">
                        <span className="text-4xl block">{greeting.emoji}</span>
                        <Mic2 className="w-8 h-8 text-white mx-auto mt-1" />
                      </div>
                    )}
                  </div>
                  {/* Status badges */}
                  <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-green-500 rounded-full border-3 border-white flex items-center justify-center animate-bounce shadow-lg">
                    <CheckCircle className="w-4 h-4 text-white" />
                  </div>
                  <div className="absolute -top-2 -left-2 px-2 py-1 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full text-xs font-bold text-white animate-pulse shadow-lg">
                    ⭐ PRO
                  </div>
                  {/* Hover glow effect */}
                  <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-yellow-400/0 via-pink-500/0 to-purple-600/0 group-hover:from-yellow-400/20 group-hover:via-pink-500/20 group-hover:to-purple-600/20 transition-all duration-500" />
                </div>
                <div>
                  {/* Greeting with animation */}
                  <div className="flex items-center gap-2 mb-1">
                    <h1 className="text-3xl sm:text-4xl font-display font-bold text-white animate-slide-in-left">
                      {greeting.text}, {userName}!
                    </h1>
                    <Sparkles className="w-6 h-6 text-yellow-300 animate-pulse" />
                  </div>
                  {/* Animated slide text */}
                  <div className="h-6 overflow-hidden mb-2">
                    <p 
                      className="text-white/80 text-sm transition-all duration-500 ease-in-out"
                      style={{ 
                        transform: `translateY(-${slideIndex * 1.5}rem)`,
                        transition: 'transform 0.5s ease-in-out'
                      }}
                    >
                      {slideMessages.map((msg, idx) => (
                        <div key={idx} className="h-6 flex items-center">
                          {msg}
                        </div>
                      ))}
                    </p>
                  </div>
                  {/* Quick badges */}
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge className="bg-white/20 text-white border-0 px-3 py-1 text-xs">
                      <Sparkles className="w-3 h-3 mr-1" /> {animatedStats.releases} Releases
                    </Badge>
                    <Badge className="bg-green-500/30 text-white border-0 px-3 py-1 text-xs">
                      <Zap className="w-3 h-3 mr-1" /> {liveCount} Live
                    </Badge>
                    <Badge className="bg-blue-500/30 text-white border-0 px-3 py-1 text-xs">
                      <TrendingUp className="w-3 h-3 mr-1" /> {animatedStats.streams.toLocaleString()} Streams
                    </Badge>
                    <Badge className="bg-yellow-500/30 text-white border-0 px-3 py-1 text-xs">
                      <Wallet className="w-3 h-3 mr-1" /> ₹{animatedStats.earnings.toLocaleString()}
                    </Badge>
                  </div>
                </div>
              </div>
              
              {/* Enhanced Real-time Clock */}
              <div className="text-right">
                <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 border-2 border-white/20 shadow-2xl group hover:scale-105 transition-all">
                  <div className="flex items-center gap-2 mb-2">
                    <Clock className="w-4 h-4 text-yellow-300 animate-pulse" />
                    <span className="text-white/70 text-xs font-medium">Current Time</span>
                  </div>
                  <p className="text-3xl font-bold text-white font-mono tracking-wider">{timeString}</p>
                  <p className="text-xs text-white/60 mt-1">{dateString}</p>
                  <div className="flex items-center justify-center gap-2 mt-3">
                    <span className="text-3xl animate-bounce">{greeting.emoji}</span>
                    <span className={`text-sm font-medium bg-gradient-to-r ${greeting.color} bg-clip-text text-transparent`}>
                      {greeting.text}
                    </span>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Quick Action Buttons */}
            <div className="flex items-center gap-3 flex-wrap">
              <Link to="/dashboard/upload" className="flex-1 sm:flex-none">
                <Button className="bg-white/20 hover:bg-white/30 text-white border-0 backdrop-blur-sm shadow-lg w-full sm:w-auto transition-all hover:scale-105">
                  <Upload className="w-4 h-4 mr-2" />
                  Upload Music
                </Button>
              </Link>
              <Link to="/dashboard/video-distribution" className="flex-1 sm:flex-none">
                <Button variant="outline" className="bg-white/10 hover:bg-white/20 text-white border-white/30 backdrop-blur-sm shadow-lg w-full sm:w-auto transition-all hover:scale-105">
                  <Video className="w-4 h-4 mr-2" />
                  Video Distribution
                </Button>
              </Link>
              <Link to="/dashboard/artist-label-hub" className="flex-1 sm:flex-none">
                <Button variant="outline" className="bg-white/10 hover:bg-white/20 text-white border-white/30 backdrop-blur-sm shadow-lg w-full sm:w-auto transition-all hover:scale-105">
                  <Sparkles className="w-4 h-4 mr-2" />
                  Label Hub
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Enhanced Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { 
              label: 'Total Releases', 
              value: animatedStats.releases.toString(), 
              icon: Disc, 
              color: 'from-purple-500 to-purple-600', 
              glow: 'shadow-purple-500/30',
              trend: `${pendingCount} pending`,
              trendColor: 'text-yellow-400'
            },
            { 
              label: 'Live Tracks', 
              value: liveCount.toString(), 
              icon: Play, 
              color: 'from-green-500 to-emerald-600', 
              glow: 'shadow-green-500/30',
              trend: 'All platforms',
              trendColor: 'text-green-400'
            },
            { 
              label: 'Total Streams', 
              value: animatedStats.streams > 1000 ? `${(animatedStats.streams / 1000).toFixed(1)}K` : animatedStats.streams.toString(), 
              icon: TrendingUp, 
              color: 'from-blue-500 to-cyan-600', 
              glow: 'shadow-blue-500/30',
              trend: '+12% growth',
              trendColor: 'text-blue-400'
            },
            { 
              label: 'Est. Earnings', 
              value: `₹${animatedStats.earnings.toLocaleString()}`, 
              icon: Wallet, 
              color: 'from-yellow-500 to-amber-600', 
              glow: 'shadow-yellow-500/30',
              trend: 'Pending payout',
              trendColor: 'text-yellow-400'
            },
          ].map((stat, index) => (
            <Card 
              key={index}
              className={`group relative overflow-hidden glass-morphism border-white/10 hover:scale-105 hover:border-white/30 transition-all duration-500 animate-slideIn cursor-pointer ${stat.glow} hover:shadow-2xl`}
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${stat.color} opacity-0 group-hover:opacity-10 transition-opacity duration-500`} />
              <CardContent className="relative p-5">
                <div className="flex items-center justify-between mb-3">
                  <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center shadow-lg group-hover:scale-110 group-hover:rotate-6 transition-all duration-500 ${stat.glow}`}>
                    <stat.icon className="w-7 h-7 text-white" />
                  </div>
                  <TrendingUp className={`w-5 h-5 text-white opacity-0 group-hover:opacity-100 transition-opacity`} />
                </div>
                <p className="text-3xl font-bold text-white mb-1">{stat.value}</p>
                <p className="text-sm text-gray-400">{stat.label}</p>
                <p className={`text-xs mt-2 flex items-center gap-1 ${stat.trendColor}`}>
                  <TrendingUp className="w-3 h-3" />
                  {stat.trend}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Main Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 w-full bg-white/5 overflow-x-auto">
            <TabsTrigger value="overview" className="data-[state=active]:bg-purple-500/30 whitespace-nowrap">
              <Compass className="w-4 h-4 mr-2" /> Overview
            </TabsTrigger>
            <TabsTrigger value="music" className="data-[state=active]:bg-pink-500/30 whitespace-nowrap">
              <Music className="w-4 h-4 mr-2" /> Music
            </TabsTrigger>
            <TabsTrigger value="marketing" className="data-[state=active]:bg-orange-500/30 whitespace-nowrap">
              <Megaphone className="w-4 h-4 mr-2" /> Marketing
            </TabsTrigger>
            <TabsTrigger value="career" className="data-[state=active]:bg-blue-500/30 whitespace-nowrap">
              <Briefcase className="w-4 h-4 mr-2" /> Career
            </TabsTrigger>
            <TabsTrigger value="learn" className="data-[state=active]:bg-green-500/30 whitespace-nowrap">
              <GraduationCap className="w-4 h-4 mr-2" /> Learn
            </TabsTrigger>
            <TabsTrigger value="achievements" className="data-[state=active]:bg-yellow-500/30 whitespace-nowrap">
              <Trophy className="w-4 h-4 mr-2" /> Achievements
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6 mt-6">
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              <Zap className="w-5 h-5 text-yellow-400" />
              Quick Actions
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
              {quickActions.map((action, index) => (
                <Link 
                  key={index}
                  to={action.href}
                  className="group relative overflow-hidden rounded-2xl p-4 glass-morphism border border-white/10 hover:border-white/30 transition-all duration-300 hover:scale-105 hover:-translate-y-1 animate-slideIn"
                  style={{ animationDelay: `${index * 40}ms` }}
                >
                  {action.badge && (
                    <Badge className="absolute top-2 right-2 bg-gradient-to-r from-pink-500 to-rose-500 border-0 text-xs py-0 px-2">
                      {action.badge}
                    </Badge>
                  )}
                  <div className="flex flex-col items-center text-center">
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br from-${action.color}-500/30 to-${action.color}-600/20 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform shadow-lg`}>
                      <action.icon className={`w-6 h-6 text-${action.color}-400`} />
                    </div>
                    <h3 className="text-white font-semibold text-xs sm:text-sm">{action.label}</h3>
                    <p className="text-xs text-gray-400 mt-1 hidden sm:block">{action.desc}</p>
                  </div>
                  <ChevronRight className="absolute top-1/2 right-2 -translate-y-1/2 w-4 h-4 text-white/30 group-hover:text-white/60 group-hover:translate-x-1 transition-all" />
                </Link>
              ))}
            </div>

            {/* Platform Distribution with Real Logos */}
            <Card className="glass-morphism border-white/10">
              <CardContent className="p-6">
                <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                  <PieChart className="w-5 h-5 text-purple-400" />
                  Platform Distribution
                </h3>
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {platformStats.map((platform, index) => (
                    <div key={index} className="group p-4 rounded-xl bg-white/5 border border-white/10 hover:border-white/30 transition-all hover:scale-105">
                      <div className="flex items-center gap-3 mb-3">
                        <div className={`w-12 h-12 rounded-xl bg-${platform.color}-500/20 flex items-center justify-center ${platform.color === 'green' ? 'bg-green-500/20' : platform.color === 'pink' ? 'bg-pink-500/20' : platform.color === 'red' ? 'bg-red-500/20' : 'bg-blue-500/20'} group-hover:scale-110 group-hover:rotate-6 transition-all duration-300`}>
                          {platform.icon === 'spotify' && (
                            <svg viewBox="0 0 24 24" className="w-7 h-7" fill="white">
                              <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.24z"/>
                            </svg>
                          )}
                          {platform.icon === 'apple' && (
                            <svg viewBox="0 0 24 24" className="w-7 h-7" fill="white">
                              <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/>
                            </svg>
                          )}
                          {platform.icon === 'youtube' && (
                            <svg viewBox="0 0 24 24" className="w-7 h-7" fill="white">
                              <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                            </svg>
                          )}
                          {platform.icon === 'jiosaavn' && (
                            <svg viewBox="0 0 24 24" className="w-7 h-7" fill="white">
                              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 14H9V8h2v8zm4 0h-2V8h2v8z"/>
                            </svg>
                          )}
                        </div>
                        <span className="text-white font-semibold text-sm">{platform.name}</span>
                      </div>
                      <p className={`text-2xl font-bold ${platform.color === 'green' ? 'text-green-400' : platform.color === 'pink' ? 'text-pink-400' : platform.color === 'red' ? 'text-red-400' : 'text-blue-400'}`}>{platform.streams}</p>
                      <div className={`h-2 ${platform.color === 'green' ? 'bg-green-500/30' : platform.color === 'pink' ? 'bg-pink-500/30' : platform.color === 'red' ? 'bg-red-500/30' : 'bg-blue-500/30'} rounded-full mt-2`}>
                        <div className={`h-full bg-gradient-to-r ${platform.color === 'green' ? 'from-green-500 to-green-600' : platform.color === 'pink' ? 'from-pink-500 to-pink-600' : platform.color === 'red' ? 'from-red-500 to-red-600' : 'from-blue-500 to-blue-600'} rounded-full`} style={{ width: platform.streams }} />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Recent Releases */}
            <Card className="glass-morphism border-white/10">
              <CardContent className="p-6">
                <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                  <Disc className="w-5 h-5 text-pink-400" />
                  Recent Releases
                </h3>
                {loading ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader className="w-8 h-8 animate-spin text-purple-400" />
                  </div>
                ) : releases.length === 0 ? (
                  <div className="text-center py-8">
                    <Music className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                    <p className="text-gray-400 mb-4">No releases yet</p>
                    <Link to="/dashboard/upload">
                      <Button>Upload Your First Track</Button>
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {releases.slice(0, 5).map((release, index) => (
                      <div key={release._row_id} className="flex items-center gap-4 p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors animate-slideIn" style={{ animationDelay: `${index * 50}ms` }}>
                        <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-purple-500/30 to-pink-500/30 flex items-center justify-center">
                          <Music className="w-6 h-6 text-purple-400" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-white font-medium truncate">{release.title}</p>
                          <p className="text-xs text-gray-400">{release.catalog_id || 'Processing'}</p>
                        </div>
                        <Badge className={release.status === 'live' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'}>
                          {release.status || 'Pending'}
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Music Tab */}
          <TabsContent value="music" className="space-y-6 mt-6">
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              <Music className="w-5 h-5 text-pink-400" />
              Music Tools
            </h3>
            <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {musicTools.map((tool, index) => (
                <Link
                  key={index}
                  to={tool.href}
                  className="group relative overflow-hidden rounded-2xl glass-morphism border border-white/10 hover:border-white/20 transition-all duration-300 hover:scale-[1.02] animate-slideIn"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  {tool.badge && (
                    <Badge className="absolute top-2 right-2 bg-gradient-to-r from-purple-500 to-pink-500 border-0 text-xs py-0 px-2">
                      {tool.badge}
                    </Badge>
                  )}
                  <div className="p-5 flex flex-col items-center text-center">
                    <div className={`w-14 h-14 rounded-xl bg-gradient-to-br from-${tool.color}-500/30 to-${tool.color}-600/20 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform mb-3`}>
                      <tool.icon className={`w-7 h-7 text-${tool.color}-400`} />
                    </div>
                    <h3 className="text-white font-semibold mb-1 group-hover:text-purple-300 transition-colors">{tool.label}</h3>
                    <p className="text-gray-400 text-sm">{tool.desc}</p>
                  </div>
                </Link>
              ))}
            </div>
          </TabsContent>

          {/* Marketing Tab */}
          <TabsContent value="marketing" className="space-y-6 mt-6">
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              <Megaphone className="w-5 h-5 text-orange-400" />
              Marketing Tools
            </h3>
            <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {marketingTools.map((tool, index) => (
                <Link
                  key={index}
                  to={tool.href || '#'}
                  className="group relative overflow-hidden rounded-2xl glass-morphism border border-white/10 hover:border-white/20 p-5 transition-all duration-300 hover:scale-105 animate-slideIn"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  {tool.badge && (
                    <Badge className="absolute top-2 right-2 bg-gradient-to-r from-orange-500 to-red-500 border-0 text-xs py-0 px-2">
                      {tool.badge}
                    </Badge>
                  )}
                  <div className="flex flex-col items-center text-center">
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br from-${tool.color}-500/30 to-${tool.color}-600/20 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform shadow-lg`}>
                      <tool.icon className={`w-6 h-6 text-${tool.color}-400`} />
                    </div>
                    <h3 className="text-white font-semibold text-sm">{tool.label}</h3>
                    <p className="text-gray-400 text-xs mt-1">{tool.desc}</p>
                  </div>
                </Link>
              ))}
            </div>
          </TabsContent>

          {/* Career Tab */}
          <TabsContent value="career" className="space-y-6 mt-6">
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-blue-400" />
              Career Tools
            </h3>
            <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {careerTools.map((tool, index) => (
                <Link
                  key={index}
                  to={tool.href}
                  className="group relative overflow-hidden rounded-2xl glass-morphism border border-white/10 hover:border-white/20 transition-all duration-300 hover:scale-[1.02] animate-slideIn"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  {tool.badge && (
                    <Badge className="absolute top-2 right-2 bg-gradient-to-r from-blue-500 to-cyan-500 border-0 text-xs py-0 px-2">
                      {tool.badge}
                    </Badge>
                  )}
                  <div className="p-5 flex flex-col items-center text-center">
                    <div className={`w-14 h-14 rounded-xl ${tool.color === 'gradient' ? 'bg-gradient-to-br from-purple-500/30 via-pink-500/30 to-orange-500/30' : `bg-gradient-to-br from-${tool.color}-500/30 to-${tool.color}-600/20`} flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform mb-3`}>
                      <tool.icon className={`w-7 h-7 ${tool.color === 'gradient' ? 'text-pink-400' : `text-${tool.color}-400`}`} />
                    </div>
                    <h3 className="text-white font-semibold mb-1">{tool.label}</h3>
                    <p className="text-gray-400 text-sm">{tool.desc}</p>
                  </div>
                </Link>
              ))}
            </div>

            {/* Career Progress */}
            <Card className="glass-morphism border-white/10">
              <CardContent className="p-6">
                <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                  <Gauge className="w-5 h-5 text-green-400" />
                  Career Progress
                </h3>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {careerProgress.map((item, index) => (
                    <div key={index} className="p-4 rounded-xl bg-white/5">
                      <div className="flex justify-between mb-2">
                        <span className="text-sm text-gray-400">{item.label}</span>
                        <span className={`text-sm font-medium ${item.value === 100 ? 'text-green-400' : 'text-white'}`}>
                          {item.value}%
                          {item.value === 100 && <CheckCircle className="w-3 h-3 inline ml-1" />}
                        </span>
                      </div>
                      <Progress value={item.value} className="bg-white/10" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Learn Tab */}
          <TabsContent value="learn" className="space-y-6 mt-6">
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-green-400" />
              Learning Resources
            </h3>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {learningResources.map((resource, index) => (
                <Card
                  key={index}
                  className="group glass-morphism border-white/10 hover:border-white/20 transition-all duration-300 hover:scale-[1.02] cursor-pointer animate-slideIn"
                  onClick={() => resource.href ? window.location.href = resource.href : toast.info('Resource coming soon!')}
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <CardContent className="p-5">
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br from-${resource.color}-500/30 to-${resource.color}-600/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-lg`}>
                      <resource.icon className={`w-6 h-6 text-${resource.color}-400`} />
                    </div>
                    <h3 className="text-white font-semibold mb-1">{resource.title}</h3>
                    <p className="text-gray-400 text-sm">{resource.desc}</p>
                    <ArrowRight className="w-4 h-4 text-blue-400 mt-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Achievements Tab */}
          <TabsContent value="achievements" className="space-y-6 mt-6">
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              <Trophy className="w-5 h-5 text-yellow-400" />
              Achievements
            </h3>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {achievements.map((achievement, index) => (
                <Card
                  key={index}
                  className={`glass-morphism transition-all duration-300 animate-slideIn ${
                    achievement.unlocked 
                      ? 'border-yellow-500/30 hover:border-yellow-500/50' 
                      : 'border-white/10 opacity-60'
                  }`}
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <CardContent className="p-5 text-center">
                    <div className={`w-16 h-16 mx-auto rounded-full ${
                      achievement.unlocked 
                        ? `bg-gradient-to-br from-${achievement.color}-500/30 to-${achievement.color}-600/20 shadow-lg shadow-${achievement.color}-500/20`
                        : 'bg-white/10'
                    } flex items-center justify-center mb-3 ${achievement.unlocked ? 'animate-pulse' : ''}`}>
                      <achievement.icon className={`w-8 h-8 ${achievement.unlocked ? `text-${achievement.color}-400` : 'text-gray-500'}`} />
                    </div>
                    <h3 className="text-white font-semibold mb-1">{achievement.title}</h3>
                    <p className="text-gray-400 text-xs">{achievement.desc}</p>
                    {achievement.unlocked ? (
                      <Badge className="mt-3 bg-yellow-500/20 text-yellow-400 border-yellow-500/30">
                        <CheckCircle className="w-3 h-3 mr-1" /> Unlocked
                      </Badge>
                    ) : (
                      <Badge className="mt-3 bg-white/10 text-gray-500 border-white/20">
                        Locked
                      </Badge>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Achievement Stats */}
            <Card className="glass-morphism border-yellow-500/20">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-white">Achievement Progress</h3>
                    <p className="text-gray-400 text-sm mt-1">Keep uploading to unlock more!</p>
                  </div>
                  <div className="text-right">
                    <p className="text-3xl font-bold text-yellow-400">
                      {achievements.filter(a => a.unlocked).length}/{achievements.length}
                    </p>
                    <p className="text-sm text-gray-400">Unlocked</p>
                  </div>
                </div>
                <Progress value={(achievements.filter(a => a.unlocked).length / achievements.length) * 100} className="mt-4 bg-white/10" />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Bottom CTA */}
        <div className="grid sm:grid-cols-2 gap-4">
          <Link to="/dashboard/artist-label-hub">
            <Card className="glass-morphism border-purple-500/20 hover:border-purple-500/40 transition-all hover:scale-[1.02] group cursor-pointer h-full">
              <CardContent className="p-5">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-purple-500/30 via-pink-500/30 to-orange-500/30 flex items-center justify-center animate-pulse">
                    <Sparkles className="w-7 h-7 text-pink-400 group-hover:scale-110 transition-transform" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-white font-bold text-lg">Label Hub</h3>
                    <p className="text-gray-400 text-sm">Access all features in one place</p>
                  </div>
                  <ArrowRight className="w-5 h-5 text-purple-400 group-hover:translate-x-1 transition-transform" />
                </div>
              </CardContent>
            </Card>
          </Link>
          
          <Link to="/dashboard/upload">
            <Card className="glass-morphism border-green-500/20 hover:border-green-500/40 transition-all hover:scale-[1.02] group cursor-pointer h-full">
              <CardContent className="p-5">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-green-500/30 to-emerald-500/20 flex items-center justify-center">
                    <Upload className="w-7 h-7 text-green-400 group-hover:scale-110 transition-transform" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-white font-bold text-lg">Upload Music</h3>
                    <p className="text-gray-400 text-sm">Distribute to 150+ platforms</p>
                  </div>
                  <ArrowRight className="w-5 h-5 text-green-400 group-hover:translate-x-1 transition-transform" />
                </div>
              </CardContent>
            </Card>
          </Link>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ArtistHub;
