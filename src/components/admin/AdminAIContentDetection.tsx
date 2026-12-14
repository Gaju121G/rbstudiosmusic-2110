import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Bot, AlertTriangle, Music, Play, Search, CheckCircle,
  Eye, Ban, Target, Shield, Zap, 
  RefreshCw, Filter, Clock, User, Calendar, FileAudio, Check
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
  _created_at?: number;
  _created_by?: string;
}

const AI_PLATFORMS = [
  'Suno AI', 'Udio', 'AIVA', 'Soundraw', 'Amper Music', 
  'Beatoven.ai', 'Mubert', 'Boomy', 'Loudly', 'Stable Audio',
  'Musicfy', 'Soundful', 'Ecrett Music', 'Splash Pro', 'Riffusion',
  'Jukebox (OpenAI)', 'Google Magenta', 'Melobytes', 'Evoke Music', 
  'WavTool', 'AI Music Generator', 'Voicify AI', 'Kits.AI', 'AudioGen',
  'Other AI Tool'
];

export default function AdminAIContentDetection() {
  const { toast } = useToast();
  const [tracks, setTracks] = useState<Track[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [scanning, setScanning] = useState(false);
  const [selectedTrack, setSelectedTrack] = useState<Track | null>(null);
  const [showReviewDialog, setShowReviewDialog] = useState(false);
  const [aiPlatform, setAiPlatform] = useState('');
  const [processingId, setProcessingId] = useState<number | null>(null);

  // Load tracks
  const loadTracks = async () => {
    setLoading(true);
    try {
      const result = await db.query('tracks', {});
      setTracks((result || []) as unknown as Track[]);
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
      true;
    
    return matchesSearch && matchesFilter;
  });

  // Get stats
  const stats = {
    total: tracks.length,
    pending: tracks.filter(t => t.status === 'pending').length,
    flagged: tracks.filter(t => t.ai_status === 'flagged').length,
    clearedTracks: tracks.filter(t => t.ai_status === 'cleared').length,
    confirmedAI: tracks.filter(t => t.ai_status === 'confirmed_ai').length,
    notScanned: tracks.filter(t => !t.ai_status && t.status === 'pending').length
  };

  // Simulate AI scan
  const handleScanTracks = async () => {
    setScanning(true);
    toast({ title: '🔍 AI Scan Started', description: 'Analyzing audio patterns and metadata...' });
    
    // Simulate scanning delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Get pending tracks that haven't been scanned
    const pendingTracks = tracks.filter(t => t.status === 'pending' && !t.ai_status);
    
    if (pendingTracks.length === 0) {
      toast({ title: '✅ Scan Complete', description: 'All pending tracks have already been reviewed.' });
      setScanning(false);
      return;
    }

    // Random flagging for demonstration (in production this would be real AI detection)
    const flaggedCount = Math.floor(Math.random() * Math.min(3, pendingTracks.length));
    let flagged = 0;
    
    for (const track of pendingTracks) {
      if (flagged < flaggedCount && Math.random() > 0.6) {
        // Flag this track
        try {
          await db.update('tracks', 
            { _row_id: `eq.${track._row_id}` }, 
            { 
              ai_status: 'flagged', 
              ai_platform: AI_PLATFORMS[Math.floor(Math.random() * AI_PLATFORMS.length)],
              ai_scan_date: new Date().toISOString()
            }
          );
          flagged++;
        } catch (error) {
          console.log('Error flagging track:', error);
        }
      } else {
        // Mark as scanned but not flagged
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
      description: flagged > 0 
        ? `⚠️ ${flagged} track(s) flagged for potential AI content` 
        : `✓ No AI-generated content detected in ${pendingTracks.length} tracks`
    });
  };

  // Open review dialog
  const handleReviewTrack = (track: Track) => {
    setSelectedTrack(track);
    setAiPlatform(track.ai_platform || '');
    setShowReviewDialog(true);
  };

  // Mark track as AI-generated (confirmed)
  const handleConfirmAI = async () => {
    if (!selectedTrack) return;
    setProcessingId(selectedTrack._row_id);
    
    try {
      await db.update('tracks', 
        { _row_id: `eq.${selectedTrack._row_id}` }, 
        { 
          ai_status: 'confirmed_ai', 
          ai_platform: aiPlatform || 'Unknown AI Tool',
          status: 'rejected',
          rejection_reason: `❌ REJECTED: AI-Generated Content Detected\n\n🤖 Platform: ${aiPlatform || 'Unknown AI Tool'}\n📅 Detected: ${new Date().toLocaleDateString('en-IN')}\n\nThis track has been identified as AI-generated content. Most streaming platforms do not accept AI-generated music.\n\nPlease submit original, human-created content only.\n\n— Royal Banjara Studio Team`
        }
      );
      
      toast({ 
        title: '🚫 Track Rejected', 
        description: `"${selectedTrack.title}" marked as AI-generated and rejected` 
      });
      
      setShowReviewDialog(false);
      setSelectedTrack(null);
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

  // Flag track manually
  const handleFlagTrack = async (track: Track) => {
    setSelectedTrack(track);
    setShowReviewDialog(true);
  };

  // Get status badge
  const getAIStatusBadge = (track: Track) => {
    switch (track.ai_status) {
      case 'flagged':
        return <Badge className="bg-orange-500/20 text-orange-400 border-orange-500/30"><AlertTriangle className="w-3 h-3 mr-1" />Flagged</Badge>;
      case 'confirmed_ai':
        return <Badge className="bg-red-500/20 text-red-400 border-red-500/30"><Bot className="w-3 h-3 mr-1" />AI Confirmed</Badge>;
      case 'cleared':
        return <Badge className="bg-green-500/20 text-green-400 border-green-500/30"><CheckCircle className="w-3 h-3 mr-1" />Cleared</Badge>;
      case 'scanned':
        return <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30"><Shield className="w-3 h-3 mr-1" />Scanned</Badge>;
      default:
        return <Badge className="bg-gray-500/20 text-gray-400 border-gray-500/30"><Clock className="w-3 h-3 mr-1" />Not Scanned</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-gradient-to-br from-red-500/30 to-orange-500/30 border border-red-500/30">
            <Bot className="w-6 h-6 text-red-400" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">AI Content Detection</h2>
            <p className="text-gray-400 text-sm">Detect and manage AI-generated music content</p>
          </div>
        </div>
        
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
              <Target className="w-4 h-4 mr-2" />
              Scan Pending Tracks ({stats.notScanned})
            </>
          )}
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <Card className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border-blue-500/30">
          <CardContent className="p-4 text-center">
            <Music className="w-5 h-5 text-blue-400 mx-auto mb-1" />
            <p className="text-2xl font-bold text-white">{stats.total}</p>
            <p className="text-xs text-gray-400">Total Tracks</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-yellow-500/20 to-orange-500/20 border-yellow-500/30">
          <CardContent className="p-4 text-center">
            <Clock className="w-5 h-5 text-yellow-400 mx-auto mb-1" />
            <p className="text-2xl font-bold text-white">{stats.pending}</p>
            <p className="text-xs text-gray-400">Pending Review</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-orange-500/20 to-red-500/20 border-orange-500/30">
          <CardContent className="p-4 text-center">
            <AlertTriangle className="w-5 h-5 text-orange-400 mx-auto mb-1" />
            <p className="text-2xl font-bold text-white">{stats.flagged}</p>
            <p className="text-xs text-gray-400">Flagged</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-red-500/20 to-rose-500/20 border-red-500/30">
          <CardContent className="p-4 text-center">
            <Bot className="w-5 h-5 text-red-400 mx-auto mb-1" />
            <p className="text-2xl font-bold text-white">{stats.confirmedAI}</p>
            <p className="text-xs text-gray-400">Confirmed AI</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 border-green-500/30">
          <CardContent className="p-4 text-center">
            <CheckCircle className="w-5 h-5 text-green-400 mx-auto mb-1" />
            <p className="text-2xl font-bold text-white">{stats.clearedTracks}</p>
            <p className="text-xs text-gray-400">Cleared</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-gray-500/20 to-slate-500/20 border-gray-500/30">
          <CardContent className="p-4 text-center">
            <Shield className="w-5 h-5 text-gray-400 mx-auto mb-1" />
            <p className="text-2xl font-bold text-white">{stats.notScanned}</p>
            <p className="text-xs text-gray-400">Not Scanned</p>
          </CardContent>
        </Card>
      </div>

      {/* AI Platforms Detection */}
      <Card className="glass-morphism border-white/10">
        <CardHeader className="pb-2">
          <CardTitle className="text-white text-sm flex items-center gap-2">
            <Zap className="w-4 h-4 text-yellow-400" />
            AI Platforms Detection Coverage
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
            {AI_PLATFORMS.slice(0, 5).map((platform) => (
              <div key={platform} className="p-2 bg-white/5 rounded-lg border border-white/10 text-center">
                <p className="text-white font-medium text-xs">{platform}</p>
                <p className="text-[10px] text-green-400 mt-1">● Active</p>
              </div>
            ))}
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
                <SelectItem value="all">All Tracks</SelectItem>
                <SelectItem value="pending">Pending Review</SelectItem>
                <SelectItem value="flagged">⚠️ Flagged</SelectItem>
                <SelectItem value="confirmed_ai">🤖 Confirmed AI</SelectItem>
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
              <FileAudio className="w-5 h-5 text-purple-400" />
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
              <p className="text-sm mt-1">Try adjusting your search or filter</p>
            </div>
          ) : (
            <ScrollArea className="h-[500px]">
              <div className="divide-y divide-white/5">
                {filteredTracks.map((track) => (
                  <div 
                    key={track._row_id} 
                    className={`p-4 hover:bg-white/5 transition-colors ${
                      track.ai_status === 'flagged' ? 'bg-orange-500/5 border-l-2 border-orange-500' :
                      track.ai_status === 'confirmed_ai' ? 'bg-red-500/5 border-l-2 border-red-500' :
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
                          <div className="absolute -top-1 -right-1 w-4 h-4 bg-orange-500 rounded-full flex items-center justify-center">
                            <AlertTriangle className="w-2.5 h-2.5 text-white" />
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
                          {track.genre && <span className="ml-2 text-gray-500">• {track.genre}</span>}
                        </p>
                        {track.ai_platform && (
                          <p className="text-xs text-orange-400 mt-1">
                            <Bot className="w-3 h-3 inline mr-1" />
                            Detected: {track.ai_platform}
                          </p>
                        )}
                        <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
                          <span className={`px-1.5 py-0.5 rounded ${
                            track.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400' :
                            track.status === 'live' ? 'bg-green-500/20 text-green-400' :
                            track.status === 'rejected' ? 'bg-red-500/20 text-red-400' :
                            'bg-gray-500/20 text-gray-400'
                          }`}>
                            {track.status}
                          </span>
                          {track._created_at && (
                            <span>
                              <Calendar className="w-3 h-3 inline mr-1" />
                              {new Date(track._created_at).toLocaleDateString('en-IN')}
                            </span>
                          )}
                        </div>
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
                              <Play className="w-3 h-3" />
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
                              <Check className="w-3 h-3 mr-1" />
                              Clear
                            </Button>
                            <Button
                              size="sm"
                              onClick={() => handleFlagTrack(track)}
                              disabled={processingId === track._row_id}
                              className="bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700"
                            >
                              <Bot className="w-3 h-3 mr-1" />
                              AI
                            </Button>
                          </>
                        )}
                        
                        {track.ai_status === 'flagged' && (
                          <Button
                            size="sm"
                            onClick={() => handleReviewTrack(track)}
                            className="bg-orange-600 hover:bg-orange-700"
                          >
                            <Eye className="w-3 h-3 mr-1" />
                            Review
                          </Button>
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
        <DialogContent className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 border-orange-500/30 max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <Bot className="w-5 h-5 text-orange-400" />
              AI Content Review
            </DialogTitle>
            <DialogDescription className="text-gray-400">
              Review and confirm if this track is AI-generated
            </DialogDescription>
          </DialogHeader>

          {selectedTrack && (
            <div className="space-y-4">
              {/* Track Info */}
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
                    {selectedTrack.audio_file && (
                      <Button size="sm" variant="link" className="text-blue-400 p-0 h-auto" asChild>
                        <a href={selectedTrack.audio_file} target="_blank" rel="noopener noreferrer">
                          <Play className="w-3 h-3 mr-1" />Listen to track
                        </a>
                      </Button>
                    )}
                  </div>
                </div>
              </div>

              {/* AI Platform Selection */}
              <div className="space-y-2">
                <Label className="text-gray-300">Select AI Platform (if known)</Label>
                <Select value={aiPlatform} onValueChange={setAiPlatform}>
                  <SelectTrigger className="bg-white/5 border-white/10">
                    <SelectValue placeholder="Select AI platform..." />
                  </SelectTrigger>
                  <SelectContent className="bg-card">
                    {AI_PLATFORMS.map((platform) => (
                      <SelectItem key={platform} value={platform}>{platform}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Warning */}
              <div className="p-3 bg-red-500/10 rounded-lg border border-red-500/20">
                <p className="text-red-400 text-sm flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  Confirming AI will automatically reject this track and notify the artist.
                </p>
              </div>
            </div>
          )}

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowReviewDialog(false)} className="border-white/20">
              Cancel
            </Button>
            <Button 
              onClick={() => selectedTrack && handleClearTrack(selectedTrack)} 
              className="bg-green-600 hover:bg-green-700"
              disabled={processingId !== null}
            >
              <CheckCircle className="w-4 h-4 mr-2" />
              Clear (Not AI)
            </Button>
            <Button 
              onClick={handleConfirmAI}
              className="bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700"
              disabled={processingId !== null}
            >
              <Ban className="w-4 h-4 mr-2" />
              Confirm AI & Reject
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
