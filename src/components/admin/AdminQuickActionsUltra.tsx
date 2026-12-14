// @ts-nocheck
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Music, Users, Video, MessageSquare, Wallet, Lock, BarChart3,
  AlertTriangle, Sparkles, Zap, Trophy, Shield, Bell, Settings,
  FileText, Crown, Play, DollarSign, CheckCircle, Clock, Tv, Film,
  Database, Mail, Award, Flame, Target, Radio, Globe
} from 'lucide-react';

interface AdminQuickActionsUltraProps {
  onNavigate: (view: string) => void;
  stats: {
    pendingTracks: number;
    pendingVideos: number;
    pendingTickets: number;
    pendingWithdrawals: number;
    pendingKYC: number;
  };
}

export default function AdminQuickActionsUltra({ onNavigate, stats }: AdminQuickActionsUltraProps) {
  const actions = [
    {
      id: 'tracks',
      title: 'Music Tracks',
      description: 'Review & approve music',
      icon: Music,
      color: 'from-purple-500 to-pink-500',
      glow: 'shadow-purple-500/30',
      badge: stats.pendingTracks,
      badgeColor: 'bg-yellow-500'
    },
    {
      id: 'users',
      title: 'User Management',
      description: 'Manage artists & labels',
      icon: Users,
      color: 'from-blue-500 to-cyan-500',
      glow: 'shadow-blue-500/30',
      badge: null,
      badgeColor: ''
    },
    {
      id: 'videos',
      title: 'Video Content',
      description: 'Review video uploads',
      icon: Video,
      color: 'from-red-500 to-orange-500',
      glow: 'shadow-red-500/30',
      badge: stats.pendingVideos,
      badgeColor: 'bg-red-500'
    },
    {
      id: 'support',
      title: 'Support Tickets',
      description: 'Handle user queries',
      icon: MessageSquare,
      color: 'from-green-500 to-emerald-500',
      glow: 'shadow-green-500/30',
      badge: stats.pendingTickets,
      badgeColor: 'bg-green-500'
    },
    {
      id: 'withdrawals',
      title: 'Withdrawals',
      description: 'Process payments',
      icon: Wallet,
      color: 'from-yellow-500 to-amber-500',
      glow: 'shadow-yellow-500/30',
      badge: stats.pendingWithdrawals,
      badgeColor: 'bg-yellow-500'
    },
    {
      id: 'kyc',
      title: 'KYC Requests',
      description: 'Verify documents',
      icon: Lock,
      color: 'from-indigo-500 to-purple-500',
      glow: 'shadow-indigo-500/30',
      badge: stats.pendingKYC,
      badgeColor: 'bg-indigo-500'
    },
    {
      id: 'streaming',
      title: 'Streaming Data',
      description: 'View analytics',
      icon: BarChart3,
      color: 'from-cyan-500 to-blue-500',
      glow: 'shadow-cyan-500/30',
      badge: null,
      badgeColor: ''
    },
    {
      id: 'delete-all',
      title: 'Delete Options',
      description: 'Manage data cleanup',
      icon: AlertTriangle,
      color: 'from-red-600 to-red-500',
      glow: 'shadow-red-500/30',
      badge: null,
      badgeColor: ''
    },
    {
      id: 'certificates',
      title: 'Certificates',
      description: 'Issue & manage',
      icon: Award,
      color: 'from-amber-500 to-orange-500',
      glow: 'shadow-amber-500/30',
      badge: null,
      badgeColor: ''
    },
    {
      id: 'notifications',
      title: 'Notifications',
      description: 'Send to users',
      icon: Bell,
      color: 'from-pink-500 to-rose-500',
      glow: 'shadow-pink-500/30',
      badge: null,
      badgeColor: ''
    },
    {
      id: 'verification',
      title: 'Verification',
      description: 'Verify artists',
      icon: Shield,
      color: 'from-teal-500 to-cyan-500',
      glow: 'shadow-teal-500/30',
      badge: null,
      badgeColor: ''
    },
    {
      id: 'settings',
      title: 'Settings',
      description: 'Platform config',
      icon: Settings,
      color: 'from-gray-500 to-slate-500',
      glow: 'shadow-gray-500/30',
      badge: null,
      badgeColor: ''
    }
  ];

  return (
    <Card className="relative overflow-hidden bg-gradient-to-br from-slate-900/90 to-slate-800/50 border-white/10">
      {/* Animated background */}
      <div className="absolute inset-0">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500 via-pink-500 to-cyan-500 animate-gradient-x" />
        <div className="absolute -top-20 -right-20 w-40 h-40 bg-purple-500/10 rounded-full blur-3xl animate-blob" />
        <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-cyan-500/10 rounded-full blur-3xl animate-blob animation-delay-2000" />
      </div>

      <CardHeader className="relative z-10 pb-3">
        <CardTitle className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-lg shadow-purple-500/30">
            <Zap className="w-5 h-5 text-white" />
          </div>
          Quick Actions
          <Sparkles className="w-4 h-4 text-yellow-400 animate-pulse" />
          <Badge className="ml-auto bg-gradient-to-r from-purple-500/20 to-pink-500/20 text-purple-400 border-purple-500/30 text-xs">
            <Crown className="w-3 h-3 mr-1" />
            Admin
          </Badge>
        </CardTitle>
      </CardHeader>

      <CardContent className="relative z-10">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {actions.map((action, index) => (
            <button
              key={action.id}
              onClick={() => onNavigate(action.id)}
              className="group relative animate-fade-in"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <div className={`relative overflow-hidden rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 transition-all duration-500 hover:scale-105 hover:${action.glow} hover:shadow-xl p-3`}>
                {/* Gradient overlay on hover */}
                <div className={`absolute inset-0 bg-gradient-to-br ${action.color} opacity-0 group-hover:opacity-20 transition-opacity duration-500`} />
                
                {/* Badge */}
                {action.badge !== null && action.badge > 0 && (
                  <Badge className={`absolute -top-1 -right-1 ${action.badgeColor} text-white text-[10px] px-1.5 py-0.5 font-bold animate-pulse shadow-lg`}>
                    {action.badge > 9 ? '9+' : action.badge}
                  </Badge>
                )}
                
                {/* Icon */}
                <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-br ${action.color} flex items-center justify-center mx-auto mb-2 shadow-lg group-hover:scale-110 group-hover:rotate-6 transition-all duration-300`}>
                  <action.icon className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                </div>
                
                {/* Title & Description */}
                <p className="text-white text-xs sm:text-sm font-medium text-center truncate group-hover:text-purple-300 transition-colors">
                  {action.title}
                </p>
                <p className="text-gray-400 text-[10px] text-center truncate hidden sm:block">
                  {action.description}
                </p>
              </div>
            </button>
          ))}
        </div>

        {/* Stats Bar */}
        <div className="mt-4 p-3 rounded-xl bg-gradient-to-r from-purple-500/10 via-pink-500/10 to-cyan-500/10 border border-white/10">
          <div className="flex flex-wrap justify-center gap-4 text-center">
            {[
              { label: 'Pending Tracks', value: stats.pendingTracks, icon: Music, color: 'text-purple-400' },
              { label: 'Pending Videos', value: stats.pendingVideos, icon: Video, color: 'text-red-400' },
              { label: 'Open Tickets', value: stats.pendingTickets, icon: MessageSquare, color: 'text-green-400' },
              { label: 'Withdrawals', value: stats.pendingWithdrawals, icon: Wallet, color: 'text-yellow-400' },
              { label: 'KYC Pending', value: stats.pendingKYC, icon: Lock, color: 'text-indigo-400' },
            ].map((item, index) => (
              <div key={index} className="flex items-center gap-2">
                <item.icon className={`w-4 h-4 ${item.color}`} />
                <span className="text-white font-bold text-sm">{item.value}</span>
                <span className="text-gray-400 text-xs hidden sm:inline">{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      </CardContent>

      <style>{`
        @keyframes gradient-x {
          0%, 100% { transform: translateX(-100%); }
          50% { transform: translateX(100%); }
        }
        .animate-gradient-x {
          animation: gradient-x 3s ease infinite;
        }
        @keyframes blob {
          0%, 100% { transform: translate(0, 0) scale(1); }
          25% { transform: translate(20px, -30px) scale(1.1); }
          50% { transform: translate(-20px, 20px) scale(0.9); }
          75% { transform: translate(30px, 10px) scale(1.05); }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fade-in 0.4s ease-out forwards;
        }
      `}</style>
    </Card>
  );
}
