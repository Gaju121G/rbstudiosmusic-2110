// @ts-nocheck
import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Music, Users, Shield, DollarSign, Megaphone, BarChart3, Headphones,
  Video, Tv, Film, Award, FileText, Sparkles, Zap, Flame, Crown,
  Globe, Bell, AlertTriangle, MessageSquare, RefreshCw, Settings,
  CheckCircle, TrendingUp, Target, Database, Bot,
  Building2, Mic2, Radio, Youtube, Instagram, Facebook, Twitter,
  ShieldCheck, Fingerprint, FileSignature, Heart, Share2, Link2,
  Calendar, Clock, Eye, Download, Upload, Play, Pause, SkipForward,
  ShoppingCart, Store, Tag, Ticket, Percent, Gift, Trophy, Medal,
  Gem, Rocket, Sunrise, Waves, Newspaper, BookOpen, GraduationCap,
  PenTool, Palette, Brush, Camera, Image as ImageIcon, Wallet,
  Smartphone, Zap as ZapIcon, Mail, Cake, Send
} from 'lucide-react';

interface AdminQuickActionItem {
  id: string;
  title: string;
  description: string;
  icon: React.ElementType;
  color: string;
  count?: number;
  isHot?: boolean;
  isNew?: boolean;
  isComingSoon?: boolean;
  comingSoonText?: string;
  onClick: () => void;
}

interface AdminEnhancedQuickActionsProps {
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
    webseries?: number;
    films?: number;
    artistRequests?: number;
    notifications?: number;
  };
}

