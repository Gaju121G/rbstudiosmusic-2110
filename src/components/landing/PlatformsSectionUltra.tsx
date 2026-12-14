// @ts-nocheck
import { Globe, CheckCircle, Sparkles, Music2 } from 'lucide-react';

const platforms = [
  { 
    name: 'Spotify', 
    color: '#1DB954', 
    icon: `<svg viewBox="0 0 24 24" fill="currentColor" class="w-6 h-6"><path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"/></svg>`
  },
  { 
    name: 'Apple Music', 
    color: '#FA243C', 
    icon: `<svg viewBox="0 0 24 24" fill="currentColor" class="w-6 h-6"><path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09-.935 0-2.35-1.078-3.96-1.056z"/></svg>`
  },
  { 
    name: 'Amazon Music', 
    color: '#FF9900', 
    icon: `<svg viewBox="0 0 24 24" fill="currentColor" class="w-6 h-6"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/></svg>`
  },
  { 
    name: 'YouTube Music', 
    color: '#FF0000', 
    icon: `<svg viewBox="0 0 24 24" fill="currentColor" class="w-6 h-6"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zM9.5 14.67V9.33c0-.79.88-1.27 1.54-.84l4.15 2.67c.61.39.61 1.29 0 1.68l-4.15 2.67c-.66.43-1.54-.05-1.54-.84z"/></svg>`
  },
  { 
    name: 'Deezer', 
    color: '#FEAA2D', 
    icon: `<svg viewBox="0 0 24 24" fill="currentColor" class="w-6 h-6"><path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm6 14h-3v-6h3v6zm-4.5 0h-3v-9h3v9zm-4.5 0h-3v-4h3v4z"/></svg>`
  },
  { 
    name: 'Tidal', 
    color: '#00FFFF', 
    icon: `<svg viewBox="0 0 24 24" fill="currentColor" class="w-6 h-6"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm5 14h-2V8h2v8zm-3 0h-2v-6h2v6zm-3 0h-2v-4h2v4zm-3 0H6v-2h2v2z"/></svg>`
  },
  { 
    name: 'Pandora', 
    color: '#005483', 
    icon: `<svg viewBox="0 0 24 24" fill="currentColor" class="w-6 h-6"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm3 15h-2v-2h2v2zm0-4h-2v-2h2v2zm0-4h-2V7h2v2z"/></svg>`
  },
  { 
    name: 'SoundCloud', 
    color: '#FF5500', 
    icon: `<svg viewBox="0 0 24 24" fill="currentColor" class="w-6 h-6"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4 14h-1v-6h-1v6h-1v-4h-1v4h-1V9h-1v7H9v-3H8v3H7v-5H6v5H5V8H4v8H3v2h13v-2z"/></svg>`
  },
  { 
    name: 'JioSaavn', 
    color: '#2BC5B4', 
    icon: `<svg viewBox="0 0 24 24" fill="currentColor" class="w-6 h-6"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14l-4-4 1.41-1.41L10 13.17l6.59-6.59L18 8l-8 8z"/></svg>`
  },
  { 
    name: 'Gaana', 
    color: '#E72C30', 
    icon: `<svg viewBox="0 0 24 24" fill="currentColor" class="w-6 h-6"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm3 10h-4v4h-2v-4H5v-2h4V6h2v4h4v2z"/></svg>`
  },
  { 
    name: 'Wynk', 
    color: '#0070E0', 
    icon: `<svg viewBox="0 0 24 24" fill="currentColor" class="w-6 h-6"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4 11h-3v3h-2v-3H8v-2h3V8h2v3h3v2z"/></svg>`
  },
  { 
    name: 'Hungama', 
    color: '#FF5A00', 
    icon: `<svg viewBox="0 0 24 24" fill="currentColor" class="w-6 h-6"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm3.5 11.5c0 1.38-1.12 2.5-2.5 2.5h-4v-5h4c1.38 0 2.5 1.12 2.5 2.5z"/></svg>`
  },
  { 
    name: 'Anghami', 
    color: '#6C3BAA', 
    icon: `<svg viewBox="0 0 24 24" fill="currentColor" class="w-6 h-6"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm2 14h-4V8h4v8z"/></svg>`
  },
  { 
    name: 'Boomplay', 
    color: '#F5A623', 
    icon: `<svg viewBox="0 0 24 24" fill="currentColor" class="w-6 h-6"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm3 13h-2V9h2v6zm-3 0H9V7h3v8zm-3 0H7v-4h2v4z"/></svg>`
  },
  { 
    name: 'Resso', 
    color: '#00BFFF', 
    icon: `<svg viewBox="0 0 24 24" fill="currentColor" class="w-6 h-6"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm2 14h-4V8h4v8z"/></svg>`
  },
  { 
    name: 'Instagram', 
    color: '#E4405F', 
    icon: `<svg viewBox="0 0 24 24" fill="currentColor" class="w-6 h-6"><path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6m9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5-5 5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3z"/></svg>`
  },
  { 
    name: 'Facebook', 
    color: '#1877F2', 
    icon: `<svg viewBox="0 0 24 24" fill="currentColor" class="w-6 h-6"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>`
  },
  { 
    name: 'TikTok', 
    color: '#000000', 
    icon: `<svg viewBox="0 0 24 24" fill="currentColor" class="w-6 h-6"><path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/></svg>`
  },
  { 
    name: 'Shazam', 
    color: '#0088FF', 
    icon: `<svg viewBox="0 0 24 24" fill="currentColor" class="w-6 h-6"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-1-13h2v6h-2zm-4 3h2v6H7zm8 0h2v6h-2z"/></svg>`
  },
  { 
    name: 'Audiomack', 
    color: '#FF6B00', 
    icon: `<svg viewBox="0 0 24 24" fill="currentColor" class="w-6 h-6"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5v-9l6 4.5-6 4.5z"/></svg>`
  },
];

