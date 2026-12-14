// @ts-nocheck
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import { Upload as UploadIcon, Video, Music, Check, AlertCircle, Play, Calendar, Clock, Award, Globe, Youtube, Instagram, Facebook, Loader, X, Info } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { content } from '@/lib/shared/kliv-content.js';
import db from '@/lib/shared/kliv-database.js';
import auth from '@/lib/shared/kliv-auth.js';

interface VideoDistribution {
  _row_id: number;
  title?: string;
  artist?: string;
  description?: string;
  genre?: string;
  language?: string;
  video_url?: string;
  thumbnail_url?: string;
  platforms?: string;
  release_date?: string;
  status?: string;
  _created_by?: string;
  _created_at?: number;
}

const VideoDistribution = () => {
  const [title, setTitle] = useState('');
  const [artist, setArtist] = useState('');
  const [description, setDescription] = useState('');
  const [genre, setGenre] = useState('');
  const [language, setLanguage] = useState('');
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [thumbnailPreview, setThumbnailPreview] = useState<string | null>(null);
  const [platforms, setPlatforms] = useState<string[]>([]);
  const [releaseDate, setReleaseDate] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [myVideos, setMyVideos] = useState<VideoDistribution[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const genres = [
    'Music Video', 'Lyric Video', 'Behind The Scenes', 'Live Performance',
    'Documentary', 'Interview', 'Cover Song', 'Remix', 'Other'
  ];

  const languages = [
    'Hindi', 'English', 'Punjabi', 'Bhojpuri', 'Haryanvi', 'Rajasthani',
    'Tamil', 'Telugu', 'Kannada', 'Malayalam', 'Bengali', 'Marathi', 'Other'
  ];

  const platformOptions = [
    { id: 'youtube', name: 'YouTube', icon: Youtube, color: 'red' },
    { id: 'youtube_shorts', name: 'YouTube Shorts', icon: Youtube, color: 'red' },
    { id: 'youtube_music', name: 'YouTube Music', icon: Youtube, color: 'red' },
    { id: 'instagram', name: 'Instagram Reels', icon: Instagram, color: 'pink' },
    { id: 'instagram_stories', name: 'Instagram Stories', icon: Instagram, color: 'pink' },
    { id: 'instagram_tv', name: 'IGTV', icon: Instagram, color: 'pink' },
    { id: 'facebook', name: 'Facebook', icon: Facebook, color: 'blue' },
    { id: 'facebook_reels', name: 'Facebook Reels', icon: Video, color: 'blue' },
    { id: 'facebook_watch', name: 'Facebook Watch', icon: Facebook, color: 'blue' },
    { id: 'tiktok', name: 'TikTok', icon: Video, color: 'cyan' },
    { id: 'tiktok_music', name: 'TikTok Music', icon: Music, color: 'cyan' },
    { id: 'vimeo', name: 'Vimeo', icon: Play, color: 'blue' },
    { id: 'dailymotion', name: 'Dailymotion', icon: Play, color: 'orange' },
    { id: 'spotify', name: 'Spotify Canvas', icon: Music, color: 'green' },
    { id: 'apple_music', name: 'Apple Music Video', icon: Play, color: 'pink' },
    { id: 'twitch', name: 'Twitch', icon: Play, color: 'purple' },
    { id: 'snapchat', name: 'Snapchat Spotlight', icon: Video, color: 'yellow' },
    { id: 'linkedin', name: 'LinkedIn Video', icon: Video, color: 'blue' },
    { id: 'twitter', name: 'Twitter/X Video', icon: Video, color: 'gray' },
    { id: 'pinterest', name: 'Pinterest Video', icon: Video, color: 'red' },
    { id: 'vevo', name: 'Vevo', icon: Play, color: 'red' },
    { id: 'tidal', name: 'Tidal Videos', icon: Play, color: 'white' },
    { id: 'amazon_music', name: 'Amazon Music Video', icon: Play, color: 'orange' },
    { id: 'jiosaavn', name: 'JioSaavn Video', icon: Play, color: 'green' },
    { id: 'gaana', name: 'Gaana Video', icon: Play, color: 'orange' },
    { id: 'hungama', name: 'Hungama Video', icon: Play, color: 'purple' },
    { id: 'wynk', name: 'Wynk Video', icon: Play, color: 'blue' },
    { id: 'moj', name: 'Moj', icon: Video, color: 'pink' },
    { id: 'josh', name: 'Josh', icon: Video, color: 'orange' },
    { id: 'mx_takatak', name: 'MX TakaTak', icon: Video, color: 'blue' },
  ];

  useEffect(() => {
    fetchMyVideos();
  }, []);

  const fetchMyVideos = async () => {
    try {
      const user = await auth.getUser();
      if (!user) return;
      const userId = user.userUuid || user.uuid;
      
      const data = await db.query('video_distributions', {
        _created_by: `eq.${userId}`,
        order: '_created_at.desc'
      });
      setMyVideos(data || []);
    } catch (error) {
      console.error('Error fetching videos:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleThumbnailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setThumbnailFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setThumbnailPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleVideoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setVideoFile(file);
    }
  };

  const togglePlatform = (platformId: string) => {
    setPlatforms(prev =>
      prev.includes(platformId)
        ? prev.filter(p => p !== platformId)
        : [...prev, platformId]
    );
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    if (!videoFile) {
      toast({
        title: 'Video file required',
        description: 'Please upload a video file for distribution.',
        variant: 'destructive',
      });
      return;
    }

    if (platforms.length === 0) {
      toast({
        title: 'Platforms required',
        description: 'Please select at least one platform for distribution.',
        variant: 'destructive',
      });
      return;
    }

    setUploading(true);
    setUploadProgress(0);

    try {
      const user = await auth.getUser();
      if (!user) throw new Error('Not authenticated');
      const userId = user.userUuid || user.uuid;
      console.log('Current user:', userId);

      setUploadProgress(20);

      // Upload video file
      let videoUrl = '';
      if (videoFile) {
        console.log('Uploading video file...');
        const videoResult = await content.uploadFile(videoFile, '/content/videos/');
        videoUrl = videoResult.contentUrl;
        console.log('Video uploaded:', videoUrl);
        setUploadProgress(50);
      }

      // Upload thumbnail
      let thumbnailUrl = '';
      if (thumbnailFile) {
        console.log('Uploading thumbnail...');
        const thumbResult = await content.uploadFile(thumbnailFile, '/content/video-thumbnails/');
        thumbnailUrl = thumbResult.contentUrl;
        console.log('Thumbnail uploaded:', thumbnailUrl);
      }
      setUploadProgress(70);

      // Save to database
      console.log('Saving to database...');
      await db.insert('video_distributions', {
        title,
        artist,
        description,
        genre,
        language,
        video_url: videoUrl,
        thumbnail_url: thumbnailUrl,
        platforms: platforms.join(','),
        release_date: releaseDate,
        status: 'pending',
        _created_by: userId,
      });
      console.log('Video saved to database');

      setUploadProgress(100);
      toast({
        title: 'Video submitted!',
        description: 'Your video has been submitted for distribution. We will review and distribute within 24-48 hours.',
      });

      // Reset form
      setTitle('');
      setArtist('');
      setDescription('');
      setGenre('');
      setLanguage('');
      setVideoFile(null);
      setThumbnailFile(null);
      setThumbnailPreview(null);
      setPlatforms([]);
      setReleaseDate('');

      fetchMyVideos();
    } catch (error) {
      console.error('Upload error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to upload. Please try again.';
      console.error('Error details:', errorMessage);
      toast({
        title: 'Upload failed',
        description: errorMessage,
        variant: 'destructive',
      });
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 pb-10">
        {/* Header */}
        <div className="relative overflow-hidden rounded-2xl p-6 sm:p-8 bg-gradient-to-r from-purple-600 via-pink-600 to-orange-500 animate-gradient-x">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNIDQwIDAgTCAwIDAgMCA0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLW9wYWNpdHk9IjAuMSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-30" />
          
          <div className="relative">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                <Video className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-display font-bold text-white">Video Distribution</h1>
                <p className="text-white/80 mt-1">Distribute your music videos to all major platforms</p>
              </div>
            </div>
          </div>

          <div className="absolute top-4 right-4 opacity-20">
            <Play className="w-24 h-24 text-white animate-float" />
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Upload Form */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="glass-morphism border-white/10">
              <CardContent className="p-6">
                <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                  <UploadIcon className="w-5 h-5 text-purple-400" />
                  Upload Video
                </h2>
                
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Title */}
                  <div className="space-y-2">
                    <Label htmlFor="title">Video Title *</Label>
                    <Input
                      id="title"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Enter video title"
                      className="bg-white/5 border-white/10 focus:border-purple-500"
                      required
                    />
                  </div>

                  {/* Artist */}
                  <div className="space-y-2">
                    <Label htmlFor="artist">Artist Name *</Label>
                    <Input
                      id="artist"
                      value={artist}
                      onChange={(e) => setArtist(e.target.value)}
                      placeholder="Enter artist name"
                      className="bg-white/5 border-white/10 focus:border-purple-500"
                      required
                    />
                  </div>

                  {/* Description */}
                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Video description, credits, etc."
                      className="bg-white/5 border-white/10 focus:border-purple-500 min-h-24"
                    />
                  </div>

                  {/* Genre & Language */}
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="genre">Genre *</Label>
                      <Select value={genre} onValueChange={setGenre} required>
                        <SelectTrigger className="bg-white/5 border-white/10">
                          <SelectValue placeholder="Select genre" />
                        </SelectTrigger>
                        <SelectContent className="bg-card border-white/10">
                          {genres.map((g) => (
                            <SelectItem key={g} value={g.toLowerCase()}>{g}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="language">Language *</Label>
                      <Select value={language} onValueChange={setLanguage} required>
                        <SelectTrigger className="bg-white/5 border-white/10">
                          <SelectValue placeholder="Select language" />
                        </SelectTrigger>
                        <SelectContent className="bg-card border-white/10">
                          {languages.map((l) => (
                            <SelectItem key={l} value={l.toLowerCase()}>{l}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {/* Release Date */}
                  <div className="space-y-2">
                    <Label htmlFor="releaseDate">Release Date (Optional)</Label>
                    <Input
                      id="releaseDate"
                      type="date"
                      value={releaseDate}
                      onChange={(e) => setReleaseDate(e.target.value)}
                      className="bg-white/5 border-white/10 focus:border-purple-500"
                    />
                  </div>

                  {/* Video File */}
                  <div className="space-y-2">
                    <Label htmlFor="video">Video File *</Label>
                    <div className="relative">
                      <Input
                        id="video"
                        type="file"
                        accept="video/*"
                        onChange={handleVideoChange}
                        className="bg-white/5 border-white/10 focus:border-purple-500"
                        required
                      />
                    </div>
                    {videoFile && (
                      <p className="text-sm text-green-400 flex items-center gap-2">
                        <Check className="w-4 h-4" />
                        {videoFile.name}
                      </p>
                    )}
                  </div>

                  {/* Thumbnail */}
                  <div className="space-y-2">
                    <Label htmlFor="thumbnail">Thumbnail Image</Label>
                    <Input
                      id="thumbnail"
                      type="file"
                      accept="image/*"
                      onChange={handleThumbnailChange}
                      className="bg-white/5 border-white/10 focus:border-purple-500"
                    />
                    {thumbnailPreview && (
                      <div className="mt-2 relative rounded-lg overflow-hidden w-32 h-20">
                        <img src={thumbnailPreview} alt="Thumbnail" className="w-full h-full object-cover" />
                      </div>
                    )}
                  </div>

                  {/* Platforms Selection - Enhanced with scroll */}
                  <div className="space-y-3">
                    <Label>Target Platforms *</Label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 max-h-64 overflow-y-auto p-2">
                      {platformOptions.map((platform) => {
                        const Icon = platform.icon;
                        const isSelected = platforms.includes(platform.id);
                        return (
                          <button
                            key={platform.id}
                            type="button"
                            onClick={() => togglePlatform(platform.id)}
                            className={`p-3 rounded-lg border-2 transition-all text-center ${
                              isSelected
                                ? `border-${platform.color}-500 bg-${platform.color}-500/20`
                                : 'border-white/10 bg-white/5 hover:border-white/20'
                            }`}
                            title={platform.name}
                          >
                            <Icon className={`w-5 h-5 mx-auto mb-1 ${isSelected ? `text-${platform.color}-400` : 'text-gray-400'}`} />
                            <p className="text-xs text-white font-medium truncate">{platform.name}</p>
                            {isSelected && (
                              <Check className={`w-3 h-3 mx-auto mt-1 text-${platform.color}-400`} />
                            )}
                          </button>
                        );
                      })}
                    </div>
                    {platforms.length > 0 && (
                      <p className="text-sm text-gray-400">Selected: {platforms.length} platform(s)</p>
                    )}
                  </div>

                  {/* Upload Progress */}
                  {uploading && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-400">Uploading...</span>
                        <span className="text-white">{uploadProgress}%</span>
                      </div>
                      <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all duration-300"
                          style={{ width: `${uploadProgress}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Submit Button */}
                  <Button
                    type="submit"
                    disabled={uploading}
                    className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                  >
                    {uploading ? (
                      <>
                        <Loader className="w-4 h-4 mr-2 animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      <>
                        <UploadIcon className="w-4 h-4 mr-2" />
                        Submit for Distribution
                      </>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Info Card */}
            <Card className="glass-morphism border-blue-500/30 bg-blue-500/5">
              <CardContent className="p-5">
                <div className="flex items-start gap-3">
                  <Info className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-white font-semibold mb-2">Video Guidelines</h4>
                    <ul className="text-sm text-gray-400 space-y-1">
                      <li>• MP4 or MOV format</li>
                      <li>• Max 2GB file size</li>
                      <li>• 1080p or higher resolution</li>
                      <li>• Thumbnail: 1280x720px</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Platform Stats */}
            <Card className="glass-morphism border-white/10">
              <CardContent className="p-5">
                <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                  <Globe className="w-5 h-5 text-purple-400" />
                  Platform Reach
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                    <span className="text-sm text-gray-400">YouTube</span>
                    <span className="text-sm text-white font-medium">2B+ users</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                    <span className="text-sm text-gray-400">Instagram</span>
                    <span className="text-sm text-white font-medium">1.5B+ users</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                    <span className="text-sm text-gray-400">TikTok</span>
                    <span className="text-sm text-white font-medium">1B+ users</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                    <span className="text-sm text-gray-400">Facebook</span>
                    <span className="text-sm text-white font-medium">2.9B+ users</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* My Videos */}
            <Card className="glass-morphism border-white/10">
              <CardContent className="p-5">
                <h3 className="text-white font-semibold mb-4">My Videos</h3>
                {loading ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader className="w-6 h-6 animate-spin text-purple-400" />
                  </div>
                ) : myVideos.length === 0 ? (
                  <p className="text-gray-400 text-sm text-center py-4">No videos submitted yet</p>
                ) : (
                  <div className="space-y-3">
                    {myVideos.slice(0, 5).map((video) => (
                      <div key={video._row_id} className="p-3 bg-white/5 rounded-lg hover:bg-white/10 transition-all group border border-white/5 hover:border-purple-500/30">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm text-white font-medium truncate flex-1">{video.title}</p>
                          {video.thumbnail_url && (
                            <button 
                              onClick={() => window.open(video.thumbnail_url, '_blank')}
                              className="opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              <Video className="w-4 h-4 text-purple-400" />
                            </button>
                          )}
                        </div>
                        <div className="flex items-center gap-2 mt-1 flex-wrap">
                          <span className={`text-xs px-2 py-0.5 rounded-full ${
                            video.status === 'live' || video.status === 'approved' ? 'bg-green-500/20 text-green-400 border border-green-500/30' :
                            video.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30 animate-pulse' :
                            video.status === 'review' ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' :
                            'bg-red-500/20 text-red-400 border border-red-500/30'
                          }`}>
                            {video.status === 'review' ? 'Under Review' : video.status}
                          </span>
                          {video.genre && <span className="text-xs text-gray-500">• {video.genre}</span>}
                        </div>
                        {video.status === 'review' && (
                          <p className="text-xs text-blue-400 mt-1 flex items-center gap-1">
                            <span className="inline-block w-2 h-2 bg-blue-400 rounded-full animate-pulse"></span>
                            Under review by admin
                          </p>
                        )}
                        {(video.status === 'approved' || video.status === 'live') && (
                          <p className="text-xs text-green-400 mt-1 flex items-center gap-1">
                            <Check className="w-3 h-3" />
                            Approved for distribution
                          </p>
                        )}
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

export default VideoDistribution;
