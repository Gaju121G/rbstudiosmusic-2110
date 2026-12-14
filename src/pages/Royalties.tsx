import { useState, useEffect, useMemo } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Wallet, TrendingUp, CreditCard, Music, Info, ArrowUpRight, Clock, CheckCircle, AlertCircle, Shield, ExternalLink, ShieldCheck, Sparkles, RefreshCw, FileDown, FileSpreadsheet } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import StatsCard from '@/components/dashboard/StatsCard';
import { Badge } from '@/components/ui/badge';
import db from '@/lib/shared/kliv-database.js';
import auth from '@/lib/shared/kliv-auth.js';
import functions from '@/lib/shared/kliv-functions.js';
import * as XLSX from 'xlsx';
import { useToast } from '@/hooks/use-toast';

interface Track {
  _row_id: number;
  title: string;
  earnings?: number;
  streams?: number;
  status: string;
  spotify_streams?: number;
  youtube_streams?: number;
  apple_streams?: number;
  jiosaavn_streams?: number;
  gaana_streams?: number;
  amazon_streams?: number;
  wynk_streams?: number;
}

interface RoyaltyWithdrawal {
  _row_id: number;
  user_uuid: string;
  amount_paise: number;
  fee_paise?: number | null;
  net_paise?: number | null;
  payment_method: string;
  status: string;
  admin_notes?: string | null;
  _created_at: number;
}

interface PaymentSettings {
  payment_method?: string;
  phone_pay?: string;
  gpay?: string;
  bank_name?: string;
  bank_account_name?: string;
  bank_account_number?: string;
  bank_ifsc?: string;
}

interface RevenueEntry {
  _row_id: number;
  report_id: number;
  track_title?: string;
  song_name_raw?: string;
  platform?: string;
  period_start?: string;
  period_end?: string;
  matched?: number;
  streams?: number;
  gross_revenue?: number;
  artist_share?: number;
  _created_at: number;
}


interface UserProfile {
  _row_id: number;
  kyc_status?: string;
  kyc_verified_at?: number;
  kyc_approval_code?: string;
}

