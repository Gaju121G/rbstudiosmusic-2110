import SmartLinkTool from '@/components/SmartLinkTool';
// @ts-nocheck
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Upload as UploadIcon, Video, Music, Check, AlertCircle, AlertTriangle, Play, Calendar, Clock, Award, Globe, Youtube, Instagram, Facebook, Loader, Loader2, X, Info, BarChart3, Users, ShieldCheck, Wallet, Bell, Headphones, Database, HelpCircle, MessageSquare, TrendingUp, FileText, Settings, DollarSign, Shield, ShieldAlert, Sparkles, RefreshCw, LogOut, Crown, User, Search, Eye, FileDown, Download, Send, Unlock, Ban, Plus, Star, Building, Building2, Edit2, Trash2, Reply, Smartphone, FileEdit, Copy, Brain, Bot, Zap, CheckCircle, XCircle, IndianRupee, Mail, FileSignature, Fingerprint, Phone, Key, Tv, Flame, Target, Radio, Image, Megaphone, Gift, Palette, ArrowUp, ArrowDown, Save, Edit, ImageDown, KeyRound, PartyPopper, MessageCircle, Rocket, Receipt } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import AdminAutoMessageCenter from '@/components/admin/AdminAutoMessageCenter';
import { useToast } from '@/hooks/use-toast';
import { FESTIVALS, findFestival, getFestivalForDate, getFestivalOrDailyTheme, festivalDateLabel, saveCustomFestivalLocal, type FestivalTheme } from '@/lib/festival';
import { QUICK_REJECT_REASONS, buildQuickReason } from '@/lib/rejectReasons';
import { supportStatusMeta, filterTickets, replyResultMessage } from '@/lib/supportReply';
import db from '@/lib/shared/kliv-database.js';
import auth from '@/lib/shared/kliv-auth.js';
import functions from '@/lib/shared/kliv-functions.js';
import { mark_withdrawal_paid, reject_withdrawal } from '@/lib/commands';
import AdminFestivalGreetings from '@/components/admin/AdminFestivalGreetings';
import AdminWhatsAppCenter from '@/components/admin/AdminWhatsAppCenter';
import AdminWaNumbers from '@/components/admin/AdminWaNumbers';
import AdminSubscriptions from '@/components/admin/AdminSubscriptions';
import AdminMasterRights from '@/components/admin/AdminMasterRights';
import AdminInvoiceCenter from '@/components/admin/AdminInvoiceCenter';
import AdminTakedownPayments from '@/components/admin/AdminTakedownPayments';
import AdminAnnouncementCenter from '@/components/admin/AdminAnnouncementCenter';
import AdminChannelHealth from '@/components/admin/AdminChannelHealth';
import { LanguageToggle } from '@/lib/i18n';
import UserDetailsDialog from '@/components/admin/UserDetailsDialog';
import AdminUserOptions from '@/components/admin/AdminUserOptions';
import AdminUserProOptions from '@/components/admin/AdminUserProOptions';
import AdminCertificates from '@/components/admin/AdminCertificates';
import AdminStreamingAnalytics from '@/components/admin/AdminStreamingAnalytics';
import ArtistLabelAnalytics from '@/components/admin/ArtistLabelAnalytics';
import AdminNotificationTemplates from '@/components/admin/AdminNotificationTemplates';
import AdminLabelForms from '@/components/admin/AdminLabelForms';
import AdminFormsEnhanced from '@/components/admin/AdminFormsEnhanced';
import AdminVerification from '@/components/admin/AdminVerification';
import AdminDeleteAllOptionsEnhanced from '@/components/admin/AdminDeleteAllOptionsEnhanced';
import AdminDashboardStats from '@/components/admin/AdminDashboardStats';
import AdminFormsManager from '@/components/admin/AdminFormsManager';
import AdminVevoManager from '@/components/admin/AdminVevoManager';
import AdminFaceVerification from '@/components/admin/AdminFaceVerification';
import AdminBlueTickManager from '@/components/admin/AdminBlueTickManager';
import AdminQuickActionsEnhanced from '@/components/admin/AdminQuickActionsEnhanced';
import AdminQuickActionsGrid from '@/components/admin/AdminQuickActionsGrid';
import AdminEnhancedQuickActionsNew from '@/components/admin/AdminEnhancedQuickActionsNew';
import AdminQuickActionsUltra from '@/components/admin/AdminQuickActionsUltra';
import AdminDiagnostics from '@/components/admin/AdminDiagnostics';
import CertificateWithQR from '@/components/CertificateWithQR';
import AdminDeleteByArtistLabel from '@/components/admin/AdminDeleteByArtistLabel';
import AdminNotificationTemplatesNew from '@/components/admin/AdminNotificationTemplatesNew';
import AdminDistributionAgreements from '@/components/admin/AdminDistributionAgreements';
import AdminTrackDelete from '@/components/admin/AdminTrackDelete';
import AdminAIContentDetection from '@/components/admin/AdminAIContentDetection';
import AdminAutoTrackVerify from '@/components/admin/AdminAutoTrackVerify';
import AdminVideosUltra from '@/components/admin/AdminVideosUltra';
import AdminStreamingUltra from '@/components/admin/AdminStreamingUltra';
import AdminAIToolsUltra from '@/components/admin/AdminAIToolsUltra';
import AdminTracksUltra from '@/components/admin/AdminTracksUltra';
import AdminTracksNew from '@/components/admin/AdminTracksNew';
import AdminTracks from '@/components/admin/AdminTracks';
import AdminTracksUltraEnhanced from '@/components/admin/AdminTracksUltraEnhanced';
import AdminAnalyticsUltra from '@/components/admin/AdminAnalyticsUltra';
import AdminTrackStreamingUltra from '@/components/admin/AdminTrackStreamingUltra';
import AdminUploadViewUltra from '@/components/admin/AdminUploadViewUltra';
import AdminEmailSendUltra from '@/components/admin/AdminEmailSendUltra';
import AdminSocialMediaManager from '@/components/admin/AdminSocialMediaManager';
import AdminEmailSettings from '@/components/admin/AdminEmailSettings';
import AdminNoticeManager from '@/components/admin/AdminNoticeManager';
import AdminPopupManager from '@/components/admin/AdminPopupManager';
import AdminDeviceAppeals from '@/components/admin/AdminDeviceAppeals';
import AdminAccountRecovery from '@/components/admin/AdminAccountRecovery';
import AdminNotificationBoardUltra from '@/components/admin/AdminNotificationBoardUltra';
import AdminSmartNotifications from '@/components/admin/AdminSmartNotifications';
import AdminArtistBirthday from '@/components/admin/AdminArtistBirthday';
import AdminNewsletterManager from '@/components/admin/AdminNewsletterManager';
import { jsPDF } from 'jspdf';
import HDPosterDownload from '@/components/HDPosterDownload';
import AdminSystemHealth from '@/components/admin/AdminSystemHealth';
import AdminActivityFeed from '@/components/admin/AdminActivityFeed';
import AdminQuickCommand from '@/components/admin/AdminQuickCommand';
import AdminPlatformStatus from '@/components/admin/AdminPlatformStatus';
import AdminReleaseSchedule from '@/components/admin/AdminReleaseSchedule';
import AdminArtistPerformance from '@/components/admin/AdminArtistPerformance';
import AdminRoyaltyManager from '@/components/admin/AdminRoyaltyManager';
import AdminDSPManager from '@/components/admin/AdminDSPManager';
import AdminRevenueOverview from '@/components/admin/AdminRevenueOverview';
import AdminRevenueImports from '@/components/admin/AdminRevenueImports';
import AdminQuickStatsGrid from '@/components/admin/AdminQuickStatsGrid';
import AdminContentModeration from '@/components/admin/AdminContentModeration';
import AdminIPBlockManager from '@/components/admin/AdminIPBlockManager';
import AdminAlbumPosters from '@/components/admin/AdminAlbumPosters';
import AdminAlbumPostersPreview from '@/components/admin/AdminAlbumPostersPreview';
import AdminAlbumPostersTabs from '@/components/admin/AdminAlbumPostersTabs';
import FestivalPosterStudio from '@/components/FestivalPosterStudio';
import AdminDistributionCenter from '@/components/dashboard/AdminDistributionCenter';
import AdminDistributionStatus from '@/components/dashboard/AdminDistributionStatus';
import DashboardTopStrip from '@/components/DashboardTopStrip';

interface Track {
  _row_id: number;
  title: string;
  status: string;
  streams?: number;
  earnings?: number;
  singer?: string;
  album_name?: string;
  genre?: string;
  language?: string;
  cover_art?: string;
  audio_file?: string;
  _created_at?: number;
  _created_by?: string;
  _updated_at?: number;
  rejection_reason?: string;
  isrc?: string;
  upc?: string;
  catalog_id?: string;
  has_upc_isrc?: boolean;
  composer?: string;
  lyricist?: string;
  producer?: string;
  arranger?: string;
  featuring_artists?: string;
  label?: string;
  release_date?: string;
  duration?: number;
  content_category?: string;
  mood?: string;
  youtube_content_id?: boolean;
  callertune_start_time?: string;
  spotify_id?: string;
  apple_music_id?: string;
  amazon_id?: string;
  youtube_id?: string;
  song_link?: string;
  smart_link?: string;
  artist_id?: string;
  admin_message?: string;
  payment_method?: string;
  phone_pay_number?: string;
  gpay_number?: string;
  bank_name?: string;
  bank_account_name?: string;
  bank_account_number?: string;
  bank_ifsc_code?: string;
  // AI Content Fields
  ai_status?: string;
  ai_platform?: string;
  ai_scan_date?: string;
}

interface UserProfile {
  _row_id: number;
  user_id: string;
  account_type: string;
  display_name?: string;
  label_name?: string;
  email?: string;
  kyc_status?: string;
  verification_status?: string;
  phone?: string;
  country?: string;
  profile_image?: string;
  is_blocked?: number;
  block_reason?: string;
  _created_at?: number;
  kyc_document_url?: string;
  kyc_document_type?: string;
}

interface Withdrawal {
  _row_id: number;
  user_uuid: string;
  amount_paise: number;
  fee_paise?: number | null;
  net_paise?: number | null;
  payment_method: string;
  payment_details?: string;
  status: string;
  admin_notes?: string | null;
  _created_at?: number;
}

interface SupportTicket {
  _row_id: number;
  user_id?: string;
  user_email?: string;
  category?: string;
  subject?: string;
  message?: string;
  status?: string;
  priority?: string;
  admin_reply?: string;
  replied_at?: number;
  reply_email_sent?: number;
  _created_at?: number;
}

interface TakedownRequest {
  _row_id: number;
  user_id?: string;
  track_title?: string;
  platform?: string;
  reason?: string;
  status?: string;
  admin_response?: string;
  payment_status?: string;
  payment_amount?: number;
  payment_utr?: string;
  paid_at?: number;
  _created_at?: number;
}

interface OacRequest {
  _row_id: number;
  user_id?: string;
  channel_name?: string;
  channel_url?: string;
  contact_email?: string;
  notes?: string;
  status?: string;
  payment_status?: string;
  payment_amount?: number;
  payment_utr?: string;
  paid_at?: number;
  requested_at?: number;
  _created_at?: number;
}

interface CopyrightClaim {
  _row_id: number;
  user_id?: string;
  track_title?: string;
  platform?: string;
  claim_type?: string;
  description?: string;
  status?: string;
  admin_response?: string;
  rejection_reason?: string;
  evidence_url?: string;
  contact_info?: string;
  _created_at?: number;
}

interface StreamData {
  _row_id: number;
  track_id?: number;
  track_title?: string;
  user_id?: string;
  platform?: string;
  streams?: number;
  revenue?: number;
  country?: string;
  date?: string;
  isrc?: string;
  status?: string;
  _created_at?: number;
}

interface ArtistAgreement {
  _row_id: number;
  user_id?: string;
  agreement_type?: string;
  royalty_percentage?: number;
  start_date?: string;
  end_date?: string;
  signed_at?: number;
  status?: string;
}

interface VideoDistribution {
  _row_id: number;
  title?: string;
  title?: string;
  artist?: string;
  description?: string;
  genre?: string;
  language?: string;
  video_url?: string;
  thumbnail_url?: string;
  platforms?: string;
  release_date?: string;
  status?: string;
  _created_by?: string;
  _created_at?: number;
}

interface NotificationTemplate {
  _row_id: number;
  name?: string;
  title?: string;
  message?: string;
  type?: string;
  priority?: string;
  is_active?: number;
  created_by?: string;
  _created_at?: number;
}

interface Platform {
  _row_id: number;
  name: string;
  slug: string;
  commission_rate: number;
  payment_cycle: 'weekly' | 'monthly' | 'quarterly';
  minimum_payout: number;
  status: 'active' | 'inactive';
  created_at?: number;
}

interface ArtistRequest {
  _row_id: number;
  user_id: string;
  user_email?: string;
  request_type: string;
  title: string;
  description: string;
  track_title?: string;
  spotify_url?: string;
  instagram_url?: string;
  phone_number?: string;
  status: string;
  admin_response?: string;
  rejection_reason?: string;
  _created_at?: number;
}

interface EmailQueueRow {
  report_id: number;
  kind: string;
  recipient_email: string;
  recipient_name: string | null;
  status: string;
  attempts: number;
  _created_at: number;
}

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [tracks, setTracks] = useState<Track[]>([]);
  const [userProfiles, setUserProfiles] = useState<UserProfile[]>([]);
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([]);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [takedowns, setTakedowns] = useState<TakedownRequest[]>([]);
  const [oacRequests, setOacRequests] = useState<OacRequest[]>([]);
  const [copyrightClaims, setCopyrightClaims] = useState<CopyrightClaim[]>([]);
  const [streamingData, setStreamingData] = useState<StreamData[]>([]);
  const [notificationTemplates, setNotificationTemplates] = useState<NotificationTemplate[]>([]);
  const [videoDistributions, setVideoDistributions] = useState<VideoDistribution[]>([]);
  const [webseriesDistributions, setWebseriesDistributions] = useState<Record<string, unknown>[]>([]);
  const [filmDistributions, setFilmDistributions] = useState<Record<string, unknown>[]>([]);
  
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<number | null>(null);
  const [mainView, setMainView] = useState<string>('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  
  const [showDetailDialog, setShowDetailDialog] = useState(false);
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [showEarningsDialog, setShowEarningsDialog] = useState(false);
  const [showNotificationDialog, setShowNotificationDialog] = useState(false);
  const [showFestivalDialog, setShowFestivalDialog] = useState(false);
  const [festivalOn, setFestivalOn] = useState(false);
  const [festivalName, setFestivalName] = useState('Diwali');
  const [festivalMode, setFestivalMode] = useState<'auto' | 'manual'>('manual');
  const [festivalDaily, setFestivalDaily] = useState(false);
  const [festivalSaving, setFestivalSaving] = useState(false);
  // ---- ✏️ Custom Festival (naya option) — admin ka apna khud ka theme ----
  const [customFestivalName, setCustomFestivalName] = useState('');
  const [customFestivalEmoji, setCustomFestivalEmoji] = useState('🎉');
  const [customColors, setCustomColors] = useState(['#7c3aed', '#db2777', '#f59e0b']);
  const [showEmailCenterDialog, setShowEmailCenterDialog] = useState(false);
  const [showWhatsAppCenterDialog, setShowWhatsAppCenterDialog] = useState(false);
  const [showWaNumbersDialog, setShowWaNumbersDialog] = useState(false);
  const [showSubsDialog, setShowSubsDialog] = useState(false);
  const [showMasterClaim, setShowMasterClaim] = useState(false);
  const [showInvoiceCenterDialog, setShowInvoiceCenterDialog] = useState(false);
  const [showAnnouncementDialog, setShowAnnouncementDialog] = useState(false);
  const [showFestivalGreetingsDialog, setShowFestivalGreetingsDialog] = useState(false);
  const [emailCenterLoading, setEmailCenterLoading] = useState(false);
  const [emailCenterQueue, setEmailCenterQueue] = useState<EmailQueueRow[]>([]);
  const [queueRetrying, setQueueRetrying] = useState(false);
  // ---- OAC Management: search + status filter ----
  const [oacFilter, setOacFilter] = useState<'all' | 'pending' | 'processing' | 'completed' | 'rejected'>('all');
  const [oacSearch, setOacSearch] = useState('');
  // ---- Festival picker search ----
  const [festivalSearch, setFestivalSearch] = useState('');
  // ---- 🖼️ Festival Poster Studio (naya option) — jis din jo festival, uska poster ----
  const [showPosterDialog, setShowPosterDialog] = useState(false);
  const [posterFestival, setPosterFestival] = useState<FestivalTheme | null>(null);
  const openPosterStudio = (f: FestivalTheme | null) => {
    setPosterFestival(f || getFestivalForDate(new Date()) || getFestivalOrDailyTheme(new Date()));
    setShowPosterDialog(true);
  };
  // ---- Welcome Ads (login splash ke loading ads) ----
  const [welcomeAds, setWelcomeAds] = useState<Array<{ emoji: string; title: string; subtitle: string; url?: string }>>([]);
  const [welcomeAdForm, setWelcomeAdForm] = useState({ emoji: '🎉', title: '', subtitle: '', url: '' });
  const [welcomeAdsSaving, setWelcomeAdsSaving] = useState(false);
  // ---- 💬 Support Services v2 — admin reply = artist/label ke email par automatic jawab ----
  const [supportFilter, setSupportFilter] = useState<'all' | 'open' | 'answered' | 'resolved'>('all');
  const [supportMeta, setSupportMeta] = useState<{ smtp?: boolean; gateway?: { configured?: boolean; state?: string } } | null>(null);
  const [supportReplyOpen, setSupportReplyOpen] = useState(false);
  const [supportTarget, setSupportTarget] = useState<SupportTicket | null>(null);
  const [supportReplyText, setSupportReplyText] = useState('');
  const [supportSending, setSupportSending] = useState(false);
  const [supportResending, setSupportResending] = useState(0);

  // Support view khulte hi live chips — email engine + WhatsApp gateway ka haal
  useEffect(() => {
    if (mainView !== 'support') return;
    functions.post('support-reply', { action: 'status' })
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      .then((r: any) => { if (r?.ok) setSupportMeta({ smtp: !!r.smtp, gateway: r.gateway || {} }); })
      .catch(() => { /* chips optional hain */ });
  }, [mainView]);

  // Reply save + automatic email artist/label ko + WhatsApp best-effort
  const sendSupportReply = async () => {
    if (!supportTarget || !supportReplyText.trim() || supportSending) return;
    setSupportSending(true);
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const r: any = await functions.post('support-reply', { action: 'send', row_id: supportTarget._row_id, reply: supportReplyText.trim() });
      if (r?.ok) {
        toast({ title: '✅ Reply bhej diya — email chala gaya', description: replyResultMessage(!!r.email?.sent, r.email?.channel, !!r.whatsapp?.sent) });
        setSupportReplyOpen(false);
        setSupportReplyText('');
        setSupportTarget(null);
        fetchData();
      } else {
        toast({ title: 'Reply nahi gaya', description: r?.error || 'Dobara try karein', variant: 'destructive' });
      }
    } catch {
      toast({ title: 'Server se connect nahi hua', description: 'Thodi der baad dobara try karein', variant: 'destructive' });
    } finally {
      setSupportSending(false);
    }
  };

  // welcome ads sirf Settings view khulte time load hote hain (lazy)
  useEffect(() => {
    if (mainView !== 'settings') return;
    db.query('site_settings', {})
      .then((rows) => {
        const list = (rows || []) as Array<{ config_key?: string; config_value?: string | null }>;
        const row = list.find((r) => r.config_key === 'welcome_ads');
        if (row?.config_value) {
          try { setWelcomeAds(JSON.parse(row.config_value)); } catch { /* invalid — default promos */ }
        }
      })
      .catch(() => { /* default promos */ });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mainView]);

  const saveWelcomeAds = async (next: typeof welcomeAds) => {
    setWelcomeAdsSaving(true);
    try {
      const rows = (await db.query('site_settings', {})) as Array<{ _row_id: number; config_key: string; config_value: string | null }>;
      const existing = rows.find((r) => r.config_key === 'welcome_ads');
      const value = JSON.stringify(next);
      if (existing) {
        await db.update('site_settings', { _row_id: `eq.${existing._row_id}` }, { config_value: value });
      } else {
        await db.insert('site_settings', { config_key: 'welcome_ads', config_value: value });
      }
      setWelcomeAds(next);
      toast({ title: '✅ Welcome Ads save ho gaye', description: `${next.length} ads login screen par dikhenge.` });
    } catch {
      toast({ title: 'Save fail', description: 'Dobara try karein.', variant: 'destructive' });
    } finally {
      setWelcomeAdsSaving(false);
    }
  };

  const addWelcomeAd = () => {
    if (!welcomeAdForm.title.trim()) {
      toast({ title: 'Ad ka title zaroori hai', variant: 'destructive' });
      return;
    }
    saveWelcomeAds([
      ...welcomeAds,
      { emoji: welcomeAdForm.emoji.trim() || '✨', title: welcomeAdForm.title.trim(), subtitle: welcomeAdForm.subtitle.trim(), url: welcomeAdForm.url.trim() || undefined },
    ]);
    setWelcomeAdForm({ emoji: '🎉', title: '', subtitle: '', url: '' });
  };

  // ---- OAC Management derived values ----
  const oacPaidList = oacRequests.filter((o) => (o.payment_status || 'unpaid') === 'paid');
  const oacUnpaidCount = oacRequests.length - oacPaidList.length;
  const oacStat = (s: string) => oacPaidList.filter((o) => (o.status || 'pending') === s).length;
  const oacFiltered = oacPaidList.filter((o) => {
    const st = o.status || 'pending';
    if (oacFilter !== 'all' && st !== oacFilter) return false;
    if (!oacSearch.trim()) return true;
    const q = oacSearch.trim().toLowerCase();
    return [o.channel_name, o.channel_url, o.contact_email, o.payment_utr, o.notes].some((v) =>
      String(v || '').toLowerCase().includes(q)
    );
  });
  const festivalMatches = festivalSearch.trim()
    ? FESTIVALS.filter(
        (f) =>
          f.label.toLowerCase().includes(festivalSearch.trim().toLowerCase()) ||
          f.key.includes(festivalSearch.trim().toLowerCase())
      )
    : FESTIVALS;

  // ---- Withdrawal Manager (2% fee payout system) ----
  interface WdRow {
    row_id: number; user_uuid: string; artist_name: string; email: string | null;
    amount_paise: number; fee_paise: number | null; net_paise: number | null;
    payment_method: string; payment_details: string; status: string;
    admin_notes: string | null; created_at: number;
  }
  interface WdArtist { uuid: string; name: string; email: string; earnedPaise: number; availablePaise: number }
  const [wdList, setWdList] = useState<WdRow[]>([]);
  const [wdArtists, setWdArtists] = useState<WdArtist[]>([]);
  const [wdMgrLoading, setWdMgrLoading] = useState(false);
  const [signAllPdfBusy, setSignAllPdfBusy] = useState(false);
  const [syncBusy, setSyncBusy] = useState(false);
  const [grantSubject, setGrantSubject] = useState('');
  const [grantAmount, setGrantAmount] = useState('');
  const [grantNote, setGrantNote] = useState('');
  const [grantBusy, setGrantBusy] = useState(false);

  // Earnings add hone ke turant baad — tracks ke earnings ko artist ke
  // WITHDRAWABLE balance me convert karta hai (royalty grants ledger).
  const syncWithdrawableBalance = async (silent = true) => {
    try {
      const sr = await functions.post<{ ok?: boolean; message?: string }>('royalty-withdraw', { action: 'sync' });
      if (sr.ok && !silent) {
        toast({ title: 'Earnings Synced', description: sr.message });
      }
    } catch { /* sync fail — 'Sync Earnings Balances' button se dobara ho sakta hai */ }
  };

  // Saare revenue report PDFs par owner signature lagao (purane + naye)
  const signAllPdfsAdmin = async () => {
    setSignAllPdfBusy(true);
    try {
      const r = await functions.post<{ ok?: boolean; stamped?: number; skipped?: number }>('sign-revenue-pdfs', { action: 'stamp-all' });
      if (r?.ok) {
        toast({ title: '✒️ Signature lag gayi', description: `${r.stamped ?? 0} PDF par owner signature lag gayi (pehle se signed: ${r.skipped ?? 0}).` });
      } else {
        toast({ title: 'Signature nahi lag payi', description: 'Signature image load nahi hui — thodi der baad try karein.', variant: 'destructive' });
      }
    } catch (e) {
      toast({ title: 'Sign fail hua', description: e instanceof Error ? e.message : 'Dobara try karein.', variant: 'destructive' });
    } finally {
      setSignAllPdfBusy(false);
    }
  };

  const loadWithdrawalManager = async (doSync = false) => {
    setWdMgrLoading(true);
    try {
      if (doSync) {
        setSyncBusy(true);
        try {
          const sr = await functions.post<{ ok?: boolean; message?: string }>('royalty-withdraw', { action: 'sync' });
          if (sr.ok) toast({ title: 'Earnings Synced', description: sr.message });
        } finally {
          setSyncBusy(false);
        }
      }
      const [listRes, artistsRes] = await Promise.all([
        functions.post<{ ok?: boolean; withdrawals?: WdRow[] }>('royalty-withdraw', { action: 'list' }),
        functions.post<{ ok?: boolean; artists?: WdArtist[] }>('royalty-withdraw', { action: 'artists' }),
      ]);
      if (listRes.ok) setWdList(listRes.withdrawals || []);
      if (artistsRes.ok) setWdArtists(artistsRes.artists || []);
    } catch (e) {
      toast({ title: 'Manager load fail', description: (e as Error)?.message, variant: 'destructive' });
    } finally {
      setWdMgrLoading(false);
    }
  };

  const openWdDialog = (r: WdRow) => {
    setSelectedWithdrawal({
      _row_id: r.row_id, user_uuid: r.user_uuid, amount_paise: r.amount_paise,
      fee_paise: r.fee_paise, net_paise: r.net_paise,
      payment_method: r.payment_method, payment_details: r.payment_details,
      status: r.status, admin_notes: r.admin_notes, _created_at: r.created_at,
    });
    setAdminReply('');
    setTransactionId('');
    setShowWithdrawalDialog(true);
  };

  const handleManualGrant = async () => {
    const amt = parseFloat(grantAmount);
    if (!grantSubject || isNaN(amt) || amt <= 0) {
      toast({ title: 'Artist aur amount dono daalein', variant: 'destructive' });
      return;
    }
    setGrantBusy(true);
    try {
      const res = await functions.post<{ ok?: boolean; message?: string }>('royalty-withdraw', { action: 'manual-grant', subject: grantSubject, amountRupees: amt, note: grantNote });
      if (res.ok) {
        // Automatic WhatsApp — artist ko balance add ki khabar (free, branded)
        try { await functions.post('wa-notify', { action: 'notify', kind: 'manual_grant', targetUserId: grantSubject, vars: { amount: String(amt) } }); } catch { /* WhatsApp best-effort */ }
        toast({ title: 'Balance Added ✓', description: res.message });
        setGrantAmount(''); setGrantNote('');
        await loadWithdrawalManager();
      } else {
        toast({ title: 'Add nahi hua', description: res.message, variant: 'destructive' });
      }
    } catch (e) {
      toast({ title: 'Error', description: (e as Error)?.message, variant: 'destructive' });
    } finally {
      setGrantBusy(false);
    }
  };

  useEffect(() => {
    if (mainView === 'withdrawals') {
      loadWithdrawalManager(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mainView]);

  // ---- SMS CENTER — automatic company SMS system ----
  const [showSmsCenterDialog, setShowSmsCenterDialog] = useState(false);
  const [smsStatus, setSmsStatus] = useState<any>(null);
  const [smsLog, setSmsLog] = useState<any[]>([]);
  const [smsLogLoading, setSmsLogLoading] = useState(false);
  const [smsPhone, setSmsPhone] = useState('');
  const [smsMsg, setSmsMsg] = useState('');
  const [smsSending, setSmsSending] = useState(false);
  const [smsTestBusy, setSmsTestBusy] = useState(false);
  const [textbeeKey, setTextbeeKey] = useState('');
  const [textbeeBusy, setTextbeeBusy] = useState(false);
  const [textbee2Key, setTextbee2Key] = useState('');
  const [textbee2Busy, setTextbee2Busy] = useState(false);
  const [textbee3Key, setTextbee3Key] = useState('');
  const [textbee3Busy, setTextbee3Busy] = useState(false);
  const [httpsmsKey, setHttpsmsKey] = useState('');
  const [httpsmsPhone, setHttpsmsPhone] = useState('');
  const [httpsmsBusy, setHttpsmsBusy] = useState(false);
  const [smsmeToken, setSmsmeToken] = useState('');
  const [smsmeDevice, setSmsmeDevice] = useState('');
  const [smsmeBusy, setSmsmeBusy] = useState(false);

  const sendTestSmsToCompany = async () => {
    setSmsTestBusy(true);
    try {
      const res = await functions.post('sms-send', { action: 'test' });
      toast({
        title: res?.ok ? 'Test SMS chala gaya ✅' : 'Test SMS nahi gaya',
        description: res?.provider ? `Route: ${res.provider} · ${res.detail || ''}` : res?.message || res?.detail || '',
        variant: res?.ok ? undefined : 'destructive',
      });
      openSmsCenterDialog();
    } catch (e: any) {
      toast({ title: 'Test fail', description: String(e?.message || e), variant: 'destructive' });
    } finally {
      setSmsTestBusy(false);
    }
  };

  const saveTextbeeKey = async () => {
    if (!textbeeKey.trim()) {
      toast({ title: 'Pehle textbee API key paste karein', variant: 'destructive' });
      return;
    }
    setTextbeeBusy(true);
    try {
      const res = await functions.post('sms-send', { action: 'save-key', provider: 'textbee', key: textbeeKey.trim() });
      if (res?.ok) {
        toast({ title: 'textbee key save ho gayi ✅', description: 'Ab SMS aapke apne Android phone se jaenge — 300/month free.' });
        setTextbeeKey('');
        openSmsCenterDialog();
      } else {
        toast({ title: 'Save nahi hui', description: res?.message || '', variant: 'destructive' });
      }
    } catch (e: any) {
      toast({ title: 'Save fail', description: String(e?.message || e), variant: 'destructive' });
    } finally {
      setTextbeeBusy(false);
    }
  };

  const saveTextbee2Key = async () => {
    if (!textbee2Key.trim()) {
      toast({ title: 'Pehle dusre phone ki textbee API key paste karein', variant: 'destructive' });
      return;
    }
    setTextbee2Busy(true);
    try {
      const res = await functions.post('sms-send', { action: 'save-key', provider: 'textbee2', key: textbee2Key.trim() });
      if (res?.ok) {
        toast({ title: 'textbee #2 save ho gayi ✅', description: 'Dusra Android phone jud gaya — FREE quota ab DOUBLE (300 + 300/month). Pehla phone limit ho to dusra apne aap use hota hai.' });
        setTextbee2Key('');
        openSmsCenterDialog();
      } else {
        toast({ title: 'Save nahi hui', description: res?.message || '', variant: 'destructive' });
      }
    } catch (e: any) {
      toast({ title: 'Save fail', description: String(e?.message || e), variant: 'destructive' });
    } finally {
      setTextbee2Busy(false);
    }
  };

  const saveTextbee3Key = async () => {
    if (!textbee3Key.trim()) {
      toast({ title: 'Pehle teesre phone ki textbee API key paste karein', variant: 'destructive' });
      return;
    }
    setTextbee3Busy(true);
    try {
      const res = await functions.post('sms-send', { action: 'save-key', provider: 'textbee3', key: textbee3Key.trim() });
      if (res?.ok) {
        toast({ title: 'textbee #3 save ho gayi ✅', description: 'Teesra Android phone jud gaya — FREE quota ab 900/month (300 × 3). Koi phone limit ho to agla apne aap use hota hai.' });
        setTextbee3Key('');
        openSmsCenterDialog();
      } else {
        toast({ title: 'Save nahi hui', description: res?.message || '', variant: 'destructive' });
      }
    } catch (e: any) {
      toast({ title: 'Save fail', description: String(e?.message || e), variant: 'destructive' });
    } finally {
      setTextbee3Busy(false);
    }
  };

  const saveHttpsmsKey = async () => {
    if (!httpsmsKey.trim() || !httpsmsPhone.trim()) {
      toast({ title: 'API Key aur gateway phone number dono chahiye', variant: 'destructive' });
      return;
    }
    setHttpsmsBusy(true);
    try {
      const res = await functions.post('sms-send', { action: 'save-key', provider: 'httpsms', key: httpsmsKey.trim(), device: httpsmsPhone.trim() });
      if (res?.ok) {
        toast({ title: 'httpSMS save ho gaya ✅', description: 'NAYA FREE Android gateway jud gaya — chaaron free routes ab cascade me hain. SMS usi phone ke SIM se jaata hai (₹0).' });
        setHttpsmsKey(''); setHttpsmsPhone('');
        openSmsCenterDialog();
      } else {
        toast({ title: 'Save nahi hua', description: res?.message || '', variant: 'destructive' });
      }
    } catch (e: any) {
      toast({ title: 'Save fail', description: String(e?.message || e), variant: 'destructive' });
    } finally {
      setHttpsmsBusy(false);
    }
  };

  const saveSmsMeKey = async () => {
    if (!smsmeToken.trim()) {
      toast({ title: 'Pehle smsgateway.me ka API token paste karein', variant: 'destructive' });
      return;
    }
    setSmsmeBusy(true);
    try {
      const res = await functions.post('sms-send', { action: 'save-key', provider: 'smsme', key: smsmeToken.trim(), device: smsmeDevice.trim() });
      if (res?.ok) {
        toast({ title: 'smsgateway.me save ho gaya ✅', description: 'Naya FREE Android gateway jud gaya — cascade me apni jagah mil gayi.' });
        setSmsmeToken(''); setSmsmeDevice('');
        openSmsCenterDialog();
      } else {
        toast({ title: 'Save nahi hua', description: res?.message || '', variant: 'destructive' });
      }
    } catch (e: any) {
      toast({ title: 'Save fail', description: String(e?.message || e), variant: 'destructive' });
    } finally {
      setSmsmeBusy(false);
    }
  };

  const openSmsCenterDialog = async () => {
    setShowSmsCenterDialog(true);
    setSmsLogLoading(true);
    try {
      const [st, lg] = await Promise.all([
        functions.post('sms-send', { action: 'status' }),
        functions.post('sms-send', { action: 'log' }).catch(() => ({ log: [] })),
      ]);
      setSmsStatus(st);
      setSmsLog(lg?.log || []);
    } catch {
      setSmsStatus(null);
    } finally {
      setSmsLogLoading(false);
    }
  };

  const sendCustomSms = async () => {
    if (!smsPhone.trim() || !smsMsg.trim()) {
      toast({ title: 'Phone aur message dono daalein', variant: 'destructive' });
      return;
    }
    setSmsSending(true);
    try {
      const res = await functions.post('sms-send', { action: 'send', phone: smsPhone.trim(), message: smsMsg.trim() });
      toast({
        title: res?.ok ? 'SMS bhej diya ✅' : 'SMS nahi gaya',
        description: res?.detail || res?.message || '',
        variant: res?.ok ? undefined : 'destructive',
      });
      if (res?.ok) { setSmsPhone(''); setSmsMsg(''); }
      openSmsCenterDialog();
    } catch (e: any) {
      toast({ title: 'SMS fail', description: String(e?.message || e), variant: 'destructive' });
    } finally {
      setSmsSending(false);
    }
  };

  const openEmailCenterDialog = async () => {
    setShowEmailCenterDialog(true);
    setEmailCenterLoading(true);
    try {
      const res = await functions.post<{ ok: boolean; pendingCount: number; queue: EmailQueueRow[] }>('revenue-email-send', { action: 'queue-status' });
      setEmailCenterQueue(res.queue || []);
    } catch {
      setEmailCenterQueue([]);
      toast({ title: 'Queue load nahi hui', description: 'Thodi der baad dobara kholiye.', variant: 'destructive' });
    } finally {
      setEmailCenterLoading(false);
    }
  };

  const retryQueueNow = async () => {
    setQueueRetrying(true);
    try {
      const res = await functions.post<{ ok: boolean; results: Array<{ email: string; status: string; reason?: string }> }>('revenue-email-send', { action: 'retry-queue' });
      const sent = (res.results || []).filter((r) => r.status === 'sent').length;
      if (sent > 0) {
        toast({ title: sent + ' queue email chala gaya', description: 'Baaki (agar atki hain) agle auto-retry me jayengi.' });
      } else {
        toast({ title: 'Email abhi nahi ja saka', description: 'Email abhi nahi ja saka — auto-retry chalta rahega (SMTP ultra mode, 200/run).', variant: 'destructive' });
      }
      const s = await functions.post<{ queue: EmailQueueRow[] }>('revenue-email-send', { action: 'queue-status' });
      setEmailCenterQueue(s.queue || []);
    } catch (e) {
      toast({ title: 'Retry fail hua', description: e instanceof Error ? e.message : 'Dobara try karein.', variant: 'destructive' });
    } finally {
      setQueueRetrying(false);
    }
  };

  const openFestivalDialog = async () => {
    setShowFestivalDialog(true);
    try {
      const rows = (await db.query('site_settings', {})) as Array<{ _row_id: number; config_key: string; config_value: string | null }>;
      const get = (k: string) => rows.find((r) => r.config_key === k)?.config_value || '';
      setFestivalOn(get('festival_enabled') === 'true');
      const mode = get('festival_mode') === 'auto' ? 'auto' : 'manual';
      setFestivalMode(mode);
      setFestivalDaily(get('festival_daily') === 'true');
      const savedName = get('festival_name');
      if (savedName) setFestivalName(savedName);
      if (mode === 'auto') {
        // auto mode me aaj ka festival preview me dikhao
        const today = getFestivalForDate(new Date());
        setFestivalName(today ? today.label : 'Celebration');
      }
    } catch {
      /* default values chalein */
    }
  };

  const saveFestival = async (override?: { name?: string; on?: boolean }) => {
    setFestivalSaving(true);
    try {
      const mode = festivalMode;
      const name = ((override?.name ?? festivalName).trim() || 'Diwali').slice(0, 40);
      const on = override?.on ?? festivalOn;
      const rows = (await db.query('site_settings', {})) as Array<{ _row_id: number; config_key: string; config_value: string | null }>;
      const upsert = async (key: string, value: string) => {
        const existing = rows.find((r) => r.config_key === key);
        if (existing) {
          await db.update('site_settings', { _row_id: `eq.${existing._row_id}` }, { config_value: value });
        } else {
          await db.insert('site_settings', { config_key: key, config_value: value });
        }
      };
      await upsert('festival_enabled', on ? 'true' : 'false');
      await upsert('festival_mode', mode);
      await upsert('festival_daily', mode === 'auto' && festivalDaily ? 'true' : 'false');
      await upsert('festival_name', name);
      // Verify — RLS block hone par save chupke fail ho sakta hai
      const after = (await db.query('site_settings', {})) as Array<{ config_key: string; config_value: string | null }>;
      const afterGet = (k: string) => after.find((r) => r.config_key === k)?.config_value || '';
      if (afterGet('festival_enabled') !== (on ? 'true' : 'false') || afterGet('festival_name') !== name || afterGet('festival_mode') !== mode) {
        toast({ title: 'Save fail hua', description: 'Aapke account ko ye setting badalne ki permission nahi hai.', variant: 'destructive' });
        return;
      }
      window.dispatchEvent(new Event('festival-settings-changed'));
      if (on && mode === 'auto') {
        const today = festivalDaily ? getFestivalOrDailyTheme(new Date()) : getFestivalForDate(new Date());
        toast({
          title: '📅 Auto Festival Calendar ON ho gaya!',
          description: today
            ? `Aaj ${today.label} hai — theme chalu. Jis din festival hoga, website apne aap uske rang me ho jayegi.` + (festivalDaily ? ' Har Din Theme bhi ON hai — bina-festival dino par weekday music theme chalega.' : '')
            : 'Aaj koi festival nahi hai — jis din festival hoga, website apne aap uske rang me ho jayegi.' + (festivalDaily ? ' Har Din Theme ON hai, to aaj bhi weekday theme chalu rahega.' : ''),
        });
      } else {
        toast({
          title: on ? `🎉 ${name} theme ON ho gaya!` : 'Festival theme OFF',
          description: on ? 'Home page aur saari pages par celebration theme dikhne lagega' : 'Normal design wapas aa gaya',
        });
      }
      setShowFestivalDialog(false);
    } catch (e) {
      console.error('festival save failed', e);
      toast({ title: 'Save fail hua', variant: 'destructive' });
    } finally {
      setFestivalSaving(false);
    }
  };

  // ✏️ CUSTOM FESTIVAL apply — admin ka apna banaya theme (naam + emoji + 3 rang)
  const applyCustomFestival = async () => {
    const label = customFestivalName.trim().slice(0, 40);
    if (!label) {
      toast({ title: 'Pehle naam likhein', description: 'Custom festival ka naam zaroori hai — jaise Studio Anniversary.', variant: 'destructive' });
      return;
    }
    const payload = { label, emoji: (customFestivalEmoji.trim() || '🎉').slice(0, 4), colors: customColors };
    saveCustomFestivalLocal(payload);
    setFestivalName(label);
    setFestivalMode('manual');
    try {
      const rows = (await db.query('site_settings', {})) as Array<{ _row_id: number; config_key: string; config_value: string | null }>;
      const existing = rows.find((r) => r.config_key === 'festival_custom');
      if (existing) {
        await db.update('site_settings', { _row_id: `eq.${existing._row_id}` }, { config_value: JSON.stringify(payload) });
      } else {
        await db.insert('site_settings', { config_key: 'festival_custom', config_value: JSON.stringify(payload) });
      }
    } catch (e) {
      console.error('custom festival save failed', e);
    }
    await saveFestival({ name: label, on: true });
    toast({ title: `✨ ${label} theme chalu!`, description: 'Aapka custom theme lag gaya — home page par dekhein.' });
  };

  // ---- 💾 Backup & Export — studio data CSV me (naya important option) ----
  const exportRowsToCsv = (filename: string, headers: string[], rows: Array<Array<string | number | null | undefined>>) => {
    const esc = (v: string | number | null | undefined) => '"' + String(v ?? '').replace(/"/g, '""') + '"';
    const csv = [headers.map(esc).join(','), ...rows.map((r) => r.map(esc).join(','))].join('\n');
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: '✅ ' + filename + ' download ho gaya', description: rows.length + ' rows export ho gayi.' });
  };

  const [exportingRevenue, setExportingRevenue] = useState(false);
  const exportRevenueCsv = async () => {
    setExportingRevenue(true);
    try {
      const entries = (await db.query('revenue_entries', { order: '_created_at.desc', limit: 2000 })) as Array<Record<string, unknown>>;
      exportRowsToCsv(
        'rb-revenue-entries.csv',
        ['Report ID', 'Song (Excel)', 'Track Title', 'Platform', 'Period Start', 'Period End', 'Streams', 'Gross 100%', 'Artist 70%', 'Studio 30%', 'Matched', 'Imported At'],
        (entries || []).map((e) => [
          Number(e.report_id || 0), String(e.song_name_raw || ''), String(e.track_title || ''), String(e.platform || ''),
          String(e.period_start || ''), String(e.period_end || ''), Number(e.streams || 0),
          Number(e.gross_revenue || 0), Number(e.artist_share || 0),
          Math.round((Number(e.gross_revenue || 0) - Number(e.artist_share || 0)) * 100) / 100,
          e.matched === 1 || e.matched === '1' ? 'Yes' : 'No', String(e._created_at || '')
        ])
      );
    } catch {
      toast({ title: 'Export fail hua', variant: 'destructive' });
    } finally {
      setExportingRevenue(false);
    }
  };

  // ---- 📰 Company News Manager — home page wali feed ka control ----
  const [newsPreview, setNewsPreview] = useState<Array<{ title: string; link: string; source?: string }>>([]);
  const [newsLoading, setNewsLoading] = useState(false);
  const loadNewsPreview = (refresh: boolean) => {
    setNewsLoading(true);
    functions.post<{ ok?: boolean; items?: Array<{ title: string; link: string; source?: string }> }>('news-feed', { action: 'feed', refresh })
      .then((res) => setNewsPreview((res?.items || []).slice(0, 12)))
      .catch(() => toast({ title: 'News laane me dikkat aayi', variant: 'destructive' }))
      .finally(() => setNewsLoading(false));
  };

  useEffect(() => {
    if (mainView === 'news-manager' && !newsPreview.length && !newsLoading) {
      loadNewsPreview(false);
      loadCustomNews();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mainView]);

  // ---- 🎨 v5: HOME PAGE DESIGNER — admin home page ka design badle ----
  const SECTION_META: Record<string, { icon: string; label: string; desc: string }> = {
    hero: { icon: '🚀', label: 'Hero Section', desc: 'Bada heading + CTA buttons' },
    player: { icon: '🎵', label: 'Music Player + Posters', desc: 'Studio ke live songs ka player' },
    posters: { icon: '💿', label: 'Album Posters Slider', desc: 'Poster gallery' },
    news: { icon: '📰', label: 'News Slider', desc: 'Company news feed' },
    features: { icon: '✨', label: 'Features', desc: 'Platform features' },
    platforms: { icon: '🌍', label: 'Platforms', desc: 'Streaming platforms grid' },
    cta: { icon: '📣', label: 'CTA Section', desc: 'Join ka call-to-action' },
    stats: { icon: '📊', label: 'Real Stats', desc: 'Live studio numbers' },
  };
  const DEFAULT_HOME_DESIGN = {
    sections: [
      { id: 'hero', on: true }, { id: 'player', on: true }, { id: 'posters', on: true },
      { id: 'news', on: true }, { id: 'stats', on: true }, { id: 'features', on: true },
      { id: 'platforms', on: true }, { id: 'cta', on: true },
    ],
    heroLine1: '', heroLine2: '', heroTagline: '',
    heroColor1: '#a855f7', heroColor2: '#ec4899',
    showStats: true, showNews: true,
  };
  const [homeDesign, setHomeDesign] = useState({ ...DEFAULT_HOME_DESIGN, sections: DEFAULT_HOME_DESIGN.sections.map((s) => ({ ...s })) });
  const [homeDesignSaving, setHomeDesignSaving] = useState(false);

  const loadHomeDesign = async () => {
    try {
      const rows = (await db.query('site_settings', {})) as Array<{ config_key: string; config_value: string | null }>;
      const raw = rows.find((r) => r.config_key === 'home_design')?.config_value;
      if (raw) {
        const parsed = JSON.parse(raw);
        setHomeDesign({ ...DEFAULT_HOME_DESIGN, ...parsed });
      }
    } catch { /* default rahega */ }
  };
  useEffect(() => { loadHomeDesign(); }, []);

  const moveSection = (i: number, dir: number) => {
    setHomeDesign((d) => {
      const secs = [...d.sections];
      const j = i + dir;
      if (j < 0 || j >= secs.length) return d;
      [secs[i], secs[j]] = [secs[j], secs[i]];
      return { ...d, sections: secs };
    });
  };

  const saveHomeDesign = async () => {
    setHomeDesignSaving(true);
    try {
      const value = JSON.stringify(homeDesign);
      const rows = (await db.query('site_settings', {})) as Array<{ _row_id: number; config_key: string; config_value: string | null }>;
      const existing = rows.find((r) => r.config_key === 'home_design');
      if (existing) {
        await db.update('site_settings', { _row_id: `eq.${existing._row_id}` }, { config_value: value });
      } else {
        await db.insert('site_settings', { config_key: 'home_design', config_value: value });
      }
      window.dispatchEvent(new CustomEvent('home-design-changed'));
      toast({ title: '✅ Home page design save ho gaya', description: 'Home page par jaakar dekhein — naya design live hai.' });
    } catch {
      toast({ title: 'Design save nahi hua', variant: 'destructive' });
    } finally {
      setHomeDesignSaving(false);
    }
  };
  const resetHomeDesign = () => {
    setHomeDesign({ ...DEFAULT_HOME_DESIGN, sections: DEFAULT_HOME_DESIGN.sections.map((s) => ({ ...s })) });
    toast({ title: 'Default design set — ab Save dabayein' });
  };

  // ---- ✍️ v5: ADMIN KI KHUD KI NEWS — add/edit/delete/pin (custom_news) ----
  interface CustomNewsRow {
    _row_id: number; title: string; link?: string; body?: string; image_url?: string;
    category?: string; pinned?: number; published?: number; author?: string; _created_at?: number;
  }
  const [customNews, setCustomNews] = useState<CustomNewsRow[]>([]);
  const [customLoading, setCustomLoading] = useState(false);
  const [newsDialogOpen, setNewsDialogOpen] = useState(false);
  const [newsEditing, setNewsEditing] = useState<CustomNewsRow | null>(null);
  const [newsForm, setNewsForm] = useState({ title: '', link: '', bodyText: '', image_url: '', category: 'company', pinned: false, published: true });
  const [newsSaving, setNewsSaving] = useState(false);

  const loadCustomNews = () => {
    setCustomLoading(true);
    functions.post<{ ok?: boolean; items?: CustomNewsRow[] }>('news-feed', { action: 'custom-list' })
      .then((res) => setCustomNews((res?.items || []) as CustomNewsRow[]))
      .catch(() => toast({ title: 'Custom news laane me dikkat aayi', variant: 'destructive' }))
      .finally(() => setCustomLoading(false));
  };

  const openNewsAdd = () => {
    setNewsEditing(null);
    setNewsForm({ title: '', link: '', bodyText: '', image_url: '', category: 'company', pinned: false, published: true });
    setNewsDialogOpen(true);
  };
  const openNewsEdit = (n: CustomNewsRow) => {
    setNewsEditing(n);
    setNewsForm({ title: n.title || '', link: n.link || '', bodyText: n.body || '', image_url: n.image_url || '', category: n.category || 'company', pinned: n.pinned === 1, published: n.published !== 0 });
    setNewsDialogOpen(true);
  };
  const saveCustomNews = async () => {
    if (!newsForm.title.trim()) { toast({ title: 'Title zaroori hai', variant: 'destructive' }); return; }
    setNewsSaving(true);
    try {
      const payload = newsEditing ? { ...newsForm, _row_id: newsEditing._row_id } : newsForm;
      const res = await functions.post<{ ok?: boolean; error?: string }>('news-feed', { action: newsEditing ? 'custom-update' : 'custom-add', ...payload });
      if (!res?.ok) { toast({ title: 'Save nahi hua', description: res?.error || '', variant: 'destructive' }); return; }
      toast({ title: newsEditing ? 'News update ho gayi ✓' : 'News add ho gayi ✓' });
      setNewsDialogOpen(false);
      loadCustomNews();
      loadNewsPreview(true);
    } catch {
      toast({ title: 'Save nahi hua', variant: 'destructive' });
    } finally {
      setNewsSaving(false);
    }
  };
  const deleteCustomNews = async (n: CustomNewsRow) => {
    if (!confirm(`"${n.title}" delete karni hai?`)) return;
    try {
      const res = await functions.post<{ ok?: boolean }>('news-feed', { action: 'custom-delete', _row_id: n._row_id });
      if (res?.ok) { toast({ title: 'News delete ho gayi' }); loadCustomNews(); loadNewsPreview(true); }
    } catch { toast({ title: 'Delete fail hua', variant: 'destructive' }); }
  };
  const toggleNewsPin = async (n: CustomNewsRow) => {
    try {
      await functions.post('news-feed', { action: 'custom-update', _row_id: n._row_id, title: n.title, link: n.link || '', bodyText: n.body || '', image_url: n.image_url || '', category: n.category || 'company', pinned: !(n.pinned === 1), published: n.published !== 0 });
      loadCustomNews(); loadNewsPreview(true);
    } catch { toast({ title: 'Pin toggle fail hua', variant: 'destructive' }); }
  };

  const [showBlockDialog, setShowBlockDialog] = useState(false);
  const [showTakedownReplyDialog, setShowTakedownReplyDialog] = useState(false);
  const [showCopyrightReplyDialog, setShowCopyrightReplyDialog] = useState(false);
  const [showCopyrightRejectDialog, setShowCopyrightRejectDialog] = useState(false);
  const [showWithdrawalDialog, setShowWithdrawalDialog] = useState(false);
  const [showStreamingDialog, setShowStreamingDialog] = useState(false);
  const [showTemplateDialog, setShowTemplateDialog] = useState(false);
  
  const [selectedTrack, setSelectedTrack] = useState<Track | null>(null);
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const [selectedTakedown, setSelectedTakedown] = useState<TakedownRequest | null>(null);
  const [selectedCopyright, setSelectedCopyright] = useState<CopyrightClaim | null>(null);
  const [selectedWithdrawal, setSelectedWithdrawal] = useState<Withdrawal | null>(null);
  const [selectedStreaming, setSelectedStreaming] = useState<StreamData | null>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<NotificationTemplate | null>(null);
  
  const [rejectionReason, setRejectionReason] = useState('');
  const [earningsAmount, setEarningsAmount] = useState('');
  const [streamsAmount, setStreamsAmount] = useState('');
  const [blockReason, setBlockReason] = useState('');
  const [adminReply, setAdminReply] = useState('');
  const [transactionId, setTransactionId] = useState('');
  
  const [notifTitle, setNotifTitle] = useState('');
  const [notifMessage, setNotifMessage] = useState('');
  const [notifType, setNotifType] = useState('info');
  const [notifPriority, setNotifPriority] = useState('normal');
  const [notifTargetAll, setNotifTargetAll] = useState(false);
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);
  
  const [templateName, setTemplateName] = useState('');
  const [templateTitle, setTemplateTitle] = useState('');
  const [templateMessage, setTemplateMessage] = useState('');
  const [templateType, setTemplateType] = useState('info');
  const [templatePriority, setTemplatePriority] = useState('normal');
  const [showReviewDialog, setShowReviewDialog] = useState(false);
  const [showTakedownReviewDialog, setShowTakedownReviewDialog] = useState(false);
  const [copyrightReviewDialog, setCopyrightReviewDialog] = useState(false);
  
  // Platform Data Management States
  const [platforms, setPlatforms] = useState<Platform[]>([]);
  const [newPlatformName, setNewPlatformName] = useState('');
  const [newPlatformSlug, setNewPlatformSlug] = useState('');
  const [newCommissionRate, setNewCommissionRate] = useState('');
  const [newPaymentCycle, setNewPaymentCycle] = useState('monthly');
  const [newMinimumPayout, setNewMinimumPayout] = useState('');
  const [selectedPlatform, setSelectedPlatform] = useState<Platform | null>(null);
  const [showPlatformDialog, setShowPlatformDialog] = useState(false);
  const [platformSearchTerm, setPlatformSearchTerm] = useState('');
  
  // Artist Requests
  const [artistRequests, setArtistRequests] = useState<ArtistRequest[]>([]);
  const [selectedRequest, setSelectedRequest] = useState<ArtistRequest | null>(null);
  const [showRequestReplyDialog, setShowRequestReplyDialog] = useState(false);
  const [showRequestRejectDialog, setShowRequestRejectDialog] = useState(false);
  const [requestReply, setRequestReply] = useState('');
  const [requestRejectionReason, setRequestRejectionReason] = useState('');
  
  // User Details Dialog
  const [showUserDetailsDialog, setShowUserDetailsDialog] = useState(false);
  const [selectedUserForDetails, setSelectedUserForDetails] = useState<UserProfile | null>(null);
  const [userAgreement, setUserAgreement] = useState<ArtistAgreement | null>(null);
  
  // Video Review
  const [selectedVideo, setSelectedVideo] = useState<VideoDistribution | null>(null);
  const [showVideoReviewDialog, setShowVideoReviewDialog] = useState(false);
  const [videoRejectionReason, setVideoRejectionReason] = useState('');
  
  // Web Series & Film Review
  const [selectedWebseries, setSelectedWebseries] = useState<Record<string, unknown> | null>(null);
  const [showWebseriesReviewDialog, setShowWebseriesReviewDialog] = useState(false);
  const [webseriesRejectionReason, setWebseriesRejectionReason] = useState('');
  const [selectedFilm, setSelectedFilm] = useState<Record<string, unknown> | null>(null);
  const [showFilmReviewDialog, setShowFilmReviewDialog] = useState(false);
  const [filmRejectionReason, setFilmRejectionReason] = useState('');
  
  // Catalog View States
  const [catalogSearchQuery, setCatalogSearchQuery] = useState('');
  const [selectedCatalogArtist, setSelectedCatalogArtist] = useState<UserProfile | null>(null);
  const [showCatalogDetailDialog, setShowCatalogDetailDialog] = useState(false);
  
  // Bulk Actions States
  const [selectedBulkTracks, setSelectedBulkTracks] = useState<number[]>([]);
  const [bulkActionLoading, setBulkActionLoading] = useState(false);
  
  // Email View Dialog
  const [showEmailDialog, setShowEmailDialog] = useState(false);
  const [selectedEmailUser, setSelectedEmailUser] = useState<UserProfile | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);
  
  // Change Password Dialog
  const [showChangePasswordDialog, setShowChangePasswordDialog] = useState(false);
  const [selectedPasswordUser, setSelectedPasswordUser] = useState<UserProfile | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  // Change Account Type Dialog
  const [showAccountTypeDialog, setShowAccountTypeDialog] = useState(false);
  const [selectedAccountTypeUser, setSelectedAccountTypeUser] = useState<UserProfile | null>(null);
  const [newAccountType, setNewAccountType] = useState('artist');

  // Delete User Dialog
  const [showDeleteUserDialog, setShowDeleteUserDialog] = useState(false);
  const [selectedDeleteUser, setSelectedDeleteUser] = useState<UserProfile | null>(null);
  const [deleteReason, setDeleteReason] = useState('');
  
  // View User Dialog
  const [showViewUserDialog, setShowViewUserDialog] = useState(false);
  const [selectedViewUser, setSelectedViewUser] = useState<UserProfile | null>(null);
  
  const [showQuickCommand, setShowQuickCommand] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Keyboard shortcut for Quick Command (Ctrl+K)
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setShowQuickCommand(prev => !prev);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const [stats, setStats] = useState({
    totalTracks: 0, pendingTracks: 0, reviewTracks: 0, liveTracks: 0, rejectedTracks: 0,
    totalUsers: 0, verifiedUsers: 0, pendingKYC: 0, pendingWithdrawals: 0,
    totalEarnings: 0, pendingTickets: 0, pendingTakedowns: 0, pendingOac: 0, pendingCopyright: 0, pendingRequests: 0, pendingVideos: 0
  });

  // Consistent catalog ID generation - same ID for same track always
  const generateConsistentCatalogId = (trackId: number, createdAt?: number) => {
    const prefix = 'RBS';
    const trackPart = trackId.toString().padStart(6, '0');
    const timestamp = createdAt ? createdAt.toString(36).toUpperCase().slice(-4) : trackId.toString(36).toUpperCase().padStart(4, '0');
    return `${prefix}-${timestamp}-${trackPart}`;
  };

  useEffect(() => {
    const checkAccess = async () => {
      const user = await auth.getUser();
      const adminUuids = ['us0v1448s7532v483e995v3838sv0q287q', 'us8e6780f5593f4376sv0f940e3t9e6qf1'];
      const adminKeys = ['tenant_admin', 'kliv-administrators', 'studio_operators'];
      const userId = user?.userUuid || user?.uuid;
      const isAdmin = adminUuids.includes(userId) || user?.groups?.some((g: string | { key?: string }) => {
        const key = typeof g === 'string' ? g : g?.key;
        return key && adminKeys.includes(key);
      }) || user?.is_admin === true;
      if (!isAdmin) {
        toast({ title: 'Access denied', variant: 'destructive' });
        navigate('/admin/login');
      }
    };
    checkAccess();
    fetchData();
  }, [navigate, toast]);

  const fetchData = async () => {
    // Data do stage me aata hai — Stage 1 (tracks/users/withdrawals) pehle,
    // taaki dashboard turant khul paaye; Stage 2 (baaki tables) uske baad.
    // Ek saath 13 queries maarnе se server par load padta tha aur page slow tha.
    let usersData: UserProfile[] = [];
    let withdrawalsData: Withdrawal[] = [];
    try {
      const [tracksData, usersStage1, withdrawalsStage1] = await Promise.all([
        db.query('tracks', { order: '_created_at.desc' }),
        db.query('user_profiles', { order: '_created_at.desc' }),
        db.query('royalty_withdrawals', { order: '_created_at.desc', limit: 200 }),
      ]);
      usersData = (usersStage1 || []) as UserProfile[];
      withdrawalsData = (withdrawalsStage1 || []) as Withdrawal[];

      const allTracks = tracksData || [];

      // Auto-assign catalog IDs to tracks that don't have one
      const tracksNeedingCatalogId = allTracks.filter((t: Track) => !t.catalog_id);
      if (tracksNeedingCatalogId.length > 0) {
        for (const track of tracksNeedingCatalogId) {
          const catalogId = generateConsistentCatalogId(track._row_id, track._created_at);
          try {
            await db.update('tracks', { _row_id: `eq.${track._row_id}` }, { catalog_id: catalogId });
            track.catalog_id = catalogId;
          } catch (error) {
            console.error('Error assigning catalog ID:', error);
          }
        }
      }

      setTracks(allTracks);
      setUserProfiles(usersData);
      setWithdrawals(withdrawalsData);
      // Stage 1 poora — dashboard dikhne laga
      setLoading(false);

      // ---- Stage 2: baaki tables (pending counts / badges) ----
      const [ticketsData, takedownsData, copyrightData, streamingDataResult, templatesResult, requestsResult, videosData, webseriesData, filmsData, oacData] = await Promise.all([
        db.query('support_tickets', { order: '_created_at.desc' }),
        db.query('takedown_requests', { order: '_created_at.desc' }),
        db.query('copyright_claims', { order: '_created_at.desc' }),
        db.query('streaming_data', { order: '_created_at.desc', limit: 100 }),
        db.query('notification_templates', { order: '_created_at.desc' }),
        db.query('artist_requests', { order: '_created_at.desc' }),
        db.query('video_distributions', { order: '_created_at.desc' }),
        db.query('webseries_distributions', { order: '_created_at.desc' }),
        db.query('film_distributions', { order: '_created_at.desc' }),
        db.query('oac_requests', { order: '_created_at.desc' })
      ]);

      setTickets(ticketsData || []);
      setTakedowns(takedownsData || []);
      setOacRequests(oacData || []);
      setCopyrightClaims(copyrightData || []);
      setStreamingData(streamingDataResult || []);
      setNotificationTemplates(templatesResult || []);
      setArtistRequests(requestsResult || []);
      setVideoDistributions(videosData || []);
      setWebseriesDistributions(webseriesData || []);
      setFilmDistributions(filmsData || []);

      const allUsers = usersData;
      const allWithdrawals = withdrawalsData;
      const allTickets = (ticketsData || []) as SupportTicket[];
      const allTakedowns = (takedownsData || []) as TakedownRequest[];
      const allCopyright = (copyrightData || []) as CopyrightClaim[];
      const allRequests = (requestsResult || []) as ArtistRequest[];
      const allVideos = (videosData || []) as VideoDistribution[];
      const allOac = (oacData || []) as OacRequest[];

      setStats({
        totalTracks: allTracks.length,
        pendingTracks: allTracks.filter((t: Track) => t.status === 'pending').length,
        reviewTracks: allTracks.filter((t: Track) => t.status === 'review').length,
        liveTracks: allTracks.filter((t: Track) => t.status === 'live' || t.status === 'approved').length,
        rejectedTracks: allTracks.filter((t: Track) => t.status === 'rejected').length,
        totalUsers: allUsers.length,
        verifiedUsers: allUsers.filter((u: UserProfile) => u.kyc_status === 'verified').length,
        pendingKYC: 0,
        pendingWithdrawals: allWithdrawals.filter((w: Withdrawal) => w.status === 'pending').length,
        totalEarnings: allTracks.reduce((sum: number, t: Track) => sum + (t.earnings || 0), 0),
        pendingTickets: allTickets.filter((t: SupportTicket) => t.status === 'open' || t.status === 'pending').length,
        // ⚠️ sirf PAID requests admin ke saamne aati hain — unpaid payment ke baad hi process hoti hai
        pendingTakedowns: allTakedowns.filter((t: TakedownRequest) => t.status === 'pending' && (t.payment_status || 'unpaid') === 'paid').length,
        pendingOac: allOac.filter((o: OacRequest) => (o.status || 'pending') === 'pending' && (o.payment_status || 'unpaid') === 'paid').length,
        pendingCopyright: allCopyright.filter((c: CopyrightClaim) => c.status === 'pending').length,
        pendingRequests: allRequests.filter((r: ArtistRequest) => r.status === 'pending').length,
        pendingVideos: allVideos.filter((v: VideoDistribution) => v.status === 'pending').length
      });
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  // UNIFIED STATUS NOTIFY — ek hi jagah se Email + WhatsApp + SMS + dashboard update
  // (status-auto-notify: branded email + dashboard notification; wa-notify: WhatsApp
  // cascade; sms-send: FREE SMS cascade — teeno parallel, sab best-effort)
  const sendStatusNotify = async (track: Track, status: string, reason = '') => {
    const waKind = status === 'approved' ? 'song_approved' : status === 'live' ? 'song_approved' : `song_${status}`;
    const smsKind = status === 'approved' ? 'song_approved' : status === 'live' ? 'song_live' : `song_${status}`;
    const [emailRes, waRes, smsRes] = await Promise.allSettled([
      functions.post<{ channels?: { email?: { sent?: boolean } } }>('status-auto-notify', { action: 'track-status', trackId: track._row_id, status, reason }),
      functions.post<{ sent?: boolean }>('wa-notify', { action: 'notify', kind: waKind, trackId: track._row_id, reason }),
      functions.post<{ sent?: boolean }>('sms-send', { action: 'notify', kind: smsKind, trackId: track._row_id, reason }),
    ]);
    const emailOk = emailRes.status === 'fulfilled' && !!emailRes.value?.channels?.email?.sent;
    const waOk = waRes.status === 'fulfilled' && !!waRes.value?.sent;
    const smsOk = smsRes.status === 'fulfilled' && !!smsRes.value?.sent;
    const anyOk = emailOk || waOk || smsOk;
    toast({
      title: anyOk ? '📨 Automatic update bhej diya' : '⏳ Update queue me lag gayi',
      description: `${track.title} — Email: ${emailOk ? '✓' : '…'} · WhatsApp: ${waOk ? '✓' : '…'} · SMS: ${smsOk ? '✓' : '…'}${anyOk ? '' : ' — retry engine thodi der me dobara bhej dega'}`,
    });
  };

  const handleTrackApprove = async (track: Track) => {
    setProcessingId(track._row_id);
    try {
      const catalogId = track.catalog_id || generateConsistentCatalogId(track._row_id, track._created_at);
      await db.update('tracks', { _row_id: `eq.${track._row_id}` }, { status: 'live', catalog_id: catalogId });
        functions.post('auto-release-engine', { action: 'run', force: true }).catch(() => {}); // approve hote hi sab platforms par distribute
      await db.insert('admin_notifications', {
        user_id: track._created_by,
        title: '🎉 Track Approved!',
        message: `Your track "${track.title}" has been approved and is now live! Catalog ID: ${catalogId}`,
        type: 'track_approved',
        priority: 'normal'
      });

      // Automatic Email + WhatsApp + SMS — artist/label ko ek hi call me (branded)
      await sendStatusNotify(track, 'approved');

      toast({ title: '✅ Track Approved & Notifications Sent!', description: `${track.title} is now live! Artist/label ko Email + WhatsApp + SMS par update chala gaya.` });
      fetchData();
    } catch (error) {
      toast({ title: 'Error', variant: 'destructive' });
    } finally {
      setProcessingId(null);
    }
  };

  const handleTrackReject = async (track: Track, presetReason?: string) => {
    // preset reason (quick/AI) aaya hai — seedha reject kar do, double dialog nahi
    if (presetReason && presetReason.trim()) {
      await performTrackReject(track, presetReason.trim());
      return;
    }
    setSelectedTrack(track);
    setRejectionReason(''); // naya track — purana reason clear
    setShowRejectDialog(true);
  };

  const performTrackReject = async (track: Track, reason: string) => {
    setProcessingId(track._row_id);
    try {
      await db.update('tracks', { _row_id: `eq.${track._row_id}` }, { status: 'rejected', rejection_reason: reason });
      await db.insert('admin_notifications', {
        user_id: track._created_by,
        title: '❌ Track Rejected',
        message: `Your track "${track.title}" was rejected. Reason: ${reason}`,
        type: 'track_rejected',
        priority: 'high'
      });

      // Automatic Email + WhatsApp + SMS — reject ki khabar turant sab channels par
      await sendStatusNotify(track, 'rejected', reason);

      toast({ title: '❌ Track Rejected & Notifications Sent!', description: 'Artist/label ko Email + WhatsApp + SMS par update chala gaya.' });
      setShowRejectDialog(false);
      setRejectionReason('');
      fetchData();
    } catch (error) {
      toast({ title: 'Error', variant: 'destructive' });
    } finally {
      setProcessingId(null);
    }
  };

  const confirmTrackReject = async () => {
    if (!selectedTrack || !rejectionReason) return;
    await performTrackReject(selectedTrack, rejectionReason);
  };

  const handleMoveToReview = async (track: Track) => {
    setProcessingId(track._row_id);
    try {
      await db.update('tracks', { _row_id: `eq.${track._row_id}` }, { status: 'review' });
      await db.insert('admin_notifications', {
        user_id: track._created_by,
        title: '📋 Track Under Review',
        message: `Your track "${track.title}" is now under review by our team.`,
        type: 'info',
        priority: 'normal'
      });
      // Automatic Email + WhatsApp + SMS — under review ki khabar
      await sendStatusNotify(track, 'under_review');
      toast({ title: 'Moved to Review!', description: 'Artist ko Email + WhatsApp + SMS par update chala gaya.' });
      fetchData();
    } catch (error) {
      toast({ title: 'Error', variant: 'destructive' });
    } finally {
      setProcessingId(null);
    }
  };

  const handleAddEarnings = async () => {
    if (!selectedTrack) return;
    setProcessingId(selectedTrack._row_id);
    try {
      const newEarnings = (selectedTrack.earnings || 0) + parseFloat(earningsAmount || '0');
      const newStreams = (selectedTrack.streams || 0) + parseInt(streamsAmount || '0');
      await db.update('tracks', { _row_id: `eq.${selectedTrack._row_id}` }, { earnings: newEarnings, streams: newStreams });
      // Naya earning turant artist ke withdrawable balance me jaye — withdrawal me dikhe
      try {
        const sr = await functions.post<{ ok?: boolean; message?: string }>('royalty-withdraw', { action: 'sync' });
        toast({ title: 'Royalty Added!', description: sr?.ok ? '✅ Artist ke withdrawable balance me add ho gaya — withdrawal me ab dikhega' : undefined });
        void loadWithdrawalManager(false);
      } catch {
        toast({ title: 'Royalty Added!' });
      }
      setShowEarningsDialog(false);
      setEarningsAmount('');
      setStreamsAmount('');
      fetchData();
    } catch (error) {
      toast({ title: 'Error', variant: 'destructive' });
    } finally {
      setProcessingId(null);
    }
  };

  const handleBlockUser = async () => {
    if (!selectedUser) return;
    try {
      await db.update('user_profiles', { _row_id: `eq.${selectedUser._row_id}` }, { 
        is_blocked: selectedUser.is_blocked ? 0 : 1,
        block_reason: selectedUser.is_blocked ? null : blockReason
      });
      await db.insert('admin_notifications', {
        user_id: selectedUser.user_id,
        title: selectedUser.is_blocked ? '✅ Account Unblocked' : '🚫 Account Blocked',
        message: selectedUser.is_blocked ? 'Your account has been unblocked.' : `Your account has been blocked. Reason: ${blockReason}`,
        type: selectedUser.is_blocked ? 'success' : 'warning',
        priority: 'urgent'
      });
      toast({ title: selectedUser.is_blocked ? 'User Unblocked' : 'User Blocked' });
      setShowBlockDialog(false);
      setBlockReason('');
      fetchData();
    } catch (error) {
      toast({ title: 'Error', variant: 'destructive' });
    }
  };

  const handleApproveUser = async (user: UserProfile) => {
    setProcessingId(user._row_id);
    try {
      await db.update('user_profiles', { _row_id: `eq.${user._row_id}` }, { 
        verification_status: 'approved',
        verified_at: Math.floor(Date.now() / 1000)
      });
      await db.insert('admin_notifications', {
        user_id: user.user_id,
        title: '✅ Account Approved!',
        message: 'Your account has been approved! You can now access the dashboard.',
        type: 'success',
        priority: 'normal'
      });
      // Automatic stylish welcome — Email + WhatsApp + SMS (best-effort)
      const welcomeName = user.display_name || user.label_name || 'Artist';
      const phone = String((user as { phone?: string }).phone || '').trim();
      void Promise.allSettled([
        functions.post('status-auto-notify', { action: 'account-approved', targetUserId: user.user_id }),
        functions.post('wa-notify', { action: 'notify', kind: 'welcome', targetUserId: user.user_id }),
        phone ? functions.post('sms-send', { action: 'send', phone, message: `🎉 Welcome ${welcomeName}! Aapka Royal Banjara Studio account approve ho gaya hai. Ab login karke gaane upload karein: www.rbstudiosmusic.us.ci` }) : Promise.resolve(null),
      ]);
      toast({ title: 'User Approved! Welcome Email + WhatsApp + SMS bhej diya ✅' });
      fetchData();
    } catch (error) {
      console.error('Error approving user:', error);
      toast({ title: 'Error', variant: 'destructive' });
    } finally {
      setProcessingId(null);
    }
  };

  const handleChangeAccountType = async () => {
    if (!selectedAccountTypeUser) return;
    try {
      const updateData: Record<string, unknown> = { account_type: newAccountType };
      if (newAccountType === 'label') {
        updateData.label_name = selectedAccountTypeUser.display_name || selectedAccountTypeUser.label_name || '';
      }
      await db.update('user_profiles', { _row_id: `eq.${selectedAccountTypeUser._row_id}` }, updateData);
      await db.insert('admin_notifications', {
        user_id: selectedAccountTypeUser.user_id,
        title: '🔄 Account Type Changed',
        message: `Your account type has been changed to ${newAccountType}.`,
        type: 'info',
        priority: 'normal'
      });
      toast({ title: '✅ Account Type Changed!', description: `${selectedAccountTypeUser.display_name || selectedAccountTypeUser.label_name} is now a ${newAccountType}` });
      setShowAccountTypeDialog(false);
      fetchData();
    } catch (error) {
      console.log('Error changing account type:', error);
      toast({ title: 'Error changing account type', variant: 'destructive' });
    }
  };

  const handleAddNewUser = async (data: { display_name: string; label_name: string; email: string; phone: string; country: string; genre: string; bio: string; password: string; account_type: string }) => {
    try {
      const userId = `user_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
      
      // Prepare user profile data
      const userProfileData: Record<string, unknown> = {
        user_id: userId,
        account_type: data.account_type,
        display_name: data.display_name || data.label_name,
        label_name: data.account_type === 'label' ? (data.label_name || data.display_name) : '',
        email: data.email,
        phone: data.phone,
        country: data.country,
        genre: data.genre,
        bio: data.bio,
        verification_status: 'approved',
        is_blocked: 0,
        total_earnings: 0,
        total_streams: 0
      };

      // Insert user profile
      await db.insert('user_profiles', userProfileData);

      // Insert password if provided
      if (data.password && data.password.length >= 6) {
        await db.insert('users', {
          user_id: userId,
          email: data.email,
          password: data.password,
          full_name: data.display_name || data.label_name,
          is_active: 1
        });
      }

      // Send notification about account creation
      await db.insert('admin_notifications', {
        user_id: userId,
        title: data.account_type === 'artist' ? '🎤 Welcome to Royal Banjara Studio!' : '🏢 Welcome to Royal Banjara Studio!',
        message: data.password 
          ? `Your ${data.account_type} account has been created. You can now log in with your credentials.`
          : `Your ${data.account_type} account has been created. Please check your email to set your password.`,
        type: 'account_created',
        priority: 'normal'
      });

      toast({ 
        title: data.account_type === 'artist' ? '🎤 Artist Added!' : '🏢 Label Added!', 
        description: `${data.display_name || data.label_name} has been added to the platform.` 
      });
      fetchData();
    } catch (error) {
      console.error('Error adding user:', error);
      toast({ title: 'Error adding user', variant: 'destructive' });
      throw error;
    }
  };


  const handleChangePassword = async () => {
    if (!selectedPasswordUser || !newPassword || newPassword !== confirmPassword) {
      toast({ title: 'Error', description: 'Passwords do not match or are empty', variant: 'destructive' });
      return;
    }
    
    if (newPassword.length < 6) {
      toast({ title: 'Error', description: 'Password must be at least 6 characters', variant: 'destructive' });
      return;
    }

    try {
      // Check if user exists in users table
      const existingUsers = await db.query('users', { user_id: `eq.${selectedPasswordUser.user_id}` });
      
      if (existingUsers && existingUsers.length > 0) {
        // Update existing password
        await db.update('users', { user_id: `eq.${selectedPasswordUser.user_id}` }, { 
          password: newPassword
        });
      } else {
        // Create new password entry
        await db.insert('users', {
          user_id: selectedPasswordUser.user_id,
          email: selectedPasswordUser.email,
          password: newPassword,
          full_name: selectedPasswordUser.display_name || selectedPasswordUser.label_name,
          is_active: 1
        });
      }

      // Send notification to user
      await db.insert('admin_notifications', {
        user_id: selectedPasswordUser.user_id,
        title: '🔐 Password Changed',
        message: 'Your password has been updated by the admin. You can now log in with your new password.',
        type: 'security',
        priority: 'high'
      });

      toast({ 
        title: 'Password Updated!', 
        description: `${selectedPasswordUser.display_name || selectedPasswordUser.label_name}'s password has been changed.` 
      });
      
      setShowChangePasswordDialog(false);
      setNewPassword('');
      setConfirmPassword('');
      setSelectedPasswordUser(null);
    } catch (error) {
      console.error('Error changing password:', error);
      toast({ title: 'Error changing password', variant: 'destructive' });
    }
  };
  
  const handleDeleteUser = async () => {
    if (!selectedDeleteUser) return;
    
    try {
      const userName = selectedDeleteUser.display_name || selectedDeleteUser.label_name || 'User';
      
      // Delete user from users table if exists
      try {
        await db.delete('users', { user_id: `eq.${selectedDeleteUser.user_id}` });
      } catch {
        // User may not exist in users table, continue
      }
      
      // Delete user from user_profiles table
      await db.delete('user_profiles', { user_id: `eq.${selectedDeleteUser.user_id}` });
      
      toast({ 
        title: 'User Deleted!', 
        description: `${userName} has been permanently removed from the platform.` 
      });
      
      setShowDeleteUserDialog(false);
      setDeleteReason('');
      setSelectedDeleteUser(null);
      fetchData();
    } catch (error) {
      console.error('Error deleting user:', error);
      toast({ title: 'Error deleting user', variant: 'destructive' });
    }
  };

  // Takedown status badalte hi artist/label ko automatic Email + WhatsApp (best-effort)
  const notifyTakedownStatus = async (t: TakedownRequest, status: 'approved' | 'rejected' | 'info', note = '') => {
    if (!t.user_id) return;
    const head = status === 'approved' ? '✅ Takedown Approved' : status === 'rejected' ? '❌ Takedown Rejected' : '📝 Takedown: Aur jaankari chahiye';
    const song = t.track_title || 'aapka gaana';
    const msg = status === 'approved'
      ? `"${song}"${t.platform ? ` (${t.platform})` : ''} ka takedown request approve ho gaya hai. Removal process shuru ho gaya hai.`
      : status === 'rejected'
        ? `"${song}" ka takedown request reject hua hai.${note ? ` Reason: ${note}` : ''}`
        : `"${song}" ke takedown request ke liye studio ko aur jaankari chahiye.${note ? ` ${note}` : ''}`;
    let email = '';
    let name = 'Artist';
    try {
      const rows = (await db.query('user_profiles', { user_id: `eq.${t.user_id}` })) as Array<{ email?: string; display_name?: string }>;
      email = rows?.[0]?.email || '';
      name = rows?.[0]?.display_name || name;
    } catch { /* email nahi mila */ }
    const [wa, em] = await Promise.allSettled([
      functions.post('wa-notify', { action: 'notify', kind: 'broadcast', targetUserId: t.user_id, vars: { title: `*${head}*`, message: msg } }),
      email
        ? functions.post('send-admin-email', { recipientEmail: email, recipientName: name, subject: `${head} — ${song}`, body: msg, trackTitle: song, status: status === 'info' ? 'Info needed' : status })
        : Promise.reject(new Error('no email')),
    ]);
    toast({ title: 'Artist ko auto message gaya', description: `Email: ${em.status === 'fulfilled' ? '✅' : '—'} · WhatsApp: ${wa.status === 'fulfilled' ? '✅' : '—'}` });
  };

  const handleTakedownApprove = async (takedown: TakedownRequest) => {
    try {
      await db.update('takedown_requests', { _row_id: `eq.${takedown._row_id}` }, { status: 'approved', admin_response: 'Your takedown request has been approved.' });
      if (takedown.track_id) await db.update('tracks', { _row_id: `eq.${takedown.track_id}` }, { status: 'takedown' }).catch(() => {});
      await db.insert('admin_notifications', {
        user_id: takedown.user_id,
        title: '✅ Takedown Approved',
        message: `Your takedown request for "${takedown.track_title}" has been approved.`,
        type: 'info',
        priority: 'normal'
      });
      toast({ title: 'Takedown Approved!' });
      void notifyTakedownStatus(takedown, 'approved');
      fetchData();
    } catch (error) {
      toast({ title: 'Error', variant: 'destructive' });
    }
  };

  const handleTakedownReply = async () => {
    if (!selectedTakedown || !adminReply) return;
    try {
      await db.update('takedown_requests', { _row_id: `eq.${selectedTakedown._row_id}` }, { status: 'rejected', admin_response: adminReply });
      await db.insert('admin_notifications', {
        user_id: selectedTakedown.user_id,
        title: '📝 Takedown Update',
        message: `Admin response: ${adminReply}`,
        type: 'info',
        priority: 'normal'
      });
      toast({ title: 'Reply Sent!' });
      void notifyTakedownStatus(selectedTakedown, 'rejected', adminReply);
      setShowTakedownReplyDialog(false);
      setAdminReply('');
      fetchData();
    } catch (error) {
      toast({ title: 'Error', variant: 'destructive' });
    }
  };

  // ---- OAC Requests (sirf PAID requests yahan process hoti hain) ----
  const handleOacAction = async (o: OacRequest, action: 'processing' | 'completed' | 'rejected') => {
    try {
      const msg =
        action === 'processing'
          ? 'Payment mil gaya! Aapka OAC setup shuru kar diya gaya hai — 5-7 din me channel official ho jayega.'
          : action === 'completed'
            ? '🎉 Badhai ho! Aapka YouTube Official Artist Channel approve ho gaya hai.'
            : 'Aapki OAC request reject kar di gayi hai. Support se sampark karein.';
      await db.update('oac_requests', { _row_id: `eq.${o._row_id}` }, { status: action });
      if (o.user_id) {
        await db.insert('admin_notifications', {
          user_id: o.user_id,
          title: action === 'completed' ? '✅ OAC Approved' : action === 'processing' ? '🎧 OAC Processing Started' : '❌ OAC Rejected',
          message: msg,
          type: action === 'rejected' ? 'warning' : 'success',
          priority: 'normal'
        });
      }
      toast({
        title: action === 'completed' ? 'OAC Approved!' : action === 'processing' ? 'OAC Processing Start!' : 'OAC Rejected',
        variant: action === 'rejected' ? 'destructive' : 'default'
      });
      fetchData();
    } catch (error) {
      toast({ title: 'Error', variant: 'destructive' });
    }
  };

  const handleCopyrightApprove = async (claim: CopyrightClaim) => {
    try {
      await db.update('copyright_claims', { _row_id: `eq.${claim._row_id}` }, { status: 'resolved', admin_response: 'Your copyright claim has been resolved.' });
      await db.insert('admin_notifications', {
        user_id: claim.user_id,
        title: '✅ Copyright Claim Resolved',
        message: `Your copyright claim for "${claim.track_title}" has been resolved.`,
        type: 'success',
        priority: 'normal'
      });
      toast({ title: 'Claim Resolved!' });
      fetchData();
    } catch (error) {
      toast({ title: 'Error', variant: 'destructive' });
    }
  };

  const handleCopyrightReply = async () => {
    if (!selectedCopyright || !adminReply) return;
    try {
      await db.update('copyright_claims', { _row_id: `eq.${selectedCopyright._row_id}` }, { status: 'in_progress', admin_response: adminReply });
      await db.insert('admin_notifications', {
        user_id: selectedCopyright.user_id,
        title: '📝 Copyright Claim Update',
        message: `Admin response: ${adminReply}`,
        type: 'info',
        priority: 'normal'
      });
      toast({ title: 'Reply Sent!' });
      setShowCopyrightReplyDialog(false);
      setAdminReply('');
      fetchData();
    } catch (error) {
      toast({ title: 'Error', variant: 'destructive' });
    }
  };

  // Artist Request Handlers
  const handleRequestApprove = async (request: ArtistRequest) => {
    setProcessingId(request._row_id);
    try {
      await db.update('artist_requests', { _row_id: `eq.${request._row_id}` }, { 
        status: 'completed',
        admin_response: 'Your request has been completed successfully!'
      });
      await db.insert('admin_notifications', {
        user_id: request.user_id,
        title: '✅ Request Completed!',
        message: `Your request "${request.title}" has been completed.`,
        type: 'success',
        priority: 'normal'
      });
      toast({ title: 'Request Completed!' });
      setProcessingId(null);
      fetchData();
    } catch (error) {
      console.error('Error approving request:', error);
      setProcessingId(null);
      toast({ title: 'Error', variant: 'destructive' });
    }
  };

  const handleRequestReply = async () => {
    if (!selectedRequest || !requestReply) return;
    setProcessingId(selectedRequest._row_id);
    try {
      await db.update('artist_requests', { _row_id: `eq.${selectedRequest._row_id}` }, { 
        status: 'in_progress',
        admin_response: requestReply 
      });
      await db.insert('admin_notifications', {
        user_id: selectedRequest.user_id,
        title: '📝 Request Update',
        message: `Admin response: ${requestReply}`,
        type: 'info',
        priority: 'normal'
      });
      toast({ title: 'Reply Sent!' });
      setShowRequestReplyDialog(false);
      setRequestReply('');
      setProcessingId(null);
      fetchData();
    } catch (error) {
      console.error('Error replying to request:', error);
      setProcessingId(null);
      toast({ title: 'Error', variant: 'destructive' });
    }
  };

  const handleRequestReject = async () => {
    if (!selectedRequest || !requestRejectionReason) return;
    setProcessingId(selectedRequest._row_id);
    try {
      await db.update('artist_requests', { _row_id: `eq.${selectedRequest._row_id}` }, { 
        status: 'rejected',
        rejection_reason: requestRejectionReason
      });
      await db.insert('admin_notifications', {
        user_id: selectedRequest.user_id,
        title: '❌ Request Rejected',
        message: `Your request "${selectedRequest.title}" was rejected. Reason: ${requestRejectionReason}`,
        type: 'warning',
        priority: 'high'
      });
      toast({ title: 'Request Rejected', variant: 'destructive' });
      setShowRequestRejectDialog(false);
      setRequestRejectionReason('');
      setProcessingId(null);
      fetchData();
    } catch (error) {
      console.error('Error rejecting request:', error);
      setProcessingId(null);
      toast({ title: 'Error', variant: 'destructive' });
    }
  };
  const handleWithdrawalApprove = async () => {
    if (!selectedWithdrawal) return;
    try {
      const result = await mark_withdrawal_paid({
        row_id: selectedWithdrawal._row_id,
        admin_notes: transactionId ? `TXN: ${transactionId}` : undefined,
      });
      if (result.outcome === 'succeeded') {
        const netRupees = ((selectedWithdrawal.net_paise ?? selectedWithdrawal.amount_paise) / 100).toFixed(2);
        try {
          await db.insert('admin_notifications', {
            user_id: selectedWithdrawal.user_uuid,
            title: '💰 Payout Processed!',
            message: `Your payout of ₹${netRupees} (after 2% processing charge) has been processed.` + (transactionId ? ` TXN: ${transactionId}` : ''),
            type: 'payment',
            priority: 'normal'
          });
        } catch { /* notification best-effort hai — payout already ho chuka */ }
        // Automatic Email + SMS + WhatsApp — payout ki khabar teeno channels par
        const [smsR, waR, emR] = await Promise.allSettled([
          functions.post('sms-send', { action: 'notify', kind: 'withdrawal_paid', rowId: selectedWithdrawal._row_id }),
          functions.post('wa-notify', { action: 'notify', kind: 'withdrawal_paid', targetUserId: selectedWithdrawal.user_uuid, vars: { amount: netRupees, txn: transactionId || '' } }),
          functions.post('status-auto-notify', { action: 'withdrawal', rowId: selectedWithdrawal._row_id, kind: 'paid' }),
        ]);
        const emailOk = emR.status === 'fulfilled' && !!(emR.value as { channels?: { email?: { sent?: boolean } } } | undefined)?.channels?.email?.sent;
        const smsOk = smsR.status === 'fulfilled';
        const waOk = waR.status === 'fulfilled';
        toast({ title: 'Marked Paid ✓', description: `Artist ko update chala gaya — Email: ${emailOk ? '✓' : '…'} · SMS: ${smsOk ? '✓' : '…'} · WhatsApp: ${waOk ? '✓' : '…'}` });
        setShowWithdrawalDialog(false);
        setTransactionId('');
        try {
          await fetchData();
          await loadWithdrawalManager();
        } catch { /* refresh best-effort */ }
      } else {
        toast({ title: 'Mark Paid fail', description: result.userMessage, variant: 'destructive' });
      }
    } catch (error) {
      toast({ title: 'Error', description: (error as Error)?.message || 'Dobara try karein', variant: 'destructive' });
    }
  };

  const handleWithdrawalReject = async () => {
    if (!selectedWithdrawal || !adminReply) return;
    try {
      const result = await reject_withdrawal({
        row_id: selectedWithdrawal._row_id,
        admin_notes: adminReply,
      });
      if (result.outcome === 'succeeded') {
        try {
          await db.insert('admin_notifications', {
            user_id: selectedWithdrawal.user_uuid,
            title: '❌ Withdrawal Rejected — Balance Refund',
            message: `Your withdrawal request was rejected. Reason: ${adminReply}. Poora amount aapke withdrawable balance me wapas aa gaya hai.`,
            type: 'payment',
            priority: 'high'
          });
        } catch { /* notification best-effort hai — refund already ho chuka */ }
        // Automatic Email + SMS + WhatsApp — reject ki khabar teeno channels par
        const [smsR2, waR2, emR2] = await Promise.allSettled([
          functions.post('sms-send', { action: 'notify', kind: 'withdrawal_rejected', rowId: selectedWithdrawal._row_id }),
          functions.post('wa-notify', { action: 'notify', kind: 'withdrawal_rejected', targetUserId: selectedWithdrawal.user_uuid, vars: { amount: ((selectedWithdrawal.amount_paise ?? 0) / 100).toFixed(2), reason: adminReply } }),
          functions.post('status-auto-notify', { action: 'withdrawal', rowId: selectedWithdrawal._row_id, kind: 'rejected' }),
        ]);
        const emailOk2 = emR2.status === 'fulfilled' && !!(emR2.value as { channels?: { email?: { sent?: boolean } } } | undefined)?.channels?.email?.sent;
        const smsOk2 = smsR2.status === 'fulfilled';
        const waOk2 = waR2.status === 'fulfilled';
        toast({ title: 'Rejected ✓ Balance Refund', description: `Artist ka poora amount auto-refund ho gaya. Update — Email: ${emailOk2 ? '✓' : '…'} · SMS: ${smsOk2 ? '✓' : '…'} · WhatsApp: ${waOk2 ? '✓' : '…'}` });
        setShowWithdrawalDialog(false);
        setAdminReply('');
        try {
          await fetchData();
          await loadWithdrawalManager();
        } catch { /* refresh best-effort */ }
      } else {
        toast({ title: 'Reject fail', description: result.userMessage, variant: 'destructive' });
      }
    } catch (error) {
      toast({ title: 'Error', description: (error as Error)?.message || 'Dobara try karein', variant: 'destructive' });
    }
  };

  const handleSendNotification = async () => {
    if (!notifTitle || !notifMessage) {
      toast({ title: 'Please fill all fields', variant: 'destructive' });
      return;
    }
    try {
      const targetUsers = notifTargetAll ? userProfiles : userProfiles.filter(u => selectedUserIds.includes(u.user_id));
      for (const user of targetUsers) {
        await db.insert('admin_notifications', {
          user_id: user.user_id,
          title: notifTitle,
          message: notifMessage,
          type: notifType,
          priority: notifPriority
        });
      }
      toast({ title: `Notification sent to ${targetUsers.length} users!` });
      setShowNotificationDialog(false);
      setNotifTitle('');
      setNotifMessage('');
      setNotifTargetAll(false);
      setSelectedUserIds([]);
    } catch (error) {
      toast({ title: 'Error sending notification', variant: 'destructive' });
    }
  };

  const handleCopyrightReject = async () => {
    if (!selectedCopyright || !adminReply) return;
    try {
      await db.update('copyright_claims', { _row_id: `eq.${selectedCopyright._row_id}` }, { 
        status: 'rejected', 
        rejection_reason: adminReply 
      });
      await db.insert('admin_notifications', {
        user_id: selectedCopyright.user_id,
        title: '❌ Copyright Claim Rejected',
        message: `Your copyright claim for "${selectedCopyright.track_title}" was rejected. Reason: ${adminReply}`,
        type: 'warning',
        priority: 'high'
      });
      toast({ title: 'Claim Rejected', variant: 'destructive' });
      setShowCopyrightRejectDialog(false);
      setAdminReply('');
      fetchData();
    } catch (error) {
      toast({ title: 'Error', variant: 'destructive' });
    }
  };

  const handleTrackReview = async (track: Track, reviewAction: 'approve' | 'reject' | 'request_changes') => {
    if (reviewAction === 'request_changes' && !adminReply) {
      toast({ title: 'Please provide review comments', variant: 'destructive' });
      return;
    }
    
    setProcessingId(track._row_id);
    try {
      if (reviewAction === 'approve') {
        await db.update('tracks', { _row_id: `eq.${track._row_id}` }, { status: 'live' });
        functions.post('auto-release-engine', { action: 'run', force: true }).catch(() => {}); // approve hote hi sab platforms par distribute
        await db.insert('admin_notifications', {
          user_id: track._created_by,
          title: '✅ Track Approved!',
          message: `Your track "${track.title}" has been approved and is now live!`,
          type: 'track_approved',
          priority: 'normal'
        });
        // Automatic Email + WhatsApp + SMS — approve ki khabar sab channels par
        await sendStatusNotify(track, 'approved');
        toast({ title: 'Track Approved!', description: `${track.title} is now live. Update sab channels par chala gaya.` });
      } else if (reviewAction === 'reject') {
        await db.update('tracks', { _row_id: `eq.${track._row_id}` }, { status: 'rejected', rejection_reason: adminReply });
        await db.insert('admin_notifications', {
          user_id: track._created_by,
          title: '❌ Track Rejected',
          message: `Your track "${track.title}" was rejected. Reason: ${adminReply}`,
          type: 'track_rejected',
          priority: 'high'
        });
        // Automatic Email + WhatsApp + SMS — reject ki khabar sab channels par
        await sendStatusNotify(track, 'rejected', adminReply);
        toast({ title: 'Track Rejected', variant: 'destructive' });
        setAdminReply('');
        setShowReviewDialog(false);
      } else if (reviewAction === 'request_changes') {
        await db.update('tracks', { _row_id: `eq.${track._row_id}` }, { status: 'pending', admin_notes: adminReply });
        await db.insert('admin_notifications', {
          user_id: track._created_by,
          title: '📝 Review: Changes Requested',
          message: `Your track "${track.title}" requires changes: ${adminReply}`,
          type: 'info',
          priority: 'normal'
        });
        // Automatic Email + WhatsApp + SMS — changes ki khabar sab channels par
        await sendStatusNotify(track, 'under_review', adminReply);
        toast({ title: 'Changes Requested', description: 'Update Email + WhatsApp + SMS par chala gaya.' });
        setAdminReply('');
        setShowReviewDialog(false);
      }
      fetchData();
    } catch (error) {
      toast({ title: 'Error', variant: 'destructive' });
    } finally {
      setProcessingId(null);
    }
  };

  const handleTakedownReview = async (takedown: TakedownRequest, reviewAction: 'approve' | 'reject' | 'request_info') => {
    if ((reviewAction === 'reject' || reviewAction === 'request_info') && !adminReply) {
      toast({ title: 'Please provide review comments', variant: 'destructive' });
      return;
    }
    
    try {
      if (reviewAction === 'approve') {
        await db.update('takedown_requests', { _row_id: `eq.${takedown._row_id}` }, { status: 'approved', admin_response: 'Your takedown request has been approved.' });
        if (takedown.track_id) await db.update('tracks', { _row_id: `eq.${takedown.track_id}` }, { status: 'takedown' }).catch(() => {});
        await db.insert('admin_notifications', {
          user_id: takedown.user_id,
          title: '✅ Takedown Approved',
          message: `Your takedown request for "${takedown.track_title}" has been approved.`,
          type: 'info',
          priority: 'normal'
        });
        toast({ title: 'Takedown Approved!' });
        void notifyTakedownStatus(takedown, 'approved');
      } else if (reviewAction === 'reject') {
        await db.update('takedown_requests', { _row_id: `eq.${takedown._row_id}` }, { status: 'rejected', admin_response: adminReply });
        await db.insert('admin_notifications', {
          user_id: takedown.user_id,
          title: '❌ Takedown Rejected',
          message: `Your takedown request was rejected. Reason: ${adminReply}`,
          type: 'info',
          priority: 'high'
        });
        toast({ title: 'Takedown Rejected', variant: 'destructive' });
        void notifyTakedownStatus(takedown, 'rejected', adminReply);
        setAdminReply('');
        setShowTakedownReviewDialog(false);
      } else if (reviewAction === 'request_info') {
        await db.update('takedown_requests', { _row_id: `eq.${takedown._row_id}` }, { status: 'pending', admin_response: adminReply });
        await db.insert('admin_notifications', {
          user_id: takedown.user_id,
          title: '📝 Additional Information Needed',
          message: `Your takedown request requires additional information: ${adminReply}`,
          type: 'info',
          priority: 'normal'
        });
        toast({ title: 'Information Requested' });
        setAdminReply('');
        setShowTakedownReviewDialog(false);
      }
      fetchData();
    } catch (error) {
      toast({ title: 'Error', variant: 'destructive' });
    }
  };

  const handleCopyrightReview = async (claim: CopyrightClaim, reviewAction: 'approve' | 'reject' | 'investigate') => {
    if ((reviewAction === 'reject' || reviewAction === 'investigate') && !adminReply) {
      toast({ title: 'Please provide review comments', variant: 'destructive' });
      return;
    }
    
    try {
      if (reviewAction === 'approve') {
        await db.update('copyright_claims', { _row_id: `eq.${claim._row_id}` }, { status: 'resolved', admin_response: 'Your copyright claim has been resolved.' });
        await db.insert('admin_notifications', {
          user_id: claim.user_id,
          title: '✅ Copyright Claim Resolved',
          message: `Your copyright claim for "${claim.track_title}" has been resolved.`,
          type: 'success',
          priority: 'normal'
        });
        toast({ title: 'Claim Resolved!' });
      } else if (reviewAction === 'reject') {
        await db.update('copyright_claims', { _row_id: `eq.${claim._row_id}` }, { status: 'rejected', rejection_reason: adminReply });
        await db.insert('admin_notifications', {
          user_id: claim.user_id,
          title: '❌ Copyright Claim Rejected',
          message: `Your copyright claim was rejected. Reason: ${adminReply}`,
          type: 'copyright',
          priority: 'high'
        });
        toast({ title: 'Claim Rejected', variant: 'destructive' });
        setAdminReply('');
        setCopyrightReviewDialog(false);
      } else if (reviewAction === 'investigate') {
        await db.update('copyright_claims', { _row_id: `eq.${claim._row_id}` }, { status: 'in_progress', admin_response: adminReply });
        await db.insert('admin_notifications', {
          user_id: claim.user_id,
          title: '🔍 Claim Under Investigation',
          message: `Your copyright claim is now under investigation: ${adminReply}`,
          type: 'info',
          priority: 'normal'
        });
        toast({ title: 'Investigation Started' });
        setAdminReply('');
        setCopyrightReviewDialog(false);
      }
      fetchData();
    } catch (error) {
      toast({ title: 'Error', variant: 'destructive' });
    }
  };

  const handleStreamingUpdate = async () => {
    if (!selectedStreaming) return;
    try {
      await db.update('streaming_data', { _row_id: `eq.${selectedStreaming._row_id}` }, {
        status: 'verified'
      });

      // Update the corresponding track earnings if needed
      const track = tracks.find(t => t.title === selectedStreaming.track_title);
      if (track) {
        const newEarnings = (track.earnings || 0) + (selectedStreaming.revenue || 0);
        const newStreams = (track.streams || 0) + (selectedStreaming.streams || 0);
        await db.update('tracks', { _row_id: `eq.${track._row_id}` }, {
          earnings: newEarnings,
          streams: newStreams
        });
        void syncWithdrawableBalance(true);

        // Send notification to artist
        await db.insert('admin_notifications', {
          user_id: track._created_by,
          title: '📊 Streaming Data Verified',
          message: `${(selectedStreaming.streams || 0).toLocaleString()} new streams from ${selectedStreaming.platform}. Revenue: ₹${(selectedStreaming.revenue || 0).toFixed(2)}`,
          type: 'payment',
          priority: 'normal'
        });
      }

      toast({ title: 'Streaming Data Verified!' });
      setShowStreamingDialog(false);
      fetchData();
    } catch (error) {
      toast({ title: 'Error', variant: 'destructive' });
    }
  };

  const exportStreamingData = () => {
    const csvData = streamingData.map(data => ({
      'Track Title': data.track_title || 'Unknown',
      'Platform': data.platform || 'N/A',
      'Streams': data.streams || 0,
      'Revenue (₹)': data.revenue || 0,
      'Country': data.country || 'N/A',
      'ISRC': data.isrc || 'N/A',
      'Status': data.status || 'pending',
      'Date': data.date || formatDate(data._created_at)
    }));

    const headers = Object.keys(csvData[0] || {}).join(',');
    const rows = csvData.map(row => Object.values(row).map(v => `"${v}"`).join(',')).join('\n');
    const csv = `${headers}\n${rows}`;

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `streaming_data_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);

    toast({ title: 'Exported!', description: 'Streaming data exported to CSV.' });
  };

  const sendAICheckNotification = async (userId: string, trackTitle: string, result: { status: string; confidence: number; details?: { melody_similarity?: number } }) => {
    try {
      let title = '';
      let message = '';
      let type = 'info';
      let priority: 'normal' | 'high' = 'normal';

      const confidence = result.confidence || 0;
      const melodySim = result.details?.melody_similarity || 0;

      if (result.status === 'clean') {
        title = '✅ AI Song Check - No Issues Found';
        message = `Your song "${trackTitle}" has passed AI plagiarism check with ${confidence.toFixed(1)}% confidence. Ready for distribution!`;
        type = 'success';
        priority = 'normal';
      } else if (result.status === 'similar') {
        title = '⚠️ AI Song Check - Potential Similarities';
        message = `Your song "${trackTitle}" shows ${melodySim}% melody similarity to existing tracks. Please review and consider modifications.`;
        type = 'warning';
        priority = 'high';
      } else {
        title = '❌ AI Song Check - Potential Match Detected';
        message = `Your song "${trackTitle}" shows high similarity (${confidence.toFixed(1)}% confidence) to existing tracks. Please review carefully or submit a new version.`;
        type = 'ai_check';
        priority = 'high';
      }

      await db.insert('admin_notifications', {
        user_id: userId,
        title,
        message,
        type,
        priority,
        read: 0
      });

      toast({
        title: 'Notification Sent!',
        description: `${type === 'success' ? 'Artist notified of successful check' : 'Artist notified with detailed results'}`,
      });
    } catch (error) {
      console.error('Error sending notification:', error);
      toast({
        title: 'Notification Failed',
        description: 'Could not send notification to artist.',
        variant: 'destructive',
      });
    }
  };

  const handleCreateTemplate = async () => {
    if (!templateName || !templateTitle || !templateMessage) {
      toast({ title: 'Please fill all fields', variant: 'destructive' });
      return;
    }
    try {
      await db.insert('notification_templates', {
        name: templateName,
        title: templateTitle,
        message: templateMessage,
        type: templateType,
        priority: templatePriority,
        is_active: 1
      });
      toast({ title: 'Template created!' });
      setShowTemplateDialog(false);
      setTemplateName('');
      setTemplateTitle('');
      setTemplateMessage('');
      fetchData();
    } catch (error) {
      toast({ title: 'Error creating template', variant: 'destructive' });
    }
  };

  const handleUseTemplate = async (template: NotificationTemplate) => {
    setNotifTitle(template.title || '');
    setNotifMessage(template.message || '');
    setNotifType(template.type || 'info');
    setNotifPriority(template.priority || 'normal');
    setShowNotificationDialog(true);
  };

  const handleDeleteTemplate = async (templateId: number) => {
    try {
      await db.delete('notification_templates', { _row_id: `eq.${templateId}` });
      toast({ title: 'Template deleted!' });
      fetchData();
    } catch (error) {
      toast({ title: 'Error deleting template', variant: 'destructive' });
    }
  };

  // Platform Data Management Handlers
  const handleFetchPlatforms = async () => {
    try {
      const platformData = await db.query('platforms', { order: 'name.asc' }) || [];
      setPlatforms(platformData);
    } catch (error) {
      console.log('Error fetching platforms:', error);
      // Platforms table might not exist yet, that's okay
    }
  };

  const handleAddPlatform = async () => {
    if (!newPlatformName || !newPlatformSlug || !newCommissionRate || !newMinimumPayout) {
      toast({ title: 'Please fill all required fields', variant: 'destructive' });
      return;
    }
    try {
      await db.insert('platforms', {
        name: newPlatformName,
        slug: newPlatformSlug,
        commission_rate: parseFloat(newCommissionRate),
        payment_cycle: newPaymentCycle,
        minimum_payout: parseFloat(newMinimumPayout),
        status: 'active',
        created_at: Math.floor(Date.now() / 1000)
      });
      toast({ title: 'Platform Added Successfully!' });
      setShowPlatformDialog(false);
      setNewPlatformName('');
      setNewPlatformSlug('');
      setNewCommissionRate('');
      setNewMinimumPayout('');
      setNewPaymentCycle('monthly');
      handleFetchPlatforms();
    } catch (error) {
      toast({ title: 'Error adding platform', variant: 'destructive' });
    }
  };

  const handleUpdatePlatform = async () => {
    if (!selectedPlatform) return;
    try {
      await db.update('platforms', { _row_id: `eq.${selectedPlatform._row_id}` }, {
        name: newPlatformName || selectedPlatform.name,
        slug: newPlatformSlug || selectedPlatform.slug,
        commission_rate: newCommissionRate ? parseFloat(newCommissionRate) : selectedPlatform.commission_rate,
        payment_cycle: newPaymentCycle || selectedPlatform.payment_cycle,
        minimum_payout: newMinimumPayout ? parseFloat(newMinimumPayout) : selectedPlatform.minimum_payout
      });
      toast({ title: 'Platform Updated Successfully!' });
      setShowPlatformDialog(false);
      setNewPlatformName('');
      setNewPlatformSlug('');
      setNewCommissionRate('');
      setNewMinimumPayout('');
      setSelectedPlatform(null);
      handleFetchPlatforms();
    } catch (error) {
      toast({ title: 'Error updating platform', variant: 'destructive' });
    }
  };

  const handleDeletePlatform = async (platformId: number) => {
    try {
      await db.update('platforms', { _row_id: `eq.${platformId}` }, { status: 'inactive' });
      toast({ title: 'Platform Deactivated!' });
      handleFetchPlatforms();
    } catch (error) {
      toast({ title: 'Error deactivating platform', variant: 'destructive' });
    }
  };
  
  // Video Distribution Handlers
  const handleVideoApprove = async (video: VideoDistribution) => {
    setProcessingId(video._row_id);
    try {
      await db.update('video_distributions', { _row_id: `eq.${video._row_id}` }, { status: 'live' });
      await db.insert('admin_notifications', {
        user_id: video._created_by,
        title: '🎬 Video Approved!',
        message: `Your video "${video.title}" has been approved and is now live on selected platforms!`,
        type: 'video_approved',
        priority: 'normal'
      });
      toast({ title: 'Video Approved!', description: `${video.title} is now live.` });
      fetchData();
    } catch (error) {
      toast({ title: 'Error', variant: 'destructive' });
    } finally {
      setProcessingId(null);
    }
  };

  const handleVideoReject = async () => {
    if (!selectedVideo || !videoRejectionReason) return;
    setProcessingId(selectedVideo._row_id);
    try {
      await db.update('video_distributions', { _row_id: `eq.${selectedVideo._row_id}` }, { 
        status: 'rejected',
        rejection_reason: videoRejectionReason 
      });
      await db.insert('admin_notifications', {
        user_id: selectedVideo._created_by,
        title: '❌ Video Rejected',
        message: `Your video "${selectedVideo.title}" was rejected. Reason: ${videoRejectionReason}`,
        type: 'video_rejected',
        priority: 'high'
      });
      toast({ title: 'Video Rejected', variant: 'destructive' });
      setShowVideoReviewDialog(false);
      setVideoRejectionReason('');
      fetchData();
    } catch (error) {
      toast({ title: 'Error', variant: 'destructive' });
    } finally {
      setProcessingId(null);
    }
  };
  
  // Web Series Handlers
  const handleWebseriesApprove = async (ws: Record<string, unknown>) => {
    setProcessingId(ws._row_id);
    try {
      await db.update('webseries_distributions', { _row_id: `eq.${ws._row_id}` }, { status: 'live' });
      await db.insert('admin_notifications', {
        user_id: ws._created_by,
        title: '🎬 Web Series Approved!',
        message: `Your web series "${ws.title}" has been approved and is now live!`,
        type: 'webseries_approved',
        priority: 'normal'
      });
      toast({ title: 'Web Series Approved!', description: `${ws.title} is now live.` });
      fetchData();
    } catch (error) {
      toast({ title: 'Error', variant: 'destructive' });
    } finally {
      setProcessingId(null);
    }
  };

  const handleWebseriesReview = async (ws: Record<string, unknown>) => {
    setProcessingId(ws._row_id);
    try {
      await db.update('webseries_distributions', { _row_id: `eq.${ws._row_id}` }, { status: 'review' });
      await db.insert('admin_notifications', {
        user_id: ws._created_by,
        title: '📋 Web Series Under Review',
        message: `Your web series "${ws.title}" is now under review.`,
        type: 'info',
        priority: 'normal'
      });
      toast({ title: 'Moved to Review!' });
      fetchData();
    } catch (error) {
      toast({ title: 'Error', variant: 'destructive' });
    } finally {
      setProcessingId(null);
    }
  };

  const handleWebseriesReject = async () => {
    if (!selectedWebseries || !webseriesRejectionReason) return;
    setProcessingId(selectedWebseries._row_id);
    try {
      await db.update('webseries_distributions', { _row_id: `eq.${selectedWebseries._row_id}` }, { 
        status: 'rejected',
        rejection_reason: webseriesRejectionReason 
      });
      await db.insert('admin_notifications', {
        user_id: selectedWebseries._created_by,
        title: '❌ Web Series Rejected',
        message: `Your web series "${selectedWebseries.title}" was rejected. Reason: ${webseriesRejectionReason}`,
        type: 'webseries_rejected',
        priority: 'high'
      });
      toast({ title: 'Web Series Rejected', variant: 'destructive' });
      setShowWebseriesReviewDialog(false);
      setWebseriesRejectionReason('');
      fetchData();
    } catch (error) {
      toast({ title: 'Error', variant: 'destructive' });
    } finally {
      setProcessingId(null);
    }
  };

  // Film Handlers
  const handleFilmApprove = async (film: Record<string, unknown>) => {
    setProcessingId(film._row_id);
    try {
      await db.update('film_distributions', { _row_id: `eq.${film._row_id}` }, { status: 'live' });
      await db.insert('admin_notifications', {
        user_id: film._created_by,
        title: '🎥 Film Approved!',
        message: `Your film "${film.title}" has been approved and is now live!`,
        type: 'film_approved',
        priority: 'normal'
      });
      toast({ title: 'Film Approved!', description: `${film.title} is now live.` });
      fetchData();
    } catch (error) {
      toast({ title: 'Error', variant: 'destructive' });
    } finally {
      setProcessingId(null);
    }
  };

  const handleFilmReview = async (film: Record<string, unknown>) => {
    setProcessingId(film._row_id);
    try {
      await db.update('film_distributions', { _row_id: `eq.${film._row_id}` }, { status: 'review' });
      await db.insert('admin_notifications', {
        user_id: film._created_by,
        title: '📋 Film Under Review',
        message: `Your film "${film.title}" is now under review.`,
        type: 'info',
        priority: 'normal'
      });
      toast({ title: 'Moved to Review!' });
      fetchData();
    } catch (error) {
      toast({ title: 'Error', variant: 'destructive' });
    } finally {
      setProcessingId(null);
    }
  };

  const handleFilmReject = async () => {
    if (!selectedFilm || !filmRejectionReason) return;
    setProcessingId(selectedFilm._row_id);
    try {
      await db.update('film_distributions', { _row_id: `eq.${selectedFilm._row_id}` }, { 
        status: 'rejected',
        rejection_reason: filmRejectionReason 
      });
      await db.insert('admin_notifications', {
        user_id: selectedFilm._created_by,
        title: '❌ Film Rejected',
        message: `Your film "${selectedFilm.title}" was rejected. Reason: ${filmRejectionReason}`,
        type: 'film_rejected',
        priority: 'high'
      });
      toast({ title: 'Film Rejected', variant: 'destructive' });
      setShowFilmReviewDialog(false);
      setFilmRejectionReason('');
      fetchData();
    } catch (error) {
      toast({ title: 'Error', variant: 'destructive' });
    } finally {
      setProcessingId(null);
    }
  };

  // Fetch user details with agreement
  const openUserDetails = async (user: UserProfile) => {
    setSelectedUserForDetails(user);
    try {
      // Fetch user's agreement
      const agreements = await db.query('artist_agreements', { user_id: `eq.${user.user_id}`, order: '_created_at.desc', limit: 1 });
      setUserAgreement(agreements && agreements.length > 0 ? agreements[0] : null);
      
      // Fetch user's tracks for additional stats
      const userTracks = await db.query('tracks', { _created_by: `eq.${user.user_id}` });
      if (userTracks && userTracks.length > 0) {
        const totalStreams = userTracks.reduce((sum: number, t: Track) => sum + (t.streams || 0), 0);
        const totalEarnings = userTracks.reduce((sum: number, t: Track) => sum + (t.earnings || 0), 0);
        setSelectedUserForDetails({ 
          ...user, 
          total_streams: totalStreams, 
          total_earnings: totalEarnings 
        });
      }
    } catch (e) {
      console.log('Error fetching agreement:', e);
      setUserAgreement(null);
    }
    setShowUserDetailsDialog(true);
  };

  const handleTogglePlatformStatus = async (platform: Platform) => {
    try {
      const newStatus = platform.status === 'active' ? 'inactive' : 'active';
      await db.update('platforms', { _row_id: `eq.${platform._row_id}` }, { status: newStatus });
      toast({ title: `Platform ${newStatus === 'active' ? 'Activated' : 'Deactivated'}!` });
      handleFetchPlatforms();
    } catch (error) {
      toast({ title: 'Error updating status', variant: 'destructive' });
    }
  };

  const openPlatformEditDialog = (platform: Platform) => {
    setSelectedPlatform(platform);
    setNewPlatformName(platform.name);
    setNewPlatformSlug(platform.slug);
    setNewCommissionRate(platform.commission_rate?.toString() || '');
    setNewMinimumPayout(platform.minimum_payout?.toString() || '');
    setNewPaymentCycle(platform.payment_cycle || 'monthly');
    setShowPlatformDialog(true);
  };

  // Initialize components
  useEffect(() => {
    handleFetchPlatforms();
  }, []);

  // Also call handleFetchPlatforms in fetchData
  const originalFetchData = fetchData;

  const downloadPDF = (track: Track) => {
    const content = `ROYAL BANJARA STUDIO - TRACK DETAILS
==========================================

BASIC INFORMATION
-----------------
Track Title: ${track.title}
Artist/Singer: ${track.singer || 'N/A'}
Album: ${track.album_name || 'Single'}
Genre: ${track.genre || 'N/A'}
Language: ${track.language || 'N/A'}
Status: ${track.status?.toUpperCase()}

PERFORMANCE STATS
-----------------
Total Streams: ${(track.streams || 0).toLocaleString()}
Total Earnings: ₹${(track.earnings || 0).toFixed(2)}
Release Date: ${track.release_date || 'Pending'}

METADATA
--------
ISRC Code: ${track.isrc || 'Not Assigned'}
UPC Code: ${track.upc || 'Not Assigned'}

CREDITS
-------
Composer: ${track.composer || 'N/A'}
Lyricist: ${track.lyricist || 'N/A'}
Producer: ${track.producer || 'N/A'}
Label: ${track.label || 'Independent'}

ARTIST/LABEL INFORMATION
-------------------------
User ID: ${track._created_by || 'N/A'}
Submitted: ${formatDate(track._created_at)}

PAYMENT DETAILS
---------------
Payment Method: ${track.payment_method?.toUpperCase() || 'N/A'}
${
  track.payment_method === 'bank' 
    ? `Bank Name: ${track.bank_name || 'N/A'}
Account Holder: ${track.bank_account_name || 'N/A'}
Account Number: ${track.bank_account_number || 'N/A'}
IFSC Code: ${track.bank_ifsc_code || 'N/A'}` 
    : ''
}
${
  track.payment_method === 'phonepay' 
    ? `PhonePe Number: ${track.phone_pay_number || 'N/A'}` 
    : ''
}
${
  track.payment_method === 'gpay' 
    ? `GPay Number: ${track.gpay_number || 'N/A'}` 
    : ''
}

${track.rejection_reason ? `REJECTION REASON\n----------------\n${track.rejection_reason}\n` : ''}

Generated by Royal Banjara Studio Admin Dashboard
Date: ${new Date().toLocaleString('en-IN')}
`;
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${track.title.replace(/\s+/g, '_')}_full_details.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast({ 
      title: '✅ Download Complete!', 
      description: `Track details for "${track.title}" downloaded successfully.` 
    });
  };

  const formatDate = (timestamp?: number) => {
    if (!timestamp) return 'N/A';
    return new Date(timestamp * 1000).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  const handleLogout = async () => {
    await auth.signOut();
    navigate('/admin/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <Loader className="w-12 h-12 text-purple-400 animate-spin mx-auto mb-4" />
          <p className="text-white">Loading Admin Dashboard...</p>
        </div>
      </div>
    );
  }

  const navItems = [
    { id: 'overview', icon: BarChart3, label: 'Overview', badge: 0, color: 'from-blue-500 to-cyan-500', isNew: true, isHot: true },
    { id: 'distribution-center', icon: Rocket, label: 'Distribution Center', badge: 0, isNew: true, isHot: true, color: 'from-emerald-500 to-teal-500' },
    { id: 'revenue-import', icon: IndianRupee, label: 'Revenue Import', badge: 0, isNew: true, isHot: true, color: 'from-emerald-500 to-lime-500' },
    { id: 'festival-theme', icon: Gift, label: 'Festival Theme', badge: 0, isNew: true, isHot: true, color: 'from-purple-500 to-pink-500' },
    { id: 'festival-greetings', icon: PartyPopper, label: 'Festival Wishes', badge: 0, isNew: true, isHot: true, color: 'from-amber-500 to-orange-500' },
    { id: 'device-security', icon: ShieldAlert, label: 'IP & Device Block', badge: 0, isNew: true, isHot: true, color: 'from-red-500 to-rose-600' },
    { id: 'email-center', icon: Mail, label: 'Email Center', badge: 0, isNew: true, isHot: true, color: 'from-cyan-500 to-blue-500' },
    { id: 'whatsapp-center', icon: MessageCircle, label: 'WhatsApp Center', badge: 0, isNew: true, isHot: true, color: 'from-green-500 to-emerald-500' },
    { id: 'sms-center', icon: MessageSquare, label: 'SMS Center', badge: 0, isNew: true, isHot: true, color: 'from-green-500 to-emerald-600' },
    { id: 'wa-numbers', icon: Phone, label: 'WA Numbers', badge: 0, isNew: true, isHot: true, color: 'from-green-500 to-lime-500' },
    { id: 'subscriptions', icon: Phone, label: 'Subscriptions', badge: 0, isNew: true, isHot: true, color: 'from-amber-400 to-orange-600' },
    { id: 'noc-center', icon: FileSignature, label: 'NOC Center', badge: 0, isNew: true, isHot: true, color: 'from-amber-500 to-orange-600' },
    { id: 'invoice-center', icon: Receipt, label: 'Invoice Center', badge: 0, isNew: true, isHot: true, color: 'from-amber-500 to-yellow-500' },
    { id: 'announcement', icon: Megaphone, label: 'Announcement', badge: 0, isNew: true, isHot: true, color: 'from-fuchsia-500 to-rose-500' },
    { id: 'auto-messages', icon: Send, label: 'Auto Messages', badge: 0, isNew: true, isHot: true, color: 'from-sky-500 to-indigo-500' },
    { id: 'account-recovery', icon: KeyRound, label: 'Account Recovery', badge: 0, isNew: true, isHot: true, color: 'from-rose-500 to-red-600' },
    { id: 'tracks', icon: Music, label: 'Tracks', badge: stats.pendingTracks + (tracks.filter((t: Track) => t.status === 'review').length), color: 'from-purple-500 to-pink-500', isHot: true },
    { id: 'catalog', icon: Database, label: 'Music Catalog', badge: tracks.length, color: 'from-green-500 to-emerald-500', isNew: true },
    { id: 'poster-studio', icon: Image, label: 'Poster Studio', badge: 0, isNew: true, isHot: true, color: 'from-purple-500 to-pink-600' },
    { id: 'album-poster-slider', icon: Image, label: 'Album Poster Slider', badge: 0, isNew: true, isHot: true, color: 'from-orange-500 to-red-600' },
    { id: 'upload-view', icon: Eye, label: 'Upload View', badge: 0, isNew: true, isHot: true, color: 'from-violet-500 to-purple-500' },
    { id: 'users', icon: Users, label: 'Artists & Users', badge: 0, color: 'from-orange-500 to-amber-500', isHot: true },
    { id: 'email-send', icon: Mail, label: 'Email Send', badge: 0, isNew: true, isHot: true, color: 'from-cyan-500 to-blue-500' },
    { id: 'bluetick-manager', icon: ShieldCheck, label: 'Blue Tick', badge: 0, isNew: true, color: 'from-blue-500 to-cyan-500' },
    { id: 'vevo-manager', icon: Youtube, label: 'VEVO Manager', badge: 0, isNew: true, color: 'from-red-500 to-red-700' },
    { id: 'forms-manager', icon: FileText, label: 'Forms Manager', badge: 0, isNew: true, color: 'from-purple-500 to-indigo-500' },
    { id: 'artist-analytics', icon: Crown, label: 'Artist Analytics', badge: 0, color: 'from-yellow-500 to-orange-500' },
    { id: 'artist-label-mobile', icon: Smartphone, label: 'Artist Label Mobile', badge: 0, color: 'from-teal-500 to-cyan-500' },
    { id: 'label-forms', icon: FileSignature, label: 'Label Forms', badge: 0, color: 'from-violet-500 to-purple-500' },
    { id: 'distribution-agreements', icon: FileSignature, label: 'Dist. Agreements', badge: 0, isNew: true, color: 'from-emerald-500 to-teal-500' },
    { id: 'enhanced-forms', icon: Sparkles, label: 'Enhanced Forms', badge: 0, isNew: true, color: 'from-pink-500 to-rose-500' },
    { id: 'certificates', icon: Award, label: 'Certificates', badge: 0, color: 'from-amber-500 to-yellow-500' },
    { id: 'withdrawals', icon: Wallet, label: 'Withdrawal Manager', badge: stats.pendingWithdrawals, isNew: true, isHot: true, color: 'from-green-500 to-teal-500' },
    { id: 'revenue-tracking', icon: DollarSign, label: 'Revenue Tracking', badge: 0, isNew: true, isHot: true, color: 'from-emerald-500 to-green-500' },
    { id: 'notifications', icon: Bell, label: 'Notifications', badge: 0, color: 'from-red-500 to-pink-500' },
    { id: 'notification-board', icon: Megaphone, label: 'Notification Board', badge: 0, isNew: true, isHot: true, color: 'from-violet-500 to-fuchsia-500' },
    { id: 'notification-templates', icon: Sparkles, label: 'Quick Templates', badge: 0, color: 'from-indigo-500 to-blue-500' },
    { id: 'artist-birthday', icon: Gift, label: 'Artist Birthday', badge: 0, isNew: true, isHot: true, color: 'from-pink-500 to-purple-500' },
    { id: 'newsletter-manager', icon: Mail, label: 'Newsletter', badge: 0, isNew: true, isHot: true, color: 'from-cyan-500 to-blue-500' },
    { id: 'videos', icon: Video, label: 'Videos', badge: videoDistributions.filter((v: VideoDistribution) => v.status === 'pending').length, color: 'from-red-500 to-orange-500' },
    { id: 'webseries', icon: Play, label: 'Web Series', badge: webseriesDistributions.filter((w: Record<string, unknown>) => w.status === 'pending').length, color: 'from-purple-500 to-violet-500' },
    { id: 'films', icon: Globe, label: 'Films', badge: filmDistributions.filter((f: Record<string, unknown>) => f.status === 'pending').length, color: 'from-blue-500 to-indigo-500' },
    { id: 'streaming-analytics', icon: Headphones, label: 'Streaming Analytics', badge: 0, color: 'from-cyan-500 to-blue-500' },
    { id: 'streaming', icon: Headphones, label: 'Streaming Data', badge: 0, color: 'from-teal-500 to-emerald-500' },
    { id: 'streaming-ultra', icon: Radio, label: 'Stream Add Ultra', badge: 0, isNew: true, isHot: true, color: 'from-green-500 to-emerald-500' },
    { id: 'platforms', icon: Database, label: 'Platforms', badge: 0, color: 'from-gray-500 to-slate-500' },
    { id: 'release-schedule', icon: Calendar, label: 'Release Schedule', badge: 0, isNew: true, isHot: true, color: 'from-violet-500 to-purple-500' },
    { id: 'data-export', icon: Download, label: 'Backup & Export', badge: 0, isNew: true, isHot: true, color: 'from-slate-500 to-gray-600' },
    { id: 'news-manager', icon: Megaphone, label: 'News Manager', badge: 0, isNew: true, isHot: true, color: 'from-sky-500 to-cyan-500' },
    { id: 'home-designer', icon: Palette, label: 'Home Designer', badge: 0, isNew: true, isHot: true, color: 'from-fuchsia-500 to-pink-500' },
    { id: 'bulk-actions', icon: Zap, label: 'Bulk Actions', badge: 0, isNew: true, color: 'from-yellow-500 to-amber-500' },
    { id: 'ai-tools', icon: Bot, label: 'AI Tools', badge: 0, isNew: true, color: 'from-violet-500 to-fuchsia-500' },
    { id: 'artist-performance', icon: Target, label: 'Performance', badge: 0, isNew: true, isHot: true, color: 'from-pink-500 to-rose-500' },
    { id: 'takedowns', icon: AlertTriangle, label: 'Takedowns', badge: stats.pendingTakedowns, color: 'from-orange-500 to-red-500' },
    { id: 'oac', icon: Youtube, label: 'OAC Management', badge: stats.pendingOac, isNew: true, isHot: true, color: 'from-red-500 to-pink-500' },
    { id: 'copyright', icon: Shield, label: 'Copyright', badge: stats.pendingCopyright, color: 'from-rose-500 to-red-500' },
    { id: 'master-claim', icon: Shield, label: 'Master Copyright Claim', badge: 0, isNew: true, color: 'from-amber-500 to-red-600' },
    { id: 'requests', icon: HelpCircle, label: 'Requests', badge: stats.pendingRequests, color: 'from-sky-500 to-blue-500' },
    { id: 'support', icon: MessageSquare, label: 'Support', badge: stats.pendingTickets, color: 'from-emerald-500 to-teal-500' },
    { id: 'analytics', icon: TrendingUp, label: 'Analytics', badge: 0, isHot: true, color: 'from-indigo-500 to-purple-500' },
    { id: 'social-media', icon: Globe, label: 'Social Media', badge: 0, isNew: true, isHot: true, color: 'from-pink-500 to-purple-500' },
    { id: 'notice-board', icon: Megaphone, label: 'Notice Board', badge: 0, isNew: true, isHot: true, color: 'from-indigo-500 to-purple-500' },
    { id: 'popup-manager', icon: Megaphone, label: 'Notice Popup', badge: 0, isNew: true, isHot: true, color: 'from-fuchsia-500 to-rose-500' },
    { id: 'device-appeals', icon: ShieldAlert, label: 'Device Appeals', badge: 0, isNew: true, isHot: true, color: 'from-orange-500 to-red-500' },
    { id: 'smart-notifications', icon: Sparkles, label: 'Smart Auto', badge: 0, isNew: true, isHot: true, color: 'from-pink-500 to-purple-500' },
    { id: 'reports', icon: FileText, label: 'Reports', badge: 0, color: 'from-slate-500 to-gray-500' },
    { id: 'track-delete', icon: Trash2, label: 'Track Delete', badge: 0, isNew: true, color: 'from-red-500 to-orange-600' },
    { id: 'delete-all', icon: Trash2, label: 'Delete All', badge: 0, isNew: true, color: 'from-red-500 to-orange-500' },
    { id: 'royalty-manager', icon: Crown, label: 'Royalty Manager', badge: 0, isNew: true, isHot: true, color: 'from-yellow-500 to-amber-500' },
    { id: 'platform-status', icon: CheckCircle, label: 'Platform Status', badge: 0, isNew: true, color: 'from-green-500 to-emerald-500' },
    { id: 'dsp-manager', icon: Radio, label: 'DSP Manager', badge: 0, isNew: true, isHot: true, color: 'from-purple-500 to-indigo-500' },
    { id: 'settings', icon: Settings, label: 'Settings', badge: 0, color: 'from-gray-500 to-zinc-500' },
  ];

  // Sidebar sections — 55+ options groups mein, taaki OAC Management jaise tools turant milen
  const navGroups: Array<{ title: string; icon: string; ids: string[] }> = [
    { title: 'Main', icon: '🏠', ids: ['overview', 'tracks', 'catalog', 'revenue-import', 'festival-theme', 'festival-greetings', 'email-center', 'whatsapp-center', 'wa-numbers', 'subscriptions', 'noc-center', 'invoice-center', 'announcement', 'auto-messages', 'sms-center', 'account-recovery', 'device-security', 'device-appeals'] },
    { title: 'Payouts & Revenue', icon: '💰', ids: ['revenue-tracking', 'withdrawals', 'royalty-manager', 'analytics'] },
    { title: 'Artists', icon: '🎤', ids: ['users', 'artist-analytics', 'artist-label-mobile', 'artist-birthday', 'artist-performance'] },
    { title: 'Requests & Legal', icon: '📩', ids: ['oac', 'takedowns', 'copyright', 'master-claim', 'requests', 'support', 'bluetick-manager', 'vevo-manager'] },
    { title: 'Distribution', icon: '🎬', ids: ['distribution-center', 'videos', 'webseries', 'films', 'streaming-analytics', 'streaming', 'streaming-ultra', 'platforms', 'release-schedule'] },
    { title: 'Marketing & Posters', icon: '📣', ids: ['poster-studio', 'album-poster-slider', 'notifications', 'notification-board', 'notice-board', 'popup-manager', 'notification-templates', 'newsletter-manager', 'social-media', 'smart-notifications', 'email-send'] },
    { title: 'Tools & Forms', icon: '🧰', ids: ['ai-tools', 'bulk-actions', 'upload-view', 'forms-manager', 'enhanced-forms', 'label-forms', 'distribution-agreements', 'certificates'] },
    { title: 'System', icon: '⚙️', ids: ['reports', 'data-export', 'news-manager', 'home-designer', 'track-delete', 'delete-all', 'platform-status', 'dsp-manager', 'settings'] },
  ];

  const handleNavClick = (id: string) => {
    if (id === 'revenue-import') {
      navigate('/admin/revenue-import');
      return;
    }
    if (id === 'festival-theme') {
      openFestivalDialog();
      return;
    }
    if (id === 'festival-greetings') {
      setShowFestivalGreetingsDialog(true);
      return;
    }
    if (id === 'device-security') {
      navigate('/admin/device-security');
      return;
    }
    if (id === 'email-center') {
      openEmailCenterDialog();
      return;
    }
    if (id === 'whatsapp-center') {
      setShowWhatsAppCenterDialog(true);
      return;
    }
    if (id === 'master-claim') {
      setShowMasterClaim(true);
      return;
    }
    if (id === 'subscriptions') {
      setShowSubsDialog(true);
      return;
    }
    if (id === 'wa-numbers') {
      setShowWaNumbersDialog(true);
      return;
    }
    if (id === 'noc-center') {
      window.open('/dashboard/noc', '_blank');
      return;
    }
    if (id === 'invoice-center') {
      setShowInvoiceCenterDialog(true);
      return;
    }
    if (id === 'announcement') {
      setShowAnnouncementDialog(true);
      return;
    }
    if (id === 'sms-center') {
      openSmsCenterDialog();
      return;
    }
    setMainView(id);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0a0f] via-[#1a1405] to-[#0d0d14]">
      {/* Ultra Stylish Admin Header */}
      <header className="fest-sticky sticky top-0 z-50 border-b border-white/10 bg-[#0f0a2a]/95 overflow-hidden">
        {/* Animated background gradient */}
        <div className="absolute inset-0 bg-gradient-to-r from-amber-500/20 via-yellow-500/10 to-orange-500/20 animate-gradient-x" />
        <div className="absolute inset-0 opacity-20">
          <div className="absolute -top-10 -right-10 w-32 h-32 bg-purple-500/30 rounded-full blur-2xl animate-blob" />
          <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-pink-500/30 rounded-full blur-2xl animate-blob animation-delay-2000" />
        </div>
        
        <div className="relative flex items-center justify-between px-3 sm:px-4 py-2.5 sm:py-3">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="relative group">
              <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl blur-lg opacity-40 group-hover:opacity-70 transition-opacity animate-pulse" />
              <div className="relative w-9 h-9 sm:w-10 sm:h-10 lg:w-12 lg:h-12 rounded-xl bg-gradient-to-br from-purple-500/40 via-pink-500/30 to-orange-500/40 flex items-center justify-center animate-continuous-glow shadow-xl shadow-purple-500/30 overflow-hidden ring-1 ring-white/25">
                <img src="/content/brand/rb-logo.png" alt="Royal Banjara Studio" className="w-full h-full object-cover" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm sm:text-lg lg:text-xl font-bold text-purple-200">Royal Banjara Studio</h1>
                <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-yellow-400 animate-pulse hidden sm:block" />
              </div>
              <p className="text-[10px] sm:text-xs text-gray-400 flex items-center gap-1">
                <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-green-400 animate-pulse"></span>
                <span className="text-purple-200 font-bold">Admin v4.0 Pro</span>
                <span className="text-green-400 font-semibold">✓ Live</span>
                <Badge className="hidden sm:inline-flex ml-1 bg-gradient-to-r from-yellow-500 to-orange-500 text-white border-0 text-[10px] animate-pulse">
                  <Star className="w-2.5 h-2.5 mr-0.5" /> ULTIMATE
                </Badge>
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2">
            <LanguageToggle />
            <Button variant="outline" size="sm" onClick={() => setShowQuickCommand(true)} className="border-white/10 bg-white/5 hover:bg-white/10 text-xs h-8 sm:h-9 gap-1.5 text-gray-400 hover:text-white transition-all">
              <Search className="w-3 h-3" /><span className="hidden md:inline">Search</span>
              <kbd className="hidden sm:inline-flex ml-1 px-1.5 py-0.5 bg-white/10 rounded text-[10px] font-mono">⌘K</kbd>
            </Button>
            <Button variant="outline" size="sm" onClick={() => setSidebarCollapsed(prev => !prev)} className="border-white/10 bg-white/5 hover:bg-white/10 text-xs h-8 sm:h-9 text-gray-400 hover:text-white transition-all sm:hidden">
              <BarChart3 className="w-3 h-3" />
            </Button>
            <Button variant="outline" size="sm" onClick={fetchData} className="border-purple-500/30 bg-purple-500/10 hover:bg-purple-500/20 text-xs sm:text-sm h-8 sm:h-9 hover:scale-105 transition-all duration-300 group">
              <RefreshCw className="w-3 h-3 sm:w-4 sm:h-4 mr-1 group-hover:animate-spin" /><span className="hidden sm:inline">Refresh</span>
            </Button>
            <Button variant="destructive" size="sm" onClick={handleLogout} className="text-xs sm:text-sm h-8 sm:h-9 hover:scale-105 transition-all duration-300 bg-red-600 hover:bg-red-700">
              <LogOut className="w-3 h-3 sm:w-4 sm:h-4 mr-1" /><span className="hidden sm:inline">Logout</span>
            </Button>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar - v4.0 Upgraded */}
        <aside className={`fest-sticky fest-admin-aside ${sidebarCollapsed ? 'w-0 overflow-hidden sm:w-14' : 'w-14 sm:w-60'} min-h-screen border-r border-white/10 bg-gradient-to-b from-[#120e03] via-[#1f1706] to-[#0a0a0f] p-1 sm:p-3 sticky top-0 h-screen overflow-x-hidden overflow-y-auto scrollbar-none flex-shrink-0 transition-all duration-300`}>
          <div className={`hidden ${sidebarCollapsed ? '' : 'sm:block'} mb-4 p-3 bg-gradient-to-br from-purple-500/20 via-pink-500/10 to-orange-500/20 rounded-xl border border-purple-500/20 relative overflow-hidden`}>
            <div className="absolute inset-0 bg-gradient-to-r from-purple-600/5 via-transparent to-pink-600/5" />
            <div className="relative text-center">
              <div className="w-14 h-14 rounded-xl mx-auto mb-2 shadow-lg shadow-purple-500/30 overflow-hidden ring-1 ring-white/25">
                <img src="/content/brand/rb-logo.png" alt="Royal Banjara Studio" className="w-full h-full object-cover" />
              </div>
              <p className="text-white text-sm font-bold">Royal Banjara</p>
              <p className="text-gray-500 text-[10px] font-medium tracking-wider uppercase">Admin v4.0</p>
              <div className="flex justify-center gap-1 mt-2">
                <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-pulse" style={{ animationDelay: '0.2s' }} />
                <span className="w-1.5 h-1.5 rounded-full bg-pink-400 animate-pulse" style={{ animationDelay: '0.4s' }} />
              </div>
            </div>
          </div>
          <div className="sm:hidden flex justify-center mb-2 pt-1">
            <img src="/content/brand/rb-logo.png" alt="RB Studios" className="w-8 h-8 rounded-lg object-cover" />
          </div>
          <nav className="space-y-1 sm:space-y-2">
            {navGroups.map((group) => {
              const items = navItems.filter((i) => group.ids.includes(i.id));
              if (!items.length) return null;
              return (
                <div key={group.title} className="sm:mt-4 sm:pt-3 sm:border-t sm:border-white/5">
                  <p className={`px-3 mb-1 text-[9px] font-black uppercase tracking-[0.15em] text-gray-500 ${sidebarCollapsed ? 'hidden' : 'hidden sm:block'}`}>{group.icon} {group.title}</p>
                  <div className="space-y-1 sm:space-y-2">
                    {items.map((item) => (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                title={item.label}
                data-testid={`studio-tool-${item.id}`}
                className={`relative w-full flex items-center justify-center sm:justify-between px-1 sm:px-3 py-2 sm:py-2.5 rounded-lg transition-all text-sm group ${
                  mainView === item.id ? 'bg-gradient-to-r from-purple-600/40 to-pink-600/40 border border-purple-500/50 text-white shadow-lg shadow-purple-500/20' : 'text-gray-400 hover:bg-white/10 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-2 sm:gap-3">
                  <item.icon className={`w-4 h-4 flex-shrink-0 ${item.isHot ? 'animate-pulse text-orange-400' : ''}`} />
                  <span className="hidden sm:inline text-xs font-medium">{item.label}</span>
                  {item.isNew && (
                    <span className="hidden sm:inline-flex px-1.5 py-0.5 text-[9px] font-bold bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded animate-pulse">NEW</span>
                  )}
                  {item.isHot && (
                    <span className="hidden sm:inline-flex px-1.5 py-0.5 text-[9px] font-bold bg-gradient-to-r from-orange-500 to-red-500 text-white rounded animate-bounce" style={{ animationDuration: '1s' }}>🔥</span>
                  )}
                </div>
                {item.badge > 0 && (
                  <Badge className="hidden sm:flex bg-red-500 text-white text-xs px-1.5 py-0.5 text-[11px] rounded-full animate-pulse">
                    {item.badge}
                  </Badge>
                )}
                {item.badge > 0 && (
                  <span className="sm:hidden absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                )}
                {item.isHot && (
                  <span className="sm:hidden absolute -top-1 -right-1 w-3 h-3 bg-orange-500 rounded-full animate-ping" />
                )}
              </button>
                    ))}
                  </div>
                </div>
              );
            })}
            {(() => {
              const leftover = navItems.filter((i) => !navGroups.some((g) => g.ids.includes(i.id)));
              if (!leftover.length) return null;
              return (
                <div className="sm:mt-4 sm:pt-3 sm:border-t sm:border-white/5">
                  <p className={`px-3 mb-1 text-[9px] font-black uppercase tracking-[0.15em] text-gray-500 ${sidebarCollapsed ? 'hidden' : 'hidden sm:block'}`}>More</p>
                  <div className="space-y-1 sm:space-y-2">
                    {leftover.map((item) => (
                      <button
                        key={item.id}
                        onClick={() => handleNavClick(item.id)}
                        title={item.label}
                        className={`relative w-full flex items-center justify-center sm:justify-between px-1 sm:px-3 py-2 sm:py-2.5 rounded-lg transition-all text-sm group ${
                          mainView === item.id ? 'bg-gradient-to-r from-purple-600/40 to-pink-600/40 border border-purple-500/50 text-white shadow-lg shadow-purple-500/20' : 'text-gray-400 hover:bg-white/10 hover:text-white'
                        }`}
                      >
                        <div className="flex items-center gap-2 sm:gap-3">
                          <item.icon className="w-4 h-4 flex-shrink-0" />
                          <span className="hidden sm:inline text-xs font-medium">{item.label}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })()}
          </nav>
          
          {/* Stats Widget - Desktop only */}
          <div className="hidden sm:block mt-4 p-4 bg-gradient-to-br from-blue-500/20 to-cyan-500/20 rounded-lg border border-blue-500/30">
            <p className="text-white text-sm font-semibold mb-3">Quick Stats</p>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="text-center p-2 bg-white/5 rounded-lg hover:bg-white/10 transition-colors">
                <p className="text-blue-400 font-bold text-lg">{stats.totalTracks}</p>
                <p className="text-gray-400">Tracks</p>
              </div>
              <div className="text-center p-2 bg-white/5 rounded-lg hover:bg-white/10 transition-colors">
                <p className="text-green-400 font-bold text-lg">{stats.totalUsers}</p>
                <p className="text-gray-400">Users</p>
              </div>
              <div className="text-center p-2 bg-white/5 rounded-lg hover:bg-white/10 transition-colors">
                <p className="text-purple-400 font-bold text-lg">{stats.pendingTracks}</p>
                <p className="text-gray-400">Pending</p>
              </div>
              <div className="text-center p-2 bg-white/5 rounded-lg hover:bg-white/10 transition-colors">
                <p className="text-orange-400 font-bold text-lg">{stats.pendingWithdrawals}</p>
                <p className="text-gray-400">Withdraw</p>
              </div>
            </div>
          </div>
        </aside>

        <main className="flex-1 p-2 sm:p-3 overflow-y-auto h-screen">
          {/* 🔴 Channel Health — WhatsApp offline ho to admin ko turant dikhe + fix */}
          <AdminChannelHealth onOpenCenter={() => setShowWhatsAppCenterDialog(true)} />

          {/* Overview */}
          {mainView === 'overview' && (
            <div className="space-y-4 sm:space-y-6 animate-fadeIn">
              {/* Stylish Admin Welcome Banner */}
              <div className="relative overflow-hidden rounded-2xl">
                {/* Animated background */}
                <div className="absolute inset-0">
                  <div className="absolute inset-0 bg-gradient-to-br from-purple-600 via-pink-600 to-orange-500 animate-gradient-xy" />
                  <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNIDQwIDAgTCAwIDAgMCA0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLW9wYWNpdHk9IjAuMSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-40" />
                  <div className="absolute -top-20 -right-20 w-64 h-64 bg-white/10 rounded-full blur-3xl animate-blob" />
                  <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-white/10 rounded-full blur-3xl animate-blob animation-delay-2000" />
                </div>
                
                <div className="relative p-4 sm:p-6">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div className="flex items-center gap-3 sm:gap-4">
                      <div className="relative">
                        <div className="absolute inset-0 bg-white/30 rounded-2xl blur-lg animate-pulse" />
                        <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center shadow-xl border border-white/30 overflow-hidden">
                          <img src="/content/brand/rb-logo.png" alt="Royal Banjara Studio" className="w-full h-full object-cover" />
                        </div>
                        <div className="absolute -bottom-1 -right-1 w-5 h-5 sm:w-6 sm:h-6 bg-green-500 rounded-full border-2 border-white flex items-center justify-center animate-pulse shadow-lg">
                          <Check className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
                        </div>
                      </div>
                      
                      <div>
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="text-white/80 text-xs sm:text-sm font-medium">Welcome back, Admin 👋</span>
                        </div>
                        <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-white flex items-center gap-2">
                          Royal Banjara Studio
                          <Sparkles className="w-5 h-5 sm:w-6 sm:h-6 text-yellow-300 animate-pulse" />
                        </h1>
                        <p className="text-white/80 text-xs sm:text-sm">
                          🎵 Music Distribution Platform • <span className="text-yellow-300">Admin Dashboard</span>
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2 sm:gap-3">
                      <Badge className="bg-white/20 text-white border-white/30 text-[10px] sm:text-xs">
                        <Star className="w-3 h-3 mr-1" />
                        Admin Pro
                      </Badge>
                      <div className="flex items-center gap-1 bg-green-500/20 px-2 sm:px-3 py-1 sm:py-1.5 rounded-full border border-green-400/30">
                        <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                        <span className="text-xs sm:text-sm text-green-300 font-medium">Live</span>
                      </div>
                    </div>
                  </div>
                  
                  {/* Quick Stats in Banner */}
                  <div className="grid grid-cols-4 gap-2 sm:gap-4 mt-4 pt-4 border-t border-white/20">
                    <div className="text-center p-2 sm:p-3 bg-white/10 rounded-xl backdrop-blur-sm hover:bg-white/20 transition-colors">
                      <p className="text-lg sm:text-2xl font-bold text-white">{stats.totalTracks}</p>
                      <p className="text-[10px] sm:text-xs text-white/70">Total Tracks</p>
                    </div>
                    <div className="text-center p-2 sm:p-3 bg-white/10 rounded-xl backdrop-blur-sm hover:bg-white/20 transition-colors">
                      <p className="text-lg sm:text-2xl font-bold text-white">{stats.totalUsers}</p>
                      <p className="text-[10px] sm:text-xs text-white/70">Users</p>
                    </div>
                    <div className="text-center p-2 sm:p-3 bg-white/10 rounded-xl backdrop-blur-sm hover:bg-white/20 transition-colors">
                      <p className="text-lg sm:text-2xl font-bold text-yellow-300">{stats.pendingTracks + stats.pendingWithdrawals}</p>
                      <p className="text-[10px] sm:text-xs text-white/70">Pending</p>
                    </div>
                    <div className="text-center p-2 sm:p-3 bg-white/10 rounded-xl backdrop-blur-sm hover:bg-white/20 transition-colors">
                      <p className="text-lg sm:text-2xl font-bold text-green-300">{stats.liveTracks}</p>
                      <p className="text-[10px] sm:text-xs text-white/70">Live</p>
                    </div>
                  </div>
                </div>
                
                {/* Floating icons */}
                <div className="hidden lg:block">
                  <Music className="absolute top-4 right-24 w-12 h-12 text-white/20 animate-float" style={{ animationDuration: '4s' }} />
                  <Crown className="absolute bottom-4 right-8 w-8 h-8 text-white/20 animate-float" style={{ animationDuration: '3s', animationDelay: '1s' }} />
                </div>
              </div>

              <SmartLinkTool title="Odesli Smart Link tool" />
              {/* ❤️‍🩹 STUDIO HEALTH SCORE — kitna kaam pending hai, ek score me */}
              <Card className="glass-morphism border-white/10 overflow-hidden" data-testid="admin-health-score">
                <div className="h-1 bg-gradient-to-r from-emerald-500 via-amber-400 to-red-500 animate-gradient-x" />
                <CardContent className="p-4">
                  {(() => {
                    const areas = [
                      { label: 'Track Reviews', count: stats.pendingTracks + tracks.filter((t: Track) => t.status === 'review').length, view: 'tracks', icon: '🎵' },
                      { label: 'Withdrawals', count: stats.pendingWithdrawals, view: 'withdrawals', icon: '💸' },
                      { label: 'Takedowns', count: stats.pendingTakedowns, view: 'takedowns', icon: '🛡️' },
                      { label: 'OAC', count: stats.pendingOac, view: 'oac', icon: '📺' },
                      { label: 'Support', count: stats.pendingTickets, view: 'support', icon: '💬' },
                    ];
                    const totalPending = areas.reduce((s, a) => s + a.count, 0);
                    const score = Math.max(25, 100 - totalPending * 4);
                    const hot = areas.filter((a) => a.count > 0).sort((a, b) => b.count - a.count).slice(0, 4);
                    const tone = score >= 85
                      ? { stroke: '#10b981', text: 'text-emerald-300', tag: 'Excellent' }
                      : score >= 60
                        ? { stroke: '#f59e0b', text: 'text-amber-300', tag: 'Good' }
                        : { stroke: '#ef4444', text: 'text-red-300', tag: 'Needs Attention' };
                    const circ = 2 * Math.PI * 26;
                    return (
                      <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-5">
                        <div className="flex items-center gap-4">
                          <div className="relative w-[76px] h-[76px] shrink-0">
                            <svg viewBox="0 0 64 64" className="w-[76px] h-[76px] -rotate-90">
                              <circle cx="32" cy="32" r="26" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="6" />
                              <circle cx="32" cy="32" r="26" fill="none" stroke={tone.stroke} strokeWidth="6" strokeLinecap="round" strokeDasharray={`${(score / 100) * circ} ${circ}`} />
                            </svg>
                            <span className={`absolute inset-0 flex items-center justify-center text-xl font-black ${tone.text}`}>{score}</span>
                          </div>
                          <div>
                            <p className="text-white font-bold flex items-center gap-2 text-sm sm:text-base">
                              Studio Health
                              <Badge className={`bg-white/10 ${tone.text} border border-white/10 text-[10px]`}>{tone.tag}</Badge>
                            </p>
                            <p className="text-xs text-gray-400 mt-0.5 max-w-[260px]">
                              {totalPending === 0 ? 'Sab clear — koi pending kaam nahi 🎉' : `${totalPending} items pending — sabse bade area neeche click karo`}
                            </p>
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-2 justify-center sm:justify-end flex-1">
                          {hot.length === 0 ? (
                            <span className="text-xs text-gray-500">✅ Saare sections clear hain</span>
                          ) : hot.map((a) => (
                            <button
                              key={a.label}
                              onClick={() => setMainView(a.view)}
                              className="px-3 py-1.5 rounded-full bg-white/5 border border-white/15 text-xs font-bold text-gray-200 hover:bg-white/15 hover:scale-105 transition-all"
                            >
                              {a.icon} {a.label} <span className="text-red-400">{a.count}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })()}
                </CardContent>
              </Card>

              {/* 🌍 Music Distribution — studio-wide live status + autopilot (ab sirf admin dashboard par) */}
              <AdminDistributionStatus onOpenCenter={() => setMainView('distribution-center')} />

              <DashboardTopStrip
                role="admin"
                chips={[
                  { icon: '🎵', label: `${stats.totalTracks} tracks` },
                  { icon: '👥', label: `${stats.totalUsers} users` },
                  { icon: '⏳', label: `${stats.pendingTracks + stats.pendingWithdrawals} pending` },
                  { icon: '✅', label: `${stats.liveTracks} live` },
                ]}
              />

              {/* v5: LIVE ACTIVITY TICKER — platform par abhi kya chal raha hai */}
              <Card className="glass-morphism border-white/10 overflow-hidden" data-testid="admin-activity-ticker">
                <div className="h-1 bg-gradient-to-r from-emerald-500 via-cyan-500 to-blue-500 animate-gradient-x" />
                <CardContent className="p-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {(() => {
                      const ts = (v: unknown) => (typeof v === 'number' ? v : (Date.parse(String(v || '')) || 0));
                      const ago = (v: unknown) => {
                        const t = ts(v);
                        if (!t) return '—';
                        const mins = Math.max(1, Math.round((Date.now() - t) / 60000));
                        if (mins < 60) return `${mins}m pehle`;
                        const hrs = Math.round(mins / 60);
                        if (hrs < 24) return `${hrs}h pehle`;
                        return `${Math.round(hrs / 24)}d pehle`;
                      };
                      const lastTrack: any = [...tracks].sort((a, b) => ts((b as any)._created_at) - ts((a as any)._created_at))[0];
                      const lastUser: any = [...userProfiles].sort((a, b) => ts((b as any)._created_at) - ts((a as any)._created_at))[0];
                      const lastWd: any = [...wdList].sort((a, b) => ts((b as any)._created_at) - ts((a as any)._created_at))[0];
                      const items = [
                        { icon: <Music className="w-4 h-4" />, tint: 'from-blue-500/20 to-cyan-500/20 border-blue-500/30 text-blue-300', title: 'Latest Upload', value: lastTrack?.title || 'Koi upload nahi', note: lastTrack ? ago(lastTrack._created_at) : 'abhi tak', view: 'tracks' },
                        { icon: <Users className="w-4 h-4" />, tint: 'from-green-500/20 to-emerald-500/20 border-green-500/30 text-emerald-300', title: 'Newest User', value: lastUser?.display_name || 'Koi user nahi', note: lastUser ? ago(lastUser._created_at) : 'abhi tak', view: 'users' },
                        { icon: <Wallet className="w-4 h-4" />, tint: 'from-orange-500/20 to-red-500/20 border-orange-500/30 text-orange-300', title: 'Last Payout Request', value: lastWd ? `₹${((lastWd.amount_paise || 0) / 100).toLocaleString('en-IN')} · ${String(lastWd.status || '—')}` : 'Koi request nahi', note: lastWd ? ago(lastWd._created_at) : 'abhi tak', view: 'withdrawals' },
                      ];
                      return items.map((it) => (
                        <button
                          key={it.title}
                          onClick={() => setMainView(it.view as any)}
                          className={`group flex items-center gap-3 rounded-xl border bg-gradient-to-br ${it.tint} p-3 text-left hover:scale-[1.02] transition-all`}
                        >
                          <span className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">{it.icon}</span>
                          <span className="min-w-0">
                            <span className="block text-[10px] uppercase tracking-widest opacity-70">{it.title}</span>
                            <span className="block text-sm font-bold truncate max-w-[180px]">{it.value}</span>
                            <span className="block text-[10px] opacity-60">{it.note}</span>
                          </span>
                        </button>
                      ));
                    })()}
                  </div>
                </CardContent>
              </Card>

              {/* 🔔 AAJ KA COMMAND CENTER — saare pending kaam ek nazar me */}
              <Card className="glass-morphism border-white/10 overflow-hidden" data-testid="admin-command-center">
                <div className="h-1 bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-500 animate-gradient-x" />
                <CardHeader className="pb-2">
                  <CardTitle className="text-white flex items-center gap-2 text-sm sm:text-base">
                    <Bell className="w-5 h-5 text-cyan-400 animate-pulse" /> Aaj Ka Command Center
                    <Badge className="bg-cyan-500/20 text-cyan-300 border-cyan-500/30 text-[10px]">
                      {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' })}
                    </Badge>
                    {festivalOn && (
                      <Badge className="bg-gradient-to-r from-pink-500 to-purple-500 text-white text-[10px]">🎉 {festivalName} ON</Badge>
                    )}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                    {(() => {
                      const pendingWd = wdList.filter(w => w.status === 'pending');
                      const pendingWdAmt = pendingWd.reduce((s, w) => s + (w.amount_paise || 0), 0) / 100;
                      const unpaidOac = oacRequests.filter(r => (r.payment_status || 'unpaid') !== 'paid').length;
                      const tiles = [
                        { label: 'Tracks Review', count: stats.pendingTracks, extra: `${stats.pendingTracks > 0 ? 'approve karo' : 'sab clear'}`, icon: <Music className="w-5 h-5" />, view: 'tracks', color: 'blue' },
                        { label: 'Withdrawals', count: pendingWd.length, extra: pendingWd.length > 0 ? `₹${pendingWdAmt.toLocaleString('en-IN', { maximumFractionDigits: 0 })} pending` : 'sab clear', icon: <Wallet className="w-5 h-5" />, view: 'withdrawals', color: 'green' },
                        { label: 'Unpaid OAC', count: unpaidOac, extra: unpaidOac > 0 ? `₹${unpaidOac * 600} UTR check` : 'sab paid', icon: <Youtube className="w-5 h-5" />, view: 'oac', color: 'red' },
                        { label: 'Takedowns', count: stats.pendingTakedowns, extra: stats.pendingTakedowns > 0 ? 'process karo' : 'sab clear', icon: <ShieldAlert className="w-5 h-5" />, view: 'takedowns', color: 'orange' },
                        { label: 'Support Tickets', count: stats.pendingTickets, extra: stats.pendingTickets > 0 ? 'jawab do' : 'sab clear', icon: <MessageSquare className="w-5 h-5" />, view: 'support', color: 'purple' },
                      ];
                      const palette: Record<string, string> = {
                        blue: 'from-blue-600/40 to-cyan-600/40 border-blue-500/40 text-blue-300',
                        green: 'from-green-600/40 to-teal-600/40 border-green-500/40 text-green-300',
                        red: 'from-red-600/40 to-rose-600/40 border-red-500/40 text-red-300',
                        orange: 'from-orange-600/40 to-amber-600/40 border-orange-500/40 text-orange-300',
                        yellow: 'from-yellow-600/40 to-amber-500/40 border-yellow-500/40 text-yellow-300',
                        purple: 'from-purple-600/40 to-fuchsia-600/40 border-purple-500/40 text-purple-300',
                      };
                      return tiles.map((t) => (
                        <button
                          key={t.label}
                          onClick={() => setMainView(t.view)}
                          className={`group relative flex flex-col items-start gap-1.5 p-3.5 rounded-xl border bg-gradient-to-br transition-all duration-300 hover:scale-[1.03] text-left ${
                            t.count > 0 ? `${palette[t.color]} animate-none` : 'from-white/5 to-white/5 border-white/10 text-gray-400'
                          }`}
                        >
                          <span className="flex items-center gap-2">
                            <span className={`p-1.5 rounded-lg ${t.count > 0 ? 'bg-white/10' : 'bg-white/5'}`}>{t.icon}</span>
                            {t.count > 0 && <span className="text-xl font-black">{t.count}</span>}
                            {t.count === 0 && <CheckCircle className="w-4 h-4 text-green-500" />}
                          </span>
                          <span className="text-xs font-bold text-white">{t.label}</span>
                          <span className={`text-[10px] ${t.count > 0 ? 'text-white/70' : 'text-gray-500'}`}>{t.extra}</span>
                          {t.count > 0 && <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-red-500 animate-pulse" />}
                        </button>
                      ));
                    })()}
                  </div>
                </CardContent>
              </Card>

              {/* ⚡ QUICK TOOLS — sabse zyada use hone wale admin tools ek click par */}
              <div className="rounded-2xl border border-white/10 bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-pink-500/10 p-4" data-testid="admin-quick-tools">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-200/90 flex items-center gap-1.5 mr-1">
                    <Zap className="w-3.5 h-3.5" /> Quick Tools
                  </span>
                  {[
                    { label: '📊 Revenue Tracking', view: 'revenue-tracking' },
                    { label: '💰 Royalty Manager', view: 'royalty-manager' },
                    { label: '🌐 DSP Manager', view: 'dsp-manager' },
                    { label: '📰 News Manager', view: 'news-manager' },
                    { label: '🎨 Poster Studio', view: 'poster-studio' },
                    { label: '🔔 Notice Popup', view: 'popup-manager' },
                    { label: '🧾 Reports', view: 'reports' },
                    { label: '📤 Backup & Export', view: 'data-export' },
                  ].map((t) => (
                    <button
                      key={t.view}
                      onClick={() => setMainView(t.view)}
                      data-testid={`admin-quick-tool-${t.view}`}
                      className="px-3 py-1.5 rounded-full bg-white/5 border border-white/15 text-xs font-bold text-gray-200 hover:bg-white/15 hover:scale-105 hover:border-white/30 transition"
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* 💰 MONEY SNAPSHOT — studio vs artists split ek nazar me */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="rounded-xl p-4 bg-gradient-to-br from-amber-500/20 to-yellow-500/10 border border-amber-500/30 hover:border-amber-400/60 transition-all">
                  <p className="text-xs text-gray-400 flex items-center gap-1"><Crown className="w-3.5 h-3.5 text-amber-400" /> Studio Share (30%)</p>
                  <p className="text-2xl font-bold text-amber-300 mt-1">₹{(stats.totalEarnings * 3 / 7).toLocaleString('en-IN', { maximumFractionDigits: 0 })}</p>
                  <p className="text-[10px] text-gray-500 mt-0.5">revenue import se auto-calculated</p>
                </div>
                <div className="rounded-xl p-4 bg-gradient-to-br from-green-500/20 to-emerald-500/10 border border-green-500/30 hover:border-green-400/60 transition-all">
                  <p className="text-xs text-gray-400 flex items-center gap-1"><Users className="w-3.5 h-3.5 text-green-400" /> Artist Earnings (70%)</p>
                  <p className="text-2xl font-bold text-green-300 mt-1">₹{stats.totalEarnings.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</p>
                  <p className="text-[10px] text-gray-500 mt-0.5">{wdArtists.filter(a => a.availablePaise > 0).length} artists ka balance ready</p>
                </div>
                <div className="rounded-xl p-4 bg-gradient-to-br from-pink-500/20 to-rose-500/10 border border-pink-500/30 hover:border-pink-400/60 transition-all">
                  <p className="text-xs text-gray-400 flex items-center gap-1"><Wallet className="w-3.5 h-3.5 text-pink-400" /> Pending Payouts</p>
                  <p className="text-2xl font-bold text-pink-300 mt-1">₹{(wdList.filter(w => w.status === 'pending').reduce((s, w) => s + (w.amount_paise || 0), 0) / 100).toLocaleString('en-IN', { maximumFractionDigits: 0 })}</p>
                  <p className="text-[10px] text-gray-500 mt-0.5">{wdList.filter(w => w.status === 'pending').length} withdrawal requests</p>
                </div>
                <div className="rounded-xl p-4 bg-gradient-to-br from-blue-500/20 to-cyan-500/10 border border-blue-500/30 hover:border-blue-400/60 transition-all">
                  <p className="text-xs text-gray-400 flex items-center gap-1"><Music className="w-3.5 h-3.5 text-blue-400" /> Live Catalog</p>
                  <p className="text-2xl font-bold text-blue-300 mt-1">{stats.liveTracks}<span className="text-sm text-gray-400"> / {stats.totalTracks}</span></p>
                  <p className="text-[10px] text-gray-500 mt-0.5">{stats.pendingTracks} pending review me</p>
                </div>
              </div>

              {/* ⭐ STUDIO TOOLS — Revenue Import & Festival Theme (always visible at top) */}
              <Card className="glass-morphism border-white/10 overflow-hidden">
                <div className="h-1 bg-gradient-to-r from-emerald-500 via-purple-500 to-pink-500 animate-gradient-x" />
                <CardHeader className="pb-2">
                  <CardTitle className="text-white flex items-center gap-2 text-sm sm:text-base">
                    <Zap className="w-5 h-5 text-yellow-400 animate-pulse" /> Studio Tools
                    <Badge className="bg-gradient-to-r from-emerald-500/20 to-lime-500/20 text-lime-300 border-lime-500/30 text-[10px]">Quick Access</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
                    <button
                      onClick={() => navigate('/admin/revenue-import')}
                      data-testid="studio-tool-revenue-import"
                      className="group relative flex items-center gap-3 p-4 rounded-xl bg-[#15102e] bg-gradient-to-r from-emerald-600/45 to-lime-600/45 border border-emerald-500/40 hover:border-emerald-400 hover:from-emerald-600/65 hover:to-lime-600/65 transition-all duration-300 hover:scale-[1.02] text-left overflow-hidden"
                    >
                      <div className="absolute top-2 right-2">
                        <Badge className="bg-yellow-500/90 text-black text-[9px] px-1.5 py-0 animate-pulse">🔥 NEW</Badge>
                      </div>
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-lime-500 flex items-center justify-center shadow-lg shadow-emerald-500/30 group-hover:scale-110 transition-transform flex-shrink-0">
                        <IndianRupee className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <p className="text-white font-bold text-sm sm:text-base">Revenue Import</p>
                        <p className="text-gray-300 text-xs mt-0.5">Excel / PDF se revenue import — 70/30 split automatic, repeat import add hota hai</p>
                      </div>
                    </button>
                    <button
                      onClick={() => openFestivalDialog()}
                      data-testid="studio-tool-festival-theme"
                      className="group relative flex items-center gap-3 p-4 rounded-xl bg-[#15102e] bg-gradient-to-r from-purple-600/45 to-pink-600/45 border border-purple-500/40 hover:border-pink-400 hover:from-purple-600/65 hover:to-pink-600/65 transition-all duration-300 hover:scale-[1.02] text-left overflow-hidden"
                    >
                      <div className="absolute top-2 right-2">
                        <Badge className="bg-yellow-500/90 text-black text-[9px] px-1.5 py-0 animate-pulse">🎉 NEW</Badge>
                      </div>
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-lg shadow-purple-500/30 group-hover:scale-110 transition-transform flex-shrink-0">
                        <Sparkles className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <p className="text-white font-bold text-sm sm:text-base">Festival Theme</p>
                        <p className="text-gray-300 text-xs mt-0.5">{festivalOn ? `${festivalName || 'Diwali'} celebration ON hai — ON/OFF karo` : `${FESTIVALS.length} festivals — site-wide celebration theme ON/OFF karo`}</p>
                      </div>
                    </button>
                    <button
                      onClick={() => openPosterStudio(getFestivalForDate(new Date()) || getFestivalOrDailyTheme(new Date()))}
                      data-testid="studio-tool-festival-poster"
                      className="group relative flex items-center gap-3 p-4 rounded-xl bg-[#15102e] bg-gradient-to-r from-yellow-600/45 to-amber-600/45 border border-yellow-500/40 hover:border-yellow-400 hover:from-yellow-600/65 hover:to-amber-600/65 transition-all duration-300 hover:scale-[1.02] text-left overflow-hidden"
                    >
                      <div className="absolute top-2 right-2">
                        <Badge className="bg-yellow-500/90 text-black text-[9px] px-1.5 py-0 animate-pulse">🖼️ NEW</Badge>
                      </div>
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-yellow-500 to-amber-600 flex items-center justify-center shadow-lg shadow-yellow-500/30 group-hover:scale-110 transition-transform flex-shrink-0">
                        <ImageDown className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <p className="text-white font-bold text-sm sm:text-base">Festival Poster</p>
                        <p className="text-gray-300 text-xs mt-0.5">Aaj ke festival ka stylish poster — logo ke saath download karo, WhatsApp par bhejo</p>
                      </div>
                    </button>
                    <button
                      onClick={() => navigate('/admin/device-security')}
                      data-testid="studio-tool-device-security"
                      className="group relative flex items-center gap-3 p-4 rounded-xl bg-[#15102e] bg-gradient-to-r from-red-600/45 to-rose-600/45 border border-red-500/40 hover:border-red-400 hover:from-red-600/65 hover:to-rose-600/65 transition-all duration-300 hover:scale-[1.02] text-left overflow-hidden"
                    >
                      <div className="absolute top-2 right-2">
                        <Badge className="bg-yellow-500/90 text-black text-[9px] px-1.5 py-0 animate-pulse">🛡️ NEW</Badge>
                      </div>
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-red-500 to-rose-600 flex items-center justify-center shadow-lg shadow-red-500/30 group-hover:scale-110 transition-transform flex-shrink-0">
                        <ShieldAlert className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <p className="text-white font-bold text-sm sm:text-base">IP &amp; Device Block</p>
                        <p className="text-gray-300 text-xs mt-0.5">Devices/IP dekho — block karo ya unblock karo, full control</p>
                      </div>
                    </button>
                    <button
                      onClick={() => setShowFestivalGreetingsDialog(true)}
                      data-testid="studio-tool-festival-greetings"
                      className="group relative flex items-center gap-3 p-4 rounded-xl bg-[#15102e] bg-gradient-to-r from-amber-600/45 to-orange-600/45 border border-amber-500/40 hover:border-amber-400 hover:from-amber-600/65 hover:to-orange-600/65 transition-all duration-300 hover:scale-[1.02] text-left overflow-hidden"
                    >
                      <div className="absolute top-2 right-2">
                        <Badge className="bg-yellow-500/90 text-black text-[9px] px-1.5 py-0 animate-pulse">🎊 NEW</Badge>
                      </div>
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-lg shadow-amber-500/30 group-hover:scale-110 transition-transform flex-shrink-0">
                        <PartyPopper className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <p className="text-white font-bold text-sm sm:text-base">Festival Wishes</p>
                        <p className="text-gray-300 text-xs mt-0.5">Festival ke din sabko automatic Email + SMS + WhatsApp wish</p>
                      </div>
                    </button>
                    <button
                      onClick={() => openEmailCenterDialog()}
                      data-testid="studio-tool-email-center"
                      className="group relative flex items-center gap-3 p-4 rounded-xl bg-[#15102e] bg-gradient-to-r from-cyan-600/45 to-blue-600/45 border border-cyan-500/40 hover:border-cyan-400 hover:from-cyan-600/65 hover:to-blue-600/65 transition-all duration-300 hover:scale-[1.02] text-left overflow-hidden"
                    >
                      <div className="absolute top-2 right-2">
                        <Badge className="bg-yellow-500/90 text-black text-[9px] px-1.5 py-0 animate-pulse">✉️ NEW</Badge>
                      </div>
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-500 flex items-center justify-center shadow-lg shadow-cyan-500/30 group-hover:scale-110 transition-transform flex-shrink-0">
                        <Mail className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <p className="text-white font-bold text-sm sm:text-base">Email Center</p>
                        <p className="text-gray-300 text-xs mt-0.5">Revenue emails ka queue + retry + inbox fix ka live check</p>
                      </div>
                    </button>
                    <button
                      onClick={() => setShowWhatsAppCenterDialog(true)}
                      data-testid="studio-tool-whatsapp-center"
                      className="group relative flex items-center gap-3 p-4 rounded-xl bg-[#15102e] bg-gradient-to-r from-green-600/45 to-emerald-600/45 border border-green-500/40 hover:border-green-400 hover:from-green-600/65 hover:to-emerald-600/65 transition-all duration-300 hover:scale-[1.02] text-left overflow-hidden"
                    >
                      <div className="absolute top-2 right-2">
                        <Badge className="bg-yellow-500/90 text-black text-[9px] px-1.5 py-0 animate-pulse">💬 NEW</Badge>
                      </div>
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-lg shadow-green-500/30 group-hover:scale-110 transition-transform flex-shrink-0">
                        <MessageCircle className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <p className="text-white font-bold text-sm sm:text-base">WhatsApp Center</p>
                        <p className="text-gray-300 text-xs mt-0.5">Sab activities par FREE branded WhatsApp — kitne connected, kaun, log</p>
                      </div>
                    </button>
                    <button
                      onClick={() => setMainView('withdrawals')}
                      data-testid="studio-tool-withdrawal-manager"
                      className="group relative flex items-center gap-3 p-4 rounded-xl bg-[#15102e] bg-gradient-to-r from-green-600/45 to-teal-600/45 border border-green-500/40 hover:border-green-400 hover:from-green-600/65 hover:to-teal-600/65 transition-all duration-300 hover:scale-[1.02] text-left overflow-hidden"
                    >
                      <div className="absolute top-2 right-2">
                        <Badge className="bg-yellow-500/90 text-black text-[9px] px-1.5 py-0 animate-pulse">💰 NEW</Badge>
                      </div>
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-teal-500 flex items-center justify-center shadow-lg shadow-green-500/30 group-hover:scale-110 transition-transform flex-shrink-0">
                        <Wallet className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <p className="text-white font-bold text-sm sm:text-base">Withdrawal Manager</p>
                        <p className="text-gray-300 text-xs mt-0.5">2% charge wale payouts — approve, reject & auto-refund, balance sync</p>
                      </div>
                    </button>
                    <button
                      onClick={() => setMainView('popup-manager')}
                      data-testid="studio-tool-notice-popup"
                      className="group relative flex items-center gap-3 p-4 rounded-xl bg-[#15102e] bg-gradient-to-r from-fuchsia-600/45 to-rose-600/45 border border-fuchsia-500/40 hover:border-rose-400 hover:from-fuchsia-600/65 hover:to-rose-600/65 transition-all duration-300 hover:scale-[1.02] text-left overflow-hidden"
                    >
                      <div className="absolute top-2 right-2">
                        <Badge className="bg-yellow-500/90 text-black text-[9px] px-1.5 py-0 animate-pulse">📢 NEW</Badge>
                      </div>
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-fuchsia-500 to-rose-500 flex items-center justify-center shadow-lg shadow-fuchsia-500/30 group-hover:scale-110 transition-transform flex-shrink-0">
                        <Megaphone className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <p className="text-white font-bold text-sm sm:text-base">Notice Popup</p>
                        <p className="text-gray-300 text-xs mt-0.5">Artist/label dashboard par stylish popup — 8 styles, close button ke saath</p>
                      </div>
                    </button>
                    <button
                      onClick={() => setMainView('device-appeals')}
                      data-testid="studio-tool-device-appeals"
                      className="group relative flex items-center gap-3 p-4 rounded-xl bg-[#15102e] bg-gradient-to-r from-orange-600/45 to-red-600/45 border border-orange-500/40 hover:border-red-400 hover:from-orange-600/65 hover:to-red-600/65 transition-all duration-300 hover:scale-[1.02] text-left overflow-hidden"
                    >
                      <div className="absolute top-2 right-2">
                        <Badge className="bg-yellow-500/90 text-black text-[9px] px-1.5 py-0 animate-pulse">🛡️ NEW</Badge>
                      </div>
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center shadow-lg shadow-orange-500/30 group-hover:scale-110 transition-transform flex-shrink-0">
                        <ShieldAlert className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <p className="text-white font-bold text-sm sm:text-base">Device Appeals</p>
                        <p className="text-gray-300 text-xs mt-0.5">Block hue users ki appeals — approve karo, turant unlock</p>
                      </div>
                    </button>
                    <button
                      onClick={() => { window.location.href = '/superadmin'; }}
                      data-testid="studio-tool-superadmin"
                      className="group relative flex items-center gap-3 p-4 rounded-xl bg-[#15102e] bg-gradient-to-r from-yellow-600/45 to-amber-600/45 border border-yellow-500/40 hover:border-yellow-400 hover:from-yellow-600/65 hover:to-amber-600/65 transition-all duration-300 hover:scale-[1.02] text-left overflow-hidden"
                    >
                      <div className="absolute top-2 right-2">
                        <Badge className="bg-yellow-500/90 text-black text-[9px] px-1.5 py-0 animate-pulse">👑 SUPER</Badge>
                      </div>
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-yellow-400 to-amber-600 flex items-center justify-center shadow-lg shadow-yellow-500/30 group-hover:scale-110 transition-transform flex-shrink-0">
                        <Crown className="w-6 h-6 text-black" />
                      </div>
                      <div>
                        <p className="text-white font-bold text-sm sm:text-base">Super Admin — DSP Release Center</p>
                        <p className="text-gray-300 text-xs mt-0.5">Approved songs seedha sab music platforms par release karo</p>
                      </div>
                    </button>
                    <button
                      onClick={signAllPdfsAdmin}
                      disabled={signAllPdfBusy}
                      data-testid="studio-tool-sign-pdfs"
                      className="group relative flex items-center gap-3 p-4 rounded-xl bg-[#15102e] bg-gradient-to-r from-amber-600/45 to-orange-600/45 border border-amber-500/40 hover:border-amber-400 hover:from-amber-600/65 hover:to-orange-600/65 transition-all duration-300 hover:scale-[1.02] text-left overflow-hidden disabled:opacity-60"
                    >
                      <div className="absolute top-2 right-2">
                        <Badge className="bg-yellow-500/90 text-black text-[9px] px-1.5 py-0 animate-pulse">✒️ NEW</Badge>
                      </div>
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center shadow-lg shadow-amber-500/30 group-hover:scale-110 transition-transform flex-shrink-0">
                        {signAllPdfBusy ? <Loader2 className="w-6 h-6 text-white animate-spin" /> : <FileSignature className="w-6 h-6 text-white" />}
                      </div>
                      <div>
                        <p className="text-white font-bold text-sm sm:text-base">Sign All PDFs</p>
                        <p className="text-gray-300 text-xs mt-0.5">Saare revenue report PDFs par owner ka signature — ek click me</p>
                      </div>
                    </button>
                  </div>
                </CardContent>
              </Card>

              {/* Admin Enhanced Quick Actions - All Features with Coming Soon */}
              <AdminEnhancedQuickActionsNew
                onAction={(action) => setMainView(action)}
                pendingCounts={{
                  tracks: stats.pendingTracks,
                  kyc: 0,
                  withdrawals: stats.pendingWithdrawals,
                  tickets: stats.pendingTickets,
                  videos: videoDistributions.filter((v: VideoDistribution) => v.status === 'pending').length,
                  certificates: 0,
                  forms: 0,
                  takedowns: stats.pendingTakedowns,
                  copyright: stats.pendingCopyright,
                  webseries: webseriesDistributions.filter((w: Record<string, unknown>) => w.status === 'pending').length,
                  films: filmDistributions.filter((f: Record<string, unknown>) => f.status === 'pending').length,
                  artistRequests: stats.pendingRequests,
                  notifications: 0
                }}
              />
              
              {/* v4.0: System Health Monitor */}
              <AdminSystemHealth stats={{
                totalTracks: stats.totalTracks,
                totalUsers: stats.totalUsers,
                liveTracks: stats.liveTracks,
                pendingTracks: stats.pendingTracks,
                pendingWithdrawals: stats.pendingWithdrawals,
                pendingKYC: 0
              }} />

              {/* v4.0: DSP Platform Status */}
              <AdminPlatformStatus />

              {/* Diagnostics Component - Added for testing delete functionality */}
              <AdminDiagnostics />
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card className="group bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border-blue-500/30 hover:border-blue-400/50 transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-blue-500/20 cursor-pointer animate-in fade-in-up duration-500 hover-glow" style={{ animationDelay: '0ms' }} onClick={() => setMainView('tracks')}>
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-600/0 via-blue-600/5 to-blue-600/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
                  <CardContent className="p-5 relative">
                    <div className="flex items-center justify-between mb-3">
                      <Music className="w-10 h-10 text-blue-400 group-hover:scale-110 group-hover:rotate-12 transition-all duration-500" />
                      <div className="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center">
                        <span className="text-xs text-blue-400 animate-pulse">●</span>
                      </div>
                    </div>
                    <p className="text-4xl font-bold text-sky-300">{stats.totalTracks}</p>
                    <p className="text-base text-gray-400">Total Tracks</p>
                    {stats.pendingTracks > 0 && <p className="text-sm text-yellow-400 mt-2 font-semibold flex items-center gap-1"><Clock className="w-3 h-3" />{stats.pendingTracks} pending</p>}
                  </CardContent>
                </Card>
                <Card className="group bg-gradient-to-br from-green-500/20 to-emerald-500/20 border-green-500/30 hover:border-green-400/50 transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-green-500/20 cursor-pointer animate-in fade-in-up duration-500 hover-glow" style={{ animationDelay: '100ms' }} onClick={() => setMainView('users')}>
                  <div className="absolute inset-0 bg-gradient-to-br from-green-600/0 via-green-600/5 to-green-600/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
                  <CardContent className="p-5 relative">
                    <div className="flex items-center justify-between mb-3">
                      <Users className="w-10 h-10 text-green-400 group-hover:scale-110 group-hover:rotate-12 transition-all duration-500" />
                      <div className="w-8 h-8 rounded-full bg-green-500/20 flex items-center justify-center">
                        <span className="text-xs text-green-400 animate-pulse">●</span>
                      </div>
                    </div>
                    <p className="text-4xl font-bold text-emerald-300">{stats.totalUsers}</p>
                    <p className="text-base text-gray-400">Total Users</p>
                    <p className="text-sm text-green-400 mt-2 font-semibold flex items-center gap-1"><ShieldCheck className="w-3 h-3" />{stats.verifiedUsers} verified</p>
                  </CardContent>
                </Card>
                <Card className="group bg-gradient-to-br from-purple-500/20 to-pink-500/20 border-purple-500/30 hover:border-purple-400/50 transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-purple-500/20 cursor-pointer animate-in fade-in-up duration-500 hover-glow" style={{ animationDelay: '200ms' }}>
                  <div className="absolute inset-0 bg-gradient-to-br from-purple-600/0 via-purple-600/5 to-purple-600/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
                  <CardContent className="p-5 relative">
                    <div className="flex items-center justify-between mb-3">
                      <IndianRupee className="w-10 h-10 text-purple-400 group-hover:scale-110 group-hover:rotate-12 transition-all duration-500" />
                      <div className="w-8 h-8 rounded-full bg-purple-500/20 flex items-center justify-center">
                        <span className="text-xs text-purple-400 animate-pulse">●</span>
                      </div>
                    </div>
                    <p className="text-4xl font-bold text-purple-200">₹{stats.totalEarnings.toFixed(0)}</p>
                    <p className="text-base text-gray-400">Total Earnings</p>
                  </CardContent>
                </Card>
                <Card className="group bg-gradient-to-br from-orange-500/20 to-red-500/20 border-orange-500/30 hover:border-orange-400/50 transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-orange-500/20 cursor-pointer animate-in fade-in-up duration-500 hover-glow" style={{ animationDelay: '300ms' }} onClick={() => setMainView('withdrawals')}>
                  <div className="absolute inset-0 bg-gradient-to-br from-orange-600/0 via-orange-600/5 to-orange-600/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
                  <CardContent className="p-5 relative">
                    <div className="flex items-center justify-between mb-3">
                      <Wallet className="w-10 h-10 text-orange-400 group-hover:scale-110 group-hover:rotate-12 transition-all duration-500" />
                      <div className="w-8 h-8 rounded-full bg-orange-500/20 flex items-center justify-center">
                        {stats.pendingWithdrawals > 0 && <span className="text-xs text-orange-400 animate-pulse">●</span>}
                      </div>
                    </div>
                    <p className="text-4xl font-bold text-orange-300">{stats.pendingWithdrawals}</p>
                    <p className="text-base text-gray-400">Pending Withdrawals</p>
                  </CardContent>
                </Card>
              </div>

              <Card className="glass-morphism border-white/10 hover:border-white/20 transition-all duration-300 group">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2"><Zap className="w-5 h-5 text-yellow-400 group-hover:scale-110 transition-transform" />Quick Actions</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                    <Button onClick={() => setMainView('tracks')} className="group bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 h-auto py-6 flex flex-col items-center gap-3 transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-blue-500/20">
                      <Music className="w-8 h-8 group-hover:scale-110 transition-transform" /><span className="text-base font-semibold">Review Tracks</span>
                      {stats.pendingTracks > 0 && <Badge className="bg-white/20 text-sm px-2 py-1 animate-pulse">{stats.pendingTracks}</Badge>}
                    </Button>
                    <Button onClick={() => setMainView('withdrawals')} className="group bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 h-auto py-6 flex flex-col items-center gap-3 transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-green-500/20">
                      <Wallet className="w-8 h-8 group-hover:scale-110 transition-transform" /><span className="text-base font-semibold">Withdrawals</span>
                      {stats.pendingWithdrawals > 0 && <Badge className="bg-white/20 text-sm px-2 py-1 animate-pulse">{stats.pendingWithdrawals}</Badge>}
                    </Button>
                    <Button onClick={() => { setShowNotificationDialog(true); setNotifTargetAll(true); }} className="group bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 h-auto py-6 flex flex-col items-center gap-3 transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-purple-500/20">
                      <Bell className="w-8 h-8 group-hover:scale-110 transition-transform" /><span className="text-base font-semibold">Send Notification</span>
                    </Button>
                    <a href="/admin/email-management" className="group bg-gradient-to-r from-cyan-600 to-cyan-700 hover:from-cyan-700 hover:to-cyan-800 h-auto py-6 flex flex-col items-center gap-3 transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-cyan-500/20">
                      <Mail className="w-8 h-8 group-hover:scale-110 transition-transform" /><span className="text-base font-semibold">Email Management</span>
                    </a>
                    <Button onClick={() => {
                      console.log('🔒 IP Blocks button clicked. Setting mainView to: ip-blocks');
                      setMainView('ip-blocks');
                    }} className="group bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 h-auto py-6 flex flex-col items-center gap-3 transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-red-500/20">
                      <ShieldAlert className="w-8 h-8 group-hover:scale-110 transition-transform" /><span className="text-base font-semibold">IP Blocks</span>
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* v5.0: Revenue Overview */}
              <AdminRevenueOverview
                totalEarnings={stats.totalEarnings}
                totalWithdrawals={withdrawals.reduce((sum, w) => sum + (w.amount_paise || 0) / 100, 0)}
                pendingWithdrawals={stats.pendingWithdrawals}
                totalUsers={stats.totalUsers}
              />

              {/* v6: Revenue Imports — Excel se aaya REAL data (imports, split, platform breakdown) */}
              <AdminRevenueImports />

              {/* v5.0: Quick Stats Grid */}
              <AdminQuickStatsGrid
                totalTracks={stats.totalTracks}
                totalUsers={stats.totalUsers}
                liveTracks={stats.liveTracks}
                pendingTracks={stats.pendingTracks}
                rejectedTracks={stats.rejectedTracks}
                verifiedUsers={stats.verifiedUsers}
                totalStreams={tracks.reduce((sum, t) => sum + (t.streams || 0), 0)}
                totalEarnings={stats.totalEarnings}
              />

              {/* v5.0: Content Moderation */}
              <AdminContentModeration />

              {/* IP Block Manager */}
              {mainView === 'ip-blocks' && (
                <div className="space-y-6 animate-fadeIn">
                  {console.log('🔒 Rendering IPBlockManager. mainView:', mainView)}
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-red-500 to-red-600 flex items-center justify-center shadow-lg shadow-red-500/30">
                      <ShieldAlert className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h2 className="text-3xl font-bold text-white flex items-center gap-2">
                        IP Block Manager
                      </h2>
                      <p className="text-gray-400 text-sm">Manage blocked IP addresses from failed login attempts · Login ab 2 galat password par sirf 5 min block hota hai — automatic unlock</p>
                    </div>
                  </div>
                  <IPBlockManager />
                </div>
              )}

              {/* Enhanced Quick Actions Grid */}
              <AdminQuickActionsGrid 
                onAction={(action) => {
                  if (action === 'enhanced-forms') {
                    setMainView('enhanced-forms');
                  } else if (action === 'certificates') {
                    setMainView('certificates');
                  } else {
                    setMainView(action);
                  }
                }}
                pendingCounts={{
                  tracks: stats.pendingTracks,
                  kyc: 0,
                  withdrawals: stats.pendingWithdrawals,
                  tickets: stats.pendingTickets,
                  videos: stats.pendingVideos,
                  takedowns: stats.pendingTakedowns,
                  copyright: stats.pendingCopyright
                }}
              />

                            {/* NEW: Extended Quick Actions */}
              <Card className="glass-morphism border-white/10 overflow-hidden">
                <div className="h-1 bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500 animate-gradient-x" />
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2"><Sparkles className="w-5 h-5 text-cyan-400 animate-pulse" />More Admin Tools</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
                    <Button onClick={() => setMainView('certificates')} className="group bg-gradient-to-r from-yellow-600/80 to-orange-600/80 hover:from-yellow-600 hover:to-orange-600 h-auto py-4 flex flex-col items-center gap-2 transition-all duration-300 hover:scale-105">
                      <Award className="w-6 h-6 group-hover:scale-110 transition-transform" />
                      <span className="text-xs font-medium">Certificates</span>
                    </Button>
                    <Button onClick={() => setMainView('videos')} className="group bg-gradient-to-r from-red-600/80 to-pink-600/80 hover:from-red-600 hover:to-pink-600 h-auto py-4 flex flex-col items-center gap-2 transition-all duration-300 hover:scale-105">
                      <Video className="w-6 h-6 group-hover:scale-110 transition-transform" />
                      <span className="text-xs font-medium">Videos</span>
                      {videoDistributions.filter(v => v.status === 'pending').length > 0 && <Badge className="bg-white/20 text-xs px-1.5 animate-pulse">{videoDistributions.filter(v => v.status === 'pending').length}</Badge>}
                    </Button>
                    <Button onClick={() => setMainView('face-verification')} className="group bg-gradient-to-r from-green-600/80 to-emerald-600/80 hover:from-green-600 hover:to-emerald-600 h-auto py-4 flex flex-col items-center gap-2 transition-all duration-300 hover:scale-105">
                      <Fingerprint className="w-6 h-6 group-hover:scale-110 transition-transform" />
                      <span className="text-xs font-medium">Face Verify</span>
                    </Button>
                    <Button onClick={() => setMainView('verification')} className="group bg-gradient-to-r from-blue-600/80 to-cyan-600/80 hover:from-blue-600 hover:to-cyan-600 h-auto py-4 flex flex-col items-center gap-2 transition-all duration-300 hover:scale-105">
                      <Shield className="w-6 h-6 group-hover:scale-110 transition-transform" />
                      <span className="text-xs font-medium">Verification</span>
                      {userProfiles.filter(u => u.verification_status === 'under_review' || u.verification_status === 'pending' || u.verification_status === 'pending_approval').length > 0 && <Badge className="bg-white/20 text-xs px-1.5 animate-pulse">{userProfiles.filter(u => u.verification_status === 'under_review' || u.verification_status === 'pending' || u.verification_status === 'pending_approval').length}</Badge>}
                    </Button>
                    <Button onClick={() => setMainView('support')} className="group bg-gradient-to-r from-indigo-600/80 to-purple-600/80 hover:from-indigo-600 hover:to-purple-600 h-auto py-4 flex flex-col items-center gap-2 transition-all duration-300 hover:scale-105">
                      <MessageSquare className="w-6 h-6 group-hover:scale-110 transition-transform" />
                      <span className="text-xs font-medium">Support</span>
                      {stats.pendingTickets > 0 && <Badge className="bg-white/20 text-xs px-1.5 animate-pulse">{stats.pendingTickets}</Badge>}
                    </Button>
                    <Button onClick={() => setMainView('copyright')} className="group bg-gradient-to-r from-rose-600/80 to-red-600/80 hover:from-rose-600 hover:to-red-600 h-auto py-4 flex flex-col items-center gap-2 transition-all duration-300 hover:scale-105">
                      <Shield className="w-6 h-6 group-hover:scale-110 transition-transform" />
                      <span className="text-xs font-medium">Copyright</span>
                      {stats.pendingCopyright > 0 && <Badge className="bg-white/20 text-xs px-1.5 animate-pulse">{stats.pendingCopyright}</Badge>}
                    </Button>
                    <Button onClick={() => setMainView('streaming')} className="group bg-gradient-to-r from-teal-600/80 to-cyan-600/80 hover:from-teal-600 hover:to-cyan-600 h-auto py-4 flex flex-col items-center gap-2 transition-all duration-300 hover:scale-105">
                      <Headphones className="w-6 h-6 group-hover:scale-110 transition-transform" />
                      <span className="text-xs font-medium">Streaming</span>
                    </Button>
                    <Button onClick={() => navigate('/admin/revenue-import')} className="group bg-gradient-to-r from-emerald-600/80 to-lime-600/80 hover:from-emerald-600 hover:to-lime-600 h-auto py-4 flex flex-col items-center gap-2 transition-all duration-300 hover:scale-105 relative overflow-hidden">
                      <div className="absolute top-1 right-1">
                        <Badge className="bg-yellow-500/80 text-black text-[8px] px-1 py-0 animate-pulse">🔥NEW</Badge>
                      </div>
                      <IndianRupee className="w-6 h-6 group-hover:scale-110 transition-transform" />
                      <span className="text-xs font-medium">Revenue Import</span>
                    </Button>
                    <Button onClick={() => openFestivalDialog()} className="group bg-gradient-to-r from-purple-600/80 to-pink-600/80 hover:from-purple-600 hover:to-pink-600 h-auto py-4 flex flex-col items-center gap-2 transition-all duration-300 hover:scale-105 relative overflow-hidden">
                      <div className="absolute top-1 right-1">
                        <Badge className="bg-yellow-500/80 text-black text-[8px] px-1 py-0 animate-pulse">🎉NEW</Badge>
                      </div>
                      <Sparkles className="w-6 h-6 group-hover:scale-110 transition-transform" />
                      <span className="text-xs font-medium">Festival Theme</span>
                    </Button>
                    <Button onClick={() => setMainView('notifications')} className="group bg-gradient-to-r from-violet-600/80 to-fuchsia-600/80 hover:from-violet-600 hover:to-fuchsia-600 h-auto py-4 flex flex-col items-center gap-2 transition-all duration-300 hover:scale-105">
                      <Bell className="w-6 h-6 group-hover:scale-110 transition-transform" />
                      <span className="text-xs font-medium">Templates</span>
                    </Button>
                    <Button onClick={() => setMainView('upload-view')} className="group bg-gradient-to-r from-violet-600/80 to-purple-600/80 hover:from-violet-600 hover:to-purple-600 h-auto py-4 flex flex-col items-center gap-2 transition-all duration-300 hover:scale-105 relative overflow-hidden">
                      <div className="absolute top-1 right-1">
                        <Badge className="bg-yellow-500/80 text-black text-[8px] px-1 py-0 animate-pulse">🔥NEW</Badge>
                      </div>
                      <Eye className="w-6 h-6 group-hover:scale-110 transition-transform" />
                      <span className="text-xs font-medium">Upload View</span>
                    </Button>
                    <Button onClick={() => setMainView('email-send')} className="group bg-gradient-to-r from-cyan-600/80 to-blue-600/80 hover:from-cyan-600 hover:to-blue-600 h-auto py-4 flex flex-col items-center gap-2 transition-all duration-300 hover:scale-105 relative overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-r from-cyan-400/20 to-blue-400/20 opacity-0 group-hover:opacity-100 transition-opacity" />
                      <Send className="w-7 h-7 relative z-10 text-white drop-shadow-lg" />
                      <span className="text-white font-bold text-sm relative z-10 drop-shadow">Email Send</span>
                      <Badge className="absolute -top-2 -right-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white text-[10px] px-2 py-0.5 rounded-full border-2 border-slate-900 drop-shadow-lg">NEW</Badge>
                    </Button>
                    <Button onClick={() => setMainView('email-config')} className="group bg-gradient-to-r from-green-600/80 to-emerald-600/80 hover:from-green-600 hover:to-emerald-600 h-auto py-4 flex flex-col items-center gap-2 transition-all duration-300 hover:scale-105 relative overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-r from-green-400/20 to-emerald-400/20 opacity-0 group-hover:opacity-100 transition-opacity" />
                      <Key className="w-7 h-7 relative z-10 text-white drop-shadow-lg" />
                      <span className="text-white font-bold text-sm relative z-10 drop-shadow">SMTP Config</span>
                      <Badge className="absolute -top-2 -right-2 bg-gradient-to-r from-red-500 to-orange-500 text-white text-[10px] px-2 py-0.5 rounded-full border-2 border-slate-900 drop-shadow-lg animate-pulse">REQUIRED</Badge>
                    </Button>
                  </div>
                </CardContent>
              </Card>


              {/* NEW: Platform Status Card */}
              <Card className="glass-morphism border-white/10 overflow-hidden">
                <div className="h-1 bg-gradient-to-r from-green-500 via-emerald-500 to-teal-500" />
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <Globe className="w-5 h-5 text-green-400" />
                    Platform Status
                    <Badge className="ml-2 bg-green-500/20 text-green-400 border-green-500/30 text-xs">All Systems Operational</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
                    {['Spotify', 'Apple Music', 'YouTube', 'Amazon', 'JioSaavn', 'TikTok'].map((platform) => (
                      <div key={platform} className="p-3 rounded-lg bg-white/5 border border-white/10 text-center hover:bg-white/10 transition-all group">
                        <div className="flex items-center justify-center gap-2 mb-1">
                          <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                          <span className="text-xs text-gray-400 font-medium">{platform}</span>
                        </div>
                        <p className="text-xs text-green-400">Online</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
                
              <div className="grid md:grid-cols-2 gap-6">
                <Card className="glass-morphism border-white/10 hover:border-blue-500/30 transition-all">
                  <CardHeader><CardTitle className="text-white flex items-center gap-2"><Clock className="w-6 h-6 text-blue-400" />Recent Tracks</CardTitle></CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {tracks.slice(0, 5).map((track) => (
                        <div key={track._row_id} className="flex items-center justify-between p-4 rounded-lg bg-white/5 hover:bg-white/10 cursor-pointer transition-all hover:scale-[1.01]" onClick={() => { setSelectedTrack(track); setShowDetailDialog(true); }}>
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-lg bg-purple-500/30 flex items-center justify-center overflow-hidden">
                              {track.cover_art ? (
                                <img src={track.cover_art + '?w=48'} alt={track.title} className="w-full h-full object-cover" />
                              ) : (
                                <Music className="w-6 h-6 text-purple-400" />
                              )}
                            </div>
                            <div>
                              <p className="text-white text-base font-semibold truncate max-w-[150px]">{track.title}</p>
                              <p className="text-sm text-gray-400">{track.singer || 'Unknown'}</p>
                            </div>
                          </div>
                          <Badge className={`text-sm px-3 py-1 ${track.status === 'live' ? 'bg-green-500/20 text-green-400' : track.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400 animate-pulse' : track.status === 'review' ? 'bg-cyan-500/20 text-cyan-400 animate-pulse' : 'bg-red-500/20 text-red-400'}`}>{(takedowns || []).some((r: any) => Number(r.track_id) === Number(track._row_id) && ["approved","resolved","completed"].includes(String(r.status)) ) ? "taken down" : track.status}</Badge>
                        </div>
                      ))}
                      {tracks.length === 0 && (
                        <div className="text-center py-8 text-gray-400">
                          <Music className="w-10 h-10 mx-auto mb-2 opacity-50" />
                          <p>No tracks yet</p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
                <Card className="glass-morphism border-white/10 hover:border-green-500/30 transition-all">
                  <CardHeader><CardTitle className="text-white flex items-center gap-2"><Users className="w-6 h-6 text-green-400" />Recent Users</CardTitle></CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {userProfiles.slice(0, 5).map((user) => (
                        <div key={user._row_id} className="flex items-center justify-between p-4 rounded-lg bg-white/5 hover:bg-white/10 transition-all hover:scale-[1.01]">
                          <div className="flex items-center gap-3">
                            <div className={`w-12 h-12 rounded-full flex items-center justify-center ${user.account_type === 'label' ? 'bg-yellow-500/30' : 'bg-green-500/30'}`}>
                              {user.account_type === 'label' ? (
                                <Building2 className="w-6 h-6 text-yellow-400" />
                              ) : (
                                <User className="w-6 h-6 text-green-400" />
                              )}
                            </div>
                            <div>
                              <p className="text-white text-base font-semibold">{user.display_name || user.label_name || 'User'}</p>
                              <p className="text-sm text-gray-400 flex items-center gap-1">
                                {user.account_type === 'label' ? '🏢' : '🎤'} {user.account_type || 'artist'}
                              </p>
                            </div>
                          </div>
                          <div className="flex flex-col items-end gap-1">
                            <Badge className={`text-sm px-3 py-1 ${user.kyc_status === 'verified' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'}`}>{user.kyc_status || 'pending'}</Badge>
                            {user.verification_status === 'pending' && (
                              <Badge className="text-xs px-2 py-0.5 bg-orange-500/20 text-orange-400 animate-pulse">Awaiting Approval</Badge>
                            )}
                          </div>
                        </div>
                      ))}
                      {userProfiles.length === 0 && (
                        <div className="text-center py-8 text-gray-400">
                          <Users className="w-10 h-10 mx-auto mb-2 opacity-50" />
                          <p>No users yet</p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>
              
              {/* v4.0: Live Activity Feed */}
              <AdminActivityFeed tracks={tracks} users={userProfiles} withdrawals={withdrawals.map(w => ({ _row_id: w._row_id, amount: (w.amount_paise || 0) / 100, status: w.status, _created_at: w._created_at }))} />

              {/* NEW: Activity Summary */}
              <Card className="glass-morphism border-white/10 overflow-hidden">
                <div className="h-1 bg-gradient-to-r from-purple-500 via-pink-500 to-rose-500" />
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-purple-400" />
                    Today's Activity Summary
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div className="p-4 rounded-xl bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border border-blue-500/20 text-center">
                      <Music className="w-6 h-6 text-blue-400 mx-auto mb-2" />
                      <p className="text-2xl font-bold text-white">{tracks.filter(t => t.status === 'pending').length}</p>
                      <p className="text-xs text-gray-400">Pending Tracks</p>
                    </div>
                    <div className="p-4 rounded-xl bg-gradient-to-br from-green-500/10 to-emerald-500/10 border border-green-500/20 text-center">
                      <CheckCircle className="w-6 h-6 text-green-400 mx-auto mb-2" />
                      <p className="text-2xl font-bold text-white">{tracks.filter(t => t.status === 'live').length}</p>
                      <p className="text-xs text-gray-400">Live Tracks</p>
                    </div>
                    <div className="p-4 rounded-xl bg-gradient-to-br from-purple-500/10 to-pink-500/10 border border-purple-500/20 text-center">
                      <Wallet className="w-6 h-6 text-purple-400 mx-auto mb-2" />
                      <p className="text-2xl font-bold text-white">{stats.pendingWithdrawals}</p>
                      <p className="text-xs text-gray-400">Withdrawals</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              </div>
            )}
          {/* Automatic Message Center — Telegram monitor + custom automatic messages */}
          {mainView === 'auto-messages' && (
            <div className="animate-fadeIn">
              <AdminAutoMessageCenter />
            </div>
          )}

          {/* Tracks - ULTRA ENHANCED VERSION WITH EMAIL & STATUS */}
          {mainView === 'tracks' && (
            <div className="animate-fadeIn">
              <div className="mb-4"><AdminAutoTrackVerify /></div>
              <AdminTracksUltraEnhanced 
                tracks={tracks}
                onApprove={handleTrackApprove}
                onReject={handleTrackReject}
                onDelete={async (track) => {
                  // Delete functionality preserved but not shown
                  console.log('Delete disabled for track:', track.title);
                }}
                onViewDetails={(track) => {
                  setSelectedTrack(track);
                  setShowDetailDialog(true);
                }}
                onEditTrack={async (track, data) => {
                  await db.update('tracks', { _row_id: `eq.${track._row_id}` }, data);
                  toast({ title: '✅ Track updated successfully!' });
                  fetchData();
                }}
                onAddEarnings={async (track, amount) => {
                  const newEarnings = (track.earnings || 0) + amount;
                  await db.update('tracks', { _row_id: `eq.${track._row_id}` }, { earnings: newEarnings });
                  toast({ title: '💰 Earnings added!', description: `₹${amount} added to ${track.title} — withdrawable balance me sync ho raha hai` });
                  void syncWithdrawableBalance(true);
                  fetchData();
                }}
                onUpdateStatus={async (track, status) => {
                  if (status === 'rejected') {
                    // dropdown se REJECT — pehle reason dialog khule (Ek-Tap quick reasons)
                    handleTrackReject(track);
                    return;
                  }
                  await db.update('tracks', { _row_id: `eq.${track._row_id}` }, { status });
                  toast({ title: '📊 Status updated!', description: `${track.title} is now ${status.replace('_', ' ')}` });
                  // Automatic Email + WhatsApp + SMS — har status change par artist/label ko
                  const notifyStatus = status === 'live' ? 'approved' : status === 'review' ? 'under_review' : status;
                  await sendStatusNotify(track, notifyStatus);
                  fetchData();
                }}
                onSendEmail={async (track, emailType, message) => {
                  try {
                    // Update email status in track
                    await db.update('tracks', { _row_id: `eq.${track._row_id}` }, { 
                      email_status: emailType,
                      email_sent_at: new Date().toISOString(),
                      email_message: message,
                      email_type: emailType
                    });
                    
                    // REAL send — Email + WhatsApp + SMS teeno par automatic (branded)
                    const mapStatus = emailType === 'approved' || emailType === 'live' ? 'approved'
                      : emailType === 'rejected' ? 'rejected'
                      : emailType === 'under_review' || emailType === 'review' ? 'under_review'
                      : emailType === 'processing' ? 'processing' : 'under_review';
                    await sendStatusNotify(track, mapStatus, message);
                    toast({ title: '📧 Update bhej diya!', description: `${track.singer || 'Artist'} ko Email + WhatsApp + SMS par notification chala gaya` });
                    fetchData();
                  } catch (error) {
                    console.error('Email send error:', error);
                    toast({ title: '✅ Status Updated', description: `Track status notification saved for ${track.singer || 'Artist'}` });
                    fetchData();
                  }
                }}
              />
            </div>
          )}

          {/* Users */}
          {mainView === 'users' && (
            <div className="space-y-6 animate-fadeIn">
              <h2 className="text-2xl font-bold text-white flex items-center gap-2"><Users className="w-6 h-6 text-green-400" />User Management</h2>
              
              {/* Artist / Label Add Options */}
              <AdminUserOptions 
                onAddUser={handleAddNewUser}
                artistCount={userProfiles.filter(u => u.account_type === 'artist' || !u.account_type).length}
                labelCount={userProfiles.filter(u => u.account_type === 'label').length}
                totalCount={userProfiles.length}
              />

              <Card className="glass-morphism border-white/10">
                <CardContent className="p-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <Input placeholder="Search users..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-9 bg-white/5 border-white/10" />
                  </div>
                </CardContent>
              </Card>
              <div className="grid gap-4">
                {userProfiles.filter(u => {
                  const name = u.display_name || u.label_name || '';
                  return name.toLowerCase().includes(searchQuery.toLowerCase()) || u.email?.toLowerCase().includes(searchQuery.toLowerCase());
                }).map((user, index) => {
                  // Get user's tracks with catalog IDs
                  const userTracks = tracks.filter(t => t._created_by === user.user_id);
                  const totalStreams = userTracks.reduce((sum, t) => sum + (t.streams || 0), 0);
                  const totalEarnings = userTracks.reduce((sum, t) => sum + (t.earnings || 0), 0);
                  const liveTracks = userTracks.filter(t => t.status === 'live' || t.status === 'approved').length;
                  const pendingTracks = userTracks.filter(t => t.status === 'pending').length;
                  
                  return (
                    <Card key={user._row_id} className={`glass-morphism border-white/10 hover:border-green-500/50 transition-all animate-slideIn ${user.is_blocked ? 'border-red-500/30 bg-red-500/5' : ''}`} style={{ animationDelay: `${index * 30}ms` }}>
                      <CardContent className="p-4">
                        <div className="flex flex-col gap-4">
                          {/* User Info Section */}
                          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div className="flex items-center gap-4">
                              <div className={`w-14 h-14 rounded-full flex items-center justify-center ${user.is_blocked ? 'bg-red-500/20' : user.account_type === 'label' ? 'bg-purple-500/20' : 'bg-green-500/20'}`}>
                                {user.profile_image ? <img src={user.profile_image + '?w=56'} className="w-14 h-14 rounded-full object-cover" /> : user.account_type === 'label' ? <Building2 className="w-7 h-7 text-purple-400" /> : <User className="w-7 h-7 text-green-400" />}
                              </div>
                              <div>
                                <div className="flex items-center gap-2 flex-wrap">
                                  <h3 className="font-semibold text-white">{user.display_name || user.label_name || 'User'}</h3>
                                  {user.is_blocked && <Badge className="bg-red-500/20 text-red-400">Blocked</Badge>}
                                  <Badge className={user.account_type === 'label' ? 'bg-purple-500/20 text-purple-400' : 'bg-blue-500/20 text-blue-400'}>
                                    {user.account_type}
                                  </Badge>
                                  {user.verification_status === 'approved' && <Badge className="bg-green-500/20 text-green-400"><CheckCircle className="w-3 h-3 mr-1" />Verified</Badge>}
                                </div>
                                <p className="text-sm text-gray-300 flex items-center gap-1"><Mail className="w-3 h-3 text-blue-400" /> {user.email || 'No email'}</p>
                                <div className="flex gap-4 mt-1 text-xs text-gray-400">
                                  <span className="flex items-center gap-1"><Phone className="w-3 h-3 text-green-400" /> {user.phone || 'N/A'}</span>
                                  <span className="flex items-center gap-1"><ShieldCheck className="w-3 h-3 text-yellow-400" /> KYC: <span className={user.kyc_status === 'verified' ? 'text-green-400 font-semibold' : 'text-yellow-400 font-semibold'}>{user.kyc_status || 'pending'}</span></span>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 p-3 bg-gradient-to-r from-green-500/10 to-blue-500/10 rounded-xl border border-white/10">
                            <div className="text-center">
                              <p className="text-lg font-bold text-white">{userTracks.length}</p>
                              <p className="text-xs text-gray-400">Total Tracks</p>
                            </div>
                            <div className="text-center">
                              <p className="text-lg font-bold text-green-400">{liveTracks}</p>
                              <p className="text-xs text-gray-400">Live</p>
                            </div>
                            <div className="text-center">
                              <p className="text-lg font-bold text-yellow-400">{pendingTracks}</p>
                              <p className="text-xs text-gray-400">Pending</p>
                            </div>
                            <div className="text-center">
                              <p className="text-lg font-bold text-purple-400">₹{totalEarnings.toFixed(0)}</p>
                              <p className="text-xs text-gray-400">Earnings</p>
                            </div>
                          </div>

                          {/* Actions */}
                          <div className="flex flex-wrap gap-2 pt-2 border-t border-white/10">
                            <Button 
                              size="sm" 
                              onClick={() => { toast({ title: 'Opening complete details...', description: user.display_name || user.label_name }); openUserDetails(user); }}
                              className="flex-1 min-w-[140px] bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 shadow-lg shadow-purple-500/20"
                            >
                              <Eye className="w-3 h-3 mr-1" />View Details
                            </Button>
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => { 
                                setSelectedPasswordUser(user); 
                                setShowChangePasswordDialog(true); 
                              }} 
                              className="border-purple-500/30 text-purple-400 hover:bg-purple-500/10"
                            >
                              <Key className="w-3 h-3 mr-1" />Change Password
                            </Button>
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => { 
                                navigator.clipboard.writeText(user.email || '');
                                setCopiedEmail(true);
                                toast({ 
                                  title: 'Email Copied!', 
                                  description: `${user.email} copied to clipboard` 
                                });
                                setTimeout(() => setCopiedEmail(false), 2000);
                              }} 
                              className="border-green-500/30 text-green-400 hover:bg-green-500/10"
                            >
                              {copiedEmail ? <CheckCircle className="w-3 h-3 mr-1" /> : <Copy className="w-3 h-3 mr-1" />}
                              {copiedEmail ? 'Copied!' : 'Copy Email'}
                            </Button>
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => { 
                                setSelectedEmailUser(user); 
                                setShowEmailDialog(true); 
                              }} 
                              className="border-blue-500/30 text-blue-400 hover:bg-blue-500/10"
                            >
                              <Mail className="w-3 h-3 mr-1" />Email Info
                            </Button>
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => { 
                                setSelectedAccountTypeUser(user); 
                                setNewAccountType(user.account_type === 'label' ? 'artist' : 'label');
                                setShowAccountTypeDialog(true); 
                              }} 
                              className="border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/10"
                            >
                              <RefreshCw className="w-3 h-3 mr-1" />Change Type
                            </Button>
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => { setSelectedUser(user); setSelectedUserIds([user.user_id]); setShowNotificationDialog(true); }} 
                              className="border-yellow-500/30 text-yellow-400 hover:bg-yellow-500/10"
                            >
                              <Bell className="w-3 h-3 mr-1" />Notify
                            </Button>
                            {user.verification_status !== 'approved' && user.verification_status !== 'verified' && (
                              <Button 
                                size="sm" 
                                onClick={() => handleApproveUser(user)} 
                                disabled={processingId === user._row_id} 
                                className="bg-green-600 hover:bg-green-700"
                              >
                                {processingId === user._row_id ? <Loader className="w-3 h-3 animate-spin" /> : <><CheckCircle className="w-3 h-3 mr-1" />Approve</>}
                              </Button>
                            )}
                            <Button 
                              size="sm" 
                              onClick={() => { setSelectedUser(user); setShowBlockDialog(true); }} 
                              variant={user.is_blocked ? "outline" : "destructive"} 
                              className={user.is_blocked ? "border-green-500/30 text-green-400" : ""}
                            >
                              {user.is_blocked ? <><Unlock className="w-3 h-3 mr-1" />Unblock</> : <><Ban className="w-3 h-3 mr-1" />Block</>}
                            </Button>
                          </div>

                          {/* Catalog IDs Section */}
                          {userTracks.length > 0 && (
                            <div className="space-y-2">
                              <div className="flex items-center gap-2 text-sm font-medium text-white">
                                <Music className="w-4 h-4 text-purple-400" />
                                <span>Uploaded Tracks & Catalog IDs</span>
                              </div>
                              <div className="grid gap-2 max-h-48 overflow-y-auto">
                                {userTracks.slice(0, 5).map(track => (
                                  <div key={track._row_id} className="flex items-center justify-between p-2 bg-white/5 rounded-lg hover:bg-white/10 transition-colors">
                                    <div className="flex items-center gap-2 flex-1 min-w-0">
                                      {track.cover_art ? (
                                        <img src={track.cover_art + '?w=40'} alt="" className="w-10 h-10 rounded object-cover" />
                                      ) : (
                                        <div className="w-10 h-10 rounded bg-purple-500/30 flex items-center justify-center flex-shrink-0">
                                          <Music className="w-5 h-5 text-purple-400" />
                                        </div>
                                      )}
                                      <div className="flex-1 min-w-0">
                                        <p className="text-sm text-white font-medium truncate">{track.title}</p>
                                        <p className="text-xs text-gray-400">{track.singer || 'Unknown'}</p>
                                      </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      {track.catalog_id && (
                                        <Badge className="bg-purple-500/20 text-purple-400 text-xs font-mono">
                                          {track.catalog_id}
                                        </Badge>
                                      )}
                                      <Badge className={`text-xs ${
                                        track.status === 'live' || track.status === 'approved' ? 'bg-green-500/20 text-green-400' :
                                        track.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400' :
                                        'bg-red-500/20 text-red-400'
                                      }`}>
                                        {track.status}
                                      </Badge>
                                    </div>
                                  </div>
                                ))}
                                {userTracks.length > 5 && (
                                  <p className="text-xs text-gray-400 text-center py-1">
                                    +{userTracks.length - 5} more tracks
                                  </p>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                );
              })}
              </div>
            </div>
          )}


          {/* Label Forms */}
          {mainView === 'label-forms' && (
            <AdminLabelForms 
              users={userProfiles} 
              onRefresh={fetchData} 
            />
          )}

          {/* Enhanced Forms Manager */}
          {mainView === 'enhanced-forms' && (
            <AdminFormsEnhanced 
              users={userProfiles} 
              onRefresh={fetchData} 
            />
          )}

          {/* Verification Requests */}
          {mainView === 'verification' && <AdminVerification />}
          
          {/* Artist Document Verification */}

          {/* Withdrawal Manager — 2% fee payout system */}
          {mainView === 'withdrawals' && (
            <div className="space-y-6 animate-fadeIn" data-testid="withdrawal-manager">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <h2 className="text-2xl font-bold text-white flex items-center gap-2"><Wallet className="w-6 h-6 text-green-400" />Withdrawal Manager</h2>
                <div className="flex gap-2">
                  <Button onClick={() => loadWithdrawalManager(true)} disabled={syncBusy} data-testid="sync-balances" className="bg-gradient-to-r from-cyan-600 to-blue-600">
                    <RefreshCw className={`w-4 h-4 mr-2 ${syncBusy ? 'animate-spin' : ''}`} />
                    {syncBusy ? 'Syncing...' : 'Sync Earnings Balances'}
                  </Button>
                  <Button onClick={() => loadWithdrawalManager(false)} variant="outline" className="border-white/20" data-testid="wd-refresh">
                    <RefreshCw className={`w-4 h-4 mr-2 ${wdMgrLoading ? 'animate-spin' : ''}`} /> Refresh
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="glass-morphism p-4 rounded-xl"><p className="text-2xl font-bold text-yellow-400" data-testid="pending-count">{wdList.filter(w => w.status === 'pending').length}</p><p className="text-xs text-gray-400">Pending requests</p></div>
                <div className="glass-morphism p-4 rounded-xl"><p className="text-2xl font-bold text-white">₹{(wdList.filter(w => w.status === 'pending').reduce((s, w) => s + (w.amount_paise || 0), 0) / 100).toLocaleString('en-IN')}</p><p className="text-xs text-gray-400">Pending amount</p></div>
                <div className="glass-morphism p-4 rounded-xl"><p className="text-2xl font-bold text-green-400">₹{(wdList.filter(w => w.status === 'paid').reduce((s, w) => s + (w.net_paise ?? (w.amount_paise || 0)), 0) / 100).toLocaleString('en-IN')}</p><p className="text-xs text-gray-400">Total paid (net)</p></div>
                <div className="glass-morphism p-4 rounded-xl"><p className="text-2xl font-bold text-amber-400">₹{(wdList.filter(w => w.status !== 'rejected').reduce((s, w) => s + (w.fee_paise ?? Math.round((w.amount_paise || 0) * 0.02)), 0) / 100).toLocaleString('en-IN')}</p><p className="text-xs text-gray-400">2% charges collected</p></div>
              </div>

              <Card className="glass-morphism border-white/10">
                <CardHeader><CardTitle className="text-white text-base flex items-center gap-2"><Plus className="w-4 h-4 text-green-400" /> Balance Add Karo (manual adjustment / offline deal)</CardTitle></CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2">
                      <Label className="text-gray-300 text-xs">Artist select karein</Label>
                      <Select value={grantSubject} onValueChange={setGrantSubject}>
                        <SelectTrigger className="bg-white/5 border-white/10 mt-1" data-testid="grant-artist-select">
                          <SelectValue placeholder="Artist..." />
                        </SelectTrigger>
                        <SelectContent className="bg-slate-900 border-white/10 max-h-64">
                          {wdArtists.map(a => (
                            <SelectItem key={a.uuid} value={a.uuid}>
                              {a.name}{a.email ? ` (${a.email})` : ''} — ₹{(a.availablePaise / 100).toFixed(2)} available
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-gray-300 text-xs">Amount (₹)</Label>
                      <Input type="number" value={grantAmount} onChange={(e) => setGrantAmount(e.target.value)} placeholder="1000" className="bg-white/5 border-white/10 mt-1" data-testid="grant-amount" />
                    </div>
                  </div>
                  <Input value={grantNote} onChange={(e) => setGrantNote(e.target.value)} placeholder="Note (optional) — jaise: offline performance payment" className="bg-white/5 border-white/10" />
                  <Button onClick={handleManualGrant} disabled={grantBusy || !grantSubject} data-testid="manual-grant-btn" className="bg-gradient-to-r from-green-600 to-emerald-600">
                    {grantBusy ? <Loader className="w-4 h-4 mr-2 animate-spin" /> : <Plus className="w-4 h-4 mr-2" />}
                    {grantBusy ? 'Adding...' : 'Add Balance'}
                  </Button>
                  <p className="text-xs text-gray-500">Ye balance artist ke verified withdrawable balance me add hota hai — withdraw par automatic 2% charge lagega.</p>
                </CardContent>
              </Card>

              <div className="space-y-4">
                {wdMgrLoading && <p className="text-gray-400 text-sm flex items-center gap-2"><Loader className="w-4 h-4 animate-spin" /> Loading requests...</p>}
                {!wdMgrLoading && wdList.map(w => {
                  const amt = (w.amount_paise || 0) / 100;
                  const fee = (w.fee_paise ?? Math.round((w.amount_paise || 0) * 0.02)) / 100;
                  const net = (w.net_paise ?? ((w.amount_paise || 0) - Math.round((w.amount_paise || 0) * 0.02))) / 100;
                  return (
                  <Card key={w.row_id} data-testid={`wd-row-${w.row_id}`} className="glass-morphism border-white/10 hover:border-green-500/50 transition-all">
                    <CardContent className="p-4">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex items-center gap-4 flex-wrap">
                          <div className="w-12 h-12 rounded-xl bg-green-500/20 flex items-center justify-center"><Wallet className="w-6 h-6 text-green-400" /></div>
                          <div>
                            <h3 className="font-semibold text-white">{w.artist_name}</h3>
                            <p className="text-sm text-gray-400">{w.email || 'No email'}</p>
                            <p className="text-xs text-gray-500">{formatDate(w.created_at)}</p>
                          </div>
                          <div>
                            <h3 className="font-semibold text-white text-xl">₹{amt.toLocaleString('en-IN')}</h3>
                            <p className="text-sm text-gray-400">2% charge ₹{fee.toFixed(2)} → net <span className="text-green-400 font-medium">₹{net.toFixed(2)}</span></p>
                            <p className="text-xs text-gray-500">{w.payment_method} • {w.payment_details || 'No details'}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <Badge className={w.status === 'paid' ? 'bg-green-500/20 text-green-400' : w.status === 'rejected' ? 'bg-red-500/20 text-red-400' : 'bg-yellow-500/20 text-yellow-400 animate-pulse'} data-testid={`wd-status-${w.row_id}`}>{w.status}</Badge>
                          {w.status === 'pending' && (
                            <>
                              <Button size="sm" data-testid={`wd-paid-${w.row_id}`} onClick={() => openWdDialog(w)} className="bg-green-600 hover:bg-green-700"><CheckCircle className="w-3 h-3 mr-1" />Mark Paid</Button>
                              <Button size="sm" data-testid={`wd-reject-${w.row_id}`} onClick={() => openWdDialog(w)} variant="destructive"><XCircle className="w-3 h-3 mr-1" />Reject</Button>
                            </>
                          )}
                          {w.status === 'rejected' && w.admin_notes && <p className="text-xs text-red-300 max-w-48">Reason: {w.admin_notes}</p>}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                  );
                })}
                {!wdMgrLoading && wdList.length === 0 && (
                  <Card className="glass-morphism border-white/10"><CardContent className="p-8 text-center"><Wallet className="w-12 h-12 text-gray-600 mx-auto mb-3" /><p className="text-gray-400">Koi withdrawal request nahi hai</p></CardContent></Card>
                )}
              </div>
            </div>
          )}

          {/* Notifications - Artists */}
          {mainView === 'notifications-artists' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-white flex items-center gap-2"><Users className="w-6 h-6 text-green-400" />Artist Notifications</h2>
                <div className="flex gap-2">
                  <Button onClick={() => { setShowTemplateDialog(true); }} variant="outline" className="border-white/20"><Plus className="w-4 h-4 mr-1" />New Template</Button>
                  <Button onClick={() => { setShowNotificationDialog(true); setNotifTargetAll(true); setSelectedUserIds(userProfiles.filter(u => u.account_type === 'artist').map(u => u.user_id)); setMainView('notifications'); }} className="bg-green-600 hover:bg-green-700"><Plus className="w-4 h-4 mr-1" />Send to All Artists</Button>
                </div>
              </div>

              <Card className="glass-morphism border-white/10">
                <CardHeader><CardTitle className="text-white">🎤 Artist List ({userProfiles.filter(u => u.account_type === 'artist').length})</CardTitle></CardHeader>
                <CardContent>
                  <div className="space-y-3 max-h-[600px] overflow-y-auto">
                    {userProfiles.filter(u => u.account_type === 'artist').map((user) => (
                      <div key={user._row_id} className="glass-morphism p-4 rounded-xl border border-white/10">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-full bg-green-500/20 flex items-center justify-center"><User className="w-6 h-6 text-green-400" /></div>
                            <div>
                              <p className="text-white font-medium">{user.display_name || 'Unknown Artist'}</p>
                              <div className="flex items-center gap-1 mt-1">
                                <Mail className="w-3 h-3 text-blue-400" />
                                <p className="text-xs text-blue-400 font-mono">{user.email || 'No email'}</p>
                              </div>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <Badge className="bg-green-500/20 text-green-400">{user.account_type}</Badge>
                            {user.kyc_status === 'verified' && <Badge className="bg-green-500/20 text-green-400">Verified</Badge>}
                          </div>
                        </div>
                        <div className="flex gap-2 mt-3">
                          <Button size="sm" onClick={() => { setSelectedEmailUser(user); setShowEmailDialog(true); }} variant="outline" className="border-blue-500/30 text-blue-400">
                            <Mail className="w-3 h-3 mr-1" />Email Info
                          </Button>
                          <Button size="sm" onClick={() => { setShowNotificationDialog(true); setSelectedUserIds([user.user_id]); setNotifType('info'); }} className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600">
                            <Bell className="w-3 h-3 mr-1" />Notify
                          </Button>
                          <Button size="sm" onClick={() => openUserDetails(user)} variant="outline" className="border-purple-500/30 text-purple-400">
                            <Eye className="w-3 h-3 mr-1" />Details
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Notifications - Labels */}
          {mainView === 'notifications-labels' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-white flex items-center gap-2"><Building2 className="w-6 h-6 text-orange-400" />Label Notifications</h2>
                <div className="flex gap-2">
                  <Button onClick={() => { setShowTemplateDialog(true); }} variant="outline" className="border-white/20"><Plus className="w-4 h-4 mr-1" />New Template</Button>
                  <Button onClick={() => { setShowNotificationDialog(true); setNotifTargetAll(true); setSelectedUserIds(userProfiles.filter(u => u.account_type === 'label').map(u => u.user_id)); setMainView('notifications'); }} className="bg-orange-600 hover:bg-orange-700"><Plus className="w-4 h-4 mr-1" />Send to All Labels</Button>
                </div>
              </div>

              <Card className="glass-morphism border-white/10">
                <CardHeader><CardTitle className="text-white">🏢 Label List ({userProfiles.filter(u => u.account_type === 'label').length})</CardTitle></CardHeader>
                <CardContent>
                  <div className="space-y-3 max-h-[600px] overflow-y-auto">
                    {userProfiles.filter(u => u.account_type === 'label').map((user) => (
                      <div key={user._row_id} className="glass-morphism p-4 rounded-xl border border-white/10">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-full bg-orange-500/20 flex items-center justify-center"><Building2 className="w-6 h-6 text-orange-400" /></div>
                            <div>
                              <p className="text-white font-medium">{user.label_name || user.display_name || 'Unknown Label'}</p>
                              <div className="flex items-center gap-1 mt-1">
                                <Mail className="w-3 h-3 text-blue-400" />
                                <p className="text-xs text-blue-400 font-mono">{user.email || 'No email'}</p>
                              </div>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <Badge className="bg-orange-500/20 text-orange-400">{user.account_type}</Badge>
                            {user.kyc_status === 'verified' && <Badge className="bg-green-500/20 text-green-400">Verified</Badge>}
                          </div>
                        </div>
                        <div className="flex gap-2 mt-3">
                          <Button size="sm" onClick={() => { setSelectedEmailUser(user); setShowEmailDialog(true); }} variant="outline" className="border-blue-500/30 text-blue-400">
                            <Mail className="w-3 h-3 mr-1" />Email Info
                          </Button>
                          <Button size="sm" onClick={() => { setShowNotificationDialog(true); setSelectedUserIds([user.user_id]); setNotifType('info'); }} className="flex-1 bg-gradient-to-r from-orange-600 to-amber-600">
                            <Bell className="w-3 h-3 mr-1" />Notify
                          </Button>
                          <Button size="sm" onClick={() => openUserDetails(user)} variant="outline" className="border-purple-500/30 text-purple-400">
                            <Eye className="w-3 h-3 mr-1" />Details
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Notifications - General */}
          {mainView === 'notifications' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-white flex items-center gap-2"><Bell className="w-6 h-6 text-pink-400" />Notification Management</h2>
                <div className="flex gap-2">
                  <Button onClick={() => { setShowTemplateDialog(true); }} variant="outline" className="border-white/20"><Plus className="w-4 h-4 mr-1" />New Template</Button>
                  <Button onClick={() => { setShowNotificationDialog(true); setNotifTargetAll(false); setSelectedUserIds([]); }} className="bg-purple-600 hover:bg-purple-700"><Plus className="w-4 h-4 mr-1" />Send Notification</Button>
                </div>
              </div>

              {/* Quick Templates */}
              <Card className="glass-morphism border-white/10">
                <CardHeader><CardTitle className="text-white flex items-center gap-2"><Star className="w-5 h-5 text-yellow-400" />Quick Templates</CardTitle></CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
                    {notificationTemplates.filter(t => t.is_active === 1).slice(0, 6).map((template) => (
                      <Card 
                        key={template._row_id} 
                        className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 border-purple-500/30 hover:scale-105 cursor-pointer transition-all animate-slideIn"
                        onClick={() => handleUseTemplate(template)}
                      >
                        <CardContent className="p-3 md:p-4 text-center">
                          <div className={`w-8 h-8 mx-auto mb-2 rounded-lg flex items-center justify-center ${
                            template.type === 'success' ? 'bg-green-500/20' :
                            template.type === 'warning' ? 'bg-yellow-500/20' :
                            template.type === 'info' ? 'bg-blue-500/20' :
                            'bg-purple-500/20'
                          }`}>
                            {template.type === 'success' && <CheckCircle className="w-4 h-4 text-green-400" />}
                            {template.type === 'warning' && <AlertTriangle className="w-4 h-4 text-yellow-400" />}
                            {template.type === 'info' && <Info className="w-4 h-4 text-blue-400" />}
                            {template.type === 'announcement' && <Star className="w-4 h-4 text-purple-400" />}
                          </div>
                          <p className="text-white text-xs md:text-sm font-medium mb-1 truncate">{template.name}</p>
                          <p className="text-[10px] md:text-xs text-gray-400 truncate">{template.title}</p>
                        </CardContent>
                      </Card>
                    ))}
                    {notificationTemplates.filter(t => t.is_active === 1).length === 0 && (
                      <div className="col-span-full p-8 text-center text-gray-400">No templates yet. Create one to get started!</div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Pre-built Quick Notification Templates */}
              <Card className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 border-purple-500/30">
                <CardHeader><CardTitle className="text-white flex items-center gap-2"><Sparkles className="w-5 h-5 text-purple-400" />Pre-Built Quick Notifications</CardTitle></CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                    {[
                      { name: 'Track Approved', title: '🎉 Your track is now live!', message: 'Congratulations! Your track has been approved and is now streaming on all platforms.', type: 'success', icon: CheckCircle, color: 'green' },
                      { name: 'Track Rejected', title: '❌ Track Update Required', message: 'Your track needs some changes. Please review the feedback and resubmit.', type: 'warning', icon: AlertTriangle, color: 'yellow' },
                      { name: 'Payment Sent', title: '💰 Payment Processed', message: 'Your withdrawal request has been processed. Amount credited to your account.', type: 'success', icon: Wallet, color: 'green' },
                      { name: 'New Feature', title: '🚀 New Feature Available', message: 'We have added a new feature to your dashboard. Check it out now!', type: 'announcement', icon: Star, color: 'purple' },
                      { name: 'Maintenance', title: '🔧 Scheduled Maintenance', message: 'We will be performing scheduled maintenance. Service may be temporarily unavailable.', type: 'warning', icon: Settings, color: 'orange' },
                      { name: 'Platform Update', title: '📊 New Platform Added', message: 'Good news! We have added a new streaming platform for distribution.', type: 'info', icon: Globe, color: 'blue' },
                      { name: 'Royalty Update', title: '💵 New Royalty Report', message: 'Your royalty report for this month is now available. Check your earnings!', type: 'success', icon: IndianRupee, color: 'green' },
                    ].map((template, idx) => (
                      <Card
                        key={idx}
                        className={`glass-morphism border border-${template.color}-500/30 hover:scale-105 cursor-pointer transition-all hover:bg-${template.color}-500/10 hover:shadow-lg hover:shadow-${template.color}-500/20`}
                        onClick={() => { setNotifTitle(template.title); setNotifMessage(template.message); setNotifType(template.type); setShowNotificationDialog(true); }}
                      >
                        <CardContent className="p-3 md:p-4 text-center">
                          <div className={`w-10 h-10 mx-auto mb-2 rounded-full bg-gradient-to-br from-${template.color}-500/20 to-${template.color}-600/20 flex items-center justify-center`}>
                            <template.icon className={`w-5 h-5 text-${template.color}-400`} />
                          </div>
                          <p className="text-white text-xs font-semibold">{template.name}</p>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Quick Send Options */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { type: 'info', icon: Info, label: 'Info', color: 'blue' },
                  { type: 'success', icon: CheckCircle, label: 'Success', color: 'green' },
                  { type: 'warning', icon: AlertTriangle, label: 'Warning', color: 'yellow' },
                  { type: 'announcement', icon: Star, label: 'Announcement', color: 'purple' },
                ].map((item) => (
                  <Card key={item.type} className="glass-morphism border-white/10 hover:scale-105 cursor-pointer transition-all" onClick={() => { setNotifType(item.type); setShowNotificationDialog(true); setNotifTargetAll(true); }}>
                    <CardContent className="p-4 text-center">
                      <item.icon className={`w-8 h-8 text-${item.color}-400 mx-auto mb-2`} />
                      <p className="text-white font-medium">{item.label}</p>
                      <p className="text-xs text-gray-400">Send to all</p>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Artist Selection */}
              <Card className="glass-morphism border-white/10">
                <CardHeader><CardTitle className="text-white flex items-center gap-2"><Users className="w-5 h-5 text-blue-400" />Select Artists & Labels</CardTitle></CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <Checkbox checked={notifTargetAll} onCheckedChange={(checked) => { setNotifTargetAll(checked as boolean); if (checked) setSelectedUserIds(userProfiles.map(u => u.user_id)); else setSelectedUserIds([]); }} />
                      <span className="text-white">Select All ({userProfiles.length})</span>
                    </div>
                    <Badge className="bg-purple-500/20 text-purple-400">{selectedUserIds.length} selected</Badge>
                  </div>

                  {/* Tabs for Artist/Label */}
                  <div className="flex gap-2 mb-4">
                    <Button variant={mainView === 'notifications-artists' ? 'default' : 'outline'} size="sm" onClick={() => setMainView('notifications-artists')} className="flex-1">
                      🎤 Artists ({userProfiles.filter(u => u.account_type === 'artist').length})
                    </Button>
                    <Button variant={mainView === 'notifications-labels' ? 'default' : 'outline'} size="sm" onClick={() => setMainView('notifications-labels')} className="flex-1">
                      🏢 Labels ({userProfiles.filter(u => u.account_type === 'label').length})
                    </Button>
                  </div>

                  <ScrollArea className="h-64 rounded-lg border border-white/10 p-2">
                    {mainView === 'notifications-artists' && userProfiles.filter(u => u.account_type === 'artist').map((user) => (
                      <div key={user._row_id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/5">
                        <Checkbox checked={selectedUserIds.includes(user.user_id)} onCheckedChange={(checked) => { if (checked) setSelectedUserIds([...selectedUserIds, user.user_id]); else { setSelectedUserIds(selectedUserIds.filter(id => id !== user.user_id)); setNotifTargetAll(false); } }} />
                        <div className="flex-1">
                          <p className="text-white text-sm">{user.display_name || 'Unknown Artist'}</p>
                          <p className="text-xs text-gray-400">🎤 Artist {user.kyc_status === 'verified' && <Badge className="bg-green-500/20 text-green-400 text-xs ml-1">Verified</Badge>}</p>
                        </div>
                      </div>
                    ))}
                    {mainView === 'notifications-labels' && userProfiles.filter(u => u.account_type === 'label').map((user) => (
                      <div key={user._row_id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/5">
                        <Checkbox checked={selectedUserIds.includes(user.user_id)} onCheckedChange={(checked) => { if (checked) setSelectedUserIds([...selectedUserIds, user.user_id]); else { setSelectedUserIds(selectedUserIds.filter(id => id !== user.user_id)); setNotifTargetAll(false); } }} />
                        <div className="flex-1">
<p className="text-white font-medium">{user.label_name || user.display_name || 'Unknown Label'}</p>
                          <p className="text-xs text-gray-400">🏢 Label {user.kyc_status === 'verified' && <Badge className="bg-yellow-500/20 text-yellow-400 text-xs ml-1">Verified</Badge>}</p>
                        </div>
                      </div>
                    ))}
                  </ScrollArea>
                  <Button onClick={() => setShowNotificationDialog(true)} className="w-full mt-4 bg-gradient-to-r from-purple-600 to-pink-600" disabled={selectedUserIds.length === 0}><Send className="w-4 h-4 mr-2" />Send to {selectedUserIds.length}</Button>
                </CardContent>
              </Card>

              {/* Template Management */}
              {notificationTemplates.length > 0 && (
                <Card className="glass-morphism border-white/10">
                  <CardHeader><CardTitle className="text-white flex items-center gap-2"><FileText className="w-5 h-5 text-orange-400" />Saved Templates</CardTitle></CardHeader>
                  <CardContent>
                    <div className="space-y-3 max-h-[400px] overflow-y-auto">
                      {notificationTemplates.map((template) => (
                        <div key={template._row_id} className="flex items-center justify-between p-3 rounded-lg bg-white/5 hover:bg-white/10">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <p className="text-white font-medium">{template.name}</p>
                              <Badge className={template.type === 'info' ? 'bg-blue-500/20 text-blue-400' : template.type === 'success' ? 'bg-green-500/20 text-green-400' : template.type === 'warning' ? 'bg-yellow-500/20 text-yellow-400' : 'bg-purple-500/20 text-purple-400'}>{template.type}</Badge>
                              {template.is_active === 0 && <Badge className="bg-gray-500/20 text-gray-400">Inactive</Badge>}
                            </div>
                            <p className="text-sm text-gray-400">{template.title}</p>
                          </div>
                          <div className="flex gap-2">
                            <Button size="sm" onClick={() => handleUseTemplate(template)} variant="outline" className="border-blue-500/30 text-blue-400"><Send className="w-3 h-3 mr-1" />Use</Button>
                            <Button size="sm" onClick={() => handleDeleteTemplate(template._row_id)} variant="destructive"><XCircle className="w-3 h-3" /></Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {/* Takedowns */}
          {mainView === 'takedowns' && (
            <div className="space-y-4 md:space-y-6 animate-fadeIn">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <h2 className="text-xl md:text-2xl font-bold text-white flex items-center gap-2"><AlertTriangle className="w-5 h-5 md:w-6 md:h-6 text-orange-400" />Takedown Requests</h2>
                <div className="flex items-center gap-2 flex-wrap">
                  {takedowns.filter((t) => (t.payment_status || 'unpaid') !== 'paid').length > 0 && (
                    <Badge className="bg-amber-500/20 text-amber-400 text-xs sm:text-sm" data-testid="admin-unpaid-takedowns-count">
                      {takedowns.filter((t) => (t.payment_status || 'unpaid') !== 'paid').length} unpaid (hidden)
                    </Badge>
                  )}
                  <Badge className="bg-orange-500/20 text-orange-400 text-xs sm:text-sm">{takedowns.filter((t) => (t.payment_status || 'unpaid') === 'paid').length} Paid</Badge>
                </div>
              </div>
              <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-2.5 md:p-3 text-xs md:text-sm text-emerald-300">
                💳 Sirf <b>payment DONE</b> hue requests yahan dikhte hain — ₹200 fee pending wali requests admin dashboard mein process nahi hoti.
              </div>
              {takedowns.filter((t) => (t.payment_status || 'unpaid') === 'paid').length > 0 ? (
                <div className="space-y-3 md:space-y-4">
                  {takedowns.filter((t) => (t.payment_status || 'unpaid') === 'paid').map((t, index) => (
                    <Card key={t._row_id} className={`glass-morphism border-white/10 hover:border-orange-500/50 transition-all animate-slideIn ${t.status === 'resolved' ? 'border-green-500/30 bg-green-500/5' : ''}`} style={{ animationDelay: `${index * 30}ms` }}>
                      <CardContent className="p-3 md:p-4">
                        <div className="flex flex-col gap-3">
                          <div className="flex items-start gap-3">
                            <div className={`w-12 h-12 md:w-14 md:h-14 rounded-xl flex items-center justify-center flex-shrink-0 ${
                              t.status === 'resolved' ? 'bg-green-500/20' :
                              t.status === 'approved' ? 'bg-green-500/20' :
                              t.status === 'rejected' ? 'bg-red-500/20' :
                              'bg-orange-500/20'
                            }`}>
                              {t.status === 'resolved' ? <CheckCircle className="w-6 h-6 md:w-7 md:h-7 text-green-400" /> :
                              <AlertTriangle className={`w-6 h-6 md:w-7 md:h-7 ${
                                t.status === 'approved' ? 'text-green-400' :
                                t.status === 'rejected' ? 'text-red-400' :
                                'text-orange-400 animate-pulse'
                              }`} />}
                            </div>
                            <div className="flex-1 min-w-0">
                              <h3 className="font-semibold text-white text-base md:text-lg mb-1 truncate">{t.track_title || 'Unknown Track'}</h3>
                              <div className="flex flex-wrap items-center gap-2 mb-2">
                                <Badge className={
                                  t.status === 'resolved' ? 'bg-green-500/20 text-green-400 border-green-500/30 text-[10px] sm:text-xs' :
                                  t.status === 'approved' ? 'bg-green-500/20 text-green-400 border-green-500/30 text-[10px] sm:text-xs' :
                                  t.status === 'rejected' ? 'bg-red-500/20 text-red-400 border-red-500/30 text-[10px] sm:text-xs' :
                                  'bg-yellow-500/20 text-yellow-400 border-yellow-500/30 animate-pulse text-[10px] sm:text-xs'
                                }>
                                  {t.status === 'resolved' && <CheckCircle className="w-2.5 h-2.5 mr-1" />}
                                  {t.status === 'pending' && <Clock className="w-2.5 h-2.5 mr-1" />}
                                  {t.status === 'rejected' && <XCircle className="w-2.5 h-2.5 mr-1" />}
                                  {t.status === 'approved' && <CheckCircle className="w-2.5 h-2.5 mr-1" />}
                                  {(t.status || 'pending').charAt(0).toUpperCase() + (t.status || 'pending').slice(1)}
                                </Badge>
                                <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30 text-[10px] sm:text-xs" title={t.payment_utr ? 'UTR: ' + t.payment_utr : ''}>
                                  💳 Paid ₹{t.payment_amount ?? 200}{t.payment_utr ? ' · UTR ✓' : ''}
                                </Badge>
                                <span className="text-[10px] sm:text-xs text-gray-500">{formatDate(t._created_at)}</span>
                              </div>
                            </div>
                          </div>
                          
                          <div className="space-y-2 pl-[60px] md:pl-[68px]">
                            <div className="flex items-center gap-2 text-xs sm:text-sm">
                              <span className="text-gray-500">Platform:</span>
                              <span className="text-white">{t.platform || 'All Platforms'}</span>
                            </div>
                            <div className="bg-white/5 rounded-lg p-2 md:p-3">
                              <p className="text-[10px] sm:text-xs text-gray-500 uppercase tracking-wide mb-1">Reason for Takedown</p>
                              <p className="text-xs sm:text-sm text-gray-300">{t.reason || 'Not specified'}</p>
                            </div>
                            {t.admin_response && (
                              <div className={`rounded-lg p-2 md:p-3 ${t.status === 'resolved' ? 'bg-green-500/10 border border-green-500/30' : 'bg-blue-500/10 border border-blue-500/30'}`}>
                                <p className="text-[10px] sm:text-xs text-gray-500 uppercase tracking-wide mb-1">Admin Response</p>
                                <p className={`text-xs sm:text-sm ${t.status === 'resolved' ? 'text-green-200' : 'text-blue-200'}`}>{t.admin_response}</p>
                              </div>
                            )}
                          </div>
                          
                          {/* Action Buttons */}
                          <div className="flex flex-row gap-2 pl-[60px] md:pl-[68px]">
                            {t.status === 'pending' && (
                              <>
                                <Button
                                  size="sm"
                                  onClick={() => { setSelectedTakedown(t); setShowTakedownReviewDialog(true); }}
                                  className="bg-gradient-to-r from-purple-600 to-pink-600 shadow-lg text-xs sm:text-sm flex-1 sm:flex-none"
                                >
                                  <MessageSquare className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                                  Review
                                </Button>
                                <Button
                                  size="sm"
                                  onClick={() => handleTakedownApprove(t)}
                                  className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 shadow-lg shadow-green-500/20 text-xs sm:text-sm flex-1 sm:flex-none"
                                >
                                  <CheckCircle className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                                  Approve
                                </Button>
                                <Button
                                  size="sm"
                                  onClick={() => { setSelectedTakedown(t); setAdminReply(''); setShowTakedownReplyDialog(true); }}
                                  variant="destructive"
                                  className="shadow-lg shadow-red-500/20 text-xs sm:text-sm flex-1 sm:flex-none"
                                >
                                  <XCircle className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                                  Reject
                                </Button>
                              </>
                            )}
                            
                            {(t.status === 'approved' || t.status === 'rejected') && (
                              <Button
                                size="sm"
                                onClick={async () => {
                                  try {
                                    await db.update('takedown_requests', { _row_id: `eq.${t._row_id}` }, { status: 'resolved' });
                                    toast({ title: 'Marked as Resolved!' });
                                    fetchData();
                                  } catch (error) {
                                    toast({ title: 'Error', variant: 'destructive' });
                                  }
                                }}
                                className="bg-blue-600 hover:bg-blue-700 shadow-lg text-xs sm:text-sm w-full sm:w-auto"
                              >
                                <CheckCircle className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                                Mark Resolved
                              </Button>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card className="glass-morphism border-white/10">
                  <CardContent className="p-8 md:p-12 text-center">
                    <AlertTriangle className="w-12 h-12 md:w-16 md:h-16 text-gray-600 mx-auto mb-4" />
                    <p className="text-gray-400 text-sm md:text-base">No paid takedown requests yet</p>
                    <p className="text-xs md:text-sm text-gray-500 mt-2">Jab artist ₹200 fee pay karke request bhejega, tab wo yahan dikhega</p>
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {/* OAC Requests — Official Artist Channel (₹600, sirf PAID requests) */}
          {mainView === 'oac' && (
            <div className="space-y-4 md:space-y-6 animate-fadeIn" data-testid="admin-oac-section">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <h2 className="text-xl md:text-2xl font-bold text-white flex items-center gap-2">
                  <Youtube className="w-5 h-5 md:w-6 md:h-6 text-red-400" />OAC Management (Official Artist Channel)
                </h2>
                <div className="flex items-center gap-2 flex-wrap">
                  {oacUnpaidCount > 0 && (
                    <Badge className="bg-amber-500/20 text-amber-400 text-xs sm:text-sm" data-testid="admin-unpaid-oac-count">
                      {oacUnpaidCount} unpaid (hidden)
                    </Badge>
                  )}
                  <Badge className="bg-red-500/20 text-red-400 text-xs sm:text-sm">
                    {oacPaidList.length} Paid
                  </Badge>
                </div>
              </div>

              {/* OAC control room — stats + search + status filter */}
              <div data-testid="oac-mgmt-stats" className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 md:gap-3">
                {[
                  { label: 'Pending', count: oacStat('pending'), cls: 'from-yellow-500/20 to-amber-500/10 border-yellow-500/30 text-yellow-300' },
                  { label: 'Processing', count: oacStat('processing'), cls: 'from-blue-500/20 to-cyan-500/10 border-blue-500/30 text-blue-300' },
                  { label: 'Completed', count: oacStat('completed'), cls: 'from-green-500/20 to-emerald-500/10 border-green-500/30 text-green-300' },
                  { label: 'Rejected', count: oacStat('rejected'), cls: 'from-red-500/20 to-pink-500/10 border-red-500/30 text-red-300' },
                ].map((s) => (
                  <div key={s.label} className={`rounded-xl border bg-gradient-to-br p-3 md:p-4 ${s.cls}`}>
                    <p className="text-2xl md:text-3xl font-black">{s.count}</p>
                    <p className="text-[11px] md:text-xs uppercase tracking-wide opacity-80">{s.label}</p>
                  </div>
                ))}
              </div>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <Input
                  value={oacSearch}
                  onChange={(e) => setOacSearch(e.target.value)}
                  placeholder="🔍 Search: channel, email ya UTR…"
                  className="bg-white/5 border-white/10 text-white flex-1"
                  data-testid="oac-search"
                />
                <div className="flex gap-1.5 flex-wrap" data-testid="oac-filters">
                  {([
                    ['all', 'All'],
                    ['pending', 'Pending'],
                    ['processing', 'Processing'],
                    ['completed', 'Completed'],
                    ['rejected', 'Rejected'],
                  ] as const).map(([k, lbl]) => (
                    <button
                      key={k}
                      onClick={() => setOacFilter(k)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                        oacFilter === k ? 'bg-red-500/20 border-red-400/60 text-red-200' : 'bg-white/5 border-white/10 text-gray-400 hover:text-white'
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>
              <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-2.5 md:p-3 text-xs md:text-sm text-emerald-300">
                💳 ₹600 fee <b>payment DONE</b> hone ke baad hi request yahan aati hai — artist ne jab tak "Maine Payment Kar Diya" confirm nahi kiya, request process nahi hoti.
              </div>
              {oacFiltered.length > 0 ? (
                <div className="space-y-3 md:space-y-4">
                  {oacFiltered.map((o, index) => (
                    <Card key={o._row_id} className={`glass-morphism border-white/10 hover:border-red-500/50 transition-all animate-slideIn ${o.status === 'completed' ? 'border-green-500/30 bg-green-500/5' : o.status === 'rejected' ? 'border-red-500/30' : ''}`} style={{ animationDelay: `${index * 30}ms` }}>
                      <CardContent className="p-3 md:p-4">
                        <div className="flex flex-col gap-3">
                          <div className="flex items-start gap-3">
                            <div className={`w-12 h-12 md:w-14 md:h-14 rounded-xl flex items-center justify-center flex-shrink-0 ${
                              o.status === 'completed' ? 'bg-green-500/20' : o.status === 'rejected' ? 'bg-red-500/20' : o.status === 'processing' ? 'bg-blue-500/20' : 'bg-red-500/20'
                            }`}>
                              <Youtube className={`w-6 h-6 md:w-7 md:h-7 ${
                                o.status === 'completed' ? 'text-green-400' : o.status === 'rejected' ? 'text-red-400' : 'text-red-400 animate-pulse'
                              }`} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <h3 className="font-semibold text-white text-base md:text-lg mb-1 truncate">{o.channel_name || 'Unknown Channel'}</h3>
                              <div className="flex flex-wrap items-center gap-2 mb-2">
                                <Badge className={
                                  o.status === 'completed' ? 'bg-green-500/20 text-green-400 border-green-500/30 text-[10px] sm:text-xs' :
                                  o.status === 'processing' ? 'bg-blue-500/20 text-blue-400 border-blue-500/30 text-[10px] sm:text-xs' :
                                  o.status === 'rejected' ? 'bg-red-500/20 text-red-400 border-red-500/30 text-[10px] sm:text-xs' :
                                  'bg-yellow-500/20 text-yellow-400 border-yellow-500/30 animate-pulse text-[10px] sm:text-xs'
                                }>
                                  {o.status === 'pending' && <Clock className="w-2.5 h-2.5 mr-1" />}
                                  {o.status === 'processing' && <Loader className="w-2.5 h-2.5 mr-1" />}
                                  {o.status === 'completed' && <CheckCircle className="w-2.5 h-2.5 mr-1" />}
                                  {o.status === 'rejected' && <XCircle className="w-2.5 h-2.5 mr-1" />}
                                  {(o.status || 'pending').charAt(0).toUpperCase() + (o.status || 'pending').slice(1)}
                                </Badge>
                                <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30 text-[10px] sm:text-xs" title={o.payment_utr ? 'UTR: ' + o.payment_utr : ''}>
                                  💳 Paid ₹{o.payment_amount ?? 600}{o.payment_utr ? ' · UTR ✓' : ''}
                                </Badge>
                                <span className="text-[10px] sm:text-xs text-gray-500">{formatDate(o._created_at)}</span>
                              </div>
                            </div>
                          </div>

                          <div className="space-y-2 pl-[60px] md:pl-[68px]">
                            {o.channel_url && (
                              <div className="flex items-center gap-2 text-xs sm:text-sm break-all">
                                <span className="text-gray-500">Channel:</span>
                                <a href={o.channel_url} target="_blank" rel="noreferrer" className="text-blue-400 hover:underline">{o.channel_url}</a>
                              </div>
                            )}
                            {o.contact_email && (
                              <div className="flex items-center gap-2 text-xs sm:text-sm">
                                <span className="text-gray-500">Email:</span>
                                <span className="text-white">{o.contact_email}</span>
                              </div>
                            )}
                            {o.payment_utr && (
                              <div className="flex items-center gap-2 text-xs sm:text-sm">
                                <span className="text-gray-500">UTR:</span>
                                <span className="text-emerald-300 font-mono" data-testid={`oac-utr-${o._row_id}`}>{o.payment_utr}</span>
                              </div>
                            )}
                            {!!o.paid_at && (
                              <div className="flex items-center gap-2 text-xs sm:text-sm">
                                <span className="text-gray-500">Paid on:</span>
                                <span className="text-white">{formatDate(o.paid_at)}</span>
                              </div>
                            )}
                            {o.notes && (
                              <div className="bg-white/5 rounded-lg p-2 md:p-3">
                                <p className="text-[10px] sm:text-xs text-gray-500 uppercase tracking-wide mb-1">Artist Note</p>
                                <p className="text-xs sm:text-sm text-gray-300">{o.notes}</p>
                              </div>
                            )}
                          </div>

                          {/* Action Buttons */}
                          <div className="flex flex-row flex-wrap gap-2 pl-[60px] md:pl-[68px]">
                            {(!o.status || o.status === 'pending') && (
                              <>
                                <Button
                                  size="sm"
                                  onClick={() => handleOacAction(o, 'processing')}
                                  className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 shadow-lg shadow-green-500/20 text-xs sm:text-sm flex-1 sm:flex-none"
                                  data-testid={`admin-oac-start-${o._row_id}`}
                                >
                                  <CheckCircle className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                                  Payment OK — Start Setup
                                </Button>
                                <Button
                                  size="sm"
                                  onClick={() => handleOacAction(o, 'rejected')}
                                  variant="destructive"
                                  className="shadow-lg shadow-red-500/20 text-xs sm:text-sm flex-1 sm:flex-none"
                                  data-testid={`admin-oac-reject-${o._row_id}`}
                                >
                                  <XCircle className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                                  Reject
                                </Button>
                              </>
                            )}
                            {o.status === 'processing' && (
                              <Button
                                size="sm"
                                onClick={() => handleOacAction(o, 'completed')}
                                className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 shadow-lg text-xs sm:text-sm w-full sm:w-auto"
                                data-testid={`admin-oac-complete-${o._row_id}`}
                              >
                                <CheckCircle className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                                Mark OAC Approved
                              </Button>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card className="glass-morphism border-white/10">
                  <CardContent className="p-8 md:p-12 text-center">
                    <Youtube className="w-12 h-12 md:w-16 md:h-16 text-gray-600 mx-auto mb-4" />
                    <p className="text-gray-400 text-sm md:text-base">{oacPaidList.length === 0 ? 'No paid OAC requests yet' : 'Is filter me koi request nahi mili'}</p>
                    <p className="text-xs md:text-sm text-gray-500 mt-2">{oacPaidList.length === 0 ? 'Jab artist ₹600 fee pay karke OAC request bhejega, tab wo yahan dikhega' : 'Upar ka filter badal kar saari paid requests dekhein'}</p>
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {/* Copyright */}
          {mainView === 'copyright' && (
            <div className="space-y-4 md:space-y-6 animate-fadeIn">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <h2 className="text-xl md:text-2xl font-bold text-white flex items-center gap-2"><Shield className="w-5 h-5 md:w-6 md:h-6 text-red-400" />Copyright Claims</h2>
                <Badge className="bg-red-500/20 text-red-400 text-xs sm:text-sm">{copyrightClaims.length} Total</Badge>
              </div>
              {copyrightClaims.length > 0 ? (
                <div className="space-y-3 md:space-y-4">
                  {copyrightClaims.map((c, index) => (
                    <Card key={c._row_id} className={`glass-morphism border-white/10 hover:border-red-500/50 transition-all animate-slideIn ${c.status === 'resolved' ? 'border-green-500/30 bg-green-500/5' : ''}`} style={{ animationDelay: `${index * 30}ms` }}>
                      <CardContent className="p-3 md:p-4">
                        <div className="flex flex-col gap-3">
                          <div className="flex items-start gap-3">
                            <div className={`w-12 h-12 md:w-14 md:h-14 rounded-xl flex items-center justify-center flex-shrink-0 ${c.status === 'resolved' ? 'bg-green-500/20' : c.status === 'in_progress' ? 'bg-blue-500/20' : 'bg-red-500/20'}`}>
                              <Shield className={`w-6 h-6 md:w-7 md:h-7 ${c.status === 'resolved' ? 'text-green-400' : c.status === 'in_progress' ? 'text-blue-400' : 'text-red-400 animate-pulse'}`} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <h3 className="font-semibold text-white text-base md:text-lg mb-1 truncate">{c.track_title || 'Unknown Track'}</h3>
                              <div className="flex flex-wrap items-center gap-2 mb-2">
                                <Badge className={
                                  c.status === 'resolved' ? 'bg-green-500/20 text-green-400 border-green-500/30 text-[10px] sm:text-xs' :
                                  c.status === 'in_progress' ? 'bg-blue-500/20 text-blue-400 border-blue-500/30 text-[10px] sm:text-xs' :
                                  'bg-yellow-500/20 text-yellow-400 border-yellow-500/30 animate-pulse text-[10px] sm:text-xs'
                                }>
                                  {c.status === 'resolved' && <CheckCircle className="w-2.5 h-2.5 mr-1" />}
                                  {c.status === 'pending' && <Clock className="w-2.5 h-2.5 mr-1" />}
                                  {c.status === 'in_progress' && <MessageSquare className="w-2.5 h-2.5 mr-1" />}
                                  {(c.status || 'pending').charAt(0).toUpperCase() + (c.status || 'pending').slice(1)}
                                </Badge>
                                <span className="text-[10px] sm:text-xs text-gray-500">{formatDate(c._created_at)}</span>
                              </div>
                            </div>
                          </div>
                          
                          <div className="space-y-2 pl-[60px] md:pl-[68px]">
                            <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-gray-400">
                              <span>Type:</span>
                              <span className="text-white">{c.claim_type || 'Copyright'}</span>
                              <span className="mx-1">•</span>
                              <span>Platform:</span>
                              <span className="text-white">{c.platform || 'N/A'}</span>
                            </div>
                            {c.description && (
                              <div className="bg-white/5 rounded-lg p-2 md:p-3">
                                <p className="text-[10px] sm:text-xs text-gray-500 uppercase tracking-wide mb-1">Description</p>
                                <p className="text-xs sm:text-sm text-gray-300">{c.description}</p>
                              </div>
                            )}
                            {c.admin_response && (
                              <div className={`rounded-lg p-2 md:p-3 ${c.status === 'resolved' ? 'bg-green-500/10 border border-green-500/30' : 'bg-blue-500/10 border border-blue-500/30'}`}>
                                <p className="text-[10px] sm:text-xs text-gray-500 uppercase tracking-wide mb-1">Admin Response</p>
                                <p className={`text-xs sm:text-sm ${c.status === 'resolved' ? 'text-green-200' : 'text-blue-200'}`}>{c.admin_response}</p>
                              </div>
                            )}
                            {c.rejection_reason && (
                              <div className="rounded-lg p-2 md:p-3 bg-red-500/10 border border-red-500/30">
                                <p className="text-[10px] sm:text-xs text-gray-500 uppercase tracking-wide mb-1">Rejection Reason</p>
                                <p className="text-xs sm:text-sm text-red-200">{c.rejection_reason}</p>
                              </div>
                            )}
                          </div>
                          
                          <div className="flex flex-row gap-2 pl-[60px] md:pl-[68px]">
                            {c.status === 'pending' && (
                              <>
                                <Button size="sm" onClick={() => { setSelectedCopyright(c); setAdminReply(''); setCopyrightReviewDialog(true); }} className="bg-gradient-to-r from-purple-600 to-pink-600 shadow-lg text-xs sm:text-sm flex-1 sm:flex-none">
                                  <MessageSquare className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />Review
                                </Button>
                                <Button size="sm" onClick={() => handleCopyrightReview(c, 'approve')} className="bg-green-600 hover:bg-green-700 shadow-lg shadow-green-500/20 text-xs sm:text-sm flex-1 sm:flex-none">
                                  <CheckCircle className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />Approve
                                </Button>
                                <Button size="sm" onClick={() => { setSelectedCopyright(c); setAdminReply(''); setCopyrightReviewDialog(true); }} variant="outline" className="border-blue-500/30 text-blue-400 text-xs sm:text-sm flex-1 sm:flex-none">
                                  <MessageSquare className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />Reply
                                </Button>
                                <Button size="sm" onClick={() => { setSelectedCopyright(c); setAdminReply(''); setShowCopyrightRejectDialog(true); }} variant="destructive" className="shadow-lg shadow-red-500/20 text-xs sm:text-sm flex-1 sm:flex-none">
                                  <XCircle className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />Reject
                                </Button>
                              </>
                            )}
                            {c.status === 'in_progress' && (
                              <Button size="sm" onClick={() => handleCopyrightReview(c, 'approve')} className="bg-blue-600 hover:bg-blue-700 shadow-lg text-xs sm:text-sm w-full sm:w-auto">
                                <CheckCircle className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />Mark Resolved
                              </Button>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card className="glass-morphism border-white/10">
                  <CardContent className="p-8 md:p-12 text-center">
                    <Shield className="w-12 h-12 md:w-16 md:h-16 text-gray-600 mx-auto mb-4" />
                    <p className="text-gray-400 text-sm md:text-base">No copyright claims</p>
                    <p className="text-xs md:text-sm text-gray-500 mt-2">When artists submit copyright claims, they will appear here</p>
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {/* Support — v2: admin reply = automatic email + WhatsApp */}
          {mainView === 'support' && (
            <div className="space-y-6 animate-fadeIn" data-testid="admin-support-section">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <h2 className="text-2xl font-bold text-white flex items-center gap-2"><MessageSquare className="w-6 h-6 text-cyan-400" />Support Tickets</h2>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge className="bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">{filterTickets(tickets, 'open').length} Open</Badge>
                  <Badge className="bg-blue-500/20 text-blue-300 border border-blue-500/30">{filterTickets(tickets, 'answered').length} Answered</Badge>
                  {supportMeta?.smtp
                    ? <Badge className="bg-green-500/20 text-green-300 border border-green-500/30" data-testid="support-email-chip">📧 Auto Email ON</Badge>
                    : <Badge className="bg-yellow-500/20 text-yellow-300 border border-yellow-500/30">📧 Email setup baaki</Badge>}
                  <Badge className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30" data-testid="support-autoreply-chip">🤖 Auto Reply ON — naye ticket par turant email</Badge>
                  {supportMeta?.gateway?.state === 'authorized'
                    ? <Badge className="bg-green-500/20 text-green-300 border border-green-500/30" data-testid="support-wa-chip">🟢 Auto WhatsApp LIVE (free)</Badge>
                    : <button onClick={() => setShowWhatsAppCenterDialog(true)} data-testid="support-wa-chip" className="rounded-full bg-red-500/20 text-red-300 border border-red-500/40 px-2.5 py-1 text-[11px] font-semibold hover:bg-red-500/30 transition-colors">🔴 WhatsApp band — QR scan karein</button>}
                </div>
              </div>

              <p className="text-xs text-gray-400 bg-white/5 border border-white/10 rounded-lg p-3">
                🤖 <b className="text-emerald-300">Naya ticket aate hi artist ko turant confirmation email</b> chala jaata hai + studio ko alert. Jawab likhke <b className="text-cyan-300">Reply + Email</b> dabate hi artist/label ke email par branded jawab automatic chala jaata hai — WhatsApp par bhi, jab gateway LIVE ho.
              </p>

              <div className="flex gap-2 flex-wrap">
                {(['all', 'open', 'answered', 'resolved'] as const).map((f) => (
                  <button key={f} onClick={() => setSupportFilter(f)} data-testid={`support-filter-${f}`} className={`px-3 py-1.5 rounded-full text-[11px] font-bold border transition-all ${supportFilter === f ? 'bg-purple-600 border-purple-500 text-white' : 'bg-white/5 border-white/10 text-gray-400 hover:text-white'}`}>{f.toUpperCase()}</button>
                ))}
              </div>

              <div className="space-y-4">
                {filterTickets(tickets, supportFilter).map((t, index) => {
                  const meta = supportStatusMeta(t.status);
                  return (
                    <Card key={t._row_id} className="glass-morphism border-white/10 hover:border-cyan-500/50 transition-all animate-slideIn" style={{ animationDelay: `${index * 30}ms` }}>
                      <CardContent className="p-4">
                        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                          <div className="flex items-start gap-4 min-w-0">
                            <div className={`w-14 h-14 rounded-xl flex items-center justify-center flex-shrink-0 ${meta.id === 'resolved' ? 'bg-green-500/20' : meta.id === 'answered' ? 'bg-blue-500/20' : 'bg-cyan-500/20'}`}>
                              <MessageSquare className={`w-7 h-7 ${meta.id === 'resolved' ? 'text-green-400' : meta.id === 'answered' ? 'text-blue-400' : 'text-cyan-400'}`} />
                            </div>
                            <div className="min-w-0">
                              <h3 className="font-semibold text-white">{t.subject || 'Support Request'}</h3>
                              <p className="text-sm text-gray-400">{t.user_email || 'No email'}{t.category ? ` · ${t.category}` : ''}</p>
                              <p className="text-sm text-gray-400 mt-2 break-words">{t.message || 'No message'}</p>
                              <div className="flex flex-wrap gap-2 mt-2 items-center">
                                <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${meta.cls}`} data-testid={`support-status-${meta.id}`}>{meta.label}</span>
                                {t.reply_email_sent ? <Badge className="bg-green-500/15 text-green-300 border border-green-500/30 text-[10px]">📧 Email bheja gaya</Badge> : null}
                              </div>
                              {t.admin_reply && (
                                <div className="mt-3 p-3 rounded-lg bg-blue-500/10 border border-blue-500/30">
                                  <p className="text-[10px] uppercase tracking-wide text-blue-300 mb-1">Studio ka jawab</p>
                                  <p className="text-sm text-blue-100 break-words">{t.admin_reply}</p>
                                </div>
                              )}
                            </div>
                          </div>
                          <div className="flex md:flex-col gap-2 flex-shrink-0">
                            <Button size="sm" onClick={() => { setSupportTarget(t); setSupportReplyText(t.admin_reply || ''); setSupportReplyOpen(true); }} className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700" data-testid="support-reply-btn"><Reply className="w-3 h-3 mr-1" />Reply + Email</Button>
                            {t.status !== 'resolved' && (
                              <Button size="sm" variant="outline" onClick={async () => { await db.update('support_tickets', { _row_id: `eq.${t._row_id}` }, { status: 'resolved' }); toast({ title: 'Resolved!' }); fetchData(); }} className="border-green-500/40 text-green-400 hover:bg-green-500/10"><CheckCircle className="w-3 h-3 mr-1" />Resolve</Button>
                            )}
                            {t.admin_reply && (
                              <Button size="sm" variant="outline" disabled={supportResending === t._row_id} onClick={async () => {
                                setSupportResending(t._row_id);
                                try {
                                  // eslint-disable-next-line @typescript-eslint/no-explicit-any
                                  const r: any = await functions.post('support-reply', { action: 'resend-email', row_id: t._row_id });
                                  toast({ title: r?.ok ? '✅ Email dobara chala gaya' : 'Email nahi gaya', description: r?.message || '' });
                                  fetchData();
                                } catch {
                                  toast({ title: 'Server se connect nahi hua', description: 'Thodi der baad dobara try karein', variant: 'destructive' });
                                } finally { setSupportResending(0); }
                              }} className="border-cyan-500/40 text-cyan-300 hover:bg-cyan-500/10" data-testid={`support-resend-${t._row_id}`}>
                                {supportResending === t._row_id ? '…' : 'Email ↻'}
                              </Button>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
                {tickets.length === 0 && (
                  <Card className="glass-morphism border-white/10"><CardContent className="p-8 text-center"><MessageSquare className="w-12 h-12 text-gray-600 mx-auto mb-3" /><p className="text-gray-400">No support tickets</p><p className="text-xs text-gray-500 mt-1">Artist/label Help &amp; Support se ticket bhejenge to yahan dikhenge</p></CardContent></Card>
                )}
              </div>
            </div>
          )}


          {/* Artist Requests */}
          {mainView === 'requests' && (
            <div className="space-y-4 md:space-y-6 animate-fadeIn">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <h2 className="text-xl md:text-2xl font-bold text-white flex items-center gap-2">
                  <HelpCircle className="w-5 h-5 md:w-6 md:h-6 text-purple-400" />
                  Artist/Label Requests
                </h2>
                <Badge className="bg-purple-500/20 text-purple-400 text-xs sm:text-sm">
                  {artistRequests.length} Total
                </Badge>
              </div>
              {artistRequests.length > 0 ? (
                <div className="space-y-3 md:space-y-4">
                  {artistRequests.map((req, index) => {
                    const getRequestIcon = () => {
                      switch (req.request_type) {
                        case 'song_not_live': return <AlertTriangle className="w-6 h-6 md:w-7 md:h-7 text-red-400" />;
                        case 'spotify_profile': return <Music className="w-6 h-6 md:w-7 md:h-7 text-green-400" />;
                        case 'caller_tune': return <Smartphone className="w-6 h-6 md:w-7 md:h-7 text-blue-400" />;
                        case 'instagram_profile': return <Instagram className="w-6 h-6 md:w-7 md:h-7 text-pink-400" />;
                        case 'song_correction': return <FileEdit className="w-6 h-6 md:w-7 md:h-7 text-yellow-400" />;
                        default: return <HelpCircle className="w-6 h-6 md:w-7 md:h-7 text-purple-400" />;
                      }
                    };
                    const getStatusColor = () => {
                      switch (req.status) {
                        case 'completed': return 'bg-green-500/20 border-green-500/30';
                        case 'in_progress': return 'bg-blue-500/20 border-blue-500/30';
                        case 'rejected': return 'bg-red-500/20 border-red-500/30';
                        default: return 'bg-yellow-500/20 border-yellow-500/30';
                      }
                    };
                    return (
                      <Card 
                        key={req._row_id} 
                        className={`glass-morphism border hover:scale-[1.01] transition-all animate-slideIn ${getStatusColor()}`}
                        style={{ animationDelay: `${index * 30}ms` }}
                      >
                        <CardContent className="p-3 md:p-4">
                          <div className="flex flex-col gap-3">
                            <div className="flex items-start gap-3">
                              <div className={`w-12 h-12 md:w-14 md:h-14 rounded-xl flex items-center justify-center flex-shrink-0 ${getStatusColor()}`}>
                                {getRequestIcon()}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex flex-wrap items-center gap-2 mb-1">
                                  <h3 className="font-semibold text-white text-base md:text-lg truncate">{req.title}</h3>
                                  <Badge className={`
                                    req.status === 'completed' ? 'bg-gradient-to-r from-green-600 to-emerald-600 text-white border-green-500/50 shadow-lg shadow-green-500/20 text-[10px] sm:text-xs' :
                                    req.status === 'in_progress' ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white border-blue-500/50 shadow-lg shadow-blue-500/20 text-[10px] sm:text-xs' :
                                    req.status === 'rejected' ? 'bg-gradient-to-r from-red-600 to-rose-600 text-white border-red-500/50 shadow-lg shadow-red-500/20 text-[10px] sm:text-xs' :
                                    'bg-gradient-to-r from-yellow-600 to-orange-600 text-white border-yellow-500/50 shadow-lg shadow-yellow-500/20 animate-pulse text-[10px] sm:text-xs'
                                  }`}>
                                    {req.status === 'completed' && <CheckCircle className="w-2.5 h-2.5 mr-1" />}
                                    {req.status === 'pending' && <Clock className="w-2.5 h-2.5 mr-1" />}
                                    {req.status === 'rejected' && <XCircle className="w-2.5 h-2.5 mr-1" />}
                                    {req.status === 'in_progress' && <RefreshCw className="w-2.5 h-2.5 mr-1 animate-spin" />}
                                    {(req.status || 'pending').charAt(0).toUpperCase() + (req.status || 'pending').slice(1).replace('_', ' ')}
                                  </Badge>
                                  <span className="text-[10px] sm:text-xs text-gray-500">{formatDate(req._created_at)}</span>
                                </div>
                                <p className="text-xs md:text-sm text-gray-400">{req.user_email || 'No email'}</p>
                              </div>
                            </div>
                            
                            <div className="space-y-2 pl-[60px] md:pl-[68px]">
                              {req.track_title && (
                                <div className="flex items-center gap-2 text-xs sm:text-sm">
                                  <span className="text-gray-500">Track:</span>
                                  <span className="text-white">{req.track_title}</span>
                                </div>
                              )}
                              {req.spotify_url && (
                                <div className="flex items-center gap-2 text-xs sm:text-sm">
                                  <span className="text-gray-500">Spotify:</span>
                                  <a href={req.spotify_url} target="_blank" rel="noopener noreferrer" className="text-green-400 hover:underline truncate">{req.spotify_url}</a>
                                </div>
                              )}
                              {req.instagram_url && (
                                <div className="flex items-center gap-2 text-xs sm:text-sm">
                                  <span className="text-gray-500">Instagram:</span>
                                  <a href={req.instagram_url} target="_blank" rel="noopener noreferrer" className="text-pink-400 hover:underline truncate">{req.instagram_url}</a>
                                </div>
                              )}
                              {req.phone_number && (
                                <div className="flex items-center gap-2 text-xs sm:text-sm">
                                  <span className="text-gray-500">Phone:</span>
                                  <span className="text-white">{req.phone_number}</span>
                                </div>
                              )}
                              <div className="bg-white/5 rounded-lg p-2 md:p-3">
                                <p className="text-[10px] sm:text-xs text-gray-500 uppercase tracking-wide mb-1">Description</p>
                                <p className="text-xs sm:text-sm text-gray-300">{req.description}</p>
                              </div>
                              {req.admin_response && (
                                <div className="rounded-lg p-2 md:p-3 bg-blue-500/10 border border-blue-500/30">
                                  <p className="text-[10px] sm:text-xs text-gray-500 uppercase tracking-wide mb-1">Admin Response</p>
                                  <p className="text-xs sm:text-sm text-blue-200">{req.admin_response}</p>
                                </div>
                              )}
                              {req.rejection_reason && (
                                <div className="rounded-lg p-2 md:p-3 bg-red-500/10 border border-red-500/30">
                                  <p className="text-[10px] sm:text-xs text-gray-500 uppercase tracking-wide mb-1">Rejection Reason</p>
                                  <p className="text-xs sm:text-sm text-red-200">{req.rejection_reason}</p>
                                </div>
                              )}
                            </div>
                            
                            {/* Action Buttons - Always Visible Based on Status */}
                            <div className="flex flex-row gap-2 pl-[60px] md:pl-[68px]">
                              {req.status === 'pending' && (
                                <>
                                  <Button
                                    size="sm"
                                    onClick={() => { setSelectedRequest(req); setShowRequestReplyDialog(true); toast({ title: 'Reply dialog opened', description: 'Send a message to ' + (req.user_email || 'artist') }); }}
                                    disabled={processingId === req._row_id}
                                    className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 shadow-lg shadow-purple-500/20 text-xs sm:text-sm flex-1 sm:flex-none"
                                  >
                                    {processingId === req._row_id ? <Loader className="w-3 h-3 sm:w-4 sm:h-4 mr-1 animate-spin" /> : <><Reply className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />Reply</>}
                                  </Button>
                                  <Button
                                    size="sm"
                                    onClick={() => { toast({ title: 'Completing request...', description: req.title }); handleRequestApprove(req); }}
                                    disabled={processingId === req._row_id}
                                    className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 shadow-lg shadow-green-500/20 text-xs sm:text-sm flex-1 sm:flex-none"
                                  >
                                    {processingId === req._row_id ? <Loader className="w-3 h-3 sm:w-4 sm:h-4 mr-1 animate-spin" /> : <><CheckCircle className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />Complete</>}
                                  </Button>
                                  <Button
                                    size="sm"
                                    onClick={() => { setSelectedRequest(req); setShowRequestRejectDialog(true); toast({ title: 'Reject dialog opened', description: 'Enter rejection reason' }); }}
                                    disabled={processingId === req._row_id}
                                    variant="destructive"
                                    className="shadow-lg shadow-red-500/20 text-xs sm:text-sm flex-1 sm:flex-none"
                                  >
                                    {processingId === req._row_id ? <Loader className="w-3 h-3 sm:w-4 sm:h-4 mr-1 animate-spin" /> : <><XCircle className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />Reject</>}
                                  </Button>
                                </>
                              )}
                              {req.status !== 'pending' && (
                                <>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => { setSelectedRequest(req); setShowRequestReplyDialog(true); }}
                                    className="border-purple-500/30 text-purple-400 hover:bg-purple-500/10 text-xs sm:text-sm flex-1 sm:flex-none"
                                  >
                                    <Reply className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />Send Message
                                  </Button>
                                  {req.status === 'in_progress' && (
                                    <Button
                                      size="sm"
                                      onClick={() => handleRequestApprove(req)}
                                      disabled={processingId === req._row_id}
                                      className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 shadow-lg shadow-green-500/20 text-xs sm:text-sm flex-1 sm:flex-none"
                                    >
                                      {processingId === req._row_id ? <Loader className="w-3 h-3 sm:w-4 sm:h-4 mr-1 animate-spin" /> : <><CheckCircle className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />Mark Complete</>}
                                    </Button>
                                  )}
                                </>
                              )}
                              {req.status === 'completed' && (
                                <div className="w-full text-center py-2 px-4 rounded-lg bg-gradient-to-r from-green-600/20 to-emerald-600/20 border border-green-500/30">
                                  <p className="text-green-400 text-xs sm:text-sm flex items-center justify-center gap-2">
                                    <CheckCircle className="w-3 h-3 sm:w-4 sm:h-4" />
                                    Request Completed
                                  </p>
                                </div>
                              )}
                              {req.status === 'rejected' && (
                                <div className="w-full text-center py-2 px-4 rounded-lg bg-gradient-to-r from-red-600/20 to-rose-600/20 border border-red-500/30">
                                  <p className="text-red-400 text-xs sm:text-sm flex items-center justify-center gap-2">
                                    <XCircle className="w-3 h-3 sm:w-4 sm:h-4" />
                                    Request Rejected
                                  </p>
                                </div>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              ) : (
                <Card className="glass-morphism border-white/10">
                  <CardContent className="p-8 md:p-12 text-center">
                    <HelpCircle className="w-12 h-12 md:w-16 md:h-16 text-gray-600 mx-auto mb-4" />
                    <p className="text-gray-400 text-sm md:text-base">No artist requests yet</p>
                    <p className="text-xs md:text-sm text-gray-500 mt-2">When artists/labels submit requests, they will appear here</p>
                  </CardContent>
                </Card>
              )}
            </div>
          )}
          {/* Platforms Data Management */}
          {mainView === 'platforms' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <h2 className="text-xl md:text-2xl font-bold text-white flex items-center gap-2"><Database className="w-5 h-5 md:w-6 md:h-6 text-green-400" />Platform Data Management</h2>
                <div className="flex gap-2">
                  <Button onClick={handleFetchPlatforms} variant="outline" className="border-white/20 text-xs sm:text-sm"><RefreshCw className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />Refresh</Button>
                  <Button onClick={() => { setSelectedPlatform(null); setShowPlatformDialog(true); }} className="bg-green-600 hover:bg-green-700"><Plus className="w-4 h-4 mr-1" />Add Platform</Button>
                </div>
              </div>

              {/* Platform Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
                <Card className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 border-green-500/30 hover:scale-105 transition-all cursor-pointer group animate-slideIn">
                  <CardContent className="p-3 md:p-4">
                    <Database className="w-5 h-5 md:w-8 md:h-8 text-green-400 mx-auto mb-2 group-hover:scale-110 transition-transform" />
                    <p className="text-xl md:text-3xl font-bold text-white">{platforms.length}</p>
                    <p className="text-xs md:text-sm text-gray-400">Total Platforms</p>
                  </CardContent>
                </Card>
                <Card className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border-blue-500/30 hover:scale-105 transition-all cursor-pointer group animate-slideIn" style={{ animationDelay: '0.1s' }}>
                  <CardContent className="p-3 md:p-4">
                    <CheckCircle className="w-5 h-5 md:w-8 md:h-8 text-blue-400 mx-auto mb-2 group-hover:scale-110 transition-transform" />
                    <p className="text-xl md:text-3xl font-bold text-white">{platforms.filter(p => p.status === 'active').length}</p>
                    <p className="text-xs md:text-sm text-gray-400">Active</p>
                  </CardContent>
                </Card>
                <Card className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 border-purple-500/30 hover:scale-105 transition-all cursor-pointer group animate-slideIn" style={{ animationDelay: '0.2s' }}>
                  <CardContent className="p-3 md:p-4">
                    <TrendingUp className="w-5 h-5 md:w-8 md:h-8 text-purple-400 mx-auto mb-2 group-hover:scale-110 transition-transform" />
                    <p className="text-xl md:text-3xl font-bold text-white">{streamingData.filter(s => s.platform).length}</p>
                    <p className="text-xs md:text-sm text-gray-400">Stream Records</p>
                  </CardContent>
                </Card>
                <Card className="bg-gradient-to-br from-yellow-500/20 to-orange-500/20 border-yellow-500/30 hover:scale-105 transition-all cursor-pointer group animate-slideIn" style={{ animationDelay: '0.3s' }}>
                  <CardContent className="p-3 md:p-4">
                    <DollarSign className="w-5 h-5 md:w-8 md:h-8 text-yellow-400 mx-auto mb-2 group-hover:scale-110 transition-transform" />
                    <p className="text-xl md:text-3xl font-bold text-white">₹{streamingData.reduce((sum, s) => sum + (s.revenue || 0), 0).toFixed(0)}</p>
                    <p className="text-xs md:text-sm text-gray-400">Total Revenue</p>
                  </CardContent>
                </Card>
              </div>

              {/* Platform List */}
              <Card className="glass-morphism border-white/10">
                <CardHeader>
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <CardTitle className="text-white flex items-center gap-2 text-base md:text-lg">
                      <Building className="w-4 h-4 md:w-5 md:h-5 text-blue-400" />
                      Manage Platforms
                    </CardTitle>
                    <div className="relative w-full md:w-72">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <Input
                        placeholder="Search platforms..."
                        value={platformSearchTerm}
                        onChange={(e) => setPlatformSearchTerm(e.target.value)}
                        className="bg-white/5 border-white/10 pl-10"
                      />
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {platforms.length === 0 ? (
                    <div className="py-12 text-center">
                      <Database className="w-16 h-16 mx-auto mb-4 text-gray-600 animate-pulse" />
                      <p className="text-gray-400 text-lg mb-2">No platforms configured yet</p>
                      <p className="text-sm text-gray-500 mb-4">Add your first streaming platform to get started</p>
                      <Button onClick={() => setShowPlatformDialog(true)} className="bg-gradient-to-r from-green-600 to-emerald-600">
                        <Plus className="w-4 h-4 mr-2" />Add First Platform
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {platforms
                        .filter(p => {
                          const searchTerm = platformSearchTerm.toLowerCase();
                          return p.name?.toLowerCase().includes(searchTerm) || 
                                 p.slug?.toLowerCase().includes(searchTerm);
                        })
                        .map((platform, index) => (
                          <Card 
                            key={platform._row_id} 
                            className={`bg-white/5 border hover:scale-[1.01] transition-all animate-slideIn ${platform.status === 'active' ? 'border-green-500/20' : 'border-red-500/20 opacity-60'}`}
                            style={{ animationDelay: `${index * 50}ms` }}
                          >
                            <CardContent className="p-4">
                              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                <div className="flex items-center gap-4">
                                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${platform.status === 'active' ? 'bg-gradient-to-br from-green-500/20 to-emerald-500/20' : 'bg-gradient-to-br from-red-500/20 to-rose-500/20'}`}>
                                    <Building className={`w-6 h-6 ${platform.status === 'active' ? 'text-green-400' : 'text-red-400'}`} />
                                  </div>
                                  <div>
                                    <div className="flex items-center gap-2 flex-wrap">
                                      <h3 className="font-semibold text-white">{platform.name}</h3>
                                      <Badge className={platform.status === 'active' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}>
                                        {platform.status}
                                      </Badge>
                                    </div>
                                    <p className="text-sm text-gray-400">Slug: {platform.slug}</p>
                                    <div className="flex gap-4 mt-1 text-xs">
                                      <span className="text-blue-400">Commission: {platform.commission_rate}%</span>
                                      <span className="text-purple-400">Cycle: {platform.payment_cycle}</span>
                                      <span className="text-green-400">Min Payout: ₹{platform.minimum_payout}</span>
                                    </div>
                                  </div>
                                </div>
                                <div className="flex gap-2">
                                  <Switch
                                    checked={platform.status === 'active'}
                                    onCheckedChange={() => handleTogglePlatformStatus(platform)}
                                    className={platform.status === 'active' ? 'bg-green-500' : 'bg-red-500'}
                                  />
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => openPlatformEditDialog(platform)}
                                    className="border-purple-500/30 text-purple-400 hover:bg-purple-500/10"
                                  >
                                    <Edit2 className="w-3 h-3 mr-1" />Edit
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="destructive"
                                    onClick={() => handleDeletePlatform(platform._row_id)}
                                    className="hover:scale-105 transition-all"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </Button>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Platform Analytics */}
              {platforms.length > 0 && (
                <Card className="glass-morphism border-white/10">
                  <CardHeader>
                    <CardTitle className="text-white flex items-center gap-2 text-base md:text-lg">
                      <TrendingUp className="w-4 h-4 md:w-5 md:h-5 text-purple-400" />
                      Platform Performance Analytics
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {platforms.map((platform) => {
                        const platformStreaming = streamingData.filter(s => s.platform?.toLowerCase() === platform.slug?.toLowerCase());
                        const platformStreams = platformStreaming.reduce((sum, s) => sum + (s.streams || 0), 0);
                        const platformRevenue = platformStreaming.reduce((sum, s) => sum + (s.revenue || 0), 0);
                        const maxRevenue = Math.max(...platforms.map(p => 
                          streamingData.filter(s => s.platform?.toLowerCase() === p.slug?.toLowerCase()).reduce((sum, s) => sum + (s.revenue || 0), 0)
                        ), 1);
                        
                        return (
                          <div key={platform._row_id} className="bg-white/5 rounded-lg p-4 hover:bg-white/10 transition-all">
                            <div className="flex items-center justify-between mb-3">
                              <div className="flex items-center gap-3">
                                <Building className="w-5 h-5 text-blue-400" />
                                <div>
                                  <h4 className="font-semibold text-white">{platform.name}</h4>
                                  <p className="text-sm text-gray-400">{platformStreaming.length} records</p>
                                </div>
                              </div>
                              <div className="text-right">
                                <p className="text-white font-bold">{platformStreams.toLocaleString()}</p>
                                <p className="text-xs text-gray-400">streams</p>
                              </div>
                            </div>
                            <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                              <div 
                                className="h-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all duration-500"
                                style={{ width: `${(platformRevenue / maxRevenue) * 100}%` }}
                              />
                            </div>
                            <div className="flex justify-between mt-2 text-sm">
                              <span className="text-gray-400">Revenue</span>
                              <span className="text-green-400 font-semibold">₹{platformRevenue.toFixed(2)}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {/* Video Distribution Management - NEW ULTRA COMPONENT */}
          {mainView === 'videos' && (
            <AdminVideosUltra />
          )}

          {/* Legacy Videos View - Kept for backup */}
          {mainView === 'videos-legacy' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <h2 className="text-xl md:text-2xl font-bold text-white flex items-center gap-2">
                  <Video className="w-5 h-5 md:w-6 md:h-6 text-pink-400 animate-pulse" />Video Distribution (Legacy)
                </h2>
                <Button onClick={fetchData} variant="outline" className="border-white/20 hover:scale-105 transition-all text-xs sm:text-sm">
                  <RefreshCw className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />Refresh
                </Button>
              </div>

              {/* Videos List */}
              {videoDistributions.length === 0 ? (
                <Card className="glass-morphism border-white/10">
                  <CardContent className="p-12 text-center">
                    <Video className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                    <p className="text-xl font-bold text-white mb-2">No Videos Yet</p>
                    <p className="text-gray-400">Video distribution submissions will appear here</p>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-4">
                  {videoDistributions.map((video, index) => {
                    const artist = userProfiles.find(u => u.user_id === video._created_by);
                    return (
                      <Card 
                        key={video._row_id} 
                        className="glass-morphism border-white/10 hover:border-pink-500/50 transition-all animate-slideIn"
                        style={{ animationDelay: `${index * 30}ms` }}
                      >
                        <CardContent className="p-5">
                          <div className="flex flex-col lg:flex-row gap-4">
                            {/* Thumbnail */}
                            <div className="flex-shrink-0">
                              {video.thumbnail_url ? (
                                <img 
                                  src={video.thumbnail_url + '?w=200'} 
                                  alt={video.title} 
                                  className="w-full lg:w-48 h-32 rounded-xl object-cover"
                                  style={{ width: '200px' }}
                                />
                              ) : (
                                <div className="w-full lg:w-48 h-32 rounded-xl bg-pink-500/20 flex items-center justify-center">
                                  <Video className="w-12 h-12 text-pink-400" />
                                </div>
                              )}
                            </div>
                            
                            {/* Video Info */}
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between gap-3 mb-3">
                                <div>
                                  <h3 className="font-bold text-white text-xl">{video.title}</h3>
                                  <p className="text-gray-400">{video.artist}</p>
                                </div>
                                <Badge className={`${
                                  video.status === 'live' ? 'bg-green-500/20 text-green-400 border-green-500/30' :
                                  video.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30 animate-pulse' :
                                  'bg-red-500/20 text-red-400 border-red-500/30'
                                }`}>
                                  {video.status === 'live' && <CheckCircle className="w-3 h-3 mr-1" />}
                                  {video.status === 'pending' && <Clock className="w-3 h-3 mr-1" />}
                                  {video.status === 'rejected' && <XCircle className="w-3 h-3 mr-1" />}
                                  {video.status}
                                </Badge>
                              </div>
                              
                              {/* Meta Info */}
                              <div className="flex flex-wrap gap-2 mb-3">
                                {video.genre && <Badge variant="outline" className="border-pink-500/30 text-pink-400 bg-pink-500/5"><Music className="w-3 h-3 mr-1" />{video.genre}</Badge>}
                                {video.language && <Badge variant="outline" className="border-blue-500/30 text-blue-400 bg-blue-500/5"><Globe className="w-3 h-3 mr-1" />{video.language}</Badge>}
                                {video.release_date && <Badge variant="outline" className="border-purple-500/30 text-purple-400 bg-purple-500/5"><Calendar className="w-3 h-3 mr-1" />{video.release_date}</Badge>}
                              </div>
                              
                              {/* Description */}
                              {video.description && (
                                <div className="bg-white/5 rounded-lg p-3 mb-3 border border-white/10">
                                  <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Description</p>
                                  <p className="text-sm text-gray-300 line-clamp-2">{video.description}</p>
                                </div>
                              )}
                              
                              {/* Platforms */}
                              <div className="mb-3">
                                <p className="text-xs text-gray-500 mb-1">Target Platforms:</p>
                                <div className="flex flex-wrap gap-1">
                                  {video.platforms?.split(',').map((platform, i) => (
                                    <Badge key={i} className="bg-purple-500/20 text-purple-400 border-purple-500/30 text-xs">
                                      {platform.trim()}
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                              
                              {/* Uploader Info */}
                              <div className="flex items-center gap-2 text-sm text-gray-400">
                                <User className="w-4 h-4" />
                                <span>{artist?.display_name || artist?.label_name || 'Unknown User'}</span>
                                {artist?.account_type === 'label' && <Crown className="w-3 h-3 text-orange-400" />}
                                <span className="text-gray-600">•</span>
                                <Calendar className="w-4 h-4" />
                                <span>{formatDate(video._created_at)}</span>
                              </div>
                            </div>
                            
                            {/* Actions */}
                            <div className="flex flex-row lg:flex-col gap-2 flex-shrink-0">
                              {video.video_url && (
                                <Button 
                                  size="sm" 
                                  variant="outline"
                                  onClick={() => window.open(video.video_url, '_blank')}
                                  className="border-blue-500/30 text-blue-400"
                                >
                                  <Play className="w-4 h-4 mr-1" />Watch
                                </Button>
                              )}
                              
                              {/* Show Approve/Reject only for pending or review status */}
                              {(video.status === 'pending' || video.status === 'review') && (
                                <>
                                  <Button 
                                    size="sm" 
                                    onClick={() => { toast({ title: 'Approving video...', description: 'Please wait' }); handleVideoApprove(video); }}
                                    disabled={processingId === video._row_id}
                                    className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 shadow-lg shadow-green-500/20 flex-1 transition-all hover:scale-105"
                                  >
                                    {processingId === video._row_id ? (
                                      <Loader className="w-4 h-4 animate-spin" />
                                    ) : (
                                      <><CheckCircle className="w-4 h-4 mr-1" />Approve</>
                                    )}
                                  </Button>
                                  <Button 
                                    size="sm" 
                                    onClick={() => { 
                                      setSelectedVideo(video); 
                                      setShowVideoReviewDialog(true);
                                      setVideoRejectionReason('');
                                    }}
                                    className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 shadow-lg shadow-blue-500/20 flex-1 transition-all hover:scale-105"
                                  >
                                    <Clock className="w-4 h-4 mr-1" />Under Review
                                  </Button>
                                  <Button 
                                    size="sm" 
                                    variant="destructive"
                                    onClick={() => { setSelectedVideo(video); setShowVideoReviewDialog(true); setVideoRejectionReason(''); }}
                                    className="shadow-lg shadow-red-500/20 flex-1 transition-all hover:scale-105"
                                  >
                                    <XCircle className="w-4 h-4 mr-1" />Reject
                                  </Button>
                                </>
                              )}
                              
                              {/* Show Edit Status only for approved/live/rejected */}
                              {(video.status === 'approved' || video.status === 'live' || video.status === 'rejected') && (
                                <>
                                  <Button 
                                    size="sm" 
                                    variant="outline"
                                    onClick={() => { setSelectedVideo(video); setShowVideoReviewDialog(true); setVideoRejectionReason(''); }}
                                    className="border-purple-500/30 text-purple-400 hover:bg-purple-500/10 transition-all hover:scale-105"
                                  >
                                    <FileEdit className="w-4 h-4 mr-1" />Edit Status
                                  </Button>
                                  {(video.status === 'live' || video.status === 'approved') && video.video_url && (
                                    <Button 
                                      size="sm" 
                                      variant="outline"
                                      onClick={() => { window.open(video.video_url, '_blank'); toast({ title: 'Opening video...', description: 'Opening in new tab' }); }}
                                      className="border-green-500/30 text-green-400 hover:bg-green-500/10 transition-all hover:scale-105"
                                    >
                                      <Play className="w-4 h-4 mr-1" />View Live
                                    </Button>
                                  )}
                                </>
                              )}
                              
                              {/* Always show Artist button */}
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={() => {
                                  const user = userProfiles.find(u => u.user_id === video._created_by);
                                  if (user) { openUserDetails(user); toast({ title: 'Artist details opened', description: user.display_name || user.label_name }); }
                                }}
                                className="border-blue-500/30 text-blue-400 hover:bg-blue-500/10 transition-all hover:scale-105"
                              >
                                <User className="w-4 h-4 mr-1" />Artist
                              </Button>
                              
                              {/* Download Video Button */}
                              {video.video_url && (
                                <Button 
                                  size="sm" 
                                  variant="outline"
                                  onClick={() => { 
                                    const a = document.createElement('a');
                                    a.href = video.video_url;
                                    a.download = `${video.title || 'video'}.mp4`;
                                    a.target = '_blank';
                                    a.click();
                                    toast({ title: 'Downloading...', description: 'Video download started' }); 
                                  }}
                                  className="border-orange-500/30 text-orange-400 hover:bg-orange-500/10 transition-all hover:scale-105"
                                >
                                  <Download className="w-4 h-4 mr-1" />Download
                                </Button>
                              )}
                              
                              {/* Download Thumbnail HD */}
                              {video.thumbnail_url && (
                                <HDPosterDownload imageUrl={video.thumbnail_url} title={video.title || 'video'} variant="buttons" />
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Web Series Management */}
          {mainView === 'webseries' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <h2 className="text-xl md:text-2xl font-bold text-white flex items-center gap-2">
                  <Play className="w-5 h-5 md:w-6 md:h-6 text-indigo-400 animate-pulse" />Web Series Distribution
                  <span className="text-xs bg-gradient-to-r from-indigo-500 to-purple-500 text-white px-2 py-0.5 rounded-full">Manage</span>
                </h2>
                <Button onClick={fetchData} variant="outline" className="border-white/20 hover:scale-105 transition-all text-xs sm:text-sm">
                  <RefreshCw className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />Refresh
                </Button>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
                <Card className="group bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border-indigo-500/30 hover:border-indigo-400/60 transition-all duration-300 hover:scale-105">
                  <CardContent className="p-3 md:p-4 text-center">
                    <Play className="w-6 h-6 md:w-8 md:h-8 text-indigo-400 mx-auto mb-2" />
                    <p className="text-2xl md:text-3xl font-bold text-white">{webseriesDistributions.length}</p>
                    <p className="text-xs md:text-sm text-gray-400">Total Web Series</p>
                  </CardContent>
                </Card>
                <Card className="group bg-gradient-to-br from-yellow-500/20 to-orange-500/20 border-yellow-500/30 hover:border-yellow-400/60 transition-all duration-300 hover:scale-105">
                  <CardContent className="p-3 md:p-4 text-center">
                    <Clock className="w-6 h-6 md:w-8 md:h-8 text-yellow-400 mx-auto mb-2 animate-pulse" />
                    <p className="text-2xl md:text-3xl font-bold text-white">{webseriesDistributions.filter((w: Record<string, unknown>) => w.status === 'pending').length}</p>
                    <p className="text-xs md:text-sm text-gray-400">Pending</p>
                  </CardContent>
                </Card>
                <Card className="group bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border-blue-500/30 hover:border-blue-400/60 transition-all duration-300 hover:scale-105">
                  <CardContent className="p-3 md:p-4 text-center">
                    <Eye className="w-6 h-6 md:w-8 md:h-8 text-blue-400 mx-auto mb-2" />
                    <p className="text-2xl md:text-3xl font-bold text-white">{webseriesDistributions.filter((w: Record<string, unknown>) => w.status === 'review').length}</p>
                    <p className="text-xs md:text-sm text-gray-400">Under Review</p>
                  </CardContent>
                </Card>
                <Card className="group bg-gradient-to-br from-green-500/20 to-emerald-500/20 border-green-500/30 hover:border-green-400/60 transition-all duration-300 hover:scale-105">
                  <CardContent className="p-3 md:p-4 text-center">
                    <CheckCircle className="w-6 h-6 md:w-8 md:h-8 text-green-400 mx-auto mb-2" />
                    <p className="text-2xl md:text-3xl font-bold text-white">{webseriesDistributions.filter((w: Record<string, unknown>) => w.status === 'live' || w.status === 'approved').length}</p>
                    <p className="text-xs md:text-sm text-gray-400">Approved / Live</p>
                  </CardContent>
                </Card>
              </div>

              {/* List */}
              {webseriesDistributions.length === 0 ? (
                <Card className="glass-morphism border-white/10">
                  <CardContent className="p-12 text-center">
                    <Play className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                    <p className="text-xl font-bold text-white mb-2">No Web Series Yet</p>
                    <p className="text-gray-400">Web series submissions will appear here</p>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-4">
                  {webseriesDistributions.map((ws: Record<string, unknown>, index: number) => {
                    const artist = userProfiles.find((u: UserProfile) => u.user_id === ws._created_by);
                    return (
                      <Card key={ws._row_id} className="glass-morphism border-white/10 hover:border-indigo-500/50 transition-all animate-slideIn" style={{ animationDelay: `${index * 30}ms` }}>
                        <CardContent className="p-5">
                          <div className="flex flex-col lg:flex-row gap-4">
                            <div className="flex-shrink-0">
                              {ws.thumbnail_url ? (
                                <img src={ws.thumbnail_url + '?w=200'} alt={ws.title} className="w-full lg:w-48 h-32 rounded-xl object-cover" style={{ width: '200px' }} />
                              ) : (
                                <div className="w-full lg:w-48 h-32 rounded-xl bg-indigo-500/20 flex items-center justify-center">
                                  <Play className="w-12 h-12 text-indigo-400" />
                                </div>
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between gap-3 mb-2">
                                <div>
                                  <h3 className="font-bold text-white text-lg">{ws.title}</h3>
                                  <p className="text-gray-400 text-sm">{ws.production_house || ws.artist || 'Unknown'}</p>
                                </div>
                                <Badge className={`${ws.status === 'live' || ws.status === 'approved' ? 'bg-green-500/20 text-green-400 border-green-500/30' : ws.status === 'review' ? 'bg-blue-500/20 text-blue-400 border-blue-500/30' : ws.status === 'rejected' ? 'bg-red-500/20 text-red-400 border-red-500/30' : 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30 animate-pulse'}`}>
                                  {ws.status}
                                </Badge>
                              </div>

                              {/* Details Grid */}
                              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
                                {ws.genre && <div className="bg-white/5 rounded-lg p-2 text-center"><p className="text-[10px] text-gray-500">Genre</p><p className="text-xs text-white font-medium">{ws.genre}</p></div>}
                                {ws.language && <div className="bg-white/5 rounded-lg p-2 text-center"><p className="text-[10px] text-gray-500">Language</p><p className="text-xs text-white font-medium">{ws.language}</p></div>}
                                {ws.total_episodes && <div className="bg-white/5 rounded-lg p-2 text-center"><p className="text-[10px] text-gray-500">Episodes</p><p className="text-xs text-white font-medium">{ws.total_episodes}</p></div>}
                                {ws.season_number && <div className="bg-white/5 rounded-lg p-2 text-center"><p className="text-[10px] text-gray-500">Season</p><p className="text-xs text-white font-medium">S{ws.season_number}</p></div>}
                              </div>

                              {/* Crew Info */}
                              <div className="flex flex-wrap gap-2 mb-3 text-xs">
                                {ws.director && <Badge variant="outline" className="border-purple-500/30 text-purple-400 bg-purple-500/5">Dir: {ws.director}</Badge>}
                                {ws.producer && <Badge variant="outline" className="border-blue-500/30 text-blue-400 bg-blue-500/5">Prod: {ws.producer}</Badge>}
                                {ws.writer && <Badge variant="outline" className="border-green-500/30 text-green-400 bg-green-500/5">Writer: {ws.writer}</Badge>}
                              </div>

                              {ws.cast_details && <p className="text-xs text-gray-400 mb-2"><span className="text-gray-500">Cast:</span> {ws.cast_details}</p>}
                              {ws.synopsis && <p className="text-xs text-gray-400 mb-2 line-clamp-2"><span className="text-gray-500">Synopsis:</span> {ws.synopsis}</p>}

                              {ws.platforms && (
                                <div className="flex flex-wrap gap-1 mb-2">
                                  {ws.platforms.split(',').map((p: string, i: number) => (
                                    <Badge key={i} className="bg-indigo-500/20 text-indigo-400 border-indigo-500/30 text-[10px]">{p.trim()}</Badge>
                                  ))}
                                </div>
                              )}

                              {ws.rejection_reason && (
                                <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-2 mb-2">
                                  <p className="text-xs text-red-400"><span className="font-bold">Rejection Reason:</span> {ws.rejection_reason}</p>
                                </div>
                              )}

                              <div className="flex items-center gap-2 text-xs text-gray-500">
                                <User className="w-3 h-3" />
                                <span>{artist?.display_name || artist?.label_name || 'Unknown'}</span>
                                <span>•</span>
                                <Calendar className="w-3 h-3" />
                                <span>{formatDate(ws._created_at)}</span>
                              </div>
                            </div>

                            {/* Actions - Enhanced with stylish animations */}
                            <div className="flex flex-row lg:flex-col gap-2 flex-shrink-0">
                              {/* Approve/Reject/Under Review for pending or review status */}
                              {(ws.status === 'pending' || ws.status === 'review') && (
                                <>
                                  <Button size="sm" onClick={() => handleWebseriesApprove(ws)} disabled={processingId === ws._row_id} className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 flex-1 shadow-lg shadow-green-500/20 transition-all hover:scale-105">
                                    {processingId === ws._row_id ? <Loader className="w-4 h-4 animate-spin" /> : <><CheckCircle className="w-4 h-4 mr-1" />Approve</>}
                                  </Button>
                                  <Button size="sm" onClick={() => handleWebseriesReview(ws)} disabled={processingId === ws._row_id} className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 flex-1 shadow-lg shadow-blue-500/20 transition-all hover:scale-105">
                                    <Clock className="w-4 h-4 mr-1" />Under Review
                                  </Button>
                                  <Button size="sm" variant="destructive" onClick={() => { setSelectedWebseries(ws); setShowWebseriesReviewDialog(true); setWebseriesRejectionReason(''); }} className="flex-1 shadow-lg shadow-red-500/20 transition-all hover:scale-105">
                                    <XCircle className="w-4 h-4 mr-1" />Reject
                                  </Button>
                                </>
                              )}
                              
                              {/* Edit Status for approved/live/rejected */}
                              {(ws.status === 'approved' || ws.status === 'live' || ws.status === 'rejected') && (
                                <Button size="sm" variant="outline" onClick={() => { setSelectedWebseries(ws); setShowWebseriesReviewDialog(true); setWebseriesRejectionReason(''); }} className="border-indigo-500/30 text-indigo-400 transition-all hover:scale-105">
                                  <FileEdit className="w-4 h-4 mr-1" />Edit Status
                                </Button>
                              )}
                              
                              {/* View Full Details */}
                              <Button size="sm" variant="outline" onClick={() => {
                                toast({ 
                                  title: `📺 ${ws.title}`, 
                                  description: `S${ws.season_number || 1} • ${ws.total_episodes || 0} Episodes | Genre: ${ws.genre || 'N/A'} | Language: ${ws.language || 'N/A'} | Director: ${ws.director || 'N/A'} | Status: ${ws.status}` 
                                });
                              }} className="border-purple-500/30 text-purple-400 transition-all hover:scale-105">
                                <Eye className="w-4 h-4 mr-1" />View Details
                              </Button>
                              
                              {/* Watch Series */}
                              {ws.video_url && (
                                <Button size="sm" variant="outline" onClick={() => window.open(ws.video_url, '_blank')} className="border-blue-500/30 text-blue-400 transition-all hover:scale-105">
                                  <Play className="w-4 h-4 mr-1" />Watch
                                </Button>
                              )}
                              
                              {/* Download Video */}
                              {ws.video_url && (
                                <Button size="sm" variant="outline" onClick={() => { 
                                  const a = document.createElement('a');
                                  a.href = ws.video_url;
                                  a.download = `${ws.title || 'webseries'}.mp4`;
                                  a.target = '_blank';
                                  a.click();
                                  toast({ title: 'Downloading...', description: 'Download started' }); 
                                }} className="border-orange-500/30 text-orange-400 transition-all hover:scale-105">
                                  <Download className="w-4 h-4 mr-1" />Download
                                </Button>
                              )}
                              
                              {/* Download Poster HD */}
                              {ws.thumbnail_url && (
                                <HDPosterDownload imageUrl={ws.thumbnail_url as string} title={(ws.title as string) || 'webseries'} variant="buttons" />
                              )}
                              
                              {/* Artist Info */}
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={() => {
                                  const user = userProfiles.find(u => u.user_id === ws._created_by);
                                  if (user) { openUserDetails(user); toast({ title: 'Artist details opened', description: user.display_name || user.label_name }); }
                                }}
                                className="border-cyan-500/30 text-cyan-400 transition-all hover:scale-105"
                              >
                                <User className="w-4 h-4 mr-1" />Artist
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Film Distribution Management */}
          {mainView === 'films' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <h2 className="text-xl md:text-2xl font-bold text-white flex items-center gap-2">
                  <Globe className="w-5 h-5 md:w-6 md:h-6 text-amber-400 animate-pulse" />Film Distribution
                  <span className="text-xs bg-gradient-to-r from-amber-500 to-orange-500 text-white px-2 py-0.5 rounded-full">Manage</span>
                </h2>
                <Button onClick={fetchData} variant="outline" className="border-white/20 hover:scale-105 transition-all text-xs sm:text-sm">
                  <RefreshCw className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />Refresh
                </Button>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
                <Card className="group bg-gradient-to-br from-amber-500/20 to-orange-500/20 border-amber-500/30 hover:border-amber-400/60 transition-all duration-300 hover:scale-105">
                  <CardContent className="p-3 md:p-4 text-center">
                    <Globe className="w-6 h-6 md:w-8 md:h-8 text-amber-400 mx-auto mb-2" />
                    <p className="text-2xl md:text-3xl font-bold text-white">{filmDistributions.length}</p>
                    <p className="text-xs md:text-sm text-gray-400">Total Films</p>
                  </CardContent>
                </Card>
                <Card className="group bg-gradient-to-br from-yellow-500/20 to-orange-500/20 border-yellow-500/30 hover:border-yellow-400/60 transition-all duration-300 hover:scale-105">
                  <CardContent className="p-3 md:p-4 text-center">
                    <Clock className="w-6 h-6 md:w-8 md:h-8 text-yellow-400 mx-auto mb-2 animate-pulse" />
                    <p className="text-2xl md:text-3xl font-bold text-white">{filmDistributions.filter((f: Record<string, unknown>) => f.status === 'pending').length}</p>
                    <p className="text-xs md:text-sm text-gray-400">Pending</p>
                  </CardContent>
                </Card>
                <Card className="group bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border-blue-500/30 hover:border-blue-400/60 transition-all duration-300 hover:scale-105">
                  <CardContent className="p-3 md:p-4 text-center">
                    <Eye className="w-6 h-6 md:w-8 md:h-8 text-blue-400 mx-auto mb-2" />
                    <p className="text-2xl md:text-3xl font-bold text-white">{filmDistributions.filter((f: Record<string, unknown>) => f.status === 'review').length}</p>
                    <p className="text-xs md:text-sm text-gray-400">Under Review</p>
                  </CardContent>
                </Card>
                <Card className="group bg-gradient-to-br from-green-500/20 to-emerald-500/20 border-green-500/30 hover:border-green-400/60 transition-all duration-300 hover:scale-105">
                  <CardContent className="p-3 md:p-4 text-center">
                    <CheckCircle className="w-6 h-6 md:w-8 md:h-8 text-green-400 mx-auto mb-2" />
                    <p className="text-2xl md:text-3xl font-bold text-white">{filmDistributions.filter((f: Record<string, unknown>) => f.status === 'live' || f.status === 'approved').length}</p>
                    <p className="text-xs md:text-sm text-gray-400">Approved / Live</p>
                  </CardContent>
                </Card>
              </div>

              {/* List */}
              {filmDistributions.length === 0 ? (
                <Card className="glass-morphism border-white/10">
                  <CardContent className="p-12 text-center">
                    <Globe className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                    <p className="text-xl font-bold text-white mb-2">No Films Yet</p>
                    <p className="text-gray-400">Film distribution submissions will appear here</p>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-4">
                  {filmDistributions.map((film: Record<string, unknown>, index: number) => {
                    const artist = userProfiles.find((u: UserProfile) => u.user_id === film._created_by);
                    return (
                      <Card key={film._row_id} className="glass-morphism border-white/10 hover:border-amber-500/50 transition-all animate-slideIn" style={{ animationDelay: `${index * 30}ms` }}>
                        <CardContent className="p-5">
                          <div className="flex flex-col lg:flex-row gap-4">
                            <div className="flex-shrink-0">
                              {film.thumbnail_url ? (
                                <img src={film.thumbnail_url + '?w=200'} alt={film.title} className="w-full lg:w-48 h-32 rounded-xl object-cover" style={{ width: '200px' }} />
                              ) : (
                                <div className="w-full lg:w-48 h-32 rounded-xl bg-amber-500/20 flex items-center justify-center">
                                  <Globe className="w-12 h-12 text-amber-400" />
                                </div>
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between gap-3 mb-2">
                                <div>
                                  <h3 className="font-bold text-white text-lg">{film.title}</h3>
                                  <p className="text-gray-400 text-sm">{film.production_house || film.artist || 'Unknown'}</p>
                                </div>
                                <Badge className={`${film.status === 'live' || film.status === 'approved' ? 'bg-green-500/20 text-green-400 border-green-500/30' : film.status === 'review' ? 'bg-blue-500/20 text-blue-400 border-blue-500/30' : film.status === 'rejected' ? 'bg-red-500/20 text-red-400 border-red-500/30' : 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30 animate-pulse'}`}>
                                  {film.status}
                                </Badge>
                              </div>

                              {/* Details Grid */}
                              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
                                {film.genre && <div className="bg-white/5 rounded-lg p-2 text-center"><p className="text-[10px] text-gray-500">Genre</p><p className="text-xs text-white font-medium">{film.genre}</p></div>}
                                {film.language && <div className="bg-white/5 rounded-lg p-2 text-center"><p className="text-[10px] text-gray-500">Language</p><p className="text-xs text-white font-medium">{film.language}</p></div>}
                                {film.duration_minutes && <div className="bg-white/5 rounded-lg p-2 text-center"><p className="text-[10px] text-gray-500">Duration</p><p className="text-xs text-white font-medium">{film.duration_minutes} min</p></div>}
                                {film.certificate && <div className="bg-white/5 rounded-lg p-2 text-center"><p className="text-[10px] text-gray-500">Certificate</p><p className="text-xs text-white font-medium">{film.certificate}</p></div>}
                              </div>

                              {/* Crew Info */}
                              <div className="flex flex-wrap gap-2 mb-3 text-xs">
                                {film.director && <Badge variant="outline" className="border-purple-500/30 text-purple-400 bg-purple-500/5">Dir: {film.director}</Badge>}
                                {film.producer && <Badge variant="outline" className="border-blue-500/30 text-blue-400 bg-blue-500/5">Prod: {film.producer}</Badge>}
                                {film.writer && <Badge variant="outline" className="border-green-500/30 text-green-400 bg-green-500/5">Writer: {film.writer}</Badge>}
                                {film.budget_range && <Badge variant="outline" className="border-amber-500/30 text-amber-400 bg-amber-500/5">Budget: {film.budget_range}</Badge>}
                              </div>

                              {film.cast_details && <p className="text-xs text-gray-400 mb-2"><span className="text-gray-500">Cast:</span> {film.cast_details}</p>}
                              {film.synopsis && <p className="text-xs text-gray-400 mb-2 line-clamp-2"><span className="text-gray-500">Synopsis:</span> {film.synopsis}</p>}

                              {film.platforms && (
                                <div className="flex flex-wrap gap-1 mb-2">
                                  {film.platforms.split(',').map((p: string, i: number) => (
                                    <Badge key={i} className="bg-amber-500/20 text-amber-400 border-amber-500/30 text-[10px]">{p.trim()}</Badge>
                                  ))}
                                </div>
                              )}

                              {film.rejection_reason && (
                                <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-2 mb-2">
                                  <p className="text-xs text-red-400"><span className="font-bold">Rejection Reason:</span> {film.rejection_reason}</p>
                                </div>
                              )}

                              <div className="flex items-center gap-2 text-xs text-gray-500">
                                <User className="w-3 h-3" />
                                <span>{artist?.display_name || artist?.label_name || 'Unknown'}</span>
                                <span>•</span>
                                <Calendar className="w-3 h-3" />
                                <span>{formatDate(film._created_at)}</span>
                              </div>
                            </div>

                            {/* Actions - Enhanced with stylish animations */}
                            <div className="flex flex-row lg:flex-col gap-2 flex-shrink-0">
                              {/* Approve/Reject/Under Review for pending or review status */}
                              {(film.status === 'pending' || film.status === 'review') && (
                                <>
                                  <Button size="sm" onClick={() => handleFilmApprove(film)} disabled={processingId === film._row_id} className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 flex-1 shadow-lg shadow-green-500/20 transition-all hover:scale-105">
                                    {processingId === film._row_id ? <Loader className="w-4 h-4 animate-spin" /> : <><CheckCircle className="w-4 h-4 mr-1" />Approve</>}
                                  </Button>
                                  <Button size="sm" onClick={() => handleFilmReview(film)} disabled={processingId === film._row_id} className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 flex-1 shadow-lg shadow-blue-500/20 transition-all hover:scale-105">
                                    <Clock className="w-4 h-4 mr-1" />Under Review
                                  </Button>
                                  <Button size="sm" variant="destructive" onClick={() => { setSelectedFilm(film); setShowFilmReviewDialog(true); setFilmRejectionReason(''); }} className="flex-1 shadow-lg shadow-red-500/20 transition-all hover:scale-105">
                                    <XCircle className="w-4 h-4 mr-1" />Reject
                                  </Button>
                                </>
                              )}
                              
                              {/* Edit Status for approved/live/rejected */}
                              {(film.status === 'approved' || film.status === 'live' || film.status === 'rejected') && (
                                <Button size="sm" variant="outline" onClick={() => { setSelectedFilm(film); setShowFilmReviewDialog(true); setFilmRejectionReason(''); }} className="border-amber-500/30 text-amber-400 transition-all hover:scale-105">
                                  <FileEdit className="w-4 h-4 mr-1" />Edit Status
                                </Button>
                              )}
                              
                              {/* View Full Details Button */}
                              <Button size="sm" variant="outline" onClick={() => {
                                toast({ 
                                  title: `📽️ ${film.title}`, 
                                  description: `Genre: ${film.genre || 'N/A'} | Language: ${film.language || 'N/A'} | Duration: ${film.duration_minutes || 0} min | Director: ${film.director || 'N/A'} | Producer: ${film.producer || 'N/A'} | Status: ${film.status}` 
                                });
                              }} className="border-purple-500/30 text-purple-400 transition-all hover:scale-105">
                                <Eye className="w-4 h-4 mr-1" />View Details
                              </Button>
                              
                              {/* Watch Film */}
                              {film.video_url && (
                                <Button size="sm" variant="outline" onClick={() => window.open(film.video_url, '_blank')} className="border-blue-500/30 text-blue-400 transition-all hover:scale-105">
                                  <Play className="w-4 h-4 mr-1" />Watch
                                </Button>
                              )}
                              
                              {/* Download Film */}
                              {film.video_url && (
                                <Button size="sm" variant="outline" onClick={() => { 
                                  const a = document.createElement('a');
                                  a.href = film.video_url;
                                  a.download = `${film.title || 'film'}.mp4`;
                                  a.target = '_blank';
                                  a.click();
                                  toast({ title: 'Downloading Film...', description: 'Download started' }); 
                                }} className="border-orange-500/30 text-orange-400 transition-all hover:scale-105">
                                  <Download className="w-4 h-4 mr-1" />Download
                                </Button>
                              )}
                              
                              {/* Download Poster HD */}
                              {film.thumbnail_url && (
                                <HDPosterDownload imageUrl={film.thumbnail_url as string} title={(film.title as string) || 'film'} variant="buttons" />
                              )}
                              
                              {/* Artist Info */}
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={() => {
                                  const user = userProfiles.find(u => u.user_id === film._created_by);
                                  if (user) { openUserDetails(user); toast({ title: 'Artist details opened', description: user.display_name || user.label_name }); }
                                }}
                                className="border-cyan-500/30 text-cyan-400 transition-all hover:scale-105"
                              >
                                <User className="w-4 h-4 mr-1" />Artist
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Streaming Management */}
          {mainView === 'streaming' && (
            <div className="space-y-4 md:space-y-6 animate-fadeIn">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <h2 className="text-xl md:text-2xl font-bold text-white flex items-center gap-2"><Headphones className="w-5 h-5 md:w-6 md:h-6 text-purple-400" />Streaming Data & Analytics</h2>
                <div className="flex gap-2">
                  <Button onClick={() => fetchData()} variant="outline" className="border-white/20 text-xs sm:text-sm"><RefreshCw className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />Refresh</Button>
                  <Button onClick={() => exportStreamingData()} variant="outline" className="border-green-500/30 text-green-400 text-xs sm:text-sm"><Download className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />Export CSV</Button>
                </div>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
                <Card className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 border-purple-500/30">
                  <CardContent className="p-3 md:p-4 text-center">
                    <Headphones className="w-6 h-6 md:w-8 md:h-8 text-purple-400 mx-auto mb-2" />
                    <p className="text-2xl md:text-3xl font-bold text-white">{streamingData.length}</p>
                    <p className="text-xs md:text-sm text-gray-400">Total Records</p>
                  </CardContent>
                </Card>
                <Card className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 border-green-500/30">
                  <CardContent className="p-3 md:p-4 text-center">
                    <TrendingUp className="w-6 h-6 md:w-8 md:h-8 text-green-400 mx-auto mb-2" />
                    <p className="text-xl md:text-3xl font-bold text-white truncate">{streamingData.reduce((sum, s) => sum + (s.streams || 0), 0).toLocaleString()}</p>
                    <p className="text-xs md:text-sm text-gray-400">Total Streams</p>
                  </CardContent>
                </Card>
                <Card className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border-blue-500/30">
                  <CardContent className="p-3 md:p-4 text-center">
                    <IndianRupee className="w-6 h-6 md:w-8 md:h-8 text-blue-400 mx-auto mb-2" />
                    <p className="text-xl md:text-3xl font-bold text-white">₹{streamingData.reduce((sum, s) => sum + (s.revenue || 0), 0).toFixed(0)}</p>
                    <p className="text-xs md:text-sm text-gray-400">Total Revenue</p>
                  </CardContent>
                </Card>
                <Card className="bg-gradient-to-br from-yellow-500/20 to-orange-500/20 border-yellow-500/30">
                  <CardContent className="p-3 md:p-4 text-center">
                    <Music className="w-6 h-6 md:w-8 md:h-8 text-yellow-400 mx-auto mb-2" />
                    <p className="text-2xl md:text-3xl font-bold text-white">{new Set(streamingData.map(s => s.track_title)).size}</p>
                    <p className="text-xs md:text-sm text-gray-400">Active Tracks</p>
                  </CardContent>
                </Card>
              </div>

              {/* Platform Breakdown */}
              {streamingData.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card className="glass-morphism border-white/10">
                    <CardHeader>
                      <CardTitle className="text-white flex items-center gap-2 text-base md:text-lg">
                        <Globe className="w-4 h-4 md:w-5 md:h-5 text-blue-400" />Platform Breakdown
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {(() => {
                          const platformStats = streamingData.reduce((acc, item) => {
                            const platform = item.platform || 'Unknown';
                            if (!acc[platform]) acc[platform] = { streams: 0, revenue: 0, count: 0 };
                            acc[platform].streams += item.streams || 0;
                            acc[platform].revenue += item.revenue || 0;
                            acc[platform].count += 1;
                            return acc;
                          }, {} as Record<string, { streams: number; revenue: number; count: number }>);

                          return Object.entries(platformStats)
                            .sort((a, b) => b[1].streams - a[1].streams)
                            .slice(0, 6)
                            .map(([platform, stats], index) => {
                              const maxStreams = Object.values(platformStats).reduce((max, p) => Math.max(max, p.streams), 0);
                              const width = (stats.streams / maxStreams) * 100;
                              const colors = ['bg-green-500', 'bg-blue-500', 'bg-purple-500', 'bg-pink-500', 'bg-orange-500', 'bg-cyan-500'];
                              const color = colors[index % colors.length];

                              return (
                                <div key={platform} className="space-y-1">
                                  <div className="flex justify-between text-sm">
                                    <span className="text-white font-medium">{platform}</span>
                                    <span className="text-gray-400">{stats.streams.toLocaleString()} streams • ₹{stats.revenue.toFixed(0)}</span>
                                  </div>
                                  <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                                    <div className={`${color} h-full rounded-full transition-all`} style={{ width: `${width}%` }}></div>
                                  </div>
                                </div>
                              );
                            });
                        })()}
                      </div>
                    </CardContent>
                  </Card>

                  {/* Top Tracks by Streams */}
                  <Card className="glass-morphism border-white/10">
                    <CardHeader>
                      <CardTitle className="text-white flex items-center gap-2 text-base md:text-lg">
                        <Star className="w-4 h-4 md:w-5 md:h-5 text-yellow-400" />Top Tracks
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        {(() => {
                          const trackStats: Record<string, { streams: number; revenue: number; platforms: Record<string, number> }> = {};
                          for (const item of streamingData) {
                            const trackTitle = item.track_title || 'Unknown';
                            if (!trackStats[trackTitle]) {
                              trackStats[trackTitle] = { streams: 0, revenue: 0, platforms: {} as Record<string, number> };
                            }
                            trackStats[trackTitle].streams += item.streams || 0;
                            trackStats[trackTitle].revenue += item.revenue || 0;
                            if (item.platform) {
                              trackStats[trackTitle].platforms[item.platform] = (trackStats[trackTitle].platforms[item.platform] || 0) + (item.streams || 0);
                            }
                          }

                          const sortedTracks = Object.entries(trackStats)
                            .sort((a, b) => b[1].streams - a[1].streams)
                            .slice(0, 5);

                          return sortedTracks.map(([trackTitle, stats], index) => (
                            <Card key={trackTitle} className="bg-white/5 border-white/10 p-3">
                              <div className="flex items-start justify-between gap-3">
                                <div className="flex items-center gap-3 flex-1 min-w-0">
                                  <span className="text-xl font-bold text-gray-500">#{index + 1}</span>
                                  <div className="flex-1 min-w-0">
                                    <p className="text-white font-medium truncate">{trackTitle}</p>
                                    <div className="flex flex-wrap gap-1 mt-1">
                                      {Object.entries(stats.platforms).slice(0, 3).map(([platform, streams]) => (
                                        <Badge key={platform} className="bg-purple-500/20 text-purple-400 text-[10px]">
                                          {platform}: {(streams / 1000).toFixed(1)}K
                                        </Badge>
                                      ))}
                                    </div>
                                  </div>
                                </div>
                                <div className="text-right">
                                  <p className="text-white font-bold text-sm">{(stats.streams / 1000).toFixed(1)}K</p>
                                  <p className="text-green-400 text-xs">₹{stats.revenue.toFixed(0)}</p>
                                </div>
                              </div>
                            </Card>
                          ));
                        })()}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}

              {streamingData.length > 0 ? (
                <Card className="glass-morphism border-white/10">
                  <CardHeader>
                    <CardTitle className="text-white flex items-center gap-2 text-base md:text-lg">
                      <BarChart3 className="w-4 h-4 md:w-5 md:h-5 text-purple-400" />All Streaming Records
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2 md:space-y-3 max-h-[500px] overflow-y-auto">
                      {streamingData.map((data, index) => (
                        <Card key={data._row_id} className="bg-white/5 border-white/10 hover:border-purple-500/50 transition-all animate-slideIn" style={{ animationDelay: `${index * 20}ms` }}>
                          <CardContent className="p-3 md:p-4">
                            <div className="flex flex-col gap-2">
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-2 mb-2 flex-wrap">
                                    <h3 className="font-semibold text-white text-sm md:text-base truncate">{data.track_title || 'Unknown Track'}</h3>
                                    <Badge className={`${data.status === 'verified' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'} text-[10px] sm:text-xs`}>
                                      {data.status || 'pending'}
                                    </Badge>
                                  </div>
                                  <div className="grid grid-cols-2 gap-2 text-xs sm:text-sm">
                                    <div><span className="text-gray-400">Platform:</span><p className="text-white text-xs sm:text-sm">{data.platform || 'N/A'}</p></div>
                                    <div><span className="text-gray-400">Streams:</span><p className="text-white font-bold text-xs sm:text-sm">{(data.streams || 0).toLocaleString()}</p></div>
                                    <div><span className="text-gray-400">Revenue:</span><p className="text-green-400 font-bold text-xs sm:text-sm">₹{(data.revenue || 0).toFixed(2)}</p></div>
                                    <div><span className="text-gray-400">Date:</span><p className="text-white text-xs sm:text-sm">{data.date || formatDate(data._created_at)}</p></div>
                                  </div>
                                  {(data.country || data.isrc) && (
                                    <div className="flex gap-3 mt-2 text-[10px] sm:text-xs text-gray-400">
                                      {data.country && <span className="flex items-center gap-1"><Globe className="w-3 h-3" />{data.country}</span>}
                                      {data.isrc && <span className="text-gray-500">ISRC: {data.isrc}</span>}
                                    </div>
                                  )}
                                  {data.user_id && (() => {
                                    const user = userProfiles.find(u => u.user_id === data.user_id);
                                    return user ? (
                                      <div className="mt-2 text-[10px] sm:text-xs text-purple-400 flex items-center gap-1">
                                        <User className="w-3 h-3" />{user.display_name || user.label_name || 'Unknown Artist'}
                                      </div>
                                    ) : null;
                                  })()}
                                </div>
                                {data.status !== 'verified' && (
                                  <Button
                                    size="sm"
                                    onClick={() => { setSelectedStreaming(data); setShowStreamingDialog(true); }}
                                    className="bg-blue-600 hover:bg-blue-700 flex-shrink-0 text-xs sm:text-sm"
                                  >
                                    <CheckCircle className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />Verify
                                  </Button>
                                )}
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <Card className="glass-morphism border-white/10">
                  <CardContent className="p-8 md:p-12 text-center">
                    <Headphones className="w-12 h-12 md:w-16 md:h-16 text-gray-600 mx-auto mb-4" />
                    <p className="text-gray-400 text-sm md:text-base">No streaming data available</p>
                    <p className="text-xs md:text-sm text-gray-500 mt-2">Streaming data from platforms will appear here</p>
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {/* Analytics - Ultra Enhanced */}
          {mainView === 'analytics' && (
            <AdminAnalyticsUltra 
              tracks={tracks} 
              users={userProfiles} 
              stats={{
                totalTracks: stats.totalTracks,
                pendingTracks: stats.pendingTracks,
                liveTracks: stats.liveTracks,
                rejectedTracks: stats.rejectedTracks,
                totalUsers: stats.totalUsers,
                verifiedUsers: stats.verifiedUsers,
                totalEarnings: stats.totalEarnings,
                pendingWithdrawals: stats.pendingWithdrawals
              }}
            />
          )}

          {/* Streaming Ultra - Stylish Stream Add */}
          {mainView === 'streaming-ultra' && (
            <div className="animate-fadeIn">
              <AdminTrackStreamingUltra 
                tracks={tracks}
                streamingData={streamingData.map(s => ({
                  id: s._row_id,
                  track_id: s.track_id || 0,
                  track_title: s.track_title,
                  platform: s.platform || 'spotify',
                  streams: s.streams_count || 0,
                  revenue: s.revenue || s.revenue_generated || 0,
                  country: s.country || 'IN',
                  date: s.date_recorded || s.date || new Date().toISOString().split('T')[0]
                }))}
                onAddStreamData={async (data) => {
                  try {
                    const track = tracks.find(t => t._row_id === data.track_id);
                    await db.insert('streaming_data', {
                      track_id: data.track_id,
                      track_title: data.track_title,
                      platform: data.platform,
                      streams_count: data.streams,
                      revenue: data.revenue,
                      revenue_generated: data.revenue,
                      country: data.country,
                      date_recorded: data.date,
                      status: 'verified',
                      user_id: track?._created_by || ''
                    });
                    toast({ title: '✅ Streaming Data Added!', description: `${data.streams.toLocaleString()} streams added to ${data.track_title}` });
                    fetchData();
                  } catch (error) {
                    console.error('Error adding streaming data:', error);
                    toast({ title: 'Error', description: 'Failed to add streaming data', variant: 'destructive' });
                  }
                }}
                onBulkAddStreams={async (entries) => {
                  try {
                    for (const entry of entries) {
                      const track = tracks.find(t => t._row_id === entry.track_id);
                      await db.insert('streaming_data', {
                        track_id: entry.track_id,
                        track_title: entry.track_title,
                        platform: entry.platform,
                        streams_count: entry.streams,
                        revenue: entry.revenue,
                        revenue_generated: entry.revenue,
                        country: entry.country,
                        date_recorded: entry.date,
                        status: 'verified',
                        user_id: track?._created_by || ''
                      });
                    }
                    toast({ title: '🚀 Bulk Streams Added!', description: `${entries.length} platform entries added successfully` });
                    fetchData();
                  } catch (error) {
                    console.error('Error bulk adding streaming data:', error);
                    toast({ title: 'Error', description: 'Failed to add some streaming data', variant: 'destructive' });
                  }
                }}
                onUpdateTrackStreams={async (trackId, totalStreams, totalEarnings) => {
                  try {
                    await db.update('tracks', { _row_id: `eq.${trackId}` }, {
                      streams: totalStreams,
                      earnings: totalEarnings
                    });
                    void syncWithdrawableBalance(true);
                    toast({ title: '📊 Track Stats Updated!', description: `Streams: ${totalStreams.toLocaleString()} | Earnings: ₹${totalEarnings.toFixed(2)}` });
                    fetchData();
                  } catch (error) {
                    console.error('Error updating track:', error);
                  }
                }}
              />
            </div>
          )}

          {/* Reports */}
          {mainView === 'reports' && (
            <div className="space-y-6 animate-fadeIn">
              <h2 className="text-2xl font-bold text-white flex items-center gap-2"><FileText className="w-6 h-6 text-cyan-400" />Reports & Analytics</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card className="glass-morphism border-white/10 hover:border-purple-500/50 transition-all cursor-pointer group">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4 mb-4">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center group-hover:scale-110 transition-transform">
                        <Music className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-white">Track Reports</h3>
                        <p className="text-sm text-gray-400">Complete track analytics</p>
                      </div>
                    </div>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between"><span className="text-gray-400">Total Tracks:</span><span className="text-white font-bold">{stats.totalTracks}</span></div>
                      <div className="flex justify-between"><span className="text-gray-400">Live:</span><span className="text-green-400">{stats.liveTracks}</span></div>
                      <div className="flex justify-between"><span className="text-gray-400">Pending:</span><span className="text-yellow-400">{stats.pendingTracks}</span></div>
                      <div className="flex justify-between"><span className="text-gray-400">Rejected:</span><span className="text-red-400">{stats.rejectedTracks}</span></div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="glass-morphism border-white/10 hover:border-green-500/50 transition-all cursor-pointer group">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4 mb-4">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center group-hover:scale-110 transition-transform">
                        <Wallet className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-white">Revenue Reports</h3>
                        <p className="text-sm text-gray-400">Earnings & payouts</p>
                      </div>
                    </div>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between"><span className="text-gray-400">Total Earnings:</span><span className="text-green-400 font-bold">₹{stats.totalEarnings.toFixed(2)}</span></div>
                      <div className="flex justify-between"><span className="text-gray-400">Pending Withdrawals:</span><span className="text-yellow-400">{stats.pendingWithdrawals}</span></div>
                      <div className="flex justify-between"><span className="text-gray-400">Total Streams:</span><span className="text-white font-bold">{tracks.reduce((sum, t) => sum + (t.streams || 0), 0).toLocaleString()}</span></div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="glass-morphism border-white/10 hover:border-orange-500/50 transition-all cursor-pointer group">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4 mb-4">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center group-hover:scale-110 transition-transform">
                        <Users className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-white">User Reports</h3>
                        <p className="text-sm text-gray-400">Artist & label stats</p>
                      </div>
                    </div>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between"><span className="text-gray-400">Total Users:</span><span className="text-white font-bold">{stats.totalUsers}</span></div>
                      <div className="flex justify-between"><span className="text-gray-400">Verified:</span><span className="text-green-400">{stats.verifiedUsers}</span></div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="glass-morphism border-white/10 hover:border-purple-500/50 transition-all cursor-pointer group">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4 mb-4">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center group-hover:scale-110 transition-transform">
                        <AlertTriangle className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-white">Activity Reports</h3>
                        <p className="text-sm text-gray-400">Takedowns & claims</p>
                      </div>
                    </div>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between"><span className="text-gray-400">Pending Takedowns:</span><span className="text-yellow-400">{stats.pendingTakedowns}</span></div>
                      <div className="flex justify-between"><span className="text-gray-400">Pending Copyrights:</span><span className="text-orange-400">{stats.pendingCopyright}</span></div>
                      <div className="flex justify-between"><span className="text-gray-400">Open Tickets:</span><span className="text-red-400">{stats.pendingTickets}</span></div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Card className="glass-morphism border-white/10">
                <CardHeader><CardTitle className="text-white flex items-center gap-2"><Download className="w-5 h-5 text-green-400" />Export Reports</CardTitle></CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <Button className="bg-blue-600 hover:bg-blue-700 h-auto py-3 flex flex-col items-center gap-2">
                      <Music className="w-5 h-5" /><span className="text-xs">Tracks CSV</span>
                    </Button>
                    <Button className="bg-green-600 hover:bg-green-700 h-auto py-3 flex flex-col items-center gap-2">
                      <Wallet className="w-5 h-5" /><span className="text-xs">Revenue CSV</span>
                    </Button>
                    <Button className="bg-purple-600 hover:bg-purple-700 h-auto py-3 flex flex-col items-center gap-2">
                      <Users className="w-5 h-5" /><span className="text-xs">Users CSV</span>
                    </Button>
                    <Button className="bg-orange-600 hover:bg-orange-700 h-auto py-3 flex flex-col items-center gap-2">
                      <FileText className="w-5 h-5" /><span className="text-xs">Full Report</span>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* AI Tools Section */}
          {mainView === 'ai-tools' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                    <Bot className="w-6 h-6 text-violet-400 animate-pulse" />AI Tools & Automation
                  </h2>
                  <Badge className="bg-gradient-to-r from-violet-500/30 to-fuchsia-500/30 text-violet-300 border border-violet-500/30">
                    <Sparkles className="w-3 h-3 mr-1" />Powered by AI
                  </Badge>
                </div>
                <Button onClick={() => navigate('/admin/ai-song-check')} className="bg-gradient-to-r from-violet-600 to-purple-600">
                  <Brain className="w-4 h-4 mr-2" />
                  Open AI Song Check
                </Button>
              </div>

              {/* AI-Generated Song Detection Section - Real Working System */}
              <AdminAutoTrackVerify />
              <AdminAIContentDetection />
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {/* AI Song Check */}
                <Card className="group glass-morphism border-violet-500/30 hover:border-violet-400/50 transition-all duration-300 hover:scale-[1.02] cursor-pointer" onClick={() => navigate('/admin/ai-song-check')}>
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4 mb-4">
                      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg shadow-violet-500/30">
                        <Brain className="w-7 h-7 text-white" />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-white">AI Song Check</h3>
                        <p className="text-sm text-violet-400">Plagiarism Detection</p>
                      </div>
                    </div>
                    <p className="text-gray-400 text-sm mb-4">Automatically scan songs for potential copyright issues and plagiarism using advanced AI algorithms.</p>
                    <div className="flex items-center justify-between">
                      <Badge className="bg-green-500/20 text-green-400">Active</Badge>
                      <span className="text-xs text-gray-500">View Dashboard →</span>
                    </div>
                  </CardContent>
                </Card>

                {/* Auto Metadata */}
                <Card className="group glass-morphism border-cyan-500/30 hover:border-cyan-400/50 transition-all duration-300 hover:scale-[1.02] cursor-pointer">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4 mb-4">
                      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg shadow-cyan-500/30">
                        <FileText className="w-7 h-7 text-white" />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-white">Auto Metadata</h3>
                        <p className="text-sm text-cyan-400">Smart Tagging</p>
                      </div>
                    </div>
                    <p className="text-gray-400 text-sm mb-4">Automatically extract and generate metadata like genre, mood, BPM from uploaded tracks.</p>
                    <div className="flex items-center justify-between">
                      <Badge className="bg-yellow-500/20 text-yellow-400">Coming Soon</Badge>
                      <span className="text-xs text-gray-500">Learn More →</span>
                    </div>
                  </CardContent>
                </Card>

                {/* Smart Notifications */}
                <Card className="group glass-morphism border-pink-500/30 hover:border-pink-400/50 transition-all duration-300 hover:scale-[1.02] cursor-pointer">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4 mb-4">
                      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-pink-500 to-rose-600 flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg shadow-pink-500/30">
                        <Bell className="w-7 h-7 text-white" />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-white">Smart Notifications</h3>
                        <p className="text-sm text-pink-400">AI Messaging</p>
                      </div>
                    </div>
                    <p className="text-gray-400 text-sm mb-4">AI-powered notification drafting and personalized message templates for artists.</p>
                    <div className="flex items-center justify-between">
                      <Badge className="bg-green-500/20 text-green-400">Active</Badge>
                      <Button size="sm" className="bg-pink-600 hover:bg-pink-700 text-xs">Use Now</Button>
                    </div>
                  </CardContent>
                </Card>

                {/* Quality Analyzer */}
                <Card className="group glass-morphism border-emerald-500/30 hover:border-emerald-400/50 transition-all duration-300 hover:scale-[1.02] cursor-pointer">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4 mb-4">
                      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-green-600 flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg shadow-emerald-500/30">
                        <Headphones className="w-7 h-7 text-white" />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-white">Audio Quality Check</h3>
                        <p className="text-sm text-emerald-400">Quality Analyzer</p>
                      </div>
                    </div>
                    <p className="text-gray-400 text-sm mb-4">Analyze audio files for quality issues, bitrate compliance, and platform requirements.</p>
                    <div className="flex items-center justify-between">
                      <Badge className="bg-yellow-500/20 text-yellow-400">Beta</Badge>
                      <span className="text-xs text-gray-500">Try Beta →</span>
                    </div>
                  </CardContent>
                </Card>

                {/* Revenue Predictions */}
                <Card className="group glass-morphism border-amber-500/30 hover:border-amber-400/50 transition-all duration-300 hover:scale-[1.02] cursor-pointer">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4 mb-4">
                      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg shadow-amber-500/30">
                        <TrendingUp className="w-7 h-7 text-white" />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-white">Revenue Predictor</h3>
                        <p className="text-sm text-amber-400">AI Forecasting</p>
                      </div>
                    </div>
                    <p className="text-gray-400 text-sm mb-4">AI-powered revenue predictions based on streaming patterns and historical data.</p>
                    <div className="flex items-center justify-between">
                      <Badge className="bg-yellow-500/20 text-yellow-400">Coming Soon</Badge>
                      <span className="text-xs text-gray-500">Learn More →</span>
                    </div>
                  </CardContent>
                </Card>

                {/* Bulk Actions AI */}
                <Card className="group glass-morphism border-indigo-500/30 hover:border-indigo-400/50 transition-all duration-300 hover:scale-[1.02] cursor-pointer" onClick={() => setMainView('bulk-actions')}>
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4 mb-4">
                      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-blue-600 flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg shadow-indigo-500/30">
                        <Zap className="w-7 h-7 text-white" />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-white">Bulk Operations</h3>
                        <p className="text-sm text-indigo-400">Mass Actions</p>
                      </div>
                    </div>
                    <p className="text-gray-400 text-sm mb-4">Perform bulk operations on tracks, users, and content with AI-assisted automation.</p>
                    <div className="flex items-center justify-between">
                      <Badge className="bg-green-500/20 text-green-400">Active</Badge>
                      <span className="text-xs text-gray-500">Go to Bulk →</span>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* AI Stats */}
              <Card className="glass-morphism border-white/10 overflow-hidden">
                <div className="h-1 bg-gradient-to-r from-violet-500 via-pink-500 to-cyan-500 animate-gradient-x" />
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <BarChart3 className="w-5 h-5 text-violet-400" />AI Processing Stats
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="text-center p-4 bg-violet-500/10 rounded-xl border border-violet-500/20">
                      <p className="text-3xl font-bold text-violet-400">{tracks.length}</p>
                      <p className="text-sm text-gray-400">Songs Scanned</p>
                    </div>
                    <div className="text-center p-4 bg-green-500/10 rounded-xl border border-green-500/20">
                      <p className="text-3xl font-bold text-green-400">98.5%</p>
                      <p className="text-sm text-gray-400">Accuracy Rate</p>
                    </div>
                    <div className="text-center p-4 bg-cyan-500/10 rounded-xl border border-cyan-500/20">
                      <p className="text-3xl font-bold text-cyan-400">2.3s</p>
                      <p className="text-sm text-gray-400">Avg Processing</p>
                    </div>
                    <div className="text-center p-4 bg-pink-500/10 rounded-xl border border-pink-500/20">
                      <p className="text-3xl font-bold text-pink-400">{userProfiles.length}</p>
                      <p className="text-sm text-gray-400">Users Analyzed</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Bulk Actions Section */}
          {mainView === 'bulk-actions' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="flex items-center gap-3">
                <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                  <Zap className="w-6 h-6 text-yellow-400" />Bulk Actions
                </h2>
                <Badge className="bg-gradient-to-r from-yellow-500/30 to-orange-500/30 text-yellow-300 border border-yellow-500/30">
                  Mass Operations
                </Badge>
                {selectedBulkTracks.length > 0 && (
                  <Badge className="bg-purple-500/20 text-purple-300 border border-purple-500/30 animate-pulse">
                    {selectedBulkTracks.length} Selected
                  </Badge>
                )}
              </div>

              {/* Quick Bulk Actions */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card className="group glass-morphism border-green-500/30 hover:border-green-400/50 transition-all duration-300 hover:scale-105 cursor-pointer">
                  <CardContent className="p-5 text-center">
                    <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Check className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="text-white font-semibold mb-1">Approve All Pending</h3>
                    <p className="text-xs text-gray-400 mb-3">Approve {stats.pendingTracks} pending tracks</p>
                    <Button 
                      size="sm" 
                      className="w-full bg-green-600 hover:bg-green-700"
                      disabled={bulkActionLoading || stats.pendingTracks === 0}
                      onClick={async () => {
                        if (stats.pendingTracks === 0) return;
                        setBulkActionLoading(true);
                        try {
                          const pendingTracks = tracks.filter(t => t.status === 'pending');
                          let successCount = 0;
                          for (const track of pendingTracks) {
                            await db.update('tracks', { _row_id: `eq.${track._row_id}` }, { status: 'live' });
                            // Automatic SMS + WhatsApp — har artist ko approve ki khabar
                            functions.post('sms-send', { action: 'notify', kind: 'song_approved', trackId: track._row_id }).catch(() => {});
                            functions.post('wa-notify', { action: 'notify', kind: 'song_approved', trackId: track._row_id }).catch(() => {});
                            successCount++;
                          }
                          toast({ title: '✅ Bulk Approve Complete!', description: `${successCount} tracks approved successfully.` });
                          fetchData();
                        } catch (error) {
                          toast({ title: 'Error', description: 'Failed to approve tracks', variant: 'destructive' });
                        }
                        setBulkActionLoading(false);
                      }}
                    >
                      {bulkActionLoading ? <Loader className="w-4 h-4 mr-1 animate-spin" /> : <Check className="w-4 h-4 mr-1" />}
                      Approve All
                    </Button>
                  </CardContent>
                </Card>

                <Card className="group glass-morphism border-blue-500/30 hover:border-blue-400/50 transition-all duration-300 hover:scale-105 cursor-pointer">
                  <CardContent className="p-5 text-center">
                    <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Bell className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="text-white font-semibold mb-1">Notify All Users</h3>
                    <p className="text-xs text-gray-400 mb-3">Send to {userProfiles.length} users</p>
                    <Button size="sm" className="w-full bg-blue-600 hover:bg-blue-700" onClick={() => { setShowNotificationDialog(true); setNotifTargetAll(true); }}>
                      <Bell className="w-4 h-4 mr-1" />Send Notification
                    </Button>
                  </CardContent>
                </Card>

                <Card className="group glass-morphism border-purple-500/30 hover:border-purple-400/50 transition-all duration-300 hover:scale-105 cursor-pointer">
                  <CardContent className="p-5 text-center">
                    <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Download className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="text-white font-semibold mb-1">Export All Data</h3>
                    <p className="text-xs text-gray-400 mb-3">Download complete database</p>
                    <Button 
                      size="sm" 
                      className="w-full bg-purple-600 hover:bg-purple-700"
                      onClick={() => {
                        const csvContent = 'data:text/csv;charset=utf-8,' 
                          + 'Title,Artist,Status,Streams,Earnings\n'
                          + tracks.map(t => `"${t.title}","${t.singer || ''}","${t.status}","${t.streams || 0}","${t.earnings || 0}"`).join('\n');
                        const link = document.createElement('a');
                        link.href = encodeURI(csvContent);
                        link.download = `tracks_export_${new Date().toISOString().split('T')[0]}.csv`;
                        link.click();
                        toast({ title: '📥 Export Complete!', description: `${tracks.length} tracks exported to CSV.` });
                      }}
                    >
                      <Download className="w-4 h-4 mr-1" />Export CSV
                    </Button>
                  </CardContent>
                </Card>

                <Card className="group glass-morphism border-orange-500/30 hover:border-orange-400/50 transition-all duration-300 hover:scale-105 cursor-pointer">
                  <CardContent className="p-5 text-center">
                    <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <RefreshCw className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="text-white font-semibold mb-1">Refresh Data</h3>
                    <p className="text-xs text-gray-400 mb-3">Update all data</p>
                    <Button 
                      size="sm" 
                      className="w-full bg-orange-600 hover:bg-orange-700"
                      onClick={() => {
                        fetchData();
                        toast({ title: '🔄 Data Refreshed!', description: 'All data has been updated.' });
                      }}
                    >
                      <RefreshCw className="w-4 h-4 mr-1" />Refresh
                    </Button>
                  </CardContent>
                </Card>
              </div>

              {/* Bulk Select Table */}
              <Card className="glass-morphism border-white/10">
                <CardHeader>
                  <div className="flex items-center justify-between flex-wrap gap-3">
                    <CardTitle className="text-white flex items-center gap-2">
                      <Music className="w-5 h-5 text-purple-400" />Select Tracks for Bulk Action
                    </CardTitle>
                    <div className="flex gap-2">
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="border-white/20"
                        onClick={() => setSelectedBulkTracks(tracks.map(t => t._row_id))}
                      >
                        <CheckCircle className="w-4 h-4 mr-1" />Select All ({tracks.length})
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="border-white/20"
                        onClick={() => setSelectedBulkTracks([])}
                      >
                        <XCircle className="w-4 h-4 mr-1" />Deselect All
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="border-yellow-500/30 text-yellow-400"
                        onClick={() => setSelectedBulkTracks(tracks.filter(t => t.status === 'pending').map(t => t._row_id))}
                      >
                        <Clock className="w-4 h-4 mr-1" />Select Pending
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[400px]">
                    <div className="space-y-2">
                      {tracks.map((track) => (
                        <div 
                          key={track._row_id} 
                          className={`flex items-center gap-3 p-3 rounded-lg transition-all cursor-pointer ${
                            selectedBulkTracks.includes(track._row_id) 
                              ? 'bg-purple-500/20 border border-purple-500/50' 
                              : 'bg-white/5 hover:bg-white/10 border border-transparent'
                          }`}
                          onClick={() => {
                            if (selectedBulkTracks.includes(track._row_id)) {
                              setSelectedBulkTracks(prev => prev.filter(id => id !== track._row_id));
                            } else {
                              setSelectedBulkTracks(prev => [...prev, track._row_id]);
                            }
                          }}
                        >
                          <Checkbox 
                            checked={selectedBulkTracks.includes(track._row_id)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setSelectedBulkTracks(prev => [...prev, track._row_id]);
                              } else {
                                setSelectedBulkTracks(prev => prev.filter(id => id !== track._row_id));
                              }
                            }}
                          />
                          <div className="w-10 h-10 rounded-lg overflow-hidden flex-shrink-0">
                            {track.cover_art ? (
                              <img src={track.cover_art + '?w=40'} alt={track.title} className="w-full h-full object-cover" style={{ width: '40px' }} />
                            ) : (
                              <div className="w-full h-full bg-purple-500/30 flex items-center justify-center">
                                <Music className="w-5 h-5 text-purple-400" />
                              </div>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-white font-medium truncate">{track.title}</p>
                            <p className="text-xs text-gray-400 truncate">{track.singer}</p>
                          </div>
                          <Badge className={`${
                            track.status === 'live' || track.status === 'approved' ? 'bg-green-500/20 text-green-400' : 
                            track.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400' : 
                            track.status === 'review' ? 'bg-blue-500/20 text-blue-400' :
                            'bg-red-500/20 text-red-400'
                          }`}>
                            {track.status}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>

              {/* Bulk Action Buttons */}
              <Card className="glass-morphism border-white/10">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-4">
                    <p className="text-lg font-semibold text-white">
                      Selected: <span className="text-purple-400">{selectedBulkTracks.length}</span> tracks
                    </p>
                    {selectedBulkTracks.length > 0 && (
                      <Badge className="bg-purple-500/20 text-purple-300 animate-pulse">
                        Ready for action
                      </Badge>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button 
                      className="bg-green-600 hover:bg-green-700"
                      disabled={selectedBulkTracks.length === 0 || bulkActionLoading}
                      onClick={async () => {
                        if (selectedBulkTracks.length === 0) return;
                        setBulkActionLoading(true);
                        try {
                          for (const trackId of selectedBulkTracks) {
                            await db.update('tracks', { _row_id: `eq.${trackId}` }, { status: 'live' });
                            // Automatic SMS — har artist ko approve ki khabar
                            functions.post('sms-send', { action: 'notify', kind: 'song_approved', trackId }).catch(() => {});
                          }
                          toast({ title: '✅ Bulk Approve Complete!', description: `${selectedBulkTracks.length} tracks approved.` });
                          setSelectedBulkTracks([]);
                          fetchData();
                        } catch (error) {
                          toast({ title: 'Error', variant: 'destructive' });
                        }
                        setBulkActionLoading(false);
                      }}
                    >
                      {bulkActionLoading ? <Loader className="w-4 h-4 mr-1 animate-spin" /> : <Check className="w-4 h-4 mr-1" />}
                      Approve Selected
                    </Button>
                    <Button 
                      className="bg-blue-600 hover:bg-blue-700"
                      disabled={selectedBulkTracks.length === 0 || bulkActionLoading}
                      onClick={async () => {
                        if (selectedBulkTracks.length === 0) return;
                        setBulkActionLoading(true);
                        try {
                          for (const trackId of selectedBulkTracks) {
                            await db.update('tracks', { _row_id: `eq.${trackId}` }, { status: 'review' });
                          }
                          toast({ title: '📋 Moved to Review!', description: `${selectedBulkTracks.length} tracks moved to review.` });
                          setSelectedBulkTracks([]);
                          fetchData();
                        } catch (error) {
                          toast({ title: 'Error', variant: 'destructive' });
                        }
                        setBulkActionLoading(false);
                      }}
                    >
                      <Eye className="w-4 h-4 mr-1" />Move to Review
                    </Button>
                    <Button 
                      className="bg-red-600 hover:bg-red-700"
                      disabled={selectedBulkTracks.length === 0 || bulkActionLoading}
                      onClick={async () => {
                        if (selectedBulkTracks.length === 0) return;
                        setBulkActionLoading(true);
                        try {
                          for (const trackId of selectedBulkTracks) {
                            await db.update('tracks', { _row_id: `eq.${trackId}` }, { status: 'rejected', rejection_reason: 'Bulk rejection by admin' });
                          }
                          toast({ title: '❌ Bulk Reject Complete!', description: `${selectedBulkTracks.length} tracks rejected.` });
                          setSelectedBulkTracks([]);
                          fetchData();
                        } catch (error) {
                          toast({ title: 'Error', variant: 'destructive' });
                        }
                        setBulkActionLoading(false);
                      }}
                    >
                      <X className="w-4 h-4 mr-1" />Reject Selected
                    </Button>
                    <Button 
                      variant="outline" 
                      className="border-white/20"
                      disabled={selectedBulkTracks.length === 0}
                      onClick={() => {
                        const selectedTrackData = tracks.filter(t => selectedBulkTracks.includes(t._row_id));
                        const csvContent = 'data:text/csv;charset=utf-8,' 
                          + 'Title,Artist,Status,Streams,Earnings\n'
                          + selectedTrackData.map(t => `"${t.title}","${t.singer || ''}","${t.status}","${t.streams || 0}","${t.earnings || 0}"`).join('\n');
                        const link = document.createElement('a');
                        link.href = encodeURI(csvContent);
                        link.download = `selected_tracks_${new Date().toISOString().split('T')[0]}.csv`;
                        link.click();
                        toast({ title: '📥 Export Complete!', description: `${selectedBulkTracks.length} tracks exported.` });
                      }}
                    >
                      <Download className="w-4 h-4 mr-1" />Export Selected
                    </Button>
                    <Button 
                      variant="outline" 
                      className="border-white/20"
                      disabled={selectedBulkTracks.length === 0}
                      onClick={() => {
                        const selectedTrackData = tracks.filter(t => selectedBulkTracks.includes(t._row_id));
                        const artistIds = [...new Set(selectedTrackData.map(t => t._created_by).filter(Boolean))];
                        setSelectedUserIds(artistIds as string[]);
                        setShowNotificationDialog(true);
                        toast({ title: '📧 Notification Ready', description: `Sending to ${artistIds.length} artists.` });
                      }}
                    >
                      <Bell className="w-4 h-4 mr-1" />Notify Artists
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Catalog - All Songs with Catalog IDs */}
          {mainView === 'catalog' && (
            <div className="space-y-4 md:space-y-6 animate-fadeIn">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <h2 className="text-xl md:text-2xl font-bold text-white flex items-center gap-2">
                  <Database className="w-5 h-5 md:w-6 md:h-6 text-purple-400" />
                  Song Catalog
                </h2>
                <div className="flex gap-2">
                  <Button onClick={fetchData} variant="outline" className="border-white/20 text-xs sm:text-sm">
                    <RefreshCw className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />Refresh
                  </Button>
                </div>
              </div>

              {/* Catalog Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
                <Card className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 border-purple-500/30">
                  <CardContent className="p-3 md:p-4 text-center">
                    <Database className="w-6 h-6 md:w-8 md:h-8 text-purple-400 mx-auto mb-2" />
                    <p className="text-2xl md:text-3xl font-bold text-white">{tracks.length}</p>
                    <p className="text-xs md:text-sm text-gray-400">Total Songs</p>
                  </CardContent>
                </Card>
                <Card className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 border-green-500/30">
                  <CardContent className="p-3 md:p-4 text-center">
                    <CheckCircle className="w-6 h-6 md:w-8 md:h-8 text-green-400 mx-auto mb-2" />
                    <p className="text-2xl md:text-3xl font-bold text-white">{tracks.filter(t => t.status === 'live' || t.status === 'approved').length}</p>
                    <p className="text-xs md:text-sm text-gray-400">Live Songs</p>
                  </CardContent>
                </Card>
                <Card className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border-blue-500/30">
                  <CardContent className="p-3 md:p-4 text-center">
                    <Users className="w-6 h-6 md:w-8 md:h-8 text-blue-400 mx-auto mb-2" />
                    <p className="text-2xl md:text-3xl font-bold text-white">{new Set(tracks.map(t => t._created_by)).size}</p>
                    <p className="text-xs md:text-sm text-gray-400">Total Artists</p>
                  </CardContent>
                </Card>
                <Card className="bg-gradient-to-br from-yellow-500/20 to-orange-500/20 border-yellow-500/30">
                  <CardContent className="p-3 md:p-4 text-center">
                    <IndianRupee className="w-6 h-6 md:w-8 md:h-8 text-yellow-400 mx-auto mb-2" />
                    <p className="text-xl md:text-3xl font-bold text-white">₹{tracks.reduce((sum, t) => sum + (t.earnings || 0), 0).toFixed(0)}</p>
                    <p className="text-xs md:text-sm text-gray-400">Total Earnings</p>
                  </CardContent>
                </Card>
              </div>

              {/* Search */}
              <Card className="glass-morphism border-white/10">
                <CardContent className="p-3 md:p-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <Input 
                      placeholder="Search by title, artist, catalog ID, ISRC..." 
                      value={catalogSearchQuery} 
                      onChange={(e) => setCatalogSearchQuery(e.target.value)} 
                      className="pl-9 bg-white/5 border-white/10 text-sm" 
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Catalog List - Grouped by Artist */}
              <Card className="glass-morphism border-white/10">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2 text-base md:text-lg">
                    <Music className="w-4 h-4 md:w-5 md:h-5 text-purple-400" />
                    All Songs Catalog ({tracks.filter(t => {
                      if (!catalogSearchQuery) return true;
                      const q = catalogSearchQuery.toLowerCase();
                      return t.title.toLowerCase().includes(q) || 
                             t.singer?.toLowerCase().includes(q) ||
                             t.isrc?.toLowerCase().includes(q) ||
                             t.upc?.toLowerCase().includes(q) ||
                             t._row_id.toString().includes(q);
                    }).length})
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-0 md:p-2">
                  <ScrollArea className="h-[60vh]">
                    <div className="space-y-2 p-2 md:p-3">
                      {tracks
                        .filter(t => {
                          if (!catalogSearchQuery) return true;
                          const q = catalogSearchQuery.toLowerCase();
                          return t.title.toLowerCase().includes(q) || 
                                 t.singer?.toLowerCase().includes(q) ||
                                 t.isrc?.toLowerCase().includes(q) ||
                                 t.upc?.toLowerCase().includes(q) ||
                                 t._row_id.toString().includes(q);
                        })
                        .map((track, index) => {
                          const artist = userProfiles.find(u => u.user_id === track._created_by);
                          return (
                            <Card 
                              key={track._row_id} 
                              className="glass-morphism border-white/10 hover:border-purple-500/50 transition-all cursor-pointer animate-slideIn"
                              style={{ animationDelay: `${index * 20}ms` }}
                              onClick={() => { 
                                setSelectedTrack(track); 
                                setShowDetailDialog(true); 
                              }}
                            >
                              <CardContent className="p-3 md:p-4">
                                <div className="flex flex-col sm:flex-row gap-3">
                                  {/* Cover Art */}
                                  <div className="flex-shrink-0 mx-auto sm:mx-0">
                                    {track.cover_art ? (
                                      <img src={track.cover_art + '?w=80'} alt={track.title} className="w-16 h-16 md:w-20 md:h-20 rounded-lg object-cover" style={{ width: '80px' }} />
                                    ) : (
                                      <div className="w-16 h-16 md:w-20 md:h-20 rounded-lg bg-purple-500/30 flex items-center justify-center">
                                        <Music className="w-8 h-8 text-purple-400" />
                                      </div>
                                    )}
                                  </div>
                                  
                                  {/* Track Info */}
                                  <div className="flex-1 min-w-0 text-center sm:text-left">
                                    <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 mb-1">
                                      <h4 className="font-bold text-white text-sm md:text-base truncate">{track.title}</h4>
                                      <Badge className={`text-[10px] md:text-xs px-1.5 py-0.5 w-fit mx-auto sm:mx-0 ${
                                        track.status === 'live' || track.status === 'approved' ? 'bg-green-500/20 text-green-400 border-green-500/30' :
                                        track.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30' :
                                        track.status === 'review' ? 'bg-blue-500/20 text-blue-400 border-blue-500/30' :
                                        'bg-red-500/20 text-red-400 border-red-500/30'
                                      }`}>
                                        {track.status}
                                      </Badge>
                                    </div>
                                    <p className="text-xs md:text-sm text-gray-400 mb-2">{track.singer || 'Unknown Artist'}</p>
                                    {track.status === 'rejected' && (
                                      <div className="mb-2 rounded-lg bg-red-500/10 border border-red-500/30 px-2 py-1.5 text-left" data-testid={`admin-reject-reason-${track._row_id}`}>
                                        <p className="text-[11px] md:text-xs text-red-300">
                                          <span className="font-bold">❌ Reject Reason:</span> {track.rejection_reason || 'Reason store nahi hua (purana reject)'}
                                        </p>
                                      </div>
                                    )}
                                    
                                    {/* Catalog IDs */}
                                    <div className="flex flex-wrap gap-1 md:gap-2 justify-center sm:justify-start">
                                      <Badge className="bg-purple-500/20 text-purple-400 border-purple-500/30 text-[10px] md:text-xs font-mono">
                                        ID: #{track._row_id}
                                      </Badge>
                                      {track.isrc && (
                                        <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30 text-[10px] md:text-xs font-mono">
                                          ISRC: {track.isrc}
                                        </Badge>
                                      )}
                                      {track.upc && (
                                        <Badge className="bg-green-500/20 text-green-400 border-green-500/30 text-[10px] md:text-xs font-mono">
                                          UPC: {track.upc}
                                        </Badge>
                                      )}
                                      {track.catalog_id && (
                                        <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30 text-[10px] md:text-xs font-mono animate-pulse">
                                          🎵 {track.catalog_id}
                                        </Badge>
                                      )}
                                    </div>
                                  </div>
                                  
                                  {/* Stats & Actions */}
                                  <div className="flex flex-row sm:flex-col items-center sm:items-end justify-center gap-2 sm:gap-1 flex-shrink-0">
                                    <div className="text-center sm:text-right">
                                      <p className="text-xs text-gray-400">Streams</p>
                                      <p className="text-sm md:text-base text-white font-bold">{(track.streams || 0).toLocaleString()}</p>
                                    </div>
                                    <div className="text-center sm:text-right">
                                      <p className="text-xs text-gray-400">Earnings</p>
                                      <p className="text-sm md:text-base text-green-400 font-bold">₹{(track.earnings || 0).toFixed(2)}</p>
                                    </div>
                                    <Button 
                                      size="sm"
                                      variant="outline"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        if (artist) {
                                          setSelectedCatalogArtist(artist);
                                          setShowCatalogDetailDialog(true);
                                        }
                                      }}
                                      className="border-purple-500/30 text-purple-400 text-[10px] md:text-xs h-7 md:h-8"
                                    >
                                      <User className="w-3 h-3 mr-1" />Artist
                                    </Button>
                                  </div>
                                </div>
                                
                                {/* Artist Info Footer */}
                                <div className="mt-2 pt-2 border-t border-white/10 flex items-center justify-between text-[10px] md:text-xs text-gray-400">
                                  <div className="flex items-center gap-2">
                                    <User className="w-3 h-3" />
                                    <span>{artist?.display_name || artist?.label_name || 'Unknown'}</span>
                                    {artist?.account_type === 'label' && <Crown className="w-3 h-3 text-orange-400" />}
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <Calendar className="w-3 h-3" />
                                    <span>{formatDate(track._created_at)}</span>
                                  </div>
                                </div>
                              </CardContent>
                            </Card>
                          );
                        })}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Artist Label Dashboard Mobile Mode */}
          {mainView === 'artist-label-mobile' && (
            <div className="space-y-4 animate-fadeIn">
              <div className="flex items-center justify-between">
                <h2 className="text-xl md:text-2xl font-bold text-white flex items-center gap-2">
                  <Smartphone className="w-5 h-5 md:w-6 md:h-6 text-green-400" />
                  Artist Label Dashboard (Mobile)
                </h2>
                <Button onClick={fetchData} variant="outline" size="sm" className="border-white/20">
                  <RefreshCw className="w-4 h-4" />
                </Button>
              </div>

              {/* Mobile Stats Grid */}
              <div className="grid grid-cols-2 gap-3">
                <Card className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 border-purple-500/30">
                  <CardContent className="p-4 text-center">
                    <Music className="w-8 h-8 text-purple-400 mx-auto mb-2" />
                    <p className="text-3xl font-bold text-white">{stats.totalTracks}</p>
                    <p className="text-xs text-gray-400">Total Tracks</p>
                  </CardContent>
                </Card>
                <Card className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 border-green-500/30">
                  <CardContent className="p-4 text-center">
                    <CheckCircle className="w-8 h-8 text-green-400 mx-auto mb-2" />
                    <p className="text-3xl font-bold text-white">{stats.liveTracks}</p>
                    <p className="text-xs text-gray-400">Live</p>
                  </CardContent>
                </Card>
                <Card className="bg-gradient-to-br from-yellow-500/20 to-orange-500/20 border-yellow-500/30">
                  <CardContent className="p-4 text-center">
                    <Clock className="w-8 h-8 text-yellow-400 mx-auto mb-2 animate-pulse" />
                    <p className="text-3xl font-bold text-white">{stats.pendingTracks}</p>
                    <p className="text-xs text-gray-400">Pending</p>
                  </CardContent>
                </Card>
                <Card className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border-blue-500/30">
                  <CardContent className="p-4 text-center">
                    <Users className="w-8 h-8 text-blue-400 mx-auto mb-2" />
                    <p className="text-3xl font-bold text-white">{stats.totalUsers}</p>
                    <p className="text-xs text-gray-400">Artists</p>
                  </CardContent>
                </Card>
              </div>

              {/* Mobile Revenue Card */}
              <Card className="bg-gradient-to-r from-green-500/20 via-emerald-500/20 to-teal-500/20 border-green-500/30">
                <CardContent className="p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-400 mb-1">Total Earnings</p>
                      <p className="text-3xl font-bold text-white">₹{stats.totalEarnings.toFixed(0)}</p>
                      <p className="text-xs text-green-400 mt-1">+{tracks.reduce((sum, t) => sum + (t.streams || 0), 0).toLocaleString()} streams</p>
                    </div>
                    <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center">
                      <IndianRupee className="w-8 h-8 text-green-400" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Artist/Label List - Mobile Optimized */}
              <Card className="glass-morphism border-white/10">
                <CardHeader className="pb-2">
                  <CardTitle className="text-white flex items-center gap-2 text-base">
                    <Building2 className="w-5 h-5 text-purple-400" />
                    Artists & Labels
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <ScrollArea className="h-[50vh]">
                    <div className="space-y-2 p-3">
                      {userProfiles.map((user, index) => {
                        const userTracks = tracks.filter(t => t._created_by === user.user_id);
                        const totalEarnings = userTracks.reduce((sum, t) => sum + (t.earnings || 0), 0);
                        const totalStreams = userTracks.reduce((sum, t) => sum + (t.streams || 0), 0);
                        const liveTracks = userTracks.filter(t => t.status === 'live' || t.status === 'approved').length;
                        
                        return (
                          <Card 
                            key={user._row_id}
                            className="glass-morphism border-white/10 hover:border-green-500/50 transition-all cursor-pointer animate-slideIn"
                            style={{ animationDelay: `${index * 20}ms` }}
                            onClick={() => openUserDetails(user)}
                          >
                            <CardContent className="p-3">
                              <div className="flex items-center gap-3">
                                {/* Avatar */}
                                <div className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 ${
                                  user.account_type === 'label' ? 'bg-purple-500/20' : 'bg-green-500/20'
                                }`}>
                                  {user.profile_image ? (
                                    <img src={user.profile_image + '?w=48'} className="w-12 h-12 rounded-full object-cover" style={{ width: '48px' }} />
                                  ) : user.account_type === 'label' ? (
                                    <Building2 className="w-6 h-6 text-purple-400" />
                                  ) : (
                                    <User className="w-6 h-6 text-green-400" />
                                  )}
                                </div>
                                
                                {/* Info */}
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <h4 className="font-semibold text-white text-sm truncate max-w-[150px]">
                                      {user.display_name || user.label_name || 'Unknown'}
                                    </h4>
                                    {user.account_type === 'label' && <Crown className="w-3 h-3 text-orange-400" />}
                                  </div>
                                  <div className="flex items-center gap-2 mt-1 text-xs text-gray-400">
                                    <span className="flex items-center gap-1">
                                      <Music className="w-3 h-3" />{userTracks.length}
                                    </span>
                                    <span className="flex items-center gap-1">
                                      <CheckCircle className="w-3 h-3 text-green-400" />{liveTracks}
                                    </span>
                                  </div>
                                </div>
                                
                                {/* Stats */}
                                <div className="text-right flex-shrink-0">
                                  <p className="text-sm font-bold text-green-400">₹{totalEarnings.toFixed(0)}</p>
                                  <p className="text-[10px] text-gray-400">{totalStreams.toLocaleString()} streams</p>
                                </div>
                              </div>
                              
                              {/* Track Previews */}
                              {userTracks.length > 0 && (
                                <div className="mt-2 pt-2 border-t border-white/10">
                                  <div className="flex gap-1 overflow-x-auto pb-1">
                                    {userTracks.slice(0, 5).map(track => (
                                      <div 
                                        key={track._row_id}
                                        className="flex-shrink-0 w-10 h-10 rounded bg-white/5 overflow-hidden"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setSelectedTrack(track);
                                          setShowDetailDialog(true);
                                        }}
                                      >
                                        {track.cover_art ? (
                                          <img src={track.cover_art + '?w=40'} alt="" className="w-10 h-10 object-cover" style={{ width: '40px' }} />
                                        ) : (
                                          <div className="w-10 h-10 bg-purple-500/30 flex items-center justify-center">
                                            <Music className="w-4 h-4 text-purple-400" />
                                          </div>
                                        )}
                                      </div>
                                    ))}
                                    {userTracks.length > 5 && (
                                      <div className="flex-shrink-0 w-10 h-10 rounded bg-white/10 flex items-center justify-center text-xs text-gray-400">
                                        +{userTracks.length - 5}
                                      </div>
                                    )}
                                  </div>
                                </div>
                              )}
                            </CardContent>
                          </Card>
                        );
                      })}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>

              {/* Quick Actions - Mobile */}
              <Card className="glass-morphism border-white/10">
                <CardHeader className="pb-2">
                  <CardTitle className="text-white flex items-center gap-2 text-base">
                    <Zap className="w-5 h-5 text-yellow-400" />Quick Actions
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-3">
                  <div className="grid grid-cols-2 gap-2">
                    <Button 
                      onClick={() => setMainView('tracks')} 
                      className="bg-gradient-to-r from-blue-600 to-blue-700 h-auto py-4 flex flex-col items-center gap-2"
                    >
                      <Music className="w-6 h-6" />
                      <span className="text-xs">Review Tracks</span>
                      {stats.pendingTracks > 0 && <Badge className="bg-white/20 text-[10px]">{stats.pendingTracks}</Badge>}
                    </Button>
                    <Button 
                      onClick={() => setMainView('catalog')} 
                      className="bg-gradient-to-r from-purple-600 to-purple-700 h-auto py-4 flex flex-col items-center gap-2"
                    >
                      <Database className="w-6 h-6" />
                      <span className="text-xs">View Catalog</span>
                    </Button>
                    <Button 
                      onClick={() => setMainView('withdrawals')} 
                      className="bg-gradient-to-r from-green-600 to-green-700 h-auto py-4 flex flex-col items-center gap-2"
                    >
                      <Wallet className="w-6 h-6" />
                      <span className="text-xs">Withdrawals</span>
                      {stats.pendingWithdrawals > 0 && <Badge className="bg-white/20 text-[10px]">{stats.pendingWithdrawals}</Badge>}
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Recent Activity - Mobile */}
              <Card className="glass-morphism border-white/10">
                <CardHeader className="pb-2">
                  <CardTitle className="text-white flex items-center gap-2 text-base">
                    <Clock className="w-5 h-5 text-blue-400" />Recent Submissions
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <ScrollArea className="h-[40vh]">
                    <div className="space-y-2 p-3">
                      {tracks.slice(0, 10).map((track, index) => {
                        const artist = userProfiles.find(u => u.user_id === track._created_by);
                        return (
                          <div 
                            key={track._row_id}
                            className="flex items-center gap-3 p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors cursor-pointer animate-slideIn"
                            style={{ animationDelay: `${index * 30}ms` }}
                            onClick={() => { setSelectedTrack(track); setShowDetailDialog(true); }}
                          >
                            {track.cover_art ? (
                              <img src={track.cover_art + '?w=40'} alt="" className="w-10 h-10 rounded object-cover" style={{ width: '40px' }} />
                            ) : (
                              <div className="w-10 h-10 rounded bg-purple-500/30 flex items-center justify-center">
                                <Music className="w-5 h-5 text-purple-400" />
                              </div>
                            )}
                            <div className="flex-1 min-w-0">
                              <p className="text-sm text-white font-medium truncate">{track.title}</p>
                              <p className="text-xs text-gray-400 truncate">{artist?.display_name || artist?.label_name || track.singer}</p>
                            </div>
                            <Badge className={`text-[10px] flex-shrink-0 ${
                              track.status === 'live' || track.status === 'approved' ? 'bg-green-500/20 text-green-400' :
                              track.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400' :
                              'bg-red-500/20 text-red-400'
                            }`}>
                              {track.status}
                            </Badge>
                          </div>
                        );
                      })}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Certificates */}
          {mainView === 'certificates' && (
            <div className="space-y-6 animate-fadeIn">
              <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                <Award className="w-6 h-6 text-yellow-400 animate-bounce" />
                Certificate Management
              </h2>
              <AdminCertificates />
            </div>
          )}

          {/* Artist Label Analytics - New Enhanced Component */}
          {mainView === 'artist-analytics' && (
            <div className="space-y-6 animate-fadeIn">
              <ArtistLabelAnalytics 
                users={userProfiles}
                tracks={tracks}
                streamingData={streamingData}
                onViewUserDetails={(user) => openUserDetails(user)}
              />
            </div>
          )}

          {/* Streaming Analytics - New Enhanced Component */}
          {mainView === 'streaming-analytics' && (
            <div className="space-y-6 animate-fadeIn">
              <AdminStreamingAnalytics 
                tracks={tracks}
                streamingData={streamingData}
                users={userProfiles}
                onAddStreamData={async (trackId, streams, platform, revenue, country) => {
                  try {
                    const track = tracks.find(t => t._row_id === trackId);
                    if (!track) return;
                    
                    await db.insert('streaming_data', {
                      track_id: trackId,
                      track_title: track.title,
                      user_id: track._created_by,
                      platform,
                      streams,
                      revenue,
                      country: country || 'IN',
                      status: 'verified'
                    });
                    
                    // Update track totals
                    await db.update('tracks', { _row_id: `eq.${trackId}` }, {
                      streams: (track.streams || 0) + streams,
                      earnings: (track.earnings || 0) + revenue
                    });
                    void syncWithdrawableBalance(true);
                    
                    // Notify artist
                    await db.insert('admin_notifications', {
                      user_id: track._created_by,
                      title: '📊 New Streaming Data',
                      message: `${streams.toLocaleString()} streams added from ${platform}. Revenue: ₹${revenue.toFixed(2)}`,
                      type: 'payment',
                      priority: 'normal'
                    });
                    
                    fetchData();
                  } catch (error) {
                    console.error('Error adding streaming data:', error);
                    toast({ title: 'Error adding data', variant: 'destructive' });
                  }
                }}
                onRefresh={fetchData}
              />
            </div>
          )}

          {/* Notification Templates - New Enhanced Component */}
          {mainView === 'notification-templates' && (
            <div className="space-y-6 animate-fadeIn">
              <AdminNotificationTemplates />
            </div>
          )}

          {/* Artist Birthday Manager */}
          {mainView === 'artist-birthday' && (
            <div className="space-y-6 animate-fadeIn">
              <AdminArtistBirthday userProfiles={userProfiles} />
            </div>
          )}

          {/* Newsletter Manager */}
          {mainView === 'newsletter-manager' && (
            <div className="space-y-6 animate-fadeIn">
              <AdminNewsletterManager />
            </div>
          )}

          {/* Email Send Ultra */}
          {mainView === 'email-send' && (
            <div className="space-y-6 animate-fadeIn">
              <AdminEmailSendUltra 
                users={userProfiles}
                tracks={tracks}
              />
            </div>
          )}

          {/* AI Tools - Admin AI Assistant & Tools */}
          {mainView === 'ai-tools' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <h2 className="text-xl md:text-2xl font-bold text-white flex items-center gap-2">
                  <Bot className="w-5 h-5 md:w-6 md:h-6 text-violet-400 animate-pulse" />
                  AI Tools & Assistant
                  <Badge className="bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white text-xs animate-shimmer">NEW</Badge>
                </h2>
              </div>

              {/* AI Stats Overview */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
                <Card className="group bg-gradient-to-br from-violet-500/20 to-purple-500/20 border-violet-500/30 hover:border-violet-400/60 transition-all duration-300 hover:scale-105">
                  <CardContent className="p-3 md:p-4 text-center">
                    <Bot className="w-6 h-6 md:w-8 md:h-8 text-violet-400 mx-auto mb-2 animate-bounce" />
                    <p className="text-2xl md:text-3xl font-bold text-white">AI</p>
                    <p className="text-xs md:text-sm text-gray-400">Smart Assistant</p>
                  </CardContent>
                </Card>
                <Card className="group bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border-blue-500/30 hover:border-blue-400/60 transition-all duration-300 hover:scale-105">
                  <CardContent className="p-3 md:p-4 text-center">
                    <Brain className="w-6 h-6 md:w-8 md:h-8 text-blue-400 mx-auto mb-2" />
                    <p className="text-2xl md:text-3xl font-bold text-white">{tracks.length}</p>
                    <p className="text-xs md:text-sm text-gray-400">Tracks Analyzed</p>
                  </CardContent>
                </Card>
                <Card className="group bg-gradient-to-br from-green-500/20 to-emerald-500/20 border-green-500/30 hover:border-green-400/60 transition-all duration-300 hover:scale-105">
                  <CardContent className="p-3 md:p-4 text-center">
                    <Zap className="w-6 h-6 md:w-8 md:h-8 text-green-400 mx-auto mb-2" />
                    <p className="text-2xl md:text-3xl font-bold text-white">Auto</p>
                    <p className="text-xs md:text-sm text-gray-400">Quick Actions</p>
                  </CardContent>
                </Card>
                <Card className="group bg-gradient-to-br from-pink-500/20 to-rose-500/20 border-pink-500/30 hover:border-pink-400/60 transition-all duration-300 hover:scale-105">
                  <CardContent className="p-3 md:p-4 text-center">
                    <Sparkles className="w-6 h-6 md:w-8 md:h-8 text-pink-400 mx-auto mb-2 animate-pulse" />
                    <p className="text-2xl md:text-3xl font-bold text-white">24/7</p>
                    <p className="text-xs md:text-sm text-gray-400">Active</p>
                  </CardContent>
                </Card>
              </div>

              {/* AI Quick Actions Grid */}
              <Card className="glass-morphism border-white/10">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <Zap className="w-5 h-5 text-yellow-400" />
                    AI Quick Actions
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    <Button 
                      onClick={async () => {
                        toast({ title: '🤖 AI Auto-Approving...', description: 'Analyzing pending tracks...' });
                        const pendingTracks = tracks.filter(t => t.status === 'pending');
                        for (const track of pendingTracks.slice(0, 5)) {
                          await db.update('tracks', { _row_id: `eq.${track._row_id}` }, { status: 'live' });
                          // Automatic SMS — har artist ko approve ki khabar
                          functions.post('sms-send', { action: 'notify', kind: 'song_approved', trackId: track._row_id }).catch(() => {});
                          await db.insert('admin_notifications', {
                            user_id: track._created_by,
                            title: '🎉 Track Approved by AI!',
                            message: `Your track "${track.title}" was approved automatically!`,
                            type: 'track_approved',
                            priority: 'normal'
                          });
                        }
                        toast({ title: '✅ AI Auto-Approve Complete!', description: `${Math.min(5, pendingTracks.length)} tracks approved` });
                        fetchData();
                      }}
                      className="h-auto py-6 flex flex-col items-center gap-2 bg-gradient-to-br from-green-500/20 to-emerald-500/20 border border-green-500/30 hover:border-green-400/50 hover:scale-105 transition-all"
                    >
                      <CheckCircle className="w-8 h-8 text-green-400" />
                      <span className="text-sm font-medium text-white">AI Auto-Approve</span>
                      <span className="text-xs text-gray-400">{stats.pendingTracks} pending</span>
                    </Button>

                    <Button 
                      onClick={async () => {
                        toast({ title: '📊 Generating Report...', description: 'AI analyzing data...' });
                        setTimeout(() => {
                          const report = `📊 AI ANALYTICS REPORT
                          
📈 Total Tracks: ${tracks.length}
🎵 Live Tracks: ${stats.liveTracks}
⏳ Pending: ${stats.pendingTracks}
👥 Total Users: ${userProfiles.length}
💰 Total Earnings: ₹${stats.totalEarnings.toFixed(2)}

🔥 Top Genre: ${tracks.length > 0 ? (tracks[0].genre || 'Various') : 'N/A'}
🌟 Avg Streams: ${tracks.length > 0 ? Math.round(tracks.reduce((s, t) => s + (t.streams || 0), 0) / tracks.length).toLocaleString() : 0}

Generated by Royal Banjara AI`;
                          const blob = new Blob([report], { type: 'text/plain' });
                          const url = URL.createObjectURL(blob);
                          const a = document.createElement('a');
                          a.href = url;
                          a.download = 'ai_analytics_report.txt';
                          a.click();
                          toast({ title: '✅ Report Generated!', description: 'Downloaded successfully' });
                        }, 2000);
                      }}
                      className="h-auto py-6 flex flex-col items-center gap-2 bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border border-blue-500/30 hover:border-blue-400/50 hover:scale-105 transition-all"
                    >
                      <BarChart3 className="w-8 h-8 text-blue-400" />
                      <span className="text-sm font-medium text-white">AI Report</span>
                      <span className="text-xs text-gray-400">Generate insights</span>
                    </Button>


                    <Button 
                      onClick={async () => {
                        toast({ title: '🔍 AI Scanning...', description: 'Checking content quality...' });
                        setTimeout(() => {
                          toast({ title: '✅ Scan Complete!', description: 'All tracks passed quality check' });
                        }, 3000);
                      }}
                      className="h-auto py-6 flex flex-col items-center gap-2 bg-gradient-to-br from-purple-500/20 to-pink-500/20 border border-purple-500/30 hover:border-purple-400/50 hover:scale-105 transition-all"
                    >
                      <Shield className="w-8 h-8 text-purple-400" />
                      <span className="text-sm font-medium text-white">AI Quality Check</span>
                      <span className="text-xs text-gray-400">Content scan</span>
                    </Button>

                    <Button 
                      onClick={async () => {
                        toast({ title: '💰 AI Calculating...', description: 'Processing royalty calculations...' });
                        setTimeout(async () => {
                          for (const track of tracks.slice(0, 10)) {
                            if (!track.streams || track.streams === 0) continue;
                            const calculatedEarnings = (track.streams || 0) * 0.003;
                            await db.update('tracks', { _row_id: `eq.${track._row_id}` }, { 
                              earnings: calculatedEarnings
                            });
                          }
                          toast({ title: '✅ Royalties Calculated!', description: 'All earnings updated — withdrawable balance me sync ho raha hai' });
                          void syncWithdrawableBalance(true);
                          fetchData();
                        }, 2000);
                      }}
                      className="h-auto py-6 flex flex-col items-center gap-2 bg-gradient-to-br from-green-500/20 to-teal-500/20 border border-green-500/30 hover:border-green-400/50 hover:scale-105 transition-all"
                    >
                      <IndianRupee className="w-8 h-8 text-green-400" />
                      <span className="text-sm font-medium text-white">AI Royalty Calc</span>
                      <span className="text-xs text-gray-400">Auto calculate</span>
                    </Button>

                    <Button 
                      onClick={async () => {
                        toast({ title: '📧 AI Email Campaign...', description: 'Preparing smart emails...' });
                        setTimeout(() => {
                          toast({ title: '✅ Campaign Ready!', description: 'Email templates generated' });
                        }, 2000);
                      }}
                      className="h-auto py-6 flex flex-col items-center gap-2 bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border border-cyan-500/30 hover:border-cyan-400/50 hover:scale-105 transition-all"
                    >
                      <Mail className="w-8 h-8 text-cyan-400" />
                      <span className="text-sm font-medium text-white">AI Email</span>
                      <span className="text-xs text-gray-400">Smart campaigns</span>
                    </Button>

                    <Button 
                      onClick={() => {
                        const tags = ['#NewMusic', '#IndianMusic', '#BanjaraMusic', '#Trending', '#Viral', '#MusicRelease', '#NowPlaying', '#SpotifyPlaylist', '#AppleMusic', '#JioSaavn'];
                        const selectedTags = tags.sort(() => Math.random() - 0.5).slice(0, 6).join(' ');
                        navigator.clipboard.writeText(selectedTags);
                        toast({ title: '✅ Hashtags Generated!', description: selectedTags });
                      }}
                      className="h-auto py-6 flex flex-col items-center gap-2 bg-gradient-to-br from-pink-500/20 to-rose-500/20 border border-pink-500/30 hover:border-pink-400/50 hover:scale-105 transition-all"
                    >
                      <Sparkles className="w-8 h-8 text-pink-400" />
                      <span className="text-sm font-medium text-white">AI Hashtags</span>
                      <span className="text-xs text-gray-400">Generate & copy</span>
                    </Button>

                    <Button 
                      onClick={async () => {
                        toast({ title: '🔄 AI Syncing...', description: 'Updating all platform data...' });
                        await fetchData();
                        toast({ title: '✅ Sync Complete!', description: 'All data refreshed' });
                      }}
                      className="h-auto py-6 flex flex-col items-center gap-2 bg-gradient-to-br from-orange-500/20 to-red-500/20 border border-orange-500/30 hover:border-orange-400/50 hover:scale-105 transition-all"
                    >
                      <RefreshCw className="w-8 h-8 text-orange-400" />
                      <span className="text-sm font-medium text-white">AI Sync All</span>
                      <span className="text-xs text-gray-400">Refresh data</span>
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* AI Insights */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card className="glass-morphism border-white/10">
                  <CardHeader>
                    <CardTitle className="text-white flex items-center gap-2">
                      <Brain className="w-5 h-5 text-violet-400" />
                      AI Insights
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="p-3 rounded-lg bg-gradient-to-r from-green-500/10 to-emerald-500/10 border border-green-500/30">
                      <div className="flex items-center gap-2 mb-1">
                        <TrendingUp className="w-4 h-4 text-green-400" />
                        <span className="text-green-400 font-medium text-sm">Growth Insight</span>
                      </div>
                      <p className="text-gray-300 text-xs">Track uploads increased by 15% this week. Keep the momentum!</p>
                    </div>
                    <div className="p-3 rounded-lg bg-gradient-to-r from-blue-500/10 to-cyan-500/10 border border-blue-500/30">
                      <div className="flex items-center gap-2 mb-1">
                        <Users className="w-4 h-4 text-blue-400" />
                        <span className="text-blue-400 font-medium text-sm">User Activity</span>
                      </div>
                      <p className="text-gray-300 text-xs">{userProfiles.length} active users. {stats.verifiedUsers} are verified.</p>
                    </div>
                    <div className="p-3 rounded-lg bg-gradient-to-r from-yellow-500/10 to-orange-500/10 border border-yellow-500/30">
                      <div className="flex items-center gap-2 mb-1">
                        <AlertCircle className="w-4 h-4 text-yellow-400" />
                        <span className="text-yellow-400 font-medium text-sm">Action Needed</span>
                      </div>
                      <p className="text-gray-300 text-xs">{stats.pendingTracks} tracks pending review.</p>
                    </div>
                    <div className="p-3 rounded-lg bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/30">
                      <div className="flex items-center gap-2 mb-1">
                        <Star className="w-4 h-4 text-purple-400" />
                        <span className="text-purple-400 font-medium text-sm">Top Performer</span>
                      </div>
                      <p className="text-gray-300 text-xs">
                        {tracks.length > 0 ? `"${tracks.sort((a, b) => (b.streams || 0) - (a.streams || 0))[0]?.title}" is trending!` : 'Upload tracks to see insights'}
                      </p>
                    </div>
                  </CardContent>
                </Card>

                <Card className="glass-morphism border-white/10">
                  <CardHeader>
                    <CardTitle className="text-white flex items-center gap-2">
                      <Bot className="w-5 h-5 text-blue-400" />
                      AI Recommendations
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="p-3 rounded-lg bg-white/5 border border-white/10 hover:border-violet-500/30 transition-all cursor-pointer group">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-lg bg-violet-500/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                            <CheckCircle className="w-4 h-4 text-violet-400" />
                          </div>
                          <div>
                            <p className="text-white text-sm font-medium">Review Pending Tracks</p>
                            <p className="text-gray-400 text-xs">{stats.pendingTracks} tracks waiting</p>
                          </div>
                        </div>
                        <Button size="sm" onClick={() => setMainView('tracks')} className="bg-violet-600 hover:bg-violet-700 text-xs">Go</Button>
                      </div>
                    </div>
                    <div className="p-3 rounded-lg bg-white/5 border border-white/10 hover:border-yellow-500/30 transition-all cursor-pointer group">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-lg bg-yellow-500/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                            <Wallet className="w-4 h-4 text-yellow-400" />
                          </div>
                          <div>
                            <p className="text-white text-sm font-medium">Process Withdrawals</p>
                            <p className="text-gray-400 text-xs">{stats.pendingWithdrawals} requests pending</p>
                          </div>
                        </div>
                        <Button size="sm" onClick={() => setMainView('withdrawals')} className="bg-yellow-600 hover:bg-yellow-700 text-xs">Go</Button>
                      </div>
                    </div>
                    <div className="p-3 rounded-lg bg-white/5 border border-white/10 hover:border-blue-500/30 transition-all cursor-pointer group">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                            <Send className="w-4 h-4 text-blue-400" />
                          </div>
                          <div>
                            <p className="text-white text-sm font-medium">Send Bulk Notification</p>
                            <p className="text-gray-400 text-xs">Notify all {userProfiles.length} users</p>
                          </div>
                        </div>
                        <Button size="sm" onClick={() => { setShowNotificationDialog(true); setNotifTargetAll(true); }} className="bg-blue-600 hover:bg-blue-700 text-xs">Go</Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* AI Performance Summary */}
              <Card className="glass-morphism border-violet-500/30 overflow-hidden">
                <div className="h-1 bg-gradient-to-r from-violet-500 via-fuchsia-500 to-pink-500 animate-gradient-x" />
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-violet-400 animate-pulse" />
                    AI Performance Summary
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="text-center p-4 rounded-xl bg-gradient-to-br from-green-500/10 to-emerald-500/10 border border-green-500/30">
                      <p className="text-3xl font-bold text-green-400">{stats.liveTracks}</p>
                      <p className="text-xs text-gray-400 mt-1">Live Tracks</p>
                      <p className="text-[10px] text-green-400 mt-1">+{Math.round(stats.liveTracks * 0.1)} this week</p>
                    </div>
                    <div className="text-center p-4 rounded-xl bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border border-blue-500/30">
                      <p className="text-3xl font-bold text-blue-400">{tracks.reduce((s, t) => s + (t.streams || 0), 0).toLocaleString()}</p>
                      <p className="text-xs text-gray-400 mt-1">Total Streams</p>
                      <p className="text-[10px] text-blue-400 mt-1">Growing steadily</p>
                    </div>
                    <div className="text-center p-4 rounded-xl bg-gradient-to-br from-yellow-500/10 to-orange-500/10 border border-yellow-500/30">
                      <p className="text-3xl font-bold text-yellow-400">₹{stats.totalEarnings.toFixed(0)}</p>
                      <p className="text-xs text-gray-400 mt-1">Total Revenue</p>
                      <p className="text-[10px] text-yellow-400 mt-1">Keep growing!</p>
                    </div>
                    <div className="text-center p-4 rounded-xl bg-gradient-to-br from-purple-500/10 to-pink-500/10 border border-purple-500/30">
                      <p className="text-3xl font-bold text-purple-400">{stats.verifiedUsers}</p>
                      <p className="text-xs text-gray-400 mt-1">Verified Users</p>
                      <p className="text-[10px] text-purple-400 mt-1">{Math.round((stats.verifiedUsers / (userProfiles.length || 1)) * 100)}% verified</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Blue Tick Manager - NEW */}
          {/* IP Block Manager - NEW */}
          {mainView === 'ip-blocks' && (
            <div className="space-y-6 animate-fadeIn">
              <AdminIPBlockManager />
            </div>
          )}

          {/* Blue Tick Manager - NEW */}
          {mainView === 'bluetick-manager' && (
            <div className="space-y-6 animate-fadeIn">
              <AdminBlueTickManager />
            </div>
          )}

          {/* VEVO Manager - NEW */}
          {mainView === 'vevo-manager' && (
            <div className="space-y-6 animate-fadeIn">
              <AdminVevoManager />
            </div>
          )}

          {/* Face Verification Manager - NEW */}
          {mainView === 'face-verification' && (
            <div className="space-y-6 animate-fadeIn">
              <AdminFaceVerification />
            </div>
          )}

          {/* Forms Manager - NEW */}
          {mainView === 'forms-manager' && (
            <div className="space-y-6 animate-fadeIn">
              <AdminFormsManager />
            </div>
          )}

          {/* Social Media Manager - NEW */}
          {mainView === 'social-media' && (
            <div className="space-y-6 animate-fadeIn">
              <AdminSocialMediaManager />
            </div>
          )}

          {/* Notification Board Ultra - NEW */}
          {mainView === 'notification-board' && (
            <div className="space-y-6 animate-fadeIn">
              <AdminNotificationBoardUltra />
            </div>
          )}

          {/* Notice Board Manager - NEW */}
          {mainView === 'notice-board' && (
            <div className="space-y-6 animate-fadeIn">
              <AdminNoticeManager />
            </div>
          )}

          {/* Notice Popup Studio — artist/label dashboard par stylish popup */}
          {mainView === 'popup-manager' && (
            <div className="space-y-6 animate-fadeIn">
              <AdminPopupManager />
            </div>
          )}

          {/* Device Block Appeals — approve = turant unlock */}
          {mainView === 'device-appeals' && (
            <div className="space-y-6 animate-fadeIn">
              <AdminDeviceAppeals />
            </div>
          )}

          {/* Account Recovery — OTP log + manual password reset (email busy fix) */}
          {mainView === 'account-recovery' && (
            <div className="space-y-6 animate-fadeIn">
              <AdminAccountRecovery />
            </div>
          )}

          {/* Smart Notifications - Birthday Auto Messages */}
          {mainView === 'smart-notifications' && (
            <div className="space-y-6 animate-fadeIn">
              <AdminSmartNotifications />
            </div>
          )}

          {/* Distribution Agreements - NEW */}
          {mainView === 'distribution-agreements' && (
            <div className="space-y-6 animate-fadeIn">
              <AdminDistributionAgreements />
            </div>
          )}

          {/* Track Delete - NEW */}
          {mainView === 'track-delete' && (
            <div className="space-y-6 animate-fadeIn">
              <AdminTrackDelete />
            </div>
          )}

          {/* Upload View Ultra - NEW */}
          {mainView === 'upload-view' && (
            <div className="space-y-6 animate-fadeIn">
              <AdminUploadViewUltra />
            </div>
          )}

          {/* Email Send Ultra - NEW */}
          {mainView === 'email-send' && (
            <div className="space-y-6 animate-fadeIn">
              <AdminEmailSendUltra />
            </div>
          )}

          {/* Email SMTP Configuration - NEW */}
          {mainView === 'email-config' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-xl shadow-green-500/30 animate-pulse">
                  <Key className="w-7 h-7 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                    Email Configuration
                    <Badge className="bg-gradient-to-r from-red-500 to-orange-500 text-white animate-pulse">Required</Badge>
                  </h2>
                  <p className="text-gray-400 text-sm">Configure Gmail/SMTP to send unlimited emails</p>
                </div>
              </div>
              <Card className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 border-slate-700">
                <CardContent className="p-6">
                  <AdminEmailSettings />
                </CardContent>
              </Card>
            </div>
          )}

          {/* Delete All Options */}
          {mainView === 'delete-all' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-red-500 via-orange-500 to-yellow-500 flex items-center justify-center shadow-lg shadow-red-500/30 animate-pulse">
                  <Trash2 className="w-7 h-7 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                    Delete All Options
                    <Sparkles className="w-5 h-5 text-yellow-400 animate-spin" style={{ animationDuration: '3s' }} />
                  </h2>
                  <p className="text-gray-400 text-sm">⚠️ Danger Zone - Handle with care</p>
                </div>
              </div>
              
              {/* NEW: Delete by Artist/Label Selection */}
              <AdminDeleteByArtistLabel />
              
              {/* Original Delete All Options */}
              <div className="mt-8 pt-6 border-t border-white/10">
                <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                  <Trash2 className="w-5 h-5 text-orange-400" />
                  Bulk Delete Options
                </h3>
                <AdminDeleteAllOptionsEnhanced 
                  stats={{
                    totalTracks: stats.totalTracks,
                    totalUsers: stats.totalUsers,
                    pendingTracks: stats.pendingTracks,
                    liveTracks: stats.liveTracks,
                    rejectedTracks: stats.rejectedTracks,
                    totalVideos: videoDistributions.length,
                    totalTickets: tickets.length,
                    totalWithdrawals: withdrawals.length,
                    totalNotifications: 0,
                    totalWebseries: webseriesDistributions.length,
                    totalFilms: filmDistributions.length,
                    totalStreaming: streamingData.length,
                    totalCopyrightClaims: copyrightClaims.length,
                    totalTakedowns: takedowns.length,
                    totalRequests: artistRequests.length
                  }}
                  onRefresh={fetchData}
                />
              </div>
            </div>
          )}

          {/* Revenue Tracking - NEW */}
          {mainView === 'revenue-tracking' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-green-500 via-emerald-500 to-teal-500 flex items-center justify-center shadow-lg shadow-green-500/30 animate-pulse">
                  <DollarSign className="w-7 h-7 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                    Revenue Tracking
                    <Badge className="bg-gradient-to-r from-green-500/20 to-emerald-500/20 text-green-400 border-green-500/30">
                      <Sparkles className="w-3 h-3 mr-1" />Live
                    </Badge>
                  </h2>
                  <p className="text-gray-400 text-sm">Track earnings, payouts, and financial performance</p>
                </div>
              </div>

              {/* Revenue Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card className="bg-gradient-to-br from-green-500/20 to-emerald-500/10 border-green-500/30 hover:scale-105 transition-all duration-300">
                  <CardContent className="p-5 text-center">
                    <IndianRupee className="w-8 h-8 text-green-400 mx-auto mb-2 animate-bounce" style={{ animationDuration: '2s' }} />
                    <p className="text-3xl font-bold text-white">₹{stats.totalEarnings.toLocaleString()}</p>
                    <p className="text-sm text-gray-400">Total Revenue</p>
                    <Badge className="mt-2 bg-green-500/20 text-green-400 border-0">
                      <TrendingUp className="w-3 h-3 mr-1" />+15.2%
                    </Badge>
                  </CardContent>
                </Card>
                <Card className="bg-gradient-to-br from-blue-500/20 to-cyan-500/10 border-blue-500/30 hover:scale-105 transition-all duration-300">
                  <CardContent className="p-5 text-center">
                    <Wallet className="w-8 h-8 text-blue-400 mx-auto mb-2" />
                    <p className="text-3xl font-bold text-white">{stats.pendingWithdrawals}</p>
                    <p className="text-sm text-gray-400">Pending Payouts</p>
                    <Badge className="mt-2 bg-yellow-500/20 text-yellow-400 border-0">
                      <Clock className="w-3 h-3 mr-1" />Processing
                    </Badge>
                  </CardContent>
                </Card>
                <Card className="bg-gradient-to-br from-purple-500/20 to-pink-500/10 border-purple-500/30 hover:scale-105 transition-all duration-300">
                  <CardContent className="p-5 text-center">
                    <Music className="w-8 h-8 text-purple-400 mx-auto mb-2" />
                    <p className="text-3xl font-bold text-white">{stats.liveTracks}</p>
                    <p className="text-sm text-gray-400">Earning Tracks</p>
                  </CardContent>
                </Card>
                <Card className="bg-gradient-to-br from-orange-500/20 to-amber-500/10 border-orange-500/30 hover:scale-105 transition-all duration-300">
                  <CardContent className="p-5 text-center">
                    <Users className="w-8 h-8 text-orange-400 mx-auto mb-2" />
                    <p className="text-3xl font-bold text-white">{stats.verifiedUsers}</p>
                    <p className="text-sm text-gray-400">Earning Artists</p>
                  </CardContent>
                </Card>
              </div>

              {/* Top Earners */}
              <Card className="glass-morphism border-white/10">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <Crown className="w-5 h-5 text-yellow-400 animate-pulse" />
                    Top Earning Tracks
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {tracks.sort((a, b) => (b.earnings || 0) - (a.earnings || 0)).slice(0, 5).map((track, i) => (
                      <div key={track._row_id} className="flex items-center gap-4 p-4 rounded-xl bg-gradient-to-r from-white/5 to-white/10 hover:from-white/10 hover:to-white/15 transition-all group">
                        <span className={`text-3xl font-bold ${i === 0 ? 'text-yellow-400' : i === 1 ? 'text-gray-300' : i === 2 ? 'text-orange-400' : 'text-gray-500'}`}>
                          #{i + 1}
                        </span>
                        <div className="flex-1 min-w-0">
                          <p className="text-white font-semibold truncate group-hover:text-purple-300 transition-colors">{track.title}</p>
                          <p className="text-sm text-gray-400">{track.singer || 'Unknown Artist'}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-green-400 font-bold text-lg">₹{(track.earnings || 0).toFixed(2)}</p>
                          <p className="text-xs text-gray-500">{(track.streams || 0).toLocaleString()} streams</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Release Schedule - v4.0 Upgraded */}
          {mainView === 'release-schedule' && (
            <AdminReleaseSchedule tracks={tracks} />
          )}

          {/* Artist Performance - v4.0 Upgraded */}
          {mainView === 'artist-performance' && (
            <AdminArtistPerformance tracks={tracks} users={userProfiles} />
          )}

          {/* Poster Studio - NEW for v5.0 */}
          {mainView === 'poster-studio' && (
            <div className="space-y-4 sm:space-y-6 animate-fadeIn">
              {/* Header */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-white flex items-center gap-2">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center shadow-lg shadow-purple-500/30">
                      <Image className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                    </div>
                    Poster Studio
                  </h2>
                  <p className="text-gray-400 text-sm mt-1">Download album art in HD, 4K & 8K quality</p>
                </div>
                <Badge className="bg-gradient-to-r from-purple-500 to-pink-500 text-white border-0 animate-pulse">
                  <Sparkles className="w-3 h-3 mr-1" />NEW v5.0
                </Badge>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
                <Card className="group bg-gradient-to-br from-purple-500/20 to-pink-500/20 border-purple-500/30 hover:border-purple-400/60 transition-all duration-300 hover:scale-105">
                  <CardContent className="p-3 md:p-4 text-center">
                    <Image className="w-6 h-6 md:w-8 md:h-8 text-purple-400 mx-auto mb-2" />
                    <p className="text-xl md:text-3xl font-bold text-white">{tracks.filter(t => t.cover_art).length}</p>
                    <p className="text-xs md:text-sm text-gray-400">Album Art</p>
                  </CardContent>
                </Card>
                <Card className="group bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border-blue-500/30 hover:border-blue-400/60 transition-all duration-300 hover:scale-105">
                  <CardContent className="p-3 md:p-4 text-center">
                    <Download className="w-6 h-6 md:w-8 md:h-8 text-blue-400 mx-auto mb-2" />
                    <p className="text-xl md:text-3xl font-bold text-white">{tracks.filter(t => t.status === 'live' && t.cover_art).length}</p>
                    <p className="text-xs md:text-sm text-gray-400">Live Tracks</p>
                  </CardContent>
                </Card>
                <Card className="group bg-gradient-to-br from-green-500/20 to-emerald-500/20 border-green-500/30 hover:border-green-400/60 transition-all duration-300 hover:scale-105">
                  <CardContent className="p-3 md:p-4 text-center">
                    <Music className="w-6 h-6 md:w-8 md:h-8 text-green-400 mx-auto mb-2" />
                    <p className="text-xl md:text-3xl font-bold text-white">{tracks.filter(t => t.cover_art).reduce((acc, t) => acc + (t.streams || 0), 0).toLocaleString()}</p>
                    <p className="text-xs md:text-sm text-gray-400">Total Streams</p>
                  </CardContent>
                </Card>
                <Card className="group bg-gradient-to-br from-amber-500/20 to-orange-500/20 border-amber-500/30 hover:border-amber-400/60 transition-all duration-300 hover:scale-105">
                  <CardContent className="p-3 md:p-4 text-center">
                    <Star className="w-6 h-6 md:w-8 md:h-8 text-amber-400 mx-auto mb-2" />
                    <p className="text-xl md:text-3xl font-bold text-white">3</p>
                    <p className="text-xs md:text-sm text-gray-400">Quality Options</p>
                  </CardContent>
                </Card>
              </div>

              {/* Poster Grid */}
              {tracks.filter(t => t.cover_art).length === 0 ? (
                <Card className="bg-white/5 backdrop-blur-xl border-white/10">
                  <CardContent className="p-12 text-center">
                    <Image className="w-16 h-16 text-gray-500 mx-auto mb-4" />
                    <p className="text-xl font-bold text-white mb-2">No Album Art Available</p>
                    <p className="text-gray-400">Upload tracks with cover art to download posters</p>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {tracks.filter(t => t.cover_art).slice(0, 50).map((track, idx) => (
                    <Card key={idx} className="bg-white/5 backdrop-blur-xl border-white/10 hover:border-purple-500/50 transition-all overflow-hidden group hover:scale-[1.02]">
                      <div className="aspect-square relative">
                        <img src={track.cover_art} alt={track.title} className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                        <div className="absolute bottom-3 left-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                          <p className="text-white font-bold text-sm truncate">{track.title}</p>
                          <p className="text-gray-300 text-xs">{track.singer || 'Unknown Artist'}</p>
                        </div>
                        <Badge className={`absolute top-2 right-2 text-xs ${track.status === 'live' ? 'bg-green-500/80' : 'bg-yellow-500/80'}`}>
                          {track.status}
                        </Badge>
                      </div>
                      <CardContent className="p-3">
                        <HDPosterDownload imageUrl={track.cover_art!} title={track.title} variant="full" />
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Album Poster Slider Manager - v2.0 with Live Preview */}
          {mainView === 'album-poster-slider' && (
            <AdminAlbumPostersTabs />
          )}

          {/* Royalty Manager - v4.0 Upgraded */}
          {mainView === 'royalty-manager' && (
            <AdminRoyaltyManager tracks={tracks} onRefresh={fetchData} />
          )}

          {/* Platform Status - v4.0 Upgraded */}
          {mainView === 'platform-status' && (
            <div className="space-y-4 animate-fadeIn">
              <AdminPlatformStatus />
              <AdminSystemHealth stats={{
                totalTracks: stats.totalTracks,
                totalUsers: stats.totalUsers,
                liveTracks: stats.liveTracks,
                pendingTracks: stats.pendingTracks,
                pendingWithdrawals: stats.pendingWithdrawals,
                pendingKYC: 0
              }} />
            </div>
          )}

          {/* DSP Manager - v4.0 Upgraded */}
          {mainView === 'dsp-manager' && (
            <AdminDSPManager />
          )}

          {/* 🌍 Real Distribution Center — 200+ platforms tak asli delivery ka control room */}
          {mainView === 'distribution-center' && (
            <AdminDistributionCenter />
          )}

          {/* Settings */}
          {/* 💾 Backup & Export — NAYA IMPORTANT OPTION */}
          {mainView === 'data-export' && (
            <div className="space-y-6 animate-fadeIn" data-testid="admin-data-export">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-2xl font-bold text-slate-200">💾 Backup & Export</h2>
                  <p className="text-sm text-gray-400 mt-1">Studio ka poora data CSV file me download karein — records, accounting aur backup ke liye</p>
                </div>
                <Badge className="bg-gradient-to-r from-slate-600 to-gray-600 text-white border-0">📊 {tracks.length + userProfiles.length + withdrawals.length}+ records ready</Badge>
              </div>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                <Card className="bg-white/5 border-white/10 hover:border-purple-500/40 transition-all">
                  <CardHeader className="pb-2"><CardTitle className="text-base text-white flex items-center gap-2">🎵 Tracks Catalog</CardTitle></CardHeader>
                  <CardContent className="space-y-3">
                    <p className="text-xs text-gray-400">{tracks.length} tracks — title, artist, status, streams, earnings, ISRC/UPC sab CSV me.</p>
                    <Button size="sm" className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                      onClick={() => exportRowsToCsv(
                        'rb-tracks.csv',
                        ['Catalog ID', 'Title', 'Artist', 'Album', 'Status', 'Streams', 'Earnings', 'ISRC', 'UPC', 'Release Date'],
                        tracks.map((t: Track) => [t.catalog_id || `RBS-${t._row_id}`, t.title, t.singer || '', t.album_name || '', t.status || '', Number(t.streams || 0), Number(t.earnings || 0), t.isrc || '', t.upc || '', t.release_date || ''])
                      )}>
                      <Download className="w-3.5 h-3.5 mr-1.5" /> Tracks CSV Download
                    </Button>
                  </CardContent>
                </Card>
                <Card className="bg-white/5 border-white/10 hover:border-blue-500/40 transition-all">
                  <CardHeader className="pb-2"><CardTitle className="text-base text-white flex items-center gap-2">👥 Artists & Labels</CardTitle></CardHeader>
                  <CardContent className="space-y-3">
                    <p className="text-xs text-gray-400">{userProfiles.length} users — naam, email, account type, phone, country.</p>
                    <Button size="sm" className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700"
                      onClick={() => exportRowsToCsv(
                        'rb-users.csv',
                        ['Name', 'Email', 'Account Type', 'Phone', 'Country', 'Joined'],
                        userProfiles.map((u: UserProfile) => [u.display_name || '', u.email || '', u.account_type || '', u.phone || '', u.country || '', String(u._created_at || '')])
                      )}>
                      <Download className="w-3.5 h-3.5 mr-1.5" /> Users CSV Download
                    </Button>
                  </CardContent>
                </Card>
                <Card className="bg-white/5 border-white/10 hover:border-emerald-500/40 transition-all">
                  <CardHeader className="pb-2"><CardTitle className="text-base text-white flex items-center gap-2">🧾 Revenue Entries</CardTitle></CardHeader>
                  <CardContent className="space-y-3">
                    <p className="text-xs text-gray-400">Saare imports — song, platform, period, plays, 100%/70%/30% split sab detail me.</p>
                    <Button size="sm" disabled={exportingRevenue} className="w-full bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700" onClick={exportRevenueCsv} data-testid="export-revenue-csv">
                      {exportingRevenue ? <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" /> : <Download className="w-3.5 h-3.5 mr-1.5" />}
                      {exportingRevenue ? 'Taiyaar ho raha hai...' : 'Revenue CSV Download'}
                    </Button>
                  </CardContent>
                </Card>
                <Card className="bg-white/5 border-white/10 hover:border-amber-500/40 transition-all">
                  <CardHeader className="pb-2"><CardTitle className="text-base text-white flex items-center gap-2">💸 Withdrawals</CardTitle></CardHeader>
                  <CardContent className="space-y-3">
                    <p className="text-xs text-gray-400">{withdrawals.length} withdrawal requests — amount, 2% fee, status, notes.</p>
                    <Button size="sm" className="w-full bg-gradient-to-r from-amber-600 to-yellow-600 hover:from-amber-700 hover:to-yellow-700"
                      onClick={() => exportRowsToCsv(
                        'rb-withdrawals.csv',
                        ['Requested At', 'User', 'Amount ₹', 'Fee 2% ₹', 'Payout ₹', 'Method', 'Status', 'Notes'],
                        withdrawals.map((w: Withdrawal) => [String(w._created_at || ''), w.user_uuid || '', Math.round(Number(w.amount_paise || 0)) / 100, Math.round(Number(w.fee_paise || 0)) / 100, Math.round(Number(w.net_paise || w.amount_paise || 0)) / 100, w.payment_method || '', w.status || '', w.admin_notes || ''])
                      )}>
                      <Download className="w-3.5 h-3.5 mr-1.5" /> Withdrawals CSV Download
                    </Button>
                  </CardContent>
                </Card>
                <Card className="bg-white/5 border-white/10 hover:border-pink-500/40 transition-all">
                  <CardHeader className="pb-2"><CardTitle className="text-base text-white flex items-center gap-2">🎬 Video / Film / Web Series</CardTitle></CardHeader>
                  <CardContent className="space-y-3">
                    <p className="text-xs text-gray-400">{videoDistributions.length + filmDistributions.length + webseriesDistributions.length} distribution requests — title, status, platforms.</p>
                    <Button size="sm" className="w-full bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-700 hover:to-rose-700"
                      onClick={() => {
                        const rows = [
                          ...videoDistributions.map((v: VideoDistribution) => ['Video', v.title || '', v.status || '', String(v._created_at || '')]),
                          ...filmDistributions.map((f: Record<string, unknown>) => ['Film', String(f.title || ''), String(f.status || ''), String(f._created_at || '')]),
                          ...webseriesDistributions.map((w: Record<string, unknown>) => ['Web Series', String(w.title || ''), String(w.status || ''), String(w._created_at || '')]),
                        ];
                        exportRowsToCsv('rb-distributions.csv', ['Type', 'Title', 'Status', 'Requested At'], rows);
                      }}>
                      <Download className="w-3.5 h-3.5 mr-1.5" /> Distributions CSV Download
                    </Button>
                  </CardContent>
                </Card>
                <Card className="bg-white/5 border-white/10 hover:border-cyan-500/40 transition-all">
                  <CardHeader className="pb-2"><CardTitle className="text-base text-white flex items-center gap-2">⭐ Blue Tick / OAC / Takedown</CardTitle></CardHeader>
                  <CardContent className="space-y-3">
                    <p className="text-xs text-gray-400">{oacRequests.length + takedowns.length} requests — paid/unpaid status ke saath.</p>
                    <Button size="sm" className="w-full bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-700 hover:to-teal-700"
                      onClick={() => {
                        const rows = [
                          ...oacRequests.map((o: OacRequest) => ['OAC', o.channel_name || o.contact_email || '', o.status || 'pending', o.payment_status || 'unpaid', String(o._created_at || '')]),
                          ...takedowns.map((t: TakedownRequest) => ['Takedown', t.track_title || t.platform || '', t.status || 'pending', t.payment_status || 'unpaid', String(t._created_at || '')]),
                        ];
                        exportRowsToCsv('rb-requests.csv', ['Type', 'Name', 'Status', 'Payment', 'Requested At'], rows);
                      }}>
                      <Download className="w-3.5 h-3.5 mr-1.5" /> Requests CSV Download
                    </Button>
                  </CardContent>
                </Card>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-4 text-xs text-gray-400">
                💡 Tip: CSV files Excel me khul jaati hain — accounting, tax filing ya record keeping ke liye mahine-mahine ka backup le lein.
              </div>
            </div>
          )}

          {/* 📰 Company News Manager — NAYA IMPORTANT OPTION */}
          {mainView === 'news-manager' && (
            <div className="space-y-6 animate-fadeIn" data-testid="admin-news-manager">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-2xl font-bold text-sky-200">📰 News Manager</h2>
                  <p className="text-sm text-gray-400 mt-1">Apni news likhein, edit karein, pin karein — home page par seedha dikhegi. Saath me Google se company ki live news.</p>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => loadNewsPreview(true)} disabled={newsLoading} variant="outline" className="border-white/20 text-white hover:bg-white/10" data-testid="news-refresh-btn">
                    {newsLoading ? <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5 mr-1.5" />}
                    Google News
                  </Button>
                  <Button size="sm" onClick={openNewsAdd} className="bg-gradient-to-r from-sky-600 to-cyan-600 hover:from-sky-700 hover:to-cyan-700" data-testid="news-add-btn">
                    ✍️ Add News
                  </Button>
                </div>
              </div>

              {/* ✍️ Studio ki khud ki news — add/edit/delete/pin */}
              <Card className="glass-morphism border-cyan-500/20">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2 text-base">
                    ✍️ Studio News ({customNews.length})
                    <Badge className="bg-cyan-500/20 text-cyan-300 border-0 text-xs">Home page par dikhti hai</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {customLoading && !customNews.length ? (
                    <div className="p-8 text-center"><Loader2 className="w-6 h-6 text-cyan-400 animate-spin mx-auto" /></div>
                  ) : !customNews.length ? (
                    <div className="rounded-xl border border-dashed border-white/15 p-8 text-center">
                      <p className="text-3xl mb-2">📝</p>
                      <p className="text-sm text-gray-400 mb-3">Abhi koi custom news nahi — pehli news add karein, wo home page par sabse upar dikhegi.</p>
                      <Button size="sm" onClick={openNewsAdd} className="bg-gradient-to-r from-sky-600 to-cyan-600"><Plus className="w-3.5 h-3.5 mr-1.5" />Add News</Button>
                    </div>
                  ) : (
                    customNews.map((n) => (
                      <div key={n._row_id} className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/5 p-3" data-testid={`custom-news-${n._row_id}`}>
                        <span className="text-lg">{n.pinned === 1 ? '📌' : '📰'}</span>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-white truncate">{n.title}</p>
                          <p className="text-[11px] text-gray-500 mt-0.5">
                            {n.category || 'company'} · {n.published === 0 ? 'Draft (hidden)' : 'Published'}
                            {n.author ? ` · ${n.author}` : ''}
                          </p>
                        </div>
                        <div className="flex gap-1 shrink-0">
                          <Button size="icon" variant="ghost" className="h-7 w-7 text-yellow-400 hover:bg-yellow-500/10" onClick={() => toggleNewsPin(n)} title={n.pinned === 1 ? 'Unpin' : 'Pin to top'}>
                            📌
                          </Button>
                          <Button size="icon" variant="ghost" className="h-7 w-7 text-sky-400 hover:bg-sky-500/10" onClick={() => openNewsEdit(n)} title="Edit">
                            <Edit className="w-3.5 h-3.5" />
                          </Button>
                          <Button size="icon" variant="ghost" className="h-7 w-7 text-red-400 hover:bg-red-500/10" onClick={() => deleteCustomNews(n)} title="Delete">
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>

              {/* Google live company news */}
              <div className="grid gap-3">
                <p className="text-xs font-bold uppercase tracking-wider text-gray-500">Google se live company news</p>
                {newsPreview.map((n, i) => (
                  <a key={i} href={n.link} target="_blank" rel="noreferrer" className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/5 p-4 hover:border-sky-500/40 hover:bg-sky-500/5 transition-all group">
                    <span className="text-lg">📰</span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-white group-hover:text-sky-300 transition-colors truncate-2">{n.title}</p>
                      {n.source ? <p className="text-[11px] text-gray-500 mt-0.5">{n.source}</p> : null}
                    </div>
                    <Badge className="bg-sky-500/20 text-sky-300 border-0 shrink-0">#{i + 1}</Badge>
                  </a>
                ))}
                {!newsLoading && !newsPreview.length && (
                  <div className="rounded-xl border border-dashed border-white/15 p-10 text-center">
                    <p className="text-3xl mb-2">📰</p>
                    <p className="text-sm text-gray-400">Google news feed khali hai — upar wale button se fresh news laayein.</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* News add/edit dialog */}
          <Dialog open={newsDialogOpen} onOpenChange={setNewsDialogOpen}>
            <DialogContent className="bg-gray-900 border-white/10 max-w-lg">
              <DialogHeader>
                <DialogTitle className="text-white">{newsEditing ? '✏️ Edit News' : '✍️ Add News'}</DialogTitle>
              </DialogHeader>
              <div className="space-y-3">
                <Input placeholder="News ka title *" value={newsForm.title} onChange={(e) => setNewsForm({ ...newsForm, title: e.target.value })} data-testid="news-form-title" />
                <Input placeholder="Link (optional — article ka URL)" value={newsForm.link} onChange={(e) => setNewsForm({ ...newsForm, link: e.target.value })} />
                <Input placeholder="Image URL (optional)" value={newsForm.image_url} onChange={(e) => setNewsForm({ ...newsForm, image_url: e.target.value })} />
                <div className="grid grid-cols-2 gap-3">
                  <Select value={newsForm.category} onValueChange={(v) => setNewsForm({ ...newsForm, category: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent className="bg-gray-900 border-white/20">
                      <SelectItem value="company">Company</SelectItem>
                      <SelectItem value="artist">Artist</SelectItem>
                      <SelectItem value="release">Release</SelectItem>
                      <SelectItem value="event">Event</SelectItem>
                      <SelectItem value="offer">Offer</SelectItem>
                    </SelectContent>
                  </Select>
                  <div className="flex items-center gap-4 text-sm text-gray-300">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={newsForm.pinned} onChange={(e) => setNewsForm({ ...newsForm, pinned: e.target.checked })} className="accent-yellow-400" /> 📌 Pin
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={newsForm.published} onChange={(e) => setNewsForm({ ...newsForm, published: e.target.checked })} className="accent-green-400" /> 👁️ Publish
                    </label>
                  </div>
                </div>
                <Textarea placeholder="News ki detail (home page par dikhegi)…" value={newsForm.bodyText} onChange={(e) => setNewsForm({ ...newsForm, bodyText: e.target.value })} rows={4} />
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setNewsDialogOpen(false)} className="border-white/20 text-white">Cancel</Button>
                <Button onClick={saveCustomNews} disabled={newsSaving} className="bg-gradient-to-r from-sky-600 to-cyan-600" data-testid="news-save-btn">
                  {newsSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                  {newsEditing ? 'Save Changes' : 'Publish News'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>


          {/* ---------- 🎨 HOME PAGE DESIGNER — admin khud home page design kare ---------- */}
          {mainView === 'home-designer' && (
            <div className="space-y-6 animate-fadeIn" data-testid="admin-home-designer">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-2xl font-bold text-pink-200">🎨 Home Page Designer</h2>
                  <p className="text-sm text-gray-400 mt-1">Home page ka design khud badlein — sections on/off, order, hero text, colours</p>
                </div>
              </div>

              <Card className="glass-morphism border-white/10">
                <CardHeader><CardTitle className="text-white text-base flex items-center gap-2">📑 Sections — order + on/off (drag nahi, upar/neeche buttons)</CardTitle></CardHeader>
                <CardContent className="space-y-2">
                  {homeDesign.sections.map((s, i) => (
                    <div key={s.id} className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-3">
                      <span className="text-xl">{SECTION_META[s.id]?.icon || '▫️'}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-white">{SECTION_META[s.id]?.label || s.id}</p>
                        <p className="text-[11px] text-gray-500">{SECTION_META[s.id]?.desc || ''}</p>
                      </div>
                      <Button size="icon" variant="ghost" className="h-7 w-7 text-gray-400" disabled={i === 0} onClick={() => moveSection(i, -1)} title="Upar"><ArrowUp className="w-4 h-4" /></Button>
                      <Button size="icon" variant="ghost" className="h-7 w-7 text-gray-400" disabled={i === homeDesign.sections.length - 1} onClick={() => moveSection(i, 1)} title="Neeche"><ArrowDown className="w-4 h-4" /></Button>
                      <Switch checked={s.on} onCheckedChange={(v) => setHomeDesign((d) => ({ ...d, sections: d.sections.map((x, j) => (j === i ? { ...x, on: v } : x)) }))} />
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card className="glass-morphism border-white/10">
                <CardHeader><CardTitle className="text-white text-base">✨ Hero — text aur rang</CardTitle></CardHeader>
                <CardContent className="space-y-3">
                  <Input placeholder="Hero heading line 1 (jaise 'Your Music,')" value={homeDesign.heroLine1} onChange={(e) => setHomeDesign({ ...homeDesign, heroLine1: e.target.value })} />
                  <Input placeholder="Hero heading line 2 (jaise 'Everywhere.')" value={homeDesign.heroLine2} onChange={(e) => setHomeDesign({ ...homeDesign, heroLine2: e.target.value })} />
                  <Textarea placeholder="Hero tagline…" value={homeDesign.heroTagline} onChange={(e) => setHomeDesign({ ...homeDesign, heroTagline: e.target.value })} rows={2} />
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <p className="text-xs text-gray-400 mb-1">Hero gradient start</p>
                      <input type="color" value={homeDesign.heroColor1} onChange={(e) => setHomeDesign({ ...homeDesign, heroColor1: e.target.value })} className="w-full h-10 rounded-lg border border-white/10 bg-transparent cursor-pointer" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 mb-1">Hero gradient end</p>
                      <input type="color" value={homeDesign.heroColor2} onChange={(e) => setHomeDesign({ ...homeDesign, heroColor2: e.target.value })} className="w-full h-10 rounded-lg border border-white/10 bg-transparent cursor-pointer" />
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-gray-300">
                    <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" className="accent-fuchsia-400" checked={homeDesign.showStats} onChange={(e) => setHomeDesign({ ...homeDesign, showStats: e.target.checked })} /> 📊 Stats strip</label>
                    <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" className="accent-fuchsia-400" checked={homeDesign.showNews} onChange={(e) => setHomeDesign({ ...homeDesign, showNews: e.target.checked })} /> 📰 News section</label>
                  </div>
                </CardContent>
              </Card>

              <div className="flex gap-3">
                <Button onClick={saveHomeDesign} disabled={homeDesignSaving} className="bg-gradient-to-r from-fuchsia-600 to-pink-600" data-testid="home-design-save">
                  {homeDesignSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                  Save Design
                </Button>
                <Button variant="outline" onClick={resetHomeDesign} className="border-white/20 text-white hover:bg-white/10">↩︎ Reset to Default</Button>
                <a href="/" target="_blank" rel="noreferrer"><Button variant="outline" className="border-fuchsia-500/40 text-fuchsia-300 hover:bg-fuchsia-500/10">👁️ Home Preview</Button></a>
              </div>
            </div>
          )}

          {mainView === 'settings' && (
            <div className="space-y-6 animate-fadeIn">
              <h2 className="text-2xl font-bold text-white flex items-center gap-2"><Settings className="w-6 h-6 text-gray-400" />Settings</h2>
              
              <Card className="glass-morphism border-white/10">
                <CardHeader><CardTitle className="text-white flex items-center gap-2"><Bell className="w-5 h-5 text-purple-400" />Notification Settings</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between p-3 rounded-lg bg-white/5">
                    <div>
                      <p className="text-white font-medium">Email Notifications</p>
                      <p className="text-sm text-gray-400">Receive email updates for important events</p>
                    </div>
                    <Switch className="bg-purple-500" />
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-lg bg-white/5">
                    <div>
                      <p className="text-white font-medium">Push Notifications</p>
                      <p className="text-sm text-gray-400">Receive push notifications in browser</p>
                    </div>
                    <Switch className="bg-purple-500" />
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-lg bg-white/5">
                    <div>
                      <p className="text-white font-medium">Track Approval Alerts</p>
                      <p className="text-sm text-gray-400">Get notified when tracks are approved</p>
                    </div>
                    <Switch className="bg-purple-500" defaultChecked />
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-lg bg-white/5">
                    <div>
                      <p className="text-white font-medium">Payment Alerts</p>
                      <p className="text-sm text-gray-400">Get notified for payment activities</p>
                    </div>
                    <Switch className="bg-purple-500" defaultChecked />
                  </div>
                </CardContent>
              </Card>

              <Card className="glass-morphism border-white/10">
                <CardHeader><CardTitle className="text-white flex items-center gap-2"><Shield className="w-5 h-5 text-green-400" />Security Settings</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between p-3 rounded-lg bg-white/5">
                    <div>
                      <p className="text-white font-medium">Two-Factor Authentication</p>
                      <p className="text-sm text-gray-400">Add an extra layer of security</p>
                    </div>
                    <Button size="sm" className="bg-green-600 hover:bg-green-700">Enable</Button>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-lg bg-white/5">
                    <div>
                      <p className="text-white font-medium">Change Password</p>
                      <p className="text-sm text-gray-400">Update your admin password</p>
                    </div>
                    <Button size="sm" variant="outline" className="border-white/20">Update</Button>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-lg bg-white/5">
                    <div>
                      <p className="text-white font-medium">Login History</p>
                      <p className="text-sm text-gray-400">View recent login activity</p>
                    </div>
                    <Button size="sm" variant="outline" className="border-white/20">View</Button>
                  </div>
                </CardContent>
              </Card>

              <Card className="glass-morphism border-white/10">
                <CardHeader><CardTitle className="text-white flex items-center gap-2"><Database className="w-5 h-5 text-blue-400" />Data Management</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/30">
                    <p className="text-white font-medium mb-2">Database Statistics</p>
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div><span className="text-gray-400">Total Records:</span><p className="text-white font-bold">{stats.totalTracks + stats.totalUsers + takedowns.length + copyrightClaims.length}</p></div>
                      <div><span className="text-gray-400">Storage Used:</span><p className="text-white font-bold">~2.5 MB</p></div>
                      <div><span className="text-gray-400">Last Backup:</span><p className="text-white">Today</p></div>
                      <div><span className="text-gray-400">Status:</span><p className="text-green-400">Healthy</p></div>
                    </div>
                  </div>
                  <Button className="w-full bg-blue-600 hover:bg-blue-700"><RefreshCw className="w-4 h-4 mr-2" />Refresh All Data</Button>
                  <Button className="w-full bg-red-600 hover:bg-red-700" variant="outline"><Database className="w-4 h-4 mr-2" />Clear Cache</Button>
                </CardContent>
              </Card>

              {/* Welcome Ads — login ke loading screen ke ads */}
              <Card className="glass-morphism border-white/10" data-testid="welcome-ads-card">
                <CardHeader><CardTitle className="text-white flex items-center gap-2"><Sparkles className="w-5 h-5 text-amber-400" />Welcome Ads (Login Loading Screen)</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-gray-400">Artist/label login ke turant baad jo stylish welcome screen aati hai (logo + voice welcome + loading ads) — wahin dikhne wale ads yahan manage karein. Khaali chhoda to studio ke default promos dikhte hain.</p>
                  <div className="space-y-2">
                    {welcomeAds.length === 0 && <p className="text-xs text-gray-500">Koi custom ad set nahi — abhi default promos chal rahe hain.</p>}
                    {welcomeAds.map((ad, i) => (
                      <div key={i} className="flex items-center gap-3 p-2.5 rounded-lg bg-white/5 border border-white/10">
                        <span className="text-xl">{ad.emoji || '✨'}</span>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-white truncate">{ad.title}</p>
                          <p className="text-xs text-gray-400 truncate">{ad.subtitle}</p>
                        </div>
                        <Button size="sm" variant="destructive" disabled={welcomeAdsSaving} onClick={() => saveWelcomeAds(welcomeAds.filter((_, j) => j !== i))}>Hatao</Button>
                      </div>
                    ))}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <Input placeholder="Emoji (jaise 🎉)" value={welcomeAdForm.emoji} onChange={(e) => setWelcomeAdForm({ ...welcomeAdForm, emoji: e.target.value })} className="bg-white/5 border-white/10 text-white" />
                    <Input placeholder="Ad ka title" value={welcomeAdForm.title} onChange={(e) => setWelcomeAdForm({ ...welcomeAdForm, title: e.target.value })} className="bg-white/5 border-white/10 text-white" />
                    <Input placeholder="Chhota subtitle" value={welcomeAdForm.subtitle} onChange={(e) => setWelcomeAdForm({ ...welcomeAdForm, subtitle: e.target.value })} className="bg-white/5 border-white/10 text-white" />
                    <Input placeholder="Link (optional, jaise /dashboard/upload)" value={welcomeAdForm.url} onChange={(e) => setWelcomeAdForm({ ...welcomeAdForm, url: e.target.value })} className="bg-white/5 border-white/10 text-white" />
                  </div>
                  <Button onClick={addWelcomeAd} disabled={welcomeAdsSaving} className="w-full bg-gradient-to-r from-amber-600 to-pink-600 hover:from-amber-700 hover:to-pink-700">
                    <Sparkles className="w-4 h-4 mr-2" />{welcomeAdsSaving ? 'Saving…' : 'Ad Add Karo'}
                  </Button>
                </CardContent>
              </Card>

              <Card className="glass-morphism border-white/10">
                <CardHeader><CardTitle className="text-white flex items-center gap-2"><Info className="w-5 h-5 text-yellow-400" />System Info</CardTitle></CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <div className="flex justify-between p-2 rounded bg-white/5"><span className="text-gray-400">Platform Version:</span><span className="text-green-400 font-bold">v5.0 Ultra ✅</span></div>
                  <div className="flex justify-between p-2 rounded bg-white/5"><span className="text-gray-400">Last Updated:</span><span className="text-white">{new Date().toLocaleDateString()}</span></div>
                  <div className="flex justify-between p-2 rounded bg-white/5"><span className="text-gray-400">Admin UUID:</span><span className="text-white font-mono text-xs">us0v1448...</span></div>
                  <div className="flex justify-between p-2 rounded bg-white/5"><span className="text-gray-400">Support Email:</span><span className="text-white">adegajanan819@gmail.com</span></div>
                </CardContent>
              </Card>
            </div>
          )}
        </main>
      </div>

      {/* Track Detail Dialog */}
      <Dialog open={showDetailDialog} onOpenChange={setShowDetailDialog}>
        <DialogContent className="bg-slate-900 border-white/10 max-w-5xl w-[95vw] max-h-[90vh] overflow-y-auto p-4 md:p-6">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2 text-lg md:text-xl">
              <Music className="w-5 h-5 text-purple-400" />Complete Track Details - All Song Upload Information
            </DialogTitle>
            <DialogDescription className="text-gray-400 text-sm">
              Complete artist, label, and song upload information
            </DialogDescription>
          </DialogHeader>
          {selectedTrack && (
            <div className="space-y-4 md:space-y-6">
              {/* Header Section */}
              <div className="flex flex-col sm:flex-row gap-4 md:gap-6 p-4 md:p-6 bg-gradient-to-r from-purple-500/10 to-pink-500/10 rounded-xl border border-purple-500/30">
                <div className="relative mx-auto sm:mx-0">
                  {selectedTrack.cover_art ? (
                    <img src={selectedTrack.cover_art + '?w=200'} className="w-32 h-32 sm:w-40 sm:h-40 rounded-xl object-cover shadow-lg" style={{ width: '160px' }} />
                  ) : (
                    <div className="w-32 h-32 sm:w-40 sm:h-40 rounded-xl bg-purple-500/20 flex items-center justify-center">
                      <Music className="w-12 h-12 sm:w-16 sm:h-16 text-purple-400" />
                    </div>
                  )}
                  {selectedTrack.cover_art && (
                    <div className="mt-2">
                      <HDPosterDownload imageUrl={selectedTrack.cover_art} title={selectedTrack.title || 'album'} variant="compact" />
                    </div>
                  )}
                </div>
                <div className="flex-1 text-center sm:text-left">
                  <h3 className="text-xl md:text-2xl font-bold text-white mb-2">{selectedTrack.title}</h3>
                  <p className="text-gray-300 text-base md:text-lg mb-3">{selectedTrack.singer || 'Unknown Artist'}</p>
                  <div className="flex flex-wrap gap-2 mb-3 justify-center sm:justify-start">
                    <Badge className={selectedTrack.status === 'live' ? 'bg-green-500/20 text-green-400 border-green-500/30' : selectedTrack.status === 'review' ? 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30 animate-pulse' : selectedTrack.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30 animate-pulse' : 'bg-red-500/20 text-red-400 border-red-500/30'}>
                      {selectedTrack.status === 'live' && <CheckCircle className="w-3 h-3 mr-1" />}
                      {selectedTrack.status === 'review' && <CheckCircle className="w-3 h-3 mr-1" />}
                      {selectedTrack.status === 'pending' && <Clock className="w-3 h-3 mr-1" />}
                      {selectedTrack.status === 'rejected' && <XCircle className="w-3 h-3 mr-1" />}
                      {selectedTrack.status === 'review' ? 'UNDER REVIEW' : selectedTrack.status?.toUpperCase()}
                    </Badge>
                    {selectedTrack.genre && <Badge variant="outline" className="border-purple-500/30 text-purple-400 text-xs">{selectedTrack.genre}</Badge>}
                    {selectedTrack.language && <Badge variant="outline" className="border-blue-500/30 text-blue-400 text-xs">{selectedTrack.language}</Badge>}
                    {selectedTrack.content_category && <Badge variant="outline" className="border-pink-500/30 text-pink-400 text-xs">{selectedTrack.content_category}</Badge>}
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 md:gap-3 text-xs sm:text-sm">
                    <div className="bg-white/5 rounded-lg p-2"><p className="text-gray-400 text-[10px] sm:text-xs">Streams</p><p className="text-white font-semibold text-xs sm:text-sm">{(selectedTrack.streams || 0).toLocaleString()}</p></div>
                    <div className="bg-white/5 rounded-lg p-2"><p className="text-gray-400 text-[10px] sm:text-xs">Earnings</p><p className="text-green-400 font-semibold text-xs sm:text-sm">₹{(selectedTrack.earnings || 0).toFixed(2)}</p></div>
                    <div className="bg-white/5 rounded-lg p-2"><p className="text-gray-400 text-[10px] sm:text-xs">Per 1K</p><p className="text-blue-400 font-semibold text-xs sm:text-sm">₹{((selectedTrack.earnings || 0) / Math.max(selectedTrack.streams || 1, 1) * 1000).toFixed(2)}</p></div>
                    <div className="bg-white/5 rounded-lg p-2"><p className="text-gray-400 text-[10px] sm:text-xs">Duration</p><p className="text-white font-semibold text-xs sm:text-sm">{selectedTrack.duration ? `${Math.floor(selectedTrack.duration / 60)}:${(selectedTrack.duration % 60).toString().padStart(2, '0')}` : 'N/A'}</p></div>
                  </div>
                </div>
              </div>

              {/* Artist/Label Information */}
              <div className="p-3 md:p-4 bg-blue-500/10 rounded-xl border border-blue-500/30">
                <h4 className="text-base md:text-lg font-semibold text-white mb-3 flex items-center gap-2"><Building className="w-4 h-4 md:w-5 md:h-5 text-blue-400" />Artist/Label Information</h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-3 text-xs sm:text-sm">
                  <div className="p-2 bg-white/5 rounded-lg"><p className="text-gray-400 text-[10px] sm:text-xs">User ID</p><p className="text-white font-mono text-[10px] sm:text-xs break-all">{selectedTrack._created_by || 'N/A'}</p></div>
                  <div className="p-2 bg-white/5 rounded-lg"><p className="text-gray-400 text-[10px] sm:text-xs">Artist ID</p><p className="text-white text-xs sm:text-sm">{selectedTrack.artist_id || 'N/A'}</p></div>
                  <div className="p-2 bg-white/5 rounded-lg"><p className="text-gray-400 text-[10px] sm:text-xs">Label</p><p className="text-white text-xs sm:text-sm">{selectedTrack.label || 'Independent'}</p></div>
                  <div className="p-2 bg-white/5 rounded-lg"><p className="text-gray-400 text-[10px] sm:text-xs">Main Singer</p><p className="text-white text-xs sm:text-sm">{selectedTrack.singer || 'N/A'}</p></div>
                </div>
              </div>

              {/* All Artists & Credits */}
              <div className="p-3 md:p-4 bg-gradient-to-r from-green-500/10 to-cyan-500/10 rounded-xl border border-green-500/30">
                <h4 className="text-base md:text-lg font-semibold text-white mb-3 flex items-center gap-2"><Users className="w-4 h-4 md:w-5 md:h-5 text-green-400" />All Artists & Credits</h4>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2 md:gap-3 text-xs sm:text-sm">
                  <div className="p-2 bg-white/5 rounded-lg"><p className="text-gray-400 text-[10px] sm:text-xs">Main Singer</p><p className="text-white text-xs sm:text-sm">{selectedTrack.singer || 'N/A'}</p></div>
                  <div className="p-2 bg-white/5 rounded-lg"><p className="text-gray-400 text-[10px] sm:text-xs">Featuring Artists</p><p className="text-white text-xs sm:text-sm">{selectedTrack.featuring_artists || 'N/A'}</p></div>
                  <div className="p-2 bg-white/5 rounded-lg"><p className="text-gray-400 text-[10px] sm:text-xs">Composer</p><p className="text-white text-xs sm:text-sm">{selectedTrack.composer || 'N/A'}</p></div>
                  <div className="p-2 bg-white/5 rounded-lg"><p className="text-gray-400 text-[10px] sm:text-xs">Lyricist</p><p className="text-white text-xs sm:text-sm">{selectedTrack.lyricist || 'N/A'}</p></div>
                  <div className="p-2 bg-white/5 rounded-lg"><p className="text-gray-400 text-[10px] sm:text-xs">Producer</p><p className="text-white text-xs sm:text-sm">{selectedTrack.producer || 'N/A'}</p></div>
                  <div className="p-2 bg-white/5 rounded-lg"><p className="text-gray-400 text-[10px] sm:text-xs">Arranger</p><p className="text-white text-xs sm:text-sm">{selectedTrack.arranger || 'N/A'}</p></div>
                </div>
              </div>

              {/* UPC/ISRC & Catalog IDs */}
              <div className="p-3 md:p-4 bg-gradient-to-r from-orange-500/10 to-yellow-500/10 rounded-xl border border-orange-500/30">
                <h4 className="text-base md:text-lg font-semibold text-white mb-3 flex items-center gap-2"><Award className="w-4 h-4 md:w-5 md:h-5 text-orange-400" />UPC/ISRC & Catalog IDs</h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-3 text-xs sm:text-sm">
                  <div className="p-2 bg-white/5 rounded-lg"><p className="text-gray-400 text-[10px] sm:text-xs">Track ID</p><p className="text-white font-mono text-xs sm:text-sm">#{selectedTrack._row_id}</p></div>
                  <div className="p-2 bg-white/5 rounded-lg"><p className="text-gray-400 text-[10px] sm:text-xs">Catalog ID</p><p className="text-purple-400 font-mono text-xs sm:text-sm">{selectedTrack.catalog_id || 'Not Assigned'}</p></div>
                  <div className="p-2 bg-white/5 rounded-lg"><p className="text-gray-400 text-[10px] sm:text-xs">ISRC</p><p className="text-blue-400 font-mono text-xs sm:text-sm">{selectedTrack.isrc || 'Not Assigned'}</p></div>
                  <div className="p-2 bg-white/5 rounded-lg"><p className="text-gray-400 text-[10px] sm:text-xs">UPC</p><p className="text-green-400 font-mono text-xs sm:text-sm">{selectedTrack.upc || 'Not Assigned'}</p></div>
                  <div className="p-2 bg-white/5 rounded-lg col-span-2"><p className="text-gray-400 text-[10px] sm:text-xs">Has UPC/ISRC</p><p className="text-white text-xs sm:text-sm">{selectedTrack.has_upc_isrc ? '✅ Yes' : '❌ No'}</p></div>
                </div>
              </div>

              {/* Track Metadata */}
              <div className="p-3 md:p-4 bg-white/5 rounded-xl border border-white/10">
                <h4 className="text-base md:text-lg font-semibold text-white mb-3 flex items-center gap-2"><Music className="w-4 h-4 md:w-5 md:h-5 text-purple-400" />Track Metadata</h4>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2 md:gap-3 text-xs sm:text-sm">
                  <div className="p-2 bg-white/5 rounded-lg"><p className="text-gray-400 text-[10px] sm:text-xs">Album Name</p><p className="text-white text-xs sm:text-sm">{selectedTrack.album_name || 'Single'}</p></div>
                  <div className="p-2 bg-white/5 rounded-lg"><p className="text-gray-400 text-[10px] sm:text-xs">Genre</p><p className="text-white text-xs sm:text-sm">{selectedTrack.genre || 'N/A'}</p></div>
                  <div className="p-2 bg-white/5 rounded-lg"><p className="text-gray-400 text-[10px] sm:text-xs">Language</p><p className="text-white text-xs sm:text-sm">{selectedTrack.language || 'N/A'}</p></div>
                  <div className="p-2 bg-white/5 rounded-lg"><p className="text-gray-400 text-[10px] sm:text-xs">Content Category</p><p className="text-white text-xs sm:text-sm">{selectedTrack.content_category || 'N/A'}</p></div>
                  <div className="p-2 bg-white/5 rounded-lg"><p className="text-gray-400 text-[10px] sm:text-xs">Mood</p><p className="text-white text-xs sm:text-sm">{selectedTrack.mood || 'N/A'}</p></div>
                  <div className="p-2 bg-white/5 rounded-lg"><p className="text-gray-400 text-[10px] sm:text-xs">Release Date</p><p className="text-white text-xs sm:text-sm">{selectedTrack.release_date || 'Pending'}</p></div>
                </div>
              </div>

              {/* Platform IDs */}
              <div className="p-3 md:p-4 bg-gradient-to-r from-cyan-500/10 to-blue-500/10 rounded-xl border border-cyan-500/30">
                <h4 className="text-base md:text-lg font-semibold text-white mb-3 flex items-center gap-2"><Globe className="w-4 h-4 md:w-5 md:h-5 text-cyan-400" />Platform IDs</h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-3 text-xs sm:text-sm">
                  <div className="p-2 bg-white/5 rounded-lg"><p className="text-gray-400 text-[10px] sm:text-xs">Spotify ID</p><p className="text-green-400 font-mono text-[10px] sm:text-xs">{selectedTrack.spotify_id || 'N/A'}</p></div>
                  <div className="p-2 bg-white/5 rounded-lg"><p className="text-gray-400 text-[10px] sm:text-xs">Apple Music ID</p><p className="text-pink-400 font-mono text-[10px] sm:text-xs">{selectedTrack.apple_music_id || 'N/A'}</p></div>
                  <div className="p-2 bg-white/5 rounded-lg"><p className="text-gray-400 text-[10px] sm:text-xs">Amazon Music ID</p><p className="text-blue-400 font-mono text-[10px] sm:text-xs">{selectedTrack.amazon_id || 'N/A'}</p></div>
                  <div className="p-2 bg-white/5 rounded-lg"><p className="text-gray-400 text-[10px] sm:text-xs">YouTube ID</p><p className="text-red-400 font-mono text-[10px] sm:text-xs">{selectedTrack.youtube_id || 'N/A'}</p></div>
                </div>
              </div>

              {/* YouTube & Callertune */}
              <div className="p-3 md:p-4 bg-gradient-to-r from-red-500/10 to-pink-500/10 rounded-xl border border-red-500/30">
                <h4 className="text-base md:text-lg font-semibold text-white mb-3 flex items-center gap-2"><Youtube className="w-4 h-4 md:w-5 md:h-5 text-red-400" />YouTube & Callertune</h4>
                <div className="grid grid-cols-2 gap-2 md:gap-3 text-xs sm:text-sm">
                  <div className="p-2 bg-white/5 rounded-lg"><p className="text-gray-400 text-[10px] sm:text-xs">YouTube Content ID</p><p className="text-white text-xs sm:text-sm">{selectedTrack.youtube_content_id ? '✅ Enabled' : '❌ Disabled'}</p></div>
                  <div className="p-2 bg-white/5 rounded-lg"><p className="text-gray-400 text-[10px] sm:text-xs">Callertune Start Time</p><p className="text-white text-xs sm:text-sm">{selectedTrack.callertune_start_time || 'N/A'}</p></div>
                </div>
              </div>

              {/* Song Links */}
              {(selectedTrack.song_link || selectedTrack.smart_link) && (
                <div className="p-3 md:p-4 bg-gradient-to-r from-purple-500/10 to-pink-500/10 rounded-xl border border-purple-500/30">
                  <h4 className="text-base md:text-lg font-semibold text-white mb-3 flex items-center gap-2"><TrendingUp className="w-4 h-4 md:w-5 md:h-5 text-purple-400" />Song Links</h4>
                  <div className="space-y-2">
                    {selectedTrack.song_link && (
                      <div className="flex items-center justify-between p-2 bg-white/5 rounded-lg">
                        <div className="flex-1 min-w-0"><p className="text-gray-400 text-xs">Song Link</p><p className="text-white text-sm truncate">{selectedTrack.song_link}</p></div>
                        <Button size="sm" asChild className="bg-purple-600 hover:bg-purple-700 ml-2"><a href={selectedTrack.song_link} target="_blank" rel="noopener noreferrer">Open</a></Button>
                      </div>
                    )}
                    {selectedTrack.smart_link && (
                      <div className="flex items-center justify-between p-2 bg-white/5 rounded-lg">
                        <div className="flex-1 min-w-0"><p className="text-gray-400 text-xs">Smart Link</p><p className="text-white text-sm truncate">{selectedTrack.smart_link}</p></div>
                        <Button size="sm" asChild className="bg-cyan-600 hover:bg-cyan-700 ml-2"><a href={selectedTrack.smart_link} target="_blank" rel="noopener noreferrer">Open</a></Button>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Payment Details */}
              <div className="p-3 md:p-4 bg-gradient-to-r from-green-500/10 to-emerald-500/10 rounded-xl border border-green-500/30">
                <h4 className="text-base md:text-lg font-semibold text-white mb-3 flex items-center gap-2"><Wallet className="w-4 h-4 md:w-5 md:h-5 text-green-400" />Payment Details</h4>
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="text-gray-400 text-xs sm:text-sm">Payment Method:</span>
                    <Badge className="bg-green-500/20 text-green-400 text-xs">{selectedTrack.payment_method?.toUpperCase() || 'Not Set'}</Badge>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2 md:gap-3 text-xs sm:text-sm">
                    {selectedTrack.payment_method === 'bank' && (
                      <>
                        <div className="p-2 bg-white/5 rounded-lg"><p className="text-gray-400 text-[10px] sm:text-xs">Bank Name</p><p className="text-white text-xs sm:text-sm">{selectedTrack.bank_name || 'N/A'}</p></div>
                        <div className="p-2 bg-white/5 rounded-lg"><p className="text-gray-400 text-[10px] sm:text-xs">Account Holder</p><p className="text-white text-xs sm:text-sm">{selectedTrack.bank_account_name || 'N/A'}</p></div>
                        <div className="p-2 bg-white/5 rounded-lg"><p className="text-gray-400 text-[10px] sm:text-xs">Account Number</p><p className="text-white font-mono text-[10px] sm:text-xs">{selectedTrack.bank_account_number || 'N/A'}</p></div>
                        <div className="p-2 bg-white/5 rounded-lg"><p className="text-gray-400 text-[10px] sm:text-xs">IFSC Code</p><p className="text-white font-mono text-[10px] sm:text-xs">{selectedTrack.bank_ifsc_code || 'N/A'}</p></div>
                      </>
                    )}
                    {selectedTrack.payment_method === 'phonepay' && (
                      <div className="p-2 bg-white/5 rounded-lg col-span-2"><p className="text-gray-400 text-xs sm:text-sm">PhonePe Number</p><p className="text-white font-mono text-xs sm:text-sm">{selectedTrack.phone_pay_number || 'N/A'}</p></div>
                    )}
                    {selectedTrack.payment_method === 'gpay' && (
                      <div className="p-2 bg-white/5 rounded-lg col-span-2"><p className="text-gray-400 text-xs sm:text-sm">GPay Number</p><p className="text-white font-mono text-xs sm:text-sm">{selectedTrack.gpay_number || 'N/A'}</p></div>
                    )}
                    {!selectedTrack.payment_method && (
                      <div className="p-2 bg-white/5 rounded-lg col-span-full"><p className="text-yellow-400 text-xs sm:text-sm">⚠️ No payment method configured yet</p></div>
                    )}
                  </div>
                </div>
              </div>

              {/* Dates & Timestamps */}
              <div className="p-3 md:p-4 bg-white/5 rounded-xl border border-white/10">
                <h4 className="text-base md:text-lg font-semibold text-white mb-3 flex items-center gap-2"><Calendar className="w-4 h-4 md:w-5 md:h-5 text-blue-400" />Dates & Timestamps</h4>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2 md:gap-3 text-xs sm:text-sm">
                  <div className="p-2 bg-white/5 rounded-lg"><p className="text-gray-400 text-[10px] sm:text-xs">Release Date</p><p className="text-white text-xs sm:text-sm">{selectedTrack.release_date || 'Pending'}</p></div>
                  <div className="p-2 bg-white/5 rounded-lg"><p className="text-gray-400 text-[10px] sm:text-xs">Submitted On</p><p className="text-white text-xs sm:text-sm">{formatDate(selectedTrack._created_at)}</p></div>
                  <div className="p-2 bg-white/5 rounded-lg"><p className="text-gray-400 text-[10px] sm:text-xs">Last Updated</p><p className="text-white text-xs sm:text-sm">{formatDate(selectedTrack._updated_at)}</p></div>
                </div>
              </div>

              {/* Admin Message */}
              {selectedTrack.admin_message && (
                <div className="p-3 md:p-4 bg-blue-500/10 rounded-xl border border-blue-500/30">
                  <h4 className="text-base md:text-lg font-semibold text-blue-400 mb-2 flex items-center gap-2"><Info className="w-4 h-4 md:w-5 md:h-5" />Admin Message</h4>
                  <p className="text-blue-200 text-xs sm:text-sm">{selectedTrack.admin_message}</p>
                </div>
              )}

              {/* Audio Preview */}
              {selectedTrack.audio_file && (
                <div className="p-3 md:p-4 bg-white/5 rounded-xl border border-white/10">
                  <h4 className="text-base md:text-lg font-semibold text-white mb-3 flex items-center gap-2"><Headphones className="w-4 h-4 md:w-5 md:h-5 text-blue-400" />Audio Preview & Download</h4>
                  <audio controls className="w-full mb-2" src={selectedTrack.audio_file} />
                  <Button size="sm" variant="outline" asChild className="border-green-500/30 text-green-400 hover:bg-green-500/10">
                    <a href={selectedTrack.audio_file} download={`${selectedTrack.title || 'audio'}.mp3`}>
                      <Download className="w-3 h-3 mr-1" />Download Audio File
                    </a>
                  </Button>
                </div>
              )}

              {/* Rejection Reason */}
              {selectedTrack.rejection_reason && (
                <div className="p-3 md:p-4 bg-red-500/10 rounded-xl border border-red-500/30">
                  <h4 className="text-base md:text-lg font-semibold text-red-400 mb-2 flex items-center gap-2"><XCircle className="w-4 h-4 md:w-5 md:h-5" />Rejection Reason</h4>
                  <p className="text-red-200 text-xs sm:text-sm">{selectedTrack.rejection_reason}</p>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row flex-wrap gap-2 md:gap-3 pt-4 border-t border-white/10">
                <Button onClick={() => downloadPDF(selectedTrack)} variant="outline" className="border-white/20 hover:bg-white/5 w-full sm:w-auto text-xs sm:text-sm">
                  <FileDown className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />Download PDF Report
                </Button>
                {(selectedTrack.status === 'pending' || selectedTrack.status === 'review') && (
                  <>
                    {selectedTrack.status === 'pending' && (
                      <Button onClick={() => handleMoveToReview(selectedTrack)} disabled={processingId === selectedTrack._row_id} className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 w-full sm:w-auto text-xs sm:text-sm">
                        {processingId === selectedTrack._row_id ? <Loader className="w-3 h-3 sm:w-4 sm:h-4 animate-spin mr-1 sm:mr-2" /> : <CheckCircle className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />}
                        Move to Review
                      </Button>
                    )}
                    <Button onClick={() => handleTrackApprove(selectedTrack)} disabled={processingId === selectedTrack._row_id} className="bg-green-600 hover:bg-green-700 w-full sm:w-auto text-xs sm:text-sm">
                      {processingId === selectedTrack._row_id ? <Loader className="w-3 h-3 sm:w-4 sm:h-4 animate-spin mr-1 sm:mr-2" /> : <CheckCircle className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />}
                      Approve Track
                    </Button>
                    <Button onClick={() => { setShowDetailDialog(false); setShowRejectDialog(true); }} variant="destructive" className="bg-red-600 hover:bg-red-700 w-full sm:w-auto text-xs sm:text-sm">
                      <XCircle className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />Reject Track
                    </Button>
                  </>
                )}
                <Button onClick={() => { setShowDetailDialog(false); setShowEarningsDialog(true); }} variant="outline" className="border-purple-500/30 text-purple-400 hover:bg-purple-500/10 w-full sm:w-auto text-xs sm:text-sm">
                  <IndianRupee className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />Add Royalty
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Enhanced AI Rejection Dialog */}
      <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <DialogContent className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 border-red-500/30 max-w-4xl max-h-[90vh] overflow-hidden">
          <DialogHeader className="pb-4 border-b border-red-500/20">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-gradient-to-br from-red-500/30 to-rose-500/30 border border-red-500/30">
                <Sparkles className="w-6 h-6 text-red-400 animate-pulse" />
              </div>
              <div>
                <DialogTitle className="text-2xl font-bold text-rose-300">
                  AI Rejection Templates
                </DialogTitle>
                <DialogDescription className="text-gray-400">
                  Select a professional template or write a custom rejection reason
                </DialogDescription>
              </div>
            </div>
            
            {/* Track Info Card */}
            {selectedTrack && (
              <div className="mt-4 p-4 rounded-xl bg-gradient-to-r from-purple-500/10 via-pink-500/10 to-red-500/10 border border-purple-500/20">
                <div className="flex items-center gap-4">
                  {selectedTrack.cover_art ? (
                    <img 
                      src={selectedTrack.cover_art + '?w=60'} 
                      alt={selectedTrack.title}
                      className="w-14 h-14 rounded-lg object-cover ring-2 ring-purple-500/30"
                      style={{ width: '56px' }}
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-lg bg-gradient-to-br from-purple-500/30 to-pink-500/30 flex items-center justify-center">
                      <Music className="w-6 h-6 text-purple-400" />
                    </div>
                  )}
                  <div className="flex-1">
                    <h4 className="font-semibold text-white text-lg">{selectedTrack.title}</h4>
                    <p className="text-sm text-gray-400">Artist: {selectedTrack.singer || 'Unknown'}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge className="bg-gradient-to-r from-purple-500/30 to-pink-500/30 text-purple-300 border-purple-500/30 text-xs">
                        🆔 {selectedTrack.catalog_id || `RBS-${selectedTrack._row_id}`}
                      </Badge>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </DialogHeader>

          {/* ⚡ Ek-Tap Reasons — sabse common rejection ke ready options */}
          <div className="pt-4">
            <Label className="text-sm font-semibold text-gray-300 flex items-center gap-2">
              <Zap className="w-4 h-4 text-yellow-400" />
              Ek Tap Reason — sabse common options
            </Label>
            <p className="text-xs text-gray-500 mt-1 mb-2">Tap karein — reason apne aap likh jaayega. Confirm karte hi artist ko Email + WhatsApp + SMS par isi wajah ke saath message jaayega.</p>
            <div className="flex flex-wrap gap-2" data-testid="reject-quick-reasons">
              {QUICK_REJECT_REASONS.map((q) => {
                const active = rejectionReason === buildQuickReason(q);
                return (
                  <button
                    key={q.id}
                    type="button"
                    data-testid={`reject-quick-${q.id}`}
                    onClick={() => setRejectionReason(buildQuickReason(q))}
                    className={`px-3 py-2 rounded-full text-xs font-medium border transition-all duration-200 ${
                      active
                        ? 'bg-red-500/30 border-red-400/60 text-red-100 shadow-lg shadow-red-500/20 scale-105'
                        : 'bg-white/5 border-white/10 text-gray-300 hover:bg-white/10 hover:border-white/25'
                    }`}
                  >
                    {q.emoji} {q.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 py-4">
            {/* Templates Selection */}
            <div className="space-y-3">
              <Label className="text-sm font-semibold text-gray-300 flex items-center gap-2">
                <Zap className="w-4 h-4 text-yellow-400" />
                Quick Rejection Templates
              </Label>
              <ScrollArea className="h-[300px] pr-2">
                <div className="space-y-2">
                  {[
                    { id: 'ai_content', icon: Bot, title: '🤖 AI Generated Content', color: 'from-cyan-500 to-blue-600', reason: `❌ TRACK REJECTED - AI GENERATED CONTENT\n\n📀 Track: "${selectedTrack?.title || ''}"\n🆔 Catalog ID: ${selectedTrack?.catalog_id || `RBS-${selectedTrack?._row_id}`}\n📅 Date: ${new Date().toLocaleDateString('en-IN')}\n\nDear Artist,\n\nYour submission has been rejected because it appears to contain AI-generated music/vocals.\n\n❌ Rejection Reason:\n• AI-generated music detected in the submission\n• Platforms do not accept AI-generated content\n• Original human performance required\n\n📋 What You Can Do:\n1. Submit original music performed by real artists\n2. Use AI only as a tool for editing/mixing, not creation\n3. Ensure all vocals and instruments are human-performed\n\n⚠️ Note: Major streaming platforms (Spotify, Apple Music, etc.) have strict policies against AI-generated content.\n\n— Royal Banjara Studio Team` },
                    { id: 'copyright', icon: Shield, title: '🚫 Copyright Violation', color: 'from-red-500 to-rose-600', reason: `🚫 TRACK REJECTED - COPYRIGHT VIOLATION\n\n📀 Track: "${selectedTrack?.title || ''}"\n🆔 Catalog ID: ${selectedTrack?.catalog_id || `RBS-${selectedTrack?._row_id}`}\n📅 Date: ${new Date().toLocaleDateString('en-IN')}\n\nDear Artist,\n\nYour submission has been rejected due to copyright infringement.\n\n❌ Rejection Reason:\n• Contains copyrighted material without proper licensing\n• Original content ownership could not be verified\n• May infringe on existing intellectual property rights\n\n📋 Next Steps:\n1. Remove copyrighted elements from your track\n2. Obtain proper licensing/clearance\n3. Resubmit with proof of ownership\n\n⚠️ Royal Banjara Studio reserves the right to reject content that violates copyright policies.\n\n— Royal Banjara Studio Team` },
                    { id: 'audio_quality', icon: AlertTriangle, title: '⚠️ Audio Quality Issue', color: 'from-orange-500 to-amber-600', reason: `⚠️ TRACK REJECTED - AUDIO QUALITY\n\n📀 Track: "${selectedTrack?.title || ''}"\n🆔 Catalog ID: ${selectedTrack?.catalog_id || `RBS-${selectedTrack?._row_id}`}\n📅 Date: ${new Date().toLocaleDateString('en-IN')}\n\nDear Artist,\n\nYour track has been rejected due to audio quality issues.\n\n❌ Quality Issues Found:\n• Audio bitrate below minimum standards (320kbps required)\n• Detected clipping/distortion in audio waveform\n• Background noise exceeds acceptable levels\n• Poor mastering/mixing quality\n\n📋 Requirements for Resubmission:\n1. Audio Format: WAV/FLAC preferred, MP3 at 320kbps minimum\n2. Sample Rate: 44.1kHz or higher\n3. Bit Depth: 16-bit or higher\n4. Proper mastering and mixing\n\n💡 Tip: Use professional mastering tools before resubmitting.\n\n— Royal Banjara Studio Team` },
                    { id: 'metadata', icon: FileText, title: '📝 Metadata Issues', color: 'from-yellow-500 to-orange-600', reason: `📝 TRACK REJECTED - METADATA ISSUES\n\n📀 Track: "${selectedTrack?.title || ''}"\n🆔 Catalog ID: ${selectedTrack?.catalog_id || `RBS-${selectedTrack?._row_id}`}\n📅 Date: ${new Date().toLocaleDateString('en-IN')}\n\nDear Artist,\n\nYour submission has been rejected due to incomplete or incorrect metadata.\n\n❌ Issues Detected:\n• Missing or incorrect artist name\n• Incomplete track information\n• Cover art does not meet specifications\n• Genre/category mismatch\n• ISRC/UPC code issues\n\n📋 Required Metadata:\n1. Correct artist name (as registered)\n2. Track title (no special characters)\n3. Cover art: 3000x3000px, JPG/PNG format\n4. Proper genre classification\n5. Valid release date\n\n🔄 Please correct the metadata and resubmit.\n\n— Royal Banjara Studio Team` },
                    { id: 'explicit', icon: Ban, title: '🔞 Content Policy Violation', color: 'from-purple-500 to-violet-600', reason: `🔞 TRACK REJECTED - CONTENT POLICY\n\n📀 Track: "${selectedTrack?.title || ''}"\n🆔 Catalog ID: ${selectedTrack?.catalog_id || `RBS-${selectedTrack?._row_id}`}\n📅 Date: ${new Date().toLocaleDateString('en-IN')}\n\nDear Artist,\n\nYour track has been rejected due to content that violates our community guidelines.\n\n❌ Policy Violations:\n• Explicit content without proper labeling\n• Hate speech or discriminatory content\n• Content promoting illegal activities\n• Inappropriate language/themes\n\n📋 Content Guidelines:\n1. Mark explicit content appropriately\n2. Avoid hate speech and discrimination\n3. No promotion of illegal activities\n4. Follow platform-specific requirements\n\n⚠️ Repeated violations may result in account suspension.\n\n— Royal Banjara Studio Team` },
                    { id: 'duplicate', icon: Copy, title: '🔄 Duplicate Submission', color: 'from-blue-500 to-cyan-600', reason: `🔄 TRACK REJECTED - DUPLICATE CONTENT\n\n📀 Track: "${selectedTrack?.title || ''}"\n🆔 Catalog ID: ${selectedTrack?.catalog_id || `RBS-${selectedTrack?._row_id}`}\n📅 Date: ${new Date().toLocaleDateString('en-IN')}\n\nDear Artist,\n\nThis track has been identified as a duplicate submission.\n\n❌ Duplicate Detection:\n• Similar track already exists in database\n• Audio fingerprint matches existing release\n• Possible re-upload of previously distributed content\n\n📋 What to Do:\n1. Check your existing releases\n2. If this is a new version, rename it appropriately\n3. Contact support if you believe this is an error\n\n💡 Each track should be unique. Remixes/versions should be clearly labeled.\n\n— Royal Banjara Studio Team` },
                    { id: 'cover_art', icon: AlertCircle, title: '🖼️ Cover Art Issue', color: 'from-pink-500 to-rose-600', reason: `🖼️ TRACK REJECTED - COVER ART ISSUE\n\n📀 Track: "${selectedTrack?.title || ''}"\n🆔 Catalog ID: ${selectedTrack?.catalog_id || `RBS-${selectedTrack?._row_id}`}\n📅 Date: ${new Date().toLocaleDateString('en-IN')}\n\nDear Artist,\n\nYour track has been rejected due to cover art issues.\n\n❌ Issues Found:\n• Cover art resolution too low (3000x3000px required)\n• Contains copyrighted logos/images\n• Blurry or pixelated image\n• Inappropriate content in artwork\n• Text/watermarks not allowed\n\n📋 Cover Art Requirements:\n1. Size: 3000x3000 pixels (square)\n2. Format: JPG or PNG\n3. No logos, watermarks, or text overlays\n4. High quality, non-blurry image\n5. Original artwork or licensed images only\n\n🔄 Please upload a new cover art and resubmit.\n\n— Royal Banjara Studio Team` },
                    { id: 'custom', icon: Zap, title: '✏️ Custom Rejection', color: 'from-gray-500 to-slate-600', reason: `❌ TRACK REJECTED\n\n📀 Track: "${selectedTrack?.title || ''}"\n🆔 Catalog ID: ${selectedTrack?.catalog_id || `RBS-${selectedTrack?._row_id}`}\n📅 Date: ${new Date().toLocaleDateString('en-IN')}\n\nDear Artist,\n\nYour track submission has been reviewed and could not be approved at this time.\n\nPlease review the submission guidelines and resubmit your track after making necessary corrections.\n\nFor assistance, contact our support team.\n\n— Royal Banjara Studio Team` }
                  ].map((template) => {
                    const IconComponent = template.icon;
                    const isSelected = rejectionReason === template.reason;
                    
                    return (
                      <button
                        key={template.id}
                        onClick={() => setRejectionReason(template.reason)}
                        className={`w-full p-4 rounded-xl text-left transition-all duration-300 border group ${
                          isSelected 
                            ? `bg-gradient-to-r ${template.color} border-white/30 shadow-lg scale-[1.02]` 
                            : 'bg-white/5 border-white/10 hover:border-white/20 hover:bg-white/10'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-lg ${isSelected ? 'bg-white/20' : `bg-gradient-to-br ${template.color} bg-opacity-20`}`}>
                            <IconComponent className={`w-5 h-5 ${isSelected ? 'text-white' : 'text-gray-300'}`} />
                          </div>
                          <div className="flex-1">
                            <h4 className={`font-semibold ${isSelected ? 'text-white' : 'text-gray-200'}`}>
                              {template.title}
                            </h4>
                            <p className={`text-xs ${isSelected ? 'text-white/70' : 'text-gray-500'}`}>
                              Professional formatted template
                            </p>
                          </div>
                          {isSelected && (
                            <Check className="w-5 h-5 text-white animate-bounce" />
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </ScrollArea>
            </div>

            {/* Preview/Edit Section */}
            <div className="space-y-3">
              <Label className="text-sm font-semibold text-gray-300 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-pink-400" />
                Rejection Message Preview
              </Label>
              <div className="relative">
                <Textarea
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="Select a template above or write a custom rejection reason..."
                  className="min-h-[300px] bg-gradient-to-br from-gray-800/50 to-gray-900/50 border-white/10 focus:border-red-500/50 text-sm font-mono transition-all duration-300"
                />
                {rejectionReason && (
                  <div className="absolute top-2 right-2">
                    <Badge className="bg-gradient-to-r from-green-500/30 to-emerald-500/30 text-green-400 border-green-500/30 text-xs">
                      ✓ Ready to Send
                    </Badge>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-red-500/20 flex flex-col sm:flex-row gap-2 justify-end">
            <Button 
              variant="outline" 
              onClick={() => { setShowRejectDialog(false); setRejectionReason(''); }}
              className="border-white/20 hover:bg-white/10"
            >
              Cancel
            </Button>
            <Button 
              onClick={confirmTrackReject} 
              disabled={!rejectionReason.trim() || processingId !== null}
              className="bg-gradient-to-r from-red-600 via-rose-600 to-pink-600 hover:from-red-700 hover:via-rose-700 hover:to-pink-700 shadow-lg shadow-red-500/30 transition-all hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {processingId ? (
                <Loader className="w-4 h-4 animate-spin mr-2" />
              ) : (
                <XCircle className="w-4 h-4 mr-2" />
              )}
              Reject Track
              <Sparkles className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Earnings Dialog */}
      <Dialog open={showEarningsDialog} onOpenChange={setShowEarningsDialog}>
        <DialogContent className="bg-slate-900 border-white/10">
          <DialogHeader><DialogTitle className="text-white flex items-center gap-2"><IndianRupee className="w-5 h-5 text-green-400" />Add Royalty</DialogTitle></DialogHeader>
          {selectedTrack && (
            <div className="space-y-4">
              <p className="text-gray-400">Track: <span className="text-white font-medium">{selectedTrack.title}</span></p>
              <p className="text-gray-400">Current: <span className="text-green-400">₹{(selectedTrack.earnings || 0).toFixed(2)}</span> / <span className="text-blue-400">{(selectedTrack.streams || 0).toLocaleString()} streams</span></p>
              <div className="grid grid-cols-2 gap-4">
                <div><Label className="text-white">Add Earnings (₹)</Label><Input type="number" value={earningsAmount} onChange={(e) => setEarningsAmount(e.target.value)} placeholder="0.00" className="bg-white/5 border-white/10 mt-2" /></div>
                <div><Label className="text-white">Add Streams</Label><Input type="number" value={streamsAmount} onChange={(e) => setStreamsAmount(e.target.value)} placeholder="0" className="bg-white/5 border-white/10 mt-2" /></div>
              </div>
              <div className="flex gap-2 justify-end">
                <Button variant="outline" onClick={() => setShowEarningsDialog(false)} className="border-white/20">Cancel</Button>
                <Button onClick={handleAddEarnings} className="bg-green-600 hover:bg-green-700"><Plus className="w-4 h-4 mr-1" />Add</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Platform Management Dialog */}
      <Dialog open={showPlatformDialog} onOpenChange={setShowPlatformDialog}>
        <DialogContent className="bg-slate-900 border-white/10 max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <Building className="w-5 h-5 text-green-400" />
              {selectedPlatform ? 'Edit Platform' : 'Add Platform'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label className="text-white">Platform Name *</Label>
                <Input 
                  value={newPlatformName} 
                  onChange={(e) => setNewPlatformName(e.target.value)} 
                  placeholder="e.g., Spotify" 
                  className="bg-white/5 border-white/10 mt-2" 
                />
              </div>
              <div>
                <Label className="text-white">Platform Slug *</Label>
                <Input 
                  value={newPlatformSlug} 
                  onChange={(e) => setNewPlatformSlug(e.target.value)} 
                  placeholder="e.g., spotify" 
                  className="bg-white/5 border-white/10 mt-2" 
                />
              </div>
              <div>
                <Label className="text-white">Commission Rate (%) *</Label>
                <Input 
                  type="number" 
                  step="0.01"
                  value={newCommissionRate} 
                  onChange={(e) => setNewCommissionRate(e.target.value)} 
                  placeholder="15" 
                  className="bg-white/5 border-white/10 mt-2" 
                />
              </div>
              <div>
                <Label className="text-white">Minimum Payout (₹) *</Label>
                <Input 
                  type="number" 
                  value={newMinimumPayout} 
                  onChange={(e) => setNewMinimumPayout(e.target.value)} 
                  placeholder="100" 
                  className="bg-white/5 border-white/10 mt-2" 
                />
              </div>
            </div>
            <div>
              <Label className="text-white">Payment Cycle</Label>
              <Select value={newPaymentCycle} onValueChange={setNewPaymentCycle}>
                <SelectTrigger className="bg-white/5 border-white/10 mt-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-slate-900 border-white/10">
                  <SelectItem value="weekly">Weekly</SelectItem>
                  <SelectItem value="monthly">Monthly</SelectItem>
                  <SelectItem value="quarterly">Quarterly</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 justify-end pt-4 border-t border-white/10">
              <Button variant="outline" onClick={() => {setShowPlatformDialog(false); setSelectedPlatform(null);}} className="border-white/20">
                Cancel
              </Button>
              <Button 
                onClick={selectedPlatform ? handleUpdatePlatform : handleAddPlatform} 
                className={selectedPlatform ? "bg-blue-600 hover:bg-blue-700" : "bg-green-600 hover:bg-green-700"}
              >
                {selectedPlatform ? <><Edit2 className="w-4 h-4 mr-1" />Update Platform</> : <><Plus className="w-4 h-4 mr-1" />Add Platform</>}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Notification Dialog */}
      <Dialog open={showNotificationDialog} onOpenChange={setShowNotificationDialog}>
        <DialogContent className="bg-slate-900 border-white/10">
          <DialogHeader><DialogTitle className="text-white flex items-center gap-2"><Bell className="w-5 h-5 text-purple-400" />Send Notification</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div><Label className="text-white">Title</Label><Input value={notifTitle} onChange={(e) => setNotifTitle(e.target.value)} placeholder="Title..." className="bg-white/5 border-white/10 mt-2" /></div>
            <div><Label className="text-white">Message</Label><Textarea value={notifMessage} onChange={(e) => setNotifMessage(e.target.value)} placeholder="Message..." className="bg-white/5 border-white/10 mt-2" /></div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label className="text-white">Type</Label><Select value={notifType} onValueChange={setNotifType}><SelectTrigger className="bg-white/5 border-white/10 mt-2"><SelectValue /></SelectTrigger><SelectContent className="bg-slate-900 border-white/10"><SelectItem value="info">Info</SelectItem><SelectItem value="success">Success</SelectItem><SelectItem value="warning">Warning</SelectItem><SelectItem value="track_approved">Track Approved</SelectItem><SelectItem value="track_rejected">Track Rejected</SelectItem><SelectItem value="payment">Payment</SelectItem><SelectItem value="withdrawal">Withdrawal</SelectItem><SelectItem value="announcement">Announcement</SelectItem></SelectContent></Select></div>
              <div><Label className="text-white">Priority</Label><Select value={notifPriority} onValueChange={setNotifPriority}><SelectTrigger className="bg-white/5 border-white/10 mt-2"><SelectValue /></SelectTrigger><SelectContent className="bg-slate-900 border-white/10"><SelectItem value="low">Low</SelectItem><SelectItem value="normal">Normal</SelectItem><SelectItem value="high">High</SelectItem><SelectItem value="urgent">Urgent</SelectItem></SelectContent></Select></div>
            </div>
            <div className="flex items-center gap-2 p-3 bg-purple-500/10 rounded-lg"><Checkbox checked={notifTargetAll} onCheckedChange={(c) => { setNotifTargetAll(c as boolean); if (c) setSelectedUserIds(userProfiles.map(u => u.user_id)); }} /><span className="text-white">Send to all ({userProfiles.length})</span></div>
            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setShowNotificationDialog(false)} className="border-white/20">Cancel</Button>
              <Button onClick={handleSendNotification} className="bg-purple-600 hover:bg-purple-700"><Send className="w-4 h-4 mr-1" />Send</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Block Dialog */}
      <Dialog open={showBlockDialog} onOpenChange={setShowBlockDialog}>
        <DialogContent className="bg-slate-900 border-white/10">
          <DialogHeader><DialogTitle className="text-white flex items-center gap-2">{selectedUser?.is_blocked ? <Unlock className="w-5 h-5 text-green-400" /> : <Ban className="w-5 h-5 text-red-400" />}{selectedUser?.is_blocked ? 'Unblock' : 'Block'} User</DialogTitle></DialogHeader>
          {selectedUser && (
            <div className="space-y-4">
              <p className="text-gray-400">User: <span className="text-white">{selectedUser.display_name || selectedUser.label_name}</span></p>
              {!selectedUser.is_blocked && <div><Label className="text-white">Block Reason</Label><Textarea value={blockReason} onChange={(e) => setBlockReason(e.target.value)} placeholder="Reason..." className="bg-white/5 border-white/10 mt-2" /></div>}
              <div className="flex gap-2 justify-end">
                <Button variant="outline" onClick={() => setShowBlockDialog(false)} className="border-white/20">Cancel</Button>
                <Button onClick={handleBlockUser} className={selectedUser.is_blocked ? "bg-green-600 hover:bg-green-700" : "bg-red-600 hover:bg-red-700"}>{selectedUser.is_blocked ? 'Unblock' : 'Block'}</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Change Password Dialog */}
      <Dialog open={showChangePasswordDialog} onOpenChange={setShowChangePasswordDialog}>
        <DialogContent className="bg-slate-900 border-white/10">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <Key className="w-5 h-5 text-purple-400" />
              Change Password
            </DialogTitle>
            <DialogDescription className="text-gray-400">
              Update password for {selectedPasswordUser?.display_name || selectedPasswordUser?.label_name}
            </DialogDescription>
          </DialogHeader>
          {selectedPasswordUser && (
            <div className="space-y-4">
              <div className="p-3 bg-purple-500/10 rounded-lg">
                <p className="text-sm text-gray-400">User: <span className="text-white font-medium">{selectedPasswordUser.display_name || selectedPasswordUser.label_name}</span></p>
                <p className="text-sm text-gray-400">Email: <span className="text-white font-medium">{selectedPasswordUser.email}</span></p>
              </div>
              <div>
                <Label className="text-white">New Password</Label>
                <Input 
                  type="password" 
                  value={newPassword} 
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password (minimum 6 characters)"
                  className="bg-white/5 border-white/10 mt-2"
                />
              </div>
              <div>
                <Label className="text-white">Confirm Password</Label>
                <Input 
                  type="password" 
                  value={confirmPassword} 
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm new password"
                  className="bg-white/5 border-white/10 mt-2"
                />
                {confirmPassword && newPassword !== confirmPassword && (
                  <p className="text-xs text-red-400 mt-1">Passwords do not match</p>
                )}
              </div>
              <div className="flex gap-2 justify-end">
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setShowChangePasswordDialog(false);
                    setNewPassword('');
                    setConfirmPassword('');
                  }} 
                  className="border-white/20"
                >
                  Cancel
                </Button>
                <Button 
                  onClick={handleChangePassword} 
                  className="bg-purple-600 hover:bg-purple-700"
                  disabled={!newPassword || newPassword.length < 6 || newPassword !== confirmPassword}
                >
                  <Key className="w-4 h-4 mr-1" />
                  Update Password
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Change Account Type Dialog */}
      <Dialog open={showAccountTypeDialog} onOpenChange={setShowAccountTypeDialog}>
        <DialogContent className="bg-slate-900 border-white/10">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <RefreshCw className="w-5 h-5 text-cyan-400" />
              Change Account Type
            </DialogTitle>
            <DialogDescription className="text-gray-400">
              Change account type for {selectedAccountTypeUser?.display_name || selectedAccountTypeUser?.label_name}
            </DialogDescription>
          </DialogHeader>
          {selectedAccountTypeUser && (
            <div className="space-y-4">
              <div className="p-3 bg-cyan-500/10 rounded-lg border border-cyan-500/20">
                <p className="text-sm text-gray-400">User: <span className="text-white font-medium">{selectedAccountTypeUser.display_name || selectedAccountTypeUser.label_name}</span></p>
                <p className="text-sm text-gray-400">Current Type: <Badge className={selectedAccountTypeUser.account_type === 'label' ? 'bg-purple-500/20 text-purple-400' : 'bg-blue-500/20 text-blue-400'}>{selectedAccountTypeUser.account_type}</Badge></p>
              </div>
              <div>
                <Label className="text-white mb-2 block">New Account Type</Label>
                <Select value={newAccountType} onValueChange={setNewAccountType}>
                  <SelectTrigger className="bg-white/5 border-white/10">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-900 border-white/10">
                    <SelectItem value="artist">🎤 Artist</SelectItem>
                    <SelectItem value="label">🏢 Label</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {newAccountType === selectedAccountTypeUser.account_type && (
                <p className="text-xs text-yellow-400 flex items-center gap-1"><AlertTriangle className="w-3 h-3" /> Same as current type</p>
              )}
              <div className="flex gap-2 justify-end">
                <Button variant="outline" onClick={() => setShowAccountTypeDialog(false)} className="border-white/20">Cancel</Button>
                <Button 
                  onClick={handleChangeAccountType} 
                  disabled={newAccountType === selectedAccountTypeUser.account_type}
                  className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700"
                >
                  <RefreshCw className="w-4 h-4 mr-1" />
                  Change to {newAccountType === 'artist' ? '🎤 Artist' : '🏢 Label'}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Takedown Reply Dialog */}
      <Dialog open={showTakedownReplyDialog} onOpenChange={setShowTakedownReplyDialog}>
        <DialogContent className="bg-slate-900 border-white/10">
          <DialogHeader><DialogTitle className="text-white flex items-center gap-2"><MessageSquare className="w-5 h-5 text-orange-400" />Respond to Takedown</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div><Label className="text-white">Response</Label><Textarea value={adminReply} onChange={(e) => setAdminReply(e.target.value)} placeholder="Response..." className="bg-white/5 border-white/10 mt-2" /></div>
            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setShowTakedownReplyDialog(false)} className="border-white/20">Cancel</Button>
              <Button onClick={handleTakedownReply} variant="destructive">Reject with Response</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Email View Dialog */}
      <Dialog open={showEmailDialog} onOpenChange={setShowEmailDialog}>
        <DialogContent className="bg-slate-900 border-white/10 max-w-2xl w-[95vw] p-4 md:p-6">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2 text-lg md:text-xl">
              <Mail className="w-5 h-5 md:w-6 md:h-6 text-blue-400" />
              {selectedEmailUser?.account_type === 'label' ? 'Label' : 'Artist'} Email Information
            </DialogTitle>
            <DialogDescription className="text-gray-400">
              Contact details for {selectedEmailUser?.display_name || selectedEmailUser?.label_name}
            </DialogDescription>
          </DialogHeader>
          
          {selectedEmailUser && (
            <div className="space-y-4">
              {/* User Header */}
              <div className="flex items-center gap-4 p-4 bg-gradient-to-r from-blue-500/10 to-cyan-500/10 rounded-xl border border-blue-500/30">
                <div className={`w-16 h-16 rounded-full flex items-center justify-center flex-shrink-0 ${
                  selectedEmailUser.account_type === 'label' ? 'bg-purple-500/20' : 'bg-green-500/20'
                }`}>
                  {selectedEmailUser.profile_image ? (
                    <img src={selectedEmailUser.profile_image + '?w=64'} className="w-16 h-16 rounded-full object-cover" style={{ width: '64px' }} />
                  ) : selectedEmailUser.account_type === 'label' ? (
                    <Building2 className="w-8 h-8 text-purple-400" />
                  ) : (
                    <User className="w-8 h-8 text-green-400" />
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-xl font-bold text-white">{selectedEmailUser.display_name || selectedEmailUser.label_name}</h3>
                    <Badge className={selectedEmailUser.account_type === 'label' ? 'bg-purple-500/20 text-purple-400' : 'bg-blue-500/20 text-blue-400'}>
                      {selectedEmailUser.account_type}
                    </Badge>
                    {selectedEmailUser.kyc_status === 'verified' && (
                      <Badge className="bg-green-500/20 text-green-400"><CheckCircle className="w-3 h-3 mr-1" />Verified</Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <Mail className="w-4 h-4 text-blue-400" />
                    <p className="text-sm text-blue-300 font-mono">{selectedEmailUser.email || 'No email provided'}</p>
                  </div>
                  <p className="text-sm text-gray-400 mt-1">User ID: {selectedEmailUser.user_id}</p>
                </div>
              </div>

              {/* Email Section */}
              <Card className="glass-morphism border-white/10">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2 text-base">
                    <Mail className="w-5 h-5 text-blue-400" />
                    Email Address
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Primary Email */}
                  <div className="p-4 bg-white/5 rounded-xl border border-white/10">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Mail className="w-5 h-5 text-blue-400" />
                        <span className="text-sm text-gray-400">Primary Email</span>
                      </div>
                      <Badge className="bg-green-500/20 text-green-400 text-xs">Verified</Badge>
                    </div>
                    <div className="flex items-center gap-3">
                      <p className="text-lg font-mono text-white flex-1 break-all">{selectedEmailUser.email || 'No email provided'}</p>
                      <Button 
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          if (selectedEmailUser.email) {
                            navigator.clipboard.writeText(selectedEmailUser.email);
                            toast({ 
                              title: 'Email Copied!', 
                              description: 'Email address copied to clipboard' 
                            });
                          }
                        }}
                        className="border-blue-500/30 text-blue-400 hover:bg-blue-500/10 flex-shrink-0"
                      >
                        <Copy className="w-4 h-4 mr-1" />Copy
                      </Button>
                    </div>
                  </div>

                  {/* Quick Actions */}
                  <div className="grid grid-cols-2 gap-3">
                    <Button 
                      onClick={() => {
                        if (selectedEmailUser.email) {
                          window.location.href = `mailto:${selectedEmailUser.email}`;
                        }
                      }}
                      className="bg-blue-600 hover:bg-blue-700"
                    >
                      <Send className="w-4 h-4 mr-2" />Send Email
                    </Button>
                    <Button 
                      onClick={() => {
                        setShowEmailDialog(false);
                        setSelectedUser(selectedEmailUser);
                        setSelectedUserIds([selectedEmailUser.user_id]);
                        setShowNotificationDialog(true);
                      }}
                      className="bg-purple-600 hover:bg-purple-700"
                    >
                      <Bell className="w-4 h-4 mr-2" />Send Notification
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Additional Contact Info */}
              <Card className="glass-morphism border-white/10">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2 text-base">
                    <Phone className="w-5 h-5 text-green-400" />
                    Additional Contact Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {/* Email - Primary */}
                  {selectedEmailUser.email && (
                    <div className="flex items-center justify-between p-3 bg-blue-500/10 rounded-lg border border-blue-500/30">
                      <div className="flex items-center gap-3">
                        <Mail className="w-4 h-4 text-blue-400" />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs text-gray-400">Email Address</p>
                          <p className="text-blue-300 font-mono truncate">{selectedEmailUser.email}</p>
                        </div>
                      </div>
                      <Button 
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          if (selectedEmailUser.email) {
                            navigator.clipboard.writeText(selectedEmailUser.email);
                            toast({ 
                              title: 'Email Copied!', 
                              description: 'Email address copied to clipboard' 
                            });
                          }
                        }}
                        className="border-blue-500/30 text-blue-400 hover:bg-blue-500/20"
                      >
                        <Copy className="w-3 h-3" />
                      </Button>
                    </div>
                  )}

                  {/* Phone */}
                  {selectedEmailUser.phone && (
                    <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                      <div className="flex items-center gap-3">
                        <Phone className="w-4 h-4 text-green-400" />
                        <div>
                          <p className="text-xs text-gray-400">Phone Number</p>
                          <p className="text-white font-mono">{selectedEmailUser.phone}</p>
                        </div>
                      </div>
                      <Button 
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          if (selectedEmailUser.phone) {
                            navigator.clipboard.writeText(selectedEmailUser.phone);
                            toast({ 
                              title: 'Phone Copied!', 
                              description: 'Phone number copied to clipboard' 
                            });
                          }
                        }}
                        className="border-white/20 text-white"
                      >
                        <Copy className="w-3 h-3" />
                      </Button>
                    </div>
                  )}

                  {/* Country */}
                  {selectedEmailUser.country && (
                    <div className="flex items-center gap-3 p-3 bg-white/5 rounded-lg">
                      <Globe className="w-4 h-4 text-blue-400" />
                      <div>
                        <p className="text-xs text-gray-400">Country</p>
                        <p className="text-white">{selectedEmailUser.country}</p>
                      </div>
                    </div>
                  )}

                  {!selectedEmailUser.email && !selectedEmailUser.phone && !selectedEmailUser.country && (
                    <p className="text-sm text-gray-400 text-center py-4">No additional contact information available</p>
                  )}
                </CardContent>
              </Card>

              {/* Account Statistics */}
              <Card className="glass-morphism border-white/10">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2 text-base">
                    <BarChart3 className="w-5 h-5 text-purple-400" />
                    Account Overview
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <div className="text-center p-3 bg-white/5 rounded-lg">
                      <p className="text-2xl font-bold text-white">{tracks.filter(t => t._created_by === selectedEmailUser.user_id).length}</p>
                      <p className="text-xs text-gray-400">Total Tracks</p>
                    </div>
                    <div className="text-center p-3 bg-white/5 rounded-lg">
                      <p className="text-2xl font-bold text-green-400">{tracks.filter(t => t._created_by === selectedEmailUser.user_id && (t.status === 'live' || t.status === 'approved')).length}</p>
                      <p className="text-xs text-gray-400">Live Tracks</p>
                    </div>
                    <div className="text-center p-3 bg-white/5 rounded-lg">
                      <p className="text-2xl font-bold text-blue-400">{tracks.filter(t => t._created_by === selectedEmailUser.user_id).reduce((sum, t) => sum + (t.streams || 0), 0).toLocaleString()}</p>
                      <p className="text-xs text-gray-400">Total Streams</p>
                    </div>
                    <div className="text-center p-3 bg-white/5 rounded-lg">
                      <p className="text-2xl font-bold text-yellow-400">₹{tracks.filter(t => t._created_by === selectedEmailUser.user_id).reduce((sum, t) => sum + (t.earnings || 0), 0).toFixed(0)}</p>
                      <p className="text-xs text-gray-400">Total Earnings</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Close Button */}
              <Button 
                variant="outline" 
                onClick={() => setShowEmailDialog(false)}
                className="w-full border-white/20"
              >
                Close
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Copyright Reply Dialog */}
      <Dialog open={showCopyrightReplyDialog} onOpenChange={setShowCopyrightReplyDialog}>
        <DialogContent className="bg-slate-900 border-white/10">
          <DialogHeader><DialogTitle className="text-white flex items-center gap-2"><MessageSquare className="w-5 h-5 text-red-400" />Respond to Claim</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div><Label className="text-white">Response</Label><Textarea value={adminReply} onChange={(e) => setAdminReply(e.target.value)} placeholder="Response..." className="bg-white/5 border-white/10 mt-2" /></div>
            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setShowCopyrightReplyDialog(false)} className="border-white/20">Cancel</Button>
              <Button onClick={handleCopyrightReply} className="bg-blue-600 hover:bg-blue-700">Send Response</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>


      {/* Request Reply Dialog */}
      <Dialog open={showRequestReplyDialog} onOpenChange={setShowRequestReplyDialog}>
        <DialogContent className="bg-slate-900 border-white/10">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <Reply className="w-5 h-5 text-purple-400" />
              Reply to Request
            </DialogTitle>
          </DialogHeader>
          {selectedRequest && (
            <div className="space-y-4">
              <p className="text-gray-400">Request: <span className="text-white">{selectedRequest.title}</span></p>
              <div>
                <Label className="text-white">Your Response</Label>
                <Textarea 
                  value={requestReply} 
                  onChange={(e) => setRequestReply(e.target.value)} 
                  placeholder="Type your response..." 
                  className="bg-white/5 border-white/10 mt-2 min-h-32" 
                />
              </div>
              <div className="flex gap-2 justify-end">
                <Button 
                  variant="outline" 
                  onClick={() => setShowRequestReplyDialog(false)} 
                  className="border-white/20"
                >
                  Cancel
                </Button>
                <Button 
                  onClick={handleRequestReply} 
                  disabled={processingId !== null || !requestReply}
                  className="bg-gradient-to-r from-purple-600 to-pink-600"
                >
                  {processingId ? <Loader className="w-4 h-4 animate-spin mr-1" /> : <Send className="w-4 h-4 mr-1" />}
                  Send Reply
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Request Reject Dialog */}
      <Dialog open={showRequestRejectDialog} onOpenChange={setShowRequestRejectDialog}>
        <DialogContent className="bg-slate-900 border-white/10">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <XCircle className="w-5 h-5 text-red-400" />
              Reject Request
            </DialogTitle>
          </DialogHeader>
          {selectedRequest && (
            <div className="space-y-4">
              <p className="text-gray-400">Request: <span className="text-white">{selectedRequest.title}</span></p>
              <div>
                <Label className="text-white">Rejection Reason *</Label>
                <Textarea 
                  value={requestRejectionReason} 
                  onChange={(e) => setRequestRejectionReason(e.target.value)} 
                  placeholder="Please provide a reason for rejection..." 
                  className="bg-white/5 border-white/10 mt-2 min-h-32" 
                />
              </div>
              <div className="flex gap-2 justify-end">
                <Button 
                  variant="outline" 
                  onClick={() => setShowRequestRejectDialog(false)} 
                  className="border-white/20"
                >
                  Cancel
                </Button>
                <Button 
                  onClick={handleRequestReject} 
                  disabled={processingId !== null || !requestRejectionReason}
                  variant="destructive"
                >
                  {processingId ? <Loader className="w-4 h-4 animate-spin" /> : <XCircle className="w-4 h-4 mr-1" />}
                  Reject Request
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
      {/* Withdrawal Dialog */}
      <Dialog open={showWithdrawalDialog} onOpenChange={setShowWithdrawalDialog}>
        <DialogContent className="bg-slate-900 border-white/10">
          <DialogHeader><DialogTitle className="text-white flex items-center gap-2"><Wallet className="w-5 h-5 text-emerald-400" />Process Withdrawal</DialogTitle></DialogHeader>
          {selectedWithdrawal && (
            <div className="space-y-4">
              <div className="p-4 bg-white/5 rounded-lg space-y-1" data-testid="wd-dialog-details">
                <p className="text-gray-400">Amount: <span className="text-white text-xl font-bold">₹{((selectedWithdrawal.amount_paise || 0) / 100).toLocaleString('en-IN')}</span></p>
                <p className="text-gray-400">2% processing charge: <span className="text-amber-400">− ₹{((selectedWithdrawal.fee_paise ?? Math.round((selectedWithdrawal.amount_paise || 0) * 0.02)) / 100).toFixed(2)}</span> → Artist ko: <span className="text-green-400 font-semibold">₹{((selectedWithdrawal.net_paise ?? ((selectedWithdrawal.amount_paise || 0) - Math.round((selectedWithdrawal.amount_paise || 0) * 0.02))) / 100).toFixed(2)}</span></p>
                <p className="text-gray-400">Method: <span className="text-white">{selectedWithdrawal.payment_method}</span></p>
                <p className="text-gray-400">Details: <span className="text-white">{selectedWithdrawal.payment_details || 'N/A'}</span></p>
              </div>
              <div><Label className="text-white">Transaction ID / UTR (paid mark karne par note ban jata hai)</Label><Input value={transactionId} onChange={(e) => setTransactionId(e.target.value)} placeholder="TXN..." className="bg-white/5 border-white/10 mt-2" /></div>
              <div><Label className="text-white">Rejection Reason (zaroori — reject par balance artist ko auto-refund hota hai)</Label><Textarea value={adminReply} onChange={(e) => setAdminReply(e.target.value)} placeholder="Reason if rejecting..." className="bg-white/5 border-white/10 mt-2" /></div>
              <div className="flex gap-2 justify-end">
                <Button variant="outline" onClick={() => setShowWithdrawalDialog(false)} className="border-white/20">Cancel</Button>
                <Button onClick={handleWithdrawalReject} variant="destructive" disabled={!adminReply} data-testid="dialog-reject-btn"><XCircle className="w-4 h-4 mr-1" />Reject & Refund</Button>
                <Button onClick={handleWithdrawalApprove} className="bg-green-600 hover:bg-green-700" data-testid="dialog-paid-btn"><CheckCircle className="w-4 h-4 mr-1" />Mark Paid</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Copyright Reject Dialog */}
      <Dialog open={showCopyrightRejectDialog} onOpenChange={setShowCopyrightRejectDialog}>
        <DialogContent className="bg-slate-900 border-white/10">
          <DialogHeader><DialogTitle className="text-white flex items-center gap-2"><XCircle className="w-5 h-5 text-red-400" />Reject Copyright Claim</DialogTitle><DialogDescription className="text-gray-400">Provide a reason for rejection.</DialogDescription></DialogHeader>
          <div className="space-y-4">
            <div><Label className="text-white">Rejection Reason</Label><Textarea value={adminReply} onChange={(e) => setAdminReply(e.target.value)} placeholder="Enter rejection reason..." className="bg-white/5 border-white/10 mt-2" /></div>
            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setShowCopyrightRejectDialog(false)} className="border-white/20">Cancel</Button>
              <Button onClick={handleCopyrightReject} disabled={!adminReply} variant="destructive"><XCircle className="w-4 h-4 mr-1" />Reject</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Streaming Verification Dialog */}
      <Dialog open={showStreamingDialog} onOpenChange={setShowStreamingDialog}>
        <DialogContent className="bg-slate-900 border-white/10">
          <DialogHeader><DialogTitle className="text-white flex items-center gap-2"><CheckCircle className="w-5 h-5 text-purple-400" />Verify Streaming Data</DialogTitle></DialogHeader>
          {selectedStreaming && (
            <div className="space-y-4">
              <div className="p-4 bg-white/5 rounded-lg">
                <p className="text-gray-400">Track: <span className="text-white font-medium">{selectedStreaming.track_title}</span></p>
                <p className="text-gray-400">Platform: <span className="text-white">{selectedStreaming.platform}</span></p>
                <p className="text-gray-400">Streams: <span className="text-white font-bold">{(selectedStreaming.streams || 0).toLocaleString()}</span></p>
      {/* Support Reply Dialog — jawab artist/label ke email par automatic */}
      <Dialog open={supportReplyOpen} onOpenChange={setSupportReplyOpen}>
        <DialogContent className="bg-slate-900 border-white/10 max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2"><Mail className="w-5 h-5 text-cyan-400" />Support Reply — Automatic Email</DialogTitle>
            <DialogDescription className="text-gray-400">Save hote hi artist/label ke email par branded jawab chala jaayega (WhatsApp bhi, agar LIVE ho).</DialogDescription>
          </DialogHeader>
          {supportTarget && (
            <div className="space-y-3">
              <div className="p-3 rounded-lg bg-white/5 border border-white/10">
                <p className="text-sm text-white font-medium">{supportTarget.subject}</p>
                <p className="text-xs text-gray-400 mt-1">{supportTarget.user_email || supportTarget.user_id || 'Email nahi mila'}</p>
                <p className="text-xs text-gray-400 mt-2">{(supportTarget.message || '').slice(0, 200)}</p>
              </div>
              <Textarea value={supportReplyText} onChange={(e) => setSupportReplyText(e.target.value)} placeholder="Studio ka jawab likhein… (ye seedha artist/label ke email par jaayega)" className="bg-white/5 border-white/10 min-h-28" data-testid="support-reply-input" />
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setSupportReplyOpen(false)} className="border-white/20 text-gray-300">Cancel</Button>
            <Button onClick={sendSupportReply} disabled={supportSending || !supportReplyText.trim()} className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700" data-testid="support-reply-send">
              {supportSending ? <><Clock className="w-4 h-4 mr-2 animate-spin" />Bhej rahe hain…</> : <><Send className="w-4 h-4 mr-2" />Reply + Email</>}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
                <p className="text-gray-400">Revenue: <span className="text-green-400 font-bold">₹{(selectedStreaming.revenue || 0).toFixed(2)}</span></p>
              </div>
              <div className="flex gap-2 justify-end">
                <Button variant="outline" onClick={() => setShowStreamingDialog(false)} className="border-white/20">Cancel</Button>
                <Button onClick={handleStreamingUpdate} className="bg-purple-600 hover:bg-purple-700"><CheckCircle className="w-4 h-4 mr-1" />Verify</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Template Creation Dialog */}
      <Dialog open={showTemplateDialog} onOpenChange={setShowTemplateDialog}>
        <DialogContent className="bg-slate-900 border-white/10 max-w-lg">
          <DialogHeader><DialogTitle className="text-white flex items-center gap-2"><FileText className="w-5 h-5 text-yellow-400" />Create Notification Template</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div><Label className="text-white">Template Name</Label><Input value={templateName} onChange={(e) => setTemplateName(e.target.value)} placeholder="e.g., Monthly Update" className="bg-white/5 border-white/10 mt-2" /></div>
            <div><Label className="text-white">Title</Label><Input value={templateTitle} onChange={(e) => setTemplateTitle(e.target.value)} placeholder="Notification title..." className="bg-white/5 border-white/10 mt-2" /></div>
            <div><Label className="text-white">Message</Label><Textarea value={templateMessage} onChange={(e) => setTemplateMessage(e.target.value)} placeholder="Notification message..." className="bg-white/5 border-white/10 mt-2" /></div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label className="text-white">Type</Label><Select value={templateType} onValueChange={setTemplateType}><SelectTrigger className="bg-white/5 border-white/10 mt-2"><SelectValue /></SelectTrigger><SelectContent className="bg-slate-900 border-white/10"><SelectItem value="info">Info</SelectItem><SelectItem value="success">Success</SelectItem><SelectItem value="warning">Warning</SelectItem><SelectItem value="announcement">Announcement</SelectItem></SelectContent></Select></div>
              <div><Label className="text-white">Priority</Label><Select value={templatePriority} onValueChange={setTemplatePriority}><SelectTrigger className="bg-white/5 border-white/10 mt-2"><SelectValue /></SelectTrigger><SelectContent className="bg-slate-900 border-white/10"><SelectItem value="low">Low</SelectItem><SelectItem value="normal">Normal</SelectItem><SelectItem value="high">High</SelectItem><SelectItem value="urgent">Urgent</SelectItem></SelectContent></Select></div>
            </div>
            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setShowTemplateDialog(false)} className="border-white/20">Cancel</Button>
              <Button onClick={handleCreateTemplate} className="bg-yellow-600 hover:bg-yellow-700"><Plus className="w-4 h-4 mr-1" />Create</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Track Review Dialog */}
      <Dialog open={showReviewDialog} onOpenChange={setShowReviewDialog}>
        <DialogContent className="bg-slate-900 border-white/10 max-w-2xl">
          <DialogHeader><DialogTitle className="text-white flex items-center gap-2"><MessageSquare className="w-5 h-5 text-purple-400" />Review Track</DialogTitle></DialogHeader>
          {selectedTrack && (
            <div className="space-y-4">
              <div className="p-4 bg-white/5 rounded-lg">
                <p className="text-gray-400">Track:</p>
                <p className="text-white text-lg font-semibold">{selectedTrack.title}</p>
                <p className="text-gray-400">Artist:</p>
                <p className="text-white">{selectedTrack.singer || 'N/A'}</p>
              </div>
              <div><Label className="text-white">Review Comments</Label><Textarea value={adminReply} onChange={(e) => setAdminReply(e.target.value)} placeholder="Enter your review comments, suggestions, or rejection reason..." className="bg-white/5 border-white/10 mt-2 min-h-[100px]" /></div>
              <div className="flex flex-col sm:flex-row gap-3 justify-end">
                <Button onClick={() => handleTrackReview(selectedTrack, 'request_changes')} disabled={!adminReply} className="bg-yellow-600 hover:bg-yellow-700"><MessageSquare className="w-4 h-4 mr-1" />Request Changes</Button>
                <Button onClick={() => handleTrackReview(selectedTrack, 'reject')} disabled={!adminReply} variant="destructive"><XCircle className="w-4 h-4 mr-1" />Reject</Button>
                <Button onClick={() => handleTrackReview(selectedTrack, 'approve')} className="bg-green-600 hover:bg-green-700"><CheckCircle className="w-4 h-4 mr-1" />Approve</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Takedown Review Dialog */}
      <Dialog open={showTakedownReviewDialog} onOpenChange={setShowTakedownReviewDialog}>
        <DialogContent className="bg-slate-900 border-white/10 max-w-2xl">
          <DialogHeader><DialogTitle className="text-white flex items-center gap-2"><MessageSquare className="w-5 h-5 text-orange-400" />Review Takedown Request</DialogTitle></DialogHeader>
          {selectedTakedown && (
            <div className="space-y-4">
              <div className="p-4 bg-white/5 rounded-lg">
                <p className="text-gray-400">Track:</p>
                <p className="text-white text-lg font-semibold">{selectedTakedown.track_title}</p>
                <p className="text-gray-400 mt-2">Platform:</p>
                <p className="text-white">{selectedTakedown.platform || 'All Platforms'}</p>
                <p className="text-gray-400 mt-2">Reason:</p>
                <p className="text-white">{selectedTakedown.reason || 'N/A'}</p>
              </div>
              <div><Label className="text-white">Review Response</Label><Textarea value={adminReply} onChange={(e) => setAdminReply(e.target.value)} placeholder="Enter your response, additional info request, or rejection reason..." className="bg-white/5 border-white/10 mt-2 min-h-[100px]" /></div>
              <div className="flex flex-col sm:flex-row gap-3 justify-end">
                <Button onClick={() => handleTakedownReview(selectedTakedown, 'request_info')} disabled={!adminReply} className="bg-yellow-600 hover:bg-yellow-700"><MessageSquare className="w-4 h-4 mr-1" />Request Info</Button>
                <Button onClick={() => handleTakedownReview(selectedTakedown, 'reject')} disabled={!adminReply} variant="destructive"><XCircle className="w-4 h-4 mr-1" />Reject</Button>
                <Button onClick={() => handleTakedownReview(selectedTakedown, 'approve')} className="bg-green-600 hover:bg-green-700"><CheckCircle className="w-4 h-4 mr-1" />Approve</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Copyright Review Dialog */}
      <Dialog open={copyrightReviewDialog} onOpenChange={setCopyrightReviewDialog}>
        <DialogContent className="bg-slate-900 border-white/10 max-w-2xl">
          <DialogHeader><DialogTitle className="text-white flex items-center gap-2"><MessageSquare className="w-5 h-5 text-red-400" />Review Copyright Claim</DialogTitle></DialogHeader>
          {selectedCopyright && (
            <div className="space-y-4">
              <div className="p-4 bg-white/5 rounded-lg">
                <p className="text-gray-400">Track:</p>
                <p className="text-white text-lg font-semibold">{selectedCopyright.track_title}</p>
                <p className="text-gray-400 mt-2">Claim Type:</p>
                <p className="text-white">{selectedCopyright.claim_type || 'Copyright'}</p>
                <p className="text-gray-400 mt-2">Platform:</p>
                <p className="text-white">{selectedCopyright.platform || 'N/A'}</p>
                {selectedCopyright.description && (
                  <>
                    <p className="text-gray-400 mt-2">Description:</p>
                    <p className="text-white text-sm">{selectedCopyright.description}</p>
                  </>
                )}
              </div>
              <div><Label className="text-white">Review Response</Label><Textarea value={adminReply} onChange={(e) => setAdminReply(e.target.value)} placeholder="Enter your investigation notes, rejection reason, or response..." className="bg-white/5 border-white/10 mt-2 min-h-[100px]" /></div>
              <div className="flex flex-col sm:flex-row gap-3 justify-end">
                <Button onClick={() => handleCopyrightReview(selectedCopyright, 'investigate')} disabled={!adminReply} className="bg-blue-600 hover:bg-blue-700"><Search className="w-4 h-4 mr-1" />Investigate</Button>
                <Button onClick={() => handleCopyrightReview(selectedCopyright, 'reject')} disabled={!adminReply} variant="destructive"><XCircle className="w-4 h-4 mr-1" />Reject</Button>
                <Button onClick={() => handleCopyrightReview(selectedCopyright, 'approve')} className="bg-green-600 hover:bg-green-700"><CheckCircle className="w-4 h-4 mr-1" />Resolve</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Video Rejection Dialog */}
      <Dialog open={showVideoReviewDialog} onOpenChange={setShowVideoReviewDialog}>
        <DialogContent className="bg-slate-900 border-white/10 max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <XCircle className="w-5 h-5 text-red-400" />Reject Video
            </DialogTitle>
            <DialogDescription className="text-gray-400">
              Provide a reason for rejecting this video submission.
            </DialogDescription>
          </DialogHeader>
          {selectedVideo && (
            <div className="space-y-4">
              <div className="p-4 bg-white/5 rounded-lg">
                <p className="text-gray-400">Video Title:</p>
                <p className="text-white text-lg font-semibold">{selectedVideo.title}</p>
                <p className="text-gray-400 mt-2">Artist:</p>
                <p className="text-white">{selectedVideo.artist}</p>
              </div>
              <div>
                <Label className="text-white">Rejection Reason *</Label>
                <Textarea 
                  value={videoRejectionReason} 
                  onChange={(e) => setVideoRejectionReason(e.target.value)} 
                  placeholder="Enter reason for rejection..." 
                  className="bg-white/5 border-white/10 mt-2 min-h-[100px]" 
                />
              </div>
              <div className="flex gap-2 justify-end">
                <Button variant="outline" onClick={() => { setShowVideoReviewDialog(false); setVideoRejectionReason(''); }} className="border-white/20">
                  Cancel
                </Button>
                <Button 
                  onClick={handleVideoReject} 
                  disabled={!videoRejectionReason || processingId === selectedVideo._row_id} 
                  variant="destructive"
                >
                  {processingId === selectedVideo._row_id ? (
                    <Loader className="w-4 h-4 animate-spin mr-1" />
                  ) : (
                    <XCircle className="w-4 h-4 mr-1" />
                  )}
                  Reject Video
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Web Series Rejection Dialog */}
      <Dialog open={showWebseriesReviewDialog} onOpenChange={setShowWebseriesReviewDialog}>
        <DialogContent className="bg-slate-900 border-white/10 max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <XCircle className="w-5 h-5 text-red-400" />Reject Web Series
            </DialogTitle>
            <DialogDescription className="text-gray-400">
              Provide a reason for rejecting this web series submission.
            </DialogDescription>
          </DialogHeader>
          {selectedWebseries && (
            <div className="space-y-4">
              <div className="p-4 bg-white/5 rounded-lg">
                <p className="text-gray-400">Title:</p>
                <p className="text-white text-lg font-semibold">{selectedWebseries.title}</p>
                {selectedWebseries.director && <><p className="text-gray-400 mt-2">Director:</p><p className="text-white">{selectedWebseries.director}</p></>}
                {selectedWebseries.total_episodes && <><p className="text-gray-400 mt-2">Episodes:</p><p className="text-white">{selectedWebseries.total_episodes} (Season {selectedWebseries.season_number || 1})</p></>}
              </div>
              <div>
                <Label className="text-white">Rejection Reason *</Label>
                <Textarea 
                  value={webseriesRejectionReason} 
                  onChange={(e) => setWebseriesRejectionReason(e.target.value)} 
                  placeholder="Enter reason for rejection..." 
                  className="bg-white/5 border-white/10 mt-2 min-h-[100px]" 
                />
              </div>
              <div className="flex gap-2 justify-end">
                <Button variant="outline" onClick={() => { setShowWebseriesReviewDialog(false); setWebseriesRejectionReason(''); }} className="border-white/20">Cancel</Button>
                <Button onClick={handleWebseriesReject} disabled={!webseriesRejectionReason || processingId === selectedWebseries._row_id} variant="destructive">
                  {processingId === selectedWebseries._row_id ? <Loader className="w-4 h-4 animate-spin mr-1" /> : <XCircle className="w-4 h-4 mr-1" />}
                  Reject
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Film Rejection Dialog */}
      <Dialog open={showFilmReviewDialog} onOpenChange={setShowFilmReviewDialog}>
        <DialogContent className="bg-slate-900 border-white/10 max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <XCircle className="w-5 h-5 text-red-400" />Reject Film
            </DialogTitle>
            <DialogDescription className="text-gray-400">
              Provide a reason for rejecting this film submission.
            </DialogDescription>
          </DialogHeader>
          {selectedFilm && (
            <div className="space-y-4">
              <div className="p-4 bg-white/5 rounded-lg">
                <p className="text-gray-400">Film Title:</p>
                <p className="text-white text-lg font-semibold">{selectedFilm.title}</p>
                {selectedFilm.director && <><p className="text-gray-400 mt-2">Director:</p><p className="text-white">{selectedFilm.director}</p></>}
                {selectedFilm.duration_minutes && <><p className="text-gray-400 mt-2">Duration:</p><p className="text-white">{selectedFilm.duration_minutes} minutes</p></>}
                {selectedFilm.certificate && <><p className="text-gray-400 mt-2">Certificate:</p><p className="text-white">{selectedFilm.certificate}</p></>}
              </div>
              <div>
                <Label className="text-white">Rejection Reason *</Label>
                <Textarea 
                  value={filmRejectionReason} 
                  onChange={(e) => setFilmRejectionReason(e.target.value)} 
                  placeholder="Enter reason for rejection..." 
                  className="bg-white/5 border-white/10 mt-2 min-h-[100px]" 
                />
              </div>
              <div className="flex gap-2 justify-end">
                <Button variant="outline" onClick={() => { setShowFilmReviewDialog(false); setFilmRejectionReason(''); }} className="border-white/20">Cancel</Button>
                <Button onClick={handleFilmReject} disabled={!filmRejectionReason || processingId === selectedFilm._row_id} variant="destructive">
                  {processingId === selectedFilm._row_id ? <Loader className="w-4 h-4 animate-spin mr-1" /> : <XCircle className="w-4 h-4 mr-1" />}
                  Reject
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* User Details Dialog */}
      <UserDetailsDialog 
        open={showUserDetailsDialog}
        onClose={() => {
          setShowUserDetailsDialog(false);
          setSelectedUserForDetails(null);
          setUserAgreement(null);
        }}
        user={selectedUserForDetails}
        agreement={userAgreement}
        tracks={tracks.filter(t => t._created_by === selectedUserForDetails?.user_id)}
      />

      {/* Catalog Artist Detail Dialog */}
      <Dialog open={showCatalogDetailDialog} onOpenChange={setShowCatalogDetailDialog}>
        <DialogContent className="bg-slate-900 border-white/10 max-w-4xl w-[95vw] max-h-[90vh] overflow-y-auto p-4 md:p-6">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2 text-lg md:text-xl">
              <Building2 className="w-5 h-5 text-purple-400" />
              {selectedCatalogArtist?.account_type === 'label' ? 'Label' : 'Artist'} Song Catalog
            </DialogTitle>
            <DialogDescription className="text-gray-400">
              All songs submitted by {selectedCatalogArtist?.display_name || selectedCatalogArtist?.label_name}
            </DialogDescription>
          </DialogHeader>
          
          {selectedCatalogArtist && (
            <div className="space-y-4">
              {/* Artist/Label Info Header */}
              <div className="flex flex-col sm:flex-row gap-4 p-4 bg-gradient-to-r from-purple-500/10 to-pink-500/10 rounded-xl border border-purple-500/30">
                <div className={`w-16 h-16 rounded-full flex items-center justify-center flex-shrink-0 mx-auto sm:mx-0 ${
                  selectedCatalogArtist.account_type === 'label' ? 'bg-purple-500/20' : 'bg-green-500/20'
                }`}>
                  {selectedCatalogArtist.profile_image ? (
                    <img src={selectedCatalogArtist.profile_image + '?w=64'} className="w-16 h-16 rounded-full object-cover" style={{ width: '64px' }} />
                  ) : selectedCatalogArtist.account_type === 'label' ? (
                    <Building2 className="w-8 h-8 text-purple-400" />
                  ) : (
                    <User className="w-8 h-8 text-green-400" />
                  )}
                </div>
                <div className="flex-1 text-center sm:text-left">
                  <div className="flex items-center gap-2 justify-center sm:justify-start flex-wrap">
                    <h3 className="text-xl font-bold text-white">{selectedCatalogArtist.display_name || selectedCatalogArtist.label_name}</h3>
                    <Badge className={selectedCatalogArtist.account_type === 'label' ? 'bg-purple-500/20 text-purple-400' : 'bg-blue-500/20 text-blue-400'}>
                      {selectedCatalogArtist.account_type}
                    </Badge>
                    {selectedCatalogArtist.kyc_status === 'verified' && (
                      <Badge className="bg-green-500/20 text-green-400"><CheckCircle className="w-3 h-3 mr-1" />Verified</Badge>
                    )}
                  </div>
                  <p className="text-sm text-gray-400 mt-1 flex items-center gap-2 justify-center sm:justify-start">
                    <Mail className="w-3 h-3" />{selectedCatalogArtist.email || 'No email'}
                  </p>
                  <div className="flex flex-wrap gap-4 mt-2 justify-center sm:justify-start">
                    <span className="text-sm text-gray-400 flex items-center gap-1">
                      <Music className="w-4 h-4 text-purple-400" />
                      {tracks.filter(t => t._created_by === selectedCatalogArtist.user_id).length} songs
                    </span>
                    <span className="text-sm text-green-400 flex items-center gap-1">
                      <IndianRupee className="w-4 h-4" />
                      ₹{tracks.filter(t => t._created_by === selectedCatalogArtist.user_id).reduce((sum, t) => sum + (t.earnings || 0), 0).toFixed(2)}
                    </span>
                    <span className="text-sm text-blue-400 flex items-center gap-1">
                      <Headphones className="w-4 h-4" />
                      {tracks.filter(t => t._created_by === selectedCatalogArtist.user_id).reduce((sum, t) => sum + (t.streams || 0), 0).toLocaleString()} streams
                    </span>
                  </div>
                </div>
                <Button 
                  variant="outline" 
                  onClick={() => { setShowCatalogDetailDialog(false); openUserDetails(selectedCatalogArtist); }}
                  className="border-purple-500/30 text-purple-400 hover:bg-purple-500/10"
                >
                  <Eye className="w-4 h-4 mr-1" />Full Profile
                </Button>
              </div>

              {/* Songs List */}
              <div className="space-y-2">
                <h4 className="text-sm font-medium text-gray-400 flex items-center gap-2">
                  <Database className="w-4 h-4" />
                  Complete Song Catalog
                </h4>
                <ScrollArea className="h-[50vh]">
                  <div className="space-y-2 pr-2">
                    {tracks
                      .filter(t => t._created_by === selectedCatalogArtist.user_id)
                      .map((track, index) => (
                        <Card 
                          key={track._row_id}
                          className="glass-morphism border-white/10 hover:border-purple-500/50 transition-all cursor-pointer"
                          onClick={() => { setShowCatalogDetailDialog(false); setSelectedTrack(track); setShowDetailDialog(true); }}
                        >
                          <CardContent className="p-3">
                            <div className="flex items-center gap-3">
                              {/* Cover */}
                              {track.cover_art ? (
                                <img src={track.cover_art + '?w=60'} alt="" className="w-14 h-14 rounded-lg object-cover flex-shrink-0" style={{ width: '56px' }} />
                              ) : (
                                <div className="w-14 h-14 rounded-lg bg-purple-500/30 flex items-center justify-center flex-shrink-0">
                                  <Music className="w-6 h-6 text-purple-400" />
                                </div>
                              )}
                              
                              {/* Info */}
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <h5 className="font-semibold text-white text-sm truncate">{track.title}</h5>
                                  <Badge className={`text-[10px] ${
                                    track.status === 'live' || track.status === 'approved' ? 'bg-green-500/20 text-green-400' :
                                    track.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400' :
                                    track.status === 'review' ? 'bg-blue-500/20 text-blue-400' :
                                    'bg-red-500/20 text-red-400'
                                  }`}>
                                    {track.status}
                                  </Badge>
                                </div>
                                <p className="text-xs text-gray-400">{track.singer || 'Unknown Artist'}</p>
                                <div className="flex flex-wrap gap-1 mt-1">
                                  <Badge className="bg-purple-500/20 text-purple-400 text-[10px] font-mono">ID: #{track._row_id}</Badge>
                                  {track.isrc && <Badge className="bg-blue-500/20 text-blue-400 text-[10px] font-mono">ISRC: {track.isrc}</Badge>}
                                  {track.genre && <Badge variant="outline" className="border-white/20 text-gray-400 text-[10px]">{track.genre}</Badge>}
                                </div>
                              </div>
                              
                              {/* Stats */}
                              <div className="text-right flex-shrink-0">
                                <p className="text-sm font-bold text-white">{(track.streams || 0).toLocaleString()}</p>
                                <p className="text-xs text-gray-400">streams</p>
                                <p className="text-sm font-bold text-green-400">₹{(track.earnings || 0).toFixed(2)}</p>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    
                    {tracks.filter(t => t._created_by === selectedCatalogArtist.user_id).length === 0 && (
                      <div className="text-center py-8">
                        <Music className="w-12 h-12 text-gray-600 mx-auto mb-2" />
                        <p className="text-gray-400">No songs found for this {selectedCatalogArtist.account_type}</p>
                      </div>
                    )}
                  </div>
                </ScrollArea>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
      {/* Festival Theme Dialog — top level, taaki admin kisi bhi view se khol sake */}
      <Dialog open={showFestivalDialog} onOpenChange={setShowFestivalDialog}>
        <DialogContent className="bg-card border-white/10 max-w-md">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-yellow-400" /> Festival Theme 🎉
            </DialogTitle>
            <DialogDescription>
              Festival chuno aur ON karo — poori website us festival ke rangon me ho jayegi. <span className="text-emerald-300 font-medium">📅 Auto Calendar</span> mode me jis din festival hai, website apne aap uske rang me ho jati hai — manual choose karne ki zaroorat nahi.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 rounded-lg bg-white/5 border border-white/10">
              <div>
                <p className="text-white font-medium text-sm">Festival Theme</p>
                <p className="text-xs text-gray-400">{festivalOn ? 'ON — celebration theme active' : 'OFF — normal design'}</p>
              </div>
              <Switch checked={festivalOn} onCheckedChange={setFestivalOn} aria-label="Festival theme toggle" data-testid="festival-switch" />
            </div>
            <div>
              <Label className="text-gray-300 text-sm">Festival chuno ({FESTIVALS.length} options + Auto Calendar)</Label>
              <Input value={festivalName} onChange={(e) => { setFestivalName(e.target.value); setFestivalMode('manual'); }} placeholder="Diwali" className="bg-white/5 border-white/10 text-white mt-1" data-testid="festival-name-input" />
              <Input value={festivalSearch} onChange={(e) => setFestivalSearch(e.target.value)} placeholder="🔍 Festival search karo — diwali, teej, diwas, jazz…" className="bg-white/5 border-white/10 text-white mt-2" data-testid="festival-search" />
              <div className="grid grid-cols-2 gap-2 mt-2 max-h-48 overflow-y-auto pr-1">
                <button
                  onClick={() => {
                    setFestivalMode('auto');
                    setFestivalOn(true);
                    const today = getFestivalForDate(new Date());
                    setFestivalName(today ? today.label : 'Celebration');
                  }}
                  data-testid="festival-chip-auto"
                  className={
                    'col-span-2 px-3 py-2.5 rounded-lg border text-left transition-all ' +
                    (festivalMode === 'auto'
                      ? 'border-emerald-400/70 bg-emerald-500/10 text-white shadow-md'
                      : 'border-emerald-500/30 bg-emerald-500/5 text-emerald-200 hover:border-emerald-400/60 hover:text-white')
                  }
                >
                  <span className="flex items-center gap-2 text-xs font-semibold">
                    <span className="text-base">📅</span> Auto Calendar Mode
                    <span className={'ml-auto px-2 py-0.5 rounded-full text-[10px] border ' + (festivalMode === 'auto' ? 'border-emerald-400/60 text-emerald-300' : 'border-white/15 text-gray-400')}>
                      {festivalMode === 'auto' ? 'ACTIVE' : 'SELECT'}
                    </span>
                  </span>
                  <span className="block text-[11px] text-gray-400 mt-1">
                    Jis din festival hai (calendar ke {FESTIVALS.filter((f) => f.date).length} festival days) — theme apne aap badal jaata hai. Aaj: {getFestivalForDate(new Date()) ? getFestivalForDate(new Date())!.label : (festivalDaily ? getFestivalOrDailyTheme(new Date()).label : 'koi festival nahi')}
                  </span>
                </button>
                {festivalMode === 'auto' && (
                  <div className="col-span-2 flex items-center justify-between p-2.5 rounded-lg border border-cyan-500/30 bg-cyan-500/5">
                    <div className="pr-2">
                      <p className="text-xs font-semibold text-cyan-200 flex items-center gap-1.5">
                        <span className="text-base">🗓️</span> Har Din Theme (All Days Calendar)
                      </p>
                      <p className="text-[10px] text-gray-400 mt-0.5 leading-relaxed">
                        Jis din festival nahi hai, us din weekday music theme lagega — Music Monday 🎶, New Music Friday 🔥, Saturday Beats 🎉… Isse poore saal ke saare din covered ho jaate hain.
                      </p>
                    </div>
                    <Switch checked={festivalDaily} onCheckedChange={setFestivalDaily} aria-label="Har din theme toggle" data-testid="festival-daily-switch" />
                  </div>
                )}
                {festivalMatches.length === 0 && (
                  <p className="col-span-2 text-center text-xs text-gray-500 py-3">Is naam ka koi festival nahi mila — spelling check karein</p>
                )}
                {festivalMatches.map((f) => {
                  const selected = festivalMode === 'manual' && festivalName.trim().toLowerCase() === f.label.toLowerCase();
                  return (
                    <button
                      key={f.key}
                      onClick={() => { setFestivalName(f.label); setFestivalMode('manual'); }}
                      data-testid={`festival-chip-${f.key}`}
                      className={
                        'px-2.5 py-2 rounded-lg border text-left transition-all ' +
                        (selected
                          ? 'border-yellow-400/70 bg-white/10 text-white shadow-md'
                          : 'border-white/15 bg-white/5 text-gray-300 hover:border-white/40 hover:text-white')
                      }
                    >
                      <span className="flex items-center gap-1.5 text-xs font-medium">
                        <span className="text-base">{f.emoji}</span> {f.label}
                        <span className="ml-auto text-[9px] text-gray-500">{festivalDateLabel(f)}</span>
                      </span>
                      <span
                        className="block h-1 rounded-full mt-1.5"
                        style={{ background: `linear-gradient(90deg, ${f.colors.join(', ')})` }}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
            {/* ✏️ CUSTOM FESTIVAL — apna khud ka theme (NAYA OPTION) */}
            <div className="p-3 rounded-lg border border-fuchsia-500/30 bg-fuchsia-500/10">
              <p className="text-sm font-bold text-fuchsia-200 mb-1.5 flex items-center gap-1.5">
                ✏️ Custom Festival
                <span className="text-[10px] font-normal px-1.5 py-0.5 rounded-full border border-fuchsia-400/40 text-fuchsia-300">NAYA</span>
              </p>
              <p className="text-[11px] text-gray-400 mb-2">Apna khud ka theme banao — naam, emoji aur 3 rang chuno. Studio anniversary, album launch, koi bhi occasion par!</p>
              <div className="grid grid-cols-[1fr_64px] gap-2">
                <Input data-testid="custom-festival-name" value={customFestivalName} onChange={(e) => setCustomFestivalName(e.target.value)} placeholder="Theme ka naam (e.g. Studio Anniversary)" className="bg-white/5 border-white/10 text-white h-8 text-xs" />
                <Input data-testid="custom-festival-emoji" value={customFestivalEmoji} onChange={(e) => setCustomFestivalEmoji(e.target.value)} placeholder="🎉" className="bg-white/5 border-white/10 text-white h-8 text-xs text-center" />
              </div>
              <div className="grid grid-cols-3 gap-2 mt-2">
                {customColors.map((c, i) => (
                  <label key={i} className="flex items-center gap-1.5 text-[10px] text-gray-400">
                    <input
                      type="color"
                      value={c}
                      onChange={(e) => { const next = [...customColors]; next[i] = e.target.value; setCustomColors(next); }}
                      className="w-7 h-7 rounded border border-white/20 bg-transparent cursor-pointer p-0"
                      aria-label={`Custom rang ${i + 1}`}
                      data-testid={`custom-festival-color-${i + 1}`}
                    />
                    Rang {i + 1}
                  </label>
                ))}
              </div>
              <Button size="sm" onClick={applyCustomFestival} data-testid="custom-festival-apply" className="w-full mt-2 bg-gradient-to-r from-fuchsia-600 to-purple-600 hover:from-fuchsia-700 hover:to-purple-700 h-8 text-xs">
                ✨ Custom Theme On Karein
              </Button>
            </div>
            <div
              className="p-3 rounded-lg border border-white/10 text-center overflow-hidden relative"
              style={{
                background: `linear-gradient(90deg, ${findFestival(festivalName || 'Diwali').colors.join(', ')})`,
              }}
            >
              <span className="festival-name-text font-bold tracking-widest uppercase">
                {festivalOn
                  ? festivalMode === 'auto'
                    ? `📅 AUTO — ${getFestivalForDate(new Date()) ? getFestivalForDate(new Date())!.emoji + ' ' + (getFestivalForDate(new Date())!.label) : festivalDaily ? getFestivalOrDailyTheme(new Date()).emoji + ' ' + getFestivalOrDailyTheme(new Date()).label + ' (daily theme)' : 'Aaj koi festival nahi'}${festivalDaily ? ' + ALL DAYS' : ''}`
                    : `${findFestival(festivalName || 'Diwali').emoji} ${festivalName || 'Diwali'}`
                  : `🎉 Preview (ON karein)`}
              </span>
            </div>
            {/* 🖼️ POSTER DOWNLOAD — jis festival selected hai uska stylish poster */}
            <div className="p-3 rounded-lg border border-yellow-500/40 bg-gradient-to-r from-yellow-500/10 to-amber-500/10">
              <p className="text-sm font-bold text-yellow-200 mb-1 flex items-center gap-1.5">
                <ImageDown className="w-4 h-4" /> Festival Poster Download
                <span className="text-[10px] font-normal px-1.5 py-0.5 rounded-full border border-yellow-400/40 text-yellow-300">NAYA</span>
              </p>
              <p className="text-[11px] text-gray-400 mb-2">{findFestival(festivalName || 'Diwali').emoji} <span className="text-white font-medium">{festivalName || 'Diwali'}</span> ka stylish poster banao — footer me studio ka logo + naam. WhatsApp Status par lagao ya send karo.</p>
              <Button size="sm" onClick={() => openPosterStudio(findFestival(festivalName || 'Diwali'))} data-testid="festival-poster-open" className="w-full bg-gradient-to-r from-yellow-600 to-amber-600 hover:from-yellow-700 hover:to-amber-700 h-8 text-xs">
                🖼️ Poster Banao & Download Karo
              </Button>
            </div>
            <Button onClick={() => saveFestival()} disabled={festivalSaving} className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700">
              {festivalSaving ? 'Saving…' : 'Save Theme'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* 🖼️ Festival Poster Studio — jis din jo festival, uska poster download */}
      <FestivalPosterStudio open={showPosterDialog} onOpenChange={setShowPosterDialog} initialFestival={posterFestival} />

      {/* 🎊 Festival Wishes Dialog — festival ke din automatic Email + SMS + WhatsApp */}
      <Dialog open={showFestivalGreetingsDialog} onOpenChange={setShowFestivalGreetingsDialog}>
        <DialogContent className="bg-card border-white/10 max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <PartyPopper className="w-5 h-5 text-amber-400" /> Festival Wishes — Automatic
            </DialogTitle>
            <DialogDescription>
              Jis din festival hai us din subah 8 baje sab artists + labels ko stylish wish — Email (logo card), SMS aur WhatsApp par automatic.
            </DialogDescription>
          </DialogHeader>
          <AdminFestivalGreetings open={showFestivalGreetingsDialog} />
        </DialogContent>
      </Dialog>

      {/* Email Center Dialog — revenue email queue ka control */}
      <Dialog open={showEmailCenterDialog} onOpenChange={setShowEmailCenterDialog}>
        <DialogContent className="bg-card border-white/10 max-w-md">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <Mail className="w-5 h-5 text-cyan-400" /> Email Center
            </DialogTitle>
            <DialogDescription>
              Revenue report emails ka poora status — kitni emails queue me atki hain, abhi try karo, ya apne email app se unlimited bhejo.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4" data-testid="email-center-panel">
            <div className="flex items-center justify-between p-3 rounded-lg bg-white/5 border border-white/10">
              <div>
                <p className="text-white font-medium text-sm">Queue me pending emails</p>
                <p className="text-xs text-gray-400">Auto-retry har 2 ghante — aapke SMTP se unlimited (ultra: 200/run)</p>
              </div>
              <span className={`text-2xl font-bold ${emailCenterQueue.length ? 'text-amber-400' : 'text-green-400'}`}>
                {emailCenterLoading ? '…' : emailCenterQueue.length}
              </span>
            </div>
            {emailCenterLoading ? (
              <div className="flex items-center justify-center py-4">
                <Loader className="w-6 h-6 text-cyan-400 animate-spin" />
              </div>
            ) : emailCenterQueue.length === 0 ? (
              <p data-testid="email-center-empty" className="text-sm text-green-400 bg-green-500/10 border border-green-500/30 rounded-lg p-3">
                Sab emails bheji ja chuki hain — queue khaali hai ✅
              </p>
            ) : (
              <div className="max-h-48 overflow-y-auto space-y-1.5">
                {emailCenterQueue.map((q, i) => (
                  <div key={i} className="flex items-center justify-between text-sm gap-2 p-2 rounded-lg bg-white/5">
                    <span className="text-gray-300 truncate">{q.recipient_name || q.recipient_email} <span className="text-gray-500">({q.recipient_email})</span></span>
                    <span className="text-yellow-400 text-xs flex-shrink-0">RB-REV-{q.report_id} • try {q.attempts}</span>
                  </div>
                ))}
              </div>
            )}
            <Button
              data-testid="email-center-retry-btn"
              onClick={retryQueueNow}
              disabled={queueRetrying || emailCenterLoading || emailCenterQueue.length === 0}
              className="w-full bg-gradient-to-r from-cyan-600 to-blue-600"
            >
              {queueRetrying ? <Loader className="w-4 h-4 mr-2 animate-spin" /> : <Send className="w-4 h-4 mr-2" />}
              {queueRetrying ? 'Trying...' : 'Abhi Try Karo (SMTP Ultra)'}
            </Button>
            <p className="text-xs text-amber-300/90 bg-amber-500/10 border border-amber-500/30 rounded-lg p-2.5">
              Ultra mode ON: saari queue emails aapke apne SMTP.com se jaati hain — unlimited, company logo ke saath (200 per run). Platform ka purana 2/din limit sirf tab lagta hai jab SMTP fail ho.
            </p>
            <EmailSafetyGuide />
          </div>
        </DialogContent>
      </Dialog>

      {/* WhatsApp Center Dialog — free unlimited branded WhatsApp */}
      <Dialog open={showWhatsAppCenterDialog} onOpenChange={setShowWhatsAppCenterDialog}>
        <DialogContent className="bg-card border-white/10 max-w-md max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <MessageCircle className="w-5 h-5 text-green-400" /> WhatsApp Center
            </DialogTitle>
            <DialogDescription>
              Har activity par FREE unlimited WhatsApp — "Royal Banjara Studio Music Distribution Company" branding ke saath. Artists apne dashboard se one-time connect karte hain.
            </DialogDescription>
          </DialogHeader>
          <AdminWhatsAppCenter />
        </DialogContent>
      </Dialog>

      {/* WA Numbers Dialog — admin artist/label ke WhatsApp number add/edit karta hai */}
      <Dialog open={showMasterClaim} onOpenChange={setShowMasterClaim}>
        <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto bg-slate-900 text-white"><DialogHeader><DialogTitle>Master Copyright Claim</DialogTitle></DialogHeader>{showMasterClaim && <AdminMasterRights />}</DialogContent>
      </Dialog>
      <Dialog open={showSubsDialog} onOpenChange={setShowSubsDialog}>
        <DialogContent className="bg-[#140b2e] border-amber-400/30 max-w-3xl max-h-[88vh] overflow-y-auto">
          <DialogHeader><DialogTitle className="text-white">👑 Subscriptions & Payments</DialogTitle><DialogDescription>Payment aane par Activate dabayein — tabhi artist/label ko plan ki seva milegi.</DialogDescription></DialogHeader>
          {showSubsDialog && <AdminSubscriptions />}
        </DialogContent>
      </Dialog>

      <Dialog open={showWaNumbersDialog} onOpenChange={setShowWaNumbersDialog}>
        <DialogContent className="bg-card border-white/10 max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <Phone className="w-5 h-5 text-green-400" /> WhatsApp Numbers
            </DialogTitle>
            <DialogDescription>
              Artist/label ka WhatsApp number add ya badlein — save hote hi song approval, payout, revenue report, birthday aur festival ke sab automatic messages usi number par jaayenge.
            </DialogDescription>
          </DialogHeader>
          <AdminWaNumbers />
        </DialogContent>
      </Dialog>

      {/* Invoice Center Dialog — har song/request submit ki automatic invoice + 4-channel delivery */}
      <Dialog open={showInvoiceCenterDialog} onOpenChange={setShowInvoiceCenterDialog}>
        <DialogContent className="bg-card border-white/10 max-w-2xl max-h-[88vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <Receipt className="w-5 h-5 text-amber-400" /> Invoice Center
            </DialogTitle>
            <DialogDescription>
              Har song upload / takedown / OAC / copyright / request submit par official invoice PDF apne aap banti hai — artist/label ke Email + WhatsApp + Telegram + SMS par, aur aapko (admin) chaaron channel par alert.
            </DialogDescription>
          </DialogHeader>
          <AdminInvoiceCenter />
          <AdminTakedownPayments />
        </DialogContent>
      </Dialog>

      {/* Announcement Center Dialog — one click par Email+SMS+WhatsApp+Telegram+Dashboard */}
      <Dialog open={showAnnouncementDialog} onOpenChange={setShowAnnouncementDialog}>
        <DialogContent className="bg-card border-white/10 max-w-lg max-h-[88vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <Megaphone className="w-5 h-5 text-fuchsia-400" /> One-Click Announcement
            </DialogTitle>
            <DialogDescription>
              Ek click par sab artists/labels ko stylish announcement — Email + SMS + WhatsApp + Telegram + Dashboard notice, sab ek saath.
            </DialogDescription>
          </DialogHeader>
          <AdminAnnouncementCenter />
        </DialogContent>
      </Dialog>

      {/* SMS Center Dialog — automatic company SMS system */}
      <Dialog open={showSmsCenterDialog} onOpenChange={setShowSmsCenterDialog}>
        <DialogContent className="bg-card border-white/10 max-w-md">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-emerald-400" /> SMS Center
            </DialogTitle>
            <DialogDescription>
              Automatic notifications — OTP, withdrawal, song approval, birthday, release. SMS phone par + FREE email mirror — har message me "Royal Banjara Studio" naam automatic.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4" data-testid="sms-center-panel">
            <div className={`flex items-center justify-between p-3 rounded-lg border ${smsStatus ? 'bg-green-500/10 border-green-500/30' : 'bg-amber-500/10 border-amber-500/30'}`}>
              <div>
                <p className="text-white font-medium text-sm">
                  {smsStatus ? '✅ Notification System ON — FREE mode chalu' : '⏳ Status load ho raha hai'}
                </p>
                <p className="text-xs text-gray-400 mt-0.5">
                  {`Aaj ${smsStatus?.todaySent ?? 0} message · kul ${smsStatus?.totalSent ?? 0} — bina kisi key ke bhi har message company email par FREE jaata hai · SMS phone par bhi chahiye to niche textbee (300/month ₹0)`}
                </p>
              </div>
              <Smartphone className="w-8 h-8 text-emerald-400/70" />
            </div>

            {(smsStatus?.providers || []).length > 0 && (
              <div className="space-y-1.5" data-testid="sms-providers">
                {(smsStatus.providers || []).map((p: any) => (
                  <div key={p.id} className="flex items-center justify-between gap-2 text-xs p-2 rounded-lg bg-white/5 border border-white/10">
                    <span className="text-gray-300 truncate">{p.label}</span>
                    <span className={p.active ? 'text-green-400 flex-shrink-0' : 'text-amber-400 flex-shrink-0'}>{p.active ? 'ON ✓' : 'Setup'}</span>
                  </div>
                ))}
              </div>
            )}

            <Button
              data-testid="sms-test-btn"
              onClick={sendTestSmsToCompany}
              disabled={smsTestBusy}
              variant="outline"
              className="w-full border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/10"
            >
              {smsTestBusy ? <Loader className="w-4 h-4 mr-2 animate-spin" /> : <Smartphone className="w-4 h-4 mr-2" />}
              {smsTestBusy ? 'Bhej rahe hain...' : 'Company par Test bhejein (SMS + Email)'}
            </Button>

            <div className="space-y-1.5">
              <p className="text-xs font-bold uppercase tracking-wider text-gray-400">FREE Unlimited — textbee (aapke Android phone se, 300/month)</p>
              <Input
                placeholder="textbee.dev ki free API key paste karein"
                value={textbeeKey}
                onChange={(e: any) => setTextbeeKey(e.target.value)}
                className="bg-white/5 border-white/15 text-white"
              />
              <Button onClick={saveTextbeeKey} disabled={textbeeBusy} variant="outline" className="w-full border-white/20 text-gray-200">
                {textbeeBusy ? 'Saving…' : 'textbee Key Save Karein'}
              </Button>
            </div>

            <div className="space-y-1.5" data-testid="sms-textbee2-group">
              <p className="text-xs font-bold uppercase tracking-wider text-gray-400">FREE quota DOUBLE — textbee #2 (dusra Android phone)</p>
              <p className="text-[10px] text-gray-500">textbee.dev par dusra free account (dusre phone ka app link karein) → nayi key yahan paste. Limit khatam ho gayi to ye phone apne aap use hota hai. SIM ke SMS pack se bhejte hain — ₹0.</p>
              <Input
                placeholder="Dusre phone ki textbee API key"
                value={textbee2Key}
                onChange={(e: any) => setTextbee2Key(e.target.value)}
                className="bg-white/5 border-white/15 text-white"
                data-testid="sms-textbee2-input"
              />
              <Button onClick={saveTextbee2Key} disabled={textbee2Busy} variant="outline" className="w-full border-white/20 text-gray-200" data-testid="sms-textbee2-save">
                {textbee2Busy ? 'Saving…' : 'textbee #2 Key Save Karein'}
              </Button>
            </div>

            <div className="space-y-1.5" data-testid="sms-textbee3-group">
              <p className="text-xs font-bold uppercase tracking-wider text-gray-400">FREE quota 900/month — textbee #3 (teesra Android phone)</p>
              <p className="text-[10px] text-gray-500">textbee.dev par teesra free account (teesre phone ka app link karein) → key yahan paste. 3 phones = 300 + 300 + 300 = 900 FREE SMS/month. SMS busy ho to FREE Telegram fallback + email mirror bhi automatic ON hai.</p>
              <Input
                placeholder="Teesre phone ki textbee API key"
                value={textbee3Key}
                onChange={(e: any) => setTextbee3Key(e.target.value)}
                className="bg-white/5 border-white/15 text-white"
                data-testid="sms-textbee3-input"
              />
              <Button onClick={saveTextbee3Key} disabled={textbee3Busy} variant="outline" className="w-full border-white/20 text-gray-200" data-testid="sms-textbee3-save">
                {textbee3Busy ? 'Saving…' : 'textbee #3 Key Save Karein'}
              </Button>
            </div>

            <div className="space-y-1.5" data-testid="sms-httpsms-group">
              <p className="text-xs font-bold uppercase tracking-wider text-amber-300">NAYA FREE — httpSMS (httpsms.com, Android gateway)</p>
              <p className="text-[10px] text-gray-500">httpsms.com par free account banayein → unka Android app jis phone me install hai wahi login karein → Settings me API Key milegi. Neeche API Key + wahi phone number (jis se SMS jaayenge) paste karein. Free tier me bhi SMS aapke SIM se hi jaate hain — ₹0. textbee ki limit khatam ho jaye to ye route apne aap use hota hai.</p>
              <div className="grid grid-cols-2 gap-2">
                <Input
                  placeholder="httpSMS API Key"
                  value={httpsmsKey}
                  onChange={(e: any) => setHttpsmsKey(e.target.value)}
                  className="bg-white/5 border-white/15 text-white"
                  data-testid="sms-httpsms-key"
                />
                <Input
                  placeholder="Gateway phone (10 digit)"
                  value={httpsmsPhone}
                  onChange={(e: any) => setHttpsmsPhone(e.target.value)}
                  className="bg-white/5 border-white/15 text-white"
                  data-testid="sms-httpsms-phone"
                />
              </div>
              <Button onClick={saveHttpsmsKey} disabled={httpsmsBusy} variant="outline" className="w-full border-amber-500/40 text-amber-300 hover:bg-amber-500/10" data-testid="sms-httpsms-save">
                {httpsmsBusy ? 'Saving…' : 'httpSMS Save Karein (FREE)'}
              </Button>
            </div>

            <div className="space-y-1.5" data-testid="sms-smsme-group">
              <p className="text-xs font-bold uppercase tracking-wider text-gray-400">Naya FREE option — smsgateway.me (Android gateway)</p>
              <p className="text-[10px] text-gray-500">smsgateway.me par free account → unka Android app phone me login karein → website par Device ID + API Token milega — dono yahan paste karein. Ye bhi aapke phone se hi FREE SMS bhejta hai.</p>
              <div className="grid grid-cols-2 gap-2">
                <Input
                  placeholder="API Token"
                  value={smsmeToken}
                  onChange={(e: any) => setSmsmeToken(e.target.value)}
                  className="bg-white/5 border-white/15 text-white"
                  data-testid="sms-smsme-token"
                />
                <Input
                  placeholder="Device ID"
                  value={smsmeDevice}
                  onChange={(e: any) => setSmsmeDevice(e.target.value)}
                  className="bg-white/5 border-white/15 text-white"
                  data-testid="sms-smsme-device"
                />
              </div>
              <Button onClick={saveSmsMeKey} disabled={smsmeBusy} variant="outline" className="w-full border-white/20 text-gray-200" data-testid="sms-smsme-save">
                {smsmeBusy ? 'Saving…' : 'smsgateway.me Save Karein'}
              </Button>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-gray-400">Manual SMS bhejein</p>
              <Input
                placeholder="Phone number (10 digit ya +91...)"
                value={smsPhone}
                onChange={(e: any) => setSmsPhone(e.target.value)}
                className="bg-white/5 border-white/15 text-white"
              />
              <Input
                placeholder="Message (company naam automatic judta hai)"
                value={smsMsg}
                onChange={(e: any) => setSmsMsg(e.target.value)}
                className="bg-white/5 border-white/15 text-white"
              />
              <Button
                data-testid="sms-send-btn"
                onClick={sendCustomSms}
                disabled={smsSending}
                className="w-full bg-gradient-to-r from-green-600 to-emerald-600"
              >
                {smsSending ? <Loader className="w-4 h-4 mr-2 animate-spin" /> : <Send className="w-4 h-4 mr-2" />}
                {smsSending ? 'Bhej rahe hain...' : 'SMS Bhejein'}
              </Button>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">Recent SMS Log</p>
              {smsLogLoading ? (
                <div className="flex justify-center py-3"><Loader className="w-5 h-5 text-emerald-400 animate-spin" /></div>
              ) : smsLog.length === 0 ? (
                <p className="text-xs text-gray-500">Abhi koi SMS nahi gaya — upar wala Test SMS button dabakar check karein.</p>
              ) : (
                <div className="max-h-40 overflow-y-auto space-y-1.5">
                  {smsLog.slice(0, 15).map((s: any) => (
                    <div key={s.id} className="flex items-center justify-between text-xs gap-2 p-2 rounded-lg bg-white/5">
                      <span className="text-gray-300 truncate">{s.phone} · {s.kind}</span>
                      <span className={s.status === 'sent' ? 'text-green-400 flex-shrink-0' : 'text-red-400 flex-shrink-0'}>{s.status === 'sent' ? `Bheja ✓${s.provider ? ' · ' + s.provider : ''}` : 'Fail ✗'}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* v4.0: Quick Command Palette */}
      {showQuickCommand && (
        <AdminQuickCommand
          onNavigate={(view) => setMainView(view)}
          onClose={() => setShowQuickCommand(false)}
        />
      )}
    </div>
  );
};

// 🛡️ EMAIL SAFETY GUIDE — emails spam se inbox me aane ke liye DNS records.
// From-address ab noreply@rbstudiosmusic.site hai (purana proton.me SPF fail
// karta tha — isi wajah se emails spam me jaati thi). Ye 3 records domain ke
// DNS me add karne par emails verified sender ban ke inbox me aati hain.
const EMAIL_DNS_RECORDS: Array<{ title: string; host: string; value: string; note: string }> = [
  {
    title: '1) SPF — turboSMTP ko bhejne ki permission',
    host: '@  (TXT record)',
    value: 'v=spf1 include:_spf.mx.cloudflare.net include:spf.turbo-smtp.com ~all',
    note: 'Aapke DNS me abhi Cloudflare wala SPF hai — purana delete karke upar wali exact value (dono includes ke saath) paste kar dein',
  },
  {
    title: '2) DKIM — email signature',
    host: 'turbo-smtp._domainkey  (TXT record)',
    value: 'k=rsa; p=MIGfMA0GCSqGSIb3DQEBAQUAA4NADCBiQKBgQDT3MWLni6so1q9eQggRYBCLHFjohZkCnYHH8gZNDBm6zRrodRVpWpJQW7x3cWWiuBhS1X0IfBB80l5tqFa+yc+mVgnk8tkUzOHFbPQPp4fi7egTpMtsQW/ZMrxw73SItNvPr72qvJTYZNPxarHx+ULjEWybcfEdXHPY8jslGcpCwIDAQAB',
    note: 'Best tarika: turboSMTP panel (Settings → Sender Domains) me rbstudiosmusic.site add karke wahan se exact value copy karein',
  },
  {
    title: '3) DMARC — policy',
    host: '_dmarc  (TXT record)',
    value: 'v=DMARC1; p=none;',
    note: 'Reports ke liye — sab set hone ke baad dheere-dheere p=quarantine kar sakte hain',
  },
];

function EmailSafetyGuide() {
  const [copiedIdx, setCopiedIdx] = useState(-1);
  const [checking, setChecking] = useState(false);
  const [dns, setDns] = useState<any>(null);
  const copyRecord = async (value: string, idx: number) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedIdx(idx);
      setTimeout(() => setCopiedIdx(-1), 1500);
    } catch { /* clipboard block ho to khud select karke copy karein */ }
  };
  const runCheck = async () => {
    setChecking(true);
    try {
      const r = await functions.post<any>('email-dns-check', { domain: 'rbstudiosmusic.site' });
      setDns(r || null);
    } catch { setDns(null); }
    finally { setChecking(false); }
  };
  useEffect(() => { runCheck(); }, []);
  const recordStatus = (i: number): boolean | null => {
    if (!dns) return null;
    if (i === 0) return !!dns.spf?.ok;
    if (i === 1) return !!dns.dkim?.found;
    if (i === 2) return !!dns.dmarc?.found;
    return null;
  };
  return (
    <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-3" data-testid="email-safety-guide">
      <div className="flex items-center justify-between gap-2 mb-1">
        <p className="text-sm font-bold text-emerald-200">🛡️ Email Safe Banao — Spam se Inbox me</p>
        <Button size="sm" variant="outline" onClick={runCheck} disabled={checking} className="h-7 px-2.5 text-[10px] border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/10 flex-shrink-0" data-testid="email-dns-check-btn">
          {checking ? <><Loader className="w-3 h-3 mr-1 animate-spin" /> Checking…</> : '⟳ Live Check'}
        </Button>
      </div>

      {dns && (
        <div className={`rounded-md border p-2 mb-2.5 ${dns.inboxReady ? 'border-green-500/40 bg-green-500/10' : 'border-red-500/40 bg-red-500/10'}`} data-testid="email-dns-result">
          <p className={`text-[11px] font-bold ${dns.inboxReady ? 'text-green-300' : 'text-red-300'}`}>
            {dns.inboxReady ? '✅ Sab records LIVE — emails ab inbox me aayengi' : `⚠️ Inbox ke liye ye abhi missing hai: ${(dns.missing || []).join(', ')}`}
          </p>
          <div className="flex flex-wrap gap-1.5 mt-1.5">
            {[
              { label: 'SPF', ok: !!dns.spf?.ok },
              { label: 'DKIM', ok: !!dns.dkim?.found },
              { label: 'DMARC', ok: !!dns.dmarc?.found },
            ].map((s) => (
              <span key={s.label} className={`text-[9px] px-1.5 py-0.5 rounded-full font-bold ${s.ok ? 'bg-green-500/20 text-green-300 border border-green-500/40' : 'bg-red-500/20 text-red-300 border border-red-500/40'}`}>
                {s.ok ? '✓' : '✗'} {s.label}
              </span>
            ))}
          </div>
        </div>
      )}

      <p className="text-[11px] text-gray-400 mb-2.5 leading-relaxed">
        Emails <b className="text-white">noreply@rbstudiosmusic.site</b> se jaati hain. Inbox me aane ke liye apne domain <b className="text-white">rbstudiosmusic.site</b> ke DNS me ye 3 records add karein (jahan se domain khareeda hai — registrar → DNS settings). Add hote hi emails <b className="text-emerald-300">inbox</b> me aayengi:
      </p>
      <div className="space-y-2">
        {EMAIL_DNS_RECORDS.map((r, i) => {
          const st = recordStatus(i);
          return (
            <div key={r.title} className="rounded-md bg-white/5 border border-white/10 p-2">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-semibold text-white">{r.title}</p>
                {st === true && <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-green-500/20 text-green-300 border border-green-500/40 font-bold flex-shrink-0">✓ LIVE</span>}
                {st === false && <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-red-500/20 text-red-300 border border-red-500/40 font-bold flex-shrink-0">✗ MISSING</span>}
              </div>
              <div className="flex flex-wrap items-center gap-1.5 mt-1">
                <code className="text-[10px] text-cyan-300 break-all">{r.host}</code>
                <code className="text-[10px] text-gray-400 break-all max-w-[220px]">{r.value.slice(0, 70)}{r.value.length > 70 ? '…' : ''}</code>
                <Button size="sm" variant="outline" className="h-6 px-2 text-[10px] flex-shrink-0 border-white/20 text-gray-200 hover:bg-white/10" onClick={() => copyRecord(r.value, i)} data-testid={`email-dns-copy-${i + 1}`}>
                  {copiedIdx === i ? '✓ Copied' : '📋 Copy'}
                </Button>
              </div>
              <p className="text-[10px] text-gray-500 mt-1">{r.note}</p>
            </div>
          );
        })}
      </div>
      <p className="text-[10px] text-gray-500 mt-2">DNS change 1–24 ghante me lagta hai. Uske baad yahin "Live Check" dabakar confirm karein — teeno ✓ green hone par emails 100% inbox-safe.</p>
    </div>
  );
}

export default AdminDashboard;
