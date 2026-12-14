// @ts-nocheck
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Switch } from '@/components/ui/switch';
import { 
  Bell, 
  Plus, 
  Edit2, 
  Trash2, 
  Send, 
  Copy, 
  Star, 
  Sparkles,
  CheckCircle,
  XCircle,
  Clock,
  AlertCircle,
  Music,
  DollarSign,
  Users,
  Shield,
  Trophy,
  Gift,
  Zap,
  Heart,
  MessageSquare,
  TrendingUp,
  Calendar,
  Video,
  Loader,
  RefreshCw,
  Crown,
  Megaphone,
  Award,
  Mail,
  Info,
  Search,
  Filter,
  Eye,
  Palette,
  BarChart3,
  Globe,
  Flame,
  Headphones,
  FileText
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import db from '@/lib/shared/kliv-database.js';

interface NotificationTemplate {
  _row_id: number;
  name: string;
  title: string;
  message: string;
  type: string;
  priority: string;
  is_active: number;
  _created_at?: number;
}

interface UserProfile {
  _row_id: number;
  user_id: string;
  display_name?: string;
  label_name?: string;
  account_type?: string;
  email?: string;
}

// Predefined notification templates - EXTENDED with 100+ templates with stylish categories
const PRESET_TEMPLATES = [
  // 🌟 Welcome & Onboarding (15 templates)
  { name: 'Welcome New Artist', title: '🎉 Welcome to Royal Banjara Studio!', message: 'Welcome aboard! Start your music journey with us. Upload your first track and reach millions of listeners worldwide!', type: 'welcome', priority: 'normal', icon: Star, color: 'from-purple-500 to-pink-500', category: 'welcome' },
  { name: 'Welcome New Label', title: '🏢 Welcome Label Partner!', message: 'Welcome to Royal Banjara Studio! As a registered label, you can now manage artists and distribute music globally.', type: 'welcome', priority: 'normal', icon: Crown, color: 'from-yellow-500 to-orange-500', category: 'welcome' },
  { name: 'Profile Complete', title: '✅ Profile Complete!', message: 'Great job! Your profile is now 100% complete. You\'re ready to start releasing music!', type: 'achievement', priority: 'normal', icon: CheckCircle, color: 'from-green-500 to-emerald-500', category: 'welcome' },
  { name: 'Welcome Back', title: '👋 Welcome Back!', message: 'Good to see you again! Check out what\'s new on Royal Banjara Studio.', type: 'welcome', priority: 'low', icon: Star, color: 'from-blue-500 to-indigo-500', category: 'welcome' },
  { name: 'Complete Profile Reminder', title: '📝 Complete Your Profile', message: 'Your profile is 70% complete. Add a profile picture and bio to get discovered by more listeners!', type: 'reminder', priority: 'normal', icon: Info, color: 'from-amber-500 to-orange-500', category: 'welcome' },
  { name: 'First Steps Guide', title: '🚀 Get Started in 3 Easy Steps', message: '1. Complete your profile 2. Upload your first track 3. Share with the world! Let\'s make music history together!', type: 'welcome', priority: 'normal', icon: Zap, color: 'from-cyan-500 to-blue-500', category: 'welcome' },
  { name: 'Verified Welcome', title: '✨ Welcome Verified Artist!', message: 'You\'re now a verified artist on Royal Banjara Studio! Enjoy premium features and priority support.', type: 'welcome', priority: 'high', icon: Shield, color: 'from-blue-500 to-indigo-600', category: 'welcome' },
  { name: 'Account Activated', title: '🔓 Account Activated!', message: 'Your account is now fully activated. All features are unlocked and ready to use!', type: 'welcome', priority: 'normal', icon: Zap, color: 'from-green-500 to-teal-500', category: 'welcome' },
  { name: 'Setup Complete', title: '🎯 Setup Complete!', message: 'You\'ve completed the initial setup. Now it\'s time to upload your first masterpiece!', type: 'achievement', priority: 'normal', icon: CheckCircle, color: 'from-emerald-500 to-green-500', category: 'welcome' },
  { name: 'Premium Welcome', title: '👑 Welcome to Premium!', message: 'Thank you for upgrading to Premium! Enjoy unlimited uploads, priority distribution, and exclusive features.', type: 'welcome', priority: 'high', icon: Crown, color: 'from-amber-500 to-yellow-500', category: 'welcome' },
  
  // Track Notifications
  { name: 'Track Approved', title: '🎵 Track Approved!', message: 'Your track "{track_name}" has been approved and is now being distributed to all platforms!', type: 'track_approved', priority: 'high', icon: Music, color: 'from-green-500 to-teal-500' },
  { name: 'Track Rejected', title: '❌ Track Needs Revision', message: 'Your track "{track_name}" requires some changes before it can be approved. Please check the feedback.', type: 'track_rejected', priority: 'high', icon: XCircle, color: 'from-red-500 to-rose-500' },
  { name: 'Track Live', title: '🚀 Track is Now LIVE!', message: 'Congratulations! "{track_name}" is now live on all major streaming platforms!', type: 'track_live', priority: 'high', icon: Zap, color: 'from-blue-500 to-cyan-500' },
  { name: 'Track Under Review', title: '🔍 Track Under Review', message: 'Your track "{track_name}" is being reviewed by our quality team. This usually takes 24-48 hours.', type: 'info', priority: 'normal', icon: Clock, color: 'from-blue-500 to-indigo-500' },
  { name: 'Track Taken Down', title: '⚠️ Track Taken Down', message: 'Your track "{track_name}" has been taken down as per your request.', type: 'info', priority: 'normal', icon: AlertCircle, color: 'from-amber-500 to-yellow-500' },
  { name: 'Track Trending', title: '📈 Your Track is Trending!', message: 'Great news! "{track_name}" is trending in {region}! Keep promoting!', type: 'trending', priority: 'high', icon: TrendingUp, color: 'from-pink-500 to-rose-500' },
  { name: 'Track Playlist Added', title: '🎧 Added to Playlist!', message: 'Your track "{track_name}" has been added to the editorial playlist "{playlist_name}"!', type: 'achievement', priority: 'high', icon: Music, color: 'from-green-500 to-teal-500' },
  { name: 'Release Reminder', title: '📅 Upcoming Release', message: 'Reminder: Your track "{track_name}" is scheduled to release on {date}.', type: 'reminder', priority: 'normal', icon: Calendar, color: 'from-purple-500 to-indigo-500' },
  
  // Payment Notifications
  { name: 'Payment Received', title: '💰 Payment Received!', message: 'You\'ve received a payment of ₹{amount}! Check your earnings dashboard for details.', type: 'payment', priority: 'high', icon: DollarSign, color: 'from-green-500 to-emerald-500' },
  { name: 'Withdrawal Approved', title: '✅ Withdrawal Approved', message: 'Your withdrawal request of ₹{amount} has been approved and will be processed within 2-3 business days.', type: 'payment', priority: 'high', icon: CheckCircle, color: 'from-green-500 to-teal-500' },
  { name: 'Withdrawal Rejected', title: '❌ Withdrawal Rejected', message: 'Your withdrawal request was rejected. Reason: {reason}. Please update your payment details and try again.', type: 'payment', priority: 'high', icon: XCircle, color: 'from-red-500 to-rose-500' },
  { name: 'Royalty Available', title: '💵 New Royalty Available!', message: 'You have new royalties available! Total: ₹{amount}. Request a withdrawal anytime.', type: 'royalty', priority: 'normal', icon: TrendingUp, color: 'from-emerald-500 to-green-500' },
  { name: 'Withdrawal Processing', title: '⏳ Withdrawal Processing', message: 'Your withdrawal of ₹{amount} is being processed. Expected completion: 2-3 business days.', type: 'payment', priority: 'normal', icon: Clock, color: 'from-blue-500 to-indigo-500' },
  { name: 'Payment Threshold Reached', title: '🎊 Payment Threshold Reached!', message: 'You\'ve reached the minimum payout threshold of ₹500! You can now request a withdrawal.', type: 'payment', priority: 'high', icon: Trophy, color: 'from-yellow-500 to-orange-500' },
  { name: 'Quarterly Report', title: '📊 Quarterly Earnings Report', message: 'Your Q{quarter} earnings report is ready. Total earnings: ₹{amount}. View detailed breakdown in your dashboard.', type: 'payment', priority: 'normal', icon: Info, color: 'from-purple-500 to-indigo-500' },
  
  // KYC Notifications
  { name: 'KYC Approved', title: '✅ KYC Verified!', message: 'Your KYC verification is complete! You can now access all platform features including withdrawals.', type: 'kyc_approved', priority: 'high', icon: Shield, color: 'from-green-500 to-emerald-500' },
  { name: 'KYC Pending', title: '⏳ KYC Under Review', message: 'Your KYC documents are being reviewed. This process usually takes 24-48 hours.', type: 'kyc_pending', priority: 'normal', icon: Clock, color: 'from-yellow-500 to-amber-500' },
  { name: 'KYC Rejected', title: '❌ KYC Verification Failed', message: 'Your KYC verification failed. Reason: {reason}. Please resubmit with correct documents.', type: 'kyc_rejected', priority: 'high', icon: XCircle, color: 'from-red-500 to-rose-500' },
  { name: 'KYC Document Expiring', title: '⚠️ KYC Document Expiring', message: 'Your KYC document will expire in {days} days. Please update your documents to avoid service interruption.', type: 'kyc_pending', priority: 'high', icon: AlertCircle, color: 'from-amber-500 to-orange-500' },
  { name: 'KYC Required', title: '📋 KYC Required', message: 'Complete your KYC verification to unlock withdrawals and premium features.', type: 'kyc_pending', priority: 'normal', icon: Shield, color: 'from-blue-500 to-indigo-500' },
  
  // Achievement Notifications
  { name: 'First Release', title: '🎉 First Release Achievement!', message: 'Congratulations on your first release! This is just the beginning of your musical journey!', type: 'achievement', priority: 'normal', icon: Trophy, color: 'from-yellow-500 to-amber-500' },
  { name: '1000 Streams', title: '🎯 1,000 Streams Milestone!', message: 'You\'ve reached 1,000 streams! Keep up the great work!', type: 'milestone', priority: 'normal', icon: TrendingUp, color: 'from-purple-500 to-pink-500' },
  { name: '10000 Streams', title: '🔥 10,000 Streams Milestone!', message: 'Incredible! You\'ve crossed 10,000 streams! Your music is reaching more people every day!', type: 'milestone', priority: 'high', icon: Zap, color: 'from-orange-500 to-red-500' },
  { name: '100000 Streams', title: '👑 100K Streams!', message: 'AMAZING! You\'ve hit 100,000 streams! You\'re officially going viral!', type: 'milestone', priority: 'high', icon: Crown, color: 'from-yellow-400 to-orange-500' },
  { name: '1M Streams', title: '🏆 1 MILLION STREAMS!', message: '🎊 LEGENDARY! You\'ve hit 1 MILLION streams! You\'re a superstar!', type: 'milestone', priority: 'high', icon: Crown, color: 'from-amber-500 via-yellow-400 to-amber-500' },
  { name: 'Trending Artist', title: '📈 You\'re Trending!', message: 'Your music is trending! Keep the momentum going with more releases!', type: 'trending', priority: 'high', icon: TrendingUp, color: 'from-pink-500 to-rose-500' },
  { name: '5 Releases', title: '🎵 5 Releases Achievement!', message: 'You\'ve released 5 tracks! Consistency is key to success!', type: 'achievement', priority: 'normal', icon: Music, color: 'from-blue-500 to-cyan-500' },
  { name: '10 Releases', title: '🎵 10 Releases Milestone!', message: 'Amazing! You\'ve hit 10 releases! Your catalog is growing!', type: 'milestone', priority: 'normal', icon: Trophy, color: 'from-purple-500 to-pink-500' },
  { name: 'Top Artist', title: '⭐ Top Artist of the Week!', message: 'Congratulations! You\'re the top performing artist this week!', type: 'achievement', priority: 'high', icon: Star, color: 'from-yellow-500 to-orange-500' },
  { name: 'Verified Badge', title: '✓ Verified Artist Badge!', message: 'Congratulations! You\'ve earned the Verified Artist badge! Your profile will now show a verification checkmark.', type: 'achievement', priority: 'high', icon: CheckCircle, color: 'from-blue-500 to-indigo-500' },
  
  // Promotion Notifications
  { name: 'Special Offer', title: '🎁 Special Offer for You!', message: 'Limited time offer! Get 50% off on premium distribution. Valid till {date}!', type: 'promotion', priority: 'high', icon: Gift, color: 'from-pink-500 to-purple-500' },
  { name: 'Festival Offer', title: '🎊 Festival Special!', message: 'Celebrate with us! Special discounts on all services this festive season!', type: 'promotion', priority: 'normal', icon: Sparkles, color: 'from-orange-500 to-pink-500' },
  { name: 'Referral Bonus', title: '🤝 Referral Bonus!', message: 'You earned a referral bonus of ₹{amount}! Keep referring and keep earning!', type: 'promotion', priority: 'normal', icon: Heart, color: 'from-purple-500 to-indigo-500' },
  { name: 'Flash Sale', title: '⚡ Flash Sale!', message: '24-hour flash sale! Get premium features at 70% off. Hurry, limited time only!', type: 'promotion', priority: 'high', icon: Zap, color: 'from-yellow-500 to-red-500' },
  { name: 'Free Premium Week', title: '🌟 Free Premium Week!', message: 'Enjoy premium features FREE this week! Explore all tools and analytics.', type: 'promotion', priority: 'high', icon: Crown, color: 'from-purple-500 to-pink-500' },
  { name: 'Loyalty Reward', title: '💎 Loyalty Reward!', message: 'Thank you for being with us for {months} months! Here\'s a special bonus of ₹{amount}.', type: 'promotion', priority: 'high', icon: Gift, color: 'from-emerald-500 to-teal-500' },
  { name: 'New Year Offer', title: '🎆 New Year Special!', message: 'Ring in the New Year with 50% off on all services! Valid till Jan 15th.', type: 'promotion', priority: 'high', icon: Sparkles, color: 'from-purple-500 via-pink-500 to-red-500' },
  { name: 'Diwali Offer', title: '🪔 Diwali Special!', message: 'Happy Diwali! Celebrate with flat 60% off on premium distribution.', type: 'promotion', priority: 'high', icon: Sparkles, color: 'from-orange-500 via-yellow-500 to-orange-500' },
  { name: 'Holi Offer', title: '🎨 Holi Special!', message: 'Add colors to your music career! 40% off on all services this Holi!', type: 'promotion', priority: 'normal', icon: Sparkles, color: 'from-pink-500 via-purple-500 to-blue-500' },
  
  // Platform Updates
  { name: 'New Feature', title: '✨ New Feature Available!', message: 'We\'ve added exciting new features to help you grow! Check out {feature_name} in your dashboard!', type: 'feature_update', priority: 'normal', icon: Sparkles, color: 'from-cyan-500 to-blue-500' },
  { name: 'Maintenance Notice', title: '🔧 Scheduled Maintenance', message: 'Platform will be under maintenance on {date} from {time}. We apologize for any inconvenience.', type: 'maintenance', priority: 'high', icon: AlertCircle, color: 'from-yellow-500 to-orange-500' },
  { name: 'Platform Update', title: '🚀 Platform Updated!', message: 'We\'ve made improvements to enhance your experience. Check out the new features!', type: 'info', priority: 'normal', icon: Zap, color: 'from-blue-500 to-purple-500' },
  { name: 'Security Update', title: '🔒 Security Enhanced', message: 'We\'ve updated our security measures. Your account is now more secure than ever!', type: 'info', priority: 'normal', icon: Shield, color: 'from-green-500 to-teal-500' },
  { name: 'New Platform Added', title: '🌍 New Platform Available!', message: 'Great news! We now distribute to {platform_name}. Your music will reach even more listeners!', type: 'feature_update', priority: 'high', icon: Sparkles, color: 'from-purple-500 to-pink-500' },
  { name: 'App Update', title: '📱 App Update Available', message: 'A new version of our app is available. Update now for the best experience!', type: 'info', priority: 'low', icon: Info, color: 'from-blue-500 to-indigo-500' },
  
  // Video Distribution
  { name: 'Video Approved', title: '🎬 Video Approved!', message: 'Your video "{video_name}" has been approved and is now being distributed!', type: 'video_approved', priority: 'high', icon: Video, color: 'from-green-500 to-teal-500' },
  { name: 'Video Rejected', title: '❌ Video Needs Changes', message: 'Your video "{video_name}" needs some revisions. Please check the feedback.', type: 'video_rejected', priority: 'high', icon: XCircle, color: 'from-red-500 to-rose-500' },
  { name: 'Video Live', title: '🎥 Video is LIVE!', message: 'Your video "{video_name}" is now live on YouTube, Facebook, and other platforms!', type: 'video_approved', priority: 'high', icon: Video, color: 'from-red-500 to-pink-500' },
  { name: 'Video Processing', title: '⏳ Video Processing', message: 'Your video is being processed. This may take up to 24 hours.', type: 'info', priority: 'normal', icon: Clock, color: 'from-blue-500 to-indigo-500' },
  
  // Support
  { name: 'Support Response', title: '💬 Support Update', message: 'We\'ve responded to your support ticket #{ticket_id}. Please check your tickets.', type: 'support', priority: 'normal', icon: MessageSquare, color: 'from-indigo-500 to-purple-500' },
  { name: 'Feedback Request', title: '🙏 We Value Your Feedback!', message: 'How\'s your experience with Royal Banjara Studio? Share your feedback to help us improve!', type: 'feedback', priority: 'low', icon: Heart, color: 'from-pink-500 to-rose-500' },
  { name: 'Ticket Resolved', title: '✅ Ticket Resolved', message: 'Your support ticket #{ticket_id} has been resolved. Thank you for your patience!', type: 'support', priority: 'normal', icon: CheckCircle, color: 'from-green-500 to-emerald-500' },
  { name: 'Live Chat Available', title: '💬 Live Support Available', message: 'Our support team is now online! Click here to chat with us.', type: 'support', priority: 'low', icon: MessageSquare, color: 'from-blue-500 to-cyan-500' },
  
  // Copyright & Legal
  { name: 'Copyright Claim', title: '⚠️ Copyright Claim Notice', message: 'A copyright claim has been filed on your track "{track_name}". Please review and respond.', type: 'alert', priority: 'high', icon: AlertCircle, color: 'from-red-500 to-orange-500' },
  { name: 'Claim Resolved', title: '✅ Copyright Claim Resolved', message: 'The copyright claim on "{track_name}" has been resolved in your favor.', type: 'info', priority: 'high', icon: CheckCircle, color: 'from-green-500 to-teal-500' },
  { name: 'ISRC Generated', title: '🔢 ISRC Generated', message: 'ISRC code {isrc_code} has been assigned to your track "{track_name}".', type: 'info', priority: 'low', icon: Info, color: 'from-gray-500 to-slate-500' },
  
  // Certificate
  { name: 'Certificate Ready', title: '📜 Certificate Ready!', message: 'Your official artist certificate is ready! Download it from your profile.', type: 'achievement', priority: 'high', icon: Award, color: 'from-yellow-500 to-orange-500' },
  { name: 'Certificate Approved', title: '✅ Certificate Approved', message: 'Your certificate request has been approved. You can now download your official certificate.', type: 'achievement', priority: 'high', icon: Award, color: 'from-green-500 to-emerald-500' },
  
  // Custom & Special
  { name: 'Custom Announcement', title: '📢 Important Announcement', message: 'Please read this important announcement regarding {topic}.', type: 'announcement', priority: 'high', icon: Megaphone, color: 'from-red-500 to-orange-500' },
  { name: 'Happy Birthday', title: '🎂 Happy Birthday!', message: 'Wishing you a fantastic birthday from the Royal Banjara Studio team! Here\'s to another year of great music!', type: 'celebration', priority: 'normal', icon: Gift, color: 'from-pink-500 to-purple-500' },
  { name: 'Anniversary', title: '🎊 Happy Anniversary!', message: 'It\'s been {years} year(s) since you joined Royal Banjara Studio! Thank you for being with us!', type: 'celebration', priority: 'normal', icon: Sparkles, color: 'from-purple-500 to-pink-500' },
  { name: 'Weekly Digest', title: '📬 Your Weekly Digest', message: 'Check out your weekly performance summary: {streams} streams, ₹{earnings} earned!', type: 'info', priority: 'low', icon: Mail, color: 'from-blue-500 to-indigo-500' },
  { name: 'Account Security', title: '🔐 Security Alert', message: 'A new device signed into your account. If this wasn\'t you, please secure your account immediately.', type: 'alert', priority: 'high', icon: Shield, color: 'from-red-500 to-rose-500' },
  { name: 'Password Changed', title: '🔒 Password Changed', message: 'Your password has been successfully changed. If you didn\'t make this change, contact support immediately.', type: 'info', priority: 'normal', icon: Shield, color: 'from-green-500 to-teal-500' },
  { name: 'Thank You', title: '🙏 Thank You!', message: 'Thank you for being a valued member of Royal Banjara Studio. Your support means everything to us!', type: 'info', priority: 'low', icon: Heart, color: 'from-pink-500 to-rose-500', category: 'special' },
  
  // 🔥 Trending & Viral (10 templates)
  { name: 'Going Viral', title: '🔥 YOU\'RE GOING VIRAL!', message: 'Your track is exploding! Thousands of new listeners are discovering your music right now!', type: 'trending', priority: 'high', icon: Zap, color: 'from-red-500 via-orange-500 to-yellow-500', category: 'trending' },
  { name: 'Trending Now', title: '📈 You\'re Trending!', message: 'Your music is trending on multiple platforms! This is your moment - keep the momentum going!', type: 'trending', priority: 'high', icon: TrendingUp, color: 'from-pink-500 to-rose-500', category: 'trending' },
  { name: 'Viral Alert', title: '⚡ Viral Alert!', message: 'ALERT: Your track is gaining massive traction! Over 10,000 new plays in the last hour!', type: 'trending', priority: 'high', icon: Zap, color: 'from-yellow-400 via-red-500 to-pink-500', category: 'trending' },
  { name: 'Top Charts', title: '🏆 Top Charts Entry!', message: 'Congratulations! Your track has entered the Top 100 charts! You\'re officially a chart-topper!', type: 'achievement', priority: 'high', icon: Trophy, color: 'from-amber-400 to-orange-500', category: 'trending' },
  { name: 'Most Played', title: '🎧 Most Played Track!', message: 'Your track is the most played song on our platform today! Amazing achievement!', type: 'achievement', priority: 'high', icon: Headphones, color: 'from-purple-500 to-indigo-500', category: 'trending' },
  { name: 'Global Reach', title: '🌍 Global Reach Achieved!', message: 'Your music has reached listeners in 50+ countries! You\'re a global artist now!', type: 'achievement', priority: 'high', icon: Globe, color: 'from-cyan-500 to-blue-500', category: 'trending' },
  { name: 'Playlist Feature', title: '📋 Featured on Playlist!', message: 'Your track has been featured on an official editorial playlist! Expect a boost in streams!', type: 'achievement', priority: 'high', icon: Music, color: 'from-green-500 to-teal-500', category: 'trending' },
  { name: 'Editor\'s Pick', title: '⭐ Editor\'s Pick!', message: 'Your track has been selected as Editor\'s Pick! It will be featured on our homepage!', type: 'achievement', priority: 'high', icon: Star, color: 'from-yellow-400 to-amber-500', category: 'trending' },
  { name: 'Rising Star', title: '🌟 Rising Star Alert!', message: 'You\'ve been identified as a Rising Star! Watch out for special opportunities coming your way!', type: 'achievement', priority: 'high', icon: Sparkles, color: 'from-purple-400 via-pink-500 to-red-500', category: 'trending' },
  { name: 'Discovery Spotlight', title: '🔦 In the Spotlight!', message: 'Your profile has been added to our Discovery Spotlight! New fans are finding you every minute!', type: 'achievement', priority: 'normal', icon: Eye, color: 'from-indigo-500 to-purple-500', category: 'trending' },
  
  // 💰 Earnings & Revenue (12 templates)
  { name: 'Big Payout', title: '💵 Big Payout Alert!', message: 'You\'ve earned ₹{amount} this month! That\'s {percentage}% more than last month!', type: 'payment', priority: 'high', icon: DollarSign, color: 'from-green-400 to-emerald-500', category: 'payment' },
  { name: 'Revenue Milestone', title: '🎊 Revenue Milestone!', message: 'You\'ve earned over ₹10,000 lifetime! Thank you for being part of our success story!', type: 'milestone', priority: 'high', icon: Trophy, color: 'from-yellow-500 to-orange-500', category: 'payment' },
  { name: 'Instant Payout', title: '⚡ Instant Payout Available!', message: 'Good news! Instant payout is now available for your account. Get your money faster!', type: 'feature_update', priority: 'normal', icon: Zap, color: 'from-blue-500 to-cyan-500', category: 'payment' },
  { name: 'Bonus Earned', title: '🎁 Bonus Earned!', message: 'You\'ve earned a performance bonus of ₹{amount}! Keep up the great work!', type: 'payment', priority: 'high', icon: Gift, color: 'from-pink-500 to-purple-500', category: 'payment' },
  { name: 'Tax Documents', title: '📄 Tax Documents Ready', message: 'Your tax documents for the financial year are ready for download.', type: 'info', priority: 'normal', icon: FileText, color: 'from-gray-500 to-slate-500', category: 'payment' },
  { name: 'Payment Method Added', title: '💳 Payment Method Added', message: 'Your new payment method has been successfully added and verified.', type: 'info', priority: 'low', icon: CheckCircle, color: 'from-green-500 to-emerald-500', category: 'payment' },
  { name: 'Weekly Earnings', title: '📊 Weekly Earnings Report', message: 'Your weekly earnings: ₹{amount} | {streams} streams | Keep growing!', type: 'info', priority: 'low', icon: BarChart3, color: 'from-blue-500 to-indigo-500', category: 'payment' },
  { name: 'Revenue Share Update', title: '📈 Revenue Share Update', message: 'Great news! Your revenue share has been increased based on your performance!', type: 'payment', priority: 'high', icon: TrendingUp, color: 'from-green-500 to-teal-500', category: 'payment' },
  
  // 🎭 Special Events & Offers (15 templates)
  { name: 'Independence Day', title: '🇮🇳 Happy Independence Day!', message: 'Celebrate India\'s freedom with 75% off on premium features! Jai Hind! 🎉', type: 'promotion', priority: 'high', icon: Star, color: 'from-orange-500 via-white to-green-500', category: 'promotion' },
  { name: 'Republic Day', title: '🇮🇳 Republic Day Special!', message: 'Celebrate Republic Day with exclusive offers! 50% off on all services till Jan 31!', type: 'promotion', priority: 'high', icon: Star, color: 'from-orange-500 to-green-500', category: 'promotion' },
  { name: 'Ganesh Chaturthi', title: '🙏 Ganpati Bappa Morya!', message: 'Celebrate Ganesh Chaturthi with special blessings and offers! Get 40% off!', type: 'promotion', priority: 'normal', icon: Sparkles, color: 'from-orange-500 to-yellow-500', category: 'promotion' },
  { name: 'Navratri Special', title: '🪔 Navratri Special!', message: 'Dance to your own beats this Navratri! Special offers on music distribution!', type: 'promotion', priority: 'normal', icon: Sparkles, color: 'from-red-500 via-orange-500 to-yellow-500', category: 'promotion' },
  { name: 'Christmas', title: '🎄 Merry Christmas!', message: 'Ho Ho Ho! Santa has brought special gifts - 60% off on premium services!', type: 'promotion', priority: 'high', icon: Gift, color: 'from-red-500 to-green-500', category: 'promotion' },
  { name: 'Eid Mubarak', title: '🌙 Eid Mubarak!', message: 'Wishing you a blessed Eid! Celebrate with 30% off on all services!', type: 'promotion', priority: 'normal', icon: Star, color: 'from-green-500 to-emerald-500', category: 'promotion' },
  { name: 'Raksha Bandhan', title: '🎀 Happy Raksha Bandhan!', message: 'Celebrate the bond of love with special offers for artists!', type: 'promotion', priority: 'normal', icon: Heart, color: 'from-pink-500 to-red-500', category: 'promotion' },
  { name: 'Makar Sankranti', title: '🪁 Happy Makar Sankranti!', message: 'May your music fly high like kites! Special offers this festive season!', type: 'promotion', priority: 'normal', icon: Sparkles, color: 'from-orange-400 to-pink-500', category: 'promotion' },
  { name: 'Black Friday', title: '🖤 Black Friday Mega Sale!', message: 'BIGGEST SALE EVER! Up to 80% off on premium features! Limited time only!', type: 'promotion', priority: 'high', icon: Zap, color: 'from-gray-800 to-purple-600', category: 'promotion' },
  { name: 'Music Day', title: '🎵 World Music Day!', message: 'Happy World Music Day! Free premium features for all artists today!', type: 'promotion', priority: 'high', icon: Music, color: 'from-purple-500 to-pink-500', category: 'promotion' },
  
  // 🔔 Reminders & Alerts (10 templates)
  { name: 'Profile Incomplete', title: '⚠️ Complete Your Profile', message: 'Your profile is incomplete. Add missing details to unlock all features!', type: 'reminder', priority: 'normal', icon: AlertCircle, color: 'from-amber-500 to-orange-500', category: 'reminder' },
  { name: 'Pending Upload', title: '📤 Pending Upload Reminder', message: 'You have an incomplete upload. Complete it now to submit your track!', type: 'reminder', priority: 'normal', icon: Clock, color: 'from-blue-500 to-indigo-500', category: 'reminder' },
  { name: 'Review Required', title: '👀 Action Required', message: 'Your track needs attention. Please review the feedback and resubmit.', type: 'reminder', priority: 'high', icon: AlertCircle, color: 'from-orange-500 to-red-500', category: 'reminder' },
  { name: 'Deadline Approaching', title: '⏰ Deadline Approaching!', message: 'Your release deadline is in 24 hours! Make sure everything is ready.', type: 'reminder', priority: 'high', icon: Clock, color: 'from-red-500 to-rose-500', category: 'reminder' },
  { name: 'Document Expiring', title: '📋 Document Expiring Soon', message: 'Your KYC document will expire in 7 days. Please update to avoid interruption.', type: 'reminder', priority: 'high', icon: AlertCircle, color: 'from-yellow-500 to-amber-500', category: 'reminder' },
  { name: 'Agreement Renewal', title: '📝 Agreement Renewal Due', message: 'Your distribution agreement is due for renewal. Review and sign to continue.', type: 'reminder', priority: 'normal', icon: FileText, color: 'from-blue-500 to-cyan-500', category: 'reminder' },
  { name: 'Inactive Account', title: '💤 We Miss You!', message: 'Your account has been inactive for 30 days. Come back and share your music!', type: 'reminder', priority: 'low', icon: Heart, color: 'from-pink-500 to-rose-500', category: 'reminder' },
  { name: 'New Update Available', title: '🔄 Update Available', message: 'A new version of the dashboard is available. Refresh to get the latest features!', type: 'info', priority: 'low', icon: RefreshCw, color: 'from-blue-500 to-indigo-500', category: 'reminder' },
  
  // 📝 Label Form Templates (NEW - 15 templates)
  { name: 'Label Form Sent', title: '📝 Label Form Sent!', message: 'We have sent you a label completion form. Please fill it out to verify your profile and unlock all features.', type: 'label_form', priority: 'high', icon: FileText, color: 'from-violet-500 to-purple-600', category: 'label_form' },
  { name: 'Label Form Reminder', title: '⏰ Complete Your Label Form', message: 'Don\'t forget! Your label form is waiting for completion. Fill it out to get verified.', type: 'label_form', priority: 'normal', icon: Clock, color: 'from-amber-500 to-orange-500', category: 'label_form' },
  { name: 'Label Form Under Review', title: '🔍 Form Under Review', message: 'Great news! Your label form is now under review. Our team will verify your details shortly.', type: 'label_form', priority: 'normal', icon: Eye, color: 'from-blue-500 to-cyan-500', category: 'label_form' },
  { name: 'Label Form Approved', title: '🎉 Label Form Approved!', message: 'Congratulations! Your label form has been approved. You now have full access to all label features!', type: 'label_form_approved', priority: 'high', icon: CheckCircle, color: 'from-green-500 to-emerald-500', category: 'label_form' },
  { name: 'Label Form Rejected', title: '❌ Label Form Needs Revision', message: 'Your label form requires some corrections. Please review the feedback and resubmit.', type: 'label_form_rejected', priority: 'high', icon: XCircle, color: 'from-red-500 to-rose-500', category: 'label_form' },
  { name: 'Label Verified Badge', title: '✓ You\'re Now a Verified Label!', message: 'Your label has been officially verified! A verification badge will now appear on your profile.', type: 'label_form_approved', priority: 'high', icon: Award, color: 'from-blue-500 to-indigo-600', category: 'label_form' },
  { name: 'Label Form Missing Info', title: '📋 Missing Information', message: 'Some information is missing in your label form. Please complete all required fields to proceed.', type: 'label_form', priority: 'normal', icon: AlertCircle, color: 'from-yellow-500 to-amber-500', category: 'label_form' },
  { name: 'Label Upgrade', title: '⬆️ Label Status Upgraded!', message: 'Your label has been upgraded to Premium status! Enjoy priority distribution and enhanced features.', type: 'achievement', priority: 'high', icon: Crown, color: 'from-amber-400 to-yellow-500', category: 'label_form' },
  { name: 'Artist Code Assigned', title: '🔑 Artist Code Assigned', message: 'Your unique Artist Code has been assigned: {artist_code}. Use this for all official communications.', type: 'info', priority: 'normal', icon: Star, color: 'from-purple-500 to-pink-500', category: 'label_form' },
  { name: 'Label Code Generated', title: '🏷️ Label Code Generated', message: 'Your official Label Code: {label_code} has been generated. This is your unique identifier.', type: 'info', priority: 'normal', icon: Star, color: 'from-yellow-500 to-orange-500', category: 'label_form' },
  { name: 'Form 48H Reminder', title: '⚡ 48 Hours Left!', message: 'Your label form expires in 48 hours! Complete it now to avoid delays in verification.', type: 'reminder', priority: 'high', icon: Clock, color: 'from-red-500 to-orange-500', category: 'label_form' },
  { name: 'Form Successfully Saved', title: '💾 Form Draft Saved', message: 'Your label form draft has been saved. You can continue filling it anytime.', type: 'info', priority: 'low', icon: CheckCircle, color: 'from-green-500 to-teal-500', category: 'label_form' },
  { name: 'Label Partnership', title: '🤝 Partnership Invitation', message: 'You\'ve been invited for a label partnership! Review the terms and accept to collaborate.', type: 'info', priority: 'high', icon: Users, color: 'from-indigo-500 to-purple-500', category: 'label_form' },
  { name: 'Distribution Rights Active', title: '✅ Distribution Rights Active', message: 'Your distribution rights are now active! You can distribute music to 150+ platforms worldwide.', type: 'achievement', priority: 'normal', icon: Globe, color: 'from-cyan-500 to-blue-500', category: 'label_form' },
  { name: 'Label Anniversary', title: '🎊 Happy Label Anniversary!', message: 'It\'s your label anniversary with us! Thank you for {years} years of amazing music distribution!', type: 'celebration', priority: 'normal', icon: Gift, color: 'from-pink-500 to-purple-500', category: 'label_form' },
  
  // 🎬 Video & Film Templates (NEW - 12 templates)
  { name: 'Video Upload Started', title: '🎬 Video Upload Started', message: 'Your video "{video_name}" has started uploading. Processing may take 15-30 minutes.', type: 'info', priority: 'normal', icon: Video, color: 'from-red-500 to-pink-500', category: 'video' },
  { name: 'Video Processing', title: '⏳ Video Processing', message: 'Your video is being processed for distribution. Please wait for confirmation.', type: 'info', priority: 'low', icon: Clock, color: 'from-blue-500 to-indigo-500', category: 'video' },
  { name: 'WebSeries Approved', title: '🎥 Web Series Approved!', message: 'Your web series "{series_name}" has been approved! It will be live on platforms soon.', type: 'video_approved', priority: 'high', icon: Video, color: 'from-purple-500 to-pink-500', category: 'video' },
  { name: 'Film Approved', title: '🎞️ Film Approved!', message: 'Congratulations! Your film "{film_name}" is approved for distribution to OTT platforms.', type: 'video_approved', priority: 'high', icon: Video, color: 'from-amber-500 to-orange-500', category: 'video' },
  { name: 'Episode Added', title: '📺 New Episode Added', message: 'Episode {episode_number} of your web series has been successfully added!', type: 'info', priority: 'normal', icon: Video, color: 'from-green-500 to-teal-500', category: 'video' },
  { name: 'Video Trending', title: '📈 Your Video is Trending!', message: 'Amazing! Your video is trending on YouTube with 50,000+ views!', type: 'trending', priority: 'high', icon: TrendingUp, color: 'from-red-500 via-pink-500 to-purple-500', category: 'video' },
  { name: 'Film Festival Selected', title: '🏆 Film Festival Selection!', message: 'Your film has been selected for the {festival_name}! Congratulations on this achievement!', type: 'achievement', priority: 'high', icon: Trophy, color: 'from-yellow-400 to-amber-500', category: 'video' },
  { name: 'Video Monetization', title: '💰 Monetization Enabled', message: 'Monetization is now enabled for your video content. Start earning from your videos!', type: 'payment', priority: 'normal', icon: DollarSign, color: 'from-green-500 to-emerald-500', category: 'video' },
  { name: 'Content ID Claimed', title: '🔒 Content ID Active', message: 'YouTube Content ID is now protecting your video. Any unauthorized use will be automatically claimed.', type: 'info', priority: 'normal', icon: Shield, color: 'from-blue-500 to-cyan-500', category: 'video' },
  { name: 'Video Quality Upgrade', title: '4K Quality Available', message: 'Your video is now available in 4K quality across all platforms!', type: 'feature_update', priority: 'low', icon: Sparkles, color: 'from-purple-500 to-indigo-500', category: 'video' },
  { name: 'OTT Release Date', title: '📅 OTT Release Confirmed', message: 'Your content will release on {platform_name} on {release_date}. Get ready for the premiere!', type: 'info', priority: 'high', icon: Calendar, color: 'from-cyan-500 to-blue-500', category: 'video' },
  { name: 'Video Views Milestone', title: '🎯 1 Million Views!', message: 'Incredible! Your video has crossed 1 MILLION views! You\'re officially viral!', type: 'milestone', priority: 'high', icon: Zap, color: 'from-yellow-400 via-orange-500 to-red-500', category: 'video' },
  
  // 🌟 Artist Roster Templates (NEW - 10 templates)
  { name: 'Artist Added to Roster', title: '🎤 Artist Added to Roster!', message: 'You\'ve successfully added {artist_name} to your label roster. Start managing their releases!', type: 'info', priority: 'normal', icon: Users, color: 'from-pink-500 to-rose-500', category: 'roster' },
  { name: 'Artist Release Ready', title: '🎵 Artist Release Ready', message: '{artist_name}\'s new track is ready for distribution. Review and approve to go live!', type: 'info', priority: 'normal', icon: Music, color: 'from-purple-500 to-pink-500', category: 'roster' },
  { name: 'Artist Performance Report', title: '📊 Artist Performance Report', message: 'Monthly performance report for {artist_name} is ready. Total streams: {streams}, Earnings: ₹{amount}', type: 'info', priority: 'normal', icon: BarChart3, color: 'from-blue-500 to-cyan-500', category: 'roster' },
  { name: 'Artist Verification Complete', title: '✓ Artist Verified!', message: '{artist_name} has been verified and added to your official roster. They can now release music.', type: 'achievement', priority: 'normal', icon: CheckCircle, color: 'from-green-500 to-emerald-500', category: 'roster' },
  { name: 'Artist Contract Signed', title: '📝 Contract Signed!', message: '{artist_name} has signed the distribution contract. You can now manage their releases.', type: 'info', priority: 'high', icon: FileText, color: 'from-amber-500 to-orange-500', category: 'roster' },
  { name: 'Artist Hit Milestone', title: '🌟 Artist Milestone!', message: '{artist_name} has crossed {streams} streams! Their music is reaching more fans every day.', type: 'milestone', priority: 'normal', icon: Star, color: 'from-yellow-400 to-amber-500', category: 'roster' },
  { name: 'New Artist Request', title: '📩 New Artist Request', message: 'A new artist wants to join your label! Review their profile and accept or reject.', type: 'info', priority: 'normal', icon: Users, color: 'from-indigo-500 to-purple-500', category: 'roster' },
  { name: 'Artist Payout Due', title: '💸 Artist Payout Due', message: 'Royalty payout for {artist_name} is due. Amount: ₹{amount}. Process the payment soon.', type: 'payment', priority: 'high', icon: DollarSign, color: 'from-green-500 to-teal-500', category: 'roster' },
  { name: 'Artist Top Performer', title: '🏆 Top Performer of the Month!', message: '{artist_name} is your top performing artist this month with {streams} streams!', type: 'achievement', priority: 'high', icon: Trophy, color: 'from-amber-400 to-yellow-500', category: 'roster' },
  { name: 'Artist Collaboration', title: '🤝 Collaboration Opportunity', message: '{artist1_name} and {artist2_name} would make a great collaboration! Connect them for a hit track.', type: 'info', priority: 'low', icon: Users, color: 'from-purple-500 to-pink-500', category: 'roster' },
  
  // 🎊 More Festival & Occasion Templates (NEW - 10 templates)
  { name: 'Durga Puja', title: '🙏 Shubho Durga Puja!', message: 'May Goddess Durga bless your music journey! Celebrate with 45% off on premium features.', type: 'promotion', priority: 'normal', icon: Sparkles, color: 'from-red-500 via-orange-500 to-yellow-500', category: 'promotion' },
  { name: 'Onam Special', title: '🌼 Happy Onam!', message: 'Celebrate the harvest festival with special offers! 35% off on all distribution services.', type: 'promotion', priority: 'normal', icon: Gift, color: 'from-yellow-400 to-orange-500', category: 'promotion' },
  { name: 'Pongal Special', title: '🎋 Happy Pongal!', message: 'Wish you a prosperous Pongal! Special discounts on Tamil music distribution.', type: 'promotion', priority: 'normal', icon: Sparkles, color: 'from-orange-500 to-red-500', category: 'promotion' },
  { name: 'Baisakhi Special', title: '🌾 Happy Baisakhi!', message: 'Celebrate the harvest festival! Special offers for Punjabi artists - 50% off!', type: 'promotion', priority: 'normal', icon: Gift, color: 'from-green-500 to-yellow-500', category: 'promotion' },
  { name: 'Guru Purnima', title: '🙏 Happy Guru Purnima!', message: 'Salute to all the teachers and mentors! Special thanks to our artist community.', type: 'celebration', priority: 'low', icon: Star, color: 'from-purple-500 to-indigo-500', category: 'promotion' },
  { name: 'Valentine\'s Day', title: '❤️ Happy Valentine\'s Day!', message: 'Share the love through music! 30% off on romantic song distribution this Valentine\'s.', type: 'promotion', priority: 'normal', icon: Heart, color: 'from-pink-500 via-red-500 to-rose-500', category: 'promotion' },
  { name: 'Earth Day', title: '🌍 Happy Earth Day!', message: 'Make music for a greener planet! Support environmental causes with your art.', type: 'info', priority: 'low', icon: Globe, color: 'from-green-500 to-teal-500', category: 'promotion' },
  { name: 'Summer Sale', title: '☀️ Summer Sale!', message: 'Beat the heat with cool deals! Up to 70% off on premium distribution this summer.', type: 'promotion', priority: 'high', icon: Zap, color: 'from-yellow-400 via-orange-500 to-red-500', category: 'promotion' },
  { name: 'Monsoon Magic', title: '🌧️ Monsoon Magic Offer!', message: 'Rainy season special! Perfect time to release soulful music. 40% off on all services.', type: 'promotion', priority: 'normal', icon: Sparkles, color: 'from-blue-500 to-cyan-500', category: 'promotion' },
  { name: 'Year End Sale', title: '🎊 Year End Mega Sale!', message: 'End the year on a high note! Massive discounts on annual premium plans - up to 80% off!', type: 'promotion', priority: 'high', icon: Gift, color: 'from-purple-500 via-pink-500 to-red-500', category: 'promotion' },
  
  // 🎓 Educational & Tips (8 templates)
  { name: 'Marketing Tips', title: '💡 Pro Tip: Marketing', message: 'Share your music on social media at peak hours (7-9 PM) for maximum engagement!', type: 'info', priority: 'low', icon: Info, color: 'from-cyan-500 to-blue-500', category: 'tips' },
  { name: 'Quality Tips', title: '🎚️ Audio Quality Tip', message: 'Upload tracks in WAV format for best quality. MP3 at 320kbps is also acceptable.', type: 'info', priority: 'low', icon: Music, color: 'from-purple-500 to-indigo-500', category: 'tips' },
  { name: 'Metadata Tips', title: '📋 Metadata Matters!', message: 'Complete metadata increases your discoverability. Don\'t skip the details!', type: 'info', priority: 'low', icon: Info, color: 'from-blue-500 to-cyan-500', category: 'tips' },
  { name: 'Artwork Tips', title: '🎨 Cover Art Tips', message: 'Use high-quality 3000x3000px artwork for best display across all platforms.', type: 'info', priority: 'low', icon: Palette, color: 'from-pink-500 to-purple-500', category: 'tips' },
  { name: 'Release Strategy', title: '📅 Release Strategy', message: 'Release new music on Fridays for maximum playlist consideration and visibility!', type: 'info', priority: 'low', icon: Calendar, color: 'from-green-500 to-teal-500', category: 'tips' },
  { name: 'Engagement Tips', title: '🤝 Fan Engagement', message: 'Respond to comments and messages. Engaged fans stream more and share your music!', type: 'info', priority: 'low', icon: Users, color: 'from-indigo-500 to-purple-500', category: 'tips' },
  { name: 'Growth Hack', title: '🚀 Growth Hack', message: 'Collaborate with other artists to tap into their audience. Cross-promotion works!', type: 'info', priority: 'low', icon: TrendingUp, color: 'from-orange-500 to-red-500', category: 'tips' },
  { name: 'Royalty Guide', title: '💰 Royalty Guide', message: 'Streaming royalties typically take 2-3 months to reflect. Patience pays off!', type: 'info', priority: 'low', icon: DollarSign, color: 'from-green-500 to-emerald-500', category: 'tips' },
  
  // 🎪 Engagement & Interaction (8 templates)
  { name: 'Poll Invitation', title: '📊 Vote Now!', message: 'We want your opinion! Participate in our poll and help shape the future of the platform.', type: 'info', priority: 'low', icon: Users, color: 'from-purple-500 to-pink-500', category: 'engagement' },
  { name: 'Community Event', title: '🎪 Community Event!', message: 'Join our live artist meetup this Saturday! Network and learn from fellow creators.', type: 'info', priority: 'normal', icon: Users, color: 'from-cyan-500 to-blue-500', category: 'engagement' },
  { name: 'Contest Alert', title: '🏆 Contest Alert!', message: 'Enter our monthly music contest! Top 3 winners get premium features for a year!', type: 'promotion', priority: 'high', icon: Trophy, color: 'from-yellow-500 to-orange-500', category: 'engagement' },
  { name: 'Collaboration Match', title: '🤝 Collaboration Opportunity!', message: 'We found artists with similar styles! Check out potential collaborators in your dashboard.', type: 'info', priority: 'normal', icon: Users, color: 'from-indigo-500 to-purple-500', category: 'engagement' },
  { name: 'Fan Shoutout', title: '❤️ Fan Love!', message: 'Your fans are talking about you! Check out the latest comments and reviews.', type: 'info', priority: 'low', icon: Heart, color: 'from-pink-500 to-red-500', category: 'engagement' },
  { name: 'Social Connect', title: '📱 Connect Socials', message: 'Link your social media accounts to boost your profile and reach more fans!', type: 'info', priority: 'low', icon: Users, color: 'from-blue-500 to-cyan-500', category: 'engagement' },
  { name: 'Story Feature', title: '📖 Featured Story', message: 'Your artist journey has been featured! Share your story with the community.', type: 'achievement', priority: 'normal', icon: Star, color: 'from-purple-500 to-pink-500', category: 'engagement' },
  { name: 'Mentor Match', title: '🎓 Mentor Available', message: 'A senior artist is available for mentorship! Connect and learn from the best.', type: 'info', priority: 'normal', icon: Users, color: 'from-green-500 to-teal-500', category: 'engagement' },
];

export default function AdminNotificationTemplates() {
  const [templates, setTemplates] = useState<NotificationTemplate[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showSendDialog, setShowSendDialog] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<NotificationTemplate | typeof PRESET_TEMPLATES[0] | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sendToAll, setSendToAll] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [sending, setSending] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  
  // Form states
  const [formName, setFormName] = useState('');
  const [formTitle, setFormTitle] = useState('');
  const [formMessage, setFormMessage] = useState('');
  const [formType, setFormType] = useState('info');
  const [formPriority, setFormPriority] = useState('normal');
  
  const { toast } = useToast();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [templatesData, usersData] = await Promise.all([
        db.query('notification_templates', { order: '_created_at.desc' }),
        db.query('user_profiles', { order: '_created_at.desc' })
      ]);
      setTemplates(templatesData || []);
      setUsers(usersData || []);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTemplate = async () => {
    if (!formName || !formTitle || !formMessage) {
      toast({ title: 'Please fill all fields', variant: 'destructive' });
      return;
    }
    
    try {
      await db.insert('notification_templates', {
        name: formName,
        title: formTitle,
        message: formMessage,
        type: formType,
        priority: formPriority,
        is_active: 1
      });
      
      toast({ title: '✅ Template Created!' });
      setShowCreateDialog(false);
      resetForm();
      fetchData();
    } catch (error) {
      toast({ title: 'Error creating template', variant: 'destructive' });
    }
  };

  const handleDeleteTemplate = async (id: number) => {
    try {
      await db.delete('notification_templates', { _row_id: `eq.${id}` });
      toast({ title: 'Template Deleted' });
      fetchData();
    } catch (error) {
      toast({ title: 'Error deleting template', variant: 'destructive' });
    }
  };

  const handleSendNotification = async () => {
    if (!selectedTemplate) return;
    
    const targetUsers = sendToAll ? users : users.filter(u => selectedUsers.includes(u.user_id));
    if (targetUsers.length === 0) {
      toast({ title: 'Please select at least one user', variant: 'destructive' });
      return;
    }

    setSending(true);
    try {
      for (const user of targetUsers) {
        await db.insert('admin_notifications', {
          user_id: user.user_id,
          title: selectedTemplate.title,
          message: selectedTemplate.message,
          type: selectedTemplate.type,
          priority: selectedTemplate.priority
        });
      }
      
      toast({ title: `✅ Sent to ${targetUsers.length} users!` });
      setShowSendDialog(false);
      setSelectedUsers([]);
      setSendToAll(false);
    } catch (error) {
      toast({ title: 'Error sending notifications', variant: 'destructive' });
    } finally {
      setSending(false);
    }
  };

  const resetForm = () => {
    setFormName('');
    setFormTitle('');
    setFormMessage('');
    setFormType('info');
    setFormPriority('normal');
  };

  const filteredPresets = PRESET_TEMPLATES.filter(t => 
    t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getTypeIcon = (type: string) => {
    const icons: Record<string, React.ReactNode> = {
      welcome: <Star className="w-4 h-4" />,
      track_approved: <Music className="w-4 h-4" />,
      track_rejected: <XCircle className="w-4 h-4" />,
      track_live: <Zap className="w-4 h-4" />,
      payment: <DollarSign className="w-4 h-4" />,
      royalty: <TrendingUp className="w-4 h-4" />,
      kyc_approved: <Shield className="w-4 h-4" />,
      kyc_pending: <Clock className="w-4 h-4" />,
      kyc_rejected: <XCircle className="w-4 h-4" />,
      achievement: <Trophy className="w-4 h-4" />,
      milestone: <TrendingUp className="w-4 h-4" />,
      trending: <TrendingUp className="w-4 h-4" />,
      promotion: <Gift className="w-4 h-4" />,
      feature_update: <Sparkles className="w-4 h-4" />,
      maintenance: <AlertCircle className="w-4 h-4" />,
      video_approved: <Video className="w-4 h-4" />,
      video_rejected: <XCircle className="w-4 h-4" />,
      support: <MessageSquare className="w-4 h-4" />,
      feedback: <Heart className="w-4 h-4" />,
      announcement: <Megaphone className="w-4 h-4" />,
      celebration: <Gift className="w-4 h-4" />,
      info: <Info className="w-4 h-4" />
    };
    return icons[type] || <Bell className="w-4 h-4" />;
  };

  // Categories for filtering - Enhanced with new categories
  const categories = [
    { id: 'all', name: 'All', icon: Sparkles, count: PRESET_TEMPLATES.length, color: 'from-purple-500 to-pink-500' },
    { id: 'welcome', name: 'Welcome', icon: Star, count: PRESET_TEMPLATES.filter(t => (t as typeof PRESET_TEMPLATES[0] & {category?: string}).category === 'welcome' || t.type === 'welcome').length, color: 'from-blue-500 to-indigo-500' },
    { id: 'label_form', name: 'Label Form', icon: FileText, count: PRESET_TEMPLATES.filter(t => (t as typeof PRESET_TEMPLATES[0] & {category?: string}).category === 'label_form' || t.type?.includes('label_form')).length, color: 'from-violet-500 to-purple-600' },
    { id: 'trending', name: 'Trending', icon: Flame, count: PRESET_TEMPLATES.filter(t => (t as typeof PRESET_TEMPLATES[0] & {category?: string}).category === 'trending' || t.type === 'trending').length, color: 'from-red-500 to-orange-500' },
    { id: 'track', name: 'Tracks', icon: Music, count: PRESET_TEMPLATES.filter(t => t.type.includes('track') || t.name.toLowerCase().includes('track') || t.name.toLowerCase().includes('release')).length, color: 'from-purple-500 to-pink-500' },
    { id: 'video', name: 'Video/Film', icon: Video, count: PRESET_TEMPLATES.filter(t => (t as typeof PRESET_TEMPLATES[0] & {category?: string}).category === 'video' || t.type?.includes('video')).length, color: 'from-red-500 to-pink-500' },
    { id: 'roster', name: 'Artist Roster', icon: Users, count: PRESET_TEMPLATES.filter(t => (t as typeof PRESET_TEMPLATES[0] & {category?: string}).category === 'roster').length, color: 'from-pink-500 to-rose-500' },
    { id: 'payment', name: 'Payments', icon: DollarSign, count: PRESET_TEMPLATES.filter(t => (t as typeof PRESET_TEMPLATES[0] & {category?: string}).category === 'payment' || t.type === 'payment' || t.type === 'royalty').length, color: 'from-green-500 to-emerald-500' },
    { id: 'achievement', name: 'Achievements', icon: Trophy, count: PRESET_TEMPLATES.filter(t => t.type === 'achievement' || t.type === 'milestone').length, color: 'from-yellow-500 to-orange-500' },
    { id: 'promotion', name: 'Promotions', icon: Gift, count: PRESET_TEMPLATES.filter(t => (t as typeof PRESET_TEMPLATES[0] & {category?: string}).category === 'promotion' || t.type === 'promotion').length, color: 'from-pink-500 to-purple-500' },
    { id: 'reminder', name: 'Reminders', icon: Clock, count: PRESET_TEMPLATES.filter(t => (t as typeof PRESET_TEMPLATES[0] & {category?: string}).category === 'reminder' || t.type === 'reminder').length, color: 'from-amber-500 to-orange-500' },
    { id: 'tips', name: 'Tips', icon: Info, count: PRESET_TEMPLATES.filter(t => (t as typeof PRESET_TEMPLATES[0] & {category?: string}).category === 'tips').length, color: 'from-cyan-500 to-blue-500' },
    { id: 'engagement', name: 'Engagement', icon: Users, count: PRESET_TEMPLATES.filter(t => (t as typeof PRESET_TEMPLATES[0] & {category?: string}).category === 'engagement').length, color: 'from-indigo-500 to-purple-500' },
    { id: 'kyc', name: 'KYC', icon: Shield, count: PRESET_TEMPLATES.filter(t => t.type.includes('kyc')).length, color: 'from-green-500 to-teal-500' },
    { id: 'support', name: 'Support', icon: MessageSquare, count: PRESET_TEMPLATES.filter(t => t.type === 'support' || t.type === 'feedback').length, color: 'from-indigo-500 to-blue-500' },
  ];

  // Filter templates by category - Enhanced
  const filteredByCategory = categoryFilter === 'all' 
    ? filteredPresets 
    : filteredPresets.filter(t => {
        const template = t as typeof PRESET_TEMPLATES[0] & { category?: string };
        if (categoryFilter === 'welcome') return template.category === 'welcome' || t.type === 'welcome' || t.name.toLowerCase().includes('welcome');
        if (categoryFilter === 'label_form') return template.category === 'label_form' || t.type?.includes('label_form') || t.name.toLowerCase().includes('label form');
        if (categoryFilter === 'trending') return template.category === 'trending' || t.type === 'trending' || t.name.toLowerCase().includes('viral') || t.name.toLowerCase().includes('trending');
        if (categoryFilter === 'track') return t.type.includes('track') || t.name.toLowerCase().includes('track') || t.name.toLowerCase().includes('release');
        if (categoryFilter === 'video') return template.category === 'video' || t.type?.includes('video') || t.name.toLowerCase().includes('video') || t.name.toLowerCase().includes('film') || t.name.toLowerCase().includes('webseries');
        if (categoryFilter === 'roster') return template.category === 'roster' || t.name.toLowerCase().includes('artist') && (t.name.toLowerCase().includes('roster') || t.name.toLowerCase().includes('added'));
        if (categoryFilter === 'payment') return template.category === 'payment' || t.type === 'payment' || t.type === 'royalty' || t.name.toLowerCase().includes('payout') || t.name.toLowerCase().includes('earning');
        if (categoryFilter === 'achievement') return t.type === 'achievement' || t.type === 'milestone';
        if (categoryFilter === 'promotion') return template.category === 'promotion' || t.type === 'promotion' || t.name.toLowerCase().includes('offer') || t.name.toLowerCase().includes('sale');
        if (categoryFilter === 'reminder') return template.category === 'reminder' || t.type === 'reminder' || t.name.toLowerCase().includes('reminder');
        if (categoryFilter === 'tips') return template.category === 'tips' || t.name.toLowerCase().includes('tip') || t.name.toLowerCase().includes('guide');
        if (categoryFilter === 'engagement') return template.category === 'engagement' || t.name.toLowerCase().includes('event') || t.name.toLowerCase().includes('contest');
        if (categoryFilter === 'kyc') return t.type.includes('kyc');
        if (categoryFilter === 'support') return t.type === 'support' || t.type === 'feedback';
        return true;
      });

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader className="w-8 h-8 text-purple-400 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stylish Header */}
      <div className="relative overflow-hidden rounded-2xl p-6">
        <div className="absolute inset-0 bg-gradient-to-r from-purple-600/20 via-pink-600/20 to-orange-500/20" />
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNIDQwIDAgTCAwIDAgMCA0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLW9wYWNpdHk9IjAuMDUiIHN0cm9rZS13aWR0aD0iMSIvPjwvcGF0dGVybj48L2RlZnM+PHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0idXJsKCNncmlkKSIvPjwvc3ZnPg==')] opacity-50" />
        
        <div className="relative flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center shadow-xl bg-gradient-to-br from-purple-500 to-pink-500 animate-pulse">
              <Bell className="w-7 h-7 text-white" />
            </div>
            <div>
              <h3 className="text-2xl font-bold text-white flex items-center gap-2">
                Notification Templates
                <Sparkles className="w-5 h-5 text-yellow-400 animate-pulse" />
              </h3>
              <p className="text-gray-400">{PRESET_TEMPLATES.length}+ pre-built templates ready to send</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button onClick={() => setShowCreateDialog(true)} className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 shadow-lg shadow-purple-500/25">
              <Plus className="w-4 h-4 mr-2" />
              Create Template
            </Button>
          </div>
        </div>
        
        {/* Stats row */}
        <div className="relative grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6">
          <div className="p-3 rounded-xl bg-white/5 border border-white/10">
            <p className="text-2xl font-bold text-white">{PRESET_TEMPLATES.length}</p>
            <p className="text-xs text-gray-400">Total Templates</p>
          </div>
          <div className="p-3 rounded-xl bg-white/5 border border-white/10">
            <p className="text-2xl font-bold text-green-400">{PRESET_TEMPLATES.filter(t => t.priority === 'high').length}</p>
            <p className="text-xs text-gray-400">High Priority</p>
          </div>
          <div className="p-3 rounded-xl bg-white/5 border border-white/10">
            <p className="text-2xl font-bold text-purple-400">{templates.length}</p>
            <p className="text-xs text-gray-400">Custom Templates</p>
          </div>
          <div className="p-3 rounded-xl bg-white/5 border border-white/10">
            <p className="text-2xl font-bold text-blue-400">{users.length}</p>
            <p className="text-xs text-gray-400">Recipients</p>
          </div>
        </div>
      </div>

      {/* Search and Category Filter */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search templates by name, message..."
              className="bg-white/5 border-white/10 pl-10 h-12"
            />
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          </div>
        </div>
        
        {/* Category Pills */}
        <ScrollArea className="w-full">
          <div className="flex gap-2 pb-2">
            {categories.map((cat) => (
              <Button
                key={cat.id}
                variant={categoryFilter === cat.id ? 'default' : 'outline'}
                size="sm"
                onClick={() => setCategoryFilter(cat.id)}
                className={`flex-shrink-0 ${
                  categoryFilter === cat.id 
                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 border-0' 
                    : 'border-white/20 hover:bg-white/10'
                }`}
              >
                <cat.icon className="w-3 h-3 mr-2" />
                {cat.name}
                <Badge className="ml-2 bg-white/20 text-white text-xs px-1.5">{cat.count}</Badge>
              </Button>
            ))}
          </div>
        </ScrollArea>
      </div>

      {/* Preset Templates Grid */}
      <div>
        <h4 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <Star className="w-5 h-5 text-yellow-400 animate-pulse" />
          Quick Send Templates ({filteredByCategory.length})
        </h4>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredByCategory.map((template, idx) => (
            <Card 
              key={idx}
              className="glass-morphism border-white/10 hover:border-purple-500/40 transition-all duration-300 group cursor-pointer overflow-hidden hover:scale-[1.02] hover:shadow-xl hover:shadow-purple-500/10"
              style={{ animationDelay: `${idx * 50}ms` }}
            >
              <div className={`h-1.5 bg-gradient-to-r ${template.color} group-hover:h-2 transition-all`} />
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${template.color} flex items-center justify-center group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 shadow-lg`}>
                    <template.icon className="w-5 h-5 text-white" />
                  </div>
                  <Badge 
                    variant="outline" 
                    className={`text-xs ${
                      template.priority === 'high' 
                        ? 'border-red-500/50 text-red-400 bg-red-500/10' 
                        : template.priority === 'low'
                          ? 'border-gray-500/50 text-gray-400'
                          : 'border-white/20 text-gray-400'
                    }`}
                  >
                    {template.priority}
                  </Badge>
                </div>
                <h4 className="font-semibold text-white text-sm mb-1 line-clamp-1 group-hover:text-purple-300 transition-colors">{template.name}</h4>
                <p className="text-xs text-purple-400/80 mb-1 line-clamp-1">{template.title}</p>
                <p className="text-xs text-gray-500 line-clamp-2 mb-3 min-h-[32px]">{template.message}</p>
                <div className="flex gap-2">
                  <Button 
                    size="sm" 
                    onClick={() => {
                      setSelectedTemplate(template);
                      setShowSendDialog(true);
                    }}
                    className="flex-1 bg-gradient-to-r from-purple-600/80 to-pink-600/80 hover:from-purple-600 hover:to-pink-600 text-white border-0"
                  >
                    <Send className="w-3 h-3 mr-1" />
                    Send
                  </Button>
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => {
                      navigator.clipboard.writeText(template.message);
                      toast({ title: '📋 Copied to clipboard!' });
                    }}
                    className="border-white/20 hover:bg-white/10"
                  >
                    <Copy className="w-3 h-3" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        
        {filteredByCategory.length === 0 && (
          <div className="text-center py-12">
            <Bell className="w-12 h-12 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400">No templates found matching your search</p>
          </div>
        )}
      </div>

      {/* Custom Templates */}
      {templates.length > 0 && (
        <div>
          <h4 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Edit2 className="w-5 h-5 text-blue-400" />
            Custom Templates ({templates.length})
          </h4>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {templates.map((template) => (
              <Card key={template._row_id} className="glass-morphism border-white/10 hover:border-blue-500/30 transition-all">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center">
                      {getTypeIcon(template.type)}
                    </div>
                    <div className="flex gap-1">
                      <Button 
                        size="icon" 
                        variant="ghost" 
                        className="h-8 w-8"
                        onClick={() => {
                          setSelectedTemplate(template);
                          setShowSendDialog(true);
                        }}
                      >
                        <Send className="w-3 h-3" />
                      </Button>
                      <Button 
                        size="icon" 
                        variant="ghost" 
                        className="h-8 w-8 text-red-400"
                        onClick={() => handleDeleteTemplate(template._row_id)}
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                  <h4 className="font-medium text-white text-sm mb-1">{template.name}</h4>
                  <p className="text-xs text-purple-400 mb-1">{template.title}</p>
                  <p className="text-xs text-gray-400 line-clamp-2">{template.message}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Create Template Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="bg-card border-white/10 max-w-md">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <Plus className="w-5 h-5 text-purple-400" />
              Create Custom Template
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 mt-4">
            <div className="space-y-2">
              <label className="text-sm text-gray-400">Template Name</label>
              <Input
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                placeholder="e.g., Welcome Artist"
                className="bg-white/5 border-white/10"
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-sm text-gray-400">Notification Title</label>
              <Input
                value={formTitle}
                onChange={(e) => setFormTitle(e.target.value)}
                placeholder="e.g., 🎉 Welcome!"
                className="bg-white/5 border-white/10"
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-sm text-gray-400">Message</label>
              <Textarea
                value={formMessage}
                onChange={(e) => setFormMessage(e.target.value)}
                placeholder="Enter notification message..."
                className="bg-white/5 border-white/10 min-h-24"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm text-gray-400">Type</label>
                <Select value={formType} onValueChange={setFormType}>
                  <SelectTrigger className="bg-white/5 border-white/10">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-card border-white/10">
                    <SelectItem value="info">ℹ️ Info</SelectItem>
                    <SelectItem value="welcome">👋 Welcome</SelectItem>
                    <SelectItem value="track_approved">✅ Track Approved</SelectItem>
                    <SelectItem value="payment">💰 Payment</SelectItem>
                    <SelectItem value="achievement">🏆 Achievement</SelectItem>
                    <SelectItem value="promotion">🎁 Promotion</SelectItem>
                    <SelectItem value="announcement">📢 Announcement</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <label className="text-sm text-gray-400">Priority</label>
                <Select value={formPriority} onValueChange={setFormPriority}>
                  <SelectTrigger className="bg-white/5 border-white/10">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-card border-white/10">
                    <SelectItem value="low">🟢 Low</SelectItem>
                    <SelectItem value="normal">🔵 Normal</SelectItem>
                    <SelectItem value="high">🔴 High</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          
          <DialogFooter className="mt-6">
            <Button variant="outline" onClick={() => setShowCreateDialog(false)}>Cancel</Button>
            <Button onClick={handleCreateTemplate} className="bg-gradient-to-r from-purple-600 to-pink-600">
              <Plus className="w-4 h-4 mr-2" />
              Create
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Send Notification Dialog */}
      <Dialog open={showSendDialog} onOpenChange={setShowSendDialog}>
        <DialogContent className="bg-card border-white/10 max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <Send className="w-5 h-5 text-purple-400" />
              Send Notification
            </DialogTitle>
            <DialogDescription className="text-gray-400">
              Send this notification to selected users
            </DialogDescription>
          </DialogHeader>
          
          {selectedTemplate && (
            <div className="space-y-4 mt-4">
              {/* Preview */}
              <div className="p-4 rounded-xl bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/20">
                <p className="text-sm text-gray-400 mb-1">Preview</p>
                <p className="text-white font-medium">{selectedTemplate.title}</p>
                <p className="text-sm text-gray-300 mt-1">{selectedTemplate.message}</p>
              </div>
              
              {/* Target Selection */}
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 rounded-lg bg-white/5">
                  <div>
                    <p className="text-white font-medium">Send to All Users</p>
                    <p className="text-xs text-gray-400">{users.length} users</p>
                  </div>
                  <Switch checked={sendToAll} onCheckedChange={setSendToAll} />
                </div>
                
                {!sendToAll && (
                  <ScrollArea className="h-60 rounded-lg border border-white/10 p-2">
                    <div className="space-y-2">
                      {users.map(user => (
                        <div 
                          key={user.user_id}
                          onClick={() => {
                            setSelectedUsers(prev => 
                              prev.includes(user.user_id)
                                ? prev.filter(id => id !== user.user_id)
                                : [...prev, user.user_id]
                            );
                          }}
                          className={`flex items-center gap-3 p-2 rounded-lg cursor-pointer transition-all ${
                            selectedUsers.includes(user.user_id)
                              ? 'bg-purple-500/20 border border-purple-500/30'
                              : 'bg-white/5 hover:bg-white/10'
                          }`}
                        >
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                            user.account_type === 'label' ? 'bg-yellow-500/20' : 'bg-purple-500/20'
                          }`}>
                            {user.account_type === 'label' ? <Crown className="w-4 h-4 text-yellow-400" /> : <Users className="w-4 h-4 text-purple-400" />}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm text-white truncate">{user.display_name || user.label_name || 'User'}</p>
                            <p className="text-xs text-gray-400 truncate">{user.email || user.user_id}</p>
                          </div>
                          {selectedUsers.includes(user.user_id) && (
                            <CheckCircle className="w-4 h-4 text-purple-400" />
                          )}
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                )}
                
                {!sendToAll && selectedUsers.length > 0 && (
                  <p className="text-sm text-purple-400">
                    {selectedUsers.length} user(s) selected
                  </p>
                )}
              </div>
            </div>
          )}
          
          <DialogFooter className="mt-6">
            <Button variant="outline" onClick={() => setShowSendDialog(false)}>Cancel</Button>
            <Button 
              onClick={handleSendNotification} 
              disabled={sending || (!sendToAll && selectedUsers.length === 0)}
              className="bg-gradient-to-r from-purple-600 to-pink-600"
            >
              {sending ? (
                <Loader className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Send className="w-4 h-4 mr-2" />
              )}
              Send Notification
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
