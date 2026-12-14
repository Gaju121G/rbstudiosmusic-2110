// @ts-nocheck
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Bell,
  Megaphone,
  Send,
  Plus,
  Edit2,
  Trash2,
  Eye,
  Calendar,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  AlertTriangle,
  Info,
  FileText,
  ExternalLink,
  Download,
  Pin,
  PinOff,
  Sparkles,
  Crown,
  Star,
  Zap,
  Users,
  Building2,
  Globe,
  Loader,
  X,
  Music,
  DollarSign,
  Gift,
  Award,
  Rocket,
  Heart,
  PartyPopper,
  Headphones,
  TrendingUp,
  Shield,
  Mic2,
  Search
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import db from '@/lib/shared/kliv-database.js';

// Pre-defined Notice Templates
const NOTICE_TEMPLATES = [
  {
    id: 'welcome',
    name: '🎉 Welcome Message',
    icon: PartyPopper,
    color: 'from-purple-500 to-pink-500',
    title: 'Welcome to Royal Banjara Studio! 🎵',
    message: 'Welcome to the Royal Banjara Studio family! We are excited to have you on board. Get ready to distribute your music to 150+ platforms worldwide. If you have any questions, our support team is always here to help!',
    type: 'success' as const
  },
  {
    id: 'track_approved',
    name: '✅ Track Approved',
    icon: CheckCircle,
    color: 'from-green-500 to-emerald-500',
    title: 'Your Track Has Been Approved! 🎧',
    message: 'Congratulations! Your track has been approved and is now being distributed to all major platforms. It will be live within 24-48 hours. Keep creating amazing music!',
    type: 'success' as const
  },
  {
    id: 'track_rejected',
    name: '❌ Track Rejected',
    icon: XCircle,
    color: 'from-red-500 to-orange-500',
    title: 'Track Needs Revision',
    message: 'Unfortunately, your track could not be approved at this time. Please review the requirements and resubmit. Common issues include: audio quality, metadata errors, or copyright concerns. Contact support for help.',
    type: 'warning' as const
  },
  {
    id: 'kyc_required',
    name: '📋 KYC Required',
    icon: Shield,
    color: 'from-yellow-500 to-orange-500',
    title: 'KYC Verification Required',
    message: 'To continue using our services and receive payments, please complete your KYC verification. Go to Settings > KYC Verification and submit your documents. This helps us ensure secure transactions.',
    type: 'warning' as const
  },
  {
    id: 'payment_processed',
    name: '💰 Payment Processed',
    icon: DollarSign,
    color: 'from-green-500 to-teal-500',
    title: 'Payment Processed Successfully! 💸',
    message: 'Great news! Your withdrawal request has been processed and the payment is on its way. You should receive it within 3-5 business days. Thank you for being part of Royal Banjara Studio!',
    type: 'success' as const
  },
  {
    id: 'royalty_available',
    name: '📈 Royalty Available',
    icon: TrendingUp,
    color: 'from-blue-500 to-cyan-500',
    title: 'New Royalties Available! 🎉',
    message: 'Your latest royalties have been credited to your account. Log in to check your updated balance and request a withdrawal. Keep the music coming!',
    type: 'info' as const
  },
  {
    id: 'new_feature',
    name: '✨ New Feature',
    icon: Sparkles,
    color: 'from-violet-500 to-purple-500',
    title: 'New Feature Announcement! 🚀',
    message: 'We have launched a new feature to make your experience better! Check out our latest update and explore new possibilities. Your feedback is always welcome.',
    type: 'info' as const
  },
  {
    id: 'maintenance',
    name: '🔧 Maintenance Notice',
    icon: AlertTriangle,
    color: 'from-orange-500 to-red-500',
    title: 'Scheduled Maintenance',
    message: 'We will be performing scheduled maintenance on our servers. During this time, some services may be temporarily unavailable. We apologize for any inconvenience.',
    type: 'warning' as const
  },
  {
    id: 'achievement',
    name: '🏆 Achievement',
    icon: Award,
    color: 'from-yellow-400 to-amber-500',
    title: 'Congratulations on Your Achievement! 🌟',
    message: 'You have reached an amazing milestone! Your hard work and dedication are paying off. Keep up the fantastic work and continue creating incredible music!',
    type: 'success' as const
  },
  {
    id: 'promotion',
    name: '🎁 Special Offer',
    icon: Gift,
    color: 'from-pink-500 to-rose-500',
    title: 'Special Offer Just For You! 🎁',
    message: 'We have an exclusive offer for you! Check your dashboard for special discounts and promotional offers. Limited time only - do not miss out!',
    type: 'info' as const
  },
  {
    id: 'streaming_update',
    name: '🎵 Streaming Update',
    icon: Headphones,
    color: 'from-indigo-500 to-blue-500',
    title: 'Your Streaming Performance Update 📊',
    message: 'Your latest streaming numbers are in! Check your analytics dashboard to see how your music is performing across all platforms. Your listeners love your music!',
    type: 'info' as const
  },
  {
    id: 'urgent_notice',
    name: '🚨 Urgent Notice',
    icon: AlertCircle,
    color: 'from-red-600 to-red-500',
    title: 'Urgent: Action Required',
    message: 'This is an urgent notice that requires your immediate attention. Please log in to your account and take necessary action as soon as possible.',
    type: 'urgent' as const
  }
];

