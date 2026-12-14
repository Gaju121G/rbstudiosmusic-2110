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
import { Upload, Globe, Check, Loader, Info, Video, Play } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { content } from '@/lib/shared/kliv-content.js';
import db from '@/lib/shared/kliv-database.js';
import auth from '@/lib/shared/kliv-auth.js';

interface Film {
  _row_id: number;
  title?: string;
  artist?: string;
  description?: string;
  genre?: string;
  language?: string;
  duration_minutes?: number;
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
  certificate?: string;
  budget_range?: string;
  status?: string;
  rejection_reason?: string;
  _created_by?: string;
  _created_at?: number;
}

const FilmDistribution = () => {
  const [title, setTitle] = useState('');
  const [artist, setArtist] = useState('');
  const [description, setDescription] = useState('');
  const [genre, setGenre] = useState('');
  const [language, setLanguage] = useState('');
  const [durationMinutes, setDurationMinutes] = useState('');
  const [director, setDirector] = useState('');
  const [producerName, setProducerName] = useState('');
  const [writer, setWriter] = useState('');
  const [castDetails, setCastDetails] = useState('');
  const [productionHouse, setProductionHouse] = useState('');
  const [synopsis, setSynopsis] = useState('');
  const [certificate, setCertificate] = useState('');
  const [budgetRange, setBudgetRange] = useState('');
  const [releaseDate, setReleaseDate] = useState('');
  const [platforms, setPlatforms] = useState<string[]>([]);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [thumbnailPreview, setThumbnailPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [mySubmissions, setMySubmissions] = useState<Film[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const genres = [
    'Drama', 'Thriller', 'Comedy', 'Romance', 'Action', 'Horror',
    'Sci-Fi', 'Crime', 'Mystery', 'Fantasy', 'Documentary', 'Animation',
    'Musical', 'War', 'Historical', 'Sports', 'Biographical', 'Other'
  ];

  const languages = [
    'Hindi', 'English', 'Punjabi', 'Bhojpuri', 'Haryanvi', 'Rajasthani',
    'Tamil', 'Telugu', 'Kannada', 'Malayalam', 'Bengali', 'Marathi',
    'Gujarati', 'Urdu', 'Other'
  ];

  const certificates = ['U', 'U/A', 'A', 'S', 'Not Applicable'];
  const budgetRanges = ['Under 5 Lakhs', '5-25 Lakhs', '25-50 Lakhs', '50 Lakhs - 1 Crore', '1-5 Crore', 'Above 5 Crore'];

  const platformOptions = [
    { id: 'netflix', name: 'Netflix' },
    { id: 'amazon_prime', name: 'Amazon Prime' },
    { id: 'hotstar', name: 'Disney+ Hotstar' },
    { id: 'zee5', name: 'ZEE5' },
    { id: 'sonyliv', name: 'SonyLIV' },
    { id: 'jiocinema', name: 'JioCinema' },
    { id: 'mxplayer', name: 'MX Player' },
    { id: 'youtube', name: 'YouTube Movies' },
    { id: 'apple_tv', name: 'Apple TV+' },
    { id: 'aha', name: 'Aha' },
    { id: 'eros_now', name: 'Eros Now' },
    { id: 'hungama', name: 'Hungama Play' },
    { id: 'google_play', name: 'Google Play Movies' },
    { id: 'itunes', name: 'iTunes' },
    { id: 'tubi', name: 'Tubi' },
    { id: 'vudu', name: 'Vudu' },
  ];

  useEffect(() => {
    fetchMySubmissions();
  }, []);

  const fetchMySubmissions = async () => {
    try {
      const user = await auth.getUser();
      if (!user) return;
      const userId = user.userUuid || user.uuid;
      const data = await db.query('film_distributions', {
        _created_by: `eq.${userId}`,
        order: '_created_at.desc'
      });
      setMySubmissions(data || []);
    } catch (error) {
      console.error('Error fetching submissions:', error);
    } finally {
      setLoading(false);
    }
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

      await db.insert('film_distributions', {
        title,
        artist,
        description,
        genre,
        language,
        duration_minutes: parseInt(durationMinutes) || 0,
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
        certificate,
        budget_range: budgetRange,
        status: 'pending',
        _created_by: userId,
      });

      setUploadProgress(100);
      toast({ title: 'Film Submitted!', description: 'Your film has been submitted for review.' });

      setTitle(''); setArtist(''); setDescription(''); setGenre(''); setLanguage('');
      setDurationMinutes(''); setDirector(''); setProducerName('');
      setWriter(''); setCastDetails(''); setProductionHouse(''); setSynopsis('');
      setCertificate(''); setBudgetRange(''); setReleaseDate('');
      setPlatforms([]); setVideoFile(null); setThumbnailFile(null);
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
          <div className="absolute inset-0 bg-gradient-to-r from-amber-600 via-orange-600 to-red-500" />
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNIDQwIDAgTCAwIDAgMCA0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLW9wYWNpdHk9IjAuMSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-30" />
          <div className="relative flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
              <Globe className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-white">Film Distribution</h1>
              <p className="text-white/80 mt-1">Distribute your films &amp; movies to global OTT platforms</p>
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
                  <Upload className="w-5 h-5 text-amber-400" />
                  Submit Film for Distribution
                </h2>
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Film Title *</Label>
                      <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Enter film title" className="bg-white/5 border-white/10 focus:border-amber-500" required />
                    </div>
                    <div className="space-y-2">
                      <Label>Production House</Label>
                      <Input value={productionHouse} onChange={(e) => setProductionHouse(e.target.value)} placeholder="Production house name" className="bg-white/5 border-white/10 focus:border-amber-500" />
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
                      <Label>Certificate</Label>
                      <Select value={certificate} onValueChange={setCertificate}>
                        <SelectTrigger className="bg-white/5 border-white/10"><SelectValue placeholder="Select" /></SelectTrigger>
                        <SelectContent className="bg-gray-900 border-white/10">
                          {certificates.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label>Duration (minutes)</Label>
                      <Input type="number" min="1" value={durationMinutes} onChange={(e) => setDurationMinutes(e.target.value)} placeholder="e.g. 120" className="bg-white/5 border-white/10 focus:border-amber-500" />
                    </div>
                    <div className="space-y-2">
                      <Label>Release Date</Label>
                      <Input type="date" value={releaseDate} onChange={(e) => setReleaseDate(e.target.value)} className="bg-white/5 border-white/10 focus:border-amber-500" />
                    </div>
                    <div className="space-y-2">
                      <Label>Budget Range</Label>
                      <Select value={budgetRange} onValueChange={setBudgetRange}>
                        <SelectTrigger className="bg-white/5 border-white/10"><SelectValue placeholder="Select" /></SelectTrigger>
                        <SelectContent className="bg-gray-900 border-white/10">
                          {budgetRanges.map(b => <SelectItem key={b} value={b}>{b}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label>Director</Label>
                      <Input value={director} onChange={(e) => setDirector(e.target.value)} placeholder="Director name" className="bg-white/5 border-white/10 focus:border-amber-500" />
                    </div>
                    <div className="space-y-2">
                      <Label>Producer</Label>
                      <Input value={producerName} onChange={(e) => setProducerName(e.target.value)} placeholder="Producer name" className="bg-white/5 border-white/10 focus:border-amber-500" />
                    </div>
                    <div className="space-y-2">
                      <Label>Writer</Label>
                      <Input value={writer} onChange={(e) => setWriter(e.target.value)} placeholder="Writer name" className="bg-white/5 border-white/10 focus:border-amber-500" />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Cast Details</Label>
                    <Input value={castDetails} onChange={(e) => setCastDetails(e.target.value)} placeholder="Main cast names (comma separated)" className="bg-white/5 border-white/10 focus:border-amber-500" />
                  </div>

                  <div className="space-y-2">
                    <Label>Synopsis</Label>
                    <Textarea value={synopsis} onChange={(e) => setSynopsis(e.target.value)} placeholder="Brief synopsis of your film..." className="bg-white/5 border-white/10 focus:border-amber-500 min-h-24" />
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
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
                      <Label>Film / Trailer File</Label>
                      <Input type="file" accept="video/*" onChange={(e) => setVideoFile(e.target.files?.[0] || null)} className="bg-white/5 border-white/10" />
                      {videoFile && <p className="text-sm text-green-400 flex items-center gap-2"><Check className="w-4 h-4" />{videoFile.name}</p>}
                    </div>
                  </div>

                  {/* Platforms */}
                  <div className="space-y-3">
                    <Label>Target OTT Platforms *</Label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {platformOptions.map((p) => {
                        const isSelected = platforms.includes(p.id);
                        return (
                          <button key={p.id} type="button" onClick={() => togglePlatform(p.id)}
                            className={`p-3 rounded-xl border-2 transition-all text-center ${isSelected ? 'border-amber-500 bg-amber-500/20 shadow-lg shadow-amber-500/10' : 'border-white/10 bg-white/5 hover:border-white/20'}`}>
                            <p className={`text-xs font-medium truncate ${isSelected ? 'text-amber-300' : 'text-gray-400'}`}>{p.name}</p>
                            {isSelected && <Check className="w-3 h-3 mx-auto mt-1 text-amber-400" />}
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
                        <div className="h-full bg-gradient-to-r from-amber-500 to-orange-500 transition-all duration-300" style={{ width: `${uploadProgress}%` }} />
                      </div>
                    </div>
                  )}

                  <Button type="submit" disabled={uploading} className="w-full bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 h-12 text-base font-semibold">
                    {uploading ? <><Loader className="w-4 h-4 mr-2 animate-spin" />Submitting...</> : <><Upload className="w-4 h-4 mr-2" />Submit Film</>}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Card className="glass-morphism border-amber-500/30 bg-amber-500/5">
              <CardContent className="p-5">
                <div className="flex items-start gap-3">
                  <Info className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-white font-semibold mb-2">Film Guidelines</h4>
                    <ul className="text-sm text-gray-400 space-y-1">
                      <li>- MP4, MOV or MKV format</li>
                      <li>- Full HD or 4K quality</li>
                      <li>- Include poster artwork</li>
                      <li>- Subtitles recommended</li>
                      <li>- Review takes 5-7 business days</li>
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
                  <p className="text-xs text-gray-400">Total Films</p>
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
                  <Globe className="w-5 h-5 text-amber-400" />
                  My Films
                </h3>
                {loading ? (
                  <div className="flex items-center justify-center py-8"><Loader className="w-6 h-6 animate-spin text-amber-400" /></div>
                ) : mySubmissions.length === 0 ? (
                  <p className="text-gray-400 text-sm text-center py-4">No films submitted yet</p>
                ) : (
                  <div className="space-y-3 max-h-80 overflow-y-auto scrollbar-none">
                    {mySubmissions.map((item) => (
                      <div key={item._row_id} className="p-3 bg-white/5 rounded-lg hover:bg-white/10 transition-all group border border-white/5 hover:border-amber-500/30">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm text-white font-medium truncate flex-1">{item.title}</p>
                          {item.thumbnail_url && (
                            <button 
                              onClick={() => window.open(item.thumbnail_url, '_blank')}
                              className="opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              <Video className="w-4 h-4 text-amber-400" />
                            </button>
                          )}
                        </div>
                        <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                          {getStatusBadge(item.status || 'pending')}
                          {item.duration_minutes && <span className="text-xs text-gray-500">{item.duration_minutes} min</span>}
                          {item.genre && <span className="text-xs text-gray-500">• {item.genre}</span>}
                        </div>
                        {item.status === 'review' && (
                          <p className="text-xs text-blue-400 mt-1 flex items-center gap-1">
                            <span className="inline-block w-2 h-2 bg-blue-400 rounded-full animate-pulse"></span>
                            Under review by admin
                          </p>
                        )}
                        {item.rejection_reason && (
                          <div className="mt-2 p-2 bg-red-500/10 rounded-lg border border-red-500/20">
                            <p className="text-xs text-red-400 font-medium">Rejection Reason:</p>
                            <p className="text-xs text-red-300 mt-0.5">{item.rejection_reason}</p>
                          </div>
                        )}
                        {item.status === 'approved' || item.status === 'live' ? (
                          <p className="text-xs text-green-400 mt-1 flex items-center gap-1">
                            <Check className="w-3 h-3" />
                            Approved for distribution
                          </p>
                        ) : null}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default FilmDistribution;
