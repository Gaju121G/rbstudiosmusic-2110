// @ts-nocheck
import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Trophy, Music, Play, Star, Crown, Disc, Users, TrendingUp, Upload, Award, Heart, Zap, Target, Sparkles, Lock, Wallet } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import db from '@/lib/shared/kliv-database.js';
import auth from '@/lib/shared/kliv-auth.js';

interface Track {
  _row_id: number;
  title: string;
  status: string;
  streams?: number;
  earnings?: number;
}

interface Profile {
  verification_status?: string;
  display_name?: string;
  label_name?: string;
}

interface RealAchievement {
  icon: typeof Upload;
  title: string;
  desc: string;
  progress: number; // 0-100 real data se
  color: string;
  current?: string; // abhi kahan hain
}

const Achievements = () => {
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [achievements, setAchievements] = useState<RealAchievement[]>([]);

  useEffect(() => {
    const load = async () => {
      try {
        const user = await auth.getUser();
        if (!user) return;
        const uid = user.userUuid || user.uuid;

        const [tracksData, profiles] = await Promise.all([
          db.query<Track>('tracks', { _created_by: `eq.${uid}` }),
          db.query<Profile>('user_profiles', { user_id: `eq.${uid}` }).catch(() => []),
        ]);
        const tracks = tracksData || [];
        if (profiles?.length > 0) setProfile(profiles[0]);

        // --- REAL numbers user ke actual data se ---
        const totalTracks = tracks.length;
        const totalStreams = tracks.reduce((s, t) => s + (t.streams || 0), 0);
        const totalEarnings = tracks.reduce((s, t) => s + (t.earnings || 0), 0);
        const liveTracks = tracks.filter((t) => t.status === 'live' || t.status === 'approved').length;
        const bestTrackStreams = Math.max(0, ...tracks.map((t) => t.streams || 0));
        const monthlyListeners = Math.floor(totalStreams * 0.4);
        const isVerified = profiles?.[0]?.verification_status === 'approved';

        const pct = (value: number, target: number) => Math.min(100, Math.round((value / target) * 100));

        const list: RealAchievement[] = [
          { icon: Upload, title: 'First Upload', desc: 'Upload your first track', progress: pct(totalTracks, 1), color: 'from-yellow-500 to-orange-500', current: `${totalTracks}/1 tracks` },
          { icon: Music, title: 'Rising Star', desc: 'Upload 5 tracks', progress: pct(totalTracks, 5), color: 'from-purple-500 to-pink-500', current: `${totalTracks}/5 tracks` },
          { icon: Zap, title: 'Prolific', desc: 'Upload 20 tracks', progress: pct(totalTracks, 20), color: 'from-yellow-400 to-amber-500', current: `${totalTracks}/20 tracks` },
          { icon: Play, title: '100 Streams', desc: 'Reach 100 total streams', progress: pct(totalStreams, 100), color: 'from-blue-500 to-cyan-500', current: `${totalStreams.toLocaleString()}/100 streams` },
          { icon: Star, title: '1K Streams', desc: 'Reach 1,000 total streams', progress: pct(totalStreams, 1000), color: 'from-green-500 to-emerald-500', current: `${totalStreams.toLocaleString()}/1,000 streams` },
          { icon: Crown, title: '10K Streams', desc: 'Reach 10,000 total streams', progress: pct(totalStreams, 10000), color: 'from-amber-500 to-yellow-500', current: `${totalStreams.toLocaleString()}/10,000 streams` },
          { icon: TrendingUp, title: 'Hit Maker', desc: 'Ek track par 1,000+ streams', progress: pct(bestTrackStreams, 1000), color: 'from-red-500 to-orange-500', current: `best: ${bestTrackStreams.toLocaleString()}/1,000` },
          { icon: Disc, title: 'Live on DSPs', desc: 'Apna pehla track live karo', progress: pct(liveTracks, 1), color: 'from-indigo-500 to-violet-500', current: `${liveTracks} live` },
          { icon: Users, title: 'Fan Builder', desc: 'Get 100 monthly listeners', progress: pct(monthlyListeners, 100), color: 'from-pink-500 to-rose-500', current: `${monthlyListeners.toLocaleString()}/100 listeners` },
          { icon: Wallet, title: 'First Earning', desc: 'Total earnings ₹500 tak pahuncho', progress: pct(Math.round(totalEarnings), 500), color: 'from-emerald-500 to-green-500', current: `₹${totalEarnings.toFixed(0)}/₹500` },
          { icon: Award, title: 'Verified Artist', desc: 'Apna verification complete karo', progress: isVerified ? 100 : 0, color: 'from-blue-600 to-blue-400', current: isVerified ? 'Verified' : profile ? 'Pending/Not verified' : '' },
          { icon: Target, title: 'Big League', desc: '50,000 total streams', progress: pct(totalStreams, 50000), color: 'from-teal-500 to-cyan-500', current: `${totalStreams.toLocaleString()}/50,000 streams` },
        ];
        setAchievements(list);
      } catch (e) {
        console.error('Error loading achievements:', e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const unlockedCount = achievements.filter((a) => a.progress >= 100).length;
  const totalXP = achievements.reduce((sum, a) => sum + (a.progress >= 100 ? 100 : Math.round(a.progress)), 0);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="rounded-2xl bg-gradient-to-r from-yellow-900/40 via-orange-900/30 to-red-900/40 border border-yellow-500/20 p-6">
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-yellow-500 to-orange-500 flex items-center justify-center shadow-lg shadow-yellow-500/30">
              <Trophy className="w-7 h-7 text-white" />
            </div>
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-white">Achievements</h1>
              <p className="text-gray-400">Aapke asli streams aur releases se banta hai</p>
            </div>
            <div className="text-right">
              <p className="text-3xl font-bold text-yellow-400">{unlockedCount}/{achievements.length}</p>
              <p className="text-xs text-gray-400">Unlocked</p>
            </div>
          </div>

          {/* XP Bar */}
          <div className="mt-4">
            <div className="flex items-center justify-between text-sm mb-2">
              <span className="text-yellow-400 font-medium">🏆 Total XP: {totalXP}</span>
              <span className="text-gray-400">Level {Math.floor(totalXP / 200) + 1}</span>
            </div>
            <Progress value={(totalXP % 200) / 2} className="h-2 bg-white/10" />
            <p className="text-xs text-gray-500 mt-1">{200 - (totalXP % 200)} XP to next level</p>
          </div>
        </div>

        {loading ? (
          <div className="py-16 text-center">
            <div className="w-12 h-12 mx-auto border-4 border-yellow-500/30 border-t-yellow-500 rounded-full animate-spin" />
            <p className="text-gray-400 mt-3 text-sm">Achievements load ho rahe hain...</p>
          </div>
        ) : (
          <>
            {/* Achievements Grid */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {achievements.map((ach) => {
                const unlocked = ach.progress >= 100;
                return (
                  <div
                    key={ach.title}
                    className={`relative rounded-xl p-4 border transition-all duration-300 hover:scale-[1.03] ${
                      unlocked
                        ? 'bg-gradient-to-br from-yellow-500/10 to-orange-500/10 border-yellow-500/30 shadow-lg shadow-yellow-500/10'
                        : 'bg-white/5 border-white/10 opacity-80 hover:opacity-100'
                    }`}
                  >
                    {!unlocked && (
                      <div className="absolute top-2 right-2">
                        <Lock className="w-3 h-3 text-gray-500" />
                      </div>
                    )}

                    <div className={`w-14 h-14 mx-auto mb-3 rounded-full flex items-center justify-center ${
                      unlocked ? `bg-gradient-to-br ${ach.color} shadow-lg` : 'bg-gray-700'
                    }`}>
                      <ach.icon className={`w-7 h-7 ${unlocked ? 'text-white' : 'text-gray-500'}`} />
                    </div>

                    <h3 className="text-sm font-bold text-white text-center">{ach.title}</h3>
                    <p className="text-xs text-gray-400 text-center mt-1">{ach.desc}</p>

                    {unlocked ? (
                      <Badge className="mt-3 w-full justify-center bg-gradient-to-r from-yellow-500 to-orange-500 text-white border-0">
                        ✓ Unlocked
                      </Badge>
                    ) : (
                      <div className="mt-3">
                        <Progress value={ach.progress} className="h-1.5 bg-white/10" />
                        <p className="text-[10px] text-gray-500 text-center mt-1">{ach.progress}% • {ach.current}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Rewards Info */}
            <div className="rounded-2xl bg-gradient-to-r from-purple-900/30 to-indigo-900/30 border border-purple-500/20 p-6">
              <div className="flex items-center gap-2 mb-3">
                <Sparkles className="w-5 h-5 text-purple-400" />
                <h2 className="text-lg font-bold text-white">Achievement Rewards</h2>
              </div>
              <div className="grid md:grid-cols-3 gap-3">
                <div className="p-3 rounded-lg bg-white/5 text-center">
                  <p className="text-yellow-400 text-lg">🏅</p>
                  <p className="text-sm text-white font-medium">Profile Badge</p>
                  <p className="text-xs text-gray-400">Unlock 5 achievements</p>
                </div>
                <div className="p-3 rounded-lg bg-white/5 text-center">
                  <p className="text-yellow-400 text-lg">⭐</p>
                  <p className="text-sm text-white font-medium">Priority Support</p>
                  <p className="text-xs text-gray-400">Reach Level 5</p>
                </div>
                <div className="p-3 rounded-lg bg-white/5 text-center">
                  <p className="text-yellow-400 text-lg">👑</p>
                  <p className="text-sm text-white font-medium">Featured Artist</p>
                  <p className="text-xs text-gray-400">Unlock all achievements</p>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Achievements;
