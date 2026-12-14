import { copyText } from '@/components/SmartLinkTool';
// @ts-nocheck
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Music, Plus, Search, Play, MoreVertical, Trash, ExternalLink, AlertCircle, Link2, Copy, CheckCircle, Edit, RefreshCw, Sparkles, TrendingUp, Clock, Eye, Filter, Grid3X3, List, Star, Zap } from 'lucide-react';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { useToast } from '@/hooks/use-toast';
import db from '@/lib/shared/kliv-database.js';
import auth from '@/lib/shared/kliv-auth.js';
import functions from '@/lib/shared/kliv-functions.js';
import AnimatedStatusBadge from '@/components/dashboard/AnimatedStatusBadge';

interface Track {
  _row_id: number;
  title: string;
  album_name?: string;
  cover_art?: string;
  status: string;
  streams?: number;
  genre?: string;
  singer?: string;
  label?: string;
  language?: string;
  audio_file?: string;
  rejection_reason?: string;
  smart_link?: string;
  catalog_id?: string;
  _created_at?: number;
}

const statusColors: Record<string, string> = {
  live: 'bg-green-500/20 text-green-400',
  approved: 'bg-green-500/20 text-green-400',
  pending: 'bg-yellow-500/20 text-yellow-400',
  review: 'bg-blue-500/20 text-blue-400',
  rejected: 'bg-red-500/20 text-red-400',
};

