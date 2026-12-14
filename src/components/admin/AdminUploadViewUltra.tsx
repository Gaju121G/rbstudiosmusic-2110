// @ts-nocheck
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { Checkbox } from '@/components/ui/checkbox';
import { 
  Music, Search, Filter, Eye, Download, Play, Pause, User, Calendar, Clock, 
  Globe, Tag, DollarSign, TrendingUp, CheckCircle, XCircle, AlertCircle,
  Disc3, Mic, Award, Building2, Hash, FileAudio, Image as ImageIcon,
  Phone, CreditCard, Banknote, Link2, ExternalLink, Mail, Bot, Sparkles,
  ChevronRight, RefreshCw, Layers, Settings, Star, Volume2, Headphones,
  BarChart3, PieChart, Activity, Zap, Crown, Shield, FileText, Copy,
  FileDown, FileCheck, ScrollText, Stamp
} from 'lucide-react';
import db from '@/lib/shared/kliv-database.js';
import { useToast } from '@/hooks/use-toast';
import { jsPDF } from 'jspdf';

interface Track {
  _row_id: number;
  title: string;
  singer?: string;
  status: string;
  streams?: number;
  earnings?: number;
  cover_art?: string;
  genre?: string;
  language?: string;
  audio_file?: string;
  album_name?: string;
  _created_by?: string;
  _created_at?: number;
  _updated_at?: number;
  rejection_reason?: string;
  composer?: string;
  lyricist?: string;
  producer?: string;
  label?: string;
  release_date?: string;
  duration?: number;
  isrc?: string;
  upc?: string;
  catalog_id?: string;
  ai_status?: string;
  ai_platform?: string;
  payment_method?: string;
  phone_pay_number?: string;
  gpay_number?: string;
  bank_account_name?: string;
  bank_account_number?: string;
  bank_ifsc_code?: string;
  bank_name?: string;
  song_link?: string;
  smart_link?: string;
  featuring_artists?: string;
  arranger?: string;
  mood?: string;
  content_category?: string;
  youtube_content_id?: boolean;
}

interface UserProfile {
  _row_id: number;
  user_id: string;
  display_name?: string;
  label_name?: string;
  account_type?: string;
  email?: string;
  profile_image?: string;
}

