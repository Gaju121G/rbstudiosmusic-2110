// @ts-nocheck
import { Card, CardContent } from '@/components/ui/card';
import { Shield, Lock, Eye, Database, Globe, UserCheck, Bell, Mail, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';

const PrivacyPolicy = () => {
  const lastUpdated = 'March 10, 2026';

  const sections = [
    {
      icon: Database,
      title: 'Information We Collect',
      gradient: 'from-blue-500 to-cyan-500',
      items: [
        { subtitle: 'Account Information', text: 'Name, email address, phone number, and profile details you provide during registration.' },
        { subtitle: 'Music & Content', text: 'Audio files, cover art, metadata, lyrics, and other content you upload to our platform.' },
        { subtitle: 'Payment Information', text: 'Bank account details, UPI IDs, and transaction history for royalty payouts.' },
        { subtitle: 'Usage Data', text: 'How you interact with our platform, including pages visited, features used, and time spent.' },
        { subtitle: 'Device Information', text: 'Browser type, IP address, device type, and operating system for security and optimization.' },
      ]
    },
    {
      icon: Eye,
      title: 'How We Use Your Information',
      gradient: 'from-purple-500 to-pink-500',
      items: [
        { subtitle: 'Service Delivery', text: 'To distribute your music to 150+ digital platforms worldwide.' },
        { subtitle: 'Royalty Processing', text: 'To calculate, track, and process your earnings and payouts accurately.' },
        { subtitle: 'Communication', text: 'To send important updates about releases, payments, and platform changes.' },
        { subtitle: 'Analytics', text: 'To provide streaming insights, listener demographics, and performance metrics.' },
        { subtitle: 'Security', text: 'To protect your account, detect fraud, and prevent unauthorized access.' },
        { subtitle: 'Improvement', text: 'To enhance our services, develop new features, and fix issues.' },
      ]
    },
    {
      icon: Globe,
      title: 'Information Sharing',
      gradient: 'from-green-500 to-emerald-500',
      items: [
        { subtitle: 'Digital Service Providers', text: 'We share your music and metadata with Spotify, Apple Music, YouTube Music, JioSaavn, and other DSPs for distribution.' },
        { subtitle: 'Payment Partners', text: 'Banking details are shared with payment processors to facilitate royalty payouts.' },
        { subtitle: 'Legal Requirements', text: 'We may disclose information if required by law, court order, or government request.' },
        { subtitle: 'No Selling of Data', text: 'We never sell your personal information to third parties for advertising or marketing purposes.' },
      ]
    },
    {
      icon: Lock,
      title: 'Data Security',
      gradient: 'from-orange-500 to-red-500',
      items: [
        { subtitle: 'Encryption', text: 'All data is encrypted in transit (SSL/TLS) and at rest using industry-standard encryption.' },
        { subtitle: 'Access Control', text: 'Strict role-based access ensures only authorized personnel can access your data.' },
        { subtitle: 'Regular Audits', text: 'We conduct regular security audits and vulnerability assessments.' },
        { subtitle: 'Secure Infrastructure', text: 'Our servers are hosted on secure, enterprise-grade cloud infrastructure.' },
      ]
    },
    {
      icon: UserCheck,
      title: 'Your Rights',
      gradient: 'from-indigo-500 to-violet-500',
      items: [
        { subtitle: 'Access', text: 'You can request a copy of all personal data we hold about you at any time.' },
        { subtitle: 'Correction', text: 'You can update or correct your personal information through your dashboard settings.' },
        { subtitle: 'Deletion', text: 'You can request deletion of your account and associated data by contacting support.' },
        { subtitle: 'Portability', text: 'You can request your data in a portable format for transfer to another service.' },
        { subtitle: 'Opt-Out', text: 'You can unsubscribe from marketing emails while still receiving essential notifications.' },
      ]
    },
    {
      icon: Bell,
      title: 'Cookies & Tracking',
      gradient: 'from-teal-500 to-cyan-500',
      items: [
        { subtitle: 'Essential Cookies', text: 'Required for login, security, and basic platform functionality.' },
        { subtitle: 'Analytics Cookies', text: 'Help us understand usage patterns to improve the platform experience.' },
        { subtitle: 'Preference Cookies', text: 'Remember your settings, language, and display preferences.' },
        { subtitle: 'Cookie Control', text: 'You can manage cookie preferences through your browser settings. See our Cookie Policy for details.' },
      ]
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-950 via-gray-900 to-black">
      {/* Header */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600 via-purple-600 to-cyan-600" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(255,255,255,0.15),transparent)]" />
        <div className="absolute inset-0">
          <div className="absolute top-10 left-10 w-72 h-72 bg-blue-500/20 rounded-full blur-[120px] animate-pulse" />
          <div className="absolute bottom-10 right-10 w-72 h-72 bg-purple-500/20 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '1s' }} />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Link to="/" className="inline-flex items-center gap-2 text-white/70 hover:text-white transition-colors mb-8">
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Link>
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20 pt-4">
          <div className="text-center">
            <div className="flex justify-center mb-6">
              <div className="w-20 h-20 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center border border-white/20 shadow-2xl">
                <Shield className="w-10 h-10 text-white" />
              </div>
            </div>
            <h1 className="text-4xl sm:text-6xl font-display font-bold text-white mb-4">
              Privacy Policy
            </h1>
            <p className="text-lg sm:text-xl text-white/80 max-w-2xl mx-auto">
              Your privacy is important to us. Learn how Royal Banjara Studio collects, uses, and protects your data.
            </p>
            <Badge className="mt-6 bg-white/20 text-white border-0 text-sm px-4 py-1">
              Last Updated: {lastUpdated}
            </Badge>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Intro */}
        <Card className="glass-morphism border-blue-500/20 mb-10 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 to-purple-500/5" />
          <CardContent className="relative p-6 sm:p-8">
            <div className="flex items-start gap-4">
              <Lock className="w-6 h-6 text-blue-400 flex-shrink-0 mt-1" />
              <div>
                <h2 className="text-xl font-bold text-white mb-2">Our Commitment to Privacy</h2>
                <p className="text-gray-300 leading-relaxed">
                  Royal Banjara Studio ("we", "us", "our") is committed to protecting and respecting your privacy. 
                  This Privacy Policy explains how we collect, use, store, and protect your personal information when you use 
                  our music distribution platform and related services. By using our platform, you agree to the practices described here.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Sections */}
        {sections.map((section, idx) => (
          <Card key={idx} className="glass-morphism border-white/10 mb-6 overflow-hidden group hover:border-white/20 transition-all">
            <div className={`h-1 bg-gradient-to-r ${section.gradient}`} />
            <div className="p-6 sm:p-8">
              <div className="flex items-center gap-4 mb-6">
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${section.gradient} flex items-center justify-center shadow-lg`}>
                  <section.icon className="w-6 h-6 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-white">{section.title}</h2>
              </div>
              <div className="space-y-4">
                {section.items.map((item, itemIdx) => (
                  <div key={itemIdx} className="flex items-start gap-3 p-4 bg-white/5 rounded-xl hover:bg-white/8 transition-colors">
                    <div className="w-2 h-2 rounded-full bg-gradient-to-r from-purple-400 to-pink-400 mt-2 flex-shrink-0" />
                    <div>
                      <h3 className="text-white font-semibold text-sm mb-1">{item.subtitle}</h3>
                      <p className="text-gray-400 text-sm leading-relaxed">{item.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        ))}

        {/* Contact */}
        <Card className="glass-morphism border-purple-500/20 mb-8 overflow-hidden">
          <div className="h-1 bg-gradient-to-r from-purple-500 to-pink-500" />
          <CardContent className="p-6 sm:p-8">
            <div className="flex items-center gap-3 mb-4">
              <Mail className="w-6 h-6 text-purple-400" />
              <h2 className="text-xl font-bold text-white">Contact Us About Privacy</h2>
            </div>
            <p className="text-gray-300 leading-relaxed mb-4">
              If you have questions about this Privacy Policy or wish to exercise your data rights, contact us:
            </p>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="p-4 bg-white/5 rounded-xl">
                <p className="text-gray-400 text-sm">Email</p>
                <a href="mailto:support@rbstudiosmusic.site" className="text-purple-400 hover:text-purple-300 transition-colors font-medium">
                  support@rbstudiosmusic.site
                </a>
              </div>
              <div className="p-4 bg-white/5 rounded-xl">
                <p className="text-gray-400 text-sm">Response Time</p>
                <p className="text-white font-medium">Within 48 hours</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Links */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { to: '/terms', title: 'Terms of Service', desc: 'Service terms & conditions' },
            { to: '/content-policy', title: 'Content Policy', desc: 'Content guidelines' },
            { to: '/cookie-policy', title: 'Cookie Policy', desc: 'Cookie usage details' },
            { to: '/licenses', title: 'Licenses', desc: 'Software licenses' },
          ].map((link) => (
            <Link key={link.to} to={link.to} className="glass-morphism border-white/10 hover:border-purple-500/30 p-5 rounded-xl transition-all hover:scale-[1.02] group">
              <h3 className="text-white font-medium mb-1 group-hover:text-purple-400 transition-colors">{link.title}</h3>
              <p className="text-gray-400 text-sm">{link.desc}</p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicy;