export default function AdminEnhancedQuickActions({
  onAction,
  pendingCounts = {}
}: AdminEnhancedQuickActionsProps) {
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);

  const quickActions: AdminQuickActionItem[] = [
    // Core Management
    {
      id: 'tracks',
      title: 'Track Review',
      description: 'Approve/reject submissions',
      icon: Music,
      color: 'from-violet-500 via-purple-500 to-fuchsia-500',
      count: pendingCounts.tracks,
      isHot: true,
      onClick: () => onAction('tracks')
    },
    {
      id: 'users',
      title: 'User Management',
      description: 'Artists & labels',
      icon: Users,
      color: 'from-blue-500 via-cyan-500 to-sky-500',
      onClick: () => onAction('users')
    },
    {
      id: 'kyc',
      title: 'KYC Verification',
      description: 'Document verification',
      icon: ShieldCheck,
      color: 'from-amber-500 via-orange-500 to-red-500',
      count: pendingCounts.kyc,
      isHot: true,
      onClick: () => onAction('kyc')
    },
    {
      id: 'withdrawals',
      title: 'Withdrawals',
      description: 'Process payments',
      icon: DollarSign,
      color: 'from-green-500 via-emerald-500 to-teal-500',
      count: pendingCounts.withdrawals,
      isHot: true,
      onClick: () => onAction('withdrawals')
    },
    {
      id: 'certificates',
      title: 'Certificates',
      description: 'Issue official docs',
      icon: Award,
      color: 'from-yellow-500 via-amber-500 to-orange-500',
      count: pendingCounts.certificates,
      isNew: true,
      onClick: () => onAction('certificates')
    },
    {
      id: 'enhanced-forms',
      title: 'Enhanced Forms',
      description: '8+ form templates',
      icon: FileSignature,
      color: 'from-pink-500 via-rose-500 to-red-500',
      count: pendingCounts.forms,
      isHot: true,
      isNew: true,
      onClick: () => onAction('enhanced-forms')
    },
    
    // Communication
    {
      id: 'support',
      title: 'Support Tickets',
      description: 'User queries',
      icon: Headphones,
      color: 'from-indigo-500 via-purple-500 to-violet-500',
      count: pendingCounts.tickets,
      isHot: true,
      onClick: () => onAction('support')
    },
    {
      id: 'notifications',
      title: 'Notifications',
      description: 'Broadcast messages',
      icon: Megaphone,
      color: 'from-cyan-500 via-blue-500 to-indigo-500',
      count: pendingCounts.notifications,
      isNew: true,
      onClick: () => onAction('notifications')
    },
    {
      id: 'notification-templates',
      title: 'Quick Templates',
      description: 'Pre-made messages',
      icon: Sparkles,
      color: 'from-violet-500 via-purple-500 to-fuchsia-500',
      isNew: true,
      onClick: () => onAction('notification-templates')
    },
    
    // Content Management
    {
      id: 'videos',
      title: 'Video Review',
      description: 'Music video approval',
      icon: Video,
      color: 'from-red-500 via-rose-500 to-pink-500',
      count: pendingCounts.videos,
      onClick: () => onAction('videos')
    },
    {
      id: 'webseries',
      title: 'Web Series',
      description: 'Series content',
      icon: Tv,
      color: 'from-purple-500 via-violet-500 to-fuchsia-500',
      count: pendingCounts.webseries,
      isNew: true,
      onClick: () => onAction('webseries')
    },
    {
      id: 'films',
      title: 'Film Distribution',
      description: 'Movie content',
      icon: Film,
      color: 'from-amber-500 via-yellow-500 to-orange-500',
      count: pendingCounts.films,
      isComingSoon: true,
      comingSoonText: 'Coming Soon',
      onClick: () => onAction('films')
    },
    
    // Legal & Protection
    {
      id: 'takedowns',
      title: 'Takedown Requests',
      description: 'Content removal',
      icon: AlertTriangle,
      color: 'from-red-500 via-orange-500 to-yellow-500',
      count: pendingCounts.takedowns,
      onClick: () => onAction('takedowns')
    },
    {
      id: 'copyright',
      title: 'Copyright Claims',
      description: 'IP protection',
      icon: Shield,
      color: 'from-yellow-500 via-amber-500 to-orange-500',
      count: pendingCounts.copyright,
      onClick: () => onAction('copyright')
    },
    
    // Analytics & Data
    {
      id: 'analytics',
      title: 'Platform Analytics',
      description: 'Detailed statistics',
      icon: BarChart3,
      color: 'from-purple-500 via-violet-500 to-fuchsia-500',
      isNew: true,
      onClick: () => onAction('analytics')
    },
    {
      id: 'streaming-analytics',
      title: 'Streaming Stats',
      description: 'Platform performance',
      icon: Radio,
      color: 'from-green-500 via-teal-500 to-emerald-500',
      isNew: true,
      onClick: () => onAction('streaming-analytics')
    },
    {
      id: 'streaming',
      title: 'Streaming Data',
      description: 'Stream verification',
      icon: TrendingUp,
      color: 'from-blue-500 via-cyan-500 to-sky-500',
      isNew: true,
      onClick: () => onAction('streaming')
    },
    {
      id: 'artist-analytics',
      title: 'Artist Analytics',
      description: 'Artist performance',
      icon: Crown,
      color: 'from-yellow-500 via-amber-500 to-orange-500',
      isNew: true,
      onClick: () => onAction('artist-analytics')
    },
    
    // Advanced Features
    {
      id: 'bulk-actions',
      title: 'Bulk Actions',
      description: 'Batch operations',
      icon: Zap,
      color: 'from-yellow-500 via-amber-500 to-orange-500',
      isNew: true,
      isComingSoon: true,
      comingSoonText: 'Coming Soon',
      onClick: () => onAction('bulk-actions')
    },
    {
      id: 'ai-tools',
      title: 'AI Tools',
      description: 'Smart assistance',
      icon: Bot,
      color: 'from-violet-500 via-fuchsia-500 to-pink-500',
      isNew: true,
      isComingSoon: true,
      comingSoonText: 'Coming Soon',
      onClick: () => onAction('ai-tools')
    },
    {
      id: 'platforms',
      title: 'Platform Management',
      description: 'DSP platforms',
      icon: Globe,
      color: 'from-blue-500 via-indigo-500 to-violet-500',
      isNew: true,
      onClick: () => onAction('platforms')
    },
    {
      id: 'requests',
      title: 'Artist Requests',
      description: 'Special requests',
      icon: MessageSquare,
      color: 'from-sky-500 via-blue-500 to-indigo-500',
      count: pendingCounts.artistRequests,
      isNew: true,
      onClick: () => onAction('requests')
    },
    
    // Reports & Settings
    {
      id: 'reports',
      title: 'Reports',
      description: 'Generate reports',
      icon: FileText,
      color: 'from-slate-500 via-gray-500 to-zinc-500',
      onClick: () => onAction('reports')
    },
    {
      id: 'label-forms',
      title: 'Label Forms',
      description: 'Label applications',
      icon: Building2,
      color: 'from-pink-500 via-rose-500 to-red-500',
      isNew: true,
      onClick: () => onAction('label-forms')
    },
    {
      id: 'artist-label-mobile',
      title: 'Mobile Preview',
      description: 'Mobile dashboard',
      icon: Smartphone,
      color: 'from-teal-500 via-cyan-500 to-blue-500',
      isNew: true,
      onClick: () => onAction('artist-label-mobile')
    },
    {
      id: 'settings',
      title: 'Settings',
      description: 'Admin settings',
      icon: Settings,
      color: 'from-gray-500 via-slate-500 to-zinc-500',
      onClick: () => onAction('settings')
    },
    
    // Newsletter & Marketing
    {
      id: 'newsletter-manager',
      title: 'Newsletter',
      description: 'Email subscribers',
      icon: Mail,
      color: 'from-cyan-500 via-blue-500 to-indigo-500',
      isHot: true,
      isNew: true,
      onClick: () => onAction('newsletter-manager')
    },
    {
      id: 'artist-birthday',
      title: 'Artist Birthdays',
      description: 'Birthday wishes',
      icon: Cake,
      color: 'from-pink-500 via-rose-500 to-red-500',
      isNew: true,
      onClick: () => onAction('artist-birthday')
    },
    {
      id: 'email-send',
      title: 'Email Send',
      description: 'Send bulk emails',
      icon: Send,
      color: 'from-emerald-500 via-green-500 to-teal-500',
      isNew: true,
      onClick: () => onAction('email-send')
    },
  ];

  return (
    <Card className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-purple-900/10 to-slate-900 border-purple-500/20">
      {/* Animated border gradient */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-r from-violet-500 via-purple-500 via-pink-500 via-red-500 via-orange-500 via-yellow-500 via-green-500 via-emerald-500 via-cyan-500 to-blue-500 opacity-20 animate-gradient-shift" />
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900/90 to-slate-900/90 backdrop-blur-sm" />
      </div>

      <CardContent className="p-4 sm:p-6 relative z-10">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-500 via-purple-500 to-fuchsia-500 flex items-center justify-center shadow-lg shadow-purple-500/30 animate-pulse">
              <ZapIcon className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-white">Admin Control Center</h2>
              <p className="text-gray-400 text-xs sm:text-sm">Complete platform management</p>
            </div>
          </div>
          <Badge className="bg-gradient-to-r from-violet-500/20 to-purple-500/20 text-purple-400 border-purple-500/30 text-xs">
            {quickActions.length} Actions
          </Badge>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
          {quickActions.map((action) => {
            const Icon = action.icon;
            const isHovered = hoveredCard === action.id;

            return (
              <button
                key={action.id}
                onClick={() => !action.isComingSoon && action.onClick()}
                onMouseEnter={() => setHoveredCard(action.id)}
                onMouseLeave={() => setHoveredCard(null)}
                disabled={action.isComingSoon}
                className={`group relative ${
                  action.isComingSoon ? 'cursor-not-allowed opacity-60' : ''
                }`}
              >
                {/* Card */}
                <div className={`relative overflow-hidden rounded-xl sm:rounded-2xl border p-3 sm:p-4 transition-all duration-300 ${
                  action.isComingSoon
                    ? 'bg-gray-800/40 border-gray-700/50'
                    : isHovered
                    ? `border-transparent bg-gradient-to-br ${action.color} shadow-2xl scale-105`
                    : 'border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/10'
                }`}>
                  {/* Background gradient on hover */}
                  {!action.isComingSoon && (
                    <div className={`absolute inset-0 bg-gradient-to-br ${action.color} opacity-0 group-hover:opacity-100 transition-opacity duration-300`} />
                  )}
                  
                  {/* Shine effect */}
                  {!action.isComingSoon && (
                    <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  )}

                  <div className="relative">
                    {/* Badges */}
                    <div className="absolute top-0 right-0 flex gap-1 flex-wrap">
                      {action.count !== undefined && action.count > 0 && !action.isComingSoon && (
                        <Badge className={`${action.count > 10 ? 'bg-red-500' : 'bg-orange-500'} text-white text-[10px] px-2 py-0.5 animate-pulse`}>
                          {action.count > 99 ? '99+' : action.count}
                        </Badge>
                      )}
                      {action.isHot && !action.isComingSoon && (
                        <Badge className="bg-gradient-to-r from-orange-500 to-red-500 text-white text-[10px] px-2 py-0.5 flex items-center gap-1">
                          <Flame className="w-2.5 h-2.5" />
                          HOT
                        </Badge>
                      )}
                      {action.isNew && !action.isComingSoon && (
                        <Badge className="bg-gradient-to-r from-green-500 to-emerald-500 text-white text-[10px] px-2 py-0.5 flex items-center gap-1">
                          <Sparkles className="w-2.5 h-2.5" />
                          NEW
                        </Badge>
                      )}
                      {action.isComingSoon && (
                        <Badge className="bg-gray-600 text-gray-300 text-[10px] px-2 py-0.5">
                          SOON
                        </Badge>
                      )}
                    </div>

                    {/* Icon */}
                    <div className={`w-12 h-12 sm:w-14 sm:h-14 rounded-xl flex items-center justify-center mx-auto mb-2 sm:mb-3 transition-all duration-300 ${
                      action.isComingSoon
                        ? 'bg-gray-700/50'
                        : isHovered 
                          ? 'scale-110 rotate-6' 
                          : 'scale-100'
                    }`}>
                      <div className={`w-full h-full rounded-xl ${
                        action.isComingSoon
                          ? 'bg-gray-700/50'
                          : `bg-gradient-to-br ${action.color} shadow-lg`
                      } flex items-center justify-center`}>
                        <Icon className={`w-6 h-6 sm:w-7 sm:h-7 ${action.isComingSoon ? 'text-gray-500' : 'text-white'} ${isHovered && !action.isComingSoon ? 'animate-bounce' : ''}`} />
                      </div>
                    </div>

                    {/* Title & Description */}
                    <p className={`text-xs sm:text-sm font-semibold mb-0.5 text-center transition-colors ${
                      action.isComingSoon ? 'text-gray-500' : 'text-white'
                    }`}>
                      {action.title}
                    </p>
                    <p className={`text-[10px] sm:text-xs text-center transition-colors ${
                      action.isComingSoon ? 'text-gray-600' : 'text-gray-400'
                    }`}>
                      {action.description}
                    </p>
                    
                    {action.isComingSoon && action.comingSoonText && (
                      <p className="text-[10px] text-yellow-500 mt-1 text-center font-medium animate-pulse">
                        {action.comingSoonText}
                      </p>
                    )}

                    {/* Arrow indicator */}
                    {!action.isComingSoon && (
                      <div className={`mt-2 sm:mt-3 flex justify-center transition-all duration-300 ${
                        isHovered ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
                      }`}>
                        <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-white/20 flex items-center justify-center backdrop-blur-sm">
                          <svg className="w-3 h-3 sm:w-4 sm:h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                          </svg>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Corner accent */}
                  {isHovered && !action.isComingSoon && (
                    <div className={`absolute top-0 right-0 w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-br ${action.color} opacity-30 rounded-bl-full`} />
                  )}
                </div>

                {/* Glow effect */}
                {isHovered && !action.isComingSoon && (
                  <div className={`absolute -inset-1 bg-gradient-to-br ${action.color} opacity-30 blur-xl -z-10 rounded-xl sm:rounded-2xl animate-pulse`} />
                )}
              </button>
            );
          })}
        </div>

        {/* Bottom Stats Bar */}
        <div className="mt-6 p-3 sm:p-4 rounded-xl bg-gradient-to-r from-violet-500/10 via-purple-500/10 to-fuchsia-500/10 border border-white/10">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4">
            <div className="flex items-center gap-4 sm:gap-6 w-full sm:w-auto">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-green-500/20 to-emerald-500/20 flex items-center justify-center">
                  <CheckCircle className="w-4 h-4 text-green-400" />
                </div>
                <div>
                  <p className="text-[10px] sm:text-xs text-gray-400">System</p>
                  <p className="text-xs sm:text-sm font-semibold text-green-400">Online</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500/20 to-cyan-500/20 flex items-center justify-center">
                  <Crown className="w-4 h-4 text-blue-400" />
                </div>
                <div>
                  <p className="text-[10px] sm:text-xs text-gray-400">Admin</p>
                  <p className="text-xs sm:text-sm font-semibold text-blue-400">Active</p>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-purple-400" />
                </div>
                <div>
                  <p className="text-[10px] sm:text-xs text-gray-400">Features</p>
                  <p className="text-xs sm:text-sm font-semibold text-purple-400">{quickActions.length}</p>
                </div>
              </div>
            </div>

            <div className="hidden sm:flex items-center gap-2 text-gray-400 text-xs">
              <Sparkles className="w-4 h-4 text-purple-400" />
              <span>Royal Banjara Studio Admin v3.5</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
