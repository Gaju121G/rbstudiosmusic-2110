// @ts-nocheck
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  ArrowRight, Zap, Globe, Mic2, 
  TrendingUp, Crown, Award, Shield
} from 'lucide-react';
import { useLang } from '@/lib/i18n';
import { useEffect, useState } from 'react';
import db from '@/lib/shared/kliv-database.js';

const HeroSectionUltra = () => {
  const { t } = useLang();
  // 🎨 Home Designer ke custom text/rang (site_settings.home_design)
  const [custom, setCustom] = useState<{ heroLine1?: string; heroLine2?: string; heroTagline?: string; heroColor1?: string; heroColor2?: string }>({});
  const loadCustom = () => {
    db.query('site_settings', {})
      .then((rows) => {
        const raw = ((rows || []) as Array<{ config_key?: string; config_value?: string | null }>).find((r) => r.config_key === 'home_design')?.config_value;
        if (raw) setCustom(JSON.parse(raw));
      })
      .catch(() => {});
  };
  useEffect(() => {
    loadCustom();
    window.addEventListener('home-design-changed', loadCustom);
    return () => window.removeEventListener('home-design-changed', loadCustom);
  }, []);
  const platforms = [
    { name: "Spotify", color: "bg-green-500" },
    { name: "Apple Music", color: "bg-pink-500" },
    { name: "YouTube Music", color: "bg-red-500" },
    { name: "JioSaavn", color: "bg-purple-500" },
    { name: "Gaana", color: "bg-orange-500" },
    { name: "Wynk", color: "bg-blue-500" },
    { name: "Amazon", color: "bg-yellow-500" },
    { name: "Hungama", color: "bg-teal-500" }
  ];

  return (
    <section className="relative flex items-center justify-center overflow-hidden pt-20 sm:pt-24 pb-12 sm:pb-16 px-3 sm:px-4 min-h-screen">
      {/* Static Background — blur-free radial glows (smooth scroll/perf) */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full" style={{ background: 'radial-gradient(circle, rgba(147,51,234,0.22) 0%, transparent 70%)' }} />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full" style={{ background: 'radial-gradient(circle, rgba(219,39,119,0.20) 0%, transparent 70%)' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full" style={{ background: 'radial-gradient(circle, rgba(6,182,212,0.12) 0%, transparent 70%)' }} />
      </div>

      {/* Grid Pattern */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:80px_80px]" />

      <div className="relative max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-10">
        <div className="text-center">
          {/* STYLISH LOGO SHOWCASE */}
          <div className="mb-8 sm:mb-10 relative">
            {/* Static Ring */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-48 h-48 sm:w-64 sm:h-64 rounded-full" style={{ background: 'radial-gradient(circle, rgba(168,85,247,0.28) 0%, rgba(236,72,153,0.22) 45%, rgba(6,182,212,0.18) 70%, transparent 80%)' }} />
            </div>
            
            {/* Logo Container with Glass Effect */}
            <div className="relative inline-block">
              {/* Outer Glow */}
              <div className="absolute inset-0 bg-gradient-to-r from-purple-600 via-pink-600 to-cyan-600 rounded-3xl blur-xl opacity-50" />
              
              {/* Glass Card */}
              <div className="relative glass-morphism rounded-3xl p-6 sm:p-8 border-2 border-purple-500/30">
                {/* Logo Image */}
                <div className="relative mb-3">
                  <img 
                    src="/content/covers/royal_banjara_text_round (1).gif"
                    alt="Royal Banjara Studio Logo" 
                    className="w-32 h-32 sm:w-48 sm:h-48 mx-auto object-contain drop-shadow-2xl"
                  />
                </div>
                
                {/* Brand Name */}
                <h2 className="font-display text-xl sm:text-2xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400 bg-clip-text text-transparent mb-2">
                  Royal Banjara Studio
                </h2>
                
                {/* Tagline */}
                <p className="text-sm sm:text-base text-gray-400 italic">
                  {custom.heroTagline || t('Hero.tagline')}
                </p>
              </div>
            </div>
          </div>

          {/* Badge */}
          <div className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-5 py-2 sm:py-2.5 rounded-full glass-morphism mb-6 sm:mb-8 border border-purple-500/30">
            <div className="w-1.5 sm:w-2 h-1.5 sm:h-2 bg-green-500 rounded-full" />
            <Zap className="w-3 sm:w-4 h-3 sm:h-4 text-purple-400" />
            <span className="text-xs sm:text-sm text-gray-300">{t('Hero.badge')}</span>
          </div>

          {/* Main Heading */}
          <h1 className="font-display text-3xl sm:text-5xl md:text-7xl lg:text-8xl font-bold mb-4 sm:mb-6 leading-tight">
            <span className="text-white drop-shadow-2xl">{(custom.heroLine1 || t('Hero.heading1')).trim() || t('Hero.heading1')}</span>
            <br />
            <span
              className="bg-gradient-to-r bg-clip-text text-transparent"
              style={custom.heroColor1 || custom.heroColor2 ? { backgroundImage: `linear-gradient(to right, ${custom.heroColor1 || '#a855f7'}, ${custom.heroColor2 || '#ec4899'}, #ef4444)` } : undefined}
            >
              {(custom.heroLine2 || t('Hero.heading2')).trim() || t('Hero.heading2')}
            </span>
          </h1>

          {/* Subheading */}
          <p className="text-base sm:text-xl md:text-2xl text-gray-400 max-w-3xl mx-auto mb-6 sm:mb-8 leading-relaxed px-2">
            Distribute your music to <span className="text-purple-400 font-semibold">150+ streaming platforms</span>, 
            track your royalties in <span className="text-pink-400 font-semibold">real-time</span>, 
            and grow your audience with <span className="text-cyan-400 font-semibold">professional tools</span>.
          </p>

          {/* Feature Pills */}
          <div className="flex flex-wrap justify-center gap-2 sm:gap-3 mb-8 sm:mb-10 px-2">
            <Badge className="px-2.5 sm:px-4 py-1.5 sm:py-2 bg-green-500/20 text-green-400 border-green-500/30 cursor-default text-xs sm:text-sm">
              <Shield className="w-3 sm:w-4 h-3 sm:h-4 mr-1 sm:mr-2" />
              100% Royalties
            </Badge>
            <Badge className="px-2.5 sm:px-4 py-1.5 sm:py-2 bg-purple-500/20 text-purple-400 border-purple-500/30 cursor-default text-xs sm:text-sm">
              <Globe className="w-3 sm:w-4 h-3 sm:h-4 mr-1 sm:mr-2" />
              Global Distribution
            </Badge>
            <Badge className="px-2.5 sm:px-4 py-1.5 sm:py-2 bg-pink-500/20 text-pink-400 border-pink-500/30 cursor-default text-xs sm:text-sm">
              <TrendingUp className="w-3 sm:w-4 h-3 sm:h-4 mr-1 sm:mr-2" />
              Real-time Analytics
            </Badge>
            <Badge className="px-2.5 sm:px-4 py-1.5 sm:py-2 bg-yellow-500/20 text-yellow-400 border-yellow-500/30 cursor-default text-xs sm:text-sm">
              <Award className="w-3 sm:w-4 h-3 sm:h-4 mr-1 sm:mr-2" />
              VEVO Channel
            </Badge>
          </div>

          {/* Enhanced CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 mb-8 sm:mb-12 px-2">
            <Link to="/register" className="w-full sm:flex-1 sm:max-w-xs">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl blur-lg opacity-50" />
                <Button 
                  size="lg" 
                  className="relative w-full bg-gradient-to-r from-purple-600 via-pink-600 to-purple-600 hover:from-purple-700 hover:via-pink-700 hover:to-purple-700 text-white px-6 sm:px-8 py-5 sm:py-7 text-base sm:text-lg shadow-lg shadow-purple-500/30 rounded-xl border border-purple-400/30"
                >
                  <Mic2 className="mr-2 w-4 sm:w-5 h-4 sm:h-5" />
                  {t('Hero.cta-artist')}
                  <ArrowRight className="ml-2 w-4 sm:w-5 h-4 sm:h-5" />
                </Button>
              </div>
            </Link>
            <Link to="/register" className="w-full sm:flex-1 sm:max-w-xs">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-pink-600 to-cyan-600 rounded-xl blur-lg opacity-40" />
                <Button 
                  size="lg" 
                  variant="outline" 
                  className="relative w-full border-2 border-pink-500/50 text-pink-400 hover:bg-pink-500/10 hover:border-pink-400 px-6 sm:px-8 py-5 sm:py-7 text-base sm:text-lg backdrop-blur-sm rounded-xl shadow-lg shadow-pink-500/20"
                >
                  <Crown className="mr-2 w-4 sm:w-5 h-4 sm:h-5" />
                  {t('Hero.cta-label')}
                  <ArrowRight className="ml-2 w-4 sm:w-5 h-4 sm:h-5" />
                </Button>
              </div>
            </Link>
          </div>

          {/* Sign In Link */}
          <div className="mb-8 sm:mb-12">
            <p className="text-gray-400 text-sm sm:text-base">
              {t('Hero.already')}{' '}
              <Link to="/login" className="text-purple-400 hover:text-purple-300 font-semibold underline underline-offset-4 decoration-purple-500/50 hover:decoration-purple-400 transition-all">
                {t('Hero.cont')}
              </Link>
            </p>
          </div>

          {/* Platform Showcase */}
          <div className="mb-8 sm:mb-12 overflow-hidden">
            <p className="text-gray-500 text-xs sm:text-sm mb-3 sm:mb-4">{t('Hero.platforms-head')}</p>
            <div className="flex flex-wrap justify-center gap-2 sm:gap-3">
              {platforms.map((platform, i) => (
                <div 
                  key={i}
                  className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg ${platform.color}/20 text-white text-xs sm:text-sm font-medium border border-white/10 hover:border-white/30 transition-colors`}
                >
                  {platform.name}
                </div>
              ))}
            </div>
          </div>

          {/* Enhanced Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6 max-w-4xl mx-auto px-2">
            {[
              { value: "150+", label: t('Hero.stat-platforms'), icon: Globe, color: "from-purple-500 to-pink-500" },
              { value: "10K+", label: t('Hero.stat-artists'), icon: Mic2, color: "from-pink-500 to-red-500" },
              { value: "₹2Cr+", label: t('Hero.stat-paid'), icon: TrendingUp, color: "from-green-500 to-emerald-500" },
              { value: "100%", label: t('Hero.stat-royalties'), icon: Shield, color: "from-yellow-500 to-orange-500" }
            ].map((stat, i) => (
              <div 
                key={i}
                className="relative"
              >
                <div className="relative glass-morphism rounded-xl sm:rounded-2xl p-3 sm:p-5 border border-white/10">
                  {/* Icon with Background */}
                  <div className={`relative inline-block mb-1 sm:mb-2 p-2 rounded-lg bg-gradient-to-r ${stat.color}/20`}>
                    <stat.icon className={`w-5 sm:w-6 h-5 sm:h-6 text-transparent bg-gradient-to-r ${stat.color} bg-clip-text`} style={{ WebkitBackgroundClip: 'text' }} />
                  </div>
                  
                  {/* Value */}
                  <p className={`text-2xl sm:text-4xl md:text-5xl font-bold bg-gradient-to-r ${stat.color} bg-clip-text text-transparent`}>
                    {stat.value}
                  </p>
                  
                  {/* Label */}
                  <p className="text-gray-400 mt-0.5 sm:mt-1 text-xs sm:text-sm">{stat.label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSectionUltra;
