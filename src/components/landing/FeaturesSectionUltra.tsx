// @ts-nocheck
import { Upload, ChartBar, Globe, Shield, Zap, Users, TrendingUp, Award, Sparkles } from 'lucide-react';

const features = [
  {
    icon: Upload,
    title: 'Easy Upload',
    description: 'Upload your tracks in minutes with our intuitive interface. Support for all major audio formats.',
    gradient: 'from-purple-500 to-blue-500',
  },
  {
    icon: Globe,
    title: 'Global Distribution',
    description: 'Distribute to 150+ platforms including Spotify, Apple Music, Amazon, YouTube Music, and more.',
    gradient: 'from-blue-500 to-cyan-500',
  },
  {
    icon: ChartBar,
    title: 'Real-time Analytics',
    description: 'Track your streams, earnings, and audience growth with detailed analytics and insights.',
    gradient: 'from-cyan-500 to-green-500',
  },
  {
    icon: Shield,
    title: 'Rights Management',
    description: 'Protect your music with content ID and copyright management across all platforms.',
    gradient: 'from-green-500 to-yellow-500',
  },
  {
    icon: Zap,
    title: 'Fast Payouts',
    description: 'Receive your royalties monthly with transparent reporting and multiple payment options.',
    gradient: 'from-yellow-500 to-orange-500',
  },
  {
    icon: Users,
    title: 'Artist Services',
    description: 'Access marketing tools, playlist pitching, and promotional support to grow your career.',
    gradient: 'from-orange-500 to-pink-500',
  }
];

const FeaturesSectionUltra = () => {
  return (
    <section className="py-16 sm:py-24 relative overflow-hidden">
      {/* Enhanced Animated Background */}
      <div className="absolute inset-0">
        <div className="absolute top-0 left-1/4 w-72 h-72 bg-purple-600/20 rounded-full blur-[100px] animate-pulse" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-pink-600/20 rounded-full blur-[120px] animate-pulse delay-700" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-cyan-500/10 rounded-full blur-[150px] animate-pulse delay-300" />
        <div className="absolute top-1/4 right-1/4 w-64 h-64 bg-yellow-500/10 rounded-full blur-[80px] animate-pulse delay-1000" />
      </div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        {/* Section Header with Enhanced Badge */}
        <div className="text-center mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-morphism mb-6 border border-purple-500/30 hover:border-purple-400/50 transition-all cursor-default group">
            <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse" />
            <Zap className="w-4 h-4 text-purple-400 group-hover:scale-110 transition-transform" />
            <span className="text-sm text-gray-300">Professional Tools</span>
            <Sparkles className="w-4 h-4 text-yellow-400 animate-pulse" />
          </div>
          
          <h2 className="text-responsive-3xl sm:text-4xl md:text-5xl font-bold text-white mb-4 leading-tight">
            Everything You Need to
            <span className="block mt-2 bg-gradient-to-r from-purple-400 via-pink-500 to-cyan-400 bg-clip-text text-transparent animate-gradient"> 
              Succeed in Music
            </span>
          </h2>
          
          <p className="text-responsive-base sm:text-xl text-gray-400 max-w-2xl mx-auto">
            Professional tools and services to help you distribute, promote, and monetize your music worldwide.
          </p>
        </div>

        {/* Features Grid with Enhanced Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {features.map((feature, index) => (
            <div
              key={feature.title}
              className="relative group cursor-pointer"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              {/* Glow Effect */}
              <div className={`absolute inset-0 bg-gradient-to-r ${feature.gradient} rounded-2xl blur-xl opacity-0 group-hover:opacity-30 transition-opacity duration-500`} />
              
              {/* Card */}
              <div className="relative p-6 sm:p-8 rounded-2xl glass-morphism border border-white/10 hover:border-white/30 transition-all duration-300 hover:scale-[1.03] hover:-translate-y-1 group-hover:shadow-xl">
                {/* Icon with Enhanced Background */}
                <div className={`relative w-14 h-14 sm:w-16 sm:h-16 rounded-xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center mb-5 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 shadow-lg`}>
                  <feature.icon className="w-7 h-7 sm:w-8 sm:h-8 text-white" />
                  {/* Sparkle Effect */}
                  <div className={`absolute inset-0 bg-gradient-to-br ${feature.gradient} rounded-xl opacity-0 group-hover:opacity-50 blur-md transition-opacity duration-300`} />
                </div>
                
                {/* Content */}
                <h3 className="text-lg sm:text-xl font-bold text-white mb-2 group-hover:bg-gradient-to-r group-hover:from-purple-400 group-hover:to-pink-400 group-hover:bg-clip-text group-hover:text-transparent transition-all">
                  {feature.title}
                </h3>
                <p className="text-sm sm:text-base text-gray-400 leading-relaxed group-hover:text-gray-300 transition-colors">
                  {feature.description}
                </p>
                
                {/* Bottom Gradient Line */}
                <div className={`absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r ${feature.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-b-2xl`} />
                
                {/* Arrow Indicator */}
                <div className={`absolute top-4 right-4 w-8 h-8 rounded-full bg-gradient-to-r ${feature.gradient} flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300`}>
                  <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Enhanced Bottom Stats */}
        <div className="mt-12 sm:mt-16 flex flex-wrap justify-center gap-6 sm:gap-12">
          {[
            { icon: TrendingUp, value: '99.9%', label: 'Uptime', gradient: 'from-green-500 to-emerald-500' },
            { icon: Award, value: '24/7', label: 'Support', gradient: 'from-purple-500 to-pink-500' },
            { icon: Zap, value: '<24h', label: 'Delivery', gradient: 'from-yellow-500 to-orange-500' }
          ].map((stat, i) => (
            <div 
              key={i} 
              className="flex items-center gap-3 group hover:scale-105 transition-transform duration-300"
            >
              <div className={`relative w-12 h-12 rounded-xl bg-gradient-to-br ${stat.gradient} flex items-center justify-center border border-white/20 shadow-lg group-hover:shadow-xl transition-all`}>
                <stat.icon className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className={`text-xl sm:text-2xl font-bold bg-gradient-to-r ${stat.gradient} bg-clip-text text-transparent`}>{stat.value}</p>
                <p className="text-xs sm:text-sm text-gray-500 group-hover:text-gray-400 transition-colors">{stat.label}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSectionUltra;
