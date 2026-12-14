// @ts-nocheck
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { 
  FileSignature, Send, Check, X, Clock, Search, User, Building2, Eye, 
  AlertCircle, CheckCircle, XCircle, Loader, Mail, Phone, Globe, Music,
  Sparkles, FileText, Key, CreditCard, RefreshCw, Star, Fingerprint,
  Award, Copy, ExternalLink, ChevronDown, ChevronUp, Plus, Edit, Trash2,
  Palette, Shield, DollarSign, Megaphone, Gift, Crown, Zap, Target,
  BookOpen, Briefcase, Headphones, Heart, Camera, Film, Youtube, Instagram,
  Twitter, Facebook, Linkedin, MessageSquare, BellRing, Settings
} from 'lucide-react';
import db from '@/lib/shared/kliv-database.js';
import { useToast } from '@/hooks/use-toast';

interface FormTemplate {
  _row_id?: number;
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  fields: FormField[];
  is_active: number;
  category: string;
  _created_at?: number;
}

interface FormField {
  id: string;
  label: string;
  type: 'text' | 'textarea' | 'select' | 'number' | 'email' | 'phone' | 'url' | 'date' | 'file' | 'checkbox';
  required: boolean;
  placeholder?: string;
  options?: string[];
}

interface UserProfile {
  _row_id: number;
  user_id: string;
  display_name?: string;
  label_name?: string;
  account_type?: string;
  email?: string;
  phone?: string;
}

interface SentForm {
  _row_id: number;
  user_id: string;
  user_name?: string;
  user_email?: string;
  form_template_id: string;
  form_name: string;
  status: string;
  sent_at?: number;
  filled_at?: number;
  form_data?: string;
  admin_notes?: string;
  rejection_reason?: string;
  _created_at?: number;
}

const iconMap: Record<string, React.ElementType> = {
  FileSignature, User, Building2, Music, Award, CreditCard, Shield, DollarSign,
  Megaphone, Gift, Crown, Zap, Target, BookOpen, Briefcase, Headphones, Heart,
  Camera, Film, Youtube, Instagram, Twitter, Facebook, Linkedin, MessageSquare, 
  BellRing, Settings, Globe, Star, Key, Fingerprint, Mail, Phone
};