const PlatformsSectionUltra = () => {
  return (
    <section className="py-16 sm:py-24 relative overflow-hidden">
      {/* Static Background - No Animations */}
      <div className="absolute inset-0">
        <div className="absolute top-1/4 left-0 w-96 h-96 bg-purple-600/10 rounded-full blur-[150px]" />
        <div className="absolute bottom-1/4 right-0 w-96 h-96 bg-pink-600/10 rounded-full blur-[120px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-cyan-500/10 rounded-full blur-[200px]" />
      </div>

      {/* Static Globe - No Spin */}
      <div className="absolute top-10 right-10 hidden lg:block">
        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-tr from-purple-500/20 via-pink-500/10 to-transparent rounded-full blur-2xl" />
          <Globe className="relative w-24 h-24 text-purple-500/30" />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        {/* Header - No Animations */}
        <div className="text-center mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-morphism border border-cyan-500/30 cursor-default mb-6">
            <div className="w-2 h-2 bg-cyan-400 rounded-full" />
            <Music2 className="w-4 h-4 text-cyan-400" />
            <span className="text-sm text-gray-300">Global Reach</span>
            <Sparkles className="w-4 h-4 text-yellow-400" />
          </div>

          <h2 className="text-responsive-3xl sm:text-4xl md:text-5xl font-bold text-white mb-4">
            Reach <span className="bg-gradient-to-r from-cyan-400 via-purple-500 to-pink-500 bg-clip-text text-transparent">150+ Platforms</span>
          </h2>
          <p className="text-responsive-base sm:text-xl text-gray-400 max-w-2xl mx-auto">
            Your music, available everywhere your fans listen. One upload, global distribution.
          </p>
        </div>

        {/* Platforms Grid with Real Logos - No Entry Animations */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4 mb-12">
          {platforms.map((platform, index) => (
            <div key={index} className="group relative">
              {/* Glow Effect on Hover Only */}
              <div 
                className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-xl"
                style={{ backgroundColor: platform.color }}
              />
              
              <div 
                className="relative px-4 py-3 sm:py-4 rounded-xl glass-morphism border border-white/10 hover:border-white/30 hover:scale-105 transition-all duration-300 cursor-pointer group-hover:shadow-xl"
                style={{ boxShadow: `0 0 20px ${platform.color}15` }}
              >
                <div className="flex items-center gap-2 sm:gap-3">
                  {/* SVG Icon Container */}
                  <div 
                    className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: `${platform.color}20` }}
                    dangerouslySetInnerHTML={{ __html: platform.icon }}
                  />
                  <span className="font-medium text-white text-xs sm:text-sm truncate">{platform.name}</span>
                  <CheckCircle 
                    className="w-3 h-3 sm:w-4 sm:h-4 ml-auto opacity-0 group-hover:opacity-100 transition-all duration-300" 
                    style={{ color: platform.color }}
                  />
                </div>
                
                {/* Bottom accent line on hover */}
                <div 
                  className="absolute bottom-0 left-0 right-0 h-0.5 rounded-b-xl scale-x-0 group-hover:scale-x-100 transition-transform duration-300"
                  style={{ background: `linear-gradient(90deg, transparent, ${platform.color}, transparent)` }}
                />
              </div>
            </div>
          ))}
        </div>

        {/* "And many more" - Static */}
        <div className="text-center">
          <div className="inline-flex flex-col sm:flex-row items-center gap-4 px-6 py-4 rounded-2xl glass-morphism border border-purple-500/30 cursor-default">
            <div className="flex items-center gap-3">
              <div className="flex -space-x-2">
                {['🎵', '🎧', '🎤', '📻'].map((emoji, i) => (
                  <div 
                    key={i}
                    className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500/30 to-pink-500/30 flex items-center justify-center border border-white/20"
                    style={{ zIndex: 4 - i }}
                  >
                    <span className="text-sm">{emoji}</span>
                  </div>
                ))}
              </div>
              <span className="text-gray-300 font-semibold">+ 130 more platforms</span>
            </div>
            <div className="h-px sm:h-6 w-full sm:w-px bg-white/20" />
            <p className="text-sm text-gray-400">
              Including regional services <span className="text-purple-400 font-medium">worldwide</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PlatformsSectionUltra;
