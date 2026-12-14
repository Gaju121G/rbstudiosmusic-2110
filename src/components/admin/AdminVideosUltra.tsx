// @ts-nocheck
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Label } from '@/components/ui/label';
import { 
  Video, Play, Download, Image, Eye, Check, X, Clock, Search, 
  Filter, RefreshCw, Loader, Calendar, User, Music, Globe,
  Sparkles, Film, Youtube, Tv, FileVideo, ExternalLink, Trash2,
  CheckCircle, XCircle, AlertCircle, Star, Zap, BarChart3,
  TrendingUp, Heart, Share2, MessageSquare, PlayCircle, Pause
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import db from '@/lib/shared/kliv-database.js';

interface VideoDistribution {
  _row_id: number;
  title?: string;
  artist?: string;
  description?: string;
  genre?: string;
  language?: string;
  video_url?: string;
  thumbnail_url?: string;
  platforms?: string;
  release_date?: string;
  status?: string;
  rejection_reason?: string;
  _created_by?: string;
  _created_at?: number;
}

interface UserProfile {
  _row_id: number;
  user_id: string;
  display_name?: string;
  label_name?: string;
  email?: string;
}

export default function AdminVideosUltra() {
  const { toast } = useToast();
  const [videos, setVideos] = useState<VideoDistribution[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  
  // Dialogs
  const [selectedVideo, setSelectedVideo] = useState<VideoDistribution | null>(null);
  const [showDetailDialog, setShowDetailDialog] = useState(false);
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [showVideoPlayer, setShowVideoPlayer] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [videosData, usersData] = await Promise.all([
        db.query('video_distributions', { order: '_created_at.desc' }),
        db.query('user_profiles', {})
      ]);
      setVideos(videosData || []);
      setUsers(usersData || []);
    } catch (error) {
      console.log('Error fetching videos:', error);
    }
    setLoading(false);
  };

  const getUserName = (userId?: string) => {
    if (!userId) return 'Unknown';
    const user = users.find(u => u.user_id === userId);
    return user?.display_name || user?.label_name || user?.email || 'Unknown';
  };

  const formatDate = (timestamp?: number | string) => {
    if (!timestamp) return 'N/A';
    const date = typeof timestamp === 'number' ? new Date(timestamp * 1000) : new Date(timestamp);
    return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  const handleApprove = async (video: VideoDistribution) => {
    setProcessing(video._row_id);
    try {
      await db.update('video_distributions', { _row_id: `eq.${video._row_id}` }, { status: 'approved' });
      
      // Send notification
      await db.insert('admin_notifications', {
        user_id: video._created_by,
        title: '🎬 Video Approved!',
        message: `Your video "${video.title}" has been approved for distribution!`,
        type: 'success',
        priority: 'normal'
      });

      toast({ title: '✅ Video Approved!', description: `"${video.title}" is now approved.` });
      
      // Update the selected video state immediately to hide buttons
      if (selectedVideo && selectedVideo._row_id === video._row_id) {
        setSelectedVideo({ ...selectedVideo, status: 'approved' });
      }
      
      // Update videos list without refetching
      setVideos(prev => prev.map(v => 
        v._row_id === video._row_id ? { ...v, status: 'approved' } : v
      ));
      
    } catch (error) {
      toast({ title: 'Error', variant: 'destructive' });
    }
    setProcessing(null);
  };

  const handleReject = async () => {
    if (!selectedVideo || !rejectionReason.trim()) {
      toast({ title: 'Please provide rejection reason', variant: 'destructive' });
      return;
    }
    setProcessing(selectedVideo._row_id);
    try {
      await db.update('video_distributions', { _row_id: `eq.${selectedVideo._row_id}` }, { 
        status: 'rejected',
        rejection_reason: rejectionReason
      });
      
      // Send notification
      await db.insert('admin_notifications', {
        user_id: selectedVideo._created_by,
        title: '❌ Video Rejected',
        message: `Your video "${selectedVideo.title}" was rejected. Reason: ${rejectionReason}`,
        type: 'error',
        priority: 'high'
      });

      toast({ title: 'Video Rejected', variant: 'destructive' });
      
      // Update the selected video state immediately
      setSelectedVideo({ ...selectedVideo, status: 'rejected', rejection_reason: rejectionReason });
      
      // Update videos list without refetching
      setVideos(prev => prev.map(v => 
        v._row_id === selectedVideo._row_id ? { ...v, status: 'rejected', rejection_reason: rejectionReason } : v
      ));
      
      setShowRejectDialog(false);
      setShowDetailDialog(false);
      setRejectionReason('');
    } catch (error) {
      toast({ title: 'Error', variant: 'destructive' });
    }
    setProcessing(null);
  };

  const handleDownloadPoster = (video: VideoDistribution) => {
    if (video.thumbnail_url) {
      const link = document.createElement('a');
      link.href = video.thumbnail_url;
      link.download = `${video.title?.replace(/[^a-z0-9]/gi, '_') || 'poster'}_poster.jpg`;
      link.target = '_blank';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast({ title: '📥 Downloading Poster...' });
    }
  };

  const handleDownloadVideo = (video: VideoDistribution) => {
    if (video.video_url) {
      const link = document.createElement('a');
      link.href = video.video_url;
      link.download = `${video.title?.replace(/[^a-z0-9]/gi, '_') || 'video'}.mp4`;
      link.target = '_blank';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast({ title: '📥 Downloading Video...' });
    }
  };

  const filteredVideos = videos.filter(video => {
    const matchesSearch = (video.title || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (video.artist || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || video.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const stats = {
    total: videos.length,
    pending: videos.filter(v => v.status === 'pending').length,
    approved: videos.filter(v => v.status === 'approved').length,
    rejected: videos.filter(v => v.status === 'rejected').length
  };

  const getStatusBadge = (status?: string) => {
    switch (status) {
      case 'approved':
        return <Badge className="bg-green-500/20 text-green-400 border-green-500/30"><CheckCircle className="w-3 h-3 mr-1" />Approved</Badge>;
      case 'rejected':
        return <Badge className="bg-red-500/20 text-red-400 border-red-500/30"><XCircle className="w-3 h-3 mr-1" />Rejected</Badge>;
      default:
        return <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30 animate-pulse"><Clock className="w-3 h-3 mr-1" />Pending</Badge>;
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-red-500 via-pink-500 to-purple-600 flex items-center justify-center shadow-lg shadow-red-500/30 animate-pulse">
            <Video className="w-7 h-7 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              Video Distribution
              <Sparkles className="w-5 h-5 text-yellow-400" />
            </h2>
            <p className="text-gray-400 text-sm">Manage music video distributions</p>
          </div>
        </div>
        <Button onClick={fetchData} variant="outline" className="border-white/20">
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border-blue-500/30 hover:scale-105 transition-all cursor-pointer" onClick={() => setStatusFilter('all')}>
          <CardContent className="p-4 text-center">
            <Video className="w-8 h-8 text-blue-400 mx-auto mb-2" />
            <p className="text-3xl font-bold text-white">{stats.total}</p>
            <p className="text-gray-400 text-sm">Total Videos</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-yellow-500/20 to-orange-500/20 border-yellow-500/30 hover:scale-105 transition-all cursor-pointer animate-pulse" onClick={() => setStatusFilter('pending')}>
          <CardContent className="p-4 text-center">
            <Clock className="w-8 h-8 text-yellow-400 mx-auto mb-2" />
            <p className="text-3xl font-bold text-white">{stats.pending}</p>
            <p className="text-gray-400 text-sm">Pending Review</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 border-green-500/30 hover:scale-105 transition-all cursor-pointer" onClick={() => setStatusFilter('approved')}>
          <CardContent className="p-4 text-center">
            <CheckCircle className="w-8 h-8 text-green-400 mx-auto mb-2" />
            <p className="text-3xl font-bold text-white">{stats.approved}</p>
            <p className="text-gray-400 text-sm">Approved</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-red-500/20 to-rose-500/20 border-red-500/30 hover:scale-105 transition-all cursor-pointer" onClick={() => setStatusFilter('rejected')}>
          <CardContent className="p-4 text-center">
            <XCircle className="w-8 h-8 text-red-400 mx-auto mb-2" />
            <p className="text-3xl font-bold text-white">{stats.rejected}</p>
            <p className="text-gray-400 text-sm">Rejected</p>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filter */}
      <Card className="glass-morphism border-white/10">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <Input
                placeholder="Search videos by title or artist..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-white/5 border-white/10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-48 bg-white/5 border-white/10">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent className="bg-slate-900 border-white/10">
                <SelectItem value="all">📹 All Videos</SelectItem>
                <SelectItem value="pending">⏳ Pending</SelectItem>
                <SelectItem value="approved">✅ Approved</SelectItem>
                <SelectItem value="rejected">❌ Rejected</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Videos Grid */}
      <div className="space-y-4">
        {loading ? (
          <Card className="glass-morphism">
            <CardContent className="p-12 text-center">
              <Loader className="w-10 h-10 text-red-400 mx-auto animate-spin" />
              <p className="text-gray-400 mt-4">Loading videos...</p>
            </CardContent>
          </Card>
        ) : filteredVideos.length === 0 ? (
          <Card className="glass-morphism">
            <CardContent className="p-12 text-center">
              <Video className="w-16 h-16 text-gray-500 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">No Videos Found</h3>
              <p className="text-gray-400">No videos match your search criteria</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filteredVideos.map((video, index) => (
              <Card 
                key={video._row_id}
                className={`glass-morphism border-white/10 hover:border-purple-500/50 transition-all overflow-hidden group animate-slideIn ${
                  video.status === 'pending' ? 'ring-2 ring-yellow-500/30' : ''
                }`}
                style={{ animationDelay: `${index * 50}ms` }}
              >
                {/* Video Thumbnail */}
                <div className="relative aspect-video bg-gradient-to-br from-purple-500/20 to-pink-500/20 overflow-hidden">
                  {video.thumbnail_url ? (
                    <img 
                      src={video.thumbnail_url}
                      alt={video.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      style={{ width: '100%' }}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Film className="w-16 h-16 text-gray-600" />
                    </div>
                  )}
                  
                  {/* Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                  
                  {/* Status Badge */}
                  <div className="absolute top-3 left-3">
                    {getStatusBadge(video.status)}
                  </div>
                  
                  {/* Play Button */}
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button 
                      size="lg"
                      className="rounded-full bg-white/20 backdrop-blur-sm hover:bg-white/30 border border-white/30"
                      onClick={() => { setSelectedVideo(video); setShowVideoPlayer(true); }}
                    >
                      <PlayCircle className="w-8 h-8 text-white" />
                    </Button>
                  </div>

                  {/* Quick Actions */}
                  <div className="absolute bottom-3 right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button 
                      size="sm"
                      className="bg-blue-500/80 hover:bg-blue-600 text-white"
                      onClick={() => handleDownloadPoster(video)}
                    >
                      <Image className="w-4 h-4" />
                    </Button>
                    <Button 
                      size="sm"
                      className="bg-purple-500/80 hover:bg-purple-600 text-white"
                      onClick={() => handleDownloadVideo(video)}
                    >
                      <Download className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                <CardContent className="p-4">
                  {/* Title */}
                  <h3 className="font-bold text-white text-lg truncate mb-1">
                    {video.title || 'Untitled Video'}
                  </h3>
                  
                  {/* Artist */}
                  <p className="text-sm text-gray-400 flex items-center gap-1 mb-3">
                    <User className="w-3 h-3" />
                    {video.artist || getUserName(video._created_by)}
                  </p>

                  {/* Info Badges */}
                  <div className="flex flex-wrap gap-2 mb-4">
                    {video.genre && (
                      <Badge variant="outline" className="border-purple-500/30 text-purple-400 text-xs">
                        <Music className="w-3 h-3 mr-1" />
                        {video.genre}
                      </Badge>
                    )}
                    {video.language && (
                      <Badge variant="outline" className="border-blue-500/30 text-blue-400 text-xs">
                        <Globe className="w-3 h-3 mr-1" />
                        {video.language}
                      </Badge>
                    )}
                    {video.release_date && (
                      <Badge variant="outline" className="border-green-500/30 text-green-400 text-xs">
                        <Calendar className="w-3 h-3 mr-1" />
                        {formatDate(video.release_date)}
                      </Badge>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-2">
                    <Button 
                      size="sm"
                      className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                      onClick={() => { setSelectedVideo(video); setShowDetailDialog(true); }}
                    >
                      <Eye className="w-4 h-4 mr-1" />
                      View
                    </Button>
                    {video.status === 'pending' && (
                      <>
                        <Button 
                          size="sm"
                          className="bg-green-600 hover:bg-green-700"
                          onClick={() => handleApprove(video)}
                          disabled={processing === video._row_id}
                          title="Approve Video"
                        >
                          {processing === video._row_id ? <Loader className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                        </Button>
                        <Button 
                          size="sm"
                          variant="destructive"
                          onClick={() => { setSelectedVideo(video); setShowRejectDialog(true); }}
                          title="Reject Video"
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </>
                    )}
                    {video.status === 'approved' && (
                      <Badge className="bg-green-500/20 text-green-400 border-green-500/30 px-3 flex items-center gap-1">
                        <CheckCircle className="w-3 h-3" /> Live
                      </Badge>
                    )}
                    {video.status === 'rejected' && (
                      <Button 
                        size="sm"
                        className="bg-yellow-600 hover:bg-yellow-700"
                        onClick={() => handleApprove(video)}
                        disabled={processing === video._row_id}
                        title="Re-approve Video"
                      >
                        {processing === video._row_id ? <Loader className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Video Detail Dialog */}
      <Dialog open={showDetailDialog} onOpenChange={setShowDetailDialog}>
        <DialogContent className="bg-gradient-to-br from-slate-900 via-purple-900/20 to-slate-900 border-purple-500/30 max-w-4xl max-h-[90vh] overflow-hidden">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-red-500 to-pink-600 flex items-center justify-center">
                <Video className="w-6 h-6 text-white" />
              </div>
              Video Details
              {selectedVideo && getStatusBadge(selectedVideo.status)}
            </DialogTitle>
          </DialogHeader>

          {selectedVideo && (
            <ScrollArea className="max-h-[calc(90vh-200px)] pr-4">
              <div className="space-y-6 mt-4">
                {/* Video Preview */}
                <div className="relative aspect-video rounded-xl overflow-hidden bg-black">
                  {selectedVideo.thumbnail_url ? (
                    <img 
                      src={selectedVideo.thumbnail_url}
                      alt={selectedVideo.title}
                      className="w-full h-full object-cover"
                      style={{ width: '100%' }}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-purple-500/20 to-pink-500/20">
                      <Film className="w-20 h-20 text-gray-600" />
                    </div>
                  )}
                  
                  {/* Play Button Overlay */}
                  {selectedVideo.video_url && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/30 hover:bg-black/50 transition-colors cursor-pointer" onClick={() => setShowVideoPlayer(true)}>
                      <div className="w-20 h-20 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center border-2 border-white/40 hover:scale-110 transition-transform">
                        <PlayCircle className="w-12 h-12 text-white ml-1" />
                      </div>
                    </div>
                  )}
                </div>

                {/* Download Buttons */}
                <div className="grid grid-cols-2 gap-3">
                  <Button 
                    className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700"
                    onClick={() => handleDownloadPoster(selectedVideo)}
                    disabled={!selectedVideo.thumbnail_url}
                  >
                    <Image className="w-5 h-5 mr-2" />
                    Download Poster
                  </Button>
                  <Button 
                    className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                    onClick={() => handleDownloadVideo(selectedVideo)}
                    disabled={!selectedVideo.video_url}
                  >
                    <Download className="w-5 h-5 mr-2" />
                    Download Video
                  </Button>
                </div>

                {/* Video Info */}
                <Card className="bg-white/5 border-white/10">
                  <CardContent className="p-4 space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-gray-400 text-xs mb-1">Title</p>
                        <p className="text-white font-semibold">{selectedVideo.title || 'Untitled'}</p>
                      </div>
                      <div>
                        <p className="text-gray-400 text-xs mb-1">Artist</p>
                        <p className="text-white font-semibold">{selectedVideo.artist || getUserName(selectedVideo._created_by)}</p>
                      </div>
                      <div>
                        <p className="text-gray-400 text-xs mb-1">Genre</p>
                        <Badge className="bg-purple-500/20 text-purple-400">{selectedVideo.genre || 'N/A'}</Badge>
                      </div>
                      <div>
                        <p className="text-gray-400 text-xs mb-1">Language</p>
                        <Badge className="bg-blue-500/20 text-blue-400">{selectedVideo.language || 'N/A'}</Badge>
                      </div>
                      <div>
                        <p className="text-gray-400 text-xs mb-1">Release Date</p>
                        <p className="text-white">{formatDate(selectedVideo.release_date)}</p>
                      </div>
                      <div>
                        <p className="text-gray-400 text-xs mb-1">Platforms</p>
                        <p className="text-white">{selectedVideo.platforms || 'All Platforms'}</p>
                      </div>
                      <div>
                        <p className="text-gray-400 text-xs mb-1">Submitted By</p>
                        <p className="text-white">{getUserName(selectedVideo._created_by)}</p>
                      </div>
                      <div>
                        <p className="text-gray-400 text-xs mb-1">Submitted On</p>
                        <p className="text-white">{formatDate(selectedVideo._created_at)}</p>
                      </div>
                    </div>

                    {selectedVideo.description && (
                      <div>
                        <p className="text-gray-400 text-xs mb-1">Description</p>
                        <p className="text-gray-300 text-sm bg-white/5 p-3 rounded-lg">{selectedVideo.description}</p>
                      </div>
                    )}

                    {selectedVideo.rejection_reason && (
                      <div className="p-3 bg-red-500/10 rounded-lg border border-red-500/30">
                        <p className="text-red-400 text-sm flex items-start gap-2">
                          <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                          <span><strong>Rejection Reason:</strong> {selectedVideo.rejection_reason}</span>
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Action Buttons */}
                <div className="flex gap-3">
                  {selectedVideo.status === 'pending' && (
                    <>
                      <Button
                        className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
                        onClick={() => handleApprove(selectedVideo)}
                        disabled={processing === selectedVideo._row_id}
                      >
                        {processing === selectedVideo._row_id ? <Loader className="w-4 h-4 animate-spin mr-2" /> : <Check className="w-4 h-4 mr-2" />}
                        Approve Video
                      </Button>
                      <Button
                        variant="destructive"
                        className="flex-1"
                        onClick={() => setShowRejectDialog(true)}
                      >
                        <X className="w-4 h-4 mr-2" />
                        Reject Video
                      </Button>
                    </>
                  )}
                  
                  {selectedVideo.status === 'approved' && (
                    <div className="flex-1 p-4 rounded-xl bg-green-500/20 border border-green-500/30 flex items-center justify-center gap-3">
                      <CheckCircle className="w-6 h-6 text-green-400" />
                      <span className="text-green-400 font-semibold">Video is Approved & Live</span>
                    </div>
                  )}
                  
                  {selectedVideo.status === 'rejected' && (
                    <Button
                      className="flex-1 bg-gradient-to-r from-yellow-600 to-orange-600 hover:from-yellow-700 hover:to-orange-700"
                      onClick={() => handleApprove(selectedVideo)}
                      disabled={processing === selectedVideo._row_id}
                    >
                      {processing === selectedVideo._row_id ? <Loader className="w-4 h-4 animate-spin mr-2" /> : <RefreshCw className="w-4 h-4 mr-2" />}
                      Re-Approve Video
                    </Button>
                  )}
                </div>
              </div>
            </ScrollArea>
          )}
        </DialogContent>
      </Dialog>

      {/* Reject Dialog */}
      <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <DialogContent className="bg-slate-900 border-red-500/30 max-w-md">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <XCircle className="w-5 h-5 text-red-400" />
              Reject Video
            </DialogTitle>
            <DialogDescription className="text-gray-400">
              Please provide a reason for rejecting this video. The artist will be notified.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 mt-4">
            <div className="p-3 bg-white/5 rounded-lg">
              <p className="text-white font-medium">{selectedVideo?.title}</p>
              <p className="text-gray-400 text-sm">{selectedVideo?.artist}</p>
            </div>
            
            <div>
              <Label className="text-gray-300">Rejection Reason *</Label>
              <Textarea
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Enter the reason for rejection..."
                className="bg-white/5 border-white/10 min-h-[120px] mt-1"
              />
            </div>
          </div>

          <DialogFooter className="mt-4">
            <Button variant="outline" onClick={() => setShowRejectDialog(false)} className="border-white/20">
              Cancel
            </Button>
            <Button 
              variant="destructive" 
              onClick={handleReject}
              disabled={!rejectionReason.trim() || processing !== null}
            >
              {processing !== null ? <Loader className="w-4 h-4 animate-spin mr-2" /> : <X className="w-4 h-4 mr-2" />}
              Reject Video
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Video Player Dialog */}
      <Dialog open={showVideoPlayer} onOpenChange={setShowVideoPlayer}>
        <DialogContent className="bg-black border-white/10 max-w-5xl p-0 overflow-hidden">
          <div className="relative aspect-video">
            {selectedVideo?.video_url ? (
              <video
                src={selectedVideo.video_url}
                controls
                autoPlay
                className="w-full h-full"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-800 to-gray-900">
                <p className="text-gray-400">Video not available</p>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn { animation: fadeIn 0.5s ease-out; }
        @keyframes slideIn {
          from { opacity: 0; transform: translateX(-10px); }
          to { opacity: 1; transform: translateX(0); }
        }
        .animate-slideIn { animation: slideIn 0.3s ease-out forwards; }
      `}</style>
    </div>
  );
}
