// @ts-nocheck
import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import {
  User, Building2, Mail, Phone, MapPin, ShieldCheck, Calendar,
  Download, FileText, Award, Crown, CheckCircle, XCircle,
  Clock, Globe, Music, IndianRupee, FileSignature, Fingerprint,
  ShieldX, Sparkles, Info, X
} from 'lucide-react';
import jsPDF from 'jspdf';

interface UserProfile {
  _row_id: number;
  user_id: string;
  account_type?: string;
  display_name?: string;
  label_name?: string;
  email?: string;
  phone?: string;
  country?: string;
  bio?: string;
  genre?: string;
  profile_image?: string;
  total_earnings?: number;
  total_streams?: number;
  verification_status?: string;
  verification_code?: string;
  kyc_status?: string;
  kyc_verified_at?: number;
  kyc_document_url?: string;
  kyc_document_type?: string;
  is_blocked?: number;
  block_reason?: string;
  _created_at?: number;
  _created_by?: string;
}

interface UserDetailsDialogProps {
  open: boolean;
  onClose: () => void;
  user: UserProfile | null;
  agreement?: {
    _row_id: number;
    user_id?: string;
    agreement_type?: string;
    royalty_percentage?: number;
    start_date?: string;
    end_date?: string;
    signed_at?: number;
    status?: string;
  };
  tracks?: {
    _row_id: number;
    title: string;
    status: string;
    catalog_id?: string;
    streams?: number;
    earnings?: number;
  }[];
}

