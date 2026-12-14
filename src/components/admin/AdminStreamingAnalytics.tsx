// @ts-nocheck
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { 
  Music, Play, Plus, TrendingUp, DollarSign, Search, BarChart3, 
  Calendar, Download, Sparkles, Zap, Globe, Headphones, Eye,
  ArrowUpRight, ArrowDownRight, Activity, Users, Crown, Target,
  RefreshCw, Loader, Filter, ChevronRight, Star, Award, Flame,
  PieChart, LineChart, Smartphone, Tv, Radio, Database, Clock,
  Building2, IndianRupee, Hash
} from 'lucide-react';
import db from '@/lib/shared/kliv-database.js';
import { useToast } from '@/hooks/use-toast';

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
  isrc?: string;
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
  isrc?: string;
  status?: string;
  _created_at?: number;
}

interface UserProfile {
  _row_id: number;
  user_id: string;
  display_name?: string;
  label_name?: string;
  account_type?: string;
}

interface AdminStreamingAnalyticsProps {
  tracks: Track[];
  streamingData: StreamData[];
  users: UserProfile[];
  onAddStreamData: (trackId: number, streams: number, platform: string, revenue: number, country?: string) => void;
  onRefresh?: () => void;
}

// Platform data with logos and colors
const PLATFORMS = [
  { value: 'spotify', label: 'Spotify', color: 'from-green-500 to-green-600', textColor: 'text-green-400', icon: '🟢', bgColor: 'bg-green-500/20' },
  { value: 'apple_music', label: 'Apple Music', color: 'from-pink-500 to-pink-600', textColor: 'text-pink-400', icon: '🍎', bgColor: 'bg-pink-500/20' },
  { value: 'youtube_music', label: 'YouTube Music', color: 'from-red-500 to-red-600', textColor: 'text-red-400', icon: '▶️', bgColor: 'bg-red-500/20' },
  { value: 'amazon', label: 'Amazon Music', color: 'from-blue-500 to-blue-600', textColor: 'text-blue-400', icon: '🔵', bgColor: 'bg-blue-500/20' },
  { value: 'jiosaavn', label: 'JioSaavn', color: 'from-purple-500 to-purple-600', textColor: 'text-purple-400', icon: '🎵', bgColor: 'bg-purple-500/20' },
  { value: 'wynk', label: 'Wynk Music', color: 'from-orange-500 to-orange-600', textColor: 'text-orange-400', icon: '🎧', bgColor: 'bg-orange-500/20' },
  { value: 'gaana', label: 'Gaana', color: 'from-yellow-500 to-yellow-600', textColor: 'text-yellow-400', icon: '🎶', bgColor: 'bg-yellow-500/20' },
  { value: 'hungama', label: 'Hungama', color: 'from-cyan-500 to-cyan-600', textColor: 'text-cyan-400', icon: '🎤', bgColor: 'bg-cyan-500/20' },
  { value: 'resso', label: 'Resso', color: 'from-teal-500 to-teal-600', textColor: 'text-teal-400', icon: '🎼', bgColor: 'bg-teal-500/20' },
  { value: 'soundcloud', label: 'SoundCloud', color: 'from-orange-600 to-orange-700', textColor: 'text-orange-300', icon: '☁️', bgColor: 'bg-orange-600/20' },
  { value: 'deezer', label: 'Deezer', color: 'from-purple-600 to-purple-700', textColor: 'text-purple-300', icon: '🎹', bgColor: 'bg-purple-600/20' },
  { value: 'tidal', label: 'Tidal', color: 'from-slate-600 to-slate-700', textColor: 'text-slate-300', icon: '🌊', bgColor: 'bg-slate-600/20' },
];

