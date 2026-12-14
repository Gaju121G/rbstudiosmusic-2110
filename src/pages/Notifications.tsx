// @ts-nocheck
import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Bell, CheckCircle, Music, DollarSign, AlertCircle, Info, Check, Trash2, Gift, Star, Award, Clock, TrendingUp, Zap, Shield, X, Users, Smartphone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import db from '@/lib/shared/kliv-database.js';
import auth from '@/lib/shared/kliv-auth.js';
import WhatsAppConnectCard from '@/components/WhatsAppConnectCard';
import TelegramConnectCard from '@/components/TelegramConnectCard';

interface Notification {
  _row_id: number;
  type: string;
  title: string;
  message: string;
  read: number;
  is_read?: number;
  _created_at: number;
}

const notificationIcons: Record<string, typeof CheckCircle> = {
  // Basic
  info: Info,
  announcement: Bell,
  alert: AlertCircle,
  welcome: Star,
  reminder: Clock,
  
  // Track
  track_approved: CheckCircle,
  track_rejected: X,
  new_release: Music,
  track_pending: Clock,
  track_live: CheckCircle,
  track_update_needed: AlertCircle,
  
  // Distribution
  distribution_started: Bell,
  distribution_complete: CheckCircle,
  distribution_failed: X,
  spotify_live: Music,
  apple_live: Music,
  jiosaavn_live: Music,
  youtube_live: Music,
  
  // Payments
  payment_received: DollarSign,
  withdrawal_approved: CheckCircle,
  withdrawal_rejected: X,
  withdrawal_pending: Clock,
  withdrawal_processing: Clock,
  royalty_available: TrendingUp,
  royalty_statement: DollarSign,
  
  // KYC
  kyc_approved: CheckCircle,
  kyc_rejected: X,
  kyc_pending: Clock,
  kyc_required: AlertCircle,
  verification_complete: CheckCircle,
  
  // User
  user_verified: CheckCircle,
  user_blocked: Shield,
  profile_incomplete: AlertCircle,
  
  // Agreement
  agreement_required: AlertCircle,
  agreement_signed: CheckCircle,
  agreement_expiring: Clock,
  
  // Platform
  maintenance: AlertCircle,
  feature_update: Zap,
  system_upgrade: Zap,
  
  // Promotion
  promotion: Gift,
  special_offer: Star,
  discount_available: DollarSign,
  festival_offer: Star,
  
  // Achievement
  milestone: Award,
  top_artist: Star,
  achievement: Award,
  streams_milestone: Music,
  earnings_milestone: DollarSign,
  first_release: Star,
  trending: TrendingUp,
  viral: Zap,
  chart_entry: Award,
  
  // Analytics
  analytics_report: TrendingUp,
  performance_update: TrendingUp,
  weekly_summary: Bell,
  monthly_report: Bell,
  
  // Compliance
  policy_update: Info,
  copyright_claim: Shield,
  
  // Support
  support_ticket: AlertCircle,
  ticket_resolved: CheckCircle,
  feedback_request: Star,
  
  // Video
  video_approved: CheckCircle,
  video_rejected: X,
  video_live: CheckCircle,
  
  // Custom
  personal_message: Bell,
  admin_note: Bell,
  custom: Info
};

