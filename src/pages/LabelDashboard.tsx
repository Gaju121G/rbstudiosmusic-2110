import SmartLinkTool from '@/components/SmartLinkTool';
import PremiumToolsHub, { PremiumBadgesStrip } from '@/components/dashboard/PremiumToolsHub';
import { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Music, Users, TrendingUp, Upload, Crown, Building2, Bell, 
  BarChart3, MoreVertical, CheckCircle, Shield, Sparkles, Trophy,
  Clock, XCircle, Plus, Wallet, Play, Youtube, AlertTriangle, FileText, BadgeIndianRupee, ShieldAlert, FileDown, FileSpreadsheet, CalendarClock
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useToast } from '@/hooks/use-toast';
import db from '@/lib/shared/kliv-database.js';
import SongStatusUpdates from '@/components/dashboard/StudioUpdatesCard';
import SongEditDialog, { type SongEditTrack } from '@/components/dashboard/SongEditDialog';
import auth from '@/lib/shared/kliv-auth.js';
import functions from '@/lib/shared/kliv-functions.js';

interface Track {
  _row_id: number;
  title: string;
  singer?: string;
  cover_art?: string;
  status: string;
  streams?: number;
  earnings?: number;
  release_date?: string;
  _created_at?: string;
  genre?: string;
  rejection_reason?: string;
  composer?: string;
  lyricist?: string;
  language?: string;
  album_name?: string;
}

interface ArtistProfile {
  _row_id: number;
  artist_name: string;
  genre?: string;
  country?: string;
  profile_image?: string;
}

