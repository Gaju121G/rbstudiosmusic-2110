// @ts-nocheck
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/landing/Footer';
import { 
  Globe, 
  BarChart3, 
  Music, 
  DollarSign, 
  Shield, 
  Zap,
  Users,
  Headphones,
  TrendingUp,
  Clock,
  CheckCircle,
  Smartphone
} from 'lucide-react';

const features = [
  {
    icon: Globe,
    title: 'Global Distribution',
    description: 'Get your music on 150+ streaming platforms including Spotify, Apple Music, Amazon Music, YouTube Music, and more.',
    color: 'from-blue-500 to-cyan-500',
  },
  {
    icon: DollarSign,
    title: '100% Royalties',
    description: 'Keep all your streaming royalties. We only charge a small annual fee - no commission on your earnings.',
    color: 'from-green-500 to-emerald-500',
  },
  {
    icon: BarChart3,
    title: 'Real-Time Analytics',
    description: 'Track your streams, revenue, and audience demographics with detailed analytics and insights.',
    color: 'from-purple-500 to-pink-500',
  },
  {
    icon: Clock,
    title: 'Fast Release',
    description: 'Your music goes live within 24-48 hours. Schedule releases in advance for maximum impact.',
    color: 'from-orange-500 to-yellow-500',
  },
  {
    icon: Shield,
    title: 'Copyright Protection',
    description: 'We help protect your music with Content ID and takedown services across platforms.',
    color: 'from-red-500 to-pink-500',
  },
  {
    icon: Users,
    title: 'Fan Insights',
    description: 'Understand your audience with detailed listener demographics and geographic data.',
    color: 'from-indigo-500 to-purple-500',
  },
  {
    icon: Headphones,
    title: 'Playlist Pitching',
    description: 'Pitch your tracks to Spotify and Apple Music editorial playlists directly from your dashboard.',
    color: 'from-teal-500 to-cyan-500',
  },
  {
    icon: TrendingUp,
    title: 'Marketing Tools',
    description: 'Smart links, pre-save campaigns, and promotional tools to grow your audience.',
    color: 'from-pink-500 to-rose-500',
  },
  {
    icon: Smartphone,
    title: 'Mobile App',
    description: 'Manage your releases and track analytics on the go with our mobile app.',
    color: 'from-violet-500 to-purple-500',
  },
];

const platforms = [
  { name: 'Spotify', logo: '🎵' },
  { name: 'Apple Music', logo: '🍎' },
  { name: 'YouTube Music', logo: '▶️' },
  { name: 'Amazon Music', logo: '📦' },
  { name: 'Tidal', logo: '🌊' },
  { name: 'Deezer', logo: '🎧' },
  { name: 'JioSaavn', logo: '🎶' },
  { name: 'Gaana', logo: '🎤' },
  { name: 'Wynk', logo: '🎼' },
  { name: 'Instagram', logo: '📸' },
  { name: 'TikTok', logo: '🎬' },
  { name: 'Facebook', logo: '👤' },
];

const Features = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="pt-24 pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-morphism mb-6">
              <Zap className="w-4 h-4 text-purple-400" />
              <span className="text-sm text-gray-300">Everything you need to succeed</span>
            </div>
            <h1 className="font-display text-4xl md:text-6xl font-bold text-white mb-4">
              Powerful <span className="text-gradient">Features</span>
            </h1>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">
              All the tools you need to distribute, promote, and monetize your music worldwide.
            </p>
          </div>

          {/* Features Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-24">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="rounded-2xl glass-morphism p-6 hover:bg-white/5 transition-all duration-300 group"
              >
                <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <feature.icon className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">{feature.title}</h3>
                <p className="text-gray-400">{feature.description}</p>
              </div>
            ))}
          </div>

          {/* Platforms Section */}
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Distribute to <span className="text-gradient">150+ Platforms</span>
            </h2>
            <p className="text-gray-400 mb-8">
              Your music will be available on all major streaming services worldwide.
            </p>
          </div>

          <div className="grid grid-cols-3 md:grid-cols-6 gap-4 max-w-4xl mx-auto mb-24">
            {platforms.map((platform) => (
              <div
                key={platform.name}
                className="rounded-xl glass-morphism p-4 text-center hover:bg-white/10 transition-colors"
              >
                <div className="text-3xl mb-2">{platform.logo}</div>
                <p className="text-sm text-gray-400">{platform.name}</p>
              </div>
            ))}
          </div>

          {/* Process Section */}
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              How It <span className="text-gradient">Works</span>
            </h2>
          </div>

          <div className="grid md:grid-cols-4 gap-6 max-w-5xl mx-auto">
            {[
              { step: '1', title: 'Upload', desc: 'Upload your tracks with artwork and metadata' },
              { step: '2', title: 'Submit', desc: 'Choose platforms and set release date' },
              { step: '3', title: 'Review', desc: 'We review and deliver to stores' },
              { step: '4', title: 'Earn', desc: 'Go live and start earning royalties' },
            ].map((item) => (
              <div key={item.step} className="text-center">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center mx-auto mb-4 text-2xl font-bold text-white">
                  {item.step}
                </div>
                <h3 className="text-lg font-bold text-white mb-2">{item.title}</h3>
                <p className="text-gray-400 text-sm">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Features;
