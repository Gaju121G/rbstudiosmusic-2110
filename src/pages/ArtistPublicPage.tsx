import SmartLinkTool from "@/components/SmartLinkTool";
import { thumb } from '@/lib/imagekit';
// @ts-nocheck
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Instagram, Youtube, Facebook, Twitter, Music2, Loader2, MapPin, BadgeCheck, Play, TrendingUp } from 'lucide-react';
import functions from '@/lib/shared/kliv-functions.js';

const PLATFORM_META = {
  instagram: { label: 'Instagram', icon: Instagram, color: 'from-pink-500 to-purple-600' },
  youtube: { label: 'YouTube', icon: Youtube, color: 'from-red-500 to-red-700' },
  facebook: { label: 'Facebook', icon: Facebook, color: 'from-blue-500 to-blue-700' },
  twitter: { label: 'X (Twitter)', icon: Twitter, color: 'from-slate-500 to-gray-700' },
  spotify: { label: 'Spotify', icon: Music2, color: 'from-green-500 to-emerald-600' },
  jiosaavn: { label: 'JioSaavn', icon: Music2, color: 'from-emerald-500 to-teal-600' },
};

/**
 * PUBLIC ARTIST PROFILE — /artist/:userId. Ye page Marketing Hub ka
 * "Profile Link" hai: artist intro + saare linked social accounts + live songs.
 * Bina login bhi koi dekh sakta hai (share karne ke liye).
 */
