// @ts-nocheck
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Music, Plus, Edit2, Eye, Check, X, Search, Filter, Play, Pause, DollarSign, Download, Sparkles, 
  AlertTriangle, FileX, Ban, ShieldAlert, Copy, Zap, Bot, Headphones, User, Calendar,
  Globe, Tag, Mic2, Disc, Heart, Clock, TrendingUp, BarChart3, Crown, RefreshCw, Layers,
  Phone, CreditCard, Building, Wallet, ExternalLink, Volume2, CheckCircle
} from 'lucide-react';
import db from '@/lib/shared/kliv-database.js';
import { useToast } from '@/hooks/use-toast';
import AdminTrackDetailsUltra from './AdminTrackDetailsUltra';

interface Track {
  _row_id: number;
  title: string;
  singer?: string;
  status: string;
  streams?: number;
  earnings?: number;
  cover_art?: string;
  genre?: string;
  language?: string;
  rejection_reason?: string;
  _created_by: string;
  audio_file?: string;
  album_name?: string;
  ai_status?: string;
  ai_platform?: string;
  ai_scan_date?: string;
  label?: string;
  release_date?: string;
  content_category?: string;
  mood?: string;
  featuring_artists?: string;
  composer?: string;
  lyricist?: string;
  producer?: string;
  catalog_id?: string;
  isrc?: string;
  upc?: string;
  payment_method?: string;
  youtube_content_id?: number;
  _created_at?: number;
}

// AI-powered rejection templates
const getRejectTemplates = (trackName: string, catalogId: string) => [
  {
    id: 'copyright',
    icon: ShieldAlert,
    title: 'Copyright Violation',
    color: 'from-red-500 to-rose-600',
    reason: `🚫 TRACK REJECTED - COPYRIGHT VIOLATION

📀 Track: "${trackName}"
🆔 Catalog ID: ${catalogId}
📅 Date: ${new Date().toLocaleDateString('en-IN')}

Dear Artist,

Your submission has been rejected due to copyright infringement.

❌ Rejection Reason:
• Contains copyrighted material without proper licensing
• Original content ownership could not be verified

📋 Next Steps:
1. Remove copyrighted elements
2. Obtain proper licensing/clearance
3. Resubmit with proof of ownership

— Royal Banjara Studio Team`
  },
  {
    id: 'audio_quality',
    icon: AlertTriangle,
    title: 'Audio Quality Issue',
    color: 'from-orange-500 to-amber-600',
    reason: `⚠️ TRACK REJECTED - AUDIO QUALITY

📀 Track: "${trackName}"
🆔 Catalog ID: ${catalogId}

❌ Quality Issues Found:
• Audio bitrate below 320kbps
• Detected clipping/distortion
• Poor mastering quality

📋 Requirements:
• WAV/FLAC preferred, MP3 at 320kbps
• 44.1kHz or higher sample rate
• Proper mastering

— Royal Banjara Studio Team`
  },
  {
    id: 'metadata',
    icon: FileX,
    title: 'Metadata Issues',
    color: 'from-yellow-500 to-orange-600',
    reason: `📝 TRACK REJECTED - METADATA ISSUES

📀 Track: "${trackName}"
🆔 Catalog ID: ${catalogId}

❌ Issues Detected:
• Missing or incorrect metadata
• Cover art does not meet specs (3000x3000px required)
• Genre/category mismatch

🔄 Please correct and resubmit.

— Royal Banjara Studio Team`
  },
  {
    id: 'explicit',
    icon: Ban,
    title: 'Content Policy Violation',
    color: 'from-purple-500 to-violet-600',
    reason: `🔞 TRACK REJECTED - CONTENT POLICY

📀 Track: "${trackName}"
🆔 Catalog ID: ${catalogId}

❌ Policy Violations:
• Explicit content without proper labeling
• Content violates community guidelines

⚠️ Repeated violations may result in account suspension.

— Royal Banjara Studio Team`
  },
  {
    id: 'duplicate',
    icon: Copy,
    title: 'Duplicate Submission',
    color: 'from-blue-500 to-cyan-600',
    reason: `🔄 TRACK REJECTED - DUPLICATE

📀 Track: "${trackName}"
🆔 Catalog ID: ${catalogId}

❌ Similar track already exists in our system.

💡 Each track should be unique.

— Royal Banjara Studio Team`
  },
  {
    id: 'custom',
    icon: Zap,
    title: 'Custom Rejection',
    color: 'from-pink-500 to-fuchsia-600',
    reason: `❌ TRACK REJECTED

📀 Track: "${trackName}"
🆔 Catalog ID: ${catalogId}

Please review the submission guidelines and resubmit.

— Royal Banjara Studio Team`
  }
];

