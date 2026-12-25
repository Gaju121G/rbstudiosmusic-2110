// @ts-nocheck
import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Award, 
  Download, 
  Send, 
  CheckCircle, 
  Clock, 
  XCircle, 
  Sparkles,
  Star,
  Shield,
  Trophy,
  Crown,
  Medal,
  Loader,
  FileText,
  Building2,
  Music,
  Users,
  Globe,
  Phone,
  Mail,
  MapPin,
  Info,
  AlertCircle,
  RefreshCw,
  Zap,
  Heart,
  Mic2,
  QrCode
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import db from '@/lib/shared/kliv-database.js';
import auth from '@/lib/shared/kliv-auth.js';
import { sumTrackStreams } from '@/lib/streams';
// NOTE: jspdf + qrcode ab lazy load hote hain (generateCertificatePDF me) — page
// khulne par poori PDF library load nahi hoti, certificate page fast hota hai.

interface CertificateRequest {
  _row_id: number;
  user_id: string;
  user_name?: string;
  user_email?: string;
  label_name?: string;
  account_type?: string;
  certificate_type?: string;
  phone?: string;
  country?: string;
  address?: string;
  achievements?: string;
  tracks_count?: number;
  total_streams?: number;
  status: string;
  rejection_reason?: string;
  approved_at?: number;
  certificate_id?: string;
  _created_at?: number;
}

interface UserProfile {
  user_id: string;
  account_type?: string;
  display_name?: string;
  label_name?: string;
  email?: string;
  phone?: string;
  country?: string;
  bio?: string;
  total_streams?: number;
}

