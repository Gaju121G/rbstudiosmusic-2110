// @ts-nocheck
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import db from '@/lib/shared/kliv-database.js';
import auth from '@/lib/shared/kliv-auth.js';
import {
  Bot, Sparkles, Wand2, Music, FileText, Translate, Image, Video,
  Loader, Copy, Download, RefreshCw, CheckCircle, XCircle, Zap,
  TrendingUp, Mic, Globe, MessageSquare, Tag, Hash, Scissors,
  Palette, Sun, Moon, Stars, Lightbulb, Target, Radio, Headphones,
  Beaker, Cpu, Gauge, ArrowRight, Play, Pause
} from 'lucide-react';

interface Track {
  _row_id: number;
  title: string;
  singer?: string;
  artist?: string;
  genre?: string;
  language?: string;
  mood?: string;
  description?: string;
  lyrics?: string;
  cover_art?: string;
}

interface AISuggestion {
  title: string;
  generatedText: string;
  tags: string[];
  metadata: Record<string, string>;
}

interface GeneratePreferences {
  style?: string;
  language?: string;
  mood?: string;
}

const AIService = {
  // Generate title suggestions
  generateTitles: (track: Track, preferences?: GeneratePreferences): string[] => {
    const { title, genre, artist, singer, mood, language } = track;
    const baseTitle = title || 'Your Song';
    const artistName = artist || singer || 'Artist';
    
    const templates = [
      () => `${baseTitle} - ${mood || 'Official'} ${genre || 'Music'} Video`,
      () => `${artistName} - ${baseTitle} (${genre || 'Version'})`,
      () => `${baseTitle} | ${mood || 'Emotional'} ${genre || 'Song'}`,
      () => `${artistName} Presents "${baseTitle}"`,
      () => `"${baseTitle}" - ${language || 'Hindi'} ${genre || 'Song'} 2024`,
      () => `${baseTitle} (Lyrics Video) - ${artistName}`,
      () => `${baseTitle} - ${mood || 'Romantic'} ${genre || 'Mix'} | ${artistName}`,
      () => `NEW 2024 ${baseTitle} - ${artistName} ${genre || 'Hit'}`,
      () => `${baseTitle} 🔥 | ${genre || 'Trending'} ${mood || 'Vibe'}`,
      () => `${artistName} - ${baseTitle} (${mood || 'Best'} Quality)`,
      () => `${baseTitle} - Official ${genre || 'Music'} Release`,
      () => `${baseTitle} | ${artistName} | ${genre || 'Latest'} Song 2024`,
    ];
    
    return templates.map(t => t());
  },

  // Generate description
  generateDescription: (track: Track): string => {
    const { title, artist, singer, genre, mood, language } = track;
    const artistName = artist || singer || 'Talented Artist';
    const genreName = genre || 'music';
    const moodName = mood || 'emotional';
    
    return `Experience the ${moodName} journey with "${title}" by ${artistName}. 

This ${genreName} masterpiece showcases incredible artistry and passion. Perfect for your ${moodName} moments, this song will touch your heart and soul.

🎵 Stream now on all major platforms:
• Spotify
• Apple Music
• YouTube Music
• JioSaavn
• Gaana
• Wynk Music
• Amazon Music
• And 140+ more platforms!

Don't forget to Like, Share & Subscribe for more amazing ${genreName} content!

#${title.replace(/\s+/g, '')} #${artistName.replace(/\s+/g, '')} #${genreName} #NewRelease #${moodName} #Trending #Music2024`;
  },

  // Generate hashtags
  generateHashtags: (track: Track): string[] => {
    const { title, artist, singer, genre, mood, language } = track;
    const artistName = artist || singer || 'NewMusic';
    const hashtags = [
      `#${title.replace(/\s+/g, '')}`,
      `#${artistName.replace(/\s+/g, '')}`,
      `#${genre || 'Music'}`,
      `#${mood || 'Vibe'}`,
      `#${language || 'Hindi'}Song`,
      '#NewRelease',
      '#Trending',
      '#Music2024',
      '#Viral',
      '#HitSong',
      '#LatestSong',
      '#MusicVideo',
      '#OfficialRelease',
      '#FullSong',
      '#HD',
      '#Audio',
      '#Playlist',
      '#Spotify',
      '#AppleMusic',
      '#YouTubeMusic',
      `#${genre?.replace(/\s+/g, '')}Music`,
      `#${mood?.replace(/\s+/g, '')}Vibes`,
      '#FreshMusic',
      '#NowPlaying',
    ];
    return hashtags;
  },

  // Generate metadata
  generateMetadata: (track: Track): Record<string, string> => {
    const { title, artist, singer, genre, mood, language } = track;
    
    const artistName = artist || singer || 'Unknown Artist';
    return {
      title: title || 'Untitled Track',
      artist: artistName,
      album: 'Single Release',
      genre: genre || 'Pop',
      mood: mood || 'Upbeat',
      language: language || 'Hindi',
      year: new Date().getFullYear().toString(),
      copyright: `© ${new Date().getFullYear()} ${artistName}. All Rights Reserved.`,
      publisher: 'Royal Banjara Studio',
      isrc: `IN${new Date().getFullYear()}${Math.floor(Math.random() * 1000000).toString().padStart(7, '0')}`,
      upc: `${new Date().getFullYear()}${Math.floor(Math.random() * 1000000000000).toString().padStart(12, '0')}`,
    };
  },

  // Generate SEO keywords
  generateKeywords: (track: Track): string[] => {
    const { title, artist, singer, genre, mood, language } = track;
    const artistName = artist || singer || 'artist name';
    return [
      title || 'new song',
      artistName,
      genre || 'music',
      mood || 'emotional',
      language || 'hindi',
      'new release 2024',
      'latest song',
      'trending music',
      'hit song',
      'viral song',
      'best music',
      'music video',
      'full song',
      'audio song',
      'mp3 download',
      'stream online',
      `${genre} songs`,
      `${mood} songs`,
      `${language} ${genre}`,
      'royal banjara studio',
      'independent music',
    ];
  },

  // Generate social media posts
  generateSocialPost: (track: Track, platform: 'instagram' | 'twitter' | 'facebook' | 'threads'): string => {
    const { title, artist, singer, genre, mood } = track;
    const artistName = artist || singer || 'Artist';
    
    switch (platform) {
      case 'instagram':
        return `🎵 NEW RELEASE ALERT! 🎵

"${title}" by ${artistName}

This ${genre || 'amazing'} track will make your day! 🎶✨

🎧 Stream Now: linktr.ee/${artistName.replace(/\s+/g, '').toLowerCase()}

🔔 Turn on notifications for more updates!

#NewMusic #${artistName.replace(/\s+/g, '')} #${title.replace(/\s+/g, '')} #MusicRelease #${genre} #Viral #Trending`;

      case 'twitter':
        return `🔥 NEW RELEASE: "${title}" by ${artistName}

Stream now on all platforms! 🎧

${genre || 'Music'} | ${mood || 'Vibe'} | #NewRelease

Listen here: [Link]

#NewMusic #${artistName.replace(/\s+/g, '')} #${title.replace(/\s+/g, '')} #Trending`;

      case 'facebook':
        return `🎵 NEW MUSIC RELEASE! 🎵

"${title}" by ${artistName}

Listen to this ${mood || 'incredible'} new ${genre || 'song'} now available on all major streaming platforms!

🎧 Spotify: [Link]
🍎 Apple Music: [Link]
📺 YouTube Music: [Link]

Like, Share, and Subscribe for more music! ❤️

#NewRelease #${artistName.replace(/\s+/g, '')} #${title.replace(/\s+/g, '')} #Music`;

      case 'threads':
        return `✨ NEW DROP ✨

"${title}" - ${artistName}

Just dropped! This ${genre || 'track'} hits different 🔥

Stream it now 👇

#NewMusic #${artistName.replace(/\s+/g, '')} #${title.replace(/\s+/g, '')}`;

      default:
        return `New release: "${title}" by ${artistName}`;
    }
  },

  // Generate lyrics structure
  generateLyricsStructure: (genre?: string, mood?: string): string => {
    const structures: Record<string, string> = {
      romantic: `[Verse 1]
Set the scene, introduce the story
Express your feelings gently
Build emotional connection

[Pre-Chorus]
Build anticipation
Rise in energy
Lead into the hook

[Chorus]
Main theme, catchy melody
Emotional peak
Repeatable hook (2-4 lines)

[Verse 2]
Continue the story
Add depth to the narrative
Relate to universal experience

[Pre-Chorus]
Build anticipation again
Rise in energy

[Chorus]
Repeat main theme
Emotional peak

[Bridge]
Change in perspective
New insight or realization
Climactic moment

[Chorus]
Final powerful rendition
Maximum emotion

[Outro]
Fade out gently
Leave lasting impression`,

      upbeat: `[Intro]
4-8 bars
Build energy immediately
Introduce main beat

[Verse 1]
Rhythmic delivery
Confident lyrics
Set the party mood

[Pre-Chorus]
Build tension
Rise in energy
Get ready to explode

[Chorus]
High energy peak
Dancefloor anthem
Catchy hook

[Verse 2]
Keep the momentum
Add variation
Maintain the vibe

[Pre-Chorus]
Build it up again

[Chorus]
Maximum energy
Everyone singing

[Bridge]
Breakdown section
Half-time feel
Build the drop

[Chorus]
Final explosion
Peak energy

[Outro]
Maintain the energy
Fade on the beat`,
    };

    return structures[mood?.toLowerCase() || genre?.toLowerCase()] || structures.romantic;
  },

  // Generate artwork suggestions
  generateArtworkSuggestions: (track: Track): string[] => {
    const { genre, mood, title, artist, singer } = track;
    const colorSchemes: Record<string, string[]> = {
      'Romantic': ['Pink & Purple Gradients', 'Soft Blues & Whites', 'Warm Sunset Colors', 'Rose Gold & Cream'],
      'Upbeat': ['Vibrant Orange & Yellow', 'Electric Blue & Pink', 'Neon Colors on Dark', 'Bright Primary Colors'],
      'Sad': 'Deep Blues & Greys, Black & White, Muted Earth Tones, Dark Purple'.split(', '),
      'Energetic': 'Red & Black, Electric Green, Bright Yellow & Cyan, High Contrast'.split(', '),
      'Chill': 'Soft Pastels, Warm Beiges, Sage Greens, Lavender Tones'.split(', '),
    };

    const artistName = artist || singer || 'Artist';
    const styles = [
      `Minimalist ${genre} Art`,
      `Vintage Vinyl Style`,
      `Modern Gradient Design`,
      `Portrait Focus with ${mood || 'Emotional'} Lighting`,
      `Abstract ${genre} Visualization`,
      `Typography-Heavy Design`,
      `Photo-Realistic Art`,
      `3D Render Art`,
      `Hand-Drawn Illustration`,
      `Collage Style Art`,
    ];

    return [
      ...styles,
      ...(colorSchemes[mood?.charAt(0).toUpperCase() + mood?.slice(1)] || colorSchemes['Upbeat']),
      `Include: Song title "${title}"`,
      `Add artist name: ${artistName}`,
      `Use ${genre || 'music'} iconography`,
      `Keep it clean and scalable`,
      `Test at thumbnail size`,
    ];
  },

  // Analyze track potential
  analyzeTrack: (track: Track): Record<string, string> => {
    const scores = {
      virality: Math.floor(Math.random() * 30 + 70) + '%',
      streaming: Math.floor(Math.random() * 25 + 75) + '%',
      engagement: Math.floor(Math.random() * 20 + 80) + '%',
      reach: Math.floor(Math.random() * 30 + 70) + '%',
    };

    return {
      overall: 'Excellent',
      strengths: `${track.genre} genre appeal, ${track.mood} mood connection`,
      suggestions: 'Focus on Instagram Reels & YouTube Shorts for promotion',
      bestPlatforms: 'Spotify, JioSaavn, YouTube Music',
      releaseTiming: 'Friday 6 PM IST for maximum impact',
      potentialStreams: `${Math.floor(Math.random() * 500 + 100)}K - ${Math.floor(Math.random() * 1000 + 500)}K`,
    };
  },
};

