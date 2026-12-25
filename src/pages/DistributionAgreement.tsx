// @ts-nocheck
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  FileSignature, Download, Eye, Edit2, Clock, CheckCircle, XCircle, 
  AlertCircle, Loader, Calendar, Globe, Percent, FileText, Send,
  RefreshCw, Info, PenTool, User, Building2
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import db from '@/lib/shared/kliv-database.js';
import auth from '@/lib/shared/kliv-auth.js';
import functions from '@/lib/shared/kliv-functions.js';
import jsPDF from 'jspdf';
import TakedownFeeBanner from "@/components/TakedownFeeBanner";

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
  reviewed_at?: number;
  modified_at?: number;
  version?: number;
  _created_at?: number;
}

interface UserProfile {
  display_name?: string;
  label_name?: string;
  email?: string;
  account_type?: string;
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
This Agreement covers worldwide distribution rights.

3. TERM
This Agreement shall remain in effect for 1 year(s) from the date of signing, unless terminated earlier.

4. ROYALTY SPLIT
The Content Owner shall receive 70% of all net revenues generated from the distribution of their content.

5. CONTENT TYPES
This Agreement covers the following content types: Audio

6. PLATFORMS
The Distributor may distribute content to all major streaming and download platforms.

7. PAYMENT TERMS
Royalties will be calculated monthly and paid within 45 days of the end of each calendar month.

8. TERMINATION
Either party may terminate this Agreement with 30 days written notice.

9. REPRESENTATIONS
The Content Owner represents that they own or have the necessary rights to all content submitted for distribution.

10. INDEMNIFICATION
The Content Owner agrees to indemnify and hold harmless the Distributor against any claims arising from the content.

By signing below, both parties agree to the terms and conditions of this Agreement.
`;

interface AuthUser {
  uuid: string;
  email?: string;
}

const DistributionAgreement = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [agreements, setAgreements] = useState<Agreement[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  
  // Dialog states
  const [showSignDialog, setShowSignDialog] = useState(false);
  const [showViewDialog, setShowViewDialog] = useState(false);
  const [selectedAgreement, setSelectedAgreement] = useState<Agreement | null>(null);
  
  // Form states
  const [signatureName, setSignatureName] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [agreeAccuracy, setAgreeAccuracy] = useState(false);

  useEffect(() => {
    const init = async () => {
      const currentUser = await auth.getUser();
      if (!currentUser) {
        navigate('/login');
        return;
      }
      setUser(currentUser);
      
      try {
        // Get user profile
        const profiles = await db.query('user_profiles', { user_id: `eq.${(currentUser as any).userUuid || currentUser.uuid}` });
        if (profiles && profiles.length > 0) {
          setUserProfile(profiles[0]);
          setSignatureName(profiles[0].display_name || profiles[0].label_name || '');
        }
        
        // Get user's agreements
        const userAgreements = await db.query('distribution_agreements', { 
          user_id: `eq.${(currentUser as any).userUuid || currentUser.uuid}`,
          order: '_created_at.desc'
        });
        setAgreements(userAgreements || []);
      } catch (error) {
        console.error('Error loading data:', error);
      } finally {
        setLoading(false);
      }
    };
    init();
  }, [navigate]);

  const handleSignAgreement = async () => {
    if (!agreeTerms || !agreeAccuracy || !signatureName) {
      toast({ title: 'Please complete all requirements', variant: 'destructive' });
      return;
    }
    
    setSubmitting(true);
    try {
      const agreementData = {
        user_id: (user as any).userUuid || user.uuid,
        user_name: userProfile?.display_name || userProfile?.label_name || signatureName,
        user_email: userProfile?.email || user.email,
        account_type: userProfile?.account_type || 'artist',
        agreement_type: 'standard',
        royalty_percentage: 70.0,
        territory: 'worldwide',
        duration_years: 1,
        content_types: 'audio',
        platforms: 'all',
        agreement_text: defaultAgreementText.replace('[ARTIST_NAME]', signatureName),
        signed_at: Math.floor(Date.now() / 1000),
        signature_data: signatureName,
        status: 'pending',
        version: 1
      };
      
      await db.insert('distribution_agreements', agreementData);
      
      toast({ 
        title: '✅ Agreement Submitted!', 
        description: 'Your distribution agreement has been submitted for review.' 
      });
      
      setShowSignDialog(false);
      setAgreeTerms(false);
      setAgreeAccuracy(false);
      
      // Refresh agreements
      const userAgreements = await db.query('distribution_agreements', { 
        user_id: `eq.${(user as any).userUuid || user.uuid}`,
        order: '_created_at.desc'
      });
      setAgreements(userAgreements || []);
    } catch (error) {
      console.error('Error submitting agreement:', error);
      toast({ title: 'Error submitting agreement', variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateAgreement = async () => {
    if (!selectedAgreement || !agreeTerms || !agreeAccuracy || !signatureName) {
      toast({ title: 'Please complete all requirements', variant: 'destructive' });
      return;
    }
    
    setSubmitting(true);
    try {
      await db.update('distribution_agreements', 
        { _row_id: `eq.${selectedAgreement._row_id}` },
        {
          signed_at: Math.floor(Date.now() / 1000),
          signature_data: signatureName,
          status: 'pending',
          modified_at: Math.floor(Date.now() / 1000)
        }
      );
      
      toast({ 
        title: '✅ Agreement Updated!', 
        description: 'Your updated agreement has been resubmitted for review.' 
      });
      
      setShowSignDialog(false);
      setAgreeTerms(false);
      setAgreeAccuracy(false);
      setSelectedAgreement(null);
      
      // Refresh agreements
      const userAgreements = await db.query('distribution_agreements', { 
        user_id: `eq.${(user as any).userUuid || user.uuid}`,
        order: '_created_at.desc'
      });
      setAgreements(userAgreements || []);
    } catch (error) {
      console.error('Error updating agreement:', error);
      toast({ title: 'Error updating agreement', variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  };

  const downloadAgreement = (agreement: Agreement) => {
    const content = `
ROYAL BANJARA STUDIO
DISTRIBUTION AGREEMENT
==============================================

Agreement ID: #${agreement._row_id}
Version: ${agreement.version || 1}
Status: ${agreement.status?.toUpperCase()}

PARTIES
-------
Content Owner: ${agreement.user_name || 'N/A'}
Email: ${agreement.user_email || 'N/A'}
Account Type: ${agreement.account_type?.toUpperCase() || 'ARTIST'}

AGREEMENT TERMS
---------------
Royalty Percentage: ${agreement.royalty_percentage}%
Territory: ${agreement.territory || 'Worldwide'}
Duration: ${agreement.duration_years || 1} Year(s)
Content Types: ${agreement.content_types || 'Audio'}
Platforms: ${agreement.platforms || 'All Platforms'}

AGREEMENT TEXT
--------------
${agreement.agreement_text || defaultAgreementText}

SIGNATURES
----------
Signed By: ${agreement.signature_data || 'Not signed'}
Signed Date: ${agreement.signed_at ? new Date(agreement.signed_at * 1000).toLocaleString() : 'Not signed'}
Reviewed Date: ${agreement.reviewed_at ? new Date(agreement.reviewed_at * 1000).toLocaleString() : 'Not reviewed'}

${agreement.admin_notes ? `\nAdmin Notes: ${agreement.admin_notes}` : ''}
${agreement.rejection_reason ? `\nRejection Reason: ${agreement.rejection_reason}` : ''}

==============================================
Generated from Royal Banjara Studio Dashboard
Website: www.rbstudiosmusic.us.ci
Date: ${new Date().toLocaleString()}
    `;
    
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Distribution_Agreement_${agreement._row_id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    
    toast({ title: 'Agreement Downloaded!' });
  };

  const formatDate = (timestamp?: number) => {
    if (!timestamp) return 'N/A';
    return new Date(timestamp * 1000).toLocaleDateString('en-IN', { 
      day: '2-digit', 
      month: 'short', 
      year: 'numeric'
    });
  };

  const getStatusInfo = (status?: string) => {
    switch (status) {
      case 'approved':
        return { 
          badge: <Badge className="bg-green-500/20 text-green-400 border-green-500/30"><CheckCircle className="w-3 h-3 mr-1" />Approved</Badge>,
          message: 'Your agreement has been approved. You can now start distributing your music!',
          color: 'green'
        };
      case 'rejected':
        return { 
          badge: <Badge className="bg-red-500/20 text-red-400 border-red-500/30"><XCircle className="w-3 h-3 mr-1" />Rejected</Badge>,
          message: 'Your agreement was rejected. Please review the reason and submit again.',
          color: 'red'
        };
      case 'under_review':
        return { 
          badge: <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30"><Clock className="w-3 h-3 mr-1" />Under Review</Badge>,
          message: 'Your agreement is currently being reviewed by our team.',
          color: 'blue'
        };
      case 'pending':
      default:
        return { 
          badge: <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30"><AlertCircle className="w-3 h-3 mr-1" />Pending</Badge>,
          message: 'Your agreement is pending review. We will notify you once reviewed.',
          color: 'yellow'
        };
    }
  };

  const currentAgreement = agreements[0];
  const hasActiveAgreement = currentAgreement && (currentAgreement.status === 'approved' || currentAgreement.status === 'pending' || currentAgreement.status === 'under_review');

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center py-20">
          <Loader className="w-8 h-8 text-purple-400 animate-spin" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fadeIn">
        <TakedownFeeBanner />
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white flex items-center gap-3">
              <FileSignature className="w-7 h-7 text-purple-400" />
              Distribution Agreement
            </h1>
            <p className="text-gray-400 mt-1">Sign and manage your distribution agreement with Royal Banjara Studio</p>
          </div>
        </div>

        {/* Current Agreement Status */}
        {currentAgreement ? (
          <Card className="glass-morphism border-white/10 overflow-hidden">
            <div className={`h-1 bg-gradient-to-r ${
              currentAgreement.status === 'approved' ? 'from-green-500 to-emerald-500' :
              currentAgreement.status === 'rejected' ? 'from-red-500 to-pink-500' :
              currentAgreement.status === 'under_review' ? 'from-blue-500 to-cyan-500' :
              'from-yellow-500 to-orange-500'
            }`} />
            <CardHeader>
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <CardTitle className="text-white flex items-center gap-2">
                    Current Agreement
                    {getStatusInfo(currentAgreement.status).badge}
                    <Badge variant="outline" className="border-white/20 text-gray-400">v{currentAgreement.version || 1}</Badge>
                  </CardTitle>
                  <CardDescription className="mt-1">
                    {getStatusInfo(currentAgreement.status).message}
                  </CardDescription>
                </div>
                <div className="flex gap-2">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => { setSelectedAgreement(currentAgreement); setShowViewDialog(true); }}
                    className="border-blue-500/30 text-blue-400"
                  >
                    <Eye className="w-4 h-4 mr-1" /> View
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => downloadAgreement(currentAgreement)}
                    className="border-green-500/30 text-green-400"
                  >
                    <Download className="w-4 h-4 mr-1" /> Download
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="p-4 bg-white/5 rounded-xl text-center">
                  <Percent className="w-5 h-5 text-purple-400 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-white">{currentAgreement.royalty_percentage}%</p>
                  <p className="text-xs text-gray-400">Royalty Rate</p>
                </div>
                <div className="p-4 bg-white/5 rounded-xl text-center">
                  <Globe className="w-5 h-5 text-blue-400 mx-auto mb-2" />
                  <p className="text-lg font-bold text-white capitalize">{currentAgreement.territory}</p>
                  <p className="text-xs text-gray-400">Territory</p>
                </div>
                <div className="p-4 bg-white/5 rounded-xl text-center">
                  <Calendar className="w-5 h-5 text-green-400 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-white">{currentAgreement.duration_years}</p>
                  <p className="text-xs text-gray-400">Year(s)</p>
                </div>
                <div className="p-4 bg-white/5 rounded-xl text-center">
                  <FileText className="w-5 h-5 text-yellow-400 mx-auto mb-2" />
                  <p className="text-lg font-bold text-white capitalize">{currentAgreement.content_types}</p>
                  <p className="text-xs text-gray-400">Content Types</p>
                </div>
              </div>

              {currentAgreement.rejection_reason && (
                <div className="mt-4 p-4 bg-red-500/10 rounded-xl border border-red-500/30">
                  <p className="text-sm font-medium text-red-400 flex items-center gap-2">
                    <XCircle className="w-4 h-4" />
                    Rejection Reason:
                  </p>
                  <p className="text-sm text-gray-300 mt-1">{currentAgreement.rejection_reason}</p>
                  <Button 
                    className="mt-3 bg-purple-600 hover:bg-purple-700"
                    onClick={() => { setSelectedAgreement(currentAgreement); setShowSignDialog(true); }}
                  >
                    <Edit2 className="w-4 h-4 mr-2" />
                    Update & Re-sign Agreement
                  </Button>
                </div>
              )}

              {currentAgreement.modified_at && currentAgreement.status === 'pending' && (
                <div className="mt-4 p-4 bg-purple-500/10 rounded-xl border border-purple-500/30">
                  <p className="text-sm font-medium text-purple-400 flex items-center gap-2">
                    <Info className="w-4 h-4" />
                    Agreement Updated by Admin
                  </p>
                  <p className="text-sm text-gray-300 mt-1">
                    The agreement terms have been updated. Please review and sign the new version.
                  </p>
                  <Button 
                    className="mt-3 bg-purple-600 hover:bg-purple-700"
                    onClick={() => { setSelectedAgreement(currentAgreement); setShowSignDialog(true); }}
                  >
                    <PenTool className="w-4 h-4 mr-2" />
                    Review & Sign Updated Agreement
                  </Button>
                </div>
              )}

              <div className="mt-4 pt-4 border-t border-white/10 flex flex-wrap gap-4 text-xs text-gray-500">
                <span>Submitted: {formatDate(currentAgreement._created_at)}</span>
                <span>Signed: {formatDate(currentAgreement.signed_at)}</span>
                {currentAgreement.reviewed_at && <span>Reviewed: {formatDate(currentAgreement.reviewed_at)}</span>}
              </div>
            </CardContent>
          </Card>
        ) : (
          /* No Agreement - Show Sign New */
          <Card className="glass-morphism border-white/10">
            <CardContent className="p-8 text-center">
              <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center">
                <FileSignature className="w-10 h-10 text-purple-400" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">No Active Agreement</h3>
              <p className="text-gray-400 mb-6 max-w-md mx-auto">
                To start distributing your music through Royal Banjara Studio, you need to sign a distribution agreement.
              </p>
              <Button 
                size="lg"
                onClick={() => setShowSignDialog(true)}
                className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
              >
                <PenTool className="w-5 h-5 mr-2" />
                Sign Distribution Agreement
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Agreement History */}
        {agreements.length > 1 && (
          <Card className="glass-morphism border-white/10">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <FileText className="w-5 h-5 text-gray-400" />
                Agreement History
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {agreements.slice(1).map((agreement) => (
                  <div 
                    key={agreement._row_id}
                    className="flex items-center justify-between p-3 bg-white/5 rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gray-700/50 flex items-center justify-center">
                        <FileSignature className="w-5 h-5 text-gray-400" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-white">Version {agreement.version}</span>
                          {getStatusInfo(agreement.status).badge}
                        </div>
                        <p className="text-xs text-gray-500">Signed: {formatDate(agreement.signed_at)}</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => { setSelectedAgreement(agreement); setShowViewDialog(true); }}
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => downloadAgreement(agreement)}
                      >
                        <Download className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Sign/Update Agreement Dialog */}
        <Dialog open={showSignDialog} onOpenChange={setShowSignDialog}>
          <DialogContent className="bg-slate-900 border-white/10 max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-white flex items-center gap-2">
                <PenTool className="w-5 h-5 text-purple-400" />
                {selectedAgreement ? 'Review & Sign Updated Agreement' : 'Sign Distribution Agreement'}
              </DialogTitle>
              <DialogDescription className="text-gray-400">
                Please read the agreement carefully before signing.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              {/* Agreement Text */}
              <div>
                <Label className="text-white">Distribution Agreement</Label>
                <ScrollArea className="h-60 mt-2">
                  <pre className="p-4 bg-white/5 rounded-lg text-sm text-gray-300 whitespace-pre-wrap font-sans leading-relaxed">
                    {selectedAgreement?.agreement_text || defaultAgreementText.replace('[ARTIST_NAME]', signatureName || '[Your Name]')}
                  </pre>
                </ScrollArea>
              </div>

              {/* Agreement Terms Summary */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-purple-500/10 rounded-lg text-center border border-purple-500/30">
                  <p className="text-xl font-bold text-purple-400">{selectedAgreement?.royalty_percentage || 70}%</p>
                  <p className="text-xs text-gray-400">Royalty Rate</p>
                </div>
                <div className="p-3 bg-blue-500/10 rounded-lg text-center border border-blue-500/30">
                  <p className="text-xl font-bold text-blue-400">{selectedAgreement?.duration_years || 1} Year</p>
                  <p className="text-xs text-gray-400">Duration</p>
                </div>
              </div>

              {/* Signature */}
              <div>
                <Label className="text-white">Your Full Legal Name (Signature)</Label>
                <Input
                  value={signatureName}
                  onChange={(e) => setSignatureName(e.target.value)}
                  placeholder="Enter your full legal name"
                  className="mt-2 bg-white/5 border-white/10"
                />
              </div>

              {/* Checkboxes */}
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <Checkbox 
                    id="terms" 
                    checked={agreeTerms}
                    onCheckedChange={(checked) => setAgreeTerms(checked as boolean)}
                    className="mt-1"
                  />
                  <label htmlFor="terms" className="text-sm text-gray-300 cursor-pointer">
                    I have read and agree to the terms and conditions of this Distribution Agreement.
                  </label>
                </div>
                <div className="flex items-start gap-3">
                  <Checkbox 
                    id="accuracy" 
                    checked={agreeAccuracy}
                    onCheckedChange={(checked) => setAgreeAccuracy(checked as boolean)}
                    className="mt-1"
                  />
                  <label htmlFor="accuracy" className="text-sm text-gray-300 cursor-pointer">
                    I confirm that I own or have the necessary rights to all content I will submit for distribution.
                  </label>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3 justify-end pt-4 border-t border-white/10">
                <Button 
                  variant="outline" 
                  onClick={() => { setShowSignDialog(false); setSelectedAgreement(null); }}
                  className="border-white/20"
                >
                  Cancel
                </Button>
                <Button
                  onClick={selectedAgreement ? handleUpdateAgreement : handleSignAgreement}
                  disabled={submitting || !agreeTerms || !agreeAccuracy || !signatureName}
                  className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                >
                  {submitting ? (
                    <Loader className="w-4 h-4 animate-spin mr-2" />
                  ) : (
                    <PenTool className="w-4 h-4 mr-2" />
                  )}
                  Sign Agreement
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* View Agreement Dialog */}
        <Dialog open={showViewDialog} onOpenChange={setShowViewDialog}>
          <DialogContent className="bg-slate-900 border-white/10 max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-white flex items-center gap-2">
                <Eye className="w-5 h-5 text-blue-400" />
                View Agreement
              </DialogTitle>
            </DialogHeader>
            {selectedAgreement && (
              <div className="space-y-4">
                {/* Status & Version */}
                <div className="flex items-center gap-2">
                  {getStatusInfo(selectedAgreement.status).badge}
                  <Badge variant="outline" className="border-white/20 text-gray-400">
                    Version {selectedAgreement.version || 1}
                  </Badge>
                </div>

                {/* Agreement Details */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3 bg-white/5 rounded-lg text-center">
                    <p className="text-lg font-bold text-purple-400">{selectedAgreement.royalty_percentage}%</p>
                    <p className="text-xs text-gray-400">Royalty</p>
                  </div>
                  <div className="p-3 bg-white/5 rounded-lg text-center">
                    <p className="text-lg font-bold text-blue-400 capitalize">{selectedAgreement.territory}</p>
                    <p className="text-xs text-gray-400">Territory</p>
                  </div>
                  <div className="p-3 bg-white/5 rounded-lg text-center">
                    <p className="text-lg font-bold text-green-400">{selectedAgreement.duration_years} yr</p>
                    <p className="text-xs text-gray-400">Duration</p>
                  </div>
                  <div className="p-3 bg-white/5 rounded-lg text-center">
                    <p className="text-lg font-bold text-yellow-400 capitalize">{selectedAgreement.content_types}</p>
                    <p className="text-xs text-gray-400">Content</p>
                  </div>
                </div>

                {/* Agreement Text */}
                <div>
                  <Label className="text-white">Agreement Text</Label>
                  <ScrollArea className="h-60 mt-2">
                    <pre className="p-4 bg-white/5 rounded-lg text-sm text-gray-300 whitespace-pre-wrap font-sans">
                      {selectedAgreement.agreement_text || defaultAgreementText}
                    </pre>
                  </ScrollArea>
                </div>

                {/* Signature Info */}
                <div className="p-4 bg-white/5 rounded-lg">
                  <p className="text-sm text-gray-400">Signed By: <span className="text-white">{selectedAgreement.signature_data || 'Not signed'}</span></p>
                  <p className="text-sm text-gray-400">Signed On: <span className="text-white">{formatDate(selectedAgreement.signed_at)}</span></p>
                </div>

                {selectedAgreement.rejection_reason && (
                  <div className="p-4 bg-red-500/10 rounded-lg border border-red-500/30">
                    <p className="text-sm font-medium text-red-400">Rejection Reason:</p>
                    <p className="text-sm text-gray-300 mt-1">{selectedAgreement.rejection_reason}</p>
                  </div>
                )}

                {/* Actions */}
                <div className="flex gap-3 justify-end pt-4 border-t border-white/10">
                  <Button 
                    variant="outline" 
                    onClick={() => { setShowViewDialog(false); setSelectedAgreement(null); }}
                    className="border-white/20"
                  >
                    Close
                  </Button>
                  <Button
                    variant="outline"
                    onClick={async () => {
                      try {
                        const a = selectedAgreement;
                        const doc = new jsPDF();
                        const lines = doc.splitTextToSize(a.agreement_text || defaultAgreementText, 180);
                        let y = 15;
                        lines.forEach((l: string) => { if (y > 280) { doc.addPage(); y = 15; } doc.setFontSize(10); doc.text(l, 15, y); y += 5; });
                        const b64 = doc.output('datauristring').split(',')[1];
                        const r: any = await functions.post('esign', { action: 'create', title: 'Distribution Agreement', ref: String(a._row_id), name: userProfile?.display_name || userProfile?.label_name || 'Artist', email: userProfile?.email || user?.email, phone: (userProfile as any)?.phone, fileBase64: b64 });
                        const link = location.origin + '/sign/' + r.token; try { await navigator.clipboard.writeText(link); } catch {} window.open(link, '_blank');
                        toast({ title: 'Sign link ban gaya', description: 'Sign link email par gaya hai.' });
                      } catch (e: any) {
                        toast({ title: 'E-sign fail', description: e?.message || 'E-sign error', variant: 'destructive' });
                      }
                    }}
                    className="border-emerald-500/50 text-emerald-400"
                  >
                    e-Sign (Royal Banjara)
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={() => downloadAgreement(selectedAgreement)}
                    className="border-green-500/30 text-green-400"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Download
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
};

export default DistributionAgreement;
