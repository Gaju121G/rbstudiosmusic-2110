// @ts-nocheck
import { Link } from 'react-router-dom';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { 
  Headphones, 
  Music, 
  Play, 
  Globe, 
  TrendingUp, 
  CheckCircle, 
  Clock,
  Star,
  Award,
  Zap,
  ArrowRight,
  Spotify,
  Radio,
  Youtube,
  Disc,
  Info,
  Upload as UploadIcon
} from 'lucide-react';

const SongLiveDSPs = () => {
  const platforms = [
    {
      name: 'Spotify',
      icon: Play,
      color: 'green',
      description: 'World\'s largest music streaming platform',
      features: ['130M+ listeners', 'Playlist pitching', 'Spotify for Artists', 'Analytics dashboard'],
      reach: '180+ countries',
      payout: '$0.003 - $0.005 per stream'
    },
    {
      name: 'Apple Music',
      icon: Music,
      color: 'pink',
      description: 'Premium music streaming service',
      features: ['90M+ subscribers', 'Apple Music for Artists', 'Spatial Audio', 'Lossless quality'],
      reach: '167 countries',
      payout: '$0.007 - $0.01 per stream'
    },
    {
      name: 'YouTube Music',
      icon: Youtube,
      color: 'red',
      description: 'Video and music streaming combined',
      features: ['2B+ users', 'Content ID', 'Video monetization', 'Global reach'],
      reach: '100+ countries',
      payout: '$0.002 - $0.004 per stream'
    },
    {
      name: 'Amazon Music',
      icon: Disc,
      color: 'blue',
      description: 'Premium music streaming',
      features: ['55M+ customers', 'Prime Music', 'HD & Ultra HD', 'Alexa integration'],
      reach: '50+ countries',
      payout: '$0.004 - $0.007 per stream'
    },
    {
      name: 'JioSaavn',
      icon: Radio,
      color: 'purple',
      description: 'India\'s leading streaming platform',
      features: ['100M+ listeners', 'Regional content focus', 'Pro playlists', 'Artist programs'],
      reach: 'India primary',
      payout: '₹0.15 - ₹0.25 per stream'
    },
    {
      name: 'Gaana',
      icon: Headphones,
      color: 'orange',
      description: 'Popular Indian streaming service',
      features: ['150M+ users', 'Radio stations', 'Regional content', 'Gaana Plus'],
      reach: 'India primary',
      payout: '₹0.12 - ₹0.20 per stream'
    },
  ];

  const additionalPlatforms = [
    'Wynk Music',
    'Hungama Music',
    'iTunes Store',
    'Google Play Music',
    'Pandora',
    'Deezer',
    'Tidal',
    'Napster',
    'SoundCloud',
    'Mixcloud',
    'Audius',
    'Resso',
    'TikTok',
    'Instagram Music',
    'Facebook Music',
    'Snapchat Music',
  ];

  const benefits = [
    {
      icon: Globe,
      title: 'Global Distribution',
      description: 'Your music distributed to 150+ streaming platforms worldwide',
      color: 'blue'
    },
    {
      icon: TrendingUp,
      title: 'Maximum Reach',
      description: 'Access to billions of music listeners across all major platforms',
      color: 'green'
    },
    {
      icon: Award,
      title: 'Fair Royalties',
      description: 'Transparent royalty reporting and timely payments',
      color: 'yellow'
    },
    {
      icon: Clock,
      title: 'Fast Delivery',
      description: 'Your music live within 24-48 hours after approval',
      color: 'purple'
    },
    {
      icon: Star,
      title: 'Artist Tools',
      description: 'Access analytics, pitch to playlists, and grow your audience',
      color: 'pink'
    },
    {
      icon: Zap,
      title: 'Content Protection',
      description: 'Content ID protection and copyright management',
      color: 'orange'
    },
  ];

  const getColorClasses = (color: string) => {
    const colors = {
      green: 'from-green-500/20 to-emerald-500/20 border-green-500/30 text-green-400',
      pink: 'from-pink-500/20 to-rose-500/20 border-pink-500/30 text-pink-400',
      red: 'from-red-500/20 to-rose-500/20 border-red-500/30 text-red-400',
      blue: 'from-blue-500/20 to-cyan-500/20 border-blue-500/30 text-blue-400',
      purple: 'from-purple-500/20 to-violet-500/20 border-purple-500/30 text-purple-400',
      orange: 'from-orange-500/20 to-amber-500/20 border-orange-500/30 text-orange-400',
      yellow: 'from-yellow-500/20 to-amber-500/20 border-yellow-500/30 text-yellow-400',
    };
    return colors[color as keyof typeof colors] || colors.blue;
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 pb-10">
        {/* Header */}
        <div className="relative overflow-hidden rounded-2xl p-6 sm:p-8 bg-gradient-to-r from-purple-600 via-pink-600 to-orange-500 animate-gradient-x">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZX5Vbml0cz0idXNlclNwYWNlT25Vc2UiPjxwYXRoIGQ9Ik0gNDAgMCBMIDAgMCAwIDQwIiBmaWxsPSJub25lIiBzdHJva2U9IndoaXRlIiBzdHJva2Utb3BhY2l0eT0iMC4xIiBzdHJva2Utd2lkdGg9IjEiLz48L3BhdHRlcm4+PC9kZWZzPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9InVybCgjZ3JpZCkiLz48L3N2Zz4=')] opacity-30" />
          
          <div className="relative">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                <Headphones className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-display font-bold text-white">Your Music, Everywhere</h1>
                <p className="text-white/80 mt-1">Distribute to 150+ streaming platforms worldwide</p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <Link to="/dashboard/upload">
                <Button className="bg-white text-purple-600 hover:bg-white/90 shadow-lg font-semibold">
                  <Music className="w-4 h-4 mr-2" />
                  Upload Music
                </Button>
              </Link>
              <Link to="/dashboard/song-uploading-guidelines">
                <Button variant="outline" className="border-white/30 text-white hover:bg-white/10">
                  <Star className="w-4 h-4 mr-2" />
                  Upload Guidelines
                </Button>
              </Link>
            </div>
          </div>

          <div className="absolute top-4 right-4 opacity-20">
            <Globe className="w-24 h-24 text-white animate-float" />
          </div>
        </div>

        {/* Stats Banner */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Streaming Partners', value: '150+', icon: Globe, color: 'blue' },
            { label: 'Countries Covered', value: '180+', icon: Play, color: 'green' },
            { label: 'Total Listeners', value: '2B+', icon: Headphones, color: 'purple' },
            { label: 'Delivery Time', value: '24-48h', icon: Clock, color: 'orange' },
          ].map((stat, index) => (
            <Card 
              key={index}
              className={`glass-morphism border hover:scale-105 transition-all animate-slideIn ${getColorClasses(stat.color).replace('text-', 'border-').split(' ')[0]} bg-gradient-to-br`}
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <CardContent className="p-4 text-center">
                <stat.icon className={`w-8 h-8 ${getColorClasses(stat.color).split(' ')[2]} mx-auto mb-2`} />
                <p className="text-2xl font-bold text-white">{stat.value}</p>
                <p className="text-xs text-gray-400">{stat.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Major Platforms */}
        <div>
          <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
            <Star className="w-6 h-6 text-yellow-400" />
            Major Streaming Platforms
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {platforms.map((platform, index) => (
              <Card 
                key={index}
                className={`glass-morphism border hover:scale-[1.02] transition-all animate-slideIn ${getColorClasses(platform.color).replace('text-', 'border-').split(' ')[0]} bg-gradient-to-br`}
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <CardContent className="p-5">
                  <div className="flex items-center gap-3 mb-4">
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${getColorClasses(platform.color).replace('text-', '').replace('border-', 'from-').split(' ').slice(0, 2).join(' ')} flex items-center justify-center`}>
                      <platform.icon className={`w-6 h-6 ${getColorClasses(platform.color).split(' ')[2]}`} />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-white">{platform.name}</h3>
                      <p className="text-xs text-gray-400">{platform.reach}</p>
                    </div>
                  </div>
                  
                  <p className="text-sm text-gray-300 mb-4">{platform.description}</p>
                  
                  <div className="space-y-2 mb-4">
                    {platform.features.map((feature, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-xs">
                        <CheckCircle className="w-3 h-3 text-green-400 flex-shrink-0" />
                        <span className="text-gray-400">{feature}</span>
                      </div>
                    ))}
                  </div>
                  
                  <div className="p-3 bg-white/5 rounded-lg">
                    <p className="text-xs text-gray-500">Payout Range</p>
                    <p className="text-sm font-semibold text-green-400">{platform.payout}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Benefits */}
        <div>
          <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
            <Award className="w-6 h-6 text-purple-400" />
            Why Choose Royal Banjara Studios?
          </h2>
          <div className="grid md:grid-cols-3 gap-6">
            {benefits.map((benefit, index) => (
              <Card 
                key={index}
                className={`glass-morphism border hover:scale-105 transition-all animate-slideIn ${getColorClasses(benefit.color).replace('text-', 'border-').split(' ')[0]} bg-gradient-to-br`}
                style={{ animationDelay: `${index * 50 + 300}ms` }}
              >
                <CardContent className="p-6 text-center">
                  <div className={`w-14 h-14 mx-auto rounded-xl bg-gradient-to-br ${getColorClasses(benefit.color).replace('text-', '').replace('border-', 'from-').split(' ').slice(0, 2).join(' ')} flex items-center justify-center mb-4`}>
                    <benefit.icon className={`w-7 h-7 ${getColorClasses(benefit.color).split(' ')[2]}`} />
                  </div>
                  <h3 className="text-lg font-bold text-white mb-2">{benefit.title}</h3>
                  <p className="text-sm text-gray-400">{benefit.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Additional Platforms */}
        <Card className="glass-morphism border-white/10 animate-slideIn" style={{ animationDelay: '400ms' }}>
          <CardContent className="p-6">
            <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <Play className="w-5 h-5 text-purple-400" />
              More Platforms We Distribute To
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
              {additionalPlatforms.map((platform, index) => (
                <div 
                  key={index}
                  className="p-3 bg-white/5 rounded-lg text-center hover:bg-white/10 transition-colors animate-slideIn"
                  style={{ animationDelay: `${index * 20 + 450}ms` }}
                >
                  <Headphones className="w-5 h-5 text-gray-400 mx-auto mb-2" />
                  <p className="text-xs text-gray-300">{platform}</p>
                </div>
              ))}
            </div>
            <p className="text-center text-gray-500 text-sm mt-4">+ 130+ more platforms worldwide</p>
          </CardContent>
        </Card>

        {/* CTA Section */}
        <Card className="glass-morphism border-purple-500/30 bg-gradient-to-r from-purple-500/10 to-pink-500/10 animate-slideIn" style={{ animationDelay: '500ms' }}>
          <CardContent className="p-8 text-center">
            <Music className="w-16 h-16 text-purple-400 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-white mb-2">Ready to Go Global?</h3>
            <p className="text-gray-400 mb-6">Upload your music and reach millions of listeners worldwide!</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/dashboard/upload">
                <Button className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700">
                  <UploadIcon className="w-4 h-4 mr-2" />
                  Start Distribution
                </Button>
              </Link>
              <Link to="/dashboard/song-uploading-guidelines">
                <Button variant="outline" className="border-white/20 hover:bg-white/5">
                  <Star className="w-4 h-4 mr-2" />
                  View Guidelines
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Info Note */}
        <Card className="glass-morphism border-blue-500/30 bg-blue-500/5 animate-slideIn" style={{ animationDelay: '550ms' }}>
          <CardContent className="p-5">
            <div className="flex items-start gap-3">
              <Info className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="text-white font-semibold mb-1">Important Note</h4>
                <p className="text-sm text-gray-400">
                  Delivery time may vary by platform. Most platforms go live within 24-48 hours after approval. Some platforms may take up to 7 days for processing. You'll receive email notifications when your music goes live on each platform.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default SongLiveDSPs;
