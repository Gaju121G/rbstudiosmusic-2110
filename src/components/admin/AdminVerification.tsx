// @ts-nocheck
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from '@/hooks/use-toast';
import db from '@/lib/shared/kliv-database.js';
import {
  Shield,
  CheckCircle,
  XCircle,
  Clock,
  RefreshCw,
  Search,
  Filter,
  MoreVertical,
  Eye,
  Mail,
  Music,
  Building2,
  AlertCircle,
  Sparkles,
  ExternalLink,
  Instagram,
  Youtube
} from 'lucide-react';
import InstagramBlueTick from '@/components/ui/verification-badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface VerificationRequest {
  _row_id?: number;
  user_id?: string;
  user_email?: string;
  account_type?: string;
  display_name?: string;
  label_name?: string;
  verification_status?: string;
  verification_code?: string;
  spotify_url?: string;
  instagram_url?: string;
  youtube_url?: string;
  website_url?: string;
  admin_notes?: string;
  kyc_status?: string;
  total_streams?: number;
  total_earnings?: number;
  _created_at?: number;
}

const AdminVerification = () => {
  const [requests, setRequests] = useState<VerificationRequest[]>([]);
  const [filteredRequests, setFilteredRequests] = useState<VerificationRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [accountTypeFilter, setAccountTypeFilter] = useState<string>('all');
  
  // Dialog state
  const [selectedRequest, setSelectedRequest] = useState<VerificationRequest | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [showViewDialog, setShowViewDialog] = useState(false);

  useEffect(() => {
    fetchVerificationRequests();
  }, []);

  useEffect(() => {
    filterRequests();
  }, [searchQuery, statusFilter, accountTypeFilter, requests]);

  const fetchVerificationRequests = async () => {
    setLoading(true);
    try {
      const profiles = await db.query('user_profiles', {});
      
      if (profiles && profiles.length > 0) {
        // Filter users with verification requests
        const verificationRequests = profiles.filter(p => 
          p.verification_status && p.verification_status !== 'not_sent'
        );
        setRequests(verificationRequests);
      }
    } catch (error) {
      console.error('Error fetching verification requests:', error);
      toast({
        title: 'Error',
        description: 'Failed to fetch verification requests',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const filterRequests = () => {
    let filtered = [...requests];

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(r => 
        r.display_name?.toLowerCase().includes(query) ||
        r.label_name?.toLowerCase().includes(query) ||
        r.user_email?.toLowerCase().includes(query) ||
        r.verification_code?.toLowerCase().includes(query)
      );
    }

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(r => r.verification_status === statusFilter);
    }

    // Account type filter
    if (accountTypeFilter !== 'all') {
      filtered = filtered.filter(r => r.account_type === accountTypeFilter);
    }

    // Sort by created_at (newest first)
    filtered.sort((a, b) => (b._created_at || 0) - (a._created_at || 0));

    setFilteredRequests(filtered);
  };

  const handleApprove = async (request: VerificationRequest) => {
    if (!confirm('Are you sure you want to approve this verification request?')) {
      return;
    }

    setActionLoading(true);
    try {
      await db.update('user_profiles', { _row_id: `eq.${request._row_id}` }, {
        verification_status: 'approved',
        is_verified: 1,
        verified_at: Math.floor(Date.now() / 1000),
        admin_notes: request.admin_notes
      });

      toast({
        title: 'Verification Approved! ✅',
        description: `${request.display_name || request.label_name} has been verified`
      });

      await fetchVerificationRequests();
      setShowViewDialog(false);
    } catch (error) {
      console.error('Approval error:', error);
      toast({
        title: 'Error',
        description: 'Failed to approve verification',
        variant: 'destructive'
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async () => {
    if (!rejectionReason.trim()) {
      toast({
        title: 'Reason Required',
        description: 'Please provide a reason for rejection',
        variant: 'destructive'
      });
      return;
    }

    setActionLoading(true);
    try {
      await db.update('user_profiles', { _row_id: `eq.${selectedRequest?._row_id}` }, {
        verification_status: 'rejected',
        is_verified: 0,
        admin_notes: rejectionReason
      });

      toast({
        title: 'Verification Rejected',
        description: 'The user has been notified'
      });

      setRejectionReason('');
      setShowRejectDialog(false);
      setShowViewDialog(false);
      await fetchVerificationRequests();
    } catch (error) {
      console.error('Rejection error:', error);
      toast({
        title: 'Error',
        description: 'Failed to reject verification',
        variant: 'destructive'
      });
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const statusStyles: Record<string, { bg: string; text: string; label: string }> = {
      under_review: { bg: 'bg-yellow-500/20', text: 'text-yellow-400', label: 'Under Review' },
      pending_approval: { bg: 'bg-blue-500/20', text: 'text-blue-400', label: 'Pending Approval' },
      pending: { bg: 'bg-blue-500/20', text: 'text-blue-400', label: 'Pending' },
      approved: { bg: 'bg-green-500/20', text: 'text-green-400', label: 'Approved' },
      rejected: { bg: 'bg-red-500/20', text: 'text-red-400', label: 'Rejected' },
    };

    const style = statusStyles[status || ''] || statusStyles.under_review;
    
    return (
      <Badge className={`${style.bg} ${style.text} border-0`}>
        {style.label}
      </Badge>
    );
  };

  const openViewDialog = (request: VerificationRequest) => {
    setSelectedRequest(request);
    setShowViewDialog(true);
  };

  const openRejectDialog = (request: VerificationRequest) => {
    setSelectedRequest(request);
    setRejectionReason('');
    setShowRejectDialog(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white flex items-center gap-3">
            <Shield className="w-8 h-8 text-blue-400" />
            Verification Requests
            <InstagramBlueTick size="lg" />
          </h1>
          <p className="text-gray-400 mt-1">
            Manage artist and label verification requests
          </p>
        </div>
        <Button
          onClick={fetchVerificationRequests}
          disabled={refreshing}
          variant="outline"
          className="border-white/20 hover:bg-white/5"
        >
          <RefreshCw className={`w-4 h-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border-blue-500/30">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Total Requests</p>
                <p className="text-2xl font-bold text-white">{filteredRequests.length}</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center">
                <Music className="w-5 h-5 text-blue-400" />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-gradient-to-br from-yellow-500/10 to-orange-500/10 border-yellow-500/30">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Pending Review</p>
                <p className="text-2xl font-bold text-white">
                  {filteredRequests.filter(r => r.verification_status === 'under_review' || r.verification_status === 'pending' || r.verification_status === 'pending_approval').length}
                </p>
              </div>
              <div className="w-10 h-10 rounded-full bg-yellow-500/20 flex items-center justify-center">
                <Clock className="w-5 h-5 text-yellow-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-500/10 to-emerald-500/10 border-green-500/30">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Verified</p>
                <p className="text-2xl font-bold text-white">
                  {filteredRequests.filter(r => r.verification_status === 'approved').length}
                </p>
              </div>
              <div className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center">
                <CheckCircle className="w-5 h-5 text-green-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-red-500/10 to-pink-500/10 border-red-500/30">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Rejected</p>
                <p className="text-2xl font-bold text-white">
                  {filteredRequests.filter(r => r.verification_status === 'rejected').length}
                </p>
              </div>
              <div className="w-10 h-10 rounded-full bg-red-500/20 flex items-center justify-center">
                <XCircle className="w-5 h-5 text-red-400" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="glass-morphism">
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Search by name, email, or verification code..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-white/5 border-white/10 focus:border-blue-500 pl-10"
              />
            </div>
            
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="bg-white/5 border-white/10 w-[180px]">
                <Filter className="w-4 h-4 mr-2 text-gray-400" />
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent className="bg-card border-white/10">
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="under_review">Under Review</SelectItem>
                <SelectItem value="pending_approval">Pending Approval</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>

            <Select value={accountTypeFilter} onValueChange={setAccountTypeFilter}>
              <SelectTrigger className="bg-white/5 border-white/10 w-[180px]">
                <Filter className="w-4 h-4 mr-2 text-gray-400" />
                <SelectValue placeholder="Account Type" />
              </SelectTrigger>
              <SelectContent className="bg-card border-white/10">
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="artist">Artist</SelectItem>
                <SelectItem value="label">Label</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Verification Requests List */}
      <Card className="glass-morphism">
        <CardContent className="p-0">
          {loading ? (
            <div className="p-12 text-center">
              <div className="w-12 h-12 mx-auto mb-4 relative">
                <div className="w-full h-full border-4 border-blue-500/30 rounded-full" />
                <div className="absolute inset-0 w-full h-full border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
              </div>
              <p className="text-gray-400">Loading verification requests...</p>
            </div>
          ) : filteredRequests.length === 0 ? (
            <div className="p-12 text-center">
              <AlertCircle className="w-12 h-12 mx-auto mb-4 text-gray-600" />
              <p className="text-gray-400">No verification requests found</p>
            </div>
          ) : (
            <div className="divide-y divide-white/10">
              {filteredRequests.map((request) => (
                <div
                  key={request._row_id}
                  className="p-4 hover:bg-white/5 transition-colors"
                >
                  <div className="flex items-start gap-4">
                    {/* Avatar/Icon */}
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500/20 to-cyan-500/20 flex items-center justify-center flex-shrink-0">
                      {request.account_type === 'label' ? (
                        <Building2 className="w-6 h-6 text-cyan-400" />
                      ) : (
                        <Music className="w-6 h-6 text-blue-400" />
                      )}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-white truncate">
                          {request.display_name || request.label_name || 'Unknown'}
                        </h3>
                        {request.verification_status === 'approved' && (
                          <InstagramBlueTick size="md" />
                        )}
                      </div>
                      <p className="text-sm text-gray-400 truncate">{request.user_email}</p>
                      
                      <div className="flex flex-wrap items-center gap-2 mt-2">
                        {getStatusBadge(request.verification_status || 'pending')}
                        <Badge variant="outline" className="border-white/20 capitalize">
                          {request.account_type}
                        </Badge>
                        {request.verification_code && (
                          <Badge variant="outline" className="border-purple-500/30 text-purple-400 font-mono text-xs">
                            {request.verification_code}
                          </Badge>
                        )}
                      </div>

                      {request.verification_status !== 'approved' && (
                        <p className="text-xs text-gray-500 mt-2">
                          Total Streams: {request.total_streams?.toLocaleString() || 0} | 
                          Earnings: ₹{request.total_earnings?.toFixed(2) || 0}
                        </p>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => openViewDialog(request)}
                        className="border-white/20 hover:bg-white/5"
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                      
                      {request.verification_status !== 'approved' && request.verification_status !== 'rejected' && (
                        <>
                          <Button
                            size="sm"
                            onClick={() => handleApprove(request)}
                            disabled={actionLoading}
                            className="bg-green-600 hover:bg-green-700"
                          >
                            <CheckCircle className="w-4 h-4 mr-1" />
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => openRejectDialog(request)}
                            disabled={actionLoading}
                          >
                            <XCircle className="w-4 h-4 mr-1" />
                            Reject
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* View Details Dialog */}
      <Dialog open={showViewDialog} onOpenChange={setShowViewDialog}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto bg-card border-white/10">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Eye className="w-5 h-5 text-blue-400" />
              Verification Request Details
            </DialogTitle>
            <DialogDescription className="text-gray-400">
              Review this verification request in detail
            </DialogDescription>
          </DialogHeader>

          {selectedRequest && (
            <div className="space-y-4 mt-4">
              {/* Basic Info */}
              <Card className="bg-white/5 border-white/10">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-blue-400" />
                    Basic Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <p className="text-xs text-gray-500">Name</p>
                      <p className="text-sm text-white font-medium flex items-center gap-2">
                        {selectedRequest.display_name || selectedRequest.label_name || 'N/A'}
                        {selectedRequest.verification_status === 'approved' && (
                          <InstagramBlueTick size="sm" />
                        )}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Email</p>
                      <p className="text-sm text-white">{selectedRequest.user_email || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Account Type</p>
                      <p className="text-sm text-white capitalize">{selectedRequest.account_type || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Verification Code</p>
                      <p className="text-sm text-white font-mono">{selectedRequest.verification_code || 'N/A'}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Social Media Links */}
              <Card className="bg-white/5 border-white/10">
                <CardHeader>
                  <CardTitle className="text-lg">Social Media Profiles</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {selectedRequest.spotify_url && (
                    <div className="flex items-center gap-2">
                      <Music className="w-4 h-4 text-green-400" />
                      <a
                        href={selectedRequest.spotify_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-blue-400 hover:underline truncate"
                      >
                        {selectedRequest.spotify_url}
                      </a>
                      <ExternalLink className="w-3 h-3 text-gray-500" />
                    </div>
                  )}
                  {selectedRequest.instagram_url && (
                    <div className="flex items-center gap-2">
                      <Instagram className="w-4 h-4 text-pink-400" />
                      <a
                        href={selectedRequest.instagram_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-blue-400 hover:underline truncate"
                      >
                        {selectedRequest.instagram_url}
                      </a>
                      <ExternalLink className="w-3 h-3 text-gray-500" />
                    </div>
                  )}
                  {selectedRequest.youtube_url && (
                    <div className="flex items-center gap-2">
                      <Youtube className="w-4 h-4 text-red-400" />
                      <a
                        href={selectedRequest.youtube_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-blue-400 hover:underline truncate"
                      >
                        {selectedRequest.youtube_url}
                      </a>
                      <ExternalLink className="w-3 h-3 text-gray-500" />
                    </div>
                  )}
                  {selectedRequest.website_url && (
                    <div className="flex items-center gap-2">
                      <ExternalLink className="w-4 h-4 text-blue-400" />
                      <a
                        href={selectedRequest.website_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-blue-400 hover:underline truncate"
                      >
                        {selectedRequest.website_url}
                      </a>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Additional Info */}
              {selectedRequest.admin_notes && (
                <Card className="bg-white/5 border-white/10">
                  <CardHeader>
                    <CardTitle className="text-lg">Additional Information</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-300 whitespace-pre-wrap">
                      {selectedRequest.admin_notes}
                    </p>
                  </CardContent>
                </Card>
              )}

              {/* Action Buttons */}
              {selectedRequest.verification_status !== 'approved' && selectedRequest.verification_status !== 'rejected' && (
                <div className="flex gap-3 pt-4">
                  <Button
                    onClick={() => handleApprove(selectedRequest)}
                    disabled={actionLoading}
                    className="flex-1 bg-green-600 hover:bg-green-700"
                  >
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Approve & Add Blue Tick
                  </Button>
                  <Button
                    onClick={() => openRejectDialog(selectedRequest)}
                    disabled={actionLoading}
                    variant="destructive"
                    className="flex-1"
                  >
                    <XCircle className="w-4 h-4 mr-2" />
                    Reject
                  </Button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Reject Dialog */}
      <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <DialogContent className="bg-card border-white/10">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-400">
              <XCircle className="w-5 h-5" />
              Reject Verification Request
            </DialogTitle>
            <DialogDescription className="text-gray-400">
              Please provide a reason for rejecting this verification request
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 mt-4">
            <div>
              <label className="text-sm text-gray-400 mb-2 block">Rejection Reason</label>
              <Textarea
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Explain why this verification request is being rejected..."
                rows={4}
                className="bg-white/5 border-white/10 focus:border-red-500 resize-none"
              />
            </div>

            <div className="flex gap-3">
              <Button
                onClick={() => setShowRejectDialog(false)}
                variant="outline"
                className="flex-1 border-white/20"
              >
                Cancel
              </Button>
              <Button
                onClick={handleReject}
                disabled={actionLoading}
                variant="destructive"
                className="flex-1"
              >
                {actionLoading ? 'Rejecting...' : 'Confirm Rejection'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminVerification;
