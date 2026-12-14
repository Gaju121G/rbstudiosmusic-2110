// @ts-nocheck
import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { 
  Music, User, Calendar, Hash, Globe, Bot, FileCheck, Shield,
  AlertTriangle, Check, X, Sparkles, Disc3, Mic, Award, 
  Copyright, Building2, Scale, Ban, Copy, Zap,
  Play, DollarSign, Clock, Tag, Album, Radio, ShieldAlert, FileX,
  TrendingUp, Headphones, CheckCircle, XCircle, Info,
  Users, Edit3, FileText, Scissors, Star, Palette,
  LucideIcon, ExternalLink, Link, Wallet, CreditCard, History, 
  Download, Volume2, FileAudio, BarChart3, IndianRupee, Smartphone,
  Building, QrCode, Timer, Activity, Upload, Eye, Share2, Youtube, 
  Apple, Smartphone as SpotifyIcon, Image, Send, RefreshCw
} from 'lucide-react';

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
  _updated_at?: string;
  audio_file?: string;
  album_name?: string;
  ai_status?: string;
  ai_platform?: string;
  ai_scan_date?: string;
  composer?: string;
  lyricist?: string;
  producer?: string;
  label?: string;
  release_date?: string;
  language?: string;
  mood?: string;
  isrc?: string;
  upc?: string;
  duration?: number;
  bpm?: number;
  explicit?: boolean;
  copyright_holder?: string;
  publishing_rights?: string;
  distribution_territories?: string;
  ai_declared?: boolean;
  ai_tools_used?: string;
  ai_percentage?: number;
  takedown_allowed?: boolean;
  distribution_consent?: boolean;
  master_rights_owner?: string;
  performer_rights?: string;
  featuring_artists?: string;
  arranger?: string;
  content_category?: string;
  has_upc_isrc?: boolean;
  youtube_content_id?: boolean;
  callertune_start_time?: string;
  payment_method?: string;
  phone_pay_number?: string;
  gpay_number?: string;
  bank_account_name?: string;
  bank_account_number?: string;
  bank_ifsc_code?: string;
  bank_name?: string;
  song_link?: string;
  smart_link?: string;
  admin_message?: string;
  artist_id?: string;
  spotify_id?: string;
  apple_music_id?: string;
  amazon_id?: string;
  youtube_id?: string;
}

interface TrackDetailsDialogEnhancedProps {
  track: Track | null;
  open: boolean;
  onClose: () => void;
  onApprove?: (track: Track) => void;
  onReject?: (track: Track, reason: string) => void;
}

// Generate consistent catalog ID - same ID for same track always
const generateCatalogId = (trackId: number, createdAt?: number) => {
  const prefix = 'RBS';
  const trackPart = trackId.toString().padStart(6, '0');
  const timestamp = createdAt ? createdAt.toString(36).toUpperCase().slice(-4) : trackId.toString(36).toUpperCase().padStart(4, '0');
  return `${prefix}-${timestamp}-${trackPart}`;
};

// Generate ISRC
const generateISRC = (trackId: number) => {
  const year = new Date().getFullYear().toString().slice(-2);
  return `IN-RBS-${year}-${String(trackId).padStart(5, '0')}`;
};

// Generate UPC
const generateUPC = (trackId: number) => {
  const base = '890' + String(trackId).padStart(9, '0');
  return base.slice(0, 12);
};

