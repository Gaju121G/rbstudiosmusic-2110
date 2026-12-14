// @ts-nocheck
import { Music, Users, CheckCircle, Clock, XCircle, TrendingUp, Shield, Award, Eye, Globe, Zap, Crown, Sparkles, Star } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface AdminQuickStatsGridProps {
  totalTracks: number;
  totalUsers: number;
  liveTracks: number;
  pendingTracks: number;
  rejectedTracks: number;
  verifiedUsers: number;
  totalStreams: number;
  totalEarnings: number;
}

const AdminQuickStatsGrid = ({
  totalTracks, totalUsers, liveTracks, pendingTracks, rejectedTracks, verifiedUsers, totalStreams, totalEarnings
}: AdminQuickStatsGridProps) => {
  const stats = [
    { icon: Music, label: 'Total Tracks', value: totalTracks, color: 'from-purple-500 to-pink-500', iconBg: 'bg-purple-500/20', iconColor: 'text-purple-400' },
    { icon: Users, label: 'Total Users', value: totalUsers, color: 'from-blue-500 to-cyan-500', iconBg: 'bg-blue-500/20', iconColor: 'text-blue-400' },
    { icon: CheckCircle, label: 'Live Tracks', value: liveTracks, color: 'from-green-500 to-emerald-500', iconBg: 'bg-green-500/20', iconColor: 'text-green-400' },
    { icon: Clock, label: 'Pending', value: pendingTracks, color: 'from-yellow-500 to-orange-500', iconBg: 'bg-yellow-500/20', iconColor: 'text-yellow-400' },
    { icon: XCircle, label: 'Rejected', value: rejectedTracks, color: 'from-red-500 to-rose-500', iconBg: 'bg-red-500/20', iconColor: 'text-red-400' },
    { icon: Shield, label: 'Verified', value: verifiedUsers, color: 'from-indigo-500 to-blue-500', iconBg: 'bg-indigo-500/20', iconColor: 'text-indigo-400' },
    { icon: Eye, label: 'Total Streams', value: totalStreams, color: 'from-cyan-500 to-teal-500', iconBg: 'bg-cyan-500/20', iconColor: 'text-cyan-400' },
    { icon: Crown, label: 'Revenue', value: `₹${totalEarnings}`, color: 'from-amber-500 to-yellow-500', iconBg: 'bg-amber-500/20', iconColor: 'text-amber-400' },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {stats.map((stat, index) => (
        <div
          key={index}
          className="group relative overflow-hidden rounded-2xl p-4 bg-gradient-to-br from-gray-900/80 to-gray-800/80 border border-white/10 hover:border-white/20 transition-all duration-500 hover:scale-[1.03] hover:shadow-xl"
        >
          {/* Animated glow */}
          <div className={`absolute inset-0 bg-gradient-to-br ${stat.color} opacity-0 group-hover:opacity-10 transition-opacity duration-500`} />
          <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-br from-white/5 to-transparent rounded-bl-full opacity-50" />
          
          <div className="relative">
            <div className="flex items-center justify-between mb-3">
              <div className={`w-10 h-10 rounded-xl ${stat.iconBg} flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
                <stat.icon className={`w-5 h-5 ${stat.iconColor}`} />
              </div>
              <Sparkles className="w-3 h-3 text-white/30 group-hover:text-yellow-400 transition-colors" />
            </div>
            <p className="text-2xl font-bold text-white group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-white group-hover:to-gray-300 transition-all">
              {typeof stat.value === 'number' ? stat.value.toLocaleString() : stat.value}
            </p>
            <p className="text-xs text-gray-400 mt-1">{stat.label}</p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default AdminQuickStatsGrid;
