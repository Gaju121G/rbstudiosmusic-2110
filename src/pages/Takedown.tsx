// @ts-nocheck
import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { 
  AlertTriangle, 
  Plus, 
  Clock, 
  CheckCircle, 
  XCircle, 
  Music,
  MessageSquare,
  Calendar,
  ExternalLink
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import db from '@/lib/shared/kliv-database.js';
import auth from '@/lib/shared/kliv-auth.js';
import functions from '@/lib/shared/kliv-functions.js';
import UpiPaymentDialog from '@/components/UpiPaymentDialog';

interface Track {
  _row_id: number;
  title: string;
  singer?: string;
  cover_art?: string;
}

interface TakedownRequest {
  _row_id: number;
  track_id: number;
  track_title: string;
  reason: string;
  platforms?: string;
  additional_info?: string;
  status: string;
  payment_status?: string; // 'unpaid' | 'paid'
  payment_amount?: number;
  payment_utr?: string;
  paid_at?: number;
  admin_response?: string;
  admin_responded_at?: number;
  _created_at?: number;
}

const statusConfig: Record<string, { color: string; icon: typeof Clock; label: string }> = {
  pending: { color: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30', icon: Clock, label: 'Pending' },
  processing: { color: 'bg-blue-500/20 text-blue-400 border-blue-500/30', icon: Clock, label: 'Processing' },
  completed: { color: 'bg-green-500/20 text-green-400 border-green-500/30', icon: CheckCircle, label: 'Completed' },
  rejected: { color: 'bg-red-500/20 text-red-400 border-red-500/30', icon: XCircle, label: 'Rejected' },
};

const takedownReasons = [
  'Copyright infringement',
  'Unauthorized distribution',
  'Contract termination',
  'Quality issues',
  'Wrong metadata',
  'Personal request',
  'Legal reasons',
  'Other'
];

const platforms = [
  'All Platforms',
  'Spotify',
  'Apple Music',
  'YouTube Music',
  'Amazon Music',
  'JioSaavn',
  'Gaana',
  'Wynk',
  'Instagram/Facebook',
  'TikTok'
];

const Takedown = () => {
  const [requests, setRequests] = useState<TakedownRequest[]>([]);
  const [tracks, setTracks] = useState<Track[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showDialog, setShowDialog] = useState(false);
  const [payOpen, setPayOpen] = useState(false);
  const [feePlan, setFeePlan] = useState<'200' | '690'>('200');
  const [payAmount, setPayAmount] = useState(200);
  const [payNote, setPayNote] = useState('Takedown Payment');
  // jis request row ka payment chal raha hai — payment confirm isi row par mark hota hai
  const [payRowId, setPayRowId] = useState<number | null>(null);

  // Form state
  const [selectedTrack, setSelectedTrack] = useState('');
  const [reason, setReason] = useState('');
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>(['All Platforms']);
  const [additionalInfo, setAdditionalInfo] = useState('');
  
  const { toast } = useToast();

  const fetchData = async () => {
    try {
      const user = await auth.getUser();
      if (!user) {
        setLoading(false);
        return;
      }
      const userId = user.userUuid || user.uuid;

      // Fetch user's tracks and takedown requests
      const [tracksData, requestsData] = await Promise.all([
        db.query('tracks', { _created_by: `eq.${userId}`, order: 'title.asc' }),
        db.query('takedown_requests', { user_id: `eq.${userId}`, order: '_created_at.desc' })
      ]);

      setTracks(tracksData || []);
      setRequests(requestsData || []);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openPayFor = (rowId: number | null, trackTitle: string, amount?: number) => {
    if (amount) setPayAmount(Number(amount));
    setPayRowId(rowId);
    setPayNote('Takedown - ' + String(trackTitle || '').slice(0, 30));
    setPayOpen(true);
  };

  // STEP 2 — user ne UPI payment kar di. Abhi request 'paid' mark hoti hai
  // aur tabhi studio dashboard mein process ke liye dikhti hai.
  const markPaid = async (utr: string) => {
    if (payRowId == null) return;
    try {
      await db.update('takedown_requests', { _row_id: `eq.${payRowId}` }, {
        payment_status: 'paid',
        payment_utr: utr || null,
        paid_at: Date.now(),
      });
      toast({
        title: 'Payment Confirm Ho Gaya ✅',
        description: utr
          ? `UTR ${utr} save ho gaya. Aapki takedown request ab studio dashboard mein process ke liye chali gayi hai.`
          : 'Aapki takedown request ab studio dashboard mein process ke liye chali gayi hai.',
      });
      setPayOpen(false);
      setPayRowId(null);
      fetchData();
    } catch (error) {
      console.error('mark paid failed:', error);
      toast({ title: 'Payment save nahi hua', description: 'Dobara try karein.', variant: 'destructive' });
    }
  };

  const handleSubmit = async () => {
    if (!selectedTrack || !reason) {
      toast({ title: 'Missing Information', description: 'Please select a track and reason.', variant: 'destructive' });
      return;
    }

    const track = tracks.find(t => t._row_id.toString() === selectedTrack);
    if (!track) return;

    setSubmitting(true);
    try {
      const user = await auth.getUser();
      const userId = user?.userUuid || user?.uuid;

      const inserted: any = await db.insertOne('takedown_requests', {
        user_id: userId,
        track_id: parseInt(selectedTrack),
        track_title: track.title,
        reason,
        platforms: selectedPlatforms.join(', '),
        additional_info: additionalInfo,
        status: 'pending',
        payment_amount: Number(feePlan),
        payment_status: 'unpaid'
      });

      // 🧾 Automatic invoice PDF — artist ke Email/WhatsApp/Telegram/SMS par + admin alert (4 channels)
      let invoiceNo = '';
      try {
        const inv: any = await functions.post('request-invoice-notify', {
          action: 'submit',
          kind: 'takedown',
          item: track.title,
          amount: Number(feePlan),
          paymentStatus: `Payment Pending — ₹${feePlan} (UPI)`,
          details: {
            'Track': track.title,
            'Reason': reason,
            'Platforms': selectedPlatforms.join(', '),
            'Note': additionalInfo || '-',
          },
        });
        invoiceNo = inv?.invoiceNo || '';
      } catch { /* invoice best-effort */ }

      toast({ title: 'Request Submitted 🎉', description: invoiceNo
        ? `Takedown request bhej di gayi — invoice ${invoiceNo} aapke email/WhatsApp par chali gayi hai. Ab ₹200 fee pay karein (180+ din) — 180 din se pehle ₹690 (GST incl.).`
        : 'Takedown request bhej di gayi — ab ₹200 fee pay karein (180+ din) — 180 din se pehle ₹690 (GST incl.). Payment confirm hone ke baad hi studio process karega.' });
      setShowDialog(false);
      resetForm();
      fetchData();
      // automatic ₹200 UPI payment dialog khul jaata hai — isi request se juda hua
      setPayAmount(Number(feePlan));
      openPayFor(inserted?._row_id ?? null, track.title, Number(feePlan));
    } catch (error) {
      console.error('Submit error:', error);
      toast({ title: 'Error', description: 'Failed to submit request. Please try again.', variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setSelectedTrack('');
    setReason('');
    setSelectedPlatforms(['All Platforms']);
    setAdditionalInfo('');
  };

  const formatDate = (timestamp?: number) => {
    if (!timestamp) return 'N/A';
    return new Date(timestamp).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  const pendingCount = requests.filter(r => r.status === 'pending').length;
  const completedCount = requests.filter(r => r.status === 'completed').length;

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fadeIn">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-white flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-500/30 to-orange-500/30 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-red-400" />
              </div>
              Takedown Requests
            </h1>
            <p className="text-gray-400 mt-1">Request removal of your content from platforms</p>
          </div>
          <Dialog open={showDialog} onOpenChange={setShowDialog}>
            <DialogTrigger asChild>
              <Button className="bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700">
                <Plus className="w-4 h-4 mr-2" />
                New Takedown Request
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-card border-white/10 max-w-lg max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="text-white flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-red-400" />
                  Submit Takedown Request
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-4 pb-4">
                {/* Track Selection */}
                <div>
                  <Label className="text-gray-300">Select Track *</Label>
                  <Select value={selectedTrack} onValueChange={setSelectedTrack}>
                    <SelectTrigger className="bg-white/5 border-white/10 mt-1">
                      <SelectValue placeholder="Choose a track" />
                    </SelectTrigger>
                    <SelectContent className="bg-card border-white/10">
                      {tracks.map(track => (
                        <SelectItem key={track._row_id} value={track._row_id.toString()}>
                          {track.title} {track.singer ? `- ${track.singer}` : ''}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Reason */}
                <div>
                  <Label className="text-gray-300">Reason for Takedown *</Label>
                  <Select value={reason} onValueChange={setReason}>
                    <SelectTrigger className="bg-white/5 border-white/10 mt-1">
                      <SelectValue placeholder="Select reason" />
                    </SelectTrigger>
                    <SelectContent className="bg-card border-white/10">
                      {takedownReasons.map(r => (
                        <SelectItem key={r} value={r}>{r}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Platforms */}
                <div>
                  <Label className="text-gray-300">Platforms to Remove From</Label>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {platforms.map(platform => (
                      <button
                        key={platform}
                        onClick={() => {
                          if (platform === 'All Platforms') {
                            setSelectedPlatforms(['All Platforms']);
                          } else {
                            setSelectedPlatforms(prev => {
                              const filtered = prev.filter(p => p !== 'All Platforms');
                              if (filtered.includes(platform)) {
                                return filtered.filter(p => p !== platform);
                              }
                              return [...filtered, platform];
                            });
                          }
                        }}
                        className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                          selectedPlatforms.includes(platform)
                            ? 'bg-red-500/30 text-red-300 border border-red-500/50'
                            : 'bg-white/5 text-gray-400 border border-white/10 hover:bg-white/10'
                        }`}
                      >
                        {platform}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <Label className="text-gray-300">Takedown Payment *</Label>
                  <Select value={feePlan} onValueChange={(v) => setFeePlan(v as '200' | '690')}>
                    <SelectTrigger className="bg-white/5 border-white/10 mt-1">
                      <SelectValue placeholder="Select payment" />
                    </SelectTrigger>
                    <SelectContent className="bg-card border-white/10">
                      <SelectItem value="200">₹200 — 180+ din purana song</SelectItem>
                      <SelectItem value="690">₹690 (GST incl.) — 180 din se pehle</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Additional Info */}
                <div>
                  <Label className="text-gray-300">Additional Information</Label>
                  <Textarea
                    placeholder="Provide any additional details about your takedown request..."
                    value={additionalInfo}
                    onChange={(e) => setAdditionalInfo(e.target.value)}
                    className="bg-white/5 border-white/10 mt-1 min-h-[100px]"
                  />
                </div>

                {/* Fee info */}
                <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30">
                  <p className="text-sm text-red-200">
                    💳 Takedown fee: <span className="font-bold">₹{feePlan}</span>. Submit karne ke baad UPI payment app apne aap khul jaayegi. <b>Payment confirm hone ke baad hi</b> request studio dashboard mein jaati hai — bina payment request process nahi hoti.
                  </p>
                </div>

                {/* Warning */}
                <div className="p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/30">
                  <p className="text-sm text-yellow-300">
                    ⚠️ Takedown requests are irreversible. Once removed, your content cannot be restored to the same platforms immediately.
                  </p>
                </div>

                {/* Submit */}
                <div className="flex gap-3 pt-2">
                  <Button
                    variant="outline"
                    onClick={() => setShowDialog(false)}
                    className="flex-1 border-white/10"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleSubmit}
                    disabled={submitting || !selectedTrack || !reason}
                    className="flex-1 bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700"
                  >
                    {submitting ? (
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      'Submit Request'
                    )}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Stats with animations */}
        <div className="grid grid-cols-3 gap-4">
          <div className="rounded-xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 border border-purple-500/30 p-5 transition-all hover:scale-105">
            <p className="text-3xl font-bold text-white">{requests.length}</p>
            <p className="text-sm text-gray-400">Total Requests</p>
          </div>
          <div className="rounded-xl bg-gradient-to-br from-yellow-500/20 to-orange-500/20 border border-yellow-500/30 p-5 transition-all hover:scale-105">
            <p className="text-3xl font-bold text-yellow-400">{pendingCount}</p>
            <p className="text-sm text-gray-400">Pending</p>
          </div>
          <div className="rounded-xl bg-gradient-to-br from-green-500/20 to-emerald-500/20 border border-green-500/30 p-5 transition-all hover:scale-105">
            <p className="text-3xl font-bold text-green-400">{completedCount}</p>
            <p className="text-sm text-gray-400">Completed</p>
          </div>
        </div>

        {/* Requests List - With proper scrolling */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : requests.length === 0 ? (
          <div className="rounded-2xl glass-morphism p-12 text-center animate-fadeIn">
            <AlertTriangle className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">No Takedown Requests</h3>
            <p className="text-gray-400 mb-6">You haven't submitted any takedown requests yet.</p>
          </div>
        ) : (
          <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
            {requests.map((request) => {
              const config = statusConfig[request.status] || statusConfig.pending;
              const StatusIcon = config.icon;
              const isPaid = (request.payment_status || 'unpaid') === 'paid';

              return (
                <div 
                  key={request._row_id}
                  className="rounded-xl glass-morphism p-5 hover:bg-white/5 transition-colors"
                >
                  <div className="flex items-start gap-4">
                    {/* Icon */}
                    <div className="w-12 h-12 rounded-lg bg-red-500/20 flex items-center justify-center flex-shrink-0">
                      <Music className="w-6 h-6 text-red-400" />
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h3 className="text-lg font-bold text-white">{request.track_title}</h3>
                          <p className="text-sm text-gray-400">{request.reason}</p>
                        </div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span
                            data-testid={`takedown-pay-badge-${request._row_id}`}
                            className={`px-3 py-1 rounded-full text-xs font-medium border ${
                              isPaid
                                ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                                : 'bg-amber-500/20 text-amber-400 border-amber-500/30'
                            }`}
                          >
                            {isPaid ? '✅ Paid ₹' + (request.payment_amount ?? 200) : '⏳ Payment Pending'}
                          </span>
                          <span className={`px-3 py-1 rounded-full text-xs font-medium border ${config.color}`}>
                            <StatusIcon className="w-3 h-3 inline mr-1" />
                            {config.label}
                          </span>
                        </div>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-gray-500">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          {formatDate(request._created_at)}
                        </span>
                        {request.platforms && (
                          <span className="flex items-center gap-1">
                            <ExternalLink className="w-4 h-4" />
                            {request.platforms}
                          </span>
                        )}
                        {isPaid && request.payment_utr && (
                          <span className="flex items-center gap-1 text-gray-400">🧾 UTR: {request.payment_utr}</span>
                        )}
                      </div>

                      {!isPaid && (
                        <div className="mt-3 flex flex-wrap items-center gap-3">
                          <Button
                            size="sm"
                            onClick={() => openPayFor(request._row_id, request.track_title, request.payment_amount ?? 200)}
                            data-testid={`takedown-pay-now-${request._row_id}`}
                            className="h-8 text-xs bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700"
                          >
                            Pay ₹{request.payment_amount ?? 200} Now
                          </Button>
                          <span className="text-[11px] text-amber-300/80">
                            ⚠️ Payment pending — payment confirm hone ke baad hi ye request studio dashboard mein jaayegi.
                          </span>
                        </div>
                      )}

                      {/* Admin Response */}
                      {request.admin_response && (
                        <div className="mt-4 p-3 rounded-lg bg-purple-500/10 border border-purple-500/30">
                          <div className="flex items-center gap-2 mb-1">
                            <MessageSquare className="w-4 h-4 text-purple-400" />
                            <span className="text-sm text-purple-300 font-medium">Admin Response</span>
                          </div>
                          <p className="text-sm text-gray-300">{request.admin_response}</p>
                          {request.admin_responded_at && (
                            <p className="text-xs text-gray-500 mt-2">
                              Responded on {formatDate(request.admin_responded_at)}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* unpaid requests ka summary */}
        {!loading && requests.length > 0 && requests.some((r) => (r.payment_status || 'unpaid') !== 'paid') && (
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-amber-300">
              ⏳ {requests.filter((r) => (r.payment_status || 'unpaid') !== 'paid').length} request(s) ka payment pending hai — pay karne ke baad hi studio unhe process karega.
            </p>
            <Button
              size="sm"
              onClick={() => {
                const first = requests.find((r) => (r.payment_status || 'unpaid') !== 'paid');
                if (first) openPayFor(first._row_id, first.track_title, first.payment_amount ?? 200);
              }}
              className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700"
            >
              Pay Now
            </Button>
          </div>
        )}

        {/* Info Box */}
        <div className="rounded-xl glass-morphism p-6">
          <h3 className="text-lg font-bold text-white mb-4">About Takedown Requests</h3>
          <div className="space-y-3 text-sm text-gray-400">
            <p>• Takedown fee ₹200 hai — request ke turant baad UPI payment app khulta hai aur "Maine Payment Kar Diya" confirm karne par request Paid mark hoti hai.</p>
            <p>• <b>Bina payment confirm ki request studio dashboard mein process nahi hoti.</b></p>
            <p>• Takedown requests typically take 3-7 business days to process.</p>
            <p>• Content will be removed from all selected platforms after approval.</p>
            <p>• You'll receive notification when your request is completed.</p>
            <p>• For urgent takedowns, please contact support directly.</p>
          </div>
        </div>
      </div>

      <UpiPaymentDialog
        open={payOpen}
        onClose={() => setPayOpen(false)}
        amount={payAmount}
        title="Takedown Payment"
        note={payNote}
        onPaid={markPaid}
        description={`Request submit ho gayi! Ab ₹${payAmount} takedown fee pay karein aur neeche 'Maine Payment Kar Diya' dabayein — tab hi request Paid mark hogi.`}
      />
    </DashboardLayout>
  );
};

export default Takedown;