const AdminUploadViewUltra = () => {
  const { toast } = useToast();
  const [tracks, setTracks] = useState<Track[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [artistFilter, setArtistFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [selectedTrack, setSelectedTrack] = useState<Track | null>(null);
  const [showDetailDialog, setShowDetailDialog] = useState(false);
  const [currentAudio, setCurrentAudio] = useState<HTMLAudioElement | null>(null);
  const [playingTrackId, setPlayingTrackId] = useState<number | null>(null);
  const [consentAgreed, setConsentAgreed] = useState(false);

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [tracksData, usersData] = await Promise.all([
        db.query('tracks', {}),
        db.query('user_profiles', {})
      ]);
      setTracks(tracksData || []);
      setUsers(usersData || []);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast({ title: 'Error loading data', variant: 'destructive' });
    }
    setLoading(false);
  };

  const formatDate = (timestamp?: number) => {
    if (!timestamp) return 'N/A';
    return new Date(timestamp * 1000).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatDuration = (seconds?: number) => {
    if (!seconds) return 'N/A';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getUser = (userId?: string) => {
    return users.find(u => u.user_id === userId);
  };

  const playAudio = (track: Track) => {
    if (!track.audio_file) return;
    
    if (currentAudio) {
      currentAudio.pause();
      if (playingTrackId === track._row_id) {
        setPlayingTrackId(null);
        setCurrentAudio(null);
        return;
      }
    }
    
    const audio = new Audio(track.audio_file);
    audio.play();
    setCurrentAudio(audio);
    setPlayingTrackId(track._row_id);
    
    audio.onended = () => {
      setPlayingTrackId(null);
      setCurrentAudio(null);
    };
  };

  const filteredTracks = tracks.filter(track => {
    const matchesSearch = 
      track.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      track.singer?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      track.album_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      track.genre?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || track.status === statusFilter;
    
    const matchesArtist = artistFilter === 'all' || track._created_by === artistFilter;
    
    return matchesSearch && matchesStatus && matchesArtist;
  }).sort((a, b) => {
    switch (sortBy) {
      case 'newest':
        return (b._created_at || 0) - (a._created_at || 0);
      case 'oldest':
        return (a._created_at || 0) - (b._created_at || 0);
      case 'streams':
        return (b.streams || 0) - (a.streams || 0);
      case 'earnings':
        return (b.earnings || 0) - (a.earnings || 0);
      case 'title':
        return (a.title || '').localeCompare(b.title || '');
      default:
        return 0;
    }
  });

  const stats = {
    total: tracks.length,
    pending: tracks.filter(t => t.status === 'pending').length,
    live: tracks.filter(t => t.status === 'live' || t.status === 'approved').length,
    rejected: tracks.filter(t => t.status === 'rejected').length,
    totalStreams: tracks.reduce((sum, t) => sum + (t.streams || 0), 0),
    totalEarnings: tracks.reduce((sum, t) => sum + (t.earnings || 0), 0),
    aiTracks: tracks.filter(t => t.ai_status === 'declared_ai' || t.ai_status === 'confirmed_ai').length
  };

  const uniqueArtists = [...new Set(tracks.map(t => t._created_by))].filter(Boolean);

  const StatusBadge = ({ status }: { status: string }) => {
    const styles: Record<string, string> = {
      pending: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
      live: 'bg-green-500/20 text-green-400 border-green-500/30',
      approved: 'bg-green-500/20 text-green-400 border-green-500/30',
      rejected: 'bg-red-500/20 text-red-400 border-red-500/30',
      review: 'bg-blue-500/20 text-blue-400 border-blue-500/30'
    };
    return (
      <Badge className={`${styles[status] || styles.pending} border text-xs font-semibold uppercase`}>
        {status === 'live' || status === 'approved' ? '✓ Live' : status === 'pending' ? '⏳ Pending' : status === 'rejected' ? '✗ Rejected' : status}
      </Badge>
    );
  };

  // Generate stylish PDF with full track details
  const handleDownloadPDF = () => {
    if (!selectedTrack || !consentAgreed) {
      toast({
        title: 'Please agree to terms',
        description: 'You must accept the terms and conditions to download.',
        variant: 'destructive'
      });
      return;
    }
    
    try {
      const doc = new jsPDF();
      const user = getUser(selectedTrack._created_by);
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      
      // ====== PAGE 1: MAIN DETAILS ======
      
      // Gradient Header Background
      doc.setFillColor(139, 92, 246); // Purple
      doc.rect(0, 0, pageWidth, 50, 'F');
      
      // Decorative accent
      doc.setFillColor(168, 85, 247); // Lighter purple
      doc.rect(0, 45, pageWidth, 5, 'F');
      
      // Company Logo/Name
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(28);
      doc.setFont('helvetica', 'bold');
      doc.text('Royal Banjara Studio', pageWidth / 2, 22, { align: 'center' });
      
      doc.setFontSize(11);
      doc.setFont('helvetica', 'normal');
      doc.text('Official Track Distribution Certificate', pageWidth / 2, 32, { align: 'center' });
      
      doc.setFontSize(9);
      doc.text('Music Distribution Platform', pageWidth / 2, 40, { align: 'center' });
      
      // Document Info Bar
      doc.setFillColor(245, 243, 255);
      doc.rect(0, 50, pageWidth, 20, 'F');
      
      doc.setTextColor(139, 92, 246);
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      const catalogId = selectedTrack.catalog_id || `RBS-${selectedTrack._row_id}`;
      doc.text(`Catalog ID: ${catalogId}`, 20, 62);
      doc.text(`Document Date: ${new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}`, pageWidth - 20, 62, { align: 'right' });
      
      let yPos = 80;
      
      // Track Title Banner
      doc.setFillColor(139, 92, 246);
      doc.roundedRect(15, yPos - 5, pageWidth - 30, 25, 4, 4, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(16);
      doc.setFont('helvetica', 'bold');
      const trackTitle = selectedTrack.title || 'Untitled Track';
      doc.text(trackTitle.length > 40 ? trackTitle.substring(0, 37) + '...' : trackTitle, pageWidth / 2, yPos + 8, { align: 'center' });
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.text(`by ${selectedTrack.singer || 'Unknown Artist'}`, pageWidth / 2, yPos + 16, { align: 'center' });
      
      yPos += 35;
      
      // Section: Track Information
      doc.setFillColor(250, 245, 255);
      doc.roundedRect(15, yPos - 5, pageWidth - 30, 60, 3, 3, 'F');
      doc.setDrawColor(139, 92, 246);
      doc.setLineWidth(0.5);
      doc.roundedRect(15, yPos - 5, pageWidth - 30, 60, 3, 3, 'S');
      
      doc.setTextColor(139, 92, 246);
      doc.setFontSize(12);
      doc.setFont('helvetica', 'bold');
      doc.text('TRACK INFORMATION', 20, yPos + 3);
      
      doc.setTextColor(60, 60, 60);
      doc.setFontSize(9);
      yPos += 12;
      
      const col1X = 20;
      const col2X = pageWidth / 2 + 10;
      const labelW = 35;
      
      // Row 1
      doc.setFont('helvetica', 'bold');
      doc.text('Title:', col1X, yPos);
      doc.setFont('helvetica', 'normal');
      doc.text(String(selectedTrack.title || 'N/A').substring(0, 30), col1X + labelW, yPos);
      
      doc.setFont('helvetica', 'bold');
      doc.text('Album:', col2X, yPos);
      doc.setFont('helvetica', 'normal');
      doc.text(String(selectedTrack.album_name || 'Single').substring(0, 25), col2X + labelW, yPos);
      
      yPos += 8;
      
      // Row 2
      doc.setFont('helvetica', 'bold');
      doc.text('Artist:', col1X, yPos);
      doc.setFont('helvetica', 'normal');
      doc.text(String(selectedTrack.singer || 'N/A').substring(0, 30), col1X + labelW, yPos);
      
      doc.setFont('helvetica', 'bold');
      doc.text('Genre:', col2X, yPos);
      doc.setFont('helvetica', 'normal');
      doc.text(String(selectedTrack.genre || 'N/A'), col2X + labelW, yPos);
      
      yPos += 8;
      
      // Row 3
      doc.setFont('helvetica', 'bold');
      doc.text('Language:', col1X, yPos);
      doc.setFont('helvetica', 'normal');
      doc.text(String(selectedTrack.language || 'N/A'), col1X + labelW, yPos);
      
      doc.setFont('helvetica', 'bold');
      doc.text('Duration:', col2X, yPos);
      doc.setFont('helvetica', 'normal');
      const duration = selectedTrack.duration 
        ? `${Math.floor(selectedTrack.duration / 60)}:${(selectedTrack.duration % 60).toString().padStart(2, '0')}`
        : 'N/A';
      doc.text(duration, col2X + labelW, yPos);
      
      yPos += 8;
      
      // Row 4
      doc.setFont('helvetica', 'bold');
      doc.text('Release:', col1X, yPos);
      doc.setFont('helvetica', 'normal');
      doc.text(String(selectedTrack.release_date || 'N/A'), col1X + labelW, yPos);
      
      doc.setFont('helvetica', 'bold');
      doc.text('Status:', col2X, yPos);
      doc.setFont('helvetica', 'normal');
      const statusText = selectedTrack.status?.toUpperCase() || 'N/A';
      const statusColor = selectedTrack.status === 'live' || selectedTrack.status === 'approved' 
        ? [34, 197, 94] : selectedTrack.status === 'pending' 
        ? [234, 179, 8] : [239, 68, 68];
      doc.setTextColor(statusColor[0], statusColor[1], statusColor[2]);
      doc.setFont('helvetica', 'bold');
      doc.text(statusText, col2X + labelW, yPos);
      
      yPos += 20;
      
      // Section: Credits
      doc.setFillColor(250, 245, 255);
      doc.roundedRect(15, yPos - 5, pageWidth - 30, 45, 3, 3, 'F');
      doc.setDrawColor(139, 92, 246);
      doc.roundedRect(15, yPos - 5, pageWidth - 30, 45, 3, 3, 'S');
      
      doc.setTextColor(139, 92, 246);
      doc.setFontSize(12);
      doc.setFont('helvetica', 'bold');
      doc.text('CREDITS & CONTRIBUTORS', 20, yPos + 3);
      
      doc.setTextColor(60, 60, 60);
      doc.setFontSize(9);
      yPos += 12;
      
      // Credits Row 1
      doc.setFont('helvetica', 'bold');
      doc.text('Composer:', col1X, yPos);
      doc.setFont('helvetica', 'normal');
      doc.text(String(selectedTrack.composer || 'N/A').substring(0, 25), col1X + labelW, yPos);
      
      doc.setFont('helvetica', 'bold');
      doc.text('Lyricist:', col2X, yPos);
      doc.setFont('helvetica', 'normal');
      doc.text(String(selectedTrack.lyricist || 'N/A').substring(0, 25), col2X + labelW, yPos);
      
      yPos += 8;
      
      // Credits Row 2
      doc.setFont('helvetica', 'bold');
      doc.text('Producer:', col1X, yPos);
      doc.setFont('helvetica', 'normal');
      doc.text(String(selectedTrack.producer || 'N/A').substring(0, 25), col1X + labelW, yPos);
      
      doc.setFont('helvetica', 'bold');
      doc.text('Arranger:', col2X, yPos);
      doc.setFont('helvetica', 'normal');
      doc.text(String(selectedTrack.arranger || 'N/A').substring(0, 25), col2X + labelW, yPos);
      
      yPos += 8;
      
      // Credits Row 3
      doc.setFont('helvetica', 'bold');
      doc.text('Featuring:', col1X, yPos);
      doc.setFont('helvetica', 'normal');
      doc.text(String(selectedTrack.featuring_artists || 'None').substring(0, 25), col1X + labelW, yPos);
      
      doc.setFont('helvetica', 'bold');
      doc.text('Label:', col2X, yPos);
      doc.setFont('helvetica', 'normal');
      doc.text(String(selectedTrack.label || 'Royal Banjara Studio').substring(0, 25), col2X + labelW, yPos);
      
      yPos += 20;
      
      // Section: Statistics & IDs
      doc.setFillColor(240, 253, 244); // Light green
      doc.roundedRect(15, yPos - 5, pageWidth - 30, 35, 3, 3, 'F');
      doc.setDrawColor(34, 197, 94);
      doc.roundedRect(15, yPos - 5, pageWidth - 30, 35, 3, 3, 'S');
      
      doc.setTextColor(22, 163, 74);
      doc.setFontSize(12);
      doc.setFont('helvetica', 'bold');
      doc.text('STATISTICS & IDENTIFIERS', 20, yPos + 3);
      
      doc.setTextColor(60, 60, 60);
      doc.setFontSize(9);
      yPos += 12;
      
      // Stats Row 1
      doc.setFont('helvetica', 'bold');
      doc.text('Streams:', col1X, yPos);
      doc.setFont('helvetica', 'normal');
      doc.text((selectedTrack.streams || 0).toLocaleString(), col1X + labelW, yPos);
      
      doc.setFont('helvetica', 'bold');
      doc.text('Earnings:', col2X, yPos);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(22, 163, 74);
      doc.text(`₹${(selectedTrack.earnings || 0).toFixed(2)}`, col2X + labelW, yPos);
      
      doc.setTextColor(60, 60, 60);
      yPos += 8;
      
      // Stats Row 2
      doc.setFont('helvetica', 'bold');
      doc.text('ISRC:', col1X, yPos);
      doc.setFont('helvetica', 'normal');
      doc.text(selectedTrack.isrc || 'Pending', col1X + labelW, yPos);
      
      doc.setFont('helvetica', 'bold');
      doc.text('UPC:', col2X, yPos);
      doc.setFont('helvetica', 'normal');
      doc.text(selectedTrack.upc || 'Pending', col2X + labelW, yPos);
      
      yPos += 20;
      
      // Section: Uploader Information
      if (user) {
        doc.setFillColor(254, 249, 195); // Light yellow
        doc.roundedRect(15, yPos - 5, pageWidth - 30, 30, 3, 3, 'F');
        doc.setDrawColor(234, 179, 8);
        doc.roundedRect(15, yPos - 5, pageWidth - 30, 30, 3, 3, 'S');
        
        doc.setTextColor(161, 98, 7);
        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        doc.text('UPLOADED BY', 20, yPos + 3);
        
        doc.setTextColor(60, 60, 60);
        doc.setFontSize(9);
        yPos += 12;
        
        doc.setFont('helvetica', 'bold');
        doc.text('Name:', col1X, yPos);
        doc.setFont('helvetica', 'normal');
        doc.text(String(user.display_name || user.label_name || 'N/A').substring(0, 30), col1X + labelW, yPos);
        
        doc.setFont('helvetica', 'bold');
        doc.text('Email:', col2X, yPos);
        doc.setFont('helvetica', 'normal');
        doc.text(String(user.email || 'N/A').substring(0, 30), col2X + labelW, yPos);
      }
      
      // Footer
      const footerY = pageHeight - 25;
      doc.setFillColor(139, 92, 246);
      doc.rect(0, footerY - 5, pageWidth, 30, 'F');
      
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(8);
      doc.setFont('helvetica', 'normal');
      doc.text('This is an electronically generated document and is valid without signature.', pageWidth / 2, footerY + 3, { align: 'center' });
      doc.text('Royal Banjara Studio | Music Distribution Platform | rbstudiosmusic@proton.me', pageWidth / 2, footerY + 10, { align: 'center' });
      doc.text(`Document ID: ${catalogId} | Generated: ${new Date().toLocaleString('en-IN')}`, pageWidth / 2, footerY + 17, { align: 'center' });
      
      // Save PDF
      const safeTitle = (selectedTrack.title || 'Track').replace(/[^a-z0-9]/gi, '_').substring(0, 30);
      const fileName = `RBS_${safeTitle}_${catalogId}.pdf`;
      doc.save(fileName);
      
      toast({
        title: '📄 PDF Downloaded Successfully!',
        description: `${fileName} has been saved to your device.`
      });
    } catch (error) {
      console.error('PDF generation error:', error);
      toast({
        title: 'PDF Generation Failed',
        description: 'Unable to create PDF. Please try again.',
        variant: 'destructive'
      });
    }
  };

  // DetailItem Helper Component
  const DetailItem = ({ icon: Icon, label, value, highlight = false }: { 
    icon: React.ElementType; 
    label: string; 
    value?: string | number | boolean | null;
    highlight?: boolean;
  }) => {
    const displayValue = value === null || value === undefined || value === '' 
      ? 'Not Provided' 
      : typeof value === 'boolean' 
        ? (value ? 'Yes' : 'No')
        : String(value);
    const isEmpty = value === null || value === undefined || value === '';
    
    return (
      <div className={`p-3 rounded-xl transition-all ${highlight ? 'bg-gradient-to-r from-violet-500/20 to-purple-500/20 border border-violet-500/30' : 'bg-white/5 hover:bg-white/10'}`}>
        <div className="flex items-center gap-2 mb-1">
          <Icon className={`w-4 h-4 ${isEmpty ? 'text-gray-500' : 'text-violet-400'}`} />
          <span className="text-xs text-gray-400">{label}</span>
        </div>
        <p className={`text-sm font-medium ${isEmpty ? 'text-gray-500 italic' : 'text-white'}`}>
          {displayValue}
        </p>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <RefreshCw className="w-12 h-12 text-purple-400 animate-spin mx-auto mb-4" />
          <p className="text-white">Loading uploads...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 shadow-xl shadow-violet-500/30 animate-pulse">
            <Layers className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-violet-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Upload View Ultra
            </h1>
            <p className="text-gray-400 text-sm">View all artist & label uploads with full details</p>
          </div>
          <Badge className="bg-gradient-to-r from-violet-500/30 to-purple-500/30 text-violet-300 border-violet-500/50 animate-pulse">
            <Sparkles className="w-3 h-3 mr-1" />
            Ultra
          </Badge>
        </div>
        <Button onClick={fetchData} className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 shadow-lg shadow-violet-500/30 hover:scale-105 transition-all">
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
        <Card className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border-blue-500/30 hover:scale-105 transition-all duration-300 hover:shadow-xl hover:shadow-blue-500/20 group">
          <CardContent className="p-4">
            <Music className="w-6 h-6 text-blue-400 mb-2 group-hover:scale-110 transition-transform" />
            <p className="text-2xl font-bold text-white">{stats.total}</p>
            <p className="text-xs text-gray-400">Total Uploads</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-yellow-500/20 to-orange-500/20 border-yellow-500/30 hover:scale-105 transition-all duration-300 hover:shadow-xl hover:shadow-yellow-500/20 group">
          <CardContent className="p-4">
            <Clock className="w-6 h-6 text-yellow-400 mb-2 animate-pulse group-hover:scale-110 transition-transform" />
            <p className="text-2xl font-bold text-white">{stats.pending}</p>
            <p className="text-xs text-gray-400">Pending</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 border-green-500/30 hover:scale-105 transition-all duration-300 hover:shadow-xl hover:shadow-green-500/20 group">
          <CardContent className="p-4">
            <CheckCircle className="w-6 h-6 text-green-400 mb-2 group-hover:scale-110 transition-transform" />
            <p className="text-2xl font-bold text-white">{stats.live}</p>
            <p className="text-xs text-gray-400">Live</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-red-500/20 to-rose-500/20 border-red-500/30 hover:scale-105 transition-all duration-300 hover:shadow-xl hover:shadow-red-500/20 group">
          <CardContent className="p-4">
            <XCircle className="w-6 h-6 text-red-400 mb-2 group-hover:scale-110 transition-transform" />
            <p className="text-2xl font-bold text-white">{stats.rejected}</p>
            <p className="text-xs text-gray-400">Rejected</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 border-purple-500/30 hover:scale-105 transition-all duration-300 hover:shadow-xl hover:shadow-purple-500/20 group">
          <CardContent className="p-4">
            <Headphones className="w-6 h-6 text-purple-400 mb-2 group-hover:scale-110 transition-transform" />
            <p className="text-2xl font-bold text-white">{stats.totalStreams.toLocaleString()}</p>
            <p className="text-xs text-gray-400">Total Streams</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-emerald-500/20 to-green-500/20 border-emerald-500/30 hover:scale-105 transition-all duration-300 hover:shadow-xl hover:shadow-emerald-500/20 group">
          <CardContent className="p-4">
            <DollarSign className="w-6 h-6 text-emerald-400 mb-2 group-hover:scale-110 transition-transform" />
            <p className="text-2xl font-bold text-white">₹{stats.totalEarnings.toFixed(0)}</p>
            <p className="text-xs text-gray-400">Earnings</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border-cyan-500/30 hover:scale-105 transition-all duration-300 hover:shadow-xl hover:shadow-cyan-500/20 group">
          <CardContent className="p-4">
            <Bot className="w-6 h-6 text-cyan-400 mb-2 group-hover:scale-110 transition-transform" />
            <p className="text-2xl font-bold text-white">{stats.aiTracks}</p>
            <p className="text-xs text-gray-400">AI Tracks</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 border-white/10 backdrop-blur-xl">
        <CardContent className="p-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {/* Search */}
            <div className="relative lg:col-span-2">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Search tracks, artists, albums..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-white/5 border-white/10 pl-10 focus:border-violet-500/50"
              />
            </div>
            
            {/* Status Filter */}
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="bg-white/5 border-white/10">
                <Filter className="w-4 h-4 mr-2 text-gray-400" />
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent className="bg-slate-900 border-white/10">
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="live">Live</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
                <SelectItem value="review">Under Review</SelectItem>
              </SelectContent>
            </Select>

            {/* Artist Filter */}
            <Select value={artistFilter} onValueChange={setArtistFilter}>
              <SelectTrigger className="bg-white/5 border-white/10">
                <User className="w-4 h-4 mr-2 text-gray-400" />
                <SelectValue placeholder="Artist/Label" />
              </SelectTrigger>
              <SelectContent className="bg-slate-900 border-white/10 max-h-60">
                <SelectItem value="all">All Artists/Labels</SelectItem>
                {uniqueArtists.map(artistId => {
                  const user = getUser(artistId);
                  return (
                    <SelectItem key={artistId} value={artistId!}>
                      {user?.display_name || user?.label_name || artistId?.slice(0, 8)}
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>

            {/* Sort By */}
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="bg-white/5 border-white/10">
                <BarChart3 className="w-4 h-4 mr-2 text-gray-400" />
                <SelectValue placeholder="Sort By" />
              </SelectTrigger>
              <SelectContent className="bg-slate-900 border-white/10">
                <SelectItem value="newest">Newest First</SelectItem>
                <SelectItem value="oldest">Oldest First</SelectItem>
                <SelectItem value="streams">Most Streams</SelectItem>
                <SelectItem value="earnings">Highest Earnings</SelectItem>
                <SelectItem value="title">Title A-Z</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="flex items-center justify-between mt-4 pt-4 border-t border-white/10">
            <p className="text-sm text-gray-400">
              Showing <span className="text-violet-400 font-semibold">{filteredTracks.length}</span> of {tracks.length} uploads
            </p>
            <div className="flex gap-2">
              <Badge className="bg-green-500/20 text-green-400 border-green-500/30">
                {stats.live} Live
              </Badge>
              <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30 animate-pulse">
                {stats.pending} Pending
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tracks Grid */}
      <div className="grid gap-4">
        {filteredTracks.length === 0 ? (
          <Card className="bg-slate-800/50 border-white/10">
            <CardContent className="p-12 text-center">
              <Music className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <p className="text-xl font-semibold text-white mb-2">No uploads found</p>
              <p className="text-gray-400">Try adjusting your search or filters</p>
            </CardContent>
          </Card>
        ) : (
          filteredTracks.map((track, index) => {
            const user = getUser(track._created_by);
            const isPlaying = playingTrackId === track._row_id;
            
            return (
              <Card 
                key={track._row_id} 
                className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 border-white/10 hover:border-violet-500/50 transition-all duration-300 hover:scale-[1.01] hover:shadow-2xl hover:shadow-violet-500/10 group animate-fadeIn"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <CardContent className="p-4 sm:p-5">
                  <div className="flex flex-col lg:flex-row gap-4">
                    {/* Cover Art */}
                    <div className="relative flex-shrink-0">
                      {track.cover_art ? (
                        <img 
                          src={track.cover_art + '?w=120'} 
                          alt={track.title}
                          className="w-24 h-24 lg:w-28 lg:h-28 rounded-xl object-cover ring-2 ring-violet-500/30 group-hover:ring-violet-500/60 transition-all shadow-xl"
                          style={{ width: '112px' }}
                        />
                      ) : (
                        <div className="w-24 h-24 lg:w-28 lg:h-28 rounded-xl bg-gradient-to-br from-violet-500/30 to-purple-500/30 flex items-center justify-center ring-2 ring-violet-500/30">
                          <Music className="w-10 h-10 text-violet-400" />
                        </div>
                      )}
                      <StatusBadge status={track.status} />
                      
                      {/* Play Button Overlay */}
                      {track.audio_file && (
                        <button
                          onClick={() => playAudio(track)}
                          className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-xl"
                        >
                          {isPlaying ? (
                            <Pause className="w-10 h-10 text-white" />
                          ) : (
                            <Play className="w-10 h-10 text-white" />
                          )}
                        </button>
                      )}
                      
                      {isPlaying && (
                        <div className="absolute bottom-1 left-1 right-1 flex items-center justify-center gap-0.5">
                          {[...Array(5)].map((_, i) => (
                            <div
                              key={i}
                              className="w-1 bg-violet-400 rounded-full animate-pulse"
                              style={{
                                height: `${Math.random() * 12 + 4}px`,
                                animationDelay: `${i * 100}ms`
                              }}
                            />
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Track Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div>
                          <h3 className="text-lg font-bold text-white truncate group-hover:text-violet-300 transition-colors flex items-center gap-2">
                            {track.title}
                            {track.ai_status === 'declared_ai' && (
                              <Badge className="bg-cyan-500/20 text-cyan-400 border-cyan-500/30 text-[10px]">
                                <Bot className="w-3 h-3 mr-1" />
                                AI
                              </Badge>
                            )}
                          </h3>
                          <p className="text-sm text-gray-400 flex items-center gap-1">
                            <User className="w-3 h-3" />
                            {track.singer || 'Unknown Artist'}
                            {track.featuring_artists && (
                              <span className="text-violet-400"> ft. {track.featuring_artists}</span>
                            )}
                          </p>
                        </div>
                        <div className="text-right text-xs text-gray-500">
                          <p>ID: #{track._row_id}</p>
                          {track.catalog_id && <p className="text-violet-400">{track.catalog_id}</p>}
                        </div>
                      </div>

                      {/* Quick Info Grid */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
                        {track.album_name && (
                          <div className="bg-white/5 rounded-lg p-2">
                            <p className="text-[10px] text-gray-500">Album</p>
                            <p className="text-xs text-white truncate">{track.album_name}</p>
                          </div>
                        )}
                        {track.genre && (
                          <div className="bg-white/5 rounded-lg p-2">
                            <p className="text-[10px] text-gray-500">Genre</p>
                            <p className="text-xs text-white">{track.genre}</p>
                          </div>
                        )}
                        {track.language && (
                          <div className="bg-white/5 rounded-lg p-2">
                            <p className="text-[10px] text-gray-500">Language</p>
                            <p className="text-xs text-white">{track.language}</p>
                          </div>
                        )}
                        {track.duration && (
                          <div className="bg-white/5 rounded-lg p-2">
                            <p className="text-[10px] text-gray-500">Duration</p>
                            <p className="text-xs text-white">{formatDuration(track.duration)}</p>
                          </div>
                        )}
                      </div>

                      {/* Stats Row */}
                      <div className="flex flex-wrap items-center gap-3 mb-3 text-xs">
                        <div className="flex items-center gap-1 text-blue-400">
                          <Play className="w-3 h-3" />
                          <span>{(track.streams || 0).toLocaleString()} streams</span>
                        </div>
                        <div className="flex items-center gap-1 text-green-400">
                          <DollarSign className="w-3 h-3" />
                          <span>₹{(track.earnings || 0).toFixed(2)}</span>
                        </div>
                        <div className="flex items-center gap-1 text-gray-400">
                          <Calendar className="w-3 h-3" />
                          <span>{formatDate(track._created_at)}</span>
                        </div>
                      </div>

                      {/* Artist/Label Info */}
                      <div className="flex items-center gap-3 p-2 bg-gradient-to-r from-violet-500/10 to-purple-500/10 rounded-lg border border-violet-500/20">
                        {user?.profile_image ? (
                          <img 
                            src={user.profile_image + '?w=32'} 
                            alt={user.display_name || user.label_name}
                            className="w-8 h-8 rounded-full object-cover ring-2 ring-violet-500/30"
                            style={{ width: '32px' }}
                          />
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-purple-500 flex items-center justify-center">
                            <User className="w-4 h-4 text-white" />
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-white truncate">
                            {user?.display_name || user?.label_name || 'Unknown'}
                          </p>
                          <p className="text-[10px] text-gray-400 flex items-center gap-1">
                            {user?.account_type === 'label' ? (
                              <Building2 className="w-3 h-3" />
                            ) : (
                              <Mic className="w-3 h-3" />
                            )}
                            {user?.account_type || 'Artist'}
                            {user?.email && <span>• {user.email}</span>}
                          </p>
                        </div>
                        <Badge className={`text-[10px] ${user?.account_type === 'label' ? 'bg-orange-500/20 text-orange-400 border-orange-500/30' : 'bg-purple-500/20 text-purple-400 border-purple-500/30'}`}>
                          {user?.account_type === 'label' ? '🏢 Label' : '🎤 Artist'}
                        </Badge>
                      </div>

                      {/* Rejection Reason */}
                      {track.rejection_reason && (
                        <div className="mt-2 p-2 bg-red-500/10 border border-red-500/20 rounded-lg">
                          <p className="text-xs text-red-400">
                            <AlertCircle className="w-3 h-3 inline mr-1" />
                            <span className="font-semibold">Rejection:</span> {track.rejection_reason}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex flex-row lg:flex-col gap-2 flex-shrink-0">
                      <Button
                        size="sm"
                        onClick={() => {
                          setSelectedTrack(track);
                          setShowDetailDialog(true);
                        }}
                        className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 shadow-lg shadow-violet-500/30 hover:scale-105 transition-all"
                      >
                        <Eye className="w-4 h-4 mr-1" />
                        Full Details
                      </Button>
                      
                      {track.audio_file && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="border-blue-500/30 text-blue-400 hover:bg-blue-500/10"
                          asChild
                        >
                          <a href={track.audio_file} download>
                            <Download className="w-4 h-4 mr-1" />
                            Audio
                          </a>
                        </Button>
                      )}
                      
                      {track.cover_art && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="border-pink-500/30 text-pink-400 hover:bg-pink-500/10"
                          asChild
                        >
                          <a href={track.cover_art} download target="_blank">
                            <ImageIcon className="w-4 h-4 mr-1" />
                            Cover
                          </a>
                        </Button>
                      )}

                      {track.song_link && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="border-green-500/30 text-green-400 hover:bg-green-500/10"
                          asChild
                        >
                          <a href={track.song_link} target="_blank" rel="noopener noreferrer">
                            <ExternalLink className="w-4 h-4 mr-1" />
                            Link
                          </a>
                        </Button>
                      )}

                      <Button
                        size="sm"
                        variant="outline"
                        className="border-white/20 text-gray-300 hover:bg-white/10"
                        onClick={() => {
                          navigator.clipboard.writeText(`Track: ${track.title}\nArtist: ${track.singer}\nID: ${track._row_id}\nCatalog: ${track.catalog_id || 'N/A'}`);
                          toast({ title: 'Copied!', description: 'Track info copied to clipboard' });
                        }}
                      >
                        <Copy className="w-4 h-4 mr-1" />
                        Copy
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      {/* Detail Dialog */}
      <Dialog open={showDetailDialog} onOpenChange={setShowDetailDialog}>
        <DialogContent className="bg-gradient-to-br from-slate-900 via-purple-900/20 to-slate-900 border-violet-500/30 max-w-4xl max-h-[90vh] overflow-hidden p-0">
          {selectedTrack && (
            <>
              <DialogHeader className="p-6 pb-4 border-b border-violet-500/20">
                <div className="flex items-center gap-4">
                  {selectedTrack.cover_art ? (
                    <img 
                      src={selectedTrack.cover_art + '?w=100'} 
                      alt={selectedTrack.title}
                      className="w-20 h-20 rounded-xl object-cover ring-2 ring-violet-500/50 shadow-xl"
                      style={{ width: '80px' }}
                    />
                  ) : (
                    <div className="w-20 h-20 rounded-xl bg-gradient-to-br from-violet-500/30 to-purple-500/30 flex items-center justify-center">
                      <Music className="w-8 h-8 text-violet-400" />
                    </div>
                  )}
                  <div className="flex-1">
                    <DialogTitle className="text-xl font-bold text-white flex items-center gap-2">
                      {selectedTrack.title}
                      <Sparkles className="w-5 h-5 text-yellow-400 animate-pulse" />
                    </DialogTitle>
                    <p className="text-gray-400">{selectedTrack.singer || 'Unknown Artist'}</p>
                    <div className="flex gap-2 mt-2">
                      <StatusBadge status={selectedTrack.status} />
                      {selectedTrack.catalog_id && (
                        <Badge className="bg-violet-500/20 text-violet-400 border-violet-500/30">
                          <Hash className="w-3 h-3 mr-1" />
                          {selectedTrack.catalog_id}
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              </DialogHeader>
              
              <Tabs defaultValue="info" className="p-4">
                <TabsList className="grid grid-cols-5 bg-white/5 p-1 rounded-xl mb-4">
                  <TabsTrigger value="info" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-violet-600 data-[state=active]:to-purple-600 rounded-lg text-xs">
                    <FileText className="w-3 h-3 mr-1" />
                    Info
                  </TabsTrigger>
                  <TabsTrigger value="media" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-violet-600 data-[state=active]:to-purple-600 rounded-lg text-xs">
                    <FileAudio className="w-3 h-3 mr-1" />
                    Media
                  </TabsTrigger>
                  <TabsTrigger value="credits" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-violet-600 data-[state=active]:to-purple-600 rounded-lg text-xs">
                    <User className="w-3 h-3 mr-1" />
                    Credits
                  </TabsTrigger>
                  <TabsTrigger value="payment" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-violet-600 data-[state=active]:to-purple-600 rounded-lg text-xs">
                    <CreditCard className="w-3 h-3 mr-1" />
                    Payment
                  </TabsTrigger>
                  <TabsTrigger value="links" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-violet-600 data-[state=active]:to-purple-600 rounded-lg text-xs">
                    <Link2 className="w-3 h-3 mr-1" />
                    Links
                  </TabsTrigger>
                </TabsList>
                
                <ScrollArea className="h-[50vh]">
                  <TabsContent value="info" className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                      <DetailItem icon={Disc3} label="Title" value={selectedTrack.title} />
                      <DetailItem icon={User} label="Artist" value={selectedTrack.singer} />
                      <DetailItem icon={Layers} label="Album" value={selectedTrack.album_name} />
                      <DetailItem icon={Tag} label="Genre" value={selectedTrack.genre} />
                      <DetailItem icon={Globe} label="Language" value={selectedTrack.language} />
                      <DetailItem icon={Activity} label="Mood" value={selectedTrack.mood} />
                      <DetailItem icon={Clock} label="Duration" value={formatDuration(selectedTrack.duration)} />
                      <DetailItem icon={Calendar} label="Release Date" value={selectedTrack.release_date} />
                      <DetailItem icon={Calendar} label="Upload Date" value={formatDate(selectedTrack._created_at)} />
                      <DetailItem icon={Hash} label="Row ID" value={selectedTrack._row_id} />
                      <DetailItem icon={Hash} label="ISRC" value={selectedTrack.isrc} />
                      <DetailItem icon={Hash} label="UPC" value={selectedTrack.upc} />
                    </div>
                    
                    {/* Stats */}
                    <div className="grid grid-cols-3 gap-3 mt-4">
                      <Card className="bg-blue-500/10 border-blue-500/30">
                        <CardContent className="p-4 text-center">
                          <Play className="w-6 h-6 text-blue-400 mx-auto mb-2" />
                          <p className="text-xl font-bold text-white">{(selectedTrack.streams || 0).toLocaleString()}</p>
                          <p className="text-xs text-gray-400">Streams</p>
                        </CardContent>
                      </Card>
                      <Card className="bg-green-500/10 border-green-500/30">
                        <CardContent className="p-4 text-center">
                          <DollarSign className="w-6 h-6 text-green-400 mx-auto mb-2" />
                          <p className="text-xl font-bold text-white">₹{(selectedTrack.earnings || 0).toFixed(2)}</p>
                          <p className="text-xs text-gray-400">Earnings</p>
                        </CardContent>
                      </Card>
                      <Card className="bg-purple-500/10 border-purple-500/30">
                        <CardContent className="p-4 text-center">
                          <TrendingUp className="w-6 h-6 text-purple-400 mx-auto mb-2" />
                          <p className="text-xl font-bold text-white">
                            ₹{selectedTrack.streams ? ((selectedTrack.earnings || 0) / selectedTrack.streams * 1000).toFixed(3) : '0.000'}
                          </p>
                          <p className="text-xs text-gray-400">Per 1K Streams</p>
                        </CardContent>
                      </Card>
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="media" className="space-y-4">
                    <div className="grid md:grid-cols-2 gap-4">
                      {/* Cover Art */}
                      <Card className="bg-white/5 border-white/10">
                        <CardHeader className="pb-2">
                          <CardTitle className="text-sm text-white flex items-center gap-2">
                            <ImageIcon className="w-4 h-4 text-pink-400" />
                            Cover Art
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="flex flex-col items-center">
                          {selectedTrack.cover_art ? (
                            <img 
                              src={selectedTrack.cover_art + '?w=200'} 
                              alt="Cover"
                              className="w-40 h-40 rounded-xl object-cover ring-2 ring-violet-500/30"
                              style={{ width: '160px' }}
                            />
                          ) : (
                            <div className="w-40 h-40 rounded-xl bg-gray-700/50 flex items-center justify-center">
                              <ImageIcon className="w-12 h-12 text-gray-500" />
                            </div>
                          )}
                          {selectedTrack.cover_art && (
                            <Button size="sm" className="mt-3" asChild>
                              <a href={selectedTrack.cover_art} download target="_blank">
                                <Download className="w-4 h-4 mr-1" />
                                Download
                              </a>
                            </Button>
                          )}
                        </CardContent>
                      </Card>
                      
                      {/* Audio */}
                      <Card className="bg-white/5 border-white/10">
                        <CardHeader className="pb-2">
                          <CardTitle className="text-sm text-white flex items-center gap-2">
                            <FileAudio className="w-4 h-4 text-violet-400" />
                            Audio File
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          {selectedTrack.audio_file ? (
                            <div className="space-y-3">
                              <div className="p-3 rounded-lg bg-gradient-to-r from-violet-500/10 to-purple-500/10 border border-violet-500/20">
                                <div className="flex items-center gap-2">
                                  <Volume2 className="w-5 h-5 text-violet-400" />
                                  <span className="text-white text-sm">Audio Track Available</span>
                                </div>
                              </div>
                              <audio controls className="w-full" style={{ filter: 'invert(1) hue-rotate(180deg)' }}>
                                <source src={selectedTrack.audio_file} type="audio/mpeg" />
                              </audio>
                              <Button size="sm" className="w-full" asChild>
                                <a href={selectedTrack.audio_file} download>
                                  <Download className="w-4 h-4 mr-1" />
                                  Download Audio
                                </a>
                              </Button>
                            </div>
                          ) : (
                            <div className="p-8 text-center text-gray-500">
                              <FileAudio className="w-12 h-12 mx-auto mb-2 opacity-50" />
                              <p>No audio file</p>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    </div>
                    
                    {/* AI Status */}
                    {selectedTrack.ai_status && (
                      <Card className="bg-cyan-500/10 border-cyan-500/30">
                        <CardContent className="p-4">
                          <div className="flex items-center gap-3">
                            <Bot className="w-6 h-6 text-cyan-400" />
                            <div>
                              <p className="text-white font-medium">AI Content Status</p>
                              <p className="text-sm text-gray-400">
                                Status: <span className="text-cyan-400">{selectedTrack.ai_status}</span>
                                {selectedTrack.ai_platform && <span> • Platform: {selectedTrack.ai_platform}</span>}
                              </p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    )}
                  </TabsContent>
                  
                  <TabsContent value="credits" className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                      <DetailItem icon={Mic} label="Singer/Artist" value={selectedTrack.singer} />
                      <DetailItem icon={User} label="Featuring Artists" value={selectedTrack.featuring_artists} />
                      <DetailItem icon={Music} label="Composer" value={selectedTrack.composer} />
                      <DetailItem icon={FileText} label="Lyricist" value={selectedTrack.lyricist} />
                      <DetailItem icon={Headphones} label="Producer" value={selectedTrack.producer} />
                      <DetailItem icon={Settings} label="Arranger" value={selectedTrack.arranger} />
                      <DetailItem icon={Building2} label="Label" value={selectedTrack.label} />
                    </div>
                    
                    {/* Uploader Info */}
                    {(() => {
                      const user = getUser(selectedTrack._created_by);
                      return user && (
                        <Card className="bg-gradient-to-r from-violet-500/10 to-purple-500/10 border-violet-500/30 mt-4">
                          <CardContent className="p-4">
                            <p className="text-xs text-gray-400 mb-2">Uploaded By</p>
                            <div className="flex items-center gap-3">
                              {user.profile_image ? (
                                <img src={user.profile_image + '?w=48'} alt="" className="w-12 h-12 rounded-full object-cover ring-2 ring-violet-500/30" style={{ width: '48px' }} />
                              ) : (
                                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-violet-500 to-purple-500 flex items-center justify-center">
                                  <User className="w-6 h-6 text-white" />
                                </div>
                              )}
                              <div>
                                <p className="text-white font-medium">{user.display_name || user.label_name}</p>
                                <p className="text-xs text-gray-400">{user.email}</p>
                                <Badge className="mt-1 text-[10px]">
                                  {user.account_type === 'label' ? '🏢 Label' : '🎤 Artist'}
                                </Badge>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })()}
                  </TabsContent>
                  
                  <TabsContent value="payment" className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                      <DetailItem icon={CreditCard} label="Payment Method" value={selectedTrack.payment_method} highlight />
                      <DetailItem icon={Phone} label="PhonePe Number" value={selectedTrack.phone_pay_number} />
                      <DetailItem icon={Phone} label="GPay Number" value={selectedTrack.gpay_number} />
                      <DetailItem icon={Banknote} label="Bank Name" value={selectedTrack.bank_name} />
                      <DetailItem icon={User} label="Account Holder" value={selectedTrack.bank_account_name} />
                      <DetailItem icon={Hash} label="Account Number" value={selectedTrack.bank_account_number} />
                      <DetailItem icon={FileText} label="IFSC Code" value={selectedTrack.bank_ifsc_code} />
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="links" className="space-y-4">
                    <div className="grid grid-cols-1 gap-3">
                      {selectedTrack.song_link && (
                        <a href={selectedTrack.song_link} target="_blank" rel="noopener noreferrer" className="p-4 rounded-xl bg-gradient-to-r from-green-500/10 to-emerald-500/10 border border-green-500/30 flex items-center gap-3 hover:bg-green-500/20 transition-colors group">
                          <Link2 className="w-6 h-6 text-green-400" />
                          <div className="flex-1">
                            <p className="text-white font-medium">Song Link</p>
                            <p className="text-xs text-gray-400 truncate">{selectedTrack.song_link}</p>
                          </div>
                          <ExternalLink className="w-4 h-4 text-green-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </a>
                      )}
                      {selectedTrack.smart_link && (
                        <a href={selectedTrack.smart_link} target="_blank" rel="noopener noreferrer" className="p-4 rounded-xl bg-gradient-to-r from-blue-500/10 to-cyan-500/10 border border-blue-500/30 flex items-center gap-3 hover:bg-blue-500/20 transition-colors group">
                          <Zap className="w-6 h-6 text-blue-400" />
                          <div className="flex-1">
                            <p className="text-white font-medium">Smart Link</p>
                            <p className="text-xs text-gray-400 truncate">{selectedTrack.smart_link}</p>
                          </div>
                          <ExternalLink className="w-4 h-4 text-blue-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </a>
                      )}
                      {!selectedTrack.song_link && !selectedTrack.smart_link && (
                        <div className="p-8 text-center text-gray-500">
                          <Link2 className="w-12 h-12 mx-auto mb-2 opacity-50" />
                          <p>No links available</p>
                        </div>
                      )}
                    </div>
                  </TabsContent>
                </ScrollArea>
              </Tabs>
              
              <div className="p-4 border-t border-violet-500/20 flex justify-between items-center">
                {/* Consent Terms Checkbox */}
                <div className="flex items-center gap-3 flex-1">
                  <Checkbox
                    id="consent"
                    checked={consentAgreed}
                    onCheckedChange={(checked) => setConsentAgreed(checked as boolean)}
                    className="border-violet-500/50 data-[state=checked]:bg-violet-500"
                  />
                  <label
                    htmlFor="consent"
                    className="text-xs text-gray-400 cursor-pointer select-none"
                  >
                    I agree to the{' '}
                    <a href="/terms" target="_blank" rel="noopener noreferrer" className="text-violet-400 hover:text-violet-300 underline">
                      Terms & Conditions
                    </a>
                    {' '}for downloading this data
                  </label>
                </div>
                <div className="flex gap-2">
                  <Button
                    onClick={handleDownloadPDF}
                    disabled={!consentAgreed}
                    className="bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 shadow-lg shadow-red-500/30 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <FileDown className="w-4 h-4 mr-2" />
                    Download PDF
                  </Button>
                  <Button onClick={() => setShowDetailDialog(false)} className="bg-gradient-to-r from-violet-600 to-purple-600">
                    Close
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminUploadViewUltra;
