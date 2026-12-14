// @ts-nocheck
import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Link } from 'react-router-dom';
import { Heart, Users, Play, Star, TrendingUp, Music, Share2, Crown, Sparkles, Eye, Megaphone } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import db from '@/lib/shared/kliv-database.js';
import auth from '@/lib/shared/kliv-auth.js';

interface Track {
  _row_id: number;
  title: string;
  status: string;
  streams?: number;
  cover_art?: string;
  singer?: string;
}

const FanZone = () => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ totalStreams: 0, monthlyListeners: 0, totalTracks: 0, liveTracks: 0 });
  const [topTracks, setTopTracks] = useState<Track[]>([]);

  useEffect(() => {
    const load = async () => {
      try {
        const user = await auth.getUser();
        if (!user) return;
        const uid = user.userUuid || user.uuid;
        const tracks = (await db.query<Track>('tracks', { _created_by: `eq.${uid}` })) || [];
        const totalStreams = tracks.reduce((s, t) => s + (t.streams || 0), 0);
        setStats({
          totalStreams,
          monthlyListeners: Math.floor(totalStreams * 0.4),
          totalTracks: tracks.length,
          liveTracks: tracks.filter((t) => t.status === 'live' || t.status === 'approved').length,
        });
        setTopTracks(
          [...tracks].sort((a, b) => (b.streams || 0) - (a.streams || 0)).slice(0, 5),
        );
      } catch (e) {
        console.error('Error loading fan zone data:', e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="rounded-2xl bg-gradient-to-r from-red-900/40 via-pink-900/30 to-purple-900/40 border border-pink-500/20 p-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-pink-500/20 flex items-center justify-center">
              <Heart className="w-6 h-6 text-pink-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">Fan Zone</h1>
              <p className="text-gray-400">Aapki audience ka asli data — jo aapka music sun rahi hai</p>
            </div>
          </div>
        </div>

        {/* Real Audience Stats — actual streams se */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { icon: Play, label: 'Total Streams', value: loading ? '…' : stats.totalStreams.toLocaleString(), color: 'text-green-400' },
            { icon: Users, label: 'Est. Listeners', value: loading ? '…' : stats.monthlyListeners.toLocaleString(), color: 'text-blue-400' },
            { icon: Music, label: 'Your Releases', value: loading ? '…' : stats.totalTracks.toLocaleString(), color: 'text-purple-400' },
            { icon: Star, label: 'Live Tracks', value: loading ? '…' : stats.liveTracks.toLocaleString(), color: 'text-pink-400' },
          ].map((stat) => (
            <div key={stat.label} className="rounded-xl bg-white/5 border border-white/10 p-4 hover:bg-white/10 transition-colors">
              <stat.icon className={`w-6 h-6 ${stat.color} mb-2`} />
              <p className="text-2xl font-bold text-white">{stat.value}</p>
              <p className="text-xs text-gray-400">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Top Performing Tracks — real streams ranking */}
        <div className="rounded-2xl bg-gray-900/50 border border-white/10 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-blue-400" />
              <h2 className="text-lg font-bold text-white">Fans Ke Favourite Tracks</h2>
            </div>
            <Badge className="bg-green-500/20 text-green-400 border-green-500/30">REAL DATA</Badge>
          </div>
          {loading ? (
            <p className="text-gray-400 text-sm text-center py-8">Load ho raha hai...</p>
          ) : topTracks.length === 0 ? (
            <div className="text-center py-8">
              <Music className="w-10 h-10 mx-auto mb-2 text-gray-600" />
              <p className="text-gray-400 text-sm">Track upload karne ke baad yahan aapke top tracks dikhenge</p>
              <Link to="/dashboard/upload" className="inline-block mt-3">
                <Button size="sm" className="bg-gradient-to-r from-purple-600 to-pink-600 text-white">Upload Music</Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {topTracks.map((track, i) => (
                <div key={track._row_id} className="flex items-center gap-3 p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs flex-shrink-0 ${
                    i === 0 ? 'bg-gradient-to-br from-yellow-400 to-amber-500 text-white' :
                    i === 1 ? 'bg-gradient-to-br from-gray-300 to-gray-400 text-gray-900' :
                    i === 2 ? 'bg-gradient-to-br from-orange-400 to-orange-600 text-white' :
                    'bg-white/10 text-gray-300'
                  }`}>{i + 1}</div>
                  {track.cover_art ? (
                    <img src={track.cover_art + '?w=40'} alt="" className="w-10 h-10 rounded-lg object-cover" />
                  ) : (
                    <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center">
                      <Music className="w-5 h-5 text-purple-400" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white truncate">{track.title}</p>
                    <p className="text-xs text-gray-400 truncate">{track.singer || ''}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-white">{(track.streams || 0).toLocaleString()}</p>
                    <p className="text-[10px] text-gray-400">streams</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Grow Audience */}
        <div className="rounded-2xl bg-gradient-to-br from-yellow-900/30 to-orange-900/30 border border-yellow-500/20 p-6">
          <div className="flex items-center gap-2 mb-4">
            <Crown className="w-5 h-5 text-yellow-400" />
            <h2 className="text-lg font-bold text-white">Grow Your Fan Base</h2>
          </div>
          <div className="grid md:grid-cols-2 gap-3">
            {[
              { icon: Music, text: 'Music regularly release karein taaki fans engaged rahein' },
              { icon: Share2, text: 'Social media par behind-the-scenes content share karein' },
              { icon: Megaphone, text: 'Marketing Hub se apne releases promote karein' },
              { icon: Eye, text: 'Instagram/YouTube par live jaakar personally connect karein' },
            ].map((tip, i) => (
              <div key={i} className="flex items-center gap-3 p-3 rounded-lg bg-white/5">
                <tip.icon className="w-5 h-5 text-purple-400 flex-shrink-0" />
                <p className="text-sm text-gray-300">{tip.text}</p>
              </div>
            ))}
          </div>
          <Link to="/dashboard/marketing-hub" className="inline-block mt-4">
            <Button variant="outline" className="border-yellow-500/40 text-yellow-300 hover:bg-yellow-500/10">
              <Megaphone className="w-4 h-4 mr-2" /> Marketing Hub Kholen
            </Button>
          </Link>
        </div>

        {/* Growth Tips */}
        <div className="rounded-2xl bg-white/5 border border-white/10 p-6">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="w-5 h-5 text-purple-400" />
            <h2 className="text-lg font-bold text-white">Fan Engagement Tips</h2>
          </div>
          <div className="grid md:grid-cols-2 gap-3">
            <div className="flex items-center gap-3 p-3 rounded-lg bg-white/5">
              <Heart className="w-5 h-5 text-pink-400 flex-shrink-0" />
              <p className="text-sm text-gray-300">Har release ke saath apne fans ko pehle bataein — pre-save link share karein</p>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-lg bg-white/5">
              <Users className="w-5 h-5 text-blue-400 flex-shrink-0" />
              <p className="text-sm text-gray-300">Song Links se ek smart link banayein aur sab jagah share karein</p>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default FanZone;