const Certificate = () => {
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [certificateRequest, setCertificateRequest] = useState<CertificateRequest | null>(null);
  const [tracksCount, setTracksCount] = useState(0);
  const [totalStreams, setTotalStreams] = useState(0);
  const [showRequestDialog, setShowRequestDialog] = useState(false);
  const [showCertificateDialog, setShowCertificateDialog] = useState(false);
  
  // Form states
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    country: '',
    address: '',
    achievements: '',
    certificateType: 'artist_label'
  });
  
  const { toast } = useToast();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const user = await auth.getUser();
      if (!user) {
        setLoading(false);
        return;
      }

      const userId = user.userUuid || user.uuid;

      // Fetch user profile
      const profiles = await db.query('user_profiles', { user_id: `eq.${userId}` });
      if (profiles && profiles.length > 0) {
        const profile = profiles[0];
        setUserProfile(profile);
        setFormData(prev => ({
          ...prev,
          name: profile.display_name || profile.label_name || '',
          email: profile.email || '',
          phone: profile.phone || '',
          country: profile.country || 'India'
        }));
      }

      // Fetch tracks count + REAL total streams (tracks ke streams column ka sum —
      // profile ka purana total_streams column stale ho sakta hai)
      const tracks = await db.query('tracks', { _created_by: `eq.${userId}` });
      setTracksCount(tracks?.length || 0);
      const liveStreams = sumTrackStreams(tracks);
      setTotalStreams(liveStreams);

      // Fetch existing certificate request
      const requests = await db.query('certificate_requests', { 
        user_id: `eq.${userId}`,
        order: '_created_at.desc'
      });
      if (requests && requests.length > 0) {
        setCertificateRequest(requests[0]);
      }

    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitRequest = async () => {
    if (!formData.name || !formData.email || !formData.phone) {
      toast({
        title: 'Missing Information',
        description: 'Please fill all required fields',
        variant: 'destructive'
      });
      return;
    }

    setSubmitting(true);
    try {
      const user = await auth.getUser();
      if (!user) return;

      const userId = user.userUuid || user.uuid;

      await db.insert('certificate_requests', {
        user_id: userId,
        user_name: formData.name,
        user_email: formData.email,
        label_name: userProfile?.label_name || formData.name,
        account_type: userProfile?.account_type || 'artist',
        certificate_type: formData.certificateType,
        phone: formData.phone,
        country: formData.country,
        address: formData.address,
        achievements: formData.achievements,
        tracks_count: tracksCount,
        total_streams: totalStreams,
        status: 'pending'
      });

      toast({
        title: '✅ Request Submitted!',
        description: 'Your certificate request has been submitted for review',
      });

      setShowRequestDialog(false);
      fetchData();

    } catch (error) {
      console.error('Error submitting request:', error);
      toast({
        title: 'Error',
        description: 'Failed to submit request. Please try again.',
        variant: 'destructive'
      });
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'rejected': return 'bg-red-500/20 text-red-400 border-red-500/30';
      case 'under_review': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      default: return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved': return <CheckCircle className="w-5 h-5" />;
      case 'rejected': return <XCircle className="w-5 h-5" />;
      case 'under_review': return <RefreshCw className="w-5 h-5 animate-spin" />;
      default: return <Clock className="w-5 h-5" />;
    }
  };

  const generateCertificatePDF = async () => {
    if (!certificateRequest || certificateRequest.status !== 'approved') return;

    // PDF library sirf ab chahiye — abhi load karo (page fast load hota hai isliye)
    const [{ default: jsPDF }, { default: QRCode }] = await Promise.all([import('jspdf'), import('qrcode')]);

    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4'
    });

    // Professional gradient background
    doc.setFillColor(8, 8, 24);
    doc.rect(0, 0, 297, 210, 'F');
    
    // Decorative corner patterns
    doc.setFillColor(147, 51, 234);
    doc.circle(0, 0, 60, 'F');
    doc.setFillColor(236, 72, 153);
    doc.circle(297, 210, 60, 'F');
    doc.setFillColor(147, 51, 234);
    doc.circle(297, 0, 45, 'F');
    doc.setFillColor(236, 72, 153);
    doc.circle(0, 210, 45, 'F');

    // Main decorative border - Outer gold
    doc.setDrawColor(212, 175, 55);
    doc.setLineWidth(3);
    doc.rect(8, 8, 281, 194);
    
    // Inner purple border
    doc.setDrawColor(147, 51, 234);
    doc.setLineWidth(2);
    doc.rect(12, 12, 273, 186);
    
    // Innermost pink accent
    doc.setDrawColor(236, 72, 153);
    doc.setLineWidth(0.8);
    doc.rect(16, 16, 265, 178);
    
    // Corner flourishes
    const corners = [[20, 20], [277, 20], [20, 190], [277, 190]];
    doc.setDrawColor(212, 175, 55);
    doc.setLineWidth(1.5);
    corners.forEach(([x, y]) => {
      doc.circle(x, y, 5, 'S');
      doc.setFillColor(212, 175, 55);
      doc.circle(x, y, 2, 'F');
    });

    // Load and add logo
    try {
      const logoUrl = '/content/brand/rb-logo.png';
      const img = new Image();
      img.crossOrigin = 'anonymous';
      
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
        img.src = logoUrl;
      });
      
      // Create canvas to convert image
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(img, 0, 0);
        const logoData = canvas.toDataURL('image/png');
        doc.addImage(logoData, 'PNG', 133.5, 22, 30, 30);
      }
    } catch (logoError) {
      console.log('Logo could not be loaded for PDF:', logoError);
      // Continue without logo
    }

    // Top decorative line
    doc.setDrawColor(212, 175, 55);
    doc.setLineWidth(0.5);
    doc.line(60, 55, 237, 55);
    
    // Company Logo text with styling
    doc.setTextColor(212, 175, 55);
    doc.setFontSize(11);
    doc.text('★ ROYAL BANJARA STUDIO ★', 148.5, 60, { align: 'center' });
    
    // Main Certificate title with decorations
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(42);
    doc.text('CERTIFICATE', 148.5, 78, { align: 'center' });
    
    // Subtitle with gold color
    doc.setTextColor(212, 175, 55);
    doc.setFontSize(14);
    doc.text('OF OFFICIAL ARTIST/LABEL RECOGNITION', 148.5, 90, { align: 'center' });
    
    // Decorative center element
    doc.setDrawColor(212, 175, 55);
    doc.line(90, 96, 207, 96);
    doc.setFillColor(212, 175, 55);
    doc.circle(148.5, 96, 3, 'F');
    
    // "This is to certify that" text
    doc.setFontSize(12);
    doc.setTextColor(180, 180, 180);
    doc.text('This is to certify that', 148.5, 110, { align: 'center' });

    // Recipient name with gradient effect
    doc.setFontSize(32);
    doc.setTextColor(236, 72, 153);
    doc.text(certificateRequest.user_name || 'Artist Name', 148.5, 128, { align: 'center' });
    
    // Name underline decoration
    const nameWidth = doc.getTextWidth(certificateRequest.user_name || 'Artist Name');
    doc.setDrawColor(236, 72, 153);
    doc.setLineWidth(0.5);
    doc.line(148.5 - nameWidth/2, 132, 148.5 + nameWidth/2, 132);

    // Description text
    doc.setFontSize(11);
    doc.setTextColor(200, 200, 200);
    const displayStreams = Math.max(Number(certificateRequest.total_streams) || 0, totalStreams);
    const text1 = `is officially recognized as a verified ${userProfile?.account_type === 'label' ? 'Record Label' : 'Artist'}`;
    const text2 = 'on Royal Banjara Studio music distribution platform.';
    const text3 = `With ${tracksCount} releases & ${displayStreams.toLocaleString('en-IN')}+ total streams contributing to the global music industry.`;
    doc.text(text1, 148.5, 146, { align: 'center' });
    doc.text(text2, 148.5, 154, { align: 'center' });
    doc.text(text3, 148.5, 162, { align: 'center' });
    
    // Seal/Badge area
    doc.setFillColor(147, 51, 234);
    doc.circle(148.5, 176, 12, 'F');
    doc.setDrawColor(212, 175, 55);
    doc.setLineWidth(1);
    doc.circle(148.5, 176, 12, 'S');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(14);
    doc.text('★', 148.5, 179, { align: 'center' });

    // Generate QR Code with company logo in center - IMPROVED VERSION
    try {
      const logoUrl = '/content/brand/rb-logo.png';
      
      // Create canvas for QR with logo
      const canvas = document.createElement('canvas');
      const qrSize = 140; // Even larger QR size for better scannability
      const logoSize = 30; // Logo size in center
      canvas.width = qrSize;
      canvas.height = qrSize;
      const ctx = canvas.getContext('2d');
      
      // Generate QR code data URL with black color for maximum contrast
      const qrDataUrl = await QRCode.toDataURL(
        JSON.stringify({
          certificateId: certificateRequest.certificate_id || `RBS-${certificateRequest._row_id}`,
          name: certificateRequest.user_name,
          email: certificateRequest.user_email,
          accountType: userProfile?.account_type,
          labelName: certificateRequest.label_name,
          certificateType: certificateRequest.certificate_type,
          tracksCount: certificateRequest.tracks_count,
          totalStreams: Math.max(Number(certificateRequest.total_streams) || 0, totalStreams),
          country: certificateRequest.country,
          phone: certificateRequest.phone,
          status: 'verified',
          issuedDate: new Date(certificateRequest.approved_at || Date.now()).toISOString(),
          platform: 'Royal Banjara Studio'
        }),
        {
          width: qrSize,
          margin: 0,
          color: {
            dark: '#000000',
            light: '#FFFFFF'
          }
        }
      );
      
      // Load both images first
      const qrImg = new Image();
      const logoImg = new Image();
      await Promise.all([
        new Promise<void>((resolve) => {
          qrImg.onload = () => resolve();
          qrImg.src = qrDataUrl;
        }),
        new Promise<void>((resolve) => {
          logoImg.onload = () => resolve();
          logoImg.onerror = () => resolve(); // Continue if logo fails
          logoImg.src = logoUrl;
        })
      ]);
      
      // Draw QR code
      if (ctx) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, qrSize, qrSize);
        ctx.drawImage(qrImg, 0, 0);
        
        // Calculate logo position (center)
        const logoX = (qrSize - logoSize) / 2;
        const logoY = (qrSize - logoSize) / 2;
        
        // Draw white background for logo
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(logoX, logoY, logoSize, logoSize);
        
        // Draw logo
        ctx.drawImage(logoImg, logoX, logoY, logoSize, logoSize);
        
        // Add purple border around QR code
        ctx.strokeStyle = '#9333EA';
        ctx.lineWidth = 3;
        ctx.strokeRect(0, 0, qrSize, qrSize);
        
        // Convert canvas to data URL
        const finalQrDataUrl = canvas.toDataURL('image/png');
        
        // Add QR code to PDF - LARGER SIZE for visibility
        doc.addImage(finalQrDataUrl, 'PNG', 235, 150, 52, 52);
        
        // QR code labels - LARGER TEXT
        doc.setFontSize(9);
        doc.setTextColor(212, 175, 55);
        doc.text('◉ SCAN TO VERIFY', 261, 205, { align: 'center' });
        doc.setFontSize(7);
        doc.setTextColor(100, 100, 100);
        doc.text('Contains All Certificate Data', 261, 209, { align: 'center' });
      }
    } catch (qrError) {
      console.log('QR code generation failed:', qrError);
      console.error(qrError);
    }

    // Certificate ID and Date section
    doc.setFontSize(9);
    doc.setTextColor(147, 51, 234);
    doc.text(`Certificate ID: ${certificateRequest.certificate_id || 'RBS-' + certificateRequest._row_id}`, 80, 192, { align: 'center' });

    const date = new Date(certificateRequest.approved_at ? certificateRequest.approved_at * 1000 : Date.now());
    doc.text(`Issued: ${date.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}`, 217, 192, { align: 'center' });

    // Signature section
    doc.setDrawColor(180, 180, 180);
    doc.setLineWidth(0.3);
    doc.line(105, 198, 192, 198);
    doc.setFontSize(9);
    doc.setTextColor(150, 150, 150);
    doc.text('Authorized Signature - Royal Banjara Studio', 148.5, 203, { align: 'center' });
    
    // Website footer
    doc.setFontSize(8);
    doc.setTextColor(100, 100, 100);
    doc.text('www.rbstudiosmusic.us.ci | Verified Digital Certificate', 148.5, 207, { align: 'center' });

    // Save
    doc.save(`RBS_Certificate_${certificateRequest.user_name?.replace(/\s+/g, '_') || 'certificate'}.pdf`);

    toast({
      title: '📜 Certificate Downloaded!',
      description: 'Your professional certificate has been saved as PDF',
    });
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <Loader className="w-8 h-8 text-purple-500 animate-spin" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="relative overflow-hidden rounded-2xl p-6 sm:p-8">
          <div className="absolute inset-0 bg-gradient-to-r from-yellow-600 via-amber-600 to-orange-500" />
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNIDQwIDAgTCAwIDAgMCA0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLW9wYWNpdHk9IjAuMSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-30" />
          
          <div className="relative flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center shadow-xl bg-white/20 backdrop-blur-sm animate-pulse">
                <Award className="w-8 h-8 text-white" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl sm:text-3xl font-display font-bold text-white">
                    Artist/Label Certificate
                  </h1>
                  <Trophy className="w-6 h-6 text-yellow-200 animate-bounce" />
                </div>
                <p className="text-white/80">
                  🏆 Get your official recognition certificate
                </p>
              </div>
            </div>
          </div>
          
          <div className="absolute top-4 right-4 opacity-20">
            <Medal className="w-24 h-24 text-white animate-float" />
          </div>
        </div>

        {/* Status Card - Show if request exists */}
        {certificateRequest && (
          <Card className="glass-morphism border-white/10 overflow-hidden">
            <div className={`h-1 ${
              certificateRequest.status === 'approved' ? 'bg-gradient-to-r from-green-500 to-emerald-500' :
              certificateRequest.status === 'rejected' ? 'bg-gradient-to-r from-red-500 to-rose-500' :
              certificateRequest.status === 'under_review' ? 'bg-gradient-to-r from-blue-500 to-cyan-500' :
              'bg-gradient-to-r from-yellow-500 to-amber-500'
            }`} />
            <CardContent className="p-6">
              <div className="flex items-center justify-between flex-wrap gap-4">
                <div className="flex items-center gap-4">
                  <div className={`w-14 h-14 rounded-xl flex items-center justify-center ${getStatusColor(certificateRequest.status)}`}>
                    {getStatusIcon(certificateRequest.status)}
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white">Certificate Request Status</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge className={getStatusColor(certificateRequest.status)}>
                        {certificateRequest.status === 'under_review' ? 'Under Review' : 
                         certificateRequest.status.charAt(0).toUpperCase() + certificateRequest.status.slice(1)}
                      </Badge>
                      <span className="text-sm text-gray-400">
                        Submitted {certificateRequest._created_at ? new Date(certificateRequest._created_at * 1000).toLocaleDateString() : 'Recently'}
                      </span>
                    </div>
                    {certificateRequest.status === 'rejected' && certificateRequest.rejection_reason && (
                      <p className="text-sm text-red-400 mt-2">
                        <AlertCircle className="w-4 h-4 inline mr-1" />
                        Reason: {certificateRequest.rejection_reason}
                      </p>
                    )}
                  </div>
                </div>
                
                {certificateRequest.status === 'approved' && (
                  <div className="flex gap-3">
                    <Button 
                      onClick={() => setShowCertificateDialog(true)}
                      className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                    >
                      <Sparkles className="w-4 h-4 mr-2" />
                      View Certificate
                    </Button>
                    <Button 
                      onClick={generateCertificatePDF}
                      variant="outline"
                      className="border-yellow-500/50 text-yellow-400 hover:bg-yellow-500/10"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Download PDF
                    </Button>
                  </div>
                )}
                
                {certificateRequest.status === 'rejected' && (
                  <Button 
                    onClick={() => setShowRequestDialog(true)}
                    className="bg-gradient-to-r from-orange-600 to-red-600"
                  >
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Submit New Request
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Main Content Grid */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Request Certificate Card */}
          <Card className="glass-morphism border-white/10 group hover:border-purple-500/30 transition-all duration-500">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500/30 to-pink-500/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <FileText className="w-6 h-6 text-purple-400" />
                </div>
                <div>
                  <CardTitle className="text-white">Request Certificate</CardTitle>
                  <p className="text-sm text-gray-400">Submit your details for verification</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-white/5 border border-white/10 text-center">
                  <Music className="w-8 h-8 text-purple-400 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-white">{tracksCount}</p>
                  <p className="text-xs text-gray-400">Your Releases</p>
                </div>
                <div className="p-4 rounded-xl bg-white/5 border border-white/10 text-center">
                  <Users className="w-8 h-8 text-pink-400 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-white">{totalStreams.toLocaleString('en-IN')}</p>
                  <p className="text-xs text-gray-400">Total Streams <span className="text-emerald-400">• live from your releases</span></p>
                </div>
              </div>
              
              <div className="p-4 rounded-xl bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/20">
                <p className="text-sm text-gray-300">
                  <Info className="w-4 h-4 inline mr-2 text-purple-400" />
                  Get your official certificate from Royal Banjara Studio. This certificate recognizes you as a verified {userProfile?.account_type === 'label' ? 'Record Label' : 'Artist'} on our platform.
                </p>
              </div>

              {(!certificateRequest || certificateRequest.status === 'rejected') && (
                <Button 
                  onClick={() => setShowRequestDialog(true)}
                  className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 group"
                >
                  <Send className="w-4 h-4 mr-2 group-hover:translate-x-1 transition-transform" />
                  Submit Certificate Request
                </Button>
              )}

              {certificateRequest && certificateRequest.status === 'pending' && (
                <div className="text-center p-4 rounded-xl bg-yellow-500/10 border border-yellow-500/20">
                  <Clock className="w-8 h-8 text-yellow-400 mx-auto mb-2 animate-pulse" />
                  <p className="text-yellow-400 font-medium">Request Pending</p>
                  <p className="text-sm text-gray-400">Your request is waiting for admin approval</p>
                </div>
              )}

              {certificateRequest && certificateRequest.status === 'under_review' && (
                <div className="text-center p-4 rounded-xl bg-blue-500/10 border border-blue-500/20">
                  <RefreshCw className="w-8 h-8 text-blue-400 mx-auto mb-2 animate-spin" />
                  <p className="text-blue-400 font-medium">Under Review</p>
                  <p className="text-sm text-gray-400">Admin is reviewing your details</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Certificate Benefits Card */}
          <Card className="glass-morphism border-white/10 group hover:border-yellow-500/30 transition-all duration-500">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-yellow-500/30 to-orange-500/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Crown className="w-6 h-6 text-yellow-400" />
                </div>
                <div>
                  <CardTitle className="text-white">Certificate Benefits</CardTitle>
                  <p className="text-sm text-gray-400">Why get certified?</p>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {[
                  { icon: Shield, color: 'text-green-400', bg: 'bg-green-500/10', text: 'Official Verification Badge' },
                  { icon: Star, color: 'text-yellow-400', bg: 'bg-yellow-500/10', text: 'Enhanced Profile Visibility' },
                  { icon: Globe, color: 'text-blue-400', bg: 'bg-blue-500/10', text: 'Global Platform Recognition' },
                  { icon: Trophy, color: 'text-purple-400', bg: 'bg-purple-500/10', text: 'Priority Distribution Support' },
                  { icon: Zap, color: 'text-pink-400', bg: 'bg-pink-500/10', text: 'Access to Premium Features' },
                  { icon: Heart, color: 'text-red-400', bg: 'bg-red-500/10', text: 'Community Trust & Credibility' },
                ].map((benefit, idx) => (
                  <div 
                    key={idx}
                    className={`flex items-center gap-3 p-3 rounded-lg ${benefit.bg} border border-white/5 hover:border-white/20 transition-all hover:scale-[1.02]`}
                  >
                    <benefit.icon className={`w-5 h-5 ${benefit.color}`} />
                    <span className="text-white text-sm">{benefit.text}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Certificate Types */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <Card className="glass-morphism border-white/10 hover:border-purple-500/30 transition-all group cursor-pointer">
            <CardContent className="p-6 text-center">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-purple-500/30 to-pink-500/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Mic2 className="w-8 h-8 text-purple-400" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Artist Certificate</h3>
              <p className="text-sm text-gray-400">Official verification as a registered artist on our platform</p>
            </CardContent>
          </Card>

          <Card className="glass-morphism border-white/10 hover:border-yellow-500/30 transition-all group cursor-pointer">
            <CardContent className="p-6 text-center">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-yellow-500/30 to-orange-500/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Building2 className="w-8 h-8 text-yellow-400" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Label Certificate</h3>
              <p className="text-sm text-gray-400">Official verification as a registered record label</p>
            </CardContent>
          </Card>

          <Card className="glass-morphism border-white/10 hover:border-green-500/30 transition-all group cursor-pointer">
            <CardContent className="p-6 text-center">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-green-500/30 to-emerald-500/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Music className="w-8 h-8 text-green-400" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Release Certificate</h3>
              <p className="text-sm text-gray-400">Certificate for each published music release</p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Request Dialog */}
      <Dialog open={showRequestDialog} onOpenChange={setShowRequestDialog}>
        <DialogContent className="bg-card border-white/10 max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <Award className="w-5 h-5 text-yellow-400" />
              Certificate Request Form
            </DialogTitle>
            <DialogDescription className="text-gray-400">
              Fill in your details to request your official certificate
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 mt-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-gray-400">Full Name *</Label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Enter your name"
                  className="bg-white/5 border-white/10"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-gray-400">Email *</Label>
                <Input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                  placeholder="your@email.com"
                  className="bg-white/5 border-white/10"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-gray-400">Phone *</Label>
                <Input
                  value={formData.phone}
                  onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                  placeholder="+91 9876543210"
                  className="bg-white/5 border-white/10"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-gray-400">Country</Label>
                <Select value={formData.country} onValueChange={(val) => setFormData(prev => ({ ...prev, country: val }))}>
                  <SelectTrigger className="bg-white/5 border-white/10">
                    <SelectValue placeholder="Select country" />
                  </SelectTrigger>
                  <SelectContent className="bg-card border-white/10">
                    <SelectItem value="India">🇮🇳 India</SelectItem>
                    <SelectItem value="USA">🇺🇸 USA</SelectItem>
                    <SelectItem value="UK">🇬🇧 UK</SelectItem>
                    <SelectItem value="Canada">🇨🇦 Canada</SelectItem>
                    <SelectItem value="Australia">🇦🇺 Australia</SelectItem>
                    <SelectItem value="Other">🌍 Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-gray-400">Certificate Type</Label>
              <Select value={formData.certificateType} onValueChange={(val) => setFormData(prev => ({ ...prev, certificateType: val }))}>
                <SelectTrigger className="bg-white/5 border-white/10">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-card border-white/10">
                  <SelectItem value="artist_label">🎤 Artist/Label Certificate</SelectItem>
                  <SelectItem value="distribution">📀 Distribution Partner Certificate</SelectItem>
                  <SelectItem value="achievement">🏆 Achievement Certificate</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-gray-400">Address</Label>
              <Input
                value={formData.address}
                onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
                placeholder="Your full address"
                className="bg-white/5 border-white/10"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-gray-400">Achievements / Additional Info</Label>
              <Textarea
                value={formData.achievements}
                onChange={(e) => setFormData(prev => ({ ...prev, achievements: e.target.value }))}
                placeholder="Tell us about your music journey, achievements, etc."
                className="bg-white/5 border-white/10 min-h-24"
              />
            </div>

            <div className="p-4 rounded-xl bg-yellow-500/10 border border-yellow-500/20">
              <p className="text-sm text-yellow-300">
                <Info className="w-4 h-4 inline mr-2" />
                Your request will be reviewed by our team. You'll receive a notification once it's processed.
              </p>
            </div>
          </div>

          <DialogFooter className="mt-6">
            <Button variant="outline" onClick={() => setShowRequestDialog(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleSubmitRequest}
              disabled={submitting}
              className="bg-gradient-to-r from-purple-600 to-pink-600"
            >
              {submitting ? (
                <>
                  <Loader className="w-4 h-4 mr-2 animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4 mr-2" />
                  Submit Request
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Certificate View Dialog */}
      <Dialog open={showCertificateDialog} onOpenChange={setShowCertificateDialog}>
        <DialogContent className="bg-transparent border-none max-w-4xl p-0 overflow-hidden">
          <div className="relative">
            {/* Certificate Design */}
            <div className="bg-gradient-to-br from-gray-900 via-purple-900/50 to-gray-900 p-1 rounded-2xl shadow-2xl shadow-purple-500/20">
              <div className="bg-gradient-to-br from-gray-900 via-[#0a0a1a] to-gray-950 rounded-xl p-8 relative overflow-hidden">
                {/* Animated background effects */}
                <div className="absolute inset-0 overflow-hidden">
                  <div className="absolute top-0 left-0 w-48 h-48 bg-purple-500/15 rounded-full blur-3xl animate-pulse" />
                  <div className="absolute bottom-0 right-0 w-48 h-48 bg-pink-500/15 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 bg-yellow-500/5 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '0.5s' }} />
                  {/* Decorative patterns */}
                  <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNIDQwIDAgTCAwIDAgMCA0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLW9wYWNpdHk9IjAuMDMiIHN0cm9rZS13aWR0aD0iMSIvPjwvcGF0dGVybj48L2RlZnM+PHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0idXJsKCNncmlkKSIvPjwvc3ZnPg==')] opacity-50" />
                </div>
                
                {/* Outer gold border */}
                <div className="absolute inset-2 border-2 border-yellow-500/40 rounded-xl pointer-events-none" />
                {/* Inner purple border */}
                <div className="absolute inset-4 border border-purple-500/30 rounded-lg pointer-events-none" />
                {/* Innermost accent */}
                <div className="absolute inset-6 border border-pink-500/15 rounded-lg pointer-events-none" />
                
                {/* Corner decorations - Gold corner brackets */}
                <div className="absolute top-3 left-3 w-10 h-10 border-l-3 border-t-3 border-yellow-500/70 rounded-tl-md" />
                <div className="absolute top-3 right-3 w-10 h-10 border-r-3 border-t-3 border-yellow-500/70 rounded-tr-md" />
                <div className="absolute bottom-3 left-3 w-10 h-10 border-l-3 border-b-3 border-yellow-500/70 rounded-bl-md" />
                <div className="absolute bottom-3 right-3 w-10 h-10 border-r-3 border-b-3 border-yellow-500/70 rounded-br-md" />
                
                <div className="relative text-center space-y-5 py-6">
                  {/* Company Logo */}
                  <div className="flex items-center justify-center gap-4 mb-4">
                    <img 
                      src="/content/brand/rb-logo.png" 
                      alt="Royal Banjara Studio Logo" 
                      className="w-24 h-24 object-contain drop-shadow-[0_0_15px_rgba(147,51,234,0.5)] animate-float"
                      crossOrigin="anonymous"
                      onError={(e) => {
                        console.log('Logo failed to load');
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  </div>
                  
                  {/* Logo / Header */}
                  <div className="flex items-center justify-center gap-3">
                    <div className="h-px w-16 bg-gradient-to-r from-transparent via-yellow-500 to-transparent" />
                    <Star className="w-5 h-5 text-yellow-400 animate-pulse" />
                    <h2 className="text-yellow-400 text-lg font-display tracking-[0.2em] font-semibold">ROYAL BANJARA STUDIO</h2>
                    <Star className="w-5 h-5 text-yellow-400 animate-pulse" />
                    <div className="h-px w-16 bg-gradient-to-r from-transparent via-yellow-500 to-transparent" />
                  </div>
                  
                  {/* Main Title */}
                  <div className="space-y-2">
                    <h1 className="text-5xl font-display font-bold text-white tracking-wider animate-fade-in drop-shadow-[0_0_30px_rgba(255,255,255,0.2)]">
                      CERTIFICATE
                    </h1>
                    <p className="text-yellow-400/80 tracking-[0.25em] text-sm font-medium">OF OFFICIAL ARTIST/LABEL RECOGNITION</p>
                  </div>
                  
                  {/* Decorative line */}
                  <div className="flex items-center justify-center gap-4 py-2">
                    <div className="h-px w-24 bg-gradient-to-r from-transparent via-purple-500 to-transparent" />
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-yellow-500/20 to-orange-500/20 border border-yellow-500/50 flex items-center justify-center">
                      <Award className="w-6 h-6 text-yellow-400 animate-bounce" />
                    </div>
                    <div className="h-px w-24 bg-gradient-to-r from-transparent via-pink-500 to-transparent" />
                  </div>
                  
                  {/* Certificate text */}
                  <p className="text-gray-400 text-base">This is to certify that</p>
                  
                  {/* Name */}
                  <div className="py-3">
                    <h2 className="text-4xl font-display font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-yellow-400 bg-clip-text text-transparent animate-pulse drop-shadow-lg">
                      {certificateRequest?.user_name || userProfile?.display_name || 'Artist Name'}
                    </h2>
                    {/* Name underline */}
                    <div className="flex justify-center mt-2">
                      <div className="h-0.5 w-48 bg-gradient-to-r from-transparent via-pink-500 to-transparent" />
                    </div>
                  </div>
                  
                  {/* Description */}
                  <div className="max-w-lg mx-auto space-y-2 px-4">
                    <p className="text-gray-300 text-sm">
                      is officially recognized as a verified <span className="text-purple-400 font-semibold">{userProfile?.account_type === 'label' ? 'Record Label' : 'Artist'}</span> on Royal Banjara Studio music distribution platform.
                    </p>
                    <p className="text-gray-400 text-sm">
                      With <span className="text-yellow-400 font-bold">{tracksCount}</span> releases contributing to the global music industry.
                    </p>
                  </div>
                  
                  {/* Badge */}
                  <div className="flex justify-center py-2">
                    <div className="relative">
                      <div className="absolute inset-0 bg-gradient-to-r from-yellow-500 via-orange-500 to-yellow-500 rounded-full blur-lg opacity-30 animate-pulse" />
                      <div className="w-20 h-20 rounded-full bg-gradient-to-br from-yellow-500/20 via-orange-500/20 to-yellow-500/20 border-2 border-yellow-500/60 flex items-center justify-center relative animate-float backdrop-blur-sm">
                        <Trophy className="w-10 h-10 text-yellow-400 drop-shadow-[0_0_10px_rgba(234,179,8,0.5)]" />
                      </div>
                    </div>
                  </div>
                  
                  {/* Footer info */}
                  <div className="pt-2 space-y-1">
                    <p className="text-purple-400 text-sm">
                      Certificate ID: <span className="text-white font-mono tracking-wider">{certificateRequest?.certificate_id || 'RBS-' + (certificateRequest?._row_id || '0000')}</span>
                    </p>
                    <p className="text-gray-500 text-xs">
                      Issued: {certificateRequest?.approved_at 
                        ? new Date(certificateRequest.approved_at * 1000).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
                        : new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </p>
                  </div>
                  
                  {/* Signature */}
                  <div className="pt-4 flex justify-center">
                    <div className="text-center">
                      <div className="w-48 h-px bg-gradient-to-r from-transparent via-gray-500 to-transparent mb-2" />
                      <p className="text-gray-500 text-sm">Authorized Signature</p>
                      <p className="text-gray-600 text-xs mt-1">Royal Banjara Studio</p>
                    </div>
                  </div>
                  
                  {/* Website */}
                  <p className="text-gray-600 text-xs">www.rbstudiosmusic.us.ci • Verified Digital Certificate</p>
                </div>
              </div>
            </div>
            
            {/* Download button */}
            <div className="absolute -bottom-6 left-1/2 -translate-x-1/2">
              <Button 
                onClick={generateCertificatePDF}
                className="bg-gradient-to-r from-yellow-500 via-orange-500 to-yellow-500 text-black font-bold shadow-xl hover:shadow-yellow-500/30 hover:scale-105 transition-all px-6"
              >
                <Download className="w-4 h-4 mr-2" />
                Download PDF
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
};

export default Certificate;
