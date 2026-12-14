// @ts-nocheck
import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import { 
  Music, User, Calendar, Hash, Globe, Bot, FileCheck, Shield,
  AlertTriangle, Check, X, Sparkles, Disc3, Mic, Award, 
  Copyright, Building2, Play, DollarSign, Clock, Tag, Album, Radio,
  TrendingUp, Headphones, Info, Users, FileText, Star, Palette,
  Phone, CreditCard, Banknote, Link2, ExternalLink, Mail,
  Fingerprint, QrCode, Youtube, Smartphone, Volume2, Zap,
  Eye, ChevronRight, Layers, Settings, FileAudio, Image as ImageIcon,
  BadgeCheck, Circle
} from 'lucide-react';

interface TrackUploadDetails {
  _row_id: number;
  title: string;
  singer?: string;
  status: string;
  streams?: number;
  earnings?: number;
  cover_art?: string;
  genre?: string;
  rejection_reason?: string;
  _created_by: string;
  _created_at?: number;
  _updated_at?: number;
  audio_file?: string;
  album_name?: string;
  ai_status?: string;
  ai_platform?: string;
  ai_scan_date?: string;
  composer?: string;
  lyricist?: string;
  producer?: string;
  label?: string;
  release_date?: string;
  language?: string;
  mood?: string;
  isrc?: string;
  upc?: string;
  duration?: number;
  content_category?: string;
  youtube_content_id?: boolean;
  callertune_start_time?: string;
  payment_method?: string;
  phone_pay_number?: string;
  gpay_number?: string;
  bank_account_name?: string;
  bank_account_number?: string;
  bank_ifsc_code?: string;
  bank_name?: string;
  song_link?: string;
  smart_link?: string;
  admin_message?: string;
  artist_id?: string;
  spotify_id?: string;
  apple_music_id?: string;
  amazon_id?: string;
  youtube_id?: string;
  featuring_artists?: string;
  arranger?: string;
  has_upc_isrc?: boolean;
  catalog_id?: string;
  consent_agreed?: boolean;
  email_sent_at?: string;
  email_status?: string;
  email_message?: string;
  email_type?: string;
}

interface AdminUploadDetailsViewerProps {
  track: TrackUploadDetails | null;
  open: boolean;
  onClose: () => void;
}

// Calculate completion percentage
const calculateCompletion = (track: TrackUploadDetails): number => {
  const requiredFields = ['title', 'singer', 'genre', 'language', 'cover_art', 'audio_file'];
  const optionalFields = ['album_name', 'composer', 'lyricist', 'producer', 'label', 'release_date', 
    'mood', 'isrc', 'upc', 'featuring_artists', 'arranger', 'payment_method', 'song_link'];
  
  let filled = 0;
  const total = requiredFields.length + optionalFields.length;
  
  requiredFields.forEach(field => {
    if (track[field as keyof TrackUploadDetails]) filled += 1;
  });
  
  optionalFields.forEach(field => {
    if (track[field as keyof TrackUploadDetails]) filled += 0.5;
  });
  
  return Math.min(100, Math.round((filled / total) * 100));
};

