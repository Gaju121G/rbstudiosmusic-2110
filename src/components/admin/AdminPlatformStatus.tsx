// @ts-nocheck
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

const platforms = [
  { name: 'Spotify', status: 'online', latency: '45ms', icon: '🟢', color: 'from-green-500/20 to-green-600/10' },
  { name: 'Apple Music', status: 'online', latency: '52ms', icon: '🟢', color: 'from-pink-500/20 to-pink-600/10' },
  { name: 'YouTube Music', status: 'online', latency: '38ms', icon: '🟢', color: 'from-red-500/20 to-red-600/10' },
  { name: 'Amazon Music', status: 'online', latency: '67ms', icon: '🟢', color: 'from-blue-500/20 to-blue-600/10' },
  { name: 'JioSaavn', status: 'online', latency: '41ms', icon: '🟢', color: 'from-teal-500/20 to-teal-600/10' },
  { name: 'Gaana', status: 'online', latency: '55ms', icon: '🟢', color: 'from-orange-500/20 to-orange-600/10' },
  { name: 'Wynk', status: 'online', latency: '48ms', icon: '🟢', color: 'from-purple-500/20 to-purple-600/10' },
  { name: 'Instagram/Reels', status: 'online', latency: '33ms', icon: '🟢', color: 'from-pink-500/20 to-purple-600/10' },
  { name: 'TikTok', status: 'online', latency: '60ms', icon: '🟢', color: 'from-slate-500/20 to-slate-600/10' },
  { name: 'VEVO', status: 'online', latency: '72ms', icon: '🟢', color: 'from-red-500/20 to-orange-600/10' },
];

const AdminPlatformStatus = () => {
  return (
    <Card className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 border-white/10 backdrop-blur-xl">
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold text-white">🌐 DSP Platform Status</h3>
          <Badge className="bg-green-500/20 text-green-400 border-green-500/30 text-[10px]">
            All Active
          </Badge>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {platforms.map((p, i) => (
            <div
              key={i}
              className={`p-2.5 rounded-lg bg-gradient-to-br ${p.color} border border-white/5 hover:border-white/20 transition-all hover:scale-105 cursor-default`}
            >
              <div className="flex items-center gap-1.5">
                <span className="text-[10px]">{p.icon}</span>
                <span className="text-[11px] font-medium text-white truncate">{p.name}</span>
              </div>
              <p className="text-[10px] text-gray-400 mt-0.5">{p.latency}</p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default AdminPlatformStatus;
