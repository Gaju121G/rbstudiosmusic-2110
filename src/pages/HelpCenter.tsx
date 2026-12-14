// @ts-nocheck
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  HelpCircle, MessageCircle, Mail, Phone, Search, ChevronDown, ChevronUp,
  BookOpen, Users, Shield, CreditCard, Upload, Play, DollarSign, 
  FileText, Settings, AlertCircle, CheckCircle, Music, Video
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { LucideIcon } from 'lucide-react';

interface FAQItem {
  id: string;
  question: string;
  answer: string;
  icon: LucideIcon;
  category: string;
}

const faqData: FAQItem[] = [
  // Getting Started
  {
    id: 'gs1',
    question: 'How do I create an account?',
    answer: 'Click on "Get Started" button, enter your email, create a password, and fill in your basic artist information. You\'ll receive a verification email to confirm your account.',
    icon: Users,
    category: 'Getting Started'
  },
  {
    id: 'gs2',
    question: 'What documents do I need for KYC verification?',
    answer: 'You\'ll need a government-issued ID (Aadhaar card, PAN card, or Passport), a recent photograph, and proof of address. The verification process usually takes 24-48 hours.',
    icon: Shield,
    category: 'Getting Started'
  },
  {
    id: 'gs3',
    question: 'How do I complete my profile?',
    answer: 'Go to Settings > Profile, add your artist name, bio, profile picture, and social media links. A complete profile helps fans discover you and increases your credibility.',
    icon: Settings,
    category: 'Getting Started'
  },

  // Music Distribution
  {
    id: 'md1',
    question: 'How do I upload my first song?',
    answer: 'Navigate to Dashboard > Upload Music. Select your audio file (WAV or FLAC recommended, minimum 16-bit, 44.1kHz), add artwork (3000x3000px JPG), fill in metadata (title, artist name, genre), and submit. Our team reviews within 48 hours.',
    icon: Upload,
    category: 'Music Distribution'
  },
  {
    id: 'md2',
    question: 'Which music platforms will my music be available on?',
    answer: 'We distribute to 150+ DSPs including Spotify, Apple Music, YouTube Music, Amazon Music, Deezer, Tidal, JioSaavn, Gaana, Wynk, and many more worldwide platforms.',
    icon: Music,
    category: 'Music Distribution'
  },
  {
    id: 'md3',
    question: 'How long does it take for my music to go live?',
    answer: 'After approval, most platforms go live within 5-7 business days. Spotify and Apple Music are usually fastest (2-3 days). Some platforms may take up to 14 days.',
    icon: Play,
    category: 'Music Distribution'
  },
  {
    id: 'md4',
    question: 'Can I upload cover songs or remixes?',
    answer: 'Cover songs require a mechanical license. Remixes require permission from the original rights holder. We offer cover song licensing services for a small fee. Unauthorized covers may be rejected.',
    icon: FileText,
    category: 'Music Distribution'
  },
  {
    id: 'md5',
    question: 'What audio format and quality should I use?',
    answer: 'We recommend WAV (16-bit or 24-bit, 44.1kHz) for best quality. Minimum acceptable format is MP3 (320kbps, 44.1kHz). Higher quality ensures better sound across all platforms.',
    icon: Music,
    category: 'Music Distribution'
  },
  {
    id: 'md6',
    question: 'Can I distribute music videos?',
    answer: 'Yes! We offer music video distribution to YouTube, Vevo, and other video platforms. Navigate to Dashboard > Video Distribution to upload your video files.',
    icon: Video,
    category: 'Music Distribution'
  },

  // Royalties & Payments
  {
    id: 'rp1',
    question: 'When do I receive royalty payments?',
    answer: 'Royalties are paid monthly once your earnings reach ₹500 minimum threshold. Payments are processed between 15th-20th of each month for the previous month\'s earnings.',
    icon: DollarSign,
    category: 'Royalties & Payments'
  },
  {
    id: 'rp2',
    question: 'What payment methods are available?',
    answer: 'We support Bank Transfer (NEFT/IMPS/RTGS), UPI, and PayPal. International artists can receive payments via Wise or PayPal. Add your payment details in Settings > Payment Methods.',
    icon: CreditCard,
    category: 'Royalties & Payments'
  },
  {
    id: 'rp3',
    question: 'How are royalties calculated?',
    answer: 'Royalties are based on streaming revenue from each platform. Rates vary by platform, country, and subscription type. You earn 85% of all revenue collected - one of the highest rates in the industry.',
    icon: DollarSign,
    category: 'Royalties & Payments'
  },
  {
    id: 'rp4',
    question: 'Can I track my earnings in real-time?',
    answer: 'Yes! Dashboard > Analytics shows real-time streaming data from all platforms. Updated daily, you can see which songs are performing best and where your streams are coming from.',
    icon: Play,
    category: 'Royalties & Payments'
  },

  // Content Protection
  {
    id: 'cp1',
    question: 'How do Content ID and copyright protection work?',
    answer: 'We automatically register your music with YouTube Content ID, earning you money when others use your music in their videos. We also monitor for unauthorized uploads and issue takedowns on your behalf.',
    icon: Shield,
    category: 'Content Protection'
  },
  {
    id: 'cp2',
    question: 'Someone uploaded my music without permission. What should I do?',
    answer: 'Go to Dashboard > Takedowns and submit a copyright infringement claim. Provide the infringing URL and proof of ownership. We handle the takedown process within 24-48 hours.',
    icon: AlertCircle,
    category: 'Content Protection'
  },
  {
    id: 'cp3',
    question: 'Do I retain copyright to my music?',
    answer: 'Absolutely! You retain 100% copyright ownership of your music. We only have the right to distribute it on your behalf. You can cancel anytime and your music remains yours.',
    icon: CheckCircle,
    category: 'Content Protection'
  },

  // Account & Settings
  {
    id: 'as1',
    question: 'How do I change my email or password?',
    answer: 'Go to Settings > Account Settings. You can update your email (requires verification) and change your password. Use a strong password with uppercase, lowercase, numbers, and symbols.',
    icon: Settings,
    category: 'Account & Settings'
  },
  {
    id: 'as2',
    question: 'Can I have multiple artists under one account?',
    answer: 'Yes! Upgrade to our Label plan to manage multiple artists. Each artist gets their own profile and you can split royalties automatically. Perfect for labels and management companies.',
    icon: Users,
    category: 'Account & Settings'
  },
  {
    id: 'as3',
    question: 'How do I delete my account?',
    answer: 'Contact support through the Contact Us page. We\'ll process your deletion request within 30 days. Note: Your music will be removed from all platforms and you\'ll forfeit any pending royalties.',
    icon: AlertCircle,
    category: 'Account & Settings'
  },

  // Technical Issues
  {
    id: 'ti1',
    question: 'My upload is stuck. What should I do?',
    answer: 'First, check your file meets requirements (WAV/FLAC, under 200MB). Try clearing browser cache, using a different browser, or checking your internet connection. If issues persist, contact support with your upload ID.',
    icon: Upload,
    category: 'Technical Issues'
  },
  {
    id: 'ti2',
    question: 'The app is loading slowly or showing errors.',
    answer: 'Try clearing your browser cache and cookies. Ensure you\'re using a modern browser (Chrome, Firefox, Safari, Edge). Check our status page at status.royalbanjarastudio.com for platform updates.',
    icon: AlertCircle,
    category: 'Technical Issues'
  },
];