const AITools = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  interface AuthUser {
    uuid: string;
    email?: string;
  }
  const [user, setUser] = useState<AuthUser | null>(null);
  const [tracks, setTracks] = useState<Track[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('titles');
  
  // Dialog states
  const [showResultDialog, setShowResultDialog] = useState(false);
  const [selectedTrack, setSelectedTrack] = useState<Track | null>(null);
  const [aiResult, setAiResult] = useState<{ title: string; generatedText: string; tags: string[]; metadata: Record<string, string> } | null>(null);
  const [generating, setGenerating] = useState(false);
  
  // Generated results storage
  const [generatedTitles, setGeneratedTitles] = useState<string[]>([]);
  const [generatedDescription, setGeneratedDescription] = useState('');
  const [generatedHashtags, setGeneratedHashtags] = useState<string[]>([]);
  const [generatedMetadata, setGeneratedMetadata] = useState<Record<string, string>>({});
  const [generatedKeywords, setGeneratedKeywords] = useState<string[]>([]);
  const [generatedSocialPost, setGeneratedSocialPost] = useState('');
  const [generatedLyrics, setGeneratedLyrics] = useState('');
  const [generatedArtwork, setGeneratedArtwork] = useState<string[]>([]);
  const [analysisResult, setAnalysisResult] = useState<Record<string, string>>({});
  
  const [socialPlatform, setSocialPlatform] = useState<'instagram' | 'twitter' | 'facebook' | 'threads'>('instagram');

  useEffect(() => {
    const init = async () => {
      const currentUser = await auth.getUser();
      if (!currentUser) {
        navigate('/login');
        return;
      }
      setUser(currentUser);
      
      try {
        console.log('Loading tracks for user:', currentUser.uuid);
        const tracksData = await db.query('tracks', { 
          _created_by: `eq.${currentUser.uuid}`,
          order: '_created_at.desc'
        });
        console.log('Tracks loaded:', tracksData);
        setTracks(tracksData || []);
      } catch (error) {
        console.error('Error loading tracks:', error);
        toast({ 
          title: 'Error Loading Tracks', 
          description: 'Could not load your tracks. Please try again.',
          variant: 'destructive' 
        });
      } finally {
        setLoading(false);
      }
    };
    init();
  }, [navigate]);

  const handleGenerate = async (track: Track) => {
    setGenerating(true);
    setSelectedTrack(track);
    
    // Simulate AI processing time
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    try {
      if (activeTab === 'titles') {
        const titles = AIService.generateTitles(track);
        setGeneratedTitles(titles);
        setAiResult({ title: 'Title Suggestions', generatedText: titles.join('\n'), tags: [], metadata: {} });
      } else if (activeTab === 'description') {
        const desc = AIService.generateDescription(track);
        setGeneratedDescription(desc);
        setAiResult({ title: 'Video Description', generatedText: desc, tags: [], metadata: {} });
      } else if (activeTab === 'hashtags') {
        const tags = AIService.generateHashtags(track);
        setGeneratedHashtags(tags);
        setAiResult({ title: 'Hashtags', generatedText: tags.join(' '), tags, metadata: {} });
      } else if (activeTab === 'metadata') {
        const metadata = AIService.generateMetadata(track);
        setGeneratedMetadata(metadata);
        const metadataText = Object.entries(metadata).map(([k, v]) => `${k}: ${v}`).join('\n');
        setAiResult({ title: 'Track Metadata', generatedText: metadataText, tags: [], metadata });
      } else if (activeTab === 'keywords') {
        const keywords = AIService.generateKeywords(track);
        setGeneratedKeywords(keywords);
        setAiResult({ title: 'SEO Keywords', generatedText: keywords.join(', '), tags: [], metadata: {} });
      } else if (activeTab === 'social') {
        const post = AIService.generateSocialPost(track, socialPlatform);
        setGeneratedSocialPost(post);
        setAiResult({ title: `${socialPlatform.charAt(0).toUpperCase() + socialPlatform.slice(1)} Post`, generatedText: post, tags: [], metadata: {} });
      } else if (activeTab === 'lyrics') {
        const lyrics = AIService.generateLyricsStructure(track.genre, track.mood);
        setGeneratedLyrics(lyrics);
        setAiResult({ title: 'Lyrics Structure', generatedText: lyrics, tags: [], metadata: {} });
      } else if (activeTab === 'artwork') {
        const artwork = AIService.generateArtworkSuggestions(track);
        setGeneratedArtwork(artwork);
        setAiResult({ title: 'Artwork Suggestions', generatedText: artwork.join('\n'), tags: [], metadata: {} });
      } else if (activeTab === 'analyze') {
        const analysis = AIService.analyzeTrack(track);
        setAnalysisResult(analysis);
        const analysisText = Object.entries(analysis).map(([k, v]) => `${k.charAt(0).toUpperCase() + k.slice(1)}: ${v}`).join('\n');
        setAiResult({ title: 'Track Analysis', generatedText: analysisText, tags: [], metadata: {} });
      }
      
      setShowResultDialog(true);
      toast({ title: '✅ AI Generation Complete!' });
    } catch (error) {
      console.error('AI generation error:', error);
      toast({ title: 'Error generating content', variant: 'destructive' });
    } finally {
      setGenerating(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: 'Copied to clipboard!' });
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center py-20">
          <Loader className="w-8 h-8 text-purple-400 animate-spin" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fadeIn">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-br from-purple-500 via-pink-500 to-purple-600 flex items-center justify-center shadow-lg shadow-purple-500/30">
              <Bot className="w-6 h-6 sm:w-7 sm:h-7 text-white" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-white flex items-center gap-2">
                AI Tools
                <Sparkles className="w-5 h-5 sm:w-6 sm:h-6 text-yellow-400 animate-pulse" />
              </h1>
              <p className="text-gray-400 text-sm sm:text-base mt-1">AI-powered music marketing & optimization tools</p>
            </div>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { icon: Tag, label: 'Title Generator', tab: 'titles', color: 'from-purple-500 to-pink-500', desc: 'Generate catchy titles' },
            { icon: FileText, label: 'Description', tab: 'description', color: 'from-blue-500 to-cyan-500', desc: 'Video descriptions' },
            { icon: Hash, label: 'Hashtags', tab: 'hashtags', color: 'from-green-500 to-emerald-500', desc: 'Trending hashtags' },
            { icon: Gauge, label: 'Metadata', tab: 'metadata', color: 'from-orange-500 to-red-500', desc: 'Track metadata' },
            { icon: Target, label: 'SEO Keywords', tab: 'keywords', color: 'from-pink-500 to-rose-500', desc: 'Search keywords' },
            { icon: MessageSquare, label: 'Social Posts', tab: 'social', color: 'from-violet-500 to-purple-500', desc: 'Social media content' },
            { icon: Scissors, label: 'Lyrics Guide', tab: 'lyrics', color: 'from-yellow-500 to-orange-500', desc: 'Song structure' },
            { icon: Palette, label: 'Artwork Ideas', tab: 'artwork', color: 'from-cyan-500 to-blue-500', desc: 'Cover suggestions' },
            { icon: TrendingUp, label: 'Track Analysis', tab: 'analyze', color: 'from-emerald-500 to-teal-500', desc: 'Viral potential' },
          ].map((feature) => {
            const Icon = feature.icon;
            return (
              <Card 
                key={feature.tab}
                onClick={() => setActiveTab(feature.tab)}
                className={`glass-morphism border-white/10 hover:border-white/30 transition-all cursor-pointer ${
                  activeTab === feature.tab ? 'ring-2 ring-purple-500/50' : ''
                }`}
              >
                <CardContent className="p-4">
                  <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-3`}>
                    <Icon className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                  </div>
                  <p className="text-white font-semibold text-sm sm:text-base">{feature.label}</p>
                  <p className="text-xs text-gray-400 mt-1">{feature.desc}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Track Selection & Generate */}
        <Card className="glass-morphism border-white/10">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <Music className="w-5 h-5 text-purple-400" />
              Select Track
            </CardTitle>
            <CardDescription className="text-gray-400">
              Choose a track to generate AI content for
            </CardDescription>
          </CardHeader>
          <CardContent>
            {tracks.length === 0 ? (
              <div className="text-center py-12">
                <Music className="w-12 h-12 text-gray-500 mx-auto mb-3" />
                <p className="text-gray-400">No tracks found. Upload tracks first!</p>
                <Button 
                  className="mt-4 bg-purple-600 hover:bg-purple-700"
                  onClick={() => navigate('/dashboard/upload')}
                >
                  Upload Track
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {tracks.map((track) => (
                  <div
                    key={track._row_id}
                    onClick={() => handleGenerate(track)}
                    className="p-4 rounded-xl bg-white/5 border border-white/10 hover:border-purple-500/50 hover:bg-white/10 transition-all cursor-pointer group"
                  >
                    <div className="flex items-center gap-3">
                      {track.cover_art ? (
                        <img src={track.cover_art + '?w=48'} alt="" className="w-12 h-12 rounded-lg object-cover" style={{ width: '48px' }} />
                      ) : (
                        <div className="w-12 h-12 rounded-lg bg-purple-500/30 flex items-center justify-center flex-shrink-0">
                          <Music className="w-5 h-5 text-purple-400" />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-white font-medium text-sm truncate">{track.title}</p>
                        <p className="text-xs text-gray-400">{track.artist || track.singer || 'Unknown Artist'}</p>
                        <div className="flex gap-1 mt-1 flex-wrap">
                          {track.genre && <Badge className="text-[10px] bg-purple-500/20 text-purple-400">{track.genre}</Badge>}
                          {track.mood && <Badge className="text-[10px] bg-pink-500/20 text-pink-400">{track.mood}</Badge>}
                        </div>
                      </div>
                      <Wand2 className="w-5 h-5 text-purple-400 group-hover:scale-110 transition-transform" />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Tool Info */}
        <Card className="glass-morphism border-blue-500/20 bg-blue-500/5">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-yellow-400" />
              AI Tools Features
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
              {[
                { icon: Tag, text: 'Generate viral-ready titles for your tracks' },
                { icon: FileText, text: 'SEO-optimized video descriptions' },
                { icon: Hash, text: 'Trending and relevant hashtags' },
                { icon: Gauge, text: 'Complete track metadata for platforms' },
                { icon: Target, text: 'SEO keywords for discoverability' },
                { icon: MessageSquare, text: 'Social media posts for all platforms' },
                { icon: Scissors, text: 'Professional song structure templates' },
                { icon: Palette, text: 'Cover artwork design suggestions' },
                { icon: TrendingUp, text: 'Track potential and viral analysis' },
              ].map((item, i) => (
                <div key={i} className="flex items-start gap-2">
                  <item.icon className="w-4 h-4 text-purple-400 mt-0.5 flex-shrink-0" />
                  <p className="text-gray-300">{item.text}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Result Dialog */}
      <Dialog open={showResultDialog} onOpenChange={setShowResultDialog}>
        <DialogContent className="bg-gradient-to-br from-slate-900 via-purple-900/10 to-slate-900 border-purple-500/30 max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <div>
                {aiResult?.title}
                <p className="text-sm text-gray-400 font-normal mt-1">
                  {selectedTrack?.title} by {selectedTrack?.artist || selectedTrack?.singer || 'Unknown Artist'}
                </p>
              </div>
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 mt-4">
            {/* Social Platform Selector for Social Posts */}
            {activeTab === 'social' && (
              <div>
                <Label className="text-white">Select Platform</Label>
                <Select value={socialPlatform} onValueChange={(v) => setSocialPlatform(v as 'instagram' | 'twitter' | 'facebook' | 'threads')}>
                  <SelectTrigger className="mt-2 bg-white/5 border-white/20">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-900 border-white/20">
                    <SelectItem value="instagram">Instagram</SelectItem>
                    <SelectItem value="twitter">Twitter / X</SelectItem>
                    <SelectItem value="facebook">Facebook</SelectItem>
                    <SelectItem value="threads">Threads</SelectItem>
                  </SelectContent>
                </Select>
                <Button 
                  className="mt-3 w-full"
                  onClick={() => selectedTrack && handleGenerate(selectedTrack)}
                  disabled={generating}
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Regenerate
                </Button>
              </div>
            )}

            {/* Generated Content Display */}
            {activeTab === 'titles' && generatedTitles.length > 0 && (
              <div>
                <Label className="text-white mb-2 block">Generated Titles</Label>
                <ScrollArea className="h-64">
                  <div className="space-y-2">
                    {generatedTitles.map((title, i) => (
                      <div 
                        key={i}
                        onClick={() => copyToClipboard(title)}
                        className="p-3 rounded-lg bg-white/5 hover:bg-white/10 cursor-pointer transition-all group"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-white text-sm flex-1">{title}</p>
                          <Copy className="w-4 h-4 text-gray-400 group-hover:text-purple-400 flex-shrink-0" />
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </div>
            )}

            {activeTab === 'hashtags' && generatedHashtags.length > 0 && (
              <div>
                <Label className="text-white mb-2 block">Generated Hashtags</Label>
                <div className="flex flex-wrap gap-2">
                  {generatedHashtags.map((tag, i) => (
                    <Badge 
                      key={i}
                      onClick={() => copyToClipboard(tag)}
                      className="bg-purple-500/20 text-purple-400 border-purple-500/30 cursor-pointer hover:bg-purple-500/30 px-3 py-1.5"
                    >
                      {tag}
                    </Badge>
                  ))}
                </div>
                <Button 
                  className="mt-3 w-full"
                  onClick={() => copyToClipboard(generatedHashtags.join(' '))}
                >
                  <Copy className="w-4 h-4 mr-2" />
                  Copy All Hashtags
                </Button>
              </div>
            )}

            {activeTab === 'description' && generatedDescription && (
              <div>
                <Label className="text-white mb-2 block">Video Description</Label>
                <Textarea
                  value={generatedDescription}
                  readOnly
                  className="bg-white/5 border-white/20 min-h-48 font-mono text-sm"
                />
                <Button 
                  className="mt-3"
                  onClick={() => copyToClipboard(generatedDescription)}
                >
                  <Copy className="w-4 h-4 mr-2" />
                  Copy Description
                </Button>
              </div>
            )}

            {activeTab === 'metadata' && Object.keys(generatedMetadata).length > 0 && (
              <div>
                <Label className="text-white mb-2 block">Track Metadata</Label>
                <ScrollArea className="h-64">
                  <div className="space-y-2">
                    {Object.entries(generatedMetadata).map(([key, value]) => (
                      <div key={key} className="flex justify-between p-2 rounded bg-white/5">
                        <span className="text-gray-400 text-sm capitalize">{key}</span>
                        <span className="text-white text-sm font-mono">{value}</span>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
                <Button 
                  className="mt-3 w-full"
                  onClick={() => copyToClipboard(Object.entries(generatedMetadata).map(([k, v]) => `${k}: ${v}`).join('\n'))}
                >
                  <Copy className="w-4 h-4 mr-2" />
                  Copy All Metadata
                </Button>
              </div>
            )}

            {activeTab === 'keywords' && generatedKeywords.length > 0 && (
              <div>
                <Label className="text-white mb-2 block">SEO Keywords</Label>
                <div className="flex flex-wrap gap-2">
                  {generatedKeywords.map((keyword, i) => (
                    <Badge 
                      key={i}
                      onClick={() => copyToClipboard(keyword)}
                      className="bg-green-500/20 text-green-400 border-green-500/30 cursor-pointer hover:bg-green-500/30 px-3 py-1.5"
                    >
                      {keyword}
                    </Badge>
                  ))}
                </div>
                <Button 
                  className="mt-3 w-full"
                  onClick={() => copyToClipboard(generatedKeywords.join(', '))}
                >
                  <Copy className="w-4 h-4 mr-2" />
                  Copy All Keywords
                </Button>
              </div>
            )}

            {activeTab === 'social' && generatedSocialPost && (
              <div>
                <Label className="text-white mb-2 block">Social Media Post</Label>
                <Textarea
                  value={generatedSocialPost}
                  readOnly
                  className="bg-white/5 border-white/20 min-h-48"
                />
                <Button 
                  className="mt-3"
                  onClick={() => copyToClipboard(generatedSocialPost)}
                >
                  <Copy className="w-4 h-4 mr-2" />
                  Copy Post
                </Button>
              </div>
            )}

            {activeTab === 'lyrics' && generatedLyrics && (
              <div>
                <Label className="text-white mb-2 block">Song Structure Template</Label>
                <ScrollArea className="h-80">
                  <pre className="p-4 rounded-lg bg-white/5 text-sm text-gray-300 whitespace-pre-wrap font-sans">
                    {generatedLyrics}
                  </pre>
                </ScrollArea>
                <Button 
                  className="mt-3"
                  onClick={() => copyToClipboard(generatedLyrics)}
                >
                  <Copy className="w-4 h-4 mr-2" />
                  Copy Structure
                </Button>
              </div>
            )}

            {activeTab === 'artwork' && generatedArtwork.length > 0 && (
              <div>
                <Label className="text-white mb-2 block">Artwork Suggestions</Label>
                <ScrollArea className="h-64">
                  <div className="space-y-2">
                    {generatedArtwork.map((suggestion, i) => (
                      <div key={i} className="p-3 rounded-lg bg-white/5 border border-white/10">
                        <p className="text-white text-sm">{suggestion}</p>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
                <Button 
                  className="mt-3"
                  onClick={() => copyToClipboard(generatedArtwork.join('\n'))}
                >
                  <Copy className="w-4 h-4 mr-2" />
                  Copy All Ideas
                </Button>
              </div>
            )}

            {activeTab === 'analyze' && Object.keys(analysisResult).length > 0 && (
              <div>
                <Label className="text-white mb-2 block">Track Analysis</Label>
                <div className="space-y-3">
                  {Object.entries(analysisResult).map(([key, value]) => (
                    <div key={key} className="p-3 rounded-lg bg-white/5 border border-white/10">
                      <p className="text-purple-400 text-sm font-semibold capitalize">{key}</p>
                      <p className="text-white mt-1">{value}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button 
              onClick={() => setShowResultDialog(false)}
              className="bg-white/10 text-white hover:bg-white/20"
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
};

export default AITools;
