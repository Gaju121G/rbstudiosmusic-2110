// @ts-nocheck
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { 
  Music, Play, Pause, Download, Eye, EyeOff, Edit2, Check, X, 
  Calendar, Clock, DollarSign, Headphones, User, Users, Mic2, 
  FileAudio, Disc, Globe, Youtube, Smartphone, Building, CreditCard,
  Bot, Sparkles, AlertTriangle, Shield, Copy, ExternalLink, Heart,
  TrendingUp, Zap, Crown, Star, Award, Volume2, BarChart3, Tag,
  Link2, Phone, Wallet, QrCode, Info, ChevronRight, Layers, Film, Radio, Plus
} from 'lucide-react';
import db from '@/lib/shared/kliv-database.js';
import { useToast } from '@/hooks/use-toast';

interface Track {
  _row_id: number;
  title: string;
  album_name?: string;
  cover_art?: string;
  audio_file?: string;
  duration?: number;
  release_date?: string;
  genre?: string;
  isrc?: string;
  upc?: string;
  status: string;
  streams?: number;
  earnings?: number;
  spotify_id?: string;
  apple_music_id?: string;
  amazon_id?: string;
  youtube_id?: string;
  language?: string;
  singer?: string;
  featuring_artists?: string;
  composer?: string;
  arranger?: string;
  lyricist?: string;
  producer?: string;
  content_category?: string;
  mood?: string;
  youtube_content_id?: number;
  song_link?: string;
  callertune_start_time?: string;
  label?: string;
  admin_message?: string;
  has_upc_isrc?: number;
  payment_method?: string;
  phone_pay_number?: string;
  gpay_number?: string;
  bank_account_name?: string;
  bank_account_number?: string;
  bank_ifsc_code?: string;
  bank_name?: string;
  rejection_reason?: string;
  smart_link?: string;
  catalog_id?: string;
  consent_agreed?: number;
  catalog_generated?: number;
  ai_status?: string;
  ai_platform?: string;
  ai_scan_date?: string;
  _created_by: string;
  _created_at?: number;
  _updated_at?: number;
}

interface AdminTrackDetailsUltraProps {
  track: Track | null;
  isOpen: boolean;
  onClose: () => void;
  onApprove?: (track: Track) => void;
  onReject?: (track: Track, reason: string) => void;
  onUpdate?: () => void;
}