const Royalties = () => {
  const [period, setPeriod] = useState('6months');
  const [tracks, setTracks] = useState<Track[]>([]);
  const [withdrawals, setWithdrawals] = useState<RoyaltyWithdrawal[]>([]);
  const [paymentSettings, setPaymentSettings] = useState<PaymentSettings | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [revenueEntries, setRevenueEntries] = useState<RevenueEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [showWithdrawDialog, setShowWithdrawDialog] = useState(false);
  const [showKycDialog, setShowKycDialog] = useState(false);
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [lastWithdrawAmount, setLastWithdrawAmount] = useState(0);
  const [lastWithdrawFee, setLastWithdrawFee] = useState(0);
  const [lastWithdrawNet, setLastWithdrawNet] = useState(0);
  const [verifiedPaise, setVerifiedPaise] = useState<number | null>(null);
  const [quickPay, setQuickPay] = useState('');
  const [savingQuickPay, setSavingQuickPay] = useState(false);
  const [withdrawError, setWithdrawError] = useState<string | null>(null);
  const [kycCode, setKycCode] = useState('');
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [reportBusy, setReportBusy] = useState<string | null>(null);
  const { toast } = useToast();

  // ===== Studio reports download — official PDF (server-generated) + Excel =====
  // song diya to SIRF usi song ki saari reports, warna artist ki saari reports
  const downloadReportPdf = async (song?: string) => {
    const key = song ?? '__all__';
    if (reportBusy) return;
    setReportBusy(key);
    try {
      const res = await functions.post<{ ok?: boolean; base64?: string; fileName?: string; message?: string }>('revenue-artist-report', {
        action: 'pdf',
        ...(song ? { song } : {}),
      });
      if (!res.ok || !res.base64) {
        toast({ title: 'PDF nahi bana', description: res.message || 'Thodi der baad try karein.', variant: 'destructive' });
        return;
      }
      const link = document.createElement('a');
      link.href = 'data:application/pdf;base64,' + res.base64;
      link.download = res.fileName || 'RB-revenue-report.pdf';
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast({ title: 'PDF download ho gaya 📄', description: song ? `${song} — saari uploaded reports` : 'Aapki saari uploaded reports' });
    } catch (e) {
      console.error('artist report pdf failed', e);
      toast({ title: 'PDF nahi bana', description: 'Server se connect nahi ho paya.', variant: 'destructive' });
    } finally {
      setReportBusy(null);
    }
  };

  const downloadReportExcel = (song?: string) => {
    try {
      const flat = revenueEntries
        .filter((e) => (e.matched ?? 1) === 1)
        .filter((e) => (song ? (e.track_title || e.song_name_raw) === song : true))
        .map((e) => ({
          Song: e.track_title || e.song_name_raw || '-',
          Platform: e.platform || '-',
          Period: (e.period_start || '') + (e.period_end ? ' se ' + e.period_end : ''),
          Plays: e.streams || 0,
          'Royalty 100%': Number((e.gross_revenue || 0).toFixed(2)),
          'My Share 70%': Number((e.artist_share || 0).toFixed(2)),
        }));
      if (!flat.length) {
        toast({ title: 'Koi report nahi mili', variant: 'destructive' });
        return;
      }
      const ws = XLSX.utils.json_to_sheet(flat);
      ws['!cols'] = [{ wch: 32 }, { wch: 16 }, { wch: 22 }, { wch: 10 }, { wch: 14 }, { wch: 14 }];
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Revenue Reports');
      const name = 'RB-revenue-' + (song ? String(song).replace(/[^a-z0-9]+/gi, '-').toLowerCase().slice(0, 30) : 'all-songs') + '.xlsx';
      XLSX.writeFile(wb, name);
      toast({ title: 'Excel download ho gaya 📊', description: flat.length + ' report rows' });
    } catch (e) {
      console.error('artist report excel failed', e);
      toast({ title: 'Excel nahi bana', variant: 'destructive' });
    }
  };

  const fetchData = async () => {
      try {
        const user = await auth.getUser();
        if (user) {
          const userId = user.userUuid;
          console.log('Current user:', userId);
          // Filter all data by user ID
          const [trackData, withdrawalData, settingsData, profileData, revenueLineData] = await Promise.all([
            db.query('tracks', { _created_by: `eq.${userId}` }),
            db.query('royalty_withdrawals', { order: '_created_at.desc' }),
            db.query('user_payment_settings', { _created_by: `eq.${userId}` }),
            db.query('user_profiles', { user_id: `eq.${userId}` }),
            db.query('revenue_entries', { artist_user_uuid: `eq.${userId}`, order: '_row_id.desc', limit: 200 })
          ]);
          setTracks((trackData || []) as unknown as Track[]);
          setWithdrawals((withdrawalData || []) as unknown as RoyaltyWithdrawal[]);
          // platform-enforced withdrawable balance (2% fee wala payout system)
          try {
            const st = await functions.post<{ ok?: boolean; availablePaise?: number }>('royalty-withdraw', { action: 'mystatus' });
            if (st.ok && typeof st.availablePaise === 'number') setVerifiedPaise(st.availablePaise);
          } catch { /* optional — fallback calc neeche */ }
          setPaymentSettings(settingsData?.[0] || null);
          setUserProfile((profileData?.[0] || null) as unknown as UserProfile | null);
          setRevenueEntries((revenueLineData || []) as unknown as RevenueEntry[]);
        }
      } catch (error) {
        console.error('Error fetching royalties:', error);
      } finally {
        setLoading(false);
      }
  };

  useEffect(() => {
    fetchData();
    // Revenue import/delete hote hi artist dashboard apne aap refresh ho jaye
    const h = () => fetchData();
    window.addEventListener('rbs:revenue-updated', h);
    window.addEventListener('focus', h);
    return () => {
      window.removeEventListener('rbs:revenue-updated', h);
      window.removeEventListener('focus', h);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isKycVerified = userProfile?.kyc_status === 'verified';

  const totalEarnings = tracks.reduce((sum, t) => sum + (t.earnings || 0), 0);
  const liveTracks = tracks.filter(t => t.status === 'approved' || t.status === 'live');
  const pendingTracks = tracks.filter(t => t.status === 'pending');
  
  const pendingWithdrawalsPaise = withdrawals.filter(w => w.status === 'pending').reduce((sum, w) => sum + (w.amount_paise || 0), 0);
  const paidWithdrawalsPaise = withdrawals.filter(w => w.status === 'paid').reduce((sum, w) => sum + (w.amount_paise || 0), 0);
  const feesPaidPaise = withdrawals.filter(w => w.status === 'paid').reduce((sum, w) => sum + (w.fee_paise ?? Math.round((w.amount_paise || 0) * 0.02)), 0);
  const pendingWithdrawals = pendingWithdrawalsPaise / 100;
  // platform-verified withdrawable balance (fallback: earnings minus past payouts)
  const availableBalance = verifiedPaise !== null ? verifiedPaise / 100 : Math.max(0, totalEarnings - pendingWithdrawals - paidWithdrawalsPaise / 100);
  // 2% processing charge — paise-perfect round
  const feeOf = (amt: number) => Math.round(amt * 2) / 100;

  // Studio ke submit kiye revenue reports — artist ke apne hisse ke saath
  const revenueReports = useMemo(() => {
    const map = new Map<number, { reportId: number; platform: string; period: string; gross: number; artistShare: number; songCount: number; createdAt: number; songs: { title: string; gross: number; share: number; plays: number }[] }>();
    for (const e of revenueEntries) {
      const g = map.get(e.report_id) ?? {
        reportId: e.report_id,
        platform: e.platform || 'Platform',
        period: (e.period_start || '') + ' to ' + (e.period_end || ''),
        gross: 0,
        artistShare: 0,
        songCount: 0,
        createdAt: e._created_at,
        songs: [],
      };
      g.gross += e.gross_revenue || 0;
      g.artistShare += e.artist_share || 0;
      g.songCount += e.matched ? 1 : 0;
      g.createdAt = Math.max(g.createdAt, e._created_at);
      if (e.matched) g.songs.push({ title: e.track_title || e.song_name_raw || 'Song', gross: e.gross_revenue || 0, share: e.artist_share || 0, plays: e.streams || 0 });
      map.set(e.report_id, g);
    }
    return Array.from(map.values()).sort((a, b) => b.createdAt - a.createdAt);
  }, [revenueEntries]);

  // REAL platform-wise plays — tracks ke platform stream columns se (fake estimate nahi)
  const platformSeries: Array<[string, keyof Track, string]> = [
    ['Spotify', 'spotify_streams', '#1DB954'],
    ['YouTube Music', 'youtube_streams', '#FF0000'],
    ['Apple Music', 'apple_streams', '#FA243C'],
    ['JioSaavn', 'jiosaavn_streams', '#2BC5B4'],
    ['Gaana', 'gaana_streams', '#FC6C34'],
    ['Amazon Music', 'amazon_streams', '#FF9900'],
    ['Wynk Music', 'wynk_streams', '#E6355B'],
  ];
  const platformData = platformSeries
    .map(([name, key, color]) => ({ name, value: tracks.reduce((s, t) => s + (Number(t[key]) || 0), 0), color }))
    .filter((p) => p.value > 0);

  // Real monthly earnings — studio ke revenue reports se (artist ke 70% hisse)
  const monthlyData = useMemo(() => {
    const months: { key: string; month: string; spotify: number; apple: number; amazon: number; other: number }[] = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push({ key: `${d.getFullYear()}-${d.getMonth()}`, month: d.toLocaleString('en-US', { month: 'short' }), spotify: 0, apple: 0, amazon: 0, other: 0 });
    }
    for (const e of revenueEntries) {
      if (!e.matched) continue;
      const d = new Date(e.period_end || '');
      if (isNaN(d.getTime())) continue;
      const m = months.find((mm) => mm.key === `${d.getFullYear()}-${d.getMonth()}`);
      if (!m) continue;
      const amt = e.artist_share || 0;
      const p = (e.platform || '').toLowerCase();
      if (p.includes('spotify')) m.spotify += amt;
      else if (p.includes('apple')) m.apple += amt;
      else if (p.includes('amazon')) m.amazon += amt;
      else m.other += amt;
    }
    return months;
  }, [revenueEntries]);

  const trackEarnings = tracks.map(t => ({
    title: t.title.length > 20 ? t.title.substring(0, 20) + '...' : t.title,
    earnings: t.earnings || 0,
    streams: t.streams || 0,
    status: t.status
  }));

  // Check KYC status - automatic verification
  const checkKycStatus = async () => {
    setSubmitting(true);
    try {
      const user = await auth.getUser();
      if (!user) return;
      const userId = user.userUuid;
      
      const profileData = await db.query('user_profiles', { user_id: `eq.${userId}` });
      if (profileData && profileData.length > 0) {
        setUserProfile(profileData[0] as unknown as UserProfile | null);
        if (profileData[0].kyc_status === 'verified') {
          toast({ title: 'KYC Verified! 🎉', description: 'Your identity has been verified. You can now withdraw funds.' });
        } else {
          toast({ title: 'KYC Pending', description: 'Your KYC is still being processed. Please complete verification on the portal.' });
        }
      }
    } catch (error) {
      console.error('Error checking KYC status:', error);
      toast({ title: 'Error', description: 'Failed to check status', variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyKyc = async () => {
    if (!kycCode.trim()) {
      toast({ title: 'Enter KYC Code', description: 'Please enter the KYC approval code from admin', variant: 'destructive' });
      return;
    }
    
    setSubmitting(true);
    try {
      // Verify the code matches
      if (userProfile?.kyc_approval_code && kycCode.trim().toLowerCase() === userProfile.kyc_approval_code.toLowerCase()) {
        await db.update('user_profiles', { _row_id: `eq.${userProfile._row_id}` }, {
          kyc_status: 'verified',
          kyc_verified_at: Math.floor(Date.now() / 1000)
        });
        
        toast({ title: 'KYC Verified!', description: 'Your identity has been verified. You can now withdraw funds.' });
        setShowKycDialog(false);
        setKycCode('');
        
        // Refresh user profile
        const user = await auth.getUser();
        const userId = user?.userUuid;
        const profileData = await db.query('user_profiles', { user_id: `eq.${userId}` });
        setUserProfile((profileData?.[0] || null) as unknown as UserProfile | null);
      } else {
        toast({ title: 'Invalid Code', description: 'The KYC approval code is incorrect. Please check with admin.', variant: 'destructive' });
      }
    } catch (error) {
      console.error('KYC verification error:', error);
      toast({ title: 'Error', description: 'Failed to verify KYC', variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  };

  const saveQuickPayment = async () => {
    const v = quickPay.trim();
    if (!/^[0-9]{6,15}$/.test(v)) {
      toast({ title: 'Sahi number daalein', description: 'PhonePe / GPay ka 10-digit mobile number', variant: 'destructive' });
      return;
    }
    setSavingQuickPay(true);
    try {
      const user = await auth.getUser();
      await db.insert('user_payment_settings', {
        user_id: user?.userUuid || '',
        payment_method: 'phonepe',
        phone_pay: v,
      });
      toast({ title: 'Payout method saved ✓', description: 'Ab withdrawal kar sakte hain' });
      await fetchData();
    } catch (error) {
      toast({ title: 'Save fail', description: (error as Error)?.message || 'Dobara try karein', variant: 'destructive' });
    } finally {
      setSavingQuickPay(false);
    }
  };

  const handleWithdraw = async () => {
    const amount = parseFloat(withdrawAmount);
    if (isNaN(amount) || amount <= 0 || amount < 500) {
      toast({ title: 'Invalid amount', description: 'Minimum withdrawal ₹500 hai', variant: 'destructive' });
      return;
    }
    // NOTE: balance aur KYC checks SERVER-side hote hain — platform rule enforce
    // karta hai ki balance kabhi negative na ho (2% fee bhi server compute karta hai)
    if (!paymentSettings?.payment_method) {
      toast({ title: 'Payment method required', description: 'Please add a payment method in Settings first', variant: 'destructive' });
      return;
    }

    setWithdrawError(null);
    setSubmitting(true);
    try {
      let paymentDetails = '';
      if (paymentSettings.payment_method === 'phonepe' && paymentSettings.phone_pay) {
        paymentDetails = `PhonePe: ${paymentSettings.phone_pay}`;
      } else if (paymentSettings.payment_method === 'gpay' && paymentSettings.gpay) {
        paymentDetails = `Google Pay: ${paymentSettings.gpay}`;
      } else if (paymentSettings.payment_method === 'bank') {
        paymentDetails = `Bank: ${paymentSettings.bank_name || ''} | A/C: ${paymentSettings.bank_account_name || ''} | No: ${paymentSettings.bank_account_number || ''} | IFSC: ${paymentSettings.bank_ifsc || ''}`;
      }

      // 2% fee SERVER-side compute hoti hai — yahan sirf request jati hai,
      // platform rule balance kabhi negative nahi hone deta
      const res = await functions.post<{ ok?: boolean; message?: string; amountRupees?: number; feeRupees?: number; netRupees?: number }>('royalty-withdraw', {
        action: 'request',
        amountRupees: amount,
        paymentMethod: paymentSettings.payment_method,
        paymentDetails,
      });

      if (res.ok) {
        setLastWithdrawAmount(res.amountRupees ?? amount);
        setLastWithdrawFee(res.feeRupees ?? feeOf(amount));
        setLastWithdrawNet(res.netRupees ?? amount - feeOf(amount));
        setShowWithdrawDialog(false);
        setWithdrawAmount('');
        setShowSuccessDialog(true);
        // Automatic WhatsApp — artist confirm + admin ko khabar (FREE, branded)
        try {
          const amt2 = (res.amountRupees ?? amount).toFixed(2);
          const net2 = (res.netRupees ?? amount - feeOf(amount)).toFixed(2);
          functions.post('wa-notify', { action: 'notify', kind: 'withdrawal_requested', vars: { amount: amt2, net: net2 } }).catch(() => {});
          functions.post('wa-notify', { action: 'notify', kind: 'withdrawal_admin', vars: { artist: String((userProfile as unknown as { display_name?: string })?.display_name || 'Artist'), amount: amt2 } }).catch(() => {});
        } catch { /* WhatsApp best-effort */ }
        await fetchData();
      } else {
        setWithdrawError(res.message || 'Request nahi gayi — dobara try karein');
        toast({ title: 'Request nahi gayi', description: res.message || 'Dobara try karein', variant: 'destructive' });
      }
    } catch (error) {
      console.error('Withdrawal error:', error);
      setWithdrawError((error as Error)?.message || 'Failed to process withdrawal request');
      toast({ title: 'Error', description: (error as Error)?.message || 'Failed to process withdrawal request', variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp * 1000).toLocaleDateString('en-IN', { 
      day: 'numeric', month: 'short', year: 'numeric' 
    });
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold text-white">Royalties</h1>
            <p className="text-gray-400 mt-1">Track your earnings across all platforms</p>
          </div>
          <div className="flex gap-3 flex-wrap">
            <Select value={period} onValueChange={setPeriod}>
              <SelectTrigger className="w-40 bg-white/5 border-white/10">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-card border-white/10">
                <SelectItem value="1month">Last Month</SelectItem>
                <SelectItem value="3months">Last 3 Months</SelectItem>
                <SelectItem value="6months">Last 6 Months</SelectItem>
                <SelectItem value="1year">Last Year</SelectItem>
              </SelectContent>
            </Select>
            <Button 
              onClick={() => setShowWithdrawDialog(true)}
              disabled={availableBalance < 500}
              className="bg-gradient-to-r from-green-600 to-emerald-600"
            >
              <ArrowUpRight className="w-4 h-4 mr-2" />
              Withdraw
            </Button>
          </div>
        </div>

        {/* KYC Verification Section - Animated */}
        <div className={`relative overflow-hidden rounded-2xl p-6 border transition-all duration-500 ${isKycVerified ? 'bg-gradient-to-r from-green-500/10 via-emerald-500/5 to-green-500/10 border-green-500/30' : 'bg-gradient-to-r from-yellow-500/10 via-orange-500/5 to-yellow-500/10 border-yellow-500/30'}`}>
          {/* Animated background */}
          <div className={`absolute inset-0 opacity-20 ${isKycVerified ? 'bg-gradient-to-r from-green-600/20 via-transparent to-green-600/20' : 'bg-gradient-to-r from-yellow-600/20 via-transparent to-yellow-600/20'} animate-pulse`} />
          
          <div className="relative flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              {isKycVerified ? (
                <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center animate-pulse shadow-lg shadow-green-500/20">
                  <ShieldCheck className="w-8 h-8 text-green-400" />
                </div>
              ) : (
                <div className="w-16 h-16 rounded-full bg-yellow-500/20 flex items-center justify-center animate-bounce shadow-lg shadow-yellow-500/20" style={{ animationDuration: '2s' }}>
                  <Shield className="w-8 h-8 text-yellow-400" />
                </div>
              )}
              <div>
                <div className="flex items-center gap-2">
                  <h3 className={`text-xl font-bold ${isKycVerified ? 'text-green-400' : 'text-yellow-400'}`}>
                    {isKycVerified ? 'KYC Verified' : 'KYC Verification Required'}
                  </h3>
                  {isKycVerified && <Sparkles className="w-5 h-5 text-green-400 animate-pulse" />}
                </div>
                <p className="text-sm text-gray-400">
                  {isKycVerified 
                    ? '✓ Your identity is verified. You can withdraw funds.' 
                    : 'Complete KYC on the portal - Automatic approval when verified!'}
                </p>
              </div>
            </div>
            {!isKycVerified && (
              <div className="flex flex-wrap gap-2">
                <Button
                  asChild
                  className="bg-gradient-to-r from-yellow-600 to-orange-600 hover:from-yellow-700 hover:to-orange-700 shadow-lg shadow-orange-500/20 transition-all hover:scale-105"
                >
                  <a href="https://artist-label-kyc-verification.kliv.site" target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="w-4 h-4 mr-2" />
                    Complete KYC Now
                  </a>
                </Button>
                <Button
                  onClick={checkKycStatus}
                  variant="outline"
                  className="border-yellow-500/50 text-yellow-400 hover:bg-yellow-500/10"
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Check Status
                </Button>
              </div>
            )}
          </div>
          {!isKycVerified && (
            <div className="relative mt-4 p-4 bg-white/5 rounded-xl border border-white/10">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-purple-500/20 flex items-center justify-center flex-shrink-0">
                  <Sparkles className="w-4 h-4 text-purple-400" />
                </div>
                <div>
                  <p className="text-sm text-purple-300 font-medium mb-1">Automatic Verification!</p>
                  <p className="text-xs text-gray-400">
                    Complete your KYC on the verification portal with the same email/name. Admin will automatically approve when details match. No code needed!
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatsCard
            title="Total Earnings"
            value={`₹${totalEarnings.toFixed(2)}`}
            change={totalEarnings > 0 ? "+0%" : "No earnings yet"}
            changeType={totalEarnings > 0 ? "positive" : "neutral"}
            icon={Wallet}
            gradient="from-green-500 to-emerald-500"
          />
          <StatsCard
            title="Available Balance"
            value={`₹${availableBalance.toFixed(2)}`}
            change={availableBalance >= 500 ? 'Ready to withdraw • 2% fee per payout' : 'Min ₹500 needed'}
            changeType={availableBalance >= 500 ? 'positive' : 'neutral'}
            icon={TrendingUp}
            gradient="from-blue-500 to-cyan-500"
          />
          <StatsCard
            title="Pending Payout"
            value={`₹${pendingWithdrawals.toFixed(2)}`}
            icon={Clock}
            gradient="from-yellow-500 to-orange-500"
          />
          <StatsCard
            title="Total Releases"
            value={tracks.length.toString()}
            change={`${liveTracks.length} live, ${pendingTracks.length} pending`}
            icon={CreditCard}
            gradient="from-purple-500 to-pink-500"
          />
        </div>

        {/* Royalty Wallet — verified balance + quick withdraw (tracks ho ya na ho) */}
        <div className="rounded-2xl glass-morphism p-6" data-testid="royalty-wallet">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-500/20">
                <Wallet className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Royalty Wallet</h3>
                <p className="text-sm text-gray-400">Verified withdrawable balance — 2% processing charge per payout</p>
              </div>
            </div>
            <div className="flex items-center gap-5 flex-wrap">
              <div className="text-right" data-testid="wallet-available">
                <p className="text-2xl font-bold text-green-400">₹{availableBalance.toFixed(2)}</p>
                <p className="text-xs text-gray-400">Available to withdraw</p>
              </div>
              <button
                onClick={() => fetchData()}
                data-testid="wallet-refresh"
                aria-label="Refresh balance"
                title="Balance refresh karein"
                className="p-2.5 rounded-xl bg-white/5 border border-white/10 hover:border-green-400/50 hover:bg-green-500/10 text-gray-300 hover:text-green-400 transition-all"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
              <Button
                onClick={() => setShowWithdrawDialog(true)}
                disabled={availableBalance < 500}
                data-testid="withdraw-button"
                className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
              >
                <ArrowUpRight className="w-4 h-4 mr-2" />
                Withdraw
              </Button>
            </div>
          </div>
          {pendingWithdrawals > 0 && (
            <p className="text-xs text-yellow-300 mt-3 flex items-center gap-1.5" data-testid="wallet-pending">
              <Clock className="w-3.5 h-3.5" />
              ₹{pendingWithdrawals.toFixed(2)} payout studio approval ke pending me hai — approve hone par receive ho jayega.
            </p>
          )}
          {feesPaidPaise > 0 && (
            <p className="text-xs text-gray-500 mt-2">Ab tak ke paid payouts par total 2% charge: ₹{(feesPaidPaise / 100).toFixed(2)}</p>
          )}
        </div>

        {verifiedPaise !== null && totalEarnings > 0 && verifiedPaise < Math.round(totalEarnings * 100) && (
          <div data-testid="sync-note" className="rounded-xl bg-blue-500/10 border border-blue-500/20 p-3.5 flex items-start gap-2.5">
            <Info className="w-4 h-4 text-blue-400 mt-0.5 flex-shrink-0" />
            <p className="text-sm text-blue-200">
              Naye earnings revenue import hote hi withdrawable balance me apne aap sync ho jaate hain — studio ke payout system ka automatic sync. Balance yahan update na dikhe to ek baar refresh karein.
            </p>
          </div>
        )}

        {revenueReports.length > 0 && (
          <div className="rounded-2xl glass-morphism p-6">
            <div className="flex items-center gap-2 mb-4 flex-wrap">
              <Wallet className="w-5 h-5 text-green-400" />
              <h3 className="text-xl font-bold text-white">Studio Revenue Reports</h3>
              <Badge className="bg-green-500/20 text-green-400">Aapka Hissa — 70%</Badge>
              <div className="ml-auto flex items-center gap-2">
                <button
                  onClick={() => downloadReportPdf()}
                  disabled={reportBusy !== null}
                  data-testid="download-all-pdf-btn"
                  className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/15 text-xs text-gray-200 hover:border-green-400/60 hover:text-green-300 transition-all flex items-center gap-1.5 disabled:opacity-50"
                >
                  <FileDown className="w-3.5 h-3.5" /> {reportBusy === '__all__' ? 'Ban raha hai…' : 'All Reports PDF'}
                </button>
                <button
                  onClick={() => downloadReportExcel()}
                  data-testid="download-all-excel-btn"
                  className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/15 text-xs text-gray-200 hover:border-emerald-400/60 hover:text-emerald-300 transition-all flex items-center gap-1.5"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" /> All Reports Excel
                </button>
              </div>
            </div>
            <div className="space-y-4">
              {revenueReports.map((r) => (
                <div key={r.reportId} className="p-4 rounded-xl bg-white/5 border border-white/10">
                  <div className="flex justify-between items-start gap-2 flex-wrap">
                    <div className="min-w-0">
                      <p className="text-white font-medium truncate">{r.platform} — {r.period}</p>
                      <p className="text-xs text-gray-400 mt-0.5">{r.songCount} song{r.songCount > 1 ? 's' : ''} • {formatDate(r.createdAt)}</p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <Badge className="bg-white/10 text-gray-300">100%: {'\u20B9'}{r.gross.toFixed(2)}</Badge>
                      <Badge className="bg-green-500/20 text-green-400">Aapka 70%: {'\u20B9'}{r.artistShare.toFixed(2)}</Badge>
                    </div>
                  </div>
                  {r.songs.length > 0 && (
                    <div className="overflow-x-auto mt-3">
                      <table aria-label="Revenue report songs" className="w-full min-w-[420px]">
                        <thead>
                          <tr className="border-b border-white/10">
                            <th className="text-left py-1.5 px-2 text-gray-400 font-medium text-xs">Song</th>
                            <th className="text-right py-1.5 px-2 text-gray-400 font-medium text-xs">Plays (is period, real)</th>
                            <th className="text-right py-1.5 px-2 text-gray-400 font-medium text-xs">Royalty (100%)</th>
                            <th className="text-right py-1.5 px-2 text-gray-400 font-medium text-xs">Your Share (70%)</th>
                            <th className="text-right py-1.5 px-2 text-gray-400 font-medium text-xs">Reports Download</th>
                          </tr>
                        </thead>
                        <tbody>
                          {r.songs.map((s, i) => (
                            <tr key={i} className="border-b border-white/5">
                              <td className="py-1.5 px-2 text-gray-200 text-xs">{s.title}</td>
                              <td className="py-1.5 px-2 text-right text-blue-300 text-xs">{s.plays > 0 ? s.plays.toLocaleString('en-IN') : '—'}</td>
                              <td className="py-1.5 px-2 text-right text-gray-300 text-xs">{'\u20B9'}{s.gross.toFixed(2)}</td>
                              <td className="py-1.5 px-2 text-right text-green-400 text-xs font-medium">{'\u20B9'}{s.share.toFixed(2)}</td>
                              <td className="py-1.5 px-2 text-right">
                                <div className="inline-flex gap-1">
                                  <button
                                    onClick={() => downloadReportPdf(s.title)}
                                    disabled={reportBusy !== null}
                                    aria-label={s.title + ' ki saari reports ka PDF download karein'}
                                    title="Isi song ki SAARI uploaded reports — PDF"
                                    className="p-1.5 rounded-md bg-white/5 border border-white/10 text-gray-300 hover:border-red-400/60 hover:text-red-300 transition-all disabled:opacity-50"
                                  >
                                    <FileDown className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => downloadReportExcel(s.title)}
                                    aria-label={s.title + ' ki saari reports ka Excel download karein'}
                                    title="Isi song ki SAARI uploaded reports — Excel"
                                    className="p-1.5 rounded-md bg-white/5 border border-white/10 text-gray-300 hover:border-emerald-400/60 hover:text-emerald-300 transition-all"
                                  >
                                    <FileSpreadsheet className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {withdrawals.length > 0 && (
          <div className="rounded-2xl glass-morphism p-6">
            <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
              <h3 className="text-xl font-bold text-white">Withdrawal History</h3>
              <Badge className="bg-amber-500/20 text-amber-300">2% processing charge per withdrawal</Badge>
            </div>
            <div className="space-y-3">
              {withdrawals.slice(0, 8).map((w) => {
                const amt = (w.amount_paise || 0) / 100;
                const fee = (w.fee_paise ?? Math.round(w.amount_paise * 0.02)) / 100;
                const net = (w.net_paise ?? ((w.amount_paise || 0) - (w.fee_paise ?? Math.round(w.amount_paise * 0.02)))) / 100;
                return (
                <div key={w._row_id} data-testid={`withdrawal-row-${w._row_id}`} className="flex items-center justify-between p-4 rounded-xl bg-white/5">
                  <div className="flex items-center gap-3">
                    {w.status === 'paid' ? (
                      <CheckCircle className="w-5 h-5 text-green-400" />
                    ) : w.status === 'pending' ? (
                      <Clock className="w-5 h-5 text-yellow-400" />
                    ) : (
                      <AlertCircle className="w-5 h-5 text-red-400" />
                    )}
                    <div>
                      <p className="text-white font-medium">
                        ₹{amt.toFixed(2)}{' '}
                        <span className="text-sm text-gray-400 font-normal">(charge ₹{fee.toFixed(2)} → net ₹{net.toFixed(2)})</span>
                      </p>
                      <p className="text-sm text-gray-400">{(w.payment_method || '').toUpperCase()} • {formatDate(w._created_at)}</p>
                      {w.status === 'rejected' && w.admin_notes && (
                        <p className="text-xs text-red-300 mt-1">Reason: {w.admin_notes}</p>
                      )}
                    </div>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    w.status === 'paid' ? 'bg-green-500/20 text-green-400' :
                    w.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400' :
                    'bg-red-500/20 text-red-400'
                  }`}>
                    {w.status.charAt(0).toUpperCase() + w.status.slice(1)}
                  </span>
                </div>
                );
              })}
            </div>
          </div>
        )}

        {totalEarnings === 0 && tracks.length > 0 && (
          <div className="rounded-2xl bg-blue-500/10 border border-blue-500/20 p-4 flex items-start gap-3">
            <Info className="w-5 h-5 text-blue-400 mt-0.5 flex-shrink-0" />
            <div>
              <h3 className="font-medium text-blue-300">Your royalties will appear here</h3>
              <p className="text-sm text-blue-200/70 mt-1">
                Once your tracks are approved and distributed, earnings will be tracked here. Reports update monthly.
              </p>
            </div>
          </div>
        )}

        {tracks.length === 0 && !loading && (
          <div className="rounded-2xl glass-morphism p-12 text-center">
            <Music className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">No releases yet</h3>
            <p className="text-gray-400 mb-4">Upload your first track to start earning royalties</p>
            <Button onClick={() => window.location.href = '/dashboard/upload'}>Upload Music</Button>
          </div>
        )}

        {tracks.length > 0 && (
          <>
            <div className="grid lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 rounded-2xl glass-morphism p-6">
                <h3 className="text-xl font-bold text-white mb-6">Earnings by Platform</h3>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={monthlyData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                      <XAxis dataKey="month" stroke="#6b7280" fontSize={12} />
                      <YAxis stroke="#6b7280" fontSize={12} tickFormatter={(v) => `₹${v}`} />
                      <Tooltip contentStyle={{ backgroundColor: 'rgba(17, 17, 27, 0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }} formatter={(value: number) => [`₹${value}`, '']} />
                      <Bar dataKey="spotify" fill="#1DB954" radius={[4, 4, 0, 0]} name="Spotify" />
                      <Bar dataKey="apple" fill="#FA243C" radius={[4, 4, 0, 0]} name="Apple Music" />
                      <Bar dataKey="amazon" fill="#FF9900" radius={[4, 4, 0, 0]} name="Amazon Music" />
                      <Bar dataKey="other" fill="#8b5cf6" radius={[4, 4, 0, 0]} name="Other" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="rounded-2xl glass-morphism p-6">
                <h3 className="text-xl font-bold text-white mb-6">Platform Share</h3>
                {platformData.length > 0 ? (
                  <>
                    <div className="h-[200px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie data={platformData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={2} dataKey="value">
                            {platformData.map((entry, index) => (<Cell key={`cell-${index}`} fill={entry.color} />))}
                          </Pie>
                          <Tooltip contentStyle={{ backgroundColor: 'rgba(17, 17, 27, 0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }} formatter={(value: number) => [`${value.toLocaleString('en-IN')} plays`, '']} />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="space-y-2 mt-4">
                      {platformData.map((platform) => (
                        <div key={platform.name} className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: platform.color }} />
                            <span className="text-sm text-gray-400">{platform.name}</span>
                          </div>
                          <span className="text-sm font-medium text-white">{platform.value.toLocaleString('en-IN')} plays</span>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="h-[200px] flex items-center justify-center">
                    <p className="text-gray-500 text-center">Platform data will appear<br/>after your first streams</p>
                  </div>
                )}
              </div>
            </div>

            <div className="rounded-2xl glass-morphism p-6 overflow-hidden">
              <h3 className="text-xl font-bold text-white mb-6">Earnings by Track</h3>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[500px]">
                  <thead>
                    <tr className="border-b border-white/10">
                      <th className="text-left py-3 px-4 text-gray-400 font-medium">Track</th>
                      <th className="text-left py-3 px-4 text-gray-400 font-medium">Status</th>
                      <th className="text-left py-3 px-4 text-gray-400 font-medium">Streams</th>
                      <th className="text-left py-3 px-4 text-gray-400 font-medium">Earnings</th>
                    </tr>
                  </thead>
                  <tbody>
                    {trackEarnings.map((track, index) => (
                      <tr key={`earn-${track.title.slice(0, 20)}-${index}`} className="border-b border-white/5 hover:bg-white/5">
                        <td className="py-3 px-4 text-white">{track.title}</td>
                        <td className="py-3 px-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${track.status === 'approved' || track.status === 'live' ? 'bg-green-500/20 text-green-400' : track.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400' : 'bg-red-500/20 text-red-400'}`}>
                            {track.status.charAt(0).toUpperCase() + track.status.slice(1)}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-white">{track.streams.toLocaleString()}</td>
                        <td className="py-3 px-4 text-green-400 font-medium">₹{track.earnings.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {/* KYC Verification Dialog */}
        <Dialog open={showKycDialog} onOpenChange={setShowKycDialog}>
          <DialogContent className="bg-card border-white/10">
            <DialogHeader>
              <DialogTitle className="text-white flex items-center gap-2">
                <Shield className="w-5 h-5 text-yellow-400" />
                Enter KYC Approval Code
              </DialogTitle>
              <DialogDescription>
                Enter the approval code provided by admin after your KYC is verified.
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20">
                <p className="text-sm text-blue-300">
                  <strong>Haven't completed KYC yet?</strong>
                  <br />
                  <a 
                    href="https://artist-label-kyc-verification.kliv.site" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="underline text-blue-400 hover:text-blue-300"
                  >
                    Click here to complete KYC verification →
                  </a>
                </p>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="kycCode">Approval Code</Label>
                <Input
                  id="kycCode"
                  value={kycCode}
                  onChange={(e) => setKycCode(e.target.value)}
                  placeholder="Enter the code from admin"
                  className="bg-white/5 border-white/10 text-center text-lg tracking-widest font-mono"
                />
              </div>
            </div>
            
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowKycDialog(false)} className="border-white/20">
                Cancel
              </Button>
              <Button 
                onClick={handleVerifyKyc} 
                disabled={submitting || !kycCode.trim()}
                className="bg-gradient-to-r from-green-600 to-emerald-600"
              >
                {submitting ? 'Verifying...' : 'Verify Code'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={showWithdrawDialog} onOpenChange={setShowWithdrawDialog}>
          <DialogContent className="bg-card border-white/10 max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-white">Request Withdrawal</DialogTitle>
              <DialogDescription>
                Available balance: ₹{availableBalance.toFixed(2)} • Minimum: ₹500 • 2% processing charge automatic
              </DialogDescription>
            </DialogHeader>
            
            {!paymentSettings?.payment_method ? (
              <div className="space-y-4">
                <div className="text-center">
                  <AlertCircle className="w-10 h-10 text-yellow-400 mx-auto mb-2" />
                  <p className="text-white font-medium">Payout method add karein</p>
                  <p className="text-gray-400 text-sm">PhonePe / GPay number se 30 second me — baad me Settings me badal sakte hain</p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="quick-pay">PhonePe / GPay number</Label>
                  <Input
                    id="quick-pay"
                    type="tel"
                    value={quickPay}
                    onChange={(e) => setQuickPay(e.target.value)}
                    placeholder="9876543210"
                    className="bg-white/5 border-white/10"
                    data-testid="quick-payment-input"
                  />
                </div>
                <Button onClick={saveQuickPayment} disabled={savingQuickPay || !quickPay.trim()} data-testid="save-quick-payment" className="w-full bg-gradient-to-r from-green-600 to-emerald-600">
                  {savingQuickPay ? 'Saving...' : 'Save & Continue'}
                </Button>
                <p className="text-xs text-gray-500 text-center">Bank account ke liye Settings page use karein</p>
              </div>
            ) : (
              <>
                <div className="space-y-4">
                  {isKycVerified ? (
                  <div className="p-3 rounded-lg bg-green-500/10 border border-green-500/30 flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-green-400" />
                    <span className="text-green-400 text-sm font-medium">KYC Verified</span>
                  </div>
                  ) : (
                  <div className="p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/30 flex items-center gap-2">
                    <AlertCircle className="w-5 h-5 text-yellow-400 flex-shrink-0" />
                    <span className="text-yellow-300 text-sm">₹1,000 tak KYC ke bina withdraw ho sakta hai — usse upar KYC verified chahiye</span>
                  </div>
                  )}

                  <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                    <p className="text-sm text-gray-400">Payment Method</p>
                    <p className="text-white font-medium capitalize">{paymentSettings.payment_method}</p>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="amount">Amount (₹)</Label>
                    <Input
                      id="amount"
                      type="number"
                      value={withdrawAmount}
                      onChange={(e) => setWithdrawAmount(e.target.value)}
                      placeholder="Enter amount"
                      className="bg-white/5 border-white/10"
                      min="500"
                      max={availableBalance}
                      data-testid="withdraw-amount"
                    />
                  </div>

                  {withdrawAmount && !isNaN(parseFloat(withdrawAmount)) && parseFloat(withdrawAmount) > 0 && (
                    <div data-testid="fee-breakdown" className="p-4 rounded-xl bg-gradient-to-br from-green-500/10 to-emerald-500/10 border border-green-500/30">
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-400">Withdrawal amount</span>
                        <span className="text-white font-medium">₹{parseFloat(withdrawAmount).toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-400">Processing charge (2%)</span>
                        <span className="text-amber-400 font-medium">− ₹{feeOf(parseFloat(withdrawAmount)).toFixed(2)}</span>
                      </div>
                      <div className="border-t border-white/10 mt-2 pt-2 flex justify-between items-center">
                        <span className="text-white font-semibold">Aapko milega</span>
                        <span className="text-green-400 font-bold text-lg">₹{(parseFloat(withdrawAmount) - feeOf(parseFloat(withdrawAmount))).toFixed(2)}</span>
                      </div>
                    </div>
                  )}
                  
                  <Button 
                    onClick={() => setWithdrawAmount(availableBalance.toFixed(2))}
                    variant="outline" 
                    className="w-full border-white/20"
                  >
                    Withdraw All (₹{availableBalance.toFixed(2)})
                  </Button>
                </div>
                
                <DialogFooter>
                  <Button variant="outline" onClick={() => setShowWithdrawDialog(false)} className="border-white/20">
                    Cancel
                  </Button>
                  {withdrawError && (
                    <p data-testid="withdraw-error" className="text-xs text-red-300 bg-red-500/10 border border-red-500/30 rounded-lg p-2.5 flex items-start gap-1.5">
                      <AlertCircle className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
                      {withdrawError}
                    </p>
                  )}

                  <Button 
                    onClick={handleWithdraw} 
                    disabled={submitting}
                    data-testid="submit-withdrawal"
                    className="bg-gradient-to-r from-green-600 to-emerald-600"
                  >
                    {submitting ? 'Processing...' : 'Request Withdrawal'}
                  </Button>
                </DialogFooter>
              </>
            )}
          </DialogContent>
        </Dialog>

        {/* Withdrawal Success Dialog with Payment Portal */}
        <Dialog open={showSuccessDialog} onOpenChange={setShowSuccessDialog}>
          <DialogContent className="bg-card border-white/10">
            <div className="text-center py-6">
              {/* Animated Success Icon */}
              <div className="relative w-24 h-24 mx-auto mb-6">
                <div className="absolute inset-0 rounded-full bg-green-500/20 animate-ping" />
                <div className="relative w-24 h-24 rounded-full bg-gradient-to-br from-green-500/30 to-emerald-500/30 flex items-center justify-center">
                  <CheckCircle className="w-12 h-12 text-green-400" />
                </div>
                <Sparkles className="absolute -top-1 -right-1 w-6 h-6 text-yellow-400 animate-bounce" />
                <Sparkles className="absolute -bottom-1 -left-1 w-5 h-5 text-pink-400 animate-bounce" style={{ animationDelay: '0.3s' }} />
              </div>

              <h2 className="text-2xl font-bold text-white mb-2">Withdrawal Requested! 🎉</h2>
              <p className="text-gray-400 mb-1">Amount: <span className="text-green-400 font-bold text-xl">₹{lastWithdrawAmount.toFixed(2)}</span></p>
              <p className="text-sm text-gray-400 mb-1" data-testid="success-fee">Processing charge (2%): <span className="text-amber-400 font-semibold">− ₹{lastWithdrawFee.toFixed(2)}</span></p>
              <p className="text-sm mb-4" data-testid="success-net">You will receive: <span className="text-green-400 font-bold text-lg">₹{lastWithdrawNet.toFixed(2)}</span></p>
              <p className="text-sm text-gray-500 mb-6">Your payment will be processed within 7 business days.</p>

              {/* Payment Portal Registration */}
              <div className="p-5 rounded-2xl bg-gradient-to-br from-purple-500/20 via-pink-500/10 to-purple-500/20 border border-purple-500/30 mb-6">
                <div className="flex items-center justify-center gap-2 mb-3">
                  <div className="w-10 h-10 rounded-full bg-purple-500/20 flex items-center justify-center animate-pulse">
                    <Wallet className="w-5 h-5 text-purple-400" />
                  </div>
                  <h3 className="text-lg font-bold text-purple-300">Payment Portal Registration</h3>
                </div>
                <p className="text-sm text-gray-400 mb-4">
                  For faster payment processing, register on our payment portal with your details.
                </p>
                <a
                  href="https://payment-rbstudiosmusic.kliv.site/artist-signup"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block"
                >
                  <Button className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 shadow-lg shadow-purple-500/25 transition-all hover:scale-105">
                    <ExternalLink className="w-4 h-4 mr-2" />
                    Register on Payment Portal
                  </Button>
                </a>
              </div>

              <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/30 text-left">
                <p className="text-sm text-blue-300 mb-2 font-medium">What's next?</p>
                <ul className="text-xs text-gray-400 space-y-1">
                  <li>• Register on the payment portal for faster processing</li>
                  <li>• Admin will review and process your withdrawal</li>
                  <li>• You'll receive payment to your registered method</li>
                  <li>• Check status in Withdrawal History below</li>
                </ul>
              </div>

              <Button
                onClick={() => setShowSuccessDialog(false)}
                variant="outline"
                className="mt-6 border-white/20"
              >
                Close
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
};

export default Royalties;
