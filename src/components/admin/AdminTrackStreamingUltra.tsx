// @ts-nocheck
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Progress } from '@/components/ui/progress';
import { Switch } from '@/components/ui/switch';
import {
  Music, Play, Plus, TrendingUp, DollarSign, Search, BarChart3,
  Globe, Headphones, Eye, Download, Sparkles, Zap, Target,
  ArrowUpRight, ArrowDownRight, Radio, Disc, Heart, Share2,
  Calendar, Clock, IndianRupee, Users, Crown, Star, Activity,
  Flame, Award, Gift, Rocket, Settings, RefreshCw, CheckCircle,
  AlertCircle, Loader2, Volume2, Waves, BarChart2, PieChart,
  LineChart, Calculator, Percent, Maximize2, Filter, X, Edit3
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
}

interface StreamEntry {
  id?: number;
  track_id: number;
  track_title?: string;
  platform: string;
  streams: number;
  revenue: number;
  country: string;
  date: string;
}

interface AdminTrackStreamingUltraProps {
  tracks: Track[];
  streamingData?: StreamEntry[];
  onAddStreamData: (data: StreamEntry) => void;
  onBulkAddStreams?: (entries: StreamEntry[]) => void;
  onUpdateTrackStreams?: (trackId: number, totalStreams: number, totalEarnings: number) => void;
}

// Extended platform list with emojis and rates
const PLATFORMS = [
  { value: 'spotify', label: 'Spotify', icon: '🎵', color: 'from-green-500 to-green-600', bg: 'bg-green-500', rate: 0.003, region: 'Global' },
  { value: 'apple_music', label: 'Apple Music', icon: '🍎', color: 'from-pink-500 to-rose-600', bg: 'bg-pink-500', rate: 0.008, region: 'Global' },
  { value: 'youtube_music', label: 'YouTube Music', icon: '📺', color: 'from-red-500 to-red-600', bg: 'bg-red-500', rate: 0.002, region: 'Global' },
  { value: 'amazon_music', label: 'Amazon Music', icon: '📦', color: 'from-orange-500 to-amber-600', bg: 'bg-orange-500', rate: 0.004, region: 'Global' },
  { value: 'jiosaavn', label: 'JioSaavn', icon: '🎶', color: 'from-purple-500 to-violet-600', bg: 'bg-purple-500', rate: 0.001, region: 'India' },
  { value: 'wynk', label: 'Wynk Music', icon: '🔵', color: 'from-blue-500 to-indigo-600', bg: 'bg-blue-500', rate: 0.001, region: 'India' },
  { value: 'gaana', label: 'Gaana', icon: '🎧', color: 'from-orange-400 to-red-500', bg: 'bg-orange-400', rate: 0.001, region: 'India' },
  { value: 'hungama', label: 'Hungama', icon: '🌟', color: 'from-yellow-500 to-orange-600', bg: 'bg-yellow-500', rate: 0.001, region: 'India' },
  { value: 'resso', label: 'Resso', icon: '🔊', color: 'from-cyan-500 to-blue-600', bg: 'bg-cyan-500', rate: 0.002, region: 'Asia' },
  { value: 'soundcloud', label: 'SoundCloud', icon: '☁️', color: 'from-orange-500 to-orange-600', bg: 'bg-orange-500', rate: 0.003, region: 'Global' },
  { value: 'deezer', label: 'Deezer', icon: '🎹', color: 'from-purple-400 to-pink-500', bg: 'bg-purple-400', rate: 0.004, region: 'Global' },
  { value: 'tidal', label: 'Tidal', icon: '🌊', color: 'from-blue-600 to-blue-700', bg: 'bg-blue-600', rate: 0.012, region: 'Global' },
  { value: 'instagram_reels', label: 'Instagram Reels', icon: '📸', color: 'from-pink-500 to-purple-600', bg: 'bg-pink-500', rate: 0.0005, region: 'Global' },
  { value: 'facebook', label: 'Facebook', icon: '👤', color: 'from-blue-500 to-blue-600', bg: 'bg-blue-500', rate: 0.0003, region: 'Global' },
  { value: 'tiktok', label: 'TikTok', icon: '🎬', color: 'from-gray-800 to-gray-900', bg: 'bg-gray-800', rate: 0.0002, region: 'Global' },
  { value: 'snapchat', label: 'Snapchat', icon: '👻', color: 'from-yellow-400 to-yellow-500', bg: 'bg-yellow-400', rate: 0.0001, region: 'Global' },
  { value: 'boomplay', label: 'Boomplay', icon: '🎵', color: 'from-orange-600 to-red-600', bg: 'bg-orange-600', rate: 0.002, region: 'Africa' },
  { value: 'anghami', label: 'Anghami', icon: '🎤', color: 'from-purple-600 to-purple-700', bg: 'bg-purple-600', rate: 0.003, region: 'Middle East' },
];