const notificationColors: Record<string, string> = {
  // Basic
  info: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  announcement: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  alert: 'bg-red-500/20 text-red-400 border-red-500/30',
  welcome: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
  reminder: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
  
  // Track
  track_approved: 'bg-green-500/20 text-green-400 border-green-500/30',
  track_rejected: 'bg-red-500/20 text-red-400 border-red-500/30',
  new_release: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
  track_pending: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  track_live: 'bg-green-500/20 text-green-400 border-green-500/30',
  track_update_needed: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  
  // Distribution
  distribution_started: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  distribution_complete: 'bg-green-500/20 text-green-400 border-green-500/30',
  distribution_failed: 'bg-red-500/20 text-red-400 border-red-500/30',
  spotify_live: 'bg-green-500/20 text-green-400 border-green-500/30',
  apple_live: 'bg-pink-500/20 text-pink-400 border-pink-500/30',
  jiosaavn_live: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
  youtube_live: 'bg-red-500/20 text-red-400 border-red-500/30',
  
  // Payments
  payment_received: 'bg-green-500/20 text-green-400 border-green-500/30',
  withdrawal_approved: 'bg-green-500/20 text-green-400 border-green-500/30',
  withdrawal_rejected: 'bg-red-500/20 text-red-400 border-red-500/30',
  withdrawal_pending: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  withdrawal_processing: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  royalty_available: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
  royalty_statement: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30',
  
  // KYC
  kyc_approved: 'bg-green-500/20 text-green-400 border-green-500/30',
  kyc_rejected: 'bg-red-500/20 text-red-400 border-red-500/30',
  kyc_pending: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  kyc_required: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
  verification_complete: 'bg-green-500/20 text-green-400 border-green-500/30',
  
  // User
  user_verified: 'bg-green-500/20 text-green-400 border-green-500/30',
  user_blocked: 'bg-red-500/20 text-red-400 border-red-500/30',
  profile_incomplete: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  
  // Agreement
  agreement_required: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
  agreement_signed: 'bg-green-500/20 text-green-400 border-green-500/30',
  agreement_expiring: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  
  // Platform
  maintenance: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
  feature_update: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30',
  system_upgrade: 'bg-violet-500/20 text-violet-400 border-violet-500/30',
  
  // Promotion
  promotion: 'bg-pink-500/20 text-pink-400 border-pink-500/30',
  special_offer: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
  discount_available: 'bg-green-500/20 text-green-400 border-green-500/30',
  festival_offer: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
  
  // Achievement
  milestone: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  top_artist: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
  achievement: 'bg-pink-500/20 text-pink-400 border-pink-500/30',
  streams_milestone: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
  earnings_milestone: 'bg-green-500/20 text-green-400 border-green-500/30',
  first_release: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
  trending: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
  viral: 'bg-red-500/20 text-red-400 border-red-500/30',
  chart_entry: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  
  // Analytics
  analytics_report: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  performance_update: 'bg-green-500/20 text-green-400 border-green-500/30',
  weekly_summary: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30',
  monthly_report: 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30',
  
  // Compliance
  policy_update: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  copyright_claim: 'bg-red-500/20 text-red-400 border-red-500/30',
  
  // Support
  support_ticket: 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30',
  ticket_resolved: 'bg-green-500/20 text-green-400 border-green-500/30',
  feedback_request: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
  
  // Video
  video_approved: 'bg-green-500/20 text-green-400 border-green-500/30',
  video_rejected: 'bg-red-500/20 text-red-400 border-red-500/30',
  video_live: 'bg-green-500/20 text-green-400 border-green-500/30',
  
  // Custom
  personal_message: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
  admin_note: 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30',
  custom: 'bg-gray-500/20 text-gray-400 border-gray-500/30'
};

