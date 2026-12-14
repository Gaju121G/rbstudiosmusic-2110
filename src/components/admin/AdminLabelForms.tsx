// @ts-nocheck
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  FileSignature, Send, Check, X, Clock, Search, User, Building2, Eye, 
  AlertCircle, CheckCircle, XCircle, Loader, Mail, Phone, Globe, Music,
  Sparkles, FileText, Key, CreditCard, RefreshCw, Star, Fingerprint,
  Award, Copy, ExternalLink, ChevronDown, ChevronUp
} from 'lucide-react';
import db from '@/lib/shared/kliv-database.js';
import { useToast } from '@/hooks/use-toast';

interface UserProfile {
  _row_id: number;
  user_id: string;
  display_name?: string;
  label_name?: string;
  account_type?: string;
  email?: string;
  phone?: string;
  kyc_status?: string;
  is_blocked?: number;
}

interface LabelFormRequest {
  _row_id: number;
  user_id: string;
  user_name?: string;
  user_email?: string;
  label_name?: string;
  form_sent: number;
  form_sent_at?: number;
  form_filled: number;
  form_filled_at?: number;
  artist_code?: string;
  kyc_code?: string;
  label_code?: string;
  isrc_code?: string;
  upc_code?: string;
  distributor_name?: string;
  primary_genre?: string;
  secondary_genre?: string;
  language?: string;
  country?: string;
  bio?: string;
  website_url?: string;
  spotify_url?: string;
  instagram_url?: string;
  youtube_url?: string;
  facebook_url?: string;
  twitter_url?: string;
  phone_number?: string;
  bank_name?: string;
  bank_account_name?: string;
  bank_account_number?: string;
  bank_ifsc?: string;
  upi_id?: string;
  pan_number?: string;
  gst_number?: string;
  status: string;
  admin_notes?: string;
  rejection_reason?: string;
  approved_at?: number;
  approved_by?: string;
  _created_at?: number;
}

interface AdminLabelFormsProps {
  users: UserProfile[];
  onRefresh: () => void;
}

