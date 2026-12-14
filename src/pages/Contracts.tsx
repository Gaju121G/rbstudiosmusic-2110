// @ts-nocheck
import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { FileText, Download, Eye, Clock, CheckCircle, AlertCircle, FileSignature, Loader2, Building2, Shield, Sparkles, Award, User, Mail, Phone, Calendar, Plus, Star, Zap } from 'lucide-react';
import db from '@/lib/shared/kliv-database.js';
import auth from '@/lib/shared/kliv-auth.js';
import { useToast } from '@/hooks/use-toast';
import jsPDF from 'jspdf';
import functions from '@/lib/shared/kliv-functions.js';
import ESignRecords from '@/components/ESignRecords';

interface Agreement {
  _row_id: number;
  agreement_type: string;
  royalty_percentage: number;
  start_date: string;
  end_date?: string;
  status: string;
  terms?: string;
  signed_at?: number;
  user_id?: string;
  user_display_name?: string;
  user_email?: string;
  user_label_name?: string;
  user_phone?: string;
  user_country?: string;
  kyc_status?: string;
  _created_by?: string;
}

interface UserProfile {
  _row_id: number;
  user_id: string;
  display_name?: string;
  email?: string;
  label_name?: string;
  phone?: string;
  country?: string;
  kyc_status?: string;
  verification_status?: string;
}

const statusIcons: Record<string, typeof CheckCircle> = { 
  active: CheckCircle, 
  pending: Clock, 
  expired: AlertCircle 
};

const statusColors: Record<string, string> = { 
  active: 'text-green-400 bg-green-500/20 border-green-500/30', 
  pending: 'text-yellow-400 bg-yellow-500/20 border-yellow-500/30', 
  expired: 'text-red-400 bg-red-500/20 border-red-500/30' 
};

const distributionTerms = `ROYAL BANJARA STUDIOS - DISTRIBUTION AGREEMENT

1. GRANT OF RIGHTS
The Artist hereby grants Royal Banjara Studios the non-exclusive right to distribute, market, and promote the Artist's musical works on digital streaming platforms worldwide.

2. ROYALTY RATE
Artist shall receive 70% of all net royalties received from streaming platforms. Royal Banjara Studios retains 30% for distribution services, marketing, platform fees, and operational expenses.

   ROYALTY SPLIT:
   - Artist Share: 70% of net royalties
   - Platform Share: 30% of net royalties (includes distribution, marketing, platform fees, and operational costs)

3. DISTRIBUTION PLATFORMS
Music will be distributed to: Spotify, Apple Music, Amazon Music, YouTube Music, JioSaavn, Gaana, Wynk, Instagram/Facebook, TikTok, and 150+ additional platforms.

4. TERM
This agreement shall remain in effect for one (1) year from the date of signing and shall automatically renew unless terminated by either party with 30 days written notice.

5. CONTENT OWNERSHIP
Artist retains full ownership of all content. Royal Banjara Studios does not claim any ownership rights to the musical works.

6. PAYMENT TERMS
- Royalties calculated monthly
- Minimum payout threshold: ₹500
- Payment methods: UPI, Bank Transfer
- Payment date: 15th of each month
- Platform retains 30% of all royalty payments

7. CONTENT ID
YouTube Content ID is optional. If enabled, Artist receives 70% of ad revenue from their content on YouTube (royalty split applies).

8. TAKEDOWN REQUESTS
Artist may request removal of content from platforms. Takedown charges: Rs 200 after 180 days of distribution; Rs 690 (incl. GST) before 180 days. See /takedown-policy.

9. WARRANTIES
Artist warrants that they own all rights to the content and have the authority to enter into this agreement.

10. TERMINATION
Either party may terminate with 30 days notice. Upon termination, content may remain on platforms unless takedown is requested.`;