// AI Rejection Templates with stylish design
const getRejectTemplates = (trackName: string, catalogId: string) => [
  {
    id: 'copyright',
    icon: ShieldAlert,
    title: 'Copyright Violation',
    shortDesc: 'Copyrighted content detected',
    color: 'from-red-500 to-rose-600',
    bgColor: 'bg-red-500/10',
    borderColor: 'border-red-500/30',
    iconColor: 'text-red-400',
    reason: `🚫 TRACK REJECTED - COPYRIGHT VIOLATION

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📀 Track: "${trackName}"
🆔 Catalog ID: ${catalogId}
📅 Date: ${new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Dear Artist,

Your submission has been REJECTED due to copyright infringement. Our AI detection system identified copyrighted content within this track.

❌ REJECTION REASONS:
────────────────────
• Contains copyrighted material without proper licensing
• Original content ownership could not be verified
• May infringe on existing intellectual property rights
• Audio fingerprint matches protected content

📋 REQUIRED ACTIONS:
────────────────────
1. Remove all copyrighted elements from your track
2. Obtain proper licensing/clearance documents
3. Resubmit with proof of ownership
4. Include copyright clearance certificates if applicable

⚠️ WARNING: Royal Banjara Studio reserves the right to reject content that violates copyright policies. Repeated violations may result in account suspension.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🎵 Royal Banjara Studio
📧 support@rbstudiosmusic.site
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`
  },
  {
    id: 'audio_quality',
    icon: AlertTriangle,
    title: 'Audio Quality Issue',
    shortDesc: 'Quality below standards',
    color: 'from-orange-500 to-amber-600',
    bgColor: 'bg-orange-500/10',
    borderColor: 'border-orange-500/30',
    iconColor: 'text-orange-400',
    reason: `⚠️ TRACK REJECTED - AUDIO QUALITY

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📀 Track: "${trackName}"
🆔 Catalog ID: ${catalogId}
📅 Date: ${new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Dear Artist,

Your track has been REJECTED due to audio quality issues detected by our quality assurance system.

❌ QUALITY ISSUES DETECTED:
──────────────────────────
• Audio bitrate below minimum standards (320kbps required)
• Detected clipping/distortion in audio waveform
• Background noise exceeds acceptable levels
• Poor mastering/mixing quality
• Audio artifacts present in the file

📋 TECHNICAL REQUIREMENTS:
──────────────────────────
┌─────────────────┬──────────────────┐
│ Format          │ WAV/FLAC/MP3     │
├─────────────────┼──────────────────┤
│ Bitrate (MP3)   │ 320kbps minimum  │
├─────────────────┼──────────────────┤
│ Sample Rate     │ 44.1kHz or higher│
├─────────────────┼──────────────────┤
│ Bit Depth       │ 16-bit or higher │
├─────────────────┼──────────────────┤
│ Channels        │ Stereo preferred │
└─────────────────┴──────────────────┘

💡 PRO TIP: Use professional mastering tools like iZotope Ozone or LANDR before resubmitting.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🎵 Royal Banjara Studio
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`
  },
  {
    id: 'metadata',
    icon: FileX,
    title: 'Metadata Issues',
    shortDesc: 'Missing or incorrect info',
    color: 'from-yellow-500 to-orange-600',
    bgColor: 'bg-yellow-500/10',
    borderColor: 'border-yellow-500/30',
    iconColor: 'text-yellow-400',
    reason: `📝 TRACK REJECTED - METADATA ISSUES

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📀 Track: "${trackName}"
🆔 Catalog ID: ${catalogId}
📅 Date: ${new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Dear Artist,

Your submission has been REJECTED due to incomplete or incorrect metadata information.

❌ ISSUES DETECTED:
───────────────────
• Missing or incorrect artist name
• Incomplete track information
• Cover art does not meet specifications
• Genre/category mismatch
• ISRC/UPC code issues
• Special characters in title

📋 REQUIRED METADATA:
─────────────────────
✓ Correct artist name (as registered)
✓ Track title (no special characters: /, \\, <, >, etc.)
✓ Cover art: 3000x3000px, JPG/PNG format, no text
✓ Proper genre classification
✓ Valid release date (future date allowed)
✓ Complete credits (composer, lyricist, producer)
✓ Correct language selection

📦 COVER ART REQUIREMENTS:
──────────────────────────
• Dimensions: 3000 x 3000 pixels (minimum)
• Format: JPG or PNG
• No social media handles/URLs
• No explicit content without marking
• High resolution, no blur

🔄 Please correct the metadata and resubmit.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🎵 Royal Banjara Studio
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`
  },
  {
    id: 'ai_content',
    icon: Bot,
    title: 'AI Content Not Declared',
    shortDesc: 'Undisclosed AI content',
    color: 'from-cyan-500 to-blue-600',
    bgColor: 'bg-cyan-500/10',
    borderColor: 'border-cyan-500/30',
    iconColor: 'text-cyan-400',
    reason: `🤖 TRACK REJECTED - AI CONTENT VIOLATION

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📀 Track: "${trackName}"
🆔 Catalog ID: ${catalogId}
📅 Date: ${new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Dear Artist,

Your track has been REJECTED because AI-generated content was detected but NOT properly declared.

🚨 AI POLICY VIOLATION:
───────────────────────
• AI-generated content detected in audio/vocals
• AI assistance not declared in submission
• Missing AI content declaration form
• Undisclosed use of AI music tools

🤖 DETECTED AI PLATFORMS:
─────────────────────────
Our system detected content potentially generated using:
• Suno AI
• Udio
• Mubert
• AIVA
• Other AI music generators

📋 PLATFORM AI POLICY:
──────────────────────
1. ✓ All AI-generated content MUST be declared
2. ✓ Specify AI tools used (Suno, Udio, etc.)
3. ✓ Declare percentage of AI-generated content
4. ✓ Human involvement must be documented
5. ✓ AI voice clones require consent proof

⚠️ IMPORTANT: Failure to declare AI content may result in:
• Track removal from all platforms
• Account suspension
• Legal action from copyright holders

🔄 Please resubmit with proper AI declaration using our AI Content Declaration form.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🎵 Royal Banjara Studio - AI Policy Team
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`
  },
  {
    id: 'explicit',
    icon: Ban,
    title: 'Content Policy Violation',
    shortDesc: 'Explicit/inappropriate content',
    color: 'from-purple-500 to-violet-600',
    bgColor: 'bg-purple-500/10',
    borderColor: 'border-purple-500/30',
    iconColor: 'text-purple-400',
    reason: `🔞 TRACK REJECTED - CONTENT POLICY VIOLATION

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📀 Track: "${trackName}"
🆔 Catalog ID: ${catalogId}
📅 Date: ${new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Dear Artist,

Your track has been REJECTED due to content that violates our community guidelines and platform policies.

❌ POLICY VIOLATIONS FOUND:
──────────────────────────
• Explicit content without proper labeling
• Hate speech or discriminatory content
• Content promoting illegal activities
• Inappropriate language/themes
• Violence glorification
• Harmful content

📋 CONTENT GUIDELINES:
──────────────────────
1. Mark explicit content appropriately with "Explicit" tag
2. Avoid hate speech and discrimination
3. No promotion of illegal activities
4. Follow platform-specific requirements
5. No content harmful to minors
6. Respect all communities

🚫 PROHIBITED CONTENT:
──────────────────────
✗ Hate speech against any group
✗ Promotion of violence
✗ Drug/substance abuse glorification
✗ Sexual exploitation content
✗ Terrorism-related content

⚠️ WARNING: Repeated violations may result in permanent account suspension and legal action.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🎵 Royal Banjara Studio - Content Policy Team
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`
  },
  {
    id: 'duplicate',
    icon: Copy,
    title: 'Duplicate Submission',
    shortDesc: 'Already exists in database',
    color: 'from-blue-500 to-cyan-600',
    bgColor: 'bg-blue-500/10',
    borderColor: 'border-blue-500/30',
    iconColor: 'text-blue-400',
    reason: `🔄 TRACK REJECTED - DUPLICATE CONTENT

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📀 Track: "${trackName}"
🆔 Catalog ID: ${catalogId}
📅 Date: ${new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Dear Artist,

This track has been identified as a DUPLICATE submission in our system.

❌ DUPLICATE DETECTION:
──────────────────────
• Similar track already exists in database
• Audio fingerprint matches existing release
• Possible re-upload of previously distributed content
• Same content under different name

📋 WHAT TO DO:
──────────────
1. Check your existing releases in dashboard
2. If this is a new version, rename it appropriately:
   • "Track Name (Remix)"
   • "Track Name (Remastered 2025)"
   • "Track Name (Acoustic Version)"
3. Contact support if you believe this is an error

💡 TIPS:
────────
• Each track should be unique
• Remixes/versions should be clearly labeled
• Use version tags in title
• Update metadata for different versions

🔍 EXISTING RELEASE INFO:
─────────────────────────
Please check your catalog for existing versions of this track.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🎵 Royal Banjara Studio
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`
  },
  {
    id: 'takedown_policy',
    icon: Scale,
    title: 'Takedown Policy Issue',
    shortDesc: 'Policy acknowledgment missing',
    color: 'from-pink-500 to-rose-600',
    bgColor: 'bg-pink-500/10',
    borderColor: 'border-pink-500/30',
    iconColor: 'text-pink-400',
    reason: `⚖️ TRACK REJECTED - TAKEDOWN POLICY

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📀 Track: "${trackName}"
🆔 Catalog ID: ${catalogId}
📅 Date: ${new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Dear Artist,

Your submission has been REJECTED due to takedown policy concerns.

❌ ISSUES FOUND:
────────────────
• Track may have active DMCA claims
• Previous takedown history detected
• Rights ownership unclear
• Missing takedown acknowledgment
• Dispute resolution required

📋 POLICY REQUIREMENTS:
───────────────────────
1. No active copyright claims on content
2. Clear ownership of all rights
3. Signed takedown policy acknowledgment
4. Valid dispute resolution history
5. No pending legal issues

⚖️ TAKEDOWN POLICY:
────────────────────
By distributing through Royal Banjara Studio, you acknowledge:
• Content can be removed upon valid DMCA claim
• You are responsible for copyright clearance
• Platform may remove content without notice if violated
• Repeated violations = account termination

📝 REQUIRED DOCUMENTS:
──────────────────────
• Copyright ownership proof
• Rights clearance certificates
• Signed distribution agreement
• Previous takedown resolution (if any)

🔄 Please resolve any outstanding claims and resubmit with required documents.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🎵 Royal Banjara Studio - Legal Team
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`
  },
  {
    id: 'distribution',
    icon: Globe,
    title: 'Distribution Consent Missing',
    shortDesc: 'Missing consent/agreement',
    color: 'from-emerald-500 to-green-600',
    bgColor: 'bg-emerald-500/10',
    borderColor: 'border-emerald-500/30',
    iconColor: 'text-emerald-400',
    reason: `🌐 TRACK REJECTED - DISTRIBUTION CONSENT

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📀 Track: "${trackName}"
🆔 Catalog ID: ${catalogId}
📅 Date: ${new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Dear Artist,

Your submission has been REJECTED due to missing or incomplete distribution consent.

❌ CONSENT ISSUES:
──────────────────
• Distribution agreement not signed
• Missing territory authorization
• Incomplete rights declaration
• Platform consent not provided
• Monetization rights unclear

📋 REQUIRED CONSENTS:
─────────────────────
✓ Worldwide distribution rights
✓ Digital streaming authorization
✓ Monetization consent
✓ Social media usage rights
✓ Content ID enrollment consent
✓ Sub-licensing agreement

🌍 DISTRIBUTION TERRITORIES:
────────────────────────────
Please confirm consent for:
• Worldwide / Global
• Specific territories (if limited)
• Platform-specific rights

💰 MONETIZATION:
────────────────
• Streaming royalties collection
• Ad-supported platforms
• Sync licensing potential
• Performance royalties

📝 ACTION REQUIRED:
───────────────────
1. Complete distribution agreement form
2. Sign digital consent form
3. Verify all rights ownership
4. Resubmit with documentation

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🎵 Royal Banjara Studio - Distribution Team
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`
  },
  {
    id: 'custom',
    icon: Zap,
    title: 'Custom Rejection',
    shortDesc: 'Write custom message',
    color: 'from-fuchsia-500 to-pink-600',
    bgColor: 'bg-fuchsia-500/10',
    borderColor: 'border-fuchsia-500/30',
    iconColor: 'text-fuchsia-400',
    reason: `❌ TRACK REJECTED

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📀 Track: "${trackName}"
🆔 Catalog ID: ${catalogId}
📅 Date: ${new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Dear Artist,

Your track submission has been reviewed and could not be approved at this time.

[Add your custom rejection reason here]

Please review the submission guidelines and resubmit your track after making necessary corrections.

For assistance, contact our support team.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🎵 Royal Banjara Studio
📧 support@rbstudiosmusic.site
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`
  }
];

// Info Card Component
const InfoCard = ({ icon: Icon, label, value, color = "purple" }: { icon: LucideIcon; label: string; value: string | number | boolean | undefined | null; color?: string }) => {
  const colorClasses: Record<string, string> = {
    blue: 'from-blue-500/20 to-cyan-500/20 border-blue-500/30',
    purple: 'from-purple-500/20 to-pink-500/20 border-purple-500/30',
    green: 'from-green-500/20 to-emerald-500/20 border-green-500/30',
    orange: 'from-orange-500/20 to-amber-500/20 border-orange-500/30',
    red: 'from-red-500/20 to-rose-500/20 border-red-500/30',
    cyan: 'from-cyan-500/20 to-blue-500/20 border-cyan-500/30',
    pink: 'from-pink-500/20 to-rose-500/20 border-pink-500/30',
    yellow: 'from-yellow-500/20 to-orange-500/20 border-yellow-500/30',
  };

  const iconColors: Record<string, string> = {
    blue: 'text-blue-400',
    purple: 'text-purple-400',
    green: 'text-green-400',
    orange: 'text-orange-400',
    red: 'text-red-400',
    cyan: 'text-cyan-400',
    pink: 'text-pink-400',
    yellow: 'text-yellow-400',
  };

  const displayValue = typeof value === 'boolean' ? (value ? 'Yes' : 'No') : (value || 'Not specified');

  return (
    <div className={`p-3 rounded-xl bg-gradient-to-br ${colorClasses[color]} border backdrop-blur-sm transition-all hover:scale-[1.02] hover:shadow-lg`}>
      <div className="flex items-start gap-3">
        <div className="p-2 rounded-lg bg-white/10 flex-shrink-0">
          <Icon className={`w-4 h-4 ${iconColors[color]}`} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[10px] text-gray-400 uppercase tracking-wider font-medium">{label}</p>
          <p className="text-sm font-medium text-white truncate">{String(displayValue)}</p>
        </div>
      </div>
    </div>
  );
};

// Section Header Component
const SectionHeader = ({ icon: Icon, title, color = "purple", badge }: { icon: LucideIcon; title: string; color?: string; badge?: string }) => {
  const colorClasses: Record<string, string> = {
    purple: 'from-purple-500 to-pink-500',
    blue: 'from-blue-500 to-cyan-500',
    green: 'from-green-500 to-emerald-500',
    orange: 'from-orange-500 to-amber-500',
    red: 'from-red-500 to-rose-500',
    cyan: 'from-cyan-500 to-blue-500',
    pink: 'from-pink-500 to-rose-500',
  };

  return (
    <div className="flex items-center gap-3 mb-4">
      <div className={`p-2.5 rounded-xl bg-gradient-to-br ${colorClasses[color]} shadow-lg`}>
        <Icon className="w-5 h-5 text-white" />
      </div>
      <h3 className={`text-lg font-bold bg-gradient-to-r ${colorClasses[color]} bg-clip-text text-transparent flex items-center gap-2`}>
        {title}
        {badge && (
          <Badge className="bg-white/10 text-white/70 text-[10px]">{badge}</Badge>
        )}
      </h3>
    </div>
  );
};

