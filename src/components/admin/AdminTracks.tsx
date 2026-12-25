// @ts-nocheck
import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { 
  Music, Play, Download, Check, X, Eye, Edit2, Trash2, Search, Filter,
  TrendingUp, Calendar, Disc3, Mic, DollarSign, Headphones,
  CheckCircle, Clock, AlertCircle, Zap, BarChart3, FileDown, Printer, Loader2
} from 'lucide-react';
import jsPDF from 'jspdf';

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
  language?: string;
  upc?: string;
  isrc?: string;
  created_at?: number;
}

interface AdminTracksProps {
  tracks: Track[];
  onApprove: (track: Track) => void;
  onReject: (track: Track) => void;
  onDelete: (track: Track) => void;
  onViewDetails: (track: Track) => void;
  onEditTrack?: (track: Track) => void;
}

export default function AdminTracks({ tracks, onApprove, onReject, onDelete, onViewDetails, onEditTrack }: AdminTracksProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [selectedGenre, setSelectedGenre] = useState('all');
  const [bulkMode, setBulkMode] = useState(false);
  const [selectedTracks, setSelectedTracks] = useState<number[]>([]);
  const [downloadingPdf, setDownloadingPdf] = useState<number | null>(null);

  const generateTrackPDF = (track: Track) => {
    setDownloadingPdf(track._row_id);
    
    setTimeout(() => {
      try {
        const doc = new jsPDF();
        const pageWidth = doc.internal.pageSize.getWidth();
        const pageHeight = doc.internal.pageSize.getHeight();
        const margin = 20;
        let y = margin;

        // Header with gradient-style background
        doc.setFillColor(147, 51, 234);
        doc.rect(0, 0, pageWidth, 45, 'F');
        
        // Logo
        try {
          doc.addImage('/content/brand/rb-logo.png', 'PNG', pageWidth / 2 - 20, y, 40, 25);
        } catch (e) {
          console.log('Logo not loaded');
        }
        
        y += 35;
        
        // Title
        doc.setFontSize(18);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(255, 255, 255);
        doc.text('TRACK DETAILS REPORT', pageWidth / 2, y, { align: 'center' });
        y += 8;
        
        doc.setFontSize(12);
        doc.setFont('helvetica', 'normal');
        doc.text('ROYAL BANJARA STUDIOS - ADMIN DASHBOARD', pageWidth / 2, y, { align: 'center' });
        y += 20;

        // Track Information Card
        doc.setFillColor(249, 250, 251);
        doc.roundedRect(margin - 5, y - 5, pageWidth - (margin - 5) * 2, 50, 5, 5, 'F');
        
        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(147, 51, 234);
        doc.text('TRACK INFORMATION', margin, y);
        y += 8;
        
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(100, 100, 100);
        
        // Two-column layout for details
        const col1 = margin;
        const col2 = pageWidth / 2 + 10;
        let y1 = y;
        let y2 = y;
        
        doc.text('Title:', col1, y1);
        doc.setTextColor(0, 0, 0);
        doc.text(track.title || 'N/A', col1 + 25, y1);
        y1 += 6;
        
        doc.setTextColor(100, 100, 100);
        doc.text('Artist:', col1, y1);
        doc.setTextColor(0, 0, 0);
        doc.text(track.singer || 'Unknown', col1 + 25, y1);
        y1 += 6;
        
        doc.setTextColor(100, 100, 100);
        doc.text('Album:', col1, y1);
        doc.setTextColor(0, 0, 0);
        doc.text(track.album_name || 'Single', col1 + 25, y1);
        y1 += 6;
        
        doc.setTextColor(100, 100, 100);
        doc.text('Genre:', col2, y2);
        doc.setTextColor(0, 0, 0);
        doc.text(track.genre || 'N/A', col2 + 25, y2);
        y2 += 6;
        
        doc.setTextColor(100, 100, 100);
        doc.text('Language:', col2, y2);
        doc.setTextColor(0, 0, 0);
        doc.text(track.language || 'N/A', col2 + 35, y2);
        y2 += 6;
        
        doc.setTextColor(100, 100, 100);
        doc.text('Status:', col2, y2);
        const statusColor = track.status === 'live' ? [34, 197, 94] : track.status === 'rejected' ? [239, 68, 68] : [234, 179, 8];
        doc.setTextColor(statusColor[0], statusColor[1], statusColor[2]);
        doc.setFont('helvetica', 'bold');
        doc.text((track.status || 'pending').toUpperCase(), col2 + 25, y2);
        doc.setFont('helvetica', 'normal');
        
        y = Math.max(y1, y2) + 15;

        // Identification Codes
        doc.setFillColor(147, 51, 234);
        doc.roundedRect(margin - 5, y - 5, pageWidth - (margin - 5) * 2, 30, 5, 5, 'F');
        
        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(255, 255, 255);
        doc.text('IDENTIFICATION CODES', margin, y);
        y += 8;
        
        doc.setFont('helvetica', 'normal');
        doc.setFont('courier', 'bold');
        doc.setTextColor(0, 0, 0);
        
        // Codes in columns
        const codeCol1 = margin;
        const codeCol2 = pageWidth / 2 + 10;
        
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(100, 100, 100);
        doc.text('Catalog ID:', codeCol1, y);
        doc.setFont('courier', 'bold');
        doc.setTextColor(147, 51, 234);
        doc.text(track._row_id?.toString() || 'Not Assigned', codeCol1 + 45, y);
        
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(100, 100, 100);
        doc.text('ISRC:', codeCol2, y);
        doc.setFont('courier', 'bold');
        doc.setTextColor(0, 0, 0);
        doc.text(track.isrc || 'Not Assigned', codeCol2 + 20, y);
        y += 7;
        
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(100, 100, 100);
        doc.text('UPC/EAN:', codeCol1, y);
        doc.setFont('courier', 'bold');
        doc.setTextColor(0, 0, 0);
        doc.text(track.upc || 'Not Assigned', codeCol1 + 45, y);
        
        y += 15;

        // Performance Statistics Card
        doc.setFillColor(239, 68, 68);
        doc.roundedRect(margin - 5, y - 5, pageWidth - (margin - 5) * 2, 40, 5, 5, 'F');
        
        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(255, 255, 255);
        doc.text('PERFORMANCE STATISTICS', margin, y);
        y += 10;
        
        // Stats grid
        const statPositions = [
          { x: margin, label: 'Total Streams', value: (track.streams || 0).toLocaleString() },
          { x: pageWidth / 4 + 10, label: 'Est. Earnings', value: '₹' + (track.earnings || 0).toLocaleString(), color: [34, 197, 94] },
          { x: pageWidth / 2 + 10, label: 'Created Date', value: track.created_at ? new Date(track.created_at * 1000).toLocaleDateString() : 'N/A' },
          { x: pageWidth * 0.75 + 10, label: 'Track ID', value: '#' + track._row_id }
        ];
        
        statPositions.forEach(stat => {
          doc.setFontSize(9);
          doc.setFont('helvetica', 'normal');
          doc.setTextColor(200, 200, 200);
          doc.text(stat.label, stat.x, y);
          
          doc.setFontSize(12);
          doc.setFont('helvetica', 'bold');
          if (stat.color) {
            doc.setTextColor(stat.color[0], stat.color[1], stat.color[2]);
          } else {
            doc.setTextColor(255, 255, 255);
          }
          doc.text(stat.value, stat.x, y + 7);
        });
        
        y += 25;

        // Rejection reason if exists
        if (track.rejection_reason) {
          doc.setFillColor(239, 68, 68);
          doc.roundedRect(margin - 5, y - 5, pageWidth - (margin - 5) * 2, 20, 5, 5, 'F');
          
          doc.setFontSize(10);
          doc.setFont('helvetica', 'bold');
          doc.setTextColor(255, 255, 255);
          doc.text('REJECTION REASON', margin, y);
          y += 6;
          
          doc.setFont('helvetica', 'normal');
          doc.text(track.rejection_reason, margin, y);
          y += 15;
        }

        // Footer with stylized design
        y = pageHeight - 30;
        doc.setFillColor(147, 51, 234);
        doc.rect(0, pageHeight - 30, pageWidth, 30, 'F');
        
        // Digital stamp
        try {
          doc.addImage('https://i.ibb.co/BKFMw8wg/IMG-20250312-WA0026.jpg', 'JPG', pageWidth - 40, pageHeight - 60, 28, 28);
        } catch (e) {
          console.log('Stamp not loaded');
        }
        
        doc.setFontSize(9);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(255, 255, 255);
        
        // Three-column footer
        doc.text('Royal Banjara Studios', margin, pageHeight - 20);
        doc.text('www.rbstudiosmusic.us.ci', margin, pageHeight - 12);
        
        doc.text('Generated: ' + new Date().toLocaleString(), pageWidth / 2, pageHeight - 20, { align: 'center' });
        doc.text('Official Record', pageWidth / 2, pageHeight - 12, { align: 'center' });
        
        doc.text('Verified Report', pageWidth - margin - 50, pageHeight - 20);
        doc.text('Admin Dashboard', pageWidth - margin - 55, pageHeight - 12);

        // Save the PDF
        const safeName = track.title.replace(/[^a-z0-9]/gi, '-').toLowerCase();
        doc.save(`${safeName}-track-report.pdf`);
      } finally {
        setDownloadingPdf(null);
      }
    }, 500);
  };

  // Get unique genres
  const genres = Array.from(new Set(tracks.map(t => t.genre).filter(Boolean)));

  const filteredTracks = tracks
    .filter(track => {
      const matchesSearch = track.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           track.singer?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           track.album_name?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === 'all' || track.status === statusFilter;
      const matchesGenre = selectedGenre === 'all' || track.genre === selectedGenre;
      return matchesSearch && matchesStatus && matchesGenre;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return (b.created_at || 0) - (a.created_at || 0);
        case 'oldest':
          return (a.created_at || 0) - (b.created_at || 0);
        case 'streams':
          return (b.streams || 0) - (a.streams || 0);
        case 'earnings':
          return (b.earnings || 0) - (a.earnings || 0);
        case 'name':
          return a.title.localeCompare(b.title);
        default:
          return 0;
      }
    });

  const stats = {
    total: tracks.length,
    review: tracks.filter(t => t.status === 'review').length,
    pending: tracks.filter(t => t.status === 'pending').length,
    live: tracks.filter(t => t.status === 'live').length,
    rejected: tracks.filter(t => t.status === 'rejected').length,
    totalStreams: tracks.reduce((sum, t) => sum + (t.streams || 0), 0),
    totalEarnings: tracks.reduce((sum, t) => sum + (t.earnings || 0), 0)
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      review: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30 animate-pulse',
      pending: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30 animate-pulse',
      live: 'bg-green-500/20 text-green-400 border-green-500/30',
      rejected: 'bg-red-500/20 text-red-400 border-red-500/30',
      approved: 'bg-blue-500/20 text-blue-400 border-blue-500/30'
    };
    return styles[status as keyof typeof styles] || styles.pending;
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'live': return <CheckCircle className="w-4 h-4" />;
      case 'review': return <CheckCircle className="w-4 h-4" />;
      case 'pending': return <Clock className="w-4 h-4" />;
      case 'rejected': return <AlertCircle className="w-4 h-4" />;
      default: return <Music className="w-4 h-4" />;
    }
  };

  const toggleTrackSelection = (trackId: number) => {
    setSelectedTracks(prev => 
      prev.includes(trackId) 
        ? prev.filter(id => id !== trackId)
        : [...prev, trackId]
    );
  };

  const handleBulkApprove = () => {
    selectedTracks.forEach(id => {
      const track = tracks.find(t => t._row_id === id);
      if (track && track.status === 'pending') {
        onApprove(track);
      }
    });
    setSelectedTracks([]);
    setBulkMode(false);
  };

  const handleBulkReject = () => {
    selectedTracks.forEach(id => {
      const track = tracks.find(t => t._row_id === id);
      if (track) {
        onReject(track);
      }
    });
    setSelectedTracks([]);
    setBulkMode(false);
  };

  return (
    <div className="space-y-4">
      {/* Enhanced Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <Card className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border-blue-500/30 hover:scale-105 transition-all cursor-pointer group">
          <CardContent className="p-4">
            <Music className="w-5 h-5 text-blue-400 mb-1 group-hover:scale-110 transition-transform" />
            <p className="text-2xl font-bold text-white group-hover:scale-110 transition-transform">{stats.total}</p>
            <p className="text-xs text-gray-400">Total Tracks</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border-cyan-500/30 hover:scale-105 transition-all cursor-pointer group">
          <CardContent className="p-4">
            <CheckCircle className="w-5 h-5 text-cyan-400 mb-1 group-hover:scale-110 transition-transform" />
            <p className="text-2xl font-bold text-white group-hover:scale-110 transition-transform">{stats.review}</p>
            <p className="text-xs text-gray-400">Under Review</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-yellow-500/20 to-orange-500/20 border-yellow-500/30 hover:scale-105 transition-all cursor-pointer group">
          <CardContent className="p-4">
            <Clock className="w-5 h-5 text-yellow-400 mb-1 group-hover:scale-110 transition-transform" />
            <p className="text-2xl font-bold text-white group-hover:scale-110 transition-transform">{stats.pending}</p>
            <p className="text-xs text-gray-400">Pending</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 border-green-500/30 hover:scale-105 transition-all cursor-pointer group">
          <CardContent className="p-4">
            <CheckCircle className="w-5 h-5 text-green-400 mb-1 group-hover:scale-110 transition-transform" />
            <p className="text-2xl font-bold text-white group-hover:scale-110 transition-transform">{stats.live}</p>
            <p className="text-xs text-gray-400">Live Now</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 border-purple-500/30 hover:scale-105 transition-all cursor-pointer group">
          <CardContent className="p-4">
            <DollarSign className="w-5 h-5 text-purple-400 mb-1 group-hover:scale-110 transition-transform" />
            <p className="text-2xl font-bold text-white group-hover:scale-110 transition-transform">₹{stats.totalEarnings.toFixed(0)}</p>
            <p className="text-xs text-gray-400">Total Earnings</p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Stats Bar */}
      <Card className="glass-morphism">
        <CardContent className="p-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <Headphones className="w-4 h-4 text-cyan-400" />
                <span className="text-sm text-gray-300">{stats.totalStreams.toLocaleString()} streams</span>
              </div>
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-green-400" />
                <span className="text-sm text-gray-300">{stats.live} active</span>
              </div>
              {genres.length > 0 && (
                <div className="flex items-center gap-2">
                  <Disc3 className="w-4 h-4 text-pink-400" />
                  <span className="text-sm text-gray-300">{genres.length} genres</span>
                </div>
              )}
            </div>
            <Button
              onClick={() => setBulkMode(!bulkMode)}
              variant={bulkMode ? "default" : "outline"}
              size="sm"
              className={bulkMode ? "bg-purple-600 hover:bg-purple-700" : "border-white/20"}
            >
              {bulkMode ? <Check className="w-4 h-4 mr-2" /> : <Zap className="w-4 h-4 mr-2" />}
              {bulkMode ? 'Exit Bulk' : 'Bulk Actions'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Enhanced Filter Bar */}
      <Card className="glass-morphism">
        <CardContent className="p-4">
          <div className="flex flex-col lg:flex-row gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Search by title, artist, or album..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-white/5 border-white/10 pl-10 hover:border-purple-500/30 transition-colors"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="bg-white/5 border-white/10 w-full lg:w-40">
                <SelectValue placeholder="Filter Status" />
              </SelectTrigger>
              <SelectContent className="bg-card">
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="review">📋 Under Review</SelectItem>
                <SelectItem value="pending">⏳ Pending</SelectItem>
                <SelectItem value="live">✅ Live</SelectItem>
                <SelectItem value="rejected">❌ Rejected</SelectItem>
              </SelectContent>
            </Select>
            {genres.length > 0 && (
              <Select value={selectedGenre} onValueChange={setSelectedGenre}>
                <SelectTrigger className="bg-white/5 border-white/10 w-full lg:w-40">
                  <SelectValue placeholder="Filter Genre" />
                </SelectTrigger>
                <SelectContent className="bg-card">
                  <SelectItem value="all">All Genres</SelectItem>
                  {genres.map(genre => (
                    <SelectItem key={genre} value={genre}>{genre}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="bg-white/5 border-white/10 w-full lg:w-40">
                <SelectValue placeholder="Sort By" />
              </SelectTrigger>
              <SelectContent className="bg-card">
                <SelectItem value="newest">Newest First</SelectItem>
                <SelectItem value="oldest">Oldest First</SelectItem>
                <SelectItem value="streams">Most Streams</SelectItem>
                <SelectItem value="earnings">Highest Earning</SelectItem>
                <SelectItem value="name">Name A-Z</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          {bulkMode && selectedTracks.length > 0 && (
            <div className="mt-4 flex items-center justify-between p-3 rounded-lg bg-purple-500/10 border border-purple-500/20">
              <span className="text-sm text-purple-300">{selectedTracks.length} tracks selected</span>
              <div className="flex gap-2">
                <Button onClick={handleBulkApprove} size="sm" className="bg-green-600 hover:bg-green-700">
                  <CheckCircle className="w-4 h-4 mr-1" />
                  Approve All
                </Button>
                <Button onClick={handleBulkReject} size="sm" variant="destructive">
                  <X className="w-4 h-4 mr-1" />
                  Reject All
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Tracks List */}
      <div className="grid gap-3">
        {filteredTracks.length === 0 ? (
          <Card className="glass-morphism">
            <CardContent className="p-12 text-center">
              <Music className="w-16 h-16 mx-auto mb-4 text-gray-600 animate-pulse" />
              <p className="text-gray-400 text-lg mb-2">No tracks found</p>
              <p className="text-sm text-gray-500">Try adjusting your filters or search query</p>
            </CardContent>
          </Card>
        ) : (
          filteredTracks.map((track, index) => (
            <Card 
              key={track._row_id} 
              className="glass-morphism hover:border-purple-500/50 transition-all hover:scale-[1.01] animate-slideIn"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <CardContent className="p-4">
                <div className="flex gap-4">
                  {/* Bulk Select Checkbox */}
                  {bulkMode && (
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        checked={selectedTracks.includes(track._row_id)}
                        onChange={() => toggleTrackSelection(track._row_id)}
                        className="w-5 h-5 rounded border-white/20 bg-white/10"
                      />
                    </div>
                  )}

                  {/* Cover Art */}
                  <div className="relative flex-shrink-0">
                    {track.cover_art ? (
                      <img 
                        src={track.cover_art + '?w=80'} 
                        alt={track.title}
                        className="w-20 h-20 rounded-lg object-cover hover:scale-105 transition-transform cursor-pointer"
                        onClick={() => onViewDetails(track)}
                      />
                    ) : (
                      <div 
                        className="w-20 h-20 rounded-lg bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center hover:scale-105 transition-transform cursor-pointer"
                        onClick={() => onViewDetails(track)}
                      >
                        <Music className="w-8 h-8 text-purple-400" />
                      </div>
                    )}
                    <Badge className={`absolute -top-2 -right-2 ${getStatusBadge(track.status)} border-2`}>
                      {getStatusIcon(track.status)}
                    </Badge>
                  </div>

                  {/* Track Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex-1 min-w-0">
                        <h3 
                          className="font-semibold text-white text-lg mb-1 truncate hover:text-purple-400 transition-colors cursor-pointer"
                          onClick={() => onViewDetails(track)}
                        >
                          {track.title}
                        </h3>
                        <div className="flex items-center gap-2 text-sm text-gray-400 flex-wrap">
                          <span className="flex items-center gap-1">
                            <Mic className="w-3 h-3" />
                            {track.singer || 'Unknown Artist'}
                          </span>
                          {track.album_name && (
                            <span className="flex items-center gap-1">
                              <Disc3 className="w-3 h-3" />
                              {track.album_name}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    {/* Metadata Badges */}
                    <div className="flex flex-wrap gap-2 mb-2">
                      {track.genre && (
                        <Badge variant="outline" className="border-purple-500/30 text-purple-400 text-xs">
                          {track.genre}
                        </Badge>
                      )}
                      {track.language && (
                        <Badge variant="outline" className="border-blue-500/30 text-blue-400 text-xs">
                          {track.language}
                        </Badge>
                      )}
                      {track.upc && (
                        <Badge variant="outline" className="border-green-500/30 text-green-400 text-xs">
                          UPC: {track.upc}
                        </Badge>
                      )}
                      {track.isrc && (
                        <Badge variant="outline" className="border-orange-500/30 text-orange-400 text-xs">
                          ISRC: {track.isrc}
                        </Badge>
                      )}
                    </div>
                    
                    {/* Stats */}
                    <div className="flex flex-wrap gap-4 text-xs">
                      <div className="flex items-center gap-1 text-cyan-400">
                        <Play className="w-3 h-3" />
                        <span className="font-medium">{track.streams?.toLocaleString() || 0}</span>
                        <span className="text-gray-500">streams</span>
                      </div>
                      <div className="flex items-center gap-1 text-green-400">
                        <DollarSign className="w-3 h-3" />
                        <span className="font-medium">₹{(track.earnings || 0).toFixed(2)}</span>
                      </div>
                      {track.created_at && (
                        <div className="flex items-center gap-1 text-gray-500">
                          <Calendar className="w-3 h-3" />
                          <span>{new Date(track.created_at * 1000).toLocaleDateString()}</span>
                        </div>
                      )}
                      {track.rejection_reason && (
                        <div className="text-red-400 truncate max-w-xs">
                          <span className="font-medium">Rejected:</span> {track.rejection_reason}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Action Buttons - Enhanced with full details */}
                  <div className="flex flex-col gap-2 flex-shrink-0">
                    {/* View Full Details - Primary Action */}
                    <Button
                      size="sm"
                      onClick={() => onViewDetails(track)}
                      className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 hover:scale-105 transition-all shadow-lg shadow-blue-500/20"
                    >
                      <Eye className="w-3 h-3 mr-1" />
                      View Full Details
                    </Button>
                    
                    {/* PDF Report */}
                    <Button
                      size="sm"
                      onClick={() => generateTrackPDF(track)}
                      disabled={downloadingPdf === track._row_id}
                      className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 hover:scale-105 transition-all shadow-lg shadow-purple-500/20"
                    >
                      {downloadingPdf === track._row_id ? (
                        <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                      ) : (
                        <FileDown className="w-3 h-3 mr-1" />
                      )}
                      {downloadingPdf === track._row_id ? 'Generating...' : 'PDF Report'}
                    </Button>
                    
                    {/* Audio Download */}
                    {track.audio_file && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-orange-500/30 text-orange-400 hover:bg-orange-500/10 hover:scale-105 transition-all"
                        asChild
                      >
                        <a href={track.audio_file} download>
                          <Download className="w-3 h-3 mr-1" />
                          Download Audio
                        </a>
                      </Button>
                    )}
                    
                    {/* Cover Art Download */}
                    {track.cover_art && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-pink-500/30 text-pink-400 hover:bg-pink-500/10 hover:scale-105 transition-all"
                        onClick={() => {
                          const a = document.createElement('a');
                          a.href = track.cover_art;
                          a.download = `${track.title}-cover.jpg`;
                          a.target = '_blank';
                          a.click();
                        }}
                      >
                        <Download className="w-3 h-3 mr-1" />
                        Cover Art
                      </Button>
                    )}

                    {/* Approve/Reject for Pending or Review status */}
                    {(track.status === 'pending' || track.status === 'review') && (
                      <div className="grid grid-cols-2 gap-2">
                        <Button
                          size="sm"
                          onClick={() => onApprove(track)}
                          className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 hover:scale-105 transition-all shadow-lg shadow-green-500/20"
                          title="Approve Track"
                        >
                          <CheckCircle className="w-3 h-3" />
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => onReject(track)}
                          className="bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 hover:scale-105 transition-all shadow-lg shadow-red-500/20"
                          title="Reject Track"
                        >
                          <X className="w-3 h-3" />
                        </Button>
                      </div>
                    )}

                    {/* Edit Track */}
                    {onEditTrack && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onEditTrack(track)}
                        className="border-purple-500/30 text-purple-400 hover:bg-purple-500/10 hover:scale-105 transition-all"
                      >
                        <Edit2 className="w-3 h-3 mr-1" />
                        Edit
                      </Button>
                    )}

                    {/* Delete */}
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => onDelete(track)}
                      className="hover:scale-105 transition-all shadow-lg shadow-red-500/20"
                    >
                      <Trash2 className="w-3 h-3 mr-1" />
                      Delete
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
