// @ts-nocheck
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Music, Play, Plus, TrendingUp, DollarSign, Search, BarChart3, 
  Calendar, Download, Sparkles, Globe, Headphones, RefreshCw, Loader,
  CheckCircle, User, Eye, Zap, Target, Star, Crown, IndianRupee
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import db from '@/lib/shared/kliv-database.js';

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
  audio_file?: string;
  album_name?: string;
}

interface StreamData {
  _row_id: number;
  track_id?: number;
  track_title?: string;
  user_id?: string;
  platform?: string;
  streams?: number;
  revenue?: number;
  revenue_generated?: number;
  streams_count?: number;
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
}

interface AdminStreamingUltraProps {
  tracks: Track[];
  streamingData?: StreamData[];
  users?: UserProfile[];
  onRefresh: () => void;
}

export default function AdminStreamingUltra({ tracks, streamingData = [], users = [], onRefresh }: AdminStreamingUltraProps) {
  const { toast } = useToast();
  const [selectedTrackId, setSelectedTrackId] = useState<number | null>(null);
  const [streams, setStreams] = useState('');
  const [platform, setPlatform] = useState('spotify');
  const [revenue, setRevenue] = useState('');
  const [country, setCountry] = useState('');
  const [loading, setLoading] = useState(false);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showHistoryDialog, setShowHistoryDialog] = useState(false);
  const [selectedHistoryTrack, setSelectedHistoryTrack] = useState<Track | null>(null);

  const platforms = [
    { value: 'spotify', label: 'Spotify', color: 'text-green-400', bg: 'from-green-500/20 to-emerald-500/20', border: 'border-green-500/30' },
    { value: 'apple_music', label: 'Apple Music', color: 'text-pink-400', bg: 'from-pink-500/20 to-red-500/20', border: 'border-pink-500/30' },
    { value: 'youtube_music', label: 'YouTube Music', color: 'text-red-400', bg: 'from-red-500/20 to-orange-500/20', border: 'border-red-500/30' },
    { value: 'amazon', label: 'Amazon Music', color: 'text-blue-400', bg: 'from-blue-500/20 to-cyan-500/20', border: 'border-blue-500/30' },
    { value: 'jiosaavn', label: 'JioSaavn', color: 'text-purple-400', bg: 'from-purple-500/20 to-indigo-500/20', border: 'border-purple-500/30' },
    { value: 'wynk', label: 'Wynk Music', color: 'text-orange-400', bg: 'from-orange-500/20 to-amber-500/20', border: 'border-orange-500/30' },
    { value: 'gaana', label: 'Gaana', color: 'text-yellow-400', bg: 'from-yellow-500/20 to-lime-500/20', border: 'border-yellow-500/30' },
    { value: 'hungama', label: 'Hungama', color: 'text-rose-400', bg: 'from-rose-500/20 to-pink-500/20', border: 'border-rose-500/30' },
    { value: 'resso', label: 'Resso', color: 'text-cyan-400', bg: 'from-cyan-500/20 to-teal-500/20', border: 'border-cyan-500/30' },
    { value: 'tiktok', label: 'TikTok', color: 'text-fuchsia-400', bg: 'from-fuchsia-500/20 to-purple-500/20', border: 'border-fuchsia-500/30' },
    { value: 'instagram', label: 'Instagram', color: 'text-gradient', bg: 'from-purple-500/20 via-pink-500/20 to-orange-500/20', border: 'border-pink-500/30' },
    { value: 'facebook', label: 'Facebook', color: 'text-blue-500', bg: 'from-blue-600/20 to-blue-500/20', border: 'border-blue-500/30' }
  ];

  const countries = [
    'India', 'USA', 'UK', 'Canada', 'Australia', 'Germany', 'France', 
    'Brazil', 'Mexico', 'Japan', 'South Korea', 'Indonesia', 'Russia',
    'Saudi Arabia', 'UAE', 'Nepal', 'Bangladesh', 'Pakistan', 'Other'
  ];

  const handleSubmit = async () => {
    if (!selectedTrackId || !streams || !revenue) {
      toast({ title: '⚠️ Missing Fields', description: 'Please fill all required fields', variant: 'destructive' });
      return;
    }

    setLoading(true);
    try {
      const selectedTrack = tracks.find(t => t._row_id === selectedTrackId);
      if (!selectedTrack) {
        toast({ title: 'Track not found', variant: 'destructive' });
        setLoading(false);
        return;
      }

      // Insert streaming data with BOTH revenue fields to ensure compatibility
      await db.insert('streaming_data', {
        track_id: selectedTrackId,
        track_title: selectedTrack.title,
        user_id: selectedTrack._created_by,
        platform: platform,
        streams_count: Number(streams),
        revenue_generated: Number(revenue),
        revenue: Number(revenue),
        country: country || 'India',
        date_recorded: new Date().toISOString().split('T')[0],
        status: 'verified'
      });

      // Update track totals
      const newStreams = (selectedTrack.streams || 0) + Number(streams);
      const newEarnings = (selectedTrack.earnings || 0) + Number(revenue);
      
      await db.update('tracks', { _row_id: `eq.${selectedTrackId}` }, {
        streams: newStreams,
        earnings: newEarnings
      });

      // Send notification to artist
      await db.insert('admin_notifications', {
        user_id: selectedTrack._created_by,
        title: '📊 Streaming Data Updated!',
        message: `Your track "${selectedTrack.title}" earned ${Number(streams).toLocaleString()} streams (₹${Number(revenue).toFixed(2)}) on ${platforms.find(p => p.value === platform)?.label || platform}!`,
        type: 'earnings',
        priority: 'normal'
      });

      toast({ title: '✅ Streaming Data Added!', description: `Added ${Number(streams).toLocaleString()} streams for "${selectedTrack.title}"` });
      
      // Reset form
      setSelectedTrackId(null);
      setStreams('');
      setRevenue('');
      setCountry('');
      setPlatform('spotify');
      setShowAddDialog(false);
      onRefresh();
    } catch (error) {
      console.error('Error adding streaming data:', error);
      toast({ title: '❌ Error', description: 'Failed to add streaming data. Please try again.', variant: 'destructive' });
    }
    setLoading(false);
  };

  const getUserName = (userId?: string) => {
    if (!userId) return 'Unknown';
    const user = users.find(u => u.user_id === userId);
    return user?.display_name || user?.label_name || 'Unknown';
  };

  const totalStreams = tracks.reduce((sum, track) => sum + (track.streams || 0), 0);
  const totalEarnings = tracks.reduce((sum, track) => sum + (track.earnings || 0), 0);
  
  // Calculate platform-wise stats
  const platformStats = platforms.map(p => {
    const platformData = streamingData.filter(s => s.platform === p.value);
    const platformStreams = platformData.reduce((sum, s) => sum + (s.streams_count || s.streams || 0), 0);
    const platformRevenue = platformData.reduce((sum, s) => sum + (s.revenue_generated || s.revenue || 0), 0);
    return { ...p, streams: platformStreams, revenue: platformRevenue, count: platformData.length };
  }).sort((a, b) => b.streams - a.streams);

  const topTracks = [...tracks]
    .sort((a, b) => (b.streams || 0) - (a.streams || 0))
    .slice(0, 10);

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-green-500 via-emerald-500 to-cyan-600 flex items-center justify-center shadow-lg shadow-green-500/30 animate-pulse">
            <TrendingUp className="w-7 h-7 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              Streaming Analytics
              <Sparkles className="w-5 h-5 text-yellow-400" />
            </h2>
            <p className="text-gray-400 text-sm">Add and manage streaming data for tracks</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button onClick={onRefresh} variant="outline" className="border-white/20">
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
          <Button onClick={() => setShowAddDialog(true)} className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700">
            <Plus className="w-4 h-4 mr-2" />
            Add Streaming Data
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 border-purple-500/30 hover:scale-105 transition-all cursor-pointer group">
          <CardContent className="p-5">
            <Music className="w-6 h-6 text-purple-400 mb-2 group-hover:scale-110 transition-transform" />
            <p className="text-3xl font-bold text-white group-hover:scale-105 transition-transform">{tracks.length}</p>
            <p className="text-sm text-gray-400">Total Tracks</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 border-green-500/30 hover:scale-105 transition-all cursor-pointer group">
          <CardContent className="p-5">
            <Play className="w-6 h-6 text-green-400 mb-2 group-hover:scale-110 transition-transform" />
            <p className="text-3xl font-bold text-white group-hover:scale-105 transition-transform">{totalStreams.toLocaleString()}</p>
            <p className="text-sm text-gray-400">Total Streams</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-yellow-500/20 to-orange-500/20 border-yellow-500/30 hover:scale-105 transition-all cursor-pointer group">
          <CardContent className="p-5">
            <IndianRupee className="w-6 h-6 text-yellow-400 mb-2 group-hover:scale-110 transition-transform" />
            <p className="text-3xl font-bold text-white group-hover:scale-105 transition-transform">₹{totalEarnings.toLocaleString()}</p>
            <p className="text-sm text-gray-400">Total Earnings</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border-blue-500/30 hover:scale-105 transition-all cursor-pointer group">
          <CardContent className="p-5">
            <Globe className="w-6 h-6 text-blue-400 mb-2 group-hover:scale-110 transition-transform" />
            <p className="text-3xl font-bold text-white group-hover:scale-105 transition-transform">{platforms.length}</p>
            <p className="text-sm text-gray-400">Platforms</p>
          </CardContent>
        </Card>
      </div>

      {/* Platform Analytics */}
      <Card className="glass-morphism border-white/10">
        <CardHeader className="pb-2">
          <CardTitle className="text-white flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-pink-400" />
            Platform Performance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {platformStats.slice(0, 8).map((p, idx) => (
              <div 
                key={p.value}
                className={`p-4 rounded-xl bg-gradient-to-br ${p.bg} ${p.border} border hover:scale-105 transition-all cursor-pointer group`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className={`font-bold ${p.color}`}>{p.label}</span>
                  {idx === 0 && <Crown className="w-4 h-4 text-yellow-400" />}
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Streams</span>
                    <span className="text-white font-semibold">{p.streams.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Revenue</span>
                    <span className={`font-semibold ${p.color}`}>₹{p.revenue.toFixed(2)}</span>
                  </div>
                </div>
                <div className="mt-3 h-1.5 bg-white/10 rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full transition-all bg-gradient-to-r ${p.bg}`}
                    style={{ width: `${totalStreams > 0 ? Math.min((p.streams / totalStreams * 100), 100) : 0}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Top Performing Tracks */}
      <Card className="glass-morphism border-white/10">
        <CardHeader className="pb-2">
          <CardTitle className="text-white flex items-center gap-2">
            <Star className="w-5 h-5 text-yellow-400" />
            Top Performing Tracks
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[400px]">
            <div className="space-y-3">
              {topTracks.map((track, idx) => (
                <div 
                  key={track._row_id} 
                  className="bg-white/5 rounded-xl p-4 hover:bg-white/10 transition-all hover:scale-[1.01] cursor-pointer"
                  onClick={() => { setSelectedHistoryTrack(track); setShowHistoryDialog(true); }}
                >
                  <div className="flex items-center gap-4">
                    <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm ${
                      idx === 0 ? 'bg-gradient-to-br from-yellow-400 to-orange-500' :
                      idx === 1 ? 'bg-gradient-to-br from-gray-300 to-gray-400' :
                      idx === 2 ? 'bg-gradient-to-br from-orange-600 to-amber-600' :
                      'bg-gradient-to-br from-purple-500/30 to-pink-500/30'
                    }`}>
                      #{idx + 1}
                    </div>
                    {track.cover_art ? (
                      <img src={track.cover_art + '?w=60'} alt="" className="w-14 h-14 rounded-lg object-cover flex-shrink-0" style={{ width: '56px' }} />
                    ) : (
                      <div className="w-14 h-14 rounded-lg bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center flex-shrink-0">
                        <Music className="w-6 h-6 text-purple-400" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-white truncate">{track.title}</h4>
                      <p className="text-sm text-gray-400 truncate">{track.singer || 'Unknown Artist'}</p>
                      <div className="flex gap-4 mt-2">
                        <span className="text-green-400 text-xs flex items-center gap-1">
                          <Play className="w-3 h-3" />
                          {(track.streams || 0).toLocaleString()} streams
                        </span>
                        <span className="text-yellow-400 text-xs flex items-center gap-1">
                          <IndianRupee className="w-3 h-3" />
                          ₹{(track.earnings || 0).toFixed(2)}
                        </span>
                      </div>
                    </div>
                    <Badge className={`flex-shrink-0 ${
                      track.status === 'live' ? 'bg-green-500/20 text-green-400' :
                      track.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400' :
                      'bg-gray-500/20 text-gray-400'
                    }`}>
                      {track.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>

      {/* Add Streaming Data Dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="bg-gradient-to-br from-slate-900 via-green-900/20 to-slate-900 border-green-500/30 max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center">
                <Plus className="w-6 h-6 text-white" />
              </div>
              Add Streaming Data
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-5 mt-4">
            {/* Track Selection */}
            <div>
              <Label className="text-gray-300">Select Track *</Label>
              <Select value={selectedTrackId?.toString() || ''} onValueChange={(val) => setSelectedTrackId(Number(val))}>
                <SelectTrigger className="bg-white/5 border-white/10 mt-1">
                  <SelectValue placeholder="Choose a track..." />
                </SelectTrigger>
                <SelectContent className="bg-slate-900 border-white/10 max-h-60">
                  {tracks.filter(t => t.status === 'live' || t.status === 'approved').map(track => (
                    <SelectItem key={track._row_id} value={track._row_id.toString()}>
                      <div className="flex items-center gap-2">
                        {track.cover_art && (
                          <img src={track.cover_art + '?w=32'} alt="" className="w-8 h-8 rounded object-cover" style={{ width: '32px' }} />
                        )}
                        <div>
                          <p className="font-medium text-white">{track.title}</p>
                          <p className="text-xs text-gray-400">{track.singer || 'Unknown'}</p>
                        </div>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Platform */}
            <div>
              <Label className="text-gray-300">Platform *</Label>
              <Select value={platform} onValueChange={setPlatform}>
                <SelectTrigger className="bg-white/5 border-white/10 mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-slate-900 border-white/10">
                  {platforms.map(p => (
                    <SelectItem key={p.value} value={p.value}>
                      <span className={p.color}>{p.label}</span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Streams & Revenue */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-gray-300">Streams Count *</Label>
                <Input
                  type="number"
                  value={streams}
                  onChange={(e) => setStreams(e.target.value)}
                  placeholder="e.g., 10000"
                  className="bg-white/5 border-white/10 mt-1"
                />
              </div>
              <div>
                <Label className="text-gray-300">Revenue (₹) *</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={revenue}
                  onChange={(e) => setRevenue(e.target.value)}
                  placeholder="e.g., 500.50"
                  className="bg-white/5 border-white/10 mt-1"
                />
              </div>
            </div>

            {/* Country */}
            <div>
              <Label className="text-gray-300">Country (Optional)</Label>
              <Select value={country} onValueChange={setCountry}>
                <SelectTrigger className="bg-white/5 border-white/10 mt-1">
                  <SelectValue placeholder="Select country..." />
                </SelectTrigger>
                <SelectContent className="bg-slate-900 border-white/10">
                  {countries.map(c => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Summary Preview */}
            {selectedTrackId && streams && revenue && (
              <div className="p-4 rounded-xl bg-green-500/10 border border-green-500/30">
                <p className="text-green-400 text-sm flex items-center gap-2">
                  <CheckCircle className="w-4 h-4" />
                  Adding {Number(streams).toLocaleString()} streams (₹{Number(revenue).toFixed(2)}) to "{tracks.find(t => t._row_id === selectedTrackId)?.title}"
                </p>
              </div>
            )}
          </div>

          <DialogFooter className="mt-6">
            <Button variant="outline" onClick={() => setShowAddDialog(false)} className="border-white/20">
              Cancel
            </Button>
            <Button 
              onClick={handleSubmit}
              disabled={!selectedTrackId || !streams || !revenue || loading}
              className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
            >
              {loading ? <Loader className="w-4 h-4 animate-spin mr-2" /> : <Plus className="w-4 h-4 mr-2" />}
              Add Streaming Data
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Track History Dialog */}
      <Dialog open={showHistoryDialog} onOpenChange={setShowHistoryDialog}>
        <DialogContent className="bg-gradient-to-br from-slate-900 to-slate-800 border-white/10 max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-3">
              <Eye className="w-5 h-5 text-blue-400" />
              Streaming History: {selectedHistoryTrack?.title}
            </DialogTitle>
          </DialogHeader>

          {selectedHistoryTrack && (
            <ScrollArea className="max-h-[400px]">
              <div className="space-y-3 mt-4">
                {streamingData
                  .filter(s => s.track_id === selectedHistoryTrack._row_id || s.track_title === selectedHistoryTrack.title)
                  .map((stream, idx) => {
                    const platformInfo = platforms.find(p => p.value === stream.platform);
                    return (
                      <div key={stream._row_id} className={`p-4 rounded-xl bg-gradient-to-r ${platformInfo?.bg || 'from-gray-500/20 to-slate-500/20'} ${platformInfo?.border || 'border-gray-500/30'} border`}>
                        <div className="flex items-center justify-between">
                          <div>
                            <p className={`font-semibold ${platformInfo?.color || 'text-white'}`}>{platformInfo?.label || stream.platform}</p>
                            <p className="text-gray-400 text-sm">{stream.country || 'India'} • {stream.date || 'N/A'}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-white font-bold">{(stream.streams_count || stream.streams || 0).toLocaleString()} streams</p>
                            <p className="text-green-400">₹{(stream.revenue_generated || stream.revenue || 0).toFixed(2)}</p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                {streamingData.filter(s => s.track_id === selectedHistoryTrack._row_id || s.track_title === selectedHistoryTrack.title).length === 0 && (
                  <p className="text-center text-gray-400 py-8">No streaming data found for this track</p>
                )}
              </div>
            </ScrollArea>
          )}
        </DialogContent>
      </Dialog>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn { animation: fadeIn 0.5s ease-out; }
      `}</style>
    </div>
  );
}