const COUNTRIES = [
  { code: 'IN', name: 'India', flag: '🇮🇳', multiplier: 1.0 },
  { code: 'US', name: 'United States', flag: '🇺🇸', multiplier: 1.5 },
  { code: 'UK', name: 'United Kingdom', flag: '🇬🇧', multiplier: 1.3 },
  { code: 'CA', name: 'Canada', flag: '🇨🇦', multiplier: 1.2 },
  { code: 'AU', name: 'Australia', flag: '🇦🇺', multiplier: 1.2 },
  { code: 'AE', name: 'UAE', flag: '🇦🇪', multiplier: 1.4 },
  { code: 'SG', name: 'Singapore', flag: '🇸🇬', multiplier: 1.1 },
  { code: 'DE', name: 'Germany', flag: '🇩🇪', multiplier: 1.2 },
  { code: 'FR', name: 'France', flag: '🇫🇷', multiplier: 1.1 },
  { code: 'JP', name: 'Japan', flag: '🇯🇵', multiplier: 1.3 },
  { code: 'KR', name: 'South Korea', flag: '🇰🇷', multiplier: 1.2 },
  { code: 'BR', name: 'Brazil', flag: '🇧🇷', multiplier: 0.9 },
  { code: 'MX', name: 'Mexico', flag: '🇲🇽', multiplier: 0.8 },
  { code: 'GLOBAL', name: 'Global', flag: '🌍', multiplier: 1.0 },
];

