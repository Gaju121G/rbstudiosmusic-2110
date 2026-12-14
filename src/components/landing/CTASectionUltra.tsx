// @ts-nocheck
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ArrowRight, Check, Sparkles, Music2, Zap, Star, Crown, Rocket } from 'lucide-react';

const benefits = [
  { text: 'Keep 100% of your royalties', icon: '💰' },
  { text: 'No hidden fees', icon: '✅' },
  { text: 'Unlimited releases', icon: '🎵' },
  { text: 'Same-day delivery', icon: '⚡' },
];

const CTASectionUltra = () => {
  return (
    <section className="py-16 sm:py-24 relative overflow-hidden">
      {/* Static Background - No Animations */}
      <div className="absolute inset-0">
        <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-purple-600/15 rounded-full blur-[150px]" />
        <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-pink-600/15 rounded-full blur-[120px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-cyan-500/10 rounded-full blur-[200px]" />
      </div>
      
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="relative rounded-3xl overflow-hidden">
          {/* Static Gradient Border */}
          <div className="absolute inset-0 bg-gradient-to-r from-purple-600 via-pink-600 to-cyan-600" />
          
          {/* Glow Effect on Hover */}
          <div className="absolute -inset-4 bg-gradient-to-r from-purple-600/40 via-pink-600/40 to-cyan-600/40 blur-2xl opacity-30 hover:opacity-50 transition-opacity duration-500" />
          
          {/* Inner Card */}
          <div className="relative m-[2px] rounded-[22px] bg-gradient-to-br from-slate-900/95 to-slate-800/95 backdrop-blur-xl">
            <div className="relative p-8 sm:p-12 md:p-16 text-center">
              {/* Badge - No Pulse */}
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-morphism border border-purple-500/30 mb-8 cursor-default">
                <div className="w-2 h-2 bg-purple-400 rounded-full" />
                <Rocket className="w-4 h-4 text-purple-400" />
                <span className="text-sm text-gray-300 font-medium">Start Your Journey Today</span>
                <Sparkles className="w-4 h-4 text-yellow-400" />
              </div>

              {/* Heading - No Text Animation */}
              <h2 className="text-responsive-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight">
                Ready to Share Your
                <span className="block mt-2">
                  <span className="bg-gradient-to-r from-purple-400 via-pink-500 to-cyan-400 bg-clip-text text-transparent">
                    Music with the World?
                  </span>
                </span>
              </h2>

              <p className="text-responsive-base sm:text-xl text-gray-300 max-w-2xl mx-auto mb-8">
                Join thousands of artists who trust Royal Banjara Studio to distribute their music worldwide.
                <span className="text-purple-400 font-semibold"> Your success story starts here.</span>
              </p>

              {/* Benefits - No Scale Animations */}
              <div className="flex flex-wrap justify-center gap-3 sm:gap-4 mb-10">
                {benefits.map((benefit, i) => (
                  <div 
                    key={i}
                    className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 transition-all duration-300 cursor-default"
                  >
                    <span className="text-lg">{benefit.icon}</span>
                    <span className="text-gray-200 text-sm sm:text-base">{benefit.text}</span>
                  </div>
                ))}
              </div>

              {/* CTA Buttons - No Icon Animations */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-8">
                <Link to="/register" className="w-full sm:w-auto">
                  <div className="relative group/btn">
                    <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl blur-lg opacity-70 group-hover/btn:opacity-90 transition-opacity" />
                    <Button 
                      size="lg"
                      className="relative w-full sm:w-auto bg-gradient-to-r from-purple-600 via-pink-600 to-purple-600 hover:from-purple-700 hover:via-pink-700 hover:to-purple-700 text-white px-8 sm:px-12 py-6 sm:py-7 text-lg sm:text-xl shadow-xl shadow-purple-500/30 hover:shadow-purple-500/50 rounded-xl transition-all duration-300 hover:scale-105 border border-purple-400/30"
                    >
                      <Music2 className="mr-2 w-5 h-5" />
                      Start Your Journey
                      <ArrowRight className="ml-2 w-5 h-5" />
                    </Button>
                  </div>
                </Link>
                
                <Link to="/pricing" className="w-full sm:w-auto">
                  <div className="relative group/btn">
                    <div className="absolute inset-0 bg-gradient-to-r from-pink-600 to-cyan-600 rounded-xl blur-lg opacity-50 group-hover/btn:opacity-70 transition-opacity" />
                    <Button 
                      size="lg"
                      variant="outline"
                      className="relative w-full sm:w-auto border-2 border-purple-500/50 text-purple-400 hover:bg-purple-500/10 hover:border-purple-400 px-8 py-6 sm:py-7 text-lg backdrop-blur-sm rounded-xl transition-all duration-300 hover:scale-105 shadow-lg shadow-pink-500/20"
                    >
                      <Crown className="mr-2 w-5 h-5" />
                      View Pricing
                    </Button>
                  </div>
                </Link>
              </div>

              {/* Trust Indicators - No Glow Animations */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-8 text-sm text-gray-400">
                <div className="flex items-center gap-2 cursor-default hover:text-gray-300 transition-colors">
                  <Check className="w-4 h-4 text-green-400" />
                  <span>Free to get started</span>
                </div>
                <div className="flex items-center gap-2 cursor-default hover:text-gray-300 transition-colors">
                  <Zap className="w-4 h-4 text-yellow-400" />
                  <span>No credit card required</span>
                </div>
                <div className="flex items-center gap-2 cursor-default hover:text-gray-300 transition-colors">
                  <Star className="w-4 h-4 text-purple-400 fill-purple-400" />
                  <span>Trusted by 10,000+ artists</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CTASectionUltra;
