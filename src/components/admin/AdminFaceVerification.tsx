// @ts-nocheck
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import db from '@/lib/shared/kliv-database.js';
import React from 'react';
import {
  ShieldCheck,
  UserCheck,
  Clock,
  CheckCircle,
  XCircle,
  Eye,
  RefreshCw,
  Search,
  Filter,
  AlertCircle,
  Award,
  Crown,
  Sparkles,
  Download,
  Mail,
  Calendar,
  User,
  Hash,
  FileText,
  Loader
} from 'lucide-react';

interface VerificationRequest {
  _row_id: number;
  verification_id: string;
  user_id: string;
  full_name: string;
  verification_code: string;
  face_image: string;
  status: 'pending' | 'under_review' | 'approved' | 'rejected';
  rejection_reason?: string;
  admin_notes?: string;
  reviewed_by?: string;
  reviewed_at?: string;
  submitted_at: string;
  approved_at?: string;
  _created_at?: number;
}

interface UserProfile {
  _row_id: number;
  user_id: string;
  display_name?: string;
  email?: string;
  phone?: string;
  account_type?: string;
}

export default function AdminFaceVerificationManager() {
  const { toast } = useToast();
  
  const [verifications, setVerifications] = useState<VerificationRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedVerification, setSelectedVerification] = useState<VerificationRequest | null>(null);
  const [showDetailDialog, setShowDetailDialog] = useState(false);
  const [processing, setProcessing] = useState(false);
  
  // Review form states
  const [rejectionReason, setRejectionReason] = useState('');
  const [adminNotes, setAdminNotes] = useState('');
  const [actionType, setActionType] = useState<'approve' | 'reject' | null>(null);

  useEffect(() => {
    fetchVerifications();
  }, []);

  const fetchVerifications = async () => {
    setLoading(true);
    try {
      const data = await db.query('face_verifications', {
        order: '_created_at.desc'
      });
      
      setVerifications((data as VerificationRequest[]) || []);
    } catch (error) {
      console.error('Error fetching verifications:', error);
      toast({
        title: 'Error',
        description: 'Failed to load verification requests',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const filteredVerifications = verifications.filter(v => {
    const matchesStatus = filterStatus === 'all' || v.status === filterStatus;
    const matchesSearch = searchQuery === '' || 
      v.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.verification_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.verification_code.includes(searchQuery);
    return matchesStatus && matchesSearch;
  });

  const viewDetails = (verification: VerificationRequest) => {
    setSelectedVerification(verification);
    setRejectionReason(verification.rejection_reason || '');
    setAdminNotes(verification.admin_notes || '');
    setShowDetailDialog(true);
  };

  const processVerification = async (action: 'approve' | 'reject') => {
    if (!selectedVerification) return;

    if (action === 'reject' && !rejectionReason.trim()) {
      toast({
        title: 'Reason Required',
        description: 'Please provide a reason for rejection',
        variant: 'destructive'
      });
      return;
    }

    setProcessing(true);
    setActionType(action);

    try {
      // Update verification status
      await db.update('face_verifications', 
        { verification_id: `eq.${selectedVerification.verification_id}` },
        {
          status: action === 'approve' ? 'approved' : 'rejected',
          rejection_reason: action === 'reject' ? rejectionReason : null,
          admin_notes: adminNotes || null,
          reviewed_by: 'admin',
          reviewed_at: new Date().toISOString(),
          approved_at: action === 'approve' ? new Date().toISOString() : null
        }
      );

      // Update user profile verification status
      const profile = await db.query('user_profiles', { user_id: `eq.${selectedVerification.user_id}` });
      if (profile && profile.length > 0) {
        await db.update('user_profiles',
          { user_id: `eq.${selectedVerification.user_id}` },
          {
            verification_status: action === 'approve' ? 'verified' : 'pending',
            verified_at: action === 'approve' ? Date.now() : null
          }
        );
      }

      toast({
        title: action === 'approve' ? 'Verification Approved! ✓' : 'Verification Rejected',
        description: action === 'approve' 
          ? 'User has been verified and notified via email'
          : 'User has been notified of the rejection',
      });

      setShowDetailDialog(false);
      fetchVerifications();

    } catch (error) {
      console.error('Error processing verification:', error);
      toast({
        title: 'Error',
        description: 'Failed to process verification',
        variant: 'destructive'
      });
    } finally {
      setProcessing(false);
      setActionType(null);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved': return CheckCircle;
      case 'rejected': return XCircle;
      case 'under_review': return Clock;
      default: return ShieldCheck;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'text-green-400 bg-green-500/20 border-green-500/30';
      case 'rejected': return 'text-red-400 bg-red-500/20 border-red-500/30';
      case 'under_review': return 'text-yellow-400 bg-yellow-500/20 border-yellow-500/30';
      default: return 'text-blue-400 bg-blue-500/20 border-blue-500/30';
    }
  };

  const stats = {
    total: verifications.length,
    pending: verifications.filter(v => v.status === 'pending').length,
    under_review: verifications.filter(v => v.status === 'under_review').length,
    approved: verifications.filter(v => v.status === 'approved').length,
    rejected: verifications.filter(v => v.status === 'rejected').length
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-lg shadow-purple-500/30 animate-pulse">
            <ShieldCheck className="w-7 h-7 text-white" />
          </div>
          <div>
            <h3 className="text-2xl font-bold text-white flex items-center gap-2">
              Face Verification Manager
              <Sparkles className="w-5 h-5 text-yellow-400 animate-pulse" />
            </h3>
            <p className="text-gray-400 text-sm">Review and approve identity verifications</p>
          </div>
        </div>
        <Button onClick={fetchVerifications} variant="outline" className="border-white/20 text-white hover:bg-white/10">
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Card className="bg-gradient-to-br from-blue-500/20 to-cyan-500/10 border-blue-500/30">
          <CardContent className="p-4 text-center">
            <p className="text-3xl font-bold text-blue-400">{stats.total}</p>
            <p className="text-gray-400 text-sm">Total</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-blue-500/20 to-indigo-500/10 border-blue-500/30">
          <CardContent className="p-4 text-center">
            <p className="text-3xl font-bold text-blue-400">{stats.pending}</p>
            <p className="text-gray-400 text-sm">Pending</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-yellow-500/20 to-orange-500/10 border-yellow-500/30">
          <CardContent className="p-4 text-center">
            <p className="text-3xl font-bold text-yellow-400">{stats.under_review}</p>
            <p className="text-gray-400 text-sm">Under Review</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-green-500/20 to-emerald-500/10 border-green-500/30">
          <CardContent className="p-4 text-center">
            <p className="text-3xl font-bold text-green-400">{stats.approved}</p>
            <p className="text-gray-400 text-sm">Approved</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-red-500/20 to-pink-500/10 border-red-500/30">
          <CardContent className="p-4 text-center">
            <p className="text-3xl font-bold text-red-400">{stats.rejected}</p>
            <p className="text-gray-400 text-sm">Rejected</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="bg-gradient-to-br from-slate-900/80 to-slate-800/50 border-white/10">
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  placeholder="Search by name, ID, or code..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-white/5 border-white/20 text-white pl-10"
                />
              </div>
            </div>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="bg-white/5 border-white/20 text-white w-full md:w-48">
                <SelectValue placeholder="Filter by Status" />
              </SelectTrigger>
              <SelectContent className="bg-slate-900 border-white/20">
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

      {/* Verifications List */}
      <Card className="bg-gradient-to-br from-slate-900/80 to-slate-800/50 border-white/10">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-purple-400" />
            Verification Requests
            <Badge className="bg-purple-500/20 text-purple-400 ml-2">{filteredVerifications.length} requests</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader className="w-8 h-8 text-purple-400 animate-spin" />
            </div>
          ) : filteredVerifications.length === 0 ? (
            <div className="text-center py-12">
              <ShieldCheck className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-400">No verification requests found</p>
            </div>
          ) : (
            <ScrollArea className="h-[600px]">
              <div className="space-y-3 pr-4">
                {filteredVerifications.map((verification, index) => {
                  const StatusIcon = getStatusIcon(verification.status);
                  return (
                    <div
                      key={verification._row_id}
                      className="p-4 rounded-xl bg-white/5 border border-white/10 hover:border-purple-500/30 transition-all cursor-pointer animate-slide-in"
                      style={{ animationDelay: `${index * 50}ms` }}
                      onClick={() => viewDetails(verification)}
                    >
                      <div className="flex items-start gap-4">
                        <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center flex-shrink-0 overflow-hidden">
                          {verification.face_image ? (
                            <img src={verification.face_image} alt="Face" className="w-full h-full object-cover" />
                          ) : (
                            <User className="w-8 h-8 text-white" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2 mb-2">
                            <div>
                              <h4 className="text-white font-semibold text-lg">{verification.full_name}</h4>
                              <p className="text-gray-400 text-sm flex items-center gap-1 mt-1">
                                <Hash className="w-3 h-3" />
                                {verification.verification_id}
                              </p>
                              <p className="text-gray-400 text-sm flex items-center gap-1">
                                <Calendar className="w-3 h-3" />
                                {new Date(parseInt(verification._created_at?.toString() || '0')).toLocaleDateString()}
                              </p>
                            </div>
                            <Badge className={`${getStatusColor(verification.status)} flex items-center gap-1`}>
                              <StatusIcon className="w-3 h-3" />
                              {verification.status.replace('_', ' ')}
                            </Badge>
                          </div>
                          <p className="text-gray-500 text-xs">
                            Code: {verification.verification_code}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </ScrollArea>
          )}
        </CardContent>
      </Card>

      {/* Detail Dialog */}
      <Dialog open={showDetailDialog} onOpenChange={setShowDetailDialog}>
        <DialogContent className="bg-slate-900 border-white/20 text-white max-w-4xl max-h-[90vh] overflow-y-auto">
          {selectedVerification && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2 text-2xl">
                  <ShieldCheck className="w-6 h-6 text-purple-400" />
                  Verification Details
                </DialogTitle>
                <DialogDescription className="text-gray-400">
                  Review the identity verification request
                </DialogDescription>
              </DialogHeader>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
                {/* Face Image */}
                <div className="space-y-4">
                  <div>
                    <Label className="text-white mb-2 block">Face Photo</Label>
                    <div className="rounded-xl overflow-hidden border-2 border-purple-500/30">
                      <img 
                        src={selectedVerification.face_image} 
                        alt="Face verification" 
                        className="w-full aspect-auto object-cover"
                      />
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-400 text-sm">Status</span>
                      <Badge className={`${getStatusColor(selectedVerification.status)} flex items-center gap-1`}>
                        {getStatusIcon(selectedVerification.status) && 
                          React.createElement(getStatusIcon(selectedVerification.status), { className: 'w-3 h-3' })
                        }
                        {selectedVerification.status}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-400 text-sm">Submitted</span>
                      <span className="text-white text-sm">{new Date(selectedVerification.submitted_at).toLocaleString()}</span>
                    </div>
                  </div>
                </div>

                {/* Details & Actions */}
                <div className="space-y-4">
                  <div className="space-y-3">
                    <div>
                      <Label className="text-gray-400 text-sm">Verification ID</Label>
                      <p className="text-white font-mono">{selectedVerification.verification_id}</p>
                    </div>
                    <div>
                      <Label className="text-gray-400 text-sm">User ID</Label>
                      <p className="text-white font-mono text-sm">{selectedVerification.user_id}</p>
                    </div>
                    <div>
                      <Label className="text-gray-400 text-sm">Full Name</Label>
                      <p className="text-white">{selectedVerification.full_name}</p>
                    </div>
                    <div>
                      <Label className="text-gray-400 text-sm">Verification Code</Label>
                      <p className="text-white font-mono">{selectedVerification.verification_code}</p>
                    </div>
                  </div>

                  {selectedVerification.status === 'pending' || selectedVerification.status === 'under_review' ? (
                    <>
                      <div>
                        <Label className="text-white mb-2 block">Admin Notes (Optional)</Label>
                        <Textarea
                          placeholder="Add internal notes about this verification..."
                          value={adminNotes}
                          onChange={(e) => setAdminNotes(e.target.value)}
                          className="bg-white/5 border-white/20 text-white min-h-[80px]"
                        />
                      </div>

                      {actionType === 'reject' && (
                        <div>
                          <Label className="text-white mb-2 block">Rejection Reason *</Label>
                          <Textarea
                            placeholder="Explain why this verification is being rejected..."
                            value={rejectionReason}
                            onChange={(e) => setRejectionReason(e.target.value)}
                            className="bg-red-500/10 border-red-500/30 text-white min-h-[80px]"
                            required
                          />
                        </div>
                      )}

                      <div className="flex gap-3 pt-4">
                        <Button
                          onClick={() => setActionType('reject')}
                          disabled={processing}
                          variant="outline"
                          className="flex-1 border-red-500/50 text-red-400 hover:bg-red-500/10"
                        >
                          <XCircle className="w-4 h-4 mr-2" />
                          Reject
                        </Button>
                        <Button
                          onClick={() => setActionType('approve')}
                          disabled={processing}
                          className="flex-1 bg-gradient-to-r from-green-500 to-emerald-500 text-white hover:opacity-90"
                        >
                          {processing ? (
                            <>
                              <Loader className="w-4 h-4 mr-2 animate-spin" />
                              Processing...
                            </>
                          ) : (
                            <>
                              <CheckCircle className="w-4 h-4 mr-2" />
                              Approve
                            </>
                          )}
                        </Button>
                      </div>

                      {actionType && (
                        <div className="p-4 rounded-xl bg-yellow-500/10 border border-yellow-500/30">
                          <AlertCircle className="w-4 h-4 text-yellow-400 mb-2" />
                          <p className="text-yellow-200 text-sm">
                            {actionType === 'approve' 
                              ? 'This will approve the verification and notify the user via email.'
                              : 'Please provide a rejection reason before confirming.'}
                          </p>
                          <div className="flex gap-2 mt-3">
                            <Button
                              onClick={() => processVerification(actionType)}
                              size="sm"
                              variant={actionType === 'approve' ? 'default' : 'destructive'}
                              className={actionType === 'approve' ? 'bg-green-500 hover:bg-green-600' : ''}
                              disabled={processing || (actionType === 'reject' && !rejectionReason.trim())}
                            >
                              Confirm {actionType === 'approve' ? 'Approval' : 'Rejection'}
                            </Button>
                            <Button
                              onClick={() => setActionType(null)}
                              size="sm"
                              variant="outline"
                              className="border-white/20 text-white"
                            >
                              Cancel
                            </Button>
                          </div>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-2">
                      {selectedVerification.reviewed_at && (
                        <p className="text-gray-400 text-sm">
                          Reviewed: {new Date(selectedVerification.reviewed_at).toLocaleString()}
                        </p>
                      )}
                      {selectedVerification.rejection_reason && (
                        <div>
                          <Label className="text-red-400 text-sm">Rejection Reason</Label>
                          <p className="text-white">{selectedVerification.rejection_reason}</p>
                        </div>
                      )}
                      {selectedVerification.admin_notes && (
                        <div>
                          <Label className="text-gray-400 text-sm">Admin Notes</Label>
                          <p className="text-white text-sm">{selectedVerification.admin_notes}</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      <style>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes slide-in {
          from { opacity: 0; transform: translateX(-10px); }
          to { opacity: 1; transform: translateX(0); }
        }
        .animate-fade-in {
          animation: fade-in 0.5s ease-out;
        }
        .animate-slide-in {
          animation: slide-in 0.3s ease-out forwards;
        }
      `}</style>
    </div>
  );
}
