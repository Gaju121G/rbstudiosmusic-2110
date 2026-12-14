// @ts-nocheck
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useState } from 'react';

interface Track {
  _row_id: number;
  title: string;
  singer?: string;
  status: string;
  release_date?: string;
  cover_art?: string;
  genre?: string;
}

interface Props {
  tracks: Track[];
}

const AdminReleaseSchedule = ({ tracks }: Props) => {
  const [view, setView] = useState<'upcoming' | 'released'>('upcoming');

  const now = new Date();
  const upcoming = tracks.filter(t => t.release_date && new Date(t.release_date) > now).sort((a, b) => new Date(a.release_date!).getTime() - new Date(b.release_date!).getTime());
  const released = tracks.filter(t => t.status === 'live' || t.status === 'approved').slice(0, 10);
  const displayTracks = view === 'upcoming' ? upcoming : released;

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  return (
    <div className="space-y-4 animate-fadeIn">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-lg shadow-violet-500/30">
          <span className="text-xl">📅</span>
        </div>
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            Release Schedule
            <Badge className="bg-gradient-to-r from-violet-500/20 to-purple-500/20 text-violet-400 border-violet-500/30 text-[10px]">v4.0</Badge>
          </h2>
          <p className="text-gray-400 text-sm">Track upcoming and recent releases</p>
        </div>
      </div>

      <div className="flex gap-2 mb-4">
        <Button
          size="sm"
          variant={view === 'upcoming' ? 'default' : 'outline'}
          onClick={() => setView('upcoming')}
          className={view === 'upcoming' ? 'bg-violet-600 hover:bg-violet-700' : 'border-white/10 text-gray-400'}
        >
          📅 Upcoming ({upcoming.length})
        </Button>
        <Button
          size="sm"
          variant={view === 'released' ? 'default' : 'outline'}
          onClick={() => setView('released')}
          className={view === 'released' ? 'bg-green-600 hover:bg-green-700' : 'border-white/10 text-gray-400'}
        >
          ✅ Recently Released ({released.length})
        </Button>
      </div>

      {displayTracks.length === 0 ? (
        <Card className="bg-white/5 border-white/10">
          <CardContent className="p-8 text-center">
            <span className="text-4xl mb-2 block">📅</span>
            <p className="text-gray-400">{view === 'upcoming' ? 'No upcoming releases scheduled' : 'No recent releases'}</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {displayTracks.map((track, i) => {
            const date = track.release_date ? new Date(track.release_date) : null;
            return (
              <Card key={track._row_id} className="bg-white/5 border-white/10 hover:border-violet-500/30 transition-all hover:bg-white/10">
                <CardContent className="p-3 flex items-center gap-3">
                  {date && (
                    <div className="w-12 h-14 rounded-lg bg-gradient-to-br from-violet-500/30 to-purple-500/30 border border-violet-500/30 flex flex-col items-center justify-center flex-shrink-0">
                      <span className="text-[10px] text-violet-400 font-bold">{months[date.getMonth()]}</span>
                      <span className="text-lg font-bold text-white">{date.getDate()}</span>
                    </div>
                  )}
                  {!date && (
                    <div className="w-12 h-14 rounded-lg bg-white/5 flex items-center justify-center flex-shrink-0">
                      <span className="text-lg">🎵</span>
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-white truncate">{track.title}</p>
                    <p className="text-xs text-gray-400">{track.singer || 'Unknown Artist'}</p>
                    <div className="flex gap-1 mt-1">
                      {track.genre && <Badge variant="outline" className="border-white/10 text-gray-500 text-[10px]">{track.genre}</Badge>}
                      <Badge className={`text-[10px] ${track.status === 'live' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'}`}>{track.status}</Badge>
                    </div>
                  </div>
                  {track.cover_art && (
                    <img src={track.cover_art + '?w=48'} className="w-12 h-12 rounded-lg object-cover flex-shrink-0" style={{ width: '48px' }} />
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default AdminReleaseSchedule;
