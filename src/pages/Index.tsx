import { useEffect, useState } from 'react';
import Navbar from '@/components/layout/Navbar';
import HeroSectionUltra from '@/components/landing/HeroSectionUltra';
import FeaturesSectionUltra from '@/components/landing/FeaturesSectionUltra';
import PlatformsSectionUltra from '@/components/landing/PlatformsSectionUltra';
import CTASectionUltra from '@/components/landing/CTASectionUltra';
import AlbumPosterSliderUltra from '@/components/landing/AlbumPosterSliderUltra';
import RBMusicPlayer from '@/components/landing/RBMusicPlayer';
import FestivalPlaylist from '@/components/landing/FestivalPlaylist';
import NewsAdsSlider from '@/components/landing/NewsAdsSlider';
import FooterUltra from '@/components/landing/FooterUltra';
import IPBlockChecker from '@/components/IPBlockChecker';
import { FestivalHero } from '@/lib/festival';
import db from '@/lib/shared/kliv-database.js';
import { Music, Users, TrendingUp, Globe } from 'lucide-react';

// 🎨 HOME PAGE DESIGNER — admin "Home Designer" se sections on/off, order,
// hero text/colours set karta hai (site_settings.home_design). Yahan wahi
// design apply hota hai; default me sab sections on hote hain.

interface DesignSection { id: string; on: boolean }
interface HomeDesign {
  sections: DesignSection[];
  heroLine1?: string; heroLine2?: string; heroTagline?: string;
  heroColor1?: string; heroColor2?: string;
  showStats?: boolean; showNews?: boolean;
}
const DEFAULT_DESIGN: HomeDesign = {
  sections: [
    { id: 'hero', on: true }, { id: 'player', on: true }, { id: 'posters', on: true },
    { id: 'news', on: true }, { id: 'stats', on: true }, { id: 'features', on: true },
    { id: 'platforms', on: true }, { id: 'cta', on: true },
  ],
};

// 📊 REAL STATS — home page par studio ke asli numbers (mock nahi)
function RealStatsStrip() {
  const [stats, setStats] = useState<{ tracks: number; artists: number; streams: number; platforms: number } | null>(null);
  useEffect(() => {
    (async () => {
      try {
        const rows = (await db.query('tracks', { limit: 800 })) as Array<Record<string, unknown>>;
        const tracks = (rows || []).filter((t) => t.status === 'live' || t.status === 'approved');
        const streams = (rows || []).reduce((s, t) => s + Number(t.streams || 0), 0);
        const singers = new Set((rows || []).map((t) => String(t.singer || t.primary_artist || '')).filter(Boolean));
        setStats({ tracks: tracks.length, artists: singers.size, streams, platforms: 150 });
      } catch {
        setStats(null);
      }
    })();
  }, []);
  const items = stats
    ? [
        { icon: Music, value: String(stats.tracks), label: 'Live Tracks', color: 'from-purple-500 to-pink-500' },
        { icon: Users, value: String(stats.artists || 1), label: 'Artists', color: 'from-pink-500 to-red-500' },
        { icon: TrendingUp, value: stats.streams.toLocaleString('en-IN'), label: 'Total Streams', color: 'from-green-500 to-emerald-500' },
        { icon: Globe, value: String(stats.platforms) + '+', label: 'Platforms', color: 'from-yellow-500 to-orange-500' },
      ]
    : [];
  return (
    <section data-testid="home-real-stats" className="relative py-14 px-3">
      <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-5">
        {items.map((s, i) => (
          <div key={i} className="rounded-2xl border border-amber-300/20 bg-gradient-to-br from-[#1a1033] to-[#2a1250] shadow-lg shadow-purple-900/40 p-4 sm:p-6 text-center hover:border-amber-300/60 hover:-translate-y-1 transition-all">
            <s.icon className={`w-7 h-7 mx-auto mb-2 text-transparent bg-gradient-to-r ${s.color} bg-clip-text`} />
            <p className={`text-2xl sm:text-4xl font-black bg-gradient-to-r ${s.color} bg-clip-text text-transparent`}>{s.value}</p>
            <p className="text-gray-400 text-xs sm:text-sm mt-1">{s.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

const Index = () => {
  const [design, setDesign] = useState<HomeDesign>(DEFAULT_DESIGN);

  const load = () => {
    db.query('site_settings', {})
      .then((rows) => {
        const raw = ((rows || []) as Array<{ config_key?: string; config_value?: string | null }>)
          .find((r) => r.config_key === 'home_design')?.config_value;
        if (raw) setDesign({ ...DEFAULT_DESIGN, ...JSON.parse(raw) });
      })
      .catch(() => {});
  };
  useEffect(() => {
    load();
    window.addEventListener('home-design-changed', load);
    return () => window.removeEventListener('home-design-changed', load);
  }, []);

  const sectionFor = (id: string) => {
    switch (id) {
      case 'hero': return <HeroSectionUltra />;
      case 'player': return <RBMusicPlayer />;
      case 'posters': return <AlbumPosterSliderUltra />;
      case 'news': return design.showNews !== false ? <NewsAdsSlider /> : null;
      case 'stats': return design.showStats !== false ? <RealStatsStrip /> : null;
      case 'features': return <FeaturesSectionUltra />;
      case 'platforms': return <PlatformsSectionUltra />;
      case 'cta': return <CTASectionUltra />;
      default: return null;
    }
  };

  return (
    <IPBlockChecker>
      <div className="min-h-screen bg-background overflow-x-hidden">
        <Navbar />
        <FestivalHero />
        {/* festival chal raha ho to us festival ke Bollywood songs ki full playlist */}
        <FestivalPlaylist />
        <main>
          {design.sections.filter((s) => s.on).map((s) => (
            <div key={s.id}>{sectionFor(s.id)}</div>
          ))}
        </main>
        <FooterUltra />
      </div>
    </IPBlockChecker>
  );
};

export default Index;
