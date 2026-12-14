// @ts-nocheck
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import {
  Bell, Music, DollarSign, CheckCircle, X, Clock, AlertCircle, Shield,
  Gift, Star, Award, TrendingUp, Zap, Users, Megaphone, Video, Youtube,
  Globe, Calendar, Crown, Sparkles, Heart, Trophy, Target, Rocket, 
  PartyPopper, Flame, Gem, MessageSquare, ThumbsUp, Send, Copy, Edit,
  Plus, Search, Filter, Eye, Trash2, RefreshCw, FileText
} from 'lucide-react';

interface NotificationTemplate {
  id: string;
  name: string;
  category: string;
  type: string;
  title: string;
  message: string;
  icon: React.ElementType;
  color: string;
  tags: string[];
}

interface AdminNotificationTemplatesNewProps {
  onSelectTemplate: (template: NotificationTemplate) => void;
}

export default function AdminNotificationTemplatesNew({ onSelectTemplate }: AdminNotificationTemplatesNewProps) {
  const { toast } = useToast();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showPreview, setShowPreview] = useState(false);
  const [previewTemplate, setPreviewTemplate] = useState<NotificationTemplate | null>(null);

  const templates: NotificationTemplate[] = [
    // 🎵 Track Notifications
    {
      id: 'track-approved-1', name: 'Track Approved', category: 'track', type: 'track_approved',
      title: '🎉 Track Approved!', message: 'Great news! Your track "{track_name}" has been approved and is now being distributed to all platforms.',
      icon: CheckCircle, color: 'from-green-500 to-emerald-500', tags: ['track', 'approval', 'success']
    },
    {
      id: 'track-live-1', name: 'Track Now Live', category: 'track', type: 'track_live',
      title: '🚀 Your Track is Live!', message: 'Your track "{track_name}" is now live on streaming platforms! Start sharing with your fans.',
      icon: Rocket, color: 'from-purple-500 to-pink-500', tags: ['track', 'live', 'distribution']
    },
    {
      id: 'track-rejected-1', name: 'Track Rejected', category: 'track', type: 'track_rejected',
      title: '⚠️ Track Review Update', message: 'Your track "{track_name}" needs some changes. Reason: {reason}. Please update and resubmit.',
      icon: AlertCircle, color: 'from-orange-500 to-red-500', tags: ['track', 'rejection', 'update']
    },
    {
      id: 'track-metadata-1', name: 'Metadata Issue', category: 'track', type: 'track_metadata_issue',
      title: '📝 Metadata Update Required', message: 'Please update the metadata for "{track_name}". Issue: {issue_description}',
      icon: FileText, color: 'from-yellow-500 to-orange-500', tags: ['track', 'metadata', 'fix']
    },
    {
      id: 'track-quality-1', name: 'Quality Issue', category: 'track', type: 'track_quality_issue',
      title: '🎧 Audio Quality Notice', message: 'The audio quality for "{track_name}" needs improvement. Please upload a higher quality file.',
      icon: Music, color: 'from-blue-500 to-cyan-500', tags: ['track', 'quality', 'audio']
    },

    // 🌍 Distribution Notifications
    {
      id: 'dist-spotify-1', name: 'Live on Spotify', category: 'distribution', type: 'spotify_live',
      title: '🟢 Live on Spotify!', message: 'Your music is now streaming on Spotify! Share your Spotify link with fans worldwide.',
      icon: Music, color: 'from-green-500 to-green-600', tags: ['distribution', 'spotify', 'live']
    },
    {
      id: 'dist-apple-1', name: 'Live on Apple Music', category: 'distribution', type: 'apple_live',
      title: '🍎 Live on Apple Music!', message: 'Your music is now available on Apple Music! Millions of listeners can discover you.',
      icon: Music, color: 'from-pink-500 to-rose-500', tags: ['distribution', 'apple', 'live']
    },
    {
      id: 'dist-youtube-1', name: 'Live on YouTube Music', category: 'distribution', type: 'youtube_live',
      title: '🎬 Live on YouTube Music!', message: 'Your track is now on YouTube Music! Start getting views and streams.',
      icon: Youtube, color: 'from-red-500 to-rose-500', tags: ['distribution', 'youtube', 'live']
    },
    {
      id: 'dist-jiosaavn-1', name: 'Live on JioSaavn', category: 'distribution', type: 'jiosaavn_live',
      title: '📱 Live on JioSaavn!', message: 'Your music is now streaming on JioSaavn - India\'s leading music platform!',
      icon: Music, color: 'from-purple-500 to-indigo-500', tags: ['distribution', 'jiosaavn', 'india']
    },
    {
      id: 'dist-complete-1', name: 'Distribution Complete', category: 'distribution', type: 'distribution_complete',
      title: '🌍 Global Distribution Complete!', message: 'Your music is now available on all 150+ streaming platforms worldwide!',
      icon: Globe, color: 'from-blue-500 to-purple-500', tags: ['distribution', 'complete', 'global']
    },

    // 💰 Payment Notifications
    {
      id: 'payment-received-1', name: 'Payment Received', category: 'payment', type: 'payment_received',
      title: '💰 Payment Received!', message: 'You\'ve received ₹{amount} in royalties! Check your earnings dashboard for details.',
      icon: DollarSign, color: 'from-green-500 to-emerald-500', tags: ['payment', 'royalty', 'earnings']
    },
    {
      id: 'withdrawal-approved-1', name: 'Withdrawal Approved', category: 'payment', type: 'withdrawal_approved',
      title: '✅ Withdrawal Approved!', message: 'Your withdrawal request of ₹{amount} has been approved. Amount will be credited within 3-5 business days.',
      icon: CheckCircle, color: 'from-green-500 to-teal-500', tags: ['withdrawal', 'approved', 'bank']
    },
    {
      id: 'royalty-available-1', name: 'Royalty Available', category: 'payment', type: 'royalty_available',
      title: '📈 New Royalties Available!', message: 'You have ₹{amount} in new royalties available for withdrawal. Keep up the great work!',
      icon: TrendingUp, color: 'from-emerald-500 to-green-500', tags: ['royalty', 'earnings', 'available']
    },
    {
      id: 'payment-threshold-1', name: 'Payment Threshold', category: 'payment', type: 'payment_threshold',
      title: '🎯 Minimum Threshold Reached!', message: 'Congratulations! You\'ve reached the minimum withdrawal amount. Request your payout now!',
      icon: Target, color: 'from-green-500 to-lime-500', tags: ['threshold', 'withdrawal', 'milestone']
    },

    // ✅ Verification Notifications
    {
      id: 'kyc-approved-1', name: 'KYC Approved', category: 'verification', type: 'kyc_approved',
      title: '✅ KYC Verified!', message: 'Your KYC verification is complete. You can now access all premium features!',
      icon: Shield, color: 'from-green-500 to-emerald-500', tags: ['kyc', 'verified', 'approved']
    },
    {
      id: 'kyc-pending-1', name: 'KYC Pending', category: 'verification', type: 'kyc_pending',
      title: '⏳ KYC Under Review', message: 'Your KYC documents are being reviewed. We\'ll notify you once verification is complete.',
      icon: Clock, color: 'from-yellow-500 to-orange-500', tags: ['kyc', 'pending', 'review']
    },
    {
      id: 'blue-tick-1', name: 'Blue Tick Verified', category: 'verification', type: 'user_verified',
      title: '✓ Blue Tick Verified!', message: 'Congratulations! You are now a verified artist with the official blue tick badge!',
      icon: CheckCircle, color: 'from-blue-500 to-cyan-500', tags: ['verification', 'bluetick', 'badge']
    },

    // 🏆 Achievement Notifications
    {
      id: 'milestone-streams-1', name: '1K Streams', category: 'achievement', type: 'streams_milestone',
      title: '🎉 1,000 Streams Milestone!', message: 'Amazing! Your music has crossed 1,000 streams. Keep creating awesome music!',
      icon: Trophy, color: 'from-yellow-500 to-amber-500', tags: ['milestone', 'streams', '1k']
    },
    {
      id: 'milestone-streams-2', name: '10K Streams', category: 'achievement', type: 'streams_milestone',
      title: '🔥 10,000 Streams!', message: 'Incredible! You\'ve hit 10K streams! You\'re on fire! 🔥',
      icon: Flame, color: 'from-orange-500 to-red-500', tags: ['milestone', 'streams', '10k']
    },
    {
      id: 'milestone-streams-3', name: '100K Streams', category: 'achievement', type: 'viral',
      title: '💎 100K Streams - Going Viral!', message: 'You\'re going viral! 100,000 streams and counting. You\'re a star! ⭐',
      icon: Gem, color: 'from-purple-500 to-pink-500', tags: ['viral', 'streams', '100k']
    },
    {
      id: 'first-release-1', name: 'First Release', category: 'achievement', type: 'first_release',
      title: '🎤 First Release Celebration!', message: 'Welcome to the music world! Your first track is now live. This is just the beginning!',
      icon: PartyPopper, color: 'from-pink-500 to-purple-500', tags: ['first', 'release', 'celebration']
    },
    {
      id: 'top-artist-1', name: 'Top Artist', category: 'achievement', type: 'top_artist',
      title: '👑 Top Artist of the Month!', message: 'Congratulations! You\'re our top performing artist this month!',
      icon: Crown, color: 'from-yellow-400 to-amber-500', tags: ['top', 'artist', 'monthly']
    },
    {
      id: 'trending-1', name: 'Trending Now', category: 'achievement', type: 'trending',
      title: '📈 You\'re Trending!', message: 'Your music is trending! Streams are increasing rapidly. Keep the momentum going!',
      icon: TrendingUp, color: 'from-green-500 to-cyan-500', tags: ['trending', 'popular', 'growth']
    },

    // 🎁 Promotion Notifications
    {
      id: 'promo-special-1', name: 'Special Offer', category: 'promotion', type: 'special_offer',
      title: '⭐ Special Offer for You!', message: 'Exclusive offer: Get 50% off on premium distribution! Limited time only. Use code: {code}',
      icon: Star, color: 'from-amber-500 to-yellow-500', tags: ['offer', 'discount', 'premium']
    },
    {
      id: 'promo-festival-1', name: 'Festival Offer', category: 'promotion', type: 'festival_offer',
      title: '🎉 Festival Special Offer!', message: 'Celebrate with us! Special festive discount on all services. Don\'t miss out!',
      icon: PartyPopper, color: 'from-orange-500 to-red-500', tags: ['festival', 'offer', 'celebration']
    },
    {
      id: 'promo-referral-1', name: 'Referral Bonus', category: 'promotion', type: 'referral_bonus',
      title: '🤝 Referral Bonus Earned!', message: 'You\'ve earned ₹{amount} referral bonus! Invite more friends to earn more.',
      icon: Gift, color: 'from-purple-500 to-pink-500', tags: ['referral', 'bonus', 'earn']
    },
    {
      id: 'promo-free-1', name: 'Free Service', category: 'promotion', type: 'free_service',
      title: '🆓 Free Premium Service!', message: 'As a thank you, enjoy free premium distribution for your next release!',
      icon: Gift, color: 'from-cyan-500 to-blue-500', tags: ['free', 'premium', 'reward']
    },

    // 📢 Platform Notifications
    {
      id: 'platform-update-1', name: 'New Feature', category: 'platform', type: 'feature_update',
      title: '✨ New Feature Available!', message: 'We\'ve added exciting new features to help you grow! Check out what\'s new.',
      icon: Sparkles, color: 'from-purple-500 to-pink-500', tags: ['feature', 'update', 'new']
    },
    {
      id: 'platform-maintenance-1', name: 'Maintenance Notice', category: 'platform', type: 'maintenance',
      title: '🔧 Scheduled Maintenance', message: 'We\'ll be performing maintenance on {date}. Some features may be temporarily unavailable.',
      icon: AlertCircle, color: 'from-gray-500 to-slate-500', tags: ['maintenance', 'downtime', 'notice']
    },
    {
      id: 'platform-welcome-1', name: 'Welcome Message', category: 'platform', type: 'welcome',
      title: '👋 Welcome to Royal Banjara Studio!', message: 'Welcome aboard! We\'re excited to have you. Start your music journey today!',
      icon: Heart, color: 'from-pink-500 to-rose-500', tags: ['welcome', 'new', 'user']
    },

    // 📊 Analytics Notifications
    {
      id: 'analytics-weekly-1', name: 'Weekly Summary', category: 'analytics', type: 'weekly_summary',
      title: '📊 Your Weekly Music Report', message: 'Your weekly stats: {streams} streams, ₹{earnings} earned. View detailed analytics.',
      icon: Calendar, color: 'from-blue-500 to-indigo-500', tags: ['weekly', 'report', 'analytics']
    },
    {
      id: 'analytics-monthly-1', name: 'Monthly Report', category: 'analytics', type: 'monthly_report',
      title: '📅 Monthly Performance Report', message: 'Your monthly report is ready! See how your music performed this month.',
      icon: TrendingUp, color: 'from-green-500 to-teal-500', tags: ['monthly', 'report', 'performance']
    },

    // 🎬 Video Notifications
    {
      id: 'video-approved-1', name: 'Video Approved', category: 'video', type: 'video_approved',
      title: '🎬 Video Approved!', message: 'Your music video has been approved and is being distributed to video platforms!',
      icon: Video, color: 'from-purple-500 to-violet-500', tags: ['video', 'approved', 'distribution']
    },
    {
      id: 'video-live-1', name: 'Video Live', category: 'video', type: 'video_live',
      title: '📺 Video Now Live!', message: 'Your music video is now live on YouTube and other video platforms!',
      icon: Youtube, color: 'from-red-500 to-rose-500', tags: ['video', 'live', 'youtube']
    },
    {
      id: 'vevo-approved-1', name: 'VEVO Approved', category: 'video', type: 'video_approved',
      title: '🌟 VEVO Channel Approved!', message: 'Congratulations! Your VEVO artist channel has been approved!',
      icon: Crown, color: 'from-yellow-500 to-orange-500', tags: ['vevo', 'channel', 'premium']
    },

    // 📝 Support Notifications
    {
      id: 'support-resolved-1', name: 'Ticket Resolved', category: 'support', type: 'ticket_resolved',
      title: '✅ Support Ticket Resolved', message: 'Your support ticket #{ticket_id} has been resolved. Let us know if you need more help!',
      icon: CheckCircle, color: 'from-green-500 to-emerald-500', tags: ['support', 'resolved', 'ticket']
    },
    {
      id: 'support-update-1', name: 'Ticket Update', category: 'support', type: 'ticket_update',
      title: '🔔 Ticket Update', message: 'There\'s an update on your support ticket #{ticket_id}. Check the details.',
      icon: MessageSquare, color: 'from-blue-500 to-cyan-500', tags: ['support', 'update', 'reply']
    },
    {
      id: 'feedback-request-1', name: 'Feedback Request', category: 'support', type: 'feedback_request',
      title: '💬 We Value Your Feedback!', message: 'How was your experience? Share your feedback and help us improve!',
      icon: ThumbsUp, color: 'from-purple-500 to-pink-500', tags: ['feedback', 'review', 'rating']
    },

    // 🆕 NEW STYLISH NOTIFICATION TEMPLATES 2024/2025
    // 🎉 Celebration & Milestone Notifications
    {
      id: 'birthday-1', name: 'Birthday Wishes', category: 'promotion', type: 'birthday',
      title: '🎂 Happy Birthday!', message: 'Wishing you an amazing birthday filled with music and joy! Here\'s a special gift for you.',
      icon: Gift, color: 'from-pink-500 to-rose-500', tags: ['birthday', 'celebration', 'gift']
    },
    {
      id: 'anniversary-1', name: 'Anniversary Celebration', category: 'achievement', type: 'anniversary',
      title: '🎊 Happy Anniversary with RBS!', message: 'It\'s been {years} years since you joined us! Thank you for being part of our journey.',
      icon: PartyPopper, color: 'from-yellow-500 to-orange-500', tags: ['anniversary', 'celebration', 'milestone']
    },
    {
      id: 'milestone-1m-1', name: '1M Streams', category: 'achievement', type: 'milestone_1m',
      title: '🏆 1 MILLION STREAMS!', message: 'INCREDIBLE! You\'ve hit 1 MILLION streams! You\'re officially a star! 🌟',
      icon: Crown, color: 'from-yellow-400 to-amber-600', tags: ['million', 'viral', 'superstar']
    },
    {
      id: 'first-earnings-1', name: 'First Earnings', category: 'payment', type: 'first_earnings',
      title: '💸 First Earnings Alert!', message: 'Congratulations! You\'ve earned your first royalties - ₹{amount}! This is just the beginning.',
      icon: DollarSign, color: 'from-green-500 to-emerald-600', tags: ['earnings', 'first', 'celebration']
    },
    
    // 🚀 Launch & Release Notifications
    {
      id: 'release-countdown-1', name: 'Release Countdown', category: 'track', type: 'release_countdown',
      title: '⏰ Release Countdown - {days} Days!', message: 'Your release "{track_name}" drops in {days} days! Get ready for the big moment!',
      icon: Clock, color: 'from-orange-500 to-red-500', tags: ['countdown', 'release', 'upcoming']
    },
    {
      id: 'presave-live-1', name: 'Pre-Save Live', category: 'distribution', type: 'presave_live',
      title: '🔗 Pre-Save Link is Live!', message: 'Your pre-save campaign for "{track_name}" is now active! Share with your fans.',
      icon: Send, color: 'from-blue-500 to-indigo-500', tags: ['presave', 'campaign', 'share']
    },
    {
      id: 'release-tonight-1', name: 'Releasing Tonight', category: 'track', type: 'release_tonight',
      title: '🌙 Releasing Tonight at Midnight!', message: 'Your track "{track_name}" drops at midnight! Final hours to promote!',
      icon: Sparkles, color: 'from-purple-600 to-pink-600', tags: ['tonight', 'release', 'midnight']
    },
    
    // 📈 Growth & Analytics Notifications  
    {
      id: 'growth-spike-1', name: 'Growth Spike Alert', category: 'analytics', type: 'growth_spike',
      title: '📊 Unusual Growth Detected!', message: 'Your streams increased by {percentage}% today! Something\'s going viral!',
      icon: TrendingUp, color: 'from-green-500 to-cyan-500', tags: ['growth', 'spike', 'viral']
    },
    {
      id: 'new-country-1', name: 'New Country Listening', category: 'analytics', type: 'new_country',
      title: '🌍 New Fans from {country}!', message: 'You\'re getting streams from {country}! Your music is going international!',
      icon: Globe, color: 'from-blue-500 to-teal-500', tags: ['international', 'country', 'global']
    },
    {
      id: 'playlist-added-1', name: 'Added to Playlist', category: 'distribution', type: 'playlist_added',
      title: '🎧 Added to Playlist!', message: 'Great news! "{track_name}" was added to "{playlist_name}" with {followers} followers!',
      icon: Music, color: 'from-green-500 to-emerald-500', tags: ['playlist', 'feature', 'discovery']
    },
    {
      id: 'top-song-1', name: 'Top Song Alert', category: 'achievement', type: 'top_song',
      title: '🔥 Your #1 Song This Week!', message: '"{track_name}" is your most streamed song this week with {streams} plays!',
      icon: Flame, color: 'from-red-500 to-orange-500', tags: ['top', 'trending', 'popular']
    },
    {
      id: 'listener-milestone-1', name: 'Listener Milestone', category: 'achievement', type: 'listener_milestone',
      title: '👥 {count} Monthly Listeners!', message: 'You now have {count} monthly listeners on Spotify! Your fanbase is growing!',
      icon: Users, color: 'from-purple-500 to-violet-500', tags: ['listeners', 'fanbase', 'growth']
    },

    // 💰 Enhanced Payment Notifications
    {
      id: 'bonus-credited-1', name: 'Bonus Credited', category: 'payment', type: 'bonus_credited',
      title: '🎁 Bonus Credited!', message: 'You\'ve received a bonus of ₹{amount}! Check your wallet for details.',
      icon: Gift, color: 'from-emerald-500 to-green-600', tags: ['bonus', 'reward', 'credited']
    },
    {
      id: 'withdrawal-processed-1', name: 'Withdrawal Processed', category: 'payment', type: 'withdrawal_processed',
      title: '✅ Money on the Way!', message: 'Your withdrawal of ₹{amount} has been processed and will reach you in 2-3 business days.',
      icon: CheckCircle, color: 'from-green-500 to-teal-500', tags: ['withdrawal', 'processed', 'bank']
    },
    {
      id: 'earnings-record-1', name: 'Record Earnings', category: 'payment', type: 'record_earnings',
      title: '📈 Record Month!', message: 'This is your best month ever! You earned ₹{amount} - {percentage}% more than last month!',
      icon: Trophy, color: 'from-yellow-500 to-orange-500', tags: ['record', 'earnings', 'best']
    },

    // 🎬 Video & Content Notifications
    {
      id: 'video-views-1', name: 'Video Views Milestone', category: 'video', type: 'video_views',
      title: '👁️ {views} Video Views!', message: 'Your music video "{video_name}" just crossed {views} views! Keep creating!',
      icon: Video, color: 'from-red-500 to-pink-500', tags: ['views', 'youtube', 'video']
    },
    {
      id: 'content-id-match-1', name: 'Content ID Match', category: 'video', type: 'content_id_match',
      title: '🔍 Content ID Match Found!', message: 'Your music was detected on {platform}. You\'re now earning from it!',
      icon: Shield, color: 'from-blue-500 to-indigo-500', tags: ['contentid', 'match', 'royalty']
    },
    {
      id: 'shorts-viral-1', name: 'Shorts Going Viral', category: 'video', type: 'shorts_viral',
      title: '📱 Your Sound is Viral on Shorts!', message: 'Your sound has been used in {count} YouTube Shorts/TikToks today!',
      icon: Zap, color: 'from-pink-500 to-rose-500', tags: ['shorts', 'tiktok', 'viral']
    },

    // 🔔 Engagement & Community Notifications
    {
      id: 'new-follower-1', name: 'New Follower Alert', category: 'platform', type: 'new_follower',
      title: '➕ New Follower!', message: 'Someone new is following your journey! You now have {count} followers.',
      icon: Heart, color: 'from-red-500 to-pink-500', tags: ['follower', 'fan', 'growth']
    },
    {
      id: 'comment-received-1', name: 'New Comment', category: 'support', type: 'comment_received',
      title: '💬 New Comment on Your Music!', message: 'A fan commented on "{track_name}": "{comment_preview}..."',
      icon: MessageSquare, color: 'from-blue-500 to-cyan-500', tags: ['comment', 'engagement', 'fan']
    },
    {
      id: 'collab-request-1', name: 'Collaboration Request', category: 'platform', type: 'collab_request',
      title: '🤝 Collaboration Request!', message: '{artist_name} wants to collaborate with you! Check your dashboard.',
      icon: Users, color: 'from-purple-500 to-indigo-500', tags: ['collaboration', 'feature', 'artist']
    },

    // ⚠️ Warning & Action Required Notifications
    {
      id: 'action-required-1', name: 'Action Required', category: 'platform', type: 'action_required',
      title: '⚠️ Action Required!', message: 'Please update your {item} to continue using all features. Deadline: {date}',
      icon: AlertCircle, color: 'from-yellow-500 to-amber-600', tags: ['action', 'required', 'urgent']
    },
    {
      id: 'expiring-soon-1', name: 'Expiring Soon', category: 'platform', type: 'expiring_soon',
      title: '⏰ Your {item} Expires Soon!', message: 'Your {item} will expire in {days} days. Renew now to avoid interruption.',
      icon: Clock, color: 'from-orange-500 to-red-500', tags: ['expiring', 'renewal', 'deadline']
    },
    {
      id: 'incomplete-profile-1', name: 'Complete Your Profile', category: 'platform', type: 'incomplete_profile',
      title: '📋 Complete Your Profile!', message: 'Your profile is {percentage}% complete. Add more details to boost visibility!',
      icon: FileText, color: 'from-blue-500 to-indigo-500', tags: ['profile', 'complete', 'visibility']
    },

    // 🎯 Promotional & Opportunity Notifications
    {
      id: 'limited-offer-1', name: 'Limited Time Offer', category: 'promotion', type: 'limited_offer',
      title: '⚡ Limited Time Offer!', message: 'Exclusive deal for you: {offer_details}. Valid only for {hours} hours!',
      icon: Zap, color: 'from-yellow-500 to-red-500', tags: ['limited', 'exclusive', 'deal']
    },
    {
      id: 'opportunity-1', name: 'New Opportunity', category: 'promotion', type: 'opportunity',
      title: '💡 Opportunity for You!', message: 'Based on your profile, you might be interested in: {opportunity_name}',
      icon: Star, color: 'from-purple-500 to-pink-500', tags: ['opportunity', 'recommendation', 'feature']
    },
    {
      id: 'upgrade-eligible-1', name: 'Upgrade Eligible', category: 'promotion', type: 'upgrade_eligible',
      title: '⬆️ You\'re Eligible for Upgrade!', message: 'Congratulations! Based on your performance, you can now upgrade to {tier} tier!',
      icon: Crown, color: 'from-yellow-400 to-amber-500', tags: ['upgrade', 'tier', 'premium']
    },

    // 🛡️ Security & Account Notifications
    {
      id: 'login-alert-1', name: 'New Login Alert', category: 'platform', type: 'login_alert',
      title: '🔐 New Login Detected', message: 'A new login was detected from {location} using {device}. Was this you?',
      icon: Shield, color: 'from-red-500 to-orange-500', tags: ['security', 'login', 'alert']
    },
    {
      id: 'password-changed-1', name: 'Password Changed', category: 'platform', type: 'password_changed',
      title: '🔑 Password Changed Successfully', message: 'Your password was changed successfully. If this wasn\'t you, contact support immediately.',
      icon: CheckCircle, color: 'from-green-500 to-emerald-500', tags: ['password', 'security', 'changed']
    },
    {
      id: 'account-verified-1', name: 'Account Verified', category: 'verification', type: 'account_verified_full',
      title: '✅ Account Fully Verified!', message: 'Your account is now fully verified with all documents approved. Enjoy all features!',
      icon: Shield, color: 'from-green-500 to-teal-500', tags: ['verified', 'complete', 'approved']
    },

    // 🎤 Event & Live Notifications  
    {
      id: 'live-session-1', name: 'Live Session Reminder', category: 'platform', type: 'live_reminder',
      title: '📺 Going Live in {time}!', message: 'Don\'t forget! Your scheduled live session starts in {time}.',
      icon: Video, color: 'from-red-500 to-pink-500', tags: ['live', 'reminder', 'session']
    },
    {
      id: 'event-reminder-1', name: 'Event Reminder', category: 'platform', type: 'event_reminder',
      title: '📅 Event Tomorrow!', message: 'Reminder: "{event_name}" is happening tomorrow. Don\'t miss it!',
      icon: Calendar, color: 'from-blue-500 to-purple-500', tags: ['event', 'reminder', 'tomorrow']
    },

    // 💜 Special & Custom Notifications
    {
      id: 'thank-you-1', name: 'Thank You Note', category: 'platform', type: 'thank_you',
      title: '💜 Thank You!', message: 'Thank you for being with Royal Banjara Studio! Your support means everything to us.',
      icon: Heart, color: 'from-purple-500 to-pink-500', tags: ['thanks', 'appreciation', 'gratitude']
    },
    {
      id: 'custom-message-1', name: 'Custom Message', category: 'platform', type: 'custom',
      title: '📣 Message from RBS', message: '{custom_message}',
      icon: Megaphone, color: 'from-blue-500 to-indigo-500', tags: ['custom', 'announcement', 'message']
    },
    {
      id: 'tip-of-day-1', name: 'Tip of the Day', category: 'platform', type: 'tip',
      title: '💡 Pro Tip!', message: '{tip_content}',
      icon: Sparkles, color: 'from-yellow-500 to-orange-500', tags: ['tip', 'advice', 'help']
    },
    {
      id: 'motivation-1', name: 'Daily Motivation', category: 'platform', type: 'motivation',
      title: '🌟 Keep Going!', message: '"{motivational_quote}" - Keep creating amazing music!',
      icon: Star, color: 'from-yellow-400 to-amber-500', tags: ['motivation', 'quote', 'inspiration']
    },

    // 🔄 System & Update Notifications
    {
      id: 'app-update-1', name: 'New Features', category: 'platform', type: 'app_update',
      title: '🆕 New Features Available!', message: 'We\'ve added exciting new features! Check out {feature_name} in your dashboard.',
      icon: Sparkles, color: 'from-purple-500 to-violet-500', tags: ['update', 'features', 'new']
    },
    {
      id: 'policy-update-1', name: 'Policy Update', category: 'platform', type: 'policy_update',
      title: '📜 Policy Update', message: 'We\'ve updated our {policy_name}. Please review the changes.',
      icon: FileText, color: 'from-gray-500 to-slate-600', tags: ['policy', 'update', 'legal']
    },

    // 🏅 Competition & Award Notifications
    {
      id: 'competition-result-1', name: 'Competition Results', category: 'achievement', type: 'competition_result',
      title: '🏅 Competition Results Are In!', message: 'Results for "{competition_name}" are out! Check if you made it!',
      icon: Trophy, color: 'from-yellow-500 to-amber-600', tags: ['competition', 'results', 'award']
    },
    {
      id: 'nomination-1', name: 'Award Nomination', category: 'achievement', type: 'nomination',
      title: '🎖️ You\'ve Been Nominated!', message: 'Congratulations! You\'ve been nominated for "{award_name}"!',
      icon: Award, color: 'from-yellow-400 to-orange-500', tags: ['nomination', 'award', 'honor']
    },
    {
      id: 'winner-1', name: 'You Won!', category: 'achievement', type: 'winner',
      title: '🏆 WINNER ANNOUNCEMENT!', message: 'CONGRATULATIONS! You won "{award_name}"! 🎉🎉🎉',
      icon: Crown, color: 'from-yellow-400 to-amber-500', tags: ['winner', 'champion', 'award']
    }
  ];

  const categories = [
    { id: 'all', label: 'All', icon: Bell, count: templates.length },
    { id: 'track', label: 'Track', icon: Music, count: templates.filter(t => t.category === 'track').length },
    { id: 'distribution', label: 'Distribution', icon: Globe, count: templates.filter(t => t.category === 'distribution').length },
    { id: 'payment', label: 'Payments', icon: DollarSign, count: templates.filter(t => t.category === 'payment').length },
    { id: 'achievement', label: 'Awards', icon: Trophy, count: templates.filter(t => t.category === 'achievement').length },
    { id: 'verification', label: 'Verification', icon: Shield, count: templates.filter(t => t.category === 'verification').length },
    { id: 'promotion', label: 'Promos', icon: Gift, count: templates.filter(t => t.category === 'promotion').length },
    { id: 'video', label: 'Video', icon: Video, count: templates.filter(t => t.category === 'video').length },
    { id: 'platform', label: 'System', icon: Sparkles, count: templates.filter(t => t.category === 'platform').length },
    { id: 'analytics', label: 'Analytics', icon: TrendingUp, count: templates.filter(t => t.category === 'analytics').length },
    { id: 'support', label: 'Support', icon: MessageSquare, count: templates.filter(t => t.category === 'support').length }
  ];

  const filteredTemplates = templates.filter(t => {
    const matchesCategory = selectedCategory === 'all' || t.category === selectedCategory;
    const matchesSearch = t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const handlePreview = (template: NotificationTemplate) => {
    setPreviewTemplate(template);
    setShowPreview(true);
  };

  return (
    <>
      <div className="space-y-6 animate-fadeIn">
        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-lg shadow-purple-500/30 animate-pulse">
            <Bell className="w-7 h-7 text-white" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              Notification Templates
              <Badge className="bg-purple-500/20 text-purple-400 border-purple-500/30">
                {templates.length} Templates
              </Badge>
            </h3>
            <p className="text-gray-400 text-sm">Choose a template to send notifications quickly</p>
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search templates..."
            className="pl-10 bg-white/5 border-white/20 text-white"
          />
        </div>

        {/* Categories */}
        <ScrollArea className="w-full">
          <div className="flex gap-2 pb-2">
            {categories.map((cat) => {
              const Icon = cat.icon;
              return (
                <Button
                  key={cat.id}
                  variant={selectedCategory === cat.id ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`whitespace-nowrap ${
                    selectedCategory === cat.id 
                      ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white' 
                      : 'border-white/20 text-white hover:bg-white/10'
                  }`}
                >
                  <Icon className="w-4 h-4 mr-1" />
                  {cat.label}
                  <Badge className="ml-1 bg-white/20 text-current text-xs">{cat.count}</Badge>
                </Button>
              );
            })}
          </div>
        </ScrollArea>

        {/* Templates Grid */}
        <ScrollArea className="h-[500px]">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pr-4">
            {filteredTemplates.map((template, index) => {
              const Icon = template.icon;
              return (
                <Card
                  key={template.id}
                  className="group relative overflow-hidden bg-gradient-to-br from-slate-800/50 to-slate-900/50 border-white/10 hover:border-purple-500/50 transition-all hover:scale-[1.02] cursor-pointer animate-slideIn"
                  style={{ animationDelay: `${index * 30}ms` }}
                  onClick={() => onSelectTemplate(template)}
                >
                  <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${template.color} opacity-10 rounded-full blur-3xl group-hover:opacity-20 transition-opacity`} />
                  
                  <CardContent className="p-4 relative z-10">
                    <div className="flex items-start gap-4">
                      <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${template.color} flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform`}>
                        <Icon className="w-6 h-6 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-white font-bold group-hover:text-purple-300 transition-colors">
                          {template.name}
                        </h4>
                        <p className="text-gray-400 text-sm mt-1 line-clamp-1">
                          {template.title}
                        </p>
                        <div className="flex flex-wrap gap-1 mt-2">
                          {template.tags.slice(0, 3).map((tag) => (
                            <Badge key={tag} className="bg-white/10 text-gray-300 text-xs border-0">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2 mt-3">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="flex-1 text-blue-400 hover:bg-blue-500/10"
                        onClick={(e) => { e.stopPropagation(); handlePreview(template); }}
                      >
                        <Eye className="w-4 h-4 mr-1" />
                        Preview
                      </Button>
                      <Button
                        size="sm"
                        className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 text-white"
                        onClick={(e) => { e.stopPropagation(); onSelectTemplate(template); }}
                      >
                        <Send className="w-4 h-4 mr-1" />
                        Use
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </ScrollArea>
      </div>

      {/* Preview Dialog */}
      <Dialog open={showPreview} onOpenChange={setShowPreview}>
        <DialogContent className="bg-gradient-to-br from-slate-900 via-purple-900/10 to-slate-900 border-purple-500/30 max-w-md">
          {previewTemplate && (() => {
            const Icon = previewTemplate.icon;
            return (
              <>
                <DialogHeader>
                  <DialogTitle className="text-white flex items-center gap-3">
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${previewTemplate.color} flex items-center justify-center`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    Template Preview
                  </DialogTitle>
                </DialogHeader>

                <div className="space-y-4 mt-4">
                  <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                    <p className="text-xs text-gray-500 mb-1">Title</p>
                    <p className="text-white font-semibold">{previewTemplate.title}</p>
                  </div>
                  
                  <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                    <p className="text-xs text-gray-500 mb-1">Message</p>
                    <p className="text-gray-300">{previewTemplate.message}</p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {previewTemplate.tags.map((tag) => (
                      <Badge key={tag} className="bg-purple-500/20 text-purple-400 border-purple-500/30">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>

                <DialogFooter className="mt-4">
                  <Button variant="outline" onClick={() => setShowPreview(false)} className="border-white/20 text-white">
                    Close
                  </Button>
                  <Button 
                    onClick={() => { onSelectTemplate(previewTemplate); setShowPreview(false); }}
                    className="bg-gradient-to-r from-purple-500 to-pink-500 text-white"
                  >
                    <Send className="w-4 h-4 mr-2" />
                    Use This Template
                  </Button>
                </DialogFooter>
              </>
            );
          })()}
        </DialogContent>
      </Dialog>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes slideIn {
          from { opacity: 0; transform: translateX(-10px); }
          to { opacity: 1; transform: translateX(0); }
        }
        .animate-fadeIn { animation: fadeIn 0.5s ease-out; }
        .animate-slideIn { animation: slideIn 0.3s ease-out forwards; }
      `}</style>
    </>
  );
}