export default function AdminTrackStreamingUltra({
  tracks,
  streamingData = [],
  onAddStreamData,
  onBulkAddStreams,
  onUpdateTrackStreams
}: AdminTrackStreamingUltraProps) {
  const [activeTab, setActiveTab] = useState('add-streams');
  const [searchQuery, setSearchQuery] = useState('');
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [showBulkAdd, setShowBulkAdd] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  
  // Single stream add form
  const [selectedTrackId, setSelectedTrackId] = useState<number | null>(null);
  const [selectedPlatform, setSelectedPlatform] = useState('spotify');
  const [streamCount, setStreamCount] = useState('');
  const [revenue, setRevenue] = useState('');
  const [country, setCountry] = useState('IN');
  const [autoCalculate, setAutoCalculate] = useState(true);

  // Bulk add form
  const [bulkTrackId, setBulkTrackId] = useState<number | null>(null);
  const [bulkEntries, setBulkEntries] = useState<Array<{ platform: string; streams: string; enabled: boolean }>>([]);
  const [bulkCountry, setBulkCountry] = useState('IN');

  // Filter tracks - show all tracks if none are live, for admin
  const allTracks = tracks;
  const filteredTracks = allTracks.filter(t => 
    t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.singer?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Stats calculation
  const totalStreams = tracks.reduce((sum, t) => sum + (t.streams || 0), 0);
  const totalEarnings = tracks.reduce((sum, t) => sum + (t.earnings || 0), 0);
  const avgStreamsPerTrack = tracks.length > 0 ? Math.floor(totalStreams / tracks.length) : 0;

  // Calculate revenue based on platform and country
  const calculateRevenue = (streams: number, platform: string, countryCode: string) => {
    const platformInfo = PLATFORMS.find(p => p.value === platform);
    const countryInfo = COUNTRIES.find(c => c.code === countryCode);
    if (!platformInfo) return 0;
    const multiplier = countryInfo?.multiplier || 1;
    return Number((streams * platformInfo.rate * multiplier).toFixed(4));
  };

  // Auto-calculate revenue when streams change
  const handleStreamsChange = (value: string) => {
    setStreamCount(value);
    if (autoCalculate && value) {
      const calculatedRevenue = calculateRevenue(Number(value), selectedPlatform, country);
      setRevenue(calculatedRevenue.toString());
    }
  };

  // Handle single stream add
  const handleAddStream = () => {
    if (!selectedTrackId || !streamCount || !revenue) return;
    
    setIsProcessing(true);
    
    const entry: StreamEntry = {
      track_id: selectedTrackId,
      track_title: tracks.find(t => t._row_id === selectedTrackId)?.title,
      platform: selectedPlatform,
      streams: Number(streamCount),
      revenue: Number(revenue),
      country: country,
      date: new Date().toISOString().split('T')[0]
    };
    
    setTimeout(() => {
      onAddStreamData(entry);
      
      // Update track totals if handler provided
      if (onUpdateTrackStreams) {
        const track = tracks.find(t => t._row_id === selectedTrackId);
        if (track) {
          onUpdateTrackStreams(
            selectedTrackId,
            (track.streams || 0) + Number(streamCount),
            (track.earnings || 0) + Number(revenue)
          );
        }
      }
      
      setIsProcessing(false);
      setStreamCount('');
      setRevenue('');
      setShowQuickAdd(false);
    }, 500);
  };

  // Initialize bulk entries
  const initBulkEntries = () => {
    setBulkEntries(PLATFORMS.map(p => ({
      platform: p.value,
      streams: '',
      enabled: ['spotify', 'apple_music', 'youtube_music', 'jiosaavn'].includes(p.value)
    })));
  };

  // Handle bulk add
  const handleBulkAdd = () => {
    if (!bulkTrackId) return;
    
    setIsProcessing(true);
    
    const entries: StreamEntry[] = bulkEntries
      .filter(e => e.enabled && e.streams)
      .map(e => ({
        track_id: bulkTrackId,
        track_title: tracks.find(t => t._row_id === bulkTrackId)?.title,
        platform: e.platform,
        streams: Number(e.streams),
        revenue: calculateRevenue(Number(e.streams), e.platform, bulkCountry),
        country: bulkCountry,
        date: new Date().toISOString().split('T')[0]
      }));
    
    setTimeout(() => {
      if (onBulkAddStreams) {
        onBulkAddStreams(entries);
      } else {
        entries.forEach(entry => onAddStreamData(entry));
      }
      
      // Update track totals
      if (onUpdateTrackStreams) {
        const track = tracks.find(t => t._row_id === bulkTrackId);
        if (track) {
          const totalNewStreams = entries.reduce((sum, e) => sum + e.streams, 0);
          const totalNewRevenue = entries.reduce((sum, e) => sum + e.revenue, 0);
          onUpdateTrackStreams(
            bulkTrackId,
            (track.streams || 0) + totalNewStreams,
            (track.earnings || 0) + totalNewRevenue
          );
        }
      }
      
      setIsProcessing(false);
      setShowBulkAdd(false);
      setBulkEntries([]);
    }, 1000);
  };

  // Get platform info
  const getPlatformInfo = (value: string) => PLATFORMS.find(p => p.value === value);

  return (
    <div className="space-y-6">
      {/* Ultra Stats Header */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-purple-500/20 via-pink-500/20 to-purple-500/20 border-purple-500/30 hover:scale-105 transition-all relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-r from-purple-500/0 via-white/5 to-purple-500/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
          <CardContent className="p-5 relative">
            <div className="flex items-center justify-between mb-3">
              <div className="p-2 rounded-xl bg-purple-500/20">
                <Music className="w-6 h-6 text-purple-400" />
              </div>
              <Badge className="bg-purple-500/30 text-purple-300">
                <TrendingUp className="w-3 h-3 mr-1" />
                +12%
              </Badge>
            </div>
            <p className="text-3xl font-bold text-white">{tracks.length}</p>
            <p className="text-sm text-gray-400">Total Tracks</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-500/20 via-emerald-500/20 to-green-500/20 border-green-500/30 hover:scale-105 transition-all relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-r from-green-500/0 via-white/5 to-green-500/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
          <CardContent className="p-5 relative">
            <div className="flex items-center justify-between mb-3">
              <div className="p-2 rounded-xl bg-green-500/20">
                <Play className="w-6 h-6 text-green-400" />
              </div>
              <Badge className="bg-green-500/30 text-green-300 animate-pulse">
                <Activity className="w-3 h-3 mr-1" />
                Live
              </Badge>
            </div>
            <p className="text-3xl font-bold text-white">{totalStreams.toLocaleString()}</p>
            <p className="text-sm text-gray-400">Total Streams</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-yellow-500/20 via-amber-500/20 to-yellow-500/20 border-yellow-500/30 hover:scale-105 transition-all relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-r from-yellow-500/0 via-white/5 to-yellow-500/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
          <CardContent className="p-5 relative">
            <div className="flex items-center justify-between mb-3">
              <div className="p-2 rounded-xl bg-yellow-500/20">
                <IndianRupee className="w-6 h-6 text-yellow-400" />
              </div>
              <Badge className="bg-yellow-500/30 text-yellow-300">
                <Crown className="w-3 h-3 mr-1" />
                Revenue
              </Badge>
            </div>
            <p className="text-3xl font-bold text-white">₹{totalEarnings.toFixed(2)}</p>
            <p className="text-sm text-gray-400">Total Earnings</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-cyan-500/20 via-blue-500/20 to-cyan-500/20 border-cyan-500/30 hover:scale-105 transition-all relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/0 via-white/5 to-cyan-500/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
          <CardContent className="p-5 relative">
            <div className="flex items-center justify-between mb-3">
              <div className="p-2 rounded-xl bg-cyan-500/20">
                <BarChart3 className="w-6 h-6 text-cyan-400" />
              </div>
              <Badge className="bg-cyan-500/30 text-cyan-300">
                <Calculator className="w-3 h-3 mr-1" />
                Avg
              </Badge>
            </div>
            <p className="text-3xl font-bold text-white">{avgStreamsPerTrack.toLocaleString()}</p>
            <p className="text-sm text-gray-400">Avg per Track</p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="flex flex-wrap gap-3">
        <Button
          onClick={() => { setShowQuickAdd(true); }}
          className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 shadow-lg shadow-green-500/30 hover:scale-105 transition-all"
        >
          <Plus className="w-5 h-5 mr-2" />
          Quick Add Streams
          <Sparkles className="w-4 h-4 ml-2 animate-pulse" />
        </Button>

        <Button
          onClick={() => { initBulkEntries(); setBulkTrackId(null); setShowBulkAdd(true); }}
          className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 shadow-lg shadow-purple-500/30 hover:scale-105 transition-all"
        >
          <Rocket className="w-5 h-5 mr-2" />
          Bulk Add (All Platforms)
          <Zap className="w-4 h-4 ml-2" />
        </Button>

        <Button
          variant="outline"
          className="border-white/20 hover:bg-white/10"
        >
          <Download className="w-4 h-4 mr-2" />
          Export Report
        </Button>
      </div>

      {/* Tabs Navigation */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-4 bg-white/5 border border-white/10">
          <TabsTrigger value="add-streams" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-green-600 data-[state=active]:to-emerald-600 gap-2">
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Add Streams</span>
          </TabsTrigger>
          <TabsTrigger value="platforms" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-600 data-[state=active]:to-pink-600 gap-2">
            <Globe className="w-4 h-4" />
            <span className="hidden sm:inline">Platforms</span>
          </TabsTrigger>
          <TabsTrigger value="tracks" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-cyan-600 gap-2">
            <Music className="w-4 h-4" />
            <span className="hidden sm:inline">Track Stats</span>
          </TabsTrigger>
          <TabsTrigger value="analytics" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-600 data-[state=active]:to-amber-600 gap-2">
            <BarChart3 className="w-4 h-4" />
            <span className="hidden sm:inline">Analytics</span>
          </TabsTrigger>
        </TabsList>

        {/* Add Streams Tab */}
        <TabsContent value="add-streams" className="mt-4">
          <Card className="glass-morphism border-green-500/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-gradient-to-br from-green-500/30 to-emerald-500/30">
                  <Plus className="w-6 h-6 text-green-400" />
                </div>
                <div>
                  <span className="text-white">Add Streaming Data</span>
                  <p className="text-sm text-gray-400 font-normal">Add streams and earnings to tracks</p>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Track Selection */}
              <div className="space-y-2">
                <Label className="text-white flex items-center gap-2">
                  <Music className="w-4 h-4 text-purple-400" />
                  Select Track *
                </Label>
                <Select value={selectedTrackId?.toString() || ''} onValueChange={(val) => setSelectedTrackId(Number(val))}>
                  <SelectTrigger className="bg-white/5 border-white/10 h-auto py-3">
                    <SelectValue placeholder="Choose a track..." />
                  </SelectTrigger>
                  <SelectContent className="bg-card max-h-80">
                    <div className="p-2">
                      <Input
                        placeholder="Search tracks..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="bg-white/5 border-white/10 mb-2"
                      />
                    </div>
                    <ScrollArea className="h-60">
                      {filteredTracks.map(track => (
                        <SelectItem key={track._row_id} value={track._row_id.toString()}>
                          <div className="flex items-center gap-3 py-1">
                            {track.cover_art ? (
                              <img src={track.cover_art + '?w=40'} alt="" className="w-10 h-10 rounded-lg object-cover" />
                            ) : (
                              <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center">
                                <Music className="w-5 h-5 text-purple-400" />
                              </div>
                            )}
                            <div>
                              <p className="font-medium">{track.title}</p>
                              <p className="text-xs text-gray-400">{track.singer} • {(track.streams || 0).toLocaleString()} streams</p>
                            </div>
                          </div>
                        </SelectItem>
                      ))}
                    </ScrollArea>
                  </SelectContent>
                </Select>
              </div>

              {/* Platform & Country Selection */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-white flex items-center gap-2">
                    <Globe className="w-4 h-4 text-blue-400" />
                    Platform *
                  </Label>
                  <Select value={selectedPlatform} onValueChange={(val) => { setSelectedPlatform(val); if (autoCalculate && streamCount) handleStreamsChange(streamCount); }}>
                    <SelectTrigger className="bg-white/5 border-white/10 h-auto py-3">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-card max-h-80">
                      <ScrollArea className="h-60">
                        {PLATFORMS.map(p => (
                          <SelectItem key={p.value} value={p.value}>
                            <div className="flex items-center gap-3">
                              <span className="text-xl">{p.icon}</span>
                              <div>
                                <p className="font-medium">{p.label}</p>
                                <p className="text-xs text-gray-400">₹{p.rate}/stream • {p.region}</p>
                              </div>
                            </div>
                          </SelectItem>
                        ))}
                      </ScrollArea>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="text-white flex items-center gap-2">
                    <Target className="w-4 h-4 text-orange-400" />
                    Country
                  </Label>
                  <Select value={country} onValueChange={(val) => { setCountry(val); if (autoCalculate && streamCount) handleStreamsChange(streamCount); }}>
                    <SelectTrigger className="bg-white/5 border-white/10 h-auto py-3">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-card">
                      {COUNTRIES.map(c => (
                        <SelectItem key={c.code} value={c.code}>
                          <div className="flex items-center gap-2">
                            <span className="text-xl">{c.flag}</span>
                            <span>{c.name}</span>
                            <Badge className="ml-2 bg-white/10 text-xs">{c.multiplier}x</Badge>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Streams & Revenue */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-white flex items-center gap-2">
                    <Play className="w-4 h-4 text-green-400" />
                    Stream Count *
                  </Label>
                  <Input
                    type="number"
                    value={streamCount}
                    onChange={(e) => handleStreamsChange(e.target.value)}
                    placeholder="Enter number of streams"
                    className="bg-white/5 border-white/10 h-12 text-lg"
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label className="text-white flex items-center gap-2">
                      <IndianRupee className="w-4 h-4 text-yellow-400" />
                      Revenue (₹) *
                    </Label>
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={autoCalculate}
                        onCheckedChange={setAutoCalculate}
                        className="data-[state=checked]:bg-green-500"
                      />
                      <span className="text-xs text-gray-400">Auto</span>
                    </div>
                  </div>
                  <Input
                    type="number"
                    step="0.0001"
                    value={revenue}
                    onChange={(e) => setRevenue(e.target.value)}
                    placeholder="Revenue amount"
                    disabled={autoCalculate}
                    className="bg-white/5 border-white/10 h-12 text-lg"
                  />
                </div>
              </div>

              {/* Platform Rate Info */}
              {selectedPlatform && (
                <div className="p-4 rounded-xl bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/20">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{getPlatformInfo(selectedPlatform)?.icon}</span>
                    <div>
                      <p className="text-white font-medium">{getPlatformInfo(selectedPlatform)?.label}</p>
                      <p className="text-sm text-gray-400">
                        Rate: ₹{getPlatformInfo(selectedPlatform)?.rate}/stream
                        {country !== 'IN' && ` × ${COUNTRIES.find(c => c.code === country)?.multiplier}x (${COUNTRIES.find(c => c.code === country)?.name})`}
                      </p>
                    </div>
                    {streamCount && revenue && (
                      <Badge className="ml-auto bg-green-500/20 text-green-400">
                        <CheckCircle className="w-3 h-3 mr-1" />
                        ₹{Number(revenue).toFixed(4)} revenue
                      </Badge>
                    )}
                  </div>
                </div>
              )}

              {/* Submit Button */}
              <Button
                onClick={handleAddStream}
                disabled={!selectedTrackId || !streamCount || !revenue || isProcessing}
                className="w-full h-14 bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600 hover:from-green-700 hover:via-emerald-700 hover:to-teal-700 text-lg font-bold shadow-lg shadow-green-500/30 disabled:opacity-50"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Adding Streams...
                  </>
                ) : (
                  <>
                    <Plus className="w-5 h-5 mr-2" />
                    Add Streaming Data
                    <Sparkles className="w-5 h-5 ml-2" />
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Platforms Tab */}
        <TabsContent value="platforms" className="mt-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {PLATFORMS.map((p, idx) => (
              <Card 
                key={p.value}
                className={`bg-gradient-to-br ${p.color} border-white/20 hover:scale-105 transition-all cursor-pointer relative overflow-hidden group`}
              >
                <div className="absolute inset-0 bg-black/40" />
                <CardContent className="p-4 relative z-10">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-3xl">{p.icon}</span>
                    {idx < 3 && (
                      <Badge className="bg-yellow-500 text-black text-xs">
                        <Crown className="w-3 h-3 mr-1" />
                        Top
                      </Badge>
                    )}
                  </div>
                  <h4 className="font-bold text-white mb-1">{p.label}</h4>
                  <p className="text-xs text-white/70 mb-2">{p.region}</p>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-white/70">Rate</span>
                    <span className="text-white font-semibold">₹{p.rate}/stream</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Tracks Stats Tab */}
        <TabsContent value="tracks" className="mt-4">
          <Card className="glass-morphism">
            <CardContent className="p-4">
              <div className="space-y-3">
                {[...tracks]
                  .sort((a, b) => (b.streams || 0) - (a.streams || 0))
                  .slice(0, 15)
                  .map((track, idx) => (
                    <div 
                      key={track._row_id}
                      className="flex items-center gap-4 p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-all group"
                    >
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-white text-sm ${
                        idx === 0 ? 'bg-gradient-to-br from-yellow-400 to-orange-500' :
                        idx === 1 ? 'bg-gradient-to-br from-gray-300 to-gray-400 text-gray-800' :
                        idx === 2 ? 'bg-gradient-to-br from-amber-600 to-amber-700' :
                        'bg-white/20'
                      }`}>
                        {idx < 3 ? ['👑', '🥈', '🥉'][idx] : `#${idx + 1}`}
                      </div>

                      {track.cover_art ? (
                        <img 
                          src={track.cover_art + '?w=56'} 
                          alt={track.title}
                          className="w-14 h-14 rounded-lg object-cover flex-shrink-0"
                        />
                      ) : (
                        <div className="w-14 h-14 rounded-lg bg-purple-500/20 flex items-center justify-center flex-shrink-0">
                          <Music className="w-7 h-7 text-purple-400" />
                        </div>
                      )}

                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-white truncate group-hover:text-purple-400 transition-colors">
                          {track.title}
                        </h4>
                        <p className="text-sm text-gray-400">{track.singer}</p>
                      </div>

                      <div className="text-right">
                        <div className="flex items-center gap-1 text-green-400">
                          <Play className="w-4 h-4" />
                          <span className="font-bold">{(track.streams || 0).toLocaleString()}</span>
                        </div>
                        <div className="flex items-center gap-1 text-yellow-400">
                          <IndianRupee className="w-4 h-4" />
                          <span className="font-bold">₹{(track.earnings || 0).toFixed(2)}</span>
                        </div>
                      </div>

                      <Button
                        size="sm"
                        onClick={() => { setSelectedTrackId(track._row_id); setShowQuickAdd(true); }}
                        className="bg-gradient-to-r from-green-600 to-emerald-600 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Plus className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics" className="mt-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card className="glass-morphism">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-white">
                  <PieChart className="w-5 h-5 text-purple-400" />
                  Platform Distribution
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {PLATFORMS.slice(0, 8).map(p => {
                    const percentage = Math.random() * 30 + 5; // Demo data
                    return (
                      <div key={p.value} className="space-y-1">
                        <div className="flex items-center justify-between text-sm">
                          <span className="flex items-center gap-2">
                            <span>{p.icon}</span>
                            <span className="text-white">{p.label}</span>
                          </span>
                          <span className="text-gray-400">{percentage.toFixed(1)}%</span>
                        </div>
                        <Progress value={percentage} className="h-2" />
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            <Card className="glass-morphism">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-white">
                  <Target className="w-5 h-5 text-orange-400" />
                  Country Distribution
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {COUNTRIES.slice(0, 8).map(c => {
                    const percentage = Math.random() * 40 + 5; // Demo data
                    return (
                      <div key={c.code} className="space-y-1">
                        <div className="flex items-center justify-between text-sm">
                          <span className="flex items-center gap-2">
                            <span>{c.flag}</span>
                            <span className="text-white">{c.name}</span>
                          </span>
                          <span className="text-gray-400">{percentage.toFixed(1)}%</span>
                        </div>
                        <Progress value={percentage} className="h-2" />
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Quick Add Dialog */}
      <Dialog open={showQuickAdd} onOpenChange={setShowQuickAdd}>
        <DialogContent className="bg-gradient-to-br from-slate-900 via-green-900/20 to-slate-900 border-green-500/30 max-w-md">
          <DialogHeader>
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-gradient-to-br from-green-500/30 to-emerald-500/30 border border-green-500/30 animate-pulse">
                <Zap className="w-6 h-6 text-green-400" />
              </div>
              <div>
                <DialogTitle className="text-xl font-bold bg-gradient-to-r from-green-400 to-emerald-400 bg-clip-text text-transparent">
                  Quick Add Streams
                </DialogTitle>
                <DialogDescription>Add streaming data instantly</DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <Select value={selectedTrackId?.toString() || ''} onValueChange={(val) => setSelectedTrackId(Number(val))}>
              <SelectTrigger className="bg-white/5 border-white/10">
                <SelectValue placeholder="Select track..." />
              </SelectTrigger>
              <SelectContent className="bg-card">
                {tracks.slice(0, 10).map(track => (
                  <SelectItem key={track._row_id} value={track._row_id.toString()}>
                    {track.title} - {track.singer}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <div className="grid grid-cols-2 gap-3">
              <Select value={selectedPlatform} onValueChange={setSelectedPlatform}>
                <SelectTrigger className="bg-white/5 border-white/10">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-card">
                  {PLATFORMS.map(p => (
                    <SelectItem key={p.value} value={p.value}>
                      {p.icon} {p.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={country} onValueChange={setCountry}>
                <SelectTrigger className="bg-white/5 border-white/10">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-card">
                  {COUNTRIES.map(c => (
                    <SelectItem key={c.code} value={c.code}>
                      {c.flag} {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Input
              type="number"
              value={streamCount}
              onChange={(e) => handleStreamsChange(e.target.value)}
              placeholder="Number of streams"
              className="bg-white/5 border-white/10"
            />

            <Input
              type="number"
              step="0.01"
              value={revenue}
              onChange={(e) => setRevenue(e.target.value)}
              placeholder="Revenue (₹)"
              className="bg-white/5 border-white/10"
            />
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowQuickAdd(false)}>Cancel</Button>
            <Button
              onClick={handleAddStream}
              disabled={!selectedTrackId || !streamCount || !revenue || isProcessing}
              className="bg-gradient-to-r from-green-600 to-emerald-600"
            >
              {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4 mr-2" />}
              Add Streams
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Bulk Add Dialog */}
      <Dialog open={showBulkAdd} onOpenChange={setShowBulkAdd}>
        <DialogContent className="bg-gradient-to-br from-slate-900 via-purple-900/20 to-slate-900 border-purple-500/30 max-w-3xl max-h-[90vh] overflow-hidden">
          <DialogHeader>
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-gradient-to-br from-purple-500/30 to-pink-500/30 border border-purple-500/30">
                <Rocket className="w-6 h-6 text-purple-400" />
              </div>
              <div>
                <DialogTitle className="text-xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                  Bulk Add Streams
                </DialogTitle>
                <DialogDescription>Add streams for multiple platforms at once</DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <Select value={bulkTrackId?.toString() || ''} onValueChange={(val) => setBulkTrackId(Number(val))}>
                <SelectTrigger className="bg-white/5 border-white/10">
                  <SelectValue placeholder="Select track..." />
                </SelectTrigger>
                <SelectContent className="bg-card">
                  {tracks.map(track => (
                    <SelectItem key={track._row_id} value={track._row_id.toString()}>
                      {track.title} - {track.singer}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={bulkCountry} onValueChange={setBulkCountry}>
                <SelectTrigger className="bg-white/5 border-white/10">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-card">
                  {COUNTRIES.map(c => (
                    <SelectItem key={c.code} value={c.code}>
                      {c.flag} {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <ScrollArea className="h-[400px] pr-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {bulkEntries.map((entry, idx) => {
                  const platform = PLATFORMS.find(p => p.value === entry.platform);
                  return (
                    <div 
                      key={entry.platform}
                      className={`p-4 rounded-xl border transition-all ${
                        entry.enabled 
                          ? 'bg-white/5 border-white/20' 
                          : 'bg-white/2 border-white/10 opacity-50'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <span className="text-xl">{platform?.icon}</span>
                          <span className="font-medium text-white">{platform?.label}</span>
                        </div>
                        <Switch
                          checked={entry.enabled}
                          onCheckedChange={(checked) => {
                            const updated = [...bulkEntries];
                            updated[idx].enabled = checked;
                            setBulkEntries(updated);
                          }}
                        />
                      </div>
                      <Input
                        type="number"
                        value={entry.streams}
                        onChange={(e) => {
                          const updated = [...bulkEntries];
                          updated[idx].streams = e.target.value;
                          setBulkEntries(updated);
                        }}
                        placeholder="Streams"
                        disabled={!entry.enabled}
                        className="bg-white/5 border-white/10"
                      />
                      {entry.enabled && entry.streams && (
                        <p className="text-xs text-green-400 mt-2">
                          = ₹{calculateRevenue(Number(entry.streams), entry.platform, bulkCountry).toFixed(4)}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </ScrollArea>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowBulkAdd(false)}>Cancel</Button>
            <Button
              onClick={handleBulkAdd}
              disabled={!bulkTrackId || !bulkEntries.some(e => e.enabled && e.streams) || isProcessing}
              className="bg-gradient-to-r from-purple-600 to-pink-600"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <Rocket className="w-4 h-4 mr-2" />
                  Add All Streams
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
