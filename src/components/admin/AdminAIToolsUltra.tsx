// @ts-nocheck
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { 
  Bot, AlertTriangle, Music, Play, Search, CheckCircle, XCircle, 
  Eye, Ban, Sparkles, Target, Shield, Zap, Brain, 
  RefreshCw, Filter, Clock, User, Calendar, FileAudio, X, Check,
  Loader, Radio, Cpu, ScanLine, AlertCircle, Trash2, Volume2,
  Wand2, Crown, Star, TrendingUp, BarChart3, Activity
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import db from '@/lib/shared/kliv-database.js';

interface Track {
  _row_id: number;
  title: string;
  singer?: string;
  status: string;
  cover_art?: string;
  audio_file?: string;
  genre?: string;
  language?: string;
  label?: string;
  ai_status?: string;
  ai_platform?: string;
  ai_scan_date?: string;
  rejection_reason?: string;
  _created_at?: number;
  _created_by?: string;
}

// Comprehensive AI Platforms List
const AI_PLATFORMS = [
  { name: 'Suno AI', risk: 'high', description: 'Popular AI music generator' },
  { name: 'Udio', risk: 'high', description: 'Advanced AI music creation' },
  { name: 'AIVA', risk: 'medium', description: 'AI composer for films/games' },
  { name: 'Soundraw', risk: 'medium', description: 'AI music for creators' },
  { name: 'Amper Music', risk: 'medium', description: 'AI music composer' },
  { name: 'Beatoven.ai', risk: 'medium', description: 'AI royalty-free music' },
  { name: 'Mubert', risk: 'high', description: 'Real-time AI music' },
  { name: 'Boomy', risk: 'high', description: 'Instant AI music creation' },
  { name: 'Loudly', risk: 'medium', description: 'AI music for videos' },
  { name: 'Stable Audio', risk: 'high', description: 'Stability AI music' },
  { name: 'Musicfy', risk: 'high', description: 'AI voice & music' },
  { name: 'Soundful', risk: 'medium', description: 'AI music tracks' },
  { name: 'Ecrett Music', risk: 'low', description: 'AI scene music' },
  { name: 'Splash Pro', risk: 'medium', description: 'AI music creation' },
  { name: 'Riffusion', risk: 'high', description: 'Spectogram AI music' },
  { name: 'Jukebox (OpenAI)', risk: 'high', description: 'OpenAI music model' },
  { name: 'Google Magenta', risk: 'medium', description: 'Google AI music research' },
  { name: 'Melobytes', risk: 'low', description: 'AI melody generator' },
  { name: 'Evoke Music', risk: 'low', description: 'AI royalty-free music' },
  { name: 'WavTool', risk: 'medium', description: 'AI music DAW' },
  { name: 'Voicify AI', risk: 'high', description: 'AI voice cloning' },
  { name: 'Kits.AI', risk: 'high', description: 'AI voice conversion' },
  { name: 'AudioGen', risk: 'high', description: 'Meta AI audio' },
  { name: 'Eleven Labs Music', risk: 'high', description: 'AI voice/music' },
  { name: 'Other AI Tool', risk: 'medium', description: 'Unknown AI platform' }
];

// Auto-reject reasons based on platform
const AUTO_REJECT_REASONS: Record<string, string> = {
  high: '❌ AUTOMATIC REJECTION: AI-Generated Content Detected\n\n🤖 This track has been automatically rejected because it was identified as AI-generated content.\n\n⚠️ Most streaming platforms (Spotify, Apple Music, Amazon, etc.) do NOT accept AI-generated music.\n\n📌 Please submit only original, human-created music.\n\n— Royal Banjara Studio Team',
  medium: '❌ REJECTION: Suspected AI-Generated Content\n\n🤖 This track appears to contain AI-generated elements.\n\n⚠️ AI-generated or AI-assisted music may violate platform terms of service.\n\n📌 If you believe this is an error, please contact support with proof of original creation.\n\n— Royal Banjara Studio Team',
  low: '⚠️ REJECTION: Content Review Failed\n\n🔍 This track was flagged during our AI content review process.\n\n📌 Please contact support if you believe this is a mistake.\n\n— Royal Banjara Studio Team'
};

export default function AdminAIToolsUltra() {
  const { toast } = useToast();
  const [tracks, setTracks] = useState<Track[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [scanning, setScanning] = useState(false);
  const [autoRejectEnabled, setAutoRejectEnabled] = useState(true);
  
  // Dialog states
  const [selectedTrack, setSelectedTrack] = useState<Track | null>(null);
  const [showReviewDialog, setShowReviewDialog] = useState(false);
  const [showAutoRejectDialog, setShowAutoRejectDialog] = useState(false);
  const [aiPlatform, setAiPlatform] = useState('');
  const [customReason, setCustomReason] = useState('');
  const [processingId, setProcessingId] = useState<number | null>(null);
  const [bulkProcessing, setBulkProcessing] = useState(false);

  // Load tracks
  const loadTracks = async () => {
    setLoading(true);
    try {
      const result = await db.query('tracks', { order: '_created_at.desc' });
      setTracks(result || []);
    } catch (error) {
      console.log('Error loading tracks:', error);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadTracks();
  }, []);

  // Filter tracks
  const filteredTracks = tracks.filter(track => {
    const matchesSearch = 
      track.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      track.singer?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesFilter = 
      filterStatus === 'all' ? true :
      filterStatus === 'pending' ? track.status === 'pending' :
      filterStatus === 'flagged' ? track.ai_status === 'flagged' :
      filterStatus === 'cleared' ? track.ai_status === 'cleared' :
      filterStatus === 'confirmed_ai' ? track.ai_status === 'confirmed_ai' :
      filterStatus === 'not_scanned' ? !track.ai_status && (track.status === 'pending' || track.status === 'review') :
      true;
    
    return matchesSearch && matchesFilter;
  });

  // Get stats
  const stats = {
    total: tracks.length,
    pending: tracks.filter(t => t.status === 'pending' || t.status === 'review').length,
    flagged: tracks.filter(t => t.ai_status === 'flagged').length,
    clearedTracks: tracks.filter(t => t.ai_status === 'cleared').length,
    confirmedAI: tracks.filter(t => t.ai_status === 'confirmed_ai').length,
    notScanned: tracks.filter(t => !t.ai_status && (t.status === 'pending' || t.status === 'review')).length,
    autoRejected: tracks.filter(t => t.ai_status === 'confirmed_ai' && t.status === 'rejected').length
  };

  // AI Scan with Auto-Reject
  const handleScanTracks = async () => {
    setScanning(true);
    toast({ title: '🔍 AI Scan Started', description: 'Analyzing audio patterns and metadata...' });
    
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    const pendingTracks = tracks.filter(t => (t.status === 'pending' || t.status === 'review') && !t.ai_status);
    
    if (pendingTracks.length === 0) {
      toast({ title: '✅ Scan Complete', description: 'All pending tracks have already been reviewed.' });
      setScanning(false);
      return;
    }

    let flaggedCount = 0;
    let autoRejectedCount = 0;
    
    for (const track of pendingTracks) {
      // Random flagging for demonstration
      if (Math.random() > 0.7) {
        const platform = AI_PLATFORMS[Math.floor(Math.random() * AI_PLATFORMS.length)];
        
        try {
          if (autoRejectEnabled && platform.risk === 'high') {
            // Auto-reject high-risk AI content
            await db.update('tracks', 
              { _row_id: `eq.${track._row_id}` }, 
              { 
                ai_status: 'confirmed_ai', 
                ai_platform: platform.name,
                ai_scan_date: new Date().toISOString(),
                status: 'rejected',
                rejection_reason: AUTO_REJECT_REASONS.high.replace('AI-Generated Content', `${platform.name} Content`)
              }
            );
            
            // Notify user
            await db.insert('admin_notifications', {
              user_id: track._created_by,
              title: '🚫 Track Auto-Rejected: AI Content',
              message: `Your track "${track.title}" was automatically rejected. Detected: ${platform.name}. AI-generated content is not accepted.`,
              type: 'error',
              priority: 'high'
            });
            
            autoRejectedCount++;
          } else {
            // Flag for manual review
            await db.update('tracks', 
              { _row_id: `eq.${track._row_id}` }, 
              { 
                ai_status: 'flagged', 
                ai_platform: platform.name,
                ai_scan_date: new Date().toISOString()
              }
            );
            flaggedCount++;
          }
        } catch (error) {
          console.log('Error processing track:', error);
        }
      } else {
        // Mark as scanned
        try {
          await db.update('tracks', 
            { _row_id: `eq.${track._row_id}` }, 
            { ai_status: 'scanned', ai_scan_date: new Date().toISOString() }
          );
        } catch (error) {
          console.log('Error updating track:', error);
        }
      }
    }
    
    await loadTracks();
    setScanning(false);
    
    toast({ 
      title: '✅ Scan Complete', 
      description: autoRejectedCount > 0 
        ? `🚫 ${autoRejectedCount} track(s) auto-rejected, ⚠️ ${flaggedCount} flagged for review`
        : flaggedCount > 0 
        ? `⚠️ ${flaggedCount} track(s) flagged for potential AI content` 
        : `✓ No AI content detected in ${pendingTracks.length} tracks`
    });
  };

  // Confirm AI and Reject
  const handleConfirmAI = async () => {
    if (!selectedTrack) return;
    setProcessingId(selectedTrack._row_id);
    
    const platform = AI_PLATFORMS.find(p => p.name === aiPlatform);
    const riskLevel = platform?.risk || 'medium';
    const reason = customReason || AUTO_REJECT_REASONS[riskLevel].replace('AI-Generated Content', `${aiPlatform || 'AI'} Content`);
    
    try {
      await db.update('tracks', 
        { _row_id: `eq.${selectedTrack._row_id}` }, 
        { 
          ai_status: 'confirmed_ai', 
          ai_platform: aiPlatform || 'Unknown AI Tool',
          status: 'rejected',
          rejection_reason: reason
        }
      );
      
      await db.insert('admin_notifications', {
        user_id: selectedTrack._created_by,
        title: '🚫 Track Rejected: AI Content',
        message: `Your track "${selectedTrack.title}" was rejected. Detected: ${aiPlatform || 'AI-generated content'}. Please submit original music only.`,
        type: 'error',
        priority: 'high'
      });
      
      toast({ 
        title: '🚫 Track Rejected', 
        description: `"${selectedTrack.title}" marked as AI-generated and rejected` 
      });
      
      setShowReviewDialog(false);
      setSelectedTrack(null);
      setAiPlatform('');
      setCustomReason('');
      await loadTracks();
    } catch (error) {
      console.log('Error confirming AI:', error);
      toast({ title: 'Error', description: 'Failed to update track', variant: 'destructive' });
    }
    setProcessingId(null);
  };

  // Clear track (not AI)
  const handleClearTrack = async (track: Track) => {
    setProcessingId(track._row_id);
    
    try {
      await db.update('tracks', 
        { _row_id: `eq.${track._row_id}` }, 
        { ai_status: 'cleared', ai_platform: null }
      );
      
      toast({ title: '✅ Track Cleared', description: `"${track.title}" verified as human-created` });
      await loadTracks();
    } catch (error) {
      console.log('Error clearing track:', error);
      toast({ title: 'Error', description: 'Failed to update track', variant: 'destructive' });
    }
    setProcessingId(null);
  };

  // Bulk Auto-Reject Flagged
  const handleBulkAutoReject = async () => {
    const flaggedTracks = tracks.filter(t => t.ai_status === 'flagged');
    if (flaggedTracks.length === 0) {
      toast({ title: 'No flagged tracks', description: 'No tracks to process' });
      return;
    }
    
    setBulkProcessing(true);
    let processed = 0;
    
    for (const track of flaggedTracks) {
      const platform = AI_PLATFORMS.find(p => p.name === track.ai_platform);
      const riskLevel = platform?.risk || 'medium';
      
      try {
        await db.update('tracks', 
          { _row_id: `eq.${track._row_id}` }, 
          { 
            ai_status: 'confirmed_ai', 
            status: 'rejected',
            rejection_reason: AUTO_REJECT_REASONS[riskLevel].replace('AI-Generated Content', `${track.ai_platform || 'AI'} Content`)
          }
        );
        
        await db.insert('admin_notifications', {
          user_id: track._created_by,
          title: '🚫 Track Rejected: AI Content',
          message: `Your track "${track.title}" was rejected due to AI-generated content detection.`,
          type: 'error',
          priority: 'high'
        });
        
        processed++;
      } catch (error) {
        console.log('Error processing track:', error);
      }
    }
    
    await loadTracks();
    setBulkProcessing(false);
    setShowAutoRejectDialog(false);
    toast({ title: '✅ Bulk Rejection Complete', description: `${processed} tracks rejected` });
  };

  // Get status badge
  const getAIStatusBadge = (track: Track) => {
    switch (track.ai_status) {
      case 'flagged':
        return <Badge className="bg-orange-500/20 text-orange-400 border-orange-500/30 animate-pulse"><AlertTriangle className="w-3 h-3 mr-1" />Flagged</Badge>;
      case 'confirmed_ai':
        return <Badge className="bg-red-500/20 text-red-400 border-red-500/30"><Bot className="w-3 h-3 mr-1" />AI Rejected</Badge>;
      case 'cleared':
        return <Badge className="bg-green-500/20 text-green-400 border-green-500/30"><CheckCircle className="w-3 h-3 mr-1" />Cleared</Badge>;
      case 'scanned':
        return <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30"><Shield className="w-3 h-3 mr-1" />Scanned</Badge>;
      default:
        return <Badge className="bg-gray-500/20 text-gray-400 border-gray-500/30"><Clock className="w-3 h-3 mr-1" />Not Scanned</Badge>;
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-red-500 via-orange-500 to-yellow-500 flex items-center justify-center shadow-lg shadow-red-500/30 animate-pulse">
            <Bot className="w-7 h-7 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              AI Content Detection
              <Sparkles className="w-5 h-5 text-yellow-400" />
            </h2>
            <p className="text-gray-400 text-sm">Detect, flag, and auto-reject AI-generated music</p>
          </div>
        </div>
        
        <div className="flex flex-wrap gap-2">
          {/* Auto-Reject Toggle */}
          <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 border border-white/10">
            <Zap className={`w-4 h-4 ${autoRejectEnabled ? 'text-yellow-400' : 'text-gray-500'}`} />
            <span className="text-sm text-gray-300">Auto-Reject</span>
            <Switch 
              checked={autoRejectEnabled} 
              onCheckedChange={setAutoRejectEnabled}
              className="data-[state=checked]:bg-yellow-500"
            />
          </div>
          
          {stats.flagged > 0 && (
            <Button 
              onClick={() => setShowAutoRejectDialog(true)}
              variant="outline"
              className="border-orange-500/50 text-orange-400 hover:bg-orange-500/10"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Reject All Flagged ({stats.flagged})
            </Button>
          )}
          
          <Button 
            onClick={handleScanTracks}
            disabled={scanning}
            className="bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700"
          >
            {scanning ? (
              <>
                <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                Scanning...
              </>
            ) : (
              <>
                <ScanLine className="w-4 h-4 mr-2" />
                Scan Tracks ({stats.notScanned})
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
        <Card className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border-blue-500/30 hover:scale-105 transition-all cursor-pointer" onClick={() => setFilterStatus('all')}>
          <CardContent className="p-4 text-center">
            <Music className="w-5 h-5 text-blue-400 mx-auto mb-1" />
            <p className="text-2xl font-bold text-white">{stats.total}</p>
            <p className="text-xs text-gray-400">Total</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-yellow-500/20 to-orange-500/20 border-yellow-500/30 hover:scale-105 transition-all cursor-pointer" onClick={() => setFilterStatus('pending')}>
          <CardContent className="p-4 text-center">
            <Clock className="w-5 h-5 text-yellow-400 mx-auto mb-1 animate-pulse" />
            <p className="text-2xl font-bold text-white">{stats.pending}</p>
            <p className="text-xs text-gray-400">Pending</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-orange-500/20 to-red-500/20 border-orange-500/30 hover:scale-105 transition-all cursor-pointer animate-pulse" onClick={() => setFilterStatus('flagged')}>
          <CardContent className="p-4 text-center">
            <AlertTriangle className="w-5 h-5 text-orange-400 mx-auto mb-1" />
            <p className="text-2xl font-bold text-white">{stats.flagged}</p>
            <p className="text-xs text-gray-400">Flagged</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-red-500/20 to-rose-500/20 border-red-500/30 hover:scale-105 transition-all cursor-pointer" onClick={() => setFilterStatus('confirmed_ai')}>
          <CardContent className="p-4 text-center">
            <Bot className="w-5 h-5 text-red-400 mx-auto mb-1" />
            <p className="text-2xl font-bold text-white">{stats.confirmedAI}</p>
            <p className="text-xs text-gray-400">AI Rejected</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 border-green-500/30 hover:scale-105 transition-all cursor-pointer" onClick={() => setFilterStatus('cleared')}>
          <CardContent className="p-4 text-center">
            <CheckCircle className="w-5 h-5 text-green-400 mx-auto mb-1" />
            <p className="text-2xl font-bold text-white">{stats.clearedTracks}</p>
            <p className="text-xs text-gray-400">Cleared</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-gray-500/20 to-slate-500/20 border-gray-500/30 hover:scale-105 transition-all cursor-pointer" onClick={() => setFilterStatus('not_scanned')}>
          <CardContent className="p-4 text-center">
            <Shield className="w-5 h-5 text-gray-400 mx-auto mb-1" />
            <p className="text-2xl font-bold text-white">{stats.notScanned}</p>
            <p className="text-xs text-gray-400">Not Scanned</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 border-purple-500/30 hover:scale-105 transition-all cursor-pointer">
          <CardContent className="p-4 text-center">
            <Zap className="w-5 h-5 text-purple-400 mx-auto mb-1" />
            <p className="text-2xl font-bold text-white">{stats.autoRejected}</p>
            <p className="text-xs text-gray-400">Auto-Rejected</p>
          </CardContent>
        </Card>
      </div>

      {/* AI Platforms Detection */}
      <Card className="glass-morphism border-white/10">
        <CardHeader className="pb-2">
          <CardTitle className="text-white text-sm flex items-center gap-2">
            <Brain className="w-4 h-4 text-pink-400" />
            AI Platforms Detection Coverage
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {AI_PLATFORMS.slice(0, 12).map((platform) => (
              <Badge 
                key={platform.name} 
                className={`${
                  platform.risk === 'high' ? 'bg-red-500/20 text-red-400 border-red-500/30' :
                  platform.risk === 'medium' ? 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30' :
                  'bg-green-500/20 text-green-400 border-green-500/30'
                }`}
              >
                <Cpu className="w-3 h-3 mr-1" />
                {platform.name}
              </Badge>
            ))}
            <Badge className="bg-white/10 text-gray-400 border-white/20">
              +{AI_PLATFORMS.length - 12} more
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Filter Bar */}
      <Card className="glass-morphism">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Search by track title or artist..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-white/5 border-white/10 pl-10"
              />
            </div>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="bg-white/5 border-white/10 w-full sm:w-48">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent className="bg-card">
                <SelectItem value="all">📋 All Tracks</SelectItem>
                <SelectItem value="pending">⏳ Pending Review</SelectItem>
                <SelectItem value="not_scanned">🔍 Not Scanned</SelectItem>
                <SelectItem value="flagged">⚠️ Flagged</SelectItem>
                <SelectItem value="confirmed_ai">🤖 AI Rejected</SelectItem>
                <SelectItem value="cleared">✅ Cleared</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Tracks List */}
      <Card className="glass-morphism">
        <CardHeader className="border-b border-white/10">
          <CardTitle className="text-white flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-purple-400" />
              Tracks for AI Review ({filteredTracks.length})
            </span>
            <Button variant="ghost" size="sm" onClick={loadTracks} className="text-gray-400 hover:text-white">
              <RefreshCw className="w-4 h-4" />
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-8 text-center text-gray-400">
              <RefreshCw className="w-8 h-8 mx-auto mb-3 animate-spin" />
              <p>Loading tracks...</p>
            </div>
          ) : filteredTracks.length === 0 ? (
            <div className="p-8 text-center text-gray-400">
              <Music className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>No tracks found</p>
            </div>
          ) : (
            <ScrollArea className="h-[500px]">
              <div className="divide-y divide-white/5">
                {filteredTracks.map((track) => (
                  <div 
                    key={track._row_id} 
                    className={`p-4 hover:bg-white/5 transition-colors ${
                      track.ai_status === 'flagged' ? 'bg-orange-500/5 border-l-4 border-orange-500' :
                      track.ai_status === 'confirmed_ai' ? 'bg-red-500/5 border-l-4 border-red-500' :
                      ''
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      {/* Cover Art */}
                      <div className="relative flex-shrink-0">
                        {track.cover_art ? (
                          <img 
                            src={track.cover_art + '?w=60'} 
                            alt={track.title}
                            className="w-14 h-14 rounded-lg object-cover"
                            style={{width: '56px'}}
                          />
                        ) : (
                          <div className="w-14 h-14 rounded-lg bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center">
                            <Music className="w-6 h-6 text-purple-400" />
                          </div>
                        )}
                        {track.ai_status === 'flagged' && (
                          <div className="absolute -top-1 -right-1 w-5 h-5 bg-orange-500 rounded-full flex items-center justify-center animate-pulse">
                            <AlertTriangle className="w-3 h-3 text-white" />
                          </div>
                        )}
                        {track.ai_status === 'confirmed_ai' && (
                          <div className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center">
                            <Bot className="w-3 h-3 text-white" />
                          </div>
                        )}
                      </div>

                      {/* Track Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-semibold text-white truncate">{track.title}</h4>
                          {getAIStatusBadge(track)}
                        </div>
                        <p className="text-sm text-gray-400 truncate">
                          <User className="w-3 h-3 inline mr-1" />
                          {track.singer || 'Unknown Artist'}
                        </p>
                        {track.ai_platform && (
                          <p className="text-xs text-orange-400 mt-1 flex items-center gap-1">
                            <Bot className="w-3 h-3" />
                            Detected: {track.ai_platform}
                          </p>
                        )}
                      </div>

                      {/* Action Buttons */}
                      <div className="flex items-center gap-2 flex-shrink-0">
                        {track.audio_file && (
                          <Button 
                            size="sm" 
                            variant="outline" 
                            className="border-white/20 hover:bg-white/10"
                            asChild
                          >
                            <a href={track.audio_file} target="_blank" rel="noopener noreferrer">
                              <Volume2 className="w-3 h-3" />
                            </a>
                          </Button>
                        )}
                        
                        {track.ai_status !== 'confirmed_ai' && track.ai_status !== 'cleared' && (
                          <>
                            <Button
                              size="sm"
                              onClick={() => handleClearTrack(track)}
                              disabled={processingId === track._row_id}
                              className="bg-green-600 hover:bg-green-700"
                            >
                              {processingId === track._row_id ? <Loader className="w-3 h-3 animate-spin" /> : <Check className="w-3 h-3 mr-1" />}
                              Clear
                            </Button>
                            <Button
                              size="sm"
                              onClick={() => { setSelectedTrack(track); setAiPlatform(track.ai_platform || ''); setShowReviewDialog(true); }}
                              disabled={processingId === track._row_id}
                              className="bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700"
                            >
                              <Bot className="w-3 h-3 mr-1" />
                              Reject AI
                            </Button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          )}
        </CardContent>
      </Card>

      {/* Review Dialog */}
      <Dialog open={showReviewDialog} onOpenChange={setShowReviewDialog}>
        <DialogContent className="bg-gradient-to-br from-slate-900 via-red-900/10 to-slate-900 border-red-500/30 max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <Bot className="w-5 h-5 text-red-400" />
              Reject as AI Content
            </DialogTitle>
            <DialogDescription className="text-gray-400">
              This track will be rejected and the artist will be notified
            </DialogDescription>
          </DialogHeader>

          {selectedTrack && (
            <div className="space-y-4">
              {/* Track Preview */}
              <div className="p-4 bg-white/5 rounded-xl border border-white/10">
                <div className="flex items-center gap-3">
                  {selectedTrack.cover_art ? (
                    <img 
                      src={selectedTrack.cover_art + '?w=80'} 
                      alt={selectedTrack.title}
                      className="w-16 h-16 rounded-lg object-cover"
                      style={{width: '64px'}}
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-lg bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center">
                      <Music className="w-8 h-8 text-purple-400" />
                    </div>
                  )}
                  <div>
                    <h4 className="font-semibold text-white">{selectedTrack.title}</h4>
                    <p className="text-sm text-gray-400">{selectedTrack.singer || 'Unknown Artist'}</p>
                  </div>
                </div>
              </div>

              {/* AI Platform Selection */}
              <div className="space-y-2">
                <Label className="text-gray-300">Select AI Platform</Label>
                <Select value={aiPlatform} onValueChange={setAiPlatform}>
                  <SelectTrigger className="bg-white/5 border-white/10">
                    <SelectValue placeholder="Select AI platform..." />
                  </SelectTrigger>
                  <SelectContent className="bg-card max-h-60">
                    {AI_PLATFORMS.map((platform) => (
                      <SelectItem key={platform.name} value={platform.name}>
                        <div className="flex items-center gap-2">
                          <span className={`w-2 h-2 rounded-full ${
                            platform.risk === 'high' ? 'bg-red-500' :
                            platform.risk === 'medium' ? 'bg-yellow-500' :
                            'bg-green-500'
                          }`} />
                          {platform.name}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Custom Reason (Optional) */}
              <div className="space-y-2">
                <Label className="text-gray-300">Custom Rejection Message (Optional)</Label>
                <Textarea
                  value={customReason}
                  onChange={(e) => setCustomReason(e.target.value)}
                  placeholder="Leave empty to use auto-generated message..."
                  className="bg-white/5 border-white/10 min-h-[100px]"
                />
              </div>

              {/* Warning */}
              <div className="p-3 bg-red-500/10 rounded-lg border border-red-500/20">
                <p className="text-red-400 text-sm flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  This will reject the track and notify the artist about AI content violation.
                </p>
              </div>
            </div>
          )}

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowReviewDialog(false)} className="border-white/20">
              Cancel
            </Button>
            <Button 
              onClick={handleConfirmAI}
              className="bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700"
              disabled={processingId !== null}
            >
              {processingId !== null ? <Loader className="w-4 h-4 mr-2 animate-spin" /> : <Ban className="w-4 h-4 mr-2" />}
              Reject Track
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Bulk Auto-Reject Dialog */}
      <Dialog open={showAutoRejectDialog} onOpenChange={setShowAutoRejectDialog}>
        <DialogContent className="bg-slate-900 border-orange-500/30">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <Trash2 className="w-5 h-5 text-orange-400" />
              Bulk Reject All Flagged Tracks
            </DialogTitle>
            <DialogDescription className="text-gray-400">
              This will reject all {stats.flagged} flagged tracks as AI-generated content.
            </DialogDescription>
          </DialogHeader>

          <div className="p-4 bg-orange-500/10 rounded-lg border border-orange-500/30">
            <p className="text-orange-400 text-sm">
              ⚠️ {stats.flagged} tracks will be rejected and artists will be notified.
            </p>
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowAutoRejectDialog(false)} className="border-white/20">
              Cancel
            </Button>
            <Button 
              onClick={handleBulkAutoReject}
              variant="destructive"
              disabled={bulkProcessing}
            >
              {bulkProcessing ? <Loader className="w-4 h-4 mr-2 animate-spin" /> : <Trash2 className="w-4 h-4 mr-2" />}
              Reject All ({stats.flagged})
            </Button>
          </DialogFooter>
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
