// @ts-nocheck
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Video, Play, Eye, Trash2, Plus, Clock, CheckCircle, Loader,
  Upload, GripVertical, Film, Tv, Sparkles, Download, Edit2,
  ChevronUp, ChevronDown, X, FileVideo, PlayCircle, Clapperboard
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import db from '@/lib/shared/kliv-database.js';
import { content } from '@/lib/shared/kliv-content.js';

interface Episode {
  _row_id?: number;
  webseries_id: number;
  episode_number: number;
  episode_title: string;
  video_url: string;
  thumbnail_url?: string;
  duration_minutes?: number;
  description?: string;
  status?: string;
  _created_at?: number;
}

interface WebSeriesEpisodesManagerProps {
  webseriesId: number;
  webseriesTitle: string;
  seasonNumber?: number;
  onClose: () => void;
  onUpdate?: () => void;
}

const WebSeriesEpisodesManager = ({
  webseriesId,
  webseriesTitle,
  seasonNumber = 1,
  onClose,
  onUpdate
}: WebSeriesEpisodesManagerProps) => {
  const { toast } = useToast();
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [editingEpisode, setEditingEpisode] = useState<Episode | null>(null);
  
  // Form state
  const [episodeTitle, setEpisodeTitle] = useState('');
  const [episodeDescription, setEpisodeDescription] = useState('');
  const [episodeDuration, setEpisodeDuration] = useState<number>(0);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [thumbnailPreview, setThumbnailPreview] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);

  useEffect(() => {
    fetchEpisodes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [webseriesId]);

  const fetchEpisodes = async () => {
    try {
      const data = await db.query('webseries_episodes', {
        webseries_id: `eq.${webseriesId}`,
        order: 'episode_number.asc'
      });
      setEpisodes(data || []);
    } catch (error) {
      console.error('Error fetching episodes:', error);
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

  const handleVideoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setVideoFile(file);
      // Auto-detect duration if possible
      const video = document.createElement('video');
      video.preload = 'metadata';
      video.onloadedmetadata = () => {
        setEpisodeDuration(Math.round(video.duration / 60));
      };
      video.src = URL.createObjectURL(file);
    }
  };

  const resetForm = () => {
    setEpisodeTitle('');
    setEpisodeDescription('');
    setEpisodeDuration(0);
    setVideoFile(null);
    setThumbnailFile(null);
    setThumbnailPreview(null);
    setUploadProgress(0);
    setEditingEpisode(null);
  };

  const handleAddEpisode = async () => {
    if (!episodeTitle) {
      toast({ title: 'Episode title is required', variant: 'destructive' });
      return;
    }
    if (!videoFile && !editingEpisode) {
      toast({ title: 'Video file is required', variant: 'destructive' });
      return;
    }

    setUploading(true);
    setUploadProgress(10);

    try {
      let videoUrl = editingEpisode?.video_url || '';
      let thumbnailUrl = editingEpisode?.thumbnail_url || '';

      // Upload video if new file
      if (videoFile) {
        setUploadProgress(20);
        const videoResult = await content.uploadFile(videoFile, '/content/videos/');
        videoUrl = videoResult.contentUrl;
        setUploadProgress(60);
      }

      // Upload thumbnail if new file
      if (thumbnailFile) {
        setUploadProgress(70);
        const thumbResult = await content.uploadFile(thumbnailFile, '/content/video-thumbnails/');
        thumbnailUrl = thumbResult.contentUrl;
        setUploadProgress(80);
      }

      const episodeNumber = editingEpisode?.episode_number || (episodes.length + 1);

      if (editingEpisode?._row_id) {
        // Update existing episode
        await db.update('webseries_episodes', 
          { _row_id: `eq.${editingEpisode._row_id}` },
          {
            episode_title: episodeTitle,
            video_url: videoUrl,
            thumbnail_url: thumbnailUrl,
            duration_minutes: episodeDuration || null,
            description: episodeDescription || null
          }
        );
        toast({ title: '✅ Episode Updated!', description: `Episode ${episodeNumber} has been updated.` });
      } else {
        // Insert new episode
        await db.insert('webseries_episodes', {
          webseries_id: webseriesId,
          episode_number: episodeNumber,
          episode_title: episodeTitle,
          video_url: videoUrl,
          thumbnail_url: thumbnailUrl,
          duration_minutes: episodeDuration || null,
          description: episodeDescription || null,
          status: 'pending'
        });
        toast({ title: '🎬 Episode Added!', description: `Episode ${episodeNumber} has been added.` });
      }

      setUploadProgress(100);
      resetForm();
      setShowAddDialog(false);
      fetchEpisodes();
      onUpdate?.();
    } catch (error) {
      console.error('Error adding episode:', error);
      toast({ title: 'Failed to add episode', variant: 'destructive' });
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const handleDeleteEpisode = async (episode: Episode) => {
    if (!confirm(`Delete Episode ${episode.episode_number}: ${episode.episode_title}?`)) return;

    try {
      await db.delete('webseries_episodes', { _row_id: `eq.${episode._row_id}` });
      toast({ title: '🗑️ Episode Deleted' });
      fetchEpisodes();
      onUpdate?.();
    } catch (error) {
      console.error('Error deleting episode:', error);
      toast({ title: 'Failed to delete episode', variant: 'destructive' });
    }
  };

  const handleEditEpisode = (episode: Episode) => {
    setEditingEpisode(episode);
    setEpisodeTitle(episode.episode_title);
    setEpisodeDescription(episode.description || '');
    setEpisodeDuration(episode.duration_minutes || 0);
    setThumbnailPreview(episode.thumbnail_url || null);
    setShowAddDialog(true);
  };

  const moveEpisode = async (episode: Episode, direction: 'up' | 'down') => {
    const currentIndex = episodes.findIndex(e => e._row_id === episode._row_id);
    const newIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
    
    if (newIndex < 0 || newIndex >= episodes.length) return;

    const targetEpisode = episodes[newIndex];
    
    try {
      // Swap episode numbers
      await db.update('webseries_episodes', 
        { _row_id: `eq.${episode._row_id}` },
        { episode_number: targetEpisode.episode_number }
      );
      await db.update('webseries_episodes', 
        { _row_id: `eq.${targetEpisode._row_id}` },
        { episode_number: episode.episode_number }
      );
      
      fetchEpisodes();
      toast({ title: '✅ Episode reordered' });
    } catch (error) {
      console.error('Error reordering episodes:', error);
    }
  };

  const getStatusBadge = (status?: string) => {
    const styles: Record<string, string> = {
      pending: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
      approved: 'bg-green-500/20 text-green-400 border-green-500/30',
      live: 'bg-green-500/20 text-green-400 border-green-500/30',
      rejected: 'bg-red-500/20 text-red-400 border-red-500/30'
    };
    return <Badge className={styles[status || 'pending'] || styles.pending}>{status || 'pending'}</Badge>;
  };

  return (
    <Dialog open={true} onOpenChange={() => onClose()}>
      <DialogContent className="bg-gradient-to-br from-slate-900 via-purple-900/20 to-slate-900 border-purple-500/30 max-w-4xl max-h-[90vh] overflow-hidden p-0">
        <DialogHeader className="p-6 pb-0">
          <DialogTitle className="text-white flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-600 to-indigo-600 flex items-center justify-center animate-pulse">
              <Tv className="w-6 h-6 text-white" />
            </div>
            <div>
              <span className="text-xl">{webseriesTitle}</span>
              <p className="text-sm text-purple-400 font-normal mt-1">
                Season {seasonNumber} • Manage Episodes
              </p>
            </div>
          </DialogTitle>
        </DialogHeader>

        <div className="p-6 pt-4 space-y-4">
          {/* Stats Bar */}
          <div className="grid grid-cols-3 gap-4">
            <Card className="bg-purple-500/10 border-purple-500/30">
              <CardContent className="p-3 flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center">
                  <Film className="w-5 h-5 text-purple-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-white">{episodes.length}</p>
                  <p className="text-xs text-gray-400">Episodes</p>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-green-500/10 border-green-500/30">
              <CardContent className="p-3 flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-green-500/20 flex items-center justify-center">
                  <CheckCircle className="w-5 h-5 text-green-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-white">{episodes.filter(e => e.status === 'live' || e.status === 'approved').length}</p>
                  <p className="text-xs text-gray-400">Live</p>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-yellow-500/10 border-yellow-500/30">
              <CardContent className="p-3 flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-yellow-500/20 flex items-center justify-center">
                  <Clock className="w-5 h-5 text-yellow-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-white">{episodes.filter(e => e.status === 'pending').length}</p>
                  <p className="text-xs text-gray-400">Pending</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Add Episode Button */}
          <Button 
            onClick={() => { resetForm(); setShowAddDialog(true); }}
            className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 transition-all duration-300 hover:scale-[1.02] shadow-lg shadow-purple-500/25"
          >
            <Plus className="w-5 h-5 mr-2" />
            Add New Episode Part
            <Sparkles className="w-4 h-4 ml-2 animate-pulse" />
          </Button>

          {/* Episodes List */}
          <ScrollArea className="h-[350px] pr-4">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader className="w-8 h-8 animate-spin text-purple-500" />
              </div>
            ) : episodes.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br from-purple-500/20 to-indigo-500/20 flex items-center justify-center mb-4">
                  <FileVideo className="w-10 h-10 text-purple-400/50" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">No Episodes Yet</h3>
                <p className="text-gray-400 text-sm">Add your first episode to get started</p>
              </div>
            ) : (
              <div className="space-y-3">
                {episodes.map((episode, index) => (
                  <Card 
                    key={episode._row_id} 
                    className="bg-white/5 border-white/10 hover:border-purple-500/30 transition-all duration-300 group overflow-hidden animate-in fade-in-up"
                    style={{ animationDelay: `${index * 50}ms` }}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center gap-4">
                        {/* Reorder Buttons */}
                        <div className="flex flex-col gap-1">
                          <Button 
                            size="icon" 
                            variant="ghost" 
                            onClick={() => moveEpisode(episode, 'up')}
                            disabled={index === 0}
                            className="h-6 w-6 text-gray-500 hover:text-white disabled:opacity-30"
                          >
                            <ChevronUp className="w-4 h-4" />
                          </Button>
                          <Button 
                            size="icon" 
                            variant="ghost" 
                            onClick={() => moveEpisode(episode, 'down')}
                            disabled={index === episodes.length - 1}
                            className="h-6 w-6 text-gray-500 hover:text-white disabled:opacity-30"
                          >
                            <ChevronDown className="w-4 h-4" />
                          </Button>
                        </div>

                        {/* Episode Number Badge */}
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-600 to-indigo-600 flex items-center justify-center flex-shrink-0">
                          <span className="text-lg font-bold text-white">{episode.episode_number}</span>
                        </div>

                        {/* Thumbnail */}
                        <div className="w-20 h-14 rounded-lg bg-black/30 overflow-hidden flex-shrink-0 relative group/thumb">
                          {episode.thumbnail_url ? (
                            <img src={episode.thumbnail_url} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Video className="w-6 h-6 text-purple-400/50" />
                            </div>
                          )}
                          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover/thumb:opacity-100 transition-opacity flex items-center justify-center">
                            <PlayCircle className="w-6 h-6 text-white" />
                          </div>
                        </div>

                        {/* Info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <h4 className="text-white font-medium truncate">{episode.episode_title}</h4>
                            {getStatusBadge(episode.status)}
                          </div>
                          <div className="flex items-center gap-3 mt-1 text-xs text-gray-400">
                            {episode.duration_minutes && (
                              <span className="flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {episode.duration_minutes} min
                              </span>
                            )}
                            {episode.description && (
                              <span className="truncate max-w-[200px]">{episode.description}</span>
                            )}
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          {episode.video_url && (
                            <a href={episode.video_url} target="_blank" rel="noreferrer">
                              <Button size="icon" variant="ghost" className="text-blue-400 hover:bg-blue-500/10">
                                <Play className="w-4 h-4" />
                              </Button>
                            </a>
                          )}
                          <Button 
                            size="icon" 
                            variant="ghost" 
                            onClick={() => handleEditEpisode(episode)}
                            className="text-purple-400 hover:bg-purple-500/10"
                          >
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          <Button 
                            size="icon" 
                            variant="ghost" 
                            onClick={() => handleDeleteEpisode(episode)}
                            className="text-red-400 hover:bg-red-500/10"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </ScrollArea>
        </div>

        <DialogFooter className="p-6 pt-0">
          <Button variant="outline" onClick={onClose} className="border-white/20">
            Close
          </Button>
        </DialogFooter>

        {/* Add/Edit Episode Dialog */}
        <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
          <DialogContent className="bg-slate-900 border-purple-500/30 max-w-lg">
            <DialogHeader>
              <DialogTitle className="text-white flex items-center gap-2">
                <Clapperboard className="w-5 h-5 text-purple-400" />
                {editingEpisode ? `Edit Episode ${editingEpisode.episode_number}` : `Add Episode ${episodes.length + 1}`}
              </DialogTitle>
              <DialogDescription className="text-gray-400">
                {editingEpisode ? 'Update episode details' : 'Add a new episode to this web series'}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label className="text-white">Episode Title *</Label>
                <Input 
                  value={episodeTitle}
                  onChange={(e) => setEpisodeTitle(e.target.value)}
                  placeholder="Enter episode title"
                  className="bg-white/5 border-white/10"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-white">Description</Label>
                <Textarea 
                  value={episodeDescription}
                  onChange={(e) => setEpisodeDescription(e.target.value)}
                  placeholder="Brief episode description..."
                  rows={2}
                  className="bg-white/5 border-white/10"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-white">Duration (minutes)</Label>
                <Input 
                  type="number"
                  value={episodeDuration || ''}
                  onChange={(e) => setEpisodeDuration(parseInt(e.target.value) || 0)}
                  placeholder="Auto-detected from video"
                  className="bg-white/5 border-white/10"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-white">Video File {!editingEpisode && '*'}</Label>
                <Input 
                  type="file"
                  accept="video/*"
                  onChange={handleVideoChange}
                  className="bg-white/5 border-white/10"
                />
                {videoFile && (
                  <p className="text-sm text-green-400 flex items-center gap-2">
                    <CheckCircle className="w-4 h-4" />
                    {videoFile.name}
                  </p>
                )}
                {editingEpisode?.video_url && !videoFile && (
                  <p className="text-sm text-gray-400">Current video will be kept if no new file selected</p>
                )}
              </div>

              <div className="space-y-2">
                <Label className="text-white">Thumbnail</Label>
                <Input 
                  type="file"
                  accept="image/*"
                  onChange={handleThumbnailChange}
                  className="bg-white/5 border-white/10"
                />
                {thumbnailPreview && (
                  <div className="mt-2 rounded-lg overflow-hidden w-24 h-14">
                    <img src={thumbnailPreview} alt="Preview" className="w-full h-full object-cover" />
                  </div>
                )}
              </div>

              {uploading && (
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Uploading...</span>
                    <span className="text-white">{uploadProgress}%</span>
                  </div>
                  <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-purple-500 to-indigo-500 transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

            <DialogFooter>
              <Button 
                variant="outline" 
                onClick={() => { setShowAddDialog(false); resetForm(); }}
                className="border-white/20"
              >
                Cancel
              </Button>
              <Button 
                onClick={handleAddEpisode}
                disabled={uploading}
                className="bg-gradient-to-r from-purple-600 to-indigo-600"
              >
                {uploading ? (
                  <>
                    <Loader className="w-4 h-4 mr-2 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4 mr-2" />
                    {editingEpisode ? 'Update Episode' : 'Add Episode'}
                  </>
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </DialogContent>
    </Dialog>
  );
};

export default WebSeriesEpisodesManager;