export default function AdminTrackDetailsUltra({ 
  track, 
  isOpen, 
  onClose, 
  onApprove, 
  onReject,
  onUpdate 
}: AdminTrackDetailsUltraProps) {
  const { toast } = useToast();
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [editData, setEditData] = useState<Partial<Track>>({});
  const [audioRef, setAudioRef] = useState<HTMLAudioElement | null>(null);
  const [addEarningsAmount, setAddEarningsAmount] = useState('');
  const [addStreamsCount, setAddStreamsCount] = useState('');
  const [showAddStatsDialog, setShowAddStatsDialog] = useState(false);

  useEffect(() => {
    if (track) {
      setEditData({
        title: track.title,
        singer: track.singer,
        album_name: track.album_name,
        genre: track.genre,
        language: track.language,
        label: track.label,
        isrc: track.isrc,
        upc: track.upc,
      });
    }
  }, [track]);

  useEffect(() => {
    return () => {
      if (audioRef) {
        audioRef.pause();
      }
    };
  }, [audioRef]);

  const playAudio = () => {
    if (track?.audio_file) {
      if (audioRef) {
        if (isPlaying) {
          audioRef.pause();
        } else {
          audioRef.play();
        }
        setIsPlaying(!isPlaying);
      } else {
        const audio = new Audio(track.audio_file);
        audio.onended = () => setIsPlaying(false);
        audio.play();
        setAudioRef(audio);
        setIsPlaying(true);
      }
    }
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: `${label} copied!` });
  };

  const formatDate = (timestamp?: number) => {
    if (!timestamp) return 'N/A';
    return new Date(timestamp * 1000).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleAddStats = async () => {
    if (!track) return;
    try {
      const newEarnings = (track.earnings || 0) + parseFloat(addEarningsAmount || '0');
      const newStreams = (track.streams || 0) + parseInt(addStreamsCount || '0');
      
      await db.update('tracks', { _row_id: `eq.${track._row_id}` }, {
        earnings: newEarnings,
        streams: newStreams
      });
      
      toast({ title: 'Stats Updated ✓', description: 'Earnings and streams added successfully' });
      setShowAddStatsDialog(false);
      setAddEarningsAmount('');
      setAddStreamsCount('');
      onUpdate?.();
    } catch (error) {
      toast({ title: 'Error updating stats', variant: 'destructive' });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'live': return 'from-green-500 to-emerald-500';
      case 'pending': return 'from-yellow-500 to-orange-500';
      case 'rejected': return 'from-red-500 to-rose-500';
      default: return 'from-gray-500 to-slate-500';
    }
  };

  const getAIStatusBadge = () => {
    if (!track?.ai_status) return null;
    
    switch (track.ai_status) {
      case 'declared_ai':
      case 'confirmed_ai':
        return (
          <Badge className="bg-gradient-to-r from-cyan-500/30 to-blue-500/30 text-cyan-300 border-cyan-500/50 animate-pulse">
            <Bot className="w-3 h-3 mr-1" />
            🤖 AI Generated
            {track.ai_platform && ` • ${track.ai_platform}`}
          </Badge>
        );
      case 'flagged':
        return (
          <Badge className="bg-orange-500/20 text-orange-400 border-orange-500/30">
            <AlertTriangle className="w-3 h-3 mr-1" />
            ⚠️ Flagged for Review
          </Badge>
        );
      case 'cleared':
        return (
          <Badge className="bg-green-500/20 text-green-400 border-green-500/30">
            <Check className="w-3 h-3 mr-1" />
            ✅ Human Created
          </Badge>
        );
      default:
        return null;
    }
  };

  if (!track) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-gradient-to-br from-gray-900 via-slate-900 to-gray-900 border-purple-500/30 max-w-6xl max-h-[95vh] overflow-hidden p-0">
        {/* Header with Cover Art */}
        <div className="relative">
          {/* Background Blur */}
          <div 
            className="absolute inset-0 h-48 bg-cover bg-center blur-3xl opacity-30"
            style={{ backgroundImage: track.cover_art ? `url(${track.cover_art}?w=400)` : 'none' }}
          />
          
          <div className="relative p-6 pb-0">
            <div className="flex gap-6">
              {/* Cover Art */}
              <div className="relative flex-shrink-0">
                {track.cover_art ? (
                  <img 
                    src={track.cover_art + '?w=200'} 
                    alt={track.title}
                    className="w-40 h-40 rounded-2xl object-cover shadow-2xl ring-4 ring-purple-500/30"
                  />
                ) : (
                  <div className="w-40 h-40 rounded-2xl bg-gradient-to-br from-purple-500/30 to-pink-500/30 flex items-center justify-center shadow-2xl">
                    <Music className="w-20 h-20 text-purple-400" />
                  </div>
                )}
                
                {/* Play Button Overlay */}
                {track.audio_file && (
                  <button
                    onClick={playAudio}
                    className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-2xl opacity-0 hover:opacity-100 transition-all"
                  >
                    <div className="w-14 h-14 rounded-full bg-white/20 backdrop-blur flex items-center justify-center">
                      {isPlaying ? (
                        <Pause className="w-6 h-6 text-white" />
                      ) : (
                        <Play className="w-6 h-6 text-white ml-1" />
                      )}
                    </div>
                  </button>
                )}
                
                {/* Status Badge */}
                <div className="absolute -top-2 -right-2">
                  <Badge className={`bg-gradient-to-r ${getStatusColor(track.status)} text-white font-bold shadow-lg`}>
                    {track.status.toUpperCase()}
                  </Badge>
                </div>
              </div>

              {/* Track Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="text-3xl font-bold text-white mb-2 truncate">{track.title}</h2>
                    <p className="text-lg text-gray-300 flex items-center gap-2">
                      <Mic2 className="w-4 h-4 text-purple-400" />
                      {track.singer || 'Unknown Artist'}
                    </p>
                    {track.album_name && (
                      <p className="text-sm text-gray-400 flex items-center gap-2 mt-1">
                        <Disc className="w-4 h-4" />
                        {track.album_name}
                      </p>
                    )}
                  </div>
                  
                  <div className="flex gap-2">
                    {track.audio_file && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-white/20 hover:bg-white/10"
                        asChild
                      >
                        <a href={track.audio_file} download>
                          <Download className="w-4 h-4 mr-2" />
                          Download
                        </a>
                      </Button>
                    )}
                    <Button
                      size="sm"
                      onClick={() => setShowAddStatsDialog(true)}
                      className="bg-gradient-to-r from-green-600 to-emerald-600"
                    >
                      <DollarSign className="w-4 h-4 mr-2" />
                      Add Stats
                    </Button>
                  </div>
                </div>

                {/* Quick Stats */}
                <div className="flex flex-wrap gap-4 mt-4">
                  <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-500/10 border border-blue-500/30">
                    <Headphones className="w-4 h-4 text-blue-400" />
                    <span className="text-blue-300 font-medium">{(track.streams || 0).toLocaleString()} streams</span>
                  </div>
                  <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-green-500/10 border border-green-500/30">
                    <DollarSign className="w-4 h-4 text-green-400" />
                    <span className="text-green-300 font-medium">₹{(track.earnings || 0).toFixed(2)}</span>
                  </div>
                  {track.catalog_id && (
                    <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-purple-500/10 border border-purple-500/30 cursor-pointer hover:bg-purple-500/20 transition-all"
                      onClick={() => copyToClipboard(track.catalog_id!, 'Catalog ID')}>
                      <Tag className="w-4 h-4 text-purple-400" />
                      <span className="text-purple-300 font-mono text-sm">{track.catalog_id}</span>
                      <Copy className="w-3 h-3 text-gray-400" />
                    </div>
                  )}
                  {getAIStatusBadge()}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="px-6 pt-4">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="bg-white/5 border border-white/10 p-1">
              <TabsTrigger value="overview" className="data-[state=active]:bg-purple-600">
                <Eye className="w-4 h-4 mr-2" />
                Overview
              </TabsTrigger>
              <TabsTrigger value="credits" className="data-[state=active]:bg-purple-600">
                <Users className="w-4 h-4 mr-2" />
                Credits
              </TabsTrigger>
              <TabsTrigger value="distribution" className="data-[state=active]:bg-purple-600">
                <Globe className="w-4 h-4 mr-2" />
                Distribution
              </TabsTrigger>
              <TabsTrigger value="payment" className="data-[state=active]:bg-purple-600">
                <Wallet className="w-4 h-4 mr-2" />
                Payment
              </TabsTrigger>
              <TabsTrigger value="metadata" className="data-[state=active]:bg-purple-600">
                <Layers className="w-4 h-4 mr-2" />
                Metadata
              </TabsTrigger>
            </TabsList>

            <ScrollArea className="h-[400px] mt-4">
              {/* Overview Tab */}
              <TabsContent value="overview" className="mt-0 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {/* Basic Info Card */}
                  <Card className="bg-gradient-to-br from-violet-500/10 to-purple-500/10 border-purple-500/30">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-lg flex items-center gap-2 text-purple-300">
                        <Music className="w-5 h-5" />
                        Basic Info
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <InfoRow icon={<FileAudio className="w-4 h-4" />} label="Title" value={track.title} />
                      <InfoRow icon={<Disc className="w-4 h-4" />} label="Album" value={track.album_name || 'N/A'} />
                      <InfoRow icon={<Tag className="w-4 h-4" />} label="Genre" value={track.genre || 'N/A'} />
                      <InfoRow icon={<Globe className="w-4 h-4" />} label="Language" value={track.language || 'N/A'} />
                      <InfoRow icon={<Layers className="w-4 h-4" />} label="Category" value={track.content_category || 'Music'} />
                      <InfoRow icon={<Heart className="w-4 h-4" />} label="Mood" value={track.mood || 'N/A'} />
                    </CardContent>
                  </Card>

                  {/* Release Info Card */}
                  <Card className="bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border-blue-500/30">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-lg flex items-center gap-2 text-blue-300">
                        <Calendar className="w-5 h-5" />
                        Release Info
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <InfoRow icon={<Calendar className="w-4 h-4" />} label="Release Date" value={track.release_date || 'N/A'} />
                      <InfoRow icon={<Clock className="w-4 h-4" />} label="Created At" value={formatDate(track._created_at)} />
                      <InfoRow icon={<Clock className="w-4 h-4" />} label="Updated At" value={formatDate(track._updated_at)} />
                      <InfoRow icon={<Crown className="w-4 h-4" />} label="Label" value={track.label || 'Royal Banjara Studio'} />
                      <InfoRow 
                        icon={<Shield className="w-4 h-4" />} 
                        label="Consent" 
                        value={track.consent_agreed ? '✅ Agreed' : '❌ Not Agreed'} 
                      />
                    </CardContent>
                  </Card>

                  {/* Stats Card */}
                  <Card className="bg-gradient-to-br from-green-500/10 to-emerald-500/10 border-green-500/30">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-lg flex items-center gap-2 text-green-300">
                        <BarChart3 className="w-5 h-5" />
                        Statistics
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <InfoRow icon={<Headphones className="w-4 h-4" />} label="Total Streams" value={(track.streams || 0).toLocaleString()} />
                      <InfoRow icon={<DollarSign className="w-4 h-4" />} label="Total Earnings" value={`₹${(track.earnings || 0).toFixed(2)}`} />
                      <InfoRow icon={<TrendingUp className="w-4 h-4" />} label="Status" value={track.status.toUpperCase()} />
                      <InfoRow icon={<Clock className="w-4 h-4" />} label="Duration" value={track.duration ? `${Math.floor(track.duration / 60)}:${(track.duration % 60).toString().padStart(2, '0')}` : 'N/A'} />
                    </CardContent>
                  </Card>

                  {/* Codes Card */}
                  <Card className="bg-gradient-to-br from-yellow-500/10 to-orange-500/10 border-yellow-500/30">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-lg flex items-center gap-2 text-yellow-300">
                        <QrCode className="w-5 h-5" />
                        Codes & IDs
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <InfoRow 
                        icon={<Tag className="w-4 h-4" />} 
                        label="Catalog ID" 
                        value={track.catalog_id || 'Auto-Generated'} 
                        copyable 
                      />
                      <InfoRow 
                        icon={<Tag className="w-4 h-4" />} 
                        label="ISRC" 
                        value={track.isrc || 'N/A'} 
                        copyable={!!track.isrc}
                      />
                      <InfoRow 
                        icon={<Tag className="w-4 h-4" />} 
                        label="UPC" 
                        value={track.upc || 'N/A'} 
                        copyable={!!track.upc}
                      />
                      <InfoRow 
                        icon={<Info className="w-4 h-4" />} 
                        label="Has UPC/ISRC" 
                        value={track.has_upc_isrc ? 'Yes' : 'No'} 
                      />
                    </CardContent>
                  </Card>

                  {/* AI Content Card */}
                  <Card className={`bg-gradient-to-br ${track.ai_status ? 'from-cyan-500/10 to-blue-500/10 border-cyan-500/30' : 'from-gray-500/10 to-slate-500/10 border-gray-500/30'}`}>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-lg flex items-center gap-2 text-cyan-300">
                        <Bot className="w-5 h-5" />
                        AI Content Status
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <InfoRow 
                        icon={<Bot className="w-4 h-4" />} 
                        label="AI Status" 
                        value={track.ai_status ? track.ai_status.replace('_', ' ').toUpperCase() : 'Not Scanned'} 
                      />
                      <InfoRow icon={<Sparkles className="w-4 h-4" />} label="AI Platform" value={track.ai_platform || 'N/A'} />
                      <InfoRow icon={<Calendar className="w-4 h-4" />} label="Scan Date" value={track.ai_scan_date || 'N/A'} />
                      {track.ai_status === 'declared_ai' || track.ai_status === 'confirmed_ai' ? (
                        <div className="p-3 rounded-lg bg-cyan-500/20 border border-cyan-500/40 mt-2">
                          <p className="text-cyan-300 text-xs flex items-center gap-2">
                            <Bot className="w-4 h-4" />
                            This track was created using AI tools
                          </p>
                        </div>
                      ) : null}
                    </CardContent>
                  </Card>

                  {/* Content Details Card */}
                  <Card className="bg-gradient-to-br from-pink-500/10 to-rose-500/10 border-pink-500/30">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-lg flex items-center gap-2 text-pink-300">
                        <Radio className="w-5 h-5" />
                        Content Details
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <InfoRow 
                        icon={<Youtube className="w-4 h-4" />} 
                        label="YouTube Content ID" 
                        value={track.youtube_content_id ? '✅ Enabled' : '❌ Disabled'} 
                      />
                      <InfoRow icon={<Link2 className="w-4 h-4" />} label="Song Link" value={track.song_link || 'N/A'} copyable={!!track.song_link} />
                      <InfoRow icon={<Phone className="w-4 h-4" />} label="Callertune Start" value={track.callertune_start_time || 'N/A'} />
                      <InfoRow icon={<Link2 className="w-4 h-4" />} label="Smart Link" value={track.smart_link || 'N/A'} copyable={!!track.smart_link} />
                    </CardContent>
                  </Card>
                </div>

                {/* Admin Message & Rejection Reason */}
                {(track.admin_message || track.rejection_reason) && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                    {track.admin_message && (
                      <Card className="bg-gradient-to-br from-blue-500/10 to-indigo-500/10 border-blue-500/30">
                        <CardHeader className="pb-2">
                          <CardTitle className="text-sm flex items-center gap-2 text-blue-300">
                            <Info className="w-4 h-4" />
                            Admin Message from Artist
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <p className="text-gray-300 text-sm whitespace-pre-wrap">{track.admin_message}</p>
                        </CardContent>
                      </Card>
                    )}
                    {track.rejection_reason && (
                      <Card className="bg-gradient-to-br from-red-500/10 to-rose-500/10 border-red-500/30">
                        <CardHeader className="pb-2">
                          <CardTitle className="text-sm flex items-center gap-2 text-red-300">
                            <X className="w-4 h-4" />
                            Rejection Reason
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <p className="text-gray-300 text-sm whitespace-pre-wrap">{track.rejection_reason}</p>
                        </CardContent>
                      </Card>
                    )}
                  </div>
                )}
              </TabsContent>

              {/* Credits Tab */}
              <TabsContent value="credits" className="mt-0">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card className="bg-gradient-to-br from-violet-500/10 to-purple-500/10 border-purple-500/30">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-lg flex items-center gap-2 text-purple-300">
                        <Mic2 className="w-5 h-5" />
                        Artists & Performers
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <CreditRow 
                        icon={<Mic2 className="w-5 h-5 text-purple-400" />}
                        role="Primary Singer/Artist"
                        name={track.singer || 'Unknown'}
                        highlight
                      />
                      {track.featuring_artists && (
                        <CreditRow 
                          icon={<Users className="w-5 h-5 text-pink-400" />}
                          role="Featuring Artists"
                          name={track.featuring_artists}
                        />
                      )}
                    </CardContent>
                  </Card>

                  <Card className="bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border-blue-500/30">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-lg flex items-center gap-2 text-blue-300">
                        <Star className="w-5 h-5" />
                        Production Team
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {track.composer && (
                        <CreditRow 
                          icon={<Music className="w-5 h-5 text-blue-400" />}
                          role="Composer"
                          name={track.composer}
                        />
                      )}
                      {track.lyricist && (
                        <CreditRow 
                          icon={<FileAudio className="w-5 h-5 text-green-400" />}
                          role="Lyricist"
                          name={track.lyricist}
                        />
                      )}
                      {track.arranger && (
                        <CreditRow 
                          icon={<Layers className="w-5 h-5 text-orange-400" />}
                          role="Arranger"
                          name={track.arranger}
                        />
                      )}
                      {track.producer && (
                        <CreditRow 
                          icon={<Award className="w-5 h-5 text-yellow-400" />}
                          role="Producer"
                          name={track.producer}
                        />
                      )}
                      {track.label && (
                        <CreditRow 
                          icon={<Crown className="w-5 h-5 text-pink-400" />}
                          role="Label"
                          name={track.label}
                          highlight
                        />
                      )}
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              {/* Distribution Tab */}
              <TabsContent value="distribution" className="mt-0">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <PlatformCard 
                    name="Spotify"
                    icon="🎵"
                    color="from-green-500/20 to-emerald-500/20"
                    borderColor="border-green-500/30"
                    id={track.spotify_id}
                  />
                  <PlatformCard 
                    name="Apple Music"
                    icon="🍎"
                    color="from-pink-500/20 to-rose-500/20"
                    borderColor="border-pink-500/30"
                    id={track.apple_music_id}
                  />
                  <PlatformCard 
                    name="Amazon Music"
                    icon="📦"
                    color="from-orange-500/20 to-amber-500/20"
                    borderColor="border-orange-500/30"
                    id={track.amazon_id}
                  />
                  <PlatformCard 
                    name="YouTube Music"
                    icon="▶️"
                    color="from-red-500/20 to-rose-500/20"
                    borderColor="border-red-500/30"
                    id={track.youtube_id}
                  />
                  <PlatformCard 
                    name="JioSaavn"
                    icon="🎧"
                    color="from-blue-500/20 to-indigo-500/20"
                    borderColor="border-blue-500/30"
                    id={null}
                    label="Auto-Distributed"
                  />
                  <PlatformCard 
                    name="Gaana"
                    icon="🎶"
                    color="from-purple-500/20 to-violet-500/20"
                    borderColor="border-purple-500/30"
                    id={null}
                    label="Auto-Distributed"
                  />
                </div>
              </TabsContent>

              {/* Payment Tab */}
              <TabsContent value="payment" className="mt-0">
                <Card className="bg-gradient-to-br from-green-500/10 to-emerald-500/10 border-green-500/30">
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2 text-green-300">
                      <Wallet className="w-5 h-5" />
                      Payment Information
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Payment Method */}
                      <div className="space-y-4">
                        <h4 className="font-semibold text-white flex items-center gap-2">
                          <CreditCard className="w-4 h-4 text-purple-400" />
                          Payment Method: <span className="text-purple-300 capitalize">{track.payment_method || 'Not Set'}</span>
                        </h4>
                        
                        {track.payment_method === 'phonepay' && track.phone_pay_number && (
                          <div className="p-4 rounded-xl bg-purple-500/10 border border-purple-500/30">
                            <p className="text-sm text-gray-400 mb-1">PhonePe Number</p>
                            <p className="text-white font-mono text-lg flex items-center gap-2">
                              <Smartphone className="w-5 h-5 text-purple-400" />
                              {track.phone_pay_number}
                              <Button size="sm" variant="ghost" onClick={() => copyToClipboard(track.phone_pay_number!, 'PhonePe Number')}>
                                <Copy className="w-3 h-3" />
                              </Button>
                            </p>
                          </div>
                        )}
                        
                        {track.payment_method === 'gpay' && track.gpay_number && (
                          <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/30">
                            <p className="text-sm text-gray-400 mb-1">Google Pay Number</p>
                            <p className="text-white font-mono text-lg flex items-center gap-2">
                              <Smartphone className="w-5 h-5 text-blue-400" />
                              {track.gpay_number}
                              <Button size="sm" variant="ghost" onClick={() => copyToClipboard(track.gpay_number!, 'GPay Number')}>
                                <Copy className="w-3 h-3" />
                              </Button>
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Bank Details */}
                      {track.payment_method === 'bank' && (
                        <div className="p-4 rounded-xl bg-gradient-to-br from-yellow-500/10 to-orange-500/10 border border-yellow-500/30">
                          <h4 className="font-semibold text-yellow-300 flex items-center gap-2 mb-4">
                            <Building className="w-5 h-5" />
                            Bank Account Details
                          </h4>
                          <div className="space-y-3">
                            <BankRow label="Account Name" value={track.bank_account_name || 'N/A'} />
                            <BankRow label="Account Number" value={track.bank_account_number || 'N/A'} copyable />
                            <BankRow label="IFSC Code" value={track.bank_ifsc_code || 'N/A'} copyable />
                            <BankRow label="Bank Name" value={track.bank_name || 'N/A'} />
                          </div>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Metadata Tab */}
              <TabsContent value="metadata" className="mt-0">
                <Card className="bg-gradient-to-br from-slate-500/10 to-gray-500/10 border-slate-500/30">
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2 text-slate-300">
                      <Layers className="w-5 h-5" />
                      Complete Metadata
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {Object.entries(track).map(([key, value]) => {
                        if (key.startsWith('_') || key === 'audio_file' || key === 'cover_art') return null;
                        return (
                          <div key={key} className="p-3 rounded-lg bg-white/5 border border-white/10">
                            <p className="text-xs text-gray-400 mb-1">{key.replace(/_/g, ' ').toUpperCase()}</p>
                            <p className="text-white text-sm truncate">
                              {value === null || value === undefined || value === '' 
                                ? <span className="text-gray-500">N/A</span>
                                : typeof value === 'boolean' || typeof value === 'number' 
                                  ? String(value)
                                  : String(value)
                              }
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </ScrollArea>
          </Tabs>
        </div>

        {/* Footer Actions */}
        <div className="p-6 pt-4 border-t border-white/10 flex items-center justify-between">
          <div className="flex gap-2">
            <Button variant="outline" onClick={onClose} className="border-white/20">
              Close
            </Button>
          </div>
          
          {track.status === 'pending' && (
            <div className="flex gap-2">
              <Button
                onClick={() => onApprove?.(track)}
                className="bg-gradient-to-r from-green-600 to-emerald-600 hover:scale-105 transition-all shadow-lg shadow-green-500/30"
              >
                <Check className="w-4 h-4 mr-2" />
                Approve Track
              </Button>
              <Button
                variant="destructive"
                onClick={() => onReject?.(track, '')}
                className="hover:scale-105 transition-all"
              >
                <X className="w-4 h-4 mr-2" />
                Reject Track
              </Button>
            </div>
          )}
        </div>

        {/* Add Stats Dialog */}
        <Dialog open={showAddStatsDialog} onOpenChange={setShowAddStatsDialog}>
          <DialogContent className="bg-card border-border max-w-md">
            <DialogHeader>
              <DialogTitle>Add Stats to Track</DialogTitle>
              <DialogDescription>Add streams and earnings to {track.title}</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="add-streams">Add Streams</Label>
                <Input
                  id="add-streams"
                  type="number"
                  value={addStreamsCount}
                  onChange={(e) => setAddStreamsCount(e.target.value)}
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
                  value={addEarningsAmount}
                  onChange={(e) => setAddEarningsAmount(e.target.value)}
                  placeholder="Enter amount"
                  className="bg-white/5 border-white/10"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowAddStatsDialog(false)}>Cancel</Button>
              <Button onClick={handleAddStats} className="bg-green-600 hover:bg-green-700">
                <Plus className="w-4 h-4 mr-2" />
                Add Stats
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </DialogContent>
    </Dialog>
  );
}

// Helper Components
function InfoRow({ icon, label, value, copyable = false }: { icon: React.ReactNode; label: string; value: string; copyable?: boolean }) {
  const { toast } = useToast();
  
  return (
    <div className="flex items-center justify-between gap-2">
      <div className="flex items-center gap-2 text-gray-400 text-sm">
        {icon}
        <span>{label}</span>
      </div>
      <div className="flex items-center gap-1">
        <span className="text-white text-sm font-medium truncate max-w-[150px]">{value}</span>
        {copyable && value !== 'N/A' && (
          <button 
            onClick={() => {
              navigator.clipboard.writeText(value);
              toast({ title: `${label} copied!` });
            }}
            className="p-1 hover:bg-white/10 rounded"
          >
            <Copy className="w-3 h-3 text-gray-400" />
          </button>
        )}
      </div>
    </div>
  );
}

function CreditRow({ icon, role, name, highlight = false }: { icon: React.ReactNode; role: string; name: string; highlight?: boolean }) {
  return (
    <div className={`p-3 rounded-lg ${highlight ? 'bg-white/10' : 'bg-white/5'} border border-white/10`}>
      <div className="flex items-center gap-3">
        {icon}
        <div>
          <p className="text-xs text-gray-400">{role}</p>
          <p className={`font-medium ${highlight ? 'text-white' : 'text-gray-200'}`}>{name}</p>
        </div>
      </div>
    </div>
  );
}

function PlatformCard({ name, icon, color, borderColor, id, label }: { name: string; icon: string; color: string; borderColor: string; id?: string | null; label?: string }) {
  return (
    <Card className={`bg-gradient-to-br ${color} ${borderColor}`}>
      <CardContent className="p-4">
        <div className="flex items-center gap-3">
          <div className="text-3xl">{icon}</div>
          <div>
            <h4 className="font-semibold text-white">{name}</h4>
            {id ? (
              <p className="text-sm text-gray-300 font-mono">{id}</p>
            ) : (
              <p className="text-sm text-gray-400">{label || 'Not Linked'}</p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function BankRow({ label, value, copyable = false }: { label: string; value: string; copyable?: boolean }) {
  const { toast } = useToast();
  
  return (
    <div className="flex items-center justify-between">
      <span className="text-gray-400 text-sm">{label}</span>
      <div className="flex items-center gap-2">
        <span className="text-white font-mono">{value}</span>
        {copyable && value !== 'N/A' && (
          <button 
            onClick={() => {
              navigator.clipboard.writeText(value);
              toast({ title: `${label} copied!` });
            }}
            className="p-1 hover:bg-white/10 rounded"
          >
            <Copy className="w-3 h-3 text-gray-400" />
          </button>
        )}
      </div>
    </div>
  );
}
