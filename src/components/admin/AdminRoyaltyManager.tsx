// @ts-nocheck
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import db from '@/lib/shared/kliv-database.js';

interface Track {
  _row_id: number;
  title: string;
  singer?: string;
  streams?: number;
  earnings?: number;
  status: string;
  _created_by?: string;
}

interface Props {
  tracks: Track[];
  onRefresh: () => void;
}

const AdminRoyaltyManager = ({ tracks, onRefresh }: Props) => {
  const { toast } = useToast();
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editStreams, setEditStreams] = useState('');
  const [editEarnings, setEditEarnings] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [processing, setProcessing] = useState(false);

  const liveTracks = tracks.filter(t => t.status === 'live' || t.status === 'approved');
  const filtered = liveTracks.filter(t =>
    (t.title || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (t.singer || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalStreams = liveTracks.reduce((sum, t) => sum + (t.streams || 0), 0);
  const totalEarnings = liveTracks.reduce((sum, t) => sum + (t.earnings || 0), 0);

  const handleUpdate = async (track: Track) => {
    setProcessing(true);
    try {
      const updates: Record<string, unknown> = {};
      if (editStreams) updates.streams = parseInt(editStreams);
      if (editEarnings) updates.earnings = parseFloat(editEarnings);
      if (Object.keys(updates).length > 0) {
        await db.update('tracks', { _row_id: `eq.${track._row_id}` }, updates);
        toast({ title: '✅ Updated!', description: `${track.title} royalty data updated` });
        setEditingId(null);
        setEditStreams('');
        setEditEarnings('');
        onRefresh();
      }
    } catch (err) {
      console.log('Error updating royalty:', err);
      toast({ title: 'Error updating', variant: 'destructive' });
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-4 animate-fadeIn">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-yellow-500 to-amber-600 flex items-center justify-center shadow-lg shadow-yellow-500/30">
          <span className="text-xl">👑</span>
        </div>
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            Royalty Manager
            <Badge className="bg-gradient-to-r from-yellow-500/20 to-amber-500/20 text-yellow-400 border-yellow-500/30 text-[10px]">v4.0</Badge>
          </h2>
          <p className="text-gray-400 text-sm">Manage streams and earnings for live tracks</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <Card className="bg-gradient-to-br from-blue-500/20 to-cyan-500/10 border-blue-500/30">
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-white">{liveTracks.length}</p>
            <p className="text-xs text-gray-400">Live Tracks</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-purple-500/20 to-pink-500/10 border-purple-500/30">
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-white">{totalStreams.toLocaleString()}</p>
            <p className="text-xs text-gray-400">Total Streams</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-green-500/20 to-emerald-500/10 border-green-500/30">
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-white">₹{totalEarnings.toLocaleString()}</p>
            <p className="text-xs text-gray-400">Total Earnings</p>
          </CardContent>
        </Card>
      </div>

      <Input
        placeholder="Search tracks..."
        value={searchQuery}
        onChange={e => setSearchQuery(e.target.value)}
        className="bg-white/5 border-white/10 text-white placeholder:text-gray-500"
      />

      <div className="space-y-2">
        {filtered.slice(0, 30).map(track => (
          <Card key={track._row_id} className="bg-white/5 border-white/10 hover:border-yellow-500/30 transition-all">
            <CardContent className="p-3">
              <div className="flex items-center gap-3">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-white truncate">{track.title}</p>
                  <p className="text-xs text-gray-400">{track.singer || 'Unknown'}</p>
                </div>
                {editingId === track._row_id ? (
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <Input
                      placeholder="Streams"
                      value={editStreams}
                      onChange={e => setEditStreams(e.target.value)}
                      className="w-24 h-8 text-xs bg-white/5 border-white/10 text-white"
                    />
                    <Input
                      placeholder="₹ Earnings"
                      value={editEarnings}
                      onChange={e => setEditEarnings(e.target.value)}
                      className="w-24 h-8 text-xs bg-white/5 border-white/10 text-white"
                    />
                    <Button size="sm" disabled={processing} onClick={() => handleUpdate(track)} className="bg-green-600 hover:bg-green-700 h-8 text-xs">
                      Save
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => setEditingId(null)} className="border-white/10 h-8 text-xs text-gray-400">
                      Cancel
                    </Button>
                  </div>
                ) : (
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <div className="text-right">
                      <p className="text-xs font-bold text-blue-400">{(track.streams || 0).toLocaleString()} streams</p>
                      <p className="text-xs text-green-400">₹{(track.earnings || 0).toFixed(2)}</p>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-yellow-500/30 text-yellow-400 hover:bg-yellow-500/10 h-8 text-xs"
                      onClick={() => {
                        setEditingId(track._row_id);
                        setEditStreams(String(track.streams || 0));
                        setEditEarnings(String(track.earnings || 0));
                      }}
                    >
                      Edit
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
        {filtered.length === 0 && (
          <div className="text-center py-8 text-gray-500">No live tracks found</div>
        )}
      </div>
    </div>
  );
};

export default AdminRoyaltyManager;
