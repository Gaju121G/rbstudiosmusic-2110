// @ts-nocheck
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { 
  Mail, Send, Users, User, Search, Filter, CheckCircle, XCircle, 
  AlertCircle, Clock, Sparkles, RefreshCw, Building2, Mic, Crown,
  Star, Zap, FileText, Copy, Eye, Edit2, Trash2, Plus, Check,
  MailPlus, MailCheck, MailX, Inbox, Archive, Settings, Globe,
  Activity, TrendingUp, Bell, MessageSquare, ChevronRight, Play,
  DollarSign, Music, Shield, Award, Hash, Phone, Calendar,
  Disc3, Layers, ExternalLink, Smartphone
} from 'lucide-react';
import db from '@/lib/shared/kliv-database.js';
import functions from '@/lib/shared/kliv-functions.js';
import { useToast } from '@/hooks/use-toast';
import GmailEmailSender from './GmailEmailSender';

interface UserProfile {
  _row_id: number;
  user_id: string;
  display_name?: string;
  label_name?: string;
  account_type?: string;
  email?: string;
  phone?: string;
  profile_image?: string;
  kyc_status?: string;
  verification_status?: string;
  is_blocked?: number;
  _created_at?: number;
}

interface Track {
  _row_id: number;
  title: string;
  singer?: string;
  status: string;
  _created_by?: string;
  cover_art?: string;
  genre?: string;
  album_name?: string;
  streams?: number;
  earnings?: number;
}

interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  body: string;
  type: string;
  icon: React.ElementType;
  color: string;
}

