import React, { useRef, useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Download, Share2, Award, Star, Crown, Sparkles,
  Building2, Shield, Diamond,
  Trophy, Ribbon
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import QRCode from 'qrcode';

interface CertificateData {
  certificateId: string;
  userName: string;
  labelName?: string;
  accountType: 'artist' | 'label';
  issuedDate: string;
  validUntil?: string;
  achievements?: string[];
  tracksCount?: number;
  totalStreams?: number;
  verificationUrl?: string;
}

interface CertificateWithQRProps {
  data: CertificateData;
  isOpen: boolean;
  onClose: () => void;
}

const COMPANY_LOGO = '/content/brand/rb-logo.png';

// Template Types
type TemplateType = 'royal' | 'modern' | 'elegant' | 'premium' | 'diamond' | 'gold';

export default function CertificateWithQR({ data, isOpen, onClose }: CertificateWithQRProps) {
  const certificateRef = useRef<HTMLDivElement>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateType>('premium');
  const [, setLogoLoaded] = useState(false);

  useEffect(() => {
    generateQRCode();
  }, [data.certificateId]);

  const generateQRCode = async () => {
    const verificationUrl = data.verificationUrl || `https://rbstudiosmusic.kliv.site/verify/${data.certificateId}`;
    
    try {
      // Generate QR code
      const qrCanvas = document.createElement('canvas');
      await QRCode.toCanvas(qrCanvas, verificationUrl, {
        width: 150,
        margin: 1,
        color: {
          dark: '#1e1b4b',
          light: '#ffffff'
        },
        errorCorrectionLevel: 'H'
      });

      // Add logo to center
      const ctx = qrCanvas.getContext('2d');
      if (ctx) {
        const logo = new Image();
        logo.crossOrigin = 'anonymous';
        logo.onload = () => {
          const logoSize = 35;
          const centerX = (150 - logoSize) / 2;
          const centerY = (150 - logoSize) / 2;
          
          // White circle background
          ctx.beginPath();
          ctx.arc(75, 75, logoSize / 2 + 5, 0, 2 * Math.PI);
          ctx.fillStyle = '#ffffff';
          ctx.fill();
          
          // Draw logo
          ctx.save();
          ctx.beginPath();
          ctx.arc(75, 75, logoSize / 2, 0, 2 * Math.PI);
          ctx.clip();
          ctx.drawImage(logo, centerX, centerY, logoSize, logoSize);
          ctx.restore();
          
          setQrDataUrl(qrCanvas.toDataURL('image/png'));
          setLogoLoaded(true);
        };
        logo.onerror = () => {
          setQrDataUrl(qrCanvas.toDataURL('image/png'));
          setLogoLoaded(true);
        };
        logo.src = COMPANY_LOGO;
      }
    } catch (error) {
      console.error('Error generating QR code:', error);
    }
  };

  const downloadAsPDF = async () => {
    const pdf = new jsPDF('landscape', 'mm', 'a4');
    const width = pdf.internal.pageSize.getWidth();
    const height = pdf.internal.pageSize.getHeight();

    // Background gradient (simulated with shapes)
    pdf.setFillColor(30, 27, 75); // Dark purple
    pdf.rect(0, 0, width, height, 'F');
    
    // Decorative elements
    pdf.setFillColor(139, 92, 246); // Purple
    pdf.circle(0, 0, 60, 'F');
    pdf.setFillColor(236, 72, 153); // Pink
    pdf.circle(width, height, 80, 'F');
    pdf.setFillColor(245, 158, 11); // Amber
    pdf.circle(width, 0, 40, 'F');
    
    // Border
    pdf.setDrawColor(139, 92, 246);
    pdf.setLineWidth(2);
    pdf.roundedRect(10, 10, width - 20, height - 20, 5, 5, 'S');
    
    // Inner border
    pdf.setDrawColor(236, 72, 153);
    pdf.setLineWidth(0.5);
    pdf.roundedRect(15, 15, width - 30, height - 30, 3, 3, 'S');
    
    // Title
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(32);
    pdf.setFont('helvetica', 'bold');
    pdf.text('CERTIFICATE', width / 2, 40, { align: 'center' });
    
    pdf.setFontSize(16);
    pdf.setTextColor(245, 158, 11);
    pdf.text('OF OFFICIAL REGISTRATION', width / 2, 50, { align: 'center' });
    
    // Royal Banjara Studio text
    pdf.setFontSize(12);
    pdf.setTextColor(200, 200, 200);
    pdf.text('ROYAL BANJARA STUDIO', width / 2, 60, { align: 'center' });
    
    // Recipient name
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(28);
    pdf.setFont('helvetica', 'bold');
    pdf.text(data.userName || data.labelName || 'Unknown', width / 2, 85, { align: 'center' });
    
    // Account type
    pdf.setFontSize(14);
    pdf.setTextColor(139, 92, 246);
    const accountLabel = data.accountType === 'label' ? 'Official Record Label' : 'Verified Artist';
    pdf.text(accountLabel, width / 2, 95, { align: 'center' });
    
    // Certificate details
    pdf.setFontSize(10);
    pdf.setTextColor(180, 180, 180);
    pdf.text(`Certificate ID: ${data.certificateId}`, width / 2, 110, { align: 'center' });
    pdf.text(`Issued: ${data.issuedDate}`, width / 2, 118, { align: 'center' });
    
    // Stats
    if (data.tracksCount || data.totalStreams) {
      pdf.setFontSize(9);
      let statsText = '';
      if (data.tracksCount) statsText += `Tracks: ${data.tracksCount}  |  `;
      if (data.totalStreams) statsText += `Streams: ${(data.totalStreams || 0).toLocaleString()}`;
      pdf.text(statsText, width / 2, 128, { align: 'center' });
    }
    
    // Description text
    pdf.setFontSize(11);
    pdf.setTextColor(200, 200, 200);
    pdf.text(
      'This certificate confirms the official registration and verification',
      width / 2, 145, { align: 'center' }
    );
    pdf.text(
      'with Royal Banjara Studio music distribution platform.',
      width / 2, 152, { align: 'center' }
    );
    
    // Add QR code
    if (qrDataUrl) {
      try {
        pdf.addImage(qrDataUrl, 'PNG', width - 55, height - 55, 40, 40);
        pdf.setFontSize(7);
        pdf.setTextColor(150, 150, 150);
        pdf.text('Scan to verify', width - 35, height - 12, { align: 'center' });
      } catch (e) {
        console.error('Error adding QR to PDF:', e);
      }
    }
    
    // Footer
    pdf.setFontSize(8);
    pdf.setTextColor(100, 100, 100);
    pdf.text('www.rbstudiosmusic.us.ci', width / 2, height - 18, { align: 'center' });
    
    pdf.save(`certificate-${data.certificateId}.pdf`);
  };

  const downloadAsImage = async () => {
    if (!certificateRef.current) return;
    
    // Use html2canvas if available, otherwise create canvas manually
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 800;
    const ctx = canvas.getContext('2d');
    
    if (ctx) {
      // Draw certificate background
      const gradient = ctx.createLinearGradient(0, 0, 1200, 800);
      gradient.addColorStop(0, '#1e1b4b');
      gradient.addColorStop(0.5, '#312e81');
      gradient.addColorStop(1, '#1e1b4b');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 1200, 800);
      
      // Decorative circles
      ctx.fillStyle = 'rgba(139, 92, 246, 0.3)';
      ctx.beginPath();
      ctx.arc(0, 0, 200, 0, 2 * Math.PI);
      ctx.fill();
      
      ctx.fillStyle = 'rgba(236, 72, 153, 0.3)';
      ctx.beginPath();
      ctx.arc(1200, 800, 250, 0, 2 * Math.PI);
      ctx.fill();
      
      // Border
      ctx.strokeStyle = 'rgba(139, 92, 246, 0.5)';
      ctx.lineWidth = 4;
      ctx.strokeRect(30, 30, 1140, 740);
      
      // Text
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 48px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('CERTIFICATE', 600, 100);
      
      ctx.fillStyle = '#f59e0b';
      ctx.font = '24px Arial';
      ctx.fillText('OF OFFICIAL REGISTRATION', 600, 135);
      
      ctx.fillStyle = '#a1a1aa';
      ctx.font = '18px Arial';
      ctx.fillText('ROYAL BANJARA STUDIO', 600, 170);
      
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 42px Arial';
      ctx.fillText(data.userName || data.labelName || 'Unknown', 600, 280);
      
      ctx.fillStyle = '#8b5cf6';
      ctx.font = '20px Arial';
      const accountLabel = data.accountType === 'label' ? 'Official Record Label' : 'Verified Artist';
      ctx.fillText(accountLabel, 600, 320);
      
      ctx.fillStyle = '#a1a1aa';
      ctx.font = '14px Arial';
      ctx.fillText(`Certificate ID: ${data.certificateId}`, 600, 380);
      ctx.fillText(`Issued: ${data.issuedDate}`, 600, 405);
      
      ctx.fillStyle = '#d4d4d8';
      ctx.font = '16px Arial';
      ctx.fillText('This certificate confirms the official registration and verification', 600, 480);
      ctx.fillText('with Royal Banjara Studio music distribution platform.', 600, 505);
      
      // Add QR code
      if (qrDataUrl) {
        const qrImage = new Image();
        qrImage.onload = () => {
          ctx.drawImage(qrImage, 1050, 650, 100, 100);
          ctx.fillStyle = '#71717a';
          ctx.font = '10px Arial';
          ctx.fillText('Scan to verify', 1100, 765);
          
          // Download
          const link = document.createElement('a');
          link.download = `certificate-${data.certificateId}.png`;
          link.href = canvas.toDataURL('image/png');
          link.click();
        };
        qrImage.src = qrDataUrl;
      } else {
        const link = document.createElement('a');
        link.download = `certificate-${data.certificateId}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
      }
    }
  };

  void downloadAsImage;
  const shareCertificate = async () => {
    const shareData = {
      title: 'My Royal Banjara Studio Certificate',
      text: `I'm officially registered with Royal Banjara Studio as a verified ${data.accountType}!`,
      url: data.verificationUrl || `https://rbstudiosmusic.kliv.site/verify/${data.certificateId}`
    };
    
    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        console.log('Share cancelled');
      }
    } else {
      navigator.clipboard.writeText(shareData.url);
    }
  };

  // Template Components
  const renderCertificate = (template: TemplateType) => {
    const templates: Record<TemplateType, React.ReactNode> = {
      royal: (
        <div ref={certificateRef} className="relative bg-gradient-to-br from-indigo-950 via-purple-900 to-indigo-950 rounded-2xl p-8 overflow-hidden">
          <div className="absolute top-0 left-0 w-40 h-40 bg-amber-500/20 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-0 right-0 w-60 h-60 bg-yellow-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
          <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '0.5s' }} />
          
          <div className="absolute inset-4 border-2 border-amber-500/40 rounded-xl" />
          <div className="absolute inset-6 border border-yellow-500/30 rounded-xl" />
          
          <div className="relative z-10 text-center space-y-4">
            <div className="flex justify-center mb-4">
              <Crown className="w-12 h-12 text-yellow-400 animate-bounce" style={{ animationDuration: '2s' }} />
            </div>
            <h1 className="text-5xl font-bold text-white tracking-wider">ROYAL CERTIFICATE</h1>
            <p className="text-yellow-400 text-lg tracking-widest">OFFICIAL REGISTRATION</p>
            <p className="text-gray-400 text-sm tracking-widest">ROYAL BANJARA STUDIO</p>
            <div className="h-px bg-gradient-to-r from-transparent via-yellow-500 to-transparent w-64 mx-auto my-4" />
            <p className="text-gray-300 text-sm">This is to certify that</p>
            <h2 className="text-4xl font-bold text-amber-400 animate-pulse">{data.userName || data.labelName}</h2>
            <Badge className="bg-amber-500/20 text-amber-400 border-amber-500/30 text-sm px-4 py-1">
              <Building2 className="w-4 h-4 mr-1" />
              {data.accountType === 'label' ? 'Official Record Label' : 'Verified Artist'}
            </Badge>
            <div className="grid grid-cols-2 gap-4 max-w-sm mx-auto mt-4">
              <div className="bg-white/5 rounded-lg p-2">
                <p className="text-xs text-gray-400">Certificate ID</p>
                <p className="text-white text-sm font-mono">{data.certificateId}</p>
              </div>
              <div className="bg-white/5 rounded-lg p-2">
                <p className="text-xs text-gray-400">Issued Date</p>
                <p className="text-white text-sm">{data.issuedDate}</p>
              </div>
            </div>
            {qrDataUrl && <img src={qrDataUrl} alt="QR" className="w-20 h-20 mx-auto rounded bg-white p-1 mt-4" />}
            <p className="text-gray-500 text-xs">www.rbstudiosmusic.us.ci</p>
          </div>
        </div>
      ),
      
      modern: (
        <div ref={certificateRef} className="relative bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 rounded-2xl p-8 overflow-hidden">
          <div className="absolute inset-0 bg-grid-pattern opacity-10" />
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500" />
          <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-pink-500 via-purple-500 to-blue-500" />
          
          <div className="relative z-10 text-center space-y-6">
            <div className="flex justify-center">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-2xl animate-pulse">
                <Shield className="w-10 h-10 text-white" />
              </div>
            </div>
            <h1 className="text-4xl font-bold text-white tracking-tight">MODERN CERTIFICATE</h1>
            <p className="text-blue-400 text-sm tracking-widest">ROYAL BANJARA STUDIO</p>
            <div className="bg-white/5 rounded-xl p-6 max-w-md mx-auto backdrop-blur-sm border border-white/10">
              <p className="text-gray-400 text-xs mb-2">This certifies that</p>
              <h2 className="text-3xl font-bold text-white">{data.userName || data.labelName}</h2>
              <Badge className="mt-3 bg-blue-500/20 text-blue-400 border-blue-500/30">
                {data.accountType === 'label' ? 'Official Record Label' : 'Verified Artist'}
              </Badge>
            </div>
            <p className="text-gray-500 text-xs">ID: {data.certificateId} • Issued: {data.issuedDate}</p>
            {qrDataUrl && <img src={qrDataUrl} alt="QR" className="w-20 h-20 mx-auto rounded bg-white p-1" />}
          </div>
        </div>
      ),
      
      elegant: (
        <div ref={certificateRef} className="relative bg-gradient-to-br from-rose-950 via-pink-900 to-rose-950 rounded-2xl p-8 overflow-hidden">
          <div className="absolute top-0 left-0 w-64 h-64 bg-rose-500/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-0 w-64 h-64 bg-pink-500/10 rounded-full blur-3xl" />
          
          <div className="absolute inset-4 border border-rose-500/20 rounded-xl" />
          <div className="absolute inset-8 border border-pink-500/10 rounded-xl" />
          
          <div className="relative z-10 text-center space-y-4">
            <Ribbon className="w-12 h-12 text-pink-400 mx-auto animate-pulse" />
            <h1 className="text-4xl font-serif text-white tracking-widest">ELEGANT CERTIFICATE</h1>
            <p className="text-pink-300 text-sm tracking-widest">OF EXCELLENCE</p>
            <div className="flex items-center justify-center gap-4 my-4">
              <Star className="w-6 h-6 text-yellow-400" />
              <Star className="w-6 h-6 text-yellow-400" />
              <Star className="w-6 h-6 text-yellow-400" />
            </div>
            <p className="text-gray-300 text-sm italic">This is to certify that</p>
            <h2 className="text-3xl font-serif text-rose-300">{data.userName || data.labelName}</h2>
            <Badge className="bg-rose-500/20 text-rose-300 border-rose-500/30 font-serif">
              {data.accountType === 'label' ? 'Official Record Label' : 'Verified Artist'}
            </Badge>
            <p className="text-gray-400 text-xs mt-4">Certificate ID: {data.certificateId}</p>
            <p className="text-gray-400 text-xs">Issued: {data.issuedDate}</p>
            {qrDataUrl && <img src={qrDataUrl} alt="QR" className="w-20 h-20 mx-auto rounded bg-white p-1" />}
          </div>
        </div>
      ),
      
      premium: (
        <div ref={certificateRef} className="relative bg-gradient-to-br from-violet-950 via-purple-900 to-violet-950 rounded-2xl p-8 overflow-hidden">
          <div className="absolute top-0 left-0 w-48 h-48 bg-violet-500/20 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-0 right-0 w-48 h-48 bg-purple-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '0.5s' }} />
          <div className="absolute top-0 right-0 w-32 h-32 bg-pink-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
          
          <div className="absolute inset-4 border-2 border-violet-500/30 rounded-xl" />
          <div className="absolute inset-6 border border-purple-500/20 rounded-xl" />
          
          <div className="relative z-10 text-center space-y-4">
            <div className="flex justify-center gap-2">
              <Sparkles className="w-6 h-6 text-purple-400 animate-pulse" />
              <Diamond className="w-10 h-10 text-cyan-400 animate-pulse" />
              <Sparkles className="w-6 h-6 text-purple-400 animate-pulse" />
            </div>
            <h1 className="text-4xl font-bold text-white tracking-wider">PREMIUM CERTIFICATE</h1>
            <p className="text-purple-400 text-lg tracking-widest">OF VERIFICATION</p>
            <p className="text-gray-400 text-sm tracking-widest">ROYAL BANJARA STUDIO</p>
            <div className="h-px bg-gradient-to-r from-transparent via-purple-500 to-transparent w-48 mx-auto" />
            <p className="text-gray-300 text-sm">This certifies that</p>
            <h2 className="text-3xl font-bold text-cyan-400">{data.userName || data.labelName}</h2>
            <Badge className="bg-purple-500/20 text-purple-400 border-purple-500/30">
              {data.accountType === 'label' ? 'Official Record Label' : 'Verified Artist'}
            </Badge>
            <div className="grid grid-cols-2 gap-4 max-w-sm mx-auto mt-4">
              <div className="bg-white/5 rounded-lg p-2">
                <p className="text-xs text-gray-400">Certificate ID</p>
                <p className="text-white text-sm font-mono">{data.certificateId}</p>
              </div>
              <div className="bg-white/5 rounded-lg p-2">
                <p className="text-xs text-gray-400">Issued Date</p>
                <p className="text-white text-sm">{data.issuedDate}</p>
              </div>
            </div>
            {qrDataUrl && <img src={qrDataUrl} alt="QR" className="w-20 h-20 mx-auto rounded bg-white p-1 mt-4" />}
          </div>
        </div>
      ),
      
      diamond: (
        <div ref={certificateRef} className="relative bg-gradient-to-br from-cyan-950 via-blue-900 to-cyan-950 rounded-2xl p-8 overflow-hidden">
          <div className="absolute top-0 left-0 w-56 h-56 bg-cyan-500/20 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-0 right-0 w-56 h-56 bg-blue-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '0.5s' }} />
          
          <div className="absolute inset-4 border-2 border-cyan-500/40 rounded-xl shadow-lg shadow-cyan-500/20" />
          <div className="absolute inset-8 border border-blue-500/30 rounded-xl" />
          
          <div className="relative z-10 text-center space-y-4">
            <div className="flex justify-center">
              <Diamond className="w-16 h-16 text-cyan-400 animate-pulse" />
            </div>
            <h1 className="text-4xl font-bold text-white tracking-wider">DIAMOND CERTIFICATE</h1>
            <p className="text-cyan-400 text-lg tracking-widest">ELITE VERIFICATION</p>
            <div className="flex items-center justify-center gap-4">
              <Star className="w-5 h-5 text-yellow-400 animate-pulse" />
              <Star className="w-5 h-5 text-yellow-400 animate-pulse" style={{ animationDelay: '0.3s' }} />
              <Star className="w-5 h-5 text-yellow-400 animate-pulse" style={{ animationDelay: '0.6s' }} />
            </div>
            <p className="text-gray-300 text-sm">This certifies that</p>
            <h2 className="text-3xl font-bold text-cyan-400">{data.userName || data.labelName}</h2>
            <Badge className="bg-cyan-500/20 text-cyan-400 border-cyan-500/30">
              {data.accountType === 'label' ? 'Official Record Label' : 'Verified Artist'}
            </Badge>
            <p className="text-gray-400 text-xs mt-4">Certificate ID: {data.certificateId}</p>
            <p className="text-gray-400 text-xs">Issued: {data.issuedDate}</p>
            {qrDataUrl && <img src={qrDataUrl} alt="QR" className="w-20 h-20 mx-auto rounded bg-white p-1" />}
          </div>
        </div>
      ),
      
      gold: (
        <div ref={certificateRef} className="relative bg-gradient-to-br from-yellow-950 via-amber-900 to-yellow-950 rounded-2xl p-8 overflow-hidden">
          <div className="absolute top-0 left-0 w-56 h-56 bg-yellow-500/20 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-0 right-0 w-56 h-56 bg-amber-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '0.5s' }} />
          
          <div className="absolute inset-4 border-2 border-yellow-500/40 rounded-xl" />
          <div className="absolute inset-8 border border-amber-500/30 rounded-xl" />
          
          <div className="relative z-10 text-center space-y-4">
            <div className="flex justify-center">
              <Trophy className="w-16 h-16 text-yellow-400 animate-bounce" style={{ animationDuration: '2s' }} />
            </div>
            <h1 className="text-4xl font-bold text-white tracking-wider">GOLD CERTIFICATE</h1>
            <p className="text-yellow-400 text-lg tracking-widest">PREMIUM VERIFICATION</p>
            <div className="h-px bg-gradient-to-r from-transparent via-yellow-500 to-transparent w-48 mx-auto" />
            <p className="text-gray-300 text-sm">This certifies that</p>
            <h2 className="text-3xl font-bold text-yellow-400">{data.userName || data.labelName}</h2>
            <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30">
              {data.accountType === 'label' ? 'Official Record Label' : 'Verified Artist'}
            </Badge>
            <p className="text-gray-400 text-xs mt-4">Certificate ID: {data.certificateId}</p>
            <p className="text-gray-400 text-xs">Issued: {data.issuedDate}</p>
            {qrDataUrl && <img src={qrDataUrl} alt="QR" className="w-20 h-20 mx-auto rounded bg-white p-1" />}
          </div>
        </div>
      )
    };
    
    return templates[template];
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-slate-900 border-white/10 max-w-5xl max-h-[95vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-white flex items-center gap-2">
            <Award className="w-6 h-6 text-yellow-400" />
            Premium Certificate Collection
          </DialogTitle>
        </DialogHeader>

        <Tabs value={selectedTemplate} onValueChange={(v) => setSelectedTemplate(v as TemplateType)} className="w-full">
          <TabsList className="grid w-full grid-cols-6 bg-white/5 border border-white/10">
            <TabsTrigger value="royal" className="data-[state=active]:bg-amber-600 text-white">
              <Crown className="w-4 h-4 mr-1" /> Royal
            </TabsTrigger>
            <TabsTrigger value="modern" className="data-[state=active]:bg-blue-600 text-white">
              <Shield className="w-4 h-4 mr-1" /> Modern
            </TabsTrigger>
            <TabsTrigger value="elegant" className="data-[state=active]:bg-rose-600 text-white">
              <Ribbon className="w-4 h-4 mr-1" /> Elegant
            </TabsTrigger>
            <TabsTrigger value="premium" className="data-[state=active]:bg-purple-600 text-white">
              <Diamond className="w-4 h-4 mr-1" /> Premium
            </TabsTrigger>
            <TabsTrigger value="diamond" className="data-[state=active]:bg-cyan-600 text-white">
              <Sparkles className="w-4 h-4 mr-1" /> Diamond
            </TabsTrigger>
            <TabsTrigger value="gold" className="data-[state=active]:bg-yellow-600 text-white">
              <Trophy className="w-4 h-4 mr-1" /> Gold
            </TabsTrigger>
          </TabsList>

          <TabsContent value={selectedTemplate} className="mt-4">
            {renderCertificate(selectedTemplate)}
          </TabsContent>
        </Tabs>

        <div className="flex flex-wrap gap-3 mt-6 justify-center">
          <Button onClick={downloadAsPDF} className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700">
            <Download className="w-4 h-4 mr-2" />
            Download PDF
          </Button>
          <Button onClick={shareCertificate} variant="outline" className="border-white/20 hover:border-pink-500/50">
            <Share2 className="w-4 h-4 mr-2" />
            Share Certificate
          </Button>
        </div>

        <style>{`
          @keyframes shimmer {
            0% { background-position: -100% 0; }
            100% { background-position: 200% 0; }
          }
          @keyframes twinkle {
            0%, 100% { opacity: 1; transform: scale(1); }
            50% { opacity: 0.5; transform: scale(0.9); }
          }
          @keyframes pulse-scale {
            0%, 100% { transform: scale(1); }
            50% { transform: scale(1.05); }
          }
          @keyframes gradient-shift {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.7; }
          }
          .animate-shimmer {
            background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
            background-size: 200% 100%;
            animation: shimmer 3s infinite;
          }
          .animate-twinkle {
            animation: twinkle 1.5s ease-in-out infinite;
          }
          .animate-pulse-scale {
            animation: pulse-scale 2s ease-in-out infinite;
          }
          .animate-gradient-shift {
            animation: gradient-shift 3s ease-in-out infinite;
          }
        `}</style>
      </DialogContent>
    </Dialog>
  );
}
