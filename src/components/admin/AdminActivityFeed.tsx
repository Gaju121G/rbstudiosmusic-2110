import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';

interface ActivityItem {
  id: number;
  type: string;
  message: string;
  time: string;
  color: string;
  icon: string;
}

interface AdminActivityFeedProps {
  tracks: Array<{ _row_id: number; title: string; status: string; singer?: string; _created_at?: number }>;
  users: Array<{ _row_id: number; display_name?: string; label_name?: string; _created_at?: number; kyc_status?: string }>;
  withdrawals: Array<{ _row_id: number; amount: number; status: string; _created_at?: number }>;
}

const AdminActivityFeed = ({ tracks, users, withdrawals }: AdminActivityFeedProps) => {
  const activities: ActivityItem[] = [];

  // Generate activities from recent data
  tracks.slice(0, 5).forEach((track) => {
    activities.push({
      id: track._row_id,
      type: 'track',
      message: `${track.status === 'live' ? '✅' : track.status === 'pending' ? '⏳' : '🎵'} Track "${track.title}" by ${track.singer || 'Unknown'} - ${track.status}`,
      time: track._created_at ? getTimeAgo(track._created_at) : 'Recently',
      color: track.status === 'live' ? 'border-green-500/30' : track.status === 'pending' ? 'border-yellow-500/30' : 'border-blue-500/30',
      icon: '🎵'
    });
  });

  users.slice(0, 3).forEach((user) => {
    activities.push({
      id: user._row_id + 10000,
      type: 'user',
      message: `👤 ${user.display_name || user.label_name || 'New User'} joined ${user.kyc_status === 'verified' ? '(Verified ✓)' : ''}`,
      time: user._created_at ? getTimeAgo(user._created_at) : 'Recently',
      color: 'border-purple-500/30',
      icon: '👤'
    });
  });

  withdrawals.slice(0, 3).forEach((w) => {
    activities.push({
      id: w._row_id + 20000,
      type: 'withdrawal',
      message: `💰 Withdrawal request ₹${w.amount} - ${w.status}`,
      time: w._created_at ? getTimeAgo(w._created_at) : 'Recently',
      color: w.status === 'approved' ? 'border-green-500/30' : 'border-orange-500/30',
      icon: '💰'
    });
  });

  // Sort by most recent
  activities.sort((a, b) => b.id - a.id);

  return (
    <Card className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 border-white/10 backdrop-blur-xl">
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            📋 Live Activity Feed
          </h3>
          <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30 text-[10px] animate-pulse">
            Real-time
          </Badge>
        </div>
        <ScrollArea className="h-[280px]">
          <div className="space-y-2 pr-2">
            {activities.length === 0 && (
              <div className="text-center py-8 text-gray-500 text-sm">No recent activity</div>
            )}
            {activities.map((activity, i) => (
              <div
                key={activity.id}
                className={`p-3 bg-white/5 rounded-lg border-l-2 ${activity.color} hover:bg-white/10 transition-all duration-300 animate-in fade-in-up`}
                style={{ animationDelay: `${i * 50}ms` }}
              >
                <p className="text-xs text-gray-300 leading-relaxed">{activity.message}</p>
                <p className="text-[10px] text-gray-500 mt-1">{activity.time}</p>
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
};

function getTimeAgo(timestamp: number): string {
  const now = Date.now();
  const ts = timestamp < 1e12 ? timestamp * 1000 : timestamp;
  const diff = now - ts;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export default AdminActivityFeed;