const LabelDashboard = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [tracks, setTracks] = useState<Track[]>([]);
  const [artists, setArtists] = useState<ArtistProfile[]>([]);
  const [oacRequests, setOacRequests] = useState<any[]>([]);
  // Company News — Google se sirf Royal Banjara Studio ki news
  const [companyNews, setCompanyNews] = useState<Array<{ title: string; link: string; source?: string }>>([]);
  const [newsLoading, setNewsLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    functions
      .post<{ ok?: boolean; items?: Array<{ title: string; link: string; source?: string }> }>('news-feed', { action: 'feed' })
      .then((res) => {
        if (alive && res?.ok && Array.isArray(res.items)) setCompanyNews(res.items);
      })
      .catch(() => {})
      .finally(() => {
        if (alive) setNewsLoading(false);
      });
    return () => {
      alive = false;
    };
  }, []);
  const [takedownRequests, setTakedownRequests] = useState<any[]>([]);
  // 📢 Studio Updates — admin ke News Manager ki latest news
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
  // Recent Releases filter — All / Live / Pending / Rejected
  const [relFilter, setRelFilter] = useState<'all' | 'live' | 'pending' | 'rejected'>('all');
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
  const [labelName, setLabelName] = useState('Royal Banjara Studio');
  const [userName, setUserName] = useState('');
  const [isVerified, setIsVerified] = useState(true);
  const [profileImage, setProfileImage] = useState('');
  const [stats, setStats] = useState({
    totalTracks: 0,
    totalStreams: 0,
    totalEarnings: 0,
    totalArtists: 0,
    liveTracks: 0,
    pendingTracks: 0,
  });

  // ===== Studio revenue import summary — label revenue report card =====
  const [revSum, setRevSum] = useState<{
    gross: number; mine: number; rows: number; last: string;
    reports: number;
    platforms: Array<{ p: string; mine: number; gross: number }>;
    top: Array<{ title: string; mine: number; gross: number; plays: number }>;
    songs: string[];
  } | null>(null);
  const [reportBusy, setReportBusy] = useState(false);
  const [revSongFilter, setRevSongFilter] = useState('all');
  const loadRevSum = () => {
    (async () => {
      try {
        // SIRF apna data — label ke apne songs ki entries hi count hoti hain,
        // doosre artists/labels ka data yahan nahi aata.
        const user = await auth.getUser();
        const uid = (user as Record<string, unknown> | null)?.userUuid || (user as Record<string, unknown> | null)?.uuid;
        if (!uid) { setRevSum(null); return; }
        const entries = await db.query('revenue_entries', { matched: 'eq.1', artist_user_uuid: `eq.${uid}`, order: '_created_at.desc', limit: 500 });
        const list = (entries || []) as any[];
        if (!list.length) { setRevSum(null); return; }
        let gross = 0, mine = 0;
        const platMap = new Map<string, { mine: number; gross: number }>();
        const songMap = new Map<string, { title: string; mine: number; gross: number; plays: number }>();
        const reportIds = new Set<number>();
        for (const e of list) {
          gross += Number(e.gross_revenue || 0);
          mine += Number(e.artist_share || 0);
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
          gross, mine, rows: list.length, last, reports: reportIds.size,
          platforms: [...platMap.entries()].map(([p, v]) => ({ p, ...v })).sort((a, b) => b.mine - a.mine),
          top: [...songMap.values()].sort((a, b) => b.mine - a.mine).slice(0, 3),
          songs: [...songMap.keys()].sort(),
        });
      } catch { setRevSum(null); }
    })();
  };

  // Official revenue PDF — Excel ki saari details (as uploaded) ke saath.
  // song diya to SIRF usi song ki reports ka PDF banta hai.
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

  const fetchData = async () => {
      try {
        const user = await auth.getUser();
        if (!user) {
          console.log('No user logged in');
          setLoading(false);
          return;
        }

        const userId = user.userUuid;
        console.log('Current user for label dashboard:', userId);
        setUserName(user.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : 'Artist');

        const profiles = await db.query('user_profiles', { user_id: `eq.${userId}` });
        if (profiles && profiles.length > 0) {
          const profile = profiles[0];
          
          if (profile.is_blocked === 1) {
            toast({ title: 'Account Blocked', description: 'Your account has been blocked.', variant: 'destructive' });
            window.location.href = '/verification-pending';
            setLoading(false);
            return;
          }
          
          if (profile.verification_status === 'pending' || profile.verification_status === 'rejected') {
            toast({ title: 'Verification Pending', description: 'Please wait for admin approval.' });
            window.location.href = '/verification-pending';
            setLoading(false);
            return;
          }
          
          if (profile.account_type === 'artist') {
            navigate('/dashboard', { replace: true });
            return;
          }
          
          setLabelName(String(profile.label_name || profile.display_name || 'Royal Banjara Studio'));
          setUserName(String(profile.display_name || user.firstName || 'Artist'));
          setIsVerified(profile.blue_tick_verified === 1 || profile.kyc_status === 'verified');
          if (profile.profile_image) setProfileImage(String(profile.profile_image));
        }

        const trackData = await db.query('tracks', { _created_by: `eq.${userId}`, order: '_created_at.desc' });
        console.log('Label tracks:', trackData?.length || 0);
        setTracks((trackData || []) as unknown as Track[]);

        const artistData = await db.query('artists', { _created_by: `eq.${userId}`, order: '_created_at.desc' });
        console.log('Label artists:', artistData?.length || 0);
        // "Big Tiger Ug" dashboard se hidden — artist page par hi dikhega
        setArtists(((artistData || []) as unknown as ArtistProfile[]).filter((a: any) => String(a.artist_name || '').trim().toLowerCase() !== 'big tiger ug'));

        // OAC + Takedown requests (payment status ke saath)
        const [oacData, takedownData] = await Promise.all([
          db.query('oac_requests', { user_id: `eq.${userId}`, order: '_created_at.desc' }).catch(() => []),
          db.query('takedown_requests', { user_id: `eq.${userId}`, order: '_created_at.desc' }).catch(() => []),
        ]);
        setOacRequests(oacData || []);
        setTakedownRequests(takedownData || []);

        if (trackData) {
         const td = trackData as unknown as Track[];
          const totalStreams = td.reduce((sum: number, t: Track) => sum + (t.streams || 0), 0);
          const totalEarnings = td.reduce((sum: number, t: Track) => sum + (t.earnings || 0), 0);
          const liveTracks = td.filter((t: Track) => t.status === 'live' || t.status === 'approved').length;
          const pendingTracks = td.filter((t: Track) => t.status === 'pending' || t.status === 'review').length;
          
          setStats({
            totalTracks: td.length,
            totalStreams,
            totalEarnings,
            totalArtists: artistData?.length || 0,
            liveTracks,
            pendingTracks,
          });
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
  };

  useEffect(() => {
    fetchData();
    // revenue query thodi der baad — dashboard turant load ho
    const rt = setTimeout(() => { loadRevSum(); }, 1200);
    // Revenue import/delete par label dashboard apne aap update ho jaye
    const h = () => fetchData();
    const hr = () => loadRevSum();
    window.addEventListener('rbs:revenue-updated', hr);
    window.addEventListener('focus', h);
    return () => {
      clearTimeout(rt);
      window.removeEventListener('rbs:revenue-updated', hr);
      window.removeEventListener('focus', h);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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

  // Top releases by real streams
  const topTracks = useMemo(() =>
    [...tracks].sort((a, b) => (b.streams || 0) - (a.streams || 0)).filter((t) => (t.streams || 0) > 0).slice(0, 4),
  [tracks]);

  // Release status helpers — Recent Releases filter chips ke counts
  const statusOf = (t: Track) => (t.status === 'live' || t.status === 'approved') ? 'live' : t.status === 'rejected' ? 'rejected' : 'pending';
  const relCounts = useMemo(() => {
    const c: Record<string, number> = { all: tracks.length, live: 0, pending: 0, rejected: 0 };
    tracks.forEach((t) => { c[statusOf(t)] += 1; });
    return c;
  }, [tracks]);
  const filteredTracks = useMemo(() => (relFilter === 'all' ? tracks : tracks.filter((t) => statusOf(t) === relFilter)).slice(0, 8), [tracks, relFilter]);

  // ===== ✏️ Song FULL edit — kisi bhi song ka poora detail edit (SongEditDialog) =====
  const [editTrack, setEditTrack] = useState<Track | null>(null);
  const rejectedList = useMemo(() => tracks.filter((t) => statusOf(t) === 'rejected'), [tracks]);
  const openEditTrack = (t: Track) => setEditTrack(t);
  const spotlight = topTracks[0] || null;
  const totalStreams = tracks.reduce((s, t) => s + (t.streams || 0), 0);
  const spotlightShare = spotlight && totalStreams > 0 ? Math.round(((spotlight.streams || 0) / totalStreams) * 100) : 0;

  // Services — payment pending wali requests ka hisaab
  const unpaidOac = oacRequests.filter((r) => (r.payment_status || 'unpaid') !== 'paid');
  const unpaidTakedowns = takedownRequests.filter((r) => (r.payment_status || 'unpaid') !== 'paid');
  const pendingPayments = unpaidOac.length + unpaidTakedowns.length;
  const recentRequests = [
    ...oacRequests.map((r) => ({ kind: 'OAC', icon: '📺', title: r.channel_name || 'OAC Request', status: r.status, paid: (r.payment_status || 'unpaid') === 'paid', fee: r.payment_amount ?? 600, at: r._created_at || 0, link: '/dashboard/oac-request' })),
    ...takedownRequests.map((r) => ({ kind: 'Takedown', icon: '🎵', title: r.track_title || 'Takedown', status: r.status, paid: (r.payment_status || 'unpaid') === 'paid', fee: r.payment_amount ?? 200, at: r._created_at || 0, link: '/dashboard/takedown' })),
  ].sort((a, b) => b.at - a.at).slice(0, 3);

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[70vh]">
          <div className="text-center space-y-4">
            <div className="w-16 h-16 mx-auto border-4 border-orange-500/30 border-t-orange-500 rounded-full animate-spin" />
            <p className="text-white">Loading Dashboard...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  // Floating particles for the card
  const particles = Array.from({ length: 10 }, (_, i) => ({
    left: `${15 + i * 8}%`,
    top: `${20 + (i % 5) * 15}%`,
    delay: `${i * 0.3}s`,
    duration: `${3 + i * 0.5}s`,
  }));

  return (
    <DashboardLayout>
      <div className="space-y-6 pb-8">
        <div className="rbm-aurora rb-conic-border relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#4a1508] via-[#8a3a10] to-[#c9820e] p-5 sm:p-6 shadow-[0_35px_90px_-24px_rgba(249,115,22,.6)] ring-1 ring-white/25">
          {/* Floating Particles */}
          {particles.map((p, i) => (
            <div
              key={i}
              className="absolute w-2 h-2 bg-white/30 rounded-full animate-pulse"
              style={{
                left: p.left,
                top: p.top,
                animationDelay: p.delay,
                animationDuration: p.duration,
              }}
            />
          ))}

          {/* Crown Badge Top Left */}
          <div className="absolute top-4 left-4">
            <div className="w-12 h-12 rounded-xl bg-white/90 flex items-center justify-center shadow-[0_10px_26px_-6px_rgba(0,0,0,.5)] overflow-hidden ring-2 ring-white/70 rbm-stat-icon">
              <img src="/content/brand/rb-logo.png" alt="Royal Banjara Studio" className="w-full h-full object-cover" />
              <Crown className="w-5 h-5 text-white hidden" />
            </div>
          </div>

          {/* Content */}
          <div className="mt-8 space-y-4">
            {/* Profile Section */}
            <div className="flex items-start gap-4">
              {/* Profile Image */}
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-pink-500 via-purple-500 to-pink-400 flex items-center justify-center shadow-[0_16px_40px_-10px_rgba(168,85,247,.7)] flex-shrink-0 relative ring-2 ring-white/40 rbm-stat-icon">
                {profileImage ? (
                  <img src={profileImage + '?w=100'} alt="Profile" className="w-full h-full object-cover rounded-2xl" />
                ) : (
                  <Building2 className="w-10 h-10 text-white" />
                )}
                {/* Green verified dot */}
                <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-500 rounded-full border-2 border-orange-400 flex items-center justify-center">
                  <CheckCircle className="w-4 h-4 text-white" />
                </div>
              </div>
              
              <div className="flex-1 min-w-0">
                <p className="text-white/80 text-sm flex items-center gap-1">
                  <Sparkles className="w-4 h-4" /> Welcome to {labelName} <Sparkles className="w-4 h-4" />
                </p>
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-2xl font-bold text-white">{userName}</h1>
                  {isVerified && (
                    <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                      <CheckCircle className="w-4 h-4 text-white" />
                    </div>
                  )}
                  <Sparkles className="w-5 h-5 text-yellow-200" />
                </div>
                <div className="flex items-center gap-1 mt-1">
                  <Trophy className="w-5 h-5 text-yellow-600" />
                </div>
                <p className="text-white/90 text-sm mt-1">
                  👑 Premium Record Label • Managing {stats.totalTracks} releases from {stats.totalArtists} artists
                </p>
              </div>
            </div>

            {/* Badges Row */}
            <div className="flex flex-wrap gap-2 mt-3">
              <Badge className="bg-white/20 text-white border-white/30 backdrop-blur-sm px-3 py-1.5">
                <Sparkles className="w-3 h-3 mr-1" /> {labelName}
              </Badge>
              <Badge className="bg-yellow-500/30 text-white border-yellow-300/50 backdrop-blur-sm px-3 py-1.5">
                🎵 {stats.totalTracks} releases
              </Badge>
              <Badge className="bg-white/20 text-white border-white/30 backdrop-blur-sm px-3 py-1.5">
                🎤 {stats.totalArtists} artists
              </Badge>
              <Badge className="bg-white/20 text-white border-white/30 backdrop-blur-sm px-3 py-1.5">
                <Building2 className="w-3 h-3 mr-1" /> Record Label
              </Badge>
              <Badge className="bg-purple-500/80 text-white border-purple-400/50 px-3 py-1.5">
                <Shield className="w-3 h-3 mr-1" /> Verified
              </Badge>
              <Badge className="bg-blue-500/80 text-white border-blue-400/50 px-3 py-1.5">
                <CheckCircle className="w-3 h-3 mr-1" /> Active
              </Badge>
            </div>
            <div className="mt-3 inline-flex items-center gap-2 bg-white rounded-full pl-1.5 pr-4 py-1.5 shadow-lg">
              <img src="/content/brand/rb-logo.png" alt="RB" className="w-6 h-6 rounded-full object-cover ring-1 ring-orange-300" />
              <span className="text-[11px] font-extrabold tracking-widest text-orange-700">ROYAL BANJARA STUDIO · OFFICIAL LABEL PARTNER</span>
            </div>

            {/* Action Buttons — compact row */}
            <div className="flex flex-wrap items-center gap-2 mt-4">
              <Link to="/dashboard/upload">
                <Button className="h-11 rounded-2xl bg-white hover:bg-white/90 text-orange-700 font-bold shadow-[0_14px_35px_-8px_rgba(255,255,255,.55)] hover:scale-105 hover:-translate-y-0.5 transition-all">
                  <Upload className="w-5 h-5 mr-2" />
                  Upload Song
                  <Sparkles className="w-4 h-4 ml-2 text-orange-400" />
                </Button>
              </Link>
              <Link to="/dashboard/royalties">
                <Button className="h-11 rounded-2xl bg-orange-300/50 hover:bg-orange-300/70 border-0 text-white font-semibold">
                  <Wallet className="w-5 h-5 mr-2" /> Royalties
                </Button>
              </Link>
              <Link to="/dashboard/analytics">
                <Button className="h-11 w-11 rounded-2xl bg-red-400/40 hover:bg-red-400/60 border-0 p-0">
                  <BarChart3 className="w-5 h-5 text-white" />
                </Button>
              </Link>
              <Link to="/dashboard/notifications">
                <Button className="h-11 w-11 rounded-2xl bg-red-400/40 hover:bg-red-400/60 border-0 p-0">
                  <Bell className="w-5 h-5 text-white" />
                </Button>
              </Link>
              <Link to="/dashboard/settings" className="ml-auto">
                <Button className="h-11 w-11 rounded-2xl bg-white/20 hover:bg-white/30 border-0 p-0" title="More options">
                  <MoreVertical className="w-5 h-5 text-white" />
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Verified Label Section */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-gray-900 via-blue-950 to-gray-900 border border-blue-500/20 p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="relative">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
                  <CheckCircle className="w-8 h-8 text-white" />
                </div>
                <div className="absolute -top-1 -right-1 bg-green-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                  +1
                </div>
              </div>
              <div>
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                  Verified Label <Sparkles className="w-5 h-5 text-yellow-400" />
                </h3>
                <p className="text-gray-400 text-sm">Official verified record label</p>
              </div>
            </div>
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center">
              <Building2 className="w-8 h-8 text-white" />
            </div>
          </div>
          {/* Green online dot */}
          <div className="absolute top-4 right-4 w-3 h-3 bg-green-500 rounded-full animate-pulse" />
        </div>




        {/* ❌ Rejected songs — reason ke saath, turant edit karke resubmit */}
        {rejectedList.length > 0 && (
          <div className="rounded-xl bg-red-500/10 border border-red-500/30 p-4" data-testid="label-rejected-banner">
            <div className="flex items-start gap-3 mb-3">
              <XCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
              <div className="flex-1">
                <p className="text-red-300 font-medium">Track Rejected — Edit karke Resubmit karein</p>
                <p className="text-sm text-red-400/80">Admin ne reason bataya hai. Song thik karke dobara bhejein.</p>
              </div>
            </div>
            <div className="space-y-2">
              {rejectedList.map((t) => (
                <div key={t._row_id} className="rounded-lg bg-red-500/5 border border-red-500/20 p-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="text-white font-medium truncate">🎵 {t.title}</p>
                    <p className="text-xs text-red-300 mt-0.5" data-testid={`label-reject-reason-${t._row_id}`}>
                      <b>Reason:</b> {t.rejection_reason || 'Admin ne reason nahi diya — support se poochein.'}
                    </p>
                  </div>
                  <Button size="sm" onClick={() => openEditTrack(t)} data-testid={`label-resubmit-btn-${t._row_id}`} className="bg-gradient-to-r from-orange-500 to-pink-500 hover:from-orange-600 hover:to-pink-600 text-white font-bold">
                    ✏️ Edit & Resubmit
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}
        {/* 💸 Royalty Wallet — withdrawable balance ek nazar me */}
        {wallet && (wallet.availablePaise > 0 || wallet.pendingPaise > 0) && (
          <div className="rounded-2xl bg-gradient-to-r from-emerald-600/20 via-teal-500/15 to-cyan-500/10 border border-emerald-500/30 p-4 flex flex-wrap items-center justify-between gap-3" data-testid="label-wallet-strip">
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

        <PremiumBadgesStrip />

        {/* Stats Grid — Upgraded */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="bg-gradient-to-br from-purple-500/20 to-purple-600/10 border-purple-500/30 hover:border-purple-400/60 transition-all hover:-translate-y-1 hover:shadow-2xl relative overflow-hidden rb-stat">
            <div className="absolute -top-8 -right-8 w-24 h-24 bg-purple-500/15 rounded-full blur-2xl rb-stat-orb" />
            <CardContent className="p-5 relative">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center shadow-lg shadow-purple-500/30">
                  <Music className="w-5 h-5 text-white" />
                </div>
                <p className="text-sm text-gray-300">Total Releases</p>
              </div>
              <p className="text-3xl font-bold rb-stat-num">{stats.totalTracks}</p>
              <p className="text-xs text-gray-400 mt-1">{stats.liveTracks} live • {stats.pendingTracks} pending</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-blue-500/20 to-blue-600/10 border-blue-500/30 hover:border-blue-400/60 transition-all hover:-translate-y-1 hover:shadow-2xl relative overflow-hidden rb-stat">
            <div className="absolute -top-8 -right-8 w-24 h-24 bg-blue-500/15 rounded-full blur-2xl rb-stat-orb" />
            <CardContent className="p-5 relative">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center shadow-lg shadow-blue-500/30">
                  <Play className="w-5 h-5 text-white" />
                </div>
                <p className="text-sm text-gray-300">Total Streams</p>
              </div>
              <p className="text-3xl font-bold rb-stat-num">{stats.totalStreams.toLocaleString()}</p>
              <p className="text-xs text-gray-400 mt-1">across all platforms</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-500/20 to-green-600/10 border-green-500/30 hover:border-green-400/60 transition-all hover:-translate-y-1 hover:shadow-2xl relative overflow-hidden rb-stat">
            <div className="absolute -top-8 -right-8 w-24 h-24 bg-green-500/15 rounded-full blur-2xl rb-stat-orb" />
            <CardContent className="p-5 relative">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-lg shadow-green-500/30">
                  <Wallet className="w-5 h-5 text-white" />
                </div>
                <p className="text-sm text-gray-300">Total Earnings</p>
              </div>
              <p className="text-3xl font-bold rb-stat-num">₹{stats.totalEarnings.toFixed(0)}</p>
              <p className="text-xs text-gray-400 mt-1">lifetime revenue</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-orange-500/20 to-orange-600/10 border-orange-500/30 hover:border-orange-400/60 transition-all hover:-translate-y-1 hover:shadow-2xl relative overflow-hidden rb-stat">
            <div className="absolute -top-8 -right-8 w-24 h-24 bg-orange-500/15 rounded-full blur-2xl rb-stat-orb" />
            <CardContent className="p-5 relative">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500 to-amber-600 flex items-center justify-center shadow-lg shadow-orange-500/30">
                  <Users className="w-5 h-5 text-white" />
                </div>
                <p className="text-sm text-gray-300">Artists</p>
              </div>
              <p className="text-3xl font-bold rb-stat-num">{stats.totalArtists}</p>
              <p className="text-xs text-gray-400 mt-1">signed with label</p>
            </CardContent>
          </Card>
        </div>

        {/* Label Revenue Report — Excel details ke saath branded PDF */}
        {revSum && (
          <Card className="bg-gradient-to-br from-[#1b0b3b] via-[#2a1065] to-[#3d125f] border-purple-500/30 relative overflow-hidden" data-testid="label-revenue-card">
            <div className="absolute -top-12 -right-12 w-44 h-44 bg-purple-500/20 rounded-full blur-3xl" />
            <CardContent className="p-6 relative">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center shadow-lg shadow-purple-500/40">
                    <FileText className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white flex items-center gap-2 flex-wrap">Label Revenue Report
                      <Badge className="bg-green-500/20 text-green-300 border border-green-500/30 text-[10px]"><FileSpreadsheet className="w-3 h-3 mr-1" />EXCEL DETAILS</Badge>
                      <Badge className="bg-blue-500/20 text-blue-300 border border-blue-500/30 text-[10px]" data-testid="own-data-badge">🔒 SIRF AAPKA DATA</Badge>
                    </h3>
                    <p className="text-xs text-gray-400">Aapke songs ki hi imported revenue — doosre artists/labels ka data is card me nahi aata. Excel ka poora data PDF ke "Source File Details" section me</p>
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
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mt-5" data-testid="label-rev-tiles">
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
              <div className="mt-3 h-8 rounded-xl overflow-hidden flex border border-white/10" data-testid="label-rev-splitbar" title="Har import ka 70% label, 30% studio">
                <div className="bg-gradient-to-r from-green-500 to-emerald-500 flex items-center justify-center" style={{ width: '70%' }}>
                  <span className="text-[10px] font-bold text-white truncate px-2">LABEL 70% · ₹{revSum.mine.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</span>
                </div>
                <div className="bg-gradient-to-r from-pink-500 to-purple-600 flex items-center justify-center" style={{ width: '30%' }}>
                  <span className="text-[10px] font-bold text-white truncate px-2">STUDIO 30%</span>
                </div>
              </div>
              {/* Platform-wise + top songs — REAL imported data se */}
              <div className="grid md:grid-cols-2 gap-3 mt-4">
                <div className="rounded-xl bg-[#170d2e] border border-white/10 p-3.5" data-testid="label-rev-platforms">
                  <p className="text-[10px] uppercase tracking-wide text-gray-400 mb-2.5">Platform-wise Share (70%)</p>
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
                <div className="rounded-xl bg-[#170d2e] border border-white/10 p-3.5" data-testid="label-rev-topsongs">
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
            </CardContent>
          </Card>
        )}

        {/* Payment Pending Alert — OAC/Takedown */}
        {pendingPayments > 0 && (
          <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 p-4 flex flex-wrap items-center justify-between gap-3" data-testid="label-unpaid-banner">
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

        {/* Studio Services & Requests — payment ke saath */}
        <Card className="bg-gradient-to-br from-[#2a1065]/60 to-[#1b0b3b]/80 border border-red-500/20">
          <CardContent className="p-6">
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
          </CardContent>
        </Card>

        {/* 🔔 Automatic messages ki settings ab zaroorat nahi — sab updates automatic har channel par jaate hain */}

        {/* 📬 Song Status Updates — admin ke har decision ka automatic feed (Email/WhatsApp/SMS wahi updates) */}
        <SongStatusUpdates testId="label-status-updates" />

        {/* Label Performance — real chart + top releases */}
        <div className="grid lg:grid-cols-3 gap-4">
          <Card className="lg:col-span-2 bg-gray-900/50 border border-white/10">
            <CardHeader className="pb-2">
              <CardTitle className="text-white flex items-center gap-2 text-base">
                <TrendingUp className="w-5 h-5 text-purple-400" />
                Label Earnings & Streams
                <Badge className="bg-green-500/20 text-green-300 border border-green-500/30 text-[10px] ml-1">LIVE DATA</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {monthly.every((m) => m.earnings === 0 && m.streams === 0) ? (
                <div className="text-center py-10">
                  <BarChart3 className="w-12 h-12 mx-auto mb-3 text-gray-600" />
                  <p className="text-gray-400 text-sm">Chart yahan aayega jab label ke releases stream hona shuru karenge</p>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={220}>
                  <AreaChart data={monthly}>
                    <defs>
                      <linearGradient id="labelEarnGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.5} />
                        <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="labelStreamGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#ec4899" stopOpacity={0.4} />
                        <stop offset="100%" stopColor="#ec4899" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                    <XAxis dataKey="label" stroke="#9ca3af" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="#9ca3af" fontSize={12} tickLine={false} axisLine={false} />
                    <Tooltip contentStyle={{ backgroundColor: '#1b0b3b', border: '1px solid rgba(168,85,247,0.35)', borderRadius: '12px', color: '#f3f0fa' }} />
                    <Area type="monotone" dataKey="streams" stroke="#ec4899" fill="url(#labelStreamGrad)" strokeWidth={2} name="Streams" />
                    <Area type="monotone" dataKey="earnings" stroke="#8b5cf6" fill="url(#labelEarnGrad)" strokeWidth={2} name="Earnings (₹)" />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        {/* 🛠️ Premium Tools Hub — label ke sab features ek jagah */}
        <PremiumToolsHub variant="label" />

          <SmartLinkTool />

          <Card className="bg-gradient-to-br from-[#1b0b3b]/80 to-[#2a1065]/60 border border-purple-500/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-white flex items-center gap-2 text-base">
                <Trophy className="w-5 h-5 text-yellow-400" />
                Top Releases
              </CardTitle>
            </CardHeader>
            <CardContent>
              {topTracks.length === 0 ? (
                <div className="text-center py-8">
                  <Play className="w-10 h-10 mx-auto mb-2 text-gray-600" />
                  <p className="text-gray-400 text-sm">Streaming data aane par top releases yahan dikhenge</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {spotlight && (
                    <div className="flex items-center gap-3 p-3 rounded-xl bg-gradient-to-r from-purple-600/25 via-pink-600/15 to-transparent border border-purple-500/30" data-testid="label-spotlight">
                      <div className="w-14 h-14 rounded-xl overflow-hidden border-2 border-yellow-400/40 shrink-0 bg-purple-500/20 flex items-center justify-center">
                        {spotlight.cover_art ? (
                          <img src={spotlight.cover_art + '?w=140'} alt={spotlight.title} className="w-full h-full object-cover" />
                        ) : (
                          <Music className="w-6 h-6 text-purple-300" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[10px] font-black uppercase tracking-widest text-yellow-400 flex items-center gap-1"><Trophy className="w-3 h-3" /> #1 Spotlight</p>
                        <p className="text-white font-bold truncate">{spotlight.title}</p>
                        <div className="flex items-center gap-2 text-xs flex-wrap mt-0.5">
                          <span className="text-purple-300 font-bold">{(spotlight.streams || 0).toLocaleString('en-IN')} streams</span>
                          <span className="text-gray-500">·</span>
                          <span className="text-emerald-300 font-semibold">₹{(spotlight.earnings || 0).toLocaleString('en-IN')}</span>
                          <span className="text-gray-500">·</span>
                          <span className="text-yellow-300 font-semibold">{spotlightShare}% share</span>
                        </div>
                        <div className="mt-1.5 h-1.5 rounded-full bg-white/10 overflow-hidden">
                          <div className="h-full bg-gradient-to-r from-yellow-400 to-orange-500" style={{ width: `${Math.min(100, Math.max(3, spotlightShare))}%` }} />
                        </div>
                      </div>
                    </div>
                  )}
                  {topTracks.map((track, i) => (
                    <div key={track._row_id} className="flex items-center gap-3 p-2.5 rounded-xl bg-white/5 hover:bg-white/10 transition-all">
                      <div className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs flex-shrink-0 ${
                        i === 0 ? 'bg-gradient-to-br from-yellow-400 to-amber-500 text-white' :
                        i === 1 ? 'bg-gradient-to-br from-gray-300 to-gray-400 text-gray-900' :
                        i === 2 ? 'bg-gradient-to-br from-orange-400 to-orange-600 text-white' :
                        'bg-white/10 text-gray-300'
                      }`}>{i + 1}</div>
                      <div className="flex-1 min-w-0">
                        <p className="text-white font-medium truncate text-sm">{track.title}</p>
                        <p className="text-xs text-gray-400 truncate">{track.singer || 'Unknown Artist'}</p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="text-white font-semibold text-sm">{(track.streams || 0).toLocaleString()}</p>
                        <p className="text-[10px] text-gray-400">streams</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Distribution Health — real counts se progress bars */}
        <Card className="bg-gray-900/50 border border-white/10">
          <CardHeader className="pb-2">
            <CardTitle className="text-white flex items-center gap-2 text-base">
              <BarChart3 className="w-5 h-5 text-blue-400" />
              Distribution Health
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {[
              { label: 'Live on Platforms', count: stats.liveTracks, color: 'from-green-500 to-emerald-400', text: 'text-green-400' },
              { label: 'Pending Review', count: stats.pendingTracks, color: 'from-yellow-500 to-amber-400', text: 'text-yellow-400' },
            ].map((row) => (
              <div key={row.label}>
                <div className="flex items-center justify-between mb-1.5">
                  <p className="text-sm text-gray-300">{row.label}</p>
                  <p className={`text-sm font-semibold ${row.text}`}>{row.count} / {stats.totalTracks}</p>
                </div>
                <div className="h-2.5 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r ${row.color} transition-all duration-700`}
                    style={{ width: `${Math.min(100, Math.round((row.count / Math.max(stats.totalTracks, 1)) * 100))}%` }}
                  />
                </div>
              </div>
            ))}
            <div className="flex items-center justify-between pt-1">
              <p className="text-sm text-gray-300">Signed Artists</p>
              <Badge className="bg-gradient-to-r from-purple-500 to-pink-500 text-white border-0">{stats.totalArtists} artists</Badge>
            </div>
          </CardContent>
        </Card>

        {/* ⏱️ Label Activity + Milestones — real data se */}
        <div className="grid lg:grid-cols-3 gap-4">
          <Card className="lg:col-span-2 bg-gray-900/50 border border-white/10">
            <CardHeader className="pb-2">
              <CardTitle className="text-white flex items-center gap-2 text-base">
                <Clock className="w-5 h-5 text-cyan-400" />
                Label Activity
                <Badge className="bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-[10px] ml-1">REAL DATA</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {(() => {
                const evs = [
                  ...tracks.map((t) => ({ kind: 'Release', icon: '🎵', title: t.title || 'Release', status: t.status, at: t._created_at || 0 })),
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
                      <p className="text-gray-400 text-sm">Pehla release upload karo — poori label activity yahan timeline me dikhegi</p>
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
                          <div className="flex-1 min-w-0 border-l-2 border-orange-500/30 pl-3 ml-1">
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
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-[#2a1065]/60 to-[#1b0b3b]/80 border border-purple-500/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-white flex items-center gap-2 text-base">
                <Trophy className="w-5 h-5 text-yellow-400" />
                Label Milestones
              </CardTitle>
            </CardHeader>
            <CardContent>
              {(() => {
                const streamMs = [5000, 25000, 100000, 500000, 1000000];
                const nextStreams = streamMs.find((m) => stats.totalStreams < m) ?? streamMs[streamMs.length - 1];
                const artMs = [3, 5, 10, 25, 50];
                const nextArt = artMs.find((m) => stats.totalArtists < m) ?? artMs[artMs.length - 1];
                const payoutOk = (wallet?.availablePaise ?? 0) >= 50000;
                const payoutPct = Math.min(100, Math.round(((wallet?.availablePaise ?? 0) / 50000) * 100));
                const rows = [
                  { label: 'Streams Milestone', now: stats.totalStreams, next: nextStreams, suffix: ' streams', color: 'from-blue-500 to-cyan-400', icon: <Play className="w-4 h-4 text-blue-300" /> },
                  { label: 'Artists Milestone', now: stats.totalArtists, next: nextArt, suffix: ' artists', color: 'from-orange-500 to-amber-400', icon: <Users className="w-4 h-4 text-orange-300" /> },
                ];
                return (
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
                );
              })()}
            </CardContent>
          </Card>
        </div>

        {/* 🧾 Invoices ab sirf Email/WhatsApp/Telegram par automatic jaati hain (dashboard card hata diya gaya) */}

        {/* Recent Releases */}
        <Card className="bg-gray-900/50 border border-white/10">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2 flex-wrap">
              <TrendingUp className="w-5 h-5 text-purple-400" />
              Recent Releases
              <span className="ml-auto flex items-center gap-2 flex-wrap" data-testid="label-release-filters">
                {(['all', 'live', 'pending', 'rejected'] as const).map((f) => (
                  <button
                    key={f}
                    onClick={() => setRelFilter(f)}
                    data-testid={`label-rel-filter-${f}`}
                    className={`px-3 py-1 rounded-full text-xs font-semibold border transition-all ${relFilter === f ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white border-transparent shadow-lg shadow-orange-900/40' : 'bg-white/5 text-gray-400 border-white/10 hover:text-white'}`}
                  >
                    {f === 'all' ? 'All' : f === 'live' ? 'Live' : f === 'pending' ? 'Pending' : 'Rejected'} ({relCounts[f] || 0})
                  </button>
                ))}
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {tracks.length === 0 ? (
              <div className="text-center py-8">
                <Music className="w-12 h-12 mx-auto mb-3 text-gray-600" />
                <p className="text-gray-400 mb-4">No releases yet</p>
                <Link to="/dashboard/upload">
                  <Button className="bg-gradient-to-r from-orange-500 to-amber-500">
                    <Plus className="w-4 h-4 mr-2" />
                    Upload Your First Track
                  </Button>
                </Link>
              </div>
            ) : filteredTracks.length === 0 ? (
              <p className="text-center text-gray-400 text-sm py-6">Is filter mein koi release nahi hai</p>
            ) : (
              <div className="space-y-3">
                {filteredTracks.map((track) => (
                  <div key={track._row_id} className="group flex items-center gap-4 p-3 rounded-xl bg-white/5 border border-white/5 hover:border-orange-400/40 hover:bg-white/10 transition-all">
                    <div className="relative w-14 h-14 rounded-lg overflow-hidden bg-orange-500/20 flex-shrink-0 ring-1 ring-white/10 group-hover:ring-2 group-hover:ring-orange-400/60 transition-all">
                      {track.cover_art ? (
                        <img src={track.cover_art + '?w=100'} alt={track.title} className="w-full h-full object-cover" />
                      ) : (
                        <Music className="w-6 h-6 text-orange-400 m-4" />
                      )}
                      {(track.status === 'live' || track.status === 'approved') && (
                        <span className="absolute bottom-0 right-0 bg-green-500 text-[8px] font-bold text-white px-1 rounded-tl-md">LIVE</span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-white font-medium truncate group-hover:text-orange-200 transition-colors">{track.title}</p>
                      <p className="text-sm text-gray-400 truncate">{track.singer || 'Unknown Artist'}</p>
                      <div className="mt-1 flex items-center gap-2 text-[11px] flex-wrap">
                        <span className="text-cyan-300 font-semibold">▶ {(track.streams || 0).toLocaleString('en-IN')} plays</span>
                        <span className="text-gray-600">·</span>
                        <span className="text-emerald-300 font-semibold">₹{(track.earnings || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}</span>
                      </div>
                      {statusOf(track) === 'rejected' && (
                        <div className="mt-1">
                          <p className="text-xs text-red-300"><b>Reason:</b> {track.rejection_reason || 'Admin ne reason nahi diya'}</p>
                          <button onClick={() => openEditTrack(track)} className="mt-1 text-[11px] font-bold text-orange-300 hover:text-orange-200 underline underline-offset-2">✏️ Edit & Resubmit karein</button>
                        </div>
                      )}
                    </div>
                    <div className="text-right flex-shrink-0">
                      <Badge className={
                        track.status === 'live' || track.status === 'approved' 
                          ? 'bg-green-500/20 text-green-400 border-green-500/30' 
                          : track.status === 'rejected'
                          ? 'bg-red-500/20 text-red-400 border-red-500/30'
                          : 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30'
                      }>
                        {track.status === 'live' || track.status === 'approved' ? (
                          <><CheckCircle className="w-3 h-3 mr-1" /> Live</>
                        ) : track.status === 'rejected' ? (
                          <><XCircle className="w-3 h-3 mr-1" /> Rejected</>
                        ) : (
                          <><Clock className="w-3 h-3 mr-1" /> Pending</>
                        )}
                      </Badge>
                      {track.status !== "rejected" && track.status !== "live" && !["takedown","taken_down","removed"].includes(String(track.status||"").toLowerCase()) && (
                        <button onClick={() => openEditTrack(track)} className="text-[11px] font-bold text-orange-300 hover:text-orange-200 underline underline-offset-2" data-testid={`label-row-edit-${track._row_id}`}>✏️ Edit Details</button>
                      )}
                    </div>
                  </div>
                ))}
                {tracks.length > 5 && (
                  <Link to="/dashboard/releases">
                    <Button variant="outline" className="w-full border-orange-500/30 text-orange-400">
                      View All {tracks.length} Releases
                    </Button>
                  </Link>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* 🏆 Artist Leaderboard — real streams se top artists */}
        {artists.length > 1 && (() => {
          const board = (artists as any[])
            .map((artist) => {
              const singer = String(artist.artist_name || '').toLowerCase();
              const own = (tracks as any[]).filter(
                (t) => String(t.singer || '').toLowerCase() === singer || String(t.primary_artist || '').toLowerCase() === singer
              );
              return {
                name: String(artist.artist_name || 'Artist'),
                img: artist.profile_image,
                streams: own.reduce((s: number, t: any) => s + (t.streams || 0), 0),
                trackCount: own.length,
              };
            })
            .sort((a, b) => b.streams - a.streams)
            .slice(0, 5);
          const medals = ['🥇', '🥈', '🥉', '4️⃣', '5️⃣'];
          const maxStreams = board[0]?.streams || 1;
          return (
            <Card className="bg-gradient-to-br from-[#2a1506] via-[#3b1d08] to-[#1f1005] border border-amber-500/30" data-testid="label-leaderboard">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-amber-400" /> Artist Leaderboard
                  <Badge className="bg-amber-500/20 text-amber-300 border-0 text-xs">🎧 Streams se rank</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3.5">
                {board.map((a, i) => (
                  <div key={a.name + '_' + i} className="flex items-center gap-3">
                    <span className="w-7 h-7 rounded-full bg-amber-500/15 flex items-center justify-center text-sm flex-shrink-0">{medals[i]}</span>
                    <div className="w-9 h-9 rounded-full overflow-hidden bg-amber-500/20 flex-shrink-0">
                      {a.img
                        ? <img src={a.img + '?w=80'} alt={a.name} className="w-full h-full object-cover" style={{ width: '36px' }} />
                        : <Users className="w-4 h-4 text-amber-300 m-2.5" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm text-white font-medium truncate">{a.name}</p>
                        <span className="text-xs text-cyan-300 flex-shrink-0">🎧 {a.streams.toLocaleString('en-IN')}</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-white/5 overflow-hidden mt-1">
                        <div className="h-full rounded-full bg-gradient-to-r from-amber-400 to-orange-500" style={{ width: Math.max(8, (a.streams / maxStreams) * 100) + '%' }} />
                      </div>
                    </div>
                    <span className="text-[10px] text-gray-500 flex-shrink-0 hidden sm:inline">{a.trackCount} tracks</span>
                  </div>
                ))}
                <p className="text-[11px] text-gray-500">Live + approved tracks ke real streams se banaya gaya hai — artists ko motivation ke liye dikhaiye! 🔥</p>
              </CardContent>
            </Card>
          );
        })()}

        {/* Artist Roster — real tracks/streams ke saath (v5) */}
        {artists.length > 0 && (
          <Card className="bg-gray-900/50 border border-white/10" data-testid="label-roster-card">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Users className="w-5 h-5 text-orange-400" />
                Artist Roster
                <Badge className="bg-green-500/20 text-green-400 border-0 text-xs">{artists.length} artists</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-3">
                {artists.slice(0, 8).map((artist) => {
                  const singer = String(artist.artist_name || '').toLowerCase();
                  const own = tracks.filter(
                    (t) => String(t.singer || '').toLowerCase() === singer || String((t as any).primary_artist || '').toLowerCase() === singer
                  );
                  const aStreams = own.reduce((sum, t) => sum + (t.streams || 0), 0);
                  const aLive = own.filter((t) => t.status === 'live' || t.status === 'approved').length;
                  return (
                    <Link key={artist._row_id} to="/dashboard/artist-management" className="flex items-center gap-3 p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-transparent hover:border-orange-400/30 transition group">
                      <div className="w-12 h-12 rounded-full overflow-hidden bg-orange-500/20 flex-shrink-0">
                        {artist.profile_image ? (
                          <img src={artist.profile_image + '?w=100'} alt={artist.artist_name} className="w-full h-full object-cover" style={{ width: '48px' }} />
                        ) : (
                          <Users className="w-5 h-5 text-orange-400 m-3.5" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-white font-medium truncate group-hover:text-orange-300 transition">{artist.artist_name}</p>
                        <p className="text-xs text-gray-400">{artist.genre || 'No genre'}</p>
                        <p className="text-[10px] text-gray-500 mt-0.5">🎵 {own.length} tracks · 🚀 {aLive} live · 🎧 {aStreams.toLocaleString('en-IN')}</p>
                      </div>
                      <span className="text-[10px] text-orange-300 opacity-0 group-hover:opacity-100 transition">→</span>
                    </Link>
                  );
                })}
              </div>
              <div className="mt-3">
                <Link to="/dashboard/artist-management" className="text-xs font-bold text-orange-300 hover:text-orange-200">
                  Poora roster dekhein (add / edit / delete) →
                </Link>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* 📢 Studio Updates — admin ke News Manager ki latest news */}
      {studioUpdates.length > 0 && (
        <Card className="bg-gray-900/50 border border-cyan-500/25 mt-4" data-testid="label-updates-card">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2 text-base">
              <span className="text-lg">📢</span> Studio Updates
              <Badge className="bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-[10px]">LATEST</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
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
          </CardContent>
        </Card>
      )}

      {/* Company News — Google se sirf Royal Banjara Studio ki real news */}
      <Card className="bg-gray-900/50 border border-amber-500/20" data-testid="label-company-news">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <FileText className="w-5 h-5 text-amber-400" />
            Company News — Google se
          </CardTitle>
        </CardHeader>
        <CardContent>
          {newsLoading ? (
            <p className="text-sm text-gray-400">Company news load ho rahi hai…</p>
          ) : companyNews.length === 0 ? (
            <p className="text-sm text-gray-400">Google par abhi Royal Banjara Studio ki koi news available nahi — jab company ki news aayegi, yahan seedha dikhegi.</p>
          ) : (
            <div className="space-y-2">
              {companyNews.slice(0, 5).map((n) => (
                <a
                  key={n.link}
                  href={n.link}
                  target="_blank"
                  rel="noreferrer"
                  className="block p-3 rounded-xl bg-white/5 border border-white/10 hover:border-amber-400/40 transition group"
                >
                  <p className="text-sm text-white font-medium group-hover:underline line-clamp-2">📰 {n.title}</p>
                  <p className="text-xs text-gray-500 mt-1">{(n as any).seed ? '✔ Google Verified · Company page' : `${n.source || 'Google News'} · Read full story →`}</p>
                </a>
              ))}
              <a
                href="https://www.google.com/search?q=%22Royal+Banjara+Studio+Music+Distribution+Company%22+news"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 mt-1 text-xs font-bold text-blue-300 hover:text-blue-200"
              >
                🔍 Google par saari company news dekho →
              </a>
            </div>
          )}
        </CardContent>
      </Card>

      {/* ✏️ Song FULL Edit dialog — kisi bhi song ka poora detail + cover art */}
      <SongEditDialog
        track={editTrack as unknown as SongEditTrack}
        open={!!editTrack}
        onClose={() => setEditTrack(null)}
        testPrefix="label-"
        onSaved={(id, patch) => {
          setTracks((prev) => prev.map((t) => (t._row_id === id ? ({ ...t, ...patch } as Track) : t)));
        }}
      />
    </DashboardLayout>
  );
};

export default LabelDashboard;
