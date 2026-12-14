// @ts-nocheck
import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { 
  Music, Plus, Edit2, Eye, Check, X, Search, Filter, Play, DollarSign, Download, 
  Sparkles, AlertTriangle, FileX, Ban, ShieldAlert, Copy, Bot, 
  Mail, Send, Clock, CheckCircle2, XCircle, RefreshCw, Headphones,
  User, Calendar, Globe, Disc, FileAudio, Image, Hash, Info, 
  MessageSquare, Bell, MailCheck, ExternalLink, Smartphone, Monitor,
  Building, Wallet, BarChart3, Youtube, CreditCard, Phone, Key, TrendingUp,
  Award, Star, Target, Shield, Layers, Settings, MoreVertical, Link2, FileDown, Palette
} from 'lucide-react';
import { toast } from 'sonner';
import TrackPDFDownloaderPro from './TrackPDFDownloaderPro';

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
  _created_at?: string;
  audio_file?: string;
  album_name?: string;
  ai_status?: string;
  ai_platform?: string;
  ai_scan_date?: string;
  // Additional track details
  isrc?: string;
  upc?: string;
  catalog_id?: string;
  release_date?: string;
  language?: string;
  label?: string;
  label_name?: string;
  artist_email?: string;
  composer?: string;
  lyricist?: string;
  producer?: string;
  duration?: number;
  bpm?: number;
  key_signature?: string;
  explicit_content?: boolean;
  distribution_platforms?: string[];
  content_category?: string;
  mood?: string;
  song_link?: string;
  smart_link?: string;
  youtube_id?: string;
  spotify_id?: string;
  apple_music_id?: string;
  // Email notification fields
  email_status?: string;
  email_sent_at?: string;
  email_message?: string;
  email_type?: string;
}

interface AdminTracksProps {
  tracks: Track[];
  onApprove: (track: Track) => void;
  onReject: (track: Track, reason?: string) => void;
  onDelete: (track: Track) => void;
  onViewDetails: (track: Track) => void;
  onEditTrack?: (track: Track, data: { title: string; singer: string; genre: string; album_name: string }) => void;
  onAddEarnings?: (track: Track, amount: number) => void;
  onUpdateStatus?: (track: Track, status: string) => void;
  onSendEmail?: (track: Track, emailType: string, message: string) => void;
}


// Email templates for different status notifications
const getEmailTemplates = (track: Track) => [
  {
    id: 'under_review',
    title: '🔍 Under Review Notice',
    icon: Clock,
    color: 'from-blue-500 to-cyan-600',
    subject: `Track Under Review: ${track.title}`,
    message: `Dear ${track.singer || 'Artist'},

Your track "${track.title}" is currently under review by our quality assurance team.

📀 Track Details:
• Title: ${track.title}
• Artist: ${track.singer || 'N/A'}
• Genre: ${track.genre || 'N/A'}
• Album: ${track.album_name || 'Single'}

⏱️ Review Status: UNDER REVIEW
📅 Submitted: ${track._created_at ? new Date(track._created_at).toLocaleDateString('en-IN') : 'N/A'}

We will notify you once the review is complete. This usually takes 24-48 hours.

Best regards,
Royal Banjara Studio Team`
  },
  {
    id: 'approved',
    title: '✅ Approval Notification',
    icon: CheckCircle2,
    color: 'from-green-500 to-emerald-600',
    subject: `🎉 Track Approved: ${track.title}`,
    message: `Dear ${track.singer || 'Artist'},

Congratulations! 🎉 Your track has been APPROVED and is now being distributed to all major platforms!

📀 Track Details:
• Title: ${track.title}
• Artist: ${track.singer || 'N/A'}
• Genre: ${track.genre || 'N/A'}
• Status: ✅ LIVE

🌍 Distribution Platforms:
Spotify, Apple Music, JioSaavn, Gaana, Wynk, YouTube Music, Amazon Music & 150+ more!

📊 Track your earnings in your artist dashboard.

Congratulations on your release!

Best regards,
Royal Banjara Studio Team`
  },
  {
    id: 'rejected',
    title: '❌ Rejection Notification',
    icon: XCircle,
    color: 'from-red-500 to-rose-600',
    subject: `Track Rejected: ${track.title}`,
    message: `Dear ${track.singer || 'Artist'},

Unfortunately, your track "${track.title}" could not be approved.

📀 Track Details:
• Title: ${track.title}
• Artist: ${track.singer || 'N/A'}
• Status: ❌ REJECTED

${track.rejection_reason ? `📝 Reason: ${track.rejection_reason}` : ''}

Please review our guidelines and resubmit your track after making necessary corrections.

Best regards,
Royal Banjara Studio Team`
  },
  {
    id: 'processing',
    title: '⚙️ Processing Update',
    icon: RefreshCw,
    color: 'from-purple-500 to-violet-600',
    subject: `Processing Update: ${track.title}`,
    message: `Dear ${track.singer || 'Artist'},

Your track "${track.title}" is currently being processed for distribution.

📀 Track Details:
• Title: ${track.title}
• Artist: ${track.singer || 'N/A'}
• Status: ⚙️ PROCESSING

Your track will be live on all platforms within 24-72 hours.

Best regards,
Royal Banjara Studio Team`
  },
  {
    id: 'streaming_links',
    title: '🔗 Streaming Links Ready',
    icon: ExternalLink,
    color: 'from-emerald-500 to-teal-600',
    subject: `🎵 Streaming Links Ready: ${track.title}`,
    message: `Dear ${track.singer || 'Artist'},

Great news! Your track "${track.title}" is now LIVE on all platforms!

📀 Track Details:
• Title: ${track.title}
• Artist: ${track.singer || 'N/A'}
• ISRC: ${track.isrc || 'N/A'}
• UPC: ${track.upc || 'N/A'}

🎧 Your track is now available on:
• Spotify
• Apple Music
• JioSaavn
• Gaana
• Wynk Music
• YouTube Music
• Amazon Music
• And 150+ more platforms!

📊 Check your dashboard for streaming links and analytics.

Best regards,
Royal Banjara Studio Team`
  },
  {
    id: 'royalty_payment',
    title: '💰 Royalty Payment',
    icon: Wallet,
    color: 'from-yellow-500 to-amber-600',
    subject: `💰 Royalty Payment Update: ${track.title}`,
    message: `Dear ${track.singer || 'Artist'},

Your royalty payment for "${track.title}" has been processed!

📀 Track Details:
• Title: ${track.title}
• Artist: ${track.singer || 'N/A'}
• Total Streams: ${track.streams?.toLocaleString() || '0'}
• Earnings: ₹${track.earnings?.toFixed(2) || '0.00'}

💳 Payment Status: PROCESSED
📅 Date: ${new Date().toLocaleDateString('en-IN')}

Please check your registered payment method for the deposit.

Best regards,
Royal Banjara Studio Team`
  },
  {
    id: 'isrc_upc',
    title: '🆔 ISRC/UPC Generated',
    icon: Hash,
    color: 'from-indigo-500 to-blue-600',
    subject: `📝 ISRC/UPC Generated: ${track.title}`,
    message: `Dear ${track.singer || 'Artist'},

Your unique identifiers have been generated for "${track.title}"!

📀 Track Details:
• Title: ${track.title}
• Artist: ${track.singer || 'N/A'}

🆔 Identifiers:
• ISRC: ${track.isrc || 'Pending Generation'}
• UPC: ${track.upc || 'Pending Generation'}
• Catalog ID: ${track.catalog_id || 'N/A'}

These codes are essential for tracking royalties across platforms.

Best regards,
Royal Banjara Studio Team`
  },
  {
    id: 'content_id',
    title: '🛡️ Content ID Registered',
    icon: ShieldAlert,
    color: 'from-violet-500 to-purple-600',
    subject: `🛡️ Content ID Registered: ${track.title}`,
    message: `Dear ${track.singer || 'Artist'},

Your track "${track.title}" has been registered with YouTube Content ID!

📀 Track Details:
• Title: ${track.title}
• Artist: ${track.singer || 'N/A'}
• Content ID Status: ✅ REGISTERED

🛡️ Protection Features:
• Automatic claim on YouTube uploads using your music
• Revenue collection from third-party usage
• Copyright protection worldwide

This means if anyone uses your music on YouTube, you'll automatically earn royalties!

Best regards,
Royal Banjara Studio Team`
  },
  {
    id: 'platform_update',
    title: '📱 Platform Distribution Update',
    icon: Globe,
    color: 'from-cyan-500 to-blue-600',
    subject: `📱 Distribution Update: ${track.title}`,
    message: `Dear ${track.singer || 'Artist'},

Distribution update for your track "${track.title}":

📀 Track Details:
• Title: ${track.title}
• Artist: ${track.singer || 'N/A'}

📱 Platform Status:
• Spotify: ✅ Live
• Apple Music: ✅ Live
• JioSaavn: ✅ Live
• Gaana: ✅ Live
• Wynk Music: ✅ Live
• YouTube Music: ✅ Live
• Amazon Music: ✅ Live

All major platforms have been updated successfully!

Best regards,
Royal Banjara Studio Team`
  },
  {
    id: 'metadata_update',
    title: '📝 Metadata Update Required',
    icon: FileAudio,
    color: 'from-orange-500 to-red-600',
    subject: `⚠️ Metadata Update Required: ${track.title}`,
    message: `Dear ${track.singer || 'Artist'},

Action Required: Your track "${track.title}" needs metadata updates.

📀 Track Details:
• Title: ${track.title}
• Artist: ${track.singer || 'N/A'}
• Status: NEEDS UPDATE

⚠️ Issues Found:
• Please verify and update your track metadata
• Ensure cover art meets specifications (3000x3000px)
• Verify artist name spelling

📋 Next Steps:
1. Log in to your dashboard
2. Go to your track details
3. Update the required information
4. Resubmit for approval

Best regards,
Royal Banjara Studio Team`
  },
  {
    id: 'takedown_notice',
    title: '⚠️ Takedown Notice',
    icon: Ban,
    color: 'from-red-600 to-rose-700',
    subject: `⚠️ Takedown Notice: ${track.title}`,
    message: `Dear ${track.singer || 'Artist'},

Important Notice: Your track "${track.title}" has been taken down.

📀 Track Details:
• Title: ${track.title}
• Artist: ${track.singer || 'N/A'}
• Previous Status: ${track.status}
• Current Status: TAKEN DOWN

⚠️ Reason:
This action was taken due to policy violation or at your request.

📋 Next Steps:
If this was done in error or you wish to appeal, please contact support.

Best regards,
Royal Banjara Studio Team`
  },
  {
    id: 'verification_reminder',
    title: '🔐 Verification Required',
    icon: Key,
    color: 'from-amber-500 to-orange-600',
    subject: `🔐 Verification Required for: ${track.title}`,
    message: `Dear ${track.singer || 'Artist'},

Action Required: Verification needed for your track "${track.title}".

📀 Track Details:
• Title: ${track.title}
• Artist: ${track.singer || 'N/A'}

🔐 Verification Steps:
1. Complete your KYC verification
2. Upload required documents
3. Verify your identity

⏰ Please complete within 7 days to avoid delays in distribution.

Best regards,
Royal Banjara Studio Team`
  },
  {
    id: 'congratulations',
    title: '🎊 Congratulations!',
    icon: Sparkles,
    color: 'from-pink-500 to-rose-600',
    subject: `🎊 Congratulations on Your Success: ${track.title}`,
    message: `Dear ${track.singer || 'Artist'},

🎊 CONGRATULATIONS! 🎊

Your track "${track.title}" has achieved a milestone!

📀 Track Details:
• Title: ${track.title}
• Artist: ${track.singer || 'N/A'}
• Total Streams: ${track.streams?.toLocaleString() || '0'}
• Total Earnings: ₹${track.earnings?.toFixed(2) || '0.00'}

🏆 Keep up the amazing work! Your music is reaching fans worldwide!

We're proud to have you as part of Royal Banjara Studio family!

Best regards,
Royal Banjara Studio Team`
  },
  {
    id: 'custom',
    title: '✉️ Custom Message',
    icon: MessageSquare,
    color: 'from-gray-500 to-slate-600',
    subject: `Update about: ${track.title}`,
    message: `Dear ${track.singer || 'Artist'},

Regarding your track "${track.title}":

[Your message here]

Best regards,
Royal Banjara Studio Team`
  }
];