const HelpCenter = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [openCategory, setOpenCategory] = useState<string | null>(null);
  const [openFaq, setOpenFaq] = useState<string | null>(null);

  const categories = Array.from(new Set(faqData.map(faq => faq.category)));

  const filteredFAQs = faqData.filter(faq =>
    faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
    faq.answer.toLowerCase().includes(searchQuery.toLowerCase()) ||
    faq.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const toggleCategory = (category: string) => {
    setOpenCategory(openCategory === category ? null : category);
    setOpenFaq(null);
  };

  const toggleFaq = (id: string) => {
    setOpenFaq(openFaq === id ? null : id);
  };

  const supportOptions = [
    {
      icon: MessageCircle,
      title: 'Live Chat',
      description: 'Chat with our support team',
      action: 'Start Chat',
      color: 'blue',
      available: '24/7'
    },
    {
      icon: Mail,
      title: 'Email Support',
      description: 'support@rbstudiosmusic.site',
      action: 'Send Email',
      color: 'purple',
      available: 'Response in 24h'
    },
    {
      icon: Phone,
      title: 'Phone Support',
      description: '+91 98765 43210',
      action: 'Call Now',
      color: 'green',
      available: 'Mon-Fri, 9AM-6PM'
    },
  ];

  const quickLinks = [
    { title: 'Upload Guidelines', href: '/dashboard/song-uploading-guidelines', icon: Upload },
    { title: 'DSP Release Times', href: '/dashboard/song-live-dsps', icon: Play },
    { title: 'Video Distribution', href: '/dashboard/video-distribution', icon: Video },
    { title: 'Content Protection', href: '/dashboard/copyright', icon: Shield },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-950 via-gray-900 to-black">
      {/* Header */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 animate-gradient-x" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(255,255,255,0.1),transparent)]" />
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center">
            <div className="flex justify-center mb-6">
              <div className="w-20 h-20 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center animate-float">
                <HelpCircle className="w-10 h-10 text-white" />
              </div>
            </div>
            <h1 className="text-4xl sm:text-5xl font-display font-bold text-white mb-4 animate-fade-in">
              Help Center
            </h1>
            <p className="text-xl text-white/80 max-w-2xl mx-auto mb-8">
              Find answers, tutorials, and support for all your music distribution needs
            </p>

            {/* Search Bar */}
            <div className="max-w-2xl mx-auto relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <Input
                type="text"
                placeholder="Search for help articles, FAQs, and topics..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 pr-4 py-4 bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl text-white placeholder:text-gray-400 focus:border-white/40 focus:ring-2 focus:ring-white/20"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Support Options */}
        <div className="grid sm:grid-cols-3 gap-6 mb-12">
          {supportOptions.map((option, index) => (
            <Card
              key={index}
              className="glass-morphism border-white/10 hover:border-white/20 transition-all duration-300 hover:scale-[1.02] group cursor-pointer animate-slideIn"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <CardContent className="p-6 text-center">
                <div className={`w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-${option.color}-500/30 to-${option.color}-600/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <option.icon className={`w-8 h-8 text-${option.color}-400`} />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">{option.title}</h3>
                <p className="text-gray-400 mb-3">{option.description}</p>
                <Badge className="bg-white/10 text-white/80 border-0 mb-4">{option.available}</Badge>
                <Button className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
                  {option.action}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Quick Links */}
        <Card className="glass-morphism border-white/10 mb-12">
          <CardContent className="p-6">
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
              <BookOpen className="w-6 h-6 text-blue-400" />
              Quick Links
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {quickLinks.map((link, index) => (
                <Link
                  key={index}
                  to={link.href}
                  className="flex items-center gap-3 p-4 bg-white/5 hover:bg-white/10 rounded-xl transition-colors group"
                >
                  <link.icon className="w-5 h-5 text-purple-400 group-hover:scale-110 transition-transform" />
                  <span className="text-white group-hover:text-purple-300 transition-colors">{link.title}</span>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* FAQ Section */}
        <div className="space-y-4">
          <h2 className="text-3xl font-bold text-white mb-8 flex items-center gap-3">
            <HelpCircle className="w-8 h-8 text-purple-400" />
            Frequently Asked Questions
          </h2>

          {searchQuery && filteredFAQs.length === 0 && (
            <Card className="glass-morphism border-white/10">
              <CardContent className="p-12 text-center">
                <Search className="w-16 h-16 text-gray-500 mx-auto mb-4" />
                <p className="text-gray-400 text-lg">No results found for "{searchQuery}"</p>
                <p className="text-gray-500 mt-2">Try different keywords or browse categories below</p>
              </CardContent>
            </Card>
          )}

          {categories.map((category, categoryIndex) => {
            const categoryFAQs = searchQuery 
              ? filteredFAQs.filter(faq => faq.category === category)
              : faqData.filter(faq => faq.category === category);

            if (categoryFAQs.length === 0) return null;

            return (
              <Card
                key={category}
                className="glass-morphism border-white/10 overflow-hidden animate-slideIn"
                style={{ animationDelay: `${categoryIndex * 100}ms` }}
              >
                <button
                  onClick={() => toggleCategory(category)}
                  className="w-full p-6 flex items-center justify-between hover:bg-white/5 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500/30 to-pink-500/20 flex items-center justify-center">
                      <BookOpen className="w-5 h-5 text-purple-400" />
                    </div>
                    <h3 className="text-xl font-bold text-white">{category}</h3>
                    <Badge className="bg-purple-500/20 text-purple-400 border-purple-500/30">
                      {categoryFAQs.length} articles
                    </Badge>
                  </div>
                  {openCategory === category ? (
                    <ChevronUp className="w-6 h-6 text-white" />
                  ) : (
                    <ChevronDown className="w-6 h-6 text-white" />
                  )}
                </button>

                {openCategory === category && (
                  <div className="border-t border-white/10">
                    {categoryFAQs.map((faq, faqIndex) => (
                      <div key={faq.id} className="border-b border-white/5 last:border-b-0">
                        <button
                          onClick={() => toggleFaq(faq.id)}
                          className="w-full p-5 flex items-start gap-4 hover:bg-white/5 transition-colors text-left"
                        >
                          <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center flex-shrink-0 mt-1">
                            <faq.icon className="w-4 h-4 text-blue-400" />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center justify-between">
                              <h4 className="text-white font-medium">{faq.question}</h4>
                              {openFaq === faq.id ? (
                                <ChevronUp className="w-5 h-5 text-gray-400 flex-shrink-0 ml-2" />
                              ) : (
                                <ChevronDown className="w-5 h-5 text-gray-400 flex-shrink-0 ml-2" />
                              )}
                            </div>
                            {openFaq === faq.id && (
                              <div className="mt-3 text-gray-400 animate-fade-in">
                                {faq.answer}
                              </div>
                            )}
                          </div>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            );
          })}
        </div>

        {/* Contact CTA */}
        <Card className="glass-morphism border-gradient-to-r from-blue-500/20 to-purple-500/20 mt-12">
          <CardContent className="p-12 text-center">
            <MessageCircle className="w-16 h-16 text-blue-400 mx-auto mb-6" />
            <h2 className="text-3xl font-bold text-white mb-4">Still need help?</h2>
            <p className="text-gray-400 text-lg mb-8 max-w-2xl mx-auto">
              Our support team is here to assist you. Reach out and we'll get back to you within 24 hours.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/contact">
                <Button size="lg" className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
                  <MessageCircle className="w-5 h-5 mr-2" />
                  Contact Us
                </Button>
              </Link>
              <Link to="/dashboard/support">
                <Button size="lg" variant="outline" className="border-white/20 text-white hover:bg-white/10">
                  Submit a Request
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default HelpCenter;