const defaultFormTemplates: Omit<FormTemplate, '_row_id'>[] = [
  {
    id: 'artist_profile',
    name: 'Artist Profile Form',
    description: 'Complete artist profile including bio, social links, and contact details',
    icon: 'User',
    color: 'from-purple-500 to-pink-500',
    category: 'profile',
    is_active: 1,
    fields: [
      { id: 'stage_name', label: 'Stage Name', type: 'text', required: true, placeholder: 'Your artist/stage name' },
      { id: 'real_name', label: 'Real Name', type: 'text', required: true, placeholder: 'Legal full name' },
      { id: 'bio', label: 'Artist Bio', type: 'textarea', required: true, placeholder: 'Tell us about yourself...' },
      { id: 'genre', label: 'Primary Genre', type: 'select', required: true, options: ['Pop', 'Hip-Hop', 'Rock', 'Electronic', 'Classical', 'Jazz', 'R&B', 'Country', 'Folk', 'Indian Classical', 'Bollywood', 'Punjabi', 'Other'] },
      { id: 'spotify_url', label: 'Spotify Profile', type: 'url', required: false, placeholder: 'https://open.spotify.com/artist/...' },
      { id: 'instagram_url', label: 'Instagram', type: 'url', required: false, placeholder: 'https://instagram.com/...' },
      { id: 'youtube_url', label: 'YouTube Channel', type: 'url', required: false, placeholder: 'https://youtube.com/...' }
    ]
  },
  {
    id: 'label_registration',
    name: 'Label Registration Form',
    description: 'Complete label setup with business details and agreements',
    icon: 'Building2',
    color: 'from-yellow-500 to-orange-500',
    category: 'business',
    is_active: 1,
    fields: [
      { id: 'label_name', label: 'Label Name', type: 'text', required: true, placeholder: 'Official label name' },
      { id: 'label_type', label: 'Label Type', type: 'select', required: true, options: ['Independent', 'Major', 'Sub-label', 'Distributor'] },
      { id: 'registration_number', label: 'Business Registration No.', type: 'text', required: false, placeholder: 'GST/Company Registration' },
      { id: 'founded_year', label: 'Year Founded', type: 'number', required: true, placeholder: '2020' },
      { id: 'catalog_size', label: 'Estimated Catalog Size', type: 'select', required: true, options: ['1-50 tracks', '51-200 tracks', '201-500 tracks', '500+ tracks'] },
      { id: 'artist_count', label: 'Number of Artists', type: 'number', required: true, placeholder: '10' },
      { id: 'website', label: 'Label Website', type: 'url', required: false, placeholder: 'https://...' }
    ]
  },
  {
    id: 'payment_setup',
    name: 'Payment & Banking Form',
    description: 'Bank account and payment method setup for royalty payouts',
    icon: 'CreditCard',
    color: 'from-green-500 to-emerald-500',
    category: 'payment',
    is_active: 1,
    fields: [
      { id: 'bank_name', label: 'Bank Name', type: 'text', required: true, placeholder: 'Your bank name' },
      { id: 'account_holder', label: 'Account Holder Name', type: 'text', required: true, placeholder: 'Name as per bank records' },
      { id: 'account_number', label: 'Account Number', type: 'text', required: true, placeholder: 'Bank account number' },
      { id: 'ifsc_code', label: 'IFSC Code', type: 'text', required: true, placeholder: 'Bank IFSC code' },
      { id: 'upi_id', label: 'UPI ID', type: 'text', required: false, placeholder: 'yourname@upi' },
      { id: 'pan_number', label: 'PAN Number', type: 'text', required: true, placeholder: 'ABCDE1234F' },
      { id: 'gst_number', label: 'GST Number (if applicable)', type: 'text', required: false, placeholder: 'GST registration number' }
    ]
  },
  {
    id: 'distribution_agreement',
    name: 'Distribution Agreement Form',
    description: 'Terms and conditions for music distribution',
    icon: 'FileSignature',
    color: 'from-blue-500 to-cyan-500',
    category: 'legal',
    is_active: 1,
    fields: [
      { id: 'artist_name', label: 'Artist/Label Name', type: 'text', required: true },
      { id: 'agreement_type', label: 'Agreement Type', type: 'select', required: true, options: ['Standard Distribution', 'Exclusive Distribution', 'Non-Exclusive', 'Label Deal', 'Licensing Only'] },
      { id: 'term_duration', label: 'Term Duration', type: 'select', required: true, options: ['1 Year', '2 Years', '3 Years', '5 Years', 'Perpetual'] },
      { id: 'territory', label: 'Territory', type: 'select', required: true, options: ['Worldwide', 'India Only', 'Asia Pacific', 'North America', 'Europe', 'Custom'] },
      { id: 'royalty_split', label: 'Royalty Split (%)', type: 'number', required: true, placeholder: '80' },
      { id: 'advance_requested', label: 'Advance Requested', type: 'checkbox', required: false },
      { id: 'additional_terms', label: 'Additional Terms/Notes', type: 'textarea', required: false }
    ]
  },
  {
    id: 'kyc_verification',
    name: 'KYC Verification Form',
    description: 'Identity verification for compliance',
    icon: 'Shield',
    color: 'from-red-500 to-rose-500',
    category: 'verification',
    is_active: 1,
    fields: [
      { id: 'full_name', label: 'Full Legal Name', type: 'text', required: true },
      { id: 'dob', label: 'Date of Birth', type: 'date', required: true },
      { id: 'id_type', label: 'ID Document Type', type: 'select', required: true, options: ['Aadhaar Card', 'PAN Card', 'Passport', 'Voter ID', 'Driving License'] },
      { id: 'id_number', label: 'ID Number', type: 'text', required: true, placeholder: 'Document number' },
      { id: 'address', label: 'Current Address', type: 'textarea', required: true },
      { id: 'city', label: 'City', type: 'text', required: true },
      { id: 'state', label: 'State', type: 'text', required: true },
      { id: 'pincode', label: 'PIN Code', type: 'text', required: true },
      { id: 'id_document', label: 'Upload ID Document', type: 'file', required: true }
    ]
  },
  {
    id: 'promotion_request',
    name: 'Promotion Request Form',
    description: 'Request promotional services and marketing support',
    icon: 'Megaphone',
    color: 'from-pink-500 to-purple-500',
    category: 'marketing',
    is_active: 1,
    fields: [
      { id: 'release_title', label: 'Release Title', type: 'text', required: true },
      { id: 'release_date', label: 'Release Date', type: 'date', required: true },
      { id: 'promo_type', label: 'Promotion Type', type: 'select', required: true, options: ['Playlist Pitching', 'Social Media Campaign', 'PR & Press', 'Radio Promotion', 'Full Campaign'] },
      { id: 'budget', label: 'Budget Range', type: 'select', required: true, options: ['Under ₹10,000', '₹10,000 - ₹50,000', '₹50,000 - ₹1,00,000', 'Above ₹1,00,000'] },
      { id: 'target_audience', label: 'Target Audience', type: 'textarea', required: true, placeholder: 'Describe your target audience...' },
      { id: 'goals', label: 'Campaign Goals', type: 'textarea', required: true, placeholder: 'What do you want to achieve?' }
    ]
  },
  {
    id: 'sync_licensing',
    name: 'Sync Licensing Form',
    description: 'License your music for films, ads, and TV',
    icon: 'Film',
    color: 'from-indigo-500 to-purple-500',
    category: 'licensing',
    is_active: 1,
    fields: [
      { id: 'track_title', label: 'Track Title', type: 'text', required: true },
      { id: 'license_type', label: 'License Type', type: 'select', required: true, options: ['Film/Movie', 'TV Show', 'Advertisement', 'Video Game', 'Social Media', 'Corporate/Brand'] },
      { id: 'exclusive', label: 'Exclusive License', type: 'checkbox', required: false },
      { id: 'territory', label: 'Territory', type: 'select', required: true, options: ['Worldwide', 'India', 'Asia', 'North America', 'Europe'] },
      { id: 'duration', label: 'License Duration', type: 'select', required: true, options: ['1 Year', '3 Years', '5 Years', 'Perpetual', 'Custom'] },
      { id: 'min_fee', label: 'Minimum Sync Fee (₹)', type: 'number', required: true, placeholder: '50000' }
    ]
  },
  {
    id: 'collaboration_request',
    name: 'Collaboration Request Form',
    description: 'Find and connect with other artists for collaborations',
    icon: 'Heart',
    color: 'from-rose-500 to-pink-500',
    category: 'networking',
    is_active: 1,
    fields: [
      { id: 'artist_name', label: 'Your Artist Name', type: 'text', required: true },
      { id: 'collab_type', label: 'Collaboration Type', type: 'select', required: true, options: ['Feature', 'Production', 'Songwriting', 'Remix', 'Full Collaboration'] },
      { id: 'genre_preference', label: 'Preferred Genre', type: 'select', required: true, options: ['Pop', 'Hip-Hop', 'Electronic', 'R&B', 'Rock', 'Any Genre'] },
      { id: 'description', label: 'Project Description', type: 'textarea', required: true, placeholder: 'Describe your collaboration idea...' },
      { id: 'budget', label: 'Budget for Collaboration', type: 'select', required: false, options: ['No Budget', 'Up to ₹25,000', '₹25,000-₹1,00,000', 'Above ₹1,00,000'] },
      { id: 'demo_link', label: 'Demo/Reference Link', type: 'url', required: false }
    ]
  }
];