// Generate consistent catalog ID - same ID for same track always
const generateCatalogId = (trackId: number, createdAt?: number) => {
  const prefix = 'RBS';
  const trackPart = trackId.toString().padStart(6, '0');
  const timestamp = createdAt ? createdAt.toString(36).toUpperCase().slice(-4) : trackId.toString(36).toUpperCase().padStart(4, '0');
  return `${prefix}-${timestamp}-${trackPart}`;
};

export default function AdminTracksUltraEnhanced({ 
  tracks, 
  onApprove, 
  onReject, 
  onViewDetails, 
  onEditTrack, 
  onAddEarnings,
  onUpdateStatus,
  onSendEmail 
}: AdminTracksProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showEarningsDialog, setShowEarningsDialog] = useState(false);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showDetailsDialog, setShowDetailsDialog] = useState(false);
  const [showEmailDialog, setShowEmailDialog] = useState(false);
  const [showStatusDialog, setShowStatusDialog] = useState(false);
  const [showPDFDialog, setShowPDFDialog] = useState(false);
  const [selectedTrack, setSelectedTrack] = useState<Track | null>(null);
  const [selectedEmailTemplate, setSelectedEmailTemplate] = useState<string>('');
  const [emailMessage, setEmailMessage] = useState('');
  const [emailSubject, setEmailSubject] = useState('');
  const [isSendingEmail, setIsSendingEmail] = useState(false);
  const [newStatus, setNewStatus] = useState('');
  const [viewMode, setViewMode] = useState<'desktop' | 'mobile'>('desktop');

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
    const q = searchQuery.toLowerCase().trim();
    const t: any = track;
    const matchesSearch = !q || [t.title, t.singer, t.isrc, t.upc, t.isrc_code, t.upc_code, t.ddex_id, t.album, t.label].some((v: any) => String(v ?? "").toLowerCase().includes(q));
    const matchesStatus = statusFilter === 'all' || track.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const stats = {
    total: tracks.length,
    pending: tracks.filter(t => t.status === 'pending').length,
    under_review: tracks.filter(t => t.status === 'under_review').length,
    live: tracks.filter(t => t.status === 'live' || t.status === 'approved').length,
    rejected: tracks.filter(t => t.status === 'rejected').length,
    processing: tracks.filter(t => t.status === 'processing').length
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

  const openDetailsDialog = (track: Track) => {
    setSelectedTrack(track);
    setShowDetailsDialog(true);
  };

  const openEmailDialog = (track: Track) => {
    setSelectedTrack(track);
    setSelectedEmailTemplate('');
    setEmailMessage('');
    setEmailSubject('');
    setShowEmailDialog(true);
  };

  const openStatusDialog = (track: Track) => {
    setSelectedTrack(track);
    setNewStatus(track.status);
    setShowStatusDialog(true);
  };

  const openPDFDialog = (track: Track) => {
    setSelectedTrack(track);
    setShowPDFDialog(true);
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
    toast.success('Track updated successfully!');
  };

  const handleAddEarnings = () => {
    if (!selectedTrack || !earningsAmount) return;
    if (onAddEarnings) {
      onAddEarnings(selectedTrack, Number(earningsAmount));
    }
    setShowEarningsDialog(false);
    setSelectedTrack(null);
    setEarningsAmount('');
    toast.success('Earnings added successfully!');
  };

  const handleAddTrack = () => {
    if (!newTitle || !newSinger) return;
    setShowAddDialog(false);
    setNewTitle('');
    setNewSinger('');
    setNewGenre('');
    setNewAlbum('');
    toast.success('Track added successfully!');
  };

  const handleUpdateStatus = () => {
    if (!selectedTrack || !newStatus) return;
    if (newStatus === 'rejected') {
      // dropdown se REJECT chuna — seedha reject nahi, pehle reason dialog
      // khulega (Ek-Tap quick reasons ke saath) taki artist ko wajah mile
      setShowStatusDialog(false);
      onReject(selectedTrack);
      return;
    }
    if (onUpdateStatus) {
      onUpdateStatus(selectedTrack, newStatus);
    }
    setShowStatusDialog(false);
    setSelectedTrack(null);
    toast.success(`Status updated to: ${newStatus.replace('_', ' ').toUpperCase()}`);
  };

  // Open reject dialog with templates
  // v2: reject ab EK hi jagah se — parent ka MAIN dialog (Ek-Tap quick
  // reasons + email templates sab wahin milte hain, double dialog khatam)
  const openRejectDialog = (track: Track) => onReject(track);

  // Get catalog ID for track - use stored or generate consistent
  const getCatalogId = (track: Track) => {
    return track.catalog_id || generateCatalogId(track._row_id, track._created_at);
  };

  // Handle email template selection
  const handleEmailTemplateSelect = (templateId: string) => {
    if (!selectedTrack) return;
    
    setSelectedEmailTemplate(templateId);
    const templates = getEmailTemplates(selectedTrack);
    const template = templates.find(t => t.id === templateId);
    
    if (template) {
      setEmailSubject(template.subject);
      setEmailMessage(template.message);
    }
  };

  // Handle send email
  const handleSendEmail = async () => {
    if (!selectedTrack || !emailMessage.trim()) return;
    
    setIsSendingEmail(true);
    
    // Simulate email sending
    setTimeout(() => {
      if (onSendEmail) {
        onSendEmail(selectedTrack, selectedEmailTemplate, emailMessage);
      }
      setIsSendingEmail(false);
      setShowEmailDialog(false);
      setSelectedTrack(null);
      toast.success('Email sent successfully to artist!');
    }, 1500);
  };


  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      pending: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
      under_review: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
      live: 'bg-green-500/20 text-green-400 border-green-500/30',
      approved: 'bg-green-500/20 text-green-400 border-green-500/30',
      rejected: 'bg-red-500/20 text-red-400 border-red-500/30',
      processing: 'bg-purple-500/20 text-purple-400 border-purple-500/30'
    };
    return styles[status] || styles.pending;
  };

  const getStatusIcon = (status: string) => {
    const icons: Record<string, React.ReactNode> = {
      pending: <Clock className="w-3 h-3" />,
      under_review: <Eye className="w-3 h-3" />,
      live: <CheckCircle2 className="w-3 h-3" />,
      approved: <CheckCircle2 className="w-3 h-3" />,
      rejected: <XCircle className="w-3 h-3" />,
      processing: <RefreshCw className="w-3 h-3 animate-spin" />
    };
    return icons[status] || icons.pending;
  };

  return (
    <div className="space-y-4">
      {/* Header with View Mode Toggle */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-red-400 bg-clip-text text-transparent">
            🎵 Track Management
          </h2>
          <p className="text-sm text-gray-400">Manage all artist tracks with advanced controls</p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant={viewMode === 'desktop' ? 'default' : 'outline'}
            onClick={() => setViewMode('desktop')}
            className={viewMode === 'desktop' ? 'bg-purple-600' : 'border-white/20'}
          >
            <Monitor className="w-4 h-4" />
          </Button>
          <Button
            size="sm"
            variant={viewMode === 'mobile' ? 'default' : 'outline'}
            onClick={() => setViewMode('mobile')}
            className={viewMode === 'mobile' ? 'bg-purple-600' : 'border-white/20'}
          >
            <Smartphone className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Stats Cards - Responsive Grid */}
      <div className={`grid gap-3 ${viewMode === 'mobile' ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-6'}`}>
        <Card className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border-blue-500/30 hover:scale-105 transition-transform cursor-pointer">
          <CardContent className="p-3 sm:p-4">
            <Music className="w-4 h-4 sm:w-5 sm:h-5 text-blue-400 mb-1" />
            <p className="text-xl sm:text-2xl font-bold text-white">{stats.total}</p>
            <p className="text-[10px] sm:text-xs text-gray-400">Total Tracks</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-yellow-500/20 to-orange-500/20 border-yellow-500/30 hover:scale-105 transition-transform cursor-pointer">
          <CardContent className="p-3 sm:p-4">
            <Clock className="w-4 h-4 sm:w-5 sm:h-5 text-yellow-400 mb-1" />
            <p className="text-xl sm:text-2xl font-bold text-white">{stats.pending}</p>
            <p className="text-[10px] sm:text-xs text-gray-400">Pending</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border-cyan-500/30 hover:scale-105 transition-transform cursor-pointer">
          <CardContent className="p-3 sm:p-4">
            <Eye className="w-4 h-4 sm:w-5 sm:h-5 text-cyan-400 mb-1" />
            <p className="text-xl sm:text-2xl font-bold text-white">{stats.under_review}</p>
            <p className="text-[10px] sm:text-xs text-gray-400">Under Review</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-purple-500/20 to-violet-500/20 border-purple-500/30 hover:scale-105 transition-transform cursor-pointer">
          <CardContent className="p-3 sm:p-4">
            <RefreshCw className="w-4 h-4 sm:w-5 sm:h-5 text-purple-400 mb-1" />
            <p className="text-xl sm:text-2xl font-bold text-white">{stats.processing}</p>
            <p className="text-[10px] sm:text-xs text-gray-400">Processing</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 border-green-500/30 hover:scale-105 transition-transform cursor-pointer">
          <CardContent className="p-3 sm:p-4">
            <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-green-400 mb-1" />
            <p className="text-xl sm:text-2xl font-bold text-white">{stats.live}</p>
            <p className="text-[10px] sm:text-xs text-gray-400">Live</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-red-500/20 to-rose-500/20 border-red-500/30 hover:scale-105 transition-transform cursor-pointer">
          <CardContent className="p-3 sm:p-4">
            <XCircle className="w-4 h-4 sm:w-5 sm:h-5 text-red-400 mb-1" />
            <p className="text-xl sm:text-2xl font-bold text-white">{stats.rejected}</p>
            <p className="text-[10px] sm:text-xs text-gray-400">Rejected</p>
          </CardContent>
        </Card>
      </div>

      {/* Filter Bar - Mobile Optimized */}
      <Card className="bg-gradient-to-r from-gray-900/80 via-gray-800/80 to-gray-900/80 border-purple-500/20">
        <CardContent className="p-3 sm:p-4">
          <div className={`flex gap-2 sm:gap-3 ${viewMode === 'mobile' ? 'flex-col' : 'flex-col sm:flex-row'}`}>
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Search title, singer, ISRC, UPC, DDEX..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-white/5 border-white/10 pl-10 h-10"
              />
            </div>
            <div className={`flex gap-2 ${viewMode === 'mobile' ? 'flex-col' : 'flex-row'}`}>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="bg-white/5 border-white/10 w-full sm:w-44 h-10">
                  <Filter className="w-4 h-4 mr-2" />
                  <SelectValue placeholder="Filter Status" />
                </SelectTrigger>
                <SelectContent className="bg-gray-900 border-white/20">
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">⏳ Pending</SelectItem>
                  <SelectItem value="under_review">🔍 Under Review</SelectItem>
                  <SelectItem value="processing">⚙️ Processing</SelectItem>
                  <SelectItem value="live">✅ Live</SelectItem>
                  <SelectItem value="rejected">❌ Rejected</SelectItem>
                </SelectContent>
              </Select>
              <Button
                onClick={() => setShowAddDialog(true)}
                className="bg-gradient-to-r from-green-600 to-emerald-600 hover:scale-105 transition-transform h-10"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Track
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tracks List - Responsive Cards */}
      <div className={`grid gap-3 ${viewMode === 'mobile' ? 'grid-cols-1' : 'grid-cols-1'}`}>
        {filteredTracks.length === 0 ? (
          <Card className="bg-gradient-to-br from-gray-900/50 to-gray-800/50 border-white/10">
            <CardContent className="p-8 text-center text-gray-400">
              <Music className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>No tracks found</p>
            </CardContent>
          </Card>
        ) : (
          filteredTracks.map(track => (
            <Card 
              key={track._row_id} 
              className="bg-gradient-to-r from-gray-900/80 via-gray-800/80 to-gray-900/80 border-white/10 hover:border-purple-500/30 transition-all hover:scale-[1.01] overflow-hidden"
            >
              <CardContent className={`p-3 sm:p-4 ${viewMode === 'mobile' ? '' : ''}`}>
                <div className={`flex gap-3 sm:gap-4 ${viewMode === 'mobile' ? 'flex-col' : 'flex-row'}`}>
                  {/* Cover Art */}
                  <div className={`relative flex-shrink-0 ${viewMode === 'mobile' ? 'flex items-center gap-3' : ''}`}>
                    {track.cover_art ? (
                      <img 
                        src={track.cover_art + '?w=80'} 
                        alt={track.title}
                        className={`rounded-lg object-cover ${viewMode === 'mobile' ? 'w-16 h-16' : 'w-20 h-20'}`}
                        style={{ width: viewMode === 'mobile' ? '64px' : '80px' }}
                      />
                    ) : (
                      <div className={`rounded-lg bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center ${viewMode === 'mobile' ? 'w-16 h-16' : 'w-20 h-20'}`}>
                        <Music className="w-6 h-6 sm:w-8 sm:h-8 text-purple-400" />
                      </div>
                    )}
                    {viewMode === 'mobile' && (
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-white text-base truncate">{track.title}</h3>
                        <p className="text-xs text-gray-400">Artist: {track.singer || 'Unknown'}</p>
                        {track.status === 'rejected' && (
                          <p className="text-[10px] text-red-300 mt-0.5"><b>❌ Reason:</b> {track.rejection_reason || 'Reason store nahi hua'}</p>
                        )}
                        <Badge className={`mt-1 ${getStatusBadge(track.status)} text-[10px]`}>
                          {getStatusIcon(track.status)}
                          <span className="ml-1">{track.status.replace('_', ' ')}</span>
                        </Badge>
                      </div>
                    )}
                    {viewMode === 'desktop' && (
                      <Badge className={`absolute -top-2 -right-2 ${getStatusBadge(track.status)}`}>
                        {getStatusIcon(track.status)}
                        <span className="ml-1">{track.status.replace('_', ' ')}</span>
                      </Badge>
                    )}
                  </div>

                  {/* Track Info - Desktop Only */}
                  {viewMode === 'desktop' && (
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-white text-lg mb-1 truncate">{track.title}</h3>
                      <p className="text-sm text-gray-400 mb-1">Artist: {track.singer || 'Unknown'}</p>
                      {track.status === 'rejected' && (
                        <div className="mb-2 rounded-lg bg-red-500/10 border border-red-500/30 px-2 py-1.5" data-testid={`ultra-reject-reason-${track._row_id}`}>
                          <p className="text-[11px] text-red-300"><span className="font-bold">❌ Reject Reason:</span> {track.rejection_reason || 'Reason store nahi hua (purana reject)'}</p>
                        </div>
                      )}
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
                        {track.email_status && (
                          <div className="flex items-center gap-1 text-blue-400">
                            <MailCheck className="w-3 h-3" />
                            <span>Email: {track.email_status}</span>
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
                  )}

                  {/* Action Buttons */}
                  <div className={`flex gap-2 flex-shrink-0 ${viewMode === 'mobile' ? 'flex-wrap' : 'flex-col'}`}>
                    {/* View Full Details */}
                    <Button
                      size="sm"
                      onClick={() => openDetailsDialog(track)}
                      className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:scale-105 transition-transform text-xs"
                    >
                      <Eye className="w-3 h-3 mr-1" />
                      Details
                    </Button>

                    {/* Send Email */}
                    <Button
                      size="sm"
                      onClick={() => openEmailDialog(track)}
                      className="bg-gradient-to-r from-purple-600 to-pink-600 hover:scale-105 transition-transform text-xs"
                    >
                      <Mail className="w-3 h-3 mr-1" />
                      Email
                    </Button>

                    {/* Change Status */}
                    <Button
                      size="sm"
                      onClick={() => openStatusDialog(track)}
                      className="bg-gradient-to-r from-orange-600 to-amber-600 hover:scale-105 transition-transform text-xs"
                    >
                      <RefreshCw className="w-3 h-3 mr-1" />
                      Status
                    </Button>

                    {/* Download PDF - NEW */}
                    <Button
                      size="sm"
                      onClick={() => openPDFDialog(track)}
                      className="bg-gradient-to-r from-violet-600 to-purple-600 hover:scale-105 transition-transform text-xs shine-effect"
                    >
                      <FileDown className="w-3 h-3 mr-1" />
                      PDF
                    </Button>

                    {/* More Actions Dropdown */}
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          size="sm"
                          variant="outline"
                          className="border-white/20 hover:bg-white/10 text-xs"
                        >
                          <MoreVertical className="w-3 h-3 mr-1" />
                          More
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent className="bg-gray-900 border-white/20 w-56">
                        <DropdownMenuLabel className="text-gray-400 text-xs">Quick Actions</DropdownMenuLabel>
                        <DropdownMenuSeparator className="bg-white/10" />
                        
                        {/* Quick Status Changes */}
                        {track.status !== 'live' && track.status !== 'approved' && (
                          <DropdownMenuItem 
                            className="text-green-400 hover:bg-green-500/20 cursor-pointer"
                            onClick={() => {
                              if (onUpdateStatus) onUpdateStatus(track, 'live');
                            }}
                          >
                            <CheckCircle2 className="w-4 h-4 mr-2" />
                            Set Live
                          </DropdownMenuItem>
                        )}
                        
                        {track.status !== 'processing' && (
                          <DropdownMenuItem 
                            className="text-purple-400 hover:bg-purple-500/20 cursor-pointer"
                            onClick={() => {
                              if (onUpdateStatus) onUpdateStatus(track, 'processing');
                            }}
                          >
                            <RefreshCw className="w-4 h-4 mr-2" />
                            Set Processing
                          </DropdownMenuItem>
                        )}
                        
                        {track.status !== 'under_review' && (
                          <DropdownMenuItem 
                            className="text-blue-400 hover:bg-blue-500/20 cursor-pointer"
                            onClick={() => {
                              if (onUpdateStatus) onUpdateStatus(track, 'under_review');
                            }}
                          >
                            <Eye className="w-4 h-4 mr-2" />
                            Set Under Review
                          </DropdownMenuItem>
                        )}
                        
                        <DropdownMenuSeparator className="bg-white/10" />
                        
                        {/* Edit & Earnings */}
                        {onEditTrack && (
                          <DropdownMenuItem 
                            className="text-white hover:bg-white/10 cursor-pointer"
                            onClick={() => openEditDialog(track)}
                          >
                            <Edit2 className="w-4 h-4 mr-2" />
                            Edit Track Info
                          </DropdownMenuItem>
                        )}
                        
                        {onAddEarnings && (
                          <DropdownMenuItem 
                            className="text-green-400 hover:bg-green-500/20 cursor-pointer"
                            onClick={() => openEarningsDialog(track)}
                          >
                            <DollarSign className="w-4 h-4 mr-2" />
                            Add Earnings
                          </DropdownMenuItem>
                        )}
                        
                        <DropdownMenuSeparator className="bg-white/10" />
                        
                        {/* Downloads */}
                        {track.cover_art && (
                          <DropdownMenuItem asChild className="text-purple-400 hover:bg-purple-500/20 cursor-pointer">
                            <a href={track.cover_art + '?w=3000&h=3000'} download>
                              <Image className="w-4 h-4 mr-2" />
                              Download 4K Cover
                            </a>
                          </DropdownMenuItem>
                        )}
                        
                        {track.audio_file && (
                          <DropdownMenuItem asChild className="text-cyan-400 hover:bg-cyan-500/20 cursor-pointer">
                            <a href={track.audio_file} download>
                              <Download className="w-4 h-4 mr-2" />
                              Download Audio
                            </a>
                          </DropdownMenuItem>
                        )}
                        
                        <DropdownMenuSeparator className="bg-white/10" />
                        
                        {/* Copy Track Details */}
                        <DropdownMenuItem 
                          className="text-white hover:bg-white/10 cursor-pointer"
                          onClick={() => {
                            const details = `Track: ${track.title}\nArtist: ${track.singer || 'N/A'}\nGenre: ${track.genre || 'N/A'}\nISRC: ${track.isrc || 'N/A'}\nUPC: ${track.upc || 'N/A'}\nStatus: ${track.status}`;
                            navigator.clipboard.writeText(details);
                            toast.success('Track details copied!');
                          }}
                        >
                          <Copy className="w-4 h-4 mr-2" />
                          Copy Track Details
                        </DropdownMenuItem>
                        
                        {/* Generate Catalog ID */}
                        <DropdownMenuItem 
                          className="text-yellow-400 hover:bg-yellow-500/20 cursor-pointer"
                          onClick={() => {
                            const catalogId = getCatalogId(track);
                            navigator.clipboard.writeText(catalogId);
                            toast.success(`Catalog ID copied: ${catalogId}`);
                          }}
                        >
                          <Hash className="w-4 h-4 mr-2" />
                          Copy Catalog ID
                        </DropdownMenuItem>
                        
                        {/* External Link */}
                        {track.song_link && (
                          <DropdownMenuItem asChild className="text-blue-400 hover:bg-blue-500/20 cursor-pointer">
                            <a href={track.song_link} target="_blank" rel="noopener noreferrer">
                              <ExternalLink className="w-4 h-4 mr-2" />
                              Open Streaming Link
                            </a>
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>

                    <div className="flex gap-2">
                      {['pending', 'under_review', 'processing', 'review'].includes(track.status) && (
                        <Button
                          size="sm"
                          onClick={() => onApprove(track)}
                          className="bg-green-600 hover:bg-green-700 hover:scale-105 transition-transform"
                          data-testid={`row-approve-${track._row_id}`}
                        >
                          <Check className="w-3 h-3" />
                        </Button>
                      )}
                      {track.status !== 'rejected' && (
                        <Button
                          size="sm"
                          onClick={() => openRejectDialog(track)}
                          className="bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 hover:scale-105 transition-all shadow-lg shadow-red-500/30"
                          data-testid={`row-reject-${track._row_id}`}
                        >
                          <X className="w-3 h-3 mr-1" />
                          <Sparkles className="w-3 h-3" />
                        </Button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Mobile Stats Row with Cover Download */}
                {viewMode === 'mobile' && (
                  <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-white/10">
                    <div className="flex items-center gap-1 text-gray-400 text-xs">
                      <Play className="w-3 h-3" />
                      <span>{track.streams?.toLocaleString() || 0}</span>
                    </div>
                    <div className="flex items-center gap-1 text-green-400 text-xs">
                      <DollarSign className="w-3 h-3" />
                      <span>₹{(track.earnings || 0).toFixed(2)}</span>
                    </div>
                    {track.genre && (
                      <div className="flex items-center gap-1 text-purple-400 text-xs">
                        <Disc className="w-3 h-3" />
                        <span>{track.genre}</span>
                      </div>
                    )}
                    {/* Cover Art Download - Mobile */}
                    {track.cover_art && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-6 px-2 text-[10px] border-purple-500/30 text-purple-400 hover:bg-purple-500/10"
                        asChild
                      >
                        <a href={track.cover_art + '?w=3000&h=3000'} download>
                          <Download className="w-3 h-3 mr-1" />
                          Cover
                        </a>
                      </Button>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Full Track Details Dialog */}
      <Dialog open={showDetailsDialog} onOpenChange={setShowDetailsDialog}>
        <DialogContent className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 border-purple-500/30 max-w-4xl max-h-[90vh] overflow-hidden">
          <DialogHeader className="pb-4 border-b border-purple-500/20">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-gradient-to-br from-purple-500/30 to-pink-500/30 border border-purple-500/30">
                <Info className="w-6 h-6 text-purple-400" />
              </div>
              <div>
                <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-red-400 bg-clip-text text-transparent">
                  Track Full Details
                </DialogTitle>
                <DialogDescription className="text-gray-400">
                  Complete information about the uploaded track
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          {selectedTrack && (
            <ScrollArea className="max-h-[60vh] pr-4">
              <div className="space-y-6 py-4">
                {/* Track Header */}
                <div className="flex items-start gap-4 p-4 rounded-xl bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/20">
                  {selectedTrack.cover_art ? (
                    <img 
                      src={selectedTrack.cover_art + '?w=120'} 
                      alt={selectedTrack.title}
                      className="w-24 h-24 rounded-xl object-cover ring-2 ring-purple-500/30"
                      style={{ width: '96px' }}
                    />
                  ) : (
                    <div className="w-24 h-24 rounded-xl bg-gradient-to-br from-purple-500/30 to-pink-500/30 flex items-center justify-center">
                      <Music className="w-10 h-10 text-purple-400" />
                    </div>
                  )}
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-white">{selectedTrack.title}</h3>
                    <p className="text-gray-400">{selectedTrack.singer || 'Unknown Artist'}</p>
                    <div className="flex flex-wrap gap-2 mt-2">
                      <Badge className={getStatusBadge(selectedTrack.status)}>
                        {getStatusIcon(selectedTrack.status)}
                        <span className="ml-1">{selectedTrack.status.replace('_', ' ').toUpperCase()}</span>
                      </Badge>
                      <Badge className="bg-purple-500/20 text-purple-400 border-purple-500/30">
                        🆔 {getCatalogId(selectedTrack)}
                      </Badge>
                    </div>
                  </div>
                </div>

                {/* Details Tabs */}
                <Tabs defaultValue="basic" className="w-full">
                  <TabsList className="grid grid-cols-4 gap-2 bg-white/5 p-1 rounded-lg">
                    <TabsTrigger value="basic" className="data-[state=active]:bg-purple-600 text-xs sm:text-sm">
                      <Info className="w-3 h-3 mr-1" />
                      Basic
                    </TabsTrigger>
                    <TabsTrigger value="audio" className="data-[state=active]:bg-purple-600 text-xs sm:text-sm">
                      <Headphones className="w-3 h-3 mr-1" />
                      Audio
                    </TabsTrigger>
                    <TabsTrigger value="credits" className="data-[state=active]:bg-purple-600 text-xs sm:text-sm">
                      <User className="w-3 h-3 mr-1" />
                      Credits
                    </TabsTrigger>
                    <TabsTrigger value="distribution" className="data-[state=active]:bg-purple-600 text-xs sm:text-sm">
                      <Globe className="w-3 h-3 mr-1" />
                      Dist.
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="basic" className="mt-4 space-y-3">
                    {/* Cover Art Section with Download */}
                    <div className="p-4 rounded-xl bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/20">
                      <div className="flex items-center justify-between mb-3">
                        <Label className="text-sm font-semibold text-purple-300 flex items-center gap-2">
                          <Image className="w-4 h-4" />
                          Cover Art (3000x3000px)
                        </Label>
                        {selectedTrack.cover_art && (
                          <Button 
                            size="sm" 
                            className="bg-gradient-to-r from-purple-600 to-pink-600 hover:scale-105 transition-transform"
                            asChild
                          >
                            <a 
                              href={selectedTrack.cover_art + '?w=3000&h=3000'} 
                              download={`cover_${selectedTrack.title.replace(/\s+/g, '_')}_4K.png`}
                              target="_blank"
                            >
                              <Download className="w-3 h-3 mr-1" />
                              Download 4K
                            </a>
                          </Button>
                        )}
                      </div>
                      {selectedTrack.cover_art ? (
                        <div className="relative">
                          <img 
                            src={selectedTrack.cover_art + '?w=600'} 
                            alt="Cover Art Preview"
                            className="w-full rounded-lg border-2 border-purple-500/30"
                            style={{ maxWidth: '400px' }}
                          />
                          <div className="absolute bottom-2 right-2 bg-black/70 px-2 py-1 rounded text-xs text-white">
                            3000 × 3000 px
                          </div>
                        </div>
                      ) : (
                        <div className="text-center py-8 text-gray-400">
                          <Image className="w-12 h-12 mx-auto mb-2 opacity-50" />
                          <p>No cover art uploaded</p>
                        </div>
                      )}
                    </div>

                    {/* All Basic Fields */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <DetailItem icon={<Music className="w-4 h-4" />} label="Title" value={selectedTrack.title} />
                      <DetailItem icon={<User className="w-4 h-4" />} label="Main Artist" value={selectedTrack.singer || 'N/A'} />
                      <DetailItem icon={<Disc className="w-4 h-4" />} label="Album" value={selectedTrack.album_name || 'Single Release'} />
                      <DetailItem icon={<Hash className="w-4 h-4" />} label="Genre" value={selectedTrack.genre || 'N/A'} />
                      <DetailItem icon={<Globe className="w-4 h-4" />} label="Language" value={selectedTrack.language || 'N/A'} />
                      <DetailItem icon={<Calendar className="w-4 h-4" />} label="Release Date" value={selectedTrack.release_date || 'N/A'} />
                      <DetailItem icon={<Hash className="w-4 h-4" />} label="ISRC Code" value={selectedTrack.isrc || 'Pending Assignment'} />
                      <DetailItem icon={<Hash className="w-4 h-4" />} label="UPC/EAN Code" value={selectedTrack.upc || 'Pending Assignment'} />
                      <DetailItem icon={<Hash className="w-4 h-4" />} label="Content Category" value={selectedTrack.content_category || 'Audio'} />
                      <DetailItem icon={<Music className="w-4 h-4" />} label="Mood" value={selectedTrack.mood || 'N/A'} />
                      <DetailItem icon={<Calendar className="w-4 h-4" />} label="Created Date" value={selectedTrack._created_at ? new Date(selectedTrack._created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'N/A'} />
                      <DetailItem icon={<User className="w-4 h-4" />} label="Label" value={selectedTrack.label_name || 'Independent'} />
                    </div>
                  </TabsContent>

                  <TabsContent value="audio" className="mt-4 space-y-3">
                    {/* Audio File with Download */}
                    <div className="p-4 rounded-xl bg-gradient-to-r from-green-500/10 to-emerald-500/10 border border-green-500/20">
                      <div className="flex items-center justify-between mb-3">
                        <Label className="text-sm font-semibold text-green-300 flex items-center gap-2">
                          <FileAudio className="w-4 h-4" />
                          Audio File
                        </Label>
                        {selectedTrack.audio_file && (
                          <div className="flex gap-2">
                            <Button 
                              size="sm" 
                              variant="outline"
                              className="border-green-500/30 text-green-400 hover:bg-green-500/10"
                              asChild
                            >
                              <a 
                                href={selectedTrack.audio_file} 
                                download={`audio_${selectedTrack.title.replace(/\s+/g, '_')}.mp3`}
                              >
                                <Download className="w-3 h-3 mr-1" />
                                Download
                              </a>
                            </Button>
                          </div>
                        )}
                      </div>
                      {selectedTrack.audio_file ? (
                        <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                          <p className="text-sm text-gray-400 mb-2">🎵 Audio Preview:</p>
                          <audio controls className="w-full">
                            <source src={selectedTrack.audio_file} type="audio/mpeg" />
                            Your browser does not support audio playback.
                          </audio>
                        </div>
                      ) : (
                        <div className="text-center py-8 text-gray-400">
                          <FileAudio className="w-12 h-12 mx-auto mb-2 opacity-50" />
                          <p>No audio file uploaded</p>
                        </div>
                      )}
                    </div>

                    {/* Audio Technical Details */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <DetailItem icon={<Clock className="w-4 h-4" />} label="Duration" value={selectedTrack.duration ? `${Math.floor(selectedTrack.duration / 60)}:${(selectedTrack.duration % 60).toString().padStart(2, '0')}` : 'N/A'} />
                      <DetailItem icon={<Headphones className="w-4 h-4" />} label="BPM (Tempo)" value={selectedTrack.bpm?.toString() || 'N/A'} />
                      <DetailItem icon={<Music className="w-4 h-4" />} label="Key Signature" value={selectedTrack.key_signature || 'N/A'} />
                      <DetailItem icon={<AlertTriangle className="w-4 h-4" />} label="Explicit Content" value={selectedTrack.explicit_content ? '🔞 Yes - Explicit' : '✅ No - Clean'} />
                      <DetailItem icon={<Calendar className="w-4 h-4" />} label="YouTube Content ID" value={selectedTrack.youtube_content_id ? '✅ Enabled' : '❌ Not Enabled'} />
                      <DetailItem icon={<Clock className="w-4 h-4" />} label="Caller Tune Start" value={selectedTrack.callertune_start_time || 'N/A'} />
                    </div>

                    {/* Platform IDs */}
                    <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                      <p className="text-sm font-semibold text-gray-300 mb-3 flex items-center gap-2">
                        <Hash className="w-4 h-4" />
                        Platform IDs
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <DetailItem icon={<Headphones className="w-3 h-3 text-green-400" />} label="Spotify ID" value={selectedTrack.spotify_id || 'Pending'} />
                        <DetailItem icon={<Headphones className="w-3 h-3 text-pink-400" />} label="Apple Music ID" value={selectedTrack.apple_music_id || 'Pending'} />
                        <DetailItem icon={<Headphones className="w-3 h-3 text-blue-400" />} label="Amazon Music ID" value={selectedTrack.amazon_id || 'Pending'} />
                        <DetailItem icon={<Youtube className="w-3 h-3 text-red-400" />} label="YouTube ID" value={selectedTrack.youtube_id || 'Pending'} />
                      </div>
                    </div>

                    {/* Smart Links */}
                    {(selectedTrack.song_link || selectedTrack.smart_link) && (
                      <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                        <p className="text-sm font-semibold text-gray-300 mb-3 flex items-center gap-2">
                          <ExternalLink className="w-4 h-4" />
                          Smart Links
                        </p>
                        <div className="space-y-2">
                          {selectedTrack.song_link && (
                            <a href={selectedTrack.song_link} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 p-2 rounded bg-blue-500/10 text-blue-400 text-sm hover:bg-blue-500/20 transition-colors">
                              <ExternalLink className="w-3 h-3" />
                              Song Link
                            </a>
                          )}
                          {selectedTrack.smart_link && (
                            <a href={selectedTrack.smart_link} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 p-2 rounded bg-purple-500/10 text-purple-400 text-sm hover:bg-purple-500/20 transition-colors">
                              <ExternalLink className="w-3 h-3" />
                              Smart Link
                            </a>
                          )}
                        </div>
                      </div>
                    )}
                  </TabsContent>

                  <TabsContent value="credits" className="mt-4 space-y-3">
                    {/* Main Artist Section */}
                    <div className="p-4 rounded-xl bg-gradient-to-r from-blue-500/10 to-cyan-500/10 border border-blue-500/20">
                      <p className="text-sm font-semibold text-blue-300 mb-3 flex items-center gap-2">
                        <User className="w-4 h-4" />
                        Main Artist
                      </p>
                      <div className="space-y-2">
                        <DetailItem icon={<User className="w-3 h-3 text-blue-400" />} label="Name" value={selectedTrack.singer || 'N/A'} />
                        <DetailItem icon={<Mail className="w-3 h-3 text-blue-400" />} label="Email" value={selectedTrack.artist_email || 'N/A'} />
                        {selectedTrack.artist_id && (
                          <DetailItem icon={<Hash className="w-3 h-3 text-blue-400" />} label="Artist ID" value={selectedTrack.artist_id} />
                        )}
                      </div>
                    </div>

                    {/* Featuring Artists */}
                    {selectedTrack.featuring_artists && (
                      <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                        <p className="text-sm font-semibold text-gray-300 mb-3">Featuring Artists</p>
                        <p className="text-sm text-white">{selectedTrack.featuring_artists}</p>
                      </div>
                    )}

                    {/* All Credits */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <DetailItem icon={<User className="w-4 h-4 text-purple-400" />} label="Composer" value={selectedTrack.composer || 'N/A'} />
                      <DetailItem icon={<User className="w-4 h-4 text-pink-400" />} label="Lyricist" value={selectedTrack.lyricist || 'N/A'} />
                      <DetailItem icon={<User className="w-4 h-4 text-green-400" />} label="Producer" value={selectedTrack.producer || 'N/A'} />
                      <DetailItem icon={<User className="w-4 h-4 text-orange-400" />} label="Arranger" value={selectedTrack.arranger || 'N/A'} />
                      <DetailItem icon={<Building className="w-4 h-4 text-cyan-400" />} label="Record Label" value={selectedTrack.label_name || 'Royal Banjara Studio'} />
                      <DetailItem icon={<Hash className="w-4 h-4 text-red-400" />} label="Catalog ID" value={selectedTrack.catalog_id || generateCatalogId(selectedTrack._row_id)} />
                    </div>
                  </TabsContent>

                  <TabsContent value="distribution" className="mt-4 space-y-3">
                    {/* Performance Stats */}
                    <div className="p-4 rounded-xl bg-gradient-to-r from-green-500/10 to-emerald-500/10 border border-green-500/20">
                      <p className="text-sm font-semibold text-green-300 mb-3 flex items-center gap-2">
                        <BarChart3 className="w-4 h-4" />
                        Performance Stats
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="p-3 rounded-lg bg-white/5 border border-white/10 text-center">
                          <p className="text-2xl font-bold text-white">{(selectedTrack.streams || 0).toLocaleString()}</p>
                          <p className="text-xs text-gray-400">Total Streams</p>
                        </div>
                        <div className="p-3 rounded-lg bg-white/5 border border-white/10 text-center">
                          <p className="text-2xl font-bold text-green-400">₹{(selectedTrack.earnings || 0).toFixed(2)}</p>
                          <p className="text-xs text-gray-400">Total Earnings</p>
                        </div>
                      </div>
                    </div>

                    {/* Email Communication Status */}
                    <div className="p-4 rounded-xl bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/20">
                      <p className="text-sm font-semibold text-purple-300 mb-3 flex items-center gap-2">
                        <MailCheck className="w-4 h-4" />
                        Email Communication
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <DetailItem icon={<Mail className="w-3 h-3 text-purple-400" />} label="Email Status" value={selectedTrack.email_status || 'Not Sent'} />
                        <DetailItem icon={<Calendar className="w-3 h-3 text-pink-400" />} label="Last Sent" value={selectedTrack.email_sent_at ? new Date(selectedTrack.email_sent_at).toLocaleString('en-IN') : 'Never'} />
                      </div>
                    </div>

                    {/* Distribution Platforms */}
                    <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                      <p className="text-sm font-semibold text-gray-300 mb-3 flex items-center gap-2">
                        <Globe className="w-4 h-4" />
                        Distribution Platforms (150+ Stores)
                      </p>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {[
                          { name: 'Spotify', color: 'bg-green-500/20 text-green-400 border-green-500/30' },
                          { name: 'Apple Music', color: 'bg-pink-500/20 text-pink-400 border-pink-500/30' },
                          { name: 'JioSaavn', color: 'bg-blue-500/20 text-blue-400 border-blue-500/30' },
                          { name: 'Gaana', color: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30' },
                          { name: 'Wynk Music', color: 'bg-red-500/20 text-red-400 border-red-500/30' },
                          { name: 'YouTube Music', color: 'bg-red-500/20 text-red-400 border-red-500/30' },
                          { name: 'Amazon Music', color: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30' },
                          { name: '150+ More', color: 'bg-purple-500/20 text-purple-400 border-purple-500/30' },
                        ].map(platform => (
                          <Badge key={platform.name} className={platform.color}>
                            ✅ {platform.name}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    {/* Payment Information */}
                    {(selectedTrack.payment_method || selectedTrack.phone_pay_number || selectedTrack.gpay_number) && (
                      <div className="p-4 rounded-xl bg-gradient-to-r from-yellow-500/10 to-orange-500/10 border border-yellow-500/20">
                        <p className="text-sm font-semibold text-yellow-300 mb-3 flex items-center gap-2">
                          <Wallet className="w-4 h-4" />
                          Payment Details
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <DetailItem icon={<CreditCard className="w-3 h-3 text-yellow-400" />} label="Payment Method" value={selectedTrack.payment_method || 'N/A'} />
                          <DetailItem icon={<Phone className="w-3 h-3 text-yellow-400" />} label="PhonePe" value={selectedTrack.phone_pay_number || 'N/A'} />
                          <DetailItem icon={<Wallet className="w-3 h-3 text-yellow-400" />} label="GPay" value={selectedTrack.gpay_number || 'N/A'} />
                          <DetailItem icon={<Building className="w-3 h-3 text-yellow-400" />} label="Bank Name" value={selectedTrack.bank_name || 'N/A'} />
                          <DetailItem icon={<User className="w-3 h-3 text-yellow-400" />} label="Account Holder" value={selectedTrack.bank_account_name || 'N/A'} />
                          <DetailItem icon={<Hash className="w-3 h-3 text-yellow-400" />} label="Account Number" value={selectedTrack.bank_account_number || 'N/A'} />
                          <DetailItem icon={<Key className="w-3 h-3 text-yellow-400" />} label="IFSC Code" value={selectedTrack.bank_ifsc_code || 'N/A'} />
                        </div>
                      </div>
                    )}

                    {/* Admin Message */}
                    {selectedTrack.admin_message && (
                      <div className="p-4 rounded-xl bg-gradient-to-r from-blue-500/10 to-cyan-500/10 border border-blue-500/20">
                        <p className="text-sm font-semibold text-blue-300 mb-2 flex items-center gap-2">
                          <MessageSquare className="w-4 h-4" />
                          Admin Message
                        </p>
                        <p className="text-sm text-gray-300">{selectedTrack.admin_message}</p>
                      </div>
                    )}
                  </TabsContent>
                </Tabs>

                {/* AI Status Section */}
                {selectedTrack.ai_status && (
                  <div className="p-4 rounded-xl bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border border-cyan-500/20">
                    <h4 className="font-semibold text-cyan-400 mb-2 flex items-center gap-2">
                      <Bot className="w-4 h-4" />
                      AI Content Status
                    </h4>
                    <div className="grid grid-cols-3 gap-3">
                      <DetailItem icon={<Bot className="w-4 h-4" />} label="Status" value={selectedTrack.ai_status} />
                      <DetailItem icon={<Info className="w-4 h-4" />} label="Platform" value={selectedTrack.ai_platform || 'N/A'} />
                      <DetailItem icon={<Calendar className="w-4 h-4" />} label="Scan Date" value={selectedTrack.ai_scan_date || 'N/A'} />
                    </div>
                  </div>
                )}

                {/* Rejection Reason */}
                {selectedTrack.rejection_reason && (
                  <div className="p-4 rounded-xl bg-gradient-to-r from-red-500/10 to-rose-500/10 border border-red-500/20">
                    <h4 className="font-semibold text-red-400 mb-2 flex items-center gap-2">
                      <XCircle className="w-4 h-4" />
                      Rejection Reason
                    </h4>
                    <p className="text-sm text-gray-300 whitespace-pre-wrap">{selectedTrack.rejection_reason}</p>
                  </div>
                )}
              </div>
            </ScrollArea>
          )}

          <DialogFooter className="pt-4 border-t border-purple-500/20 flex-wrap gap-2">
            <Button 
              variant="outline" 
              onClick={() => setShowDetailsDialog(false)}
              className="border-white/20 hover:bg-white/10"
            >
              Close
            </Button>
            <Button 
              onClick={() => {
                setShowDetailsDialog(false);
                if (selectedTrack) openEmailDialog(selectedTrack);
              }}
              className="bg-gradient-to-r from-purple-600 to-pink-600"
            >
              <Mail className="w-4 h-4 mr-2" />
              Send Email
            </Button>
            <Button 
              onClick={() => {
                setShowDetailsDialog(false);
                if (selectedTrack) openStatusDialog(selectedTrack);
              }}
              className="bg-gradient-to-r from-orange-600 to-amber-600"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Change Status
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Email Dialog */}
      <Dialog open={showEmailDialog} onOpenChange={setShowEmailDialog}>
        <DialogContent className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 border-purple-500/30 max-w-3xl max-h-[90vh] overflow-hidden">
          <DialogHeader className="pb-4 border-b border-purple-500/20">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-gradient-to-br from-purple-500/30 to-pink-500/30 border border-purple-500/30">
                <Mail className="w-6 h-6 text-purple-400" />
              </div>
              <div>
                <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-red-400 bg-clip-text text-transparent">
                  Send Email to Artist
                </DialogTitle>
                <DialogDescription className="text-gray-400">
                  Send status notification to {selectedTrack?.singer || 'Artist'}
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          {selectedTrack && (
            <div className="space-y-4 py-4">
              {/* Track Info */}
              <div className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/10">
                {selectedTrack.cover_art ? (
                  <img 
                    src={selectedTrack.cover_art + '?w=48'} 
                    alt={selectedTrack.title}
                    className="w-12 h-12 rounded-lg object-cover"
                    style={{ width: '48px' }}
                  />
                ) : (
                  <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-purple-500/30 to-pink-500/30 flex items-center justify-center">
                    <Music className="w-5 h-5 text-purple-400" />
                  </div>
                )}
                <div className="flex-1">
                  <h4 className="font-semibold text-white">{selectedTrack.title}</h4>
                  <p className="text-sm text-gray-400">{selectedTrack.singer}</p>
                </div>
                <Badge className={getStatusBadge(selectedTrack.status)}>
                  {selectedTrack.status.replace('_', ' ')}
                </Badge>
              </div>

              {/* Email Templates */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label className="text-sm font-semibold text-gray-300">Quick Templates</Label>
                  <Badge className="bg-purple-500/20 text-purple-400 text-xs">
                    {getEmailTemplates(selectedTrack).length} Templates
                  </Badge>
                </div>
                <ScrollArea className="h-[180px] rounded-xl border border-white/10 bg-white/5 p-2">
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {getEmailTemplates(selectedTrack).map(template => {
                      const IconComponent = template.icon;
                      const isSelected = selectedEmailTemplate === template.id;
                      
                      return (
                        <button
                          key={template.id}
                          onClick={() => handleEmailTemplateSelect(template.id)}
                          className={`p-3 rounded-xl text-left transition-all border ${
                            isSelected 
                              ? `bg-gradient-to-r ${template.color} border-white/30 scale-[1.02] shadow-lg` 
                              : 'bg-white/5 border-white/10 hover:border-white/20 hover:bg-white/10'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <IconComponent className={`w-4 h-4 flex-shrink-0 ${isSelected ? 'text-white' : 'text-gray-400'}`} />
                            <span className={`text-xs font-medium truncate ${isSelected ? 'text-white' : 'text-gray-300'}`}>
                              {template.title}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </ScrollArea>
              </div>

              {/* Email Subject */}
              <div>
                <Label htmlFor="email-subject" className="text-sm text-gray-300">Subject</Label>
                <Input
                  id="email-subject"
                  value={emailSubject}
                  onChange={(e) => setEmailSubject(e.target.value)}
                  placeholder="Enter email subject..."
                  className="bg-white/5 border-white/10 mt-1"
                />
              </div>

              {/* Email Message */}
              <div>
                <Label htmlFor="email-message" className="text-sm text-gray-300">Message</Label>
                <Textarea
                  id="email-message"
                  value={emailMessage}
                  onChange={(e) => setEmailMessage(e.target.value)}
                  placeholder="Enter your message..."
                  className="min-h-[200px] bg-white/5 border-white/10 mt-1 font-mono text-sm"
                />
              </div>

              {/* Recipient Info */}
              <div className="flex items-center gap-2 p-3 rounded-xl bg-blue-500/10 border border-blue-500/20">
                <Mail className="w-4 h-4 text-blue-400" />
                <span className="text-sm text-gray-300">
                  Sending to: <span className="text-blue-400 font-medium">{selectedTrack.artist_email || `${selectedTrack.singer?.toLowerCase().replace(/\s/g, '')}@example.com`}</span>
                </span>
              </div>
            </div>
          )}

          <DialogFooter className="pt-4 border-t border-purple-500/20 gap-2">
            <Button 
              variant="outline" 
              onClick={() => setShowEmailDialog(false)}
              className="border-white/20 hover:bg-white/10"
            >
              Cancel
            </Button>
            <Button 
              onClick={handleSendEmail}
              disabled={!emailMessage.trim() || isSendingEmail}
              className="bg-gradient-to-r from-purple-600 via-pink-600 to-red-600 hover:scale-105 transition-transform disabled:opacity-50"
            >
              {isSendingEmail ? (
                <>
                  <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                  Sending...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4 mr-2" />
                  Send Email
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Status Change Dialog */}
      <Dialog open={showStatusDialog} onOpenChange={setShowStatusDialog}>
        <DialogContent className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 border-orange-500/30 max-w-md">
          <DialogHeader>
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-gradient-to-br from-orange-500/30 to-amber-500/30 border border-orange-500/30">
                <RefreshCw className="w-6 h-6 text-orange-400" />
              </div>
              <div>
                <DialogTitle className="text-xl font-bold text-white">Change Track Status</DialogTitle>
                <DialogDescription className="text-gray-400">
                  Update status for {selectedTrack?.title}
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-2">
              {[
                { value: 'pending', label: '⏳ Pending', color: 'from-yellow-500/20 to-orange-500/20 border-yellow-500/30', desc: 'Awaiting review' },
                { value: 'under_review', label: '🔍 Under Review', color: 'from-blue-500/20 to-cyan-500/20 border-blue-500/30', desc: 'Being reviewed' },
                { value: 'processing', label: '⚙️ Processing', color: 'from-purple-500/20 to-violet-500/20 border-purple-500/30', desc: 'Being distributed' },
                { value: 'live', label: '✅ Live', color: 'from-green-500/20 to-emerald-500/20 border-green-500/30', desc: 'On all platforms' },
                { value: 'approved', label: '🎉 Approved', color: 'from-green-500/20 to-teal-500/20 border-green-500/30', desc: 'Ready to go live' },
                { value: 'rejected', label: '❌ Rejected', color: 'from-red-500/20 to-rose-500/20 border-red-500/30', desc: 'Not approved' },
                { value: 'takedown', label: '🚫 Takedown', color: 'from-red-600/20 to-rose-600/20 border-red-600/30', desc: 'Removed from stores' },
                { value: 'on_hold', label: '⏸️ On Hold', color: 'from-gray-500/20 to-slate-500/20 border-gray-500/30', desc: 'Temporarily paused' },
              ].map(status => (
                <button
                  key={status.value}
                  onClick={() => setNewStatus(status.value)}
                  className={`p-3 rounded-xl transition-all border text-left ${
                    newStatus === status.value 
                      ? `bg-gradient-to-r ${status.color} scale-[1.02] ring-2 ring-white/30` 
                      : 'bg-white/5 border-white/10 hover:bg-white/10'
                  }`}
                >
                  <span className="text-sm font-medium text-white block">{status.label}</span>
                  <span className="text-[10px] text-gray-400">{status.desc}</span>
                </button>
              ))}
            </div>
            
            {/* Quick Email After Status Change */}
            <div className="p-3 rounded-xl bg-purple-500/10 border border-purple-500/20">
              <div className="flex items-center gap-2 text-sm text-purple-400">
                <Mail className="w-4 h-4" />
                <span>After status change, you can send a notification email to the artist from the track details.</span>
              </div>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button 
              variant="outline" 
              onClick={() => setShowStatusDialog(false)}
              className="border-white/20"
            >
              Cancel
            </Button>
            <Button 
              onClick={handleUpdateStatus}
              className="bg-gradient-to-r from-orange-600 to-amber-600"
            >
              <Check className="w-4 h-4 mr-2" />
              Update Status
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Track Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 border-blue-500/30 max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-white">
              <Edit2 className="w-5 h-5 text-blue-400" />
              Edit Track
            </DialogTitle>
            <DialogDescription className="text-gray-400">Update track information</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="edit-title" className="text-gray-300">Title</Label>
              <Input
                id="edit-title"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="bg-white/5 border-white/10 mt-1"
              />
            </div>
            <div>
              <Label htmlFor="edit-singer" className="text-gray-300">Artist</Label>
              <Input
                id="edit-singer"
                value={editSinger}
                onChange={(e) => setEditSinger(e.target.value)}
                className="bg-white/5 border-white/10 mt-1"
              />
            </div>
            <div>
              <Label htmlFor="edit-genre" className="text-gray-300">Genre</Label>
              <Input
                id="edit-genre"
                value={editGenre}
                onChange={(e) => setEditGenre(e.target.value)}
                className="bg-white/5 border-white/10 mt-1"
              />
            </div>
            <div>
              <Label htmlFor="edit-album" className="text-gray-300">Album</Label>
              <Input
                id="edit-album"
                value={editAlbum}
                onChange={(e) => setEditAlbum(e.target.value)}
                className="bg-white/5 border-white/10 mt-1"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEditDialog(false)} className="border-white/20">Cancel</Button>
            <Button onClick={handleEditTrack} className="bg-blue-600 hover:bg-blue-700">Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Earnings Dialog */}
      <Dialog open={showEarningsDialog} onOpenChange={setShowEarningsDialog}>
        <DialogContent className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 border-green-500/30 max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-white">
              <DollarSign className="w-5 h-5 text-green-400" />
              Add Earnings
            </DialogTitle>
            <DialogDescription className="text-gray-400">Add earnings to {selectedTrack?.title}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="earnings" className="text-gray-300">Amount (₹)</Label>
              <Input
                id="earnings"
                type="number"
                step="0.01"
                value={earningsAmount}
                onChange={(e) => setEarningsAmount(e.target.value)}
                placeholder="Enter amount"
                className="bg-white/5 border-white/10 mt-1"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEarningsDialog(false)} className="border-white/20">Cancel</Button>
            <Button onClick={handleAddEarnings} className="bg-green-600 hover:bg-green-700">Add Earnings</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Track Dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 border-green-500/30 max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-white">
              <Plus className="w-5 h-5 text-green-400" />
              Add New Track
            </DialogTitle>
            <DialogDescription className="text-gray-400">Create a new track entry</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="new-title" className="text-gray-300">Title *</Label>
              <Input
                id="new-title"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Enter track title"
                className="bg-white/5 border-white/10 mt-1"
              />
            </div>
            <div>
              <Label htmlFor="new-singer" className="text-gray-300">Artist *</Label>
              <Input
                id="new-singer"
                value={newSinger}
                onChange={(e) => setNewSinger(e.target.value)}
                placeholder="Enter artist name"
                className="bg-white/5 border-white/10 mt-1"
              />
            </div>
            <div>
              <Label htmlFor="new-genre" className="text-gray-300">Genre</Label>
              <Input
                id="new-genre"
                value={newGenre}
                onChange={(e) => setNewGenre(e.target.value)}
                placeholder="Enter genre"
                className="bg-white/5 border-white/10 mt-1"
              />
            </div>
            <div>
              <Label htmlFor="new-album" className="text-gray-300">Album</Label>
              <Input
                id="new-album"
                value={newAlbum}
                onChange={(e) => setNewAlbum(e.target.value)}
                placeholder="Enter album name"
                className="bg-white/5 border-white/10 mt-1"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddDialog(false)} className="border-white/20">Cancel</Button>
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

      {/* PDF Download Dialog - NEW */}
      <TrackPDFDownloaderPro
        track={selectedTrack}
        isOpen={showPDFDialog}
        onClose={() => {
          setShowPDFDialog(false);
          setSelectedTrack(null);
        }}
      />
    </div>
  );
}

// Detail Item Component
function DetailItem({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 p-3 rounded-lg bg-white/5 border border-white/10">
      <div className="text-purple-400">{icon}</div>
      <div className="flex-1 min-w-0">
        <p className="text-xs text-gray-500">{label}</p>
        <p className="text-sm text-white truncate">{value}</p>
      </div>
    </div>
  );
}
