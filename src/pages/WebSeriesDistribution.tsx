// @ts-nocheck
import React, { useState, useEffect } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Upload, Play, Check, Loader, Info, Video, Calendar, Clock, Globe, User, List, Tv, Sparkles, PlayCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { content } from '@/lib/shared/kliv-content.js';
import db from '@/lib/shared/kliv-database.js';
import auth from '@/lib/shared/kliv-auth.js';
import WebSeriesEpisodesManager from '@/components/dashboard/WebSeriesEpisodesManager';

interface WebSeries {
  _row_id: number;
  title?: string;
  artist?: string;
  description?: string;
  genre?: string;
  language?: string;
  total_episodes?: number;
  season_number?: number;
  video_url?: string;
  thumbnail_url?: string;
  trailer_url?: string;
  platforms?: string;
  release_date?: string;
  cast_details?: string;
  director?: string;
  producer?: string;
  writer?: string;
  production_house?: string;
  synopsis?: string;
  status?: string;
  rejection_reason?: string;
  _created_by?: string;
  _created_at?: number;
}

const WebSeriesDistribution = () => {
  const [title, setTitle] = useState('');
  const [artist, setArtist] = useState('');
  const [description, setDescription] = useState('');
  const [genre, setGenre] = useState('');
  const [language, setLanguage] = useState('');
  const [totalEpisodes, setTotalEpisodes] = useState('1');
  const [seasonNumber, setSeasonNumber] = useState('1');
  const [director, setDirector] = useState('');
  const [producerName, setProducerName] = useState('');
  const [writer, setWriter] = useState('');
  const [castDetails, setCastDetails] = useState('');
  const [productionHouse, setProductionHouse] = useState('');
  const [synopsis, setSynopsis] = useState('');
  const [releaseDate, setReleaseDate] = useState('');
  const [platforms, setPlatforms] = useState<string[]>([]);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [thumbnailPreview, setThumbnailPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [mySubmissions, setMySubmissions] = useState<WebSeries[]>([]);
  const [loading, setLoading] = useState(true);
  const [showEpisodeManager, setShowEpisodeManager] = useState(false);
  const [selectedWebseriesForEpisodes, setSelectedWebseriesForEpisodes] = useState<WebSeries | null>(null);
  const [episodeCounts, setEpisodeCounts] = useState<Record<number, number>>({});
  const { toast } = useToast();

  const genres = [
    'Drama', 'Thriller', 'Comedy', 'Romance', 'Action', 'Horror',
    'Sci-Fi', 'Crime', 'Mystery', 'Fantasy', 'Documentary', 'Animation', 'Other'
  ];

  const languages = [
    'Hindi', 'English', 'Punjabi', 'Bhojpuri', 'Haryanvi', 'Rajasthani',
    'Tamil', 'Telugu', 'Kannada', 'Malayalam', 'Bengali', 'Marathi',
    'Gujarati', 'Urdu', 'Other'
  ];

  const platformOptions = [
    { id: 'netflix', name: 'Netflix' },
    { id: 'amazon_prime', name: 'Amazon Prime' },
    { id: 'hotstar', name: 'Disney+ Hotstar' },
    { id: 'zee5', name: 'ZEE5' },
    { id: 'sonyliv', name: 'SonyLIV' },
    { id: 'voot', name: 'JioCinema' },
    { id: 'mxplayer', name: 'MX Player' },
    { id: 'altbalaji', name: 'ALTBalaji' },
    { id: 'ullu', name: 'Ullu' },
    { id: 'youtube', name: 'YouTube' },
    { id: 'facebook_watch', name: 'Facebook Watch' },
    { id: 'apple_tv', name: 'Apple TV+' },
    { id: 'aha', name: 'Aha' },
    { id: 'hoichoi', name: 'Hoichoi' },
    { id: 'eros_now', name: 'Eros Now' },
    { id: 'hungama', name: 'Hungama Play' },
  ];

  useEffect(() => {
    fetchMySubmissions();
  }, []);

  const fetchMySubmissions = async () => {
    try {
      const user = await auth.getUser();
      if (!user) return;
      const userId = user.userUuid || user.uuid;
      const [data, episodesData] = await Promise.all([
        db.query('webseries_distributions', {
          _created_by: `eq.${userId}`,
          order: '_created_at.desc'
        }),
        db.query('webseries_episodes', {
          _created_by: `eq.${userId}`
        })
      ]);
      setMySubmissions(data || []);
      
      // Count episodes per web series
      const counts: Record<number, number> = {};
      (episodesData || []).forEach((ep: { webseries_id: number }) => {
        counts[ep.webseries_id] = (counts[ep.webseries_id] || 0) + 1;
      });
      setEpisodeCounts(counts);
    } catch (error) {
      console.error('Error fetching submissions:', error);
    } finally {
      setLoading(false);
    }
  };

  const openEpisodeManager = (ws: WebSeries) => {
    setSelectedWebseriesForEpisodes(ws);
    setShowEpisodeManager(true);
  };

  const handleThumbnailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setThumbnailFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setThumbnailPreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const togglePlatform = (platformId: string) => {
    setPlatforms(prev =>
      prev.includes(platformId) ? prev.filter(p => p !== platformId) : [...prev, platformId]
    );
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!title || !genre || !language) {
      toast({ title: 'Required fields missing', description: 'Please fill title, genre and language.', variant: 'destructive' });
      return;
    }
    if (platforms.length === 0) {
      toast({ title: 'Platforms required', description: 'Select at least one platform.', variant: 'destructive' });
      return;
    }

    setUploading(true);
    setUploadProgress(0);

    try {
      const user = await auth.getUser();
      if (!user) throw new Error('Not authenticated');
      const userId = user.userUuid || user.uuid;

      setUploadProgress(20);
      let videoUrl = '';
      if (videoFile) {
        const videoResult = await content.uploadFile(videoFile, '/content/videos/');
        videoUrl = videoResult.contentUrl;
      }
      setUploadProgress(50);

      let thumbnailUrl = '';
      if (thumbnailFile) {
        const thumbResult = await content.uploadFile(thumbnailFile, '/content/covers/');
        thumbnailUrl = thumbResult.contentUrl;
      }
      setUploadProgress(70);

      await db.insert('webseries_distributions', {
        title,
        artist,
        description,
        genre,
        language,
        total_episodes: parseInt(totalEpisodes) || 1,
        season_number: parseInt(seasonNumber) || 1,
        video_url: videoUrl,
        thumbnail_url: thumbnailUrl,
        platforms: platforms.join(','),
        release_date: releaseDate,
        cast_details: castDetails,
        director,
        producer: producerName,
        writer,
        production_house: productionHouse,
        synopsis,
        status: 'pending',
        _created_by: userId,
      });

      setUploadProgress(100);
      toast({ title: 'Web Series Submitted!', description: 'Your web series has been submitted for review.' });

      setTitle(''); setArtist(''); setDescription(''); setGenre(''); setLanguage('');
      setTotalEpisodes('1'); setSeasonNumber('1'); setDirector(''); setProducerName('');
      setWriter(''); setCastDetails(''); setProductionHouse(''); setSynopsis('');
      setReleaseDate(''); setPlatforms([]); setVideoFile(null); setThumbnailFile(null);
      setThumbnailPreview(null);
      fetchMySubmissions();
    } catch (error) {
      console.error('Submit error:', error);
      toast({ title: 'Submission failed', description: 'Please try again.', variant: 'destructive' });
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'live': return <Badge className="bg-green-500/20 text-green-400 border-green-500/30">Live</Badge>;
      case 'approved': return <Badge className="bg-green-500/20 text-green-400 border-green-500/30">Approved</Badge>;
      case 'review': return <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30">Under Review</Badge>;
      case 'rejected': return <Badge className="bg-red-500/20 text-red-400 border-red-500/30">Rejected</Badge>;
      default: return <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30">Pending</Badge>;
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 pb-10">
        {/* Stylish Header */}
        <div className="relative overflow-hidden rounded-2xl p-6 sm:p-8">
          <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500" />
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNIDQwIDAgTCAwIDAgMCA0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLW9wYWNpdHk9IjAuMSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-30" />
          <div className="relative flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
              <Play className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-white">Web Series Distribution</h1>
              <p className="text-white/80 mt-1">Distribute your web series to OTT platforms worldwide</p>
            </div>
          </div>
          <div className="absolute top-4 right-4 opacity-20">
            <Video className="w-24 h-24 text-white" />
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Form */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="glass-morphism border-white/10">
              <CardContent className="p-6">
                <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                  <Upload className="w-5 h-5 text-indigo-400" />
                  Submit Web Series
                </h2>
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Web Series Title *</Label>
                      <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Enter title" className="bg-white/5 border-white/10 focus:border-indigo-500" required />
                    </div>
                    <div className="space-y-2">
                      <Label>Production House</Label>
                      <Input value={productionHouse} onChange={(e) => setProductionHouse(e.target.value)} placeholder="Production house name" className="bg-white/5 border-white/10 focus:border-indigo-500" />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label>Genre *</Label>
                      <Select value={genre} onValueChange={setGenre}>
                        <SelectTrigger className="bg-white/5 border-white/10"><SelectValue placeholder="Select genre" /></SelectTrigger>
                        <SelectContent className="bg-gray-900 border-white/10">
                          {genres.map(g => <SelectItem key={g} value={g.toLowerCase()}>{g}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Language *</Label>
                      <Select value={language} onValueChange={setLanguage}>
                        <SelectTrigger className="bg-white/5 border-white/10"><SelectValue placeholder="Select language" /></SelectTrigger>
                        <SelectContent className="bg-gray-900 border-white/10">
                          {languages.map(l => <SelectItem key={l} value={l.toLowerCase()}>{l}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Release Date</Label>
                      <Input type="date" value={releaseDate} onChange={(e) => setReleaseDate(e.target.value)} className="bg-white/5 border-white/10 focus:border-indigo-500" />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Total Episodes</Label>
                      <Input type="number" min="1" value={totalEpisodes} onChange={(e) => setTotalEpisodes(e.target.value)} className="bg-white/5 border-white/10 focus:border-indigo-500" />
                    </div>
                    <div className="space-y-2">
                      <Label>Season Number</Label>
                      <Input type="number" min="1" value={seasonNumber} onChange={(e) => setSeasonNumber(e.target.value)} className="bg-white/5 border-white/10 focus:border-indigo-500" />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label>Director</Label>
                      <Input value={director} onChange={(e) => setDirector(e.target.value)} placeholder="Director name" className="bg-white/5 border-white/10 focus:border-indigo-500" />
                    </div>
                    <div className="space-y-2">
                      <Label>Producer</Label>
                      <Input value={producerName} onChange={(e) => setProducerName(e.target.value)} placeholder="Producer name" className="bg-white/5 border-white/10 focus:border-indigo-500" />
                    </div>
                    <div className="space-y-2">
                      <Label>Writer</Label>
                      <Input value={writer} onChange={(e) => setWriter(e.target.value)} placeholder="Writer name" className="bg-white/5 border-white/10 focus:border-indigo-500" />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Cast Details</Label>
                    <Input value={castDetails} onChange={(e) => setCastDetails(e.target.value)} placeholder="Main cast names (comma separated)" className="bg-white/5 border-white/10 focus:border-indigo-500" />
                  </div>

                  <div className="space-y-2">
                    <Label>Synopsis</Label>
                    <Textarea value={synopsis} onChange={(e) => setSynopsis(e.target.value)} placeholder="Brief synopsis of your web series..." className="bg-white/5 border-white/10 focus:border-indigo-500 min-h-24" />
                  </div>

                  <div className="space-y-2">
                    <Label>Poster / Thumbnail Image</Label>
                    <Input type="file" accept="image/*" onChange={handleThumbnailChange} className="bg-white/5 border-white/10" />
                    {thumbnailPreview && (
                      <div className="mt-2 rounded-lg overflow-hidden w-32 h-20">
                        <img src={thumbnailPreview} alt="Thumbnail" className="w-full h-full object-cover" style={{ width: '128px' }} />
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label>Video / Trailer File</Label>
                    <Input type="file" accept="video/*" onChange={(e) => setVideoFile(e.target.files?.[0] || null)} className="bg-white/5 border-white/10" />
                    {videoFile && <p className="text-sm text-green-400 flex items-center gap-2"><Check className="w-4 h-4" />{videoFile.name}</p>}
                  </div>

                  {/* Platforms */}
                  <div className="space-y-3">
                    <Label>Target OTT Platforms *</Label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {platformOptions.map((p) => {
                        const isSelected = platforms.includes(p.id);
                        return (
                          <button key={p.id} type="button" onClick={() => togglePlatform(p.id)}
                            className={`p-3 rounded-xl border-2 transition-all text-center ${isSelected ? 'border-indigo-500 bg-indigo-500/20 shadow-lg shadow-indigo-500/10' : 'border-white/10 bg-white/5 hover:border-white/20'}`}>
                            <p className={`text-xs font-medium truncate ${isSelected ? 'text-indigo-300' : 'text-gray-400'}`}>{p.name}</p>
                            {isSelected && <Check className="w-3 h-3 mx-auto mt-1 text-indigo-400" />}
                          </button>
                        );
                      })}
                    </div>
                    {platforms.length > 0 && <p className="text-sm text-gray-400">Selected: {platforms.length} platform(s)</p>}
                  </div>

                  {uploading && (
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-400">Uploading...</span>
                        <span className="text-white">{uploadProgress}%</span>
                      </div>
                      <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-300" style={{ width: `${uploadProgress}%` }} />
                      </div>
                    </div>
                  )}

                  <Button type="submit" disabled={uploading} className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 h-12 text-base font-semibold">
                    {uploading ? <><Loader className="w-4 h-4 mr-2 animate-spin" />Submitting...</> : <><Upload className="w-4 h-4 mr-2" />Submit Web Series</>}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Card className="glass-morphism border-indigo-500/30 bg-indigo-500/5">
              <CardContent className="p-5">
                <div className="flex items-start gap-3">
                  <Info className="w-5 h-5 text-indigo-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-white font-semibold mb-2">Submission Guidelines</h4>
                    <ul className="text-sm text-gray-400 space-y-1">
                      <li>- MP4 or MOV format</li>
                      <li>- 1080p or higher quality</li>
                      <li>- Include poster artwork</li>
                      <li>- Provide complete cast info</li>
                      <li>- Review takes 3-5 business days</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-3">
              <Card className="glass-morphism border-white/10">
                <CardContent className="p-4 text-center">
                  <p className="text-2xl font-bold text-white">{mySubmissions.length}</p>
                  <p className="text-xs text-gray-400">Total Submissions</p>
                </CardContent>
              </Card>
              <Card className="glass-morphism border-white/10">
                <CardContent className="p-4 text-center">
                  <p className="text-2xl font-bold text-green-400">{mySubmissions.filter(s => s.status === 'live' || s.status === 'approved').length}</p>
                  <p className="text-xs text-gray-400">Live</p>
                </CardContent>
              </Card>
            </div>

            {/* My Submissions */}
            <Card className="glass-morphism border-white/10">
              <CardContent className="p-5">
                <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                  <Tv className="w-5 h-5 text-indigo-400" />
                  My Web Series
                </h3>
                {loading ? (
                  <div className="flex items-center justify-center py-8"><Loader className="w-6 h-6 animate-spin text-indigo-400" /></div>
                ) : mySubmissions.length === 0 ? (
                  <p className="text-gray-400 text-sm text-center py-4">No submissions yet</p>
                ) : (
                  <div className="space-y-3 max-h-[450px] overflow-y-auto scrollbar-none">
                    {mySubmissions.map((item) => (
                      <div key={item._row_id} className="p-4 bg-white/5 rounded-xl hover:bg-white/10 transition-all border border-white/10 hover:border-indigo-500/30">
                        {/* Thumbnail */}
                        {item.thumbnail_url && (
                          <div className="aspect-video rounded-lg overflow-hidden mb-3 relative group">
                            <img src={item.thumbnail_url} alt={item.title} className="w-full h-full object-cover" style={{ width: '100%' }} />
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                              <PlayCircle className="w-10 h-10 text-white" />
                            </div>
                          </div>
                        )}
                        
                        <p className="text-sm text-white font-semibold truncate">{item.title}</p>
                        <p className="text-xs text-gray-400 mt-0.5">Season {item.season_number || 1}</p>
                        
                        <div className="flex items-center gap-2 mt-2">
                          {getStatusBadge(item.status || 'pending')}
                          <span className="text-xs text-gray-500">{episodeCounts[item._row_id] || 0} / {item.total_episodes || 0} Ep</span>
                        </div>
                        
                        {item.rejection_reason && (
                          <p className="text-xs text-red-400 mt-2 p-2 bg-red-500/10 rounded-lg border border-red-500/20">
                            ⚠️ {item.rejection_reason}
                          </p>
                        )}
                        
                        {/* Manage Episodes Button */}
                        <Button 
                          onClick={() => openEpisodeManager(item)}
                          className="w-full mt-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
                          size="sm"
                        >
                          <List className="w-4 h-4 mr-2" />
                          Manage Episodes ({episodeCounts[item._row_id] || 0})
                          <Sparkles className="w-3 h-3 ml-2 opacity-70" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Episode Manager Dialog */}
      {showEpisodeManager && selectedWebseriesForEpisodes && (
        <WebSeriesEpisodesManager
          webseriesId={selectedWebseriesForEpisodes._row_id}
          webseriesTitle={selectedWebseriesForEpisodes.title || 'Untitled'}
          seasonNumber={selectedWebseriesForEpisodes.season_number || 1}
          onClose={() => {
            setShowEpisodeManager(false);
            setSelectedWebseriesForEpisodes(null);
          }}
          onUpdate={() => fetchMySubmissions()}
        />
      )}
    </DashboardLayout>
  );
};

export default WebSeriesDistribution;
