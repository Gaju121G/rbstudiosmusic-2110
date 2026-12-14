// @ts-nocheck
import { Card, CardContent } from '@/components/ui/card';
import { FileText, CheckCircle, XCircle, AlertTriangle, Gavel, Scale, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';

const TermsOfService = () => {
  const lastUpdated = 'January 27, 2026';

  const sections = [
    {
      icon: FileText,
      title: 'Acceptance of Terms',
      color: 'blue',
      content: [
        'By accessing or using Royal Banjara Studio services, you agree to be bound by these Terms of Service',
        'If you do not agree to these terms, please do not use our platform',
        'We reserve the right to modify these terms at any time with notice to users',
        'Continued use after modifications constitutes acceptance of updated terms'
      ]
    },
    {
      icon: Users,
      title: 'Account Registration & Responsibilities',
      color: 'purple',
      content: [
        'You must be at least 16 years old to create an account',
        'You must provide accurate, complete, and current information during registration',
        'You are responsible for maintaining the confidentiality of your account credentials',
        'You are responsible for all activities that occur under your account',
        'You must notify us immediately of any unauthorized use of your account',
        'One person or entity may not maintain more than one free account'
      ]
    },
    {
      icon: CheckCircle,
      title: 'Service Description',
      color: 'green',
      content: [
        'Royal Banjara Studio provides music distribution services to digital service providers (DSPs)',
        'We distribute your music to 150+ platforms including Spotify, Apple Music, YouTube Music, and others',
        'We do not guarantee placement on any specific platform or timing of releases',
        'We reserve the right to suspend or terminate service for violations of these terms',
        'Premium features may require additional fees as outlined in our Pricing page'
      ]
    },
    {
      icon: Gavel,
      title: 'User Obligations & Conduct',
      color: 'orange',
      content: [
        'You must own or have obtained all necessary rights to the music you upload',
        'You must not upload content that is illegal, harmful, defamatory, or violates third-party rights',
        'You must not attempt to circumvent any technical measures we use to protect the service',
        'You must not use automated systems to access the service without permission',
        'You must not interfere with or disrupt the service or servers connected to the service',
        'You must not impersonate any person or entity or misrepresent your affiliation'
      ]
    },
    {
      icon: AlertTriangle,
      title: 'Content Standards',
      color: 'red',
      content: [
        'All content must comply with copyright laws and platform guidelines',
        'Explicit content must be marked appropriately with explicit tags',
        'Hate speech, harassment, or discriminatory content is strictly prohibited',
        'Content promoting violence, illegal activities, or extremism is prohibited',
        'Misleading metadata (fake artists, fake songs) is not allowed',
        'We reserve the right to reject or remove any content that violates these standards'
      ]
    },
    {
      icon: Scale,
      title: 'Intellectual Property Rights',
      color: 'teal',
      content: [
        'You retain 100% ownership of your music copyright',
        'You grant us a non-exclusive, worldwide license to distribute your music to DSPs',
        'You represent and warrant that you have all necessary rights to distribute your music',
        'We use Content ID systems to protect your content on YouTube and other platforms',
        'You agree to indemnify us for any claims arising from copyright infringement',
        'Cover songs require proper mechanical licenses'
      ]
    },
    {
      icon: CheckCircle,
      title: 'Payments & Royalties',
      color: 'green',
      content: [
        'Royalties are calculated based on streaming revenue from DSPs',
        'You earn 85% of all revenue collected (highest in the industry)',
        'Minimum withdrawal threshold is ₹500 for bank transfer, ₹1000 for international transfers',
        'Payments are processed monthly between 15th-20th for the previous month\'s earnings',
        'Taxes may be deducted as per applicable laws (TDS for Indian users)',
        'We reserve the right to adjust earnings if DSPs report corrections'
      ]
    },
    {
      icon: XCircle,
      title: 'Termination',
      color: 'red',
      content: [
        'You may terminate your account at any time through Settings or by contacting support',
        'We reserve the right to suspend or terminate accounts for violations of these terms',
        'Upon termination, your music will be removed from all DSPs within 14 days',
        'You forfeit any pending royalties if terminated for fraud or violation',
        'Certain provisions survive termination including payment obligations and indemnification',
        'We are not liable for any loss resulting from account termination'
      ]
    },
    {
      icon: AlertTriangle,
      title: 'Limitation of Liability',
      color: 'yellow',
      content: [
        'Our liability is limited to the amount of fees paid by you in the last 12 months',
        'We are not liable for indirect, incidental, special, or consequential damages',
        'We are not liable for DSP actions, delays, or rejections beyond our control',
        'We are not liable for data loss, though we use industry-standard security measures',
        'We do not guarantee uninterrupted or error-free service',
        'We are not responsible for third-party services or platforms we integrate with'
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-950 via-gray-900 to-black">
      {/* Header */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-purple-600 via-pink-600 to-red-600 animate-gradient-x" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(255,255,255,0.1),transparent)]" />
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center">
            <div className="flex justify-center mb-6">
              <div className="w-20 h-20 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center animate-float">
                <Gavel className="w-10 h-10 text-white" />
              </div>
            </div>
            <h1 className="text-4xl sm:text-5xl font-display font-bold text-white mb-4 animate-fade-in">
              Terms of Service
            </h1>
            <p className="text-xl text-white/80 max-w-2xl mx-auto">
              Please read these terms carefully before using our platform.
            </p>
            <Badge className="mt-6 bg-white/20 text-white border-0">
              Last Updated: {lastUpdated}
            </Badge>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Agreement Banner */}
        <Card className="glass-morphism border-yellow-500/30 mb-8">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <AlertTriangle className="w-6 h-6 text-yellow-400 flex-shrink-0 mt-1" />
              <div>
                <h2 className="text-xl font-bold text-white mb-2">Important Legal Agreement</h2>
                <p className="text-gray-300 leading-relaxed">
                  This Terms of Service agreement governs your use of Royal Banjara Studio. By creating an account or using our services, 
                  you acknowledge that you have read, understood, and agree to be bound by these terms. If you do not agree, please do not use our platform.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Terms Sections */}
        {sections.map((section, sectionIndex) => (
          <Card
            key={sectionIndex}
            className="glass-morphism border-white/10 mb-6 overflow-hidden animate-slideIn"
            style={{ animationDelay: `${sectionIndex * 100}ms` }}
          >
            <div className="p-6 border-b border-white/10">
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br from-${section.color}-500/30 to-${section.color}-600/20 flex items-center justify-center`}>
                  <section.icon className={`w-6 h-6 text-${section.color}-400`} />
                </div>
                <h2 className="text-2xl font-bold text-white">{section.title}</h2>
              </div>
            </div>
            <div className="p-6">
              <ul className="space-y-3">
                {section.content.map((item, itemIndex) => (
                  <li key={itemIndex} className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                    <span className="text-gray-300 leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Card>
        ))}

        {/* Additional Clauses */}
        <Card className="glass-morphism border-white/10 mb-8">
          <CardContent className="p-8">
            <h2 className="text-2xl font-bold text-white mb-6">Additional Provisions</h2>
            
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-white mb-3">Governing Law</h3>
                <p className="text-gray-300 leading-relaxed">
                  These terms are governed by the laws of India. Any disputes shall be subject to the exclusive jurisdiction of 
                  courts in Mumbai, Maharashtra, India.
                </p>
              </div>

              <div className="w-full h-px bg-white/10" />

              <div>
                <h3 className="text-lg font-semibold text-white mb-3">Dispute Resolution</h3>
                <p className="text-gray-300 leading-relaxed">
                  We encourage users to contact us first to resolve any disputes. If unresolved, disputes may be resolved through 
                  binding arbitration in accordance with the Arbitration and Conciliation Act, 1996.
                </p>
              </div>

              <div className="w-full h-px bg-white/10" />

              <div>
                <h3 className="text-lg font-semibold text-white mb-3">Severability</h3>
                <p className="text-gray-300 leading-relaxed">
                  If any provision of these terms is found to be unenforceable or invalid, the remaining provisions will continue 
                  in full force and effect.
                </p>
              </div>

              <div className="w-full h-px bg-white/10" />

              <div>
                <h3 className="text-lg font-semibold text-white mb-3">Entire Agreement</h3>
                <p className="text-gray-300 leading-relaxed">
                  These Terms of Service, along with our Privacy Policy and Content Policy, constitute the entire agreement 
                  between you and Royal Banjara Studio regarding your use of our services.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Links */}
        <div className="grid sm:grid-cols-3 gap-4 mb-8">
          <Link to="/privacy" className="glass-morphism border-white/10 hover:border-white/20 p-6 rounded-xl transition-all hover:scale-[1.02]">
            <h3 className="text-white font-medium mb-2">Privacy Policy</h3>
            <p className="text-gray-400 text-sm">Learn how we protect your data</p>
          </Link>
          <Link to="/content-policy" className="glass-morphism border-white/10 hover:border-white/20 p-6 rounded-xl transition-all hover:scale-[1.02]">
            <h3 className="text-white font-medium mb-2">Content Policy</h3>
            <p className="text-gray-400 text-sm">Content guidelines & standards</p>
          </Link>
          <Link to="/contact" className="glass-morphism border-white/10 hover:border-white/20 p-6 rounded-xl transition-all hover:scale-[1.02]">
            <h3 className="text-white font-medium mb-2">Contact Us</h3>
            <p className="text-gray-400 text-sm">Get legal assistance</p>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default TermsOfService;
