// @ts-nocheck
import { Link } from 'react-router-dom';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { 
  CreditCard, 
  ShieldCheck, 
  Link2, 
  HelpCircle, 
  AlertTriangle, 
  Image as ImageIcon,
  Music,
  Mail,
  ExternalLink,
  ArrowRight,
  Info,
  Globe
} from 'lucide-react';

const externalLinks = [
  {
    title: 'Official Website',
    description: 'Visit Royal Banjara Studio official website',
    url: 'https://www.rbstudiosmusic.us.ci',
    icon: Globe,
    gradient: 'from-violet-500 to-purple-600',
    iconBg: 'bg-violet-500/20',
    iconColor: 'text-violet-400',
    featured: true
  },
  {
    title: 'Payment Portal',
    description: 'Complete your payment setup and manage transactions',
    url: 'https://payment-rbstudiosmusic.kliv.site/artist-signup',
    icon: CreditCard,
    gradient: 'from-green-500 to-emerald-600',
    iconBg: 'bg-green-500/20',
    iconColor: 'text-green-400'
  },
  {
    title: 'KYC Verification',
    description: 'Submit your KYC documents for verification',
    url: 'https://artist-label-kyc-verification.kliv.site/label',
    icon: ShieldCheck,
    gradient: 'from-blue-500 to-cyan-600',
    iconBg: 'bg-blue-500/20',
    iconColor: 'text-blue-400'
  },
  {
    title: 'Song Links',
    description: 'Generate and manage your song smart links',
    url: '/dashboard/song-links',
    icon: Link2,
    gradient: 'from-purple-500 to-pink-600',
    iconBg: 'bg-purple-500/20',
    iconColor: 'text-purple-400'
  },
  {
    title: 'Support Center',
    description: 'Get help and submit support requests',
    url: 'https://email-rbstudiosmusic.kliv.site/artist/signup',
    icon: HelpCircle,
    gradient: 'from-orange-500 to-red-600',
    iconBg: 'bg-orange-500/20',
    iconColor: 'text-orange-400'
  },
  {
    title: 'Support Ticket',
    description: 'Raise a support ticket for technical issues',
    url: 'https://rbstudiosmusic.raiseaticket.com/support/#/sign_up',
    icon: AlertTriangle,
    gradient: 'from-yellow-500 to-orange-600',
    iconBg: 'bg-yellow-500/20',
    iconColor: 'text-yellow-400'
  },
  {
    title: 'Copyright Music Check',
    description: 'Check copyright status of your music',
    url: 'https://cmcs-rbstudiosmusic.kliv.site/login',
    icon: Music,
    gradient: 'from-red-500 to-rose-600',
    iconBg: 'bg-red-500/20',
    iconColor: 'text-red-400'
  },
  {
    title: 'Album Poster',
    description: 'Create promotional posters for your albums',
    url: 'https://album-poster-rbstudiosmusic.kliv.site/signup',
    icon: ImageIcon,
    gradient: 'from-pink-500 to-purple-600',
    iconBg: 'bg-pink-500/20',
    iconColor: 'text-pink-400'
  },
  {
    title: 'Artwork Services',
    description: 'Get professional artwork for your releases',
    url: 'https://artwork-rbstudiosmusic.kliv.site/',
    icon: ImageIcon,
    gradient: 'from-indigo-500 to-blue-600',
    iconBg: 'bg-indigo-500/20',
    iconColor: 'text-indigo-400'
  }
];

const emailContacts = [
  { email: 'help@rbstudiosmusic.site', label: 'General Help', color: 'from-blue-500 to-cyan-500' },
  { email: 'customer@rbstudiosmusic.site', label: 'Customer Support', color: 'from-green-500 to-emerald-500' },
  { email: 'takedown@rbstudiosmusic.site', label: 'Takedown Requests', color: 'from-red-500 to-orange-500' },
  { email: 'sale@rbstudiosmusic.site', label: 'Sales & Inquiries', color: 'from-purple-500 to-pink-500' },
  { email: 'ceo@rbstudiosmusic.site', label: 'CEO Office', color: 'from-yellow-500 to-orange-500' },
  { email: 'support@rbstudiosmusic.site', label: 'Technical Support', color: 'from-indigo-500 to-blue-500' },
  { email: 'payment@rbstudiosmusic.site', label: 'Payment Issues', color: 'from-emerald-500 to-green-500' },
  { email: 'registration@rbstudiosmusic.site', label: 'Registration Help', color: 'from-cyan-500 to-blue-500' },
  { email: 'verification@rbstudiosmusic.site', label: 'Verification Support', color: 'from-pink-500 to-rose-500' },
  { email: 'kycverification@rbstudiosmusic.site', label: 'KYC Assistance', color: 'from-violet-500 to-purple-500' },
  { email: 'noreply@rbstudiosmusic.site', label: 'System Notifications', color: 'from-gray-500 to-slate-500' }
];