interface UserProfile {
  user_id: string;
  account_type?: string;
  display_name?: string;
  label_name?: string;
  email?: string;
}

interface Notice {
  _row_id: number;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'urgent' | 'success';
  priority: 'low' | 'medium' | 'high';
  link?: string;
  link_text?: string;
  pdf_url?: string;
  is_pinned?: number | boolean;
  _created_at?: number;
  expires_at?: number;
  target_type?: 'all' | 'artists' | 'labels';
  target_ids?: string[];
}

const AdminNoticeManager = () => {
  const { toast } = useToast();
  const [notices, setNotices] = useState<Notice[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showPreviewDialog, setShowPreviewDialog] = useState(false);
  const [selectedNotice, setSelectedNotice] = useState<Notice | null>(null);
  const [sending, setSending] = useState(false);
  
  // Form state
  const [formData, setFormData] = useState({
    title: '',
    message: '',
    type: 'info' as Notice['type'],
    priority: 'medium' as Notice['priority'],
    link: '',
    link_text: '',
    pdf_url: '',
    is_pinned: false,
    target_type: 'all' as 'all' | 'artists' | 'labels' | 'specific',
    expiry_days: 30
  });

  const [allArtists, setAllArtists] = useState<UserProfile[]>([]);
  const [allLabels, setAllLabels] = useState<UserProfile[]>([]);
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [showTemplates, setShowTemplates] = useState(false);
  const [userSearchQuery, setUserSearchQuery] = useState('');

  useEffect(() => {
    fetchNotices();
    fetchUsers();
  }, []);

  const fetchNotices = async () => {
    try {
      // Fetch from database
      const dbNotices = await db.query('notices', {
        order: '_created_at.desc'
      }) || [];

      // Convert is_pinned from number to boolean
      const noticesWithBooleanPin = dbNotices.map((notice: Notice) => ({
        ...notice,
        is_pinned: notice.is_pinned === 1
      }));

      setNotices(noticesWithBooleanPin);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching notices:', error);
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const users = await db.query('user_profiles', { 
        order: '_created_at.desc',
        limit: 1000
      }) || [];

      const artists = users.filter((u: UserProfile) => u.account_type === 'artist');
      const labels = users.filter((u: UserProfile) => u.account_type === 'label');

      setAllArtists(artists);
      setAllLabels(labels);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const handleCreateNotice = async () => {
    if (!formData.title.trim() || !formData.message.trim()) {
      toast({
        title: 'Required Fields',
        description: 'Please fill in title and message',
        variant: 'destructive'
      });
      return;
    }

    if (formData.target_type === 'specific' && selectedUsers.length === 0) {
      toast({
        title: 'No Users Selected',
        description: 'Please select at least one artist or label',
        variant: 'destructive'
      });
      return;
    }

    setSending(true);
    
    try {
      // Calculate expiry date as Unix timestamp
      const expires_at = Math.floor(Date.now() / 1000) + (formData.expiry_days * 24 * 60 * 60);

      const noticeData = {
        title: formData.title,
        message: formData.message,
        type: formData.type,
        priority: formData.priority,
        link: formData.link || null,
        link_text: formData.link_text || null,
        pdf_url: formData.pdf_url || null,
        is_pinned: formData.is_pinned ? 1 : 0,
        target_type: formData.target_type,
        expires_at
      };

      // Save to database
      const result = await db.insert('notices', noticeData);
      
      console.log('Notice created:', result);

      // Add notifications to targeted users
      let targetUsers: UserProfile[] = [];
      if (formData.target_type === 'all') {
        targetUsers = [...allArtists, ...allLabels];
      } else if (formData.target_type === 'artists') {
        targetUsers = allArtists;
      } else if (formData.target_type === 'labels') {
        targetUsers = allLabels;
      } else if (formData.target_type === 'specific') {
        targetUsers = [...allArtists, ...allLabels].filter(u => selectedUsers.includes(u.user_id));
      }

      for (const user of targetUsers) {
        await db.insert('admin_notifications', {
          user_id: user.user_id,
          title: formData.title,
          message: formData.message.substring(0, 200) + (formData.message.length > 200 ? '...' : ''),
          type: formData.type,
          priority: formData.priority,
          is_read: 0
        });
      }

      // Refresh notices list
      await fetchNotices();
      
      setShowCreateDialog(false);
      resetForm();
      
      const targetLabel = formData.target_type === 'all' ? 'users' 
        : formData.target_type === 'specific' ? 'selected users'
        : formData.target_type;
      
      toast({
        title: '✅ Notice Sent Successfully!',
        description: `Sent to ${targetUsers.length} ${targetLabel}`
      });
    } catch (error) {
      console.error('Error creating notice:', error);
      toast({
        title: 'Error',
        description: 'Failed to send notice',
        variant: 'destructive'
      });
    } finally {
      setSending(false);
    }
  };

  const handleDeleteNotice = async (noticeId: number) => {
    try {
      await db.delete('notices', { _row_id: `eq.${noticeId}` });
      setNotices(notices.filter(n => n._row_id !== noticeId));
      toast({ title: '🗑️ Notice Deleted' });
    } catch (error) {
      console.error('Error deleting notice:', error);
      toast({
        title: 'Error',
        description: 'Failed to delete notice',
        variant: 'destructive'
      });
    }
  };

  const handleTogglePin = async (notice: Notice) => {
    try {
      const newPinValue = notice.is_pinned ? 0 : 1;
      await db.update('notices', { _row_id: `eq.${notice._row_id}` }, { is_pinned: newPinValue });
      
      const updatedNotices = notices.map(n => 
        n._row_id === notice._row_id 
          ? { ...n, is_pinned: !n.is_pinned }
          : n
      );
      setNotices(updatedNotices);
      toast({ 
        title: notice.is_pinned ? '📌 Notice Unpinned' : '📌 Notice Pinned' 
      });
    } catch (error) {
      console.error('Error toggling pin:', error);
      toast({
        title: 'Error',
        description: 'Failed to update notice',
        variant: 'destructive'
      });
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      message: '',
      type: 'info',
      priority: 'medium',
      link: '',
      link_text: '',
      pdf_url: '',
      is_pinned: false,
      target_type: 'all',
      expiry_days: 30
    });
    setSelectedUsers([]);
    setShowTemplates(false);
    setUserSearchQuery('');
  };

  const applyTemplate = (template: typeof NOTICE_TEMPLATES[0]) => {
    setFormData({
      ...formData,
      title: template.title,
      message: template.message,
      type: template.type
    });
    setShowTemplates(false);
  };

  const toggleUserSelection = (userId: string) => {
    if (selectedUsers.includes(userId)) {
      setSelectedUsers(selectedUsers.filter(id => id !== userId));
    } else {
      setSelectedUsers([...selectedUsers, userId]);
    }
  };

  const filteredUsers = [...allArtists, ...allLabels].filter(user => {
    const searchLower = userSearchQuery.toLowerCase();
    const displayName = user.display_name?.toLowerCase() || '';
    const labelName = user.label_name?.toLowerCase() || '';
    const email = user.email?.toLowerCase() || '';
    return displayName.includes(searchLower) || labelName.includes(searchLower) || email.includes(searchLower);
  });

  const getNoticeGradient = (type: Notice['type'], priority: Notice['priority']) => {
    if (priority === 'high' || type === 'urgent') {
      return 'from-red-500/10 to-orange-500/10 border-red-500/30';
    }
    if (type === 'success') {
      return 'from-green-500/10 to-emerald-500/10 border-green-500/30';
    }
    if (type === 'warning') {
      return 'from-yellow-500/10 to-orange-500/10 border-yellow-500/30';
    }
    return 'from-blue-500/10 to-cyan-500/10 border-blue-500/30';
  };

  const getTypeIcon = (type: Notice['type']) => {
    switch (type) {
      case 'urgent': return <AlertCircle className="w-5 h-5 text-red-500" />;
      case 'warning': return <AlertTriangle className="w-5 h-5 text-orange-500" />;
      case 'success': return <CheckCircle className="w-5 h-5 text-green-500" />;
      default: return <Info className="w-5 h-5 text-blue-500" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 p-6">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(255,255,255,0.2),transparent_50%)]" />
        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center border border-white/30">
              <Megaphone className="w-8 h-8 text-white" />
            </div>
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-white">Notice Board Manager</h2>
              <p className="text-white/80 mt-1">Send notices to artists and labels</p>
            </div>
          </div>
          <Button
            onClick={() => setShowCreateDialog(true)}
            className="bg-white text-purple-600 hover:bg-white/90 shadow-xl"
          >
            <Plus className="w-5 h-5 mr-2" />
            New Notice
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 border-purple-500/30">
          <CardContent className="p-4 text-center">
            <Bell className="w-8 h-8 text-purple-400 mx-auto mb-2" />
            <p className="text-2xl font-bold text-white">{notices.length}</p>
            <p className="text-sm text-gray-400">Total Notices</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-red-500/20 to-orange-500/20 border-red-500/30">
          <CardContent className="p-4 text-center">
            <AlertCircle className="w-8 h-8 text-red-400 mx-auto mb-2 animate-pulse" />
            <p className="text-2xl font-bold text-white">{notices.filter(n => n.type === 'urgent').length}</p>
            <p className="text-sm text-gray-400">Urgent</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border-blue-500/30">
          <CardContent className="p-4 text-center">
            <Users className="w-8 h-8 text-blue-400 mx-auto mb-2" />
            <p className="text-2xl font-bold text-white">{allArtists.length}</p>
            <p className="text-sm text-gray-400">Artists</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 border-green-500/30">
          <CardContent className="p-4 text-center">
            <Building2 className="w-8 h-8 text-green-400 mx-auto mb-2" />
            <p className="text-2xl font-bold text-white">{allLabels.length}</p>
            <p className="text-sm text-gray-400">Labels</p>
          </CardContent>
        </Card>
      </div>

      {/* Notice List */}
      {loading ? (
        <Card>
          <CardContent className="p-12 text-center">
            <Loader className="w-12 h-12 text-purple-400 mx-auto mb-4 animate-spin" />
            <p className="text-gray-500">Loading notices...</p>
          </CardContent>
        </Card>
      ) : notices.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-600 mb-2">No Notices Yet</h3>
            <p className="text-gray-500 mb-4">Create your first notice to communicate with artists</p>
            <Button onClick={() => setShowCreateDialog(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Create Notice
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {notices.map((notice) => (
            <Card
              key={notice._row_id}
              className={`group relative overflow-hidden border-2 transition-all hover:shadow-xl ${getNoticeGradient(notice.type, notice.priority)} ${
                notice.is_pinned ? 'ring-2 ring-purple-500/50' : ''
              }`}
            >
              <CardContent className="p-5">
                <div className="flex items-start gap-4">
                  {getTypeIcon(notice.type)}
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <h3 className="text-lg font-bold text-white line-clamp-1">
                        {notice.title}
                        {notice.is_pinned && (
                          <Pin className="inline w-4 h-4 ml-2 text-purple-400" />
                        )}
                      </h3>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => { setSelectedNotice(notice); setShowPreviewDialog(true); }}
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleTogglePin(notice)}
                        >
                          {notice.is_pinned ? <PinOff className="w-4 h-4" /> : <Pin className="w-4 h-4" />}
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDeleteNotice(notice._row_id)}
                        >
                          <Trash2 className="w-4 h-4 text-red-400" />
                        </Button>
                      </div>
                    </div>

                    <p className="text-gray-300 text-sm line-clamp-2 mb-3">
                      {notice.message}
                    </p>

                    <div className="flex flex-wrap gap-2 text-xs text-gray-400">
                      <Badge className={
                        notice.type === 'urgent' ? 'bg-red-500/20 text-red-400' :
                        notice.type === 'warning' ? 'bg-yellow-500/20 text-yellow-400' :
                        notice.type === 'success' ? 'bg-green-500/20 text-green-400' :
                        'bg-blue-500/20 text-blue-400'
                      }>
                        {notice.type.toUpperCase()}
                      </Badge>
                      <span className="flex items-center gap-1">
                        <Users className="w-3 h-3" />
                        {notice.target_type === 'all' ? 'All Users' : notice.target_type}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {notice._created_at ? new Date(notice._created_at * 1000).toLocaleDateString() : 'N/A'}
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Create Notice Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl flex items-center gap-2">
              <Megaphone className="w-6 h-6 text-purple-500" />
              Create New Notice
            </DialogTitle>
            <DialogDescription>
              Send a notice to artists and labels
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 mt-4">
            {/* Templates Section */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-purple-400" />
                  Quick Templates
                </Label>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowTemplates(!showTemplates)}
                  className="border-purple-500/30 text-purple-400 hover:bg-purple-500/10"
                >
                  {showTemplates ? 'Hide Templates' : 'Show Templates'}
                </Button>
              </div>
              
              {showTemplates && (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3 p-4 bg-gradient-to-br from-purple-500/10 to-pink-500/10 rounded-xl border border-purple-500/20">
                  {NOTICE_TEMPLATES.map((template) => {
                    const Icon = template.icon;
                    return (
                      <button
                        key={template.id}
                        onClick={() => applyTemplate(template)}
                        className={`group p-3 rounded-xl bg-gradient-to-br ${template.color} border border-white/10 hover:border-white/30 hover:scale-105 transition-all duration-300 text-left`}
                      >
                        <div className="flex items-center gap-2 mb-2">
                          <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center">
                            <Icon className="w-4 h-4 text-white" />
                          </div>
                          <span className="text-sm font-medium text-white truncate">{template.name}</span>
                        </div>
                        <p className="text-xs text-white/70 line-clamp-2">{template.title}</p>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Title */}
            <div>
              <Label className="text-white mb-2 block">Notice Title *</Label>
              <Input
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g., Important: New Distribution Agreement"
                className="bg-white/5 border-white/10"
              />
            </div>

            {/* Message */}
            <div>
              <Label className="text-white mb-2 block">Message *</Label>
              <Textarea
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                placeholder="Enter your notice message..."
                className="min-h-[150px] bg-white/5 border-white/10"
              />
              <p className="text-xs text-gray-500 mt-1">{formData.message.length} characters</p>
            </div>

            {/* Type & Priority */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-white mb-2 block">Notice Type</Label>
                <Select value={formData.type} onValueChange={(v: 'info' | 'warning' | 'urgent' | 'success') => setFormData({ ...formData, type: v })}>
                  <SelectTrigger className="bg-white/5 border-white/10">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="info">ℹ️ Information</SelectItem>
                    <SelectItem value="warning">⚠️ Warning</SelectItem>
                    <SelectItem value="urgent">🚨 Urgent</SelectItem>
                    <SelectItem value="success">✅ Success</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-white mb-2 block">Priority</Label>
                <Select value={formData.priority} onValueChange={(v: 'low' | 'medium' | 'high') => setFormData({ ...formData, priority: v })}>
                  <SelectTrigger className="bg-white/5 border-white/10">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">🟢 Low</SelectItem>
                    <SelectItem value="medium">🟡 Medium</SelectItem>
                    <SelectItem value="high">🔴 High</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Target Audience */}
            <div>
              <Label className="text-white mb-2 block flex items-center gap-2">
                <Users className="w-4 h-4 text-blue-400" />
                Send To
              </Label>
              <Select value={formData.target_type} onValueChange={(v: 'all' | 'artists' | 'labels' | 'specific') => setFormData({ ...formData, target_type: v })}>
                <SelectTrigger className="bg-white/5 border-white/10">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">🌐 All Users ({allArtists.length + allLabels.length})</SelectItem>
                  <SelectItem value="artists">🎤 Artists Only ({allArtists.length})</SelectItem>
                  <SelectItem value="labels">🏢 Labels Only ({allLabels.length})</SelectItem>
                  <SelectItem value="specific">👤 Select Specific Artists/Labels</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Specific User Selection */}
            {formData.target_type === 'specific' && (
              <div className="space-y-3 p-4 bg-gradient-to-br from-blue-500/10 to-cyan-500/10 rounded-xl border border-blue-500/20">
                <div className="flex items-center justify-between">
                  <Label className="text-white flex items-center gap-2">
                    <Mic2 className="w-4 h-4 text-blue-400" />
                    Select Artists/Labels ({selectedUsers.length} selected)
                  </Label>
                  {selectedUsers.length > 0 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setSelectedUsers([])}
                      className="text-red-400 hover:bg-red-500/10"
                    >
                      Clear All
                    </Button>
                  )}
                </div>
                
                {/* Search */}
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    value={userSearchQuery}
                    onChange={(e) => setUserSearchQuery(e.target.value)}
                    placeholder="Search by name or email..."
                    className="pl-10 bg-white/5 border-white/10"
                  />
                </div>

                {/* User List */}
                <ScrollArea className="h-48 rounded-lg border border-white/10 bg-black/20">
                  <div className="p-2 space-y-1">
                    {filteredUsers.length === 0 ? (
                      <p className="text-center text-gray-500 py-4">No users found</p>
                    ) : (
                      filteredUsers.map((user) => {
                        const isSelected = selectedUsers.includes(user.user_id);
                        const displayName = user.display_name || user.label_name || user.email || user.user_id;
                        const isArtist = user.account_type === 'artist';
                        
                        return (
                          <button
                            key={user.user_id}
                            onClick={() => toggleUserSelection(user.user_id)}
                            className={`w-full flex items-center gap-3 p-2 rounded-lg transition-all ${
                              isSelected 
                                ? 'bg-gradient-to-r from-purple-500/30 to-pink-500/30 border border-purple-500/50' 
                                : 'hover:bg-white/5 border border-transparent'
                            }`}
                          >
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                              isArtist 
                                ? 'bg-purple-500/30 text-purple-400' 
                                : 'bg-blue-500/30 text-blue-400'
                            }`}>
                              {isArtist ? <Mic2 className="w-4 h-4" /> : <Building2 className="w-4 h-4" />}
                            </div>
                            <div className="flex-1 text-left">
                              <p className="text-sm font-medium text-white truncate">{displayName}</p>
                              <p className="text-xs text-gray-500">{isArtist ? 'Artist' : 'Label'}</p>
                            </div>
                            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                              isSelected 
                                ? 'border-purple-500 bg-purple-500' 
                                : 'border-gray-500'
                            }`}>
                              {isSelected && <CheckCircle className="w-3 h-3 text-white" />}
                            </div>
                          </button>
                        );
                      })
                    )}
                  </div>
                </ScrollArea>

                {/* Selected Users Pills */}
                {selectedUsers.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {selectedUsers.slice(0, 5).map((userId) => {
                      const user = [...allArtists, ...allLabels].find(u => u.user_id === userId);
                      const displayName = user?.display_name || user?.label_name || userId.substring(0, 8);
                      return (
                        <Badge
                          key={userId}
                          className="bg-purple-500/30 text-purple-300 border border-purple-500/50 cursor-pointer hover:bg-red-500/30"
                          onClick={() => toggleUserSelection(userId)}
                        >
                          {displayName} ✕
                        </Badge>
                      );
                    })}
                    {selectedUsers.length > 5 && (
                      <Badge className="bg-gray-500/30 text-gray-300">
                        +{selectedUsers.length - 5} more
                      </Badge>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Optional Link */}
            <div>
              <Label className="text-white mb-2 block">Link (Optional)</Label>
              <Input
                value={formData.link}
                onChange={(e) => setFormData({ ...formData, link: e.target.value })}
                placeholder="https://..."
                className="bg-white/5 border-white/10"
              />
            </div>

            {formData.link && (
              <div>
                <Label className="text-white mb-2 block">Link Text</Label>
                <Input
                  value={formData.link_text}
                  onChange={(e) => setFormData({ ...formData, link_text: e.target.value })}
                  placeholder="e.g., View Details"
                  className="bg-white/5 border-white/10"
                />
              </div>
            )}

            {/* PDF URL */}
            <div>
              <Label className="text-white mb-2 block">PDF URL (Optional)</Label>
              <Input
                value={formData.pdf_url}
                onChange={(e) => setFormData({ ...formData, pdf_url: e.target.value })}
                placeholder="/content/files/document.pdf"
                className="bg-white/5 border-white/10"
              />
            </div>

            {/* Expiry Days */}
            <div>
              <Label className="text-white mb-2 block">Expiry (Days)</Label>
              <Input
                type="number"
                value={formData.expiry_days}
                onChange={(e) => setFormData({ ...formData, expiry_days: parseInt(e.target.value) || 30 })}
                min="1"
                max="365"
                className="bg-white/5 border-white/10"
              />
            </div>

            {/* Pin Notice */}
            <div className="flex items-center space-x-2 p-3 bg-white/5 rounded-lg">
              <Checkbox
                checked={formData.is_pinned}
                onCheckedChange={(checked) => setFormData({ ...formData, is_pinned: !!checked })}
              />
              <Label className="text-white cursor-pointer">Pin this notice (shows first)</Label>
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              variant="outline"
              onClick={() => { setShowCreateDialog(false); resetForm(); }}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={handleCreateNotice}
              disabled={sending}
              className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600"
            >
              {sending ? (
                <>
                  <Loader className="w-4 h-4 mr-2 animate-spin" />
                  Sending...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4 mr-2" />
                  Send Notice
                </>
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Preview Dialog */}
      <Dialog open={showPreviewDialog} onOpenChange={setShowPreviewDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-2xl">Notice Preview</DialogTitle>
          </DialogHeader>
          {selectedNotice && (
            <div className="space-y-4">
              <div className={`p-4 rounded-xl border-2 ${getNoticeGradient(selectedNotice.type, selectedNotice.priority)}`}>
                <div className="flex items-center gap-3 mb-3">
                  {getTypeIcon(selectedNotice.type)}
                  <h3 className="text-xl font-bold text-white">{selectedNotice.title}</h3>
                </div>
                <p className="text-gray-300 whitespace-pre-wrap">{selectedNotice.message}</p>
              </div>
              <Button onClick={() => setShowPreviewDialog(false)} className="w-full">
                Close
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminNoticeManager;