export default function UserDetailsDialog({ open, onClose, user, agreement, tracks = [] }: UserDetailsDialogProps) {
  if (!user) return null;

  const isLabel = user.account_type === 'label';
  const formatDate = (timestamp?: number) => {
    if (!timestamp) return 'N/A';
    return new Date(timestamp * 1000).toLocaleDateString('en-IN', { 
      day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' 
    });
  };

  const downloadPDF = () => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    let y = 20;

    // Header
    doc.setFillColor(147, 51, 234);
    doc.rect(0, 0, pageWidth, 50, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.setFont('helvetica', 'bold');
    doc.text('ROYAL BANJARA STUDIOS', pageWidth / 2, 25, { align: 'center' });
    doc.setFontSize(14);
    doc.text('USER COMPLETE DETAILS REPORT', pageWidth / 2, 40, { align: 'center' });

    y = 60;

    // Basic Info Section
    doc.setFillColor(255, 255, 255);
    doc.rect(10, y, pageWidth - 20, 40, 'F');
    doc.setDrawColor(147, 51, 234);
    doc.setLineWidth(1);
    doc.rect(10, y, pageWidth - 20, 40, 'S');

    doc.setTextColor(147, 51, 234);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('BASIC INFORMATION', 20, y + 10);
    y += 20;

    doc.setTextColor(0, 0, 0);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');

    const basicInfo = [
      { label: 'Account Type', value: isLabel ? '🏢 Record Label' : '🎤 Artist' },
      { label: 'Type', value: user.account_type?.toUpperCase() },
      { label: 'User ID', value: user.user_id },
      { label: 'Profile ID', value: `#${user._row_id}` },
      { label: 'Display Name', value: user.display_name || 'N/A' },
    ];

    if (isLabel) {
      basicInfo.push({ label: 'Label Name', value: user.label_name || 'N/A' });
    }

    basicInfo.forEach((info, index) => {
      const x = index % 2 === 0 ? 20 : pageWidth / 2 + 10;
      const rowY = y + Math.floor(index / 2) * 10;
      doc.setFont('helvetica', 'bold');
      doc.text(`${info.label}:`, x, rowY);
      doc.setFont('helvetica', 'normal');
      doc.text(info.value, x + 40, rowY);
    });

    y += 50;

    // Contact Information
    doc.setFillColor(249, 250, 251);
    doc.roundedRect(10, y, pageWidth - 20, 50, 3, 3, 'F');
    doc.setDrawColor(59, 130, 246);
    doc.roundedRect(10, y, pageWidth - 20, 50, 3, 3, 'S');

    doc.setTextColor(59, 130, 246);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('CONTACT INFORMATION', 20, y + 15);
    y += 25;

    doc.setTextColor(0, 0, 0);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');

    const contactInfo = [
      { label: '📧 Email', value: user.email || 'N/A' },
      { label: '📱 Phone', value: user.phone || 'N/A' },
      { label: '🌍 Country', value: user.country || 'N/A' },
      { label: '🎵 Genre', value: user.genre || 'N/A' },
    ];

    contactInfo.forEach((info, index) => {
      const x = index % 2 === 0 ? 20 : pageWidth / 2 + 10;
      const rowY = y + Math.floor(index / 2) * 12;
      doc.text(`${info.label}: ${info.value}`, x, rowY);
    });

    y += 60;

    // Verification Status
    doc.setFillColor(255, 255, 255);
    doc.roundedRect(10, y, pageWidth - 20, 80, 3, 3, 'F');
    doc.setDrawColor(34, 197, 94);
    doc.roundedRect(10, y, pageWidth - 20, 80, 3, 3, 'S');

    doc.setTextColor(34, 197, 94);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('VERIFICATION & KYC STATUS', 20, y + 15);
    y += 25;

    doc.setTextColor(0, 0, 0);
    doc.setFontSize(10);

    const verificationInfo = [
      { label: '✓ Verification Status', value: user.verification_status?.toUpperCase() },
      { label: '📋 Verification Code', value: user.verification_code || 'N/A' },
      { label: '🔍 KYC Status', value: user.kyc_status?.toUpperCase() },
      { label: '📅 KYC Verified At', value: formatDate(user.kyc_verified_at) },
      { label: '📄 KYC Document', value: user.kyc_document_type || 'N/A' },
      { label: '🔗 Document URL', value: user.kyc_document_url ? 'Available' : 'N/A' },
    ];

    verificationInfo.forEach((info, index) => {
      doc.text(`${info.label}: ${info.value}`, 20, y + 10 + index * 10);
    });

    y += 90;

    // Account Status
    doc.setFillColor(248, 250, 252);
    doc.roundedRect(10, y, pageWidth - 20, 40, 3, 3, 'F');
    doc.setDrawColor(100, 116, 139);
    doc.roundedRect(10, y, pageWidth - 20, 40, 3, 3, 'S');

    doc.setTextColor(100, 116, 139);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('ACCOUNT STATUS', 20, y + 15);
    y += 25;

    const blockedColor = [239, 68, 68];
    const activeColor = [34, 197, 94];
    const statusColor = user.is_blocked === 1 ? blockedColor : activeColor;
    doc.setTextColor(statusColor[0], statusColor[1], statusColor[2]);
    doc.setFont('helvetica', 'bold');
    doc.text(`Status: ${user.is_blocked === 1 ? 'BLOCKED' : 'ACTIVE'}`, 20, y + 10);
    doc.setTextColor(0, 0, 0);
    doc.setFont('helvetica', 'normal');
    if (user.is_blocked === 1) {
      doc.text(`Block Reason: ${user.block_reason || 'No reason specified'}`, 20, y + 25);
    }

    y += 50;

    // Statistics
    doc.setFillColor(255, 255, 255);
    doc.roundedRect(10, y, pageWidth - 20, 30, 3, 3, 'F');
    doc.setDrawColor(147, 51, 234);
    doc.roundedRect(10, y, pageWidth - 20, 30, 3, 3, 'S');

    doc.setTextColor(147, 51, 234);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('STATISTICS', 20, y + 15);
    y += 25;

    doc.setTextColor(0, 0, 0);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');

    const statsInfo = [
      { label: '🎵 Total Streams', value: (user.total_streams || 0).toLocaleString() },
      { label: '💰 Total Earnings', value: `₹${(user.total_earnings || 0).toFixed(2)}` },
      { label: '📅 Account Created', value: formatDate(user._created_at) },
    ];

    statsInfo.forEach((info, index) => {
      const x = index % 2 === 0 ? 20 : pageWidth / 2 + 10;
      const rowY = y + Math.floor(index / 2) * 10;
      doc.text(`${info.label}: ${info.value}`, x, rowY);
    });

    y += 60;

    // Agreement Info
    if (agreement) {
      doc.setFillColor(249, 250, 251);
      doc.roundedRect(10, y, pageWidth - 20, 50, 3, 3, 'F');
      doc.setDrawColor(34, 197, 94);
      doc.roundedRect(10, y, pageWidth - 20, 50, 3, 3, 'S');

      doc.setTextColor(34, 197, 94);
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text('DISTRIBUTION AGREEMENT', 20, y + 15);
      y += 25;

      doc.setTextColor(0, 0, 0);
      doc.setFontSize(10);

      const agreementInfo = [
        { label: '📄 Agreement Type', value: agreement.agreement_type },
        { label: '💳 Royalty %', value: `${agreement.royalty_percentage}%` },
        { label: '📅 Start Date', value: agreement.start_date },
        { label: '📅 End Date', value: agreement.end_date },
        { label: '✍️ Signed At', value: formatDate(agreement.signed_at) },
        { label: '📋 Status', value: agreement.status?.toUpperCase() },
      ];

      agreementInfo.forEach((info, index) => {
        const x = index % 2 === 0 ? 20 : pageWidth / 2 + 10;
        const rowY = y + Math.floor(index / 2) * 10;
        doc.text(`${info.label}: ${info.value}`, x, rowY);
      });

      y += 60;
    }

    // Bio
    if (user.bio) {
      doc.setFillColor(255, 255, 255);
      doc.roundedRect(10, y, pageWidth - 20, 40, 3, 3, 'F');
      doc.setDrawColor(100, 116, 139);
      doc.roundedRect(10, y, pageWidth - 20, 40, 3, 3, 'S');

      doc.setTextColor(100, 116, 139);
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text('BIO / DESCRIPTION', 20, y + 15);
      y += 25;

      doc.setTextColor(0, 0, 0);
      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      const bioText = doc.splitTextToSize(user.bio, pageWidth - 40);
      bioText.forEach((line: string) => {
        doc.text(line, 20, y + 10);
        y += 6;
      });

      y += 15;
    }

    // Footer
    doc.setFillColor(147, 51, 234);
    doc.rect(0, 280, pageWidth, 15, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.text('Generated by Royal Banjara Studios Admin Dashboard', pageWidth / 2, 288, { align: 'center' });
    doc.setFontSize(7);
    doc.text(`Generated on: ${new Date().toLocaleString('en-IN')}`, pageWidth / 2, 293, { align: 'center' });

    doc.save(`User_Details_${user.display_name || user.label_name || user.user_id}_${Date.now()}.pdf`);
  };

  const getVerificationBadge = () => {
    switch (user.verification_status) {
      case 'approved':
        return <Badge className="bg-green-500/20 text-green-400 border-green-500/30"><CheckCircle className="w-3 h-3 mr-1" />Approved</Badge>;
      case 'pending':
        return <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30 animate-pulse"><Clock className="w-3 h-3 mr-1" />Pending</Badge>;
      case 'rejected':
        return <Badge className="bg-red-500/20 text-red-400 border-red-500/30"><XCircle className="w-3 h-3 mr-1" />Rejected</Badge>;
      default:
        return <Badge className="bg-gray-500/20 text-gray-400 border-gray-500/30">Unknown</Badge>;
    }
  };

  const getKYCBadge = () => {
    switch (user.kyc_status) {
      case 'verified':
        return <Badge className="bg-green-500/20 text-green-400 border-green-500/30"><Fingerprint className="w-3 h-3 mr-1" />Verified</Badge>;
      case 'pending':
        return <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30"><Clock className="w-3 h-3 mr-1" />Pending</Badge>;
      case 'rejected':
        return <Badge className="bg-red-500/20 text-red-400 border-red-500/30"><XCircle className="w-3 h-3 mr-1" />Rejected</Badge>;
      default:
        return <Badge className="bg-gray-500/20 text-gray-400">Not Submitted</Badge>;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="bg-gradient-to-br from-slate-900 via-purple-900/30 to-slate-900 border-white/10 max-w-4xl max-h-[90vh] overflow-y-auto p-0">
        {/* Header */}
        <div className="sticky top-0 z-10 bg-gradient-to-r from-purple-600/30 via-pink-600/30 to-blue-600/30 backdrop-blur-xl border-b border-white/10 p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${
                isLabel 
                  ? 'bg-gradient-to-br from-orange-500 to-amber-600' 
                  : 'bg-gradient-to-br from-purple-500 to-pink-600'
              }`}>
                {isLabel ? (
                  <Building2 className="w-8 h-8 text-white" />
                ) : (
                  <User className="w-8 h-8 text-white" />
                )}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <DialogTitle className="text-2xl font-bold text-white">
                    {user.display_name || user.label_name || 'Unknown'}
                  </DialogTitle>
                  {isLabel && <Crown className="w-5 h-5 text-orange-400" />}
                  {user.verification_status === 'approved' && <Sparkles className="w-5 h-5 text-green-400 animate-pulse" />}
                </div>
                <p className="text-sm text-gray-400 mt-1">{isLabel ? '🏢 Record Label Account' : '🎤 Artist Account'}</p>
              </div>
            </div>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="w-5 h-5" />
            </Button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Quick Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border-blue-500/30">
              <CardContent className="p-4 text-center">
                <CheckCircle className="w-6 h-6 text-blue-400 mx-auto mb-2" />
                <p className="text-2xl font-bold text-white">{user.verification_status === 'approved' ? '✓' : '⏳'}</p>
                <p className="text-xs text-gray-400">Verification</p>
              </CardContent>
            </Card>
            <Card className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 border-green-500/30">
              <CardContent className="p-4 text-center">
                <Fingerprint className="w-6 h-6 text-green-400 mx-auto mb-2" />
                <p className="text-2xl font-bold text-white">{user.kyc_status === 'verified' ? '✓' : '⏳'}</p>
                <p className="text-xs text-gray-400">KYC Status</p>
              </CardContent>
            </Card>
            <Card className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 border-purple-500/30">
              <CardContent className="p-4 text-center">
                <Music className="w-6 h-6 text-purple-400 mx-auto mb-2" />
                <p className="text-2xl font-bold text-white">{(user.total_streams || 0).toLocaleString()}</p>
                <p className="text-xs text-gray-400">Total Streams</p>
              </CardContent>
            </Card>
            <Card className="bg-gradient-to-br from-amber-500/20 to-orange-500/20 border-amber-500/30">
              <CardContent className="p-4 text-center">
                <IndianRupee className="w-6 h-6 text-amber-400 mx-auto mb-2" />
                <p className="text-2xl font-bold text-white">₹{(user.total_earnings || 0).toFixed(0)}</p>
                <p className="text-xs text-gray-400">Total Earnings</p>
              </CardContent>
            </Card>
          </div>

          {/* Account Information */}
          <Card className="glass-morphism border-white/10">
            <CardContent className="p-5">
              <div className="flex items-center gap-2 mb-4">
                <User className="w-5 h-5 text-purple-400" />
                <h3 className="text-lg font-bold text-white">Account Information</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <InfoRow label="User ID" value={user.user_id} />
                  <InfoRow label="Profile ID" value={`#${user._row_id}`} />
                  <InfoRow label="Account Type" value={
                    <Badge className={isLabel ? "bg-orange-500/20 text-orange-400 border-orange-500/30" : "bg-purple-500/20 text-purple-400 border-purple-500/30"}>
                      {isLabel ? '🏢 Label' : '🎤 Artist'}
                    </Badge>
                  } />
                </div>
                <div className="space-y-2">
                  <InfoRow label="Display Name" value={user.display_name || 'N/A'} />
                  {isLabel && <InfoRow label="Label Name" value={user.label_name || 'N/A'} />}
                  <InfoRow label="Genre" value={user.genre || 'N/A'} />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Contact Information */}
          <Card className="glass-morphism border-white/10">
            <CardContent className="p-5">
              <div className="flex items-center gap-2 mb-4">
                <Mail className="w-5 h-5 text-blue-400" />
                <h3 className="text-lg font-bold text-white">Contact Information</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <InfoRow label="Email" value={user.email || 'N/A'} />
                <InfoRow label="Phone" value={user.phone || 'N/A'} />
                <InfoRow label="Country" value={user.country || 'N/A'} />
                <InfoRow label="Bio" value={user.bio || 'N/A'} />
              </div>
            </CardContent>
          </Card>

          {/* Verification & KYC */}
          <Card className="glass-morphism border-white/10">
            <CardContent className="p-5">
              <div className="flex items-center gap-2 mb-4">
                <ShieldCheck className="w-5 h-5 text-green-400" />
                <h3 className="text-lg font-bold text-white">Verification & KYC Status</h3>
              </div>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl">
                  <div className="flex items-center gap-3">
                    <CheckCircle className="w-6 h-6 text-purple-400" />
                    <div>
                      <p className="text-white font-medium">Account Verification</p>
                      <p className="text-xs text-gray-400">Admin approval status</p>
                    </div>
                  </div>
                  {getVerificationBadge()}
                </div>

                <div className="space-y-3">
                  <InfoRow label="Verification Code" value={user.verification_code || 'N/A'} />
                  <InfoRow label="Verification Date" value={formatDate(user.verified_at)} />
                </div>

                <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl">
                  <div className="flex items-center gap-3">
                    <Fingerprint className="w-6 h-6 text-green-400" />
                    <div>
                      <p className="text-white font-medium">KYC Verification</p>
                      <p className="text-xs text-gray-400">Identity verification status</p>
                    </div>
                  </div>
                  {getKYCBadge()}
                </div>

                <div className="space-y-3">
                  <InfoRow label="KYC Verified At" value={formatDate(user.kyc_verified_at)} />
                  <InfoRow label="Document Type" value={user.kyc_document_type || 'N/A'} />
                  {user.kyc_document_url && (
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-400">Document:</span>
                      <Button size="sm" variant="outline" className="h-7 text-xs border-purple-500/30 text-purple-400" onClick={() => window.open(user.kyc_document_url, '_blank')}>
                        View Document
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Distribution Agreement */}
          {agreement && (
            <Card className="bg-gradient-to-br from-green-500/10 to-emerald-500/10 border-green-500/30">
              <CardContent className="p-5">
                <div className="flex items-center gap-2 mb-4">
                  <FileSignature className="w-5 h-5 text-green-400" />
                  <h3 className="text-lg font-bold text-white">Distribution Agreement</h3>
                  <Badge className="bg-green-500/20 text-green-400 border-green-500/30">
                    {agreement.status === 'active' ? '✅ Active' : agreement.status}
                  </Badge>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <InfoRow label="Agreement Type" value={agreement.agreement_type} />
                  <InfoRow label="Royalty Percentage" value={`${agreement.royalty_percentage}%`} />
                  <InfoRow label="Start Date" value={agreement.start_date} />
                  <InfoRow label="End Date" value={agreement.end_date} />
                  <InfoRow label="Signed At" value={formatDate(agreement.signed_at)} />
                  <InfoRow label="Agreement ID" value={`#${agreement._row_id}`} />
                </div>
              </CardContent>
            </Card>
          )}

          {/* Account Status */}
          <Card className={`glass-morphism border ${
            user.is_blocked === 1 
              ? 'border-red-500/30 bg-red-500/5' 
              : 'border-green-500/30 bg-green-500/5'
          }`}>
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {user.is_blocked === 1 ? (
                    <div className="w-12 h-12 rounded-full bg-red-500/20 flex items-center justify-center">
                      <ShieldX className="w-6 h-6 text-red-400" />
                    </div>
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-green-500/20 flex items-center justify-center">
                      <CheckCircle className="w-6 h-6 text-green-400" />
                    </div>
                  )}
                  <div>
                    <h3 className="text-lg font-bold text-white">
                      {user.is_blocked === 1 ? 'Account Blocked' : 'Account Active'}
                    </h3>
                    <p className="text-xs text-gray-400">
                      {user.is_blocked === 1 
                        ? `Reason: ${user.block_reason || 'Not specified'}` 
                        : 'User can access all platform features'
                      }
                    </p>
                  </div>
                </div>
                {user.is_blocked === 0 && (
                  <Badge className="bg-green-500/20 text-green-400 border-green-500/30">
                    Active
                  </Badge>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Timeline */}
          <Card className="glass-morphism border-white/10">
            <CardContent className="p-5">
              <div className="flex items-center gap-2 mb-4">
                <Calendar className="w-5 h-5 text-blue-400" />
                <h3 className="text-lg font-bold text-white">Account Timeline</h3>
              </div>
              <div className="space-y-4">
                <TimelineItem icon={Globe} label="Account Created" date={formatDate(user._created_at)} />
                {user.verified_at && (
                  <TimelineItem icon={CheckCircle} label="Account Verified" date={formatDate(user.verified_at)} />
                )}
                {user.kyc_verified_at && (
                  <TimelineItem icon={Fingerprint} label="KYC Verified" date={formatDate(user.kyc_verified_at)} />
                )}
                {agreement?.signed_at && (
                  <TimelineItem icon={FileSignature} label="Agreement Signed" date={formatDate(agreement.signed_at)} />
                )}
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="flex gap-3 pt-4 border-t border-white/10">
            <Button onClick={downloadPDF} className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700">
              <Download className="w-4 h-4 mr-2" />
              Download PDF Report
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function InfoRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between py-2 border-b border-white/5 last:border-0">
      <span className="text-sm text-gray-400 min-w-32">{label}</span>
      <span className="text-sm text-white font-medium text-right">{value}</span>
    </div>
  );
}

interface IconProps {
  className?: string;
}

function TimelineItem({ icon: Icon, label, date }: { icon: React.ComponentType<IconProps>, label: string, date: string }) {
  return (
    <div className="flex items-start gap-3">
      <div className="w-8 h-8 rounded-full bg-purple-500/20 flex items-center justify-center flex-shrink-0">
        <Icon className="w-4 h-4 text-purple-400" />
      </div>
      <div className="flex-1">
        <p className="text-sm text-white font-medium">{label}</p>
        <p className="text-xs text-gray-400">{date}</p>
      </div>
    </div>
  );
}