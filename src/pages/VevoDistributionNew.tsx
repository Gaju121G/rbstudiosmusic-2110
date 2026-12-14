// @ts-nocheck
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useToast } from '@/hooks/use-toast';
import db from '@/lib/shared/kliv-database.js';
import auth from '@/lib/shared/kliv-auth.js';
import {
  Youtube, Play, CheckCircle, Clock, XCircle, AlertCircle, Loader,
  Sparkles, Eye, RefreshCw, ExternalLink, Upload, ChevronRight,
  Crown, Award, Globe, TrendingUp, Send, Zap, Film, User,
  Video, FileText, Calendar, DollarSign, Music, Users, Image
} from 'lucide-react';

interface VevoRequest {
  _row_id: number;
  user_id: string;
  artist_name: string;
  channel_name?: string;
  channel_url?: string;
  track_id?: number;
  track_title?: string;
  video_url?: string;
  thumbnail_url?: string;
  status: string;
  rejection_reason?: string;
  admin_notes?: string;
  submitted_at?: string;
  reviewed_at?: string;
  approved_at?: string;
  _created_at?: string;
}

interface UserProfile {
  display_name?: string;
  label_name?: string;
  account_type?: string;
}

interface Track {
  _row_id: number;
  title: string;
  status: string;
  cover_art?: string;
  _created_by?: string;
}

