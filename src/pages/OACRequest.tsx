// @ts-nocheck
import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import UpiPaymentDialog from '@/components/UpiPaymentDialog';
import { BadgeCheck, Youtube, Clock, CheckCircle, XCircle, Send, Plus, BadgeIndianRupee, AlertTriangle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import db from '@/lib/shared/kliv-database.js';
import auth from '@/lib/shared/kliv-auth.js';
import functions from '@/lib/shared/kliv-functions.js';

interface OacRequest {
  _row_id: number;
  channel_name: string;
  channel_url?: string;
  contact_email?: string;
  notes?: string;
  status: string;
  payment_amount?: number;
  payment_status?: string; // 'unpaid' | 'paid'
  payment_utr?: string;
  paid_at?: number;
  _created_at?: number;
}

const OAC_FEE = 600;

const OACRequest = () => {
  const [requests, setRequests] = useState<OacRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [payOpen, setPayOpen] = useState(false);
  const [payNote, setPayNote] = useState('OAC Request');
  // jis request row ka payment chal raha hai — payment confirm isi row par mark hota hai
  const [payRowId, setPayRowId] = useState<number | null>(null);

  // form
  const [channelName, setChannelName] = useState('');
  const [channelUrl, setChannelUrl] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [notes, setNotes] = useState('');

  const { toast } = useToast();

  const fetchData = async () => {
    try {
      const user = await auth.getUser();
      if (!user) {
        setLoading(false);
        return;
      }
      const userId = user.userUuid || user.uuid;
      const rows = await db.query('oac_requests', { user_id: `eq.${userId}`, order: '_created_at.desc' });
      setRequests(rows || []);
    } catch (e) {
      console.error('fetch oac requests failed', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    auth.getUser().then((u) => {
      if (u?.email) setContactEmail(String(u.email));
    }).catch(() => {});
  }, []);

  const openPayFor = (rowId: number, channelNameStr: string) => {
    setPayRowId(rowId);
    setPayNote('OAC Request - ' + String(channelNameStr || '').slice(0, 30));
    setPayOpen(true);
  };

  const markPaid = async (utr: string) => {
    if (payRowId == null) return;
    try {
      await db.update('oac_requests', { _row_id: `eq.${payRowId}` }, {
        payment_status: 'paid',
        payment_utr: utr || null,
        paid_at: Date.now(),
      });
      toast({
        title: 'Payment Confirm Ho Gaya ✅',
        description: utr
          ? `UTR ${utr} save ho gaya. Aapki request ab studio dashboard mein process ke liye chali gayi hai.`
          : 'Aapki request ab studio dashboard mein process ke liye chali gayi hai.',
      });
      setPayOpen(false);
      setPayRowId(null);
      fetchData();
    } catch (e) {
      console.error('mark oac paid failed', e);
      toast({ title: 'Payment save nahi hua', description: 'Dobara try karein.', variant: 'destructive' });
    }
  };

  const handleSubmit = async () => {
    if (!channelName.trim() || !channelUrl.trim() || !contactEmail.trim()) {
      toast({
        title: 'Missing Information',
        description: 'Channel name, channel URL aur email bharna zaroori hai.',
        variant: 'destructive',
      });
      return;
    }
    setSubmitting(true);
    try {
      const user = await auth.getUser();
      const userId = user?.userUuid || user?.uuid;
      const inserted: any = await db.insertOne('oac_requests', {
        user_id: userId,
        channel_name: channelName.trim(),
        channel_url: channelUrl.trim(),
        contact_email: contactEmail.trim(),
        notes: notes.trim(),
        status: 'pending',
        payment_amount: OAC_FEE,
        payment_status: 'unpaid',
        requested_at: Date.now(),
      });

      // 🧾 Automatic invoice PDF — artist ke Email/WhatsApp/Telegram/SMS par + admin alert (4 channels)
      let oacInvoiceNo = '';
      try {
        const inv: any = await functions.post('request-invoice-notify', {
          action: 'submit',
          kind: 'oac',
          item: channelName.trim(),
          amount: OAC_FEE,
          paymentStatus: `Payment Pending — ₹${OAC_FEE} (UPI)`,
          details: {
            'Channel': channelName.trim(),
            'Channel URL': channelUrl.trim(),
            'Contact Email': contactEmail.trim(),
            'Notes': notes.trim() || '-',
          },
        });
        oacInvoiceNo = inv?.invoiceNo || '';
      } catch { /* invoice best-effort */ }

      toast({
        title: 'OAC Request Submitted 🎉',
        description: oacInvoiceNo
          ? `Request bhej di gayi — invoice ${oacInvoiceNo} aapke email/WhatsApp par chali gayi hai. Ab ₹${OAC_FEE} payment karein.`
          : 'Request bhej di gayi — ab ₹600 payment karein. Payment confirm hone ke baad hi studio process karega.',
      });
      setShowForm(false);
      const name = channelName.trim();
      setChannelName('');
      setChannelUrl('');
      setNotes('');
      fetchData();
      // automatic ₹600 UPI payment dialog khul jaata hai — is request se juda hua
      openPayFor(inserted?._row_id ?? null, name);
    } catch (e) {
      console.error('submit oac failed', e);
      toast({ title: 'Error', description: 'Request save nahi ho payi. Dobara try karein.', variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  };

  const statusConfig: Record<string, { color: string; icon: typeof Clock; label: string }> = {
    pending: { color: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30', icon: Clock, label: 'Pending' },
    processing: { color: 'bg-blue-500/20 text-blue-400 border-blue-500/30', icon: Clock, label: 'Processing' },
    completed: { color: 'bg-green-500/20 text-green-400 border-green-500/30', icon: CheckCircle, label: 'Approved' },
    rejected: { color: 'bg-red-500/20 text-red-400 border-red-500/30', icon: XCircle, label: 'Rejected' },
  };

  const formatDate = (ts?: number) => {
    if (!ts) return 'N/A';
    return new Date(ts).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  const unpaidRequests = requests.filter((r) => (r.payment_status || 'unpaid') !== 'paid');

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fadeIn">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-white flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-500/30 to-pink-500/30 flex items-center justify-center">
                <Youtube className="w-5 h-5 text-red-400" />
              </div>
              Official Artist Channel (OAC) Request
            </h1>
            <p className="text-gray-400 mt-1">YouTube Official Artist Channel — verified badge, official art, sab features</p>
          </div>
          <Dialog open={showForm} onOpenChange={setShowForm}>
            <DialogTrigger asChild>
              <Button className="bg-gradient-to-r from-red-600 to-pink-600 hover:from-red-700 hover:to-pink-700">
                <Plus className="w-4 h-4 mr-2" /> New OAC Request
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-card border-white/10 max-w-lg max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="text-white flex items-center gap-2">
                  <BadgeCheck className="w-5 h-5 text-red-400" /> OAC Request — ₹600
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-4 pb-4">
                <div>
                  <Label htmlFor="oac-channel-name" className="text-gray-300">Channel Name *</Label>
                  <Input
                    id="oac-channel-name"
                    value={channelName}
                    onChange={(e) => setChannelName(e.target.value)}
                    placeholder="e.g. Royal Banjara Official"
                    className="bg-white/5 border-white/10 mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="oac-channel-url" className="text-gray-300">YouTube Channel URL *</Label>
                  <Input
                    id="oac-channel-url"
                    value={channelUrl}
                    onChange={(e) => setChannelUrl(e.target.value)}
                    placeholder="https://youtube.com/@yourchannel"
                    className="bg-white/5 border-white/10 mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="oac-contact-email" className="text-gray-300">Contact Email *</Label>
                  <Input
                    id="oac-contact-email"
                    type="email"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="aapka email"
                    className="bg-white/5 border-white/10 mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="oac-notes" className="text-gray-300">Note (optional)</Label>
                  <Textarea
                    id="oac-notes"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Releases ki details, distributor info, ya koi aur baat..."
                    className="bg-white/5 border-white/10 mt-1 min-h-[90px]"
                  />
                </div>

                <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30">
                  <p className="text-sm text-red-200">
                    💳 OAC Request fee: <span className="font-bold">₹600</span>. Submit karne ke baad UPI payment app
                    apne aap khul jaayegi. <b>Payment confirm hone ke baad hi</b> request studio
                    dashboard mein jaati hai — bina payment request process nahi hoti.
                  </p>
                </div>

                <div className="flex gap-3 pt-2">
                  <Button variant="outline" onClick={() => setShowForm(false)} className="flex-1 border-white/10">
                    Cancel
                  </Button>
                  <Button
                    onClick={handleSubmit}
                    disabled={submitting}
                    data-testid="submit-oac-btn"
                    className="flex-1 bg-gradient-to-r from-red-600 to-pink-600 hover:from-red-700 hover:to-pink-700"
                  >
                    {submitting ? (
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <>
                        <Send className="w-4 h-4 mr-2" /> Submit + Pay ₹600
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Benefits */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { icon: '🎵', title: 'Official Music Badges', desc: 'Har song par official music badge aur art section' },
            { icon: '📊', title: 'Analytics Unlock', desc: 'YouTube Analytics ke advanced stats milte hain' },
            { icon: '🎯', title: 'Fan Reach Boost', desc: 'Topic channel se views aapke main channel par redirect' },
          ].map((b) => (
            <div key={b.title} className="rounded-xl glass-morphism p-5 border border-white/10">
              <p className="text-3xl mb-2">{b.icon}</p>
              <h3 className="text-white font-semibold">{b.title}</h3>
              <p className="text-xs text-gray-400 mt-1">{b.desc}</p>
            </div>
          ))}
        </div>

        {/* Fee box */}
        <div className="rounded-xl bg-gradient-to-r from-red-500/15 to-pink-500/10 border border-red-500/30 p-5 flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h3 className="text-white font-semibold">OAC Request Fee — ₹600</h3>
            <p className="text-xs text-gray-400 mt-1">
              UPI (Royal Banjara Studio) — request ke turant baad payment app khulti hai
            </p>
          </div>
          {unpaidRequests.length > 0 ? (
            <Button
              onClick={() => openPayFor(unpaidRequests[0]._row_id, unpaidRequests[0].channel_name)}
              data-testid="oac-pay-fee-btn"
              className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700"
            >
              <BadgeIndianRupee className="w-4 h-4 mr-2" /> Pay ₹600 ({unpaidRequests.length} pending)
            </Button>
          ) : (
            <Button variant="outline" disabled className="border-emerald-500/30 text-emerald-400">
              <CheckCircle className="w-4 h-4 mr-2" /> All Payments Done
            </Button>
          )}
        </div>

        {/* My Requests */}
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="w-8 h-8 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : requests.length === 0 ? (
          <div className="rounded-2xl glass-morphism p-12 text-center">
            <Youtube className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">Koi OAC Request nahi</h3>
            <p className="text-gray-400">Pehli request bhejein — button upar hai.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {requests.map((r) => {
              const cfg = statusConfig[r.status] || statusConfig.pending;
              const Icon = cfg.icon;
              const isPaid = (r.payment_status || 'unpaid') === 'paid';
              return (
                <div key={r._row_id} className="rounded-xl glass-morphism p-5">
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <div>
                      <h3 className="font-bold text-white flex items-center gap-2">
                        <BadgeCheck className="w-4 h-4 text-red-400" /> {r.channel_name}
                      </h3>
                      {r.channel_url && (
                        <a href={r.channel_url} target="_blank" rel="noreferrer" className="text-xs text-blue-400 hover:underline break-all">
                          {r.channel_url}
                        </a>
                      )}
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        data-testid={`oac-pay-badge-${r._row_id}`}
                        className={`px-3 py-1 rounded-full text-xs font-medium border flex items-center gap-1 ${
                          isPaid
                            ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                            : 'bg-amber-500/20 text-amber-400 border-amber-500/30'
                        }`}
                      >
                        {isPaid ? <CheckCircle className="w-3 h-3" /> : <AlertTriangle className="w-3 h-3" />}
                        {isPaid ? `Paid ₹${r.payment_amount ?? OAC_FEE}` : 'Payment Pending'}
                      </span>
                      <span data-testid="oac-status-badge" className={`px-3 py-1 rounded-full text-xs font-medium border ${cfg.color} flex items-center gap-1`}>
                        <Icon className="w-3 h-3" /> {cfg.label}
                      </span>
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-4 items-center text-xs text-gray-500">
                    <span>📅 {formatDate(r._created_at)}</span>
                    <span>💳 Fee ₹{r.payment_amount ?? OAC_FEE}</span>
                    {isPaid && r.payment_utr && <span>🧾 UTR: {r.payment_utr}</span>}
                    {!isPaid && (
                      <Button
                        size="sm"
                        onClick={() => openPayFor(r._row_id, r.channel_name)}
                        data-testid={`oac-pay-now-${r._row_id}`}
                        className="h-7 text-xs bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700"
                      >
                        Pay ₹{r.payment_amount ?? OAC_FEE} Now
                      </Button>
                    )}
                  </div>
                  {!isPaid && (
                    <p className="mt-2 text-[11px] text-amber-300/80">
                      ⚠️ Payment pending — payment confirm hone ke baad hi ye request studio dashboard mein process ke liye jaayegi.
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <UpiPaymentDialog
        open={payOpen}
        onClose={() => setPayOpen(false)}
        amount={OAC_FEE}
        title="OAC Request Payment"
        note={payNote}
        onPaid={markPaid}
        description="Submit ho gaya! Ab ₹600 OAC fee pay karein aur neeche 'Maine Payment Kar Diya' dabayein — tab hi request Paid mark hogi."
      />
    </DashboardLayout>
  );
};

export default OACRequest;
