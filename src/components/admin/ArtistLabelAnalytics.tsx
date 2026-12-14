// @ts-nocheck
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import {
  Users, Music, DollarSign, TrendingUp, Crown, Building2, Star,
  Play, Eye, ArrowUpRight, ArrowDownRight, Calendar, Clock,
  BarChart3, PieChart, Globe, Zap, Award, Target, Activity,
  Search, Filter, ChevronRight, Download, RefreshCw, Sparkles,
  IndianRupee, CheckCircle, XCircle, AlertCircle, User, MapPin,
  Phone, Mail, Shield, FileText, Headphones, Heart, Share2, Flame
} from 'lucide-react';

interface Track {
  _row_id: number;
  title: string;
  singer?: string;
  status: string;
  streams?: number;
  earnings?: number;
  cover_art?: string;
  genre?: string;
  _created_by: string;
  _created_at?: number;
  isrc?: string;
}

interface UserProfile {
  _row_id: number;
  user_id: string;
  display_name?: string;
  label_name?: string;
  account_type?: string;
  email?: string;
  phone?: string;
  country?: string;
  profile_image?: string;
  kyc_status?: string;
  verification_status?: string;
  is_blocked?: number;
  _created_at?: number;
}

interface StreamData {
  _row_id: number;
  track_id?: number;
  track_title?: string;
  user_id?: string;
  platform?: string;
  streams?: number;
  revenue?: number;
  country?: string;
  date?: string;
  _created_at?: number;
}

interface ArtistLabelAnalyticsProps {
  users: UserProfile[];
  tracks: Track[];
  streamingData: StreamData[];
  onViewUserDetails?: (user: UserProfile) => void;
}

