// @ts-nocheck
import { useParams, Link, useNavigate } from 'react-router-dom';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Music,
  ArrowLeft,
  Play,
  Calendar,
  DollarSign,
  TrendingUp,
  Share2,
  BarChart3,
  Download,
  Copy,
  Check,
  Ear,
  Users,
  Globe,
  Disc,
  Tag,
  Award,
  Clock,
  FileAudio,
  FileImage,
  Upload,
  Loader
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import db from '@/lib/shared/kliv-database.js';
import auth from '@/lib/shared/kliv-auth.js';

interface Track {
  _row_id: number;
  title: string;
  album_name?: string;
  genre?: string;
  language?: string;
  cover_art?: string;
  audio_file?: string;
  status?: string;
  catalog_id?: string;
  _created_at?: number;
  release_date?: string;
  streams?: number;
  earnings?: number;
  singer?: string;
  composer?: string;
  lyricist?: string;
  producer?: string;
  label?: string;
  isrc?: string;
  upc?: string;
  genre_display?: string;
  language_display?: string;
  main_artist?: string;
}

const ReleaseDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [track, setTrack] = useState<Track | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetchTrackDetails();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const fetchTrackDetails = async () => {
    try {
      if (!id) return;
      
      const user = await auth.getUser();
      if (!user) return;
      
      const userId = user.userUuid || user.uuid;
      
      // Fetch track by ID and verify ownership
      const data = await db.query('tracks', { _row_id: `eq.${id}` });
      
      if (data && data.length > 0) {
        const trackData = data[0];
        
        // Verify this track belongs to current user
        if (trackData._created_by === userId) {
          setTrack(trackData);
        } else {
          toast({
            title: 'Access Denied',
            description: 'You do not have permission to view this track.',
            variant: 'destructive',
          });
          navigate('/dashboard/releases-pro');
        }
      } else {
        toast({
          title: 'Not Found',
          description: 'Track not found.',
          variant: 'destructive',
        });
        navigate('/dashboard/releases-pro');
      }
    } catch (error) {
      console.error('Error fetching track details:', error);
      toast({
        title: 'Error',
        description: 'Failed to load track details.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleShare = async () => {
    if (!track) return;
    
    const shareUrl = `${window.location.origin}/dashboard/releases/${track._row_id}`;
    
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      toast({
        title: 'Link copied!',
        description: 'Share link has been copied to clipboard.',
      });
      
      setTimeout(() => setCopied(false), 3000);
    } catch (error) {
      toast({
        title: 'Failed to copy',
        description: 'Please copy the link manually.',
        variant: 'destructive',
      });
    }
  };

  const getStatusBadge = (status?: string) => {
    switch (status) {
      case 'live':
        return <Badge className="bg-green-500/20 text-green-400 border-green-500/30">Live</Badge>;
      case 'pending':
        return <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30">Pending Approval</Badge>;
      case 'rejected':
        return <Badge className="bg-red-500/20 text-red-400 border-red-500/30">Rejected</Badge>;
      default:
        return <Badge className="bg-gray-500/20 text-gray-400 border-gray-500/30">{status || 'Unknown'}</Badge>;
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center py-20">
          <Loader className="w-12 h-12 animate-spin text-purple-400" />
        </div>
      </DashboardLayout>
    );
  }

  if (!track) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center py-20">
          <Card className="glass-morphism border-white/10 p-12 text-center">
            <Music className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-white mb-2">Track not found</h3>
            <p className="text-gray-400 mb-6">The track you're looking for doesn't exist.</p>
            <Link to="/dashboard/releases-pro">
              <Button className="bg-gradient-to-r from-purple-600 to-pink-600">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Releases
              </Button>
            </Link>
          </Card>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6 pb-10">
        {/* Header */}
        <div className="flex items-center justify-between">
          <Link to="/dashboard/releases-pro">
            <Button variant="outline" className="border-white/10 hover:bg-white/5">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Releases
            </Button>
          </Link>
          
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              className="border-white/10 hover:bg-white/5"
              onClick={handleShare}
            >
              {copied ? <Check className="w-4 h-4 mr-2" /> : <Copy className="w-4 h-4 mr-2" />}
              {copied ? 'Copied!' : 'Share'}
            </Button>
            <Button variant="outline" className="border-white/10 hover:bg-white/5">
              <BarChart3 className="w-4 h-4 mr-2" />
              Analytics
            </Button>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left Column - Track Info */}
          <div className="lg:col-span-2 space-y-6">
            {/* Track Header */}
            <Card className="glass-morphism border-white/10 overflow-hidden">
              <div className="relative h-64 bg-gradient-to-br from-purple-600 via-pink-600 to-orange-500">
                <div className="absolute inset-0 bg-black/30" />
                <div className="absolute inset-0 flex items-end p-6">
                  <div className="relative z-10 flex gap-6 w-full">
                    <div className="relative w-48 h-48 flex-shrink-0 rounded-lg overflow-hidden shadow-2xl">
                      {track.cover_art ? (
                        <img 
                          src={track.cover_art + '?w=192'} 
                          alt={track.title}
                          className="w-full h-full object-cover"
                          onError={(e) => { e.currentTarget.src = '/placeholder.svg'; }}
                        />
                      ) : (
                        <div className="w-full h-full bg-white/10 flex items-center justify-center">
                          <Music className="w-16 h-16 text-white/50" />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                        <Play className="w-12 h-12 text-white" />
                      </div>
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-4 mb-3">
                        <div className="flex-1">
                          <h1 className="text-3xl font-bold text-white mb-2">{track.title}</h1>
                          <p className="text-white/80 text-lg">{track.album_name || 'Single Release'}</p>
                        </div>
                        {getStatusBadge(track.status)}
                      </div>
                      
                      <div className="flex flex-wrap gap-4 text-sm text-white/70">
                        <span className="flex items-center gap-2">
                          <Tag className="w-4 h-4" />
                          {track.genre_display || track.genre || 'Unknown'}
                        </span>
                        <span className="flex items-center gap-2">
                          <Globe className="w-4 h-4" />
                          {track.language_display || track.language || 'Unknown'}
                        </span>
                        <span className="flex items-center gap-2">
                          <Calendar className="w-4 h-4" />
                          {track._created_at ? new Date(track._created_at * 1000).toLocaleDateString() : 'N/A'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </Card>

            {/* Track Details */}
            <Card className="glass-morphism border-white/10">
              <CardContent className="p-6">
                <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                  <FileAudio className="w-5 h-5 text-purple-400" />
                  Track Details
                </h2>
                
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm text-gray-400 mb-1">Main Artist</p>
                      <p className="text-white font-medium">{track.main_artist || track.singer || 'Not specified'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-400 mb-1">Album/Single</p>
                      <p className="text-white font-medium">{track.album_name || 'Single Release'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-400 mb-1">Genre</p>
                      <p className="text-white font-medium">{track.genre_display || track.genre || 'Not specified'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-400 mb-1">Language</p>
                      <p className="text-white font-medium">{track.language_display || track.language || 'Not specified'}</p>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm text-gray-400 mb-1">Composer</p>
                      <p className="text-white font-medium">{track.composer || 'Not specified'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-400 mb-1">Lyricist</p>
                      <p className="text-white font-medium">{track.lyricist || 'Not specified'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-400 mb-1">Producer</p>
                      <p className="text-white font-medium">{track.producer || 'Not specified'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-400 mb-1">Label</p>
                      <p className="text-white font-medium">{track.label || 'Not specified'}</p>
                    </div>
                  </div>
                </div>

                {/* Codes */}
                <div className="mt-6 pt-6 border-t border-white/10">
                  <h3 className="text-sm text-gray-400 mb-3">Identification Codes</h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Catalog ID</p>
                      <p className="text-purple-400 font-mono text-sm">{track.catalog_id || 'Not assigned'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-1">ISRC</p>
                      <p className="text-white font-mono text-sm">{track.isrc || 'Not assigned'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-1">UPC/EAN</p>
                      <p className="text-white font-mono text-sm">{track.upc || 'Not assigned'}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Files */}
            <Card className="glass-morphism border-white/10">
              <CardContent className="p-6">
                <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                  <FileImage className="w-5 h-5 text-purple-400" />
                  Uploaded Files
                </h2>
                
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                    <div className="flex items-center gap-3">
                      <Music className="w-5 h-5 text-purple-400" />
                      <div>
                        <p className="text-white font-medium">Audio File</p>
                        <p className="text-xs text-gray-400">Your uploaded audio</p>
                      </div>
                    </div>
                    {track.audio_file && (
                      <Button variant="outline" size="sm">
                        <Download className="w-4 h-4 mr-2" />
                        Download
                      </Button>
                    )}
                  </div>
                  
                  {track.cover_art && (
                    <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                      <div className="flex items-center gap-3">
                        <FileImage className="w-5 h-5 text-pink-400" />
                        <div>
                          <p className="text-white font-medium">Cover Art</p>
                          <p className="text-xs text-gray-400">Album artwork</p>
                        </div>
                      </div>
                      <Button variant="outline" size="sm">
                        <Download className="w-4 h-4 mr-2" />
                        Download
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Stats & Info */}
          <div className="space-y-6">
            {/* Stats Card */}
            <Card className="glass-morphism border-white/10">
              <CardContent className="p-6">
                <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-green-400" />
                  Performance
                </h3>
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-400">Status</span>
                    {getStatusBadge(track.status)}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-400">Total Streams</span>
                    <span className="text-white font-semibold">
                      {track.streams ? 
                        track.streams > 1000 ? 
                          `${(track.streams / 1000).toFixed(1)}K` : 
                          track.streams.toString() 
                        : '0'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-400">Est. Earnings</span>
                    <span className="text-green-400 font-semibold">
                      ₹{(track.earnings || 0).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-400">Upload Date</span>
                    <span className="text-white font-semibold">
                      {track._created_at ? new Date(track._created_at * 1000).toLocaleDateString() : 'N/A'}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Distribution Status */}
            <Card className="glass-morphism border-purple-500/30 bg-purple-500/5">
              <CardContent className="p-6">
                <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                  <Globe className="w-5 h-5 text-purple-400" />
                  Distribution
                </h3>
                
                <div className="space-y-2">
                  <p className="text-sm text-gray-400">
                    {track.status === 'live' 
                      ? 'Your music is live on 140+ platforms worldwide.'
                      : 'Your release is pending approval. We will notify you once it goes live.'
                    }
                  </p>
                  
                  {track.status === 'live' && (
                    <div className="mt-3 pt-3 border-t border-white/10">
                      <p className="text-xs text-gray-500 mb-2">Available on major platforms:</p>
                      <div className="flex flex-wrap gap-2">
                        <span className="px-2 py-1 text-xs bg-green-500/20 text-green-400 rounded-full">Spotify</span>
                        <span className="px-2 py-1 text-xs bg-red-500/20 text-red-400 rounded-full">Apple Music</span>
                        <span className="px-2 py-1 text-xs bg-red-600/20 text-red-500 rounded-full">YouTube Music</span>
                        <span className="px-2 py-1 text-xs bg-blue-500/20 text-blue-400 rounded-full">JioSaavn</span>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card className="glass-morphism border-white/10">
              <CardContent className="p-6">
                <h3 className="text-lg font-bold text-white mb-4">Quick Actions</h3>
                
                <div className="space-y-2">
                  {track.status === 'rejected' && (
                    <Link to="/dashboard/upload" className="block">
                      <Button variant="outline" className="w-full border-orange-500/30 text-orange-400 hover:bg-orange-500/10">
                        <Upload className="w-4 h-4 mr-2" />
                        Edit & Re-upload
                      </Button>
                    </Link>
                  )}
                  <Link to="/dashboard/song-links">
                    <Button variant="outline" className="w-full border-white/10 hover:bg-white/5">
                      <Share2 className="w-4 h-4 mr-2" />
                      Create Song Links
                    </Button>
                  </Link>
                  <Link to="/dashboard/analytics">
                    <Button variant="outline" className="w-full border-white/10 hover:bg-white/5">
                      <BarChart3 className="w-4 h-4 mr-2" />
                      View Full Analytics
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ReleaseDetails;