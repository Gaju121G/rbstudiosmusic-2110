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
  Sparkles,
  Crown,
  Star,
  Zap,
  Users,
  Building2,
  Globe,
  Loader,
  X,
  Search,
  Filter,
  Copy,
  Save,
  FileCode,
  Layout,
  Megaphone,
  Check,
  ChevronRight,
  Mail,
  UserCheck,
  Target,
  FolderOpen
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import db from '@/lib/shared/kliv-database.js';

interface NotificationTemplate {
  _row_id?: number;
  name: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'urgent' | 'success';
  priority: 'low' | 'medium' | 'high';
  category: string;
}

interface UserProfile {
  user_id: string;
  display_name?: string;
  label_name?: string;
  email?: string;
  account_type?: string;
}

interface NotificationData {
  _row_id?: number;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'urgent' | 'success';
  priority: 'low' | 'medium' | 'high';
  target_type: 'all' | 'artists' | 'labels' | 'selected';
  selected_users?: string[];
  created_at?: number;
}

const AdminNotificationBoardUltra = () => {
  const { toast } = useToast();
  const [notifications, setNotifications] = useState<NotificationData[]>([]);
  const [templates, setTemplates] = useState<NotificationTemplate[]>([]);
  const [allArtists, setAllArtists] = useState<UserProfile[]>([]);
  const [allLabels, setAllLabels] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  
  // Dialog states
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showTemplateDialog, setShowTemplateDialog] = useState(false);
  const [showPreviewDialog, setShowPreviewDialog] = useState(false);
  const [showSelectUsersDialog, setShowSelectUsersDialog] = useState(false);
  
  const [selectedNotification, setSelectedNotification] = useState<NotificationData | null>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<NotificationTemplate | null>(null);
  
  // Form state
  const [formData, setFormData] = useState<NotificationData & { selected_users: string[] }>({
    title: '',
    message: '',
    type: 'info',
    priority: 'medium',
    target_type: 'all',
    selected_users: []
  });

  // Template form state
  const [templateForm, setTemplateForm] = useState<NotificationTemplate & { category: string }>({
    name: '',
    title: '',
    message: '',
    type: 'info',
    priority: 'medium',
    category: 'general'
  });

  // Selected users for custom selection
  const [selectedUsersList, setSelectedUsersList] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterType, setFilterType] = useState<'all' | 'artists' | 'labels'>('all');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      // Fetch users
      const users = await db.query('user_profiles', {
        order: '_created_at.desc',
        limit: 1000
      }) || [];

      const artists = users.filter((u: UserProfile) => u.account_type === 'artist');
      const labels = users.filter((u: UserProfile) => u.account_type === 'label');

      setAllArtists(artists);
      setAllLabels(labels);

      // Fetch templates
      const templateData = await db.query('notification_templates', {
        order: '_created_at.desc'
      }) || [];
      
      setTemplates(templateData.map((t: NotificationTemplate & { is_active?: number }) => ({
        ...t,
        is_active: t.is_active === 1
      })));

      setLoading(false);
    } catch (error) {
      console.error('Error fetching data:', error);
      setLoading(false);
    }
  };

  const handleSendNotification = async () => {
    if (!formData.title.trim() || !formData.message.trim()) {
      toast({
        title: 'Required Fields',
        description: 'Please fill in title and message',
        variant: 'destructive'
      });
      return;
    }

    if (formData.target_type === 'selected' && formData.selected_users.length === 0) {
      toast({
        title: 'Select Users',
        description: 'Please select at least one user',
        variant: 'destructive'
      });
      return;
    }

    setSending(true);
    
    try {
      // Determine target users
      let targetUsers: UserProfile[] = [];
      
      if (formData.target_type === 'all') {
        targetUsers = [...allArtists, ...allLabels];
      } else if (formData.target_type === 'artists') {
        targetUsers = allArtists;
      } else if (formData.target_type === 'labels') {
        targetUsers = allLabels;
      } else if (formData.target_type === 'selected') {
        targetUsers = [...allArtists, ...allLabels].filter(u => 
          formData.selected_users.includes(u.user_id)
        );
      }

      // Send notifications to all target users
      for (const user of targetUsers) {
        await db.insert('admin_notifications', {
          user_id: user.user_id,
          title: formData.title,
          message: formData.message.substring(0, 500),
          type: formData.type,
          priority: formData.priority,
          is_read: 0
        });
      }

      // Add to notifications list
      const newNotification: NotificationData = {
        _row_id: Date.now(),
        title: formData.title,
        message: formData.message,
        type: formData.type,
        priority: formData.priority,
        target_type: formData.target_type,
        selected_users: formData.selected_users,
        created_at: Math.floor(Date.now() / 1000)
      };

      setNotifications([newNotification, ...notifications]);
      setShowCreateDialog(false);
      resetForm();
      
      toast({
        title: '✅ Notification Sent!',
        description: `Successfully sent to ${targetUsers.length} user(s)`
      });
    } catch (error) {
      console.error('Error sending notification:', error);
      toast({
        title: 'Error',
        description: 'Failed to send notification',
        variant: 'destructive'
      });
    } finally {
      setSending(false);
    }
  };

  const handleSaveTemplate = async () => {
    if (!templateForm.name.trim() || !templateForm.title.trim() || !templateForm.message.trim()) {
      toast({
        title: 'Required Fields',
        description: 'Please fill in all template fields',
        variant: 'destructive'
      });
      return;
    }

    try {
      await db.insert('notification_templates', {
        name: templateForm.name,
        title: templateForm.title,
        message: templateForm.message,
        type: templateForm.type,
        priority: templateForm.priority,
        is_active: 1,
        category: templateForm.category
      });

      await fetchData();
      setShowTemplateDialog(false);
      resetTemplateForm();
      
      toast({
        title: '✅ Template Saved!',
        description: 'Notification template created successfully'
      });
    } catch (error) {
      console.error('Error saving template:', error);
      toast({
        title: 'Error',
        description: 'Failed to save template',
        variant: 'destructive'
      });
    }
  };

  const handleUseTemplate = (template: NotificationTemplate) => {
    setFormData({
      title: template.title,
      message: template.message,
      type: template.type,
      priority: template.priority,
      target_type: 'all',
      selected_users: []
    });
    setShowTemplateDialog(false);
    setShowCreateDialog(true);
  };

  const handleDeleteTemplate = async (templateId: number) => {
    try {
      await db.delete('notification_templates', { _row_id: `eq.${templateId}` });
      setTemplates(templates.filter(t => t._row_id !== templateId));
      toast({ title: '🗑️ Template Deleted' });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to delete template',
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
      target_type: 'all',
      selected_users: []
    });
    setSelectedUsersList([]);
  };

  const resetTemplateForm = () => {
    setTemplateForm({
      name: '',
      title: '',
      message: '',
      type: 'info',
      priority: 'medium',
      category: 'general'
    });
  };

  const toggleUserSelection = (userId: string) => {
    setSelectedUsersList(prev => 
      prev.includes(userId) 
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  const getFilteredUsers = () => {
    let users: UserProfile[] = [];
    if (filterType === 'all') users = [...allArtists, ...allLabels];
    else if (filterType === 'artists') users = allArtists;
    else if (filterType === 'labels') users = allLabels;

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      users = users.filter(u => 
        (u.display_name || u.label_name || '').toLowerCase().includes(query) ||
        (u.email || '').toLowerCase().includes(query)
      );
    }

    return users;
  };

  const getTypeGradient = (type: NotificationData['type']) => {
    switch (type) {
      case 'urgent': return 'from-red-500/20 to-orange-500/20 border-red-500/30';
      case 'warning': return 'from-yellow-500/20 to-orange-500/20 border-yellow-500/30';
      case 'success': return 'from-green-500/20 to-emerald-500/20 border-green-500/30';
      default: return 'from-blue-500/20 to-cyan-500/20 border-blue-500/30';
    }
  };

  const getTypeIcon = (type: NotificationData['type']) => {
    switch (type) {
      case 'urgent': return <AlertCircle className="w-5 h-5 text-red-500" />;
      case 'warning': return <AlertTriangle className="w-5 h-5 text-orange-500" />;
      case 'success': return <CheckCircle className="w-5 h-5 text-green-500" />;
      default: return <Info className="w-5 h-5 text-blue-500" />;
    }
  };

  if (loading) {
    return (
      <Card className="border-purple-200 dark:border-purple-800">
        <CardContent className="p-12 text-center">
          <Loader className="w-12 h-12 text-purple-400 mx-auto mb-4 animate-spin" />
          <p className="text-gray-500">Loading Notification Board...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600 p-6">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(255,255,255,0.2),transparent_50%)]" />
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
        
        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="absolute inset-0 bg-white/30 rounded-full blur-lg animate-pulse" />
              <div className="relative w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center border border-white/30">
                <Bell className="w-8 h-8 text-white animate-ring" />
              </div>
            </div>
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-white flex items-center gap-2">
                Notification Board
                <Sparkles className="w-6 h-6 text-yellow-300 animate-pulse" />
              </h2>
              <p className="text-white/80 mt-1">Send notifications to artists and labels</p>
            </div>
          </div>
          <div className="flex gap-3">
            <Button
              onClick={() => setShowTemplateDialog(true)}
              className="bg-white/20 text-white hover:bg-white/30 backdrop-blur-sm border border-white/30"
            >
              <Layout className="w-4 h-4 mr-2" />
              Templates
            </Button>
            <Button
              onClick={() => setShowCreateDialog(true)}
              className="bg-white text-purple-600 hover:bg-white/90 shadow-xl"
            >
              <Plus className="w-5 h-5 mr-2" />
              New Notification
            </Button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 border-purple-500/30 overflow-hidden">
          <div className="h-1 bg-gradient-to-r from-purple-500 to-pink-500" />
          <CardContent className="p-4 text-center">
            <Users className="w-8 h-8 text-purple-400 mx-auto mb-2" />
            <p className="text-2xl font-bold text-white">{allArtists.length}</p>
            <p className="text-sm text-gray-400">Artists</p>
          </CardContent>
        </Card>
        
        <Card className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border-blue-500/30 overflow-hidden">
          <div className="h-1 bg-gradient-to-r from-blue-500 to-cyan-500" />
          <CardContent className="p-4 text-center">
            <Building2 className="w-8 h-8 text-blue-400 mx-auto mb-2" />
            <p className="text-2xl font-bold text-white">{allLabels.length}</p>
            <p className="text-sm text-gray-400">Labels</p>
          </CardContent>
        </Card>
        
        <Card className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 border-green-500/30 overflow-hidden">
          <div className="h-1 bg-gradient-to-r from-green-500 to-emerald-500" />
          <CardContent className="p-4 text-center">
            <Layout className="w-8 h-8 text-green-400 mx-auto mb-2" />
            <p className="text-2xl font-bold text-white">{templates.length}</p>
            <p className="text-sm text-gray-400">Templates</p>
          </CardContent>
        </Card>
        
        <Card className="bg-gradient-to-br from-orange-500/20 to-amber-500/20 border-orange-500/30 overflow-hidden">
          <div className="h-1 bg-gradient-to-r from-orange-500 to-amber-500" />
          <CardContent className="p-4 text-center">
            <Send className="w-8 h-8 text-orange-400 mx-auto mb-2" />
            <p className="text-2xl font-bold text-white">{notifications.length}</p>
            <p className="text-sm text-gray-400">Sent Today</p>
          </CardContent>
        </Card>
      </div>

      {/* Templates Section */}
      {templates.length > 0 && (
        <Card className="border-purple-200 dark:border-purple-800">
          <CardHeader className="border-b border-purple-200 dark:border-purple-800">
            <CardTitle className="flex items-center gap-2 text-purple-600 dark:text-purple-400">
              <Layout className="w-5 h-5" />
              Quick Templates
              <Badge className="ml-2 bg-purple-100 text-purple-700">{templates.length}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {templates.map((template) => (
                <Card
                  key={template._row_id}
                  className={`group border-2 transition-all hover:shadow-lg cursor-pointer ${getTypeGradient(template.type)}`}
                  onClick={() => handleUseTemplate(template)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        {getTypeIcon(template.type)}
                        <h3 className="font-bold text-white line-clamp-1">{template.name}</h3>
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteTemplate(template._row_id!);
                        }}
                      >
                        <Trash2 className="w-4 h-4 text-red-400" />
                      </Button>
                    </div>
                    <p className="text-sm text-gray-300 line-clamp-2">{template.title}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <Badge className="text-xs bg-white/20 text-white border-0">
                        {template.category}
                      </Badge>
                      <Badge className="text-xs bg-white/20 text-white border-0">
                        {template.priority}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recent Notifications */}
      {notifications.length > 0 && (
        <Card className="border-purple-200 dark:border-purple-800">
          <CardHeader className="border-b border-purple-200 dark:border-purple-800">
            <CardTitle className="flex items-center gap-2 text-purple-600 dark:text-purple-400">
              <Clock className="w-5 h-5" />
              Recent Notifications
              <Badge className="ml-2 bg-purple-100 text-purple-700">{notifications.length}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            <div className="space-y-3">
              {notifications.slice(0, 5).map((notification) => (
                <Card
                  key={notification._row_id}
                  className={`border-2 transition-all ${getTypeGradient(notification.type)}`}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      {getTypeIcon(notification.type)}
                      <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-white">{notification.title}</h3>
                        <p className="text-sm text-gray-300 line-clamp-1">{notification.message}</p>
                        <div className="flex items-center gap-2 mt-2">
                          <Badge className="text-xs bg-white/20 text-white border-0">
                            {notification.target_type}
                          </Badge>
                          <span className="text-xs text-gray-400">
                            {notification.created_at ? new Date(notification.created_at * 1000).toLocaleString() : 'Just now'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Create Notification Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl flex items-center gap-2">
              <Send className="w-6 h-6 text-purple-500" />
              Send Notification
            </DialogTitle>
            <DialogDescription>
              Create and send notifications to artists and labels
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 mt-4">
            {/* Title */}
            <div>
              <Label className="text-white mb-2 block">Title *</Label>
              <Input
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g., Important: New Feature Available"
                className="bg-white/5 border-white/10"
              />
            </div>

            {/* Message */}
            <div>
              <Label className="text-white mb-2 block">Message *</Label>
              <Textarea
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                placeholder="Enter your notification message..."
                className="min-h-[120px] bg-white/5 border-white/10"
              />
              <p className="text-xs text-gray-500 mt-1">{formData.message.length}/500 characters</p>
            </div>

            {/* Type & Priority */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-white mb-2 block">Type</Label>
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
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Target Audience */}
            <div>
              <Label className="text-white mb-2 block">Send To</Label>
              <div className="grid grid-cols-2 gap-3 mb-3">
                <Button
                  type="button"
                  variant={formData.target_type === 'all' ? 'default' : 'outline'}
                  onClick={() => setFormData({ ...formData, target_type: 'all' })}
                  className={formData.target_type === 'all' ? 'bg-purple-600' : ''}
                >
                  <Globe className="w-4 h-4 mr-2" />
                  All Users ({allArtists.length + allLabels.length})
                </Button>
                <Button
                  type="button"
                  variant={formData.target_type === 'artists' ? 'default' : 'outline'}
                  onClick={() => setFormData({ ...formData, target_type: 'artists' })}
                  className={formData.target_type === 'artists' ? 'bg-purple-600' : ''}
                >
                  <Users className="w-4 h-4 mr-2" />
                  Artists ({allArtists.length})
                </Button>
                <Button
                  type="button"
                  variant={formData.target_type === 'labels' ? 'default' : 'outline'}
                  onClick={() => setFormData({ ...formData, target_type: 'labels' })}
                  className={formData.target_type === 'labels' ? 'bg-purple-600' : ''}
                >
                  <Building2 className="w-4 h-4 mr-2" />
                  Labels ({allLabels.length})
                </Button>
                <Button
                  type="button"
                  variant={formData.target_type === 'selected' ? 'default' : 'outline'}
                  onClick={() => {
                    setShowSelectUsersDialog(true);
                  }}
                  className={formData.target_type === 'selected' ? 'bg-purple-600' : ''}
                >
                  <Target className="w-4 h-4 mr-2" />
                  Selected ({formData.selected_users.length})
                </Button>
              </div>
              
              {formData.target_type === 'selected' && formData.selected_users.length > 0 && (
                <div className="p-3 bg-purple-500/10 rounded-lg border border-purple-500/30">
                  <p className="text-sm text-purple-300">
                    ✓ {formData.selected_users.length} user(s) selected
                  </p>
                </div>
              )}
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
              onClick={handleSendNotification}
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
                  Send Notification
                </>
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Select Users Dialog */}
      <Dialog open={showSelectUsersDialog} onOpenChange={setShowSelectUsersDialog}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl flex items-center gap-2">
              <Target className="w-6 h-6 text-purple-500" />
              Select Users
            </DialogTitle>
            <DialogDescription>
              Choose specific artists and labels to send notification
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 mt-4">
            {/* Filters */}
            <div className="flex gap-3">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by name or email..."
                    className="pl-10 bg-white/5 border-white/10"
                  />
                </div>
              </div>
              <Select value={filterType} onValueChange={(v: 'all' | 'artists' | 'labels') => setFilterType(v)}>
                <SelectTrigger className="w-40 bg-white/5 border-white/10">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Users</SelectItem>
                  <SelectItem value="artists">Artists Only</SelectItem>
                  <SelectItem value="labels">Labels Only</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Selected Count */}
            {selectedUsersList.length > 0 && (
              <div className="p-3 bg-purple-500/10 rounded-lg border border-purple-500/30 flex items-center justify-between">
                <span className="text-sm text-purple-300">
                  {selectedUsersList.length} user(s) selected
                </span>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setSelectedUsersList([])}
                  className="text-red-400 hover:text-red-300"
                >
                  Clear All
                </Button>
              </div>
            )}

            {/* Users List */}
            <ScrollArea className="h-96">
              <div className="space-y-2">
                {getFilteredUsers().map((user) => (
                  <div
                    key={user.user_id}
                    onClick={() => toggleUserSelection(user.user_id)}
                    className={`p-3 rounded-lg border-2 cursor-pointer transition-all ${
                      selectedUsersList.includes(user.user_id)
                        ? 'bg-purple-500/20 border-purple-500/50'
                        : 'bg-white/5 border-white/10 hover:border-purple-500/30'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Checkbox
                        checked={selectedUsersList.includes(user.user_id)}
                        onChange={() => {}}
                      />
                      <div className="flex-1">
                        <p className="font-medium text-white">
                          {user.display_name || user.label_name || 'Unknown'}
                        </p>
                        <p className="text-xs text-gray-400">{user.email}</p>
                      </div>
                      <Badge className={
                        user.account_type === 'artist'
                          ? 'bg-purple-500/20 text-purple-400 border-purple-500/30'
                          : 'bg-blue-500/20 text-blue-400 border-blue-500/30'
                      }>
                        {user.account_type || 'user'}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              variant="outline"
              onClick={() => setShowSelectUsersDialog(false)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                setFormData({ ...formData, selected_users: selectedUsersList, target_type: 'selected' });
                setShowSelectUsersDialog(false);
              }}
              className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600"
            >
              <Check className="w-4 h-4 mr-2" />
              Apply Selection ({selectedUsersList.length})
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Create Template Dialog */}
      <Dialog open={showTemplateDialog} onOpenChange={setShowTemplateDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl flex items-center gap-2">
              <Layout className="w-6 h-6 text-purple-500" />
              Create Template
            </DialogTitle>
            <DialogDescription>
              Save a notification template for quick reuse
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 mt-4">
            <div>
              <Label className="text-white mb-2 block">Template Name *</Label>
              <Input
                value={templateForm.name}
                onChange={(e) => setTemplateForm({ ...templateForm, name: e.target.value })}
                placeholder="e.g., Payment Reminder"
                className="bg-white/5 border-white/10"
              />
            </div>

            <div>
              <Label className="text-white mb-2 block">Title *</Label>
              <Input
                value={templateForm.title}
                onChange={(e) => setTemplateForm({ ...templateForm, title: e.target.value })}
                placeholder="e.g., Payment Due Soon"
                className="bg-white/5 border-white/10"
              />
            </div>

            <div>
              <Label className="text-white mb-2 block">Message *</Label>
              <Textarea
                value={templateForm.message}
                onChange={(e) => setTemplateForm({ ...templateForm, message: e.target.value })}
                placeholder="Enter template message..."
                className="min-h-[100px] bg-white/5 border-white/10"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-white mb-2 block">Type</Label>
                <Select value={templateForm.type} onValueChange={(v: 'info' | 'warning' | 'urgent' | 'success') => setTemplateForm({ ...templateForm, type: v })}>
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
                <Select value={templateForm.priority} onValueChange={(v: 'low' | 'medium' | 'high') => setTemplateForm({ ...templateForm, priority: v })}>
                  <SelectTrigger className="bg-white/5 border-white/10">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label className="text-white mb-2 block">Category</Label>
              <Select value={templateForm.category} onValueChange={(v) => setTemplateForm({ ...templateForm, category: v })}>
                <SelectTrigger className="bg-white/5 border-white/10">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="general">General</SelectItem>
                  <SelectItem value="payment">Payment</SelectItem>
                  <SelectItem value="release">Release</SelectItem>
                  <SelectItem value="verification">Verification</SelectItem>
                  <SelectItem value="announcement">Announcement</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              variant="outline"
              onClick={() => { setShowTemplateDialog(false); resetTemplateForm(); }}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSaveTemplate}
              className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600"
            >
              <Save className="w-4 h-4 mr-2" />
              Save Template
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <style>{`
        @keyframes ring {
          0%, 100% { transform: rotate(0deg); }
          10%, 30% { transform: rotate(-10deg); }
          20%, 40% { transform: rotate(10deg); }
        }
        .animate-ring {
          animation: ring 2s ease-in-out infinite;
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
      `}</style>
    </div>
  );
};

export default AdminNotificationBoardUltra;
