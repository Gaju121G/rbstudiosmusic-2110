import { Link } from 'react-router-dom';
import { useState } from 'react';
import { Sparkles, Upload, BarChart3, Wallet, Link2, QrCode, Share2, Award, Tv, Video, Megaphone, Users, CalendarDays, Music4, FileText, Shield, Crown, Globe, Headphones, ArrowUpRight, CheckCircle2, ShieldCheck, Trophy as TrophyIcon, Calendar as CalendarIcon, Play as PlayIcon, Banknote as BanknoteIcon } from 'lucide-react';

interface ToolItem {
  to: string;
  label: string;
  desc: string;
  icon: React.ReactNode;
  grad: string;
  badge?: string;
}

const toolsArtist: ToolItem[] = [
  { to: '/dashboard/upload', label: 'Upload Song', desc: 'Naya release studio ko bhejein', icon: <Upload className="w-5 h-5" />, grad: 'from-fuchsia-500 to-purple-600' },
  { to: '/dashboard/analytics', label: 'Analytics Pro', desc: 'Streams aur earnings ka poora breakdown', icon: <BarChart3 className="w-5 h-5" />, grad: 'from-blue-500 to-cyan-500' },
  { to: '/dashboard/royalties', label: 'Royalties & Payout', desc: 'Balance, withdraw aur history', icon: <Wallet className="w-5 h-5" />, grad: 'from-emerald-500 to-teal-500' },
  { to: '/dashboard/song-links', label: 'Smart Links', desc: 'Odesli se ek link, sab platforms', icon: <Link2 className="w-5 h-5" />, grad: 'from-pink-500 to-rose-500', badge: 'ODESLI' },
  { to: '/dashboard/releases-pro', label: 'Releases Pro', desc: 'Sab releases ek jagah manage karein', icon: <Music4 className="w-5 h-5" />, grad: 'from-fuchsia-500 to-purple-600' },
  { to: '/dashboard/withdrawals-page', label: 'Withdrawals', desc: 'Paise nikaalne ki poori history', icon: <Wallet className="w-5 h-5" />, grad: 'from-lime-500 to-emerald-600' },
  { to: '/dashboard/achievements-page', label: 'Achievements', desc: 'Badges aur trophies jeetate hain', icon: <TrophyIcon className="w-5 h-5" />, grad: 'from-yellow-400 to-orange-500' },
  { to: '/dashboard/music-events', label: 'Music Events', desc: 'Live events aur dates', icon: <CalendarIcon className="w-5 h-5" />, grad: 'from-indigo-500 to-purple-500' },
  { to: '/dashboard/certificate', label: 'Certificates', desc: 'Streaming certificates download karein', icon: <Award className="w-5 h-5" />, grad: 'from-yellow-500 to-amber-500' },
  { to: '/dashboard/vevo-distribution', label: 'VEVO Channel', desc: 'Apna official artist channel', icon: <Tv className="w-5 h-5" />, grad: 'from-red-500 to-pink-500' },
  { to: '/dashboard/video-distribution', label: 'Video Distribution', desc: 'Music videos har platform par', icon: <Video className="w-5 h-5" />, grad: 'from-violet-500 to-indigo-500' },
  { to: '/dashboard/marketing-hub', label: 'Marketing Hub', desc: 'Promo tools aur social links', icon: <Megaphone className="w-5 h-5" />, grad: 'from-orange-500 to-red-500' },
  { to: '/dashboard/fan-zone', label: 'Fan Zone', desc: 'Fans se seedha judiyé', icon: <Users className="w-5 h-5" />, grad: 'from-pink-500 to-fuchsia-500' },
  { to: '/dashboard/streaming-data', label: 'Streaming Data', desc: 'Platform-wise daily plays', icon: <Headphones className="w-5 h-5" />, grad: 'from-cyan-500 to-blue-500' },
  { to: '/dashboard/copyright', label: 'Copyright Care', desc: 'Apne kaam ki suraksha', icon: <Shield className="w-5 h-5" />, grad: 'from-slate-500 to-gray-600' },
  { to: '/dashboard/ai-song-check', label: 'AI Song Check', desc: 'AI-generated content detect karein', icon: <ShieldCheck className="w-5 h-5" />, grad: 'from-rose-500 to-red-600', badge: 'NEW' },
  { to: '/dashboard/songlinks', label: 'Odesli Studio', desc: 'Short links, QR aur share tools', icon: <Globe className="w-5 h-5" />, grad: 'from-cyan-500 to-teal-500', badge: 'NEW' },
  { to: '/dashboard/social-media', label: 'Social Media', desc: 'Sab social profiles ek jagah', icon: <Globe className="w-5 h-5" />, grad: 'from-sky-500 to-blue-600' },
];

