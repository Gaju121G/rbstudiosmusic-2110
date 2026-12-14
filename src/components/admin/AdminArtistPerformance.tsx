// @ts-nocheck
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';

interface Track {
  _row_id: number;
  title: string;
  singer?: string;
  status: string;
  streams?: number;
  earnings?: number;
  _created_by?: string;
  cover_art?: string;
}

interface UserProfile {
  _row_id: number;
  user_id: string;
  display_name?: string;
  label_name?: string;
  account_type: string;
  profile_image?: string;
  kyc_status?: string;
}

interface Props {
  tracks: Track[];
  users: UserProfile[];
}

const AdminArtistPerformance = ({ tracks, users }: Props) => {
  // Calculate artist performance
  const artistStats = users.map(user => {
    const userTracks = tracks.filter(t => t._created_by === user.user_id);
    const totalStreams = userTracks.reduce((sum, t) => sum + (t.streams || 0), 0);
    const totalEarnings = userTracks.reduce((sum, t) => sum + (t.earnings || 0), 0);
    const liveTracks = userTracks.filter(t => t.status === 'live' || t.status === 'approved').length;
    return {
      ...user,
      totalTracks: userTracks.length,
      totalStreams,
      totalEarnings,
      liveTracks,
    };
  }).filter(a => a.totalTracks > 0).sort((a, b) => b.totalStreams - a.totalStreams);

  // Top tracks
  const topTracks = [...tracks].filter(t => (t.streams || 0) > 0).sort((a, b) => (b.streams || 0) - (a.streams || 0)).slice(0, 10);

  return (
    <div className="space-y-4 animate-fadeIn">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-pink-500 to-rose-600 flex items-center justify-center shadow-lg shadow-pink-500/30">
          <span className="text-xl">🏆</span>
        </div>
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            Artist Performance
            <Badge className="bg-gradient-to-r from-pink-500/20 to-rose-500/20 text-pink-400 border-pink-500/30 text-[10px]">v4.0</Badge>
          </h2>
          <p className="text-gray-400 text-sm">Top performing artists and tracks</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Top Artists */}
        <Card className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 border-white/10">
          <CardContent className="p-4">
            <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">🎤 Top Artists</h3>
            <ScrollArea className="h-[350px]">
              <div className="space-y-2 pr-2">
                {artistStats.slice(0, 15).map((artist, i) => (
                  <div key={artist._row_id} className="flex items-center gap-3 p-2.5 bg-white/5 rounded-lg hover:bg-white/10 transition-all">
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                      i === 0 ? 'bg-yellow-500 text-black' : i === 1 ? 'bg-gray-400 text-black' : i === 2 ? 'bg-orange-600 text-white' : 'bg-white/10 text-gray-400'
                    }`}>
                      {i + 1}
                    </div>
                    {artist.profile_image ? (
                      <img src={artist.profile_image + '?w=32'} className="w-8 h-8 rounded-full object-cover" style={{ width: '32px' }} />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500/30 to-pink-500/30 flex items-center justify-center text-xs text-white">
                        {(artist.display_name || artist.label_name || '?')[0]}
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-white truncate">{artist.display_name || artist.label_name}</p>
                      <p className="text-[10px] text-gray-400">{artist.totalTracks} tracks • {artist.liveTracks} live</p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-xs font-bold text-blue-400">{artist.totalStreams.toLocaleString()}</p>
                      <p className="text-[10px] text-green-400">₹{artist.totalEarnings.toFixed(0)}</p>
                    </div>
                  </div>
                ))}
                {artistStats.length === 0 && (
                  <p className="text-gray-500 text-center py-8 text-sm">No artist data available</p>
                )}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Top Tracks */}
        <Card className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 border-white/10">
          <CardContent className="p-4">
            <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">🔥 Top Tracks</h3>
            <ScrollArea className="h-[350px]">
              <div className="space-y-2 pr-2">
                {topTracks.map((track, i) => (
                  <div key={track._row_id} className="flex items-center gap-3 p-2.5 bg-white/5 rounded-lg hover:bg-white/10 transition-all">
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                      i === 0 ? 'bg-yellow-500 text-black' : i === 1 ? 'bg-gray-400 text-black' : i === 2 ? 'bg-orange-600 text-white' : 'bg-white/10 text-gray-400'
                    }`}>
                      {i + 1}
                    </div>
                    {track.cover_art ? (
                      <img src={track.cover_art + '?w=40'} className="w-10 h-10 rounded-lg object-cover" style={{ width: '40px' }} />
                    ) : (
                      <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center">
                        <span className="text-sm">🎵</span>
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-white truncate">{track.title}</p>
                      <p className="text-[10px] text-gray-400">{track.singer || 'Unknown'}</p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-xs font-bold text-blue-400">{(track.streams || 0).toLocaleString()}</p>
                      <p className="text-[10px] text-green-400">₹{(track.earnings || 0).toFixed(0)}</p>
                    </div>
                  </div>
                ))}
                {topTracks.length === 0 && (
                  <p className="text-gray-500 text-center py-8 text-sm">No streaming data yet</p>
                )}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminArtistPerformance;
