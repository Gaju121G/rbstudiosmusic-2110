import SmartLinkTool from '@/components/SmartLinkTool';
import PremiumToolsHub, { PremiumBadgesStrip } from '@/components/dashboard/PremiumToolsHub';
// @ts-nocheck
import SongStatusUpdates from '@/components/dashboard/StudioUpdatesCard';
import { useState, useEffect, useMemo, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Music, Users, TrendingUp, Upload, Mic2, AlertCircle, XCircle, Clock, CheckCircle, Bell, Zap, Award, Play, Pause, Headphones, Shield, Wallet, BarChart3, Crown, Sparkles, Heart, Share2, Calendar, Megaphone, Flame, Youtube, ShieldAlert, AlertTriangle, FileText, BadgeIndianRupee, Trophy, FileDown, FileSpreadsheet, CalendarClock } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useToast } from '@/hooks/use-toast';
import db from '@/lib/shared/kliv-database.js';
import SongEditDialog from '@/components/dashboard/SongEditDialog';
import auth from '@/lib/shared/kliv-auth.js';
import functions from '@/lib/shared/kliv-functions.js';

interface Track {
  _row_id: number;
  title: string;
  cover_art?: string;
  status: string;
  streams?: number;
  earnings?: number;
  release_date?: string;
  _created_at?: string;
  singer?: string;
  rejection_reason?: string;
}

interface UserProfile {
  account_type?: string;
  display_name?: string;
  label_name?: string;
  total_streams?: number;
  total_earnings?: number;
  email?: string;
  phone?: string;
  country?: string;
  genre?: string;
  bio?: string;
  profile_image?: string;
  kyc_status?: string;
  verification_status?: string;
}