const ArtistPublicPage = () => {
  const { userId } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await functions.post('artist-public-profile', { userId });
        if (res?.ok) setData(res);
        else setError(res?.error || 'Profile load nahi hui.');
      } catch (e) {
        setError(String((e as Error)?.message || e));
      } finally {
        setLoading(false);
      }
    })();
  }, [userId]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-[#0c0620] to-[#150b2e]">
        <Loader2 className="w-8 h-8 text-purple-400 animate-spin" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-[#0c0620] to-[#150b2e] p-4">
        <div className="text-center">
          <p className="text-lg font-bold text-white">Profile nahi mili 😕</p>
          <p className="text-sm text-gray-400 mt-2">{error}</p>
          <Link to="/" className="inline-block mt-5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white text-sm font-bold">
            Home Par Jao
          </Link>
        </div>
      </div>
    );
  }

  const { profile, links, songs } = data;
  const isLabel = profile.accountType === 'label';
  const totalStreams = songs.reduce((s, x) => s + (x.streams || 0), 0);

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0c0620] via-[#12082b] to-[#150b2e] pb-14">
      {/* hero */}
      <div className={`relative overflow-hidden ${isLabel ? 'bg-gradient-to-br from-pink-900/60 via-purple-900/50 to-[#12082b]' : 'bg-gradient-to-br from-purple-900/60 via-indigo-900/50 to-[#12082b]'}`}>
        <div className="absolute -top-24 right-0 w-96 h-96 bg-pink-500/15 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-1/4 w-72 h-72 bg-purple-500/15 rounded-full blur-3xl" />
        <div className="relative max-w-4xl mx-auto px-5 pt-8 pb-10 text-center">
          <Link to="/" className="inline-flex items-center gap-2 mb-6">
            <img src="/content/brand/rb-logo.png" alt="RB Studios" className="w-9 h-9 object-contain" />
            <span className="font-display font-bold bg-gradient-to-r from-purple-200 via-pink-200 to-orange-200 bg-clip-text text-transparent text-sm">Royal Banjara Studio</span>
          </Link>

          <div className={`relative mx-auto w-28 h-28 rounded-3xl ${isLabel ? 'bg-gradient-to-br from-pink-500 to-orange-500' : 'bg-gradient-to-br from-purple-500 to-pink-500'} flex items-center justify-center text-5xl font-black text-white shadow-2xl`} data-testid="artist-page-avatar">
            {(profile.name || 'A').charAt(0).toUpperCase()}
          </div>
          {profile.verified && (
            <span className="inline-flex items-center gap-1 mt-3 px-3 py-1 rounded-full text-xs font-bold bg-blue-500/15 border border-blue-400/40 text-blue-300" data-testid="artist-page-verified">
              <BadgeCheck className="w-3.5 h-3.5" /> Email Verified Artist
            </span>
          )}
          <h1 className="mt-4 text-3xl sm:text-4xl font-black text-white" data-testid="artist-page-name">{profile.name}</h1>
          {profile.labelName && <p className="text-sm text-gray-300 mt-1 flex items-center justify-center gap-1"><MapPin className="w-3.5 h-3.5" /> {profile.labelName}</p>}
          <div className="mt-3 flex items-center justify-center gap-3 flex-wrap">
            <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-purple-500/20 border border-purple-400/40 text-purple-200">
              {isLabel ? '🏢 Record Label' : '🎤 Music Artist'}
            </span>
            <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-white/10 border border-white/15 text-gray-200">
              Royal Banjara Studio
            </span>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-5 space-y-7 -mt-5">
        {/* stats */}
        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-2xl bg-white/5 border border-white/10 p-4 text-center">
            <Play className="w-5 h-5 text-purple-400 mx-auto mb-1.5" />
            <p className="text-xl font-black text-white">{songs.length}</p>
            <p className="text-[10px] text-gray-400 uppercase tracking-wider">Live Songs</p>
          </div>
          <div className="rounded-2xl bg-white/5 border border-white/10 p-4 text-center">
            <TrendingUp className="w-5 h-5 text-green-400 mx-auto mb-1.5" />
            <p className="text-xl font-black text-white">{totalStreams.toLocaleString('en-IN')}</p>
            <p className="text-[10px] text-gray-400 uppercase tracking-wider">Streams</p>
          </div>
          <div className="rounded-2xl bg-white/5 border border-white/10 p-4 text-center">
            <Instagram className="w-5 h-5 text-pink-400 mx-auto mb-1.5" />
            <p className="text-xl font-black text-white">{links.length}</p>
            <p className="text-[10px] text-gray-400 uppercase tracking-wider">Social Links</p>
          </div>
        </div>

        {/* social links */}
        {links.length > 0 && (
          <div>
            <h2 className="text-sm font-bold text-white mb-3">🔗 Follow {profile.name}</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3" data-testid="artist-page-links">
              {links.map((l) => {
                const meta = PLATFORM_META[l.platform] || { label: l.platform, icon: Music2, color: 'from-purple-500 to-pink-500' };
                const Icon = meta.icon;
                return (
                  <a key={l.platform} href={l.url} target="_blank" rel="noopener noreferrer"
                    className="group flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/5 p-3.5 hover:border-white/30 hover:scale-[1.02] transition-all">
                    <div className={`w-9 h-9 rounded-lg bg-gradient-to-br ${meta.color} flex items-center justify-center shrink-0`}>
                      <Icon className="w-4 h-4 text-white" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-white">{meta.label}</p>
                      <p className="text-[10px] text-gray-400 truncate">Follow karo →</p>
                    </div>
                  </a>
                );
              })}
            </div>
          </div>
        )}

        {/* songs */}
        <div>
          <h2 className="text-sm font-bold text-white mb-3">🎵 {profile.name} ke Songs</h2>
          {songs.length === 0 ? (
            <div className="rounded-2xl bg-white/5 border border-white/10 p-8 text-center">
              <Music2 className="w-10 h-10 text-gray-600 mx-auto mb-2" />
              <p className="text-sm text-gray-400">Abhi koi song live nahi — jald hi aa rahe hain! 🔥</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-3" data-testid="artist-page-songs">
              {songs.map((s, i) => (
                <div key={i} className="flex items-center gap-3 rounded-2xl bg-white/5 border border-white/10 p-3">
                  {s.cover ? (
                    <img src={thumb(s.cover, 200)} alt={s.title} className="w-14 h-14 rounded-xl object-cover shrink-0" />
                  ) : (
                    <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-purple-600/50 to-pink-600/50 flex items-center justify-center shrink-0">
                      <Music2 className="w-5 h-5 text-white/70" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-white truncate">{s.title}</p>
                    <p className="text-[11px] text-gray-400 truncate">{s.singer || profile.name}</p>
                    {(s.streams || 0) > 0 && <p className="text-[10px] text-green-400 mt-0.5">{Number(s.streams).toLocaleString('en-IN')} streams</p>}
                  </div>
                  {s.songLink && (
                    <a href={s.songLink} target="_blank" rel="noopener noreferrer"
                      className="shrink-0 px-3 py-1.5 rounded-lg text-[11px] font-bold bg-gradient-to-r from-purple-600 to-pink-600 text-white">
                      Suno ▶
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <SmartLinkTool initialQuery={profile.name} title={`${profile.name} ke gaane — Smart Link`} />

        {/* footer CTA */}
        <div className="rounded-2xl bg-gradient-to-r from-purple-900/50 to-pink-900/40 border border-purple-500/25 p-6 text-center">
          <p className="text-sm text-gray-300">Aap bhi apna music 150+ platforms par distribute karna chahte hain?</p>
          <Link to="/register" className="inline-block mt-3 px-6 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white text-sm font-bold hover:scale-105 transition">
            Free Join Karo 🎤
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ArtistPublicPage;