const toolsLabel: ToolItem[] = [
  { to: '/dashboard/upload', label: 'Upload Song', desc: 'Label ke naye release', icon: <Upload className="w-5 h-5" />, grad: 'from-orange-500 to-amber-500' },
  { to: '/dashboard/artist-management', label: 'Artist Management', desc: 'Roster aur artists ka record', icon: <Users className="w-5 h-5" />, grad: 'from-purple-500 to-pink-500' },
  { to: '/dashboard/analytics', label: 'Analytics Pro', desc: 'Label-wide performance', icon: <BarChart3 className="w-5 h-5" />, grad: 'from-blue-500 to-cyan-500' },
  { to: '/dashboard/royalties', label: 'Royalties & Payout', desc: 'Label revenue aur payouts', icon: <Wallet className="w-5 h-5" />, grad: 'from-emerald-500 to-teal-500' },
  { to: '/dashboard/song-links', label: 'Smart Links', desc: 'Odesli se ek link, sab platforms', icon: <Link2 className="w-5 h-5" />, grad: 'from-pink-500 to-rose-500', badge: 'ODESLI' },
  { to: '/dashboard/releases-pro', label: 'Releases Pro', desc: 'Sab releases ek jagah manage karein', icon: <Music4 className="w-5 h-5" />, grad: 'from-fuchsia-500 to-purple-600' },
  { to: '/dashboard/vevo-distribution', label: 'VEVO Channels', desc: 'Artists ke VEVO channels', icon: <Tv className="w-5 h-5" />, grad: 'from-red-500 to-pink-500' },
  { to: '/dashboard/film-distribution', label: 'Film Distribution', desc: 'Movies aur OTT ke liye music', icon: <Globe className="w-5 h-5" />, grad: 'from-indigo-500 to-blue-600' },
  { to: '/dashboard/contracts', label: 'Contracts', desc: 'Agreements sign aur dekhein', icon: <FileText className="w-5 h-5" />, grad: 'from-slate-500 to-gray-600' },
  { to: '/dashboard/marketing-hub', label: 'Marketing Hub', desc: 'Label promos ek jagah', icon: <Megaphone className="w-5 h-5" />, grad: 'from-orange-500 to-red-500' },
  { to: '/dashboard/label-form', label: 'Label Profile', desc: 'Label ki details update karein', icon: <Crown className="w-5 h-5" />, grad: 'from-yellow-500 to-amber-600' },
  { to: '/dashboard/kyc', label: 'KYC & Verification', desc: 'Label verify karwayein', icon: <Shield className="w-5 h-5" />, grad: 'from-teal-500 to-emerald-600' },
  { to: '/dashboard/ai-song-check', label: 'AI Song Check', desc: 'AI content detection', icon: <ShieldCheck className="w-5 h-5" />, grad: 'from-rose-500 to-red-600', badge: 'NEW' },
  { to: '/dashboard/songlinks', label: 'Odesli Studio', desc: 'Short links, QR aur share', icon: <Globe className="w-5 h-5" />, grad: 'from-cyan-500 to-teal-500', badge: 'NEW' },
  { to: '/dashboard/webseries-distribution', label: 'Web Series', desc: 'Web series episodes distribute karein', icon: <PlayIcon className="w-5 h-5" />, grad: 'from-rose-500 to-pink-600' },
  { to: '/dashboard/song-live-dsps', label: 'Song Live DSPs', desc: 'Kaunsa gaana kahan live hai', icon: <Headphones className="w-5 h-5" />, grad: 'from-blue-500 to-indigo-600' },
  { to: '/dashboard/payments', label: 'All-in-One Payments', desc: 'Payments ek hi jagah', icon: <Wallet className="w-5 h-5" />, grad: 'from-lime-500 to-emerald-600' },
  { to: '/dashboard/withdrawals-page', label: 'Withdrawals', desc: 'Payout history aur status', icon: <BanknoteIcon className="w-5 h-5" />, grad: 'from-teal-500 to-cyan-600' },
  { to: '/dashboard/social-media', label: 'Social Media', desc: 'Sab social profiles ek jagah', icon: <Globe className="w-5 h-5" />, grad: 'from-sky-500 to-blue-600' },
];