const Releases = () => {
  const [tracks, setTracks] = useState<Track[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [selectedTrack, setSelectedTrack] = useState<Track | null>(null);
  const [showDetailDialog, setShowDetailDialog] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const { toast } = useToast();

  const generateSmartLink = async (track: Track) => {
    try {
      toast({ title: 'Link ban raha hai...', description: 'Sab platforms par gaana dhoondh rahe hain.' });
      const res: any = await functions.post('odesli-links', { q: `${track.title} ${track.singer || ''}`.trim() });
      const o = res?.data ?? res;
      if (!o?.ok || !o.page) {
        toast({ title: 'Gaana nahi mila', description: 'Abhi kisi platform par live nahi hai. Live hone ke baad try karein.', variant: 'destructive' });
        return;
      }
      await db.update('tracks', { _row_id: `eq.${track._row_id}` }, { smart_link: o.page });
      await copyText(o.page);
      const n = Object.keys(o.links || {}).length;
      toast({ title: 'Short link ban gaya!', description: `${o.page} (copy ho gaya, ${n} platforms)` });
      fetchTracks();
    } catch (error) {
      console.error('Error generating link:', error);
      toast({ title: 'Error', description: 'Link nahi ban paya.', variant: 'destructive' });
    }
  };

  const copyLink = async (link: string, trackId: number) => {
    try {
      if (!(await copyText(link))) throw new Error("copy");
      setCopiedId(trackId);
      toast({ title: 'Copied!', description: 'Link copied to clipboard.' });
      setTimeout(() => setCopiedId(null), 2000);
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to copy link.', variant: 'destructive' });
    }
  };

  const fetchTracks = async () => {
    try {
      const user = await auth.getUser();
      if (!user) {
        console.log('No user logged in');
        setLoading(false);
        return;
      }
      const userId = user.userUuid || user.uuid;
      console.log('Current user:', userId);
      // Filter to show only this user's tracks by _created_by
      const data = await db.query('tracks', { 
        _created_by: `eq.${userId}`,
        order: '_created_at.desc' 
      });
      console.log('My tracks:', data);
      setTracks(data || []);
    } catch (error) {
      console.error('Error fetching tracks:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTracks();
  }, []);

  const handleDelete = async (trackId: number) => {
    try {
      await db.delete('tracks', { _row_id: `eq.${trackId}` });
      toast({
        title: 'Track deleted',
        description: 'The release has been removed.',
      });
      fetchTracks();
    } catch (error) {
      console.error('Delete error:', error);
      toast({
        title: 'Delete failed',
        description: error instanceof Error ? error.message : 'Please try again.',
        variant: 'destructive',
      });
    }
  };

  const filteredTracks = tracks.filter(track => {
    const matchesSearch = track.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      track.album_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      track.singer?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      track.label?.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (statusFilter === 'all') return matchesSearch;
    if (statusFilter === 'live') return matchesSearch && (track.status === 'live' || track.status === 'approved');
    return matchesSearch && track.status === statusFilter;
  });

  const formatDate = (timestamp?: number) => {
    if (!timestamp) return 'N/A';
    return new Date(timestamp * 1000).toLocaleDateString('en-IN', { 
      day: '2-digit', 
      month: 'short', 
      year: 'numeric' 
    });
  };

  const pendingCount = tracks.filter(t => t.status === 'pending').length;
  const liveCount = tracks.filter(t => t.status === 'live' || t.status === 'approved').length;
  const rejectedCount = tracks.filter(t => t.status === 'rejected').length;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-white">My Releases</h1>
            <p className="text-gray-400 mt-1">Manage your music catalog</p>
          </div>
          <Link to="/dashboard/upload">
            <Button className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700">
              <Plus className="w-4 h-4 mr-2" />
              New Release
            </Button>
          </Link>
        </div>

        {/* Animated Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          <button 
            onClick={() => setStatusFilter('all')}
            className={`rounded-xl glass-morphism p-3 sm:p-4 transition-all duration-300 hover:scale-105 border-2 ${statusFilter === 'all' ? 'border-purple-500 shadow-[0_0_20px_rgba(168,85,247,0.3)]' : 'border-transparent'}`}
          >
            <div className="flex items-center gap-2 mb-1">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500/30 to-pink-500/30 flex items-center justify-center">
                <Music className="w-4 h-4 text-purple-400" />
              </div>
              <p className="text-xl sm:text-2xl font-bold text-white">{tracks.length}</p>
            </div>
            <p className="text-xs sm:text-sm text-gray-400">Total Releases</p>
          </button>
          <button 
            onClick={() => setStatusFilter('live')}
            className={`rounded-xl glass-morphism p-3 sm:p-4 transition-all duration-300 hover:scale-105 border-2 ${statusFilter === 'live' ? 'border-green-500 shadow-[0_0_20px_rgba(34,197,94,0.3)]' : 'border-transparent'}`}
          >
            <div className="flex items-center gap-2 mb-1">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-green-500/30 to-emerald-500/30 flex items-center justify-center relative">
                <CheckCircle className="w-4 h-4 text-green-400" />
                <span className="absolute -top-1 -right-1 w-2 h-2 bg-green-500 rounded-full animate-ping" />
              </div>
              <p className="text-xl sm:text-2xl font-bold text-green-400">{liveCount}</p>
            </div>
            <p className="text-xs sm:text-sm text-gray-400">Live Now</p>
          </button>
          <button 
            onClick={() => setStatusFilter('pending')}
            className={`rounded-xl glass-morphism p-3 sm:p-4 transition-all duration-300 hover:scale-105 border-2 ${statusFilter === 'pending' ? 'border-yellow-500 shadow-[0_0_20px_rgba(234,179,8,0.3)]' : 'border-transparent'}`}
          >
            <div className="flex items-center gap-2 mb-1">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-yellow-500/30 to-amber-500/30 flex items-center justify-center">
                <Clock className="w-4 h-4 text-yellow-400 animate-pulse" />
              </div>
              <p className="text-xl sm:text-2xl font-bold text-yellow-400">{pendingCount}</p>
            </div>
            <p className="text-xs sm:text-sm text-gray-400">Pending Review</p>
          </button>
          <button 
            onClick={() => setStatusFilter('rejected')}
            className={`rounded-xl glass-morphism p-3 sm:p-4 transition-all duration-300 hover:scale-105 border-2 ${statusFilter === 'rejected' ? 'border-red-500 shadow-[0_0_20px_rgba(239,68,68,0.3)]' : 'border-transparent'}`}
          >
            <div className="flex items-center gap-2 mb-1">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-red-500/30 to-rose-500/30 flex items-center justify-center">
                <AlertCircle className="w-4 h-4 text-red-400" />
              </div>
              <p className="text-xl sm:text-2xl font-bold text-red-400">{rejectedCount}</p>
            </div>
            <p className="text-xs sm:text-sm text-gray-400">Rejected</p>
          </button>
        </div>

        {/* Rejected Tracks Alert */}
        {rejectedCount > 0 && (
          <div className="rounded-xl bg-red-500/10 border border-red-500/30 p-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-red-300 font-medium">
                  {rejectedCount} track{rejectedCount > 1 ? 's' : ''} rejected
                </p>
                <p className="text-sm text-red-400/80">
                  Check the rejection reasons below and fix the issues before re-uploading.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Search & Filters */}
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
          <div className="relative w-full sm:max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <Input
              placeholder="Search your releases..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-white/5 border-white/10 focus:border-purple-500 transition-all duration-300"
            />
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setViewMode('grid')}
              className={`${viewMode === 'grid' ? 'bg-purple-500/20 text-purple-400' : 'text-gray-400'}`}
            >
              <Grid3X3 className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setViewMode('list')}
              className={`${viewMode === 'list' ? 'bg-purple-500/20 text-purple-400' : 'text-gray-400'}`}
            >
              <List className="w-4 h-4" />
            </Button>
            {statusFilter !== 'all' && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setStatusFilter('all')}
                className="text-gray-400 hover:text-white"
              >
                Clear Filter
              </Button>
            )}
          </div>
        </div>

        {/* Releases Grid */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : filteredTracks.length === 0 ? (
          <div className="rounded-2xl glass-morphism p-12 text-center">
            <Music className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">No releases yet</h3>
            <p className="text-gray-400 mb-6">Upload your first track to start distributing</p>
            <Link to="/dashboard/upload">
              <Button className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700">
                <Plus className="w-4 h-4 mr-2" />
                Upload Your First Track
              </Button>
            </Link>
          </div>
        ) : (
          <div className={`grid gap-4 sm:gap-6 ${viewMode === 'grid' ? 'sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' : 'grid-cols-1'}`}>
            {filteredTracks.map((track, index) => (
              <div 
                key={track._row_id}
                className={`rounded-2xl glass-morphism overflow-hidden group hover:bg-white/10 transition-all duration-300 hover:shadow-[0_0_30px_rgba(168,85,247,0.15)] animate-fadeIn ${viewMode === 'list' ? 'flex items-center' : ''}`}
                style={{ animationDelay: `${index * 50}ms` }}
              >
                {/* Cover Art */}
                <div className={`${viewMode === 'list' ? 'w-20 h-20 sm:w-24 sm:h-24 flex-shrink-0' : 'aspect-square'} relative overflow-hidden`}>
                  {track.cover_art ? (
                    <img 
                      src={track.cover_art + '?w=400'} 
                      alt={track.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      style={{ width: '100%' }}
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center">
                      <Music className={`${viewMode === 'list' ? 'w-8 h-8' : 'w-16 h-16'} text-purple-400/50`} />
                    </div>
                  )}
                  
                  {/* Play Overlay */}
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center backdrop-blur-sm">
                    <button className={`${viewMode === 'list' ? 'w-10 h-10' : 'w-14 h-14'} rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center hover:scale-110 transition-transform shadow-lg`}>
                      <Play className={`${viewMode === 'list' ? 'w-4 h-4' : 'w-6 h-6'} text-white ml-0.5`} fill="white" />
                    </button>
                  </div>

                  {/* Animated Status Badge */}
                  {viewMode === 'grid' && (
                    <div className="absolute top-3 left-3">
                      <AnimatedStatusBadge 
                        status={track.status === 'approved' ? 'live' : track.status || 'pending'} 
                        size="sm" 
                        glow={true}
                      />
                    </div>
                  )}
                  
                  {/* Trending/Featured indicator */}
                  {(track.streams || 0) > 1000 && viewMode === 'grid' && (
                    <div className="absolute top-3 right-3">
                      <div className="w-7 h-7 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 flex items-center justify-center animate-pulse shadow-lg">
                        <Zap className="w-4 h-4 text-white" />
                      </div>
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className={`p-4 ${viewMode === 'list' ? 'flex-1 flex items-center justify-between' : ''}`}>
                  <div className={`${viewMode === 'list' ? 'flex items-center gap-4 flex-1' : ''}`}>
                    {/* List view status badge */}
                    {viewMode === 'list' && (
                      <AnimatedStatusBadge 
                        status={track.status === 'approved' ? 'live' : track.status || 'pending'} 
                        size="sm" 
                        glow={true}
                      />
                    )}
                    
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-bold text-white truncate group-hover:text-purple-300 transition-colors">{track.title}</h3>
                        {track.catalog_id && (
                          <span className="hidden sm:inline-flex text-[10px] px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-400 font-mono border border-purple-500/30">
                            {track.catalog_id}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-400 truncate">
                        {track.singer || 'Unknown Artist'} • {track.album_name || 'Single'}
                      </p>
                      <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {formatDate(track._created_at)}
                      </p>
                    </div>
                    
                    {viewMode === 'list' && (
                      <div className="hidden sm:flex items-center gap-4 text-sm">
                        <div className="text-center">
                          <p className="text-purple-400 font-bold">{(track.streams || 0).toLocaleString()}</p>
                          <p className="text-xs text-gray-500">Streams</p>
                        </div>
                        <div className="text-center">
                          <p className="text-white">{track.genre || 'N/A'}</p>
                          <p className="text-xs text-gray-500">Genre</p>
                        </div>
                      </div>
                    )}
                  </div>
                  <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8 flex-shrink-0">
                          <MoreVertical className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="bg-card border-white/10">
                        <DropdownMenuItem 
                          className="cursor-pointer"
                          onClick={() => { setSelectedTrack(track); setShowDetailDialog(true); }}
                        >
                          <ExternalLink className="w-4 h-4 mr-2" />
                          View Details
                        </DropdownMenuItem>
                        {track.status === 'rejected' && (
                          <DropdownMenuItem 
                            className="cursor-pointer text-blue-400 focus:text-blue-400"
                            onClick={() => {
                              // Store track data in localStorage for edit
                              localStorage.setItem('editTrack', JSON.stringify(track));
                              toast({
                                title: 'Editing Track',
                                description: 'Fix the issues and re-upload your track.',
                              });
                              window.location.href = '/dashboard/upload';
                            }}
                          >
                            <Edit className="w-4 h-4 mr-2" />
                            Edit & Re-upload
                          </DropdownMenuItem>
                        )}
                        {(track.status === 'live' || track.status === 'approved') && (
                          <>
                            {track.smart_link ? (
                              <DropdownMenuItem 
                                className="cursor-pointer text-purple-400"
                                onClick={() => copyLink(track.smart_link!, track._row_id)}
                              >
                                {copiedId === track._row_id ? (
                                  <CheckCircle className="w-4 h-4 mr-2" />
                                ) : (
                                  <Copy className="w-4 h-4 mr-2" />
                                )}
                                Copy Smart Link
                              </DropdownMenuItem>
                            ) : (
                              <DropdownMenuItem 
                                className="cursor-pointer text-blue-400"
                                onClick={() => generateSmartLink(track)}
                              >
                                <Link2 className="w-4 h-4 mr-2" />
                                Generate Smart Link
                              </DropdownMenuItem>
                            )}
                          </>
                        )}
                        <DropdownMenuItem 
                          className="cursor-pointer text-red-400 focus:text-red-400"
                          onClick={() => handleDelete(track._row_id)}
                        >
                          <Trash className="w-4 h-4 mr-2" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>

                  {viewMode === 'grid' && (
                    <>
                      <div className="mt-3 flex items-center justify-between text-sm">
                        <span className="text-gray-500 flex items-center gap-1">
                          <Music className="w-3 h-3" />
                          {track.genre || 'Unknown genre'}
                        </span>
                        <span className="text-purple-400 flex items-center gap-1 font-medium">
                          <TrendingUp className="w-3 h-3" />
                          {(track.streams || 0).toLocaleString()}
                        </span>
                      </div>

                      {/* Rejection Reason with Edit Button */}
                      {track.status === 'rejected' && track.rejection_reason && (
                        <div className="mt-3 p-3 bg-gradient-to-r from-red-500/10 to-rose-500/10 border border-red-500/30 rounded-xl animate-pulse-slow">
                          <div className="flex items-start justify-between gap-2 mb-2">
                            <p className="text-xs text-red-400 font-semibold flex items-center gap-1">
                              <AlertCircle className="w-3 h-3" />
                              Rejection Reason
                            </p>
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-6 px-2 text-xs border-blue-500/50 text-blue-400 hover:bg-blue-500/20 hover:border-blue-400 transition-all"
                              onClick={(e) => {
                                e.stopPropagation();
                                localStorage.setItem('editTrack', JSON.stringify(track));
                                toast({
                                  title: 'Editing Track',
                                  description: 'Fix the issues and re-upload your track.',
                                });
                                window.location.href = '/dashboard/upload';
                              }}
                            >
                              <Edit className="w-3 h-3 mr-1" />
                              Fix & Reupload
                            </Button>
                          </div>
                          <p className="text-xs text-red-300/80 line-clamp-2">{track.rejection_reason}</p>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Track Detail Dialog */}
      {showDetailDialog && selectedTrack && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
          <div className="glass-morphism rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto animate-slideIn">
            <div className="p-6">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-white mb-2">{selectedTrack.title}</h2>
                  <p className="text-gray-400">{selectedTrack.singer || 'Unknown Artist'}</p>
                </div>
                <button
                  onClick={() => setShowDetailDialog(false)}
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
                >
                  ✕
                </button>
              </div>

              {selectedTrack.cover_art && (
                <div className="mb-6 rounded-xl overflow-hidden">
                  <img 
                    src={selectedTrack.cover_art + '?w=800'} 
                    alt={selectedTrack.title}
                    className="w-full"
                    style={{ width: '100%' }}
                  />
                </div>
              )}

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-white/5 rounded-xl">
                    <p className="text-xs text-gray-500 mb-1">Status</p>
                    <div className={`inline-flex px-3 py-1 rounded-full text-sm font-medium ${statusColors[selectedTrack.status] || statusColors.pending}`}>
                      {selectedTrack.status === 'approved' ? 'Live' : selectedTrack.status?.charAt(0).toUpperCase() + selectedTrack.status?.slice(1) || 'Pending'}
                    </div>
                  </div>
                  {selectedTrack.catalog_id && (
                    <div className="p-4 bg-white/5 rounded-xl">
                      <p className="text-xs text-gray-500 mb-1">Catalog ID</p>
                      <p className="text-sm text-white font-mono">{selectedTrack.catalog_id}</p>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-white/5 rounded-xl">
                    <p className="text-xs text-gray-500 mb-1">Album</p>
                    <p className="text-sm text-white">{selectedTrack.album_name || 'Single'}</p>
                  </div>
                  <div className="p-4 bg-white/5 rounded-xl">
                    <p className="text-xs text-gray-500 mb-1">Genre</p>
                    <p className="text-sm text-white">{selectedTrack.genre || 'N/A'}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-white/5 rounded-xl">
                    <p className="text-xs text-gray-500 mb-1">Language</p>
                    <p className="text-sm text-white">{selectedTrack.language || 'N/A'}</p>
                  </div>
                  <div className="p-4 bg-white/5 rounded-xl">
                    <p className="text-xs text-gray-500 mb-1">Label</p>
                    <p className="text-sm text-white">{selectedTrack.label || 'Independent'}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-white/5 rounded-xl">
                    <p className="text-xs text-gray-500 mb-1">Streams</p>
                    <p className="text-sm text-white">{(selectedTrack.streams || 0).toLocaleString()}</p>
                  </div>
                  <div className="p-4 bg-white/5 rounded-xl">
                    <p className="text-xs text-gray-500 mb-1">Uploaded</p>
                    <p className="text-sm text-white">{formatDate(selectedTrack._created_at)}</p>
                  </div>
                </div>

                {selectedTrack.status === 'rejected' && selectedTrack.rejection_reason && (
                  <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl">
                    <p className="text-sm text-red-400 font-medium mb-2">❌ Rejection Reason</p>
                    <p className="text-sm text-red-200">{selectedTrack.rejection_reason}</p>
                    <Button
                      className="mt-4 w-full bg-blue-600 hover:bg-blue-700"
                      onClick={() => {
                        localStorage.setItem('editTrack', JSON.stringify(selectedTrack));
                        toast({
                          title: 'Editing Track',
                          description: 'Fix the issues and re-upload your track.',
                        });
                        setShowDetailDialog(false);
                        window.location.href = '/dashboard/upload';
                      }}
                    >
                      <Edit className="w-4 h-4 mr-2" />
                      Edit & Re-upload
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default Releases;
