// @ts-nocheck
import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Music, Plus, Edit2, Eye, Check, X, Search, Filter, Play, DollarSign, Download, Sparkles, AlertTriangle, FileX, Ban, ShieldAlert, Copy, Zap, Bot, FileSearch, Layers, FileDown } from 'lucide-react';
import TrackDetailsDialogEnhanced from './TrackDetailsDialogEnhanced';
import AdminUploadDetailsViewer from './AdminUploadDetailsViewer';
import TrackPDFDownloader from './TrackPDFDownloader';

interface Track {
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
  audio_file?: string;
  album_name?: string;
  ai_status?: string;
  ai_platform?: string;
  ai_scan_date?: string;
}

interface AdminTracksProps {
  tracks: Track[];
  onApprove: (track: Track) => void;
  onReject: (track: Track, reason?: string) => void;
  onDelete: (track: Track) => void;
  onViewDetails: (track: Track) => void;
  onEditTrack?: (track: Track, data: { title: string; singer: string; genre: string; album_name: string }) => void;
  onAddEarnings?: (track: Track, amount: number) => void;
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

Your submission has been rejected due to copyright infringement. Our AI detection system identified copyrighted content within this track.

❌ Rejection Reason:
• Contains copyrighted material without proper licensing
• Original content ownership could not be verified
• May infringe on existing intellectual property rights

📋 Next Steps:
1. Remove copyrighted elements from your track
2. Obtain proper licensing/clearance
3. Resubmit with proof of ownership

⚠️ Royal Banjara Studio reserves the right to reject content that violates copyright policies.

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
📅 Date: ${new Date().toLocaleDateString('en-IN')}

Dear Artist,

Your track has been rejected due to audio quality issues detected by our quality assurance system.

❌ Quality Issues Found:
• Audio bitrate below minimum standards (320kbps required)
• Detected clipping/distortion in audio waveform
• Background noise exceeds acceptable levels
• Poor mastering/mixing quality

📋 Requirements for Resubmission:
1. Audio Format: WAV/FLAC preferred, MP3 at 320kbps minimum
2. Sample Rate: 44.1kHz or higher
3. Bit Depth: 16-bit or higher
4. Proper mastering and mixing

💡 Tip: Use professional mastering tools before resubmitting.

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
📅 Date: ${new Date().toLocaleDateString('en-IN')}

Dear Artist,

Your submission has been rejected due to incomplete or incorrect metadata information.

❌ Issues Detected:
• Missing or incorrect artist name
• Incomplete track information
• Cover art does not meet specifications
• Genre/category mismatch
• ISRC/UPC code issues

📋 Required Metadata:
1. Correct artist name (as registered)
2. Track title (no special characters)
3. Cover art: 3000x3000px, JPG/PNG format
4. Proper genre classification
5. Valid release date

🔄 Please correct the metadata and resubmit.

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
📅 Date: ${new Date().toLocaleDateString('en-IN')}

Dear Artist,

Your track has been rejected due to content that violates our community guidelines and platform policies.

❌ Policy Violations:
• Explicit content without proper labeling
• Hate speech or discriminatory content
• Content promoting illegal activities
• Inappropriate language/themes

📋 Content Guidelines:
1. Mark explicit content appropriately
2. Avoid hate speech and discrimination
3. No promotion of illegal activities
4. Follow platform-specific requirements

⚠️ Repeated violations may result in account suspension.

— Royal Banjara Studio Team`
  },
  {
    id: 'duplicate',
    icon: Copy,
    title: 'Duplicate Submission',
    color: 'from-blue-500 to-cyan-600',
    reason: `🔄 TRACK REJECTED - DUPLICATE CONTENT

📀 Track: "${trackName}"
🆔 Catalog ID: ${catalogId}
📅 Date: ${new Date().toLocaleDateString('en-IN')}

Dear Artist,

This track has been identified as a duplicate submission in our system.

❌ Duplicate Detection:
• Similar track already exists in database
• Audio fingerprint matches existing release
• Possible re-upload of previously distributed content

📋 What to Do:
1. Check your existing releases
2. If this is a new version, rename it appropriately
3. Contact support if you believe this is an error

💡 Each track should be unique. Remixes/versions should be clearly labeled.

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
📅 Date: ${new Date().toLocaleDateString('en-IN')}

Dear Artist,

Your track submission has been reviewed and could not be approved at this time.

Please review the submission guidelines and resubmit your track after making necessary corrections.

For assistance, contact our support team.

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

export default function AdminTracksNew({ tracks, onApprove, onReject, onDelete, onViewDetails, onEditTrack, onAddEarnings }: AdminTracksProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showEarningsDialog, setShowEarningsDialog] = useState(false);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [showDetailsDialog, setShowDetailsDialog] = useState(false);
  const [showUploadDetailsDialog, setShowUploadDetailsDialog] = useState(false);
  const [showPDFDialog, setShowPDFDialog] = useState(false);
  const [selectedTrack, setSelectedTrack] = useState<Track | null>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<string>('');
  const [customRejectReason, setCustomRejectReason] = useState('');
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);

  // Edit form state
  const [editTitle, setEditTitle] = useState('');
  const [editSinger, setEditSinger] = useState('');
  const [editGenre, setEditGenre] = useState('');
  const [editAlbum, setEditAlbum] = useState('');
  const [earningsAmount, setEarningsAmount] = useState('');

  // Add track form state
  const [newTitle, setNewTitle] = useState('');
  const [newSinger, setNewSinger] = useState('');
  const [newGenre, setNewGenre] = useState('');
  const [newAlbum, setNewAlbum] = useState('');

  const filteredTracks = tracks.filter(track => {
    const matchesSearch = track.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         track.singer?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || track.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const stats = {
    total: tracks.length,
    pending: tracks.filter(t => t.status === 'pending').length,
    live: tracks.filter(t => t.status === 'live' || t.status === 'approved').length,
    rejected: tracks.filter(t => t.status === 'rejected').length
  };

  const openEditDialog = (track: Track) => {
    setSelectedTrack(track);
    setEditTitle(track.title);
    setEditSinger(track.singer || '');
    setEditGenre(track.genre || '');
    setEditAlbum(track.album_name || '');
    setShowEditDialog(true);
  };

  const openEarningsDialog = (track: Track) => {
    setSelectedTrack(track);
    setEarningsAmount('');
    setShowEarningsDialog(true);
  };

  const handleEditTrack = () => {
    if (!selectedTrack || !editTitle) return;
    if (onEditTrack) {
      onEditTrack(selectedTrack, {
        title: editTitle,
        singer: editSinger,
        genre: editGenre,
        album_name: editAlbum
      });
    }
    setShowEditDialog(false);
    setSelectedTrack(null);
  };

  const handleAddEarnings = () => {
    if (!selectedTrack || !earningsAmount) return;
    if (onAddEarnings) {
      onAddEarnings(selectedTrack, Number(earningsAmount));
    }
    setShowEarningsDialog(false);
    setSelectedTrack(null);
    setEarningsAmount('');
  };

  const handleAddTrack = () => {
    if (!newTitle || !newSinger) return;
    setShowAddDialog(false);
    setNewTitle('');
    setNewSinger('');
    setNewGenre('');
    setNewAlbum('');
  };

  // Open reject dialog with templates
  const openRejectDialog = (track: Track) => {
    setSelectedTrack(track);
    setSelectedTemplate('');
    setCustomRejectReason('');
    setShowRejectDialog(true);
  };

  // Open details dialog with enhanced view
  const openDetailsDialog = (track: Track) => {
    setSelectedTrack(track);
    setShowDetailsDialog(true);
  };

  // Open upload details dialog
  const openUploadDetailsDialog = (track: Track) => {
    setSelectedTrack(track);
    setShowUploadDetailsDialog(true);
  };

  // Handle approval from details dialog
  const handleApproveFromDetails = (track: Track) => {
    onApprove(track);
    setShowDetailsDialog(false);
  };

  // Handle rejection from details dialog
  const handleRejectFromDetails = (track: Track, reason: string) => {
    onReject(track, reason);
    setShowDetailsDialog(false);
  };

  // Get catalog ID for track - use stored or generate consistent
  const getCatalogId = (track: Track) => {
    return (track as Record<string, unknown>).catalog_id as string || generateCatalogId(track._row_id, (track as Record<string, unknown>)._created_at as number);
  };

  // Handle template selection
  const handleTemplateSelect = (templateId: string) => {
    if (!selectedTrack) return;
    
    setIsGeneratingAI(true);
    setSelectedTemplate(templateId);
    
    // Simulate AI generation delay for effect
    setTimeout(() => {
      const catalogId = getCatalogId(selectedTrack);
      const templates = getRejectTemplates(selectedTrack.title, catalogId);
      const template = templates.find(t => t.id === templateId);
      
      if (template) {
        setCustomRejectReason(template.reason);
      }
      setIsGeneratingAI(false);
    }, 500);
  };

  // Handle reject with reason
  const handleRejectWithReason = () => {
    if (!selectedTrack || !customRejectReason.trim()) return;
    onReject(selectedTrack, customRejectReason);
    setShowRejectDialog(false);
    setSelectedTrack(null);
    setSelectedTemplate('');
    setCustomRejectReason('');
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      pending: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
      live: 'bg-green-500/20 text-green-400 border-green-500/30',
      rejected: 'bg-red-500/20 text-red-400 border-red-500/30'
    };
    return styles[status as keyof typeof styles] || styles.pending;
  };

  return (
    <div className="space-y-4">
      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Card className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border-blue-500/30">
          <CardContent className="p-4">
            <Music className="w-5 h-5 text-blue-400 mb-1" />
            <p className="text-2xl font-bold text-white">{stats.total}</p>
            <p className="text-xs text-gray-400">Total Tracks</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-yellow-500/20 to-orange-500/20 border-yellow-500/30">
          <CardContent className="p-4">
            <Filter className="w-5 h-5 text-yellow-400 mb-1" />
            <p className="text-2xl font-bold text-white">{stats.pending}</p>
            <p className="text-xs text-gray-400">Pending</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 border-green-500/30">
          <CardContent className="p-4">
            <Check className="w-5 h-5 text-green-400 mb-1" />
            <p className="text-2xl font-bold text-white">{stats.live}</p>
            <p className="text-xs text-gray-400">Live</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-red-500/20 to-rose-500/20 border-red-500/30">
          <CardContent className="p-4">
            <X className="w-5 h-5 text-red-400 mb-1" />
            <p className="text-2xl font-bold text-white">{stats.rejected}</p>
            <p className="text-xs text-gray-400">Rejected</p>
          </CardContent>
        </Card>
      </div>

      {/* Filter Bar */}
      <Card className="glass-morphism">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Search tracks by title or artist..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-white/5 border-white/10 pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="bg-white/5 border-white/10 w-full sm:w-40">
                <SelectValue placeholder="Filter Status" />
              </SelectTrigger>
              <SelectContent className="bg-card">
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="live">Live</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
            <Button
              onClick={() => setShowAddDialog(true)}
              className="bg-gradient-to-r from-green-600 to-emerald-600 hover:scale-105 transition-transform"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Track
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Tracks List */}
      <div className="grid gap-3">
        {filteredTracks.length === 0 ? (
          <Card className="glass-morphism">
            <CardContent className="p-8 text-center text-gray-400">
              <Music className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>No tracks found</p>
            </CardContent>
          </Card>
        ) : (
          filteredTracks.map(track => (
            <Card key={track._row_id} className="glass-morphism hover:border-purple-500/30 transition-all hover:scale-[1.01]">
              <CardContent className="p-4">
                <div className="flex gap-4">
                  {/* Cover Art */}
                  <div className="relative flex-shrink-0">
                    {track.cover_art ? (
                      <img 
                        src={track.cover_art + '?w=80'} 
                        alt={track.title}
                        className="w-20 h-20 rounded-lg object-cover"
                      />
                    ) : (
                      <div className="w-20 h-20 rounded-lg bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center">
                        <Music className="w-8 h-8 text-purple-400" />
                      </div>
                    )}
                    <Badge className={`absolute -top-2 -right-2 ${getStatusBadge(track.status)}`}>
                      {track.status}
                    </Badge>
                  </div>

                  {/* Track Info */}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-white text-lg mb-1 truncate">{track.title}</h3>
                    <p className="text-sm text-gray-400 mb-1">Artist: {track.singer || 'Unknown'}</p>
                    <p className="text-xs text-gray-500 mb-2">
                      {track.genre && <span className="mr-2">Genre: {track.genre}</span>}
                      {track.album_name && <span>Album: {track.album_name}</span>}
                    </p>
                    
                    {/* Stats */}
                    <div className="flex flex-wrap gap-3 text-xs">
                      <div className="flex items-center gap-1 text-gray-400">
                        <Play className="w-3 h-3" />
                        <span>{track.streams?.toLocaleString() || 0} streams</span>
                      </div>
                      <div className="flex items-center gap-1 text-green-400">
                        <DollarSign className="w-3 h-3" />
                        <span>₹{(track.earnings || 0).toFixed(2)}</span>
                      </div>
                      {track.rejection_reason && (
                        <div className="text-red-400 text-xs truncate max-w-xs">
                          Reason: {track.rejection_reason}
                        </div>
                      )}
                    </div>
                    
                    {/* AI Content Badge */}
                    {track.ai_status && (
                      <div className="flex items-center gap-2 mt-2">
                        {track.ai_status === 'declared_ai' || track.ai_status === 'confirmed_ai' ? (
                          <Badge className="bg-gradient-to-r from-cyan-500/30 to-blue-500/30 text-cyan-300 border-cyan-500/50 text-[10px] animate-pulse">
                            <Bot className="w-3 h-3 mr-1" />
                            🤖 AI Content
                            {track.ai_platform && ` • ${track.ai_platform}`}
                          </Badge>
                        ) : track.ai_status === 'flagged' ? (
                          <Badge className="bg-orange-500/20 text-orange-400 border-orange-500/30 text-[10px]">
                            <AlertTriangle className="w-3 h-3 mr-1" />
                            ⚠️ AI Flagged
                          </Badge>
                        ) : track.ai_status === 'cleared' ? (
                          <Badge className="bg-green-500/20 text-green-400 border-green-500/30 text-[10px]">
                            <Check className="w-3 h-3 mr-1" />
                            ✅ Human Created
                          </Badge>
                        ) : null}
                      </div>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-col gap-2 flex-shrink-0">
                    <Button
                      size="sm"
                      onClick={() => openDetailsDialog(track)}
                      className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 hover:scale-105 transition-all shadow-lg shadow-blue-500/30"
                    >
                      <Eye className="w-3 h-3 mr-1" />
                      View Details
                    </Button>

                    <Button
                      size="sm"
                      onClick={() => openUploadDetailsDialog(track)}
                      className="bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-700 hover:to-fuchsia-700 hover:scale-105 transition-all shadow-lg shadow-violet-500/30"
                    >
                      <FileSearch className="w-3 h-3 mr-1" />
                      Upload Details
                    </Button>

                    {/* PDF Download Button - NEW */}
                    <Button
                      size="sm"
                      onClick={() => {
                        setSelectedTrack(track);
                        setShowPDFDialog(true);
                      }}
                      className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 hover:scale-105 transition-all shadow-lg shadow-emerald-500/30"
                    >
                      <FileDown className="w-3 h-3 mr-1" />
                      PDF
                      <Badge className="ml-1 bg-white/20 text-[8px] px-1">NEW</Badge>
                    </Button>

                    {onEditTrack && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => openEditDialog(track)}
                        className="border-white/20 hover:bg-white/10"
                      >
                        <Edit2 className="w-3 h-3 mr-1" />
                        Edit
                      </Button>
                    )}

                    {onAddEarnings && (
                      <Button
                        size="sm"
                        onClick={() => openEarningsDialog(track)}
                        className="bg-green-600 hover:bg-green-700 hover:scale-105 transition-transform"
                      >
                        <DollarSign className="w-3 h-3 mr-1" />
                        Add Earnings
                      </Button>
                    )}
                    
                    {track.audio_file && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-white/20 hover:bg-white/10"
                        asChild
                      >
                        <a href={track.audio_file} download>
                          <Download className="w-3 h-3 mr-1" />
                          Audio
                        </a>
                      </Button>
                    )}

                    {track.status === 'pending' && (
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={() => onApprove(track)}
                          className="bg-green-600 hover:bg-green-700 hover:scale-105 transition-transform"
                        >
                          <Check className="w-3 h-3" />
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => openRejectDialog(track)}
                          className="bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 hover:scale-105 transition-all shadow-lg shadow-red-500/30"
                        >
                          <X className="w-3 h-3 mr-1" />
                          <Sparkles className="w-3 h-3" />
                        </Button>
                      </div>
                    )}

{/* Delete button removed as per request */}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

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
            <Button onClick={handleEditTrack} className="bg-blue-600 hover:bg-blue-700">Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Earnings Dialog */}
      <Dialog open={showEarningsDialog} onOpenChange={setShowEarningsDialog}>
        <DialogContent className="bg-card border-border max-w-md">
          <DialogHeader>
            <DialogTitle>Add Earnings</DialogTitle>
            <DialogDescription>Add earnings to {selectedTrack?.title}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="earnings">Amount (₹)</Label>
              <Input
                id="earnings"
                type="number"
                step="0.01"
                value={earningsAmount}
                onChange={(e) => setEarningsAmount(e.target.value)}
                placeholder="Enter amount"
                className="bg-white/5 border-white/10"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEarningsDialog(false)}>Cancel</Button>
            <Button onClick={handleAddEarnings} className="bg-green-600 hover:bg-green-700">Add Earnings</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Track Dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="bg-card border-border max-w-md">
          <DialogHeader>
            <DialogTitle>Add New Track</DialogTitle>
            <DialogDescription>Create a new track entry</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="new-title">Title *</Label>
              <Input
                id="new-title"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Enter track title"
                className="bg-white/5 border-white/10"
              />
            </div>
            <div>
              <Label htmlFor="new-singer">Artist *</Label>
              <Input
                id="new-singer"
                value={newSinger}
                onChange={(e) => setNewSinger(e.target.value)}
                placeholder="Enter artist name"
                className="bg-white/5 border-white/10"
              />
            </div>
            <div>
              <Label htmlFor="new-genre">Genre</Label>
              <Input
                id="new-genre"
                value={newGenre}
                onChange={(e) => setNewGenre(e.target.value)}
                placeholder="Enter genre"
                className="bg-white/5 border-white/10"
              />
            </div>
            <div>
              <Label htmlFor="new-album">Album</Label>
              <Input
                id="new-album"
                value={newAlbum}
                onChange={(e) => setNewAlbum(e.target.value)}
                placeholder="Enter album name"
                className="bg-white/5 border-white/10"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddDialog(false)}>Cancel</Button>
            <Button 
              onClick={handleAddTrack} 
              disabled={!newTitle || !newSinger}
              className="bg-green-600 hover:bg-green-700"
            >
              Add Track
            </Button>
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
                <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-red-400 via-rose-400 to-pink-400 bg-clip-text text-transparent">
                  AI Rejection Templates
                </DialogTitle>
                <DialogDescription className="text-gray-400">
                  Select a template for automatic rejection with professional formatting
                </DialogDescription>
              </div>
            </div>
            
            {/* Track Info Card */}
            {selectedTrack && (
              <div className="mt-4 p-4 rounded-xl bg-gradient-to-r from-purple-500/10 via-pink-500/10 to-red-500/10 border border-purple-500/20">
                <div className="flex items-center gap-4">
                  {selectedTrack.cover_art ? (
                    <img 
                      src={selectedTrack.cover_art + '?w=60'} 
                      alt={selectedTrack.title}
                      className="w-14 h-14 rounded-lg object-cover ring-2 ring-purple-500/30"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-lg bg-gradient-to-br from-purple-500/30 to-pink-500/30 flex items-center justify-center">
                      <Music className="w-6 h-6 text-purple-400" />
                    </div>
                  )}
                  <div className="flex-1">
                    <h4 className="font-semibold text-white text-lg">{selectedTrack.title}</h4>
                    <p className="text-sm text-gray-400">Artist: {selectedTrack.singer || 'Unknown'}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge className="bg-gradient-to-r from-purple-500/30 to-pink-500/30 text-purple-300 border-purple-500/30 text-xs">
                        🆔 {getCatalogId(selectedTrack)}
                      </Badge>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </DialogHeader>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 py-4">
            {/* Templates Selection */}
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
                        className={`w-full p-4 rounded-xl text-left transition-all duration-300 border group ${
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
                            <h4 className={`font-semibold ${isSelected ? 'text-white' : 'text-gray-200'}`}>
                              {template.title}
                            </h4>
                            <p className={`text-xs ${isSelected ? 'text-white/70' : 'text-gray-500'}`}>
                              AI-generated professional template
                            </p>
                          </div>
                          {isSelected && (
                            <Check className="w-5 h-5 text-white animate-bounce" />
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </ScrollArea>
            </div>

            {/* Preview/Edit Section */}
            <div className="space-y-3">
              <Label className="text-sm font-semibold text-gray-300 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-pink-400" />
                Rejection Message Preview
                {isGeneratingAI && (
                  <span className="ml-2 text-xs text-yellow-400 animate-pulse flex items-center gap-1">
                    <Zap className="w-3 h-3" />
                    AI Generating...
                  </span>
                )}
              </Label>
              <div className="relative">
                <Textarea
                  value={customRejectReason}
                  onChange={(e) => setCustomRejectReason(e.target.value)}
                  placeholder="Select a template above or write a custom rejection reason..."
                  className={`min-h-[300px] bg-gradient-to-br from-gray-800/50 to-gray-900/50 border-white/10 focus:border-red-500/50 text-sm font-mono transition-all duration-300 ${
                    isGeneratingAI ? 'animate-pulse border-yellow-500/50' : ''
                  }`}
                />
                {customRejectReason && (
                  <div className="absolute top-2 right-2">
                    <Badge className="bg-gradient-to-r from-green-500/30 to-emerald-500/30 text-green-400 border-green-500/30 text-xs">
                      ✓ Ready
                    </Badge>
                  </div>
                )}
              </div>
            </div>
          </div>

          <DialogFooter className="pt-4 border-t border-red-500/20 gap-2">
            <Button 
              variant="outline" 
              onClick={() => setShowRejectDialog(false)}
              className="border-white/20 hover:bg-white/10"
            >
              Cancel
            </Button>
            <Button 
              onClick={handleRejectWithReason} 
              disabled={!customRejectReason.trim() || isGeneratingAI}
              className="bg-gradient-to-r from-red-600 via-rose-600 to-pink-600 hover:from-red-700 hover:via-rose-700 hover:to-pink-700 shadow-lg shadow-red-500/30 transition-all hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <X className="w-4 h-4 mr-2" />
              Reject Track
              <Sparkles className="w-4 h-4 ml-2" />
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Enhanced Track Details Dialog */}
      <TrackDetailsDialogEnhanced
        track={selectedTrack}
        open={showDetailsDialog}
        onClose={() => setShowDetailsDialog(false)}
        onApprove={handleApproveFromDetails}
        onReject={handleRejectFromDetails}
      />

      {/* Upload Details Viewer Dialog */}
      <AdminUploadDetailsViewer
        track={selectedTrack}
        open={showUploadDetailsDialog}
        onClose={() => setShowUploadDetailsDialog(false)}
      />

      {/* PDF Downloader Dialog - NEW */}
      <TrackPDFDownloader
        track={selectedTrack}
        isOpen={showPDFDialog}
        onClose={() => setShowPDFDialog(false)}
      />
    </div>
  );
}
