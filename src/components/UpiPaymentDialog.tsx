import { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Smartphone, Wallet, BadgeCheck, Loader2 } from 'lucide-react';
import QRCode from 'qrcode';
import { buildUpiLink, STUDIO_UPI_NAME, rupees } from '@/lib/upi';
import { useToast } from '@/hooks/use-toast';
import TakedownFeeBanner from "@/components/TakedownFeeBanner";
import functions from '@/lib/shared/kliv-functions.js';

interface UpiPaymentDialogProps {
  open: boolean;
  onClose: () => void;
  amount: number;
  title: string;
  note: string;
  description?: string;
  /** User ne payment confirm kiya — utr optional UPI transaction id hai. Request tabhi admin dashboard mein dikhti hai. */
  onPaid?: (utr: string) => void | Promise<void>;
}

/**
 * Payment dialog — UPI app kholta hai (mobile) + QR scan option (desktop).
 * Takedown ₹200 aur OAC ₹600 dono isko use karte hain.
 * Payment confirm ("Maine Payment Kar Diya") hone par hi request Paid mark hoti hai
 * aur admin dashboard mein process ke liye dikhti hai.
 */
const UpiPaymentDialog = ({ open, onClose, amount, title, note, description, onPaid }: UpiPaymentDialogProps) => {
  const [qr, setQr] = useState<string>('');
  const [utr, setUtr] = useState('');
  const [confirming, setConfirming] = useState(false);
  const [cfBusy, setCfBusy] = useState(false);
  const { toast } = useToast();

  const link = buildUpiLink(amount, note);

  useEffect(() => {
    if (!open) {
      setUtr('');
      setConfirming(false);
      return;
    }
    QRCode.toDataURL(link, { width: 240, margin: 1, color: { dark: '#1e1b4b', light: '#ffffff' } })
      .then(setQr)
      .catch(() => setQr(''));
  }, [open, link]);

  const payCashfree = async () => {
    setCfBusy(true);
    try {
      document.body.style.pointerEvents = '';
      const o: any = await functions.post('cashfree-pay', { action: 'create', amount, note: note });
      if (!o?.sessionId) throw new Error(o?.error || 'Order nahi bana');
      if (!(window as any).Cashfree) {
        await new Promise<void>((res, rej) => { const s = document.createElement('script'); s.src = 'https://sdk.cashfree.com/js/v3/cashfree.js'; s.onload = () => res(); s.onerror = () => rej(new Error('Cashfree load nahi hua')); document.head.appendChild(s); });
      }
      const cf = (window as any).Cashfree({ mode: o.env === 'prod' ? 'production' : 'sandbox' });
      await cf.checkout({ paymentSessionId: o.sessionId, redirectTarget: '_modal' });
      const v: any = await functions.post('cashfree-pay', { action: 'verify', orderId: o.orderId });
      if (v?.paid) {
        toast({ title: 'Payment successful', description: 'Cashfree se payment mil gaya.' });
        if (onPaid) await onPaid('CF' + o.orderId);
      } else {
        toast({ title: 'Payment pending', description: 'Payment complete nahi hui.', variant: 'destructive' });
      }
    } catch (e: any) {
      toast({ title: 'Cashfree error', description: e?.message || 'Try again', variant: 'destructive' });
    } finally { setCfBusy(false); setTimeout(() => { document.body.style.pointerEvents = ''; }, 300); }
  };


  const confirmPaid = async () => {
    if (!onPaid) return;
    const trimmed = utr.trim();
    if (trimmed && !/^\d{9,18}$/.test(trimmed)) {
      toast({
        title: 'UTR check karein',
        description: 'UPI transaction id (UTR) 9-18 digits ka hota hai — ya blank chhod dein.',
        variant: 'destructive',
      });
      return;
    }
    setConfirming(true);
    try {
      await onPaid(trimmed);
    } finally {
      setConfirming(false);
    }
  };

  return (
    <>
    {cfBusy && (
      <div style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 2147483647, pointerEvents: 'none' }}
        className="flex flex-col items-center gap-1 py-3 px-3 text-center bg-gradient-to-b from-[#2a1060] via-[#1a0b3d] to-[#0d0620] border-b-2 border-amber-400 shadow-2xl">
        <img src="/content/brand/rb-logo.png" alt="Royal Banjara" className="h-14 w-14 rounded-full object-cover ring-2 ring-amber-400" />
        <div className="text-[13px] sm:text-base font-extrabold bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-300 bg-clip-text text-transparent tracking-wide">
          ⭐ Royal Banjara Studio Music Distribution Company ⭐
        </div>
        <div className="text-[10px] text-amber-100/70">🔒 Secure Payment</div>
      </div>
    )}
    <Dialog open={open && !cfBusy} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="bg-gradient-to-b from-[#2a1060] via-[#1a0b3d] to-[#0d0620] border-2 border-amber-400/60 shadow-2xl shadow-purple-900/60 max-w-sm max-h-[90vh] overflow-y-auto">
        <div className="flex flex-col items-center -mb-1"><img src="/content/brand/rb-logo.png" alt="Royal Banjara Studio" className="w-16 h-16 object-contain drop-shadow-[0_0_12px_rgba(251,191,36,0.6)]" /><p className="text-[11px] tracking-widest text-amber-300 uppercase font-semibold">Royal Banjara Studio</p></div>
        {String(title).includes('Plan') && (
          <div className="relative rounded-xl overflow-hidden border border-amber-400/40">
            <img src="/content/covers/23946.jpg" alt="" className="w-full h-24 object-cover opacity-60" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1a0b3d] via-[#1a0b3d]/50 to-transparent flex flex-col justify-end p-3">
              <p className="text-amber-300 font-bold text-sm">👑 Welcome to the Royal Circle</p>
              <p className="text-[11px] text-white/90">Apna music duniya tak pahunchaiye — plan payment ke baad admin activate karega.</p>
            </div>
          </div>
        )}
        <DialogHeader>
          <DialogTitle className="text-white flex items-center gap-2">
            <Wallet className="w-5 h-5 text-emerald-400" /> {title}
          </DialogTitle>
        <TakedownFeeBanner compact />
        </DialogHeader>

        <div className="text-center rounded-2xl border border-emerald-400/30 bg-emerald-400/5 py-3">
          <p className="text-[10px] uppercase tracking-widest text-gray-400">Amount to pay</p>
          <p className="text-4xl font-bold bg-gradient-to-r from-emerald-300 to-teal-300 bg-clip-text text-transparent">
            {rupees(amount)}
          </p>
          <p className="text-xs text-gray-400 mt-1" data-testid="upi-vpa">
            {STUDIO_UPI_NAME} &middot; Secure UPI payment
          </p>
        </div>

        {description && (
          <p className="text-xs text-gray-400 text-center leading-relaxed px-2">{description}</p>
        )}

        {qr && (
          <div className="flex justify-center">
            <div className="p-2 bg-white rounded-xl border border-white/20">
              <img src={qr} alt="UPI QR Code" className="w-44 h-44" />
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 gap-2 text-[11px] text-gray-300"><div className="rounded-lg bg-white/5 border border-white/10 p-2"><span className="text-gray-500">Paying to</span><br/><b>{STUDIO_UPI_NAME}</b></div><div className="rounded-lg bg-white/5 border border-white/10 p-2"><span className="text-gray-500">For</span><br/><b>{title}</b></div></div>
        <div className="flex justify-center gap-3 text-[10px] text-emerald-300"><span>🔒 Secure UPI</span><span>⚡ Instant</span><span>✅ GPay · PhonePe · Paytm</span></div>
        <p className="text-[11px] text-gray-500 text-center">
          Mobile par button dabaane se aapki UPI app (GPay / PhonePe / Paytm) khulegi. Desktop par QR scan karke pay karein.
        </p>

        <div className="space-y-2">
          <div className="rounded-2xl p-[1.5px] bg-gradient-to-r from-amber-300 via-yellow-500 to-amber-300 shadow-[0_0_28px_rgba(251,191,36,0.35)]">
            <div className="rounded-2xl bg-[#140836] p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold tracking-widest text-amber-300 uppercase">⚡ Recommended · Instant</span>
                <span className="text-[10px] text-emerald-300">🔒 256-bit secure</span>
              </div>
              <Button onClick={payCashfree} disabled={cfBusy} data-testid="cashfree-pay-btn" className="w-full h-14 text-base font-extrabold text-black bg-gradient-to-r from-amber-300 via-yellow-400 to-amber-500 hover:brightness-110 shadow-lg shadow-amber-500/40 rounded-xl">{cfBusy ? <Loader2 className="w-5 h-5 mr-2 animate-spin" /> : <Wallet className="w-5 h-5 mr-2" />}Pay {rupees(amount)} Securely</Button>
              <div className="flex flex-wrap justify-center gap-1.5 text-[10px] text-gray-200">
                {['💳 Card', 'UPI', '🏦 NetBanking', '👛 Wallets'].map((m) => <span key={m} className="px-2 py-0.5 rounded-full bg-white/10 border border-white/15">{m}</span>)}
              </div>
              <p className="text-[10px] text-center text-gray-400">Powered by Cashfree Payments · payment verify hone par hi Paid mark hoga</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-[10px] text-gray-500 uppercase tracking-widest"><span className="flex-1 h-px bg-white/10" />ya UPI se<span className="flex-1 h-px bg-white/10" /></div>
          <Button
            onClick={payCashfree}
            disabled={cfBusy}
            data-testid="upi-pay-btn"
            className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 h-11"
          >
            <Smartphone className="w-4 h-4 mr-2" /> Pay {rupees(amount)} — UPI App kholega
          </Button>
        </div>

        {onPaid && (
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-3 space-y-2.5">
            <p className="text-[11px] text-amber-200/90 leading-relaxed">
              <Badge variant="outline" className="border-amber-400/40 text-amber-300 mr-1 text-[10px] px-1.5 py-0">STEP 2</Badge>
              Pay karne ke <b>baad</b> neeche wala button dabayein — tabhi aapki request Paid mark hogi aur studio process karega. Bina payment confirm ki request dashboard mein process nahi hoti.
            </p>
            <div className="space-y-1.5">
              <Label htmlFor="upi-utr" className="text-[11px] text-gray-300 font-normal">
                UPI Transaction ID / UTR <span className="text-gray-500">(optional — payment receipt par milta hai)</span>
              </Label>
              <Input
                id="upi-utr"
                inputMode="numeric"
                placeholder="e.g. 415223987654"
                value={utr}
                onChange={(e) => setUtr(e.target.value)}
                className="bg-white/5 border-white/10 text-white h-9 text-sm"
              />
            </div>
            <Button
              onClick={confirmPaid}
              disabled={confirming}
              data-testid="upi-paid-btn"
              className="w-full bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 h-10"
            >
              {confirming ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <BadgeCheck className="w-4 h-4 mr-2" />}
              Maine Payment Kar Diya
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
    </>
  );
};

export default UpiPaymentDialog;