const formatDuration = (seconds: number | undefined) => {
  if (!seconds) return 'N/A';
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

export default function TrackDetailsDialogEnhanced({ track, open, onClose, onApprove, onReject }: TrackDetailsDialogEnhancedProps) {
  const [activeTab, setActiveTab] = useState('basic');
  const [showRejectPanel, setShowRejectPanel] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<string>('');
  const [rejectReason, setRejectReason] = useState('');
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);

  if (!track) return null;

  // Use stored catalog_id or generate consistent one
  const catalogId = track.catalog_id || generateCatalogId(track._row_id, track._created_at);
  const templates = getRejectTemplates(track.title, catalogId);
  const isrcCode = track.isrc || generateISRC(track._row_id);
  const upcCode = track.upc || generateUPC(track._row_id);

  const handleTemplateSelect = (templateId: string) => {
    setIsGeneratingAI(true);
    setSelectedTemplate(templateId);
    
    setTimeout(() => {
      const template = templates.find(t => t.id === templateId);
      if (template) {
        setRejectReason(template.reason);
      }
      setIsGeneratingAI(false);
    }, 400);
  };

  const handleReject = () => {
    if (track && rejectReason && onReject) {
      onReject(track, rejectReason);
      setShowRejectPanel(false);
      setRejectReason('');
      setSelectedTemplate('');
      onClose();
    }
  };

  const getStatusBadge = (status: string) => {
    const styles: Record<string, { bg: string; icon: LucideIcon }> = {
      pending: { bg: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30 animate-pulse', icon: Clock },
      live: { bg: 'bg-green-500/20 text-green-400 border-green-500/30', icon: CheckCircle },
      approved: { bg: 'bg-green-500/20 text-green-400 border-green-500/30', icon: CheckCircle },
      rejected: { bg: 'bg-red-500/20 text-red-400 border-red-500/30', icon: XCircle },
    };
    const style = styles[status] || styles.pending;
    const StatusIcon = style.icon;

    return (
      <Badge className={`${style.bg} border px-3 py-1 text-sm font-semibold`}>
        <StatusIcon className="w-3 h-3 mr-1" />
        {status.toUpperCase()}
      </Badge>
    );
  };

  const getAIStatusBadge = () => {
    if (!track.ai_status && !track.ai_declared) {
      return (
        <Badge className="bg-gray-500/20 text-gray-400 border-gray-500/30 px-3 py-1">
          ❓ Not Declared
        </Badge>
      );
    }

    if (track.ai_status === 'declared_ai' || track.ai_status === 'confirmed_ai' || track.ai_declared) {
      return (
        <Badge className="bg-gradient-to-r from-cyan-500/30 to-blue-500/30 text-cyan-300 border-cyan-500/50 px-3 py-1 animate-pulse">
          <Bot className="w-3 h-3 mr-1" />
          🤖 AI Content
        </Badge>
      );
    }

    if (track.ai_status === 'flagged') {
      return (
        <Badge className="bg-orange-500/20 text-orange-400 border-orange-500/30 px-3 py-1">
          <AlertTriangle className="w-3 h-3 mr-1" />
          ⚠️ Flagged
        </Badge>
      );
    }

    if (track.ai_status === 'cleared') {
      return (
        <Badge className="bg-green-500/20 text-green-400 border-green-500/30 px-3 py-1">
          <Check className="w-3 h-3 mr-1" />
          ✅ Human Created
        </Badge>
      );
    }

    return null;
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="bg-gradient-to-br from-gray-900 via-slate-900 to-gray-900 border-purple-500/30 max-w-6xl max-h-[95vh] overflow-hidden p-0">
        {/* Header */}
        <DialogHeader className="p-5 pb-4 border-b border-purple-500/20 bg-gradient-to-r from-purple-500/10 via-pink-500/10 to-blue-500/10">
          <div className="flex flex-col sm:flex-row items-start gap-4">
            {/* Cover Art */}
            <div className="relative flex-shrink-0 mx-auto sm:mx-0">
              {track.cover_art ? (
                <img 
                  src={track.cover_art + '?w=140'} 
                  alt={track.title}
                  className="w-28 h-28 rounded-xl object-cover ring-2 ring-purple-500/30 shadow-xl shadow-purple-500/20"
                  style={{ width: '112px' }}
                />
              ) : (
                <div className="w-28 h-28 rounded-xl bg-gradient-to-br from-purple-500/30 to-pink-500/30 flex items-center justify-center ring-2 ring-purple-500/30">
                  <Music className="w-12 h-12 text-purple-400" />
                </div>
              )}
              <div className="absolute -bottom-2 -right-2">
                {getStatusBadge(track.status)}
              </div>
            </div>

            {/* Title & Basic Info */}
            <div className="flex-1 min-w-0 text-center sm:text-left">
              <DialogTitle className="text-xl sm:text-2xl font-bold text-white mb-1 truncate">
                {track.title}
              </DialogTitle>
              <DialogDescription className="text-gray-400 mb-2 flex items-center justify-center sm:justify-start gap-2">
                <Mic className="w-4 h-4" />
                by {track.singer || 'Unknown Artist'}
              </DialogDescription>
              
              <div className="flex flex-wrap gap-2 justify-center sm:justify-start">
                <Badge className="bg-purple-500/20 text-purple-300 border-purple-500/30 text-xs">
                  🆔 {catalogId}
                </Badge>
                {track.genre && (
                  <Badge className="bg-blue-500/20 text-blue-300 border-blue-500/30 text-xs">
                    <Tag className="w-3 h-3 mr-1" />
                    {track.genre}
                  </Badge>
                )}
                {track.album_name && (
                  <Badge className="bg-pink-500/20 text-pink-300 border-pink-500/30 text-xs">
                    <Album className="w-3 h-3 mr-1" />
                    {track.album_name}
                  </Badge>
                )}
              </div>

              {/* Quick Stats */}
              <div className="flex gap-4 mt-3 text-sm justify-center sm:justify-start">
                <div className="flex items-center gap-1 text-cyan-400">
                  <Play className="w-4 h-4" />
                  <span>{(track.streams || 0).toLocaleString()}</span>
                </div>
                <div className="flex items-center gap-1 text-green-400">
                  <DollarSign className="w-4 h-4" />
                  <span>₹{(track.earnings || 0).toFixed(2)}</span>
                </div>
                <div className="flex items-center gap-1 text-purple-400">
                  <Headphones className="w-4 h-4" />
                  <span>{formatDuration(track.duration)}</span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex sm:flex-col gap-2 w-full sm:w-auto justify-center">
              {track.status === 'pending' && onApprove && (
                <Button 
                  onClick={() => { onApprove(track); onClose(); }}
                  className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 shadow-lg shadow-green-500/30 flex-1 sm:flex-none"
                >
                  <Check className="w-4 h-4 mr-2" />
                  Approve
                </Button>
              )}
              {track.status === 'pending' && onReject && (
                <Button 
                  onClick={() => setShowRejectPanel(!showRejectPanel)}
                  className={`bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 shadow-lg shadow-red-500/30 flex-1 sm:flex-none ${showRejectPanel ? 'ring-2 ring-red-400' : ''}`}
                >
                  <X className="w-4 h-4 mr-2" />
                  Reject
                  <Sparkles className="w-4 h-4 ml-1" />
                </Button>
              )}
            </div>
          </div>

          {/* Cover Art Download & Quick Actions Row */}
          <div className="mt-4 pt-4 border-t border-white/10">
            <div className="flex flex-col sm:flex-row items-center gap-4">
              {/* Cover Art Download */}
              <div className="flex items-center gap-3 p-3 rounded-xl bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/20 flex-1">
                <div className="p-2 rounded-lg bg-gradient-to-br from-purple-500/30 to-pink-500/30">
                  <Image className="w-5 h-5 text-purple-400" />
                </div>
                <div className="flex-1">
                  <p className="text-sm text-white font-medium">Cover Art</p>
                  <p className="text-xs text-gray-400">(3000×3000px)</p>
                </div>
                {track.cover_art && (
                  <Button 
                    asChild
                    size="sm"
                    className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 shadow-lg shadow-purple-500/30"
                  >
                    <a href={track.cover_art} download={`${track.title}-cover.jpg`} target="_blank" rel="noopener noreferrer">
                      <Download className="w-4 h-4 mr-2" />
                      Download 4K
                    </a>
                  </Button>
                )}
              </div>

              {/* Quick Action Buttons */}
              <div className="flex gap-2">
                <Button
                  size="sm"
                  className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 shadow-lg shadow-orange-500/30"
                  onClick={() => setActiveTab('history')}
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Change Status
                </Button>
                <Button
                  size="sm"
                  className="bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 shadow-lg shadow-pink-500/30"
                  onClick={() => {/* Send email functionality */}}
                >
                  <Send className="w-4 h-4 mr-2" />
                  Send Email
                </Button>
              </div>
            </div>
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-hidden">
          {showRejectPanel ? (
            /* Reject Panel */
            <div className="p-4 h-[calc(95vh-180px)]">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-3 rounded-xl bg-gradient-to-br from-red-500/30 to-rose-500/30 border border-red-500/30">
                  <Sparkles className="w-6 h-6 text-red-400 animate-pulse" />
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-bold bg-gradient-to-r from-red-400 via-rose-400 to-pink-400 bg-clip-text text-transparent">
                    AI Rejection Templates
                  </h3>
                  <p className="text-sm text-gray-400">Select a template or write custom reason</p>
                </div>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => setShowRejectPanel(false)}
                  className="text-gray-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </Button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 h-[calc(100%-80px)]">
                {/* Templates */}
                <div className="lg:col-span-2">
                  <Label className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 block">
                    Quick Templates
                  </Label>
                  <ScrollArea className="h-[calc(100%-30px)]">
                    <div className="grid grid-cols-1 gap-2 pr-2">
                      {templates.map((template) => {
                        const IconComponent = template.icon;
                        const isSelected = selectedTemplate === template.id;
                        
                        return (
                          <button
                            key={template.id}
                            onClick={() => handleTemplateSelect(template.id)}
                            className={`p-3 rounded-xl text-left transition-all duration-300 border group ${
                              isSelected 
                                ? `bg-gradient-to-r ${template.color} border-white/30 shadow-lg scale-[1.02]` 
                                : `${template.bgColor} ${template.borderColor} hover:scale-[1.01]`
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <div className={`p-2 rounded-lg ${isSelected ? 'bg-white/20' : 'bg-white/10'} flex-shrink-0`}>
                                <IconComponent className={`w-5 h-5 ${isSelected ? 'text-white' : template.iconColor}`} />
                              </div>
                              <div className="flex-1 min-w-0">
                                <span className={`text-sm font-semibold block ${isSelected ? 'text-white' : 'text-gray-200'}`}>
                                  {template.title}
                                </span>
                                <span className={`text-xs ${isSelected ? 'text-white/70' : 'text-gray-500'}`}>
                                  {template.shortDesc}
                                </span>
                              </div>
                              {isSelected && <Check className="w-5 h-5 text-white flex-shrink-0" />}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </ScrollArea>
                </div>

                {/* Preview */}
                <div className="lg:col-span-3 flex flex-col">
                  <Label className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-2">
                    <Sparkles className="w-3 h-3 text-pink-400" />
                    Rejection Message Preview
                    {isGeneratingAI && (
                      <span className="ml-2 text-yellow-400 animate-pulse flex items-center gap-1">
                        <Zap className="w-3 h-3" />
                        Generating...
                      </span>
                    )}
                  </Label>
                  <Textarea
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                    placeholder="Select a template or write custom rejection reason..."
                    className={`flex-1 min-h-[200px] bg-gradient-to-br from-gray-800/50 to-gray-900/50 border-white/10 focus:border-red-500/50 text-sm font-mono resize-none ${
                      isGeneratingAI ? 'animate-pulse border-yellow-500/50' : ''
                    }`}
                  />
                  <Button 
                    onClick={handleReject}
                    disabled={!rejectReason.trim() || isGeneratingAI}
                    className="mt-3 w-full bg-gradient-to-r from-red-600 via-rose-600 to-pink-600 hover:from-red-700 hover:via-rose-700 hover:to-pink-700 shadow-lg shadow-red-500/30 disabled:opacity-50"
                  >
                    <X className="w-4 h-4 mr-2" />
                    Confirm Rejection
                    <Sparkles className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            /* Details Tabs */
            <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full flex flex-col">
              <div className="px-4 pt-3 overflow-x-auto">
                <TabsList className="bg-white/5 border border-white/10 p-1 inline-flex min-w-max gap-1">
                  <TabsTrigger value="basic" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-500 data-[state=active]:to-pink-500 text-xs px-3">
                    <Info className="w-3 h-3 mr-1" />
                    Basic
                  </TabsTrigger>
                  <TabsTrigger value="audio" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-violet-500 data-[state=active]:to-purple-500 text-xs px-3">
                    <Headphones className="w-3 h-3 mr-1" />
                    Audio
                  </TabsTrigger>
                  <TabsTrigger value="artists" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-cyan-500 text-xs px-3">
                    <Users className="w-3 h-3 mr-1" />
                    Credits
                  </TabsTrigger>
                  <TabsTrigger value="distribution" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-pink-500 data-[state=active]:to-rose-500 text-xs px-3">
                    <Globe className="w-3 h-3 mr-1" />
                    Dist.
                  </TabsTrigger>
                  <TabsTrigger value="codes" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-green-500 data-[state=active]:to-emerald-500 text-xs px-3">
                    <Hash className="w-3 h-3 mr-1" />
                    Codes
                  </TabsTrigger>
                  <TabsTrigger value="links" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-teal-500 data-[state=active]:to-cyan-500 text-xs px-3">
                    <Link className="w-3 h-3 mr-1" />
                    Links
                  </TabsTrigger>
                  <TabsTrigger value="earnings" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-emerald-500 data-[state=active]:to-green-500 text-xs px-3">
                    <IndianRupee className="w-3 h-3 mr-1" />
                    Earnings
                  </TabsTrigger>
                  <TabsTrigger value="payment" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-amber-500 data-[state=active]:to-yellow-500 text-xs px-3">
                    <Wallet className="w-3 h-3 mr-1" />
                    Payment
                  </TabsTrigger>
                  <TabsTrigger value="ai" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-cyan-500 data-[state=active]:to-blue-500 text-xs px-3">
                    <Bot className="w-3 h-3 mr-1" />
                    AI
                  </TabsTrigger>
                  <TabsTrigger value="takedown" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500 data-[state=active]:to-amber-500 text-xs px-3">
                    <Shield className="w-3 h-3 mr-1" />
                    Legal
                  </TabsTrigger>
                  <TabsTrigger value="history" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-slate-500 data-[state=active]:to-gray-500 text-xs px-3">
                    <History className="w-3 h-3 mr-1" />
                    History
                  </TabsTrigger>
                </TabsList>
              </div>

              <ScrollArea className="flex-1 px-4 py-4">
                {/* Basic Information */}
                <TabsContent value="basic" className="mt-0 space-y-4 animate-in fade-in duration-300">
                  <SectionHeader icon={Disc3} title="Basic Information" color="purple" badge="Track Details" />
                  
                  {/* Stats Cards */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
                    <div className="p-4 rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border border-cyan-500/30 text-center hover:scale-105 transition-all">
                      <Play className="w-6 h-6 text-cyan-400 mx-auto mb-2" />
                      <p className="text-xl font-bold text-white">{(track.streams || 0).toLocaleString()}</p>
                      <p className="text-xs text-gray-400">Streams</p>
                    </div>
                    <div className="p-4 rounded-xl bg-gradient-to-br from-green-500/20 to-emerald-500/20 border border-green-500/30 text-center hover:scale-105 transition-all">
                      <DollarSign className="w-6 h-6 text-green-400 mx-auto mb-2" />
                      <p className="text-xl font-bold text-white">₹{(track.earnings || 0).toFixed(2)}</p>
                      <p className="text-xs text-gray-400">Earnings</p>
                    </div>
                    <div className="p-4 rounded-xl bg-gradient-to-br from-yellow-500/20 to-orange-500/20 border border-yellow-500/30 text-center hover:scale-105 transition-all">
                      <TrendingUp className="w-6 h-6 text-yellow-400 mx-auto mb-2" />
                      <p className="text-xl font-bold text-white">₹{((track.earnings || 0) / Math.max(track.streams || 1, 1) * 1000).toFixed(2)}</p>
                      <p className="text-xs text-gray-400">Per 1K</p>
                    </div>
                    <div className="p-4 rounded-xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 border border-purple-500/30 text-center hover:scale-105 transition-all">
                      <Headphones className="w-6 h-6 text-purple-400 mx-auto mb-2" />
                      <p className="text-xl font-bold text-white">{formatDuration(track.duration)}</p>
                      <p className="text-xs text-gray-400">Duration</p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    <InfoCard icon={Music} label="Track Title" value={track.title} color="purple" />
                    <InfoCard icon={Album} label="Album Name" value={track.album_name} color="pink" />
                    <InfoCard icon={Tag} label="Genre" value={track.genre} color="blue" />
                    <InfoCard icon={Globe} label="Language" value={track.language || 'Hindi'} color="green" />
                    <InfoCard icon={Calendar} label="Release Date" value={track.release_date?.split('T')[0]} color="orange" />
                    <InfoCard icon={Palette} label="Content Category" value={track.content_category} color="cyan" />
                    <InfoCard icon={Star} label="Mood" value={track.mood} color="yellow" />
                    <InfoCard icon={Radio} label="BPM" value={track.bpm} color="purple" />
                    <InfoCard 
                      icon={AlertTriangle} 
                      label="Explicit Content" 
                      value={track.explicit ? '🔞 Explicit' : '✅ Clean'} 
                      color={track.explicit ? 'red' : 'green'} 
                    />
                  </div>

                  {/* Rejection Reason if any */}
                  {track.rejection_reason && (
                    <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 mt-4">
                      <div className="flex items-start gap-3">
                        <XCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="text-sm font-semibold text-red-400 mb-1">Rejection Reason:</p>
                          <p className="text-sm text-red-300 whitespace-pre-wrap">{track.rejection_reason}</p>
                        </div>
                      </div>
                    </div>
                  )}
                </TabsContent>

                {/* Audio Tab */}
                <TabsContent value="audio" className="mt-0 space-y-4 animate-in fade-in duration-300">
                  <SectionHeader icon={Headphones} title="Audio Information" color="purple" badge="File Details" />
                  
                  {/* Audio Player Preview */}
                  <div className="p-5 rounded-xl bg-gradient-to-br from-purple-500/10 via-violet-500/10 to-indigo-500/10 border border-purple-500/20">
                    <div className="flex items-center gap-4 mb-4">
                      <div className="p-3 rounded-xl bg-gradient-to-br from-purple-500 to-violet-500 shadow-lg shadow-purple-500/30">
                        <Volume2 className="w-8 h-8 text-white" />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-bold text-white text-lg">Audio File</h4>
                        <p className="text-sm text-gray-400">Listen and download track audio</p>
                      </div>
                      {track.audio_file && (
                        <Button 
                          asChild 
                          className="bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-700 hover:to-violet-700"
                        >
                          <a href={track.audio_file} download>
                            <Download className="w-4 h-4 mr-2" />
                            Download
                          </a>
                        </Button>
                      )}
                    </div>
                    
                    {track.audio_file && (
                      <div className="p-4 rounded-lg bg-black/30 border border-purple-500/20">
                        <audio controls className="w-full" preload="metadata">
                          <source src={track.audio_file} type="audio/mpeg" />
                          Your browser does not support the audio element.
                        </audio>
                      </div>
                    )}
                  </div>

                  {/* Audio Technical Details */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <div className="p-4 rounded-xl bg-gradient-to-br from-violet-500/20 to-purple-500/20 border border-violet-500/30 text-center hover:scale-105 transition-all">
                      <Timer className="w-6 h-6 text-violet-400 mx-auto mb-2" />
                      <p className="text-xl font-bold text-white">{formatDuration(track.duration)}</p>
                      <p className="text-xs text-gray-400">Duration</p>
                    </div>
                    <div className="p-4 rounded-xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 border border-purple-500/30 text-center hover:scale-105 transition-all">
                      <Radio className="w-6 h-6 text-purple-400 mx-auto mb-2" />
                      <p className="text-xl font-bold text-white">{track.bpm || '120'} BPM</p>
                      <p className="text-xs text-gray-400">Tempo</p>
                    </div>
                    <div className="p-4 rounded-xl bg-gradient-to-br from-indigo-500/20 to-blue-500/20 border border-indigo-500/30 text-center hover:scale-105 transition-all">
                      <FileAudio className="w-6 h-6 text-indigo-400 mx-auto mb-2" />
                      <p className="text-xl font-bold text-white">320 kbps</p>
                      <p className="text-xs text-gray-400">Bitrate</p>
                    </div>
                    <div className="p-4 rounded-xl bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border border-blue-500/30 text-center hover:scale-105 transition-all">
                      <Activity className="w-6 h-6 text-blue-400 mx-auto mb-2" />
                      <p className="text-xl font-bold text-white">44.1 kHz</p>
                      <p className="text-xs text-gray-400">Sample Rate</p>
                    </div>
                  </div>

                  {/* Callertune Settings */}
                  <div className="p-4 rounded-xl bg-gradient-to-br from-pink-500/10 to-rose-500/10 border border-pink-500/20">
                    <h4 className="text-sm font-semibold text-pink-400 mb-3 flex items-center gap-2">
                      <Smartphone className="w-4 h-4" />
                      Callertune / Ringtone Settings
                    </h4>
                    <div className="grid grid-cols-2 gap-3">
                      <InfoCard icon={Timer} label="Callertune Start Time" value={track.callertune_start_time || '0:00'} color="pink" />
                      <InfoCard icon={Music} label="Callertune Duration" value="45 seconds" color="purple" />
                    </div>
                  </div>

                  {/* Content ID */}
                  <div className="p-4 rounded-xl bg-gradient-to-br from-yellow-500/10 to-orange-500/10 border border-yellow-500/20">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-yellow-500/20">
                          <Youtube className="w-5 h-5 text-yellow-400" />
                        </div>
                        <div>
                          <h4 className="text-sm font-semibold text-yellow-400">YouTube Content ID</h4>
                          <p className="text-xs text-gray-400">Automatic copyright claim on YouTube</p>
                        </div>
                      </div>
                      <Badge className={`${track.youtube_content_id !== false ? 'bg-green-500/20 text-green-400 border-green-500/30' : 'bg-red-500/20 text-red-400 border-red-500/30'}`}>
                        {track.youtube_content_id !== false ? '✅ Enabled' : '❌ Disabled'}
                      </Badge>
                    </div>
                  </div>
                </TabsContent>

                {/* Artists & Credits */}
                <TabsContent value="artists" className="mt-0 space-y-4 animate-in fade-in duration-300">
                  <SectionHeader icon={Users} title="Artists & Credits" color="blue" badge="Contributors" />
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <InfoCard icon={Mic} label="Main Artist / Singer" value={track.singer} color="blue" />
                    <InfoCard icon={Users} label="Featuring Artists" value={track.featuring_artists} color="purple" />
                    <InfoCard icon={Edit3} label="Composer" value={track.composer || track.singer} color="pink" />
                    <InfoCard icon={FileText} label="Lyricist" value={track.lyricist || track.singer} color="orange" />
                    <InfoCard icon={Scissors} label="Arranger" value={track.arranger} color="yellow" />
                    <InfoCard icon={Star} label="Music Producer" value={track.producer} color="green" />
                    <InfoCard icon={Building2} label="Record Label" value={track.label || 'Royal Banjara Studio'} color="cyan" />
                    <InfoCard icon={User} label="Master Rights Owner" value={track.master_rights_owner || track.singer} color="pink" />
                  </div>

                  <Separator className="my-4 bg-white/10" />

                  {/* Credits Summary Card */}
                  <div className="p-4 rounded-xl bg-gradient-to-br from-blue-500/10 via-purple-500/10 to-pink-500/10 border border-purple-500/20">
                    <h4 className="text-sm font-semibold text-gray-300 mb-3 flex items-center gap-2">
                      <Award className="w-4 h-4 text-purple-400" />
                      Full Credits Summary
                    </h4>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      {[
                        { label: 'Primary Artist', value: track.singer },
                        { label: 'Featuring', value: track.featuring_artists || 'None' },
                        { label: 'Composer', value: track.composer || track.singer },
                        { label: 'Lyricist', value: track.lyricist || track.singer },
                        { label: 'Producer', value: track.producer || 'Not specified' },
                        { label: 'Label', value: track.label || 'Royal Banjara Studio' },
                      ].map((item, idx) => (
                        <div key={idx} className="flex justify-between p-2 rounded-lg bg-white/5">
                          <span className="text-gray-400">{item.label}:</span>
                          <span className="text-white font-medium truncate ml-2">{item.value || 'N/A'}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </TabsContent>

                {/* UPC & ISRC Codes */}
                <TabsContent value="codes" className="mt-0 space-y-4 animate-in fade-in duration-300">
                  <SectionHeader icon={Hash} title="UPC & ISRC Codes" color="green" badge="Identification" />
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* ISRC Code Card */}
                    <div className="p-5 rounded-xl bg-gradient-to-br from-green-500/20 to-emerald-500/20 border border-green-500/30 hover:scale-[1.02] transition-all">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="p-3 rounded-xl bg-gradient-to-br from-green-500 to-emerald-500 shadow-lg shadow-green-500/30">
                          <Hash className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <h4 className="font-bold text-white">ISRC Code</h4>
                          <p className="text-xs text-gray-400">International Standard Recording Code</p>
                        </div>
                      </div>
                      <div className="p-4 rounded-lg bg-black/30 border border-green-500/20">
                        <p className="text-lg font-mono text-green-400 text-center tracking-wider">
                          {isrcCode}
                        </p>
                      </div>
                      <p className="text-xs text-gray-500 mt-2 text-center">
                        Unique 12-character identifier for this recording
                      </p>
                    </div>

                    {/* UPC Code Card */}
                    <div className="p-5 rounded-xl bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border border-blue-500/30 hover:scale-[1.02] transition-all">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="p-3 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 shadow-lg shadow-blue-500/30">
                          <Globe className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <h4 className="font-bold text-white">UPC / EAN Code</h4>
                          <p className="text-xs text-gray-400">Universal Product Code</p>
                        </div>
                      </div>
                      <div className="p-4 rounded-lg bg-black/30 border border-blue-500/20">
                        <p className="text-lg font-mono text-blue-400 text-center tracking-wider">
                          {upcCode}
                        </p>
                      </div>
                      <p className="text-xs text-gray-500 mt-2 text-center">
                        12-digit barcode for retail distribution
                      </p>
                    </div>
                  </div>

                  {/* Catalog Info */}
                  <div className="p-4 rounded-xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 border border-purple-500/30">
                    <h4 className="text-sm font-semibold text-gray-300 mb-3 flex items-center gap-2">
                      <Disc3 className="w-4 h-4 text-purple-400" />
                      Catalog Information
                    </h4>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      <div className="p-3 rounded-lg bg-white/5 text-center">
                        <span className="text-gray-400 text-xs block mb-1">Catalog Number</span>
                        <p className="text-white font-mono text-sm">{catalogId}</p>
                      </div>
                      <div className="p-3 rounded-lg bg-white/5 text-center">
                        <span className="text-gray-400 text-xs block mb-1">Internal ID</span>
                        <p className="text-white font-mono text-sm">TRK-{track._row_id}</p>
                      </div>
                      <div className="p-3 rounded-lg bg-white/5 text-center">
                        <span className="text-gray-400 text-xs block mb-1">Has UPC/ISRC</span>
                        <p className="text-white font-mono text-sm">{track.has_upc_isrc ? '✅ Yes' : '❌ No'}</p>
                      </div>
                      <div className="p-3 rounded-lg bg-white/5 text-center">
                        <span className="text-gray-400 text-xs block mb-1">Registration</span>
                        <p className="text-green-400 font-mono text-sm">✅ Active</p>
                      </div>
                    </div>
                  </div>
                </TabsContent>

                {/* AI Content Declaration */}
                <TabsContent value="ai" className="mt-0 space-y-4 animate-in fade-in duration-300">
                  <SectionHeader icon={Bot} title="AI Content Declaration" color="cyan" badge="AI Status" />
                  
                  {/* AI Status Banner */}
                  <div className="p-5 rounded-xl bg-gradient-to-br from-cyan-500/10 via-blue-500/10 to-purple-500/10 border border-cyan-500/20">
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <div className={`p-4 rounded-xl ${
                          track.ai_status === 'declared_ai' || track.ai_status === 'confirmed_ai' || track.ai_declared
                            ? 'bg-gradient-to-br from-red-500/30 to-orange-500/30 animate-pulse'
                            : track.ai_status === 'flagged'
                            ? 'bg-gradient-to-br from-orange-500/30 to-yellow-500/30 animate-pulse'
                            : track.ai_status === 'cleared'
                            ? 'bg-gradient-to-br from-green-500/30 to-emerald-500/30'
                            : 'bg-gradient-to-br from-gray-500/30 to-slate-500/30'
                        }`}>
                          <Bot className={`w-10 h-10 ${
                            track.ai_status === 'declared_ai' || track.ai_status === 'confirmed_ai' || track.ai_declared
                              ? 'text-red-400'
                              : track.ai_status === 'flagged'
                              ? 'text-orange-400'
                              : track.ai_status === 'cleared'
                              ? 'text-green-400'
                              : 'text-gray-400'
                          }`} />
                        </div>
                        <div>
                          <h4 className="font-bold text-white text-lg">AI Content Status</h4>
                          <p className="text-sm text-gray-400">Artificial Intelligence Detection & Declaration</p>
                        </div>
                      </div>
                      {getAIStatusBadge()}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* AI Declaration Details */}
                    <div className="p-4 rounded-xl bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border border-blue-500/20">
                      <h4 className="text-sm font-semibold text-cyan-400 mb-3 flex items-center gap-2">
                        <FileCheck className="w-4 h-4" />
                        Declaration Details
                      </h4>
                      <div className="space-y-2 text-sm">
                        {[
                          { label: 'AI Declared', value: track.ai_declared || track.ai_status === 'declared_ai' ? '✅ Yes' : '❌ No' },
                          { label: 'AI Platform', value: track.ai_platform || 'Not specified' },
                          { label: 'AI Percentage', value: track.ai_percentage ? `${track.ai_percentage}%` : 'N/A' },
                          { label: 'Scan Date', value: track.ai_scan_date ? new Date(track.ai_scan_date).toLocaleDateString() : 'Not scanned' },
                          { label: 'AI Status', value: track.ai_status || 'Not determined' },
                        ].map((item, idx) => (
                          <div key={idx} className="flex justify-between p-2 rounded-lg bg-white/5">
                            <span className="text-gray-400">{item.label}:</span>
                            <span className="font-medium text-white">{item.value}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* AI Tools Used */}
                    <div className="p-4 rounded-xl bg-gradient-to-br from-purple-500/10 to-pink-500/10 border border-purple-500/20">
                      <h4 className="text-sm font-semibold text-purple-400 mb-3 flex items-center gap-2">
                        <Zap className="w-4 h-4" />
                        AI Tools Declaration
                      </h4>
                      {track.ai_tools_used ? (
                        <div className="p-3 rounded-lg bg-white/5 border border-purple-500/20 mb-3">
                          <p className="text-sm text-white">{track.ai_tools_used}</p>
                        </div>
                      ) : (
                        <div className="p-3 rounded-lg bg-white/5 text-center mb-3">
                          <p className="text-gray-500 text-sm">No AI tools declared</p>
                        </div>
                      )}
                      
                      {/* AI Policy Notice */}
                      <div className="p-3 rounded-lg bg-gradient-to-r from-orange-500/10 to-amber-500/10 border border-orange-500/20">
                        <div className="flex items-start gap-2">
                          <AlertTriangle className="w-4 h-4 text-orange-400 flex-shrink-0 mt-0.5" />
                          <div className="text-xs text-gray-400">
                            <span className="text-orange-400 font-semibold">AI Policy:</span> All AI-generated content must be properly declared. Failure to disclose may result in track rejection or account suspension.
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* AI Content Warning Banner */}
                  {(track.ai_status === 'declared_ai' || track.ai_status === 'confirmed_ai' || track.ai_declared) && (
                    <div className="p-4 rounded-xl bg-gradient-to-r from-red-500/20 via-orange-500/20 to-yellow-500/20 border-2 border-red-500/30">
                      <div className="flex items-center gap-3">
                        <Bot className="w-8 h-8 text-red-400 animate-bounce" />
                        <div>
                          <p className="font-bold text-red-400 text-lg">🤖 AI-Generated Content Detected</p>
                          <p className="text-sm text-gray-300">This track contains AI-generated elements. Platform distribution may be limited.</p>
                        </div>
                      </div>
                    </div>
                  )}
                </TabsContent>

                {/* Takedown Policy */}
                <TabsContent value="takedown" className="mt-0 space-y-4 animate-in fade-in duration-300">
                  <SectionHeader icon={Shield} title="Takedown Policy" color="orange" badge="Legal" />
                  
                  <div className="p-5 rounded-xl bg-gradient-to-br from-orange-500/10 via-amber-500/10 to-yellow-500/10 border border-orange-500/20">
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-4">
                      <div className="flex items-center gap-3">
                        <div className="p-3 rounded-xl bg-gradient-to-br from-orange-500/30 to-amber-500/30 shadow-lg shadow-orange-500/20">
                          <Scale className="w-8 h-8 text-orange-400" />
                        </div>
                        <div>
                          <h4 className="font-bold text-white text-lg">Takedown Acknowledgment</h4>
                          <p className="text-sm text-gray-400">Content removal policy status</p>
                        </div>
                      </div>
                      <Badge className={`px-4 py-2 text-sm font-semibold ${
                        track.takedown_allowed !== false 
                          ? 'bg-green-500/20 text-green-400 border-green-500/30' 
                          : 'bg-red-500/20 text-red-400 border-red-500/30'
                      }`}>
                        {track.takedown_allowed !== false ? '✅ Policy Acknowledged' : '⚠️ Not Acknowledged'}
                      </Badge>
                    </div>

                    {/* Policy Points */}
                    <div className="p-4 rounded-lg bg-black/20 border border-orange-500/10 mb-4">
                      <h5 className="text-sm font-semibold text-orange-400 mb-3 flex items-center gap-2">
                        <FileCheck className="w-4 h-4" />
                        Policy Agreement Checklist
                      </h5>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {[
                          'Artist acknowledges takedown procedure',
                          'Content can be removed upon copyright claim',
                          'Artist agrees to dispute resolution process',
                          'Platform retains right to remove violating content',
                          'Artist accepts responsibility for ownership',
                          'DMCA compliance acknowledgment'
                        ].map((point, idx) => (
                          <div key={idx} className="flex items-center gap-2 text-sm p-2 rounded-lg bg-white/5">
                            <div className="w-5 h-5 rounded-full bg-green-500/20 flex items-center justify-center flex-shrink-0">
                              <Check className="w-3 h-3 text-green-400" />
                            </div>
                            <span className="text-gray-300 text-xs">{point}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Copyright Info */}
                    <div className="grid grid-cols-2 gap-3">
                      <InfoCard icon={Copyright} label="Copyright Holder" value={track.copyright_holder || track.singer} color="orange" />
                      <InfoCard icon={FileText} label="Publishing Rights" value={track.publishing_rights || '100% Artist'} color="yellow" />
                    </div>
                  </div>
                </TabsContent>

                {/* Distribution Consent */}
                <TabsContent value="distribution" className="mt-0 space-y-4 animate-in fade-in duration-300">
                  <SectionHeader icon={Globe} title="Distribution Consent" color="pink" badge="Authorization" />
                  
                  <div className="p-5 rounded-xl bg-gradient-to-br from-pink-500/10 via-rose-500/10 to-purple-500/10 border border-pink-500/20">
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-4">
                      <div className="flex items-center gap-3">
                        <div className="p-3 rounded-xl bg-gradient-to-br from-pink-500/30 to-rose-500/30 shadow-lg shadow-pink-500/20">
                          <FileCheck className="w-8 h-8 text-pink-400" />
                        </div>
                        <div>
                          <h4 className="font-bold text-white text-lg">Distribution Authorization</h4>
                          <p className="text-sm text-gray-400">Global distribution consent status</p>
                        </div>
                      </div>
                      <Badge className={`px-4 py-2 text-sm font-semibold ${
                        track.distribution_consent !== false 
                          ? 'bg-green-500/20 text-green-400 border-green-500/30' 
                          : 'bg-red-500/20 text-red-400 border-red-500/30'
                      }`}>
                        {track.distribution_consent !== false ? '✅ Authorized' : '❌ Not Authorized'}
                      </Badge>
                    </div>

                    {/* Distribution Platforms */}
                    <div className="mb-4">
                      <h5 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Authorized Platforms</h5>
                      <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                        {['Spotify', 'Apple Music', 'YouTube', 'Amazon', 'JioSaavn', 'Gaana', 'Wynk', 'Instagram'].map((platform) => (
                          <div key={platform} className="p-2 rounded-lg bg-white/5 border border-pink-500/10 text-center hover:scale-105 transition-all">
                            <div className="w-4 h-4 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-1">
                              <Check className="w-2.5 h-2.5 text-green-400" />
                            </div>
                            <span className="text-[10px] text-gray-300 block truncate">{platform}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Consent Details */}
                    <div className="p-4 rounded-lg bg-black/20 border border-pink-500/10 mb-4">
                      <h5 className="text-sm font-semibold text-pink-400 mb-3">Distribution Rights</h5>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                        {[
                          { label: 'Territories', value: track.distribution_territories || 'Worldwide' },
                          { label: 'Rights Type', value: 'Exclusive' },
                          { label: 'Duration', value: 'Perpetual' },
                          { label: 'Monetization', value: 'Enabled' },
                        ].map((item, idx) => (
                          <div key={idx} className="p-2 rounded-lg bg-white/5 text-center">
                            <span className="text-gray-400 text-xs block">{item.label}</span>
                            <p className="text-white font-medium text-sm">{item.value}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Rights Owner Info */}
                    <div className="grid grid-cols-2 gap-3 mb-4">
                      <InfoCard icon={User} label="Master Rights" value={track.master_rights_owner || track.singer} color="pink" />
                      <InfoCard icon={Award} label="Performer Rights" value={track.performer_rights || '100% Artist'} color="purple" />
                    </div>

                    {/* Consent Verification */}
                    <div className="p-3 rounded-lg bg-gradient-to-r from-green-500/10 to-emerald-500/10 border border-green-500/20">
                      <div className="flex items-center gap-2">
                        <div className="p-1.5 rounded-full bg-green-500/20 flex-shrink-0">
                          <Check className="w-4 h-4 text-green-400" />
                        </div>
                        <div className="text-sm">
                          <span className="text-green-400 font-semibold">Verified:</span>
                          <span className="text-gray-300 ml-2">Artist has granted full distribution rights to Royal Banjara Studio for worldwide digital distribution.</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </TabsContent>

                {/* Links Tab */}
                <TabsContent value="links" className="mt-0 space-y-4 animate-in fade-in duration-300">
                  <SectionHeader icon={Link} title="Track Links & URLs" color="cyan" badge="Streaming Links" />
                  
                  {/* Smart Link */}
                  {track.smart_link && (
                    <div className="p-5 rounded-xl bg-gradient-to-br from-cyan-500/10 via-teal-500/10 to-emerald-500/10 border border-cyan-500/20">
                      <div className="flex items-center gap-4 mb-4">
                        <div className="p-3 rounded-xl bg-gradient-to-br from-cyan-500 to-teal-500 shadow-lg shadow-cyan-500/30">
                          <Share2 className="w-8 h-8 text-white" />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-bold text-white text-lg">Smart Link</h4>
                          <p className="text-sm text-gray-400">Universal link for all platforms</p>
                        </div>
                        <Button 
                          asChild 
                          className="bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-700 hover:to-teal-700"
                        >
                          <a href={track.smart_link} target="_blank" rel="noopener noreferrer">
                            <ExternalLink className="w-4 h-4 mr-2" />
                            Open
                          </a>
                        </Button>
                      </div>
                      <div className="p-3 rounded-lg bg-black/30 border border-cyan-500/20">
                        <p className="text-sm font-mono text-cyan-400 break-all">{track.smart_link}</p>
                      </div>
                    </div>
                  )}

                  {/* Platform Links */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Spotify */}
                    <div className="p-4 rounded-xl bg-gradient-to-br from-green-500/10 to-emerald-500/10 border border-green-500/20 hover:scale-[1.02] transition-all">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-lg bg-[#1DB954] flex items-center justify-center">
                          <Music className="w-5 h-5 text-white" />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold text-white">Spotify</h4>
                          <p className="text-xs text-gray-400">Streaming link</p>
                        </div>
                        {track.spotify_id && (
                          <Badge className="bg-green-500/20 text-green-400 border-green-500/30">
                            ✅ Live
                          </Badge>
                        )}
                      </div>
                      {track.spotify_id ? (
                        <a href={`https://open.spotify.com/track/${track.spotify_id}`} target="_blank" rel="noopener noreferrer" 
                           className="text-xs text-green-400 hover:underline truncate block">
                          spotify.com/track/{track.spotify_id}
                        </a>
                      ) : (
                        <p className="text-xs text-gray-500">Not available yet</p>
                      )}
                    </div>

                    {/* Apple Music */}
                    <div className="p-4 rounded-xl bg-gradient-to-br from-pink-500/10 to-rose-500/10 border border-pink-500/20 hover:scale-[1.02] transition-all">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-pink-500 to-red-500 flex items-center justify-center">
                          <Apple className="w-5 h-5 text-white" />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold text-white">Apple Music</h4>
                          <p className="text-xs text-gray-400">Streaming link</p>
                        </div>
                        {track.apple_music_id && (
                          <Badge className="bg-pink-500/20 text-pink-400 border-pink-500/30">
                            ✅ Live
                          </Badge>
                        )}
                      </div>
                      {track.apple_music_id ? (
                        <a href={`https://music.apple.com/track/${track.apple_music_id}`} target="_blank" rel="noopener noreferrer" 
                           className="text-xs text-pink-400 hover:underline truncate block">
                          music.apple.com/track/{track.apple_music_id}
                        </a>
                      ) : (
                        <p className="text-xs text-gray-500">Not available yet</p>
                      )}
                    </div>

                    {/* YouTube Music */}
                    <div className="p-4 rounded-xl bg-gradient-to-br from-red-500/10 to-orange-500/10 border border-red-500/20 hover:scale-[1.02] transition-all">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-lg bg-red-600 flex items-center justify-center">
                          <Youtube className="w-5 h-5 text-white" />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold text-white">YouTube Music</h4>
                          <p className="text-xs text-gray-400">Video/Audio link</p>
                        </div>
                        {track.youtube_id && (
                          <Badge className="bg-red-500/20 text-red-400 border-red-500/30">
                            ✅ Live
                          </Badge>
                        )}
                      </div>
                      {track.youtube_id ? (
                        <a href={`https://youtube.com/watch?v=${track.youtube_id}`} target="_blank" rel="noopener noreferrer" 
                           className="text-xs text-red-400 hover:underline truncate block">
                          youtube.com/watch?v={track.youtube_id}
                        </a>
                      ) : (
                        <p className="text-xs text-gray-500">Not available yet</p>
                      )}
                    </div>

                    {/* Amazon Music */}
                    <div className="p-4 rounded-xl bg-gradient-to-br from-orange-500/10 to-amber-500/10 border border-orange-500/20 hover:scale-[1.02] transition-all">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center">
                          <Music className="w-5 h-5 text-white" />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold text-white">Amazon Music</h4>
                          <p className="text-xs text-gray-400">Streaming link</p>
                        </div>
                        {track.amazon_id && (
                          <Badge className="bg-orange-500/20 text-orange-400 border-orange-500/30">
                            ✅ Live
                          </Badge>
                        )}
                      </div>
                      {track.amazon_id ? (
                        <a href={`https://music.amazon.com/tracks/${track.amazon_id}`} target="_blank" rel="noopener noreferrer" 
                           className="text-xs text-orange-400 hover:underline truncate block">
                          music.amazon.com/tracks/{track.amazon_id}
                        </a>
                      ) : (
                        <p className="text-xs text-gray-500">Not available yet</p>
                      )}
                    </div>
                  </div>

                  {/* Custom Song Link */}
                  {track.song_link && (
                    <div className="p-4 rounded-xl bg-gradient-to-br from-purple-500/10 to-violet-500/10 border border-purple-500/20">
                      <h4 className="text-sm font-semibold text-purple-400 mb-3 flex items-center gap-2">
                        <Link className="w-4 h-4" />
                        Custom Song Link
                      </h4>
                      <a href={track.song_link} target="_blank" rel="noopener noreferrer" 
                         className="text-sm text-purple-400 hover:underline break-all">{track.song_link}</a>
                    </div>
                  )}
                </TabsContent>

                {/* Earnings Tab */}
                <TabsContent value="earnings" className="mt-0 space-y-4 animate-in fade-in duration-300">
                  <SectionHeader icon={IndianRupee} title="Track Earnings" color="green" badge="Revenue" />
                  
                  {/* Total Earnings Card */}
                  <div className="p-6 rounded-xl bg-gradient-to-br from-green-500/20 via-emerald-500/20 to-teal-500/20 border border-green-500/30">
                    <div className="flex items-center gap-4 mb-6">
                      <div className="p-4 rounded-2xl bg-gradient-to-br from-green-500 to-emerald-500 shadow-xl shadow-green-500/30">
                        <IndianRupee className="w-10 h-10 text-white" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-400">Total Earnings</p>
                        <p className="text-4xl font-bold text-white">₹{(track.earnings || 0).toFixed(2)}</p>
                      </div>
                    </div>
                    
                    {/* Earnings Breakdown */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      <div className="p-3 rounded-lg bg-white/5 text-center">
                        <Play className="w-5 h-5 text-cyan-400 mx-auto mb-2" />
                        <p className="text-lg font-bold text-white">{(track.streams || 0).toLocaleString()}</p>
                        <p className="text-xs text-gray-400">Total Streams</p>
                      </div>
                      <div className="p-3 rounded-lg bg-white/5 text-center">
                        <BarChart3 className="w-5 h-5 text-purple-400 mx-auto mb-2" />
                        <p className="text-lg font-bold text-white">₹{((track.earnings || 0) / Math.max(track.streams || 1, 1) * 1000).toFixed(2)}</p>
                        <p className="text-xs text-gray-400">Per 1K Streams</p>
                      </div>
                      <div className="p-3 rounded-lg bg-white/5 text-center">
                        <TrendingUp className="w-5 h-5 text-green-400 mx-auto mb-2" />
                        <p className="text-lg font-bold text-white">₹{((track.earnings || 0) * 0.7).toFixed(2)}</p>
                        <p className="text-xs text-gray-400">Artist Share (70%)</p>
                      </div>
                      <div className="p-3 rounded-lg bg-white/5 text-center">
                        <Building2 className="w-5 h-5 text-orange-400 mx-auto mb-2" />
                        <p className="text-lg font-bold text-white">₹{((track.earnings || 0) * 0.3).toFixed(2)}</p>
                        <p className="text-xs text-gray-400">Platform Fee (30%)</p>
                      </div>
                    </div>
                  </div>

                  {/* Platform-wise Earnings */}
                  <div className="p-4 rounded-xl bg-gradient-to-br from-purple-500/10 to-pink-500/10 border border-purple-500/20">
                    <h4 className="text-sm font-semibold text-purple-400 mb-4 flex items-center gap-2">
                      <BarChart3 className="w-4 h-4" />
                      Platform-wise Earnings (Estimated)
                    </h4>
                    <div className="space-y-3">
                      {[
                        { name: 'Spotify', percentage: 35, color: 'bg-green-500' },
                        { name: 'Apple Music', percentage: 25, color: 'bg-pink-500' },
                        { name: 'YouTube Music', percentage: 20, color: 'bg-red-500' },
                        { name: 'JioSaavn', percentage: 10, color: 'bg-blue-500' },
                        { name: 'Others', percentage: 10, color: 'bg-purple-500' },
                      ].map((platform) => (
                        <div key={platform.name} className="flex items-center gap-3">
                          <span className="text-sm text-gray-300 w-28">{platform.name}</span>
                          <div className="flex-1 h-3 bg-white/10 rounded-full overflow-hidden">
                            <div 
                              className={`h-full ${platform.color} rounded-full transition-all duration-500`}
                              style={{ width: `${platform.percentage}%` }}
                            />
                          </div>
                          <span className="text-sm text-gray-400 w-16 text-right">
                            ₹{((track.earnings || 0) * platform.percentage / 100).toFixed(2)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </TabsContent>

                {/* Payment Tab */}
                <TabsContent value="payment" className="mt-0 space-y-4 animate-in fade-in duration-300">
                  <SectionHeader icon={Wallet} title="Payment Details" color="orange" badge="Payout Info" />
                  
                  {/* Payment Method */}
                  <div className="p-5 rounded-xl bg-gradient-to-br from-amber-500/10 via-yellow-500/10 to-orange-500/10 border border-amber-500/20">
                    <div className="flex items-center gap-4 mb-4">
                      <div className="p-3 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 shadow-lg shadow-amber-500/30">
                        <CreditCard className="w-8 h-8 text-white" />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-bold text-white text-lg">Payment Method</h4>
                        <p className="text-sm text-gray-400">Configured payout method</p>
                      </div>
                      <Badge className="bg-green-500/20 text-green-400 border-green-500/30 px-3 py-1">
                        ✅ Verified
                      </Badge>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* UPI Payment */}
                      <div className="p-4 rounded-lg bg-white/5 border border-purple-500/20">
                        <h5 className="text-sm font-semibold text-purple-400 mb-3 flex items-center gap-2">
                          <QrCode className="w-4 h-4" />
                          UPI Payment
                        </h5>
                        <div className="space-y-2">
                          <InfoCard icon={Smartphone} label="PhonePe Number" value={track.phone_pay_number || 'Not provided'} color="purple" />
                          <InfoCard icon={Smartphone} label="GPay Number" value={track.gpay_number || 'Not provided'} color="green" />
                        </div>
                      </div>

                      {/* Bank Transfer */}
                      <div className="p-4 rounded-lg bg-white/5 border border-blue-500/20">
                        <h5 className="text-sm font-semibold text-blue-400 mb-3 flex items-center gap-2">
                          <Building className="w-4 h-4" />
                          Bank Transfer
                        </h5>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between p-2 rounded bg-white/5">
                            <span className="text-gray-400">Account Name</span>
                            <span className="text-white font-medium">{track.bank_account_name || 'Not provided'}</span>
                          </div>
                          <div className="flex justify-between p-2 rounded bg-white/5">
                            <span className="text-gray-400">Account Number</span>
                            <span className="text-white font-medium">{track.bank_account_number ? '****' + track.bank_account_number.slice(-4) : 'Not provided'}</span>
                          </div>
                          <div className="flex justify-between p-2 rounded bg-white/5">
                            <span className="text-gray-400">IFSC Code</span>
                            <span className="text-white font-medium">{track.bank_ifsc_code || 'Not provided'}</span>
                          </div>
                          <div className="flex justify-between p-2 rounded bg-white/5">
                            <span className="text-gray-400">Bank Name</span>
                            <span className="text-white font-medium">{track.bank_name || 'Not provided'}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Payment Preference */}
                  <div className="p-4 rounded-xl bg-gradient-to-br from-green-500/10 to-emerald-500/10 border border-green-500/20">
                    <h4 className="text-sm font-semibold text-green-400 mb-3 flex items-center gap-2">
                      <Wallet className="w-4 h-4" />
                      Preferred Payment Method
                    </h4>
                    <Badge className="bg-green-500/20 text-green-400 border-green-500/30 px-4 py-2 text-sm">
                      {track.payment_method || 'UPI (PhonePe/GPay)'}
                    </Badge>
                  </div>
                </TabsContent>

                {/* History Tab */}
                <TabsContent value="history" className="mt-0 space-y-4 animate-in fade-in duration-300">
                  <SectionHeader icon={History} title="Track History" color="purple" badge="Timeline" />
                  
                  {/* Timeline */}
                  <div className="p-5 rounded-xl bg-gradient-to-br from-slate-500/10 via-gray-500/10 to-zinc-500/10 border border-slate-500/20">
                    <div className="space-y-4">
                      {/* Upload Event */}
                      <div className="flex gap-4">
                        <div className="flex flex-col items-center">
                          <div className="p-2 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 shadow-lg shadow-blue-500/30">
                            <Upload className="w-4 h-4 text-white" />
                          </div>
                          <div className="flex-1 w-0.5 bg-gradient-to-b from-blue-500/50 to-transparent mt-2"></div>
                        </div>
                        <div className="flex-1 pb-4">
                          <h5 className="font-semibold text-white">Track Uploaded</h5>
                          <p className="text-sm text-gray-400">Track submitted for review</p>
                          <p className="text-xs text-gray-500 mt-1">
                            {track._created_at ? new Date(track._created_at).toLocaleDateString('en-IN', { 
                              day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' 
                            }) : 'Unknown'}
                          </p>
                        </div>
                      </div>

                      {/* Review Event */}
                      <div className="flex gap-4">
                        <div className="flex flex-col items-center">
                          <div className="p-2 rounded-full bg-gradient-to-br from-yellow-500 to-orange-500 shadow-lg shadow-yellow-500/30">
                            <Eye className="w-4 h-4 text-white" />
                          </div>
                          <div className="flex-1 w-0.5 bg-gradient-to-b from-yellow-500/50 to-transparent mt-2"></div>
                        </div>
                        <div className="flex-1 pb-4">
                          <h5 className="font-semibold text-white">Under Review</h5>
                          <p className="text-sm text-gray-400">Track being reviewed by admin team</p>
                          <p className="text-xs text-gray-500 mt-1">Quality check in progress</p>
                        </div>
                      </div>

                      {/* Status Event */}
                      <div className="flex gap-4">
                        <div className="flex flex-col items-center">
                          <div className={`p-2 rounded-full shadow-lg ${
                            track.status === 'live' || track.status === 'approved' 
                              ? 'bg-gradient-to-br from-green-500 to-emerald-500 shadow-green-500/30'
                              : track.status === 'rejected'
                              ? 'bg-gradient-to-br from-red-500 to-rose-500 shadow-red-500/30'
                              : 'bg-gradient-to-br from-yellow-500 to-amber-500 shadow-yellow-500/30'
                          }`}>
                            {track.status === 'live' || track.status === 'approved' ? (
                              <Check className="w-4 h-4 text-white" />
                            ) : track.status === 'rejected' ? (
                              <X className="w-4 h-4 text-white" />
                            ) : (
                              <Clock className="w-4 h-4 text-white" />
                            )}
                          </div>
                          <div className="flex-1 w-0.5 bg-gradient-to-b from-green-500/50 to-transparent mt-2"></div>
                        </div>
                        <div className="flex-1 pb-4">
                          <h5 className="font-semibold text-white">
                            {track.status === 'live' || track.status === 'approved' 
                              ? 'Approved & Live' 
                              : track.status === 'rejected' 
                              ? 'Rejected' 
                              : 'Pending Review'}
                          </h5>
                          <p className="text-sm text-gray-400">
                            {track.status === 'live' || track.status === 'approved' 
                              ? 'Track approved and distributed to all platforms' 
                              : track.status === 'rejected' 
                              ? track.rejection_reason?.substring(0, 100) || 'Track was rejected'
                              : 'Awaiting admin approval'}
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            {track._updated_at ? new Date(track._updated_at).toLocaleDateString('en-IN', { 
                              day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' 
                            }) : 'Unknown'}
                          </p>
                        </div>
                      </div>

                      {/* Distribution Event (if live) */}
                      {(track.status === 'live' || track.status === 'approved') && (
                        <div className="flex gap-4">
                          <div className="flex flex-col items-center">
                            <div className="p-2 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 shadow-lg shadow-purple-500/30">
                              <Globe className="w-4 h-4 text-white" />
                            </div>
                          </div>
                          <div className="flex-1">
                            <h5 className="font-semibold text-white">Distributed</h5>
                            <p className="text-sm text-gray-400">Track is now live on all streaming platforms</p>
                            <div className="flex flex-wrap gap-1 mt-2">
                              {['Spotify', 'Apple Music', 'YouTube', 'Amazon', 'JioSaavn'].map((p) => (
                                <Badge key={p} className="bg-purple-500/20 text-purple-400 border-purple-500/30 text-xs">
                                  {p}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Admin Message */}
                  {track.admin_message && (
                    <div className="p-4 rounded-xl bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border border-blue-500/20">
                      <h4 className="text-sm font-semibold text-blue-400 mb-2 flex items-center gap-2">
                        <FileText className="w-4 h-4" />
                        Admin Message
                      </h4>
                      <p className="text-sm text-gray-300 whitespace-pre-wrap">{track.admin_message}</p>
                    </div>
                  )}

                  {/* Metadata */}
                  <div className="grid grid-cols-2 gap-3">
                    <InfoCard icon={Calendar} label="Created At" value={track._created_at ? new Date(track._created_at).toLocaleString('en-IN') : 'Unknown'} color="blue" />
                    <InfoCard icon={Calendar} label="Updated At" value={track._updated_at ? new Date(track._updated_at).toLocaleString('en-IN') : 'Unknown'} color="purple" />
                    <InfoCard icon={User} label="Created By" value={track._created_by || 'Unknown'} color="cyan" />
                    <InfoCard icon={Hash} label="Track ID" value={`TRK-${track._row_id}`} color="pink" />
                  </div>
                </TabsContent>
              </ScrollArea>
            </Tabs>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
