// @ts-nocheck
import { useState, useEffect, useCallback } from 'react';
import { ChevronLeft, ChevronRight, Music, Play, ExternalLink, Globe, Clock, Mic, Star, Activity } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import db from '@/lib/shared/kliv-database.js';

interface AlbumPoster {
  _row_id: number;
  title: string;
  artist_name?: string;
  description?: string;
  poster_url: string;
  release_date?: string;
  spotify_link?: string;
  youtube_link?: string;
  apple_music_link?: string;
  genre?: string;
  language?: string;
  featured_artist?: string;
  singer?: string;
  composer?: string;
  lyricist?: string;
  producer?: string;
  instagram_link?: string;
  facebook_link?: string;
  jiosaavn_link?: string;
  gaana_link?: string;
  amazon_link?: string;
  wynk_link?: string;
  streams_count?: number;
  mood?: string;
  label_name?: string;
  is_featured?: number;
}

const AlbumPosterSlider = () => {
  const [posters, setPosters] = useState<AlbumPoster[]>([]);
  const [current, setCurrent] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isTransitioning, setIsTransitioning] = useState(false);

  useEffect(() => {
    const load = async () => {
      const data = await db.query('album_posters', { is_active: 'eq.1', order: 'display_order.asc' });
      setPosters(data || []);
      setLoading(false);
    };
    load();
  }, []);

  const goTo = useCallback((idx: number) => {
    setIsTransitioning(true);
    setTimeout(() => {
      setCurrent(idx);
      setIsTransitioning(false);
    }, 300);
  }, []);

  const next = useCallback(() => {
    goTo((current + 1) % posters.length);
  }, [current, posters.length, goTo]);

  const prev = useCallback(() => {
    goTo((current - 1 + posters.length) % posters.length);
  }, [current, posters.length, goTo]);

  // Auto slide
  useEffect(() => {
    if (posters.length <= 1) return;
    const timer = setInterval(next, 5000);
    return () => clearInterval(timer);
  }, [next, posters.length]);

  if (loading || posters.length === 0) return null;

  const poster = posters[current];
  const hasLinks = poster.spotify_link || poster.youtube_link || poster.apple_music_link || poster.jiosaavn_link || poster.gaana_link || poster.amazon_link || poster.wynk_link;
  const hasSocial = poster.instagram_link || poster.facebook_link;
  const hasCredits = poster.singer || poster.composer || poster.lyricist || poster.producer || poster.featured_artist;

  const formatStreams = (n?: number) => {
    if (!n) return null;
    if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
    if (n >= 1000) return (n / 1000).toFixed(1) + 'K';
    return n.toString();
  };

  return (
    <section className="relative py-12 sm:py-16 lg:py-24 overflow-hidden">
      {/* Animated background effects */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-purple-900/20 to-transparent" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-purple-500/10 rounded-full blur-[150px] animate-pulse" />
      <div className="absolute top-1/4 right-1/4 w-[300px] h-[300px] bg-pink-500/10 rounded-full blur-[100px] animate-pulse" style={{ animationDelay: '1s' }} />
      <div className="absolute bottom-1/4 left-1/4 w-[200px] h-[200px] bg-blue-500/10 rounded-full blur-[80px] animate-pulse" style={{ animationDelay: '2s' }} />

      {/* Floating music notes decoration */}
      <div className="absolute top-20 left-10 text-purple-500/20 animate-bounce" style={{ animationDuration: '3s' }}>
        <Music className="w-8 h-8" />
      </div>
      <div className="absolute bottom-20 right-10 text-pink-500/20 animate-bounce" style={{ animationDuration: '4s', animationDelay: '1s' }}>
        <Music className="w-6 h-6" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Title */}
        <div className="text-center mb-10 sm:mb-14">
          <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-purple-500/20 via-pink-500/20 to-orange-500/20 border border-purple-500/30 mb-4 backdrop-blur-sm">
            <Music className="w-4 h-4 text-purple-400 animate-pulse" />
            <span className="text-sm font-semibold text-purple-300 tracking-wide uppercase">Latest Releases</span>
            <Star className="w-3.5 h-3.5 text-yellow-400" />
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold bg-gradient-to-r from-white via-purple-200 to-pink-200 bg-clip-text text-transparent leading-tight">
            New Song & Album Releases
          </h2>
          <p className="text-gray-400 mt-3 text-sm sm:text-base max-w-lg mx-auto">Discover the freshest music drops from Royal Banjara Studio artists</p>
        </div>

        {/* Slider */}
        <div className="relative max-w-6xl mx-auto">
          <div className={`flex flex-col lg:flex-row items-center gap-8 lg:gap-12 transition-all duration-500 ${isTransitioning ? 'opacity-0 scale-95' : 'opacity-100 scale-100'}`}>
            {/* Poster Image */}
            <div className="relative w-full max-w-sm lg:max-w-md flex-shrink-0 group">
              <div className="absolute -inset-4 bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500 rounded-3xl blur-2xl opacity-30 group-hover:opacity-60 transition-all duration-500" />
              <div className="absolute -inset-2 bg-gradient-to-r from-purple-500/50 via-pink-500/50 to-orange-500/50 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <div className="relative aspect-square rounded-2xl overflow-hidden shadow-2xl shadow-purple-500/30 ring-2 ring-white/10">
                <img
                  src={poster.poster_url + '?w=800'}
                  alt={poster.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  style={{ width: '100%' }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                
                {/* Featured badge */}
                {poster.is_featured === 1 && (
                  <div className="absolute top-3 left-3">
                    <Badge className="bg-gradient-to-r from-yellow-500 to-orange-500 text-white border-0 gap-1 shadow-lg shadow-orange-500/30 animate-pulse">
                      <Star className="w-3 h-3 fill-white" /> Featured
                    </Badge>
                  </div>
                )}

                {/* Streams count badge */}
                {poster.streams_count && poster.streams_count > 0 && (
                  <div className="absolute top-3 right-3">
                    <Badge className="bg-black/60 backdrop-blur-sm text-white border-white/20 gap-1">
                      <Activity className="w-3 h-3 text-green-400" /> {formatStreams(poster.streams_count)} Streams
                    </Badge>
                  </div>
                )}

                {/* Play button overlay */}
                {poster.youtube_link && (
                  <a href={poster.youtube_link} target="_blank" rel="noopener noreferrer"
                    className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300">
                    <div className="w-20 h-20 rounded-full bg-gradient-to-br from-red-500/80 to-pink-600/80 backdrop-blur-md flex items-center justify-center border-2 border-white/30 hover:scale-110 transition-transform shadow-2xl shadow-red-500/50">
                      <Play className="w-10 h-10 text-white fill-white ml-1" />
                    </div>
                  </a>
                )}

                {/* Bottom overlay info on poster */}
                <div className="absolute bottom-0 left-0 right-0 p-4 lg:hidden">
                  <h3 className="text-xl font-bold text-white truncate">{poster.title}</h3>
                  {poster.artist_name && <p className="text-purple-300 text-sm">{poster.artist_name}</p>}
                </div>
              </div>
            </div>

            {/* Info Panel */}
            <div className="flex-1 text-center lg:text-left space-y-5 min-w-0">
              {/* Title & Artist */}
              <div>
                <h3 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white leading-tight tracking-tight">
                  {poster.title}
                </h3>
                {poster.artist_name && (
                  <p className="text-xl sm:text-2xl bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent font-bold mt-2">
                    {poster.artist_name}
                  </p>
                )}
                {poster.featured_artist && (
                  <p className="text-sm text-gray-400 mt-1">
                    ft. <span className="text-pink-400">{poster.featured_artist}</span>
                  </p>
                )}
              </div>

              {/* Tags Row - Genre, Language, Mood */}
              <div className="flex flex-wrap gap-2 justify-center lg:justify-start">
                {poster.genre && (
                  <Badge className="bg-purple-500/20 text-purple-300 border-purple-500/30 hover:bg-purple-500/30 transition-colors">
                    <Music className="w-3 h-3 mr-1" /> {poster.genre}
                  </Badge>
                )}
                {poster.language && (
                  <Badge className="bg-blue-500/20 text-blue-300 border-blue-500/30 hover:bg-blue-500/30 transition-colors">
                    <Globe className="w-3 h-3 mr-1" /> {poster.language}
                  </Badge>
                )}
                {poster.mood && (
                  <Badge className="bg-pink-500/20 text-pink-300 border-pink-500/30 hover:bg-pink-500/30 transition-colors">
                    <Star className="w-3 h-3 mr-1" /> {poster.mood}
                  </Badge>
                )}
                {poster.label_name && (
                  <Badge className="bg-orange-500/20 text-orange-300 border-orange-500/30 hover:bg-orange-500/30 transition-colors">
                    🏷️ {poster.label_name}
                  </Badge>
                )}
              </div>

              {/* Description */}
              {poster.description && (
                <p className="text-gray-400 text-sm sm:text-base leading-relaxed max-w-md mx-auto lg:mx-0">
                  {poster.description}
                </p>
              )}

              {/* Credits - Auto artist info */}
              {hasCredits && (
                <div className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10 max-w-md mx-auto lg:mx-0">
                  <p className="text-xs text-gray-500 uppercase tracking-wider mb-3 font-semibold">🎵 Song Credits</p>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                    {poster.singer && (
                      <div>
                        <span className="text-gray-500 text-xs">Singer</span>
                        <p className="text-white font-medium truncate">{poster.singer}</p>
                      </div>
                    )}
                    {poster.composer && (
                      <div>
                        <span className="text-gray-500 text-xs">Composer</span>
                        <p className="text-white font-medium truncate">{poster.composer}</p>
                      </div>
                    )}
                    {poster.lyricist && (
                      <div>
                        <span className="text-gray-500 text-xs">Lyricist</span>
                        <p className="text-white font-medium truncate">{poster.lyricist}</p>
                      </div>
                    )}
                    {poster.producer && (
                      <div>
                        <span className="text-gray-500 text-xs">Producer</span>
                        <p className="text-white font-medium truncate">{poster.producer}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Release Date & Streams */}
              <div className="flex flex-wrap gap-4 items-center justify-center lg:justify-start">
                {poster.release_date && (
                  <div className="flex items-center gap-1.5 text-gray-400 text-sm">
                    <Clock className="w-4 h-4 text-purple-400" />
                    <span>{new Date(poster.release_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                  </div>
                )}
                {poster.streams_count && poster.streams_count > 0 && (
                  <div className="flex items-center gap-1.5 text-gray-400 text-sm">
                    <Activity className="w-4 h-4 text-green-400" />
                    <span className="text-green-400 font-semibold">{formatStreams(poster.streams_count)}</span>
                    <span>Total Streams</span>
                  </div>
                )}
              </div>

              {/* Platform Links - Streaming */}
              {hasLinks && (
                <div className="space-y-2">
                  <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold">🎧 Listen On</p>
                  <div className="flex flex-wrap gap-2.5 justify-center lg:justify-start">
                    {poster.spotify_link && (
                      <a href={poster.spotify_link} target="_blank" rel="noopener noreferrer">
                        <Button size="sm" className="bg-green-600 hover:bg-green-700 text-white gap-2 rounded-full px-5 shadow-lg shadow-green-600/20 hover:shadow-green-600/40 transition-all hover:scale-105">
                          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"/></svg>
                          Spotify
                        </Button>
                      </a>
                    )}
                    {poster.youtube_link && (
                      <a href={poster.youtube_link} target="_blank" rel="noopener noreferrer">
                        <Button size="sm" className="bg-red-600 hover:bg-red-700 text-white gap-2 rounded-full px-5 shadow-lg shadow-red-600/20 hover:shadow-red-600/40 transition-all hover:scale-105">
                          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>
                          YouTube
                        </Button>
                      </a>
                    )}
                    {poster.apple_music_link && (
                      <a href={poster.apple_music_link} target="_blank" rel="noopener noreferrer">
                        <Button size="sm" className="bg-pink-600 hover:bg-pink-700 text-white gap-2 rounded-full px-5 shadow-lg shadow-pink-600/20 hover:shadow-pink-600/40 transition-all hover:scale-105">
                          <Music className="w-4 h-4" /> Apple Music
                        </Button>
                      </a>
                    )}
                    {poster.jiosaavn_link && (
                      <a href={poster.jiosaavn_link} target="_blank" rel="noopener noreferrer">
                        <Button size="sm" className="bg-teal-600 hover:bg-teal-700 text-white gap-2 rounded-full px-5 shadow-lg shadow-teal-600/20 hover:shadow-teal-600/40 transition-all hover:scale-105">
                          <Music className="w-4 h-4" /> JioSaavn
                        </Button>
                      </a>
                    )}
                    {poster.gaana_link && (
                      <a href={poster.gaana_link} target="_blank" rel="noopener noreferrer">
                        <Button size="sm" className="bg-orange-600 hover:bg-orange-700 text-white gap-2 rounded-full px-5 shadow-lg shadow-orange-600/20 hover:shadow-orange-600/40 transition-all hover:scale-105">
                          <Music className="w-4 h-4" /> Gaana
                        </Button>
                      </a>
                    )}
                    {poster.amazon_link && (
                      <a href={poster.amazon_link} target="_blank" rel="noopener noreferrer">
                        <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-white gap-2 rounded-full px-5 shadow-lg shadow-blue-600/20 hover:shadow-blue-600/40 transition-all hover:scale-105">
                          <Music className="w-4 h-4" /> Amazon
                        </Button>
                      </a>
                    )}
                    {poster.wynk_link && (
                      <a href={poster.wynk_link} target="_blank" rel="noopener noreferrer">
                        <Button size="sm" className="bg-indigo-600 hover:bg-indigo-700 text-white gap-2 rounded-full px-5 shadow-lg shadow-indigo-600/20 hover:shadow-indigo-600/40 transition-all hover:scale-105">
                          <Music className="w-4 h-4" /> Wynk
                        </Button>
                      </a>
                    )}
                  </div>
                </div>
              )}

              {/* Social Links */}
              {hasSocial && (
                <div className="flex gap-3 justify-center lg:justify-start">
                  {poster.instagram_link && (
                    <a href={poster.instagram_link} target="_blank" rel="noopener noreferrer"
                      className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 via-pink-500 to-orange-500 flex items-center justify-center text-white hover:scale-110 transition-transform shadow-lg">
                      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
                    </a>
                  )}
                  {poster.facebook_link && (
                    <a href={poster.facebook_link} target="_blank" rel="noopener noreferrer"
                      className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white hover:scale-110 transition-transform shadow-lg">
                      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Navigation Arrows */}
          {posters.length > 1 && (
            <>
              <button onClick={prev}
                className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-2 sm:-translate-x-6 w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-gradient-to-br from-purple-500/20 to-pink-500/20 backdrop-blur-xl border border-white/20 flex items-center justify-center text-white hover:from-purple-500/40 hover:to-pink-500/40 transition-all hover:scale-110 z-10 shadow-xl">
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button onClick={next}
                className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-2 sm:translate-x-6 w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-gradient-to-br from-purple-500/20 to-pink-500/20 backdrop-blur-xl border border-white/20 flex items-center justify-center text-white hover:from-purple-500/40 hover:to-pink-500/40 transition-all hover:scale-110 z-10 shadow-xl">
                <ChevronRight className="w-6 h-6" />
              </button>
            </>
          )}

          {/* Enhanced Dots + Thumbnails */}
          {posters.length > 1 && (
            <div className="flex items-center justify-center gap-3 mt-8 sm:mt-10">
              {posters.map((p, i) => (
                <button key={i} onClick={() => goTo(i)}
                  className={`relative transition-all duration-500 rounded-xl overflow-hidden border-2 ${
                    i === current 
                      ? 'w-16 h-16 sm:w-20 sm:h-20 border-purple-500 shadow-lg shadow-purple-500/30 scale-100' 
                      : 'w-10 h-10 sm:w-12 sm:h-12 border-white/10 opacity-50 hover:opacity-80 hover:border-white/30'
                  }`}>
                  <img src={p.poster_url + '?w=100'} alt="" className="w-full h-full object-cover" style={{ width: '100%' }} />
                  {i === current && (
                    <div className="absolute inset-0 bg-gradient-to-t from-purple-500/30 to-transparent" />
                  )}
                </button>
              ))}
            </div>
          )}

          {/* Slide counter */}
          {posters.length > 1 && (
            <div className="text-center mt-4">
              <span className="text-xs text-gray-500 font-medium">{current + 1} / {posters.length}</span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default AlbumPosterSlider;