const emailTemplates: EmailTemplate[] = [
  {
    id: 'welcome',
    name: '🎉 Welcome Message',
    subject: '🎉 Welcome to Royal Banjara Studio - Your Music Journey Begins!',
    body: `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🎵 ROYAL BANJARA STUDIO 🎵
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Dear {{name}},

🌟 WELCOME TO THE FAMILY! 🌟

We're absolutely thrilled to have you join Royal Banjara Studio! Your artist/label account is now active and ready to use.

╔════════════════════════════════════╗
║     🎤 YOUR ARTIST PROFILE         ║
╠════════════════════════════════════╣
║ Name: {{name}}                     ║
║ Type: {{account_type}}             ║
║ Status: ✅ ACTIVE                  ║
╚════════════════════════════════════╝

🚀 WHAT YOU CAN DO NOW:
━━━━━━━━━━━━━━━━━━━━━
✅ Upload unlimited tracks
✅ Distribute to 150+ platforms
✅ Track your royalties in real-time
✅ Access detailed analytics
✅ Get verified badge
✅ Create artist website

🎯 QUICK START GUIDE:
━━━━━━━━━━━━━━━━━━━━━
1️⃣ Complete your profile
2️⃣ Upload your first track
3️⃣ Set your release date
4️⃣ Go LIVE worldwide!

🎧 PLATFORMS WE DISTRIBUTE TO:
Spotify • Apple Music • YouTube Music • JioSaavn • Gaana • Wynk • Amazon Music • TikTok • Instagram • And 140+ more!

Let's make your music reach millions! 🔥

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Best regards,
Royal Banjara Studio Team
📧 support@rbstudiosmusic.site
🌐 www.rbstudiosmusic.us.ci
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`,
    type: 'welcome',
    icon: Star,
    color: 'from-yellow-500 to-orange-500'
  },
  {
    id: 'track_live',
    name: '🚀 Track Now LIVE!',
    subject: '🚀 LIVE NOW: "{{track_title}}" is Streaming Worldwide!',
    body: `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🎵 ROYAL BANJARA STUDIO 🎵
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Dear {{name}},

🎉🎉🎉 CONGRATULATIONS! 🎉🎉🎉

Your track is now LIVE on all major streaming platforms worldwide!

╔═══════════════════════════════════════════╗
║              📀 TRACK DETAILS             ║
╠═══════════════════════════════════════════╣
║ 🎵 Title: {{track_title}}                 ║
║ 🎤 Artist: {{artist}}                     ║
║ 🎼 Album: {{album}}                       ║
║ 🎵 Genre: {{genre}}                       ║
║ 🆔 Catalog ID: {{catalog_id}}             ║
║ 📅 Release Date: {{date}}                 ║
║ 🔢 Status: ✅ LIVE                        ║
╚═══════════════════════════════════════════╝

🌍 NOW STREAMING ON:
━━━━━━━━━━━━━━━━━━━━
┌─────────────────┬─────────────────┐
│ ✅ Spotify      │ ✅ Apple Music  │
│ ✅ JioSaavn     │ ✅ Gaana        │
│ ✅ Amazon Music │ ✅ YouTube Music│
│ ✅ Wynk Music   │ ✅ TikTok       │
│ ✅ Instagram    │ ✅ Facebook     │
└─────────────────┴─────────────────┘
+ 140+ more platforms worldwide!

🔥 NEXT STEPS TO BOOST YOUR STREAMS:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📱 Share your song links on social media
🎯 Tell your fans to stream & save
📊 Check real-time analytics in dashboard
🔄 Submit for playlist consideration

💡 PRO TIP: Consistent engagement in the first 48 hours boosts algorithm visibility!

Keep creating amazing music! 🎶🔥

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Best regards,
Royal Banjara Studio Team
📧 support@rbstudiosmusic.site
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`,
    type: 'track_live',
    icon: Zap,
    color: 'from-green-500 to-emerald-500'
  },
  {
    id: 'under_review',
    name: '🔍 Under Review',
    subject: '🔍 Track Under Review - "{{track_title}}" | Catalog: {{catalog_id}}',
    body: `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🎵 ROYAL BANJARA STUDIO 🎵
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Dear {{name}},

Your track submission is currently under review by our quality assurance team! 🎵

╔═══════════════════════════════════════════╗
║          📋 SUBMISSION DETAILS            ║
╠═══════════════════════════════════════════╣
║ 🎵 Track: {{track_title}}                 ║
║ 🎤 Artist: {{artist}}                     ║
║ 🎼 Album: {{album}}                       ║
║ 🎵 Genre: {{genre}}                       ║
║ 🆔 Catalog ID: {{catalog_id}}             ║
║ 📅 Submitted: {{date}}                    ║
║ 🔄 Status: 🔍 UNDER REVIEW               ║
╚═══════════════════════════════════════════╝

⏱️ REVIEW CHECKLIST:
━━━━━━━━━━━━━━━━━━━━━
☑️ Audio quality verification
☑️ Metadata accuracy check
☑️ Cover art specifications
☑️ Content policy compliance
☑️ Copyright clearance

⏰ Expected Review Time: 24-48 hours

📧 We'll notify you as soon as the review is complete!

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Thank you for your patience!
Royal Banjara Studio Team
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`,
    type: 'under_review',
    icon: Clock,
    color: 'from-blue-500 to-indigo-500'
  },
  {
    id: 'takedown_notice',
    name: '⚠️ Takedown Notice',
    subject: '⚠️ URGENT: Takedown Notice for "{{track_title}}"',
    body: `Dear {{name}},

⚠️ IMPORTANT NOTICE ⚠️

We have received a takedown request for your content on our platform.

━━━━━━━━━━━━━━━━━━━━━━━━━━━
📀 AFFECTED CONTENT
━━━━━━━━━━━━━━━━━━━━━━━━━━━
🎵 Track: {{track_title}}
🎤 Artist: {{artist}}
🆔 Catalog ID: {{catalog_id}}
📅 Notice Date: {{date}}

━━━━━━━━━━━━━━━━━━━━━━━━━━━
📋 TAKEDOWN REASON
━━━━━━━━━━━━━━━━━━━━━━━━━━━
{{rejection_reason}}

━━━━━━━━━━━━━━━━━━━━━━━━━━━
🔄 NEXT STEPS
━━━━━━━━━━━━━━━━━━━━━━━━━━━
1. Review the takedown reason carefully
2. If you believe this is an error, file a counter-notice
3. Provide proof of ownership/rights
4. Contact our support team for assistance

⚠️ The content has been removed from all streaming platforms pending resolution.

📞 For immediate assistance:
📧 support@rbstudiosmusic.site

We're here to help resolve this matter.

Best regards,
Royal Banjara Studio Legal Team`,
    type: 'takedown',
    icon: AlertCircle,
    color: 'from-red-500 to-rose-600'
  },
  {
    id: 'takedown_resolved',
    name: '✅ Takedown Resolved',
    subject: '✅ Takedown Resolved: "{{track_title}}" is Back Online!',
    body: `Dear {{name}},

🎉 GREAT NEWS! 🎉

The takedown issue for your content has been successfully resolved!

━━━━━━━━━━━━━━━━━━━━━━━━━━━
📀 RESTORED CONTENT
━━━━━━━━━━━━━━━━━━━━━━━━━━━
🎵 Track: {{track_title}}
🎤 Artist: {{artist}}
🆔 Catalog ID: {{catalog_id}}
📅 Resolution Date: {{date}}

━━━━━━━━━━━━━━━━━━━━━━━━━━━
✅ STATUS UPDATE
━━━━━━━━━━━━━━━━━━━━━━━━━━━
Your track has been restored and is now available on all streaming platforms:
✅ Spotify - LIVE
✅ Apple Music - LIVE
✅ JioSaavn - LIVE
✅ Gaana - LIVE
✅ YouTube Music - LIVE
✅ All other platforms - LIVE

Thank you for your cooperation during this process.

Keep creating amazing music! 🎶

Best regards,
Royal Banjara Studio Team
📧 support@rbstudiosmusic.site`,
    type: 'takedown_resolved',
    icon: CheckCircle,
    color: 'from-green-500 to-teal-500'
  },
  {
    id: 'pending_submission',
    name: '📋 Submission Received',
    subject: '📋 Track Received: "{{track_title}}" - Pending Review',
    body: `Dear {{name}},

Thank you for your submission! 🎵

We have successfully received your track and it's now in our processing queue.

━━━━━━━━━━━━━━━━━━━━━━━━━━━
📀 SUBMISSION DETAILS
━━━━━━━━━━━━━━━━━━━━━━━━━━━
🎵 Track: {{track_title}}
🎤 Artist: {{artist}}
🎼 Album: {{album}}
🎵 Genre: {{genre}}
🆔 Catalog ID: {{catalog_id}}
📅 Submission Date: {{date}}
📊 Status: PENDING REVIEW

━━━━━━━━━━━━━━━━━━━━━━━━━━━
📋 WHAT HAPPENS NEXT?
━━━━━━━━━━━━━━━━━━━━━━━━━━━
1️⃣ Quality Check - Our team reviews audio quality
2️⃣ Metadata Review - We verify all information
3️⃣ Approval/Feedback - You'll receive an update
4️⃣ Distribution - Once approved, goes to 150+ platforms

⏰ Typical processing time: 24-72 hours

📱 Track your submission status in your dashboard!

Thank you for choosing Royal Banjara Studio!

Best regards,
Royal Banjara Studio Team
📧 support@rbstudiosmusic.site`,
    type: 'pending',
    icon: Inbox,
    color: 'from-amber-500 to-yellow-500'
  },
  {
    id: 'copyright_claim',
    name: '⚖️ Copyright Claim',
    subject: '⚖️ Copyright Claim Notice: "{{track_title}}"',
    body: `Dear {{name}},

⚖️ COPYRIGHT CLAIM NOTICE ⚖️

A copyright claim has been filed against your content.

━━━━━━━━━━━━━━━━━━━━━━━━━━━
📀 AFFECTED CONTENT
━━━━━━━━━━━━━━━━━━━━━━━━━━━
🎵 Track: {{track_title}}
🎤 Artist: {{artist}}
🆔 Catalog ID: {{catalog_id}}
📅 Claim Date: {{date}}

━━━━━━━━━━━━━━━━━━━━━━━━━━━
📋 CLAIM DETAILS
━━━━━━━━━━━━━━━━━━━━━━━━━━━
{{rejection_reason}}

━━━━━━━━━━━━━━━━━━━━━━━━━━━
🔄 YOUR OPTIONS
━━━━━━━━━━━━━━━━━━━━━━━━━━━
1. Accept the claim - Revenue sharing applies
2. Dispute the claim - Provide proof of ownership
3. Remove content - Delete the track

📅 Response Deadline: 7 days from notice

Please respond through your dashboard or contact support.

Best regards,
Royal Banjara Studio Rights Team
📧 support@rbstudiosmusic.site`,
    type: 'copyright',
    icon: Shield,
    color: 'from-purple-500 to-violet-600'
  },
  {
    id: 'track_approved',
    name: 'Track Approved',
    subject: '✅ Your Track Has Been Approved!',
    body: `Dear {{name}},

Great news! 🎉

Your track "{{track_title}}" has been approved and is now being distributed to all streaming platforms.

📀 Track: {{track_title}}
🆔 Catalog ID: {{catalog_id}}
📅 Approval Date: {{date}}

Your music will be live on platforms within 24-72 hours.

Keep creating amazing music!

Best regards,
Royal Banjara Studio Team`,
    type: 'track_status',
    icon: CheckCircle,
    color: 'from-green-500 to-emerald-500'
  },
  {
    id: 'track_rejected',
    name: 'Track Rejected',
    subject: '❌ Track Submission Update',
    body: `Dear {{name}},

We regret to inform you that your track submission requires attention.

📀 Track: {{track_title}}
📅 Date: {{date}}

❌ Reason for Rejection:
{{rejection_reason}}

📋 Next Steps:
1. Review the rejection reason
2. Make necessary corrections
3. Resubmit your track

If you have questions, please contact our support team.

Best regards,
Royal Banjara Studio Team`,
    type: 'track_status',
    icon: XCircle,
    color: 'from-red-500 to-rose-500'
  },
  {
    id: 'kyc_approved',
    name: '✅ KYC Approved',
    subject: '✅ KYC Verification Successful - Welcome to Verified Artists!',
    body: `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🎵 ROYAL BANJARA STUDIO 🎵
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Dear {{name}},

🎉 CONGRATULATIONS! 🎉

Your KYC verification has been successfully completed!

╔═══════════════════════════════════════════╗
║          ✅ VERIFICATION STATUS           ║
╠═══════════════════════════════════════════╣
║ 👤 Name: {{name}}                         ║
║ ✅ Status: VERIFIED                       ║
║ 🛡️ Badge: Blue Tick Verified             ║
║ 📅 Date: {{date}}                         ║
╚═══════════════════════════════════════════╝

🎁 YOU NOW HAVE ACCESS TO:
━━━━━━━━━━━━━━━━━━━━━━━━━
✅ Withdrawal requests
✅ Priority support
✅ Verified badge on profile
✅ Higher royalty rates
✅ Premium features

Thank you for completing verification!

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Royal Banjara Studio Team
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`,
    type: 'kyc',
    icon: Shield,
    color: 'from-green-500 to-teal-500'
  },
  {
    id: 'payment_processed',
    name: '💰 Payment Processed',
    subject: '💰 Payment Processed - ₹{{amount}} Transferred Successfully!',
    body: `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🎵 ROYAL BANJARA STUDIO 🎵
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Dear {{name}},

💸 PAYMENT SUCCESSFUL! 💸

Your withdrawal request has been processed!

╔═══════════════════════════════════════════╗
║           💳 PAYMENT DETAILS              ║
╠═══════════════════════════════════════════╣
║ 💰 Amount: ₹{{amount}}                    ║
║ 📅 Date: {{date}}                         ║
║ 🏦 Method: {{payment_method}}             ║
║ 🔢 Transaction ID: {{transaction_id}}     ║
║ ✅ Status: COMPLETED                      ║
╚═══════════════════════════════════════════╝

📊 ACCOUNT SUMMARY:
━━━━━━━━━━━━━━━━━━━
Total Withdrawn: ₹{{amount}}
Next Payout: 15th of next month

💡 Keep releasing music to increase your earnings!

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Thank you for being with us!
Royal Banjara Studio Team
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`,
    type: 'payment',
    icon: DollarSign,
    color: 'from-emerald-500 to-green-500'
  },
  {
    id: 'royalty_update',
    name: '📊 Royalty Report',
    subject: '📊 Monthly Royalty Report - {{period}} | Earnings: ₹{{total_earnings}}',
    body: `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🎵 ROYAL BANJARA STUDIO 🎵
   📊 MONTHLY ROYALTY REPORT
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Dear {{name}},

Your royalty report for {{period}} is ready! 📈

╔═══════════════════════════════════════════╗
║           💰 EARNINGS SUMMARY             ║
╠═══════════════════════════════════════════╣
║ 📅 Period: {{period}}                     ║
║ 🎵 Total Streams: {{total_streams}}       ║
║ 💰 Total Earnings: ₹{{total_earnings}}    ║
║ 🏆 Top Track: {{top_track}}               ║
╚═══════════════════════════════════════════╝

📈 PLATFORM BREAKDOWN:
━━━━━━━━━━━━━━━━━━━━━━━
🟢 Spotify: Top performer
🔴 YouTube: Growing fast
🟡 JioSaavn: Steady streams
🔵 Apple Music: Premium users

💡 TIP: Release consistently for algorithm boost!

Log in to dashboard for full analytics.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Keep creating amazing music! 🎶
Royal Banjara Studio Team
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`,
    type: 'royalty',
    icon: TrendingUp,
    color: 'from-purple-500 to-pink-500'
  },
  {
    id: 'important_update',
    name: '📢 Important Update',
    subject: '📢 Important Update from Royal Banjara Studio',
    body: `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🎵 ROYAL BANJARA STUDIO 🎵
      📢 IMPORTANT UPDATE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Dear {{name}},

We have an important update to share:

╔═══════════════════════════════════════════╗
║              📋 MESSAGE                   ║
╠═══════════════════════════════════════════╣
{{message}}
╚═══════════════════════════════════════════╝

📞 Need help? Contact support!

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Royal Banjara Studio Team
📧 support@rbstudiosmusic.site
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`,
    type: 'announcement',
    icon: Bell,
    color: 'from-blue-500 to-cyan-500'
  },
  {
    id: 'milestone_achieved',
    name: '🏆 Milestone Achieved',
    subject: '🏆 MILESTONE! Your Track "{{track_title}}" Hit {{total_streams}} Streams!',
    body: `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🎵 ROYAL BANJARA STUDIO 🎵
       🏆 MILESTONE ACHIEVED!
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Dear {{name}},

🎉 INCREDIBLE ACHIEVEMENT! 🎉

Your music has reached a major milestone!

╔═══════════════════════════════════════════╗
║            🏆 MILESTONE DETAILS           ║
╠═══════════════════════════════════════════╣
║ 🎵 Track: {{track_title}}                 ║
║ 🎤 Artist: {{artist}}                     ║
║ 🆔 Catalog ID: {{catalog_id}}             ║
║ 📊 Streams: {{total_streams}}             ║
║ 💰 Earnings: ₹{{total_earnings}}          ║
╚═══════════════════════════════════════════╝

🎖️ BADGES UNLOCKED:
━━━━━━━━━━━━━━━━━━━━
🥉 1K Streams - Bronze
🥈 10K Streams - Silver  
🥇 100K Streams - Gold
💎 1M Streams - Diamond

Keep pushing! Your music is touching hearts! ❤️

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Congratulations! 🎊
Royal Banjara Studio Team
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`,
    type: 'milestone',
    icon: Award,
    color: 'from-yellow-500 to-amber-500'
  },
  {
    id: 'vevo_approved',
    name: '📺 VEVO Channel Approved',
    subject: '📺 VEVO APPROVED! Your Official Artist Channel is Ready!',
    body: `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🎵 ROYAL BANJARA STUDIO 🎵
      📺 VEVO CHANNEL APPROVED!
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Dear {{name}},

🎬 CONGRATULATIONS! 🎬

Your official VEVO artist channel has been approved!

╔═══════════════════════════════════════════╗
║            📺 VEVO DETAILS                ║
╠═══════════════════════════════════════════╣
║ 🎤 Artist: {{artist}}                     ║
║ 📺 Channel: {{artist}}VEVO                ║
║ ✅ Status: APPROVED                       ║
║ 📅 Activation: {{date}}                   ║
╚═══════════════════════════════════════════╝

🎁 VEVO BENEFITS:
━━━━━━━━━━━━━━━━━━
✅ Official VEVO branding
✅ Premium video distribution
✅ YouTube Music integration
✅ Higher ad revenue rates
✅ Professional credibility
✅ Global video reach

📹 Upload your first music video now!

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Welcome to VEVO! 🎬
Royal Banjara Studio Team
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`,
    type: 'vevo',
    icon: Play,
    color: 'from-red-500 to-pink-500'
  },
  {
    id: 'catalog_certificate',
    name: '📜 Catalog Certificate',
    subject: '📜 Official Catalog Certificate | ID: {{catalog_id}} | "{{track_title}}"',
    body: `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🎵 ROYAL BANJARA STUDIO 🎵
     📜 CATALOG CERTIFICATE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Dear {{name}},

Your official catalog certificate is ready!

╔═══════════════════════════════════════════╗
║       🏅 OFFICIAL CERTIFICATE             ║
╠═══════════════════════════════════════════╣
║                                           ║
║  This certifies that                      ║
║                                           ║
║  Track: {{track_title}}                   ║
║  Artist: {{artist}}                       ║
║  Album: {{album}}                         ║
║  Genre: {{genre}}                         ║
║                                           ║
║  Has been officially registered           ║
║  with Royal Banjara Studio                ║
║                                           ║
║  🆔 CATALOG ID: {{catalog_id}}            ║
║  📅 Registration: {{date}}                ║
║                                           ║
║  [OFFICIAL SEAL]                          ║
║                                           ║
╚═══════════════════════════════════════════╝

Download your certificate from the dashboard!

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Royal Banjara Studio
Official Music Distribution Platform
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`,
    type: 'certificate',
    icon: FileText,
    color: 'from-indigo-500 to-purple-500'
  },
  {
    id: 'custom',
    name: '✏️ Custom Email',
    subject: '',
    body: '',
    type: 'custom',
    icon: Edit2,
    color: 'from-violet-500 to-purple-500'
  },
  {
    id: 'track_update',
    name: '📊 Track Update',
    subject: '📊 Track Update | "{{track_title}}" | Catalog: {{catalog_id}}',
    body: `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🎵 ROYAL BANJARA STUDIO 🎵
       📊 TRACK UPDATE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Dear {{name}},

Here's your track performance update! 📈

╔═══════════════════════════════════════════╗
║            📀 TRACK DETAILS               ║
╠═══════════════════════════════════════════╣
║ 🎵 Track: {{track_title}}                 ║
║ 🎤 Artist: {{artist}}                     ║
║ 🎼 Album: {{album}}                       ║
║ 🎵 Genre: {{genre}}                       ║
║ 🆔 Catalog ID: {{catalog_id}}             ║
║ 🔄 Status: {{status}}                     ║
╚═══════════════════════════════════════════╝

📊 PERFORMANCE STATS:
━━━━━━━━━━━━━━━━━━━━━
🎧 Total Streams: {{total_streams}}
💰 Earnings: ₹{{total_earnings}}
📈 Trend: Growing!

Your music is reaching audiences worldwide! 🌍

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Keep creating! 🎶
Royal Banjara Studio Team
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`,
    type: 'track_update',
    icon: Disc3,
    color: 'from-purple-500 to-violet-500'
  },
  {
    id: 'promotional_offer',
    name: '🎁 Promotional Offer',
    subject: '🎁 EXCLUSIVE OFFER for {{name}}! Limited Time Only!',
    body: `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🎵 ROYAL BANJARA STUDIO 🎵
       🎁 EXCLUSIVE OFFER!
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Dear {{name}},

🌟 SPECIAL OFFER JUST FOR YOU! 🌟

╔═══════════════════════════════════════════╗
║        🎁 EXCLUSIVE BENEFITS              ║
╠═══════════════════════════════════════════╣
║                                           ║
║  ⭐ 50% OFF on Premium Plans              ║
║  ⭐ FREE VEVO Channel Setup               ║
║  ⭐ Priority Distribution                 ║
║  ⭐ 95% Royalty Rate                      ║
║  ⭐ Dedicated Support                     ║
║                                           ║
║  🎯 Valid till: {{date}}                  ║
║                                           ║
╚═══════════════════════════════════════════╝

💡 WHY UPGRADE?
━━━━━━━━━━━━━━━━━━
✅ Unlimited releases
✅ Faster distribution
✅ Higher royalties
✅ Premium features

Don't miss out! Upgrade today! 🚀

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Royal Banjara Studio Team
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`,
    type: 'promo',
    icon: Sparkles,
    color: 'from-pink-500 to-rose-500'
  },
  {
    id: 'playlist_pitch',
    name: '🎧 Playlist Submission',
    subject: '🎧 Playlist Pitch Received | "{{track_title}}" | Catalog: {{catalog_id}}',
    body: `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🎵 ROYAL BANJARA STUDIO 🎵
     🎧 PLAYLIST PITCH STATUS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Dear {{name}},

Your playlist pitch has been received! 📋

╔═══════════════════════════════════════════╗
║         🎧 PITCH DETAILS                  ║
╠═══════════════════════════════════════════╣
║ 🎵 Track: {{track_title}}                 ║
║ 🎤 Artist: {{artist}}                     ║
║ 🎼 Album: {{album}}                       ║
║ 🆔 Catalog ID: {{catalog_id}}             ║
║ 📋 Status: Under Review                   ║
╚═══════════════════════════════════════════╝

🎯 TARGETED PLAYLISTS:
━━━━━━━━━━━━━━━━━━━━━━━
📌 Spotify Editorial
📌 Apple Music Curated
📌 JioSaavn Featured
📌 Gaana Top Charts
📌 YouTube Music Trending

⏰ Review Time: 5-7 business days

We'll notify you once curators respond!

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Royal Banjara Studio Team
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`,
    type: 'playlist',
    icon: Layers,
    color: 'from-cyan-500 to-blue-500'
  }
];

