// @ts-nocheck
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { 
  Music, Users, DollarSign, TrendingUp, Award, Clock, CheckCircle, XCircle,
  FileText, Wallet, MessageSquare, Shield, Bell, Video, Youtube, Globe,
  Headphones, BarChart3, Activity, Zap, Star, Crown, Flame
} from 'lucide-react';

interface DashboardStatsProps {
  stats: {
    totalTracks: number;
    pendingTracks: number;
    reviewTracks: number;
    liveTracks: number;
    rejectedTracks: number;
    totalUsers: number;
    verifiedUsers: number;
    pendingKYC: number;
    pendingWithdrawals: number;
    totalEarnings: number;
    pendingTickets: number;
    pendingTakedowns: number;
    pendingCopyright: number;
    pendingRequests: number;
    pendingVideos: number;
  };
  onCardClick?: (view: string) => void;
}

export default function AdminDashboardStats({ stats, onCardClick }: DashboardStatsProps) {
  const statsCards = [
    {
      title: 'Total Tracks',
      value: stats.totalTracks,
      icon: Music,
      gradient: 'from-violet-500 via-purple-500 to-fuchsia-500',
      shadowColor: 'shadow-purple-500/30',
      view: 'tracks',
      trend: '+12%',
      trendUp: true
    },
    {
      title: 'Pending Review',
      value: stats.pendingTracks + stats.reviewTracks,
      icon: Clock,
      gradient: 'from-yellow-500 via-orange-500 to-amber-500',
      shadowColor: 'shadow-orange-500/30',
      view: 'tracks',
      pulse: true
    },
    {
      title: 'Live Tracks',
      value: stats.liveTracks,
      icon: CheckCircle,
      gradient: 'from-green-500 via-emerald-500 to-teal-500',
      shadowColor: 'shadow-green-500/30',
      view: 'tracks'
    },
    {
      title: 'Total Users',
      value: stats.totalUsers,
      icon: Users,
      gradient: 'from-blue-500 via-cyan-500 to-sky-500',
      shadowColor: 'shadow-blue-500/30',
      view: 'users',
      trend: '+8%',
      trendUp: true
    },
    {
      title: 'Verified Users',
      value: stats.verifiedUsers,
      icon: Shield,
      gradient: 'from-emerald-500 via-green-500 to-lime-500',
      shadowColor: 'shadow-emerald-500/30',
      view: 'users'
    },
    {
      title: 'Pending KYC',
      value: stats.pendingKYC,
      icon: Award,
      gradient: 'from-amber-500 via-yellow-500 to-orange-500',
      shadowColor: 'shadow-yellow-500/30',
      view: 'kyc',
      pulse: stats.pendingKYC > 0
    },
    {
      title: 'Total Earnings',
      value: `₹${(stats.totalEarnings || 0).toLocaleString()}`,
      icon: DollarSign,
      gradient: 'from-green-500 via-emerald-500 to-teal-500',
      shadowColor: 'shadow-green-500/30',
      view: 'earnings',
      isAmount: true
    },
    {
      title: 'Pending Withdrawals',
      value: stats.pendingWithdrawals,
      icon: Wallet,
      gradient: 'from-pink-500 via-rose-500 to-red-500',
      shadowColor: 'shadow-pink-500/30',
      view: 'withdrawals',
      pulse: stats.pendingWithdrawals > 0
    },
    {
      title: 'Open Tickets',
      value: stats.pendingTickets,
      icon: MessageSquare,
      gradient: 'from-indigo-500 via-purple-500 to-violet-500',
      shadowColor: 'shadow-indigo-500/30',
      view: 'support',
      pulse: stats.pendingTickets > 0
    },
    {
      title: 'Pending Takedowns',
      value: stats.pendingTakedowns,
      icon: XCircle,
      gradient: 'from-red-500 via-rose-500 to-pink-500',
      shadowColor: 'shadow-red-500/30',
      view: 'takedowns',
      pulse: stats.pendingTakedowns > 0
    },
    {
      title: 'Copyright Claims',
      value: stats.pendingCopyright,
      icon: Shield,
      gradient: 'from-orange-500 via-amber-500 to-yellow-500',
      shadowColor: 'shadow-orange-500/30',
      view: 'copyright',
      pulse: stats.pendingCopyright > 0
    },
    {
      title: 'Pending Videos',
      value: stats.pendingVideos,
      icon: Video,
      gradient: 'from-red-500 via-pink-500 to-rose-500',
      shadowColor: 'shadow-red-500/30',
      view: 'videos',
      pulse: stats.pendingVideos > 0
    }
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
      {statsCards.map((card, index) => {
        const Icon = card.icon;
        return (
          <Card
            key={index}
            className={`relative overflow-hidden bg-gradient-to-br ${card.gradient.replace('from-', 'from-').split(' ')[0]}/10 ${card.gradient.split(' ')[1].replace('via-', 'via-')}/10 ${card.gradient.split(' ')[2].replace('to-', 'to-')}/10 border-white/10 hover:border-white/30 transition-all duration-300 cursor-pointer group hover:scale-105 hover:-translate-y-1 ${card.shadowColor}`}
            onClick={() => onCardClick?.(card.view)}
          >
            {/* Animated background gradient */}
            <div className={`absolute inset-0 bg-gradient-to-br ${card.gradient} opacity-0 group-hover:opacity-20 transition-opacity duration-300`} />
            
            {/* Glow effect */}
            <div className={`absolute -inset-1 bg-gradient-to-br ${card.gradient} opacity-0 group-hover:opacity-30 blur-xl transition-opacity duration-300`} />
            
            <CardContent className="p-4 relative z-10">
              <div className="flex items-start justify-between mb-2">
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${card.gradient} flex items-center justify-center shadow-lg ${card.shadowColor} group-hover:scale-110 transition-transform duration-300 ${card.pulse ? 'animate-pulse' : ''}`}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
                {card.trend && (
                  <div className={`px-2 py-0.5 rounded-full text-xs font-medium ${card.trendUp ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                    {card.trend}
                  </div>
                )}
                {card.pulse && !card.trend && (
                  <div className="w-2 h-2 rounded-full bg-yellow-400 animate-ping" />
                )}
              </div>
              <p className={`text-2xl font-bold text-white mb-1 ${card.isAmount ? 'text-xl' : ''}`}>
                {card.value}
              </p>
              <p className="text-xs text-gray-400 group-hover:text-gray-300 transition-colors">
                {card.title}
              </p>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
