// @ts-nocheck
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { 
  Trash2, Search, Music, AlertTriangle, Loader, CheckCircle, 
  XCircle, RefreshCw, Filter, Play, User, Calendar, Eye,
  Sparkles, Shield, Zap, Crown, Star, Clock, AlertCircle
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import db from '@/lib/shared/kliv-database.js';

interface Track {
  _row_id: number;
  title: string;
  singer?: string;
  album_name?: string;
  status: string;
  genre?: string;
  cover_art?: string;
  streams?: number;
  earnings?: number;
  _created_at?: number;
  _created_by?: string;
  label?: string;
}

const AdminTrackDelete = () => {
  const { toast } = useToast();
  const [tracks, setTracks] = useState<Track[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedTracks, setSelectedTracks] = useState<number[]>([]);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showBulkDeleteDialog, setShowBulkDeleteDialog] = useState(false);
  const [trackToDelete, setTrackToDelete] = useState<Track | null>(null);
  const [bulkDeleting, setBulkDeleting] = useState(false);

  useEffect(() => {
    fetchTracks();
  }, []);

  const fetchTracks = async () => {
    try {
      const data = await db.query('tracks', { order: '_created_at.desc' });
      setTracks(data || []);
    } catch (error) {
      console.error('Error fetching tracks:', error);
      toast({ title: 'Error loading tracks', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteTrack = async () => {
    if (!trackToDelete) return;
    setDeleting(trackToDelete._row_id);
    try {
      await db.delete('tracks', { _row_id: `eq.${trackToDelete._row_id}` });
      toast({ 
        title: '🗑️ Track Deleted!', 
        description: `"${trackToDelete.title}" has been permanently deleted.` 
      });
      setShowDeleteDialog(false);
      setTrackToDelete(null);
      fetchTracks();
    } catch (error) {
      console.error('Error deleting track:', error);
      toast({ title: 'Error deleting track', variant: 'destructive' });
    } finally {
      setDeleting(null);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedTracks.length === 0) return;
    setBulkDeleting(true);
    try {
      for (const trackId of selectedTracks) {
        await db.delete('tracks', { _row_id: `eq.${trackId}` });
      }
      toast({ 
        title: '🗑️ Bulk Delete Complete!', 
        description: `${selectedTracks.length} tracks have been deleted.` 
      });
      setShowBulkDeleteDialog(false);
      setSelectedTracks([]);
      fetchTracks();
    } catch (error) {
      console.error('Error bulk deleting:', error);
      toast({ title: 'Error deleting tracks', variant: 'destructive' });
    } finally {
      setBulkDeleting(false);
    }
  };

  const toggleTrackSelection = (trackId: number) => {
    setSelectedTracks(prev => 
      prev.includes(trackId) 
        ? prev.filter(id => id !== trackId)
        : [...prev, trackId]
    );
  };

  const toggleSelectAll = () => {
    if (selectedTracks.length === filteredTracks.length) {
      setSelectedTracks([]);
    } else {
      setSelectedTracks(filteredTracks.map(t => t._row_id));
    }
  };

  const formatDate = (timestamp?: number) => {
    if (!timestamp) return 'N/A';
    return new Date(timestamp * 1000).toLocaleDateString('en-IN', { 
      day: '2-digit', 
      month: 'short', 
      year: 'numeric'
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'live':
      case 'approved':
        return <Badge className="bg-green-500/20 text-green-400 border-green-500/30"><CheckCircle className="w-3 h-3 mr-1" />Live</Badge>;
      case 'pending':
        return <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30"><Clock className="w-3 h-3 mr-1" />Pending</Badge>;
      case 'rejected':
        return <Badge className="bg-red-500/20 text-red-400 border-red-500/30"><XCircle className="w-3 h-3 mr-1" />Rejected</Badge>;
      case 'review':
        return <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30"><Eye className="w-3 h-3 mr-1" />Review</Badge>;
      default:
        return <Badge className="bg-gray-500/20 text-gray-400">{status}</Badge>;
    }
  };

  const filteredTracks = tracks.filter(track => {
    const matchesSearch = !searchQuery || 
      track.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      track.singer?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      track.label?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || track.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const stats = {
    total: tracks.length,
    live: tracks.filter(t => t.status === 'live' || t.status === 'approved').length,
    pending: tracks.filter(t => t.status === 'pending').length,
    rejected: tracks.filter(t => t.status === 'rejected').length
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center">
          <div className="relative">
            <div className="w-16 h-16 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin mx-auto" />
            <Trash2 className="w-6 h-6 text-purple-400 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
          </div>
          <p className="text-gray-400 mt-4">Loading tracks...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header with Gradient */}
      <div className="relative overflow-hidden rounded-2xl">
        <div className="absolute inset-0 bg-gradient-to-r from-red-600/20 via-orange-600/20 to-red-600/20 animate-gradient-shift" />
        <div className="absolute inset-0 opacity-20">
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-red-500/30 rounded-full blur-3xl animate-blob" />
          <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-orange-500/30 rounded-full blur-3xl animate-blob animation-delay-2000" />
        </div>
        
        <div className="relative p-6 sm:p-8 glass-morphism border-white/10">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="flex items-center gap-4">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-red-500 to-orange-500 rounded-2xl blur-lg opacity-50 animate-pulse" />
                <div className="relative w-16 h-16 rounded-2xl bg-gradient-to-br from-red-500 via-orange-500 to-red-600 flex items-center justify-center shadow-xl shadow-red-500/30">
                  <Trash2 className="w-8 h-8 text-white" />
                </div>
              </div>
              <div>
                <h2 className="text-2xl sm:text-3xl font-bold text-white flex items-center gap-2">
                  Track Delete Manager
                  <Sparkles className="w-6 h-6 text-yellow-400 animate-pulse" />
                </h2>
                <p className="text-gray-300 mt-1 flex items-center gap-2">
                  <Shield className="w-4 h-4 text-red-400" />
                  Permanently delete tracks from the system
                </p>
              </div>
            </div>
            
            <div className="flex gap-2">
              <Button onClick={fetchTracks} variant="outline" className="border-red-500/30 text-red-400 hover:bg-red-500/10">
                <RefreshCw className="w-4 h-4 mr-2" />
                Refresh
              </Button>
              {selectedTracks.length > 0 && (
                <Button 
                  variant="destructive" 
                  onClick={() => setShowBulkDeleteDialog(true)}
                  className="bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 animate-pulse shadow-lg shadow-red-500/30"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete Selected ({selectedTracks.length})
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Tracks', value: stats.total, color: 'from-purple-500 to-pink-500', icon: Music },
          { label: 'Live', value: stats.live, color: 'from-green-500 to-emerald-500', icon: CheckCircle },
          { label: 'Pending', value: stats.pending, color: 'from-yellow-500 to-orange-500', icon: Clock },
          { label: 'Rejected', value: stats.rejected, color: 'from-red-500 to-pink-500', icon: XCircle },
        ].map((stat, i) => (
          <Card key={i} className="glass-morphism border-white/10 hover:border-white/20 transition-all hover:scale-105 group cursor-pointer">
            <CardContent className="p-4 text-center">
              <div className={`w-10 h-10 mx-auto mb-2 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg`}>
                <stat.icon className="w-5 h-5 text-white" />
              </div>
              <p className={`text-2xl sm:text-3xl font-bold bg-gradient-to-r ${stat.color} bg-clip-text text-transparent`}>
                {stat.value}
              </p>
              <p className="text-gray-400 text-xs sm:text-sm">{stat.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Search and Filters */}
      <Card className="glass-morphism border-white/10">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by title, artist, or label..."
                className="pl-10 bg-white/5 border-white/10 focus:border-red-500/50"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-40 bg-white/5 border-white/10">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Filter Status" />
              </SelectTrigger>
              <SelectContent className="bg-slate-900 border-white/10">
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="live">Live</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
                <SelectItem value="review">Under Review</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Select All */}
      {filteredTracks.length > 0 && (
        <div className="flex items-center gap-3 p-3 bg-white/5 rounded-lg border border-white/10">
          <Checkbox 
            checked={selectedTracks.length === filteredTracks.length && filteredTracks.length > 0}
            onCheckedChange={toggleSelectAll}
          />
          <span className="text-sm text-gray-300">
            Select All ({filteredTracks.length} tracks)
          </span>
          {selectedTracks.length > 0 && (
            <Badge className="bg-red-500/20 text-red-400 border-red-500/30">
              {selectedTracks.length} selected
            </Badge>
          )}
        </div>
      )}

      {/* Tracks List */}
      <ScrollArea className="h-[500px]">
        <div className="space-y-3">
          {filteredTracks.length === 0 ? (
            <Card className="glass-morphism border-white/10">
              <CardContent className="p-8 text-center">
                <Music className="w-12 h-12 text-gray-500 mx-auto mb-3" />
                <p className="text-gray-400">No tracks found</p>
              </CardContent>
            </Card>
          ) : (
            filteredTracks.map((track, index) => (
              <Card 
                key={track._row_id} 
                className={`glass-morphism border-white/10 hover:border-red-500/30 transition-all animate-slide-up group ${
                  selectedTracks.includes(track._row_id) ? 'border-red-500/50 bg-red-500/10' : ''
                }`}
                style={{ animationDelay: `${index * 0.03}s` }}
              >
                <CardContent className="p-4">
                  <div className="flex items-center gap-4">
                    {/* Checkbox */}
                    <Checkbox 
                      checked={selectedTracks.includes(track._row_id)}
                      onCheckedChange={() => toggleTrackSelection(track._row_id)}
                      className="border-red-500/50 data-[state=checked]:bg-red-500"
                    />
                    
                    {/* Cover Art */}
                    <div className="relative flex-shrink-0">
                      <div className="w-14 h-14 rounded-lg overflow-hidden bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center">
                        {track.cover_art ? (
                          <img 
                            src={track.cover_art} 
                            alt={track.title} 
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <Music className="w-6 h-6 text-purple-400" />
                        )}
                      </div>
                      <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-gradient-to-r from-red-500 to-orange-500 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <Trash2 className="w-3 h-3 text-white" />
                      </div>
                    </div>

                    {/* Track Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-semibold text-white truncate">{track.title}</h3>
                        {getStatusBadge(track.status)}
                      </div>
                      <p className="text-sm text-gray-400 truncate flex items-center gap-1">
                        <User className="w-3 h-3" />
                        {track.singer || 'Unknown Artist'}
                        {track.label && <span className="text-purple-400">• {track.label}</span>}
                      </p>
                      <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {formatDate(track._created_at)}
                        </span>
                        {track.streams && (
                          <span className="flex items-center gap-1">
                            <Play className="w-3 h-3" />
                            {track.streams.toLocaleString()} streams
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Delete Button */}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => { setTrackToDelete(track); setShowDeleteDialog(true); }}
                      className="border-red-500/30 text-red-400 hover:bg-red-500/20 hover:text-red-300 hover:border-red-500/50 transition-all group-hover:scale-105"
                    >
                      <Trash2 className="w-4 h-4 mr-1" />
                      Delete
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </ScrollArea>

      {/* Single Delete Confirmation Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent className="bg-gradient-to-br from-slate-900 via-red-900/20 to-slate-900 border-red-500/30 max-w-md">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-white" />
              </div>
              Delete Track
            </DialogTitle>
            <DialogDescription className="text-gray-400">
              This action cannot be undone. The track will be permanently deleted.
            </DialogDescription>
          </DialogHeader>
          
          {trackToDelete && (
            <div className="p-4 bg-red-500/10 rounded-xl border border-red-500/30 my-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-lg overflow-hidden bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center flex-shrink-0">
                  {trackToDelete.cover_art ? (
                    <img 
                      src={trackToDelete.cover_art} 
                      alt={trackToDelete.title} 
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Music className="w-5 h-5 text-purple-400" />
                  )}
                </div>
                <div>
                  <h4 className="font-semibold text-white">{trackToDelete.title}</h4>
                  <p className="text-sm text-gray-400">{trackToDelete.singer || 'Unknown Artist'}</p>
                </div>
              </div>
            </div>
          )}

          <DialogFooter className="gap-2">
            <Button 
              variant="outline" 
              onClick={() => setShowDeleteDialog(false)}
              className="border-white/20"
            >
              Cancel
            </Button>
            <Button 
              variant="destructive" 
              onClick={handleDeleteTrack}
              disabled={deleting !== null}
              className="bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700"
            >
              {deleting !== null ? (
                <Loader className="w-4 h-4 animate-spin mr-2" />
              ) : (
                <Trash2 className="w-4 h-4 mr-2" />
              )}
              Delete Permanently
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Bulk Delete Confirmation Dialog */}
      <Dialog open={showBulkDeleteDialog} onOpenChange={setShowBulkDeleteDialog}>
        <DialogContent className="bg-gradient-to-br from-slate-900 via-red-900/20 to-slate-900 border-red-500/30 max-w-md">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center animate-pulse">
                <AlertCircle className="w-5 h-5 text-white" />
              </div>
              Bulk Delete - {selectedTracks.length} Tracks
            </DialogTitle>
            <DialogDescription className="text-gray-400">
              You are about to permanently delete {selectedTracks.length} tracks. This action cannot be undone!
            </DialogDescription>
          </DialogHeader>
          
          <div className="p-4 bg-red-500/10 rounded-xl border border-red-500/30 my-4">
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center">
                <Trash2 className="w-7 h-7 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold text-red-400">{selectedTracks.length}</p>
                <p className="text-sm text-gray-400">tracks will be deleted</p>
              </div>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button 
              variant="outline" 
              onClick={() => setShowBulkDeleteDialog(false)}
              className="border-white/20"
            >
              Cancel
            </Button>
            <Button 
              variant="destructive" 
              onClick={handleBulkDelete}
              disabled={bulkDeleting}
              className="bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700"
            >
              {bulkDeleting ? (
                <Loader className="w-4 h-4 animate-spin mr-2" />
              ) : (
                <Trash2 className="w-4 h-4 mr-2" />
              )}
              Delete All {selectedTracks.length} Tracks
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Styles */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes gradientShift {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        @keyframes blob {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(30px, -20px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.5s ease-out;
        }
        .animate-slide-up {
          animation: slideUp 0.4s ease-out forwards;
          opacity: 0;
        }
        .animate-gradient-shift {
          background-size: 200% 200%;
          animation: gradientShift 8s ease infinite;
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
      `}</style>
    </div>
  );
};

export default AdminTrackDelete;
