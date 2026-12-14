// @ts-nocheck
import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  TrendingUp, Users, Music, DollarSign, Play, Eye, ArrowUpRight,
  Zap, Flame, Crown, Star, Award, Shield, Target, Bell, Megaphone,
  Headphones, Radio, Youtube, Globe, BarChart3, Calendar, Clock,
  CheckCircle, AlertCircle, Sparkles, Gift, Heart, Trophy, Medal,
  Gem, Rocket, Sunrise, Waves, Music2, Mic, AlertTriangle
} from 'lucide-react';

interface QuickActionCard {
  id: string;
  title: string;
  description: string;
  icon: React.ElementType;
  color: string;
  count?: number;
  onClick: () => void;
  isHot?: boolean;
  isNew?: boolean;
}

interface AdminQuickActionsGridProps {
  onAction: (action: string) => void;
  pendingCounts?: {
    tracks?: number;
    kyc?: number;
    withdrawals?: number;
    tickets?: number;
    videos?: number;
    certificates?: number;
    forms?: number;
    takedowns?: number;
    copyright?: number;
  };
}

export default function AdminQuickActionsGrid({
  onAction,
  pendingCounts = {}
}: AdminQuickActionsGridProps) {
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);

  const quickActions: QuickActionCard[] = [
    {
      id: 'tracks',
      title: 'Review Tracks',
      description: 'Approve or reject pending music',
      icon: Music,
      color: 'from-violet-500 via-purple-500 to-fuchsia-500',
      count: pendingCounts.tracks,
      isHot: true
    },
    {
      id: 'kyc',
      title: 'KYC Verification',
      description: 'Verify user documents',
      icon: Shield,
      color: 'from-amber-500 via-orange-500 to-red-500',
      count: pendingCounts.kyc,
      isHot: true
    },
    {
      id: 'withdrawals',
      title: 'Process Withdrawals',
      description: 'Handle payment requests',
      icon: DollarSign,
      color: 'from-green-500 via-emerald-500 to-teal-500',
      count: pendingCounts.withdrawals,
      isHot: true
    },
    {
      id: 'users',
      title: 'Manage Users',
      description: 'View all artists and labels',
      icon: Users,
      color: 'from-blue-500 via-cyan-500 to-sky-500',
      isNew: true
    },
    {
      id: 'certificates',
      title: 'Certificates',
      description: 'Issue official certificates',
      icon: Award,
      color: 'from-yellow-500 via-amber-500 to-orange-500',
      count: pendingCounts.certificates,
      isNew: true
    },
    {
      id: 'enhanced-forms',
      title: 'Enhanced Forms',
      description: '8+ form templates',
      icon: Sparkles,
      color: 'from-pink-500 via-rose-500 to-red-500',
      count: pendingCounts.forms,
      isHot: true,
      isNew: true
    },
    {
      id: 'support',
      title: 'Support Tickets',
      description: 'Reply to user queries',
      icon: Headphones,
      color: 'from-indigo-500 via-purple-500 to-violet-500',
      count: pendingCounts.tickets,
      isHot: true
    },
    {
      id: 'videos',
      title: 'Video Review',
      description: 'Approve video content',
      icon: Youtube,
      color: 'from-red-500 via-rose-500 to-pink-500',
      count: pendingCounts.videos
    },
    {
      id: 'notifications',
      title: 'Send Notification',
      description: 'Broadcast to users',
      icon: Megaphone,
      color: 'from-cyan-500 via-blue-500 to-indigo-500',
      isNew: true
    },
    {
      id: 'analytics',
      title: 'Platform Analytics',
      description: 'View detailed stats',
      icon: BarChart3,
      color: 'from-purple-500 via-violet-500 to-fuchsia-500',
      isNew: true
    },
    {
      id: 'takedowns',
      title: 'Takedown Requests',
      description: 'Handle removal requests',
      icon: AlertTriangle,
      color: 'from-red-500 via-orange-500 to-yellow-500',
      count: pendingCounts.takedowns
    },
    {
      id: 'copyright',
      title: 'Copyright Claims',
      description: 'Review IP claims',
      icon: Crown,
      color: 'from-yellow-500 via-amber-500 to-orange-500',
      count: pendingCounts.copyright
    },
    {
      id: 'streaming',
      title: 'Streaming Stats',
      description: 'Platform performance',
      icon: Radio,
      color: 'from-green-500 via-teal-500 to-emerald-500',
      isNew: true
    }
  ];

  return (
    <Card className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-purple-900/10 to-slate-900 border-purple-500/20">
      {/* Animated border gradient */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-r from-violet-500 via-purple-500 via-pink-500 via-red-500 via-orange-500 via-yellow-500 via-green-500 via-emerald-500 via-cyan-500 to-blue-500 opacity-20 animate-gradient-shift" />
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900/90 to-slate-900/90 backdrop-blur-sm" />
      </div>

      <CardContent className="p-6 relative z-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-500 via-purple-500 to-fuchsia-500 flex items-center justify-center shadow-lg shadow-purple-500/30 animate-pulse">
              <Zap className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">Quick Actions</h2>
              <p className="text-gray-400 text-sm">Platform management at a glance</p>
            </div>
          </div>
          <Badge className="bg-gradient-to-r from-violet-500/20 to-purple-500/20 text-purple-400 border-purple-500/30">
            {quickActions.length} Actions Available
          </Badge>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
          {quickActions.map((action, index) => {
            const Icon = action.icon;
            const isHovered = hoveredCard === action.id;

            return (
              <button
                key={action.id}
                onClick={() => onAction(action.id)}
                onMouseEnter={() => setHoveredCard(action.id)}
                onMouseLeave={() => setHoveredCard(null)}
                className="group relative"
              >
                {/* Card */}
                <div className={`relative overflow-hidden rounded-2xl border transition-all duration-300 ${
                  isHovered
                    ? `border-transparent bg-gradient-to-br ${action.color} shadow-2xl scale-105`
                    : 'border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/10'
                }`}>
                  {/* Background gradient on hover */}
                  <div className={`absolute inset-0 bg-gradient-to-br ${action.color} opacity-0 group-hover:opacity-100 transition-opacity duration-300`} />
                  
                  {/* Shine effect */}
                  <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                  <div className="relative p-4">
                    {/* Icon */}
                    <div className={`w-14 h-14 rounded-xl flex items-center justify-center mx-auto mb-3 transition-all duration-300 ${
                      isHovered ? 'scale-110 rotate-3' : 'scale-100'
                    }`}>
                      <div className={`w-full h-full rounded-xl bg-gradient-to-br ${action.color} flex items-center justify-center shadow-lg`}>
                        <Icon className={`w-7 h-7 text-white ${isHovered ? 'animate-bounce' : ''}`} />
                      </div>
                    </div>

                    {/* Badge indicators */}
                    <div className="flex justify-center gap-1 mb-2">
                      {action.count !== undefined && action.count > 0 && (
                        <Badge className={`${action.count > 10 ? 'bg-red-500' : 'bg-orange-500'} text-white text-xs px-2 py-0.5 animate-pulse`}>
                          {action.count}
                        </Badge>
                      )}
                      {action.isHot && (
                        <Badge className="bg-gradient-to-r from-orange-500 to-red-500 text-white text-xs px-2 py-0.5 flex items-center gap-1">
                          <Flame className="w-3 h-3" />
                          HOT
                        </Badge>
                      )}
                      {action.isNew && (
                        <Badge className="bg-gradient-to-r from-green-500 to-emerald-500 text-white text-xs px-2 py-0.5 flex items-center gap-1">
                          <Sparkles className="w-3 h-3" />
                          NEW
                        </Badge>
                      )}
                    </div>

                    {/* Title & Description */}
                    <p className={`text-sm font-semibold mb-1 transition-colors ${
                      isHovered ? 'text-white' : 'text-white'
                    }`}>
                      {action.title}
                    </p>
                    <p className={`text-xs transition-colors ${
                      isHovered ? 'text-white/80' : 'text-gray-400'
                    }`}>
                      {action.description}
                    </p>

                    {/* Arrow indicator */}
                    <div className={`mt-3 flex justify-center transition-all duration-300 ${
                      isHovered ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
                    }`}>
                      <div className={`w-8 h-8 rounded-full bg-white/20 flex items-center justify-center backdrop-blur-sm`}>
                        <ArrowUpRight className="w-4 h-4 text-white" />
                      </div>
                    </div>
                  </div>

                  {/* Corner accent */}
                  {isHovered && (
                    <div className={`absolute top-0 right-0 w-16 h-16 bg-gradient-to-br ${action.color} opacity-30 rounded-bl-full`} />
                  )}
                </div>

                {/* Glow effect */}
                {isHovered && (
                  <div className={`absolute -inset-1 bg-gradient-to-br ${action.color} opacity-30 blur-xl -z-10 rounded-2xl animate-pulse`} />
                )}
              </button>
            );
          })}
        </div>

        {/* Bottom stats bar */}
        <div className="mt-6 p-4 rounded-xl bg-gradient-to-r from-violet-500/10 via-purple-500/10 to-fuchsia-500/10 border border-white/10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-green-500/20 to-emerald-500/20 flex items-center justify-center">
                  <CheckCircle className="w-4 h-4 text-green-400" />
                </div>
                <div>
                  <p className="text-xs text-gray-400">System Status</p>
                  <p className="text-sm font-semibold text-green-400">Online</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500/20 to-cyan-500/20 flex items-center justify-center">
                  <Trophy className="w-4 h-4 text-blue-400" />
                </div>
                <div>
                  <p className="text-xs text-gray-400">Active Users</p>
                  <p className="text-sm font-semibold text-blue-400">Connected</p>
                </div>
              </div>
            </div>

            <div className="hidden sm:flex items-center gap-2 text-gray-400 text-xs">
              <Sparkles className="w-4 h-4 text-purple-400" />
              <span>Enhanced Admin Panel v2.0</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