export default function AdminLabelForms({ users, onRefresh }: AdminLabelFormsProps) {
  const { toast } = useToast();
  const [formRequests, setFormRequests] = useState<LabelFormRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  
  // Dialogs
  const [showSendFormDialog, setShowSendFormDialog] = useState(false);
  const [showViewFormDialog, setShowViewFormDialog] = useState(false);
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  
  // Selected items
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const [selectedForm, setSelectedForm] = useState<LabelFormRequest | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [adminNotes, setAdminNotes] = useState('');
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    codes: true,
    social: false,
    banking: false
  });

  useEffect(() => {
    fetchFormRequests();
  }, []);

  const fetchFormRequests = async () => {
    try {
      setLoading(true);
      const data = await db.query('label_form_requests', { order: '_created_at.desc' });
      setFormRequests(data || []);
    } catch (error) {
      console.error('Error fetching form requests:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSendForm = async (user: UserProfile) => {
    setProcessing(user._row_id);
    try {
      // Check if form already sent
      const existing = formRequests.find(f => f.user_id === user.user_id);
      
      if (existing) {
        // Update existing record
        await db.update('label_form_requests', { _row_id: `eq.${existing._row_id}` }, {
          form_sent: 1,
          form_sent_at: Math.floor(Date.now() / 1000),
          status: 'pending'
        });
      } else {
        // Create new form request
        await db.insert('label_form_requests', {
          user_id: user.user_id,
          user_name: user.display_name || user.label_name,
          user_email: user.email,
          label_name: user.label_name,
          form_sent: 1,
          form_sent_at: Math.floor(Date.now() / 1000),
          status: 'pending'
        });
      }

      // Send notification to user
      await db.insert('admin_notifications', {
        user_id: user.user_id,
        title: '📝 Label Form Required',
        message: 'Admin has sent you a label completion form. Please fill it out to complete your profile verification.',
        type: 'form_required',
        priority: 'high'
      });

      toast({
        title: '✅ Form Sent Successfully!',
        description: `Label form has been sent to ${user.display_name || user.label_name}`
      });

      fetchFormRequests();
      setShowSendFormDialog(false);
    } catch (error) {
      console.error('Error sending form:', error);
      toast({ title: 'Error sending form', variant: 'destructive' });
    } finally {
      setProcessing(null);
    }
  };

  const handleApproveForm = async (form: LabelFormRequest) => {
    setProcessing(form._row_id);
    try {
      await db.update('label_form_requests', { _row_id: `eq.${form._row_id}` }, {
        status: 'approved',
        approved_at: Math.floor(Date.now() / 1000)
      });

      // Send notification
      await db.insert('admin_notifications', {
        user_id: form.user_id,
        title: '🎉 Label Form Approved!',
        message: 'Congratulations! Your label form has been approved. You can now access all features.',
        type: 'form_approved',
        priority: 'normal'
      });

      toast({ title: '✅ Form Approved!' });
      fetchFormRequests();
      setShowViewFormDialog(false);
    } catch (error) {
      toast({ title: 'Error', variant: 'destructive' });
    } finally {
      setProcessing(null);
    }
  };

  const handleRejectForm = async () => {
    if (!selectedForm || !rejectionReason) return;
    setProcessing(selectedForm._row_id);
    try {
      await db.update('label_form_requests', { _row_id: `eq.${selectedForm._row_id}` }, {
        status: 'rejected',
        rejection_reason: rejectionReason
      });

      // Send notification
      await db.insert('admin_notifications', {
        user_id: selectedForm.user_id,
        title: '❌ Label Form Rejected',
        message: `Your label form was rejected. Reason: ${rejectionReason}. Please update and resubmit.`,
        type: 'form_rejected',
        priority: 'high'
      });

      toast({ title: 'Form Rejected', variant: 'destructive' });
      setShowRejectDialog(false);
      setShowViewFormDialog(false);
      setRejectionReason('');
      fetchFormRequests();
    } catch (error) {
      toast({ title: 'Error', variant: 'destructive' });
    } finally {
      setProcessing(null);
    }
  };

  const handleSetUnderReview = async (form: LabelFormRequest) => {
    setProcessing(form._row_id);
    try {
      await db.update('label_form_requests', { _row_id: `eq.${form._row_id}` }, {
        status: 'under_review'
      });

      await db.insert('admin_notifications', {
        user_id: form.user_id,
        title: '📋 Form Under Review',
        message: 'Your label form is now under review by our team. We will notify you once it\'s processed.',
        type: 'form_review',
        priority: 'normal'
      });

      toast({ title: 'Moved to Under Review' });
      fetchFormRequests();
    } catch (error) {
      toast({ title: 'Error', variant: 'destructive' });
    } finally {
      setProcessing(null);
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { color: string; icon: React.ElementType; label: string }> = {
      not_sent: { color: 'bg-gray-500/20 text-gray-400 border-gray-500/30', icon: Clock, label: 'Not Sent' },
      pending: { color: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30 animate-pulse', icon: Clock, label: 'Awaiting Response' },
      submitted: { color: 'bg-blue-500/20 text-blue-400 border-blue-500/30 animate-pulse', icon: FileText, label: 'Submitted' },
      under_review: { color: 'bg-purple-500/20 text-purple-400 border-purple-500/30', icon: Eye, label: 'Under Review' },
      approved: { color: 'bg-green-500/20 text-green-400 border-green-500/30', icon: CheckCircle, label: 'Approved' },
      rejected: { color: 'bg-red-500/20 text-red-400 border-red-500/30', icon: XCircle, label: 'Rejected' }
    };
    const config = statusConfig[status] || statusConfig.not_sent;
    const Icon = config.icon;
    return (
      <Badge className={`${config.color} flex items-center gap-1`}>
        <Icon className="w-3 h-3" />
        {config.label}
      </Badge>
    );
  };

  const formatDate = (timestamp?: number) => {
    if (!timestamp) return 'N/A';
    return new Date(timestamp * 1000).toLocaleDateString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  };

  const filteredForms = formRequests.filter(form => {
    const matchSearch = (form.user_name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (form.label_name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (form.user_email || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchStatus = statusFilter === 'all' || form.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const stats = {
    total: formRequests.length,
    pending: formRequests.filter(f => f.status === 'pending').length,
    submitted: formRequests.filter(f => f.status === 'submitted').length,
    underReview: formRequests.filter(f => f.status === 'under_review').length,
    approved: formRequests.filter(f => f.status === 'approved').length,
    rejected: formRequests.filter(f => f.status === 'rejected').length
  };

  const usersWithoutForm = users.filter(u => 
    !formRequests.some(f => f.user_id === u.user_id && f.form_sent === 1)
  );

  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center animate-pulse">
              <FileSignature className="w-5 h-5 text-white" />
            </div>
            Label Forms Management
          </h2>
          <p className="text-gray-400 mt-1 text-sm">Send, track, and manage artist/label completion forms</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={fetchFormRequests} variant="outline" className="border-white/20">
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
          <Button onClick={() => setShowSendFormDialog(true)} className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700">
            <Send className="w-4 h-4 mr-2" />
            Send Form
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <Card className="bg-gradient-to-br from-gray-500/20 to-slate-500/20 border-gray-500/30 hover:scale-105 transition-all cursor-pointer" onClick={() => setStatusFilter('all')}>
          <CardContent className="p-4 text-center">
            <FileSignature className="w-6 h-6 text-gray-400 mx-auto mb-2" />
            <p className="text-2xl font-bold text-white">{stats.total}</p>
            <p className="text-xs text-gray-400">Total Forms</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-yellow-500/20 to-orange-500/20 border-yellow-500/30 hover:scale-105 transition-all cursor-pointer" onClick={() => setStatusFilter('pending')}>
          <CardContent className="p-4 text-center">
            <Clock className="w-6 h-6 text-yellow-400 mx-auto mb-2 animate-pulse" />
            <p className="text-2xl font-bold text-white">{stats.pending}</p>
            <p className="text-xs text-gray-400">Pending</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border-blue-500/30 hover:scale-105 transition-all cursor-pointer" onClick={() => setStatusFilter('submitted')}>
          <CardContent className="p-4 text-center">
            <FileText className="w-6 h-6 text-blue-400 mx-auto mb-2" />
            <p className="text-2xl font-bold text-white">{stats.submitted}</p>
            <p className="text-xs text-gray-400">Submitted</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 border-purple-500/30 hover:scale-105 transition-all cursor-pointer" onClick={() => setStatusFilter('under_review')}>
          <CardContent className="p-4 text-center">
            <Eye className="w-6 h-6 text-purple-400 mx-auto mb-2" />
            <p className="text-2xl font-bold text-white">{stats.underReview}</p>
            <p className="text-xs text-gray-400">Under Review</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 border-green-500/30 hover:scale-105 transition-all cursor-pointer" onClick={() => setStatusFilter('approved')}>
          <CardContent className="p-4 text-center">
            <CheckCircle className="w-6 h-6 text-green-400 mx-auto mb-2" />
            <p className="text-2xl font-bold text-white">{stats.approved}</p>
            <p className="text-xs text-gray-400">Approved</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-red-500/20 to-rose-500/20 border-red-500/30 hover:scale-105 transition-all cursor-pointer" onClick={() => setStatusFilter('rejected')}>
          <CardContent className="p-4 text-center">
            <XCircle className="w-6 h-6 text-red-400 mx-auto mb-2" />
            <p className="text-2xl font-bold text-white">{stats.rejected}</p>
            <p className="text-xs text-gray-400">Rejected</p>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filter */}
      <Card className="glass-morphism border-white/10">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <Input
                placeholder="Search by name, label, or email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-white/5 border-white/10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-48 bg-white/5 border-white/10">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent className="bg-slate-900 border-white/10">
                <SelectItem value="all">📋 All Forms</SelectItem>
                <SelectItem value="pending">⏳ Pending Response</SelectItem>
                <SelectItem value="submitted">📝 Submitted</SelectItem>
                <SelectItem value="under_review">🔍 Under Review</SelectItem>
                <SelectItem value="approved">✅ Approved</SelectItem>
                <SelectItem value="rejected">❌ Rejected</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Form Requests List */}
      <div className="space-y-3">
        {loading ? (
          <Card className="glass-morphism">
            <CardContent className="p-12 text-center">
              <Loader className="w-10 h-10 text-cyan-400 mx-auto animate-spin" />
              <p className="text-gray-400 mt-4">Loading form requests...</p>
            </CardContent>
          </Card>
        ) : filteredForms.length === 0 ? (
          <Card className="glass-morphism">
            <CardContent className="p-12 text-center">
              <FileSignature className="w-16 h-16 text-gray-500 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">No Form Requests Found</h3>
              <p className="text-gray-400 mb-6">Send a form to artists/labels to get started</p>
              <Button onClick={() => setShowSendFormDialog(true)} className="bg-gradient-to-r from-cyan-600 to-blue-600">
                <Send className="w-4 h-4 mr-2" />
                Send First Form
              </Button>
            </CardContent>
          </Card>
        ) : (
          filteredForms.map((form, index) => (
            <Card 
              key={form._row_id} 
              className={`glass-morphism border-white/10 hover:border-cyan-500/50 transition-all animate-slideIn overflow-hidden ${
                form.status === 'submitted' ? 'ring-2 ring-blue-500/30' : ''
              }`}
              style={{ animationDelay: `${index * 50}ms` }}
            >
              {/* Status bar at top */}
              <div className={`h-1 ${
                form.status === 'approved' ? 'bg-gradient-to-r from-green-500 to-emerald-500' :
                form.status === 'rejected' ? 'bg-gradient-to-r from-red-500 to-rose-500' :
                form.status === 'submitted' ? 'bg-gradient-to-r from-blue-500 to-cyan-500 animate-pulse' :
                form.status === 'under_review' ? 'bg-gradient-to-r from-purple-500 to-pink-500' :
                'bg-gradient-to-r from-yellow-500 to-orange-500'
              }`} />
              <CardContent className="p-4">
                <div className="flex flex-col md:flex-row gap-4">
                  {/* User Info */}
                  <div className="flex items-start gap-4 flex-1">
                    <div className={`w-14 h-14 rounded-xl flex items-center justify-center ${
                      form.label_name ? 'bg-gradient-to-br from-yellow-500/30 to-orange-500/30' : 'bg-gradient-to-br from-cyan-500/30 to-blue-500/30'
                    }`}>
                      {form.label_name ? (
                        <Building2 className="w-7 h-7 text-yellow-400" />
                      ) : (
                        <User className="w-7 h-7 text-cyan-400" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div>
                          <h3 className="font-bold text-white text-lg">
                            {form.user_name || form.label_name || 'Unknown User'}
                          </h3>
                          {form.label_name && (
                            <p className="text-sm text-yellow-400 flex items-center gap-1">
                              <Building2 className="w-3 h-3" /> {form.label_name}
                            </p>
                          )}
                          {form.user_email && (
                            <p className="text-sm text-gray-400 flex items-center gap-1">
                              <Mail className="w-3 h-3" /> {form.user_email}
                            </p>
                          )}
                        </div>
                        {getStatusBadge(form.status)}
                      </div>
                      
                      {/* Quick Info Badges */}
                      <div className="flex flex-wrap gap-2 mt-3">
                        {form.form_sent_at && (
                          <Badge variant="outline" className="border-cyan-500/30 text-cyan-400 text-xs">
                            <Send className="w-3 h-3 mr-1" /> Sent: {formatDate(form.form_sent_at)}
                          </Badge>
                        )}
                        {form.form_filled_at && (
                          <Badge variant="outline" className="border-green-500/30 text-green-400 text-xs">
                            <CheckCircle className="w-3 h-3 mr-1" /> Filled: {formatDate(form.form_filled_at)}
                          </Badge>
                        )}
                        {form.artist_code && (
                          <Badge className="bg-purple-500/20 text-purple-400 border-purple-500/30 text-xs font-mono">
                            <Key className="w-3 h-3 mr-1" /> {form.artist_code}
                          </Badge>
                        )}
                        {form.kyc_code && (
                          <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30 text-xs font-mono">
                            <Fingerprint className="w-3 h-3 mr-1" /> KYC: {form.kyc_code}
                          </Badge>
                        )}
                      </div>

                      {/* Rejection reason */}
                      {form.rejection_reason && (
                        <div className="mt-3 p-2 bg-red-500/10 rounded-lg border border-red-500/30">
                          <p className="text-sm text-red-400 flex items-start gap-2">
                            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                            {form.rejection_reason}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-row md:flex-col gap-2 flex-shrink-0">
                    <Button
                      size="sm"
                      onClick={() => { setSelectedForm(form); setShowViewFormDialog(true); }}
                      className="bg-blue-600 hover:bg-blue-700"
                    >
                      <Eye className="w-4 h-4 mr-1" /> View
                    </Button>
                    {form.status === 'submitted' && (
                      <>
                        <Button
                          size="sm"
                          onClick={() => handleSetUnderReview(form)}
                          disabled={processing === form._row_id}
                          className="bg-purple-600 hover:bg-purple-700"
                        >
                          {processing === form._row_id ? <Loader className="w-4 h-4 animate-spin" /> : <Eye className="w-4 h-4 mr-1" />}
                          Review
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => handleApproveForm(form)}
                          disabled={processing === form._row_id}
                          className="bg-green-600 hover:bg-green-700"
                        >
                          {processing === form._row_id ? <Loader className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4 mr-1" />}
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => { setSelectedForm(form); setShowRejectDialog(true); }}
                          variant="destructive"
                        >
                          <X className="w-4 h-4 mr-1" /> Reject
                        </Button>
                      </>
                    )}
                    {form.status === 'under_review' && (
                      <>
                        <Button
                          size="sm"
                          onClick={() => handleApproveForm(form)}
                          disabled={processing === form._row_id}
                          className="bg-green-600 hover:bg-green-700"
                        >
                          {processing === form._row_id ? <Loader className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4 mr-1" />}
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => { setSelectedForm(form); setShowRejectDialog(true); }}
                          variant="destructive"
                        >
                          <X className="w-4 h-4 mr-1" /> Reject
                        </Button>
                      </>
                    )}
                    {(form.status === 'pending' || !form.form_filled) && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-yellow-500/30 text-yellow-400"
                        onClick={() => handleSendForm({ user_id: form.user_id, display_name: form.user_name, email: form.user_email } as UserProfile)}
                        disabled={processing === form._row_id}
                      >
                        <Send className="w-4 h-4 mr-1" /> Resend
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Send Form Dialog */}
      <Dialog open={showSendFormDialog} onOpenChange={setShowSendFormDialog}>
        <DialogContent className="bg-slate-900 border-white/10 max-w-2xl max-h-[85vh] overflow-hidden">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center">
                <Send className="w-5 h-5 text-white" />
              </div>
              Send Label Form
            </DialogTitle>
            <DialogDescription className="text-gray-400">
              Select an artist or label to send the completion form
            </DialogDescription>
          </DialogHeader>
          
          <div className="mt-4">
            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <Input
                placeholder="Search users..."
                className="pl-10 bg-white/5 border-white/10"
              />
            </div>
            
            <ScrollArea className="h-[400px] pr-4">
              <div className="space-y-2">
                {usersWithoutForm.length === 0 ? (
                  <div className="text-center py-8 text-gray-400">
                    <CheckCircle className="w-12 h-12 mx-auto mb-3 text-green-400" />
                    <p>All users have received forms!</p>
                  </div>
                ) : (
                  usersWithoutForm.map((user) => (
                    <div
                      key={user._row_id}
                      className="p-4 rounded-lg bg-white/5 hover:bg-white/10 transition-all border border-transparent hover:border-cyan-500/30 group"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                            user.account_type === 'label' ? 'bg-yellow-500/30' : 'bg-cyan-500/30'
                          }`}>
                            {user.account_type === 'label' ? (
                              <Building2 className="w-6 h-6 text-yellow-400" />
                            ) : (
                              <User className="w-6 h-6 text-cyan-400" />
                            )}
                          </div>
                          <div>
                            <p className="text-white font-medium">{user.display_name || user.label_name || 'Unknown'}</p>
                            <p className="text-sm text-gray-400">{user.email}</p>
                            <Badge variant="outline" className="mt-1 text-xs border-white/20">
                              {user.account_type || 'artist'}
                            </Badge>
                          </div>
                        </div>
                        <Button
                          onClick={() => handleSendForm(user)}
                          disabled={processing === user._row_id}
                          className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          {processing === user._row_id ? (
                            <Loader className="w-4 h-4 animate-spin" />
                          ) : (
                            <>
                              <Send className="w-4 h-4 mr-2" />
                              Send Form
                            </>
                          )}
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </ScrollArea>
          </div>
        </DialogContent>
      </Dialog>

      {/* View Form Dialog */}
      <Dialog open={showViewFormDialog} onOpenChange={setShowViewFormDialog}>
        <DialogContent className="bg-slate-900 border-white/10 max-w-3xl max-h-[90vh] overflow-hidden">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center">
                <FileText className="w-5 h-5 text-white" />
              </div>
              Form Details
              {selectedForm && getStatusBadge(selectedForm.status)}
            </DialogTitle>
          </DialogHeader>
          
          {selectedForm && (
            <ScrollArea className="max-h-[calc(90vh-200px)] pr-4">
              <div className="space-y-4 mt-4">
                {/* User Info Section */}
                <Card className="bg-white/5 border-white/10">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3 mb-4">
                      <div className={`w-14 h-14 rounded-xl flex items-center justify-center ${
                        selectedForm.label_name ? 'bg-yellow-500/30' : 'bg-cyan-500/30'
                      }`}>
                        {selectedForm.label_name ? (
                          <Building2 className="w-7 h-7 text-yellow-400" />
                        ) : (
                          <User className="w-7 h-7 text-cyan-400" />
                        )}
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-white">{selectedForm.user_name || selectedForm.label_name}</h3>
                        <p className="text-sm text-gray-400">{selectedForm.user_email}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Codes Section */}
                <Card className="bg-white/5 border-white/10 overflow-hidden">
                  <button 
                    onClick={() => toggleSection('codes')}
                    className="w-full p-4 flex items-center justify-between text-left hover:bg-white/5 transition-colors"
                  >
                    <h4 className="font-semibold text-white flex items-center gap-2">
                      <Key className="w-5 h-5 text-purple-400" />
                      Codes & Identifiers
                    </h4>
                    {expandedSections.codes ? <ChevronUp className="w-5 h-5 text-gray-400" /> : <ChevronDown className="w-5 h-5 text-gray-400" />}
                  </button>
                  {expandedSections.codes && (
                    <CardContent className="pt-0 p-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="p-3 bg-purple-500/10 rounded-lg border border-purple-500/30">
                          <p className="text-xs text-gray-400 mb-1">Artist Code</p>
                          <p className="text-white font-mono font-bold">{selectedForm.artist_code || 'Not provided'}</p>
                        </div>
                        <div className="p-3 bg-blue-500/10 rounded-lg border border-blue-500/30">
                          <p className="text-xs text-gray-400 mb-1">KYC Code</p>
                          <p className="text-white font-mono font-bold">{selectedForm.kyc_code || 'Not provided'}</p>
                        </div>
                        <div className="p-3 bg-yellow-500/10 rounded-lg border border-yellow-500/30">
                          <p className="text-xs text-gray-400 mb-1">Label Code</p>
                          <p className="text-white font-mono font-bold">{selectedForm.label_code || 'Not provided'}</p>
                        </div>
                        <div className="p-3 bg-green-500/10 rounded-lg border border-green-500/30">
                          <p className="text-xs text-gray-400 mb-1">ISRC Code</p>
                          <p className="text-white font-mono font-bold">{selectedForm.isrc_code || 'Not provided'}</p>
                        </div>
                        <div className="p-3 bg-cyan-500/10 rounded-lg border border-cyan-500/30">
                          <p className="text-xs text-gray-400 mb-1">UPC Code</p>
                          <p className="text-white font-mono font-bold">{selectedForm.upc_code || 'Not provided'}</p>
                        </div>
                        <div className="p-3 bg-pink-500/10 rounded-lg border border-pink-500/30">
                          <p className="text-xs text-gray-400 mb-1">Distributor</p>
                          <p className="text-white font-bold">{selectedForm.distributor_name || 'Not provided'}</p>
                        </div>
                      </div>
                      
                      {/* Genre & Language */}
                      <div className="grid grid-cols-3 gap-4 mt-4">
                        <div>
                          <p className="text-xs text-gray-400 mb-1">Primary Genre</p>
                          <Badge className="bg-purple-500/20 text-purple-400">{selectedForm.primary_genre || 'N/A'}</Badge>
                        </div>
                        <div>
                          <p className="text-xs text-gray-400 mb-1">Secondary Genre</p>
                          <Badge className="bg-blue-500/20 text-blue-400">{selectedForm.secondary_genre || 'N/A'}</Badge>
                        </div>
                        <div>
                          <p className="text-xs text-gray-400 mb-1">Language</p>
                          <Badge className="bg-green-500/20 text-green-400">{selectedForm.language || 'N/A'}</Badge>
                        </div>
                      </div>
                    </CardContent>
                  )}
                </Card>

                {/* Social Links Section */}
                <Card className="bg-white/5 border-white/10 overflow-hidden">
                  <button 
                    onClick={() => toggleSection('social')}
                    className="w-full p-4 flex items-center justify-between text-left hover:bg-white/5 transition-colors"
                  >
                    <h4 className="font-semibold text-white flex items-center gap-2">
                      <Globe className="w-5 h-5 text-cyan-400" />
                      Social & Contact
                    </h4>
                    {expandedSections.social ? <ChevronUp className="w-5 h-5 text-gray-400" /> : <ChevronDown className="w-5 h-5 text-gray-400" />}
                  </button>
                  {expandedSections.social && (
                    <CardContent className="pt-0 p-4">
                      <div className="grid grid-cols-2 gap-3">
                        {selectedForm.website_url && (
                          <a href={selectedForm.website_url} target="_blank" rel="noopener noreferrer" className="p-3 bg-white/5 rounded-lg flex items-center gap-2 hover:bg-white/10 transition-colors">
                            <Globe className="w-4 h-4 text-gray-400" />
                            <span className="text-white text-sm truncate">{selectedForm.website_url}</span>
                            <ExternalLink className="w-3 h-3 text-gray-400 ml-auto" />
                          </a>
                        )}
                        {selectedForm.spotify_url && (
                          <a href={selectedForm.spotify_url} target="_blank" rel="noopener noreferrer" className="p-3 bg-green-500/10 rounded-lg flex items-center gap-2 hover:bg-green-500/20 transition-colors">
                            <Music className="w-4 h-4 text-green-400" />
                            <span className="text-white text-sm">Spotify</span>
                            <ExternalLink className="w-3 h-3 text-gray-400 ml-auto" />
                          </a>
                        )}
                        {selectedForm.youtube_url && (
                          <a href={selectedForm.youtube_url} target="_blank" rel="noopener noreferrer" className="p-3 bg-red-500/10 rounded-lg flex items-center gap-2 hover:bg-red-500/20 transition-colors">
                            <Music className="w-4 h-4 text-red-400" />
                            <span className="text-white text-sm">YouTube</span>
                            <ExternalLink className="w-3 h-3 text-gray-400 ml-auto" />
                          </a>
                        )}
                        {selectedForm.instagram_url && (
                          <a href={selectedForm.instagram_url} target="_blank" rel="noopener noreferrer" className="p-3 bg-pink-500/10 rounded-lg flex items-center gap-2 hover:bg-pink-500/20 transition-colors">
                            <Music className="w-4 h-4 text-pink-400" />
                            <span className="text-white text-sm">Instagram</span>
                            <ExternalLink className="w-3 h-3 text-gray-400 ml-auto" />
                          </a>
                        )}
                        {selectedForm.phone_number && (
                          <div className="p-3 bg-white/5 rounded-lg flex items-center gap-2">
                            <Phone className="w-4 h-4 text-gray-400" />
                            <span className="text-white text-sm">{selectedForm.phone_number}</span>
                          </div>
                        )}
                      </div>
                      {selectedForm.bio && (
                        <div className="mt-4">
                          <p className="text-xs text-gray-400 mb-2">Bio</p>
                          <p className="text-white text-sm bg-white/5 p-3 rounded-lg">{selectedForm.bio}</p>
                        </div>
                      )}
                    </CardContent>
                  )}
                </Card>

                {/* Banking Section */}
                <Card className="bg-white/5 border-white/10 overflow-hidden">
                  <button 
                    onClick={() => toggleSection('banking')}
                    className="w-full p-4 flex items-center justify-between text-left hover:bg-white/5 transition-colors"
                  >
                    <h4 className="font-semibold text-white flex items-center gap-2">
                      <CreditCard className="w-5 h-5 text-green-400" />
                      Banking & Tax Details
                    </h4>
                    {expandedSections.banking ? <ChevronUp className="w-5 h-5 text-gray-400" /> : <ChevronDown className="w-5 h-5 text-gray-400" />}
                  </button>
                  {expandedSections.banking && (
                    <CardContent className="pt-0 p-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-xs text-gray-400 mb-1">Bank Name</p>
                          <p className="text-white">{selectedForm.bank_name || 'Not provided'}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-400 mb-1">Account Holder</p>
                          <p className="text-white">{selectedForm.bank_account_name || 'Not provided'}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-400 mb-1">Account Number</p>
                          <p className="text-white font-mono">{selectedForm.bank_account_number || 'Not provided'}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-400 mb-1">IFSC Code</p>
                          <p className="text-white font-mono">{selectedForm.bank_ifsc || 'Not provided'}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-400 mb-1">UPI ID</p>
                          <p className="text-white">{selectedForm.upi_id || 'Not provided'}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-400 mb-1">PAN Number</p>
                          <p className="text-white font-mono">{selectedForm.pan_number || 'Not provided'}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-400 mb-1">GST Number</p>
                          <p className="text-white font-mono">{selectedForm.gst_number || 'Not provided'}</p>
                        </div>
                      </div>
                    </CardContent>
                  )}
                </Card>

                {/* Actions */}
                {(selectedForm.status === 'submitted' || selectedForm.status === 'under_review') && (
                  <div className="flex gap-3 pt-4">
                    <Button
                      onClick={() => handleApproveForm(selectedForm)}
                      disabled={processing === selectedForm._row_id}
                      className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
                    >
                      {processing === selectedForm._row_id ? <Loader className="w-4 h-4 animate-spin mr-2" /> : <Check className="w-4 h-4 mr-2" />}
                      Approve Form
                    </Button>
                    <Button
                      onClick={() => setShowRejectDialog(true)}
                      variant="destructive"
                      className="flex-1"
                    >
                      <X className="w-4 h-4 mr-2" />
                      Reject Form
                    </Button>
                  </div>
                )}
              </div>
            </ScrollArea>
          )}
        </DialogContent>
      </Dialog>

      {/* Reject Dialog */}
      <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <DialogContent className="bg-slate-900 border-white/10">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <XCircle className="w-5 h-5 text-red-400" />
              Reject Form
            </DialogTitle>
            <DialogDescription className="text-gray-400">
              Please provide a reason for rejection. This will be shared with the user.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <Textarea
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="Enter rejection reason..."
              className="bg-white/5 border-white/10 min-h-[120px]"
            />
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setShowRejectDialog(false)} className="flex-1 border-white/20">
                Cancel
              </Button>
              <Button
                onClick={handleRejectForm}
                disabled={!rejectionReason || processing !== null}
                variant="destructive"
                className="flex-1"
              >
                {processing !== null ? <Loader className="w-4 h-4 animate-spin mr-2" /> : <X className="w-4 h-4 mr-2" />}
                Reject Form
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