const ExternalLinks = () => {
  const copyEmail = async (email: string) => {
    try {
      await navigator.clipboard.writeText(email);
      // Could add toast notification here
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-display font-bold text-white mb-2">External Services</h1>
          <p className="text-gray-400">Quick access to all Royal Banjara Studio services and contact information</p>
        </div>

        {/* External Links Grid */}
        <div>
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <ExternalLink className="w-5 h-5 text-purple-400" />
            Service Links
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {externalLinks.map((link, index) => {
              const Icon = link.icon;
              return (
                <a
                  key={index}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group relative overflow-hidden rounded-2xl glass-morphism border border-white/10 hover:border-white/20 transition-all duration-300 hover:scale-105"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div className={`absolute inset-0 bg-gradient-to-br ${link.gradient} opacity-0 group-hover:opacity-10 transition-opacity`} />
                  
                  <div className="relative p-6">
                    <div className={`w-14 h-14 rounded-xl ${link.iconBg} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                      <Icon className={`w-7 h-7 ${link.iconColor}`} />
                    </div>
                    
                    <h3 className="text-lg font-bold text-white mb-2 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-white group-hover:to-gray-300 transition-all">
                      {link.title}
                    </h3>
                    
                    <p className="text-sm text-gray-400 mb-4 line-clamp-2">
                      {link.description}
                    </p>
                    
                    <div className={`flex items-center gap-2 text-sm font-medium bg-gradient-to-r ${link.gradient} bg-clip-text text-transparent`}>
                      <span>Access Service</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                  
                  {/* Shimmer effect */}
                  <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full bg-gradient-to-r from-transparent via-white/10 to-transparent transition-transform duration-1000" />
                </a>
              );
            })}
          </div>
        </div>

        {/* Email Contacts */}
        <div>
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <Mail className="w-5 h-5 text-blue-400" />
            Contact Emails
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {emailContacts.map((contact, index) => (
              <div
                key={index}
                className="group relative overflow-hidden rounded-2xl glass-morphism border border-white/10 hover:border-white/20 transition-all duration-300 hover:scale-105"
              >
                <div className={`absolute inset-0 bg-gradient-to-br ${contact.color} opacity-0 group-hover:opacity-10 transition-opacity`} />
                
                <div className="relative p-5">
                  <div className="flex items-center gap-3 mb-3">
                    <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${contact.color} flex items-center justify-center flex-shrink-0`}>
                      <Mail className="w-5 h-5 text-white" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-gray-400 uppercase tracking-wide mb-0.5">
                        {contact.label}
                      </p>
                      <p className="text-sm font-mono font-semibold text-white truncate">
                        {contact.email}
                      </p>
                    </div>
                  </div>
                  
                  <button
                    onClick={() => copyEmail(contact.email)}
                    className={`w-full py-2 px-3 rounded-lg bg-gradient-to-r ${contact.color} text-white text-sm font-medium flex items-center justify-center gap-2 hover:opacity-90 transition-opacity`}
                  >
                    <span>Copy Email</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
                
                {/* Shimmer effect */}
                <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full bg-gradient-to-r from-transparent via-white/10 to-transparent transition-transform duration-1000" />
              </div>
            ))}
          </div>
        </div>

        {/* Quick Contact Card */}
        <div className="rounded-2xl glass-morphism p-6 border border-purple-500/30 bg-gradient-to-r from-purple-500/5 to-pink-500/5">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-bold text-white mb-2">Need Quick Assistance?</h3>
              <p className="text-sm text-gray-400">
                Our support team is available 24/7 to help you with any questions or concerns.
              </p>
            </div>
            <Link
              to="/dashboard/support"
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-medium flex items-center gap-2 whitespace-nowrap transition-all hover:scale-105"
            >
              <Mail className="w-4 h-4" />
              Contact Support
            </Link>
          </div>
        </div>

        {/* Info Banner */}
        <div className="rounded-2xl glass-morphism p-6 border border-blue-500/30 bg-gradient-to-r from-blue-500/5 to-cyan-500/5">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center flex-shrink-0">
              <Info className="w-6 h-6 text-blue-400" />
            </div>
            <div>
              <h4 className="text-lg font-bold text-white mb-2">Important Information</h4>
              <ul className="space-y-2 text-sm text-gray-300">
                <li className="flex items-start gap-2">
                  <span className="text-blue-400 mt-0.5">•</span>
                  <span>Always use the correct email address for your specific inquiry to get faster response</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-400 mt-0.5">•</span>
                  <span>For urgent matters, use the Support Ticket system for tracking purposes</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-400 mt-0.5">•</span>
                  <span>KYC verification is required before receiving payments</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-400 mt-0.5">•</span>
                  <span>Takedown requests require a fee of Rs. 200 and take 24-48 hours to process</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ExternalLinks;
