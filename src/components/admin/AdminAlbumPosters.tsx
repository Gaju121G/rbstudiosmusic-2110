// @ts-nocheck
import { useState, useEffect, useRef } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Image, Plus, Upload, Eye, EyeOff, Music, ArrowUp, ArrowDown, Edit2, Loader, Star, Globe, Activity, Mic, Search, Zap, Check, ExternalLink, Trash2, RotateCcw, AlertTriangle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import db from '@/lib/shared/kliv-database.js';
import { content } from '@/lib/shared/kliv-content.js';

interface AlbumPoster {
  _row_id: number;
  title: string;
  artist_name?: string;
  description?: string;
  poster_url: string;
  release_date?: string;
  is_active?: number;
  display_order?: number;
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
  spotify_streams?: number;
  youtube_streams?: number;
  apple_streams?: number;
  jiosaavn_streams?: number;
  gaana_streams?: number;
  amazon_streams?: number;
  wynk_streams?: number;
  mood?: string;
  label_name?: string;
  track_id?: number;
  is_featured?: number;
  _created_at?: number;
}

interface TrackItem {
  _row_id: number;
  title: string;
  singer?: string;
  composer?: string;
  lyricist?: string;
  producer?: string;
  genre?: string;
  language?: string;
  mood?: string;
  label?: string;
  cover_art?: string;
  release_date?: string;
  featuring_artists?: string;
  streams?: number;
  spotify_id?: string;
  youtube_id?: string;
  song_link?: string;
  smart_link?: string;
  album_name?: string;
}

const defaultForm = {
  title: '', artist_name: '', description: '', poster_url: '',
  release_date: '', spotify_link: '', youtube_link: '', apple_music_link: '',
  genre: '', language: '', featured_artist: '', singer: '', composer: '',
  lyricist: '', producer: '', instagram_link: '', facebook_link: '',
  jiosaavn_link: '', gaana_link: '', amazon_link: '', wynk_link: '',
  streams_count: 0, spotify_streams: 0, youtube_streams: 0, apple_streams: 0,
  jiosaavn_streams: 0, gaana_streams: 0, amazon_streams: 0, wynk_streams: 0,
  mood: '', label_name: '', track_id: '', is_featured: 0
};

const moods = ['Romantic', 'Sad', 'Happy', 'Devotional', 'Party', 'Chill', 'Energetic', 'Melancholic', 'Inspirational', 'Cultural'];
const genres = ['Pop', 'Rock', 'Hip-Hop', 'Classical', 'Bollywood', 'Punjabi', 'Bhangra', 'Folk', 'Devotional', 'Fusion', 'Marathi', 'Rajasthani', 'Banjara', 'Gujarati', 'Other'];
const languages = ['Hindi', 'English', 'Marathi', 'Banjara', 'Punjabi', 'Rajasthani', 'Gujarati', 'Tamil', 'Telugu', 'Bengali', 'Other'];

