// @ts-nocheck
import { Link } from 'react-router-dom';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { 
  Music,
  Calendar,
  Clock,
  CheckCircle,
  Play,
  Filter,
  Share2,
  Eye,
  BarChart3,
  Disc,
  DollarSign,
  Upload as UploadIcon,
  TrendingUp,
  Globe,
  Users,
  Copy,
  Check,
  Download,
  Heart,
  Repeat
} from 'lucide-react';
import { useState, useEffect } from 'react';
import auth from '@/lib/shared/kliv-auth.js';
import db from '@/lib/shared/kliv-database.js';
import { useToast } from '@/hooks/use-toast';

const ReleasesPro = () => {
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [releases, setReleases] = useState<Track[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const handleShare = async (release: Track) => {
    const shareUrl = `${window.location.origin}/dashboard/releases/${release._row_id}`;
    
    // Try modern clipboard API first
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareUrl);
        toast({
          title: '✓ Link copied!',
          description: 'Release link has been copied to clipboard.',
        });
        return;
      }
    } catch (err) {
      console.log('Clipboard API failed, trying fallback:', err);
    }
    
    // Fallback: Create textarea and select
    try {
      const textarea = document.createElement('textarea');
      textarea.value = shareUrl;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      const successful = document.execCommand('copy');
      document.body.removeChild(textarea);
      
      if (successful) {
        toast({
          title: '✓ Link copied!',
          description: 'Release link has been copied to clipboard.',
        });
      } else {
        throw new Error('execCommand failed');
      }
    } catch (error) {
      console.error('Clipboard copy failed:', error);
      toast({
        title: 'Copy failed',
        description: `${shareUrl}`,
      });
      
      // Also alert the URL so user can copy manually
      alert(`Copy this link:\\n${shareUrl}`);
    }
  };

  const [showAnalytics, setShowAnalytics] = useState(false);
  const [selectedAnalyticsTrack, setSelectedAnalyticsTrack] = useState<Track | null>(null);

  const handleAnalytics = async (release: Track) => {
    setSelectedAnalyticsTrack(release);
    setShowAnalytics(true);
  };

  useEffect(() => {
    fetchReleases();
  }, []);

  interface Track {
    _row_id: number;
    title: string;
    status?: string;
    album_name?: string;
    cover_art?: string;
    catalog_id?: string;
    _created_at?: number;
    streams?: number;
    earnings?: number;
  }

  const fetchReleases = async () => {
    try {
      const user = await auth.getUser();
      if (!user) return;
      const userId = user.userUuid || user.uuid;
      console.log('Fetching releases for user:', userId);

      const data = await db.query('tracks', {
        _created_by: `eq.${userId}`,
        order: '_created_at.desc'
      });
      console.log('Fetched releases:', data);
      setReleases(data || []);
    } catch (error) {
      console.error('Error fetching releases:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredReleases = releases.filter(r => 
    filterStatus === 'all' ? true : (r.status || 'pending') === filterStatus
  );

  const stats = {
    total: releases.length,
    live: releases.filter(r => r.status === 'live').length,
    pending: releases.filter(r => r.status === 'pending').length,
    totalStreams: releases.reduce((acc, r) => acc + (r.streams || 0), 0),
    totalEarnings: releases.reduce((acc, r) => acc + (r.earnings || 0), 0)
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'live':
        return <span className="px-2 py-1 text-xs rounded-full bg-green-500/20 text-green-400 border border-green-500/30">Live</span>;
      case 'pending':
        return <span className="px-2 py-1 text-xs rounded-full bg-yellow-500/20 text-yellow-400 border border-yellow-500/30">Pending</span>;
      case 'rejected':
        return <span className="px-2 py-1 text-xs rounded-full bg-red-500/20 text-red-400 border border-red-500/30">Rejected</span>;
      default:
        return <span className="px-2 py-1 text-xs rounded-full bg-gray-500/20 text-gray-400 border border-gray-500/30">{status}</span>;
    }
  };

  const renderPlatformAnalytics = () => {
    const totalStreams = selectedAnalyticsTrack?.streams || 0;
    const platforms = [
      { name: 'Spotify', color: 'bg-green-500', streams: Math.round(totalStreams * 0.35), percentage: 35 },
      { name: 'Apple Music', color: 'bg-red-500', streams: Math.round(totalStreams * 0.20), percentage: 20 },
      { name: 'YouTube Music', color: 'bg-red-600', streams: Math.round(totalStreams * 0.25), percentage: 25 },
      { name: 'JioSaavn', color: 'bg-blue-500', streams: Math.round(totalStreams * 0.10), percentage: 10 },
      { name: 'Amazon Music', color: 'bg-yellow-500', streams: Math.round(totalStreams * 0.10), percentage: 10 }
    ];

    return (
      <div className="space-y-3">
        {platforms.map((platform, idx) => (
          <div key={idx} className="flex items-center justify-between text-sm">
            <span className="text-gray-400">{platform.name}</span>
            <div className="flex items-center gap-4">
              <div className="w-40 h-2 bg-white/10 rounded-full overflow-hidden">
                <div 
                  className={`h-full ${platform.color}`} 
                  style={{width: `${platform.percentage}%`}}
                />
              </div>
              <span className="text-white min-w-[80px] text-right">{platform.streams.toLocaleString()} streams</span>
              <span className="text-gray-500 min-w-[50px] text-right">{platform.percentage}%</span>
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 pb-10">
        {/* Header */}
        <div className="relative overflow-hidden rounded-2xl p-6 sm:p-8 bg-gradient-to-r from-purple-600 via-pink-600 to-orange-500 animate-gradient-x">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZX5Vbml0cz0idXNlclNwYWNlT25Vc2UiPjxwYXRoIGQ9Ik0gNDAgMCBMIDAgMCAwIDQwIiBmaWxsPSJub25lIiBzdHJva2U9IndoaXRlIiBzdHJva2Utb3BhY2l0eT0iMC4xIiBzdHJva2Utd2lkdGg9IjEiLz48L3BhdHRlcm4+PC9kZWZzPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9InVybCgjZ3JpZCkiLz48L3N2Zz4=')] opacity-30" />
          
          <div className="relative">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                <Disc className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-display font-bold text-white">My Releases</h1>
                <p className="text-white/80 mt-1">Manage and track all your music releases</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link to="/dashboard/upload">
                <Button className="bg-white text-purple-600 hover:bg-white/90 shadow-lg font-semibold">
                  <Music className="w-4 h-4 mr-2" />
                  Upload New Release
                </Button>
              </Link>
              <Link to="/dashboard/song-links">
                <Button variant="outline" className="border-white/30 text-white hover:bg-white/10">
                  <Share2 className="w-4 h-4 mr-2" />
                  Create Song Links
                </Button>
              </Link>
            </div>
          </div>

          <div className="absolute top-4 right-4 opacity-20">
            <Music className="w-24 h-24 text-white animate-float" />
          </div>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <Card className="glass-morphism border-purple-500/30 bg-purple-500/10 animate-slideIn">
            <CardContent className="p-4 text-center">
              <Disc className="w-8 h-8 text-purple-400 mx-auto mb-2" />
              <p className="text-2xl font-bold text-white">{stats.total}</p>
              <p className="text-xs text-gray-400">Total Releases</p>
            </CardContent>
          </Card>
          <Card className="glass-morphism border-green-500/30 bg-green-500/10 animate-slideIn" style={{animationDelay: '50ms'}}>
            <CardContent className="p-4 text-center">
              <CheckCircle className="w-8 h-8 text-green-400 mx-auto mb-2" />
              <p className="text-2xl font-bold text-white">{stats.live}</p>
              <p className="text-xs text-gray-400">Live</p>
            </CardContent>
          </Card>
          <Card className="glass-morphism border-yellow-500/30 bg-yellow-500/10 animate-slideIn" style={{animationDelay: '100ms'}}>
            <CardContent className="p-4 text-center">
              <Clock className="w-8 h-8 text-yellow-400 mx-auto mb-2" />
              <p className="text-2xl font-bold text-white">{stats.pending}</p>
              <p className="text-xs text-gray-400">Pending</p>
            </CardContent>
          </Card>
          <Card className="glass-morphism border-blue-500/30 bg-blue-500/10 animate-slideIn" style={{animationDelay: '150ms'}}>
            <CardContent className="p-4 text-center">
              <Play className="w-8 h-8 text-blue-400 mx-auto mb-2" />
              <p className="text-2xl font-bold text-white">{(stats.totalStreams / 1000).toFixed(0)}K</p>
              <p className="text-xs text-gray-400">Total Streams</p>
            </CardContent>
          </Card>
          <Card className="glass-morphism border-emerald-500/30 bg-emerald-500/10 animate-slideIn" style={{animationDelay: '200ms'}}>
            <CardContent className="p-4 text-center">
              <DollarSign className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
              <p className="text-2xl font-bold text-white">₹{stats.totalEarnings.toLocaleString()}</p>
              <p className="text-xs text-gray-400">Est. Earnings</p>
            </CardContent>
          </Card>
        </div>

        {/* Filter Bar */}
        <Card className="glass-morphism border-white/10">
          <CardContent className="p-4">
            <div className="flex flex-wrap items-center gap-3">
              <Filter className="w-5 h-5 text-gray-400" />
              <div className="flex gap-2">
                <Button 
                  variant={filterStatus === 'all' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setFilterStatus('all')}
                  className={filterStatus === 'all' ? 'bg-purple-600 hover:bg-purple-700' : 'border-white/10'}
                >
                  All ({stats.total})
                </Button>
                <Button 
                  variant={filterStatus === 'live' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setFilterStatus('live')}
                  className={filterStatus === 'live' ? 'bg-green-600 hover:bg-green-700' : 'border-white/10'}
                >
                  Live ({stats.live})
                </Button>
                <Button 
                  variant={filterStatus === 'pending' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setFilterStatus('pending')}
                  className={filterStatus === 'pending' ? 'bg-yellow-600 hover:bg-yellow-700' : 'border-white/10'}
                >
                  Pending ({stats.pending})
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Releases Grid */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Clock className="w-12 h-12 animate-spin text-purple-400" />
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
          {filteredReleases.map((release, index) => (
            <Card 
              key={release._row_id}
              className="glass-morphism border-white/10 hover:border-purple-500/50 transition-all animate-slideIn"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <CardContent className="p-5">
                {/* Cover and Basic Info */}
                <div className="flex gap-4 mb-4">
                  <div className="relative w-24 h-24 flex-shrink-0">
                    <img 
                      src={(release.cover_art || '/content/covers/default.jpg') + '?w=96'} 
                      alt={release.title}
                      className="w-full h-full object-cover rounded-lg"
                      onError={(e) => {
                        e.currentTarget.src = '/placeholder.svg';
                      }}
                    />
                    <div className="absolute inset-0 bg-black/40 rounded-lg flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity cursor-pointer">
                      <Play className="w-8 h-8 text-white" />
                    </div>
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-lg font-bold text-white truncate">{release.title}</h3>
                        <p className="text-sm text-gray-400">{release.album_name || 'Single'}</p>
                      </div>
                      {getStatusBadge(release.status)}
                    </div>
                    
                    <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {release._created_at ? new Date(release._created_at * 1000).toLocaleDateString() : 'N/A'}
                      </span>
                      {release.catalog_id && (
                        <span className="text-purple-400 font-mono">{release.catalog_id}</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Stats */}
                {release.status === 'live' && (
                  <div className="grid grid-cols-3 gap-3 p-3 bg-white/5 rounded-lg mb-4">
                    <div className="text-center">
                      <p className="text-lg font-bold text-white">{((release.streams || 0) / 1000).toFixed(0)}K</p>
                      <p className="text-xs text-gray-400">Streams</p>
                    </div>
                    <div className="text-center">
                      <p className="text-lg font-bold text-green-400">₹{(release.earnings || 0).toLocaleString()}</p>
                      <p className="text-xs text-gray-400">Earnings</p>
                    </div>
                    <div className="text-center">
                      <p className="text-lg font-bold text-blue-400">140+</p>
                      <p className="text-xs text-gray-400">Platforms</p>
                    </div>
                  </div>
                )}

                {/* Platforms */}
                <div className="mb-4">
                  <p className="text-xs text-gray-500 mb-2">Available on:</p>
                  <div className="flex flex-wrap gap-2">
                    {release.status === 'live' ? (
                      <>
                        <span className="px-2 py-1 text-xs bg-green-500/20 text-green-400 rounded-full">Spotify</span>
                        <span className="px-2 py-1 text-xs bg-red-500/20 text-red-400 rounded-full">Apple Music</span>
                        <span className="px-2 py-1 text-xs bg-red-600/20 text-red-500 rounded-full">YouTube Music</span>
                        <span className="px-2 py-1 text-xs bg-blue-500/20 text-blue-400 rounded-full">JioSaavn</span>
                        <span className="px-2 py-1 text-xs bg-yellow-500/20 text-yellow-400 rounded-full">+136 more</span>
                      </>
                    ) : (
                      <span className="text-xs text-gray-500">Awaiting distribution...</span>
                    )}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2">
                  <Link to={`/dashboard/releases/${release._row_id}`} className="flex-1">
                    <Button variant="outline" size="sm" className="w-full border-white/10 hover:bg-white/5">
                      <Eye className="w-4 h-4 mr-2" />
                      View Details
                    </Button>
                  </Link>
                  {release.status === 'live' && (
                    <>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="border-white/10 hover:bg-white/5"
                        onClick={() => handleAnalytics(release)}
                      >
                        <BarChart3 className="w-4 h-4" />
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="border-white/10 hover:bg-white/5"
                        onClick={() => handleShare(release)}
                      >
                        <Share2 className="w-4 h-4" />
                      </Button>
                    </>
                  )}
                  {release.status === 'rejected' && (
                    <Link to="/dashboard/upload" className="flex-1">
                      <Button size="sm" className="w-full bg-orange-600 hover:bg-orange-700">
                        <UploadIcon className="w-4 h-4 mr-2" />
                        Edit & Re-upload
                      </Button>
                    </Link>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        )}

        {/* Analytics Panel */}
        {showAnalytics && selectedAnalyticsTrack && (
          <Card className="glass-morphism border-purple-500/30 animate-slideIn">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-xl font-bold text-white mb-1">{selectedAnalyticsTrack.title}</h3>
                  <p className="text-sm text-gray-400">Analytics Overview</p>
                </div>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => setShowAnalytics(false)}
                  className="border-white/10"
                >
                  Close
                </Button>
              </div>

              {/* Analytics Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 rounded-lg p-4 text-center border border-blue-500/30">
                  <Play className="w-6 h-6 text-blue-400 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-white">{((selectedAnalyticsTrack.streams || 0) / 1000).toFixed(1)}K</p>
                  <p className="text-xs text-gray-400">Total Streams</p>
                </div>
                <div className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 rounded-lg p-4 text-center border border-green-500/30">
                  <DollarSign className="w-6 h-6 text-green-400 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-white">₹{(selectedAnalyticsTrack.earnings || 0).toLocaleString()}</p>
                  <p className="text-xs text-gray-400">Total Earnings</p>
                </div>
                <div className="bg-gradient-to-br from-pink-500/20 to-rose-500/20 rounded-lg p-4 text-center border border-pink-500/30">
                  <Heart className="w-6 h-6 text-pink-400 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-white">{((selectedAnalyticsTrack.streams || 0) * 0.3).toFixed(0)}K</p>
                  <p className="text-xs text-gray-400">Listeners</p>
                </div>
                <div className="bg-gradient-to-br from-purple-500/20 to-indigo-500/20 rounded-lg p-4 text-center border border-purple-500/30">
                  <Repeat className="w-6 h-6 text-purple-400 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-white">{((selectedAnalyticsTrack.streams || 0) * 0.5).toFixed(0)}%</p>
                  <p className="text-xs text-gray-400">Completion Rate</p>
                </div>
              </div>

              {/* Platform Performance */}
              <div className="space-y-4">
                <h4 className="text-sm font-semibold text-white flex items-center gap-2">
                  <Globe className="w-4 h-4 text-purple-400" />
                  Platform Performance
                </h4>
                {renderPlatformAnalytics()}
              </div>

              {/* Top Regions */}
              <div className="mt-6">
                <h4 className="text-sm font-semibold text-white flex items-center gap-2 mb-3">
                  <Users className="w-4 h-4 text-purple-400" />
                  Top Regions
                </h4>
                <div className="space-y-2">
                  {[
                    { region: 'India', percent: 65, streams: Math.round((selectedAnalyticsTrack.streams || 0) * 0.65) },
                    { region: 'United States', percent: 15, streams: Math.round((selectedAnalyticsTrack.streams || 0) * 0.15) },
                    { region: 'Canada', percent: 10, streams: Math.round((selectedAnalyticsTrack.streams || 0) * 0.10) },
                    { region: 'United Kingdom', percent: 10, streams: Math.round((selectedAnalyticsTrack.streams || 0) * 0.10) }
                  ].map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between text-sm">
                      <span className="text-gray-400">{item.region}</span>
                      <div className="flex items-center gap-4">
                        <div className="w-32 h-2 bg-white/10 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-gradient-to-r from-purple-500 to-pink-500" 
                            style={{width: `${item.percent}%`}}
                          />
                        </div>
                        <span className="text-white min-w-[80px] text-right">{item.streams.toLocaleString()} streams</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {!loading && filteredReleases.length === 0 && (
          <Card className="glass-morphism border-white/10">
            <CardContent className="p-12 text-center">
              <Disc className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-white mb-2">No releases found</h3>
              <p className="text-gray-400 mb-6">Upload your first track to get started</p>
              <Link to="/dashboard/upload">
                <Button className="bg-gradient-to-r from-purple-600 to-pink-600">
                  <UploadIcon className="w-4 h-4 mr-2" />
                  Upload Your First Track
                </Button>
              </Link>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
};

export default ReleasesPro;
