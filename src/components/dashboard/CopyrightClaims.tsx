// @ts-nocheck
import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { 
  AlertTriangle, 
  Shield, 
  Send, 
  CheckCircle, 
  Clock, 
  XCircle,
  Plus,
  Search,
  Calendar,
  FileText,
  Music
} from 'lucide-react';
import db from '@/lib/shared/kliv-database.js';
import auth from '@/lib/shared/kliv-auth.js';
import functions from '@/lib/shared/kliv-functions.js';
import content from '@/lib/shared/kliv-content.js';

interface CopyrightClaim {
  _row_id?: number;
  track_title?: string;
  platform?: string;
  claim_type?: string;
  reason?: string;
  status?: string;
  admin_response?: string;
  _created_at?: number;
}

const CopyrightClaims = () => {
  const [claims, setClaims] = useState<CopyrightClaim[]>([]);
  const [loading, setLoading] = useState(true);
  const [showSubmitDialog, setShowSubmitDialog] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Form state
  const [trackTitle, setTrackTitle] = useState('');
  const [platform, setPlatform] = useState('');
  const [claimType, setClaimType] = useState('');
  const [reason, setReason] = useState('');
  const [posterUrl, setPosterUrl] = useState('');
  const [posterErr, setPosterErr] = useState('');
  const [posterBusy, setPosterBusy] = useState(false);

  const handlePoster = async (e: any) => {
    const file: File | undefined = e.target.files?.[0];
    if (!file) return;
    setPosterErr('');
    if (!file.type.startsWith('image/')) { setPosterErr('Sirf image file (JPG/PNG/WEBP) allowed hai.'); return; }
    if (file.size > 10 * 1024 * 1024) { setPosterErr('Poster 10MB se chhota hona chahiye.'); return; }
    setPosterBusy(true);
    try {
      const res = await content.uploadFile(file, '/content/covers/');
      setPosterUrl(res.path);
      if (!trackTitle) setTrackTitle(file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim());
    } catch (err: any) {
      setPosterErr('Poster upload fail: ' + (err?.message || 'try again'));
    } finally { setPosterBusy(false); }
  };

  const loadClaims = async () => {
    try {
      const user = await auth.getUser();
      if (user) {
        const userId = user.userUuid || user.uuid;
        const data = await db.query('copyright_claims', { 
          _created_by: `eq.${userId}`,
          order: '_created_at.desc'
        });
        setClaims(data || []);
      }
    } catch (error) {
      console.error('Error loading claims:', error);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    loadClaims();
  }, []);

  const handleSubmitClaim = async () => {
    if (!trackTitle || !platform || !claimType || !reason) {
      return;
    }

    try {
      const user = await auth.getUser();
      await db.insert('copyright_claims', {
        track_title: trackTitle,
        platform: platform,
        claim_type: claimType,
        reason: reason,
        status: 'pending',
        evidence_url: posterUrl
      });

      // 🧾 Automatic invoice PDF — artist ke Email/WhatsApp/Telegram/SMS par + admin alert (4 channels)
      try {
        await functions.post('request-invoice-notify', {
          action: 'submit',
          kind: 'copyright',
          item: trackTitle,
          amount: 0,
          paymentStatus: 'FREE (no charges)',
          details: {
            'Track': trackTitle,
            'Platform': platform,
            'Claim Type': claimType,
            'Reason': reason.slice(0, 80),
          },
        });
      } catch { /* invoice best-effort */ }
      
      // Reset form
      setTrackTitle('');
      setPlatform('');
      setClaimType('');
      setReason('');
      setPosterUrl('');
      setShowSubmitDialog(false);
      
      // Reload claims
      await loadClaims();
    } catch (error) {
      console.error('Error submitting claim:', error);
    }
  };

  const filteredClaims = claims.filter(claim =>
    claim.track_title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    claim.platform?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getStatusBadge = (status?: string) => {
    const styles = {
      pending: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30 animate-pulse',
      approved: 'bg-green-500/20 text-green-400 border-green-500/30',
      rejected: 'bg-red-500/20 text-red-400 border-red-500/30',
      under_review: 'bg-blue-500/20 text-blue-400 border-blue-500/30'
    };
    return styles[status as keyof typeof styles] || styles.pending;
  };

  const getStatusIcon = (status?: string) => {
    switch (status) {
      case 'approved': return <CheckCircle className="w-4 h-4" />;
      case 'rejected': return <XCircle className="w-4 h-4" />;
      case 'under_review': return <Clock className="w-4 h-4" />;
      default: return <AlertTriangle className="w-4 h-4" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-red-500 to-orange-600 flex items-center justify-center shadow-lg animate-float">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">Copyright Claims</h2>
            <p className="text-sm text-gray-400">Protect your content from unauthorized use</p>
          </div>
        </div>
        <Button
          onClick={() => setShowSubmitDialog(true)}
          className="bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 shadow-lg shadow-red-500/20 hover:scale-105 transition-all"
        >
          <Plus className="w-4 h-4 mr-2" />
          Submit Claim
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Card className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 border-purple-500/30 hover:scale-105 transition-transform">
          <CardContent className="p-4">
            <FileText className="w-5 h-5 text-purple-400 mb-1" />
            <p className="text-2xl font-bold text-white">{claims.length}</p>
            <p className="text-xs text-gray-400">Total Claims</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-yellow-500/20 to-orange-500/20 border-yellow-500/30 hover:scale-105 transition-transform">
          <CardContent className="p-4">
            <Clock className="w-5 h-5 text-yellow-400 mb-1" />
            <p className="text-2xl font-bold text-white">{claims.filter(c => c.status === 'pending').length}</p>
            <p className="text-xs text-gray-400">Pending</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 border-green-500/30 hover:scale-105 transition-transform">
          <CardContent className="p-4">
            <CheckCircle className="w-5 h-5 text-green-400 mb-1" />
            <p className="text-2xl font-bold text-white">{claims.filter(c => c.status === 'approved').length}</p>
            <p className="text-xs text-gray-400">Approved</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border-blue-500/30 hover:scale-105 transition-transform">
          <CardContent className="p-4">
            <AlertTriangle className="w-5 h-5 text-blue-400 mb-1" />
            <p className="text-2xl font-bold text-white">{claims.filter(c => c.status === 'under_review').length}</p>
            <p className="text-xs text-gray-400">Under Review</p>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <Card className="glass-morphism">
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Search by track or platform..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-white/5 border-white/10 pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Claims List */}
      <div className="grid gap-4">
        {loading ? (
          <Card className="glass-morphism">
            <CardContent className="p-12 text-center">
              <div className="w-12 h-12 border-2 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
              <p className="text-gray-400">Loading claims...</p>
            </CardContent>
          </Card>
        ) : filteredClaims.length === 0 ? (
          <Card className="glass-morphism">
            <CardContent className="p-12 text-center">
              <Shield className="w-16 h-16 mx-auto mb-4 text-gray-600" />
              <h3 className="text-lg font-semibold text-white mb-2">No claims submitted</h3>
              <p className="text-sm text-gray-400">Submit your first copyright claim to protect your content</p>
            </CardContent>
          </Card>
        ) : (
          filteredClaims.map((claim, index) => (
            <Card 
              key={claim._row_id} 
              className="glass-morphism hover:border-red-500/30 transition-all hover:scale-[1.01] animate-slideIn"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <CardContent className="p-5">
                <div className="flex gap-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${
                    claim.status === 'pending' ? 'bg-yellow-500/20' :
                    claim.status === 'approved' ? 'bg-green-500/20' :
                    claim.status === 'rejected' ? 'bg-red-500/20' :
                    'bg-blue-500/20'
                  }`}>
                    <Music className={`w-6 h-6 ${
                      claim.status === 'pending' ? 'text-yellow-400' :
                      claim.status === 'approved' ? 'text-green-400' :
                      claim.status === 'rejected' ? 'text-red-400' :
                      'text-blue-400'
                    }`} />
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold text-white">{claim.track_title}</h3>
                          <Badge className={getStatusBadge(claim.status)}>
                            {getStatusIcon(claim.status)}
                            <span className="ml-1">{claim.status || 'pending'}</span>
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-400">
                          Platform: <span className="text-white">{claim.platform}</span>
                        </p>
                      </div>
                    </div>
                    
                    <div className="bg-white/5 rounded-lg p-3 mb-2">
                      <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">Claim Type</p>
                      <p className="text-sm text-white">{claim.claim_type}</p>
                    </div>
                    
                    <div className="bg-white/5 rounded-lg p-3 mb-2">
                      <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">Reason</p>
                      <p className="text-sm text-gray-300">{claim.reason}</p>
                    </div>
                    
                    {claim.evidence_url && (
                      <img src={claim.evidence_url} alt="poster" className="w-24 h-24 object-cover rounded-lg mb-2 border border-white/10" />
                    )}

                    {claim.admin_response && (
                      <div className="bg-blue-500/10 rounded-lg p-3 border border-blue-500/20">
                        <p className="text-xs text-blue-400 uppercase tracking-wide mb-1">Admin Response</p>
                        <p className="text-sm text-blue-200">{claim.admin_response}</p>
                      </div>
                    )}
                    
                    {claim._created_at && (
                      <p className="text-xs text-gray-500 mt-2 flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(claim._created_at * 1000).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Submit Claim Dialog */}
      {showSubmitDialog && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-card border border-white/10 rounded-xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-white/10">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <Shield className="w-5 h-5 text-red-400" />
                Submit Copyright Claim
              </h3>
            </div>
            
            <div className="p-6 space-y-4">
              <div>
                <label className="text-sm text-gray-400 mb-2 block">Track Title *</label>
                <Input
                  value={trackTitle}
                  onChange={(e) => setTrackTitle(e.target.value)}
                  placeholder="Enter track title"
                  className="bg-white/5 border-white/10"
                />
              </div>
              
              <div>
                <label className="text-sm text-gray-400 mb-2 block">Platform *</label>
                <Input
                  value={platform}
                  onChange={(e) => setPlatform(e.target.value)}
                  placeholder="e.g., Spotify, YouTube, Instagram"
                  className="bg-white/5 border-white/10"
                />
              </div>
              
              <div>
                <label className="text-sm text-gray-400 mb-2 block">Claim Type *</label>
                <Select value={claimType} onValueChange={setClaimType}>
                  <SelectTrigger className="bg-white/5 border-white/10">
                    <SelectValue placeholder="Select claim type" />
                  </SelectTrigger>
                  <SelectContent className="bg-card">
                    <SelectItem value="unauthorized_use">Unauthorized Use</SelectItem>
                    <SelectItem value="copyright_infringement">Copyright Infringement</SelectItem>
                    <SelectItem value="sampling_without_permission">Sampling Without Permission</SelectItem>
                    <SelectItem value="fake_account">Fake Account</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <label className="text-sm text-gray-400 mb-2 block">Poster / Proof Image *</label>
                <Input type="file" accept="image/*" onChange={handlePoster} className="bg-white/5 border-white/10" />
                {posterBusy && <p className="text-xs text-yellow-400 mt-1">Uploading...</p>}
                {posterErr && <p className="text-xs text-red-400 mt-1">{posterErr}</p>}
                {posterUrl && (
                  <div className="mt-2 flex items-center gap-3">
                    <img src={posterUrl} alt="poster" className="w-20 h-20 object-cover rounded-lg border border-white/10" />
                    <span className="text-xs text-green-400">Poster fetch ho gaya, title auto-fill hua</span>
                  </div>
                )}
              </div>

              <div>
                <label className="text-sm text-gray-400 mb-2 block">Reason *</label>
                <Textarea
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Describe the copyright issue..."
                  className="bg-white/5 border-white/10 min-h-24"
                />
              </div>
            </div>
            
            <div className="p-6 border-t border-white/10 flex gap-3">
              <Button
                variant="outline"
                onClick={() => {
                  setShowSubmitDialog(false);
                  setTrackTitle('');
                  setPlatform('');
                  setClaimType('');
                  setReason('');
      setPosterUrl('');
                }}
                className="flex-1 border-white/20"
              >
                Cancel
              </Button>
              <Button
                onClick={handleSubmitClaim}
                disabled={!trackTitle || !platform || !claimType || !reason || !posterUrl || posterBusy}
                className="flex-1 bg-gradient-to-r from-red-600 to-orange-600"
              >
                <Send className="w-4 h-4 mr-2" />
                Submit Claim
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CopyrightClaims;
