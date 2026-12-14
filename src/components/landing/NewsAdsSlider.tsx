import { useEffect, useState } from 'react';
import { Newspaper, ExternalLink, RefreshCw, Clock, Search, BadgeCheck } from 'lucide-react';
import functions from '@/lib/shared/kliv-functions.js';

interface NewsItem {
  title: string;
  link: string;
  source: string;
  pubDate: string;
  ts: number;
  seed?: boolean;
}

const GOOGLE_SEARCH_URL = 'https://www.google.com/search?q=%22Royal+Banjara+Studio+Music+Distribution+Company%22+news';

function timeAgo(item: NewsItem): string {
  const ts = item.ts > 0 ? item.ts : Math.floor((Date.parse(item.pubDate) || 0) / 1000);
  if (!ts) return 'Google Verified';
  const diff = Math.max(0, Math.floor(Date.now() / 1000) - ts);
  if (diff < 3600) return `${Math.max(1, Math.floor(diff / 60))} min ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} hr ago`;
  return `${Math.floor(diff / 86400)} day${Math.floor(diff / 86400) > 1 ? 's' : ''} ago`;
}

const NewsAdsSlider = () => {
  const [items, setItems] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = async (refresh = false) => {
    if (refresh) setRefreshing(true);
    try {
      const res = await functions.post<{ ok?: boolean; items?: NewsItem[] }>('news-feed', { action: 'feed', refresh });
      if (res?.ok && Array.isArray(res.items)) {
        setItems(res.items);
      } else if (!refresh) {
        setItems([]);
      }
    } catch { /* offline — jo pehle se hai wahi dikhega */ }
    finally { setLoading(false); setRefreshing(false); }
  };

  useEffect(() => {
    load(false);
  }, []);

  const featured = items[0];
  const headlines = items.slice(1, 4);
  const rest = items.slice(4);
  const today = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <section className="relative py-16 px-4 bg-gradient-to-b from-[#0a0a12] via-[#101018] to-[#0a0a12]" data-testid="news-ads-section">
      <div className="max-w-6xl mx-auto">
        {/* Masthead */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/40 text-amber-300 text-xs font-semibold tracking-widest uppercase">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500" />
            </span>
            Live From Google News
          </div>
          <h2 className="mt-4 font-serif text-4xl md:text-6xl font-black text-amber-100 tracking-tight" style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}>
            📰 RB MUSIC TIMES
          </h2>
          <p className="mt-2 text-gray-500 text-xs md:text-sm uppercase tracking-[0.3em]">Sirf Royal Banjara Studio Music Distribution Company ki real news · Google se</p>
          <div className="mt-3 flex flex-wrap items-center justify-center gap-3 text-[11px] text-gray-500">
            <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {today}</span>
            <button onClick={() => load(true)} disabled={refreshing} className="flex items-center gap-1 text-amber-300/80 hover:text-amber-200 disabled:opacity-50">
              <RefreshCw className={`w-3 h-3 ${refreshing ? 'animate-spin' : ''}`} /> Refresh
            </button>
            <a href={GOOGLE_SEARCH_URL} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-blue-300/80 hover:text-blue-200">
              <Search className="w-3 h-3" /> Google par khud search karo
            </a>
          </div>
        </div>

        {loading ? (
          <div className="grid md:grid-cols-3 gap-4">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-40 rounded-xl bg-amber-50/5 border border-amber-200/10 animate-pulse" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="text-center py-10 rounded-2xl border border-dashed border-amber-500/30 bg-amber-50/5" data-testid="news-empty">
            <Newspaper className="w-10 h-10 text-amber-300/50 mx-auto mb-3" />
            <p className="text-gray-400 text-sm">Google par abhi Royal Banjara Studio ki koi nayi news available nahi hai.</p>
            <p className="text-gray-500 text-xs mt-1.5">Refresh dabao ya niche Google par khud search kar ke saari company stories dekho.</p>
            <a
              href={GOOGLE_SEARCH_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 mt-4 px-4 py-2 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-200 text-xs font-bold hover:bg-amber-500/30 transition"
            >
              <Search className="w-3.5 h-3.5" /> "Royal Banjara Studio Music Distribution Company" search karo
            </a>
          </div>
        ) : (
          <>
            {/* Featured + headlines */}
            <div className="grid md:grid-cols-3 gap-4">
              {featured && (
                <a
                  href={featured.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="md:col-span-2 group relative block rounded-2xl overflow-hidden border-2 border-amber-900/60 bg-[#f7f1de] p-6 md:p-8 shadow-xl hover:-translate-y-1 transition-transform"
                  style={{ backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 27px, rgba(120,90,30,0.07) 28px)' }}
                >
                  <div className="absolute top-3 right-3 bg-red-700 text-white text-[10px] font-black px-2 py-0.5 tracking-widest">HEADLINE</div>
                  <p className="text-[10px] font-bold tracking-[0.3em] text-amber-800/70 uppercase border-b border-amber-900/30 pb-2 mb-3">
                    {featured.source || 'Google News'}
                  </p>
                  <h3 className="font-serif font-black text-2xl md:text-4xl text-[#1c1408] leading-tight group-hover:underline" style={{ fontFamily: 'Georgia, serif' }}>
                    {featured.title}
                  </h3>
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-amber-900/30 pt-3">
                    <span className="text-[11px] text-amber-900/60 font-semibold flex items-center gap-1.5">
                      {timeAgo(featured)} · {featured.seed ? 'Company page' : 'Google News'}
                      {featured.seed && <BadgeCheck className="w-3.5 h-3.5 text-blue-700" />}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[12px] font-bold text-red-800">Read Full Story <ExternalLink className="w-3.5 h-3.5" /></span>
                  </div>
                </a>
              )}
              <div className="space-y-3">
                {headlines.map((h, i) => (
                  <a
                    key={h.link}
                    href={h.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block rounded-xl border border-amber-900/50 bg-[#f2ecd9] p-4 hover:bg-[#f7f1de] hover:-translate-y-0.5 transition-all group"
                  >
                    <div className="flex items-start gap-2">
                      <span className="font-serif font-black text-xl text-red-800 leading-none">{i + 2}</span>
                      <div className="min-w-0">
                        <p className="font-serif font-bold text-[15px] leading-snug text-[#1c1408] group-hover:underline line-clamp-3">{h.title}</p>
                        <p className="mt-1.5 text-[10px] text-amber-900/60 font-semibold flex items-center gap-1">
                          {h.source || 'Google News'} · {timeAgo(h)}
                          {h.seed && <BadgeCheck className="w-3 h-3 text-blue-700" />}
                        </p>
                      </div>
                    </div>
                  </a>
                ))}
              </div>
            </div>

            {/* Marquee ads */}
            {rest.length > 0 && (
              <div className="mt-6 relative overflow-hidden rounded-2xl border border-amber-900/40 bg-[#0e0c07] py-1.5 group">
                <div className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-[#0e0c07] to-transparent z-10" />
                <div className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-[#0e0c07] to-transparent z-10" />
                <style>{`@keyframes rbNewsSlide { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }`}</style>
                <div className="flex w-max gap-3" style={{ animation: 'rbNewsSlide 55s linear infinite', animationPlayState: 'running' }}>
                  {[...rest, ...rest].map((m, i) => (
                    <a
                      key={`${m.link}-${i}`}
                      href={m.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="shrink-0 w-64 rounded-xl bg-[#f7f1de] border border-amber-900/50 p-3.5 hover:border-red-700/60 transition-colors"
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-[9px] font-black tracking-widest text-red-800 bg-red-800/10 px-1.5 py-0.5 rounded">COMPANY NEWS</span>
                        <span className="text-[9px] text-amber-900/60 font-semibold">{m.source || 'Google'}</span>
                      </div>
                      <p className="font-serif font-bold text-[13px] leading-snug text-[#1c1408] line-clamp-3">{m.title}</p>
                      <p className="mt-2 text-[9px] text-amber-900/50 font-semibold flex items-center gap-1">
                        {timeAgo(m)} · Read Now <ExternalLink className="w-2.5 h-2.5" />
                      </p>
                    </a>
                  ))}
                </div>
                <style>{`.group:hover > [style*="rbNewsSlide"] { animation-play-state: paused !important; }`}</style>
              </div>
            )}

            {/* 🗞️ ALL COMPANY STORIES — har ek article numbered list me */}
            {items.length > 4 && (
              <div className="mt-6 rounded-2xl border border-amber-900/40 bg-[#0e0c07] p-4 md:p-6" data-testid="news-all-stories">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4 pb-3 border-b border-amber-900/30">
                  <h3 className="font-serif font-black text-lg md:text-xl text-amber-200" style={{ fontFamily: 'Georgia, serif' }}>
                    📚 All Company Stories — {items.length}
                  </h3>
                  <a href={GOOGLE_SEARCH_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-[11px] font-bold text-blue-300 hover:text-blue-200">
                    <Search className="w-3 h-3" /> Google par saari news dekho
                  </a>
                </div>
                <ol className="grid md:grid-cols-2 gap-3">
                  {items.map((n, i) => (
                    <li key={n.link}>
                      <a
                        href={n.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-start gap-3 p-3 rounded-xl bg-[#f2ecd9]/95 border border-amber-900/40 hover:border-red-700/60 hover:bg-[#f7f1de] transition-all group"
                      >
                        <span className="font-serif font-black text-lg text-red-800 leading-none w-7 text-center shrink-0 pt-0.5">{i + 1}</span>
                        <span className="min-w-0">
                          <span className="block font-serif font-bold text-[13px] leading-snug text-[#1c1408] line-clamp-2 group-hover:underline">{n.title}</span>
                          <span className="mt-1 flex flex-wrap items-center gap-1.5 text-[10px] text-amber-900/60 font-semibold">
                            {n.source || 'Google'}
                            <span>· {timeAgo(n)}</span>
                            {n.seed && <span className="inline-flex items-center gap-0.5 text-blue-700"><BadgeCheck className="w-3 h-3" /> Verified</span>}
                          </span>
                        </span>
                        <ExternalLink className="w-3.5 h-3.5 text-red-800 ml-auto shrink-0 mt-1" />
                      </a>
                    </li>
                  ))}
                </ol>
              </div>
            )}

            <p className="mt-5 text-center text-[11px] text-gray-600">
              Sirf Royal Banjara Studio se judi hi news yahan dikhti hai — Google News + Bing se seedha. {items.length} company stories live.
            </p>
          </>
        )}
      </div>
    </section>
  );
};

export default NewsAdsSlider;