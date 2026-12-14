// @ts-nocheck
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useToast } from '@/hooks/use-toast';
import db from '@/lib/shared/kliv-database.js';
import {
  Youtube, Play, CheckCircle, Clock, XCircle, AlertCircle, Loader,
  Sparkles, Eye, RefreshCw, ExternalLink, ChevronRight, Search,
  Crown, Award, Globe, TrendingUp, Send, Zap, Film, User
} from 'lucide-react';

interface VevoRequest {
  _row_id: number;
  user_id: string;
  artist_name: string;
  channel_name?: string;
  channel_url?: string;
  track_id?: number;
  track_title?: string;
  video_url?: string;
  thumbnail_url?: string;
  status: string;
  rejection_reason?: string;
  admin_notes?: string;
  submitted_at?: string;
  reviewed_at?: string;
  approved_at?: string;
  _created_at?: string;
}

interface UserProfile {
  _row_id: number;
  user_id: string;
  display_name?: string;
  label_name?: string;
  email?: string;
}

export default function AdminVevoManager() {
  const { toast } = useToast();
  const [requests, setRequests] = useState<VevoRequest[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [showDetailDialog, setShowDetailDialog] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<VevoRequest | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [adminNotes, setAdminNotes] = useState('');
  const [processing, setProcessing] = useState(false);
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const vevoData = await db.query('vevo_distributions', {
        order: '_created_at.desc'
      });
      setRequests(vevoData || []);

      const usersData = await db.query('user_profiles', {});
      setUsers(usersData || []);
    } catch (error) {
      console.error('Error fetching Vevo data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getUserName = (userId: string) => {
    const user = users.find(u => u.user_id === userId);
    return user?.display_name || user?.label_name || user?.email || 'Unknown User';
  };

  const handleApprove = async () => {
    if (!selectedRequest) return;
    
    setProcessing(true);
    try {
      await db.update('vevo_distributions',
        { _row_id: `eq.${selectedRequest._row_id}` },
        {
          status: 'approved',
          admin_notes: adminNotes || null,
          reviewed_at: new Date().toISOString(),
          approved_at: new Date().toISOString()
        }
      );

      // Send notification to user
      await db.insert('admin_notifications', {
        user_id: selectedRequest.user_id,
        title: '🎉 VEVO Application Approved!',
        message: `Your VEVO channel application for "${selectedRequest.channel_name}" has been approved! Complete the setup to go live.`,
        type: 'vevo_approved',
        priority: 'high'
      });

      toast({
        title: '✅ Request Approved!',
        description: `Vevo distribution approved for ${selectedRequest.artist_name}`
      });

      setShowDetailDialog(false);
      fetchData();
    } catch (error) {
      console.error('Error approving request:', error);
      toast({
        title: '❌ Approval Failed',
        description: 'Failed to approve request',
        variant: 'destructive'
      });
    } finally {
      setProcessing(false);
    }
  };

  const handleReject = async () => {
    if (!selectedRequest || !rejectionReason.trim()) {
      toast({
        title: '⚠️ Reason Required',
        description: 'Please provide a rejection reason',
        variant: 'destructive'
      });
      return;
    }
    
    setProcessing(true);
    try {
      await db.update('vevo_distributions',
        { _row_id: `eq.${selectedRequest._row_id}` },
        {
          status: 'rejected',
          rejection_reason: rejectionReason,
          admin_notes: adminNotes || null,
          reviewed_at: new Date().toISOString()
        }
      );

      // Send notification to user
      await db.insert('admin_notifications', {
        user_id: selectedRequest.user_id,
        title: '❌ VEVO Application Rejected',
        message: `Your VEVO channel application for "${selectedRequest.channel_name}" was rejected. Reason: ${rejectionReason}`,
        type: 'vevo_rejected',
        priority: 'high'
      });

      toast({
        title: '❌ Request Rejected',
        description: `Vevo distribution rejected for ${selectedRequest.artist_name}`
      });

      setShowDetailDialog(false);
      setRejectionReason('');
      fetchData();
    } catch (error) {
      console.error('Error rejecting request:', error);
      toast({
        title: '❌ Rejection Failed',
        description: 'Failed to reject request',
        variant: 'destructive'
      });
    } finally {
      setProcessing(false);
    }
  };

  const handleMarkUnderReview = async () => {
    if (!selectedRequest) return;
    
    setProcessing(true);
    try {
      await db.update('vevo_distributions',
        { _row_id: `eq.${selectedRequest._row_id}` },
        {
          status: 'under_review',
          admin_notes: adminNotes || null
        }
      );

      // Send notification to user
      await db.insert('admin_notifications', {
        user_id: selectedRequest.user_id,
        title: '👁️ VEVO Application Under Review',
        message: `Your VEVO channel application for "${selectedRequest.channel_name}" is now under review.`,
        type: 'vevo_review',
        priority: 'normal'
      });

      toast({
        title: '👁️ Marked Under Review',
        description: `Request is now under review`
      });

      setShowDetailDialog(false);
      fetchData();
    } catch (error) {
      console.error('Error updating status:', error);
    } finally {
      setProcessing(false);
    }
  };

  const handleMarkLive = async () => {
    if (!selectedRequest) return;
    
    setProcessing(true);
    try {
      await db.update('vevo_distributions',
        { _row_id: `eq.${selectedRequest._row_id}` },
        {
          status: 'live',
          admin_notes: adminNotes || null
        }
      );

      // Send notification to user
      await db.insert('admin_notifications', {
        user_id: selectedRequest.user_id,
        title: '🎬 Your VEVO Channel is Live!',
        message: `Congratulations! Your VEVO channel "${selectedRequest.channel_name}" is now live on YouTube!`,
        type: 'vevo_live',
        priority: 'high'
      });

      toast({
        title: '🎬 Now Live on Vevo!',
        description: `${selectedRequest.artist_name} is now live on Vevo`
      });

      setShowDetailDialog(false);
      fetchData();
    } catch (error) {
      console.error('Error updating status:', error);
    } finally {
      setProcessing(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Clock className="w-4 h-4 text-yellow-400" />;
      case 'under_review': return <Eye className="w-4 h-4 text-blue-400" />;
      case 'approved': return <CheckCircle className="w-4 h-4 text-green-400" />;
      case 'rejected': return <XCircle className="w-4 h-4 text-red-400" />;
      case 'live': return <Play className="w-4 h-4 text-green-400" />;
      default: return <AlertCircle className="w-4 h-4 text-gray-400" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      pending: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
      under_review: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
      approved: 'bg-green-500/20 text-green-400 border-green-500/30',
      rejected: 'bg-red-500/20 text-red-400 border-red-500/30',
      live: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
    };
    const labels: Record<string, string> = {
      pending: '⏳ Pending',
      under_review: '👁️ Under Review',
      approved: '✅ Approved',
      rejected: '❌ Rejected',
      live: '🎬 Live on Vevo'
    };
    return (
      <Badge className={`${styles[status] || 'bg-gray-500/20 text-gray-400'} border`}>
        {labels[status] || status}
      </Badge>
    );
  };

  const filteredRequests = requests.filter(req => {
    const matchesStatus = statusFilter === 'all' || req.status === statusFilter;
    const matchesSearch = !searchQuery || 
      req.artist_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      req.channel_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      getUserName(req.user_id).toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const stats = {
    total: requests.length,
    pending: requests.filter(r => r.status === 'pending').length,
    underReview: requests.filter(r => r.status === 'under_review').length,
    approved: requests.filter(r => r.status === 'approved').length,
    live: requests.filter(r => r.status === 'live').length,
    rejected: requests.filter(r => r.status === 'rejected').length
  };

  if (loading) {
    return (
      <Card className="bg-gradient-to-br from-red-500/10 via-slate-900/50 to-slate-900 border-red-500/20">
        <CardContent className="flex items-center justify-center py-20">
          <Loader className="w-8 h-8 text-red-400 animate-spin" />
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <div className="space-y-6 animate-fadeIn">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-red-500 to-red-700 flex items-center justify-center shadow-lg shadow-red-500/30">
              <Youtube className="w-7 h-7 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                Vevo Manager
                <Sparkles className="w-5 h-5 text-yellow-400 animate-pulse" />
              </h2>
              <p className="text-gray-400 text-sm">Manage Vevo distribution requests</p>
            </div>
          </div>
          <Button variant="outline" onClick={fetchData} className="border-white/20 text-white hover:bg-white/10">
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
          {[
            { label: 'Total', value: stats.total, color: 'from-gray-500 to-slate-500', filter: 'all' },
            { label: 'Pending', value: stats.pending, color: 'from-yellow-500 to-orange-500', filter: 'pending' },
            { label: 'Under Review', value: stats.underReview, color: 'from-blue-500 to-cyan-500', filter: 'under_review' },
            { label: 'Approved', value: stats.approved, color: 'from-green-500 to-emerald-500', filter: 'approved' },
            { label: 'Live', value: stats.live, color: 'from-emerald-500 to-teal-500', filter: 'live' },
            { label: 'Rejected', value: stats.rejected, color: 'from-red-500 to-pink-500', filter: 'rejected' }
          ].map((stat) => (
            <Card 
              key={stat.filter}
              className={`bg-gradient-to-br ${stat.color}/20 border-white/10 cursor-pointer hover:scale-105 transition-transform ${statusFilter === stat.filter ? 'ring-2 ring-white/30' : ''}`}
              onClick={() => setStatusFilter(stat.filter)}
            >
              <CardContent className="p-3 text-center">
                <p className="text-2xl font-bold text-white">{stat.value}</p>
                <p className="text-gray-400 text-xs">{stat.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Search & Filter */}
        <Card className="bg-white/5 border-white/10">
          <CardContent className="p-4">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by artist, channel, or user..."
                  className="pl-10 bg-white/5 border-white/20 text-white"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[180px] bg-white/5 border-white/20 text-white">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent className="bg-slate-900 border-white/20">
                  <SelectItem value="all" className="text-white">All Status</SelectItem>
                  <SelectItem value="pending" className="text-white">Pending</SelectItem>
                  <SelectItem value="under_review" className="text-white">Under Review</SelectItem>
                  <SelectItem value="approved" className="text-white">Approved</SelectItem>
                  <SelectItem value="live" className="text-white">Live</SelectItem>
                  <SelectItem value="rejected" className="text-white">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Requests List */}
        <Card className="bg-gradient-to-br from-slate-900/80 to-slate-800/50 border-white/10">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <Film className="w-5 h-5 text-red-400" />
              Vevo Requests
              <Badge className="bg-red-500/20 text-red-400 ml-2">{filteredRequests.length}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {filteredRequests.length === 0 ? (
              <div className="text-center py-12">
                <Youtube className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                <p className="text-gray-400">No Vevo requests found</p>
              </div>
            ) : (
              <ScrollArea className="h-[500px]">
                <div className="space-y-3">
                  {filteredRequests.map((request, index) => (
                    <div
                      key={request._row_id}
                      onClick={() => { setSelectedRequest(request); setShowDetailDialog(true); setRejectionReason(''); setAdminNotes(request.admin_notes || ''); }}
                      className="p-4 rounded-xl bg-white/5 border border-white/10 hover:border-red-500/30 transition-all cursor-pointer group animate-slideIn"
                      style={{ animationDelay: `${index * 30}ms` }}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-red-500/30 to-red-600/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                            {getStatusIcon(request.status)}
                          </div>
                          <div>
                            <h4 className="text-white font-semibold flex items-center gap-2">
                              {request.artist_name}
                              {request.status === 'live' && <Crown className="w-4 h-4 text-yellow-400" />}
                            </h4>
                            <p className="text-gray-400 text-sm flex items-center gap-2">
                              <User className="w-3 h-3" />
                              {getUserName(request.user_id)}
                            </p>
                            <p className="text-gray-500 text-xs mt-1">
                              {request.channel_name || request.track_title || 'Vevo Channel Application'}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          {getStatusBadge(request.status)}
                          <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-white group-hover:translate-x-1 transition-all" />
                        </div>
                      </div>
                      
                      {request.submitted_at && (
                        <p className="text-gray-500 text-xs mt-2">
                          Submitted: {new Date(request.submitted_at).toLocaleString()}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </ScrollArea>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Detail Dialog */}
      <Dialog open={showDetailDialog} onOpenChange={setShowDetailDialog}>
        <DialogContent className="bg-gradient-to-br from-slate-900 via-red-900/10 to-slate-900 border-red-500/30 max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-red-500 to-red-600 flex items-center justify-center">
                <Youtube className="w-6 h-6 text-white" />
              </div>
              <div>
                <span className="block">{selectedRequest?.artist_name}</span>
                <span className="text-sm text-gray-400 font-normal">
                  {selectedRequest && getUserName(selectedRequest.user_id)}
                </span>
              </div>
            </DialogTitle>
          </DialogHeader>

          {selectedRequest && (
            <div className="space-y-4 mt-4">
              <div className="flex justify-center">
                {getStatusBadge(selectedRequest.status)}
              </div>

              <div className="p-4 rounded-xl bg-white/5 space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-400">Artist</span>
                  <span className="text-white font-semibold">{selectedRequest.artist_name}</span>
                </div>
                {selectedRequest.channel_name && (
                  <div className="flex justify-between">
                    <span className="text-gray-400">Channel</span>
                    <span className="text-white">{selectedRequest.channel_name}</span>
                  </div>
                )}
                {selectedRequest.track_title && (
                  <div className="flex justify-between">
                    <span className="text-gray-400">Track</span>
                    <span className="text-white">{selectedRequest.track_title}</span>
                  </div>
                )}
                {selectedRequest.submitted_at && (
                  <div className="flex justify-between">
                    <span className="text-gray-400">Submitted</span>
                    <span className="text-white">{new Date(selectedRequest.submitted_at).toLocaleDateString()}</span>
                  </div>
                )}
              </div>

              {selectedRequest.channel_url && (
                <a
                  href={selectedRequest.channel_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 transition-colors"
                >
                  <ExternalLink className="w-4 h-4" />
                  View YouTube Channel
                </a>
              )}

              {selectedRequest.video_url && (
                <a
                  href={selectedRequest.video_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 p-3 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 hover:bg-blue-500/20 transition-colors"
                >
                  <Play className="w-4 h-4" />
                  View Video
                </a>
              )}

              <div>
                <Label className="text-white">Admin Notes</Label>
                <Textarea
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  placeholder="Add internal notes..."
                  className="bg-white/5 border-white/20 text-white mt-1"
                />
              </div>

              {selectedRequest.status === 'pending' || selectedRequest.status === 'under_review' ? (
                <>
                  <div>
                    <Label className="text-white">Rejection Reason (if rejecting)</Label>
                    <Textarea
                      value={rejectionReason}
                      onChange={(e) => setRejectionReason(e.target.value)}
                      placeholder="Provide reason for rejection..."
                      className="bg-white/5 border-white/20 text-white mt-1"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {selectedRequest.status === 'pending' && (
                      <Button onClick={handleMarkUnderReview} disabled={processing} className="bg-blue-500 text-white">
                        <Eye className="w-4 h-4 mr-2" />
                        Under Review
                      </Button>
                    )}
                    <Button onClick={handleApprove} disabled={processing} className="bg-green-500 text-white">
                      {processing ? <Loader className="w-4 h-4 mr-2 animate-spin" /> : <CheckCircle className="w-4 h-4 mr-2" />}
                      Approve
                    </Button>
                    <Button onClick={handleReject} disabled={processing} className="bg-red-500 text-white">
                      <XCircle className="w-4 h-4 mr-2" />
                      Reject
                    </Button>
                  </div>
                </>
              ) : selectedRequest.status === 'approved' ? (
                <Button onClick={handleMarkLive} disabled={processing} className="w-full bg-gradient-to-r from-green-500 to-emerald-500 text-white">
                  {processing ? <Loader className="w-4 h-4 mr-2 animate-spin" /> : <Play className="w-4 h-4 mr-2" />}
                  Mark as Live on Vevo
                </Button>
              ) : null}

              {selectedRequest.rejection_reason && (
                <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20">
                  <p className="text-red-400 text-sm font-semibold mb-1">Rejection Reason:</p>
                  <p className="text-red-300 text-sm">{selectedRequest.rejection_reason}</p>
                </div>
              )}
            </div>
          )}

          <DialogFooter>
            <Button onClick={() => setShowDetailDialog(false)} className="bg-white/10 text-white hover:bg-white/20">
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.5s ease-out;
        }
        @keyframes slideIn {
          from { opacity: 0; transform: translateX(-10px); }
          to { opacity: 1; transform: translateX(0); }
        }
        .animate-slideIn {
          animation: slideIn 0.3s ease-out forwards;
        }
      `}</style>
    </>
  );
}