const Notifications = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [smsPhone, setSmsPhone] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const user = await auth.getUser();
        if (!user) return;
        const uid = user.userUuid || user.uuid;
        const profiles = await db.query('user_profiles', { user_id: `eq.${uid}` }) || [];
        const ph = String(profiles?.[0]?.phone || '').trim();
        setSmsPhone(ph.length >= 10 ? ph : '');
      } catch { setSmsPhone(''); }
    })();
  }, []);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const user = await auth.getUser();
        if (!user) return;
        
        const userId = user.userUuid || user.uuid;
        let allNotifs: Notification[] = [];
        
        // Load admin_notifications first (sent by admin to artists)
        try {
          const adminNotifs = await db.query('admin_notifications', {
            user_id: `eq.${userId}`,
            order: '_created_at.desc'
          }) || [];
          allNotifs = [...allNotifs, ...adminNotifs.map((n: { _row_id: number; type: string; title: string; message: string; is_read?: number; _created_at: number }) => ({
            _row_id: n._row_id,
            type: n.type,
            title: n.title,
            message: n.message,
            read: n.is_read || 0,
            _created_at: n._created_at
          }))];
        } catch (e) {
          console.log('Admin notifications not loaded', e);
        }
        
        // Load notifications table as well
        try {
          const data = await db.query('notifications', { 
            user_id: `eq.${userId}`,
            order: '_created_at.desc' 
          }) || [];
          allNotifs = [...allNotifs, ...data];
        } catch (e) {
          console.log('User notifications not loaded');
        }
        
        // Remove duplicates and sort by date
        const uniqueNotifs = allNotifs.filter((notif, index, self) =>
          index === self.findIndex((n) => n._row_id === notif._row_id)
        );
        uniqueNotifs.sort((a, b) => (b._created_at || 0) - (a._created_at || 0));
        setNotifications(uniqueNotifs);
      } catch (error) {
        console.error('Error fetching notifications:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchNotifications();
  }, []);

  const getReadStatus = (n: Notification) => {
    // Check both read and is_read fields (admin_notifications uses is_read)
    return n.read === 1 || n.is_read === 1;
  };

  const markAsRead = async (id: number) => {
    try {
      // Try both tables
      try {
        await db.update('admin_notifications', { _row_id: `eq.${id}` }, { is_read: 1 });
      } catch (e) {
        console.log('Not in admin_notifications', e);
      }
      try {
        await db.update('notifications', { _row_id: `eq.${id}` }, { read: 1 });
      } catch (e) {
        console.log('Not in notifications', e);
      }
      setNotifications(notifications.map(n => n._row_id === id ? { ...n, read: 1 } : n));
    } catch (error) {
      console.error('Error marking as read:', error);
    }
  };

  const markAllAsRead = async () => {
    try {
      const unread = notifications.filter(n => !getReadStatus(n));
      for (const notification of unread) {
        try {
          await db.update('admin_notifications', { _row_id: `eq.${notification._row_id}` }, { is_read: 1 });
        } catch (e) {
          console.log('Trying notifications table', e);
          try {
            await db.update('notifications', { _row_id: `eq.${notification._row_id}` }, { read: 1 });
          } catch (e2) {
            console.log('Could not update notification', e2);
          }
        }
      }
      setNotifications(notifications.map(n => !getReadStatus(n) ? { ...n, read: 1 } : n));
    } catch (error) {
      console.error('Error marking all as read:', error);
    }
  };

  const deleteNotification = async (id: number) => {
    try {
      try {
        await db.delete('admin_notifications', { _row_id: `eq.${id}` });
      } catch (e) {
        console.log('Trying notifications table', e);
        try {
          await db.delete('notifications', { _row_id: `eq.${id}` });
        } catch (e2) {
          console.log('Could not delete notification', e2);
        }
      }
      setNotifications(notifications.filter(n => n._row_id !== id));
    } catch (error) {
      console.error('Error deleting notification:', error);
    }
  };

  const filteredNotifications = filter === 'unread' 
    ? notifications.filter(n => !getReadStatus(n))
    : notifications;

  const unreadCount = notifications.filter(n => !getReadStatus(n)).length;

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp * 1000);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fadeIn">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500/30 to-pink-500/30 flex items-center justify-center">
                <Bell className="w-6 h-6 text-purple-400" />
              </div>
              {unreadCount > 0 && (
                <div className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center text-xs text-white font-bold animate-pulse">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </div>
              )}
            </div>
            <div>
              <h1 className="text-2xl font-display font-bold text-white">Notifications</h1>
              <p className="text-gray-400 mt-1">Stay updated on your music career</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={markAllAsRead}
              disabled={unreadCount === 0}
              variant="outline"
              className="border-purple-500/50 hover:bg-purple-500/10"
            >
              <Check className="w-4 h-4 mr-2" />
              Mark All Read
            </Button>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2">
          <Button
            onClick={() => setFilter('all')}
            variant={filter === 'all' ? 'default' : 'outline'}
            className={filter === 'all' ? 'bg-gradient-to-r from-purple-600 to-pink-600' : 'border-white/20'}
          >
            All ({notifications.length})
          </Button>
          <Button
            onClick={() => setFilter('unread')}
            variant={filter === 'unread' ? 'default' : 'outline'}
            className={filter === 'unread' ? 'bg-gradient-to-r from-purple-600 to-pink-600' : 'border-white/20'}
          >
            Unread ({unreadCount})
          </Button>
        </div>

        {/* Update Channels — FREE automatic WhatsApp + Telegram (setup yahin hota hai) */}
        <div className="grid md:grid-cols-2 gap-4 items-start" data-testid="notify-channels-cards">
          <WhatsAppConnectCard />
          <TelegramConnectCard />
        </div>

        {/* SMS Alerts — automatic company SMS ka status */}
        <Card className="glass-morphism border-emerald-500/25 overflow-hidden">
          <div className="p-4 flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500/30 to-green-500/20 flex items-center justify-center shrink-0">
              <Smartphone className="w-6 h-6 text-emerald-400" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-white flex items-center gap-2">
                SMS Alerts
                <Badge className="bg-emerald-500/20 text-emerald-400 border-0">Automatic</Badge>
              </h3>
              <p className="text-xs text-gray-400 mt-0.5 leading-relaxed">
                {smsPhone === null
                  ? 'Status load ho raha hai…'
                  : smsPhone
                    ? <>Active on <span className="text-emerald-300 font-semibold">+91 ****{smsPhone.replace(/\D/g, '').slice(-4)}</span> — OTP, withdrawal paid/reject, song approve, release live aur birthday wish sab is number par SMS aayenge (Royal Banjara Studio ke naam se).</>
                    : <>Phone number add karein (Profile page) — phir OTP, payment aur release ke sab updates SMS par bhi aayenge, company ke naam se.</>}
              </p>
            </div>
          </div>
        </Card>

        {/* Notifications List */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : filteredNotifications.length === 0 ? (
          <Card className="glass-morphism p-12 text-center">
            <Bell className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">No notifications</h3>
            <p className="text-gray-400">
              {filter === 'unread' ? 'No unread notifications' : 'Your notifications will appear here'}
            </p>
          </Card>
        ) : (
          <div className="space-y-3">
            {filteredNotifications.map((notification) => {
              const Icon = notificationIcons[notification.type] || Info;
              const colorClass = notificationColors[notification.type] || notificationColors.info;
              const isUnread = !getReadStatus(notification);

              return (
                <Card
                  key={notification._row_id}
                  className={`bg-white/5 border hover:bg-white/10 transition-all hover:scale-[1.01] ${
                    isUnread ? 'border-purple-500/50 shadow-lg shadow-purple-500/10' : 'border-white/10'
                  }`}
                >
                  <div className="p-4">
                    <div className="flex items-start gap-4">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${colorClass}`}>
                        <Icon className="w-6 h-6" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2 mb-1">
                          <h3 className={`font-semibold ${isUnread ? 'text-white' : 'text-gray-300'}`}>
                            {notification.title}
                          </h3>
                          {isUnread && (
                            <Badge className="bg-purple-500/20 text-purple-400 animate-pulse">New</Badge>
                          )}
                        </div>
                        <p className="text-sm text-gray-400 mb-2">{notification.message}</p>
                        <div className="flex items-center justify-between">
                          <p className="text-xs text-gray-500">{formatDate(notification._created_at)}</p>
                          <div className="flex gap-2">
                            {isUnread && (
                              <Button
                                onClick={() => markAsRead(notification._row_id)}
                                size="sm"
                                variant="ghost"
                                className="h-7 text-xs text-purple-400 hover:text-purple-300"
                              >
                                Mark as read
                              </Button>
                            )}
                            <Button
                              onClick={() => deleteNotification(notification._row_id)}
                              size="sm"
                              variant="ghost"
                              className="h-7 text-xs text-red-400 hover:text-red-300"
                            >
                              <Trash2 className="w-3 h-3" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Notifications;
