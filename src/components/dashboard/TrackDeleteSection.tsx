// @ts-nocheck
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Checkbox } from '@/components/ui/checkbox';
import { 
  Trash2, Search, Music, AlertTriangle, Loader, CheckCircle, 
  XCircle, RefreshCw, Play, User, Calendar, Eye,
  Sparkles, Shield, Clock, AlertCircle, Crown
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import db from '@/lib/shared/kliv-database.js';
import auth from '@/lib/shared/kliv-auth.js';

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

const TrackDeleteSection = () => {
  const { toast } = useToast();
  const [tracks, setTracks] = useState<Track[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTracks, setSelectedTracks] = useState<number[]>([]);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showBulkDeleteDialog, setShowBulkDeleteDialog] = useState(false);
  const [trackToDelete, setTrackToDelete] = useState<Track | null>(null);
  const [bulkDeleting, setBulkDeleting] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    const init = async () => {
      const user = await auth.getUser();
      if (user) {
        const uid = user.userUuid || user.uuid;
        setUserId(uid);
        fetchTracks(uid);
      } else {
        setLoading(false);
      }
    };
    init();
  }, []);

  const fetchTracks = async (uid: string) => {
    try {
      const data = await db.query('tracks', { 
        _created_by: `eq.${uid}`,
        order: '_created_at.desc' 
      });
      setTracks(data || []);
    } catch (error) {
      console.error('Error fetching tracks:', error);
      toast({ title: 'Error loading tracks', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteTrack = async () => {
    if (!trackToDelete || !userId) return;
    setDeleting(trackToDelete._row_id);
    try {
      await db.delete('tracks', { _row_id: `eq.${trackToDelete._row_id}` });
      toast({ 
        title: '🗑️ Track Deleted!', 
        description: `"${trackToDelete.title}" has been deleted successfully.` 
      });
      setShowDeleteDialog(false);
      setTrackToDelete(null);
      fetchTracks(userId);
    } catch (error) {
      console.error('Error deleting track:', error);
      toast({ title: 'Error deleting track', variant: 'destructive' });
    } finally {
      setDeleting(null);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedTracks.length === 0 || !userId) return;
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
      fetchTracks(userId);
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
    return !searchQuery || 
      track.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      track.singer?.toLowerCase().includes(searchQuery.toLowerCase());
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center">
          <div className="relative">
            <div className="w-16 h-16 border-4 border-red-500/30 border-t-red-500 rounded-full animate-spin mx-auto" />
            <Trash2 className="w-6 h-6 text-red-400 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
          </div>
          <p className="text-gray-400 mt-4">Loading your tracks...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="relative overflow-hidden rounded-2xl">
        <div className="absolute inset-0 bg-gradient-to-r from-red-600/20 via-orange-600/20 to-red-600/20 animate-gradient-shift" />
        <div className="absolute inset-0 opacity-20">
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-red-500/30 rounded-full blur-3xl animate-blob" />
        </div>
        
        <div className="relative p-6 glass-morphism border-white/10">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="flex items-center gap-4">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-red-500 to-orange-500 rounded-2xl blur-lg opacity-50 animate-pulse" />
                <div className="relative w-14 h-14 rounded-2xl bg-gradient-to-br from-red-500 via-orange-500 to-red-600 flex items-center justify-center shadow-xl shadow-red-500/30">
                  <Trash2 className="w-7 h-7 text-white" />
                </div>
              </div>
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
                  Delete My Tracks
                  <Sparkles className="w-5 h-5 text-yellow-400 animate-pulse" />
                </h2>
                <p className="text-gray-300 text-sm mt-1 flex items-center gap-2">
                  <Shield className="w-4 h-4 text-red-400" />
                  Manage and delete your uploaded tracks
                </p>
              </div>
            </div>
            
            <div className="flex gap-2">
              <Button 
                onClick={() => userId && fetchTracks(userId)} 
                variant="outline" 
                size="sm"
                className="border-red-500/30 text-red-400 hover:bg-red-500/10"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Refresh
              </Button>
              {selectedTracks.length > 0 && (
                <Button 
                  variant="destructive" 
                  size="sm"
                  onClick={() => setShowBulkDeleteDialog(true)}
                  className="bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 animate-pulse"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete ({selectedTracks.length})
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Card className="glass-morphism border-white/10 hover:scale-105 transition-transform">
          <CardContent className="p-4 text-center">
            <Music className="w-6 h-6 text-purple-400 mx-auto mb-2" />
            <p className="text-2xl font-bold text-white">{tracks.length}</p>
            <p className="text-xs text-gray-400">Total Tracks</p>
          </CardContent>
        </Card>
        <Card className="glass-morphism border-white/10 hover:scale-105 transition-transform">
          <CardContent className="p-4 text-center">
            <CheckCircle className="w-6 h-6 text-green-400 mx-auto mb-2" />
            <p className="text-2xl font-bold text-green-400">{tracks.filter(t => t.status === 'live' || t.status === 'approved').length}</p>
            <p className="text-xs text-gray-400">Live</p>
          </CardContent>
        </Card>
        <Card className="glass-morphism border-white/10 hover:scale-105 transition-transform">
          <CardContent className="p-4 text-center">
            <Clock className="w-6 h-6 text-yellow-400 mx-auto mb-2" />
            <p className="text-2xl font-bold text-yellow-400">{tracks.filter(t => t.status === 'pending').length}</p>
            <p className="text-xs text-gray-400">Pending</p>
          </CardContent>
        </Card>
        <Card className="glass-morphism border-white/10 hover:scale-105 transition-transform">
          <CardContent className="p-4 text-center">
            <XCircle className="w-6 h-6 text-red-400 mx-auto mb-2" />
            <p className="text-2xl font-bold text-red-400">{tracks.filter(t => t.status === 'rejected').length}</p>
            <p className="text-xs text-gray-400">Rejected</p>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <Card className="glass-morphism border-white/10">
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search your tracks..."
              className="pl-10 bg-white/5 border-white/10 focus:border-red-500/50"
            />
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
            <Badge className="bg-red-500/20 text-red-400 border-red-500/30 animate-pulse">
              {selectedTracks.length} selected
            </Badge>
          )}
        </div>
      )}

      {/* Tracks List */}
      <ScrollArea className="h-[400px]">
        <div className="space-y-2">
          {filteredTracks.length === 0 ? (
            <Card className="glass-morphism border-white/10">
              <CardContent className="p-8 text-center">
                <Music className="w-12 h-12 text-gray-500 mx-auto mb-3" />
                <p className="text-gray-400">{tracks.length === 0 ? 'No tracks uploaded yet' : 'No tracks found'}</p>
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
                <CardContent className="p-3">
                  <div className="flex items-center gap-3">
                    {/* Checkbox */}
                    <Checkbox 
                      checked={selectedTracks.includes(track._row_id)}
                      onCheckedChange={() => toggleTrackSelection(track._row_id)}
                      className="border-red-500/50 data-[state=checked]:bg-red-500"
                    />
                    
                    {/* Cover */}
                    <div className="w-12 h-12 rounded-lg overflow-hidden bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center flex-shrink-0">
                      {track.cover_art ? (
                        <img src={track.cover_art} alt={track.title} className="w-full h-full object-cover" />
                      ) : (
                        <Music className="w-5 h-5 text-purple-400" />
                      )}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-semibold text-white text-sm truncate">{track.title}</h3>
                        {getStatusBadge(track.status)}
                      </div>
                      <p className="text-xs text-gray-400 truncate">
                        {track.singer || 'Unknown Artist'} • {formatDate(track._created_at)}
                      </p>
                    </div>

                    {/* Delete Button */}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => { setTrackToDelete(track); setShowDeleteDialog(true); }}
                      className="border-red-500/30 text-red-400 hover:bg-red-500/20 hover:text-red-300 opacity-70 group-hover:opacity-100 transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </ScrollArea>

      {/* Delete Confirmation Dialog */}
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
              Are you sure? This track will be permanently deleted.
            </DialogDescription>
          </DialogHeader>
          
          {trackToDelete && (
            <div className="p-4 bg-red-500/10 rounded-xl border border-red-500/30 my-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-lg overflow-hidden bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center flex-shrink-0">
                  {trackToDelete.cover_art ? (
                    <img src={trackToDelete.cover_art} alt={trackToDelete.title} className="w-full h-full object-cover" />
                  ) : (
                    <Music className="w-5 h-5 text-purple-400" />
                  )}
                </div>
                <div>
                  <h4 className="font-semibold text-white">{trackToDelete.title}</h4>
                  <p className="text-sm text-gray-400">{trackToDelete.singer}</p>
                </div>
              </div>
            </div>
          )}

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowDeleteDialog(false)} className="border-white/20">
              Cancel
            </Button>
            <Button 
              variant="destructive" 
              onClick={handleDeleteTrack}
              disabled={deleting !== null}
              className="bg-gradient-to-r from-red-600 to-orange-600"
            >
              {deleting !== null ? (
                <Loader className="w-4 h-4 animate-spin mr-2" />
              ) : (
                <Trash2 className="w-4 h-4 mr-2" />
              )}
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Bulk Delete Dialog */}
      <Dialog open={showBulkDeleteDialog} onOpenChange={setShowBulkDeleteDialog}>
        <DialogContent className="bg-gradient-to-br from-slate-900 via-red-900/20 to-slate-900 border-red-500/30 max-w-md">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center animate-pulse">
                <AlertCircle className="w-5 h-5 text-white" />
              </div>
              Delete {selectedTracks.length} Tracks
            </DialogTitle>
            <DialogDescription className="text-gray-400">
              This action cannot be undone!
            </DialogDescription>
          </DialogHeader>
          
          <div className="p-4 bg-red-500/10 rounded-xl border border-red-500/30 my-4 text-center">
            <Trash2 className="w-12 h-12 text-red-400 mx-auto mb-2" />
            <p className="text-2xl font-bold text-red-400">{selectedTracks.length}</p>
            <p className="text-sm text-gray-400">tracks will be deleted</p>
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowBulkDeleteDialog(false)} className="border-white/20">
              Cancel
            </Button>
            <Button 
              variant="destructive" 
              onClick={handleBulkDelete}
              disabled={bulkDeleting}
              className="bg-gradient-to-r from-red-600 to-orange-600"
            >
              {bulkDeleting ? (
                <Loader className="w-4 h-4 animate-spin mr-2" />
              ) : (
                <Trash2 className="w-4 h-4 mr-2" />
              )}
              Delete All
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
          from { opacity: 0; transform: translateY(15px); }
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
        .animate-fadeIn { animation: fadeIn 0.5s ease-out; }
        .animate-slide-up { animation: slideUp 0.4s ease-out forwards; opacity: 0; }
        .animate-gradient-shift { background-size: 200% 200%; animation: gradientShift 8s ease infinite; }
        .animate-blob { animation: blob 7s infinite; }
      `}</style>
    </div>
  );
};

export default TrackDeleteSection;
