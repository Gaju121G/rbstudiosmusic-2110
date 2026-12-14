// @ts-nocheck
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Award, 
  CheckCircle, 
  XCircle, 
  Clock, 
  Search, 
  Eye, 
  RefreshCw,
  FileText,
  User,
  Mail,
  Phone,
  MapPin,
  Music,
  Calendar,
  Shield,
  AlertCircle,
  Sparkles,
  Trophy,
  Building2,
  Filter,
  Download,
  Star,
  Crown
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import db from '@/lib/shared/kliv-database.js';
import CertificateWithQR from '@/components/CertificateWithQR';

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
  approved_by?: string;
  certificate_id?: string;
  admin_notes?: string;
  _created_at?: number;
}

export default function AdminCertificates() {
  const [requests, setRequests] = useState<CertificateRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'under_review' | 'approved' | 'rejected'>('all');
  const [selectedRequest, setSelectedRequest] = useState<CertificateRequest | null>(null);
  const [showDetailsDialog, setShowDetailsDialog] = useState(false);
  const [showActionDialog, setShowActionDialog] = useState(false);
  const [actionType, setActionType] = useState<'approve' | 'reject' | 'review'>('approve');
  const [rejectionReason, setRejectionReason] = useState('');
  const [adminNotes, setAdminNotes] = useState('');
  const [processing, setProcessing] = useState(false);
  const [showCertificateDialog, setShowCertificateDialog] = useState(false);
  const [selectedCertificate, setSelectedCertificate] = useState<{
    certificateId: string;
    userName: string;
    labelName?: string;
    accountType: 'artist' | 'label';
    issuedDate: string;
    tracksCount?: number;
    totalStreams?: number;
  } | null>(null);
  
  const { toast } = useToast();

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const data = await db.query('certificate_requests', { order: '_created_at.desc' });
      setRequests(data || []);
    } catch (error) {
      console.error('Error fetching certificate requests:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async () => {
    if (!selectedRequest) return;
    
    if (actionType === 'reject' && !rejectionReason.trim()) {
      toast({
        title: 'Rejection Reason Required',
        description: 'Please provide a reason for rejection',
        variant: 'destructive'
      });
      return;
    }

    setProcessing(true);
    try {
      const updateData: Record<string, unknown> = {
        status: actionType === 'review' ? 'under_review' : actionType === 'approve' ? 'approved' : 'rejected',
        admin_notes: adminNotes
      };

      if (actionType === 'approve') {
        updateData.approved_at = Math.floor(Date.now() / 1000);
        updateData.certificate_id = `RBS-CERT-${Date.now().toString(36).toUpperCase()}`;
      }

      if (actionType === 'reject') {
        updateData.rejection_reason = rejectionReason;
      }

      await db.update('certificate_requests', 
        { _row_id: `eq.${selectedRequest._row_id}` },
        updateData
      );

      // Send notification to user
      await db.insert('admin_notifications', {
        user_id: selectedRequest.user_id,
        title: actionType === 'approve' 
          ? '🎉 Certificate Approved!' 
          : actionType === 'reject' 
            ? '❌ Certificate Request Rejected' 
            : '🔍 Certificate Under Review',
        message: actionType === 'approve'
          ? 'Congratulations! Your certificate request has been approved. You can now view and download your official certificate.'
          : actionType === 'reject'
            ? `Your certificate request has been rejected. Reason: ${rejectionReason}`
            : 'Your certificate request is now being reviewed by our team.',
        type: actionType === 'approve' ? 'achievement' : actionType === 'reject' ? 'alert' : 'info',
        priority: 'high'
      });

      toast({
        title: actionType === 'approve' ? '✅ Certificate Approved' : actionType === 'reject' ? '❌ Request Rejected' : '🔍 Marked for Review',
        description: `Certificate request has been ${actionType === 'review' ? 'marked for review' : actionType + 'd'} successfully`,
      });

      setShowActionDialog(false);
      setRejectionReason('');
      setAdminNotes('');
      fetchRequests();

    } catch (error) {
      console.error('Error updating request:', error);
      toast({
        title: 'Error',
        description: 'Failed to update request',
        variant: 'destructive'
      });
    } finally {
      setProcessing(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const config: Record<string, { color: string; icon: React.ReactNode }> = {
      pending: { color: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30', icon: <Clock className="w-3 h-3" /> },
      under_review: { color: 'bg-blue-500/20 text-blue-400 border-blue-500/30', icon: <RefreshCw className="w-3 h-3 animate-spin" /> },
      approved: { color: 'bg-green-500/20 text-green-400 border-green-500/30', icon: <CheckCircle className="w-3 h-3" /> },
      rejected: { color: 'bg-red-500/20 text-red-400 border-red-500/30', icon: <XCircle className="w-3 h-3" /> }
    };
    const { color, icon } = config[status] || config.pending;
    return (
      <Badge className={`${color} flex items-center gap-1`}>
        {icon}
        {status === 'under_review' ? 'Under Review' : status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const filteredRequests = requests.filter(req => {
    const matchesSearch = 
      req.user_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      req.user_email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      req.label_name?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = filterStatus === 'all' || req.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const stats = {
    total: requests.length,
    pending: requests.filter(r => r.status === 'pending').length,
    underReview: requests.filter(r => r.status === 'under_review').length,
    approved: requests.filter(r => r.status === 'approved').length,
    rejected: requests.filter(r => r.status === 'rejected').length
  };

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <Card className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 border-purple-500/30 hover:scale-105 transition-transform">
          <CardContent className="p-4">
            <Award className="w-5 h-5 text-purple-400 mb-1" />
            <p className="text-2xl font-bold text-white">{stats.total}</p>
            <p className="text-xs text-gray-400">Total Requests</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-yellow-500/20 to-orange-500/20 border-yellow-500/30 hover:scale-105 transition-transform">
          <CardContent className="p-4">
            <Clock className="w-5 h-5 text-yellow-400 mb-1" />
            <p className="text-2xl font-bold text-white">{stats.pending}</p>
            <p className="text-xs text-gray-400">Pending</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border-blue-500/30 hover:scale-105 transition-transform">
          <CardContent className="p-4">
            <RefreshCw className="w-5 h-5 text-blue-400 mb-1" />
            <p className="text-2xl font-bold text-white">{stats.underReview}</p>
            <p className="text-xs text-gray-400">Under Review</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 border-green-500/30 hover:scale-105 transition-transform">
          <CardContent className="p-4">
            <CheckCircle className="w-5 h-5 text-green-400 mb-1" />
            <p className="text-2xl font-bold text-white">{stats.approved}</p>
            <p className="text-xs text-gray-400">Approved</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-red-500/20 to-rose-500/20 border-red-500/30 hover:scale-105 transition-transform">
          <CardContent className="p-4">
            <XCircle className="w-5 h-5 text-red-400 mb-1" />
            <p className="text-2xl font-bold text-white">{stats.rejected}</p>
            <p className="text-xs text-gray-400">Rejected</p>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filter */}
      <Card className="glass-morphism">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by name or email..."
                className="pl-10 bg-white/5 border-white/10"
              />
            </div>
            <Select value={filterStatus} onValueChange={(val: typeof filterStatus) => setFilterStatus(val)}>
              <SelectTrigger className="w-full sm:w-48 bg-white/5 border-white/10">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-card border-white/10">
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="under_review">Under Review</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
            <Button onClick={fetchRequests} variant="outline" className="border-white/20">
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Requests List */}
      <div className="space-y-3">
        {loading ? (
          <Card className="glass-morphism">
            <CardContent className="p-12 text-center">
              <RefreshCw className="w-8 h-8 text-purple-400 mx-auto animate-spin" />
              <p className="text-gray-400 mt-4">Loading requests...</p>
            </CardContent>
          </Card>
        ) : filteredRequests.length === 0 ? (
          <Card className="glass-morphism">
            <CardContent className="p-12 text-center">
              <Award className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-400">No certificate requests found</p>
            </CardContent>
          </Card>
        ) : (
          filteredRequests.map((request) => (
            <Card 
              key={request._row_id} 
              className={`glass-morphism hover:border-purple-500/30 transition-all ${
                request.status === 'pending' ? 'border-yellow-500/30' : ''
              }`}
            >
              <CardContent className="p-4">
                <div className="flex flex-col lg:flex-row gap-4">
                  {/* User Info */}
                  <div className="flex items-center gap-4 flex-1">
                    <div className={`w-14 h-14 rounded-xl flex items-center justify-center ${
                      request.account_type === 'label' 
                        ? 'bg-gradient-to-br from-yellow-500/20 to-orange-500/20' 
                        : 'bg-gradient-to-br from-purple-500/20 to-pink-500/20'
                    }`}>
                      {request.account_type === 'label' ? (
                        <Building2 className="w-7 h-7 text-yellow-400" />
                      ) : (
                        <User className="w-7 h-7 text-purple-400" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-bold text-white">{request.user_name || 'Unknown'}</h3>
                        {getStatusBadge(request.status)}
                        <Badge variant="outline" className="border-white/20 text-gray-400 text-xs">
                          {request.account_type === 'label' ? '🏢 Label' : '🎤 Artist'}
                        </Badge>
                      </div>
                      <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1 text-sm text-gray-400">
                        <span className="flex items-center gap-1">
                          <Mail className="w-3 h-3" />
                          {request.user_email || 'No email'}
                        </span>
                        <span className="flex items-center gap-1">
                          <Phone className="w-3 h-3" />
                          {request.phone || 'No phone'}
                        </span>
                        <span className="flex items-center gap-1">
                          <Music className="w-3 h-3" />
                          {request.tracks_count || 0} tracks
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 flex-wrap justify-end">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setSelectedRequest(request);
                        setShowDetailsDialog(true);
                      }}
                      className="border-white/20 hover:border-purple-500/50"
                    >
                      <Eye className="w-4 h-4 mr-1" />
                      Details
                    </Button>
                    
                    {request.status === 'pending' && (
                      <>
                        <Button
                          size="sm"
                          onClick={() => {
                            setSelectedRequest(request);
                            setActionType('review');
                            setShowActionDialog(true);
                          }}
                          className="bg-blue-600 hover:bg-blue-700"
                        >
                          <RefreshCw className="w-4 h-4 mr-1" />
                          Review
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => {
                            setSelectedRequest(request);
                            setActionType('approve');
                            setShowActionDialog(true);
                          }}
                          className="bg-green-600 hover:bg-green-700"
                        >
                          <CheckCircle className="w-4 h-4 mr-1" />
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => {
                            setSelectedRequest(request);
                            setActionType('reject');
                            setShowActionDialog(true);
                          }}
                        >
                          <XCircle className="w-4 h-4 mr-1" />
                          Reject
                        </Button>
                      </>
                    )}
                    
                    {request.status === 'under_review' && (
                      <>
                        <Button
                          size="sm"
                          onClick={() => {
                            setSelectedRequest(request);
                            setActionType('approve');
                            setShowActionDialog(true);
                          }}
                          className="bg-green-600 hover:bg-green-700"
                        >
                          <CheckCircle className="w-4 h-4 mr-1" />
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => {
                            setSelectedRequest(request);
                            setActionType('reject');
                            setShowActionDialog(true);
                          }}
                        >
                          <XCircle className="w-4 h-4 mr-1" />
                          Reject
                        </Button>
                      </>
                    )}

                    {request.status === 'approved' && (
                      <>
                        <Badge className="bg-green-500/20 text-green-400 border-green-500/30">
                          <Trophy className="w-3 h-3 mr-1" />
                          Certified
                        </Badge>
                        <Button
                          size="sm"
                          onClick={() => {
                            setSelectedCertificate({
                              certificateId: request.certificate_id || 'N/A',
                              userName: request.user_name || 'Unknown',
                              labelName: request.label_name,
                              accountType: request.account_type === 'label' ? 'label' : 'artist',
                              issuedDate: request.approved_at 
                                ? new Date(request.approved_at * 1000).toLocaleDateString()
                                : new Date().toLocaleDateString(),
                              tracksCount: request.tracks_count,
                              totalStreams: request.total_streams
                            });
                            setShowCertificateDialog(true);
                          }}
                          className="bg-gradient-to-r from-yellow-500 to-amber-500 hover:from-yellow-600 hover:to-amber-600"
                        >
                          <Award className="w-4 h-4 mr-1" />
                          View Certificate
                        </Button>
                      </>
                    )}
                  </div>
                </div>

                {/* Rejection reason if rejected */}
                {request.status === 'rejected' && request.rejection_reason && (
                  <div className="mt-3 p-3 rounded-lg bg-red-500/10 border border-red-500/20">
                    <p className="text-sm text-red-400">
                      <AlertCircle className="w-4 h-4 inline mr-1" />
                      Rejection Reason: {request.rejection_reason}
                    </p>
                  </div>
                )}

                {/* Certificate ID if approved */}
                {request.status === 'approved' && request.certificate_id && (
                  <div className="mt-3 p-3 rounded-lg bg-green-500/10 border border-green-500/20">
                    <p className="text-sm text-green-400">
                      <Award className="w-4 h-4 inline mr-1" />
                      Certificate ID: <span className="font-mono">{request.certificate_id}</span>
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Details Dialog */}
      <Dialog open={showDetailsDialog} onOpenChange={setShowDetailsDialog}>
        <DialogContent className="bg-card border-white/10 max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <Award className="w-5 h-5 text-yellow-400" />
              Certificate Request Details
            </DialogTitle>
          </DialogHeader>

          {selectedRequest && (
            <div className="space-y-6 mt-4">
              {/* Status */}
              <div className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/10">
                <span className="text-gray-400">Status</span>
                {getStatusBadge(selectedRequest.status)}
              </div>

              {/* User Info */}
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                  <div className="flex items-center gap-2 mb-2">
                    <User className="w-4 h-4 text-purple-400" />
                    <span className="text-sm text-gray-400">Name</span>
                  </div>
                  <p className="text-white font-medium">{selectedRequest.user_name || 'Not provided'}</p>
                </div>
                <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                  <div className="flex items-center gap-2 mb-2">
                    <Mail className="w-4 h-4 text-blue-400" />
                    <span className="text-sm text-gray-400">Email</span>
                  </div>
                  <p className="text-white font-medium">{selectedRequest.user_email || 'Not provided'}</p>
                </div>
                <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                  <div className="flex items-center gap-2 mb-2">
                    <Phone className="w-4 h-4 text-green-400" />
                    <span className="text-sm text-gray-400">Phone</span>
                  </div>
                  <p className="text-white font-medium">{selectedRequest.phone || 'Not provided'}</p>
                </div>
                <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                  <div className="flex items-center gap-2 mb-2">
                    <MapPin className="w-4 h-4 text-red-400" />
                    <span className="text-sm text-gray-400">Country</span>
                  </div>
                  <p className="text-white font-medium">{selectedRequest.country || 'Not provided'}</p>
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-4">
                <div className="p-4 rounded-xl bg-gradient-to-br from-purple-500/10 to-pink-500/10 border border-purple-500/20 text-center">
                  <Music className="w-6 h-6 text-purple-400 mx-auto mb-1" />
                  <p className="text-2xl font-bold text-white">{selectedRequest.tracks_count || 0}</p>
                  <p className="text-xs text-gray-400">Tracks</p>
                </div>
                <div className="p-4 rounded-xl bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border border-blue-500/20 text-center">
                  <Star className="w-6 h-6 text-blue-400 mx-auto mb-1" />
                  <p className="text-2xl font-bold text-white">{(selectedRequest.total_streams || 0).toLocaleString()}</p>
                  <p className="text-xs text-gray-400">Total Streams</p>
                </div>
                <div className="p-4 rounded-xl bg-gradient-to-br from-yellow-500/10 to-orange-500/10 border border-yellow-500/20 text-center">
                  {selectedRequest.account_type === 'label' ? (
                    <Building2 className="w-6 h-6 text-yellow-400 mx-auto mb-1" />
                  ) : (
                    <User className="w-6 h-6 text-yellow-400 mx-auto mb-1" />
                  )}
                  <p className="text-lg font-bold text-white capitalize">{selectedRequest.account_type || 'Artist'}</p>
                  <p className="text-xs text-gray-400">Account Type</p>
                </div>
              </div>

              {/* Address */}
              {selectedRequest.address && (
                <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                  <div className="flex items-center gap-2 mb-2">
                    <MapPin className="w-4 h-4 text-orange-400" />
                    <span className="text-sm text-gray-400">Address</span>
                  </div>
                  <p className="text-white">{selectedRequest.address}</p>
                </div>
              )}

              {/* Achievements */}
              {selectedRequest.achievements && (
                <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                  <div className="flex items-center gap-2 mb-2">
                    <Trophy className="w-4 h-4 text-yellow-400" />
                    <span className="text-sm text-gray-400">Achievements / Additional Info</span>
                  </div>
                  <p className="text-white whitespace-pre-wrap">{selectedRequest.achievements}</p>
                </div>
              )}

              {/* Certificate Info if approved */}
              {selectedRequest.status === 'approved' && (
                <div className="p-4 rounded-xl bg-green-500/10 border border-green-500/20">
                  <div className="flex items-center gap-2 mb-3">
                    <Award className="w-5 h-5 text-green-400" />
                    <span className="font-medium text-green-400">Certificate Issued</span>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-gray-400">Certificate ID</p>
                      <p className="text-white font-mono">{selectedRequest.certificate_id}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400">Approved On</p>
                      <p className="text-white">
                        {selectedRequest.approved_at 
                          ? new Date(selectedRequest.approved_at * 1000).toLocaleDateString()
                          : 'N/A'}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Rejection reason */}
              {selectedRequest.status === 'rejected' && selectedRequest.rejection_reason && (
                <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20">
                  <div className="flex items-center gap-2 mb-2">
                    <AlertCircle className="w-5 h-5 text-red-400" />
                    <span className="font-medium text-red-400">Rejection Reason</span>
                  </div>
                  <p className="text-white">{selectedRequest.rejection_reason}</p>
                </div>
              )}

              {/* Submitted date */}
              <div className="flex items-center justify-between text-sm text-gray-400">
                <span className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  Submitted: {selectedRequest._created_at 
                    ? new Date(selectedRequest._created_at * 1000).toLocaleString()
                    : 'Unknown'}
                </span>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDetailsDialog(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Action Dialog */}
      <Dialog open={showActionDialog} onOpenChange={setShowActionDialog}>
        <DialogContent className="bg-card border-white/10 max-w-md">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              {actionType === 'approve' ? (
                <>
                  <CheckCircle className="w-5 h-5 text-green-400" />
                  Approve Certificate
                </>
              ) : actionType === 'reject' ? (
                <>
                  <XCircle className="w-5 h-5 text-red-400" />
                  Reject Certificate
                </>
              ) : (
                <>
                  <RefreshCw className="w-5 h-5 text-blue-400" />
                  Mark Under Review
                </>
              )}
            </DialogTitle>
            <DialogDescription className="text-gray-400">
              {actionType === 'approve' 
                ? 'Approve this certificate request. A certificate will be generated for the user.'
                : actionType === 'reject'
                  ? 'Reject this certificate request. Please provide a reason.'
                  : 'Mark this request for detailed review.'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 mt-4">
            {selectedRequest && (
              <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                <p className="text-white font-medium">{selectedRequest.user_name}</p>
                <p className="text-sm text-gray-400">{selectedRequest.user_email}</p>
              </div>
            )}

            {actionType === 'reject' && (
              <div className="space-y-2">
                <label className="text-sm text-gray-400">Rejection Reason *</label>
                <Textarea
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="Explain why the request is being rejected..."
                  className="bg-white/5 border-white/10 min-h-24"
                />
              </div>
            )}

            <div className="space-y-2">
              <label className="text-sm text-gray-400">Admin Notes (Optional)</label>
              <Textarea
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                placeholder="Internal notes..."
                className="bg-white/5 border-white/10"
              />
            </div>
          </div>

          <DialogFooter className="mt-6">
            <Button variant="outline" onClick={() => setShowActionDialog(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleAction}
              disabled={processing}
              className={
                actionType === 'approve' 
                  ? 'bg-green-600 hover:bg-green-700'
                  : actionType === 'reject'
                    ? 'bg-red-600 hover:bg-red-700'
                    : 'bg-blue-600 hover:bg-blue-700'
              }
            >
              {processing ? (
                <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
              ) : actionType === 'approve' ? (
                <CheckCircle className="w-4 h-4 mr-2" />
              ) : actionType === 'reject' ? (
                <XCircle className="w-4 h-4 mr-2" />
              ) : (
                <RefreshCw className="w-4 h-4 mr-2" />
              )}
              {actionType === 'approve' ? 'Approve' : actionType === 'reject' ? 'Reject' : 'Mark for Review'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Certificate with QR Code Dialog */}
      {selectedCertificate && (
        <CertificateWithQR
          data={selectedCertificate}
          isOpen={showCertificateDialog}
          onClose={() => {
            setShowCertificateDialog(false);
            setSelectedCertificate(null);
          }}
        />
      )}
    </div>
  );
}