export default function ArtistLabelAnalytics({ users, tracks, streamingData, onViewUserDetails }: ArtistLabelAnalyticsProps) {
  const [selectedTab, setSelectedTab] = useState('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'artist' | 'label'>('all');
  const [sortBy, setSortBy] = useState<'streams' | 'tracks' | 'earnings' | 'recent'>('streams');
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const [showDetailDialog, setShowDetailDialog] = useState(false);

  // Calculate statistics for each user
  const userStats = users.map(user => {
    const userTracks = tracks.filter(t => t._created_by === user.user_id);
    const userStreamData = streamingData.filter(s => s.user_id === user.user_id);
    const totalStreams = userTracks.reduce((sum, t) => sum + (t.streams || 0), 0);
    const totalEarnings = userTracks.reduce((sum, t) => sum + (t.earnings || 0), 0);
    const liveTracks = userTracks.filter(t => t.status === 'live' || t.status === 'approved').length;
    const pendingTracks = userTracks.filter(t => t.status === 'pending').length;
    const rejectedTracks = userTracks.filter(t => t.status === 'rejected').length;
    
    // Platform breakdown for user
    const platformBreakdown: Record<string, { streams: number; revenue: number }> = {};
    userStreamData.forEach(s => {
      const platform = s.platform || 'other';
      if (!platformBreakdown[platform]) platformBreakdown[platform] = { streams: 0, revenue: 0 };
      platformBreakdown[platform].streams += s.streams || 0;
      platformBreakdown[platform].revenue += s.revenue || 0;
    });

    // Growth calculation (mock for now)
    const growth = Math.random() * 30 - 5; // Random between -5 and 25

    return {
      user,
      tracks: userTracks,
      totalTracks: userTracks.length,
      liveTracks,
      pendingTracks,
      rejectedTracks,
      totalStreams,
      totalEarnings,
      platformBreakdown,
      growth,
      avgStreamsPerTrack: userTracks.length > 0 ? totalStreams / userTracks.length : 0,
      topTrack: userTracks.sort((a, b) => (b.streams || 0) - (a.streams || 0))[0] || null,
    };
  });

  // Overall stats
  const totalArtists = users.filter(u => u.account_type !== 'label').length;
  const totalLabels = users.filter(u => u.account_type === 'label').length;
  const totalTracksAll = tracks.length;
  const totalStreamsAll = tracks.reduce((sum, t) => sum + (t.streams || 0), 0);
  const totalEarningsAll = tracks.reduce((sum, t) => sum + (t.earnings || 0), 0);
  const verifiedUsers = users.filter(u => u.kyc_status === 'approved' || u.verification_status === 'verified').length;

  // Filter and sort users
  const filteredUsers = userStats
    .filter(us => {
      const matchesSearch = 
        us.user.display_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        us.user.label_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        us.user.email?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesType = 
        filterType === 'all' ||
        (filterType === 'artist' && us.user.account_type !== 'label') ||
        (filterType === 'label' && us.user.account_type === 'label');
      return matchesSearch && matchesType;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'streams': return b.totalStreams - a.totalStreams;
        case 'tracks': return b.totalTracks - a.totalTracks;
        case 'earnings': return b.totalEarnings - a.totalEarnings;
        case 'recent': return (b.user._created_at || 0) - (a.user._created_at || 0);
        default: return 0;
      }
    });

  // Top performers
  const topPerformers = [...userStats]
    .sort((a, b) => b.totalStreams - a.totalStreams)
    .slice(0, 10);

  // High growth users
  const highGrowthUsers = [...userStats]
    .filter(us => us.growth > 10)
    .sort((a, b) => b.growth - a.growth)
    .slice(0, 5);

  const handleViewDetails = (user: UserProfile) => {
    if (onViewUserDetails) {
      onViewUserDetails(user);
    } else {
      setSelectedUser(user);
      setShowDetailDialog(true);
    }
  };

  return (
    <div className="space-y-6">
      {/* Hero Section */}
      <div className="relative overflow-hidden rounded-3xl p-6 md:p-8">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-600/30 via-purple-600/20 to-pink-500/20" />
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNIDQwIDAgTCAwIDAgMCA0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLW9wYWNpdHk9IjAuMDUiIHN0cm9rZS13aWR0aD0iMSIvPjwvcGF0dGVybj48L2RlZnM+PHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0idXJsKCNncmlkKSIvPjwvc3ZnPg==')] opacity-50" />
        
        <div className="relative">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center shadow-2xl bg-gradient-to-br from-indigo-500 to-purple-500">
                <Crown className="w-8 h-8 text-white" />
              </div>
              <div>
                <h2 className="text-2xl md:text-3xl font-bold text-white flex items-center gap-2">
                  Artist & Label Analytics
                  <Sparkles className="w-6 h-6 text-yellow-400 animate-pulse" />
                </h2>
                <p className="text-gray-400">Complete performance insights for all artists and labels</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" className="border-white/20 hover:bg-white/10">
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
            </div>
          </div>

          {/* Main Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            <Card className="bg-gradient-to-br from-purple-500/30 to-purple-600/30 border-purple-500/40 hover:scale-105 transition-all cursor-pointer group">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <Users className="w-6 h-6 text-purple-300 group-hover:scale-110 transition-transform" />
                  <Badge className="bg-green-500/20 text-green-400 border-0 text-xs">
                    <ArrowUpRight className="w-3 h-3" />
                  </Badge>
                </div>
                <p className="text-2xl font-bold text-white">{totalArtists}</p>
                <p className="text-xs text-gray-400">Artists</p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-yellow-500/30 to-orange-600/30 border-yellow-500/40 hover:scale-105 transition-all cursor-pointer group">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <Building2 className="w-6 h-6 text-yellow-300 group-hover:scale-110 transition-transform" />
                  <Badge className="bg-green-500/20 text-green-400 border-0 text-xs">
                    <ArrowUpRight className="w-3 h-3" />
                  </Badge>
                </div>
                <p className="text-2xl font-bold text-white">{totalLabels}</p>
                <p className="text-xs text-gray-400">Labels</p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-pink-500/30 to-pink-600/30 border-pink-500/40 hover:scale-105 transition-all cursor-pointer group">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <Music className="w-6 h-6 text-pink-300 group-hover:scale-110 transition-transform" />
                </div>
                <p className="text-2xl font-bold text-white">{totalTracksAll}</p>
                <p className="text-xs text-gray-400">Total Tracks</p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-green-500/30 to-emerald-600/30 border-green-500/40 hover:scale-105 transition-all cursor-pointer group">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <Play className="w-6 h-6 text-green-300 group-hover:scale-110 transition-transform" />
                </div>
                <p className="text-2xl font-bold text-white">
                  {totalStreamsAll >= 1000000 ? `${(totalStreamsAll / 1000000).toFixed(1)}M` :
                   totalStreamsAll >= 1000 ? `${(totalStreamsAll / 1000).toFixed(1)}K` : totalStreamsAll}
                </p>
                <p className="text-xs text-gray-400">Total Streams</p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-cyan-500/30 to-cyan-600/30 border-cyan-500/40 hover:scale-105 transition-all cursor-pointer group">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <IndianRupee className="w-6 h-6 text-cyan-300 group-hover:scale-110 transition-transform" />
                </div>
                <p className="text-2xl font-bold text-white">₹{totalEarningsAll.toFixed(0)}</p>
                <p className="text-xs text-gray-400">Total Revenue</p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-blue-500/30 to-indigo-600/30 border-blue-500/40 hover:scale-105 transition-all cursor-pointer group">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <Shield className="w-6 h-6 text-blue-300 group-hover:scale-110 transition-transform" />
                </div>
                <p className="text-2xl font-bold text-white">{verifiedUsers}</p>
                <p className="text-xs text-gray-400">Verified</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
        <TabsList className="bg-white/5 border border-white/10 p-1 h-auto flex flex-wrap gap-1">
          <TabsTrigger value="overview" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-indigo-600 data-[state=active]:to-purple-600">
            <BarChart3 className="w-4 h-4 mr-2" />Overview
          </TabsTrigger>
          <TabsTrigger value="leaderboard" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-indigo-600 data-[state=active]:to-purple-600">
            <Crown className="w-4 h-4 mr-2" />Leaderboard
          </TabsTrigger>
          <TabsTrigger value="artists" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-indigo-600 data-[state=active]:to-purple-600">
            <Users className="w-4 h-4 mr-2" />All Artists
          </TabsTrigger>
          <TabsTrigger value="labels" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-indigo-600 data-[state=active]:to-purple-600">
            <Building2 className="w-4 h-4 mr-2" />All Labels
          </TabsTrigger>
          <TabsTrigger value="growth" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-indigo-600 data-[state=active]:to-purple-600">
            <TrendingUp className="w-4 h-4 mr-2" />Growth
          </TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Top Performers */}
            <Card className="glass-morphism border-white/10">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Crown className="w-5 h-5 text-yellow-400" />
                  Top Performers
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {topPerformers.slice(0, 5).map((us, idx) => (
                    <div 
                      key={us.user._row_id}
                      onClick={() => handleViewDetails(us.user)}
                      className="flex items-center gap-3 p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-all cursor-pointer group"
                    >
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 font-bold ${
                        idx === 0 ? 'bg-gradient-to-br from-yellow-400 to-orange-500 text-white' :
                        idx === 1 ? 'bg-gradient-to-br from-gray-300 to-gray-400 text-gray-800' :
                        idx === 2 ? 'bg-gradient-to-br from-amber-500 to-amber-600 text-white' :
                        'bg-white/10 text-gray-400'
                      }`}>
                        {idx < 3 ? (idx === 0 ? '🥇' : idx === 1 ? '🥈' : '🥉') : `#${idx + 1}`}
                      </div>
                      
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        us.user.account_type === 'label' ? 'bg-yellow-500/20' : 'bg-purple-500/20'
                      }`}>
                        {us.user.profile_image ? (
                          <img src={us.user.profile_image + '?w=40'} className="w-10 h-10 rounded-full object-cover" style={{ width: '40px' }} />
                        ) : us.user.account_type === 'label' ? (
                          <Building2 className="w-5 h-5 text-yellow-400" />
                        ) : (
                          <User className="w-5 h-5 text-purple-400" />
                        )}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-white truncate text-sm">
                          {us.user.display_name || us.user.label_name || 'Unknown'}
                        </h4>
                        <p className="text-xs text-gray-400">{us.totalTracks} tracks</p>
                      </div>
                      
                      <div className="text-right">
                        <p className="text-sm font-bold text-green-400">
                          {us.totalStreams >= 1000 ? `${(us.totalStreams / 1000).toFixed(1)}K` : us.totalStreams}
                        </p>
                        <p className="text-xs text-gray-500">streams</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* High Growth */}
            <Card className="glass-morphism border-white/10">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Flame className="w-5 h-5 text-orange-400 animate-pulse" />
                  Rising Stars
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {highGrowthUsers.slice(0, 5).map((us, idx) => (
                    <div 
                      key={us.user._row_id}
                      onClick={() => handleViewDetails(us.user)}
                      className="flex items-center gap-3 p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-all cursor-pointer group"
                    >
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        us.user.account_type === 'label' ? 'bg-yellow-500/20' : 'bg-orange-500/20'
                      }`}>
                        {us.user.profile_image ? (
                          <img src={us.user.profile_image + '?w=40'} className="w-10 h-10 rounded-full object-cover" style={{ width: '40px' }} />
                        ) : (
                          <Flame className="w-5 h-5 text-orange-400" />
                        )}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-white truncate text-sm">
                          {us.user.display_name || us.user.label_name || 'Unknown'}
                        </h4>
                        <div className="flex items-center gap-2">
                          <Badge className="bg-green-500/20 text-green-400 border-0 text-xs">
                            <ArrowUpRight className="w-3 h-3 mr-1" />
                            +{us.growth.toFixed(0)}%
                          </Badge>
                        </div>
                      </div>
                      
                      <div className="text-right">
                        <p className="text-sm font-bold text-orange-400">
                          {us.totalStreams >= 1000 ? `${(us.totalStreams / 1000).toFixed(1)}K` : us.totalStreams}
                        </p>
                        <p className="text-xs text-gray-500">₹{us.totalEarnings.toFixed(0)}</p>
                      </div>
                    </div>
                  ))}
                  
                  {highGrowthUsers.length === 0 && (
                    <div className="text-center py-8 text-gray-400">
                      <Flame className="w-12 h-12 mx-auto mb-3 opacity-50" />
                      <p>No high growth users yet</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Account Type Distribution */}
          <Card className="glass-morphism border-white/10">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <PieChart className="w-5 h-5 text-purple-400" />
                Account Distribution
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-6">
                {/* Artists */}
                <div className="p-6 rounded-2xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 border border-purple-500/30">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-16 h-16 rounded-2xl bg-purple-500/30 flex items-center justify-center">
                      <Users className="w-8 h-8 text-purple-400" />
                    </div>
                    <div>
                      <p className="text-3xl font-bold text-white">{totalArtists}</p>
                      <p className="text-gray-400">Independent Artists</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="bg-white/5 rounded-lg p-2">
                      <p className="text-lg font-bold text-white">{tracks.filter(t => users.find(u => u.user_id === t._created_by && u.account_type !== 'label')).length}</p>
                      <p className="text-xs text-gray-400">Tracks</p>
                    </div>
                    <div className="bg-white/5 rounded-lg p-2">
                      <p className="text-lg font-bold text-green-400">
                        {userStats.filter(us => us.user.account_type !== 'label').reduce((sum, us) => sum + us.totalStreams, 0) >= 1000 
                          ? `${(userStats.filter(us => us.user.account_type !== 'label').reduce((sum, us) => sum + us.totalStreams, 0) / 1000).toFixed(1)}K`
                          : userStats.filter(us => us.user.account_type !== 'label').reduce((sum, us) => sum + us.totalStreams, 0)}
                      </p>
                      <p className="text-xs text-gray-400">Streams</p>
                    </div>
                    <div className="bg-white/5 rounded-lg p-2">
                      <p className="text-lg font-bold text-yellow-400">₹{userStats.filter(us => us.user.account_type !== 'label').reduce((sum, us) => sum + us.totalEarnings, 0).toFixed(0)}</p>
                      <p className="text-xs text-gray-400">Revenue</p>
                    </div>
                  </div>
                </div>

                {/* Labels */}
                <div className="p-6 rounded-2xl bg-gradient-to-br from-yellow-500/20 to-orange-500/20 border border-yellow-500/30">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-16 h-16 rounded-2xl bg-yellow-500/30 flex items-center justify-center">
                      <Building2 className="w-8 h-8 text-yellow-400" />
                    </div>
                    <div>
                      <p className="text-3xl font-bold text-white">{totalLabels}</p>
                      <p className="text-gray-400">Record Labels</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="bg-white/5 rounded-lg p-2">
                      <p className="text-lg font-bold text-white">{tracks.filter(t => users.find(u => u.user_id === t._created_by && u.account_type === 'label')).length}</p>
                      <p className="text-xs text-gray-400">Tracks</p>
                    </div>
                    <div className="bg-white/5 rounded-lg p-2">
                      <p className="text-lg font-bold text-green-400">
                        {userStats.filter(us => us.user.account_type === 'label').reduce((sum, us) => sum + us.totalStreams, 0) >= 1000 
                          ? `${(userStats.filter(us => us.user.account_type === 'label').reduce((sum, us) => sum + us.totalStreams, 0) / 1000).toFixed(1)}K`
                          : userStats.filter(us => us.user.account_type === 'label').reduce((sum, us) => sum + us.totalStreams, 0)}
                      </p>
                      <p className="text-xs text-gray-400">Streams</p>
                    </div>
                    <div className="bg-white/5 rounded-lg p-2">
                      <p className="text-lg font-bold text-yellow-400">₹{userStats.filter(us => us.user.account_type === 'label').reduce((sum, us) => sum + us.totalEarnings, 0).toFixed(0)}</p>
                      <p className="text-xs text-gray-400">Revenue</p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Leaderboard Tab */}
        <TabsContent value="leaderboard" className="space-y-6">
          <Card className="glass-morphism border-white/10">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-white flex items-center gap-2">
                <Crown className="w-5 h-5 text-yellow-400" />
                Performance Leaderboard
              </CardTitle>
              <Select value={sortBy} onValueChange={(v) => setSortBy(v as typeof sortBy)}>
                <SelectTrigger className="w-40 bg-white/5 border-white/10">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-card border-white/10">
                  <SelectItem value="streams">By Streams</SelectItem>
                  <SelectItem value="tracks">By Tracks</SelectItem>
                  <SelectItem value="earnings">By Revenue</SelectItem>
                  <SelectItem value="recent">Most Recent</SelectItem>
                </SelectContent>
              </Select>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[600px]">
                <div className="space-y-3">
                  {filteredUsers.map((us, idx) => (
                    <div 
                      key={us.user._row_id}
                      onClick={() => handleViewDetails(us.user)}
                      className="flex items-center gap-4 p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-all cursor-pointer group"
                    >
                      {/* Rank */}
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 font-bold text-lg ${
                        idx === 0 ? 'bg-gradient-to-br from-yellow-400 to-orange-500 text-white shadow-lg shadow-yellow-500/30' :
                        idx === 1 ? 'bg-gradient-to-br from-gray-300 to-gray-400 text-gray-800' :
                        idx === 2 ? 'bg-gradient-to-br from-amber-500 to-amber-600 text-white' :
                        'bg-white/10 text-gray-400'
                      }`}>
                        {idx < 3 ? (idx === 0 ? '🥇' : idx === 1 ? '🥈' : '🥉') : `#${idx + 1}`}
                      </div>
                      
                      {/* Avatar */}
                      <div className={`w-14 h-14 rounded-xl flex items-center justify-center ${
                        us.user.account_type === 'label' ? 'bg-yellow-500/20' : 'bg-purple-500/20'
                      }`}>
                        {us.user.profile_image ? (
                          <img src={us.user.profile_image + '?w=56'} className="w-14 h-14 rounded-xl object-cover" style={{ width: '56px' }} />
                        ) : us.user.account_type === 'label' ? (
                          <Building2 className="w-7 h-7 text-yellow-400" />
                        ) : (
                          <User className="w-7 h-7 text-purple-400" />
                        )}
                      </div>
                      
                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="font-semibold text-white truncate">
                            {us.user.display_name || us.user.label_name || 'Unknown'}
                          </h4>
                          {us.user.account_type === 'label' && (
                            <Badge className="bg-yellow-500/20 text-yellow-400 text-xs border-0">Label</Badge>
                          )}
                          {us.user.kyc_status === 'approved' && (
                            <Badge className="bg-blue-500/20 text-blue-400 text-xs border-0">
                              <CheckCircle className="w-3 h-3 mr-1" />Verified
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-4 mt-1">
                          <span className="text-xs text-gray-400 flex items-center gap-1">
                            <Music className="w-3 h-3" />{us.totalTracks} tracks
                          </span>
                          <span className="text-xs text-green-400 flex items-center gap-1">
                            <CheckCircle className="w-3 h-3" />{us.liveTracks} live
                          </span>
                          {us.pendingTracks > 0 && (
                            <span className="text-xs text-yellow-400 flex items-center gap-1">
                              <Clock className="w-3 h-3" />{us.pendingTracks} pending
                            </span>
                          )}
                        </div>
                        
                        {/* Top Track Preview */}
                        {us.topTrack && (
                          <div className="mt-2 flex items-center gap-2 p-2 rounded-lg bg-white/5">
                            {us.topTrack.cover_art ? (
                              <img src={us.topTrack.cover_art + '?w=24'} className="w-6 h-6 rounded object-cover" style={{ width: '24px' }} />
                            ) : (
                              <Music className="w-4 h-4 text-purple-400" />
                            )}
                            <span className="text-xs text-gray-400 truncate">Top: {us.topTrack.title}</span>
                          </div>
                        )}
                      </div>
                      
                      {/* Stats */}
                      <div className="grid grid-cols-2 gap-3 text-right flex-shrink-0">
                        <div>
                          <p className="text-lg font-bold text-green-400">
                            {us.totalStreams >= 1000 ? `${(us.totalStreams / 1000).toFixed(1)}K` : us.totalStreams}
                          </p>
                          <p className="text-xs text-gray-500">streams</p>
                        </div>
                        <div>
                          <p className="text-lg font-bold text-yellow-400">₹{us.totalEarnings.toFixed(0)}</p>
                          <p className="text-xs text-gray-500">revenue</p>
                        </div>
                      </div>
                      
                      {/* Growth indicator */}
                      <div className={`flex items-center gap-1 px-2 py-1 rounded-full ${
                        us.growth > 0 ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                      }`}>
                        {us.growth > 0 ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
                        <span className="text-sm font-medium">{Math.abs(us.growth).toFixed(0)}%</span>
                      </div>
                      
                      <ChevronRight className="w-5 h-5 text-gray-500 group-hover:text-white transition-colors" />
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Artists Tab */}
        <TabsContent value="artists" className="space-y-6">
          {/* Search */}
          <div className="flex gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search artists..."
                className="bg-white/5 border-white/10 pl-10 h-12"
              />
            </div>
          </div>

          {/* Artists Grid */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredUsers.filter(us => us.user.account_type !== 'label').map((us, idx) => (
              <Card 
                key={us.user._row_id}
                onClick={() => handleViewDetails(us.user)}
                className="glass-morphism border-white/10 hover:border-purple-500/40 transition-all duration-300 hover:scale-[1.02] cursor-pointer group overflow-hidden"
              >
                <div className="h-1.5 bg-gradient-to-r from-purple-500 to-pink-500" />
                <CardContent className="p-5">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-14 h-14 rounded-xl bg-purple-500/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                      {us.user.profile_image ? (
                        <img src={us.user.profile_image + '?w=56'} className="w-14 h-14 rounded-xl object-cover" style={{ width: '56px' }} />
                      ) : (
                        <User className="w-7 h-7 text-purple-400" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-white truncate">{us.user.display_name || 'Unknown'}</h4>
                      {us.user.kyc_status === 'approved' && (
                        <Badge className="bg-blue-500/20 text-blue-400 text-xs border-0 mt-1">
                          <CheckCircle className="w-3 h-3 mr-1" />Verified
                        </Badge>
                      )}
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2 text-sm mb-4">
                    <div className="bg-white/5 rounded-lg p-2 text-center">
                      <p className="font-bold text-white">{us.totalTracks}</p>
                      <p className="text-xs text-gray-400">Tracks</p>
                    </div>
                    <div className="bg-white/5 rounded-lg p-2 text-center">
                      <p className="font-bold text-green-400">
                        {us.totalStreams >= 1000 ? `${(us.totalStreams / 1000).toFixed(1)}K` : us.totalStreams}
                      </p>
                      <p className="text-xs text-gray-400">Streams</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-yellow-400 font-semibold">₹{us.totalEarnings.toFixed(0)}</span>
                    <ChevronRight className="w-4 h-4 text-gray-500 group-hover:text-white transition-colors" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Labels Tab */}
        <TabsContent value="labels" className="space-y-6">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredUsers.filter(us => us.user.account_type === 'label').map((us, idx) => (
              <Card 
                key={us.user._row_id}
                onClick={() => handleViewDetails(us.user)}
                className="glass-morphism border-white/10 hover:border-yellow-500/40 transition-all duration-300 hover:scale-[1.02] cursor-pointer group overflow-hidden"
              >
                <div className="h-1.5 bg-gradient-to-r from-yellow-500 to-orange-500" />
                <CardContent className="p-5">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-14 h-14 rounded-xl bg-yellow-500/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                      {us.user.profile_image ? (
                        <img src={us.user.profile_image + '?w=56'} className="w-14 h-14 rounded-xl object-cover" style={{ width: '56px' }} />
                      ) : (
                        <Building2 className="w-7 h-7 text-yellow-400" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-white truncate">{us.user.label_name || 'Unknown Label'}</h4>
                      <Badge className="bg-yellow-500/20 text-yellow-400 text-xs border-0 mt-1">
                        <Crown className="w-3 h-3 mr-1" />Record Label
                      </Badge>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-3 gap-2 text-sm mb-4">
                    <div className="bg-white/5 rounded-lg p-2 text-center">
                      <p className="font-bold text-white">{us.totalTracks}</p>
                      <p className="text-xs text-gray-400">Tracks</p>
                    </div>
                    <div className="bg-white/5 rounded-lg p-2 text-center">
                      <p className="font-bold text-green-400">
                        {us.totalStreams >= 1000 ? `${(us.totalStreams / 1000).toFixed(1)}K` : us.totalStreams}
                      </p>
                      <p className="text-xs text-gray-400">Streams</p>
                    </div>
                    <div className="bg-white/5 rounded-lg p-2 text-center">
                      <p className="font-bold text-yellow-400">₹{us.totalEarnings.toFixed(0)}</p>
                      <p className="text-xs text-gray-400">Revenue</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-400">{us.liveTracks} live tracks</span>
                    <ChevronRight className="w-4 h-4 text-gray-500 group-hover:text-white transition-colors" />
                  </div>
                </CardContent>
              </Card>
            ))}
            
            {filteredUsers.filter(us => us.user.account_type === 'label').length === 0 && (
              <div className="col-span-full text-center py-12">
                <Building2 className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                <p className="text-gray-400">No labels found</p>
              </div>
            )}
          </div>
        </TabsContent>

        {/* Growth Tab */}
        <TabsContent value="growth" className="space-y-6">
          <Card className="glass-morphism border-white/10">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-green-400" />
                Growth Analysis
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {userStats.map((us, idx) => (
                  <div 
                    key={us.user._row_id}
                    className="flex items-center gap-4 p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-all cursor-pointer"
                    onClick={() => handleViewDetails(us.user)}
                  >
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                      us.user.account_type === 'label' ? 'bg-yellow-500/20' : 'bg-purple-500/20'
                    }`}>
                      {us.user.account_type === 'label' ? (
                        <Building2 className="w-6 h-6 text-yellow-400" />
                      ) : (
                        <User className="w-6 h-6 text-purple-400" />
                      )}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-white truncate">
                        {us.user.display_name || us.user.label_name || 'Unknown'}
                      </h4>
                      <p className="text-xs text-gray-400">{us.totalTracks} tracks · {us.liveTracks} live</p>
                    </div>
                    
                    <div className="flex-1">
                      <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full transition-all ${
                            us.growth > 0 ? 'bg-gradient-to-r from-green-500 to-emerald-500' : 'bg-gradient-to-r from-red-500 to-rose-500'
                          }`}
                          style={{ width: `${Math.min(100, Math.abs(us.growth))}%` }}
                        />
                      </div>
                    </div>
                    
                    <div className={`flex items-center gap-1 px-3 py-1.5 rounded-full font-medium ${
                      us.growth > 0 ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                    }`}>
                      {us.growth > 0 ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
                      {Math.abs(us.growth).toFixed(1)}%
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Detail Dialog */}
      <Dialog open={showDetailDialog} onOpenChange={setShowDetailDialog}>
        <DialogContent className="bg-card border-white/10 max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              {selectedUser?.account_type === 'label' ? (
                <Building2 className="w-5 h-5 text-yellow-400" />
              ) : (
                <User className="w-5 h-5 text-purple-400" />
              )}
              {selectedUser?.display_name || selectedUser?.label_name || 'User Details'}
            </DialogTitle>
          </DialogHeader>
          
          {selectedUser && (() => {
            const us = userStats.find(u => u.user._row_id === selectedUser._row_id);
            if (!us) return null;
            
            return (
              <div className="space-y-4 mt-4">
                {/* Profile Header */}
                <div className="flex items-center gap-4 p-4 rounded-xl bg-gradient-to-r from-purple-500/20 to-pink-500/20">
                  <div className={`w-20 h-20 rounded-xl flex items-center justify-center ${
                    selectedUser.account_type === 'label' ? 'bg-yellow-500/30' : 'bg-purple-500/30'
                  }`}>
                    {selectedUser.profile_image ? (
                      <img src={selectedUser.profile_image + '?w=80'} className="w-20 h-20 rounded-xl object-cover" style={{ width: '80px' }} />
                    ) : selectedUser.account_type === 'label' ? (
                      <Building2 className="w-10 h-10 text-yellow-400" />
                    ) : (
                      <User className="w-10 h-10 text-purple-400" />
                    )}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-white">{selectedUser.display_name || selectedUser.label_name}</h3>
                    <p className="text-sm text-gray-400">{selectedUser.email}</p>
                    <div className="flex gap-2 mt-2">
                      {selectedUser.account_type === 'label' && (
                        <Badge className="bg-yellow-500/20 text-yellow-400 border-0">Label</Badge>
                      )}
                      {selectedUser.kyc_status === 'approved' && (
                        <Badge className="bg-blue-500/20 text-blue-400 border-0">Verified</Badge>
                      )}
                    </div>
                  </div>
                </div>
                
                {/* Stats Grid */}
                <div className="grid grid-cols-4 gap-3">
                  <div className="p-4 rounded-xl bg-white/5 text-center">
                    <p className="text-2xl font-bold text-white">{us.totalTracks}</p>
                    <p className="text-xs text-gray-400">Tracks</p>
                  </div>
                  <div className="p-4 rounded-xl bg-white/5 text-center">
                    <p className="text-2xl font-bold text-green-400">
                      {us.totalStreams >= 1000 ? `${(us.totalStreams / 1000).toFixed(1)}K` : us.totalStreams}
                    </p>
                    <p className="text-xs text-gray-400">Streams</p>
                  </div>
                  <div className="p-4 rounded-xl bg-white/5 text-center">
                    <p className="text-2xl font-bold text-yellow-400">₹{us.totalEarnings.toFixed(0)}</p>
                    <p className="text-xs text-gray-400">Revenue</p>
                  </div>
                  <div className="p-4 rounded-xl bg-white/5 text-center">
                    <p className="text-2xl font-bold text-blue-400">{us.liveTracks}</p>
                    <p className="text-xs text-gray-400">Live</p>
                  </div>
                </div>
                
                {/* Recent Tracks */}
                {us.tracks.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="text-sm font-medium text-gray-400">Recent Tracks</h4>
                    <div className="space-y-2">
                      {us.tracks.slice(0, 5).map(track => (
                        <div key={track._row_id} className="flex items-center gap-3 p-2 rounded-lg bg-white/5">
                          {track.cover_art ? (
                            <img src={track.cover_art + '?w=40'} className="w-10 h-10 rounded object-cover" style={{ width: '40px' }} />
                          ) : (
                            <div className="w-10 h-10 rounded bg-purple-500/20 flex items-center justify-center">
                              <Music className="w-5 h-5 text-purple-400" />
                            </div>
                          )}
                          <div className="flex-1 min-w-0">
                            <p className="text-sm text-white truncate">{track.title}</p>
                            <p className="text-xs text-gray-400">{track.singer}</p>
                          </div>
                          <Badge className={
                            track.status === 'live' || track.status === 'approved' ? 'bg-green-500/20 text-green-400 border-0' :
                            track.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400 border-0' :
                            'bg-red-500/20 text-red-400 border-0'
                          }>
                            {track.status}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })()}
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDetailDialog(false)} className="border-white/20">Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