// Generate consistent catalog ID - same ID for same track always
const generateCatalogId = (trackId: number, createdAt?: number) => {
  const prefix = 'RBS';
  const trackPart = trackId.toString().padStart(6, '0');
  const timestamp = createdAt ? createdAt.toString(36).toUpperCase().slice(-4) : trackId.toString(36).toUpperCase().padStart(4, '0');
  return `${prefix}-${timestamp}-${trackPart}`;
};

export default function AdminTracksUltra() {
  const { toast } = useToast();
  const [tracks, setTracks] = useState<Track[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [genreFilter, setGenreFilter] = useState('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');
  
  // Dialog states
  const [selectedTrack, setSelectedTrack] = useState<Track | null>(null);
  const [showDetailsDialog, setShowDetailsDialog] = useState(false);
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showAddStatsDialog, setShowAddStatsDialog] = useState(false);
  
  // Reject dialog states
  const [selectedTemplate, setSelectedTemplate] = useState('');
  const [customRejectReason, setCustomRejectReason] = useState('');
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);
  
  // Edit form states
  const [editTitle, setEditTitle] = useState('');
  const [editSinger, setEditSinger] = useState('');
  const [editGenre, setEditGenre] = useState('');
  const [editAlbum, setEditAlbum] = useState('');
  
  // Stats dialog
  const [addStreams, setAddStreams] = useState('');
  const [addEarnings, setAddEarnings] = useState('');

  // Audio playback
  const [playingTrackId, setPlayingTrackId] = useState<number | null>(null);
  const [audioRef, setAudioRef] = useState<HTMLAudioElement | null>(null);

  useEffect(() => {
    loadTracks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    return () => {
      if (audioRef) audioRef.pause();
    };
  }, [audioRef]);

  const loadTracks = async () => {
    setLoading(true);
    try {
      const data = await db.query('tracks', { order: '_created_at.desc' });
      setTracks(data || []);
    } catch (error) {
      console.error('Error loading tracks:', error);
      toast({ title: 'Error loading tracks', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  const playAudio = (track: Track) => {
    if (!track.audio_file) return;
    
    if (playingTrackId === track._row_id && audioRef) {
      audioRef.pause();
      setPlayingTrackId(null);
      return;
    }
    
    if (audioRef) audioRef.pause();
    
    const audio = new Audio(track.audio_file);
    audio.onended = () => setPlayingTrackId(null);
    audio.play();
    setAudioRef(audio);
    setPlayingTrackId(track._row_id);
  };

  const handleApprove = async (track: Track) => {
    try {
      await db.update('tracks', { _row_id: `eq.${track._row_id}` }, { status: 'live' });
      
      // Send approval email to artist
      const catalogId = track.catalog_id || generateCatalogId(track._row_id);
      await fetch('/api/send-track-notification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          trackTitle: track.title,
          status: 'track_approved',
          artistEmail: track.singer || '',
          artistName: track.singer || 'Artist',
          catalogId: catalogId,
          type: 'track_approved'
        })
      });
      
      toast({ title: '✅ Track Approved & Email Sent!', description: `"${track.title}" is now live! Email sent to rbstudiosmusic@proton.me` });
      loadTracks();
    } catch (error) {
      console.error('Error approving track:', error);
      toast({ title: 'Error', variant: 'destructive' });
    }
  };

  const handleReject = async () => {
    if (!selectedTrack || !customRejectReason.trim()) return;
    try {
      const catalogId = selectedTrack.catalog_id || generateCatalogId(selectedTrack._row_id);
      await db.update('tracks', { _row_id: `eq.${selectedTrack._row_id}` }, { 
        status: 'rejected',
        rejection_reason: customRejectReason 
      });
      
      // Send rejection email to artist
      await fetch('/api/send-track-notification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          trackTitle: selectedTrack.title,
          status: 'track_rejected',
          artistEmail: selectedTrack.singer || '',
          artistName: selectedTrack.singer || 'Artist',
          catalogId: catalogId,
          rejectionReason: customRejectReason,
          type: 'track_rejected'
        })
      });
      
      toast({ title: '❌ Track Rejected & Email Sent!', description: 'Email sent to rbstudiosmusic@proton.me' });
      setShowRejectDialog(false);
      setSelectedTrack(null);
      setCustomRejectReason('');
      setSelectedTemplate('');
      loadTracks();
    } catch (error) {
      console.error('Error rejecting track:', error);
      toast({ title: 'Error', variant: 'destructive' });
    }
  };

  const handleEdit = async () => {
    if (!selectedTrack) return;
    try {
      await db.update('tracks', { _row_id: `eq.${selectedTrack._row_id}` }, {
        title: editTitle,
        singer: editSinger,
        genre: editGenre,
        album_name: editAlbum
      });
      toast({ title: '✅ Track Updated!' });
      setShowEditDialog(false);
      loadTracks();
    } catch (error) {
      toast({ title: 'Error', variant: 'destructive' });
    }
  };

  const handleAddStats = async () => {
    if (!selectedTrack) return;
    try {
      const newEarnings = (selectedTrack.earnings || 0) + parseFloat(addEarnings || '0');
      const newStreams = (selectedTrack.streams || 0) + parseInt(addStreams || '0');
      
      await db.update('tracks', { _row_id: `eq.${selectedTrack._row_id}` }, {
        earnings: newEarnings,
        streams: newStreams
      });
      toast({ title: '✅ Stats Added!' });
      setShowAddStatsDialog(false);
      setAddStreams('');
      setAddEarnings('');
      loadTracks();
    } catch (error) {
      toast({ title: 'Error', variant: 'destructive' });
    }
  };

  const openRejectDialog = (track: Track) => {
    setSelectedTrack(track);
    setSelectedTemplate('');
    setCustomRejectReason('');
    setShowRejectDialog(true);
  };

  const openEditDialog = (track: Track) => {
    setSelectedTrack(track);
    setEditTitle(track.title);
    setEditSinger(track.singer || '');
    setEditGenre(track.genre || '');
    setEditAlbum(track.album_name || '');
    setShowEditDialog(true);
  };

  const openAddStatsDialog = (track: Track) => {
    setSelectedTrack(track);
    setAddStreams('');
    setAddEarnings('');
    setShowAddStatsDialog(true);
  };

  const getCatalogId = (track: Track) => track.catalog_id || generateCatalogId(track._row_id);

  const handleTemplateSelect = (templateId: string) => {
    if (!selectedTrack) return;
    setIsGeneratingAI(true);
    setSelectedTemplate(templateId);
    
    setTimeout(() => {
      const catalogId = getCatalogId(selectedTrack);
      const templates = getRejectTemplates(selectedTrack.title, catalogId);
      const template = templates.find(t => t.id === templateId);
      if (template) setCustomRejectReason(template.reason);
      setIsGeneratingAI(false);
    }, 300);
  };

  // Filter tracks
  const filteredTracks = tracks.filter(track => {
    const matchesSearch = track.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         track.singer?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         track.label?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         track.catalog_id?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || track.status === statusFilter;
    const matchesGenre = genreFilter === 'all' || track.genre === genreFilter;
    return matchesSearch && matchesStatus && matchesGenre;
  });

  // Get unique genres
  const genres = [...new Set(tracks.map(t => t.genre).filter(Boolean))];

  // Stats
  const stats = {
    total: tracks.length,
    pending: tracks.filter(t => t.status === 'pending').length,
    live: tracks.filter(t => t.status === 'live').length,
    rejected: tracks.filter(t => t.status === 'rejected').length,
    totalEarnings: tracks.reduce((sum, t) => sum + (t.earnings || 0), 0),
    totalStreams: tracks.reduce((sum, t) => sum + (t.streams || 0), 0),
    aiContent: tracks.filter(t => t.ai_status === 'declared_ai' || t.ai_status === 'confirmed_ai').length
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      pending: 'bg-gradient-to-r from-yellow-500/20 to-orange-500/20 text-yellow-400 border-yellow-500/30',
      live: 'bg-gradient-to-r from-green-500/20 to-emerald-500/20 text-green-400 border-green-500/30',
      rejected: 'bg-gradient-to-r from-red-500/20 to-rose-500/20 text-red-400 border-red-500/30'
    };
    return styles[status as keyof typeof styles] || styles.pending;
  };

  const formatDate = (timestamp?: number) => {
    if (!timestamp) return 'N/A';
    return new Date(timestamp * 1000).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
        <Card className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border-blue-500/30 hover:scale-105 transition-transform cursor-pointer">
          <CardContent className="p-4">
            <Music className="w-5 h-5 text-blue-400 mb-1" />
            <p className="text-2xl font-bold text-white">{stats.total}</p>
            <p className="text-xs text-gray-400">Total Tracks</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-yellow-500/20 to-orange-500/20 border-yellow-500/30 hover:scale-105 transition-transform cursor-pointer" onClick={() => setStatusFilter('pending')}>
          <CardContent className="p-4">
            <Clock className="w-5 h-5 text-yellow-400 mb-1" />
            <p className="text-2xl font-bold text-white">{stats.pending}</p>
            <p className="text-xs text-gray-400">Pending</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 border-green-500/30 hover:scale-105 transition-transform cursor-pointer" onClick={() => setStatusFilter('live')}>
          <CardContent className="p-4">
            <CheckCircle className="w-5 h-5 text-green-400 mb-1" />
            <p className="text-2xl font-bold text-white">{stats.live}</p>
            <p className="text-xs text-gray-400">Live</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-red-500/20 to-rose-500/20 border-red-500/30 hover:scale-105 transition-transform cursor-pointer" onClick={() => setStatusFilter('rejected')}>
          <CardContent className="p-4">
            <X className="w-5 h-5 text-red-400 mb-1" />
            <p className="text-2xl font-bold text-white">{stats.rejected}</p>
            <p className="text-xs text-gray-400">Rejected</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 border-purple-500/30 hover:scale-105 transition-transform cursor-pointer">
          <CardContent className="p-4">
            <Headphones className="w-5 h-5 text-purple-400 mb-1" />
            <p className="text-2xl font-bold text-white">{stats.totalStreams.toLocaleString()}</p>
            <p className="text-xs text-gray-400">Total Streams</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-emerald-500/20 to-teal-500/20 border-emerald-500/30 hover:scale-105 transition-transform cursor-pointer">
          <CardContent className="p-4">
            <DollarSign className="w-5 h-5 text-emerald-400 mb-1" />
            <p className="text-2xl font-bold text-white">₹{stats.totalEarnings.toFixed(0)}</p>
            <p className="text-xs text-gray-400">Total Earnings</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border-cyan-500/30 hover:scale-105 transition-transform cursor-pointer">
          <CardContent className="p-4">
            <Bot className="w-5 h-5 text-cyan-400 mb-1" />
            <p className="text-2xl font-bold text-white">{stats.aiContent}</p>
            <p className="text-xs text-gray-400">AI Content</p>
          </CardContent>
        </Card>
      </div>

      {/* Filter Bar */}
      <Card className="glass-morphism">
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Search by title, artist, label, catalog ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-white/5 border-white/10 pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="bg-white/5 border-white/10 w-full md:w-40">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent className="bg-card">
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="live">Live</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
            <Select value={genreFilter} onValueChange={setGenreFilter}>
              <SelectTrigger className="bg-white/5 border-white/10 w-full md:w-40">
                <SelectValue placeholder="Genre" />
              </SelectTrigger>
              <SelectContent className="bg-card max-h-60">
                <SelectItem value="all">All Genres</SelectItem>
                {genres.map(g => (
                  <SelectItem key={g} value={g!}>{g}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button onClick={loadTracks} variant="outline" className="border-white/20">
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Tracks List */}
      <div className="space-y-3">
        {filteredTracks.length === 0 ? (
          <Card className="glass-morphism">
            <CardContent className="p-12 text-center text-gray-400">
              <Music className="w-16 h-16 mx-auto mb-4 opacity-50" />
              <p className="text-lg">No tracks found</p>
              <p className="text-sm">Try adjusting your filters</p>
            </CardContent>
          </Card>
        ) : (
          filteredTracks.map(track => (
            <Card key={track._row_id} className="glass-morphism hover:border-purple-500/50 transition-all group">
              <CardContent className="p-4">
                <div className="flex gap-4">
                  {/* Cover Art with Play Button */}
                  <div className="relative flex-shrink-0 group/cover">
                    {track.cover_art ? (
                      <img 
                        src={track.cover_art + '?w=100'} 
                        alt={track.title}
                        className="w-24 h-24 rounded-xl object-cover shadow-lg ring-2 ring-white/10"
                      />
                    ) : (
                      <div className="w-24 h-24 rounded-xl bg-gradient-to-br from-purple-500/30 to-pink-500/30 flex items-center justify-center shadow-lg">
                        <Music className="w-10 h-10 text-purple-400" />
                      </div>
                    )}
                    
                    {/* Play Button */}
                    {track.audio_file && (
                      <button
                        onClick={() => playAudio(track)}
                        className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-xl opacity-0 group-hover/cover:opacity-100 transition-all"
                      >
                        <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur flex items-center justify-center">
                          {playingTrackId === track._row_id ? (
                            <Pause className="w-5 h-5 text-white" />
                          ) : (
                            <Play className="w-5 h-5 text-white ml-0.5" />
                          )}
                        </div>
                      </button>
                    )}
                    
                    {/* Status Badge */}
                    <Badge className={`absolute -top-2 -right-2 ${getStatusBadge(track.status)} text-xs font-bold`}>
                      {track.status}
                    </Badge>
                  </div>

                  {/* Track Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="text-xl font-bold text-white truncate">{track.title}</h3>
                        <div className="flex items-center gap-2 mt-1">
                          <Mic2 className="w-4 h-4 text-purple-400 flex-shrink-0" />
                          <span className="text-gray-300 truncate">{track.singer || 'Unknown Artist'}</span>
                          {track.featuring_artists && (
                            <span className="text-gray-500 text-sm truncate">ft. {track.featuring_artists}</span>
                          )}
                        </div>
                      </div>
                      
                      {/* AI Badge */}
                      {(track.ai_status === 'declared_ai' || track.ai_status === 'confirmed_ai') && (
                        <Badge className="bg-gradient-to-r from-cyan-500/30 to-blue-500/30 text-cyan-300 border-cyan-500/50 text-xs animate-pulse flex-shrink-0">
                          <Bot className="w-3 h-3 mr-1" />
                          AI {track.ai_platform && `• ${track.ai_platform}`}
                        </Badge>
                      )}
                    </div>
                    
                    {/* Details Row */}
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-sm">
                      {track.album_name && (
                        <span className="text-gray-400 flex items-center gap-1">
                          <Disc className="w-3 h-3" />
                          {track.album_name}
                        </span>
                      )}
                      {track.genre && (
                        <Badge variant="outline" className="border-purple-500/30 text-purple-300 text-xs">
                          {track.genre}
                        </Badge>
                      )}
                      {track.language && (
                        <span className="text-gray-400 flex items-center gap-1">
                          <Globe className="w-3 h-3" />
                          {track.language}
                        </span>
                      )}
                      {track.label && (
                        <span className="text-gray-400 flex items-center gap-1">
                          <Crown className="w-3 h-3 text-yellow-400" />
                          {track.label}
                        </span>
                      )}
                      {track.catalog_id && (
                        <span className="text-gray-500 font-mono text-xs flex items-center gap-1">
                          <Tag className="w-3 h-3" />
                          {track.catalog_id}
                        </span>
                      )}
                    </div>
                    
                    {/* Stats Row */}
                    <div className="flex flex-wrap items-center gap-4 mt-3">
                      <div className="flex items-center gap-1 text-blue-400">
                        <Headphones className="w-4 h-4" />
                        <span className="font-medium">{(track.streams || 0).toLocaleString()}</span>
                        <span className="text-xs text-gray-500">streams</span>
                      </div>
                      <div className="flex items-center gap-1 text-green-400">
                        <DollarSign className="w-4 h-4" />
                        <span className="font-medium">₹{(track.earnings || 0).toFixed(2)}</span>
                      </div>
                      {track.youtube_content_id ? (
                        <Badge className="bg-red-500/20 text-red-400 border-red-500/30 text-xs">
                          <CheckCircle className="w-3 h-3 mr-1" />
                          YouTube Content ID
                        </Badge>
                      ) : null}
                      {track.release_date && (
                        <span className="text-gray-500 text-xs flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {track.release_date}
                        </span>
                      )}
                      <span className="text-gray-500 text-xs flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {formatDate(track._created_at)}
                      </span>
                    </div>

                    {/* Rejection Reason */}
                    {track.rejection_reason && (
                      <div className="mt-2 p-2 rounded-lg bg-red-500/10 border border-red-500/30">
                        <p className="text-red-400 text-xs truncate">
                          <X className="w-3 h-3 inline mr-1" />
                          {track.rejection_reason.split('\n')[0]}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-col gap-2 flex-shrink-0">
                    <Button
                      size="sm"
                      onClick={() => { setSelectedTrack(track); setShowDetailsDialog(true); }}
                      className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:scale-105 transition-transform"
                    >
                      <Eye className="w-4 h-4 mr-1" />
                      Full Details
                    </Button>
                    
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => openEditDialog(track)}
                      className="border-white/20 hover:bg-white/10"
                    >
                      <Edit2 className="w-4 h-4 mr-1" />
                      Edit
                    </Button>
                    
                    <Button
                      size="sm"
                      onClick={() => openAddStatsDialog(track)}
                      className="bg-gradient-to-r from-green-600 to-emerald-600 hover:scale-105 transition-transform"
                    >
                      <DollarSign className="w-4 h-4 mr-1" />
                      Add Stats
                    </Button>
                    
                    {track.audio_file && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-white/20 hover:bg-white/10"
                        asChild
                      >
                        <a href={track.audio_file} download>
                          <Download className="w-4 h-4 mr-1" />
                          Audio
                        </a>
                      </Button>
                    )}
                    
                    {track.status === 'pending' && (
                      <div className="flex gap-1 mt-1">
                        <Button
                          size="sm"
                          onClick={() => handleApprove(track)}
                          className="bg-green-600 hover:bg-green-700 flex-1"
                        >
                          <Check className="w-4 h-4" />
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => openRejectDialog(track)}
                          className="bg-gradient-to-r from-red-600 to-rose-600 flex-1"
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Track Details Dialog */}
      <AdminTrackDetailsUltra
        track={selectedTrack}
        isOpen={showDetailsDialog}
        onClose={() => { setShowDetailsDialog(false); setSelectedTrack(null); }}
        onApprove={handleApprove}
        onReject={(track) => openRejectDialog(track)}
        onUpdate={loadTracks}
      />

      {/* Edit Track Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="bg-card border-border max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Track</DialogTitle>
            <DialogDescription>Update track information</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="edit-title">Title</Label>
              <Input
                id="edit-title"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="bg-white/5 border-white/10"
              />
            </div>
            <div>
              <Label htmlFor="edit-singer">Artist</Label>
              <Input
                id="edit-singer"
                value={editSinger}
                onChange={(e) => setEditSinger(e.target.value)}
                className="bg-white/5 border-white/10"
              />
            </div>
            <div>
              <Label htmlFor="edit-genre">Genre</Label>
              <Input
                id="edit-genre"
                value={editGenre}
                onChange={(e) => setEditGenre(e.target.value)}
                className="bg-white/5 border-white/10"
              />
            </div>
            <div>
              <Label htmlFor="edit-album">Album</Label>
              <Input
                id="edit-album"
                value={editAlbum}
                onChange={(e) => setEditAlbum(e.target.value)}
                className="bg-white/5 border-white/10"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEditDialog(false)}>Cancel</Button>
            <Button onClick={handleEdit} className="bg-blue-600 hover:bg-blue-700">Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Stats Dialog */}
      <Dialog open={showAddStatsDialog} onOpenChange={setShowAddStatsDialog}>
        <DialogContent className="bg-card border-border max-w-md">
          <DialogHeader>
            <DialogTitle>Add Stats</DialogTitle>
            <DialogDescription>Add streams and earnings to {selectedTrack?.title}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="add-streams">Add Streams</Label>
              <Input
                id="add-streams"
                type="number"
                value={addStreams}
                onChange={(e) => setAddStreams(e.target.value)}
                placeholder="Enter streams count"
                className="bg-white/5 border-white/10"
              />
            </div>
            <div>
              <Label htmlFor="add-earnings">Add Earnings (₹)</Label>
              <Input
                id="add-earnings"
                type="number"
                step="0.01"
                value={addEarnings}
                onChange={(e) => setAddEarnings(e.target.value)}
                placeholder="Enter amount"
                className="bg-white/5 border-white/10"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddStatsDialog(false)}>Cancel</Button>
            <Button onClick={handleAddStats} className="bg-green-600 hover:bg-green-700">Add Stats</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* AI Reject Templates Dialog */}
      <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <DialogContent className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 border-red-500/30 max-w-4xl max-h-[90vh] overflow-hidden">
          <DialogHeader className="pb-4 border-b border-red-500/20">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-gradient-to-br from-red-500/30 to-rose-500/30 border border-red-500/30">
                <Sparkles className="w-6 h-6 text-red-400 animate-pulse" />
              </div>
              <div>
                <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-red-400 to-rose-400 bg-clip-text text-transparent">
                  AI Rejection Templates
                </DialogTitle>
                <DialogDescription className="text-gray-400">
                  Select a template for professional rejection message
                </DialogDescription>
              </div>
            </div>
            
            {selectedTrack && (
              <div className="mt-4 p-4 rounded-xl bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/20">
                <div className="flex items-center gap-4">
                  {selectedTrack.cover_art ? (
                    <img src={selectedTrack.cover_art + '?w=60'} alt="" className="w-14 h-14 rounded-lg object-cover ring-2 ring-purple-500/30" />
                  ) : (
                    <div className="w-14 h-14 rounded-lg bg-gradient-to-br from-purple-500/30 to-pink-500/30 flex items-center justify-center">
                      <Music className="w-6 h-6 text-purple-400" />
                    </div>
                  )}
                  <div className="flex-1">
                    <h4 className="font-semibold text-white text-lg">{selectedTrack.title}</h4>
                    <p className="text-sm text-gray-400">Artist: {selectedTrack.singer || 'Unknown'}</p>
                    <Badge className="mt-1 bg-purple-500/30 text-purple-300 border-purple-500/30 text-xs">
                      🆔 {getCatalogId(selectedTrack)}
                    </Badge>
                  </div>
                </div>
              </div>
            )}
          </DialogHeader>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 py-4">
            <div className="space-y-3">
              <Label className="text-sm font-semibold text-gray-300 flex items-center gap-2">
                <Zap className="w-4 h-4 text-yellow-400" />
                Quick Rejection Templates
              </Label>
              <ScrollArea className="h-[300px] pr-2">
                <div className="space-y-2">
                  {selectedTrack && getRejectTemplates(selectedTrack.title, getCatalogId(selectedTrack)).map((template) => {
                    const IconComponent = template.icon;
                    const isSelected = selectedTemplate === template.id;
                    
                    return (
                      <button
                        key={template.id}
                        onClick={() => handleTemplateSelect(template.id)}
                        className={`w-full p-4 rounded-xl text-left transition-all border ${
                          isSelected 
                            ? `bg-gradient-to-r ${template.color} border-white/30 shadow-lg scale-[1.02]` 
                            : 'bg-white/5 border-white/10 hover:border-white/20 hover:bg-white/10'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-lg ${isSelected ? 'bg-white/20' : `bg-gradient-to-br ${template.color} bg-opacity-20`}`}>
                            <IconComponent className={`w-5 h-5 ${isSelected ? 'text-white' : 'text-gray-300'}`} />
                          </div>
                          <div className="flex-1">
                            <h4 className={`font-semibold ${isSelected ? 'text-white' : 'text-gray-200'}`}>{template.title}</h4>
                            <p className={`text-xs ${isSelected ? 'text-white/70' : 'text-gray-500'}`}>AI-generated template</p>
                          </div>
                          {isSelected && <Check className="w-5 h-5 text-white animate-bounce" />}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </ScrollArea>
            </div>

            <div className="space-y-3">
              <Label className="text-sm font-semibold text-gray-300 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-pink-400" />
                Rejection Message Preview
                {isGeneratingAI && (
                  <span className="ml-2 text-xs text-yellow-400 animate-pulse flex items-center gap-1">
                    <Zap className="w-3 h-3" />
                    Generating...
                  </span>
                )}
              </Label>
              <Textarea
                value={customRejectReason}
                onChange={(e) => setCustomRejectReason(e.target.value)}
                placeholder="Select a template or write custom reason..."
                className={`min-h-[300px] bg-gray-800/50 border-white/10 text-sm font-mono ${isGeneratingAI ? 'animate-pulse border-yellow-500/50' : ''}`}
              />
            </div>
          </div>

          <DialogFooter className="pt-4 border-t border-red-500/20 gap-2">
            <Button variant="outline" onClick={() => setShowRejectDialog(false)} className="border-white/20">
              Cancel
            </Button>
            <Button 
              onClick={handleReject} 
              disabled={!customRejectReason.trim() || isGeneratingAI}
              className="bg-gradient-to-r from-red-600 to-rose-600 shadow-lg shadow-red-500/30"
            >
              <X className="w-4 h-4 mr-2" />
              Reject Track
              <Sparkles className="w-4 h-4 ml-2" />
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
