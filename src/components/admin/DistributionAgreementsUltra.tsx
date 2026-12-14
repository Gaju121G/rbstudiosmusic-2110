// @ts-nocheck
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  FileSignature, Search, Eye, Check, X, Clock, Edit2, Download, 
  FileText, User, Building2, Calendar, Globe, Percent, Loader,
  CheckCircle, XCircle, AlertCircle, RefreshCw, Send, Printer,
  Sparkles, Crown, Shield, FileCheck, Award, Star, Zap
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import db from '@/lib/shared/kliv-database.js';
import functions from '@/lib/shared/kliv-functions.js';

interface Agreement {
  _row_id: number;
  user_id: string;
  user_name?: string;
  user_email?: string;
  account_type?: string;
  agreement_type?: string;
  royalty_percentage?: number;
  territory?: string;
  duration_years?: number;
  content_types?: string;
  platforms?: string;
  agreement_text?: string;
  signed_at?: number;
  signature_data?: string;
  status?: string;
  admin_notes?: string;
  rejection_reason?: string;
  reviewed_by?: string;
  reviewed_at?: number;
  modified_at?: number;
  modified_by?: string;
  version?: number;
  _created_at?: number;
}

interface UserProfile {
  _row_id: number;
  user_id: string;
  display_name?: string;
  label_name?: string;
  email?: string;
  account_type?: string;
  kyc_status?: string;
  blue_tick_verified?: boolean;
}

const defaultAgreementText = `DISTRIBUTION AGREEMENT

This Distribution Agreement ("Agreement") is entered into between:

DISTRIBUTOR: Royal Banjara Studio
("Distributor")

AND

ARTIST/LABEL: [ARTIST_NAME]
("Content Owner")

1. GRANT OF RIGHTS
The Content Owner grants the Distributor the exclusive right to distribute, monetize, and sublicense the Content Owner's musical works and related content to digital platforms worldwide.

2. TERRITORY
This Agreement covers [TERRITORY] distribution rights.

3. TERM
This Agreement shall remain in effect for [DURATION_YEARS] year(s) from the date of signing, unless terminated earlier.

4. ROYALTY SPLIT
The Content Owner shall receive [ROYALTY_PERCENTAGE]% of all net revenues generated from the distribution of their content.

5. CONTENT TYPES
This Agreement covers the following content types: [CONTENT_TYPES]

6. PLATFORMS
The Distributor may distribute content to [PLATFORMS] platforms.

7. PAYMENT TERMS
Royalties will be calculated monthly and paid within 45 days of the end of each calendar month.

8. TERMINATION
Either party may terminate this Agreement with 30 days written notice.

9. REPRESENTATIONS
The Content Owner represents that they own or have the necessary rights to all content submitted for distribution.

10. INDEMNIFICATION
The Content Owner agrees to indemnify and hold harmless the Distributor against any claims arising from the content.

By signing below, both parties agree to the terms and conditions of this Agreement.

Signature: _______________________
Date: _______________________
`;

