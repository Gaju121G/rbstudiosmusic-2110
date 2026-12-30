import MyInvoices from './pages/MyInvoices';
import { lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "next-themes";
import { FestivalProvider, FestivalBanner, FestivalAnnouncement } from "@/lib/festival";
import { LangProvider } from "@/lib/i18n";
import FestivalMusicDock from "@/components/FestivalMusicDock";
import FestivalCelebration from "@/components/FestivalCelebration";
import ProtectedRoute from "./components/ProtectedRoute";
import PushSubscribe from "@/components/PushSubscribe";
import DeviceGate from "./components/DeviceGate";

const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-purple-950 to-slate-900">
    <div className="w-10 h-10 rounded-full border-4 border-purple-500/30 border-t-purple-400 animate-spin" />
  </div>
);

const Index = lazy(() => import("./pages/Index"));
const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
const AdminLogin = lazy(() => import("./pages/AdminLogin"));
const AdminDashboardFinal = lazy(() => import("./pages/AdminDashboardFinal"));
const SuperAdminDashboard = lazy(() => import("./pages/SuperAdminDashboard"));
const OACRequest = lazy(() => import("./pages/OACRequest"));
const AdminDashboardV4 = lazy(() => import("./pages/AdminDashboardV4"));
const NotFound = lazy(() => import("./pages/NotFound"));
const DashboardSimple = lazy(() => import("./pages/DashboardSimple"));
const ArtistLabelForm = lazy(() => import("./pages/ArtistLabelForm"));
const LabelDashboard = lazy(() => import("./pages/LabelDashboard"));
const VerificationPending = lazy(() => import("./pages/VerificationPending"));
const Analytics = lazy(() => import("./pages/Analytics"));
const Certificate = lazy(() => import("./pages/Certificate"));
const Contracts = lazy(() => import("./pages/Contracts"));
const SignDocument = lazy(() => import("./pages/SignDocument"));
const Notifications = lazy(() => import("./pages/Notifications"));
const WhatsAppUpdates = lazy(() => import("./pages/WhatsAppUpdates"));
const Subscription = lazy(() => import("./pages/Subscription"));
const MasterRights = lazy(() => import("./pages/MasterRights"));
const MasterAgreementMaker = lazy(() => import("./pages/MasterAgreementMaker"));
const NoticesPage = lazy(() => import("./pages/NoticesPage"));
const Profile = lazy(() => import("./pages/Profile"));
const KYCPage = lazy(() => import("./pages/KYCPage"));
const Releases = lazy(() => import("./pages/Releases"));
const Royalties = lazy(() => import("./pages/Royalties"));
const PayoutHistory = lazy(() => import("./pages/PayoutHistory"));
const RevenueImportPage = lazy(() => import("./pages/RevenueImportPage"));
const AdminDeviceSecurityPage = lazy(() => import("./pages/AdminDeviceSecurityPage"));
const Settings = lazy(() => import("./pages/Settings"));
const SongLinks = lazy(() => import("./pages/SongLinks"));
const Support = lazy(() => import("./pages/Support"));
const Upload = lazy(() => import("./pages/Upload"));
const WithdrawalsNew = lazy(() => import("./pages/WithdrawalsNew"));
const WithdrawalsPage = lazy(() => import("./pages/WithdrawalsPage"));
const Achievements = lazy(() => import("./pages/Achievements"));
const AISongCheckDashboard = lazy(() => import("./pages/AISongCheckDashboard"));
const AITools = lazy(() => import("./pages/AITools"));
const ArtistLabelHub = lazy(() => import("./pages/ArtistLabelHub"));
const ArtistRoster = lazy(() => import("./pages/ArtistRoster"));
const DistributionAgreement = lazy(() => import("./pages/DistributionAgreement"));
const EarningsCalculator = lazy(() => import("./pages/EarningsCalculator"));
const FanZone = lazy(() => import("./pages/FanZone"));
const MarketingPage = lazy(() => import("./pages/MarketingPage"));
const MusicEvents = lazy(() => import("./pages/MusicEvents"));
const ReleasesPro = lazy(() => import("./pages/ReleasesPro"));
const ReleaseDetails = lazy(() => import("./pages/ReleaseDetails"));
const SocialMedia = lazy(() => import("./pages/SocialMedia"));
const SongLiveDSPs = lazy(() => import("./pages/SongLiveDSPs"));
const SongUploadingGuidelines = lazy(() => import("./pages/SongUploadingGuidelines"));
const TrackDeletePage = lazy(() => import("./pages/TrackDeletePage"));
const VevoDistribution = lazy(() => import("./pages/VevoDistributionNew"));
const VideoDistribution = lazy(() => import("./pages/VideoDistribution"));
const ArtistHub = lazy(() => import("./pages/ArtistHub"));
const ArtistProfileFinder = lazy(() => import("./pages/ArtistProfileFinder"));
const PaymentHub = lazy(() => import("./pages/PaymentHub"));
const ApiKeys = lazy(() => import("./pages/ApiKeys"));
const ExternalLinks = lazy(() => import("./pages/ExternalLinks"));
const FilmDistribution = lazy(() => import("./pages/FilmDistribution"));
const WebSeriesDistribution = lazy(() => import("./pages/WebSeriesDistribution"));
const StreamingData = lazy(() => import("./pages/StreamingData"));
const Takedown = lazy(() => import("./pages/Takedown"));
const NocCenter = lazy(() => import("./pages/NocCenter"));
const TakedownPolicy = lazy(() => import("./pages/TakedownPolicy"));
const TakedownPay = lazy(() => import("./pages/TakedownPay"));
const Copyright = lazy(() => import("./pages/Copyright"));
const SubmitRequest = lazy(() => import("./pages/SubmitRequest"));
const Features = lazy(() => import("./pages/Features"));
const Pricing = lazy(() => import("./pages/Pricing"));
const HelpCenter = lazy(() => import("./pages/HelpCenter"));
const ContactUs = lazy(() => import("./pages/ContactUs"));
const PrivacyPolicy = lazy(() => import("./pages/PrivacyPolicy"));
const TermsOfService = lazy(() => import("./pages/TermsOfService"));
const ContentPolicy = lazy(() => import("./pages/ContentPolicy"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword"));
const ArtistPublicPage = lazy(() => import("./pages/ArtistPublicPage"));
const PdfGatePage = lazy(() => import("./pages/PdfGatePage"));
const CustomerCarePage = lazy(() => import("./pages/CustomerCarePage"));

const queryClient = new QueryClient();

const App = () => (
  <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
    <LangProvider>
    <FestivalProvider>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <FestivalBanner />
        <FestivalAnnouncement />
        <FestivalMusicDock />
        <FestivalCelebration />
        <DeviceGate />
        <PushSubscribe />
        <BrowserRouter>
          <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/features" element={<Features />} />
            <Route path="/pricing" element={<Pricing />} />
            <Route path="/help" element={<HelpCenter />} />
            <Route path="/contact" element={<ContactUs />} />
            <Route path="/privacy" element={<PrivacyPolicy />} />
            <Route path="/terms" element={<TermsOfService />} />
            <Route path="/content-policy" element={<ContentPolicy />} />
            <Route path="/takedown-policy" element={<TakedownPolicy />} />
            <Route path="/takedown-pay" element={<TakedownPay />} />
            <Route path="/login" element={<Login />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/register" element={<Register />} />
            <Route path="/artist/:userId" element={<ArtistPublicPage />} />
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin" element={<AdminDashboardFinal />} />
            <Route path="/superadmin" element={<ProtectedRoute><SuperAdminDashboard /></ProtectedRoute>} />
            <Route path="/admin/v4" element={<AdminDashboardV4 />} />
            <Route path="/admin/revenue-import" element={<ProtectedRoute><RevenueImportPage /></ProtectedRoute>} />
            <Route path="/admin/device-security" element={<ProtectedRoute><AdminDeviceSecurityPage /></ProtectedRoute>} />
            <Route path="/dashboard" element={<ProtectedRoute><DashboardSimple /></ProtectedRoute>} />
            <Route path="/dashboard/label" element={<ProtectedRoute><LabelDashboard /></ProtectedRoute>} />
            <Route path="/verification-pending" element={<ProtectedRoute><VerificationPending /></ProtectedRoute>} />
            <Route path="/dashboard/analytics" element={<ProtectedRoute><Analytics /></ProtectedRoute>} />
            <Route path="/dashboard/certificate" element={<ProtectedRoute><Certificate /></ProtectedRoute>} />
            <Route path="/sign/:token" element={<SignDocument />} />
            <Route path="/dashboard/contracts" element={<ProtectedRoute><Contracts /></ProtectedRoute>} />
            <Route path="/dashboard/invoices" element={<ProtectedRoute><MyInvoices /></ProtectedRoute>} />
            <Route path="/dashboard/notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />
            <Route path="/dashboard/whatsapp-updates" element={<ProtectedRoute><WhatsAppUpdates /></ProtectedRoute>} />
            <Route path="/dashboard/subscription" element={<ProtectedRoute><Subscription /></ProtectedRoute>} />
            <Route path="/dashboard/master-rights" element={<ProtectedRoute><MasterRights /></ProtectedRoute>} />
            <Route path="/dashboard/master-agreement" element={<ProtectedRoute><MasterAgreementMaker /></ProtectedRoute>} />
            <Route path="/dashboard/notices" element={<ProtectedRoute><NoticesPage /></ProtectedRoute>} />
            <Route path="/dashboard/kyc" element={<ProtectedRoute><KYCPage /></ProtectedRoute>} />
            <Route path="/dashboard/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
            <Route path="/dashboard/releases" element={<ProtectedRoute><Releases /></ProtectedRoute>} />
            <Route path="/dashboard/royalties" element={<ProtectedRoute><Royalties /></ProtectedRoute>} />
            <Route path="/dashboard/payout-history" element={<ProtectedRoute><PayoutHistory /></ProtectedRoute>} />
            <Route path="/dashboard/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
            <Route path="/dashboard/songlinks" element={<ProtectedRoute><SongLinks /></ProtectedRoute>} />
            <Route path="/dashboard/support" element={<ProtectedRoute><Support /></ProtectedRoute>} />
            <Route path="/dashboard/upload" element={<ProtectedRoute><Upload /></ProtectedRoute>} />
            <Route path="/dashboard/withdrawals" element={<ProtectedRoute><WithdrawalsNew /></ProtectedRoute>} />
            <Route path="/dashboard/withdrawals-page" element={<ProtectedRoute><WithdrawalsPage /></ProtectedRoute>} />
            <Route path="/dashboard/achievements-page" element={<ProtectedRoute><Achievements /></ProtectedRoute>} />
            <Route path="/dashboard/ai-song-check" element={<ProtectedRoute><AISongCheckDashboard /></ProtectedRoute>} />
            <Route path="/dashboard/ai-tools" element={<ProtectedRoute><AITools /></ProtectedRoute>} />
            <Route path="/dashboard/artist-label-hub" element={<ProtectedRoute><ArtistLabelHub /></ProtectedRoute>} />
            <Route path="/dashboard/artist-management" element={<ProtectedRoute><ArtistRoster /></ProtectedRoute>} />
            <Route path="/dashboard/distribution-agreement" element={<ProtectedRoute><DistributionAgreement /></ProtectedRoute>} />
            <Route path="/dashboard/earnings-calculator" element={<ProtectedRoute><EarningsCalculator /></ProtectedRoute>} />
            <Route path="/dashboard/fan-zone" element={<ProtectedRoute><FanZone /></ProtectedRoute>} />
            <Route path="/dashboard/label-form" element={<ProtectedRoute><ArtistLabelForm /></ProtectedRoute>} />
            <Route path="/dashboard/marketing-hub" element={<ProtectedRoute><MarketingPage /></ProtectedRoute>} />
            <Route path="/dashboard/music-events" element={<ProtectedRoute><MusicEvents /></ProtectedRoute>} />
            <Route path="/dashboard/releases-pro" element={<ProtectedRoute><ReleasesPro /></ProtectedRoute>} />
            <Route path="/dashboard/releases/:id" element={<ProtectedRoute><ReleaseDetails /></ProtectedRoute>} />
            <Route path="/dashboard/social-media" element={<ProtectedRoute><SocialMedia /></ProtectedRoute>} />
            <Route path="/dashboard/song-links" element={<ProtectedRoute><SongLinks /></ProtectedRoute>} />
            <Route path="/dashboard/song-live-dsps" element={<ProtectedRoute><SongLiveDSPs /></ProtectedRoute>} />
            <Route path="/dashboard/song-uploading-guidelines" element={<ProtectedRoute><SongUploadingGuidelines /></ProtectedRoute>} />
            <Route path="/dashboard/track-delete" element={<ProtectedRoute><TrackDeletePage /></ProtectedRoute>} />
            <Route path="/dashboard/vevo-distribution" element={<ProtectedRoute><VevoDistribution /></ProtectedRoute>} />
            <Route path="/dashboard/video-distribution" element={<ProtectedRoute><VideoDistribution /></ProtectedRoute>} />
            <Route path="/dashboard/artist-hub" element={<ProtectedRoute><ArtistHub /></ProtectedRoute>} />
            <Route path="/dashboard/artist-finder" element={<ProtectedRoute><ArtistProfileFinder /></ProtectedRoute>} />
            <Route path="/dashboard/payments" element={<ProtectedRoute><PaymentHub /></ProtectedRoute>} />
            <Route path="/dashboard/api-keys" element={<ProtectedRoute><ApiKeys /></ProtectedRoute>} />
            <Route path="/dashboard/external-links" element={<ProtectedRoute><ExternalLinks /></ProtectedRoute>} />
            <Route path="/dashboard/film-distribution" element={<ProtectedRoute><FilmDistribution /></ProtectedRoute>} />
            <Route path="/dashboard/webseries-distribution" element={<ProtectedRoute><WebSeriesDistribution /></ProtectedRoute>} />
            <Route path="/dashboard/streaming-data" element={<ProtectedRoute><StreamingData /></ProtectedRoute>} />
            <Route path="/dashboard/takedown" element={<ProtectedRoute><Takedown /></ProtectedRoute>} />
            <Route path="/dashboard/noc" element={<ProtectedRoute><NocCenter /></ProtectedRoute>} />
            <Route path="/dashboard/oac-request" element={<ProtectedRoute><OACRequest /></ProtectedRoute>} />
            <Route path="/dashboard/copyright" element={<ProtectedRoute><Copyright /></ProtectedRoute>} />
            <Route path="/dashboard/submit-request" element={<ProtectedRoute><SubmitRequest /></ProtectedRoute>} />
            <Route path="/pdf-gate" element={<PdfGatePage />} />
            <Route path="/customer-care" element={<CustomerCarePage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
          </Suspense>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
    </FestivalProvider>
    </LangProvider>
  </ThemeProvider>
);

export default App;