const DashboardSimple = () => {
  const [tracks, setTracks] = useState<Track[]>([]);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [oacRequests, setOacRequests] = useState<any[]>([]);
  const [takedownRequests, setTakedownRequests] = useState<any[]>([]);
  // Quick Play — apne LIVE songs dashboard se hi sunane ke liye
  const [quickPlay, setQuickPlay] = useState<any[]>([]);
  const [qpIdx, setQpIdx] = useState(0);
  const [qpPlaying, setQpPlaying] = useState(false);
  // Recent Releases filter — All / Live / Pending / Rejected
  const [relFilter, setRelFilter] = useState<'all' | 'live' | 'pending' | 'rejected'>('all');
  const qpAudioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const user = await auth.getUser();
        const uid = user?.userUuid || user?.uuid;
        if (!uid) return;
        const rows = await db.query('tracks', { _created_by: `eq.${uid}` });
        if (!alive) return;
        const live = ((rows || []) as any[]).filter((t) => (t.status === 'live' || t.status === 'approved') && t.audio_file);
        setQuickPlay(live.slice(0, 6));
      } catch { /* koi playable song nahi */ }
    })();
    return () => { alive = false; };
  }, []);

  const toggleQuickPlay = (i: number) => {
    const a = qpAudioRef.current;
    const t = quickPlay[i];
    if (!a || !t) return;
    if (i === qpIdx) {
      if (qpPlaying) { a.pause(); } else { a.play().catch(() => setQpPlaying(false)); }
      return;
    }
    setQpIdx(i);
    a.src = t.audio_file || '';
    a.play().then(() => setQpPlaying(true)).catch(() => setQpPlaying(false));
  };
  const [loading, setLoading] = useState(true);
  const [wallet, setWallet] = useState<{ availablePaise: number; pendingPaise: number } | null>(null);

  // Royalty wallet — verified withdrawable balance (royalty-withdraw engine se)
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const st = await functions.post<{ ok?: boolean; availablePaise?: number; pendingPaise?: number }>('royalty-withdraw', { action: 'mystatus' });
        if (alive && st?.ok) {
          setWallet({ availablePaise: Number(st.availablePaise ?? 0), pendingPaise: Number(st.pendingPaise ?? 0) });
        }
      } catch { /* login nahi hai ya offline — strip chup rahega */ }
    })();
    return () => { alive = false; };
  }, []);
  // ===== Studio revenue import summary — official report card ke liye =====
  const [revSum, setRevSum] = useState<{
    gross: number; mine: number; monthMine: number; rows: number; last: string;
    reports: number;
    platforms: Array<{ p: string; mine: number; gross: number }>;
    top: Array<{ title: string; mine: number; gross: number; plays: number }>;
    songs: string[];
  } | null>(null);
  const [reportBusy, setReportBusy] = useState(false);
  const [revSongFilter, setRevSongFilter] = useState('all');

  // ===== 🎯 Monthly Earning Goal — is mahine ki kamaai apne target ke against =====
  const [monthGoal, setMonthGoal] = useState<number>(() => {
    try { return Math.max(0, Math.round(Number(localStorage.getItem('rb_month_goal_v1')) || 0)); } catch { return 0; }
  });
  const [goalEditing, setGoalEditing] = useState(false);
  const [goalEdit, setGoalEdit] = useState('');
  const monthLabel = new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
  const goalPct = monthGoal > 0 ? Math.min(100, Math.round(((revSum?.monthMine || 0) / monthGoal) * 100)) : 0;
  const saveGoal = () => {
    const v = Math.max(0, Math.round(Number(goalEdit) || 0));
    setMonthGoal(v);
    try { localStorage.setItem('rb_month_goal_v1', String(v)); } catch { /* private mode */ }
    setGoalEditing(false);
    toast({ title: v > 0 ? '🎯 Target set ho gaya!' : 'Target hata diya', description: v > 0 ? `Is mahine ka goal ₹${v.toLocaleString('en-IN')}` : undefined });
  };

  // ===== 📢 Studio Updates — admin ke News Manager ki latest news =====
  const [studioUpdates, setStudioUpdates] = useState<Array<{ _row_id: number; title: string; link?: string; body?: string; pinned?: number; _created_at?: number }>>([]);
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const rows = await db.query('custom_news', { published: 'eq.1', order: '_row_id.desc', limit: 8 });
        if (!alive) return;
        const list = ((rows || []) as any[]).slice().sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0)).slice(0, 3);
        setStudioUpdates(list);
      } catch { /* news na mile to card chup */ }
    })();
    return () => { alive = false; };
  }, []);
  const loadRevSum = () => {
    (async () => {
      try {
        // SIRF apna data — artist ke apne songs ki entries hi count hoti hain.
        const user = await auth.getUser();
        const uid = user?.userUuid || user?.uuid;
        if (!uid) { setRevSum(null); return; }
        const entries = await db.query('revenue_entries', { matched: 'eq.1', artist_user_uuid: `eq.${uid}`, order: '_created_at.desc', limit: 500 });
        const list = (entries || []) as any[];
        if (!list.length) { setRevSum(null); return; }
        let gross = 0, mine = 0, monthMine = 0;
        const monthStart = new Date();
        monthStart.setDate(1);
        monthStart.setHours(0, 0, 0, 0);
        const monthStartSec = Math.floor(monthStart.getTime() / 1000);
        const platMap = new Map<string, { mine: number; gross: number }>();
        const songMap = new Map<string, { title: string; mine: number; gross: number; plays: number }>();
        const reportIds = new Set<number>();
        for (const e of list) {
          gross += Number(e.gross_revenue || 0);
          mine += Number(e.artist_share || 0);
          if (Number(e._created_at || 0) >= monthStartSec) monthMine += Number(e.artist_share || 0);
          if (e.report_id) reportIds.add(Number(e.report_id));
          const p = String(e.platform || 'Other');
          const pc = platMap.get(p) || { mine: 0, gross: 0 };
          pc.mine += Number(e.artist_share || 0);
          pc.gross += Number(e.gross_revenue || 0);
          platMap.set(p, pc);
          const t = String(e.track_title || e.song_name_raw || 'Unknown');
          const sc = songMap.get(t) || { title: t, mine: 0, gross: 0, plays: 0 };
          sc.mine += Number(e.artist_share || 0);
          sc.gross += Number(e.gross_revenue || 0);
          sc.plays += Number(e.streams || 0);
          songMap.set(t, sc);
        }
        const lastTs = Math.max(...list.map((e) => Number(e._created_at || 0)));
        const last = lastTs
          ? new Date(lastTs * 1000).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
          : '-';
        setRevSum({
          gross, mine, monthMine, rows: list.length, last, reports: reportIds.size,
          platforms: [...platMap.entries()].map(([p, v]) => ({ p, ...v })).sort((a, b) => b.mine - a.mine),
          top: [...songMap.values()].sort((a, b) => b.mine - a.mine).slice(0, 3),
          songs: [...songMap.keys()].sort(),
        });
      } catch { setRevSum(null); }
    })();
  };
  useEffect(() => {
    // query thodi der baad — dashboard turant load ho
    const t = setTimeout(() => { loadRevSum(); }, 1200);
    const h = () => loadRevSum();
    window.addEventListener('rbs:revenue-updated', h);
    return () => {
      clearTimeout(t);
      window.removeEventListener('rbs:revenue-updated', h);
    };
  }, []);

  // Official revenue PDF download — Excel ki saari details ke saath.
  // song diya to SIRF usi song ki reports ka PDF.
  const downloadRevPdf = async (song?: string) => {
    if (reportBusy) return;
    setReportBusy(true);
    try {
      const payload: Record<string, unknown> = { action: 'pdf' };
      if (song && song !== 'all') payload.song = song;
      const res = await functions.post<{ ok?: boolean; base64?: string; fileName?: string; message?: string }>('revenue-artist-report', payload);
      if (!res.ok || !res.base64) {
        toast({ title: 'PDF nahi bani', description: res.message || 'Thodi der baad try karein.', variant: 'destructive' });
        return;
      }
      const link = document.createElement('a');
      link.href = 'data:application/pdf;base64,' + res.base64;
      link.download = res.fileName || 'RB-revenue-report.pdf';
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast({ title: 'Revenue Report PDF download ho gayi 📄', description: 'Excel file ki saari details (as uploaded) isme shamil hain.' });
    } catch {
      toast({ title: 'PDF nahi bani', description: 'Server se connect nahi ho paya.', variant: 'destructive' });
    } finally {
      setReportBusy(false);
    }
  };

  const [stats, setStats] = useState({
    totalTracks: 0,
    totalStreams: 0,
    totalEarnings: 0,
    monthlyListeners: 0,
    pendingTracks: 0,
    liveTracks: 0,
    rejectedTracks: 0,
  });
  const [rejectedTracksList, setRejectedTracksList] = useState<Track[]>([]);
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const user = await auth.getUser();
        if (!user) {
          console.log('No user logged in');
          setLoading(false);
          return;
        }

        const userId = user.userUuid || user.uuid;
        console.log('Current user:', userId);

        // Fetch user profile
        const profiles = await db.query('user_profiles', { user_id: `eq.${userId}` });
        
        if (profiles && profiles.length > 0) {
          const profile = profiles[0];
          
          // Check if user is blocked
          if (profile.is_blocked === 1) {
            toast({
              title: 'Account Blocked',
              description: 'Your account has been blocked.',
              variant: 'destructive',
            });
            setTimeout(() => window.location.href = '/verification-pending', 1000);
            setLoading(false);
            return;
          }
          
          // Check if user verification is pending
          if (profile.verification_status === 'pending' || profile.verification_status === 'rejected') {
            toast({
              title: profile.verification_status === 'pending' ? 'Verification Pending' : 'Verification Rejected',
              description: profile.verification_status === 'pending' 
                ? 'Please wait for admin approval.' 
                : 'Your verification was rejected.',
            });
            setTimeout(() => window.location.href = '/verification-pending', 1500);
            setLoading(false);
            return;
          }
          
          // Redirect labels to label dashboard
          if (profile.account_type === 'label') {
            navigate('/dashboard/label', { replace: true });
            return;
          }
          
          // Redirect master users to master dashboard
          if (profile.account_type === 'master') {
            navigate('/master/dashboard', { replace: true });
            return;
          }
          
          setUserProfile(profile);
        } else {
          toast({
            title: 'Profile Not Found',
            description: 'Please complete your registration.',
          });
          setLoading(false);
          return;
        }

        // Fetch user's tracks
        const trackData = await db.query('tracks', { 
          _created_by: `eq.${userId}`,
          order: '_created_at.desc' 
        });
        console.log('User tracks:', trackData);
        setTracks(trackData || []);

        // OAC + Takedown requests (payment status ke saath)
        const [oacData, takedownData] = await Promise.all([
          db.query('oac_requests', { user_id: `eq.${userId}`, order: '_created_at.desc' }).catch(() => []),
          db.query('takedown_requests', { user_id: `eq.${userId}`, order: '_created_at.desc' }).catch(() => []),
        ]);
        setOacRequests(oacData || []);
        setTakedownRequests(takedownData || []);

        // Calculate stats
        if (trackData && trackData.length > 0) {
          const totalStreams = trackData.reduce((sum: number, t: Track) => sum + (t.streams || 0), 0);
          const totalEarnings = trackData.reduce((sum: number, t: Track) => sum + (t.earnings || 0), 0);
          const pendingTracks = trackData.filter((t: Track) => t.status === 'pending').length;
          const liveTracks = trackData.filter((t: Track) => t.status === 'live' || t.status === 'approved').length;
          const rejectedTracks = trackData.filter((t: Track) => t.status === 'rejected');
          
          setStats({
            totalTracks: trackData.length,
            totalStreams,
            totalEarnings,
            monthlyListeners: Math.floor(totalStreams * 0.4),
            pendingTracks,
            liveTracks,
            rejectedTracks: rejectedTracks.length,
          });
          
          setRejectedTracksList(rejectedTracks);
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [navigate, toast]);

  const displayName = userProfile?.display_name || 'Artist';
  const hour = new Date().getHours();
  const greeting = hour >= 5 && hour < 12 ? 'Good Morning' : hour >= 12 && hour < 17 ? 'Good Afternoon' : 'Good Evening';

  // Services — payment pending wali requests ka hisaab
  const unpaidOac = oacRequests.filter((r) => (r.payment_status || 'unpaid') !== 'paid');
  const isTakenDown = (t: any) => ["takedown","taken_down","removed"].includes(String(t.status||"").toLowerCase()) || takedownRequests.some((r) => Number(r.track_id) === Number(t._row_id) && ["approved","resolved","completed"].includes(String(r.status||"").toLowerCase()));
  const unpaidTakedowns = takedownRequests.filter((r) => (r.payment_status || 'unpaid') !== 'paid');
  const pendingPayments = unpaidOac.length + unpaidTakedowns.length;
  const recentRequests = [
    ...oacRequests.map((r) => ({ kind: 'OAC', icon: '📺', title: r.channel_name || 'OAC Request', status: r.status, paid: (r.payment_status || 'unpaid') === 'paid', fee: r.payment_amount ?? 600, at: r._created_at || 0, link: '/dashboard/oac-request' })),
    ...takedownRequests.map((r) => ({ kind: 'Takedown', icon: '🎵', title: r.track_title || 'Takedown', status: r.status, paid: (r.payment_status || 'unpaid') === 'paid', fee: r.payment_amount ?? 200, at: r._created_at || 0, link: '/dashboard/takedown' })),
  ].sort((a, b) => b.at - a.at).slice(0, 3);

  // Real monthly performance (last 6 months) — tracks ke actual data se
  const monthly = useMemo(() => {
    const months: { key: string; label: string; earnings: number; streams: number }[] = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push({ key: `${d.getFullYear()}-${d.getMonth()}`, label: d.toLocaleString('en-US', { month: 'short' }), earnings: 0, streams: 0 });
    }
    tracks.forEach((t) => {
      const raw = t.release_date || t._created_at;
      if (!raw) return;
      const d = new Date(raw);
      if (isNaN(d.getTime())) return;
      const m = months.find((mm) => mm.key === `${d.getFullYear()}-${d.getMonth()}`);
      if (m) {
        m.earnings += t.earnings || 0;
        m.streams += t.streams || 0;
      }
    });
    return months;
  }, [tracks]);

  // Top tracks by real streams
  const topTracks = useMemo(() =>
    [...tracks].sort((a, b) => (b.streams || 0) - (a.streams || 0)).filter((t) => (t.streams || 0) > 0).slice(0, 5),
  [tracks]);

  // Release status helpers — filter chips ke counts
  const statusOf = (t: Track) => (t.status === 'live' || t.status === 'approved') ? 'live' : t.status === 'rejected' ? 'rejected' : 'pending';
  const relCounts = useMemo(() => {
    const c: Record<string, number> = { all: tracks.length, live: 0, pending: 0, rejected: 0 };
    tracks.forEach((t) => { c[statusOf(t)] += 1; });
    return c;
  }, [tracks]);
  const filteredTracks = useMemo(() => (relFilter === 'all' ? tracks : tracks.filter((t) => statusOf(t) === relFilter)).slice(0, 8), [tracks, relFilter]);

  // ===== ✏️ Song FULL edit — kisi bhi song ka poora detail edit (SongEditDialog) =====
  const [editTrack, setEditTrack] = useState<Track | null>(null);
  const openEditTrack = (t: Track) => setEditTrack(t);

  // ⭐ Top Track Spotlight — sabse zyada streams wala gaana + Quick Play button
  const spotlight = topTracks[0] || null;
  const totalStreams = tracks.reduce((s, t) => s + (t.streams || 0), 0);
  const spotlightShare = spotlight && totalStreams > 0 ? Math.round(((spotlight.streams || 0) / totalStreams) * 100) : 0;
  const spotlightQpIdx = spotlight ? quickPlay.findIndex((q) => q._row_id === spotlight._row_id) : -1;

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[70vh]">
          <div className="text-center space-y-4">
            <div className="w-16 h-16 mx-auto border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" />
            <p className="text-white">Loading Dashboard...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Welcome Banner — Premium 3D */}
        <div className="rbm-aurora rb-conic-border relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#2a0e52] via-[#4a1470] to-[#7a2050] p-6 md:p-8 ring-1 ring-white/25 shadow-[0_35px_90px_-24px_rgba(147,51,234,.75)]">
          <div className="rb-float absolute -top-20 -right-16 w-64 h-64 bg-fuchsia-400/25 rounded-full blur-3xl pointer-events-none" />
          <div className="rb-float2 absolute -bottom-24 -left-16 w-64 h-64 bg-amber-400/20 rounded-full blur-3xl pointer-events-none" />
          <div className="rb-sparkle absolute top-6 right-1/4 w-1.5 h-1.5 bg-amber-200 rounded-full pointer-events-none" aria-hidden />
          <div className="rb-sparkle absolute bottom-10 left-1/3 w-1 h-1 bg-pink-200 rounded-full pointer-events-none" aria-hidden style={{ animationDelay: '1.2s' }} />
          <span className="rbm-beam pointer-events-none absolute top-0 left-0 h-full w-20 bg-gradient-to-r from-transparent via-white/15 to-transparent" aria-hidden />
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 relative">
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center shadow-[0_12px_30px_-6px_rgba(0,0,0,.6)] overflow-hidden ring-2 ring-white/60 shrink-0 rbm-stat-icon">
                <img src="/content/brand/rb-logo.png" alt="Royal Banjara Studio" className="w-full h-full object-cover" />
                <Mic2 className="w-8 h-8 text-white hidden" />
              </div>
              <div>
                <p className="text-white/80 text-sm">{greeting}</p>
                <h1 className="text-3xl font-bold text-white flex items-center gap-2">
                  {displayName}
                  {userProfile?.verification_status === 'approved' && (
                    <span className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center shadow-lg" title="Verified">
                      <CheckCircle className="w-4 h-4 text-white" />
                    </span>
                  )}
                </h1>
                <p className="text-white/90 text-sm">Let's make some music! 🎵</p>
                <div className="flex flex-wrap gap-2 mt-3">
                  <span className="text-xs bg-white/15 border border-white/30 text-white px-3 py-1 rounded-full backdrop-blur-md shadow-sm">
                    🎵 {stats.totalTracks} releases
                  </span>
                  <span className="text-xs bg-white/15 border border-white/30 text-white px-3 py-1 rounded-full backdrop-blur-md shadow-sm">
                    ✅ {stats.liveTracks} live
                  </span>
                  <span className="text-xs bg-white/15 border border-white/30 text-white px-3 py-1 rounded-full backdrop-blur-md shadow-sm">
                    ⏳ {stats.pendingTracks} pending
                  </span>
                  <span className="text-xs bg-yellow-400/25 border border-yellow-300/40 text-white px-3 py-1 rounded-full backdrop-blur-sm">
                    🎧 {stats.totalStreams.toLocaleString('en-IN')} streams
                  </span>
                  <span className="text-xs bg-white/15 border border-white/30 text-white px-3 py-1 rounded-full backdrop-blur-md shadow-sm">
                    👥 {stats.monthlyListeners.toLocaleString('en-IN')} listeners
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs bg-green-500/30 border border-green-400/40 text-white px-3 py-1 rounded-full">
                    <span className="w-1.5 h-1.5 bg-green-300 rounded-full animate-pulse" /> Active
                  </span>
                </div>
                <div className="mt-3 inline-flex items-center gap-2 bg-gradient-to-r from-yellow-400 to-amber-300 rounded-full pl-1.5 pr-4 py-1.5 shadow-lg">
                  <img src="/content/brand/rb-logo.png" alt="RB" className="w-6 h-6 rounded-full object-cover ring-1 ring-white/60" />
                  <span className="text-[11px] font-extrabold tracking-widest text-purple-950">ROYAL BANJARA STUDIO · OFFICIAL ARTIST</span>
                </div>
              </div>
            </div>
            <Link to="/dashboard/upload">
              <Button className="bg-white text-purple-700 hover:bg-white/90 font-bold shadow-[0_14px_35px_-8px_rgba(255,255,255,.5)] hover:scale-105 hover:-translate-y-0.5 transition-all">
                <Upload className="w-4 h-4 mr-2" />
                Upload Music
              </Button>
            </Link>
          </div>
        </div>


        {/* 💸 Royalty Wallet — withdrawable balance ek nazar me */}
        {wallet && (wallet.availablePaise > 0 || wallet.pendingPaise > 0) && (
          <div className="rounded-2xl bg-gradient-to-r from-emerald-600/20 via-teal-500/15 to-cyan-500/10 border border-emerald-500/30 p-4 flex flex-wrap items-center justify-between gap-3" data-testid="artist-wallet-strip">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center shadow-lg shadow-emerald-500/30">
                <BadgeIndianRupee className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="text-sm text-gray-300">Withdrawable Balance</p>
                <p className="text-2xl font-bold text-emerald-300">₹{(wallet.availablePaise / 100).toFixed(2)}</p>
              </div>
            </div>
            <div className="text-sm text-gray-400">
              {wallet.pendingPaise > 0 && <span>Payout me: <b className="text-amber-300">₹{(wallet.pendingPaise / 100).toFixed(2)}</b></span>}
              <span className="hidden sm:inline"> · 2% processing fee · min ₹500</span>
            </div>
            <Link to="/dashboard/royalties">
              <Button className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-bold">
                <Wallet className="w-4 h-4 mr-2" /> Withdraw
              </Button>
            </Link>
          </div>
        )}

        {/* Rejected Tracks Alert — reason + turant edit karke resubmit */}
        {rejectedTracksList.length > 0 && (
          <div className="rounded-xl bg-red-500/10 border border-red-500/30 p-4" data-testid="artist-rejected-banner">
            <div className="flex items-start gap-3 mb-3">
              <XCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
              <div className="flex-1">
                <p className="text-red-300 font-medium">Track Rejected — Edit karke Resubmit karein</p>
                <p className="text-sm text-red-400/80">Admin ne reason bataya hai. Song thik karke turant dobara bhej sakte hain.</p>
              </div>
            </div>
            <div className="space-y-2">
              {rejectedTracksList.map((t) => (
                <div key={t._row_id} className="rounded-lg bg-red-500/5 border border-red-500/20 p-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="text-white font-medium truncate">🎵 {t.title}</p>
                    <p className="text-xs text-red-300 mt-0.5" data-testid={`reject-reason-${t._row_id}`}>
                      <b>Reason:</b> {t.rejection_reason || 'Admin ne reason nahi diya — support se poochein.'}
                    </p>
                  </div>
                  <Button size="sm" onClick={() => openEditTrack(t)} data-testid={`resubmit-btn-${t._row_id}`} className="bg-gradient-to-r from-orange-500 to-pink-500 hover:from-orange-600 hover:to-pink-600 text-white font-bold">
                    <Upload className="w-3.5 h-3.5 mr-1" /> Edit & Resubmit
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Payment Pending Alert — OAC/Takedown */}
        {pendingPayments > 0 && (
          <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 p-4 flex flex-wrap items-center justify-between gap-3" data-testid="artist-unpaid-banner">
            <div className="flex items-start gap-3">
              <BadgeIndianRupee className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-amber-300 font-medium">{pendingPayments} request{pendingPayments > 1 ? 's' : ''} ka payment pending hai</p>
                <p className="text-sm text-amber-400/80">Payment confirm hone ke baad hi studio unhe process karega.</p>
              </div>
            </div>
            <div className="flex gap-2">
              {unpaidOac.length > 0 && (
                <Link to="/dashboard/oac-request">
                  <Button size="sm" className="bg-gradient-to-r from-red-600 to-pink-600 text-xs">Pay OAC ₹600</Button>
                </Link>
              )}
              {unpaidTakedowns.length > 0 && (
                <Link to="/dashboard/takedown">
                  <Button size="sm" className="bg-gradient-to-r from-orange-600 to-red-600 text-xs">Pay Takedown ₹200</Button>
                </Link>
              )}
            </div>
          </div>
        )}

        {/* Stats Grid — Upgraded */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-3xl p-5 bg-[#1a1136] shadow-xl shadow-black/30 ring-1 ring-white/10 bg-gradient-to-br from-purple-500/30 to-pink-500/20 border border-purple-500/30 hover:border-purple-400/60 transition-all hover:-translate-y-1 hover:shadow-2xl relative overflow-hidden rb-stat">
            <div className="absolute -top-8 -right-8 w-24 h-24 bg-purple-500/15 rounded-full blur-2xl rb-stat-orb" />
            <div className="flex items-center gap-3 mb-2 relative">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center shadow-lg shadow-purple-500/30">
                <Music className="w-5 h-5 text-white" />
              </div>
              <p className="text-sm text-gray-300">Total Releases</p>
            </div>
            <p className="text-3xl font-bold rb-stat-num relative">{stats.totalTracks}</p>
            <p className="text-xs text-gray-400 mt-1 relative">{stats.liveTracks} live • {stats.pendingTracks} pending</p>
          </div>
          
          <div className="rounded-3xl p-5 bg-[#1a1136] shadow-xl shadow-black/30 ring-1 ring-white/10 bg-gradient-to-br from-blue-500/30 to-cyan-500/20 border border-blue-500/30 hover:border-blue-400/60 transition-all hover:-translate-y-1 hover:shadow-2xl relative overflow-hidden rb-stat">
            <div className="absolute -top-8 -right-8 w-24 h-24 bg-blue-500/15 rounded-full blur-2xl rb-stat-orb" />
            <div className="flex items-center gap-3 mb-2 relative">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center shadow-lg shadow-blue-500/30">
                <Play className="w-5 h-5 text-white" />
              </div>
              <p className="text-sm text-gray-300">Total Streams</p>
            </div>
            <p className="text-3xl font-bold rb-stat-num relative">{stats.totalStreams.toLocaleString()}</p>
            <p className="text-xs text-gray-400 mt-1 relative">across all platforms</p>
          </div>
          
          <div className="rounded-3xl p-5 bg-[#1a1136] shadow-xl shadow-black/30 ring-1 ring-white/10 bg-gradient-to-br from-green-500/30 to-emerald-500/20 border border-green-500/30 hover:border-green-400/60 transition-all hover:-translate-y-1 hover:shadow-2xl relative overflow-hidden rb-stat">
            <div className="absolute -top-8 -right-8 w-24 h-24 bg-green-500/15 rounded-full blur-2xl rb-stat-orb" />
            <div className="flex items-center gap-3 mb-2 relative">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-lg shadow-green-500/30">
                <Wallet className="w-5 h-5 text-white" />
              </div>
              <p className="text-sm text-gray-300">Total Earnings</p>
            </div>
            <p className="text-3xl font-bold rb-stat-num relative">₹{stats.totalEarnings.toFixed(0)}</p>
            <p className="text-xs text-gray-400 mt-1 relative">lifetime revenue</p>
          </div>
          
          <div className="rounded-3xl p-5 bg-[#1a1136] shadow-xl shadow-black/30 ring-1 ring-white/10 bg-gradient-to-br from-orange-500/30 to-amber-500/20 border border-orange-500/30 hover:border-orange-400/60 transition-all hover:-translate-y-1 hover:shadow-2xl relative overflow-hidden rb-stat">
            <div className="absolute -top-8 -right-8 w-24 h-24 bg-orange-500/15 rounded-full blur-2xl rb-stat-orb" />
            <div className="flex items-center gap-3 mb-2 relative">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500 to-amber-600 flex items-center justify-center shadow-lg shadow-orange-500/30">
                <Users className="w-5 h-5 text-white" />
              </div>
              <p className="text-sm text-gray-300">Listeners</p>
            </div>
            <p className="text-3xl font-bold rb-stat-num relative">{stats.monthlyListeners.toLocaleString()}</p>
            <p className="text-xs text-gray-400 mt-1 relative">monthly audience</p>
          </div>
        </div>

        {/* 🛠️ Premium Tools Hub — sab features ek jagah */}
        <PremiumToolsHub variant="artist" />

        {/* 📢 Studio Updates — studio ki latest news (admin News Manager se) */}
        {studioUpdates.length > 0 && (
          <div className="rounded-2xl bg-gray-900/50 border border-cyan-500/25 p-5" data-testid="artist-updates-card">
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center">
                <Megaphone className="w-5 h-5 text-white" />
              </div>
              <h3 className="text-base font-bold text-white">Studio Updates</h3>
              <Badge className="bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-[10px]">LATEST</Badge>
            </div>
            <div className="space-y-2">
              {studioUpdates.map((u) => (
                <a key={u._row_id} href={u.link || '#'} target={u.link ? '_blank' : undefined} rel="noreferrer"
                  className="flex items-center gap-2.5 p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-transparent hover:border-cyan-400/30 transition group">
                  {u.pinned ? <span className="text-sm">📌</span> : <span className="text-sm">📰</span>}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-200 truncate group-hover:text-cyan-300 transition">{u.title}</p>
                    <p className="text-[10px] text-gray-500">{new Date(Number(u._created_at || 0) * 1000).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}</p>
                  </div>
                  {u.link && <span className="text-[10px] text-cyan-400 opacity-0 group-hover:opacity-100 transition">kholein →</span>}
                </a>
              ))}
            </div>
          </div>
        )}

        <PremiumBadgesStrip />

        {/* 📬 Song Status Updates — admin ke har decision ka automatic feed (Email/WhatsApp/SMS wahi updates) */}
        <SongStatusUpdates testId="artist-status-updates" />

        {/* Official Revenue Report — Excel details ke saath branded PDF */}
        {revSum && (
          <div className="rounded-2xl bg-gradient-to-br from-[#1b0b3b] via-[#2a1065] to-[#3d125f] border border-purple-500/30 p-6 relative overflow-hidden" data-testid="artist-revenue-card">
            <div className="absolute -top-12 -right-12 w-44 h-44 bg-purple-500/20 rounded-full blur-3xl" />
            <div className="absolute -bottom-10 -left-10 w-36 h-36 bg-pink-500/10 rounded-full blur-3xl" />
            <div className="flex flex-wrap items-center justify-between gap-4 relative">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center shadow-lg shadow-purple-500/40">
                  <FileText className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white flex items-center gap-2 flex-wrap">Official Revenue Report
                    <Badge className="bg-green-500/20 text-green-300 border border-green-500/30 text-[10px]"><FileSpreadsheet className="w-3 h-3 mr-1" />EXCEL DETAILS</Badge>
                    <Badge className="bg-blue-500/20 text-blue-300 border border-blue-500/30 text-[10px]" data-testid="own-data-badge">🔒 SIRF AAPKA DATA</Badge>
                  </h3>
                  <p className="text-xs text-gray-400">Aapke songs ki hi imported revenue — doosre artists ka data is card me nahi aata. Excel ka poora data PDF ke "Source File Details" section me</p>
                </div>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <select
                  data-testid="rev-song-select"
                  value={revSongFilter}
                  onChange={(e) => setRevSongFilter(e.target.value)}
                  className="h-9 rounded-lg bg-white/5 border border-white/10 text-white text-xs px-2.5 max-w-[190px]"
                  aria-label="Song chunein report ke liye"
                >
                  <option value="all">🎵 Saare songs (all reports)</option>
                  {revSum.songs.map((s) => (
                    <option key={s} value={s}>🎵 {s}</option>
                  ))}
                </select>
                <Button onClick={() => downloadRevPdf(revSongFilter)} disabled={reportBusy} className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500" data-testid="download-rev-pdf">
                  <FileDown className="w-4 h-4 mr-2" />{reportBusy ? 'PDF ban rahi hai...' : revSongFilter === 'all' ? 'Download PDF' : 'Song Report PDF'}
                </Button>
                <Link to="/dashboard/royalties">
                  <Button variant="outline" className="border-purple-500/50 text-purple-300 hover:bg-purple-500/10">Royalties</Button>
                </Link>
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mt-5 relative" data-testid="artist-rev-tiles">
              <div className="rounded-xl bg-[#1c1238] border border-white/10 p-3">
                <p className="text-[10px] uppercase tracking-wide text-gray-400">Total Royalty (100%)</p>
                <p className="text-xl font-bold text-white mt-1">₹{revSum.gross.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</p>
              </div>
              <div className="rounded-xl bg-[#0e2a1f] border border-green-500/40 p-3">
                <p className="text-[10px] uppercase tracking-wide text-gray-400">Meri Share (70%)</p>
                <p className="text-xl font-bold text-emerald-200 mt-1">₹{revSum.mine.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</p>
              </div>
              <div className="rounded-xl bg-[#2b1226] border border-pink-500/40 p-3">
                <p className="text-[10px] uppercase tracking-wide text-gray-400">Studio Hissa (30%)</p>
                <p className="text-xl font-bold text-pink-200 mt-1">₹{(revSum.gross - revSum.mine).toLocaleString('en-IN', { maximumFractionDigits: 0 })}</p>
              </div>
              <div className="rounded-xl bg-[#1c1238] border border-white/10 p-3">
                <p className="text-[10px] uppercase tracking-wide text-gray-400">Reports / Rows</p>
                <p className="text-xl font-bold text-white mt-1">{revSum.reports} <span className="text-xs text-gray-400 font-normal">/ {revSum.rows} rows</span></p>
              </div>
              <div className="rounded-xl bg-[#1c1238] border border-white/10 p-3">
                <p className="text-[10px] uppercase tracking-wide text-gray-400 flex items-center gap-1"><CalendarClock className="w-3 h-3" />Last Import</p>
                <p className="text-xl font-bold text-white mt-1">{revSum.last}</p>
              </div>
            </div>
            {/* 70/30 split bar — calculation ek nazar me sahi dikhe */}
            <div className="mt-3 h-8 rounded-xl overflow-hidden flex border border-white/10" data-testid="artist-rev-splitbar" title="Har import ka 70% artist, 30% studio">
              <div className="bg-gradient-to-r from-green-500 to-emerald-500 flex items-center justify-center" style={{ width: '70%' }}>
                <span className="text-[10px] font-bold text-white truncate px-2">AAP 70% · ₹{revSum.mine.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</span>
              </div>
              <div className="bg-gradient-to-r from-pink-500 to-purple-600 flex items-center justify-center" style={{ width: '30%' }}>
                <span className="text-[10px] font-bold text-white truncate px-2">STUDIO 30%</span>
              </div>
            </div>
            {/* Platform-wise meri share + Top earning songs — REAL imported data se */}
            <div className="grid md:grid-cols-2 gap-3 mt-4">
              <div className="rounded-xl bg-[#170d2e] border border-white/10 p-3.5" data-testid="artist-rev-platforms">
                <p className="text-[10px] uppercase tracking-wide text-gray-400 mb-2.5">Platform-wise Meri Share (70%)</p>
                <div className="space-y-2">
                  {revSum.platforms.slice(0, 4).map((pl) => (
                    <div key={pl.p} className="flex items-center gap-2">
                      <span className="text-xs text-gray-300 w-28 truncate">{pl.p}</span>
                      <div className="flex-1 h-2 rounded-full bg-white/5 overflow-hidden">
                        <div className="h-full rounded-full bg-gradient-to-r from-purple-400 to-pink-400" style={{ width: Math.max(6, revSum.mine ? (pl.mine / revSum.mine) * 100 : 0) + '%' }} />
                      </div>
                      <span className="text-xs text-green-300 w-20 text-right">₹{pl.mine.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="rounded-xl bg-[#170d2e] border border-white/10 p-3.5" data-testid="artist-rev-topsongs">
                <p className="text-[10px] uppercase tracking-wide text-gray-400 mb-2.5">Top Earning Songs</p>
                <div className="space-y-2">
                  {revSum.top.map((s, i) => (
                    <div key={s.title} className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-purple-500/20 text-purple-300 text-[10px] font-bold flex items-center justify-center flex-shrink-0">{i + 1}</span>
                      <span className="text-xs text-gray-200 truncate flex-1">🎵 {s.title}</span>
                      <span className="text-[10px] text-cyan-300/80 hidden sm:inline flex-shrink-0">{s.plays.toLocaleString('en-IN')} plays</span>
                      <span className="text-xs text-green-300 w-20 text-right flex-shrink-0">₹{s.mine.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 🎯 Monthly Earning Goal — is mahine ki kamaai apne target ke against */}
        <div className="rounded-2xl bg-gradient-to-br from-[#0e2a1f] via-[#14532d] to-[#1a3a2a] border border-emerald-500/25 p-6 relative overflow-hidden" data-testid="artist-month-goal">
          <div className="absolute -top-12 -right-12 w-44 h-44 bg-emerald-500/15 rounded-full blur-3xl" />
          <div className="flex flex-wrap items-center justify-between gap-3 relative">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/40">
                <Trophy className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Monthly Earning Goal 🎯</h3>
                <p className="text-xs text-gray-400">{monthLabel} ki kamaai (aapki 70% share) — target ke against</p>
              </div>
            </div>
            {goalEditing ? (
              <div className="flex items-center gap-2">
                <Input type="number" min="0" value={goalEdit} onChange={(e) => setGoalEdit(e.target.value)}
                  placeholder="₹ target" className="h-9 w-28 bg-white/5 border-white/10 text-white"
                  data-testid="artist-goal-input" />
                <Button size="sm" onClick={saveGoal} className="h-9 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500" data-testid="artist-goal-save">Save</Button>
              </div>
            ) : (
              <button onClick={() => { setGoalEdit(monthGoal > 0 ? String(monthGoal) : ''); setGoalEditing(true); }}
                className="text-[11px] text-emerald-300 hover:text-emerald-200 underline underline-offset-2 transition" data-testid="artist-goal-edit">
                {monthGoal > 0 ? `Target ₹${monthGoal.toLocaleString('en-IN')} · badlein` : '🎯 Target set karein'}
              </button>
            )}
          </div>
          <div className="mt-4 relative">
            <div className="flex items-end justify-between mb-2 gap-2">
              <div>
                <p className="text-2xl font-bold text-white">₹{(revSum?.monthMine || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}</p>
                <p className="text-[11px] text-gray-400">Is mahine ki kamaai ab tak</p>
              </div>
              {monthGoal > 0 && (
                <div className="text-right">
                  <p className={`text-sm font-bold ${goalPct >= 100 ? 'text-emerald-300' : 'text-amber-300'}`}>{goalPct}%</p>
                  <p className="text-[10px] text-gray-500">Target ₹{monthGoal.toLocaleString('en-IN')}</p>
                </div>
              )}
            </div>
            <div className="h-3 rounded-full bg-black/30 overflow-hidden border border-white/10" data-testid="artist-goal-bar">
              <div className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 transition-all duration-700" style={{ width: (monthGoal > 0 ? Math.max(2, goalPct) : 0) + '%' }} />
            </div>
            {monthGoal > 0 && (
              <p className="text-[11px] text-gray-400 mt-2">
                {goalPct >= 100
                  ? '🎉 Goal complete! Aap is mahine ka champion hain.'
                  : `Aur ₹${Math.max(0, monthGoal - (revSum?.monthMine || 0)).toLocaleString('en-IN', { maximumFractionDigits: 0 })} — phir goal poora!`}
              </p>
            )}
          </div>
        </div>

        {/* Real Performance Chart — full width upgrade */}
        <div className="rounded-2xl bg-gray-900/50 border border-white/10 p-6">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="w-5 h-5 text-purple-400" />
              <h3 className="text-lg font-bold text-white">Earnings & Streams</h3>
              <Badge className="bg-green-500/20 text-green-300 border border-green-500/30 text-[10px]">LIVE DATA</Badge>
            </div>
            {monthly.every((m) => m.earnings === 0 && m.streams === 0) ? (
              <div className="text-center py-10">
                <BarChart3 className="w-12 h-12 mx-auto mb-3 text-gray-600" />
                <p className="text-gray-400 text-sm">Chart yahan aayega jab aapke releases stream hona shuru karenge</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <AreaChart data={monthly}>
                  <defs>
                    <linearGradient id="earnGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.5} />
                      <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="streamGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#ec4899" stopOpacity={0.4} />
                      <stop offset="100%" stopColor="#ec4899" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                  <XAxis dataKey="label" stroke="#9ca3af" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#9ca3af" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={{ backgroundColor: '#1b0b3b', border: '1px solid rgba(168,85,247,0.35)', borderRadius: '12px', color: '#f3f0fa' }} />
                  <Area type="monotone" dataKey="streams" stroke="#ec4899" fill="url(#streamGrad)" strokeWidth={2} name="Streams" />
                  <Area type="monotone" dataKey="earnings" stroke="#8b5cf6" fill="url(#earnGrad)" strokeWidth={2} name="Earnings (₹)" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>



        {/* Release Status — upgraded gradient tiles */}
        <div className="rounded-2xl bg-gray-900/80 border border-white/10 p-6 relative overflow-hidden">
          <div className="absolute -top-16 -right-16 w-48 h-48 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />
          <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2 relative"><Trophy className="w-5 h-5 text-yellow-400" /> Release Status</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 relative">
            <div className="text-center p-4 rounded-xl bg-gradient-to-br from-green-500/20 to-emerald-500/5 border border-green-500/30 hover:border-green-400/60 hover:scale-[1.03] transition-all">
              <Play className="w-5 h-5 text-green-400 mx-auto mb-1.5" />
              <p className="text-2xl font-bold text-green-400">{stats.liveTracks}</p>
              <p className="text-sm text-gray-400">Live</p>
            </div>
            <div className="text-center p-4 rounded-xl bg-gradient-to-br from-amber-500/20 to-yellow-500/5 border border-amber-500/30 hover:border-amber-400/60 hover:scale-[1.03] transition-all">
              <Clock className="w-5 h-5 text-amber-400 mx-auto mb-1.5" />
              <p className="text-2xl font-bold text-amber-400">{stats.pendingTracks}</p>
              <p className="text-sm text-gray-400">Pending</p>
            </div>
            <div className="text-center p-4 rounded-xl bg-gradient-to-br from-red-500/20 to-rose-500/5 border border-red-500/30 hover:border-red-400/60 hover:scale-[1.03] transition-all">
              <XCircle className="w-5 h-5 text-red-400 mx-auto mb-1.5" />
              <p className="text-2xl font-bold text-red-400">{stats.rejectedTracks}</p>
              <p className="text-sm text-gray-400">Rejected</p>
            </div>
            <div className="text-center p-4 rounded-xl bg-gradient-to-br from-purple-500/20 to-fuchsia-500/5 border border-purple-500/30 hover:border-purple-400/60 hover:scale-[1.03] transition-all">
              <Crown className="w-5 h-5 text-purple-400 mx-auto mb-1.5" />
              <p className="text-2xl font-bold text-purple-400">{stats.totalTracks}</p>
              <p className="text-sm text-gray-400">Total</p>
            </div>
          </div>
        </div>
        {/* 🧾 Invoices ab sirf Email/WhatsApp/Telegram par automatic jaati hain (dashboard card hata diya gaya) */}

        {/* ⏱️ Studio Activity + Milestones — real data se */}
        <div className="grid lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 rounded-2xl bg-gray-900/50 border border-white/10 p-6" data-testid="artist-activity">
            <div className="flex items-center gap-2 mb-4">
              <Clock className="w-5 h-5 text-cyan-400" />
              <h3 className="text-lg font-bold text-white">Studio Activity</h3>
              <Badge className="bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-[10px]">REAL DATA</Badge>
            </div>
            {(() => {
              const evs = [
                ...tracks.map((t) => ({ kind: 'release', icon: '🎵', title: t.title || 'Release', status: t.status, at: t._created_at || 0 })),
                ...oacRequests.map((r) => ({ kind: 'OAC', icon: '📺', title: r.channel_name || 'OAC Request', status: r.status, at: r._created_at || 0 })),
                ...takedownRequests.map((r) => ({ kind: 'Takedown', icon: '🛡️', title: r.track_title || 'Takedown', status: r.status, at: r._created_at || 0 })),
              ]
                .map((e) => ({ ...e, ts: typeof e.at === 'number' ? (e.at > 1e12 ? Math.floor(e.at / 1000) : e.at) : Math.floor((Date.parse(String(e.at)) || 0) / 1000) }))
                .sort((a, b) => b.ts - a.ts)
                .slice(0, 6);
              if (!evs.length) {
                return (
                  <div className="text-center py-8">
                    <Clock className="w-10 h-10 mx-auto mb-2 text-gray-600" />
                    <p className="text-gray-400 text-sm">Pehla release upload karo — poori activity yahan timeline me dikhegi</p>
                  </div>
                );
              }
              return (
                <div className="space-y-3">
                  {evs.map((e, i) => {
                    const diff = Math.floor(Date.now() / 1000 - e.ts);
                    const when = !e.ts ? '' : diff < 3600 ? `${Math.max(1, Math.floor(diff / 60))} min ago` : diff < 86400 ? `${Math.floor(diff / 3600)} hr ago` : `${Math.floor(diff / 86400)}d ago`;
                    const st = String(e.status || 'pending');
                    return (
                      <div key={`${e.kind}-${e.title}-${i}`} className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-base shrink-0">{e.icon}</div>
                        <div className="flex-1 min-w-0 border-l-2 border-purple-500/30 pl-3 ml-1">
                          <p className="text-sm text-white font-medium truncate">{e.title}</p>
                          <p className="text-xs text-gray-500">{e.kind} · {when || 'Recently'}</p>
                        </div>
                        <Badge className={
                          st === 'live' || st === 'approved' || st === 'completed' ? 'bg-green-500/20 text-green-400 text-[9px]' :
                          st === 'rejected' ? 'bg-red-500/20 text-red-400 text-[9px]' :
                          'bg-yellow-500/20 text-yellow-400 text-[9px]'
                        }>{st.charAt(0).toUpperCase() + st.slice(1)}</Badge>
                      </div>
                    );
                  })}
                </div>
              );
            })()}
          </div>

          <div className="rounded-2xl bg-gradient-to-br from-[#1b0b3b]/80 to-[#2a1065]/60 border border-purple-500/20 p-6" data-testid="artist-milestones">
            {(() => {
              const streamMs = [1000, 5000, 10000, 50000, 100000, 500000, 1000000];
              const nextStreams = streamMs.find((m) => stats.totalStreams < m) ?? streamMs[streamMs.length - 1];
              const relMs = [5, 10, 25, 50, 100];
              const nextRel = relMs.find((m) => stats.totalTracks < m) ?? relMs[relMs.length - 1];
              const payoutOk = (wallet?.availablePaise ?? 0) >= 50000;
              const payoutPct = Math.min(100, Math.round(((wallet?.availablePaise ?? 0) / 50000) * 100));
              const rows = [
                { label: 'Streams Milestone', now: stats.totalStreams, next: nextStreams, suffix: ' streams', color: 'from-blue-500 to-cyan-400', icon: <Play className="w-4 h-4 text-blue-300" /> },
                { label: 'Releases Milestone', now: stats.totalTracks, next: nextRel, suffix: ' releases', color: 'from-purple-500 to-pink-400', icon: <Music className="w-4 h-4 text-purple-300" /> },
              ];
              return (
                <>
                  <div className="flex items-center gap-2 mb-4">
                    <Trophy className="w-5 h-5 text-yellow-400" />
                    <h3 className="text-lg font-bold text-white">Next Milestones</h3>
                  </div>
                  <div className="space-y-4">
                    {rows.map((r) => {
                      const pct = Math.min(100, Math.round((r.now / r.next) * 100));
                      return (
                        <div key={r.label}>
                          <div className="flex items-center justify-between mb-1.5 text-sm">
                            <span className="text-gray-300 flex items-center gap-1.5">{r.icon}{r.label}</span>
                            <span className="text-white font-semibold">{r.now.toLocaleString('en-IN')}<span className="text-gray-400 text-xs"> / {r.next.toLocaleString('en-IN')}{r.suffix}</span></span>
                          </div>
                          <div className="h-2.5 rounded-full bg-white/10 overflow-hidden">
                            <div className={`h-full rounded-full bg-gradient-to-r ${r.color} transition-all duration-700`} style={{ width: `${pct}%` }} />
                          </div>
                          <p className="text-[10px] text-gray-500 mt-1">{pct}% complete — {(r.next - r.now).toLocaleString('en-IN')} aur{r.suffix}</p>
                        </div>
                      );
                    })}
                    <div className={`rounded-xl p-3 border ${payoutOk ? 'bg-emerald-500/15 border-emerald-500/40' : 'bg-white/5 border-white/10'}`}>
                      <div className="flex items-center justify-between mb-1.5 text-sm">
                        <span className="text-gray-300 flex items-center gap-1.5"><BadgeIndianRupee className="w-4 h-4 text-emerald-300" /> Payout Unlock (₹500)</span>
                        <span className="text-white font-semibold">₹{((wallet?.availablePaise ?? 0) / 100).toFixed(0)}<span className="text-gray-400 text-xs"> / ₹500</span></span>
                      </div>
                      <div className="h-2.5 rounded-full bg-white/10 overflow-hidden">
                        <div className={`h-full rounded-full bg-gradient-to-r ${payoutOk ? 'from-emerald-400 to-green-300' : 'from-emerald-500 to-teal-400'} transition-all duration-700`} style={{ width: `${payoutPct}%` }} />
                      </div>
                      <p className="text-[10px] mt-1 text-gray-500">{payoutOk ? '✅ Withdraw ready! Royalties page se payout lo' : 'Balance ₹500 hone par withdraw unlock ho jayega'}</p>
                    </div>
                  </div>
                </>
              );
            })()}
          </div>
        </div>

        {/* 🎯 v5: STUDIO READINESS — profile kitna complete hai (real data) */}
        <div className="rounded-2xl bg-gradient-to-br from-[#0d2b3b]/80 to-[#0b3b34]/60 border border-emerald-500/25 p-6" data-testid="artist-readiness">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-emerald-400" />
              <h3 className="text-lg font-bold text-white">Studio Readiness</h3>
            </div>
            <Badge className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px]">NEW</Badge>
          </div>
          {(() => {
            const checks = [
              { ok: (userProfile?.profile_image || '').length > 0, label: 'Profile photo lagi hai', link: '/dashboard/profile', icon: '🖼️' },
              { ok: (userProfile?.genre || '').length > 0, label: 'Genre select kiya', link: '/dashboard/profile', icon: '🎼' },
              { ok: (userProfile?.bio || '').length > 0, label: 'Bio likha hai', link: '/dashboard/profile', icon: '📝' },
              { ok: stats.totalTracks > 0, label: 'Pehla song upload kiya', link: '/dashboard/upload', icon: '🎵' },
              { ok: stats.liveTracks > 0, label: 'Kam se kam 1 song LIVE', link: '/dashboard/releases', icon: '🚀' },
              { ok: oacRequests.length > 0, label: 'OAC / channel setup', link: '/dashboard/oac-request', icon: '📺' },
            ];
            const done = checks.filter((c) => c.ok).length;
            const pct = Math.round((done / checks.length) * 100);
            return (
              <>
                <div className="flex items-center gap-4 mb-5">
                  <div className="relative w-20 h-20 shrink-0">
                    <svg viewBox="0 0 36 36" className="w-20 h-20 -rotate-90">
                      <circle cx="18" cy="18" r="15.5" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="3.5" />
                      <circle cx="18" cy="18" r="15.5" fill="none" stroke="url(#rdGrad)" strokeWidth="3.5" strokeDasharray={`${(pct / 100) * 97.4} 97.4`} strokeLinecap="round" />
                      <defs><linearGradient id="rdGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#10b981" /><stop offset="100%" stopColor="#34d399" /></linearGradient></defs>
                    </svg>
                    <span className="absolute inset-0 flex items-center justify-center text-lg font-black text-white">{pct}%</span>
                  </div>
                  <p className="text-sm text-gray-300">
                    {pct === 100 ? '🎉 Aapka studio 100% ready hai — sab kuch set hai!' : `${done}/${checks.length} steps complete — ${checks.length - done} baaki. Har step aapke releases ko behtar banata hai.`}
                  </p>
                </div>
                <div className="grid sm:grid-cols-2 gap-2">
                  {checks.map((c) => (
                    <Link key={c.label} to={c.link} className={`flex items-center gap-2.5 rounded-xl p-2.5 border transition-all hover:scale-[1.02] ${c.ok ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-white/5 border-white/10 hover:border-emerald-400/30'}`}>
                      <span className="text-base">{c.icon}</span>
                      <span className={`flex-1 text-xs ${c.ok ? 'text-emerald-300 line-through decoration-emerald-400/50' : 'text-gray-300'}`}>{c.label}</span>
                      {c.ok ? <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" /> : <span className="text-[10px] text-emerald-300 font-bold shrink-0">DO →</span>}
                    </Link>
                  ))}
                </div>
              </>
            );
          })()}
        </div>




        {/* 🔔 Automatic messages ki settings ab zaroorat nahi — sab updates automatic har channel par jaate hain */}

        {/* Studio Services & Requests — payment ke saath */}
        <div className="rounded-2xl bg-gradient-to-br from-[#1b0b3b]/80 to-[#2a1065]/60 border border-red-500/20 p-6">
          <div className="flex items-center gap-2 mb-1">
            <ShieldAlert className="w-5 h-5 text-red-400" />
            <h3 className="text-lg font-bold text-white">Studio Services & Requests</h3>
            <Badge className="ml-2 bg-yellow-500 text-white text-[10px]">PAID SERVICES</Badge>
          </div>
          <p className="text-xs text-gray-400 mb-4">Payment confirm hone ke baad hi request studio dashboard mein process hoti hai.</p>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            <Link to="/dashboard/oac-request" className="p-3 rounded-xl bg-red-500/20 border border-red-500/30 text-center relative">
              {unpaidOac.length > 0 && <span className="absolute -top-1.5 -right-1.5 text-[9px] bg-amber-500 text-white px-1.5 py-0.5 rounded-full font-bold">{unpaidOac.length} due</span>}
              <Youtube className="w-6 h-6 mx-auto mb-1 text-red-400" />
              <p className="text-sm text-white">OAC Request</p>
              <p className="text-[10px] text-gray-400">₹600 · YouTube</p>
            </Link>
            <Link to="/dashboard/takedown" className="p-3 rounded-xl bg-orange-500/20 border border-orange-500/30 text-center relative">
              {unpaidTakedowns.length > 0 && <span className="absolute -top-1.5 -right-1.5 text-[9px] bg-amber-500 text-white px-1.5 py-0.5 rounded-full font-bold">{unpaidTakedowns.length} due</span>}
              <AlertTriangle className="w-6 h-6 mx-auto mb-1 text-orange-400" />
              <p className="text-sm text-white">Takedown</p>
              <p className="text-[10px] text-gray-400">₹200 · Content remove</p>
            </Link>
            <Link to="/dashboard/copyright" className="p-3 rounded-xl bg-blue-500/20 border border-blue-500/30 text-center">
              <Shield className="w-6 h-6 mx-auto mb-1 text-blue-400" />
              <p className="text-sm text-white">Copyright</p>
              <p className="text-[10px] text-gray-400">Claims & protection</p>
            </Link>
            <Link to="/dashboard/certificate" className="p-3 rounded-xl bg-cyan-500/20 border border-cyan-500/30 text-center">
              <Award className="w-6 h-6 mx-auto mb-1 text-cyan-400" />
              <p className="text-sm text-white">Certificates</p>
              <p className="text-[10px] text-gray-400">Download</p>
            </Link>
            <Link to="/dashboard/royalties" className="p-3 rounded-xl bg-emerald-500/20 border border-emerald-500/30 text-center">
              <Wallet className="w-6 h-6 mx-auto mb-1 text-emerald-400" />
              <p className="text-sm text-white">Withdraw</p>
              <p className="text-[10px] text-gray-400">Royalty payout</p>
            </Link>
          </div>

          {/* My Recent Requests — payment status ke saath */}
          {recentRequests.length > 0 && (
            <div className="mt-4 space-y-2">
              <p className="text-xs text-gray-400 uppercase tracking-wide">My Recent Requests</p>
              {recentRequests.map((r) => (
                <Link key={r.kind + '-' + r.title + '-' + r.at} to={r.link} className="flex items-center justify-between gap-3 p-2.5 rounded-lg bg-white/5 hover:bg-white/10 transition-all">
                  <div className="flex items-center gap-2 min-w-0">
                    <span>{r.icon}</span>
                    <span className="text-sm text-white truncate">{r.title}</span>
                    <Badge className="bg-white/10 text-gray-300 text-[9px] border-white/10">{r.kind}</Badge>
                  </div>
                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    <span className={`text-[10px] px-2 py-0.5 rounded-full border ${r.paid ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' : 'bg-amber-500/20 text-amber-400 border-amber-500/30'}`}>
                      {r.paid ? '✅ Paid ₹' + r.fee : '⏳ Pay ₹' + r.fee}
                    </span>
                    <Badge className={
                      r.status === 'completed' || r.status === 'approved' ? 'bg-green-500/20 text-green-400 text-[9px]' :
                      r.status === 'rejected' ? 'bg-red-500/20 text-red-400 text-[9px]' :
                      r.status === 'processing' ? 'bg-blue-500/20 text-blue-400 text-[9px]' :
                      'bg-yellow-500/20 text-yellow-400 text-[9px]'
                    }>{(r.status || 'pending').charAt(0).toUpperCase() + (r.status || 'pending').slice(1)}</Badge>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Premium Features */}
        <div className="rounded-2xl bg-gradient-to-br from-indigo-900/40 to-purple-900/40 border border-purple-500/20 p-6">
          <div className="flex items-center gap-2 mb-4">
            <Crown className="w-5 h-5 text-yellow-400" />
            <h3 className="text-lg font-bold text-white">Premium Features</h3>
            <Badge className="ml-2 bg-yellow-500 text-white">NEW</Badge>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            <Link to="/dashboard/ai-song-check" className="p-3 rounded-xl bg-violet-500/20 border border-violet-500/30 text-center">
              <Zap className="w-6 h-6 mx-auto mb-1 text-violet-400" />
              <p className="text-sm text-white">AI Check</p>
            </Link>
            <Link to="/dashboard/withdrawals-page" className="p-3 rounded-xl bg-emerald-500/20 border border-emerald-500/30 text-center">
              <TrendingUp className="w-6 h-6 mx-auto mb-1 text-emerald-400" />
              <p className="text-sm text-white">Withdrawals</p>
            </Link>
            <Link to="/dashboard/video-distribution" className="p-3 rounded-xl bg-pink-500/20 border border-pink-500/30 text-center">
              <Play className="w-6 h-6 mx-auto mb-1 text-pink-400" />
              <p className="text-sm text-white">Video</p>
            </Link>
            <Link to="/dashboard/contracts" className="p-3 rounded-xl bg-amber-500/20 border border-amber-500/30 text-center">
              <Award className="w-6 h-6 mx-auto mb-1 text-amber-400" />
              <p className="text-sm text-white">Contracts</p>
            </Link>
            <Link to="/dashboard/certificate" className="p-3 rounded-xl bg-cyan-500/20 border border-cyan-500/30 text-center">
              <Shield className="w-6 h-6 mx-auto mb-1 text-cyan-400" />
              <p className="text-sm text-white">Certificates</p>
            </Link>
          </div>
        </div>

        {/* Artist Tools */}
        <div className="rounded-2xl bg-gray-900/50 border border-white/10 p-6">
          <div className="flex items-center gap-2 mb-4">
            <Flame className="w-5 h-5 text-orange-400" />
            <h3 className="text-lg font-bold text-white">Artist Tools</h3>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Link to="/dashboard/marketing-hub" className="p-4 rounded-xl bg-orange-500/10 border border-orange-500/30 text-center">
              <Megaphone className="w-6 h-6 mx-auto mb-2 text-orange-400" />
              <p className="text-sm text-white">Marketing</p>
            </Link>
            <Link to="/dashboard/fan-zone" className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-center">
              <Heart className="w-6 h-6 mx-auto mb-2 text-red-400" />
              <p className="text-sm text-white">Fan Zone</p>
            </Link>
            <Link to="/dashboard/social-media" className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/30 text-center">
              <Share2 className="w-6 h-6 mx-auto mb-2 text-blue-400" />
              <p className="text-sm text-white">Social</p>
            </Link>
            <Link to="/dashboard/music-events" className="p-4 rounded-xl bg-purple-500/10 border border-purple-500/30 text-center">
              <Calendar className="w-6 h-6 mx-auto mb-2 text-purple-400" />
              <p className="text-sm text-white">Events</p>
            </Link>
          </div>
        </div>

        <SmartLinkTool />
        {/* Top Tracks — real streams ranking */}
        <div className="rounded-2xl bg-gray-900/50 border border-white/10 p-6">
          <div className="flex items-center gap-2 mb-4">
            <Crown className="w-5 h-5 text-yellow-400" />
            <h3 className="text-lg font-bold text-white">Top Tracks</h3>
            <Badge className="bg-yellow-500/20 text-yellow-300 border border-yellow-500/30 text-[10px]">BY STREAMS</Badge>
          </div>
          {topTracks.length === 0 ? (
            <div className="text-center py-6">
              <Play className="w-10 h-10 mx-auto mb-2 text-gray-600" />
              <p className="text-gray-400 text-sm">Streaming data aane par yahan aapke top tracks dikhenge</p>
            </div>
          ) : (
            <div className="space-y-2">
              {topTracks.map((track, i) => (
                <div key={track._row_id} className="flex items-center gap-4 p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-all">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm flex-shrink-0 ${
                    i === 0 ? 'bg-gradient-to-br from-yellow-400 to-amber-500 text-white' :
                    i === 1 ? 'bg-gradient-to-br from-gray-300 to-gray-400 text-gray-900' :
                    i === 2 ? 'bg-gradient-to-br from-orange-400 to-orange-600 text-white' :
                    'bg-white/10 text-gray-300'
                  }`}>{i + 1}</div>
                  <div className="w-12 h-12 rounded-lg overflow-hidden bg-purple-500/20 flex-shrink-0">
                    {track.cover_art ? (
                      <img src={track.cover_art + '?w=100'} alt={track.title} className="w-full h-full object-cover" style={{ width: '48px' }} />
                    ) : (
                      <Music className="w-5 h-5 text-purple-400 m-3.5" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white font-medium truncate">{track.title}</p>
                    <p className="text-sm text-gray-400 truncate">{track.singer || 'Unknown'}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-white font-semibold">{(track.streams || 0).toLocaleString()}</p>
                    <p className="text-xs text-gray-400">streams</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ⭐ Top Track Spotlight */}
        {spotlight && (spotlight.streams || 0) > 0 && (
          <div className="rounded-2xl bg-gradient-to-br from-[#2a0f4a]/80 via-purple-900/40 to-pink-900/30 border border-fuchsia-500/30 p-6" data-testid="artist-spotlight">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="w-4 h-4 text-fuchsia-400" />
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-fuchsia-300">Top Track Spotlight</p>
              <Badge className="bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-500/30 ml-auto">🔥 #1 Hit</Badge>
            </div>
            <div className="flex items-center gap-4 flex-wrap">
              <div className="w-20 h-20 rounded-2xl overflow-hidden border-2 border-fuchsia-400/40 shrink-0 bg-fuchsia-500/20 flex items-center justify-center">
                {spotlight.cover_art ? (
                  <img src={spotlight.cover_art + '?w=160'} alt={spotlight.title} className="w-full h-full object-cover" />
                ) : (
                  <Music className="w-8 h-8 text-fuchsia-300" />
                )}
              </div>
              <div className="flex-1 min-w-[170px]">
                <p className="text-white font-bold text-lg truncate">{spotlight.title}</p>
                <p className="text-gray-400 text-sm truncate">{spotlight.singer || 'Unknown'}</p>
                <div className="mt-2 flex items-center gap-2 text-xs flex-wrap">
                  <span className="text-fuchsia-300 font-bold"><Flame className="w-3 h-3 inline mr-1" />{(spotlight.streams || 0).toLocaleString('en-IN')} plays</span>
                  <span className="text-gray-500">·</span>
                  <span className="text-emerald-300 font-bold">₹{(spotlight.earnings || 0).toLocaleString('en-IN')}</span>
                  <span className="text-gray-500">·</span>
                  <span className="text-purple-300 font-semibold">{spotlightShare}% total streams</span>
                </div>
                <div className="mt-2 h-1.5 rounded-full bg-white/10 overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-fuchsia-400 to-purple-500" style={{ width: `${Math.min(100, Math.max(3, spotlightShare))}%` }} />
                </div>
              </div>
              {spotlightQpIdx >= 0 ? (
                <button
                  onClick={() => toggleQuickPlay(spotlightQpIdx)}
                  data-testid="spotlight-play"
                  aria-label="Spotlight gaana bajao"
                  className="w-14 h-14 rounded-full bg-gradient-to-br from-fuchsia-500 to-purple-600 hover:scale-105 active:scale-95 transition shadow-lg shadow-fuchsia-900/50 flex items-center justify-center text-white shrink-0"
                >
                  {qpIdx === spotlightQpIdx && qpPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-0.5" />}
                </button>
              ) : (
                <Link to="/dashboard/releases-pro" className="shrink-0">
                  <Button size="sm" variant="outline" className="border-fuchsia-500/40 text-fuchsia-300 hover:bg-fuchsia-500/10">Details</Button>
                </Link>
              )}
            </div>
          </div>
        )}

        {/* Recent Releases */}
        <div className="rounded-2xl bg-gray-900/50 border border-white/10 p-6">
          <div className="flex items-center justify-between gap-3 flex-wrap mb-4">
            <h3 className="text-lg font-bold text-white">Recent Releases</h3>
            <div className="flex items-center gap-2 flex-wrap" data-testid="artist-release-filters">
              {(['all', 'live', 'pending', 'rejected'] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setRelFilter(f)}
                  data-testid={`rel-filter-${f}`}
                  className={`px-3 py-1 rounded-full text-xs font-semibold border transition-all ${relFilter === f ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white border-transparent shadow-lg shadow-purple-900/40' : 'bg-white/5 text-gray-400 border-white/10 hover:text-white'}`}
                >
                  {f === 'all' ? 'All' : f === 'live' ? 'Live' : f === 'pending' ? 'Pending' : 'Rejected'} ({relCounts[f] || 0})
                </button>
              ))}
            </div>
          </div>
          {tracks.length === 0 ? (
            <div className="text-center py-8">
              <Music className="w-12 h-12 mx-auto mb-3 text-gray-600" />
              <p className="text-gray-400 mb-4">No releases yet</p>
              <Link to="/dashboard/upload">
                <Button className="bg-gradient-to-r from-purple-500 to-pink-500">
                  <Upload className="w-4 h-4 mr-2" />
                  Upload Your First Track
                </Button>
              </Link>
            </div>
          ) : filteredTracks.length === 0 ? (
            <p className="text-center text-gray-400 text-sm py-6">Is filter mein koi release nahi hai</p>
          ) : (
            <div className="space-y-3">
              {filteredTracks.map((track) => (
                <div key={track._row_id} className="group flex items-center gap-4 p-3 rounded-xl bg-white/5 border border-white/5 hover:border-purple-400/40 hover:bg-white/10 transition-all">
                  <div className="relative w-14 h-14 rounded-lg overflow-hidden bg-purple-500/20 flex-shrink-0 ring-1 ring-white/10 group-hover:ring-2 group-hover:ring-purple-400/60 transition-all">
                    {track.cover_art ? (
                      <img src={track.cover_art + '?w=100'} alt={track.title} className="w-full h-full object-cover" />
                    ) : (
                      <Music className="w-6 h-6 text-purple-400 m-4" />
                    )}
                    {statusOf(track) === 'live' && (
                      <span className="absolute bottom-0 right-0 bg-green-500 text-[8px] font-bold text-white px-1 rounded-tl-md">LIVE</span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white font-medium truncate group-hover:text-purple-200 transition-colors">{track.title}</p>
                    <p className="text-sm text-gray-400 truncate">{track.singer || 'Unknown'}</p>
                    <div className="mt-1 flex items-center gap-2 text-[11px] flex-wrap">
                      <span className="text-cyan-300 font-semibold">▶ {(track.streams || 0).toLocaleString('en-IN')} plays</span>
                      <span className="text-gray-600">·</span>
                      <span className="text-emerald-300 font-semibold">₹{(track.earnings || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}</span>
                    </div>
                    {statusOf(track) === 'rejected' && (
                      <div className="mt-1" data-testid={`row-reject-reason-${track._row_id}`}>
                        <p className="text-xs text-red-300"><b>Reason:</b> {track.rejection_reason || 'Admin ne reason nahi diya'}</p>
                        <button onClick={() => openEditTrack(track)} className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-orange-300 hover:text-orange-200 underline underline-offset-2" data-testid={`row-resubmit-${track._row_id}`}>
                          ✏️ Edit & Resubmit karein
                        </button>
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col items-end gap-2">
                  <Badge className={
                    isTakenDown(track) ? 'bg-red-500/20 text-red-400' : statusOf(track) === 'live'
                      ? 'bg-green-500/20 text-green-400'
                      : statusOf(track) === 'rejected'
                      ? 'bg-red-500/20 text-red-400'
                      : 'bg-yellow-500/20 text-yellow-400'
                  }>
                    {isTakenDown(track) ? 'Taken Down' : statusOf(track) === 'live' ? 'Live' : statusOf(track) === 'rejected' ? 'Rejected' : 'Pending'}
                  </Badge>
                  {isTakenDown(track) ? <span className="text-[11px] font-bold text-red-400">🛡️ Takedown ho gaya</span> : statusOf(track) === 'rejected' ? (
                    <button onClick={() => openEditTrack(track)} className="text-[11px] font-bold text-orange-300 hover:text-orange-200 underline underline-offset-2">✏️ Edit & Resubmit</button>
                  ) : statusOf(track) === "live" ? null : (
                    <button onClick={() => openEditTrack(track)} className="text-[11px] font-bold text-purple-300 hover:text-purple-200 underline underline-offset-2" data-testid={`row-edit-${track._row_id}`}>✏️ Edit Details</button>
                  )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Quick Play — apne LIVE songs dashboard se hi suniye 🎧 (mobile par bhi) */}
          {quickPlay.length > 0 && (
            <div className="rounded-2xl bg-gradient-to-br from-[#1b0b3b]/80 to-[#2a1065]/60 border border-fuchsia-500/20 p-6" data-testid="quick-play-card">
              <div className="flex items-center gap-2 mb-4 flex-wrap">
                <Headphones className="w-5 h-5 text-fuchsia-400" />
                <h3 className="text-lg font-bold text-white">Mere Songs — Quick Play 🎧</h3>
                {qpPlaying && quickPlay[qpIdx] && (
                  <Badge className="bg-fuchsia-500/20 text-fuchsia-300">Now: {String(quickPlay[qpIdx].title || '').slice(0, 18)}</Badge>
                )}
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                {quickPlay.map((t, i) => (
                  <button
                    key={t._row_id}
                    onClick={() => toggleQuickPlay(i)}
                    data-testid={`quick-play-${i}`}
                    className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-all ${
                      qpIdx === i ? 'bg-fuchsia-500/15 border-fuchsia-400/50' : 'bg-white/5 border-white/10 hover:border-fuchsia-400/30'
                    }`}
                  >
                    <span className="w-11 h-11 rounded-lg overflow-hidden bg-fuchsia-500/20 shrink-0 flex items-center justify-center">
                      {t.cover_art ? (
                        <img src={t.cover_art} alt={t.title} className="w-full h-full object-cover" />
                      ) : (
                        <Music className="w-5 h-5 text-fuchsia-300" />
                      )}
                    </span>
                    <span className="flex-1 min-w-0">
                      <span className="block text-white text-sm font-medium truncate">{t.title}</span>
                      <span className="block text-xs text-gray-400 truncate">{(t.streams || 0).toLocaleString('en-IN')} plays · Live</span>
                    </span>
                    <span className="w-9 h-9 rounded-full bg-gradient-to-br from-fuchsia-500 to-purple-600 flex items-center justify-center text-white shrink-0">
                      {qpIdx === i && qpPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
                    </span>
                  </button>
                ))}
              </div>
              <audio
                ref={qpAudioRef}
                preload="metadata"
                onEnded={() => {
                  if (quickPlay.length > 1) {
                    const n = (qpIdx + 1) % quickPlay.length;
                    setQpIdx(n);
                    const a = qpAudioRef.current;
                    if (a && quickPlay[n]) {
                      a.src = quickPlay[n].audio_file || '';
                      a.play().catch(() => {});
                    }
                  } else {
                    setQpPlaying(false);
                  }
                }}
                onPlay={() => setQpPlaying(true)}
                onPause={() => setQpPlaying(false)}
                onError={() => setQpPlaying(false)}
              />
            </div>
          )}
        </div>
      </div>

      {/* ✏️ Song FULL Edit dialog — kisi bhi song ka poora detail + cover art */}
      <SongEditDialog
        track={editTrack}
        open={!!editTrack}
        onClose={() => setEditTrack(null)}
        onSaved={(id, patch) => {
          setTracks((prev) => prev.map((t) => (t._row_id === id ? ({ ...t, ...patch } as Track) : t)));
          setRejectedTracksList((prev) => prev.filter((t) => t._row_id !== id));
        }}
      />
    </DashboardLayout>
  );
};

export default DashboardSimple;
