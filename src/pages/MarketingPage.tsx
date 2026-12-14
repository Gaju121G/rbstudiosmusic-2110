// @ts-nocheck
import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Link } from 'react-router-dom';
import { Megaphone, Instagram, Youtube, Globe, Music, Sparkles, Zap, Target, BarChart3, Play, Star, Mic2, Bot, Link2 as LinkIcon, ExternalLink } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import db from '@/lib/shared/kliv-database.js';
import auth from '@/lib/shared/kliv-auth.js';

interface Track {
  _row_id: number;
  title: string;
  status: string;
  streams?: number;
}

const MarketingPage = () => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ totalTracks: 0, totalStreams: 0, liveTracks: 0, monthlyListeners: 0 });
  const [profileLink, setProfileLink] = useState<{ active: boolean; url: string; linked: number }>({ active: false, url: '', linked: 0 });
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const user = await auth.getUser();
        if (!user) return;
        const uid = user.userUuid || user.uuid;
        const tracks = (await db.query<Track>('tracks', { _created_by: `eq.${uid}` })) || [];
        const socials = (await db.query('social_links', { user_id: `eq.${uid}` })) || [];
        const linked = socials.filter((r) => r.url && String(r.url).trim()).length;
        setProfileLink({
          active: linked > 0,
          url: `${window.location.origin}/artist/${uid}`,
          linked,
        });
        const totalStreams = tracks.reduce((s, t) => s + (t.streams || 0), 0);
        setStats({
          totalTracks: tracks.length,
          totalStreams,
          liveTracks: tracks.filter((t) => t.status === 'live' || t.status === 'approved').length,
          monthlyListeners: Math.floor(totalStreams * 0.4),
        });
      } catch (e) {
        console.error('Error loading marketing stats:', e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  // Sirf working pages ke links
  const tools = [
    { icon: Instagram, title: 'Social Media', desc: 'Accounts link karo — Profile Link activate hota hai', color: 'from-pink-500 to-purple-500', link: '/dashboard/social-media' },
    { icon: Youtube, title: 'Video Distribution', desc: 'Music videos YouTube par distribute karein', color: 'from-red-500 to-red-600', link: '/dashboard/video-distribution' },
    { icon: Globe, title: 'Smart Links', desc: 'Saare platforms ka ek link', color: 'from-blue-500 to-cyan-500', link: '/dashboard/song-links' },
    { icon: BarChart3, title: 'Analytics', desc: 'Kaunsa track kahan chal raha hai dekhein', color: 'from-emerald-500 to-green-600', link: '/dashboard/analytics' },
    { icon: Star, title: 'Upload Guidelines', desc: 'Release ko reject hone se bachaayein', color: 'from-yellow-500 to-amber-500', link: '/dashboard/song-uploading-guidelines' },
    { icon: Bot, title: 'AI Tools', desc: 'AI se apni music check aur improve karein', color: 'from-violet-500 to-purple-500', link: '/dashboard/ai-tools' },
  ];

  const tips = [
    { title: 'Social media par consistent post karein', desc: 'Hafte mein 3-4 baar music snippets ke saath' },
    { title: 'Fans se engage karein', desc: 'Comments ka jawab dein, live sessions karein, behind-the-scenes share karein' },
    { title: ' Dusre artists ke saath collaborate karein', desc: 'Cross-promote karke naye audience tak pahunchein' },
    { title: 'Hashtags smartly use karein', desc: '#NewMusic #IndianMusic #Banjara #RoyalBanjaraStudio' },
    { title: 'Playlists mein submit karein', desc: 'Spotify & JioSaavn editorial playlists par apna music pitch karein' },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="rounded-2xl bg-gradient-to-r from-orange-900/40 via-red-900/30 to-pink-900/40 border border-orange-500/20 p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 rounded-xl bg-orange-500/20 flex items-center justify-center">
              <Megaphone className="w-6 h-6 text-orange-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">Marketing Hub</h1>
              <p className="text-gray-400">Promote your music and grow your audience</p>
            </div>
            <Badge className="ml-auto bg-gradient-to-r from-orange-500 to-red-500 text-white border-0">PRO</Badge>
          </div>
        </div>

        {/* MY PROFILE LINK — social accounts link karte hi activate */}
        <div
          data-testid="marketing-profile-card"
          className={`rounded-2xl border p-5 ${profileLink.active ? 'bg-gradient-to-r from-emerald-900/40 to-green-900/30 border-green-500/30' : 'bg-gray-900/50 border-white/10'}`}
        >
          <div className="flex flex-col md:flex-row md:items-center gap-4">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${profileLink.active ? 'bg-green-500/20 border border-green-500/40' : 'bg-white/5 border border-white/10'}`}>
              {profileLink.active ? <Link2 className="w-6 h-6 text-green-400" /> : <LinkIcon className="w-6 h-6 text-gray-400" />}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base font-bold text-white">My Profile Link</h2>
                {profileLink.active ? (
                  <Badge className="bg-green-500/20 text-green-300 border-green-500/40 text-[10px] animate-pulse">ACTIVATED</Badge>
                ) : (
                  <Badge className="bg-amber-500/20 text-amber-300 border-amber-500/40 text-[10px]">INACTIVE</Badge>
                )}
              </div>
              {profileLink.active ? (
                <>
                  <p className="text-xs text-gray-400 mt-1">Aapka public profile — bio me lagao, fans ko bhejo ({profileLink.linked} accounts linked)</p>
                  <div className="mt-2.5 flex items-center gap-2 bg-black/40 border border-white/10 rounded-xl px-3 py-2">
                    <span className="text-xs text-gray-200 font-mono truncate flex-1">{profileLink.url}</span>
                    <button
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(profileLink.url);
                          setCopied(true);
                          setTimeout(() => setCopied(false), 2000);
                        } catch { /* ignore */ }
                      }}
                      data-testid="marketing-profile-copy"
                      className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-bold"
                    >
                      {copied ? '✓ Copied' : 'Copy'}
                    </button>
                  </div>
                </>
              ) : (
                <p className="text-xs text-gray-400 mt-1">
                  Pehle apne social accounts link karo — phir ye link khud ACTIVATE ho jayega.
                </p>
              )}
            </div>
            {profileLink.active ? (
              <a href={profileLink.url} target="_blank" rel="noopener noreferrer" className="shrink-0" data-testid="marketing-profile-open">
                <span className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-green-600 to-emerald-600 text-white text-sm font-bold hover:from-green-700 hover:to-emerald-700">
                  <ExternalLink className="w-4 h-4" /> Page Kholo
                </span>
              </a>
            ) : (
              <Link to="/dashboard/social-media" className="shrink-0" data-testid="marketing-profile-activate">
                <span className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-pink-600 to-purple-600 text-white text-sm font-bold hover:from-pink-700 hover:to-purple-700">
                  <Instagram className="w-4 h-4" /> Accounts Link Karo
                </span>
              </Link>
            )}
          </div>
        </div>

        {/* Real Stats — aapke actual tracks se */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { icon: Music, label: 'Your Releases', value: loading ? '…' : stats.totalTracks.toLocaleString(), color: 'text-purple-400', bg: 'bg-purple-500/10' },
            { icon: BarChart3, label: 'Total Streams', value: loading ? '…' : stats.totalStreams.toLocaleString(), color: 'text-green-400', bg: 'bg-green-500/10' },
            { icon: Play, label: 'Live Tracks', value: loading ? '…' : stats.liveTracks.toLocaleString(), color: 'text-blue-400', bg: 'bg-blue-500/10' },
            { icon: Target, label: 'Est. Listeners', value: loading ? '…' : stats.monthlyListeners.toLocaleString(), color: 'text-pink-400', bg: 'bg-pink-500/10' },
          ].map((stat) => (
            <div key={stat.label} className={`rounded-xl ${stat.bg} border border-white/10 p-4 text-center`}>
              <stat.icon className={`w-6 h-6 ${stat.color} mx-auto mb-2`} />
              <p className="text-2xl font-bold text-white">{stat.value}</p>
              <p className="text-xs text-gray-400">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Marketing Tools */}
        <div className="rounded-2xl bg-gray-900/50 border border-white/10 p-6">
          <div className="flex items-center gap-2 mb-4">
            <Zap className="w-5 h-5 text-yellow-400" />
            <h2 className="text-lg font-bold text-white">Marketing Tools</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {tools.map((tool) => (
              <Link key={tool.title} to={tool.link} className="group">
                <div className="p-4 rounded-xl bg-white/5 border border-white/10 hover:border-white/30 transition-all duration-300 hover:scale-[1.02]">
                  <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${tool.color} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
                    <tool.icon className="w-5 h-5 text-white" />
                  </div>
                  <p className="text-sm font-medium text-white">{tool.title}</p>
                  <p className="text-xs text-gray-400 mt-1">{tool.desc}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Marketing Tips */}
        <div className="rounded-2xl bg-gradient-to-br from-purple-900/30 to-indigo-900/30 border border-purple-500/20 p-6">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="w-5 h-5 text-purple-400" />
            <h2 className="text-lg font-bold text-white">Marketing Tips</h2>
          </div>
          <div className="space-y-3">
            {tips.map((tip, i) => (
              <div key={i} className="flex items-start gap-3 p-3 rounded-lg bg-white/5">
                <div className="w-6 h-6 rounded-full bg-purple-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-xs text-purple-400 font-bold">{i + 1}</span>
                </div>
                <div>
                  <p className="text-sm font-medium text-white">{tip.title}</p>
                  <p className="text-xs text-gray-400">{tip.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default MarketingPage;