interface AuthUser {
  uuid: string;
  userUuid?: string;
  email?: string;
}
const VevoDistribution = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [vevoRequests, setVevoRequests] = useState<VevoRequest[]>([]);
  const [tracks, setTracks] = useState<Track[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  
  // Form states
  const [showApplicationDialog, setShowApplicationDialog] = useState(false);
  const [artistName, setArtistName] = useState('');
  const [channelName, setChannelName] = useState('');
  const [channelUrl, setChannelUrl] = useState('');
  const [selectedTrackId, setSelectedTrackId] = useState<number | null>(null);
  const [videoUrl, setVideoUrl] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [description, setDescription] = useState('');
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  useEffect(() => {
    const init = async () => {
      const currentUser = await auth.getUser();
      if (!currentUser) {
        navigate('/login');
        return;
      }
      setUser(currentUser);
      
      try {
        // Get user profile
        const profiles = await db.query('user_profiles', { user_id: `eq.${currentUser.userUuid || currentUser.uuid}` });
        if (profiles && profiles.length > 0) {
          setUserProfile(profiles[0]);
          setArtistName(profiles[0].display_name || profiles[0].label_name || '');
        }
        
        // Get user's Vevo requests
        const vevoData = await db.query('vevo_distributions', { 
          user_id: `eq.${currentUser.userUuid || currentUser.uuid}`,
          order: '_created_at.desc'
        });
        setVevoRequests(vevoData || []);
        
        // Get user's tracks
        const tracksData = await db.query('tracks', { 
          _created_by: `eq.${currentUser.userUuid || currentUser.uuid}`,
          order: '_created_at.desc'
        });
        setTracks(tracksData || []);
      } catch (error) {
        console.error('Error loading data:', error);
      } finally {
        setLoading(false);
      }
    };
    init();
  }, [navigate]);

  const handleSubmitApplication = async () => {
    if (!artistName.trim() || !channelName.trim() || !videoUrl.trim() || !agreedToTerms) {
      toast({ title: 'Please fill all required fields', variant: 'destructive' });
      return;
    }
    
    setSubmitting(true);
    try {
      const vevoData = {
        // user_id is set automatically by edge function
        artist_name: artistName.trim(),
        channel_name: channelName.trim(),
        channel_url: channelUrl.trim() || null,
        track_id: selectedTrackId || null,
        video_url: videoUrl.trim(),
        thumbnail_url: thumbnailUrl.trim() || null,
        status: 'pending',
        submitted_at: new Date().toISOString()
      };
      
      console.log('Submitting VEVO application:', vevoData);
      
      // Direct database insert — user_id current session se
      const uid = user?.userUuid || user?.uuid;
      const inserted = (await db.insert('vevo_distributions', { ...vevoData, user_id: uid })) as { _row_id?: number };
      
      toast({ 
        title: '✅ Application Submitted!', 
        description: 'Your VEVO application has been submitted for review. ID: ' + (inserted?._row_id || 'success') 
      });
      
      setShowApplicationDialog(false);
      setChannelName('');
      setChannelUrl('');
      setVideoUrl('');
      setThumbnailUrl('');
      setDescription('');
      setSelectedTrackId(null);
      setAgreedToTerms(false);
      
      // Refresh Vevo requests
      const refreshVevoData = await db.query('vevo_distributions', { 
        user_id: `eq.${user.userUuid || user.uuid}`,
        order: '_created_at.desc'
      });
      setVevoRequests(refreshVevoData || []);
    } catch (error) {
      console.error('Error submitting application:', error);
      toast({ title: 'Error: ' + ((error as Error).message || 'Unknown error'), variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  };

  const currentRequest = vevoRequests[0];

  const getStatusBadge = (status?: string) => {
    switch (status) {
      case 'approved':
        return <Badge className="bg-green-500/20 text-green-400 border-green-500/30"><CheckCircle className="w-3 h-3 mr-1" />Approved</Badge>;
      case 'rejected':
        return <Badge className="bg-red-500/20 text-red-400 border-red-500/30"><XCircle className="w-3 h-3 mr-1" />Rejected</Badge>;
      case 'under_review':
        return <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30"><Eye className="w-3 h-3 mr-1" />Under Review</Badge>;
      case 'live':
        return <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30"><Play className="w-3 h-3 mr-1" />Live on VEVO</Badge>;
      case 'pending':
      default:
        return <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30"><Clock className="w-3 h-3 mr-1" />Pending</Badge>;
    }
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-IN', { 
      day: '2-digit', 
      month: 'short', 
      year: 'numeric' 
    });
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center py-20">
          <Loader className="w-8 h-8 text-purple-400 animate-spin" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fadeIn">
        {/* Header - Mobile Optimized */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-gradient-to-br from-red-500 to-red-700 flex items-center justify-center shadow-lg shadow-red-500/30">
              <Youtube className="w-6 sm:w-7 h-6 sm:h-7 text-white" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-white">VEVO Distribution</h1>
              <p className="text-gray-400 text-sm sm:text-base mt-1">Official artist channel on YouTube VEVO</p>
            </div>
          </div>
          <div className="flex gap-2 w-full sm:w-auto">
            {currentRequest && currentRequest.channel_url && (
              <Button 
                variant="outline" 
                className="flex-1 sm:flex-none border-red-500/30 text-red-400"
                onClick={() => window.open(currentRequest.channel_url, '_blank')}
              >
                <ExternalLink className="w-4 h-4 mr-2" />
                <span className="hidden sm:inline">View Channel</span>
                <span className="sm:hidden">View</span>
              </Button>
            )}
            <Button 
              className="flex-1 sm:flex-none bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700"
              onClick={() => setShowApplicationDialog(true)}
            >
              <Upload className="w-4 h-4 mr-2" />
              {currentRequest ? 'New Request' : 'Apply Now'}
            </Button>
          </div>
        </div>

        {/* Current Application Status */}
        {currentRequest ? (
          <Card className={`glass-morphism border ${
            currentRequest.status === 'live' ? 'border-emerald-500/30 bg-emerald-500/10' :
            currentRequest.status === 'approved' ? 'border-green-500/30 bg-green-500/10' :
            currentRequest.status === 'under_review' ? 'border-blue-500/30 bg-blue-500/10' :
            currentRequest.status === 'rejected' ? 'border-red-500/30 bg-red-500/10' :
            'border-yellow-500/30 bg-yellow-500/10'
          }`}>
            <div className="h-1 bg-gradient-to-r from-red-500 to-pink-500" />
            <CardContent className="p-4 sm:p-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                <div className={`w-12 h-12 sm:w-14 sm:h-14 rounded-xl flex items-center justify-center flex-shrink-0 ${
                  currentRequest.status === 'live' ? 'bg-emerald-500/20' :
                  currentRequest.status === 'approved' ? 'bg-green-500/20' :
                  currentRequest.status === 'under_review' ? 'bg-blue-500/20' :
                  currentRequest.status === 'rejected' ? 'bg-red-500/20' :
                  'bg-yellow-500/20'
                }`}>
                  {currentRequest.status === 'live' ? <Play className="w-6 h-6 sm:w-7 sm:h-7 text-emerald-400" /> :
                   currentRequest.status === 'approved' ? <CheckCircle className="w-6 h-6 sm:w-7 sm:h-7 text-green-400" /> :
                   currentRequest.status === 'under_review' ? <Eye className="w-6 h-6 sm:w-7 sm:h-7 text-blue-400" /> :
                   currentRequest.status === 'rejected' ? <XCircle className="w-6 h-6 sm:w-7 sm:h-7 text-red-400" /> :
                   <Clock className="w-6 h-6 sm:w-7 sm:h-7 text-yellow-400 animate-pulse" />}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <h3 className="text-lg sm:text-xl font-bold text-white">
                      {currentRequest.status === 'live' ? 'VEVO Channel is Live!' :
                       currentRequest.status === 'approved' ? 'VEVO Channel Approved!' :
                       currentRequest.status === 'under_review' ? 'VEVO Application Under Review' :
                       currentRequest.status === 'rejected' ? 'VEVO Application Rejected' :
                       'VEVO Application Pending'}
                    </h3>
                    {getStatusBadge(currentRequest.status)}
                  </div>
                  <p className="text-gray-300 text-sm sm:text-base">
                    {currentRequest.status === 'live' ? `Your VEVO channel "${currentRequest.channel_name}" is live and receiving views!` :
                     currentRequest.status === 'approved' ? `Your VEVO channel "${currentRequest.channel_name}" has been approved! Setup is pending.` :
                     currentRequest.status === 'under_review' ? `Your VEVO channel application for "${currentRequest.channel_name}" is under review.` :
                     currentRequest.status === 'rejected' ? `Your VEVO application was rejected.` :
                     `Your VEVO channel application for "${currentRequest.channel_name}" is pending review.`}
                  </p>
                  {currentRequest.rejection_reason && (
                    <p className="text-red-400 text-sm mt-2">Reason: {currentRequest.rejection_reason}</p>
                  )}
                </div>
              </div>
              
              {/* Request Details */}
              <div className="mt-4 sm:mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div className="p-3 sm:p-4 bg-white/5 rounded-xl">
                  <p className="text-xs text-gray-400 mb-1">Artist Name</p>
                  <p className="text-white font-semibold">{currentRequest.artist_name}</p>
                </div>
                <div className="p-3 sm:p-4 bg-white/5 rounded-xl">
                  <p className="text-xs text-gray-400 mb-1">Channel Name</p>
                  <p className="text-white font-semibold">{currentRequest.channel_name}</p>
                </div>
                <div className="p-3 sm:p-4 bg-white/5 rounded-xl">
                  <p className="text-xs text-gray-400 mb-1">Submitted</p>
                  <p className="text-white font-semibold">{formatDate(currentRequest.submitted_at)}</p>
                </div>
                {currentRequest.reviewed_at && (
                  <div className="p-3 sm:p-4 bg-white/5 rounded-xl">
                    <p className="text-xs text-gray-400 mb-1">Last Updated</p>
                    <p className="text-white font-semibold">{formatDate(currentRequest.reviewed_at)}</p>
                  </div>
                )}
              </div>

              {/* View Video Button */}
              {currentRequest.video_url && (
                <div className="mt-4">
                  <Button 
                    variant="outline" 
                    className="w-full sm:w-auto border-blue-500/30 text-blue-400"
                    onClick={() => window.open(currentRequest.video_url, '_blank')}
                  >
                    <Play className="w-4 h-4 mr-2" />
                    View Submitted Video
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        ) : (
          /* No Application - Show Apply Banner */
          <Card className="glass-morphism border-gradient-to-r from-red-500/20 to-pink-500/20 border border-red-500/30">
            <CardContent className="p-6 sm:p-8 text-center">
              <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-red-500/20 to-pink-500/20 flex items-center justify-center">
                <Youtube className="w-8 h-8 sm:w-10 sm:h-10 text-red-400" />
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-white mb-2">Get Your VEVO Channel</h3>
              <p className="text-gray-400 mb-6 text-sm sm:text-base max-w-2xl mx-auto px-2">
                Apply for an official VEVO channel on YouTube. VEVO channels offer premium placement, 
                better monetization, and professional branding for your music videos.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Button 
                  size="lg"
                  onClick={() => setShowApplicationDialog(true)}
                  className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700"
                >
                  <Upload className="w-5 h-5 mr-2" />
                  Apply for VEVO Channel
                </Button>
                <Button 
                  size="lg"
                  variant="outline"
                  className="border-white/20"
                  onClick={() => window.open('https://www.vevo.com', '_blank')}
                >
                  <ExternalLink className="w-4 h-4 mr-2" />
                  Learn More About VEVO
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Features Grid - Mobile Optimized */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { title: 'Music Videos', desc: 'Upload & distribute official music videos', icon: Video, color: 'from-red-500 to-pink-600' },
            { title: 'Lyric Videos', desc: 'Create lyric videos for your songs', icon: FileText, color: 'from-blue-500 to-cyan-600' },
            { title: 'Premieres', desc: 'Schedule video premieres with fans', icon: Calendar, color: 'from-purple-500 to-violet-600' },
            { title: 'Analytics', desc: 'Track video performance & insights', icon: TrendingUp, color: 'from-green-500 to-emerald-600' },
            { title: 'Monetization', desc: 'Earn revenue from video views', icon: DollarSign, color: 'from-yellow-500 to-orange-600' },
            { title: 'Global Reach', desc: 'Reach audiences worldwide', icon: Globe, color: 'from-cyan-500 to-blue-600' }
          ].map((feature, idx) => {
            const Icon = feature.icon;
            return (
              <Card key={idx} className="glass-morphism border-white/10 hover:border-white/30 transition-all cursor-pointer group">
                <CardContent className="p-4 sm:p-5">
                  <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg mb-3`}>
                    <Icon className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                  </div>
                  <p className="text-white font-semibold text-sm sm:text-base">{feature.title}</p>
                  <p className="text-xs sm:text-sm text-gray-400 mt-1">{feature.desc}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* My Tracks Section */}
        {tracks.length > 0 && (
          <Card className="glass-morphism border-white/10">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Music className="w-5 h-5 text-purple-400" />
                Your Tracks
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {tracks.slice(0, 6).map((track) => (
                  <div key={track._row_id} className="flex items-center gap-3 p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-all">
                    {track.cover_art ? (
                      <img src={track.cover_art + '?w=48'} alt="" className="w-12 h-12 rounded-lg object-cover" style={{ width: '48px' }} />
                    ) : (
                      <div className="w-12 h-12 rounded-lg bg-purple-500/30 flex items-center justify-center flex-shrink-0">
                        <Music className="w-5 h-5 text-purple-400" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-white font-medium text-sm truncate">{track.title}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge className={`text-[10px] ${
                          track.status === 'live' || track.status === 'approved' ? 'bg-green-500/20 text-green-400' :
                          track.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400' :
                          'bg-red-500/20 text-red-400'
                        }`}>
                          {track.status}
                        </Badge>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Application History */}
        {vevoRequests.length > 1 && (
          <Card className="glass-morphism border-white/10">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Film className="w-5 h-5 text-red-400" />
                Application History
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {vevoRequests.slice(1).map((request) => (
                  <div key={request._row_id} className="p-4 rounded-xl bg-white/5 border border-white/10">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-red-500/20 flex items-center justify-center">
                          <Youtube className="w-5 h-5 text-red-400" />
                        </div>
                        <div>
                          <p className="text-white font-medium">{request.artist_name}</p>
                          <p className="text-sm text-gray-400">{request.channel_name}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {getStatusBadge(request.status)}
                        <p className="text-xs text-gray-500 hidden sm:block">{formatDate(request.submitted_at)}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* VEVO Requirements Info */}
        <Card className="glass-morphism border-blue-500/20 bg-blue-500/5">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <Award className="w-5 h-5 text-blue-400" />
              VEVO Requirements
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                <p className="text-gray-300">Original music content with proper rights</p>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                <p className="text-gray-300">High-quality music videos (1080p or higher)</p>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                <p className="text-gray-300">Professional artist branding</p>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                <p className="text-gray-300">Active YouTube channel presence</p>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                <p className="text-gray-300">Minimum 3 released tracks</p>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                <p className="text-gray-300">Verified artist profile</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Application Dialog - Mobile Optimized */}
      <Dialog open={showApplicationDialog} onOpenChange={setShowApplicationDialog}>
        <DialogContent className="bg-gradient-to-br from-slate-900 via-red-900/10 to-slate-900 border-red-500/30 max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-red-500 to-red-600 flex items-center justify-center">
                <Youtube className="w-6 h-6 text-white" />
              </div>
              <div>
                Apply for VEVO Channel
                <p className="text-sm text-gray-400 font-normal mt-1">Submit your application for official VEVO distribution</p>
              </div>
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 mt-4">
            {/* Artist Name */}
            <div>
              <Label className="text-white">Artist/Label Name *</Label>
              <Input
                value={artistName}
                onChange={(e) => setArtistName(e.target.value)}
                placeholder="Enter your artist or label name"
                className="mt-2 bg-white/5 border-white/20"
              />
            </div>

            {/* Channel Name */}
            <div>
              <Label className="text-white">VEVO Channel Name *</Label>
              <Input
                value={channelName}
                onChange={(e) => setChannelName(e.target.value)}
                placeholder="e.g., Official Artist Name VEVO"
                className="mt-2 bg-white/5 border-white/20"
              />
            </div>

            {/* Existing Channel URL */}
            <div>
              <Label className="text-white">Existing YouTube Channel URL (Optional)</Label>
              <Input
                value={channelUrl}
                onChange={(e) => setChannelUrl(e.target.value)}
                placeholder="https://www.youtube.com/@yourchannel"
                className="mt-2 bg-white/5 border-white/20"
              />
            </div>

            {/* Select Track */}
            {tracks.length > 0 && (
              <div>
                <Label className="text-white">Select Featured Track (Optional)</Label>
                <Select value={selectedTrackId?.toString() || ''} onValueChange={(v) => setSelectedTrackId(v ? parseInt(v) : null)}>
                  <SelectTrigger className="mt-2 bg-white/5 border-white/20">
                    <SelectValue placeholder="Select a track" />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-900 border-white/20 max-h-60">
                    {tracks.map((track) => (
                      <SelectItem key={track._row_id} value={track._row_id.toString()} className="text-white">
                        {track.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Video URL */}
            <div>
              <Label className="text-white">Music Video URL *</Label>
              <Input
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=..."
                className="mt-2 bg-white/5 border-white/20"
              />
              <p className="text-xs text-gray-400 mt-1">Link to your best music video</p>
            </div>

            {/* Thumbnail URL */}
            <div>
              <Label className="text-white">Thumbnail Image URL (Optional)</Label>
              <Input
                value={thumbnailUrl}
                onChange={(e) => setThumbnailUrl(e.target.value)}
                placeholder="https://example.com/thumbnail.jpg"
                className="mt-2 bg-white/5 border-white/20"
              />
            </div>

            {/* Description */}
            <div>
              <Label className="text-white">Additional Information (Optional)</Label>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Tell us about your music, achievements, or goals..."
                className="mt-2 bg-white/5 border-white/20 min-h-24"
              />
            </div>

            {/* Terms Agreement */}
            <div className="flex items-start gap-3 p-4 rounded-lg bg-white/5">
              <input
                type="checkbox"
                id="vevo-terms"
                checked={agreedToTerms}
                onChange={(e) => setAgreedToTerms(e.target.checked)}
                className="mt-1"
              />
              <label htmlFor="vevo-terms" className="text-sm text-gray-300 cursor-pointer">
                I confirm that I own or have the necessary rights to all content submitted. 
                I understand that VEVO applications are reviewed manually and approval is not guaranteed.
              </label>
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-4 border-t border-white/10">
              <Button 
                variant="outline" 
                onClick={() => setShowApplicationDialog(false)}
                className="flex-1 sm:flex-none border-white/20"
              >
                Cancel
              </Button>
              <Button
                onClick={handleSubmitApplication}
                disabled={submitting || !artistName.trim() || !channelName.trim() || !videoUrl.trim() || !agreedToTerms}
                className="flex-1 sm:flex-none bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700"
              >
                {submitting ? <Loader className="w-4 h-4 mr-2 animate-spin" /> : <Send className="w-4 h-4 mr-2" />}
                Submit Application
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
};

export default VevoDistribution;