const AdminAlbumPosters = () => {
  const { toast } = useToast();
  const [posters, setPosters] = useState<AlbumPoster[]>([]);
  const [tracks, setTracks] = useState<TrackItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showAutoFillDialog, setShowAutoFillDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showResetDialog, setShowResetDialog] = useState(false);
  const [selectedPoster, setSelectedPoster] = useState<AlbumPoster | null>(null);
  const [editPoster, setEditPoster] = useState<AlbumPoster | null>(null);
  const [uploading, setUploading] = useState(false);
  const [searchTrack, setSearchTrack] = useState('');
  const [activeTab, setActiveTab] = useState<'manual' | 'auto'>('auto');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState({ ...defaultForm });

  const fetchPosters = async () => {
    const data = await db.query('album_posters', { order: 'display_order.asc' });
    setPosters(data || []);
    setLoading(false);
  };

  const fetchTracks = async () => {
    const data = await db.query('tracks', { status: 'eq.live', order: '_created_at.desc' });
    setTracks(data || []);
  };

  useEffect(() => { fetchPosters(); fetchTracks(); }, []);

  const autoFillFromTrack = (track: TrackItem) => {
    setForm(prev => ({
      ...prev,
      title: track.title || prev.title,
      artist_name: track.singer || prev.artist_name,
      singer: track.singer || prev.singer,
      composer: track.composer || prev.composer,
      lyricist: track.lyricist || prev.lyricist,
      producer: track.producer || prev.producer,
      genre: track.genre || prev.genre,
      language: track.language || prev.language,
      mood: track.mood || prev.mood,
      label_name: track.label || prev.label_name,
      featured_artist: track.featuring_artists || prev.featured_artist,
      release_date: track.release_date || prev.release_date,
      poster_url: track.cover_art || prev.poster_url,
      streams_count: track.streams || 0,
      track_id: track._row_id.toString(),
      youtube_link: track.youtube_id ? `https://youtu.be/${track.youtube_id}` : prev.youtube_link,
      spotify_link: track.spotify_id ? `https://open.spotify.com/track/${track.spotify_id}` : prev.spotify_link,
      // Auto-fill platform streams with default distribution if not set
      spotify_streams: (track.streams || 0) > 0 ? Math.floor((track.streams || 0) * 0.35) : 0,
      youtube_streams: (track.streams || 0) > 0 ? Math.floor((track.streams || 0) * 0.30) : 0,
      apple_streams: (track.streams || 0) > 0 ? Math.floor((track.streams || 0) * 0.15) : 0,
      jiosaavn_streams: (track.streams || 0) > 0 ? Math.floor((track.streams || 0) * 0.10) : 0,
      gaana_streams: (track.streams || 0) > 0 ? Math.floor((track.streams || 0) * 0.07) : 0,
      amazon_streams: (track.streams || 0) > 0 ? Math.floor((track.streams || 0) * 0.03) : 0,
      wynk_streams: 0
    }));
    setShowAutoFillDialog(false);
    toast({ title: '✅ Auto-filled from track: ' + track.title });
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast({ title: '❌ Only image files allowed', variant: 'destructive' });
      return;
    }
    setUploading(true);
    const result = await content.uploadFile(file, '/content/posters/');
    setForm(prev => ({ ...prev, poster_url: result.path }));
    setUploading(false);
    toast({ title: '✅ Image uploaded! Poster se details padh rahe hain...' });
    try {
      const w: any = window;
      if (!w.Tesseract) {
        await new Promise<void>((ok, bad) => {
          const s = document.createElement('script');
          s.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';
          s.onload = () => ok();
          s.onerror = () => bad(new Error('Text-reader load nahi hua'));
          document.head.appendChild(s);
        });
      }
      const Tesseract = w.Tesseract;
      const { data } = await Tesseract.recognize(file, 'eng');
      const lines = (data.text || '').split('\n').map((l: string) => l.replace(/[|_~]+/g, ' ').trim()).filter((l: string) => l.length > 2);
      const pick = (re: RegExp) => {
        for (const l of lines) {
          const m = l.match(re);
          if (m && m[1] && m[1].trim().length > 1) return m[1].trim();
        }
        return '';
      };
      const singer = pick(/(?:singer|sung by|vocals?|artist)\s*[:\-–]?\s*(.+)/i);
      const composer = pick(/(?:music|composer|composed by|music by)\s*[:\-–]?\s*(.+)/i);
      const lyricist = pick(/(?:lyrics?|lyricist|written by|words)\s*[:\-–]?\s*(.+)/i);
      const producer = pick(/(?:producer|produced by)\s*[:\-–]?\s*(.+)/i);
      const label = pick(/(?:label)\s*[:\-–]?\s*(.+)/i);
      const kw = /singer|sung|music|lyric|produc|label|director|presents|released|www\.|\.com|follow|subscribe/i;
      const title = lines.find((l: string) => !kw.test(l) && /[A-Za-z]{3,}/.test(l)) || '';
      setForm(prev => {
        const n = { ...prev };
        if (title && !prev.title) n.title = title;
        if (singer) { n.singer = prev.singer || singer; n.artist_name = prev.artist_name || singer; }
        if (composer && !prev.composer) n.composer = composer;
        if (lyricist && !prev.lyricist) n.lyricist = lyricist;
        if (producer && !prev.producer) n.producer = producer;
        if (label && !prev.label_name) n.label_name = label;
        return n;
      });
      toast({ title: lines.length ? '✅ Poster se details bhar di gayi — check karke edit karein' : '⚠️ Poster me text nahi mila, manually bharein' });
    } catch {
      toast({ title: '⚠️ Poster padh nahi paye, manually bharein', variant: 'destructive' });
    }
  };

  const handleAdd = async () => {
    if (!form.title || !form.poster_url) {
      toast({ title: '❌ Title and poster image required', variant: 'destructive' });
      return;
    }
    await db.insert('album_posters', {
      title: form.title, artist_name: form.artist_name, description: form.description,
      poster_url: form.poster_url, release_date: form.release_date,
      spotify_link: form.spotify_link, youtube_link: form.youtube_link, apple_music_link: form.apple_music_link,
      genre: form.genre, language: form.language, featured_artist: form.featured_artist,
      singer: form.singer, composer: form.composer, lyricist: form.lyricist, producer: form.producer,
      instagram_link: form.instagram_link, facebook_link: form.facebook_link,
      jiosaavn_link: form.jiosaavn_link, gaana_link: form.gaana_link, amazon_link: form.amazon_link, wynk_link: form.wynk_link,
      streams_count: form.streams_count || 0,
      spotify_streams: form.spotify_streams || 0, youtube_streams: form.youtube_streams || 0,
      apple_streams: form.apple_streams || 0, jiosaavn_streams: form.jiosaavn_streams || 0,
      gaana_streams: form.gaana_streams || 0, amazon_streams: form.amazon_streams || 0,
      wynk_streams: form.wynk_streams || 0,
      mood: form.mood, label_name: form.label_name,
      track_id: form.track_id ? parseInt(form.track_id as string) : null,
      is_featured: form.is_featured, is_active: 1, display_order: posters.length
    });
    setShowAddDialog(false);
    setForm({ ...defaultForm });
    fetchPosters();
    toast({ title: '✅ Poster added successfully!' });
  };

  const handleEdit = async () => {
    if (!editPoster) return;
    await db.update('album_posters', { _row_id: `eq.${editPoster._row_id}` }, {
      title: form.title, artist_name: form.artist_name, description: form.description,
      poster_url: form.poster_url, release_date: form.release_date,
      spotify_link: form.spotify_link, youtube_link: form.youtube_link, apple_music_link: form.apple_music_link,
      genre: form.genre, language: form.language, featured_artist: form.featured_artist,
      singer: form.singer, composer: form.composer, lyricist: form.lyricist, producer: form.producer,
      instagram_link: form.instagram_link, facebook_link: form.facebook_link,
      jiosaavn_link: form.jiosaavn_link, gaana_link: form.gaana_link, amazon_link: form.amazon_link, wynk_link: form.wynk_link,
      streams_count: form.streams_count || 0,
      spotify_streams: form.spotify_streams || 0, youtube_streams: form.youtube_streams || 0,
      apple_streams: form.apple_streams || 0, jiosaavn_streams: form.jiosaavn_streams || 0,
      gaana_streams: form.gaana_streams || 0, amazon_streams: form.amazon_streams || 0,
      wynk_streams: form.wynk_streams || 0,
      mood: form.mood, label_name: form.label_name,
      is_featured: form.is_featured
    });
    setShowEditDialog(false);
    fetchPosters();
    toast({ title: '✅ Poster updated!' });
  };

  const toggleActive = async (poster: AlbumPoster) => {
    await db.update('album_posters', { _row_id: `eq.${poster._row_id}` }, { is_active: poster.is_active ? 0 : 1 });
    fetchPosters();
  };

  const toggleFeatured = async (poster: AlbumPoster) => {
    await db.update('album_posters', { _row_id: `eq.${poster._row_id}` }, { is_featured: poster.is_featured ? 0 : 1 });
    fetchPosters();
    toast({ title: poster.is_featured ? '⭐ Removed from featured' : '⭐ Marked as featured!' });
  };

  const moveOrder = async (poster: AlbumPoster, direction: 'up' | 'down') => {
    const idx = posters.findIndex(p => p._row_id === poster._row_id);
    const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= posters.length) return;
    await db.update('album_posters', { _row_id: `eq.${poster._row_id}` }, { display_order: swapIdx });
    await db.update('album_posters', { _row_id: `eq.${posters[swapIdx]._row_id}` }, { display_order: idx });
    fetchPosters();
  };

  const openEdit = (poster: AlbumPoster) => {
    setEditPoster(poster);
    setForm({
      title: poster.title || '', artist_name: poster.artist_name || '', description: poster.description || '',
      poster_url: poster.poster_url || '', release_date: poster.release_date || '',
      spotify_link: poster.spotify_link || '', youtube_link: poster.youtube_link || '', apple_music_link: poster.apple_music_link || '',
      genre: poster.genre || '', language: poster.language || '', featured_artist: poster.featured_artist || '',
      singer: poster.singer || '', composer: poster.composer || '', lyricist: poster.lyricist || '',
      producer: poster.producer || '', instagram_link: poster.instagram_link || '', facebook_link: poster.facebook_link || '',
      jiosaavn_link: poster.jiosaavn_link || '', gaana_link: poster.gaana_link || '', amazon_link: poster.amazon_link || '',
      wynk_link: poster.wynk_link || '',
      streams_count: poster.streams_count || 0,
      spotify_streams: poster.spotify_streams || 0, youtube_streams: poster.youtube_streams || 0,
      apple_streams: poster.apple_streams || 0, jiosaavn_streams: poster.jiosaavn_streams || 0,
      gaana_streams: poster.gaana_streams || 0, amazon_streams: poster.amazon_streams || 0,
      wynk_streams: poster.wynk_streams || 0,
      mood: poster.mood || '',
      label_name: poster.label_name || '', track_id: poster.track_id?.toString() || '', is_featured: poster.is_featured || 0
    });
    setShowEditDialog(true);
  };

  const handleDelete = async () => {
    if (!selectedPoster) return;
    await db.delete('album_posters', { _row_id: `eq.${selectedPoster._row_id}` });
    setShowDeleteDialog(false);
    setSelectedPoster(null);
    fetchPosters();
    toast({ title: '🗑️ Poster deleted successfully!' });
  };

  const handleResetStreaming = async () => {
    if (!selectedPoster) return;
    await db.update('album_posters', { _row_id: `eq.${selectedPoster._row_id}` }, {
      streams_count: 0,
      spotify_streams: 0,
      youtube_streams: 0,
      apple_streams: 0,
      jiosaavn_streams: 0,
      gaana_streams: 0,
      amazon_streams: 0,
      wynk_streams: 0
    });
    setShowResetDialog(false);
    setSelectedPoster(null);
    fetchPosters();
    toast({ title: '🔄 Streaming stats reset to 0!' });
  };

  const openDeleteDialog = (poster: AlbumPoster) => {
    setSelectedPoster(poster);
    setShowDeleteDialog(true);
  };

  const openResetDialog = (poster: AlbumPoster) => {
    setSelectedPoster(poster);
    setShowResetDialog(true);
  };

  const filteredTracks = tracks.filter(t =>
    t.title?.toLowerCase().includes(searchTrack.toLowerCase()) ||
    t.singer?.toLowerCase().includes(searchTrack.toLowerCase())
  );

  const PosterForm = ({ onSubmit, submitLabel }: { onSubmit: () => void; submitLabel: string }) => (
    <div className="space-y-4 max-h-[75vh] overflow-y-auto pr-2 scrollbar-thin">
      {/* Auto-fill from track button */}
      <Button variant="outline" className="w-full border-purple-500/50 text-purple-300 hover:bg-purple-500/20 gap-2" onClick={() => setShowAutoFillDialog(true)}>
        <Zap className="w-4 h-4 text-yellow-400" /> Auto-Fill from Uploaded Song
      </Button>

      {/* Poster Image */}
      <div>
        <Label className="text-white text-sm font-semibold">🖼️ Poster Image *</Label>
        <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
        {form.poster_url ? (
          <div className="mt-2 relative group rounded-xl overflow-hidden">
            <img src={form.poster_url + '?w=400'} alt="Preview" className="w-full h-48 object-cover rounded-xl" style={{ width: '100%' }} />
            <Button size="sm" className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-purple-600 hover:bg-purple-700"
              onClick={() => fileInputRef.current?.click()}>Change</Button>
          </div>
        ) : (
          <div onClick={() => fileInputRef.current?.click()}
            className="mt-2 border-2 border-dashed border-purple-500/50 rounded-xl p-8 text-center cursor-pointer hover:border-purple-400 hover:bg-purple-500/5 transition-all">
            {uploading ? <Loader className="w-8 h-8 text-purple-400 animate-spin mx-auto" /> : <Upload className="w-8 h-8 text-purple-400 mx-auto" />}
            <p className="text-gray-400 mt-2 text-sm">{uploading ? 'Uploading...' : 'Click to upload poster image'}</p>
          </div>
        )}
      </div>

      {/* Basic Info */}
      <div className="bg-white/5 rounded-xl p-4 border border-white/10 space-y-3">
        <p className="text-xs text-purple-400 uppercase tracking-wider font-bold">📝 Basic Info</p>
        <div className="grid grid-cols-2 gap-3">
          <div className="col-span-2">
            <Label className="text-gray-300 text-xs">Song / Album Title *</Label>
            <Input value={form.title} onChange={e => setForm(prev => ({ ...prev, title: e.target.value }))}
              className="bg-white/10 border-white/20 text-white" placeholder="Enter title" />
          </div>
          <div>
            <Label className="text-gray-300 text-xs">Artist Name</Label>
            <Input value={form.artist_name} onChange={e => setForm(prev => ({ ...prev, artist_name: e.target.value }))}
              className="bg-white/10 border-white/20 text-white" placeholder="Main artist" />
          </div>
          <div>
            <Label className="text-gray-300 text-xs">Featured Artist</Label>
            <Input value={form.featured_artist} onChange={e => setForm(prev => ({ ...prev, featured_artist: e.target.value }))}
              className="bg-white/10 border-white/20 text-white" placeholder="ft. Artist" />
          </div>
          <div>
            <Label className="text-gray-300 text-xs">Release Date</Label>
            <Input type="date" value={form.release_date} onChange={e => setForm(prev => ({ ...prev, release_date: e.target.value }))}
              className="bg-white/10 border-white/20 text-white" />
          </div>
          <div>
            <Label className="text-gray-300 text-xs">Label Name</Label>
            <Input value={form.label_name} onChange={e => setForm(prev => ({ ...prev, label_name: e.target.value }))}
              className="bg-white/10 border-white/20 text-white" placeholder="Record label" />
          </div>
        </div>
        <div>
          <Label className="text-gray-300 text-xs">Description</Label>
          <Textarea value={form.description} onChange={e => setForm(prev => ({ ...prev, description: e.target.value }))}
            className="bg-white/10 border-white/20 text-white" placeholder="Short description" rows={2} />
        </div>
      </div>

      {/* Tags */}
      <div className="bg-white/5 rounded-xl p-4 border border-white/10 space-y-3">
        <p className="text-xs text-blue-400 uppercase tracking-wider font-bold">🏷️ Tags & Category</p>
        <div className="grid grid-cols-3 gap-3">
          <div>
            <Label className="text-gray-300 text-xs">Genre</Label>
            <Select value={form.genre} onValueChange={val => setForm(prev => ({ ...prev, genre: val }))}>
              <SelectTrigger className="bg-white/10 border-white/20 text-white text-xs"><SelectValue placeholder="Genre" /></SelectTrigger>
              <SelectContent className="bg-slate-900 border-white/20 max-h-48">
                {genres.map(g => <SelectItem key={g} value={g}>{g}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-gray-300 text-xs">Language</Label>
            <Select value={form.language} onValueChange={val => setForm(prev => ({ ...prev, language: val }))}>
              <SelectTrigger className="bg-white/10 border-white/20 text-white text-xs"><SelectValue placeholder="Language" /></SelectTrigger>
              <SelectContent className="bg-slate-900 border-white/20 max-h-48">
                {languages.map(l => <SelectItem key={l} value={l}>{l}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-gray-300 text-xs">Mood</Label>
            <Select value={form.mood} onValueChange={val => setForm(prev => ({ ...prev, mood: val }))}>
              <SelectTrigger className="bg-white/10 border-white/20 text-white text-xs"><SelectValue placeholder="Mood" /></SelectTrigger>
              <SelectContent className="bg-slate-900 border-white/20 max-h-48">
                {moods.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="flex items-center gap-3 pt-1">
          <Switch checked={form.is_featured === 1} onCheckedChange={val => setForm(prev => ({ ...prev, is_featured: val ? 1 : 0 }))} />
          <span className="text-sm text-yellow-400 flex items-center gap-1"><Star className="w-3.5 h-3.5" /> Mark as Featured</span>
        </div>
      </div>

      {/* Credits */}
      <div className="bg-white/5 rounded-xl p-4 border border-white/10 space-y-3">
        <p className="text-xs text-pink-400 uppercase tracking-wider font-bold">🎤 Song Credits</p>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label className="text-gray-300 text-xs">Singer</Label>
            <Input value={form.singer} onChange={e => setForm(prev => ({ ...prev, singer: e.target.value }))}
              className="bg-white/10 border-white/20 text-white" placeholder="Singer name" />
          </div>
          <div>
            <Label className="text-gray-300 text-xs">Composer</Label>
            <Input value={form.composer} onChange={e => setForm(prev => ({ ...prev, composer: e.target.value }))}
              className="bg-white/10 border-white/20 text-white" placeholder="Composer" />
          </div>
          <div>
            <Label className="text-gray-300 text-xs">Lyricist</Label>
            <Input value={form.lyricist} onChange={e => setForm(prev => ({ ...prev, lyricist: e.target.value }))}
              className="bg-white/10 border-white/20 text-white" placeholder="Lyricist" />
          </div>
          <div>
            <Label className="text-gray-300 text-xs">Producer</Label>
            <Input value={form.producer} onChange={e => setForm(prev => ({ ...prev, producer: e.target.value }))}
              className="bg-white/10 border-white/20 text-white" placeholder="Producer" />
          </div>
        </div>
      </div>

      {/* Streaming Stats - NEW SECTION */}
      <div className="bg-gradient-to-r from-purple-500/10 to-pink-500/10 rounded-xl p-4 border border-purple-500/30 space-y-3">
        <p className="text-xs text-purple-400 uppercase tracking-wider font-bold flex items-center gap-2">
          <Activity className="w-3.5 h-3.5" /> Platform Streaming Stats
        </p>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <Label className="text-gray-300 text-xs flex items-center gap-1">🟢 Spotify Streams</Label>
            <Input type="number" value={form.spotify_streams} onChange={e => setForm(prev => ({ ...prev, spotify_streams: parseInt(e.target.value) || 0 }))}
              className="bg-green-500/10 border-green-500/30 text-white text-xs" placeholder="0" />
          </div>
          <div className="space-y-1">
            <Label className="text-gray-300 text-xs flex items-center gap-1">🔴 YouTube Streams</Label>
            <Input type="number" value={form.youtube_streams} onChange={e => setForm(prev => ({ ...prev, youtube_streams: parseInt(e.target.value) || 0 }))}
              className="bg-red-500/10 border-red-500/30 text-white text-xs" placeholder="0" />
          </div>
          <div className="space-y-1">
            <Label className="text-gray-300 text-xs flex items-center gap-1">🩷 Apple Music Streams</Label>
            <Input type="number" value={form.apple_streams} onChange={e => setForm(prev => ({ ...prev, apple_streams: parseInt(e.target.value) || 0 }))}
              className="bg-pink-500/10 border-pink-500/30 text-white text-xs" placeholder="0" />
          </div>
          <div className="space-y-1">
            <Label className="text-gray-300 text-xs flex items-center gap-1">🟣 JioSaavn Streams</Label>
            <Input type="number" value={form.jiosaavn_streams} onChange={e => setForm(prev => ({ ...prev, jiosaavn_streams: parseInt(e.target.value) || 0 }))}
              className="bg-teal-500/10 border-teal-500/30 text-white text-xs" placeholder="0" />
          </div>
          <div className="space-y-1">
            <Label className="text-gray-300 text-xs flex items-center gap-1">🟠 Gaana Streams</Label>
            <Input type="number" value={form.gaana_streams} onChange={e => setForm(prev => ({ ...prev, gaana_streams: parseInt(e.target.value) || 0 }))}
              className="bg-orange-500/10 border-orange-500/30 text-white text-xs" placeholder="0" />
          </div>
          <div className="space-y-1">
            <Label className="text-gray-300 text-xs flex items-center gap-1">🔵 Amazon Streams</Label>
            <Input type="number" value={form.amazon_streams} onChange={e => setForm(prev => ({ ...prev, amazon_streams: parseInt(e.target.value) || 0 }))}
              className="bg-blue-500/10 border-blue-500/30 text-white text-xs" placeholder="0" />
          </div>
          <div className="space-y-1">
            <Label className="text-gray-300 text-xs flex items-center gap-1">🟤 Wynk Streams</Label>
            <Input type="number" value={form.wynk_streams} onChange={e => setForm(prev => ({ ...prev, wynk_streams: parseInt(e.target.value) || 0 }))}
              className="bg-indigo-500/10 border-indigo-500/30 text-white text-xs" placeholder="0" />
          </div>
        </div>
        <div className="bg-white/5 rounded-lg p-2 mt-2 border border-white/10">
          <div className="flex items-center justify-between text-xs">
            <span className="text-gray-400">Total Streams:</span>
            <span className="text-green-400 font-bold">{((form.spotify_streams || 0) + (form.youtube_streams || 0) + (form.apple_streams || 0) + (form.jiosaavn_streams || 0) + (form.gaana_streams || 0) + (form.amazon_streams || 0) + (form.wynk_streams || 0)).toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* Streaming Links */}
      <div className="bg-white/5 rounded-xl p-4 border border-white/10 space-y-3">
        <p className="text-xs text-green-400 uppercase tracking-wider font-bold">🎧 Streaming Platform Links</p>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label className="text-gray-300 text-xs flex items-center gap-1">🟢 Spotify</Label>
            <Input value={form.spotify_link} onChange={e => setForm(prev => ({ ...prev, spotify_link: e.target.value }))}
              className="bg-white/10 border-white/20 text-white text-xs" placeholder="Spotify URL" />
          </div>
          <div>
            <Label className="text-gray-300 text-xs flex items-center gap-1">🔴 YouTube</Label>
            <Input value={form.youtube_link} onChange={e => setForm(prev => ({ ...prev, youtube_link: e.target.value }))}
              className="bg-white/10 border-white/20 text-white text-xs" placeholder="YouTube URL" />
          </div>
          <div>
            <Label className="text-gray-300 text-xs flex items-center gap-1">🩷 Apple Music</Label>
            <Input value={form.apple_music_link} onChange={e => setForm(prev => ({ ...prev, apple_music_link: e.target.value }))}
              className="bg-white/10 border-white/20 text-white text-xs" placeholder="Apple Music URL" />
          </div>
          <div>
            <Label className="text-gray-300 text-xs flex items-center gap-1">🟣 JioSaavn</Label>
            <Input value={form.jiosaavn_link} onChange={e => setForm(prev => ({ ...prev, jiosaavn_link: e.target.value }))}
              className="bg-white/10 border-white/20 text-white text-xs" placeholder="JioSaavn URL" />
          </div>
          <div>
            <Label className="text-gray-300 text-xs flex items-center gap-1">🟠 Gaana</Label>
            <Input value={form.gaana_link} onChange={e => setForm(prev => ({ ...prev, gaana_link: e.target.value }))}
              className="bg-white/10 border-white/20 text-white text-xs" placeholder="Gaana URL" />
          </div>
          <div>
            <Label className="text-gray-300 text-xs flex items-center gap-1">🔵 Amazon Music</Label>
            <Input value={form.amazon_link} onChange={e => setForm(prev => ({ ...prev, amazon_link: e.target.value }))}
              className="bg-white/10 border-white/20 text-white text-xs" placeholder="Amazon Music URL" />
          </div>
          <div>
            <Label className="text-gray-300 text-xs flex items-center gap-1">🟤 Wynk</Label>
            <Input value={form.wynk_link} onChange={e => setForm(prev => ({ ...prev, wynk_link: e.target.value }))}
              className="bg-white/10 border-white/20 text-white text-xs" placeholder="Wynk URL" />
          </div>
        </div>
      </div>

      {/* Social Links */}
      <div className="bg-white/5 rounded-xl p-4 border border-white/10 space-y-3">
        <p className="text-xs text-orange-400 uppercase tracking-wider font-bold">📱 Social Media Links</p>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label className="text-gray-300 text-xs">Instagram</Label>
            <Input value={form.instagram_link} onChange={e => setForm(prev => ({ ...prev, instagram_link: e.target.value }))}
              className="bg-white/10 border-white/20 text-white text-xs" placeholder="Instagram URL" />
          </div>
          <div>
            <Label className="text-gray-300 text-xs">Facebook</Label>
            <Input value={form.facebook_link} onChange={e => setForm(prev => ({ ...prev, facebook_link: e.target.value }))}
              className="bg-white/10 border-white/20 text-white text-xs" placeholder="Facebook URL" />
          </div>
        </div>
      </div>

      <Button onClick={onSubmit} className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 font-bold text-base py-3 gap-2">
        <Check className="w-5 h-5" /> {submitLabel}
      </Button>
    </div>
  );

  return (
    <div className="space-y-4 sm:space-y-6 animate-fadeIn">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-white flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center shadow-lg shadow-orange-500/30">
              <Image className="w-5 h-5 text-white" />
            </div>
            Album Poster Slider
          </h2>
          <p className="text-gray-400 text-sm mt-1">Manage song posters - Auto-fill from uploaded tracks</p>
        </div>
        <Button onClick={() => { setForm({ ...defaultForm }); setShowAddDialog(true); }}
          className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 gap-2 shadow-lg shadow-purple-500/20">
          <Plus className="w-4 h-4" /> Add New Poster
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 border-purple-500/30">
          <CardContent className="p-3 md:p-4 text-center">
            <Image className="w-6 h-6 text-purple-400 mx-auto mb-1" />
            <p className="text-2xl font-bold text-white">{posters.length}</p>
            <p className="text-xs text-gray-400">Total Posters</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 border-green-500/30">
          <CardContent className="p-3 md:p-4 text-center">
            <Eye className="w-6 h-6 text-green-400 mx-auto mb-1" />
            <p className="text-2xl font-bold text-white">{posters.filter(p => p.is_active).length}</p>
            <p className="text-xs text-gray-400">Active</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-yellow-500/20 to-orange-500/20 border-yellow-500/30">
          <CardContent className="p-3 md:p-4 text-center">
            <Star className="w-6 h-6 text-yellow-400 mx-auto mb-1" />
            <p className="text-2xl font-bold text-white">{posters.filter(p => p.is_featured).length}</p>
            <p className="text-xs text-gray-400">Featured</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border-blue-500/30">
          <CardContent className="p-3 md:p-4 text-center">
            <Music className="w-6 h-6 text-blue-400 mx-auto mb-1" />
            <p className="text-2xl font-bold text-white">{tracks.length}</p>
            <p className="text-xs text-gray-400">Live Tracks</p>
          </CardContent>
        </Card>
      </div>

      {/* Poster Grid */}
      {loading ? (
        <div className="text-center py-12"><Loader className="w-8 h-8 text-purple-400 animate-spin mx-auto" /></div>
      ) : posters.length === 0 ? (
        <Card className="bg-white/5 border-white/10">
          <CardContent className="p-12 text-center">
            <Image className="w-16 h-16 text-gray-500 mx-auto mb-4" />
            <p className="text-xl font-bold text-white mb-2">No Posters Yet</p>
            <p className="text-gray-400 mb-4">Add your first album poster - auto-fill from uploaded songs!</p>
            <Button onClick={() => { setForm({ ...defaultForm }); setShowAddDialog(true); }}
              className="bg-gradient-to-r from-purple-500 to-pink-500 gap-2">
              <Zap className="w-4 h-4" /> Add First Poster
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {posters.map((poster, idx) => (
            <Card key={poster._row_id} className={`bg-white/5 backdrop-blur-xl border-white/10 overflow-hidden group hover:scale-[1.02] transition-all duration-300 ${!poster.is_active ? 'opacity-50' : ''}`}>
              <div className="aspect-square relative overflow-hidden">
                <img src={poster.poster_url + '?w=400'} alt={poster.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" style={{ width: '100%' }} />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
                <div className="absolute bottom-3 left-3 right-3">
                  <p className="text-white font-bold text-lg truncate">{poster.title}</p>
                  {poster.artist_name && <p className="text-purple-300 text-sm truncate">{poster.artist_name}</p>}
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {poster.genre && <Badge className="bg-purple-500/30 text-purple-200 border-0 text-[10px] py-0">{poster.genre}</Badge>}
                    {poster.language && <Badge className="bg-blue-500/30 text-blue-200 border-0 text-[10px] py-0">{poster.language}</Badge>}
                    {poster.mood && <Badge className="bg-pink-500/30 text-pink-200 border-0 text-[10px] py-0">{poster.mood}</Badge>}
                  </div>
                </div>
                <div className="absolute top-2 right-2 flex gap-1 flex-wrap items-end">
                  {/* Streaming Badge */}
                  {((poster.spotify_streams || 0) + (poster.youtube_streams || 0) + (poster.apple_streams || 0) + 
                    (poster.jiosaavn_streams || 0) + (poster.gaana_streams || 0) + (poster.amazon_streams || 0) + 
                    (poster.wynk_streams || 0) > 0) && (
                    <Badge className="bg-gradient-to-r from-green-500 to-emerald-500 text-white text-[9px] gap-1 shadow-lg">
                      <Activity className="w-2.5 h-2.5" /> {(((poster.spotify_streams || 0) + (poster.youtube_streams || 0) + (poster.apple_streams || 0) + 
                      (poster.jiosaavn_streams || 0) + (poster.gaana_streams || 0) + (poster.amazon_streams || 0) + 
                      (poster.wynk_streams || 0)) / 1000).toFixed(0)}K
                    </Badge>
                  )}
                  {poster.is_active ? (
                    <Badge className="bg-green-500 text-[10px]">Active</Badge>
                  ) : (
                    <Badge className="bg-red-500 text-[10px]">Hidden</Badge>
                  )}
                  {poster.is_featured === 1 && (
                    <Badge className="bg-yellow-500 text-[10px] gap-0.5"><Star className="w-2.5 h-2.5" />Featured</Badge>
                  )}
                </div>
                <Badge className="absolute top-2 left-2 bg-purple-600/80 backdrop-blur text-[10px]">#{idx + 1}</Badge>
              </div>
              <CardContent className="p-3 space-y-2">
                {/* Credits preview */}
                {(poster.singer || poster.composer) && (
                  <div className="text-[11px] text-gray-400 space-y-0.5">
                    {poster.singer && <p>🎤 {poster.singer}</p>}
                    {poster.composer && <p>🎵 {poster.composer}</p>}
                  </div>
                )}
                
                {/* Streaming Stats Summary */}
                {((poster.spotify_streams || 0) + (poster.youtube_streams || 0) + (poster.apple_streams || 0) + 
                  (poster.jiosaavn_streams || 0) + (poster.gaana_streams || 0) + (poster.amazon_streams || 0) + 
                  (poster.wynk_streams || 0) > 0) && (
                  <div className="bg-gradient-to-r from-green-500/10 to-emerald-500/10 rounded-lg p-2 border border-green-500/20">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-gray-400 flex items-center gap-1">
                        <Activity className="w-3 h-3 text-green-400" /> Streams
                      </span>
                      <span className="text-green-400 font-bold">
                        {((poster.spotify_streams || 0) + (poster.youtube_streams || 0) + (poster.apple_streams || 0) + 
                          (poster.jiosaavn_streams || 0) + (poster.gaana_streams || 0) + (poster.amazon_streams || 0) + 
                          (poster.wynk_streams || 0)).toLocaleString()}
                      </span>
                    </div>
                  </div>
                )}
                
                {/* Stylish Platform Links with Real Logos */}
                <div className="space-y-1.5">
                  <p className="text-[9px] text-gray-500 uppercase tracking-wider">Platforms</p>
                  <div className="flex flex-wrap gap-1">
                    {poster.spotify_link && (
                      <a href={poster.spotify_link} target="_blank" rel="noopener noreferrer" 
                        className="inline-flex items-center gap-1 bg-gradient-to-r from-green-600 to-green-700 text-white text-[9px] px-2 py-1 rounded-full hover:scale-105 transition-transform">
                        <span className="font-bold">Spotify</span>
                        {poster.spotify_streams && <span className="text-green-200">{(poster.spotify_streams / 1000).toFixed(1)}K</span>}
                      </a>
                    )}
                    {poster.youtube_link && (
                      <a href={poster.youtube_link} target="_blank" rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 bg-gradient-to-r from-red-600 to-red-700 text-white text-[9px] px-2 py-1 rounded-full hover:scale-105 transition-transform">
                        <span className="font-bold">YouTube</span>
                        {poster.youtube_streams && <span className="text-red-200">{(poster.youtube_streams / 1000).toFixed(1)}K</span>}
                      </a>
                    )}
                    {poster.apple_music_link && (
                      <a href={poster.apple_music_link} target="_blank" rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 bg-gradient-to-r from-pink-600 to-pink-700 text-white text-[9px] px-2 py-1 rounded-full hover:scale-105 transition-transform">
                        <span className="font-bold">Apple</span>
                        {poster.apple_streams && <span className="text-pink-200">{(poster.apple_streams / 1000).toFixed(1)}K</span>}
                      </a>
                    )}
                    {poster.jiosaavn_link && (
                      <a href={poster.jiosaavn_link} target="_blank" rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 bg-gradient-to-r from-teal-600 to-teal-700 text-white text-[9px] px-2 py-1 rounded-full hover:scale-105 transition-transform">
                        <span className="font-bold">JioSaavn</span>
                        {poster.jiosaavn_streams && <span className="text-teal-200">{(poster.jiosaavn_streams / 1000).toFixed(1)}K</span>}
                      </a>
                    )}
                    {poster.gaana_link && (
                      <a href={poster.gaana_link} target="_blank" rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 bg-gradient-to-r from-orange-600 to-orange-700 text-white text-[9px] px-2 py-1 rounded-full hover:scale-105 transition-transform">
                        <span className="font-bold">Gaana</span>
                        {poster.gaana_streams && <span className="text-orange-200">{(poster.gaana_streams / 1000).toFixed(1)}K</span>}
                      </a>
                    )}
                    {poster.amazon_link && (
                      <a href={poster.amazon_link} target="_blank" rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 bg-gradient-to-r from-blue-600 to-blue-700 text-white text-[9px] px-2 py-1 rounded-full hover:scale-105 transition-transform">
                        <span className="font-bold">Amazon</span>
                        {poster.amazon_streams && <span className="text-blue-200">{(poster.amazon_streams / 1000).toFixed(1)}K</span>}
                      </a>
                    )}
                    {poster.wynk_link && (
                      <a href={poster.wynk_link} target="_blank" rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white text-[9px] px-2 py-1 rounded-full hover:scale-105 transition-transform">
                        <span className="font-bold">Wynk</span>
                        {poster.wynk_streams && <span className="text-indigo-200">{(poster.wynk_streams / 1000).toFixed(1)}K</span>}
                      </a>
                    )}
                  </div>
                </div>
                
                {/* Action buttons */}
                <div className="flex gap-1.5 flex-wrap pt-1">
                  <Button size="sm" variant="outline" className="border-white/20 text-white text-xs flex-1" onClick={() => openEdit(poster)}>
                    <Edit2 className="w-3 h-3 mr-1" /> Edit
                  </Button>
                  <Button size="sm" variant="outline" className="border-white/20 text-xs" onClick={() => toggleActive(poster)}>
                    {poster.is_active ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                  </Button>
                  <Button size="sm" variant="outline" className={`border-white/20 text-xs ${poster.is_featured ? 'bg-yellow-500/20 text-yellow-400' : ''}`} onClick={() => toggleFeatured(poster)}>
                    <Star className="w-3 h-3" />
                  </Button>
                  <Button size="sm" variant="outline" className="border-white/20 text-xs" onClick={() => moveOrder(poster, 'up')} disabled={idx === 0}>
                    <ArrowUp className="w-3 h-3" />
                  </Button>
                  <Button size="sm" variant="outline" className="border-white/20 text-xs" onClick={() => moveOrder(poster, 'down')} disabled={idx === posters.length - 1}>
                    <ArrowDown className="w-3 h-3" />
                  </Button>
                  <Button size="sm" variant="outline" className="border-orange-500/30 text-orange-400 text-xs hover:bg-orange-500/10" onClick={() => openResetDialog(poster)} title="Reset streaming stats">
                    <RotateCcw className="w-3 h-3" />
                  </Button>
                  <Button size="sm" variant="outline" className="border-red-500/30 text-red-400 text-xs hover:bg-red-500/10" onClick={() => openDeleteDialog(poster)} title="Delete poster">
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Add Dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="bg-slate-900 border-white/10 max-w-lg max-h-[95vh]">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                <Plus className="w-4 h-4 text-white" />
              </div>
              Add New Poster
            </DialogTitle>
          </DialogHeader>
          <PosterForm onSubmit={handleAdd} submitLabel="Add Poster" />
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="bg-slate-900 border-white/10 max-w-lg max-h-[95vh]">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
                <Edit2 className="w-4 h-4 text-white" />
              </div>
              Edit Poster
            </DialogTitle>
          </DialogHeader>
          <PosterForm onSubmit={handleEdit} submitLabel="Update Poster" />
        </DialogContent>
      </Dialog>

      {/* Auto-Fill from Track Dialog */}
      <Dialog open={showAutoFillDialog} onOpenChange={setShowAutoFillDialog}>
        <DialogContent className="bg-slate-900 border-white/10 max-w-lg max-h-[85vh]">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-yellow-500 to-orange-500 flex items-center justify-center">
                <Zap className="w-4 h-4 text-white" />
              </div>
              Select Song to Auto-Fill
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <Input value={searchTrack} onChange={e => setSearchTrack(e.target.value)}
                className="bg-white/10 border-white/20 text-white pl-10" placeholder="Search songs by title or artist..." />
            </div>
            <div className="max-h-[50vh] overflow-y-auto space-y-2 pr-1">
              {filteredTracks.length === 0 ? (
                <p className="text-gray-400 text-center py-8 text-sm">No live tracks found</p>
              ) : (
                filteredTracks.map(track => (
                  <Card key={track._row_id} className="bg-white/5 border-white/10 hover:bg-purple-500/10 hover:border-purple-500/30 cursor-pointer transition-all"
                    onClick={() => autoFillFromTrack(track)}>
                    <CardContent className="p-3 flex items-center gap-3">
                      {track.cover_art ? (
                        <img src={track.cover_art + '?w=80'} alt="" className="w-12 h-12 rounded-lg object-cover flex-shrink-0" style={{ width: '48px' }} />
                      ) : (
                        <div className="w-12 h-12 rounded-lg bg-purple-500/20 flex items-center justify-center flex-shrink-0">
                          <Music className="w-6 h-6 text-purple-400" />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-white font-medium text-sm truncate">{track.title}</p>
                        <p className="text-gray-400 text-xs truncate">{track.singer || 'Unknown Artist'}</p>
                        <div className="flex gap-1 mt-1">
                          {track.genre && <Badge className="bg-purple-500/20 text-purple-300 border-0 text-[9px] py-0">{track.genre}</Badge>}
                          {track.language && <Badge className="bg-blue-500/20 text-blue-300 border-0 text-[9px] py-0">{track.language}</Badge>}
                        </div>
                      </div>
                      <Zap className="w-4 h-4 text-yellow-400 flex-shrink-0" />
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent className="bg-slate-900 border-white/10 max-w-md">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-red-500 to-red-600 flex items-center justify-center">
                <Trash2 className="w-4 h-4 text-white" />
              </div>
              Delete Poster
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-white font-medium">Are you sure you want to delete this poster?</p>
                  <p className="text-gray-400 text-sm mt-1">This action cannot be undone.</p>
                  {selectedPoster && (
                    <p className="text-purple-300 text-sm mt-2 font-medium">
                      "{selectedPoster.title}"
                    </p>
                  )}
                </div>
              </div>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1 border-white/20 text-white" onClick={() => setShowDeleteDialog(false)}>
                Cancel
              </Button>
              <Button className="flex-1 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white font-bold" onClick={handleDelete}>
                <Trash2 className="w-4 h-4 mr-2" /> Delete
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Reset Streaming Confirmation Dialog */}
      <Dialog open={showResetDialog} onOpenChange={setShowResetDialog}>
        <DialogContent className="bg-slate-900 border-white/10 max-w-md">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center">
                <RotateCcw className="w-4 h-4 text-white" />
              </div>
              Reset Streaming Stats
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="bg-orange-500/10 border border-orange-500/30 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <RotateCcw className="w-5 h-5 text-orange-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-white font-medium">Reset all streaming numbers to 0?</p>
                  <p className="text-gray-400 text-sm mt-1">This will reset all platform streaming stats for this poster.</p>
                  {selectedPoster && (
                    <>
                      <p className="text-purple-300 text-sm mt-2 font-medium">
                        "{selectedPoster.title}"
                      </p>
                      <div className="mt-2 text-xs text-gray-400 space-y-0.5">
                        <p>Current stats:</p>
                        <div className="grid grid-cols-2 gap-2 mt-1">
                          <span>🟢 Spotify: {(selectedPoster.spotify_streams || 0).toLocaleString()}</span>
                          <span>🔴 YouTube: {(selectedPoster.youtube_streams || 0).toLocaleString()}</span>
                          <span>🩷 Apple: {(selectedPoster.apple_streams || 0).toLocaleString()}</span>
                          <span>🟣 JioSaavn: {(selectedPoster.jiosaavn_streams || 0).toLocaleString()}</span>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1 border-white/20 text-white" onClick={() => setShowResetDialog(false)}>
                Cancel
              </Button>
              <Button className="flex-1 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-bold" onClick={handleResetStreaming}>
                <RotateCcw className="w-4 h-4 mr-2" /> Reset
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminAlbumPosters;