const Contracts = () => {
  const [agreements, setAgreements] = useState<Agreement[]>([]);
  const [loading, setLoading] = useState(true);
  const [showSignDialog, setShowSignDialog] = useState(false);
  const [showViewDialog, setShowViewDialog] = useState(false);
  const [selectedAgreement, setSelectedAgreement] = useState<Agreement | null>(null);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [signing, setSigning] = useState(false);
  const [downloading, setDownloading] = useState<Record<number, boolean>>({});
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const { toast } = useToast();

  const formatPhoneNumber = (phone: string | undefined) => {
    if (!phone) return 'N/A';
    if (phone.length === 10) {
      return `${phone.slice(0, 5)}-${phone.slice(5)}`;
    }
    return phone;
  };
  
  useEffect(() => { 
    fetchAgreements();
    fetchUserProfile();
  }, []);

  const fetchUserProfile = async () => {
    try {
      const user = await auth.getUser();
      if (user) {
        const userId = user.userUuid || user.uuid;
        const data = await db.query('user_profiles', { user_id: `eq.${userId}` });
        if (data && data.length > 0) {
          setUserProfile(data[0]);
        }
      }
    } catch (error) {
      console.error('Error fetching user profile:', error);
    }
  };

  const fetchAgreements = async () => {
    setLoading(true);
    try {
      const user = await auth.getUser();
      if (user) {
        const userId = user.userUuid || user.uuid;
        
        // Fetch agreements where user is the creator OR user_id matches
        let allAgreements: Agreement[] = [];
        
        // Query by _created_by
        try {
          const createdBy = await db.query('artist_agreements', { 
            _created_by: `eq.${userId}`,
            order: '_created_at.desc' 
          });
          if (createdBy) allAgreements = [...allAgreements, ...createdBy];
        } catch (e) {
          console.log('Could not fetch by _created_by');
        }
        
        // Query by user_id (for agreements assigned to user)
        try {
          const assignedTo = await db.query('artist_agreements', { 
            user_id: `eq.${userId}`,
            order: '_created_at.desc' 
          });
          if (assignedTo) allAgreements = [...allAgreements, ...assignedTo];
        } catch (e) {
          console.log('Could not fetch by user_id');
        }
        
        // Remove duplicates
        const uniqueAgreements = allAgreements.filter((agreement, index, self) =>
          index === self.findIndex((a) => a._row_id === agreement._row_id)
        );
        
        setAgreements(uniqueAgreements);
      }
    } catch (error) {
      console.error('Error fetching agreements:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return 'N/A';
    return new Date(dateStr).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  const handleSignAgreement = async () => {
    if (!agreedToTerms) {
      toast({
        title: 'Agreement Required',
        description: 'Please agree to the terms before signing.',
        variant: 'destructive',
      });
      return;
    }
    
    setSigning(true);
    try {
      const user = await auth.getUser();
      if (!user) {
        throw new Error('User not authenticated');
      }
      
      const userId = user.userUuid || user.uuid;
      const now = new Date();
      const oneYearLater = new Date(now);
      oneYearLater.setFullYear(oneYearLater.getFullYear() + 1);
      
      // Get user profile data
      let profileData = userProfile;
      if (!profileData) {
        try {
          const profiles = await db.query('user_profiles', { user_id: `eq.${userId}` });
          if (profiles && profiles.length > 0) {
            profileData = profiles[0];
          }
        } catch (e) {
          console.log('Could not fetch profile');
        }
      }
      
      // Insert new agreement record with user_id
      await db.insert('artist_agreements', {
        user_id: userId,
        agreement_type: 'Distribution Agreement',
        royalty_percentage: 70,
        start_date: now.toISOString().split('T')[0],
        end_date: oneYearLater.toISOString().split('T')[0],
        status: 'active',
        terms: distributionTerms,
        signed_at: Math.floor(Date.now() / 1000),
        user_display_name: profileData?.display_name || '',
        user_email: profileData?.email || '',
        user_label_name: profileData?.label_name || '',
        user_phone: profileData?.phone || '',
        user_country: profileData?.country || '',
        kyc_status: profileData?.kyc_status || 'pending'
      });
      
      toast({
        title: 'Agreement Signed! 🎉',
        description: 'Your distribution agreement has been signed successfully!',
      });
      
      setShowSignDialog(false);
      setAgreedToTerms(false);
      fetchAgreements();
    } catch (error) {
      console.error('Error signing agreement:', error);
      toast({
        title: 'Error',
        description: 'Failed to sign agreement. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setSigning(false);
    }
  };

  const handleDownloadPDF = async (agreement: Agreement, esign = false) => {
    setDownloading(prev => ({ ...prev, [agreement._row_id]: true }));
    try {
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();
      const margin = 20;
      let y = margin;

      // Header
      doc.setFillColor(147, 51, 234);
      doc.rect(0, 0, pageWidth, 50, 'F');
      
      y = 30;
      doc.setFontSize(20);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(255, 255, 255);
      doc.text('DISTRIBUTION AGREEMENT', pageWidth / 2, y, { align: 'center' });
      y += 10;
      doc.setFontSize(12);
      doc.setFont('helvetica', 'normal');
      doc.text('ROYAL BANJARA STUDIOS', pageWidth / 2, y, { align: 'center' });
      y += 25;

      // Artist Info
      doc.setTextColor(0, 0, 0);
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text('ARTIST INFORMATION', margin, y);
      y += 10;
      
      doc.setFontSize(11);
      doc.setFont('helvetica', 'normal');
      
      const artistInfo = [
        `Name: ${agreement.user_display_name || 'N/A'}`,
        `Label: ${agreement.user_label_name || 'N/A'}`,
        `Email: ${agreement.user_email || 'N/A'}`,
        `Phone: ${formatPhoneNumber(agreement.user_phone)}`,
        `Country: ${agreement.user_country || 'N/A'}`,
        `KYC Status: ${agreement.kyc_status?.toUpperCase() || 'PENDING'}`
      ];
      
      artistInfo.forEach(info => {
        doc.text(info, margin, y);
        y += 7;
      });
      y += 10;

      // Agreement Details
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text('AGREEMENT DETAILS', margin, y);
      y += 10;
      
      doc.setFontSize(11);
      doc.setFont('helvetica', 'normal');
      doc.text(`Type: ${agreement.agreement_type}`, margin, y);
      y += 7;
      doc.text(`Royalty: ${agreement.royalty_percentage}% Artist / ${100 - agreement.royalty_percentage}% Platform`, margin, y);
      y += 7;
      doc.text(`Start Date: ${formatDate(agreement.start_date)}`, margin, y);
      y += 7;
      doc.text(`End Date: ${formatDate(agreement.end_date || '')}`, margin, y);
      y += 7;
      doc.text(`Status: ${agreement.status.toUpperCase()}`, margin, y);
      y += 7;
      doc.text(`Signed: ${agreement.signed_at ? new Date(agreement.signed_at * 1000).toLocaleDateString() : 'Not Signed'}`, margin, y);
      y += 15;

      // Terms
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text('TERMS AND CONDITIONS', margin, y);
      y += 10;
      
      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      
      const terms = (agreement.terms || distributionTerms).split('\n');
      terms.forEach(line => {
        if (y > 270) {
          doc.addPage();
          y = margin;
        }
        doc.text(line, margin, y);
        y += 5;
      });

      // Footer
      y = 280;
      doc.setFontSize(8);
      doc.setTextColor(128, 128, 128);
      doc.text('Royal Banjara Studios - www.royalbanjarastudios.com', pageWidth / 2, y, { align: 'center' });

      if (esign) {
        const b64 = doc.output('datauristring').split(',')[1];
        const r: any = await functions.post('esign', { action: 'create', title: 'Agreement', ref: String(agreement._row_id), name: agreement.user_display_name || userProfile?.display_name || 'Artist', email: agreement.user_email || userProfile?.email, phone: agreement.user_phone, fileBase64: b64 });
        const link = location.origin + '/sign/' + r.token; try { await navigator.clipboard.writeText(link); } catch {} window.open(link, '_blank');
        toast({ title: 'Sign link ban gaya', description: 'Link copy ho gaya, signer ko bhej dein.' });
        return;
      }
      doc.save(`Agreement_${agreement._row_id}_${new Date().toISOString().split('T')[0]}.pdf`);
      
      toast({
        title: 'Downloaded!',
        description: 'Agreement PDF has been downloaded.',
      });
    } catch (error) {
      console.error('Error downloading PDF:', error);
      toast({
        title: 'Error',
        description: 'Failed to download PDF. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setDownloading(prev => ({ ...prev, [agreement._row_id]: false }));
    }
  };

  const hasActiveAgreement = agreements.some(a => a.status === 'active' && a.signed_at);

  return (
    <DashboardLayout>
      <div className="space-y-6 pb-10 animate-fadeIn">
        <ESignRecords admin={userProfile?.account_type === "admin"} />
        {/* Header */}
        <div className="relative overflow-hidden rounded-2xl p-6 sm:p-8 bg-gradient-to-r from-purple-600 via-pink-600 to-orange-500">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNIDQwIDAgTCAwIDAgMCA0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLW9wYWNpdHk9IjAuMSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-30" />
          
          <div className="relative flex flex-col sm:flex-row justify-between items-start gap-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                <FileText className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-display font-bold text-white">Distribution Agreements</h1>
                <p className="text-white/80 mt-1">Sign and manage your music distribution contracts</p>
              </div>
            </div>
            
            {!hasActiveAgreement && (
              <Button 
                onClick={() => setShowSignDialog(true)}
                className="bg-white text-purple-600 hover:bg-white/90 shadow-lg"
              >
                <Plus className="w-4 h-4 mr-2" />
                Sign New Agreement
              </Button>
            )}
          </div>

          <div className="absolute top-4 right-4 opacity-20">
            <FileSignature className="w-24 h-24 text-white animate-float" />
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <Card className="glass-morphism hover:scale-105 transition-transform">
            <CardContent className="p-4 text-center">
              <FileText className="w-8 h-8 text-purple-400 mx-auto mb-2" />
              <p className="text-2xl font-bold text-white">{agreements.length}</p>
              <p className="text-xs text-gray-400">Total Agreements</p>
            </CardContent>
          </Card>
          <Card className="glass-morphism hover:scale-105 transition-transform">
            <CardContent className="p-4 text-center">
              <CheckCircle className="w-8 h-8 text-green-400 mx-auto mb-2" />
              <p className="text-2xl font-bold text-white">{agreements.filter(a => a.status === 'active').length}</p>
              <p className="text-xs text-gray-400">Active</p>
            </CardContent>
          </Card>
          <Card className="glass-morphism hover:scale-105 transition-transform">
            <CardContent className="p-4 text-center">
              <Sparkles className="w-8 h-8 text-cyan-400 mx-auto mb-2" />
              <p className="text-2xl font-bold text-white">{agreements.filter(a => a.signed_at).length}</p>
              <p className="text-xs text-gray-400">Signed</p>
            </CardContent>
          </Card>
          <Card className="glass-morphism hover:scale-105 transition-transform">
            <CardContent className="p-4 text-center">
              <Award className="w-8 h-8 text-yellow-400 mx-auto mb-2" />
              <p className="text-2xl font-bold text-white">70%</p>
              <p className="text-xs text-gray-400">Your Royalty</p>
            </CardContent>
          </Card>
        </div>

        {/* Agreements List */}
        {loading ? (
          <Card className="glass-morphism">
            <CardContent className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-purple-400" />
            </CardContent>
          </Card>
        ) : agreements.length === 0 ? (
          <Card className="glass-morphism border-dashed border-2 border-purple-500/30">
            <CardContent className="p-12 text-center">
              <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-purple-500/20 flex items-center justify-center">
                <FileSignature className="w-10 h-10 text-purple-400" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">No Agreements Yet</h3>
              <p className="text-gray-400 mb-6 max-w-md mx-auto">
                Sign a distribution agreement to start distributing your music to 150+ platforms worldwide.
              </p>
              <Button 
                onClick={() => setShowSignDialog(true)}
                className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
              >
                <FileSignature className="w-4 h-4 mr-2" />
                Sign Distribution Agreement
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {agreements.map((agreement) => {
              const StatusIcon = statusIcons[agreement.status] || Clock;
              const isSigned = !!agreement.signed_at;
              
              return (
                <Card 
                  key={agreement._row_id} 
                  className={`glass-morphism hover:border-purple-500/30 transition-all ${
                    agreement.status === 'active' && isSigned ? 'border-green-500/30' : ''
                  }`}
                >
                  <CardContent className="p-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex items-start gap-4">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                          isSigned ? 'bg-green-500/20' : 'bg-yellow-500/20'
                        }`}>
                          {isSigned ? (
                            <CheckCircle className="w-6 h-6 text-green-400" />
                          ) : (
                            <AlertCircle className="w-6 h-6 text-yellow-400" />
                          )}
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                            {agreement.agreement_type}
                            {!isSigned && (
                              <Badge variant="outline" className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30 text-xs">
                                Not Signed
                              </Badge>
                            )}
                          </h3>
                          <div className="flex flex-wrap items-center gap-3 mt-2 text-sm text-gray-400">
                            <span className="flex items-center gap-1">
                              <Star className="w-4 h-4 text-yellow-400" />
                              {agreement.royalty_percentage}% Royalty
                            </span>
                            <span className="flex items-center gap-1">
                              <Calendar className="w-4 h-4" />
                              {formatDate(agreement.start_date)}
                            </span>
                            <Badge variant="outline" className={statusColors[agreement.status]}>
                              <StatusIcon className="w-3 h-3 mr-1" />
                              {agreement.status}
                            </Badge>
                          </div>
                          {isSigned && (
                            <p className="text-xs text-green-400 mt-2 flex items-center gap-1">
                              <CheckCircle className="w-3 h-3" />
                              Signed on {new Date(agreement.signed_at! * 1000).toLocaleDateString()}
                            </p>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setSelectedAgreement(agreement);
                            setShowViewDialog(true);
                          }}
                          className="border-white/20 hover:bg-white/10"
                        >
                          <Eye className="w-4 h-4 mr-1" />
                          View
                        </Button>
                        {isSigned && (
                          <Button variant="outline" size="sm" onClick={() => handleDownloadPDF(agreement, true).catch((e) => toast({ title: 'E-sign fail', description: e?.message || 'E-sign error', variant: 'destructive' }))} className="border-emerald-500/50 text-emerald-400 hover:bg-emerald-500/10">
                            <FileSignature className="w-4 h-4 mr-1" />e-Sign (Royal Banjara)
                          </Button>
                        )}
                        {isSigned && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDownloadPDF(agreement)}
                            disabled={downloading[agreement._row_id]}
                            className="border-purple-500/50 text-purple-400 hover:bg-purple-500/10"
                          >
                            {downloading[agreement._row_id] ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <>
                                <Download className="w-4 h-4 mr-1" />
                                PDF
                              </>
                            )}
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {/* Benefits Section */}
        <Card className="glass-morphism border-purple-500/20 bg-gradient-to-br from-purple-500/10 to-pink-500/10">
          <CardContent className="p-6">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <Zap className="w-5 h-5 text-yellow-400" />
              Distribution Benefits
            </h3>
            <div className="grid sm:grid-cols-3 gap-4">
              <div className="p-4 bg-white/5 rounded-xl">
                <Building2 className="w-8 h-8 text-purple-400 mb-2" />
                <h4 className="font-semibold text-white">150+ Platforms</h4>
                <p className="text-sm text-gray-400">Spotify, Apple Music, JioSaavn & more</p>
              </div>
              <div className="p-4 bg-white/5 rounded-xl">
                <Shield className="w-8 h-8 text-green-400 mb-2" />
                <h4 className="font-semibold text-white">Content Protection</h4>
                <p className="text-sm text-gray-400">YouTube Content ID included</p>
              </div>
              <div className="p-4 bg-white/5 rounded-xl">
                <Star className="w-8 h-8 text-yellow-400 mb-2" />
                <h4 className="font-semibold text-white">70% Royalties</h4>
                <p className="text-sm text-gray-400">Keep most of your earnings</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Sign Agreement Dialog */}
      <Dialog open={showSignDialog} onOpenChange={setShowSignDialog}>
        <DialogContent className="bg-card border-white/10 max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <FileSignature className="w-5 h-5 text-purple-400" />
              Sign Distribution Agreement
            </DialogTitle>
            <DialogDescription className="text-gray-400">
              Please read and accept the terms below to sign your distribution agreement.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 mt-4">
            {/* Terms Preview */}
            <div className="bg-white/5 border border-white/10 rounded-xl p-4 max-h-64 overflow-y-auto">
              <pre className="text-sm text-gray-300 whitespace-pre-wrap font-sans">
                {distributionTerms}
              </pre>
            </div>
            
            {/* Agreement Checkbox */}
            <div className="flex items-start gap-3 p-4 bg-purple-500/10 border border-purple-500/30 rounded-xl">
              <Checkbox
                id="agree"
                checked={agreedToTerms}
                onCheckedChange={(checked) => setAgreedToTerms(checked as boolean)}
                className="mt-1 border-purple-500 data-[state=checked]:bg-purple-600"
              />
              <label htmlFor="agree" className="text-sm text-gray-300 cursor-pointer">
                I have read and agree to the Distribution Agreement terms and conditions. I understand that Royal Banjara Studios will retain 30% of royalties for distribution services.
              </label>
            </div>
          </div>
          
          <DialogFooter className="gap-2 mt-4">
            <Button
              variant="outline"
              onClick={() => {
                setShowSignDialog(false);
                setAgreedToTerms(false);
              }}
              className="border-white/20"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSignAgreement}
              disabled={!agreedToTerms || signing}
              className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
            >
              {signing ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Signing...
                </>
              ) : (
                <>
                  <FileSignature className="w-4 h-4 mr-2" />
                  Sign Agreement
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Agreement Dialog */}
      <Dialog open={showViewDialog} onOpenChange={setShowViewDialog}>
        <DialogContent className="bg-card border-white/10 max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <Eye className="w-5 h-5 text-purple-400" />
              {selectedAgreement?.agreement_type}
            </DialogTitle>
          </DialogHeader>
          
          {selectedAgreement && (
            <div className="space-y-4 mt-4">
              {/* User Info */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-white/5 rounded-lg">
                  <p className="text-xs text-gray-500 mb-1">Artist Name</p>
                  <p className="text-white font-medium flex items-center gap-2">
                    <User className="w-4 h-4 text-purple-400" />
                    {selectedAgreement.user_display_name || 'N/A'}
                  </p>
                </div>
                <div className="p-3 bg-white/5 rounded-lg">
                  <p className="text-xs text-gray-500 mb-1">Label</p>
                  <p className="text-white font-medium flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-pink-400" />
                    {selectedAgreement.user_label_name || 'N/A'}
                  </p>
                </div>
                <div className="p-3 bg-white/5 rounded-lg">
                  <p className="text-xs text-gray-500 mb-1">Email</p>
                  <p className="text-white font-medium flex items-center gap-2">
                    <Mail className="w-4 h-4 text-cyan-400" />
                    {selectedAgreement.user_email || 'N/A'}
                  </p>
                </div>
                <div className="p-3 bg-white/5 rounded-lg">
                  <p className="text-xs text-gray-500 mb-1">Phone</p>
                  <p className="text-white font-medium flex items-center gap-2">
                    <Phone className="w-4 h-4 text-green-400" />
                    {formatPhoneNumber(selectedAgreement.user_phone)}
                  </p>
                </div>
              </div>
              
              {/* Agreement Details */}
              <div className="p-4 bg-purple-500/10 border border-purple-500/30 rounded-xl">
                <h4 className="text-white font-semibold mb-3">Agreement Details</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Royalty Split</span>
                    <span className="text-white">{selectedAgreement.royalty_percentage}% Artist / {100 - selectedAgreement.royalty_percentage}% Platform</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Start Date</span>
                    <span className="text-white">{formatDate(selectedAgreement.start_date)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">End Date</span>
                    <span className="text-white">{formatDate(selectedAgreement.end_date || '')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Status</span>
                    <Badge className={statusColors[selectedAgreement.status]}>{selectedAgreement.status}</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Signed</span>
                    <span className="text-white">
                      {selectedAgreement.signed_at 
                        ? new Date(selectedAgreement.signed_at * 1000).toLocaleDateString()
                        : 'Not Signed'}
                    </span>
                  </div>
                </div>
              </div>
              
              {/* Terms */}
              <div className="bg-white/5 border border-white/10 rounded-xl p-4 max-h-48 overflow-y-auto">
                <pre className="text-xs text-gray-400 whitespace-pre-wrap font-sans">
                  {selectedAgreement.terms || distributionTerms}
                </pre>
              </div>
            </div>
          )}
          
          <DialogFooter className="gap-2 mt-4">
            <Button
              variant="outline"
              onClick={() => setShowViewDialog(false)}
              className="border-white/20"
            >
              Close
            </Button>
            {selectedAgreement?.signed_at && (
              <Button
                onClick={() => selectedAgreement && handleDownloadPDF(selectedAgreement)}
                disabled={downloading[selectedAgreement?._row_id || 0]}
                className="bg-gradient-to-r from-purple-600 to-pink-600"
              >
                {downloading[selectedAgreement?._row_id || 0] ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <Download className="w-4 h-4 mr-2" />
                    Download PDF
                  </>
                )}
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
};

export default Contracts;