const AdminEmailSendUltra = () => {
  const { toast } = useToast();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [tracks, setTracks] = useState<Track[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  
  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [accountTypeFilter, setAccountTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  
  // Email State
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [selectAll, setSelectAll] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<EmailTemplate | null>(null);
  const [emailSubject, setEmailSubject] = useState('');
  const [emailBody, setEmailBody] = useState('');
  const [showPreview, setShowPreview] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  
  // Track Selection State
  const [selectedTrack, setSelectedTrack] = useState<Track | null>(null);
  const [includeTrackInfo, setIncludeTrackInfo] = useState(false);
  const [activeTab, setActiveTab] = useState<'users' | 'tracks'>('users');
  
  // Gmail App State
  const [showGmailDialog, setShowGmailDialog] = useState(false);
  const [gmailRecipient, setGmailRecipient] = useState<{ email: string; name: string } | null>(null);
  const [gmailSubject, setGmailSubject] = useState('');
  const [gmailBody, setGmailBody] = useState('');
  
  // Stats
  const [emailStats, setEmailStats] = useState({
    sent: 0,
    pending: 0,
    failed: 0
  });

  // Auto-Retry Queue — SMTP busy par email yahan automatic line me lagta hai
  const [queueInfo, setQueueInfo] = useState<{ pending: number; sent: number; dead: number; smtpConfigured: boolean; recent: Array<{ to: string; subject: string; attempts: number; status: string }> } | null>(null);
  const [queueBusy, setQueueBusy] = useState(false);

  const fetchQueue = async () => {
    try {
      const r = await functions.post<any>('send-admin-email', { action: 'queue-status' });
      setQueueInfo({ pending: Number(r?.pending || 0), sent: Number(r?.sent || 0), dead: Number(r?.dead || 0), smtpConfigured: !!r?.smtpConfigured, recent: r?.recent || [] });
    } catch { /* best-effort */ }
  };

  const retryQueueNow = async () => {
    setQueueBusy(true);
    try {
      const r = await functions.post<any>('send-admin-email', { action: 'queue-retry-now' });
      toast({ title: Number(r?.attempted || 0) > 0 ? `🔁 ${r.sent}/${r.attempted} queued emails bhej diye` : '✅ Queue khaali hai — sab pahunch chuke', description: r?.message || '' });
      await fetchQueue();
    } catch {
      toast({ title: 'Retry nahi ho paya', description: 'Thodi der baad dobara try karein', variant: 'destructive' });
    }
    setQueueBusy(false);
  };

  useEffect(() => {
    fetchData();
    fetchQueue();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [usersData, tracksData] = await Promise.all([
        db.query('user_profiles', {}),
        db.query('tracks', {})
      ]);
      setUsers(usersData || []);
      setTracks(tracksData || []);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast({ title: 'Error loading data', variant: 'destructive' });
    }
    setLoading(false);
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = 
      user.display_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.label_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesType = accountTypeFilter === 'all' || user.account_type === accountTypeFilter;
    
    const matchesStatus = 
      statusFilter === 'all' ||
      (statusFilter === 'verified' && user.kyc_status === 'verified') ||
      (statusFilter === 'unverified' && user.kyc_status !== 'verified') ||
      (statusFilter === 'active' && !user.is_blocked) ||
      (statusFilter === 'blocked' && user.is_blocked);
    
    return matchesSearch && matchesType && matchesStatus;
  });

  const handleSelectAll = (checked: boolean) => {
    setSelectAll(checked);
    if (checked) {
      setSelectedUsers(filteredUsers.map(u => u.user_id));
    } else {
      setSelectedUsers([]);
    }
  };

  const handleSelectUser = (userId: string, checked: boolean) => {
    if (checked) {
      setSelectedUsers([...selectedUsers, userId]);
    } else {
      setSelectedUsers(selectedUsers.filter(id => id !== userId));
      setSelectAll(false);
    }
  };

  const handleSelectTemplate = (template: EmailTemplate) => {
    setSelectedTemplate(template);
    setEmailSubject(template.subject);
    setEmailBody(template.body);
  };

  const replaceVariables = (text: string, user: UserProfile) => {
    const name = user.display_name || user.label_name || 'User';
    const userTracks = tracks.filter(t => t._created_by === user.user_id);
    const latestTrack = selectedTrack && selectedTrack._created_by === user.user_id 
      ? selectedTrack 
      : userTracks[userTracks.length - 1];
    
    return text
      .replace(/{{name}}/g, name)
      .replace(/{{email}}/g, user.email || '')
      .replace(/{{date}}/g, new Date().toLocaleDateString('en-IN'))
      .replace(/{{track_title}}/g, latestTrack?.title || 'N/A')
      .replace(/{{artist}}/g, latestTrack?.singer || 'N/A')
      .replace(/{{album}}/g, latestTrack?.album_name || 'N/A')
      .replace(/{{genre}}/g, latestTrack?.genre || 'N/A')
      .replace(/{{catalog_id}}/g, latestTrack ? `RBS-${latestTrack._row_id}-${Date.now().toString(36).toUpperCase()}` : 'N/A')
      .replace(/{{total_tracks}}/g, userTracks.length.toString())
      .replace(/{{total_streams}}/g, (latestTrack?.streams || 0).toLocaleString())
      .replace(/{{total_earnings}}/g, `₹${(latestTrack?.earnings || 0).toFixed(2)}`)
      .replace(/{{status}}/g, latestTrack?.status?.toUpperCase() || 'N/A')
      .replace(/{{account_type}}/g, user.account_type || 'Artist');
  };

  const handleSendEmails = async () => {
    if (selectedUsers.length === 0) {
      toast({ title: 'No users selected', description: 'Please select at least one user', variant: 'destructive' });
      return;
    }
    
    if (!emailSubject || !emailBody) {
      toast({ title: 'Missing content', description: 'Please fill in subject and body', variant: 'destructive' });
      return;
    }
    
    setSending(true);
    setShowConfirmDialog(false);
    
    let successCount = 0;
    let failCount = 0;
    let queuedCount = 0;
    
    for (const userId of selectedUsers) {
      const user = users.find(u => u.user_id === userId);
      if (!user || !user.email) {
        failCount++;
        console.log(`Skipping user ${userId} - no email found`);
        continue;
      }
      
      try {
        // Get user's track data if track is selected
        const userTracks = tracks.filter(t => t._created_by === user.user_id);
        const trackToUse = selectedTrack && selectedTrack._created_by === user.user_id 
          ? selectedTrack 
          : userTracks[userTracks.length - 1];
        
        const userName = user.display_name || user.label_name || 'Artist';
        
        // Send REAL email via edge function using Kliv SDK
        const response = await functions.post('send-admin-email', {
          recipientEmail: user.email,
          recipientName: userName,
          subject: replaceVariables(emailSubject, user),
          body: replaceVariables(emailBody, user),
          templateType: selectedTemplate?.type || 'custom',
          trackTitle: trackToUse?.title || '',
          artistName: trackToUse?.singer || userName,
          albumName: trackToUse?.album_name || '',
          genre: trackToUse?.genre || '',
          catalogId: trackToUse ? `RBS-${trackToUse._row_id}-${Date.now().toString(36).toUpperCase()}` : '',
          status: trackToUse?.status || '',
          totalStreams: (trackToUse?.streams || 0).toLocaleString(),
          totalEarnings: `₹${(trackToUse?.earnings || 0).toFixed(2)}`
        });
        
        if (response && response.success) {
          const wasQueued = !!response.queued;
          // Also create notification record for dashboard
          await db.insert('admin_notifications', {
            user_id: userId,
            title: replaceVariables(emailSubject, user),
            message: replaceVariables(emailBody, user),
            type: selectedTemplate?.type || 'custom',
            priority: 'normal',
            email_sent: 1,
            email_sent_to: user.email
          });

          if (wasQueued) {
            console.log(`🔁 Queued for auto-retry: ${user.email} (SMTP busy)`);
            queuedCount++;
          } else {
            console.log(`✅ Email sent successfully to: ${user.email}`);
            successCount++;
          }
        } else if (response && response.error) {
          // Handle various email errors
          const isRateLimit = response.error.includes('Rate limit') || response.status === 429;
          const isSmtpError = response.error.includes('Email configuration required') || response.status === 503;
          
          console.error(`❌ Failed to send email to ${user.email}:`, response);
          
          // Create notification for dashboard
          await db.insert('admin_notifications', {
            user_id: userId,
            title: replaceVariables(emailSubject, user),
            message: replaceVariables(emailBody, user),
            type: selectedTemplate?.type || 'custom',
            priority: 'normal',
            email_sent: 0,
            email_error: isRateLimit 
              ? 'Rate limit reached - use Gmail App for unlimited sending' 
              : 'Email failed - use Gmail App to send directly'
          });
          failCount++;
        } else {
          console.error(`❌ Failed to send email to ${user.email}:`, response);
          failCount++;
        }
        
        // Small delay between sends to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 300));
      } catch (error) {
        console.error(`❌ Error sending to ${user.email}:`, error);
        failCount++;
      }
    }
    
    setEmailStats(prev => ({
      ...prev,
      sent: prev.sent + successCount,
      failed: prev.failed + failCount
    }));
    
    if (successCount > 0 || queuedCount > 0) {
      toast({
        title: '📧 Emails Sent Successfully!',
        description: `✅ Turant bheje: ${successCount}${queuedCount > 0 ? ` | 🔁 ${queuedCount} auto-queue me (SMTP busy — automatic chale jaayenge)` : ''}${failCount > 0 ? ` | ⚠️ ${failCount} failed` : ''}`
      });
      if (queuedCount > 0) fetchQueue();
    } else if (failCount > 0) {
      // Show Gmail App option when email fails
      const firstSelectedUser = users.find(u => u.user_id === selectedUsers[0]);
      if (firstSelectedUser && firstSelectedUser.email) {
        setGmailRecipient({
          email: firstSelectedUser.email,
          name: firstSelectedUser.display_name || firstSelectedUser.label_name || 'Artist'
        });
        setGmailSubject(replaceVariables(emailSubject, firstSelectedUser));
        setGmailBody(replaceVariables(emailBody, firstSelectedUser));
        setShowGmailDialog(true);
      }
      
      toast({
        title: '⚠️ Kuch emails abhi nahi ja sake',
        description: 'SMTP busy tha — thodi der baad dobara try karein, ya "Send via Gmail App" use karein.',
        variant: 'destructive'
      });
    }
    
    // Reset
    setSelectedUsers([]);
    setSelectAll(false);
    setSending(false);
  };

  const stats = {
    totalUsers: users.length,
    artists: users.filter(u => u.account_type === 'artist').length,
    labels: users.filter(u => u.account_type === 'label').length,
    verified: users.filter(u => u.kyc_status === 'verified').length,
    active: users.filter(u => !u.is_blocked).length
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <RefreshCw className="w-12 h-12 text-purple-400 animate-spin mx-auto mb-4" />
          <p className="text-white">Loading email system...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header — premium 3D */}
      <div className="rbm-aurora relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0c1a33] via-[#122447] to-[#1a1038] border border-cyan-500/25 p-5 sm:p-6 shadow-[0_30px_80px_-24px_rgba(14,116,144,.7)]">
        <div className="rb-float absolute -top-16 -right-12 w-56 h-56 bg-cyan-400/15 rounded-full blur-3xl pointer-events-none" />
        <div className="rb-float2 absolute -bottom-16 -left-10 w-44 h-44 bg-fuchsia-500/15 rounded-full blur-3xl pointer-events-none" />
        <span className="rbm-beam pointer-events-none absolute top-0 left-0 h-full w-16 bg-gradient-to-r from-transparent via-white/10 to-transparent" aria-hidden />
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 relative">
          <div className="flex items-center gap-3">
            <div className="rbm-ring w-14 h-14 rounded-2xl bg-gradient-to-br from-cyan-400 via-blue-500 to-indigo-600 flex items-center justify-center ring-2 ring-white/30">
              <Mail className="w-7 h-7 text-white drop-shadow" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold flex items-center gap-2">
                <span className="bg-gradient-to-r from-cyan-300 via-sky-300 to-fuchsia-300 bg-clip-text text-transparent rb-deep">Email Send Ultra</span>
                <span className="text-[9px] font-extrabold tracking-widest bg-gradient-to-r from-amber-300 to-pink-400 text-purple-950 px-2 py-0.5 rounded-full">PRO</span>
              </h1>
              <p className="text-gray-400 text-sm">Artists & labels ko branded emails bhejein — SMTP unlimited</p>
            </div>
          </div>
          <Button onClick={fetchData} className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 shadow-lg shadow-cyan-500/40 hover:scale-105 transition-all font-bold">
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Auto-Retry Engine — SMTP busy emails apne aap pahunchte hain */}
      <Card className="bg-gradient-to-r from-amber-500/10 to-orange-500/10 border-amber-500/30" data-testid="ultra-auto-retry-card">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-xl bg-amber-500/20 border border-amber-500/30 shrink-0">
                <Zap className="w-5 h-5 text-amber-300" />
              </div>
              <div>
                <p className="text-sm font-bold text-white">Automatic Retry Engine — ON</p>
                <p className="text-xs text-gray-400">SMTP busy ho to emails apne aap queue me lag jaate hain aur har 2 ghante automatic bheje jaate hain — "email failed" error ab nahi aata.</p>
                <p className="text-xs mt-1 text-amber-300">Queue me pending: <b data-testid="ultra-queue-pending">{queueInfo?.pending ?? '…'}</b> · Auto-sent: <b>{queueInfo?.sent ?? 0}</b>{queueInfo && !queueInfo.smtpConfigured ? ' · ⚠️ SMTP key connect nahi hai' : ''}</p>
              </div>
            </div>
            <Button onClick={retryQueueNow} disabled={queueBusy} variant="outline" className="border-amber-500/40 text-amber-300 hover:bg-amber-500/10 shrink-0" data-testid="ultra-retry-now-btn">
              <RefreshCw className={`w-4 h-4 mr-2 ${queueBusy ? 'animate-spin' : ''}`} />
              {queueBusy ? 'Bhej rahe hain…' : 'Queue Abhi Bhejein'}
            </Button>
          </div>
          {queueInfo && queueInfo.recent.length > 0 && (
            <div className="mt-3 space-y-1">
              {queueInfo.recent.slice(0, 3).map((r: any, i: number) => (
                <div key={i} className="flex items-center justify-between gap-3 text-[11px] bg-black/20 rounded-lg px-3 py-1.5">
                  <span className="text-gray-300 truncate">{r.subject || '(no subject)'} → {r.to}</span>
                  <span className={r.status === 'pending' ? 'text-amber-300 shrink-0' : r.status === 'sent' ? 'text-emerald-300 shrink-0' : 'text-red-300 shrink-0'}>
                    {r.status === 'pending' ? `⏳ pending (${r.attempts} try)` : r.status === 'sent' ? '✅ sent' : '⛔ stopped'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Stats Cards — 3D premium */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <div className="rbm-stat rbm-glass relative overflow-hidden rounded-2xl p-4 bg-gradient-to-br from-blue-500/20 to-cyan-500/10">
          <span className="pointer-events-none absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/60 to-transparent" aria-hidden />
          <div className="rbm-stat-icon w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center mb-2 ring-1 ring-white/25"><Users className="w-5 h-5 text-white" /></div>
          <p className="text-2xl font-extrabold bg-gradient-to-r from-white to-cyan-200 bg-clip-text" style={{ WebkitTextFillColor: 'transparent' }}>{stats.totalUsers}</p>
          <p className="text-xs text-gray-400">Total Users</p>
        </div>
        <div className="rbm-stat rbm-glass relative overflow-hidden rounded-2xl p-4 bg-gradient-to-br from-purple-500/20 to-pink-500/10">
          <span className="pointer-events-none absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-purple-300/60 to-transparent" aria-hidden />
          <div className="rbm-stat-icon w-9 h-9 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center mb-2 ring-1 ring-white/25"><Mic className="w-5 h-5 text-white" /></div>
          <p className="text-2xl font-extrabold bg-gradient-to-r from-white to-pink-200 bg-clip-text" style={{ WebkitTextFillColor: 'transparent' }}>{stats.artists}</p>
          <p className="text-xs text-gray-400">Artists</p>
        </div>
        <div className="rbm-stat rbm-glass relative overflow-hidden rounded-2xl p-4 bg-gradient-to-br from-orange-500/20 to-amber-500/10">
          <span className="pointer-events-none absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-amber-300/60 to-transparent" aria-hidden />
          <div className="rbm-stat-icon w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center mb-2 ring-1 ring-white/25"><Building2 className="w-5 h-5 text-white" /></div>
          <p className="text-2xl font-extrabold bg-gradient-to-r from-white to-amber-200 bg-clip-text" style={{ WebkitTextFillColor: 'transparent' }}>{stats.labels}</p>
          <p className="text-xs text-gray-400">Labels</p>
        </div>
        <div className="rbm-stat rbm-glass relative overflow-hidden rounded-2xl p-4 bg-gradient-to-br from-green-500/20 to-emerald-500/10">
          <span className="pointer-events-none absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-emerald-300/60 to-transparent" aria-hidden />
          <div className="rbm-stat-icon w-9 h-9 rounded-xl bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center mb-2 ring-1 ring-white/25"><MailCheck className="w-5 h-5 text-white" /></div>
          <p className="text-2xl font-extrabold bg-gradient-to-r from-white to-emerald-200 bg-clip-text" style={{ WebkitTextFillColor: 'transparent' }}>{emailStats.sent}</p>
          <p className="text-xs text-gray-400">Emails Sent</p>
        </div>
        <div className="rbm-stat rbm-glass relative overflow-hidden rounded-2xl p-4 bg-gradient-to-br from-cyan-500/20 to-blue-500/10">
          <span className="pointer-events-none absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/60 to-transparent" aria-hidden />
          <div className="rbm-stat-icon w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-500 flex items-center justify-center mb-2 ring-1 ring-white/25"><CheckCircle className="w-5 h-5 text-white" /></div>
          <p className="text-2xl font-extrabold bg-gradient-to-r from-white to-sky-200 bg-clip-text" style={{ WebkitTextFillColor: 'transparent' }}>{selectedUsers.length}</p>
          <p className="text-xs text-gray-400">Selected</p>
        </div>
      </div>

      {/* Email Info Banner — premium */}
      <div className="rbm-aurora relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600/15 via-cyan-500/10 to-fuchsia-500/10 border border-blue-400/30 p-4">
        <span className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/70 to-transparent" aria-hidden />
        <span className="rbm-sweep pointer-events-none absolute top-0 left-0 h-full w-10 bg-gradient-to-r from-transparent via-white/10 to-transparent" aria-hidden />
        <div className="flex items-start gap-3 relative">
          <div className="p-2.5 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex-shrink-0 ring-1 ring-white/25">
            <Mail className="w-5 h-5 text-white" />
          </div>
          <div className="flex-1">
            <h4 className="text-white font-bold mb-0.5 flex items-center gap-2">📧 Email System Status <span className="rbm-ticker text-[9px] font-extrabold tracking-widest bg-emerald-500/25 text-emerald-300 border border-emerald-400/40 px-1.5 py-0.5 rounded-full">LIVE</span></h4>
            <p className="text-sm text-blue-200">
              <strong>Sab emails ab aapke apne SMTP.com se jaate hain — unlimited, company logo ke saath.</strong>
              Platform ka 2/din limit bypass ho jaata hai. "Send via Gmail App" bhi available hai.
            </p>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left: User Selection */}
        <div className="lg:col-span-2 space-y-4">
          {/* Filters */}
          <Card className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 border-white/10">
            <CardContent className="p-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    placeholder="Search users..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="bg-white/5 border-white/10 pl-10"
                  />
                </div>
                <Select value={accountTypeFilter} onValueChange={setAccountTypeFilter}>
                  <SelectTrigger className="bg-white/5 border-white/10">
                    <SelectValue placeholder="Account Type" />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-900 border-white/10">
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="artist">🎤 Artists</SelectItem>
                    <SelectItem value="label">🏢 Labels</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="bg-white/5 border-white/10">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-900 border-white/10">
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="verified">✅ Verified</SelectItem>
                    <SelectItem value="unverified">⏳ Unverified</SelectItem>
                    <SelectItem value="active">🟢 Active</SelectItem>
                    <SelectItem value="blocked">🔴 Blocked</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="flex items-center justify-between mt-4 pt-4 border-t border-white/10">
                <div className="flex items-center gap-3">
                  <Checkbox
                    id="selectAll"
                    checked={selectAll}
                    onCheckedChange={handleSelectAll}
                    className="border-cyan-500/50 data-[state=checked]:bg-cyan-500"
                  />
                  <Label htmlFor="selectAll" className="text-sm text-gray-300 cursor-pointer">
                    Select All ({filteredUsers.length})
                  </Label>
                </div>
                <Badge className={selectedUsers.length > 0 ? 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30 animate-pulse' : 'bg-gray-500/20 text-gray-400'}>
                  {selectedUsers.length} selected
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* User List */}
          <Card className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 border-white/10">
            <CardHeader className="pb-2">
              <CardTitle className="text-white text-lg flex items-center gap-2">
                <Users className="w-5 h-5 text-cyan-400" />
                Select Recipients
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[300px]">
                {filteredUsers.length === 0 ? (
                  <div className="p-8 text-center text-gray-500">
                    <Users className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>No users found</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {filteredUsers.map((user, index) => {
                      const isSelected = selectedUsers.includes(user.user_id);
                      const userTracks = tracks.filter(t => t._created_by === user.user_id);
                      
                      return (
                        <div
                          key={user.user_id}
                          className={`p-3 rounded-xl border transition-all cursor-pointer animate-fadeIn ${
                            isSelected 
                              ? 'bg-gradient-to-r from-cyan-500/20 to-blue-500/20 border-cyan-500/50' 
                              : 'bg-white/5 border-white/10 hover:border-cyan-500/30 hover:bg-white/10'
                          }`}
                          style={{ animationDelay: `${index * 30}ms` }}
                          onClick={() => handleSelectUser(user.user_id, !isSelected)}
                        >
                          <div className="flex items-center gap-3">
                            <Checkbox
                              checked={isSelected}
                              onCheckedChange={(checked) => handleSelectUser(user.user_id, checked as boolean)}
                              className="border-cyan-500/50 data-[state=checked]:bg-cyan-500"
                              onClick={(e) => e.stopPropagation()}
                            />
                            
                            {user.profile_image ? (
                              <img 
                                src={user.profile_image + '?w=40'} 
                                alt="" 
                                className="w-10 h-10 rounded-full object-cover ring-2 ring-cyan-500/30"
                                style={{ width: '40px' }}
                              />
                            ) : (
                              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                                user.account_type === 'label' 
                                  ? 'bg-gradient-to-br from-orange-500 to-amber-500' 
                                  : 'bg-gradient-to-br from-purple-500 to-pink-500'
                              }`}>
                                {user.account_type === 'label' ? (
                                  <Building2 className="w-5 h-5 text-white" />
                                ) : (
                                  <User className="w-5 h-5 text-white" />
                                )}
                              </div>
                            )}
                            
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <p className="text-sm font-medium text-white truncate">
                                  {user.display_name || user.label_name || 'Unknown'}
                                </p>
                                {user.kyc_status === 'verified' && (
                                  <Badge className="bg-green-500/20 text-green-400 border-green-500/30 text-[10px]">
                                    <Shield className="w-2 h-2 mr-0.5" />
                                    KYC
                                  </Badge>
                                )}
                              </div>
                              <p className="text-xs text-gray-400 truncate">{user.email}</p>
                            </div>
                            
                            <div className="text-right">
                              <Badge className={`text-[10px] ${
                                user.account_type === 'label' 
                                  ? 'bg-orange-500/20 text-orange-400' 
                                  : 'bg-purple-500/20 text-purple-400'
                              }`}>
                                {user.account_type === 'label' ? '🏢 Label' : '🎤 Artist'}
                              </Badge>
                              <p className="text-[10px] text-gray-500 mt-1">
                                {userTracks.length} tracks
                              </p>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </ScrollArea>
            </CardContent>
          </Card>

          {/* Track Selection - NEW */}
          <Card className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 border-white/10">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-white text-lg flex items-center gap-2">
                  <Disc3 className="w-5 h-5 text-purple-400" />
                  Select Track (Optional)
                </CardTitle>
                <div className="flex items-center gap-2">
                  <Label htmlFor="includeTrack" className="text-xs text-gray-400 cursor-pointer">
                    Include in email
                  </Label>
                  <Switch
                    id="includeTrack"
                    checked={includeTrackInfo}
                    onCheckedChange={setIncludeTrackInfo}
                    className="data-[state=checked]:bg-purple-500"
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[200px]">
                {tracks.length === 0 ? (
                  <div className="p-8 text-center text-gray-500">
                    <Disc3 className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>No tracks available</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {tracks.slice(0, 10).map((track) => {
                      const isSelected = selectedTrack?._row_id === track._row_id;
                      
                      return (
                        <div
                          key={track._row_id}
                          className={`p-3 rounded-xl border transition-all cursor-pointer ${
                            isSelected 
                              ? 'bg-gradient-to-r from-purple-500/20 to-violet-500/20 border-purple-500/50' 
                              : 'bg-white/5 border-white/10 hover:border-purple-500/30 hover:bg-white/10'
                          }`}
                          onClick={() => setSelectedTrack(isSelected ? null : track)}
                        >
                          <div className="flex items-center gap-3">
                            {track.cover_art ? (
                              <img 
                                src={track.cover_art + '?w=40'} 
                                alt="" 
                                className="w-10 h-10 rounded-lg object-cover ring-2 ring-purple-500/30"
                                style={{ width: '40px' }}
                              />
                            ) : (
                              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500/30 to-pink-500/30 flex items-center justify-center">
                                <Music className="w-5 h-5 text-purple-400" />
                              </div>
                            )}
                            
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-white truncate">{track.title}</p>
                              <p className="text-xs text-gray-400 truncate">{track.singer || 'Unknown Artist'}</p>
                            </div>
                            
                            <div className="text-right">
                              <Badge className={`text-[10px] ${
                                track.status === 'live' || track.status === 'approved' 
                                  ? 'bg-green-500/20 text-green-400' 
                                  : track.status === 'pending' 
                                    ? 'bg-yellow-500/20 text-yellow-400' 
                                    : 'bg-gray-500/20 text-gray-400'
                              }`}>
                                {track.status}
                              </Badge>
                              {track.streams && (
                                <p className="text-[10px] text-gray-500 mt-1">
                                  {track.streams.toLocaleString()} streams
                                </p>
                              )}
                            </div>
                            
                            {isSelected && (
                              <CheckCircle className="w-5 h-5 text-purple-400" />
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </ScrollArea>
              
              {selectedTrack && (
                <div className="mt-3 p-3 bg-gradient-to-r from-purple-500/10 to-violet-500/10 border border-purple-500/30 rounded-lg">
                  <p className="text-xs text-purple-400 font-medium mb-1">Selected Track:</p>
                  <p className="text-sm text-white">{selectedTrack.title} by {selectedTrack.singer}</p>
                  {includeTrackInfo && (
                    <p className="text-xs text-gray-400 mt-1">
                      ✓ Will be included in email with automatic details
                    </p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right: Email Composer */}
        <div className="space-y-4">
          {/* Templates */}
          <Card className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 border-white/10">
            <CardHeader className="pb-2">
              <CardTitle className="text-white text-lg flex items-center gap-2">
                <FileText className="w-5 h-5 text-purple-400" />
                Email Templates
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[200px]">
                <div className="space-y-2">
                  {emailTemplates.map((template) => {
                    const Icon = template.icon;
                    const isSelected = selectedTemplate?.id === template.id;
                    
                    return (
                      <button
                        key={template.id}
                        onClick={() => handleSelectTemplate(template)}
                        className={`w-full p-3 rounded-xl text-left transition-all ${
                          isSelected 
                            ? `bg-gradient-to-r ${template.color} border-white/30` 
                            : 'bg-white/5 border-white/10 hover:bg-white/10'
                        } border`}
                      >
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-lg ${isSelected ? 'bg-white/20' : `bg-gradient-to-br ${template.color} opacity-80`}`}>
                            <Icon className="w-4 h-4 text-white" />
                          </div>
                          <div className="flex-1">
                            <p className={`text-sm font-medium ${isSelected ? 'text-white' : 'text-gray-200'}`}>
                              {template.name}
                            </p>
                            <p className={`text-[10px] ${isSelected ? 'text-white/70' : 'text-gray-500'}`}>
                              {template.type}
                            </p>
                          </div>
                          {isSelected && <Check className="w-4 h-4 text-white" />}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>

          {/* Email Composer */}
          <Card className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 border-white/10">
            <CardHeader className="pb-2">
              <CardTitle className="text-white text-lg flex items-center gap-2">
                <MailPlus className="w-5 h-5 text-cyan-400" />
                Compose Email
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label className="text-xs text-gray-400">Subject</Label>
                <Input
                  value={emailSubject}
                  onChange={(e) => setEmailSubject(e.target.value)}
                  placeholder="Email subject..."
                  className="bg-white/5 border-white/10 mt-1"
                />
              </div>
              
              <div>
                <Label className="text-xs text-gray-400">Body</Label>
                <Textarea
                  value={emailBody}
                  onChange={(e) => setEmailBody(e.target.value)}
                  placeholder="Email body..."
                  className="bg-white/5 border-white/10 mt-1 min-h-[200px] font-mono text-sm"
                />
              </div>
              
              <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                <p className="text-xs text-blue-400 font-medium mb-2">Available Variables:</p>
                <div className="flex flex-wrap gap-1">
                  {['{{name}}', '{{email}}', '{{date}}', '{{track_title}}', '{{artist}}', '{{album}}', '{{genre}}', '{{catalog_id}}', '{{total_streams}}', '{{total_earnings}}', '{{status}}'].map(v => (
                    <Badge key={v} className="bg-blue-500/20 text-blue-300 text-[10px] cursor-pointer hover:bg-blue-500/30" onClick={() => setEmailBody(emailBody + ' ' + v)}>
                      {v}
                    </Badge>
                  ))}
                </div>
                {selectedTrack && includeTrackInfo && (
                  <div className="mt-2 p-2 bg-purple-500/10 border border-purple-500/30 rounded-lg">
                    <p className="text-[10px] text-purple-400">
                      ✓ Track "{selectedTrack.title}" selected - variables will auto-fill with this track's data
                    </p>
                  </div>
                )}
              </div>
              
              <div className="flex flex-col gap-2">
                <div className="flex gap-2">
                  <Button
                    onClick={() => setShowPreview(true)}
                    variant="outline"
                    className="flex-1 border-white/20"
                    disabled={!emailSubject || !emailBody}
                  >
                    <Eye className="w-4 h-4 mr-2" />
                    Preview
                  </Button>
                  <Button
                    onClick={() => setShowConfirmDialog(true)}
                    className="flex-1 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 shadow-lg shadow-cyan-500/30"
                    disabled={selectedUsers.length === 0 || !emailSubject || !emailBody || sending}
                  >
                    {sending ? (
                      <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                    ) : (
                      <Send className="w-4 h-4 mr-2" />
                    )}
                    Send ({selectedUsers.length})
                  </Button>
                </div>
                
                {/* Gmail App Option - NEW */}
                <Button
                  onClick={() => {
                    if (selectedUsers.length === 0) {
                      toast({ title: 'Select at least one user', variant: 'destructive' });
                      return;
                    }
                    const firstSelectedUser = users.find(u => u.user_id === selectedUsers[0]);
                    if (firstSelectedUser && firstSelectedUser.email) {
                      setGmailRecipient({
                        email: firstSelectedUser.email,
                        name: firstSelectedUser.display_name || firstSelectedUser.label_name || 'Artist'
                      });
                      setGmailSubject(replaceVariables(emailSubject, firstSelectedUser));
                      setGmailBody(replaceVariables(emailBody, firstSelectedUser));
                      setShowGmailDialog(true);
                    }
                  }}
                  className="w-full bg-gradient-to-r from-red-500 via-red-600 to-pink-600 hover:from-red-600 hover:via-red-700 hover:to-pink-700 shadow-lg shadow-red-500/30 hover:scale-105 transition-all"
                  disabled={selectedUsers.length === 0 || !emailSubject || !emailBody}
                >
                  <Mail className="w-4 h-4 mr-2" />
                  Open Gmail App
                  <ExternalLink className="w-4 h-4 ml-2" />
                  <Badge className="ml-2 bg-white/20 text-white text-[10px] animate-pulse">
                    <Sparkles className="w-3 h-3 mr-1" />
                    NEW
                  </Badge>
                </Button>
                
                <div className="flex items-center gap-2 p-2 rounded-lg bg-green-500/10 border border-green-500/30">
                  <Smartphone className="w-4 h-4 text-green-400" />
                  <span className="text-xs text-green-400">Works without SMTP! Opens your Gmail directly.</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 border-white/10">
            <CardContent className="p-4">
              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant="outline"
                  className="border-purple-500/30 text-purple-400 hover:bg-purple-500/10"
                  onClick={() => {
                    setAccountTypeFilter('artist');
                    setSelectAll(true);
                    handleSelectAll(true);
                  }}
                >
                  <Mic className="w-4 h-4 mr-1" />
                  All Artists
                </Button>
                <Button
                  variant="outline"
                  className="border-orange-500/30 text-orange-400 hover:bg-orange-500/10"
                  onClick={() => {
                    setAccountTypeFilter('label');
                    setSelectAll(true);
                    handleSelectAll(true);
                  }}
                >
                  <Building2 className="w-4 h-4 mr-1" />
                  All Labels
                </Button>
                <Button
                  variant="outline"
                  className="border-green-500/30 text-green-400 hover:bg-green-500/10"
                  onClick={() => {
                    setStatusFilter('verified');
                    setSelectAll(true);
                    handleSelectAll(true);
                  }}
                >
                  <Shield className="w-4 h-4 mr-1" />
                  Verified
                </Button>
                <Button
                  variant="outline"
                  className="border-red-500/30 text-red-400 hover:bg-red-500/10"
                  onClick={() => {
                    setSelectedUsers([]);
                    setSelectAll(false);
                  }}
                >
                  <XCircle className="w-4 h-4 mr-1" />
                  Clear All
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Preview Dialog */}
      <Dialog open={showPreview} onOpenChange={setShowPreview}>
        <DialogContent className="bg-gradient-to-br from-slate-900 to-slate-800 border-cyan-500/30 max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <Eye className="w-5 h-5 text-cyan-400" />
              Email Preview
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="p-4 bg-white/5 rounded-xl">
              <p className="text-xs text-gray-400 mb-1">Subject:</p>
              <p className="text-white font-medium">{emailSubject}</p>
            </div>
            
            <div className="p-4 bg-white/5 rounded-xl">
              <p className="text-xs text-gray-400 mb-2">Body:</p>
              <div className="bg-white rounded-lg p-4 text-gray-800 whitespace-pre-wrap text-sm">
                {emailBody.replace(/{{(\w+)}}/g, (match, key) => {
                  const values: Record<string, string> = {
                    name: 'John Doe',
                    email: 'john@example.com',
                    date: new Date().toLocaleDateString('en-IN'),
                    track_title: 'My Amazing Song',
                    catalog_id: 'RBS-ABC123'
                  };
                  return values[key] || match;
                })}
              </div>
            </div>
            
            <div className="flex items-center justify-between text-sm">
              <p className="text-gray-400">
                Will be sent to <span className="text-cyan-400 font-bold">{selectedUsers.length}</span> users
              </p>
              <Button onClick={() => setShowPreview(false)} variant="outline">
                Close
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Confirm Dialog */}
      <Dialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <DialogContent className="bg-gradient-to-br from-slate-900 to-slate-800 border-cyan-500/30">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <Mail className="w-5 h-5 text-cyan-400" />
              Confirm Send
            </DialogTitle>
            <DialogDescription className="text-gray-400">
              Are you sure you want to send this email?
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="p-4 bg-cyan-500/10 border border-cyan-500/30 rounded-xl">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-full bg-cyan-500/20">
                  <Send className="w-6 h-6 text-cyan-400" />
                </div>
                <div>
                  <p className="text-white font-medium">Ready to Send</p>
                  <p className="text-sm text-gray-400">
                    {selectedUsers.length} recipients selected
                  </p>
                </div>
              </div>
            </div>
            
            <div className="p-3 bg-white/5 rounded-lg">
              <p className="text-xs text-gray-400">Subject:</p>
              <p className="text-white text-sm truncate">{emailSubject}</p>
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowConfirmDialog(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleSendEmails}
              className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700"
            >
              <Send className="w-4 h-4 mr-2" />
              Send Emails
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Gmail App Dialog - NEW FEATURE */}
      {gmailRecipient && (
        <GmailEmailSender
          isOpen={showGmailDialog}
          onClose={() => setShowGmailDialog(false)}
          recipientEmail={gmailRecipient.email}
          recipientName={gmailRecipient.name}
          subject={gmailSubject}
          body={gmailBody}
        />
      )}
    </div>
  );
};

export default AdminEmailSendUltra;