const DistributionAgreementsUltra = () => {
  const { toast } = useToast();
  const [agreements, setAgreements] = useState<Agreement[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [activeTab, setActiveTab] = useState('all');
  
  // Dialog states
  const [showViewDialog, setShowViewDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [showAccountTypeDialog, setShowAccountTypeDialog] = useState(false);
  const [showPDFPreviewDialog, setShowPDFPreviewDialog] = useState(false);
  const [selectedAgreement, setSelectedAgreement] = useState<Agreement | null>(null);
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  
  // Form states
  const [editAgreementText, setEditAgreementText] = useState('');
  const [editRoyaltyPercentage, setEditRoyaltyPercentage] = useState('70');
  const [editTerritory, setEditTerritory] = useState('worldwide');
  const [editDuration, setEditDuration] = useState('1');
  const [editContentTypes, setEditContentTypes] = useState('audio');
  const [editPlatforms, setEditPlatforms] = useState('all');
  const [editAccountType, setEditAccountType] = useState('artist');
  const [adminNotes, setAdminNotes] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [pdfContent, setPdfContent] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [agreementsData, usersData] = await Promise.all([
        db.query('distribution_agreements', { order: '_created_at.desc' }),
        db.query('user_profiles', { order: '_created_at.desc' })
      ]);
      setAgreements(agreementsData || []);
      setUsers(usersData || []);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (agreement: Agreement) => {
    setProcessing(agreement._row_id);
    try {
      await db.update('distribution_agreements', 
        { _row_id: `eq.${agreement._row_id}` }, 
        { 
          status: 'approved', 
          reviewed_at: Math.floor(Date.now() / 1000),
          admin_notes: adminNotes || null
        }
      );
      
      try {
        await functions.post('insert-admin-notification', {
          user_id: agreement.user_id,
          title: '✅ Distribution Agreement Approved!',
          message: `Your distribution agreement has been approved. You can now start distributing your music.`,
          type: 'agreement_approved',
          priority: 'high'
        });
      } catch (notifError) {
        console.error('Failed to send notification:', notifError);
      }
      
      toast({ title: 'Agreement Approved!' });
      setShowViewDialog(false);
      setAdminNotes('');
      fetchData();
    } catch (error) {
      toast({ title: 'Error', variant: 'destructive' });
    } finally {
      setProcessing(null);
    }
  };

  const handleReject = async () => {
    if (!selectedAgreement || !rejectionReason) return;
    setProcessing(selectedAgreement._row_id);
    try {
      await db.update('distribution_agreements', 
        { _row_id: `eq.${selectedAgreement._row_id}` }, 
        { 
          status: 'rejected', 
          rejection_reason: rejectionReason,
          reviewed_at: Math.floor(Date.now() / 1000)
        }
      );
      
      try {
        await functions.post('insert-admin-notification', {
          user_id: selectedAgreement.user_id,
          title: '❌ Distribution Agreement Rejected',
          message: `Your distribution agreement was rejected. Reason: ${rejectionReason}`,
          type: 'agreement_rejected',
          priority: 'high'
        });
      } catch (notifError) {
        console.error('Failed to send notification:', notifError);
      }
      
      toast({ title: 'Agreement Rejected' });
      setShowRejectDialog(false);
      setRejectionReason('');
      fetchData();
    } catch (error) {
      toast({ title: 'Error', variant: 'destructive' });
    } finally {
      setProcessing(null);
    }
  };

  const handleEdit = async () => {
    if (!selectedAgreement) return;
    setProcessing(selectedAgreement._row_id);
    try {
      const updatedText = editAgreementText
        .replace('[ROYALTY_PERCENTAGE]', editRoyaltyPercentage)
        .replace('[TERRITORY]', editTerritory)
        .replace('[DURATION_YEARS]', editDuration)
        .replace('[CONTENT_TYPES]', editContentTypes)
        .replace('[PLATFORMS]', editPlatforms)
        .replace('[ARTIST_NAME]', selectedAgreement.user_name || 'Artist');
      
      await db.update('distribution_agreements', 
        { _row_id: `eq.${selectedAgreement._row_id}` }, 
        { 
          agreement_text: updatedText,
          royalty_percentage: parseFloat(editRoyaltyPercentage),
          territory: editTerritory,
          duration_years: parseInt(editDuration),
          content_types: editContentTypes,
          platforms: editPlatforms,
          account_type: editAccountType,
          modified_at: Math.floor(Date.now() / 1000),
          version: (selectedAgreement.version || 1) + 1,
          status: 'pending'
        }
      );
      
      // Update user profile account type
      const userProfile = users.find(u => u.user_id === selectedAgreement.user_id);
      if (userProfile && userProfile.account_type !== editAccountType) {
        await db.update('user_profiles', { user_id: `eq.${selectedAgreement.user_id}` }, { account_type: editAccountType });
      }
      
      try {
        await functions.post('insert-admin-notification', {
          user_id: selectedAgreement.user_id,
          title: '📝 Distribution Agreement Updated',
          message: `Your distribution agreement has been updated by admin. Please review and sign the new version.`,
          type: 'agreement_updated',
          priority: 'high'
        });
      } catch (notifError) {
        console.error('Failed to send notification:', notifError);
      }
      
      toast({ title: 'Agreement Updated!' });
      setShowEditDialog(false);
      fetchData();
    } catch (error) {
      toast({ title: 'Error', variant: 'destructive' });
    } finally {
      setProcessing(null);
    }
  };

  const handleAccountTypeChange = async () => {
    if (!selectedUser) return;
    setProcessing(selectedUser._row_id);
    try {
      await db.update('user_profiles', 
        { _row_id: `eq.${selectedUser._row_id}` }, 
        { account_type: editAccountType }
      );
      
      // Also update any pending agreements
      const userAgreements = agreements.filter(a => a.user_id === selectedUser.user_id);
      for (const agreement of userAgreements) {
        if (agreement.status === 'pending') {
          await db.update('distribution_agreements', 
            { _row_id: `eq.${agreement._row_id}` }, 
            { account_type: editAccountType }
          );
        }
      }
      
      toast({ title: 'Account type updated!' });
      setShowAccountTypeDialog(false);
      fetchData();
    } catch (error) {
      toast({ title: 'Error', variant: 'destructive' });
    } finally {
      setProcessing(null);
    }
  };

  const handleMarkUnderReview = async (agreement: Agreement) => {
    setProcessing(agreement._row_id);
    try {
      await db.update('distribution_agreements', 
        { _row_id: `eq.${agreement._row_id}` }, 
        { status: 'under_review' }
      );
      
      try {
        await functions.post('insert-admin-notification', {
          user_id: agreement.user_id,
          title: '🔍 Agreement Under Review',
          message: `Your distribution agreement is now under review.`,
          type: 'agreement_review',
          priority: 'normal'
        });
      } catch (notifError) {
        console.error('Failed to send notification:', notifError);
      }
      
      toast({ title: 'Marked as Under Review' });
      fetchData();
    } catch (error) {
      toast({ title: 'Error', variant: 'destructive' });
    } finally {
      setProcessing(null);
    }
  };

  const openEditDialog = (agreement: Agreement) => {
    setSelectedAgreement(agreement);
    setEditAgreementText(agreement.agreement_text || defaultAgreementText);
    setEditRoyaltyPercentage(agreement.royalty_percentage?.toString() || '70');
    setEditTerritory(agreement.territory || 'worldwide');
    setEditDuration(agreement.duration_years?.toString() || '1');
    setEditContentTypes(agreement.content_types || 'audio');
    setEditPlatforms(agreement.platforms || 'all');
    setEditAccountType(agreement.account_type || 'artist');
    setShowEditDialog(true);
  };

  const generatePDFContent = (agreement: Agreement) => {
    const content = `
╔════════════════════════════════════════════════════════════════╗
║                 ROYAL BANJARA STUDIO                             ║
║            DISTRIBUTION AGREEMENT                                ║
╚════════════════════════════════════════════════════════════════╝

Agreement ID: #${agreement._row_id}
Version: ${agreement.version || 1}
Status: ${agreement.status?.toUpperCase()}
Account Type: ${agreement.account_type?.toUpperCase() || 'ARTIST'}

╔════════════════════════════════════════════════════════════════╗
║                         PARTIES                                  ║
╚════════════════════════════════════════════════════════════════╝

DISTRIBUTOR:
Royal Banjara Studio

Content Owner:
Name: ${agreement.user_name || 'N/A'}
Email: ${agreement.user_email || 'N/A'}
Type: ${agreement.account_type === 'label' ? 'LABEL' : 'ARTIST'}

╔════════════════════════════════════════════════════════════════╗
║                     AGREEMENT TERMS                              ║
╚════════════════════════════════════════════════════════════════╝

Royalty Percentage:    ${agreement.royalty_percentage}%
Territory:             ${agreement.territory || 'Worldwide'}
Duration:              ${agreement.duration_years || 1} Year(s)
Content Types:         ${agreement.content_types || 'Audio'}
Platforms:             ${agreement.platforms || 'All Platforms'}

╔════════════════════════════════════════════════════════════════╗
║                   FULL AGREEMENT TEXT                            ║
╚════════════════════════════════════════════════════════════════╝

${agreement.agreement_text || defaultAgreementText}

╔════════════════════════════════════════════════════════════════╗
║                        SIGNATURES                                ║
╚════════════════════════════════════════════════════════════════╝

Signed Date: ${agreement.signed_at ? new Date(agreement.signed_at * 1000).toLocaleString() : 'Not signed'}
Signature: ${agreement.signature_data || 'Not signed'}

Reviewed Date: ${agreement.reviewed_at ? new Date(agreement.reviewed_at * 1000).toLocaleString() : 'Not reviewed'}
${agreement.admin_notes ? `Admin Notes: ${agreement.admin_notes}` : ''}

${agreement.rejection_reason ? `Rejection Reason: ${agreement.rejection_reason}` : ''}

═════════════════════════════════════════════════════════════════
Generated by Royal Banjara Studio Admin Dashboard
Date: ${new Date().toLocaleString()}
═════════════════════════════════════════════════════════════════
    `;
    setPdfContent(content);
    setShowPDFPreviewDialog(true);
  };

  const downloadAsPDF = (agreement: Agreement) => {
    generatePDFContent(agreement);
    
    // Create downloadable file
    const blob = new Blob([pdfContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Distribution_Agreement_${agreement.user_name?.replace(/\s+/g, '_') || agreement._row_id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    
    toast({ title: '📄 Agreement Downloaded!', description: 'The agreement document has been downloaded.' });
  };

  const printAgreement = () => {
    const printWindow = window.open('', '_blank');
    if (printWindow && selectedAgreement) {
      printWindow.document.write(`
        <html>
          <head><title>Distribution Agreement #${selectedAgreement._row_id}</title></head>
          <body style="font-family: monospace; white-space: pre;">${pdfContent}</body>
        </html>
      `);
      printWindow.document.close();
      printWindow.print();
    }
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

  const getStatusBadge = (status?: string) => {
    switch (status) {
      case 'approved':
        return <Badge className="bg-green-500/20 text-green-400 border-green-500/30"><CheckCircle className="w-3 h-3 mr-1" />Approved</Badge>;
      case 'rejected':
        return <Badge className="bg-red-500/20 text-red-400 border-red-500/30"><XCircle className="w-3 h-3 mr-1" />Rejected</Badge>;
      case 'under_review':
        return <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30"><Clock className="w-3 h-3 mr-1" />Under Review</Badge>;
      case 'pending':
      default:
        return <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30"><AlertCircle className="w-3 h-3 mr-1" />Pending</Badge>;
    }
  };

  const filteredAgreements = agreements.filter(a => {
    const matchesSearch = !searchQuery || 
      a.user_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.user_email?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || a.status === statusFilter;
    const matchesTab = activeTab === 'all' || a.status === activeTab;
    
    return matchesSearch && matchesStatus && matchesTab;
  });

  const stats = {
    total: agreements.length,
    pending: agreements.filter(a => a.status === 'pending').length,
    underReview: agreements.filter(a => a.status === 'under_review').length,
    approved: agreements.filter(a => a.status === 'approved').length,
    rejected: agreements.filter(a => a.status === 'rejected').length,
    artists: agreements.filter(a => a.account_type === 'artist').length,
    labels: agreements.filter(a => a.account_type === 'label').length
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader className="w-8 h-8 text-purple-400 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <FileSignature className="w-6 h-6 text-purple-400" />
            Distribution Agreements
          </h2>
          <p className="text-gray-400 text-sm mt-1">Manage artist and label distribution agreements</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={fetchData} variant="outline" className="border-purple-500/30 text-purple-400">
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        {[
          { label: 'Total', value: stats.total, color: 'from-purple-500 to-pink-500', icon: FileSignature },
          { label: 'Pending', value: stats.pending, color: 'from-yellow-500 to-orange-500', icon: Clock },
          { label: 'Under Review', value: stats.underReview, color: 'from-blue-500 to-cyan-500', icon: Eye },
          { label: 'Approved', value: stats.approved, color: 'from-green-500 to-emerald-500', icon: CheckCircle },
          { label: 'Rejected', value: stats.rejected, color: 'from-red-500 to-pink-500', icon: XCircle },
          { label: 'Artists', value: stats.artists, color: 'from-blue-500 to-indigo-500', icon: User },
          { label: 'Labels', value: stats.labels, color: 'from-purple-500 to-violet-500', icon: Building2 },
        ].map((stat, i) => {
          const Icon = stat.icon;
          return (
            <Card key={i} className="bg-white/5 backdrop-blur-xl border-white/10 hover:border-white/30 transition-all">
              <CardContent className="p-4 text-center">
                <Icon className={`w-5 h-5 mx-auto mb-2 bg-gradient-to-r ${stat.color} bg-clip-text text-transparent`} />
                <p className="text-2xl font-bold text-white">{stat.value}</p>
                <p className="text-xs text-gray-400">{stat.label}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Search and Filters */}
      <Card className="bg-white/5 backdrop-blur-xl border-white/10">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by name or email..."
                className="pl-10 bg-white/5 border-white/10 text-white"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-40 bg-white/5 border-white/10">
                <SelectValue placeholder="Filter Status" />
              </SelectTrigger>
              <SelectContent className="bg-slate-900 border-white/10">
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="under_review">Under Review</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="bg-white/5 border border-white/10 p-1 flex-wrap h-auto">
          <TabsTrigger value="all" className="data-[state=active]:bg-purple-600">All ({stats.total})</TabsTrigger>
          <TabsTrigger value="pending" className="data-[state=active]:bg-yellow-600">Pending ({stats.pending})</TabsTrigger>
          <TabsTrigger value="under_review" className="data-[state=active]:bg-blue-600">Review ({stats.underReview})</TabsTrigger>
          <TabsTrigger value="approved" className="data-[state=active]:bg-green-600">Approved ({stats.approved})</TabsTrigger>
          <TabsTrigger value="rejected" className="data-[state=active]:bg-red-600">Rejected ({stats.rejected})</TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Agreements List */}
      <div className="space-y-3">
        {filteredAgreements.length === 0 ? (
          <Card className="bg-white/5 backdrop-blur-xl border-white/10">
            <CardContent className="p-12 text-center">
              <FileSignature className="w-16 h-16 text-gray-500 mx-auto mb-4" />
              <p className="text-gray-400">No agreements found</p>
            </CardContent>
          </Card>
        ) : (
          filteredAgreements.map((agreement) => (
            <Card key={agreement._row_id} className="bg-white/5 backdrop-blur-xl border-white/10 hover:border-purple-500/50 transition-all">
              <CardContent className="p-4">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  {/* Agreement Info */}
                  <div className="flex items-start gap-4 flex-1">
                    <div className={`w-14 h-14 rounded-xl flex items-center justify-center flex-shrink-0 ${
                      agreement.account_type === 'label' ? 'bg-purple-500/20' : 'bg-blue-500/20'
                    }`}>
                      {agreement.account_type === 'label' ? 
                        <Building2 className="w-7 h-7 text-purple-400" /> : 
                        <User className="w-7 h-7 text-blue-400" />
                      }
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <h3 className="font-semibold text-white text-lg">{agreement.user_name || 'Unknown'}</h3>
                        {getStatusBadge(agreement.status)}
                        <Badge className="bg-gradient-to-r from-purple-500 to-pink-500 text-white border-0">
                          v{agreement.version || 1}
                        </Badge>
                        {agreement.account_type === 'label' && (
                          <Badge className="bg-purple-500/20 text-purple-400 border-purple-500/30">
                            <Crown className="w-3 h-3 mr-1" /> Label
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-gray-400">{agreement.user_email}</p>
                      <div className="flex flex-wrap gap-3 mt-2 text-xs text-gray-500">
                        <span className="flex items-center gap-1 bg-white/5 px-2 py-1 rounded">
                          <Percent className="w-3 h-3" /> {agreement.royalty_percentage}% Royalty
                        </span>
                        <span className="flex items-center gap-1 bg-white/5 px-2 py-1 rounded">
                          <Globe className="w-3 h-3" /> {agreement.territory}
                        </span>
                        <span className="flex items-center gap-1 bg-white/5 px-2 py-1 rounded">
                          <Calendar className="w-3 h-3" /> {agreement.duration_years} yr
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        Submitted: {formatDate(agreement._created_at)}
                        {agreement.signed_at && ` • Signed: ${formatDate(agreement.signed_at)}`}
                      </p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap gap-2">
                    <Button 
                      size="sm" 
                      variant="outline" 
                      onClick={() => { setSelectedAgreement(agreement); setShowViewDialog(true); }}
                      className="border-blue-500/30 text-blue-400 hover:bg-blue-500/10"
                    >
                      <Eye className="w-4 h-4 mr-1" /> View
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      onClick={() => openEditDialog(agreement)}
                      className="border-purple-500/30 text-purple-400 hover:bg-purple-500/10"
                    >
                      <Edit2 className="w-4 h-4 mr-1" /> Edit
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      onClick={() => { setSelectedAgreement(agreement); downloadAsPDF(agreement); }}
                      className="border-green-500/30 text-green-400 hover:bg-green-500/10"
                    >
                      <Download className="w-4 h-4" />
                    </Button>
                    {agreement.status === 'pending' && (
                      <Button 
                        size="sm" 
                        onClick={() => handleMarkUnderReview(agreement)}
                        disabled={processing === agreement._row_id}
                        className="bg-blue-600 hover:bg-blue-700"
                      >
                        {processing === agreement._row_id ? (
                          <Loader className="w-4 h-4 animate-spin" />
                        ) : (
                          <><Clock className="w-4 h-4 mr-1" /> Review</>
                        )}
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* View Agreement Dialog */}
      <Dialog open={showViewDialog} onOpenChange={setShowViewDialog}>
        <DialogContent className="bg-slate-900 border-white/10 max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <FileSignature className="w-5 h-5 text-purple-400" />
              View Distribution Agreement
            </DialogTitle>
          </DialogHeader>
          {selectedAgreement && (
            <div className="space-y-4">
              {/* Agreement Header */}
              <div className="p-6 bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-2xl border border-purple-500/30">
                <div className="flex items-center gap-4">
                  <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${
                    selectedAgreement.account_type === 'label' ? 'bg-purple-500/20' : 'bg-blue-500/20'
                  }`}>
                    {selectedAgreement.account_type === 'label' ? 
                      <Building2 className="w-8 h-8 text-purple-400" /> : 
                      <User className="w-8 h-8 text-blue-400" />
                    }
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-3 flex-wrap">
                      <h3 className="text-xl font-bold text-white">{selectedAgreement.user_name}</h3>
                      {getStatusBadge(selectedAgreement.status)}
                      <Badge className="bg-gradient-to-r from-purple-500 to-pink-500 text-white border-0">
                        v{selectedAgreement.version || 1}
                      </Badge>
                      {selectedAgreement.account_type === 'label' && (
                        <Badge className="bg-purple-500/20 text-purple-400">
                          <Crown className="w-3 h-3 mr-1" /> Label Account
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-gray-400">{selectedAgreement.user_email}</p>
                  </div>
                </div>
              </div>

              {/* Agreement Details */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-4 bg-gradient-to-br from-purple-500/10 to-purple-600/5 rounded-xl border border-purple-500/20 text-center">
                  <p className="text-2xl font-bold text-purple-400">{selectedAgreement.royalty_percentage}%</p>
                  <p className="text-xs text-gray-400">Royalty</p>
                </div>
                <div className="p-4 bg-gradient-to-br from-blue-500/10 to-blue-600/5 rounded-xl border border-blue-500/20 text-center">
                  <p className="text-2xl font-bold text-blue-400">{selectedAgreement.territory}</p>
                  <p className="text-xs text-gray-400">Territory</p>
                </div>
                <div className="p-4 bg-gradient-to-br from-green-500/10 to-green-600/5 rounded-xl border border-green-500/20 text-center">
                  <p className="text-2xl font-bold text-green-400">{selectedAgreement.duration_years} yr</p>
                  <p className="text-xs text-gray-400">Duration</p>
                </div>
                <div className="p-4 bg-gradient-to-br from-yellow-500/10 to-yellow-600/5 rounded-xl border border-yellow-500/20 text-center">
                  <p className="text-2xl font-bold text-yellow-400">v{selectedAgreement.version}</p>
                  <p className="text-xs text-gray-400">Version</p>
                </div>
              </div>

              {/* Agreement Text */}
              <div>
                <Label className="text-white text-lg">Agreement Document</Label>
                <ScrollArea className="h-64 mt-2">
                  <pre className="p-4 bg-white/5 rounded-xl text-sm text-gray-300 whitespace-pre-wrap font-sans">
                    {selectedAgreement.agreement_text || defaultAgreementText}
                  </pre>
                </ScrollArea>
              </div>

              {/* Admin Notes */}
              {selectedAgreement.status === 'pending' || selectedAgreement.status === 'under_review' ? (
                <div>
                  <Label className="text-white">Admin Notes (Optional)</Label>
                  <Textarea
                    value={adminNotes}
                    onChange={(e) => setAdminNotes(e.target.value)}
                    placeholder="Add notes for this agreement..."
                    className="mt-2 bg-white/5 border-white/10"
                  />
                </div>
              ) : null}

              {selectedAgreement.rejection_reason && (
                <div className="p-4 bg-red-500/10 rounded-xl border border-red-500/30">
                  <p className="text-sm text-red-400 font-medium">Rejection Reason:</p>
                  <p className="text-sm text-gray-300 mt-1">{selectedAgreement.rejection_reason}</p>
                </div>
              )}

              {selectedAgreement.admin_notes && selectedAgreement.status !== 'pending' && (
                <div className="p-4 bg-blue-500/10 rounded-xl border border-blue-500/30">
                  <p className="text-sm text-blue-400 font-medium">Admin Notes:</p>
                  <p className="text-sm text-gray-300 mt-1">{selectedAgreement.admin_notes}</p>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-2 justify-end pt-4 border-t border-white/10">
                <Button variant="outline" onClick={() => setShowViewDialog(false)} className="border-white/20">
                  Close
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => downloadAsPDF(selectedAgreement)} 
                  className="border-green-500/30 text-green-400 hover:bg-green-500/10"
                >
                  <Download className="w-4 h-4 mr-1" /> Download
                </Button>
                <Button 
                  variant="outline"
                  onClick={() => { generatePDFContent(selectedAgreement); }}
                  className="border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/10"
                >
                  <Printer className="w-4 h-4 mr-1" /> Print Preview
                </Button>
                {selectedAgreement.status === 'pending' && (
                  <>
                    <Button 
                      variant="outline"
                      onClick={() => { setShowViewDialog(false); handleMarkUnderReview(selectedAgreement); }}
                      disabled={processing === selectedAgreement._row_id}
                      className="border-blue-500/30 text-blue-400 hover:bg-blue-500/10"
                    >
                      <Clock className="w-4 h-4 mr-1" /> Mark Under Review
                    </Button>
                    <Button 
                      variant="destructive" 
                      onClick={() => { setShowViewDialog(false); setShowRejectDialog(true); }}
                    >
                      <XCircle className="w-4 h-4 mr-1" /> Reject
                    </Button>
                    <Button 
                      onClick={() => handleApprove(selectedAgreement)}
                      disabled={processing === selectedAgreement._row_id}
                      className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
                    >
                      {processing === selectedAgreement._row_id ? (
                        <Loader className="w-4 h-4 animate-spin mr-1" />
                      ) : (
                        <><CheckCircle className="w-4 h-4 mr-1" /> Approve</>
                      )}
                    </Button>
                  </>
                )}
                {selectedAgreement.status === 'under_review' && (
                  <>
                    <Button 
                      variant="destructive" 
                      onClick={() => { setShowViewDialog(false); setShowRejectDialog(true); }}
                    >
                      <XCircle className="w-4 h-4 mr-1" /> Reject
                    </Button>
                    <Button 
                      onClick={() => handleApprove(selectedAgreement)}
                      disabled={processing === selectedAgreement._row_id}
                      className="bg-gradient-to-r from-green-600 to-emerald-600"
                    >
                      {processing === selectedAgreement._row_id ? (
                        <Loader className="w-4 h-4 animate-spin mr-1" />
                      ) : (
                        <><CheckCircle className="w-4 h-4 mr-1" /> Approve</>
                      )}
                    </Button>
                  </>
                )}
                {selectedAgreement.status === 'approved' && (
                  <div className="flex items-center gap-2 text-green-400">
                    <CheckCircle className="w-5 h-5" />
                    <span className="text-sm font-medium">This agreement has been approved</span>
                  </div>
                )}
                {selectedAgreement.status === 'rejected' && (
                  <div className="flex items-center gap-2 text-red-400">
                    <XCircle className="w-5 h-5" />
                    <span className="text-sm font-medium">This agreement has been rejected</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit Agreement Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="bg-slate-900 border-white/10 max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <Edit2 className="w-5 h-5 text-purple-400" />
              Edit Distribution Agreement
            </DialogTitle>
            <DialogDescription className="text-gray-400">
              Modify the agreement terms. Changes will be sent back to the artist/label for review.
            </DialogDescription>
          </DialogHeader>
          {selectedAgreement && (
            <div className="space-y-4">
              {/* Account Type Change */}
              <Card className="bg-gradient-to-r from-purple-500/10 to-pink-500/10 border-purple-500/30">
                <CardHeader>
                  <CardTitle className="text-white text-sm flex items-center gap-2">
                    <Crown className="w-4 h-4 text-yellow-400" />
                    Account Type
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Select value={editAccountType} onValueChange={setEditAccountType}>
                    <SelectTrigger className="bg-white/5 border-white/10">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-900 border-white/10">
                      <SelectItem value="artist">
                        <div className="flex items-center gap-2">
                          <User className="w-4 h-4" /> Artist Account
                        </div>
                      </SelectItem>
                      <SelectItem value="label">
                        <div className="flex items-center gap-2">
                          <Building2 className="w-4 h-4" /> Label Account
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-gray-400 mt-2">
                    {editAccountType === 'label' 
                      ? 'Label accounts can manage multiple artists and have additional features.' 
                      : 'Artist accounts are for individual musicians and performers.'}
                  </p>
                </CardContent>
              </Card>

              {/* Agreement Terms */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                <div>
                  <Label className="text-white">Royalty %</Label>
                  <Input
                    type="number"
                    value={editRoyaltyPercentage}
                    onChange={(e) => setEditRoyaltyPercentage(e.target.value)}
                    className="mt-1 bg-white/5 border-white/10 text-white"
                    min="0"
                    max="100"
                  />
                </div>
                <div>
                  <Label className="text-white">Territory</Label>
                  <Select value={editTerritory} onValueChange={setEditTerritory}>
                    <SelectTrigger className="mt-1 bg-white/5 border-white/10">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-900 border-white/10">
                      <SelectItem value="worldwide">Worldwide</SelectItem>
                      <SelectItem value="india">India Only</SelectItem>
                      <SelectItem value="asia">Asia</SelectItem>
                      <SelectItem value="europe">Europe</SelectItem>
                      <SelectItem value="north_america">North America</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-white">Duration (Years)</Label>
                  <Select value={editDuration} onValueChange={setEditDuration}>
                    <SelectTrigger className="mt-1 bg-white/5 border-white/10">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-900 border-white/10">
                      <SelectItem value="1">1 Year</SelectItem>
                      <SelectItem value="2">2 Years</SelectItem>
                      <SelectItem value="3">3 Years</SelectItem>
                      <SelectItem value="5">5 Years</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-white">Content Types</Label>
                  <Select value={editContentTypes} onValueChange={setEditContentTypes}>
                    <SelectTrigger className="mt-1 bg-white/5 border-white/10">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-900 border-white/10">
                      <SelectItem value="audio">Audio Only</SelectItem>
                      <SelectItem value="audio,video">Audio + Video</SelectItem>
                      <SelectItem value="all">All Content</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-white">Platforms</Label>
                  <Select value={editPlatforms} onValueChange={setEditPlatforms}>
                    <SelectTrigger className="mt-1 bg-white/5 border-white/10">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-900 border-white/10">
                      <SelectItem value="all">All Platforms</SelectItem>
                      <SelectItem value="major">Major Platforms Only</SelectItem>
                      <SelectItem value="streaming">Streaming Only</SelectItem>
                      <SelectItem value="download">Download Stores Only</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label className="text-white">Agreement Text</Label>
                <Textarea
                  value={editAgreementText}
                  onChange={(e) => setEditAgreementText(e.target.value)}
                  className="mt-2 bg-white/5 border-white/10 min-h-[300px] font-mono text-sm text-white"
                />
              </div>

              <div className="flex gap-2 justify-end pt-4 border-t border-white/10">
                <Button variant="outline" onClick={() => setShowEditDialog(false)} className="border-white/20">
                  Cancel
                </Button>
                <Button 
                  onClick={handleEdit}
                  disabled={processing === selectedAgreement._row_id}
                  className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                >
                  {processing === selectedAgreement._row_id ? (
                    <Loader className="w-4 h-4 animate-spin mr-1" />
                  ) : (
                    <><Send className="w-4 h-4 mr-1" /> Save & Notify</>
                  )}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Reject Dialog */}
      <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <DialogContent className="bg-slate-900 border-white/10">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <XCircle className="w-5 h-5 text-red-400" />
              Reject Agreement
            </DialogTitle>
            <DialogDescription className="text-gray-400">
              Provide a reason for rejecting this distribution agreement.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label className="text-white">Rejection Reason *</Label>
              <Textarea
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Please explain why this agreement is being rejected..."
                className="mt-2 bg-white/5 border-white/10 min-h-[120px] text-white"
              />
            </div>
            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setShowRejectDialog(false)} className="border-white/20">
                Cancel
              </Button>
              <Button 
                variant="destructive" 
                onClick={handleReject}
                disabled={!rejectionReason || processing !== null}
              >
                {processing !== null ? (
                  <Loader className="w-4 h-4 animate-spin mr-1" />
                ) : (
                  <XCircle className="w-4 h-4 mr-1" />
                )}
                Reject Agreement
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* PDF Preview Dialog */}
      <Dialog open={showPDFPreviewDialog} onOpenChange={setShowPDFPreviewDialog}>
        <DialogContent className="bg-slate-900 border-white/10 max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <FileText className="w-5 h-5 text-green-400" />
              Agreement Document Preview
            </DialogTitle>
          </DialogHeader>
          <ScrollArea className="h-[60vh]">
            <pre className="p-6 bg-black/30 rounded-xl text-xs text-gray-300 whitespace-pre-wrap font-mono">
              {pdfContent}
            </pre>
          </ScrollArea>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowPDFPreviewDialog(false)} className="border-white/20">
              Close
            </Button>
            <Button 
              onClick={printAgreement}
              className="border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/10"
            >
              <Printer className="w-4 h-4 mr-1" /> Print
            </Button>
            <Button 
              onClick={() => {
                const blob = new Blob([pdfContent], { type: 'text/plain' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `Agreement_${selectedAgreement?.user_name || 'document'}.txt`;
                a.click();
                URL.revokeObjectURL(url);
                toast({ title: 'Downloaded!' });
              }}
              className="bg-gradient-to-r from-green-600 to-emerald-600"
            >
              <Download className="w-4 h-4 mr-1" /> Download
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default DistributionAgreementsUltra;
