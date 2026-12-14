// @ts-nocheck
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Send, Bell, UserPlus, DollarSign, FileSignature, Award, Shield, 
  Music, Video, MessageSquare, Download, Upload, Settings, Zap,
  Globe, Megaphone, Gift, Crown, Star, Target, Sparkles, RefreshCw,
  Mail, Phone, Headphones, Radio, BarChart3, Eye, Lock, Unlock, Trash2,
  Copy, ExternalLink, Wallet, CreditCard, FileText, Building2, Users
} from 'lucide-react';

interface QuickAction {
  id: string;
  label: string;
  icon: React.ElementType;
  color: string;
  onClick: () => void;
  badge?: number;
  description?: string;
}

interface AdminQuickActionsEnhancedProps {
  onAction: (action: string) => void;
  pendingCounts?: {
    tracks?: number;
    users?: number;
    kyc?: number;
    withdrawals?: number;
    tickets?: number;
    videos?: number;
    forms?: number;
  };
}

export default function AdminQuickActionsEnhanced({ onAction, pendingCounts = {} }: AdminQuickActionsEnhancedProps) {
  const quickActions: QuickAction[] = [
    {
      id: 'send_notification',
      label: 'Send Notification',
      icon: Bell,
      color: 'from-purple-500 to-pink-500',
      onClick: () => onAction('send_notification'),
      description: 'Send alerts to users'
    },
    {
      id: 'add_user',
      label: 'Add New User',
      icon: UserPlus,
      color: 'from-blue-500 to-cyan-500',
      onClick: () => onAction('add_user'),
      description: 'Create artist/label account'
    },
    {
      id: 'send_form',
      label: 'Send Form',
      icon: FileSignature,
      color: 'from-violet-500 to-purple-500',
      onClick: () => onAction('send_form'),
      badge: pendingCounts.forms,
      description: 'Send forms to artists'
    },
    {
      id: 'add_earnings',
      label: 'Add Earnings',
      icon: DollarSign,
      color: 'from-green-500 to-emerald-500',
      onClick: () => onAction('add_earnings'),
      description: 'Add royalty earnings'
    },
    {
      id: 'review_tracks',
      label: 'Review Tracks',
      icon: Music,
      color: 'from-orange-500 to-amber-500',
      onClick: () => onAction('tracks'),
      badge: pendingCounts.tracks,
      description: 'Approve/reject tracks'
    },
    {
      id: 'review_kyc',
      label: 'Review KYC',
      icon: Shield,
      color: 'from-red-500 to-rose-500',
      onClick: () => onAction('kyc'),
      badge: pendingCounts.kyc,
      description: 'Verify user documents'
    },
    {
      id: 'review_videos',
      label: 'Review Videos',
      icon: Video,
      color: 'from-red-500 to-pink-500',
      onClick: () => onAction('videos'),
      badge: pendingCounts.videos,
      description: 'Approve video content'
    },
    {
      id: 'process_withdrawals',
      label: 'Process Withdrawals',
      icon: Wallet,
      color: 'from-yellow-500 to-orange-500',
      onClick: () => onAction('withdrawals'),
      badge: pendingCounts.withdrawals,
      description: 'Handle payout requests'
    },
    {
      id: 'support_tickets',
      label: 'Support Tickets',
      icon: MessageSquare,
      color: 'from-indigo-500 to-purple-500',
      onClick: () => onAction('support'),
      badge: pendingCounts.tickets,
      description: 'Reply to user queries'
    },
    {
      id: 'certificates',
      label: 'Certificates',
      icon: Award,
      color: 'from-amber-500 to-yellow-500',
      onClick: () => onAction('certificates'),
      description: 'Manage certificates'
    },
    {
      id: 'analytics',
      label: 'View Analytics',
      icon: BarChart3,
      color: 'from-cyan-500 to-blue-500',
      onClick: () => onAction('analytics'),
      description: 'Dashboard insights'
    },
    {
      id: 'settings',
      label: 'Settings',
      icon: Settings,
      color: 'from-gray-500 to-slate-500',
      onClick: () => onAction('settings'),
      description: 'Platform settings'
    }
  ];

  return (
    <Card className="glass-morphism border-white/10 overflow-hidden">
      <div className="h-1 bg-gradient-to-r from-violet-500 via-purple-500 via-pink-500 via-red-500 via-orange-500 via-yellow-500 via-green-500 via-emerald-500 via-cyan-500 to-blue-500" />
      <CardHeader className="pb-2">
        <CardTitle className="text-white flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-lg shadow-purple-500/30">
            <Zap className="w-5 h-5 text-white" />
          </div>
          Quick Actions
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
          {quickActions.map((action, index) => {
            const Icon = action.icon;
            return (
              <button
                key={action.id}
                onClick={action.onClick}
                className="relative group p-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 transition-all duration-300 hover:scale-105 hover:-translate-y-1 text-left animate-fadeIn"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                {/* Glow effect */}
                <div className={`absolute inset-0 rounded-xl bg-gradient-to-br ${action.color} opacity-0 group-hover:opacity-20 transition-opacity duration-300 blur-xl`} />
                
                <div className="relative z-10">
                  <div className="flex items-start justify-between mb-2">
                    <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${action.color} flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                      <Icon className="w-5 h-5 text-white" />
                    </div>
                    {action.badge !== undefined && action.badge > 0 && (
                      <span className="px-2 py-0.5 rounded-full bg-red-500 text-white text-xs font-bold min-w-[20px] text-center animate-pulse">
                        {action.badge}
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-medium text-white group-hover:text-white transition-colors mb-1">
                    {action.label}
                  </p>
                  {action.description && (
                    <p className="text-xs text-gray-400 group-hover:text-gray-300 transition-colors line-clamp-1">
                      {action.description}
                    </p>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