const PremiumToolsHub = ({ variant }: { variant: 'artist' | 'label' }) => {
  const [showAll, setShowAll] = useState(false);
  const all = variant === 'artist' ? toolsArtist : toolsLabel;
  const shown = showAll ? all : all.slice(0, 8);
  return (
    <div className="rb-conic-border rb-anim-bg relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#160a33] via-[#241048] to-[#35125e] p-6 shadow-[0_30px_80px_-20px_rgba(88,28,135,.8)]" data-testid={`tools-hub-${variant}`}>
      <div className="rb-float absolute -top-16 -right-16 w-56 h-56 bg-fuchsia-500/20 rounded-full blur-3xl pointer-events-none" />
      <div className="rb-float2 absolute -bottom-20 -left-10 w-44 h-44 bg-amber-400/15 rounded-full blur-3xl pointer-events-none" />
      <div className="rb-sparkle absolute top-4 right-24 w-1.5 h-1.5 bg-amber-300 rounded-full pointer-events-none" aria-hidden />
      <div className="rb-sparkle absolute bottom-6 left-24 w-1 h-1 bg-pink-300 rounded-full pointer-events-none" aria-hidden style={{ animationDelay: '1s' }} />
      <div className="flex items-center justify-between mb-5 relative">
        <div className="flex items-center gap-3">
          <div className="rb-float w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-400 via-pink-500 to-purple-600 flex items-center justify-center shadow-[0_10px_26px_-4px_rgba(236,72,153,.7),inset_0_1px_1px_rgba(255,255,255,.5)] ring-2 ring-white/40">
            <Sparkles className="w-6 h-6 text-white drop-shadow" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              {variant === 'artist' ? 'Artist Tools Hub' : 'Label Tools Hub'}
              <span className="text-[9px] font-extrabold tracking-widest bg-gradient-to-r from-amber-300 to-pink-400 text-purple-950 px-2 py-0.5 rounded-full">PREMIUM</span>
            </h3>
            <p className="text-xs text-gray-400">Sab features ek nazar mein — ek click mein khulein</p>
          </div>
        </div>
        {all.length > 8 && (
          <button onClick={() => setShowAll(!showAll)} className="text-xs font-semibold text-purple-300 hover:text-white bg-white/5 hover:bg-white/10 border border-purple-500/30 rounded-full px-3 py-1.5 transition">
            {showAll ? 'Kam dikhayein' : `+${all.length - 8} aur`}
          </button>
        )}
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 relative">
        {shown.map((t) => (
          <Link key={t.to + t.label} to={t.to}
            className="rb-tool3d rb-tool group relative overflow-hidden rounded-2xl bg-gradient-to-b from-white/[0.10] to-white/[0.03] border border-white/15 hover:border-white/30 p-4">
            <span className="rb-shine pointer-events-none absolute inset-0 rounded-2xl" aria-hidden />
            <span className={`rb-glow pointer-events-none absolute -inset-px rounded-2xl bg-gradient-to-br ${t.grad} opacity-0 group-hover:opacity-100 transition-opacity duration-300 -z-10`} aria-hidden />
            <div className={`rb-icon3d2 w-11 h-11 rounded-xl bg-gradient-to-br ${t.grad} flex items-center justify-center text-white shadow-[0_8px_20px_-4px_rgba(0,0,0,.6),inset_0_1px_1px_rgba(255,255,255,.5)] ring-1 ring-white/25 mb-3`}>
              {t.icon}
            </div>
            <span className="rb-topline pointer-events-none absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-white/60 to-transparent" aria-hidden />
            <div className="flex items-center gap-1.5 flex-wrap">
              <p className="rb-deep text-sm font-bold text-white truncate bg-gradient-to-r from-white via-amber-100 to-purple-200 bg-clip-text" style={{ WebkitTextFillColor: 'transparent' }}>{t.label}</p>
              {t.badge && <span className="text-[8px] font-extrabold tracking-widest bg-pink-500/20 text-pink-300 border border-pink-400/40 px-1.5 py-0.5 rounded-full">{t.badge}</span>}
            </div>
            <p className="text-[11px] text-gray-400 mt-0.5 line-clamp-2 group-hover:text-gray-300 transition">{t.desc}</p>
            <ArrowUpRight className="w-3.5 h-3.5 text-amber-300 absolute top-3 right-3 opacity-0 -translate-x-1 translate-y-1 group-hover:opacity-100 group-hover:translate-x-0 group-hover:translate-y-0 transition-all duration-300" />
          </Link>
        ))}
      </div>
    </div>
  );
};

export default PremiumToolsHub;

// ——— chhote premium extras jo dono dashboards par dikhte hain ———
export const PremiumBadgesStrip = () => (
  <div className="rb-conic-border rb-anim-bg flex flex-wrap items-center gap-2 rounded-2xl bg-gradient-to-r from-white/[0.05] via-white/[0.08] to-white/[0.03] px-4 py-3 relative overflow-hidden shadow-[0_14px_40px_-14px_rgba(88,28,135,.6)]">
    <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-400/60 to-transparent" aria-hidden />
    <span className="text-[10px] uppercase tracking-widest text-gray-500 mr-1">Powered by</span>
    {[
      { icon: <Link2 className="w-3.5 h-3.5 text-pink-400" />, t: 'Odesli Smart Links' },
      { icon: <QrCode className="w-3.5 h-3.5 text-purple-400" />, t: 'QR & Share' },
      { icon: <Share2 className="w-3.5 h-3.5 text-cyan-400" />, t: 'Social Share' },
      { icon: <CalendarDays className="w-3.5 h-3.5 text-amber-400" />, t: 'Release Planner' },
      { icon: <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />, t: 'Verified Payouts' },
    ].map((b) => (
      <span key={b.t} className="rb-float2 inline-flex items-center gap-1.5 text-[11px] text-gray-200 bg-white/[0.07] border border-white/15 rounded-full px-2.5 py-1 shadow-[0_4px_12px_-4px_rgba(0,0,0,.5)]">
        {b.icon}{b.t}
      </span>
    ))}
  </div>
);