interface AdminFormsEnhancedProps {
  users: UserProfile[];
  onRefresh: () => void;
}

export default function AdminFormsEnhanced({ users, onRefresh }: AdminFormsEnhancedProps) {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('send');
  const [formTemplates, setFormTemplates] = useState<FormTemplate[]>([]);
  const [sentForms, setSentForms] = useState<SentForm[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  
  // Dialogs
  const [showSendFormDialog, setShowSendFormDialog] = useState(false);
  const [showViewFormDialog, setShowViewFormDialog] = useState(false);
  const [showCreateTemplateDialog, setShowCreateTemplateDialog] = useState(false);
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  
  // Selected items
  const [selectedTemplate, setSelectedTemplate] = useState<FormTemplate | null>(null);
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const [selectedForm, setSelectedForm] = useState<SentForm | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [adminNotes, setAdminNotes] = useState('');
  
  // New template fields
  const [newTemplateName, setNewTemplateName] = useState('');
  const [newTemplateDesc, setNewTemplateDesc] = useState('');
  const [newTemplateIcon, setNewTemplateIcon] = useState('FileSignature');
  const [newTemplateColor, setNewTemplateColor] = useState('from-purple-500 to-pink-500');
  const [newTemplateCategory, setNewTemplateCategory] = useState('general');
  const [newTemplateFields, setNewTemplateFields] = useState<FormField[]>([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [templatesData, formsData] = await Promise.all([
        db.query('form_templates', { order: '_created_at.desc' }),
        db.query('sent_forms', { order: '_created_at.desc' })
      ]);
      
      // Use default templates if none exist
      if (!templatesData || templatesData.length === 0) {
        setFormTemplates(defaultFormTemplates as FormTemplate[]);
      } else {
        setFormTemplates(templatesData);
      }
      
      setSentForms(formsData || []);
    } catch (error) {
      console.error('Error fetching forms data:', error);
      setFormTemplates(defaultFormTemplates as FormTemplate[]);
    } finally {
      setLoading(false);
    }
  };

  const handleSendForm = async () => {
    if (!selectedTemplate || !selectedUser) return;
    
    setProcessing(selectedUser._row_id);
    try {
      await db.insert('sent_forms', {
        user_id: selectedUser.user_id,
        user_name: selectedUser.display_name || selectedUser.label_name,
        user_email: selectedUser.email,
        form_template_id: selectedTemplate.id,
        form_name: selectedTemplate.name,
        status: 'pending',
        sent_at: Math.floor(Date.now() / 1000),
        admin_notes: adminNotes
      });

      // Send notification
      await db.insert('admin_notifications', {
        user_id: selectedUser.user_id,
        title: `📝 ${selectedTemplate.name} Required`,
        message: `Admin has sent you "${selectedTemplate.name}". Please fill it out to proceed.`,
        type: 'form_required',
        priority: 'high'
      });

      toast({
        title: '✅ Form Sent Successfully!',
        description: `${selectedTemplate.name} has been sent to ${selectedUser.display_name || selectedUser.label_name}`
      });

      fetchData();
      setShowSendFormDialog(false);
      setSelectedTemplate(null);
      setSelectedUser(null);
      setAdminNotes('');
    } catch (error) {
      console.error('Error sending form:', error);
      toast({ title: 'Error sending form', variant: 'destructive' });
    } finally {
      setProcessing(null);
    }
  };

  const handleApproveForm = async (form: SentForm) => {
    setProcessing(form._row_id);
    try {
      await db.update('sent_forms', { _row_id: `eq.${form._row_id}` }, {
        status: 'approved',
        approved_at: Math.floor(Date.now() / 1000)
      });

      await db.insert('admin_notifications', {
        user_id: form.user_id,
        title: '🎉 Form Approved!',
        message: `Your "${form.form_name}" has been approved.`,
        type: 'success',
        priority: 'normal'
      });

      toast({ title: '✅ Form Approved!' });
      fetchData();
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
      await db.update('sent_forms', { _row_id: `eq.${selectedForm._row_id}` }, {
        status: 'rejected',
        rejection_reason: rejectionReason
      });

      await db.insert('admin_notifications', {
        user_id: selectedForm.user_id,
        title: '❌ Form Rejected',
        message: `Your "${selectedForm.form_name}" was rejected. Reason: ${rejectionReason}`,
        type: 'alert',
        priority: 'high'
      });

      toast({ title: 'Form Rejected', variant: 'destructive' });
      setShowRejectDialog(false);
      setShowViewFormDialog(false);
      setRejectionReason('');
      fetchData();
    } catch (error) {
      toast({ title: 'Error', variant: 'destructive' });
    } finally {
      setProcessing(null);
    }
  };

  const getStatusBadge = (status: string) => {
    const config: Record<string, { color: string; icon: React.ElementType; label: string }> = {
      pending: { color: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30 animate-pulse', icon: Clock, label: 'Pending' },
      submitted: { color: 'bg-blue-500/20 text-blue-400 border-blue-500/30', icon: FileText, label: 'Submitted' },
      under_review: { color: 'bg-purple-500/20 text-purple-400 border-purple-500/30', icon: Eye, label: 'Under Review' },
      approved: { color: 'bg-green-500/20 text-green-400 border-green-500/30', icon: CheckCircle, label: 'Approved' },
      rejected: { color: 'bg-red-500/20 text-red-400 border-red-500/30', icon: XCircle, label: 'Rejected' }
    };
    const cfg = config[status] || config.pending;
    const Icon = cfg.icon;
    return (
      <Badge className={`${cfg.color} flex items-center gap-1`}>
        <Icon className="w-3 h-3" />
        {cfg.label}
      </Badge>
    );
  };

  const getCategoryBadge = (category: string) => {
    const colors: Record<string, string> = {
      profile: 'bg-purple-500/20 text-purple-400',
      business: 'bg-yellow-500/20 text-yellow-400',
      payment: 'bg-green-500/20 text-green-400',
      legal: 'bg-blue-500/20 text-blue-400',
      verification: 'bg-red-500/20 text-red-400',
      marketing: 'bg-pink-500/20 text-pink-400',
      licensing: 'bg-indigo-500/20 text-indigo-400',
      networking: 'bg-rose-500/20 text-rose-400',
      general: 'bg-gray-500/20 text-gray-400'
    };
    return (
      <Badge className={`${colors[category] || colors.general} capitalize`}>
        {category}
      </Badge>
    );
  };

  const formatDate = (timestamp?: number) => {
    if (!timestamp) return 'N/A';
    return new Date(timestamp * 1000).toLocaleDateString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  };

  const filteredForms = sentForms.filter(form => {
    const matchSearch = (form.user_name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (form.form_name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (form.user_email || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchStatus = statusFilter === 'all' || form.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const filteredTemplates = formTemplates.filter(template => {
    const matchCategory = categoryFilter === 'all' || template.category === categoryFilter;
    const matchSearch = template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      template.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCategory && matchSearch;
  });

  const stats = {
    total: sentForms.length,
    pending: sentForms.filter(f => f.status === 'pending').length,
    submitted: sentForms.filter(f => f.status === 'submitted').length,
    approved: sentForms.filter(f => f.status === 'approved').length,
    rejected: sentForms.filter(f => f.status === 'rejected').length,
    templates: formTemplates.length
  };

  const categories = ['all', 'profile', 'business', 'payment', 'legal', 'verification', 'marketing', 'licensing', 'networking'];

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-500 via-purple-500 to-fuchsia-500 flex items-center justify-center shadow-lg shadow-purple-500/30 animate-pulse">
              <FileSignature className="w-6 h-6 text-white" />
            </div>
            Enhanced Forms Manager
          </h2>
          <p className="text-gray-400 mt-1 text-sm">Send, manage, and track forms for artists and labels</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button onClick={fetchData} variant="outline" className="border-white/20 hover:border-purple-500/50">
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
          <Button 
            onClick={() => setShowSendFormDialog(true)} 
            className="bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600 hover:from-violet-700 hover:via-purple-700 hover:to-fuchsia-700 shadow-lg shadow-purple-500/30"
          >
            <Send className="w-4 h-4 mr-2" />
            Send Form
          </Button>
          <Button
            onClick={() => setActiveTab('manage')}
            variant="outline"
            className="border-blue-500/30 text-blue-400 hover:bg-blue-500/10"
          >
            <Eye className="w-4 h-4 mr-2" />
            View Submitted
            {stats.submitted > 0 && (
              <span className="ml-2 px-2 py-0.5 bg-blue-500 text-white text-xs rounded-full">{stats.submitted}</span>
            )}
          </Button>
        </div>
      </div>

      {/* Quick Action Alert for Submitted Forms */}
      {stats.submitted > 0 && (
        <div className="p-4 bg-gradient-to-r from-blue-500/10 via-cyan-500/10 to-blue-500/10 rounded-xl border border-blue-500/30 animate-pulse">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center">
                <BellRing className="w-5 h-5 text-blue-400" />
              </div>
              <div>
                <h3 className="text-white font-semibold">{stats.submitted} Form(s) Awaiting Review</h3>
                <p className="text-gray-400 text-sm">Artists have submitted forms that need your approval</p>
              </div>
            </div>
            <Button
              onClick={() => setActiveTab('manage')}
              className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700"
            >
              <Eye className="w-4 h-4 mr-2" />
              Review Now
            </Button>
          </div>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <Card className="bg-gradient-to-br from-violet-500/20 to-purple-500/20 border-violet-500/30 hover:scale-105 transition-all cursor-pointer group">
          <CardContent className="p-4 text-center">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center mx-auto mb-2 group-hover:scale-110 transition-transform">
              <FileSignature className="w-5 h-5 text-white" />
            </div>
            <p className="text-2xl font-bold text-white">{stats.total}</p>
            <p className="text-xs text-gray-400">Total Forms</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-yellow-500/20 to-orange-500/20 border-yellow-500/30 hover:scale-105 transition-all cursor-pointer group" onClick={() => setStatusFilter('pending')}>
          <CardContent className="p-4 text-center">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-yellow-500 to-orange-600 flex items-center justify-center mx-auto mb-2 group-hover:scale-110 transition-transform animate-pulse">
              <Clock className="w-5 h-5 text-white" />
            </div>
            <p className="text-2xl font-bold text-white">{stats.pending}</p>
            <p className="text-xs text-gray-400">Pending</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border-blue-500/30 hover:scale-105 transition-all cursor-pointer group" onClick={() => setStatusFilter('submitted')}>
          <CardContent className="p-4 text-center">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center mx-auto mb-2 group-hover:scale-110 transition-transform">
              <FileText className="w-5 h-5 text-white" />
            </div>
            <p className="text-2xl font-bold text-white">{stats.submitted}</p>
            <p className="text-xs text-gray-400">Submitted</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 border-green-500/30 hover:scale-105 transition-all cursor-pointer group" onClick={() => setStatusFilter('approved')}>
          <CardContent className="p-4 text-center">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center mx-auto mb-2 group-hover:scale-110 transition-transform">
              <CheckCircle className="w-5 h-5 text-white" />
            </div>
            <p className="text-2xl font-bold text-white">{stats.approved}</p>
            <p className="text-xs text-gray-400">Approved</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-red-500/20 to-rose-500/20 border-red-500/30 hover:scale-105 transition-all cursor-pointer group" onClick={() => setStatusFilter('rejected')}>
          <CardContent className="p-4 text-center">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-500 to-rose-600 flex items-center justify-center mx-auto mb-2 group-hover:scale-110 transition-transform">
              <XCircle className="w-5 h-5 text-white" />
            </div>
            <p className="text-2xl font-bold text-white">{stats.rejected}</p>
            <p className="text-xs text-gray-400">Rejected</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-fuchsia-500/20 to-pink-500/20 border-fuchsia-500/30 hover:scale-105 transition-all cursor-pointer group">
          <CardContent className="p-4 text-center">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-fuchsia-500 to-pink-600 flex items-center justify-center mx-auto mb-2 group-hover:scale-110 transition-transform">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <p className="text-2xl font-bold text-white">{stats.templates}</p>
            <p className="text-xs text-gray-400">Templates</p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="bg-white/5 border border-white/10 p-1 grid grid-cols-3 w-full max-w-md">
          <TabsTrigger value="send" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-600 data-[state=active]:to-pink-600">
            <Send className="w-4 h-4 mr-2" />
            Send Forms
          </TabsTrigger>
          <TabsTrigger value="manage" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-cyan-600">
            <FileText className="w-4 h-4 mr-2" />
            Manage
          </TabsTrigger>
          <TabsTrigger value="templates" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-green-600 data-[state=active]:to-emerald-600">
            <Sparkles className="w-4 h-4 mr-2" />
            Templates
          </TabsTrigger>
        </TabsList>

        {/* Send Forms Tab */}
        <TabsContent value="send" className="mt-6">
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Form Templates */}
            <div className="lg:col-span-2 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-white">Available Form Templates</h3>
                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                  <SelectTrigger className="w-40 bg-white/5 border-white/10">
                    <SelectValue placeholder="Category" />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-900 border-white/10">
                    {categories.map(cat => (
                      <SelectItem key={cat} value={cat} className="capitalize">
                        {cat === 'all' ? '📋 All Categories' : cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="grid sm:grid-cols-2 gap-4">
                {filteredTemplates.map((template, index) => {
                  const IconComponent = iconMap[template.icon] || FileSignature;
                  return (
                    <Card 
                      key={template.id} 
                      className={`glass-morphism border-white/10 hover:border-purple-500/50 transition-all cursor-pointer group animate-slideIn overflow-hidden ${
                        selectedTemplate?.id === template.id ? 'ring-2 ring-purple-500' : ''
                      }`}
                      style={{ animationDelay: `${index * 50}ms` }}
                      onClick={() => setSelectedTemplate(template)}
                    >
                      <div className={`h-1 bg-gradient-to-r ${template.color}`} />
                      <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                          <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${template.color} flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform shadow-lg`}>
                            <IconComponent className="w-6 h-6 text-white" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <h4 className="font-semibold text-white text-sm truncate">{template.name}</h4>
                              {selectedTemplate?.id === template.id && (
                                <CheckCircle className="w-4 h-4 text-green-400 flex-shrink-0" />
                              )}
                            </div>
                            <p className="text-xs text-gray-400 line-clamp-2 mb-2">{template.description}</p>
                            <div className="flex items-center gap-2">
                              {getCategoryBadge(template.category)}
                              <Badge variant="outline" className="border-white/20 text-gray-400 text-xs">
                                {template.fields?.length || 0} fields
                              </Badge>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>

            {/* User Selection */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-white">Select User</h3>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  placeholder="Search users..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 bg-white/5 border-white/10"
                />
              </div>
              
              <ScrollArea className="h-[400px] pr-2">
                <div className="space-y-2">
                  {users.filter(u => 
                    (u.display_name || u.label_name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                    (u.email || '').toLowerCase().includes(searchQuery.toLowerCase())
                  ).map((user) => (
                    <div
                      key={user._row_id}
                      className={`p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-all cursor-pointer border ${
                        selectedUser?.user_id === user.user_id ? 'border-purple-500 bg-purple-500/10' : 'border-transparent'
                      }`}
                      onClick={() => setSelectedUser(user)}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          user.account_type === 'label' ? 'bg-yellow-500/30' : 'bg-purple-500/30'
                        }`}>
                          {user.account_type === 'label' ? (
                            <Building2 className="w-5 h-5 text-yellow-400" />
                          ) : (
                            <User className="w-5 h-5 text-purple-400" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-white font-medium text-sm truncate">
                            {user.display_name || user.label_name || 'Unknown'}
                          </p>
                          <p className="text-xs text-gray-400 truncate">{user.email}</p>
                        </div>
                        {selectedUser?.user_id === user.user_id && (
                          <CheckCircle className="w-5 h-5 text-purple-400" />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>

              {/* Send Button */}
              <Button
                onClick={handleSendForm}
                disabled={!selectedTemplate || !selectedUser || processing !== null}
                className="w-full bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600 hover:from-violet-700 hover:via-purple-700 hover:to-fuchsia-700 shadow-lg shadow-purple-500/30 disabled:opacity-50"
              >
                {processing !== null ? (
                  <Loader className="w-4 h-4 animate-spin mr-2" />
                ) : (
                  <Send className="w-4 h-4 mr-2" />
                )}
                Send Selected Form
              </Button>
            </div>
          </div>
        </TabsContent>

        {/* Manage Forms Tab */}
        <TabsContent value="manage" className="mt-6">
          {/* Search and Filter */}
          <Card className="glass-morphism border-white/10 mb-6">
            <CardContent className="p-4">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <Input
                    placeholder="Search by name or form type..."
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
                    <SelectItem value="pending">⏳ Pending</SelectItem>
                    <SelectItem value="submitted">📝 Submitted</SelectItem>
                    <SelectItem value="approved">✅ Approved</SelectItem>
                    <SelectItem value="rejected">❌ Rejected</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Forms List */}
          <div className="space-y-3">
            {loading ? (
              <Card className="glass-morphism">
                <CardContent className="p-12 text-center">
                  <Loader className="w-10 h-10 text-purple-400 mx-auto animate-spin" />
                  <p className="text-gray-400 mt-4">Loading forms...</p>
                </CardContent>
              </Card>
            ) : filteredForms.length === 0 ? (
              <Card className="glass-morphism">
                <CardContent className="p-12 text-center">
                  <FileSignature className="w-16 h-16 text-gray-500 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-white mb-2">No Forms Found</h3>
                  <p className="text-gray-400 mb-6">Send a form to get started</p>
                </CardContent>
              </Card>
            ) : (
              filteredForms.map((form, index) => (
                <Card 
                  key={form._row_id} 
                  className={`glass-morphism border-white/10 hover:border-purple-500/50 transition-all animate-slideIn overflow-hidden ${
                    form.status === 'submitted' ? 'ring-2 ring-blue-500/30' : ''
                  }`}
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div className={`h-1 ${
                    form.status === 'approved' ? 'bg-gradient-to-r from-green-500 to-emerald-500' :
                    form.status === 'rejected' ? 'bg-gradient-to-r from-red-500 to-rose-500' :
                    form.status === 'submitted' ? 'bg-gradient-to-r from-blue-500 to-cyan-500 animate-pulse' :
                    'bg-gradient-to-r from-yellow-500 to-orange-500'
                  }`} />
                  <CardContent className="p-4">
                    <div className="flex flex-col md:flex-row gap-4">
                      <div className="flex items-start gap-4 flex-1">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500/30 to-pink-500/30 flex items-center justify-center">
                          <FileSignature className="w-6 h-6 text-purple-400" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap mb-2">
                            <h3 className="font-bold text-white">{form.form_name}</h3>
                            {getStatusBadge(form.status)}
                          </div>
                          <div className="flex items-center gap-4 text-sm text-gray-400 flex-wrap">
                            <span className="flex items-center gap-1">
                              <User className="w-3 h-3" />
                              {form.user_name || 'Unknown'}
                            </span>
                            <span className="flex items-center gap-1">
                              <Mail className="w-3 h-3" />
                              {form.user_email || 'N/A'}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              Sent: {formatDate(form.sent_at)}
                            </span>
                          </div>
                          {form.rejection_reason && (
                            <div className="mt-2 p-2 bg-red-500/10 rounded-lg border border-red-500/30">
                              <p className="text-sm text-red-400 flex items-start gap-2">
                                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                                {form.rejection_reason}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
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
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        {/* Templates Tab */}
        <TabsContent value="templates" className="mt-6">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {formTemplates.map((template, index) => {
              const IconComponent = iconMap[template.icon] || FileSignature;
              return (
                <Card 
                  key={template.id} 
                  className="glass-morphism border-white/10 hover:border-purple-500/50 transition-all group animate-slideIn overflow-hidden"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div className={`h-2 bg-gradient-to-r ${template.color}`} />
                  <CardContent className="p-5">
                    <div className="flex items-start gap-4">
                      <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${template.color} flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform shadow-lg`}>
                        <IconComponent className="w-7 h-7 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-white mb-1">{template.name}</h4>
                        <p className="text-sm text-gray-400 line-clamp-2 mb-3">{template.description}</p>
                        <div className="flex items-center gap-2 flex-wrap">
                          {getCategoryBadge(template.category)}
                          <Badge variant="outline" className="border-white/20 text-gray-400">
                            {template.fields?.length || 0} fields
                          </Badge>
                          {template.is_active ? (
                            <Badge className="bg-green-500/20 text-green-400 border-green-500/30">Active</Badge>
                          ) : (
                            <Badge className="bg-gray-500/20 text-gray-400 border-gray-500/30">Inactive</Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>
      </Tabs>

      {/* View Form Dialog */}
      <Dialog open={showViewFormDialog} onOpenChange={setShowViewFormDialog}>
        <DialogContent className="bg-slate-900 border-white/10 max-w-2xl max-h-[90vh] overflow-hidden">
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
            <ScrollArea className="max-h-[60vh] pr-4">
              <div className="space-y-4 mt-4">
                <Card className="bg-white/5 border-white/10">
                  <CardContent className="p-4">
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs text-gray-400 mb-1">User Name</p>
                        <p className="text-white font-medium">{selectedForm.user_name}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-400 mb-1">Email</p>
                        <p className="text-white font-medium">{selectedForm.user_email}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-400 mb-1">Form Type</p>
                        <p className="text-white font-medium">{selectedForm.form_name}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-400 mb-1">Sent At</p>
                        <p className="text-white font-medium">{formatDate(selectedForm.sent_at)}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {selectedForm.form_data && (
                  <Card className="bg-white/5 border-white/10">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-white text-sm">Submitted Data</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <pre className="text-xs text-gray-300 whitespace-pre-wrap bg-black/20 p-3 rounded-lg">
                        {JSON.stringify(JSON.parse(selectedForm.form_data), null, 2)}
                      </pre>
                    </CardContent>
                  </Card>
                )}

                {(selectedForm.status === 'submitted' || selectedForm.status === 'pending') && (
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