// Format duration
const formatDuration = (seconds?: number): string => {
  if (!seconds) return 'N/A';
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

// Format date
const formatDate = (timestamp?: number | string): string => {
  if (!timestamp) return 'N/A';
  const date = typeof timestamp === 'number' 
    ? new Date(timestamp * 1000) 
    : new Date(timestamp);
  return date.toLocaleDateString('en-IN', { 
    day: '2-digit', 
    month: 'short', 
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

// Detail Row Component
const DetailRow = ({ 
  icon: Icon, 
  label, 
  value, 
  valueColor = 'text-white',
  badge = false,
  badgeColor = 'bg-purple-500/20 text-purple-400',
  link = false,
  highlight = false
}: {
  icon: React.ElementType;
  label: string;
  value?: string | number | boolean | null;
  valueColor?: string;
  badge?: boolean;
  badgeColor?: string;
  link?: boolean;
  highlight?: boolean;
}) => {
  const displayValue = value === null || value === undefined || value === '' 
    ? 'Not Provided' 
    : typeof value === 'boolean' 
      ? (value ? 'Yes' : 'No')
      : String(value);
  
  const isEmpty = value === null || value === undefined || value === '';
  
  return (
    <div className={`flex items-start gap-3 p-3 rounded-xl transition-all duration-300 hover:bg-white/5 group ${highlight ? 'bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/20' : ''}`}>
      <div className={`p-2 rounded-lg ${isEmpty ? 'bg-gray-500/20' : 'bg-gradient-to-br from-purple-500/20 to-pink-500/20'} group-hover:scale-110 transition-transform`}>
        <Icon className={`w-4 h-4 ${isEmpty ? 'text-gray-500' : 'text-purple-400'}`} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs text-gray-400 mb-0.5">{label}</p>
        {badge && !isEmpty ? (
          <Badge className={`${badgeColor} text-xs`}>
            {displayValue}
          </Badge>
        ) : link && !isEmpty ? (
          <a 
            href={String(value)} 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-sm text-blue-400 hover:text-blue-300 flex items-center gap-1 truncate"
          >
            {displayValue}
            <ExternalLink className="w-3 h-3 flex-shrink-0" />
          </a>
        ) : (
          <p className={`text-sm font-medium ${isEmpty ? 'text-gray-500 italic' : valueColor} truncate`}>
            {displayValue}
          </p>
        )}
      </div>
      {!isEmpty && (
        <div className="opacity-0 group-hover:opacity-100 transition-opacity">
          <Check className="w-4 h-4 text-green-400" />
        </div>
      )}
    </div>
  );
};

// Section Header Component
const SectionHeader = ({ 
  icon: Icon, 
  title, 
  gradient = 'from-purple-500 to-pink-500',
  count
}: {
  icon: React.ElementType;
  title: string;
  gradient?: string;
  count?: number;
}) => (
  <div className="flex items-center gap-3 mb-4">
    <div className={`p-2.5 rounded-xl bg-gradient-to-br ${gradient} shadow-lg animate-pulse`}>
      <Icon className="w-5 h-5 text-white" />
    </div>
    <div>
      <h3 className="text-lg font-bold text-white">{title}</h3>
      {count !== undefined && (
        <p className="text-xs text-gray-400">{count} fields</p>
      )}
    </div>
  </div>
);

export default function AdminUploadDetailsViewer({ track, open, onClose }: AdminUploadDetailsViewerProps) {
  const [activeTab, setActiveTab] = useState('overview');
  const [isAnimating, setIsAnimating] = useState(false);
  
  if (!track) return null;
  
  const completion = calculateCompletion(track);
  const catalogId = track.catalog_id || `RBS-${new Date().getFullYear().toString().slice(-2)}-${String(track._row_id).padStart(6, '0')}`;
  
  // Status styles
  const statusStyles = {
    pending: { bg: 'bg-yellow-500/20', text: 'text-yellow-400', border: 'border-yellow-500/30', icon: Clock },
    live: { bg: 'bg-green-500/20', text: 'text-green-400', border: 'border-green-500/30', icon: Check },
    approved: { bg: 'bg-green-500/20', text: 'text-green-400', border: 'border-green-500/30', icon: Check },
    rejected: { bg: 'bg-red-500/20', text: 'text-red-400', border: 'border-red-500/30', icon: X },
  };
  
  const currentStatus = statusStyles[track.status as keyof typeof statusStyles] || statusStyles.pending;
  const StatusIcon = currentStatus.icon;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="bg-gradient-to-br from-slate-900 via-purple-900/30 to-slate-900 border-purple-500/30 max-w-5xl max-h-[95vh] overflow-hidden p-0">
        {/* Animated Background */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-500/20 rounded-full blur-3xl animate-pulse" />
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-pink-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-60 h-60 bg-blue-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />
        </div>
        
        <div className="relative z-10">
          {/* Header */}
          <DialogHeader className="p-6 pb-4 border-b border-purple-500/20">
            <div className="flex items-start gap-4">
              {/* Cover Art */}
              <div className="relative group">
                {track.cover_art ? (
                  <img 
                    src={track.cover_art + '?w=120'} 
                    alt={track.title}
                    className="w-24 h-24 rounded-2xl object-cover ring-4 ring-purple-500/30 shadow-2xl shadow-purple-500/20 group-hover:scale-105 transition-transform duration-300"
                    style={{ width: '96px' }}
                  />
                ) : (
                  <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-purple-500/30 to-pink-500/30 flex items-center justify-center ring-4 ring-purple-500/30">
                    <Music className="w-10 h-10 text-purple-400" />
                  </div>
                )}
                <div className={`absolute -bottom-2 -right-2 p-1.5 rounded-lg ${currentStatus.bg} ${currentStatus.border} border shadow-lg`}>
                  <StatusIcon className={`w-4 h-4 ${currentStatus.text}`} />
                </div>
              </div>
              
              {/* Title & Info */}
              <div className="flex-1 min-w-0">
                <DialogTitle className="text-2xl font-bold text-white mb-1 flex items-center gap-2">
                  <span className="truncate">{track.title}</span>
                  <Sparkles className="w-5 h-5 text-yellow-400 animate-pulse flex-shrink-0" />
                </DialogTitle>
                <p className="text-gray-400 flex items-center gap-2 mb-2">
                  <User className="w-4 h-4" />
                  <span>{track.singer || 'Unknown Artist'}</span>
                  {track.featuring_artists && (
                    <>
                      <span className="text-gray-600">ft.</span>
                      <span className="text-purple-400">{track.featuring_artists}</span>
                    </>
                  )}
                </p>
                
                {/* Quick Stats */}
                <div className="flex flex-wrap gap-2">
                  <Badge className={`${currentStatus.bg} ${currentStatus.text} ${currentStatus.border} border`}>
                    {track.status?.toUpperCase()}
                  </Badge>
                  <Badge className="bg-purple-500/20 text-purple-400 border-purple-500/30 border">
                    <Hash className="w-3 h-3 mr-1" />
                    {catalogId}
                  </Badge>
                  {track.genre && (
                    <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30 border">
                      <Tag className="w-3 h-3 mr-1" />
                      {track.genre}
                    </Badge>
                  )}
                  {track.language && (
                    <Badge className="bg-green-500/20 text-green-400 border-green-500/30 border">
                      <Globe className="w-3 h-3 mr-1" />
                      {track.language}
                    </Badge>
                  )}
                </div>
              </div>
              
              {/* Completion Ring */}
              <div className="text-center flex-shrink-0">
                <div className="relative w-20 h-20">
                  <svg className="w-20 h-20 transform -rotate-90">
                    <circle cx="40" cy="40" r="35" stroke="currentColor" strokeWidth="6" fill="none" className="text-gray-700" />
                    <circle 
                      cx="40" 
                      cy="40" 
                      r="35" 
                      stroke="url(#gradient)" 
                      strokeWidth="6" 
                      fill="none"
                      strokeLinecap="round"
                      strokeDasharray={`${completion * 2.2} 220`}
                      className="transition-all duration-1000 ease-out"
                    />
                    <defs>
                      <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#8B5CF6" />
                        <stop offset="100%" stopColor="#EC4899" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-xl font-bold text-white">{completion}%</span>
                  </div>
                </div>
                <p className="text-xs text-gray-400 mt-1">Completion</p>
              </div>
            </div>
          </DialogHeader>
          
          {/* Tabs */}
          <Tabs value={activeTab} onValueChange={setActiveTab} className="p-4">
            <TabsList className="grid grid-cols-6 bg-white/5 p-1 rounded-xl mb-4">
              {[
                { id: 'overview', label: 'Overview', icon: Eye },
                { id: 'media', label: 'Media', icon: FileAudio },
                { id: 'credits', label: 'Credits', icon: Users },
                { id: 'distribution', label: 'Distribution', icon: Globe },
                { id: 'payment', label: 'Payment', icon: CreditCard },
                { id: 'admin', label: 'Admin', icon: Settings },
              ].map(tab => (
                <TabsTrigger 
                  key={tab.id}
                  value={tab.id}
                  className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-600 data-[state=active]:to-pink-600 data-[state=active]:text-white rounded-lg text-xs sm:text-sm transition-all"
                >
                  <tab.icon className="w-4 h-4 mr-1.5 hidden sm:block" />
                  {tab.label}
                </TabsTrigger>
              ))}
            </TabsList>
            
            <ScrollArea className="h-[50vh]">
              {/* Overview Tab */}
              <TabsContent value="overview" className="mt-0 space-y-4 animate-fadeIn">
                <div className="grid md:grid-cols-2 gap-4">
                  {/* Basic Info Card */}
                  <Card className="bg-gradient-to-br from-white/5 to-white/[0.02] border-white/10 backdrop-blur-xl overflow-hidden">
                    <CardHeader className="pb-2">
                      <SectionHeader icon={Music} title="Track Information" gradient="from-violet-500 to-purple-600" count={8} />
                    </CardHeader>
                    <CardContent className="space-y-1">
                      <DetailRow icon={Disc3} label="Track Title" value={track.title} highlight />
                      <DetailRow icon={User} label="Primary Artist" value={track.singer} />
                      <DetailRow icon={Album} label="Album Name" value={track.album_name} />
                      <DetailRow icon={Tag} label="Genre" value={track.genre} badge badgeColor="bg-purple-500/20 text-purple-400" />
                      <DetailRow icon={Globe} label="Language" value={track.language} badge badgeColor="bg-blue-500/20 text-blue-400" />
                      <DetailRow icon={Palette} label="Mood" value={track.mood} />
                      <DetailRow icon={Layers} label="Content Category" value={track.content_category} />
                      <DetailRow icon={Clock} label="Duration" value={formatDuration(track.duration)} />
                    </CardContent>
                  </Card>
                  
                  {/* Status & Dates Card */}
                  <Card className="bg-gradient-to-br from-white/5 to-white/[0.02] border-white/10 backdrop-blur-xl overflow-hidden">
                    <CardHeader className="pb-2">
                      <SectionHeader icon={Calendar} title="Status & Timeline" gradient="from-blue-500 to-cyan-600" count={6} />
                    </CardHeader>
                    <CardContent className="space-y-1">
                      <DetailRow 
                        icon={StatusIcon} 
                        label="Current Status" 
                        value={track.status?.toUpperCase()} 
                        badge 
                        badgeColor={`${currentStatus.bg} ${currentStatus.text}`}
                        highlight
                      />
                      <DetailRow icon={Calendar} label="Release Date" value={track.release_date || 'Not Set'} />
                      <DetailRow icon={Clock} label="Upload Date" value={formatDate(track._created_at)} />
                      <DetailRow icon={Clock} label="Last Updated" value={formatDate(track._updated_at)} />
                      <DetailRow icon={Hash} label="Catalog ID" value={catalogId} badge badgeColor="bg-gradient-to-r from-purple-500/30 to-pink-500/30 text-purple-300" />
                      <DetailRow icon={FileCheck} label="Consent Agreed" value={track.consent_agreed} badge badgeColor={track.consent_agreed ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'} />
                    </CardContent>
                  </Card>
                </div>
                
                {/* Stats Row */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <Card className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border-blue-500/30">
                    <CardContent className="p-4 text-center">
                      <Play className="w-6 h-6 text-blue-400 mx-auto mb-2" />
                      <p className="text-2xl font-bold text-white">{(track.streams || 0).toLocaleString()}</p>
                      <p className="text-xs text-gray-400">Total Streams</p>
                    </CardContent>
                  </Card>
                  <Card className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 border-green-500/30">
                    <CardContent className="p-4 text-center">
                      <DollarSign className="w-6 h-6 text-green-400 mx-auto mb-2" />
                      <p className="text-2xl font-bold text-white">₹{(track.earnings || 0).toFixed(2)}</p>
                      <p className="text-xs text-gray-400">Total Earnings</p>
                    </CardContent>
                  </Card>
                  <Card className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 border-purple-500/30">
                    <CardContent className="p-4 text-center">
                      <TrendingUp className="w-6 h-6 text-purple-400 mx-auto mb-2" />
                      <p className="text-2xl font-bold text-white">{completion}%</p>
                      <p className="text-xs text-gray-400">Profile Complete</p>
                    </CardContent>
                  </Card>
                  <Card className="bg-gradient-to-br from-yellow-500/20 to-orange-500/20 border-yellow-500/30">
                    <CardContent className="p-4 text-center">
                      <Award className="w-6 h-6 text-yellow-400 mx-auto mb-2" />
                      <p className="text-2xl font-bold text-white">{track.status === 'live' ? 'Live' : 'Pending'}</p>
                      <p className="text-xs text-gray-400">Distribution</p>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
              
              {/* Media Tab */}
              <TabsContent value="media" className="mt-0 space-y-4 animate-fadeIn">
                <div className="grid md:grid-cols-2 gap-4">
                  {/* Cover Art */}
                  <Card className="bg-gradient-to-br from-white/5 to-white/[0.02] border-white/10">
                    <CardHeader className="pb-2">
                      <SectionHeader icon={ImageIcon} title="Cover Art" gradient="from-pink-500 to-rose-600" />
                    </CardHeader>
                    <CardContent className="flex flex-col items-center">
                      {track.cover_art ? (
                        <div className="relative group">
                          <img 
                            src={track.cover_art + '?w=300'} 
                            alt="Cover Art"
                            className="w-48 h-48 rounded-2xl object-cover shadow-2xl shadow-purple-500/30 ring-4 ring-purple-500/20 group-hover:scale-105 transition-transform duration-500"
                            style={{ width: '192px' }}
                          />
                          <div className="absolute inset-0 rounded-2xl bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-center pb-4">
                            <Badge className="bg-green-500/90 text-white">
                              <Check className="w-3 h-3 mr-1" />
                              Uploaded
                            </Badge>
                          </div>
                        </div>
                      ) : (
                        <div className="w-48 h-48 rounded-2xl bg-gradient-to-br from-gray-700/50 to-gray-800/50 flex flex-col items-center justify-center border-2 border-dashed border-gray-600">
                          <ImageIcon className="w-12 h-12 text-gray-500 mb-2" />
                          <p className="text-sm text-gray-500">No Cover Art</p>
                        </div>
                      )}
                      <div className="mt-4 text-center">
                        <Badge className={track.cover_art ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}>
                          {track.cover_art ? '✓ Cover Art Uploaded' : '✗ No Cover Art'}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                  
                  {/* Audio File */}
                  <Card className="bg-gradient-to-br from-white/5 to-white/[0.02] border-white/10">
                    <CardHeader className="pb-2">
                      <SectionHeader icon={FileAudio} title="Audio File" gradient="from-violet-500 to-purple-600" />
                    </CardHeader>
                    <CardContent>
                      {track.audio_file ? (
                        <div className="space-y-4">
                          <div className="p-4 rounded-xl bg-gradient-to-r from-violet-500/10 to-purple-500/10 border border-violet-500/20">
                            <div className="flex items-center gap-3">
                              <div className="p-3 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 shadow-lg shadow-violet-500/30">
                                <Volume2 className="w-6 h-6 text-white" />
                              </div>
                              <div className="flex-1">
                                <p className="font-medium text-white">Audio Track</p>
                                <p className="text-xs text-gray-400">Click to play preview</p>
                              </div>
                              <Badge className="bg-green-500/20 text-green-400">
                                <Check className="w-3 h-3 mr-1" />
                                Uploaded
                              </Badge>
                            </div>
                            <audio 
                              controls 
                              className="w-full mt-4 rounded-lg"
                              style={{ filter: 'invert(1) hue-rotate(180deg)' }}
                            >
                              <source src={track.audio_file} type="audio/mpeg" />
                            </audio>
                          </div>
                          <DetailRow icon={Clock} label="Duration" value={formatDuration(track.duration)} />
                          <DetailRow icon={Smartphone} label="Callertune Start Time" value={track.callertune_start_time} />
                        </div>
                      ) : (
                        <div className="p-8 rounded-xl bg-gradient-to-br from-gray-700/20 to-gray-800/20 border-2 border-dashed border-gray-600 text-center">
                          <FileAudio className="w-12 h-12 text-gray-500 mx-auto mb-3" />
                          <p className="text-gray-500">No Audio File Uploaded</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>
                
                {/* AI Content Detection */}
                <Card className="bg-gradient-to-br from-cyan-500/10 to-blue-500/10 border-cyan-500/30">
                  <CardHeader className="pb-2">
                    <SectionHeader icon={Bot} title="AI Content Detection" gradient="from-cyan-500 to-blue-600" />
                  </CardHeader>
                  <CardContent>
                    <div className="grid md:grid-cols-3 gap-4">
                      <DetailRow 
                        icon={Bot} 
                        label="AI Status" 
                        value={track.ai_status || 'Not Scanned'} 
                        badge 
                        badgeColor={
                          track.ai_status === 'cleared' ? 'bg-green-500/20 text-green-400' :
                          track.ai_status === 'declared_ai' ? 'bg-cyan-500/20 text-cyan-400' :
                          track.ai_status === 'flagged' ? 'bg-orange-500/20 text-orange-400' :
                          'bg-gray-500/20 text-gray-400'
                        }
                      />
                      <DetailRow icon={Zap} label="AI Platform" value={track.ai_platform} />
                      <DetailRow icon={Calendar} label="Scan Date" value={track.ai_scan_date} />
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
              
              {/* Credits Tab */}
              <TabsContent value="credits" className="mt-0 space-y-4 animate-fadeIn">
                <Card className="bg-gradient-to-br from-white/5 to-white/[0.02] border-white/10">
                  <CardHeader className="pb-2">
                    <SectionHeader icon={Users} title="Artist & Credits" gradient="from-amber-500 to-orange-600" count={8} />
                  </CardHeader>
                  <CardContent>
                    <div className="grid md:grid-cols-2 gap-1">
                      <DetailRow icon={User} label="Primary Artist / Singer" value={track.singer} highlight />
                      <DetailRow icon={Users} label="Featuring Artists" value={track.featuring_artists} />
                      <DetailRow icon={Mic} label="Composer" value={track.composer} />
                      <DetailRow icon={FileText} label="Lyricist" value={track.lyricist} />
                      <DetailRow icon={Headphones} label="Producer" value={track.producer} />
                      <DetailRow icon={Star} label="Arranger" value={track.arranger} />
                      <DetailRow icon={Building2} label="Record Label" value={track.label} />
                      <DetailRow icon={Fingerprint} label="Artist ID" value={track.artist_id} />
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
              
              {/* Distribution Tab */}
              <TabsContent value="distribution" className="mt-0 space-y-4 animate-fadeIn">
                <div className="grid md:grid-cols-2 gap-4">
                  {/* Codes & IDs */}
                  <Card className="bg-gradient-to-br from-white/5 to-white/[0.02] border-white/10">
                    <CardHeader className="pb-2">
                      <SectionHeader icon={QrCode} title="Distribution Codes" gradient="from-green-500 to-emerald-600" />
                    </CardHeader>
                    <CardContent className="space-y-1">
                      <DetailRow icon={Hash} label="ISRC Code" value={track.isrc} badge badgeColor="bg-green-500/20 text-green-400" />
                      <DetailRow icon={QrCode} label="UPC/EAN Code" value={track.upc} badge badgeColor="bg-blue-500/20 text-blue-400" />
                      <DetailRow icon={Hash} label="Catalog ID" value={catalogId} />
                      <DetailRow icon={FileCheck} label="Has UPC/ISRC" value={track.has_upc_isrc} badge badgeColor={track.has_upc_isrc ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'} />
                      <DetailRow icon={Youtube} label="YouTube Content ID" value={track.youtube_content_id} badge badgeColor={track.youtube_content_id ? 'bg-red-500/20 text-red-400' : 'bg-gray-500/20 text-gray-400'} />
                    </CardContent>
                  </Card>
                  
                  {/* Platform IDs */}
                  <Card className="bg-gradient-to-br from-white/5 to-white/[0.02] border-white/10">
                    <CardHeader className="pb-2">
                      <SectionHeader icon={Radio} title="Platform IDs" gradient="from-pink-500 to-rose-600" />
                    </CardHeader>
                    <CardContent className="space-y-1">
                      <DetailRow icon={Circle} label="Spotify ID" value={track.spotify_id} valueColor="text-green-400" />
                      <DetailRow icon={Circle} label="Apple Music ID" value={track.apple_music_id} valueColor="text-pink-400" />
                      <DetailRow icon={Circle} label="Amazon Music ID" value={track.amazon_id} valueColor="text-orange-400" />
                      <DetailRow icon={Youtube} label="YouTube ID" value={track.youtube_id} valueColor="text-red-400" />
                    </CardContent>
                  </Card>
                </div>
                
                {/* Links */}
                <Card className="bg-gradient-to-br from-white/5 to-white/[0.02] border-white/10">
                  <CardHeader className="pb-2">
                    <SectionHeader icon={Link2} title="Track Links" gradient="from-blue-500 to-indigo-600" />
                  </CardHeader>
                  <CardContent>
                    <div className="grid md:grid-cols-2 gap-1">
                      <DetailRow icon={Link2} label="Song Link" value={track.song_link} link />
                      <DetailRow icon={Zap} label="Smart Link" value={track.smart_link} link />
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
              
              {/* Payment Tab */}
              <TabsContent value="payment" className="mt-0 space-y-4 animate-fadeIn">
                <Card className="bg-gradient-to-br from-green-500/10 to-emerald-500/10 border-green-500/30">
                  <CardHeader className="pb-2">
                    <SectionHeader icon={CreditCard} title="Payment Information" gradient="from-green-500 to-emerald-600" count={7} />
                  </CardHeader>
                  <CardContent>
                    <div className="grid md:grid-cols-2 gap-1">
                      <DetailRow 
                        icon={CreditCard} 
                        label="Payment Method" 
                        value={track.payment_method} 
                        badge 
                        badgeColor="bg-gradient-to-r from-green-500/30 to-emerald-500/30 text-green-300"
                        highlight
                      />
                      <DetailRow icon={Phone} label="PhonePe Number" value={track.phone_pay_number} />
                      <DetailRow icon={Smartphone} label="GPay Number" value={track.gpay_number} />
                      <DetailRow icon={Banknote} label="Bank Name" value={track.bank_name} />
                      <DetailRow icon={User} label="Account Holder Name" value={track.bank_account_name} />
                      <DetailRow icon={Hash} label="Account Number" value={track.bank_account_number} />
                      <DetailRow icon={FileText} label="IFSC Code" value={track.bank_ifsc_code} />
                    </div>
                  </CardContent>
                </Card>
                
                {/* Earnings Summary */}
                <Card className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 border-purple-500/30">
                  <CardHeader className="pb-2">
                    <SectionHeader icon={DollarSign} title="Earnings Summary" gradient="from-purple-500 to-pink-600" />
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="text-center p-4 rounded-xl bg-gradient-to-br from-green-500/20 to-emerald-500/20 border border-green-500/30">
                        <DollarSign className="w-8 h-8 text-green-400 mx-auto mb-2" />
                        <p className="text-2xl font-bold text-white">₹{(track.earnings || 0).toFixed(2)}</p>
                        <p className="text-xs text-gray-400">Total Earned</p>
                      </div>
                      <div className="text-center p-4 rounded-xl bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border border-blue-500/30">
                        <Play className="w-8 h-8 text-blue-400 mx-auto mb-2" />
                        <p className="text-2xl font-bold text-white">{(track.streams || 0).toLocaleString()}</p>
                        <p className="text-xs text-gray-400">Total Streams</p>
                      </div>
                      <div className="text-center p-4 rounded-xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 border border-purple-500/30">
                        <TrendingUp className="w-8 h-8 text-purple-400 mx-auto mb-2" />
                        <p className="text-2xl font-bold text-white">
                          ₹{track.streams ? ((track.earnings || 0) / track.streams * 1000).toFixed(3) : '0.000'}
                        </p>
                        <p className="text-xs text-gray-400">Per 1000 Streams</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
              
              {/* Admin Tab */}
              <TabsContent value="admin" className="mt-0 space-y-4 animate-fadeIn">
                <div className="grid md:grid-cols-2 gap-4">
                  {/* Admin Info */}
                  <Card className="bg-gradient-to-br from-white/5 to-white/[0.02] border-white/10">
                    <CardHeader className="pb-2">
                      <SectionHeader icon={Shield} title="Admin Information" gradient="from-indigo-500 to-violet-600" />
                    </CardHeader>
                    <CardContent className="space-y-1">
                      <DetailRow icon={User} label="Created By (User ID)" value={track._created_by} />
                      <DetailRow icon={Calendar} label="Created At" value={formatDate(track._created_at)} />
                      <DetailRow icon={Clock} label="Last Updated" value={formatDate(track._updated_at)} />
                      <DetailRow icon={Hash} label="Row ID" value={track._row_id} />
                    </CardContent>
                  </Card>
                  
                  {/* Email Status */}
                  <Card className="bg-gradient-to-br from-white/5 to-white/[0.02] border-white/10">
                    <CardHeader className="pb-2">
                      <SectionHeader icon={Mail} title="Email Status" gradient="from-rose-500 to-red-600" />
                    </CardHeader>
                    <CardContent className="space-y-1">
                      <DetailRow 
                        icon={Mail} 
                        label="Email Status" 
                        value={track.email_status} 
                        badge 
                        badgeColor={
                          track.email_status === 'sent' ? 'bg-green-500/20 text-green-400' :
                          track.email_status === 'failed' ? 'bg-red-500/20 text-red-400' :
                          'bg-gray-500/20 text-gray-400'
                        }
                      />
                      <DetailRow icon={Tag} label="Email Type" value={track.email_type} />
                      <DetailRow icon={Calendar} label="Email Sent At" value={track.email_sent_at} />
                    </CardContent>
                  </Card>
                </div>
                
                {/* Admin Message & Rejection */}
                {(track.admin_message || track.rejection_reason) && (
                  <Card className="bg-gradient-to-br from-red-500/10 to-orange-500/10 border-red-500/30">
                    <CardHeader className="pb-2">
                      <SectionHeader icon={AlertTriangle} title="Admin Messages" gradient="from-red-500 to-orange-600" />
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {track.rejection_reason && (
                        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20">
                          <p className="text-xs text-red-400 mb-2 font-semibold">Rejection Reason:</p>
                          <p className="text-sm text-gray-300 whitespace-pre-wrap">{track.rejection_reason}</p>
                        </div>
                      )}
                      {track.admin_message && (
                        <div className="p-4 rounded-xl bg-orange-500/10 border border-orange-500/20">
                          <p className="text-xs text-orange-400 mb-2 font-semibold">Admin Message:</p>
                          <p className="text-sm text-gray-300 whitespace-pre-wrap">{track.admin_message}</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )}
              </TabsContent>
            </ScrollArea>
          </Tabs>
          
          {/* Footer */}
          <div className="p-4 border-t border-purple-500/20 flex justify-between items-center">
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <BadgeCheck className="w-4 h-4 text-purple-400" />
              <span>Upload Details Viewer • Royal Banjara Studio</span>
            </div>
            <Button 
              onClick={onClose}
              className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 shadow-lg shadow-purple-500/30"
            >
              <X className="w-4 h-4 mr-2" />
              Close
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