const COUNTRIES = [
  { code: 'IN', name: 'India', flag: '🇮🇳' },
  { code: 'US', name: 'United States', flag: '🇺🇸' },
  { code: 'UK', name: 'United Kingdom', flag: '🇬🇧' },
  { code: 'AE', name: 'UAE', flag: '🇦🇪' },
  { code: 'AU', name: 'Australia', flag: '🇦🇺' },
  { code: 'CA', name: 'Canada', flag: '🇨🇦' },
  { code: 'DE', name: 'Germany', flag: '🇩🇪' },
  { code: 'FR', name: 'France', flag: '🇫🇷' },
  { code: 'NP', name: 'Nepal', flag: '🇳🇵' },
  { code: 'BD', name: 'Bangladesh', flag: '🇧🇩' },
  { code: 'PK', name: 'Pakistan', flag: '🇵🇰' },
  { code: 'GLOBAL', name: 'Global', flag: '🌍' },
];

export default function AdminStreamingAnalytics({ tracks, streamingData, users, onAddStreamData, onRefresh }: AdminStreamingAnalyticsProps) {
  const { toast } = useToast();
  const [selectedTab, setSelectedTab] = useState('overview');
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showBulkDialog, setShowBulkDialog] = useState(false);
  const [selectedTrackId, setSelectedTrackId] = useState<number | null>(null);
  const [selectedArtist, setSelectedArtist] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [dateRange, setDateRange] = useState<'7d' | '30d' | '90d' | 'all'>('30d');
  const [loading, setLoading] = useState(false);
  
  // Form states
  const [formStreams, setFormStreams] = useState('');
  const [formPlatform, setFormPlatform] = useState('spotify');
  const [formRevenue, setFormRevenue] = useState('');
  const [formCountry, setFormCountry] = useState('IN');

  // Calculate statistics
  const totalStreams = tracks.reduce((sum, t) => sum + (t.streams || 0), 0);
  const totalEarnings = tracks.reduce((sum, t) => sum + (t.earnings || 0), 0);
  const totalTracks = tracks.length;
  const liveTracks = tracks.filter(t => t.status === 'live' || t.status === 'approved').length;

  // Platform statistics
  const platformStats = PLATFORMS.map(p => {
    const platformData = streamingData.filter(s => s.platform === p.value);
    const totalStreams = platformData.reduce((sum, s) => sum + (s.streams || 0), 0);
    const totalRevenue = platformData.reduce((sum, s) => sum + (s.revenue || 0), 0);
    return {
      ...p,
      streams: totalStreams,
      revenue: totalRevenue,
      count: platformData.length,
      avgPerTrack: platformData.length > 0 ? totalStreams / platformData.length : 0
    };
  }).sort((a, b) => b.streams - a.streams);

  // Country statistics
  const countryStats = COUNTRIES.map(c => {
    const countryData = streamingData.filter(s => s.country === c.code);
    const totalStreams = countryData.reduce((sum, s) => sum + (s.streams || 0), 0);
    const totalRevenue = countryData.reduce((sum, s) => sum + (s.revenue || 0), 0);
    return {
      ...c,
      streams: totalStreams,
      revenue: totalRevenue,
      percentage: totalStreams > 0 ? (totalStreams / Math.max(1, streamingData.reduce((sum, s) => sum + (s.streams || 0), 0))) * 100 : 0
    };
  }).sort((a, b) => b.streams - a.streams);

  // Artist performance
  const artistStats = users.map(u => {
    const artistTracks = tracks.filter(t => t._created_by === u.user_id);
    const totalStreams = artistTracks.reduce((sum, t) => sum + (t.streams || 0), 0);
    const totalEarnings = artistTracks.reduce((sum, t) => sum + (t.earnings || 0), 0);
    return {
      user: u,
      tracks: artistTracks.length,
      streams: totalStreams,
      earnings: totalEarnings,
      liveTracks: artistTracks.filter(t => t.status === 'live' || t.status === 'approved').length
    };
  }).sort((a, b) => b.streams - a.streams);

  // Top performing tracks
  const topTracks = [...tracks]
    .sort((a, b) => (b.streams || 0) - (a.streams || 0))
    .slice(0, 10);

  // Handle submit
  const handleSubmit = () => {
    if (!selectedTrackId || !formStreams || !formRevenue) {
      toast({ title: 'Please fill all required fields', variant: 'destructive' });
      return;
    }
    onAddStreamData(selectedTrackId, Number(formStreams), formPlatform, Number(formRevenue), formCountry);
    toast({ title: '✅ Streaming data added successfully!' });
    resetForm();
    setShowAddDialog(false);
  };

  const resetForm = () => {
    setSelectedTrackId(null);
    setFormStreams('');
    setFormPlatform('spotify');
    setFormRevenue('');
    setFormCountry('IN');
  };

  // Filter tracks
  const filteredTracks = tracks.filter(t => {
    const matchesSearch = t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.singer?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesArtist = selectedArtist === 'all' || t._created_by === selectedArtist;
    return matchesSearch && matchesArtist;
  });

  return (
    <div className="space-y-6">
      {/* Hero Stats Section */}
      <div className="relative overflow-hidden rounded-3xl p-6 md:p-8">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-600/30 via-pink-600/20 to-orange-500/20" />
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNIDQwIDAgTCAwIDAgMCA0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLW9wYWNpdHk9IjAuMDUiIHN0cm9rZS13aWR0aD0iMSIvPjwvcGF0dGVybj48L2RlZnM+PHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0idXJsKCNncmlkKSIvPjwvc3ZnPg==')] opacity-50" />
        
        <div className="relative">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center shadow-2xl bg-gradient-to-br from-purple-500 to-pink-500 animate-pulse">
                <BarChart3 className="w-8 h-8 text-white" />
              </div>
              <div>
                <h2 className="text-2xl md:text-3xl font-bold text-white flex items-center gap-2">
                  Streaming Analytics
                  <Sparkles className="w-6 h-6 text-yellow-400 animate-pulse" />
                </h2>
                <p className="text-gray-400">Platform-wise streaming data & artist performance</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={onRefresh} className="border-white/20 hover:bg-white/10">
                <RefreshCw className="w-4 h-4 mr-2" />
                Refresh
              </Button>
              <Button onClick={() => setShowAddDialog(true)} className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 shadow-lg shadow-green-500/25">
                <Plus className="w-4 h-4 mr-2" />
                Add Data
              </Button>
            </div>
          </div>

          {/* Main Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card className="bg-gradient-to-br from-purple-500/30 to-purple-600/30 border-purple-500/40 hover:scale-105 transition-all duration-300 cursor-pointer group">
              <CardContent className="p-5">
                <div className="flex justify-between items-start mb-3">
                  <div className="w-12 h-12 rounded-xl bg-purple-500/30 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Music className="w-6 h-6 text-purple-300" />
                  </div>
                  <Badge className="bg-green-500/20 text-green-400 border-0 animate-pulse">
                    <ArrowUpRight className="w-3 h-3 mr-1" />
                    +8.5%
                  </Badge>
                </div>
                <p className="text-3xl font-bold text-white group-hover:scale-105 transition-transform">{totalTracks}</p>
                <p className="text-sm text-gray-400">Total Tracks</p>
                <div className="mt-3 h-1.5 bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-purple-400 to-pink-400 rounded-full" style={{ width: `${(liveTracks / Math.max(1, totalTracks)) * 100}%` }} />
                </div>
                <p className="text-xs text-gray-500 mt-1">{liveTracks} live tracks</p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-green-500/30 to-emerald-600/30 border-green-500/40 hover:scale-105 transition-all duration-300 cursor-pointer group">
              <CardContent className="p-5">
                <div className="flex justify-between items-start mb-3">
                  <div className="w-12 h-12 rounded-xl bg-green-500/30 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Play className="w-6 h-6 text-green-300" />
                  </div>
                  <Badge className="bg-green-500/20 text-green-400 border-0 animate-pulse">
                    <ArrowUpRight className="w-3 h-3 mr-1" />
                    +23.4%
                  </Badge>
                </div>
                <p className="text-3xl font-bold text-white group-hover:scale-105 transition-transform">
                  {totalStreams >= 1000000 ? `${(totalStreams / 1000000).toFixed(1)}M` : 
                   totalStreams >= 1000 ? `${(totalStreams / 1000).toFixed(1)}K` : totalStreams}
                </p>
                <p className="text-sm text-gray-400">Total Streams</p>
                <div className="mt-3 h-1.5 bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-green-400 to-emerald-400 rounded-full animate-pulse" style={{ width: '78%' }} />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-yellow-500/30 to-orange-600/30 border-yellow-500/40 hover:scale-105 transition-all duration-300 cursor-pointer group">
              <CardContent className="p-5">
                <div className="flex justify-between items-start mb-3">
                  <div className="w-12 h-12 rounded-xl bg-yellow-500/30 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <IndianRupee className="w-6 h-6 text-yellow-300" />
                  </div>
                  <Badge className="bg-green-500/20 text-green-400 border-0 animate-pulse">
                    <ArrowUpRight className="w-3 h-3 mr-1" />
                    +12.8%
                  </Badge>
                </div>
                <p className="text-3xl font-bold text-white group-hover:scale-105 transition-transform">₹{totalEarnings.toFixed(0)}</p>
                <p className="text-sm text-gray-400">Total Revenue</p>
                <div className="mt-3 h-1.5 bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-yellow-400 to-orange-400 rounded-full" style={{ width: '65%' }} />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-blue-500/30 to-cyan-600/30 border-blue-500/40 hover:scale-105 transition-all duration-300 cursor-pointer group">
              <CardContent className="p-5">
                <div className="flex justify-between items-start mb-3">
                  <div className="w-12 h-12 rounded-xl bg-blue-500/30 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Users className="w-6 h-6 text-blue-300" />
                  </div>
                  <Badge className="bg-green-500/20 text-green-400 border-0">
                    <ArrowUpRight className="w-3 h-3 mr-1" />
                    +15.2%
                  </Badge>
                </div>
                <p className="text-3xl font-bold text-white group-hover:scale-105 transition-transform">{users.length}</p>
                <p className="text-sm text-gray-400">Artists/Labels</p>
                <div className="mt-3 h-1.5 bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-blue-400 to-cyan-400 rounded-full" style={{ width: '82%' }} />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
        <TabsList className="bg-white/5 border border-white/10 p-1 h-auto flex flex-wrap gap-1">
          <TabsTrigger value="overview" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-600 data-[state=active]:to-pink-600">
            <BarChart3 className="w-4 h-4 mr-2" />Overview
          </TabsTrigger>
          <TabsTrigger value="platforms" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-600 data-[state=active]:to-pink-600">
            <Globe className="w-4 h-4 mr-2" />Platforms
          </TabsTrigger>
          <TabsTrigger value="artists" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-600 data-[state=active]:to-pink-600">
            <Crown className="w-4 h-4 mr-2" />Artists
          </TabsTrigger>
          <TabsTrigger value="tracks" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-600 data-[state=active]:to-pink-600">
            <Music className="w-4 h-4 mr-2" />Tracks
          </TabsTrigger>
          <TabsTrigger value="countries" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-600 data-[state=active]:to-pink-600">
            <Globe className="w-4 h-4 mr-2" />Countries
          </TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Platform Distribution */}
            <Card className="glass-morphism border-white/10">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <PieChart className="w-5 h-5 text-purple-400" />
                  Platform Distribution
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {platformStats.slice(0, 6).map((p, i) => (
                    <div key={p.value} className="animate-fade-in-up" style={{ animationDelay: `${i * 100}ms` }}>
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-white text-sm font-medium flex items-center gap-2">
                          <span className="text-lg">{p.icon}</span>
                          {p.label}
                        </span>
                        <div className="flex items-center gap-3">
                          <span className={`text-sm font-semibold ${p.textColor}`}>
                            {p.streams >= 1000 ? `${(p.streams / 1000).toFixed(1)}K` : p.streams}
                          </span>
                          <span className="text-gray-400 text-xs">₹{p.revenue.toFixed(0)}</span>
                        </div>
                      </div>
                      <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                        <div 
                          className={`h-full bg-gradient-to-r ${p.color} rounded-full transition-all duration-1000`} 
                          style={{ width: `${totalStreams > 0 ? (p.streams / totalStreams * 100) : 0}%` }} 
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Top Countries */}
            <Card className="glass-morphism border-white/10">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Globe className="w-5 h-5 text-cyan-400" />
                  Top Countries
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {countryStats.slice(0, 6).map((c, i) => (
                    <div key={c.code} className="animate-fade-in-up" style={{ animationDelay: `${i * 100}ms` }}>
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-white text-sm font-medium flex items-center gap-2">
                          <span className="text-lg">{c.flag}</span>
                          {c.name}
                        </span>
                        <div className="flex items-center gap-3">
                          <span className="text-cyan-400 text-sm font-semibold">
                            {c.streams >= 1000 ? `${(c.streams / 1000).toFixed(1)}K` : c.streams}
                          </span>
                          <Badge variant="outline" className="border-white/20 text-gray-400 text-xs">
                            {c.percentage.toFixed(1)}%
                          </Badge>
                        </div>
                      </div>
                      <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full transition-all duration-1000" 
                          style={{ width: `${c.percentage}%` }} 
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Top Tracks */}
          <Card className="glass-morphism border-white/10">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Flame className="w-5 h-5 text-orange-400 animate-pulse" />
                Top Performing Tracks
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-4">
                {topTracks.slice(0, 6).map((track, idx) => (
                  <div 
                    key={track._row_id} 
                    className="flex items-center gap-4 p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-all hover:scale-[1.02] cursor-pointer group"
                  >
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                      idx === 0 ? 'bg-yellow-500/30 text-yellow-400' :
                      idx === 1 ? 'bg-gray-400/30 text-gray-300' :
                      idx === 2 ? 'bg-amber-600/30 text-amber-500' :
                      'bg-white/10 text-gray-400'
                    }`}>
                      {idx < 3 ? <Crown className="w-5 h-5" /> : <span className="font-bold">#{idx + 1}</span>}
                    </div>
                    {track.cover_art ? (
                      <img src={track.cover_art + '?w=48'} alt="" className="w-12 h-12 rounded-lg object-cover" style={{ width: '48px' }} />
                    ) : (
                      <div className="w-12 h-12 rounded-lg bg-purple-500/20 flex items-center justify-center">
                        <Music className="w-6 h-6 text-purple-400" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-white truncate group-hover:text-purple-300 transition-colors">{track.title}</h4>
                      <p className="text-sm text-gray-400 truncate">{track.singer || 'Unknown Artist'}</p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-sm font-bold text-green-400">
                        {(track.streams || 0) >= 1000 ? `${((track.streams || 0) / 1000).toFixed(1)}K` : track.streams || 0}
                      </p>
                      <p className="text-xs text-gray-500">₹{(track.earnings || 0).toFixed(0)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Platforms Tab */}
        <TabsContent value="platforms" className="space-y-6">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {platformStats.map((p, idx) => (
              <Card 
                key={p.value}
                className={`glass-morphism border-white/10 hover:border-${p.textColor.replace('text-', '')}/50 transition-all duration-300 hover:scale-105 cursor-pointer group overflow-hidden`}
                style={{ animationDelay: `${idx * 50}ms` }}
              >
                <div className={`h-1.5 bg-gradient-to-r ${p.color}`} />
                <CardContent className="p-5">
                  <div className="flex items-center justify-between mb-4">
                    <div className={`w-14 h-14 rounded-xl ${p.bgColor} flex items-center justify-center text-2xl group-hover:scale-110 transition-transform`}>
                      {p.icon}
                    </div>
                    {p.streams > 0 && (
                      <Badge className="bg-green-500/20 text-green-400 border-0">
                        <TrendingUp className="w-3 h-3 mr-1" />
                        Active
                      </Badge>
                    )}
                  </div>
                  <h3 className={`font-bold text-lg ${p.textColor} mb-3`}>{p.label}</h3>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div className="bg-white/5 rounded-lg p-2 text-center">
                      <p className="text-white font-bold">{p.streams >= 1000 ? `${(p.streams / 1000).toFixed(1)}K` : p.streams}</p>
                      <p className="text-gray-500 text-xs">Streams</p>
                    </div>
                    <div className="bg-white/5 rounded-lg p-2 text-center">
                      <p className="text-green-400 font-bold">₹{p.revenue.toFixed(0)}</p>
                      <p className="text-gray-500 text-xs">Revenue</p>
                    </div>
                    <div className="bg-white/5 rounded-lg p-2 text-center">
                      <p className="text-purple-400 font-bold">{p.count}</p>
                      <p className="text-gray-500 text-xs">Entries</p>
                    </div>
                    <div className="bg-white/5 rounded-lg p-2 text-center">
                      <p className="text-cyan-400 font-bold">{p.avgPerTrack >= 1000 ? `${(p.avgPerTrack / 1000).toFixed(1)}K` : p.avgPerTrack.toFixed(0)}</p>
                      <p className="text-gray-500 text-xs">Avg/Track</p>
                    </div>
                  </div>
                  <div className="mt-4 h-2 bg-white/10 rounded-full overflow-hidden">
                    <div 
                      className={`h-full bg-gradient-to-r ${p.color} transition-all duration-1000`}
                      style={{ width: `${totalStreams > 0 ? Math.min(100, (p.streams / totalStreams * 100)) : 0}%` }}
                    />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Artists Tab */}
        <TabsContent value="artists" className="space-y-6">
          <Card className="glass-morphism border-white/10">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Crown className="w-5 h-5 text-yellow-400" />
                Artist/Label Performance Leaderboard
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[500px]">
                <div className="space-y-3">
                  {artistStats.map((artist, idx) => (
                    <div 
                      key={artist.user._row_id}
                      className="flex items-center gap-4 p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-all cursor-pointer group"
                    >
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 font-bold ${
                        idx === 0 ? 'bg-gradient-to-br from-yellow-400 to-orange-500 text-white' :
                        idx === 1 ? 'bg-gradient-to-br from-gray-300 to-gray-400 text-gray-800' :
                        idx === 2 ? 'bg-gradient-to-br from-amber-500 to-amber-600 text-white' :
                        'bg-white/10 text-gray-400'
                      }`}>
                        {idx < 3 ? (idx === 0 ? '🥇' : idx === 1 ? '🥈' : '🥉') : `#${idx + 1}`}
                      </div>
                      
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 ${
                        artist.user.account_type === 'label' ? 'bg-yellow-500/20' : 'bg-purple-500/20'
                      }`}>
                        {artist.user.account_type === 'label' ? (
                          <Building2 className="w-6 h-6 text-yellow-400" />
                        ) : (
                          <Users className="w-6 h-6 text-purple-400" />
                        )}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h4 className="font-semibold text-white truncate">
                            {artist.user.display_name || artist.user.label_name || 'Unknown'}
                          </h4>
                          {artist.user.account_type === 'label' && (
                            <Badge className="bg-yellow-500/20 text-yellow-400 text-xs border-0">Label</Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-4 mt-1 text-xs text-gray-400">
                          <span className="flex items-center gap-1"><Music className="w-3 h-3" />{artist.tracks} tracks</span>
                          <span className="flex items-center gap-1"><Activity className="w-3 h-3 text-green-400" />{artist.liveTracks} live</span>
                        </div>
                      </div>
                      
                      <div className="text-right flex-shrink-0">
                        <p className="text-lg font-bold text-green-400">
                          {artist.streams >= 1000 ? `${(artist.streams / 1000).toFixed(1)}K` : artist.streams}
                        </p>
                        <p className="text-sm text-gray-500">₹{artist.earnings.toFixed(0)}</p>
                      </div>
                      
                      <ChevronRight className="w-5 h-5 text-gray-500 group-hover:text-white transition-colors" />
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tracks Tab */}
        <TabsContent value="tracks" className="space-y-6">
          {/* Search and Filter */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search tracks..."
                className="bg-white/5 border-white/10 pl-10 h-12"
              />
            </div>
            <Select value={selectedArtist} onValueChange={setSelectedArtist}>
              <SelectTrigger className="w-full sm:w-48 bg-white/5 border-white/10 h-12">
                <SelectValue placeholder="All Artists" />
              </SelectTrigger>
              <SelectContent className="bg-card border-white/10">
                <SelectItem value="all">All Artists</SelectItem>
                {users.map(u => (
                  <SelectItem key={u.user_id} value={u.user_id}>
                    {u.display_name || u.label_name || 'Unknown'}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Tracks Grid */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredTracks.slice(0, 12).map((track, idx) => {
              const artist = users.find(u => u.user_id === track._created_by);
              return (
                <Card 
                  key={track._row_id}
                  className="glass-morphism border-white/10 hover:border-purple-500/40 transition-all duration-300 hover:scale-[1.02] cursor-pointer group overflow-hidden"
                  style={{ animationDelay: `${idx * 30}ms` }}
                >
                  <CardContent className="p-0">
                    <div className="relative">
                      {track.cover_art ? (
                        <img src={track.cover_art + '?w=400'} alt="" className="w-full h-40 object-cover" style={{ width: '100%' }} />
                      ) : (
                        <div className="w-full h-40 bg-gradient-to-br from-purple-500/30 to-pink-500/30 flex items-center justify-center">
                          <Music className="w-16 h-16 text-purple-400/50" />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                      <Badge className={`absolute top-3 right-3 ${
                        track.status === 'live' || track.status === 'approved' ? 'bg-green-500/80' :
                        track.status === 'pending' ? 'bg-yellow-500/80' : 'bg-red-500/80'
                      }`}>
                        {track.status}
                      </Badge>
                      <div className="absolute bottom-3 left-3 right-3">
                        <h4 className="font-bold text-white text-lg truncate">{track.title}</h4>
                        <p className="text-sm text-gray-300">{track.singer || 'Unknown'}</p>
                      </div>
                    </div>
                    <div className="p-4">
                      <div className="grid grid-cols-2 gap-3 text-sm">
                        <div className="bg-white/5 rounded-lg p-2 text-center">
                          <Play className="w-4 h-4 text-green-400 mx-auto mb-1" />
                          <p className="text-white font-bold">{(track.streams || 0).toLocaleString()}</p>
                          <p className="text-gray-500 text-xs">Streams</p>
                        </div>
                        <div className="bg-white/5 rounded-lg p-2 text-center">
                          <DollarSign className="w-4 h-4 text-yellow-400 mx-auto mb-1" />
                          <p className="text-green-400 font-bold">₹{(track.earnings || 0).toFixed(2)}</p>
                          <p className="text-gray-500 text-xs">Revenue</p>
                        </div>
                      </div>
                      <Button 
                        onClick={() => { setSelectedTrackId(track._row_id); setShowAddDialog(true); }}
                        className="w-full mt-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                        size="sm"
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        Add Stream Data
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        {/* Countries Tab */}
        <TabsContent value="countries" className="space-y-6">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {countryStats.map((c, idx) => (
              <Card 
                key={c.code}
                className="glass-morphism border-white/10 hover:border-cyan-500/40 transition-all duration-300 hover:scale-105 cursor-pointer"
                style={{ animationDelay: `${idx * 50}ms` }}
              >
                <CardContent className="p-5">
                  <div className="flex items-center gap-4 mb-4">
                    <span className="text-4xl">{c.flag}</span>
                    <div>
                      <h3 className="font-bold text-white">{c.name}</h3>
                      <p className="text-sm text-gray-400">{c.code}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-sm mb-4">
                    <div className="bg-white/5 rounded-lg p-2 text-center">
                      <p className="text-cyan-400 font-bold">{c.streams >= 1000 ? `${(c.streams / 1000).toFixed(1)}K` : c.streams}</p>
                      <p className="text-gray-500 text-xs">Streams</p>
                    </div>
                    <div className="bg-white/5 rounded-lg p-2 text-center">
                      <p className="text-green-400 font-bold">₹{c.revenue.toFixed(0)}</p>
                      <p className="text-gray-500 text-xs">Revenue</p>
                    </div>
                  </div>
                  <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 transition-all duration-1000"
                      style={{ width: `${c.percentage}%` }}
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-2 text-center">{c.percentage.toFixed(1)}% of total</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Add Streaming Data Dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="bg-card border-white/10 max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <Plus className="w-5 h-5 text-green-400" />
              Add Streaming Data
            </DialogTitle>
            <DialogDescription className="text-gray-400">
              Add streaming statistics for a track
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label className="text-gray-400">Select Track</Label>
              <Select value={selectedTrackId?.toString() || ''} onValueChange={(val) => setSelectedTrackId(Number(val))}>
                <SelectTrigger className="bg-white/5 border-white/10">
                  <SelectValue placeholder="Choose a track" />
                </SelectTrigger>
                <SelectContent className="bg-card border-white/10 max-h-60">
                  {tracks.map(track => (
                    <SelectItem key={track._row_id} value={track._row_id.toString()}>
                      <div className="flex items-center gap-2">
                        {track.cover_art && (
                          <img src={track.cover_art + '?w=32'} alt="" className="w-8 h-8 rounded object-cover" style={{ width: '32px' }} />
                        )}
                        <div>
                          <p className="font-medium">{track.title}</p>
                          <p className="text-xs text-gray-400">{track.singer || 'Unknown'}</p>
                        </div>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-gray-400">Platform</Label>
                <Select value={formPlatform} onValueChange={setFormPlatform}>
                  <SelectTrigger className="bg-white/5 border-white/10">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-card border-white/10">
                    {PLATFORMS.map(p => (
                      <SelectItem key={p.value} value={p.value}>
                        <span className="flex items-center gap-2">
                          <span>{p.icon}</span>
                          <span className={p.textColor}>{p.label}</span>
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-gray-400">Country</Label>
                <Select value={formCountry} onValueChange={setFormCountry}>
                  <SelectTrigger className="bg-white/5 border-white/10">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-card border-white/10">
                    {COUNTRIES.map(c => (
                      <SelectItem key={c.code} value={c.code}>
                        <span className="flex items-center gap-2">
                          <span>{c.flag}</span>
                          {c.name}
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-gray-400">Streams Count</Label>
                <Input
                  type="number"
                  value={formStreams}
                  onChange={(e) => setFormStreams(e.target.value)}
                  placeholder="Enter streams"
                  className="bg-white/5 border-white/10"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-gray-400">Revenue (₹)</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={formRevenue}
                  onChange={(e) => setFormRevenue(e.target.value)}
                  placeholder="Enter revenue"
                  className="bg-white/5 border-white/10"
                />
              </div>
            </div>

            {/* Quick presets */}
            <div className="space-y-2">
              <Label className="text-gray-400">Quick Presets</Label>
              <div className="flex flex-wrap gap-2">
                {[
                  { streams: 100, revenue: 0.35, label: '100 streams' },
                  { streams: 500, revenue: 1.75, label: '500 streams' },
                  { streams: 1000, revenue: 3.50, label: '1K streams' },
                  { streams: 5000, revenue: 17.50, label: '5K streams' },
                  { streams: 10000, revenue: 35, label: '10K streams' },
                ].map(preset => (
                  <Button
                    key={preset.streams}
                    variant="outline"
                    size="sm"
                    onClick={() => { setFormStreams(preset.streams.toString()); setFormRevenue(preset.revenue.toString()); }}
                    className="border-white/20 hover:bg-white/10 text-xs"
                  >
                    {preset.label}
                  </Button>
                ))}
              </div>
            </div>
          </div>
          
          <DialogFooter className="mt-6">
            <Button variant="outline" onClick={() => setShowAddDialog(false)} className="border-white/20">Cancel</Button>
            <Button 
              onClick={handleSubmit} 
              disabled={!selectedTrackId || !formStreams || !formRevenue}
              className="bg-gradient-to-r from-green-600 to-emerald-600"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Data
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
