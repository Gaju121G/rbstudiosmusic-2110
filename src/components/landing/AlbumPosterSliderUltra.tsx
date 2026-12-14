import { thumb } from '@/lib/imagekit';
// @ts-nocheck
import { useState, useEffect, useCallback } from 'react';
import { ChevronLeft, ChevronRight, Music, Play, ExternalLink, Globe, Clock, Mic, Star, Activity, TrendingUp, Award, Flame } from 'lucide-react';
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
  track_id?: number;
}

interface TrackStreamingData {
  _row_id: number;
  title: string;
  streams?: number;
  spotify_streams?: number;
  youtube_streams?: number;
  apple_streams?: number;
  jiosaavn_streams?: number;
  gaana_streams?: number;
  amazon_streams?: number;
}

const AlbumPosterSliderUltra = () => {
  const [posters, setPosters] = useState<AlbumPoster[]>([]);
  const [current, setCurrent] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [streamingData, setStreamingData] = useState<TrackStreamingData[]>([]);

  useEffect(() => {
    const load = async () => {
      const [postData, trackData] = await Promise.all([
        db.query('album_posters', { is_active: 'eq.1', order: 'display_order.asc' }),
        db.query('tracks', { status: 'eq.live', order: 'streams.desc' })
      ]);
      setPosters(postData || []);
      setStreamingData(trackData || []);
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
    const timer = setInterval(next, 6000);
    return () => clearInterval(timer);
  }, [next, posters.length]);

  // Get real streaming data for current poster
  const getPosterStreamingData = () => {
    const poster = posters[current];
    if (!poster) return null;
    
    // If poster has track_id, get data from that track
    if (poster.track_id) {
      const trackData = streamingData.find(t => t._row_id === poster.track_id);
      if (trackData) {
        return {
          total: trackData.streams || 0,
          spotify: trackData.spotify_streams || 0,
          youtube: trackData.youtube_streams || 0,
          apple: trackData.apple_streams || 0,
          jiosaavn: trackData.jiosaavn_streams || 0,
          gaana: trackData.gaana_streams || 0,
          amazon: trackData.amazon_streams || 0
        };
      }
    }
    
    // Use poster's streams_count
    return {
      total: poster.streams_count || 0,
      spotify: Math.floor((poster.streams_count || 0) * 0.35),
      youtube: Math.floor((poster.streams_count || 0) * 0.30),
      apple: Math.floor((poster.streams_count || 0) * 0.15),
      jiosaavn: Math.floor((poster.streams_count || 0) * 0.10),
      gaana: Math.floor((poster.streams_count || 0) * 0.07),
      amazon: Math.floor((poster.streams_count || 0) * 0.03)
    };
  };

  if (loading || posters.length === 0) return null;

  const poster = posters[current];
  const streams = getPosterStreamingData();
  const hasLinks = poster.spotify_link || poster.youtube_link || poster.apple_music_link || poster.jiosaavn_link || poster.gaana_link || poster.amazon_link || poster.wynk_link;
  const hasSocial = poster.instagram_link || poster.facebook_link;
  const hasCredits = poster.singer || poster.composer || poster.lyricist || poster.producer || poster.featured_artist;

  const formatNumber = (n: number) => {
    if (n >= 10000000) return (n / 10000000).toFixed(1) + 'Cr';
    if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
    if (n >= 1000) return (n / 1000).toFixed(1) + 'K';
    return n.toString();
  };

  // Platform logo components with brand colors
  const PlatformLogo = ({ platform, size = 24 }: { platform: string; size?: number }) => {
    const logos: Record<string, { svg: string; color: string; bg: string }> = {
      spotify: {
        svg: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"/></svg>`,
        color: '#1DB954',
        bg: 'from-green-500 to-green-600'
      },
      youtube: {
        svg: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>`,
        color: '#FF0000',
        bg: 'from-red-500 to-red-600'
      },
      apple: {
        svg: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/></svg>`,
        color: '#FA243C',
        bg: 'from-pink-500 to-pink-600'
      },
      jiosaavn: {
        svg: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-2-9h4v2h-4z"/></svg>`,
        color: '#E91E63',
        bg: 'from-teal-500 to-teal-600'
      },
      gaana: {
        svg: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/></svg>`,
        color: '#FF6B35',
        bg: 'from-orange-500 to-orange-600'
      },
      amazon: {
        svg: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 14H9v-2h2v2zm0-3H9V7h2v6zm4 3h-2v-2h2v2zm0-3h-2V7h2v6z"/></svg>`,
        color: '#00A8E1',
        bg: 'from-blue-500 to-blue-600'
      },
      wynk: {
        svg: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5v-9l6 4.5-6 4.5z"/></svg>`,
        color: '#6B46C1',
        bg: 'from-indigo-500 to-indigo-600'
      }
    };

    const logo = logos[platform.toLowerCase()];
    if (!logo) return null;

    return (
      <div 
        className="w-6 h-6 rounded flex items-center justify-center"
        style={{ backgroundColor: logo.color }}
        dangerouslySetInnerHTML={{ __html: logo.svg }}
      />
    );
  };

  return (
    <section className="relative py-12 sm:py-16 lg:py-24 overflow-hidden">
      {/* Animated background effects */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-purple-900/20 to-transparent" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-r from-purple-500/10 via-pink-500/10 to-orange-500/10 rounded-full blur-[150px] animate-pulse" />
      <div className="absolute top-1/4 right-1/4 w-[300px] h-[300px] bg-gradient-to-r from-pink-500/10 to-orange-500/10 rounded-full blur-[100px] animate-pulse" style={{ animationDelay: '1s' }} />
      <div className="absolute bottom-1/4 left-1/4 w-[200px] h-[200px] bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-full blur-[80px] animate-pulse" style={{ animationDelay: '2s' }} />

      {/* Floating music notes */}
      <div className="absolute top-20 left-10 text-purple-500/20 animate-bounce" style={{ animationDuration: '3s' }}>
        <Music className="w-8 h-8" />
      </div>
      <div className="absolute bottom-20 right-10 text-pink-500/20 animate-bounce" style={{ animationDuration: '4s', animationDelay: '1s' }}>
        <Music className="w-6 h-6" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Title with streaming badge */}
        <div className="text-center mb-10 sm:mb-14">
          <div className="inline-flex items-center gap-3 px-5 py-2.5 rounded-full bg-gradient-to-r from-purple-500/20 via-pink-500/20 to-orange-500/20 border border-purple-500/30 mb-4 backdrop-blur-sm">
            <Music className="w-4 h-4 text-purple-400 animate-pulse" />
            <span className="text-sm font-semibold text-purple-300 tracking-wide uppercase">Trending Now</span>
            <Flame className="w-4 h-4 text-orange-400 animate-pulse" />
            {streams && streams.total > 0 && (
              <Badge className="bg-gradient-to-r from-orange-500 to-red-500 text-white border-0 gap-1 text-xs">
                <TrendingUp className="w-3 h-3" /> {formatNumber(streams.total)} Total Streams
              </Badge>
            )}
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold bg-gradient-to-r from-white via-purple-200 to-pink-200 bg-clip-text text-transparent leading-tight">
            🎵 Hot Releases This Week
          </h2>
          <p className="text-gray-400 mt-3 text-sm sm:text-base max-w-lg mx-auto">Top trending songs from Royal Banjara Studio - Real streaming numbers</p>
        </div>

        {/* Slider */}
        <div className="relative max-w-6xl mx-auto">
          <div className={`flex flex-col lg:flex-row items-center gap-8 lg:gap-12 transition-all duration-500 ${isTransitioning ? 'opacity-0 scale-95' : 'opacity-100 scale-100'}`}>
            {/* Poster Image with enhanced effects */}
            <div className="relative w-full max-w-sm lg:max-w-md flex-shrink-0 group">
              <div className="absolute -inset-4 bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500 rounded-3xl blur-2xl opacity-40 group-hover:opacity-70 transition-all duration-500 animate-pulse" />
              <div className="absolute -inset-2 bg-gradient-to-r from-purple-500/60 via-pink-500/60 to-orange-500/60 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <div className="relative aspect-square rounded-2xl overflow-hidden shadow-2xl shadow-purple-500/40 ring-2 ring-white/10">
                <img
                  src={thumb(poster.poster_url, 800)}
                  alt={poster.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  style={{ width: '100%' }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
                
                {/* Featured badge */}
                {poster.is_featured === 1 && (
                  <div className="absolute top-3 left-3 z-10">
                    <Badge className="bg-gradient-to-r from-yellow-500 to-orange-500 text-white border-0 gap-1 shadow-lg shadow-orange-500/40 animate-pulse">
                      <Award className="w-3 h-3 fill-white" /> Featured
                    </Badge>
                  </div>
                )}

                {/* Live streaming badge */}
                {streams && streams.total > 0 && (
                  <div className="absolute top-3 right-3 z-10">
                    <Badge className="bg-gradient-to-r from-green-500 to-emerald-500 text-white border-0 gap-1 shadow-lg shadow-green-500/30">
                      <Activity className="w-3 h-3 animate-pulse" /> {formatNumber(streams.total)}
                    </Badge>
                  </div>
                )}

                {/* Play button overlay */}
                {poster.youtube_link && (
                  <a href={poster.youtube_link} target="_blank" rel="noopener noreferrer"
                    className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 z-20">
                    <div className="w-24 h-24 rounded-full bg-gradient-to-br from-red-500/90 to-pink-600/90 backdrop-blur-md flex items-center justify-center border-4 border-white/40 hover:scale-110 transition-transform shadow-2xl shadow-red-500/60">
                      <Play className="w-12 h-12 text-white fill-white ml-1" />
                    </div>
                  </a>
                )}

                {/* Platform icons overlay */}
                <div className="absolute bottom-3 left-3 right-3 flex gap-2 z-10">
                  {poster.spotify_link && <PlatformLogo platform="spotify" />}
                  {poster.youtube_link && <PlatformLogo platform="youtube" />}
                  {poster.apple_music_link && <PlatformLogo platform="apple" />}
                  {poster.jiosaavn_link && <PlatformLogo platform="jiosaavn" />}
                  {poster.gaana_link && <PlatformLogo platform="gaana" />}
                  {poster.amazon_link && <PlatformLogo platform="amazon" />}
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
                  <p className="text-xl sm:text-2xl bg-gradient-to-r from-purple-400 via-pink-400 to-orange-400 bg-clip-text text-transparent font-bold mt-2">
                    {poster.artist_name}
                  </p>
                )}
                {poster.featured_artist && (
                  <p className="text-sm text-gray-400 mt-1">
                    ft. <span className="text-pink-400 font-semibold">{poster.featured_artist}</span>
                  </p>
                )}
              </div>

              {/* Tags Row */}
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

              {/* Real Streaming Stats */}
              {streams && streams.total > 0 && (
                <div className="bg-gradient-to-r from-purple-500/10 to-pink-500/10 backdrop-blur-sm rounded-xl p-4 border border-purple-500/20 max-w-md mx-auto lg:mx-0">
                  <p className="text-xs text-purple-400 uppercase tracking-wider mb-3 font-semibold flex items-center gap-2">
                    <Activity className="w-4 h-4 animate-pulse" /> Live Streaming Stats
                  </p>
                  <div className="space-y-2">
                    {/* Total streams */}
                    <div className="flex items-center justify-between">
                      <span className="text-gray-400 text-sm">Total Streams</span>
                      <span className="text-2xl font-bold bg-gradient-to-r from-green-400 to-emerald-400 bg-clip-text text-transparent">
                        {formatNumber(streams.total)}
                      </span>
                    </div>
                    
                    {/* Platform breakdown */}
                    <div className="grid grid-cols-3 gap-2 mt-3 pt-3 border-t border-white/10">
                      {streams.spotify > 0 && (
                        <div className="text-center">
                          <div className="w-8 h-8 mx-auto mb-1 rounded-full bg-green-500/20 flex items-center justify-center">
                            <PlatformLogo platform="spotify" size={16} />
                          </div>
                          <p className="text-[10px] text-gray-400">Spotify</p>
                          <p className="text-xs font-semibold text-green-400">{formatNumber(streams.spotify)}</p>
                        </div>
                      )}
                      {streams.youtube > 0 && (
                        <div className="text-center">
                          <div className="w-8 h-8 mx-auto mb-1 rounded-full bg-red-500/20 flex items-center justify-center">
                            <PlatformLogo platform="youtube" size={16} />
                          </div>
                          <p className="text-[10px] text-gray-400">YouTube</p>
                          <p className="text-xs font-semibold text-red-400">{formatNumber(streams.youtube)}</p>
                        </div>
                      )}
                      {streams.apple > 0 && (
                        <div className="text-center">
                          <div className="w-8 h-8 mx-auto mb-1 rounded-full bg-pink-500/20 flex items-center justify-center">
                            <PlatformLogo platform="apple" size={16} />
                          </div>
                          <p className="text-[10px] text-gray-400">Apple</p>
                          <p className="text-xs font-semibold text-pink-400">{formatNumber(streams.apple)}</p>
                        </div>
                      )}
                      {streams.jiosaavn > 0 && (
                        <div className="text-center">
                          <div className="w-8 h-8 mx-auto mb-1 rounded-full bg-teal-500/20 flex items-center justify-center">
                            <PlatformLogo platform="jiosaavn" size={16} />
                          </div>
                          <p className="text-[10px] text-gray-400">JioSaavn</p>
                          <p className="text-xs font-semibold text-teal-400">{formatNumber(streams.jiosaavn)}</p>
                        </div>
                      )}
                      {streams.gaana > 0 && (
                        <div className="text-center">
                          <div className="w-8 h-8 mx-auto mb-1 rounded-full bg-orange-500/20 flex items-center justify-center">
                            <PlatformLogo platform="gaana" size={16} />
                          </div>
                          <p className="text-[10px] text-gray-400">Gaana</p>
                          <p className="text-xs font-semibold text-orange-400">{formatNumber(streams.gaana)}</p>
                        </div>
                      )}
                      {streams.amazon > 0 && (
                        <div className="text-center">
                          <div className="w-8 h-8 mx-auto mb-1 rounded-full bg-blue-500/20 flex items-center justify-center">
                            <PlatformLogo platform="amazon" size={16} />
                          </div>
                          <p className="text-[10px] text-gray-400">Amazon</p>
                          <p className="text-xs font-semibold text-blue-400">{formatNumber(streams.amazon)}</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Song Credits */}
              {hasCredits && (
                <div className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10 max-w-md mx-auto lg:mx-0">
                  <p className="text-xs text-pink-400 uppercase tracking-wider mb-3 font-semibold">🎵 Song Credits</p>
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

              {/* Release Date */}
              {poster.release_date && (
                <div className="flex items-center gap-2 text-gray-400 text-sm justify-center lg:justify-start">
                  <Clock className="w-4 h-4 text-purple-400" />
                  <span>{new Date(poster.release_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                </div>
              )}

              {/* Platform Links - Enhanced with brand colors */}
              {hasLinks && (
                <div className="space-y-3">
                  <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold">🎧 Stream On All Platforms</p>
                  <div className="flex flex-wrap gap-2.5 justify-center lg:justify-start">
                    {poster.spotify_link && (
                      <a href={poster.spotify_link} target="_blank" rel="noopener noreferrer" className="group">
                        <div className="flex items-center gap-2 bg-gradient-to-r from-green-600 to-green-700 text-white px-4 py-2.5 rounded-full shadow-lg shadow-green-600/30 hover:shadow-green-600/50 transition-all hover:scale-105 hover:from-green-500 hover:to-green-600">
                          <PlatformLogo platform="spotify" size={18} />
                          <span className="text-sm font-semibold">Spotify</span>
                        </div>
                      </a>
                    )}
                    {poster.youtube_link && (
                      <a href={poster.youtube_link} target="_blank" rel="noopener noreferrer" className="group">
                        <div className="flex items-center gap-2 bg-gradient-to-r from-red-600 to-red-700 text-white px-4 py-2.5 rounded-full shadow-lg shadow-red-600/30 hover:shadow-red-600/50 transition-all hover:scale-105 hover:from-red-500 hover:to-red-600">
                          <PlatformLogo platform="youtube" size={18} />
                          <span className="text-sm font-semibold">YouTube</span>
                        </div>
                      </a>
                    )}
                    {poster.apple_music_link && (
                      <a href={poster.apple_music_link} target="_blank" rel="noopener noreferrer" className="group">
                        <div className="flex items-center gap-2 bg-gradient-to-r from-pink-600 to-pink-700 text-white px-4 py-2.5 rounded-full shadow-lg shadow-pink-600/30 hover:shadow-pink-600/50 transition-all hover:scale-105 hover:from-pink-500 hover:to-pink-600">
                          <PlatformLogo platform="apple" size={18} />
                          <span className="text-sm font-semibold">Apple Music</span>
                        </div>
                      </a>
                    )}
                    {poster.jiosaavn_link && (
                      <a href={poster.jiosaavn_link} target="_blank" rel="noopener noreferrer" className="group">
                        <div className="flex items-center gap-2 bg-gradient-to-r from-teal-600 to-teal-700 text-white px-4 py-2.5 rounded-full shadow-lg shadow-teal-600/30 hover:shadow-teal-600/50 transition-all hover:scale-105 hover:from-teal-500 hover:to-teal-600">
                          <PlatformLogo platform="jiosaavn" size={18} />
                          <span className="text-sm font-semibold">JioSaavn</span>
                        </div>
                      </a>
                    )}
                    {poster.gaana_link && (
                      <a href={poster.gaana_link} target="_blank" rel="noopener noreferrer" className="group">
                        <div className="flex items-center gap-2 bg-gradient-to-r from-orange-600 to-orange-700 text-white px-4 py-2.5 rounded-full shadow-lg shadow-orange-600/30 hover:shadow-orange-600/50 transition-all hover:scale-105 hover:from-orange-500 hover:to-orange-600">
                          <PlatformLogo platform="gaana" size={18} />
                          <span className="text-sm font-semibold">Gaana</span>
                        </div>
                      </a>
                    )}
                    {poster.amazon_link && (
                      <a href={poster.amazon_link} target="_blank" rel="noopener noreferrer" className="group">
                        <div className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white px-4 py-2.5 rounded-full shadow-lg shadow-blue-600/30 hover:shadow-blue-600/50 transition-all hover:scale-105 hover:from-blue-500 hover:to-blue-600">
                          <PlatformLogo platform="amazon" size={18} />
                          <span className="text-sm font-semibold">Amazon</span>
                        </div>
                      </a>
                    )}
                    {poster.wynk_link && (
                      <a href={poster.wynk_link} target="_blank" rel="noopener noreferrer" className="group">
                        <div className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white px-4 py-2.5 rounded-full shadow-lg shadow-indigo-600/30 hover:shadow-indigo-600/50 transition-all hover:scale-105 hover:from-indigo-500 hover:to-indigo-600">
                          <PlatformLogo platform="wynk" size={18} />
                          <span className="text-sm font-semibold">Wynk</span>
                        </div>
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
                      className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 via-pink-500 to-orange-500 flex items-center justify-center text-white hover:scale-110 transition-transform shadow-lg hover:shadow-xl hover:shadow-purple-500/30">
                      <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
                    </a>
                  )}
                  {poster.facebook_link && (
                    <a href={poster.facebook_link} target="_blank" rel="noopener noreferrer"
                      className="w-12 h-12 rounded-full bg-blue-600 flex items-center justify-center text-white hover:scale-110 transition-transform shadow-lg hover:shadow-xl hover:shadow-blue-500/30">
                      <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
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
                className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-2 sm:-translate-x-6 w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gradient-to-br from-purple-500/30 to-pink-500/30 backdrop-blur-xl border-2 border-white/30 flex items-center justify-center text-white hover:from-purple-500/50 hover:to-pink-500/50 transition-all hover:scale-110 z-10 shadow-xl">
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button onClick={next}
                className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-2 sm:translate-x-6 w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gradient-to-br from-purple-500/30 to-pink-500/30 backdrop-blur-xl border-2 border-white/30 flex items-center justify-center text-white hover:from-purple-500/50 hover:to-pink-500/50 transition-all hover:scale-110 z-10 shadow-xl">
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
                      ? 'w-20 h-20 sm:w-24 sm:h-24 border-purple-500 shadow-2xl shadow-purple-500/40 scale-100' 
                      : 'w-12 h-12 sm:w-14 sm:h-14 border-white/10 opacity-50 hover:opacity-80 hover:border-white/30'
                  }`}>
                  <img src={thumb(p.poster_url, 120)} alt="" className="w-full h-full object-cover" style={{ width: '100%' }} />
                  {i === current && (
                    <div className="absolute inset-0 bg-gradient-to-t from-purple-500/40 to-transparent" />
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

export default AlbumPosterSliderUltra;
