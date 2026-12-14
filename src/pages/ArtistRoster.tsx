import { thumb } from '@/lib/imagekit';
// @ts-nocheck
import React, { useState, useEffect } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog';
import {
  Users2, UserPlus, Music2, Search, TrendingUp, Play, BarChart3, Clock,
  Pencil, Trash2, BadgeCheck, Globe, Loader2, RefreshCw, Sparkles,
} from 'lucide-react';
import { toast } from 'sonner';
import db from '@/lib/shared/kliv-database.js';
import auth from '@/lib/shared/kliv-auth.js';
import { deriveArtistsFromTracks, missingRosterArtists } from '@/lib/roster';

// ARTIST ROSTER — REAL DATA (v5): pehle yahan mock list thi; ab poora data
// `artists` table se aata hai (label ke apne artists — _created_by se scoped),
// har artist ke real tracks/streams bhi `tracks` table se count hote hain.
// Add / Edit / Delete sab real DB writes hain.

interface RosterArtist {
  _row_id: number;
  _created_at?: number;
  artist_name?: string;
  bio?: string;
  profile_image?: string;
  genre?: string;
  country?: string;
  spotify_url?: string;
  instagram_url?: string;
  is_verified?: number;
  source?: string;
  // computed (real tracks se)
  trackCount?: number;
  totalStreams?: number;
  liveCount?: number;
}

const emptyForm = { artist_name: '', genre: '', country: '', bio: '', spotify_url: '', instagram_url: '' };

const ArtistRoster = () => {
  const [artists, setArtists] = useState<RosterArtist[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState({ ...emptyForm });
  const [saving, setSaving] = useState(false);

  const load = async (sync = false) => {
    setLoading(true);
    try {
      const user = await auth.getUser();
      if (!user) return;
      const myUuid = user.userUuid || user.uuid;
      // label ke apne artists (RLS + _created_by scope)
      const list = (await db.query('artists', { order: '_created_at.desc' })) as any[];
      let mine = (list || []).filter((a) => a._created_by === myUuid);
      // "Big Tiger Ug" dashboard pages se hidden — artist public page par hi dikhega
      mine = mine.filter((a) => String(a.artist_name || '').trim().toLowerCase() !== 'big tiger ug');
      // har artist ke REAL tracks — singer/primary_artist match se count/streams
      const tracks = (await db.query('tracks', { order: '_created_at.desc', limit: 500 }).catch(() => [])) as any[];

      // AUTO-ADD: songs ke singer/featuring naam jo roster me nahi — khud add
      let added = 0;
      try {
        const missing = missingRosterArtists(deriveArtistsFromTracks(tracks), mine);
        const wantAuto = sync || !sessionStorage.getItem('rbs_roster_autosync');
        if (missing.length && wantAuto) {
          for (const m of missing.slice(0, 80)) {
            await db.insert('artists', { artist_name: m.name, genre: m.genre, source: 'auto' });
            added++;
          }
          sessionStorage.setItem('rbs_roster_autosync', '1');
          const list2 = (await db.query('artists', { order: '_created_at.desc' })) as any[];
          mine = (list2 || []).filter((a) => a._created_by === myUuid).filter((a) => String(a.artist_name || '').trim().toLowerCase() !== 'big tiger ug');
        }
      } catch { /* auto-add best effort — roster kabhi nahi rukega */ }

      const withStats = mine.map((a) => {
        const singer = String(a.artist_name || '');
        const own = (tracks || []).filter(
          (t) => String(t.singer || '').toLowerCase() === singer.toLowerCase() || String(t.primary_artist || '').toLowerCase() === singer.toLowerCase()
        );
        return {
          ...a,
          trackCount: own.length,
          liveCount: own.filter((t) => t.status === 'live' || t.status === 'approved').length,
          totalStreams: own.reduce((s, t) => s + Number(t.streams || 0), 0),
        };
      });
      setArtists(withStats);
      if (sync) {
        if (added > 0) toast.success(`${added} naye artists songs ke singer naam se auto-add ho gaye ✓`);
        else toast.info('Sab singers pehle se roster me hain ✓');
      }
    } catch (e) {
      toast.error('Roster load nahi hua — dobara try karein');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const openAdd = () => {
    setEditingId(null);
    setForm({ ...emptyForm });
    setDialogOpen(true);
  };

  const openEdit = (a: RosterArtist) => {
    setEditingId(a._row_id);
    setForm({
      artist_name: a.artist_name || '',
      genre: a.genre || '',
      country: a.country || '',
      bio: a.bio || '',
      spotify_url: a.spotify_url || '',
      instagram_url: a.instagram_url || '',
    });
    setDialogOpen(true);
  };

  const save = async () => {
    if (!form.artist_name.trim()) {
      toast.error('Artist ka naam zaroori hai');
      return;
    }
    setSaving(true);
    try {
      if (editingId) {
        await db.update('artists', { _row_id: `eq.${editingId}` }, { ...form });
        toast.success('Artist update ho gaya ✓');
      } else {
        await db.insert('artists', { ...form });
        toast.success('Naya artist roster me add ho gaya ✓');
      }
      setDialogOpen(false);
      load();
    } catch {
      toast.error('Save nahi hua — dobara try karein');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (a: RosterArtist) => {
    if (!confirm(`"${a.artist_name}" ko roster se hataana hai?`)) return;
    try {
      await db.delete('artists', { _row_id: `eq.${a._row_id}` });
      toast.success('Artist roster se hat gaya');
      load();
    } catch {
      toast.error('Delete fail hua');
    }
  };

  const filtered = artists.filter(
    (a) =>
      String(a.artist_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      String(a.genre || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      String(a.country || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalStreams = artists.reduce((s, a) => s + (a.totalStreams || 0), 0);
  const totalTracks = artists.reduce((s, a) => s + (a.trackCount || 0), 0);
  const verifiedCount = artists.filter((a) => a.is_verified === 1).length;

  return (
    <DashboardLayout>
      <div className="space-y-6 pb-10" data-testid="artist-roster">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-white flex items-center gap-3">
              <Users2 className="w-8 h-8 text-purple-400" />
              Artist Roster
              <Badge className="bg-green-500/20 text-green-400 border-0">Real Data</Badge>
            </h1>
            <p className="text-gray-400 mt-1">Aapke label ke artists — live tracks aur streams ke saath</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              onClick={() => load(true)}
              data-testid="roster-autosync-btn"
              variant="outline"
              className="border-cyan-400/40 text-cyan-300 hover:bg-cyan-500/10"
            >
              <RefreshCw className="w-4 h-4 mr-2" /> Auto-Sync Singers
            </Button>
            <Button onClick={openAdd} className="bg-gradient-to-r from-purple-500 to-pink-500 hover:opacity-90" data-testid="roster-add-btn">
              <UserPlus className="w-4 h-4 mr-2" /> Add Artist
            </Button>
          </div>
        </div>

        {/* Real stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="glass-morphism border-white/10">
            <CardContent className="p-5">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500/30 to-pink-500/20 flex items-center justify-center">
                  <Users2 className="w-6 h-6 text-purple-400" />
                </div>
                <div>
                  <p className="text-gray-400 text-sm">Total Artists</p>
                  <p className="text-2xl font-bold text-white" data-testid="roster-total-artists">{artists.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="glass-morphism border-white/10">
            <CardContent className="p-5">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500/30 to-cyan-500/20 flex items-center justify-center">
                  <Play className="w-6 h-6 text-blue-400" />
                </div>
                <div>
                  <p className="text-gray-400 text-sm">Total Tracks</p>
                  <p className="text-2xl font-bold text-white">{totalTracks}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="glass-morphism border-white/10">
            <CardContent className="p-5">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500/30 to-emerald-500/20 flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-green-400" />
                </div>
                <div>
                  <p className="text-gray-400 text-sm">Total Streams</p>
                  <p className="text-2xl font-bold text-white">{totalStreams.toLocaleString()}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="glass-morphism border-white/10">
            <CardContent className="p-5">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-yellow-500/30 to-orange-500/20 flex items-center justify-center">
                  <BadgeCheck className="w-6 h-6 text-yellow-400" />
                </div>
                <div>
                  <p className="text-gray-400 text-sm">Verified</p>
                  <p className="text-2xl font-bold text-white">{verifiedCount}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
          <Input
            placeholder="Artist, genre ya country se search karein…"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="bg-white/5 border-white/10 pl-10 text-white placeholder:text-gray-500"
          />
        </div>

        {/* Roster grid */}
        {loading ? (
          <Card className="glass-morphism border-white/10">
            <CardContent className="p-12 text-center">
              <Loader2 className="w-8 h-8 text-purple-400 animate-spin mx-auto mb-3" />
              <p className="text-gray-400">Roster load ho raha hai…</p>
            </CardContent>
          </Card>
        ) : filtered.length === 0 ? (
          <Card className="glass-morphism border-white/10">
            <CardContent className="p-12 text-center">
              <Users2 className="w-16 h-16 text-gray-500 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">Abhi koi artist nahi</h3>
              <p className="text-gray-400 mb-4">Pehla artist add karke apna roster banaiye</p>
              <Button onClick={openAdd} className="bg-gradient-to-r from-purple-500 to-pink-500 hover:opacity-90">
                <UserPlus className="w-4 h-4 mr-2" /> Add First Artist
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filtered.map((a, i) => (
              <Card key={a._row_id} className="glass-morphism border-white/10 hover:border-purple-500/30 transition-all hover:scale-[1.02] group" data-testid={`roster-artist-${i}`}>
                <CardContent className="p-4">
                  <div className="relative mb-4">
                    <div className="aspect-square rounded-xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center overflow-hidden">
                      {a.profile_image ? (
                        <img src={thumb(a.profile_image, 200)} alt={a.artist_name} className="w-full h-full object-cover" />
                      ) : (
                        <Music2 className="w-16 h-16 text-white/50" />
                      )}
                    </div>
                    {a.is_verified === 1 && (
                      <BadgeCheck className="absolute top-2 right-2 w-6 h-6 text-sky-400 bg-black/50 rounded-full p-0.5" />
                    )}
                    <div className="absolute bottom-2 left-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1 justify-end">
                      <Button size="icon" className="h-8 w-8 bg-white/90 text-purple-600" onClick={() => openEdit(a)} aria-label={`Edit ${a.artist_name}`}>
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button size="icon" className="h-8 w-8 bg-white/90 text-red-600" onClick={() => remove(a)} aria-label={`Delete ${a.artist_name}`}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                  <h3 className="text-white font-semibold truncate flex items-center gap-1.5">
                    {a.artist_name}
                    {a.source === 'auto' && (
                      <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-cyan-500/15 border border-cyan-400/30 text-[9px] font-bold text-cyan-300" title="Song ke singer naam se automatic add hua">
                        <Sparkles className="w-2.5 h-2.5" /> AUTO
                      </span>
                    )}
                  </h3>
                  <p className="text-gray-400 text-sm">{a.genre || 'No genre'} {a.country ? `· ${a.country}` : ''}</p>
                  <div className="grid grid-cols-2 gap-2 mt-4">
                    <div className="text-center p-2 rounded-lg bg-white/5">
                      <p className="text-sm text-gray-400">Tracks</p>
                      <p className="text-lg font-bold text-white">{a.trackCount || 0}</p>
                    </div>
                    <div className="text-center p-2 rounded-lg bg-white/5">
                      <p className="text-sm text-gray-400">Live</p>
                      <p className="text-lg font-bold text-white">{a.liveCount || 0}</p>
                    </div>
                  </div>
                  <p className="text-xs text-gray-500 mt-2 text-center">
                    🎧 {(a.totalStreams || 0).toLocaleString()} streams
                  </p>
                  {(a.spotify_url || a.instagram_url) && (
                    <div className="flex gap-2 mt-2 justify-center">
                      {a.spotify_url && (
                        <a href={a.spotify_url} target="_blank" rel="noreferrer" className="text-green-400 hover:text-green-300 text-xs flex items-center gap-1">
                          <Globe className="w-3 h-3" /> Spotify
                        </a>
                      )}
                      {a.instagram_url && (
                        <a href={a.instagram_url} target="_blank" rel="noreferrer" className="text-pink-400 hover:text-pink-300 text-xs flex items-center gap-1">
                          <Globe className="w-3 h-3" /> Instagram
                        </a>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Add / Edit dialog */}
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent className="bg-gray-900 border-white/10 max-w-lg">
            <DialogHeader>
              <DialogTitle className="text-white">{editingId ? 'Edit Artist' : 'Add Artist'}</DialogTitle>
            </DialogHeader>
            <div className="space-y-3">
              <Input placeholder="Artist ka naam *" value={form.artist_name} onChange={(e) => setForm({ ...form, artist_name: e.target.value })} />
              <div className="grid grid-cols-2 gap-3">
                <Input placeholder="Genre (e.g. Folk)" value={form.genre} onChange={(e) => setForm({ ...form, genre: e.target.value })} />
                <Input placeholder="Country" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} />
              </div>
              <Input placeholder="Spotify URL (optional)" value={form.spotify_url} onChange={(e) => setForm({ ...form, spotify_url: e.target.value })} />
              <Input placeholder="Instagram URL (optional)" value={form.instagram_url} onChange={(e) => setForm({ ...form, instagram_url: e.target.value })} />
              <Textarea placeholder="Short bio…" value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} rows={3} />
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDialogOpen(false)} className="border-white/20 text-white">Cancel</Button>
              <Button onClick={save} disabled={saving} className="bg-gradient-to-r from-purple-500 to-pink-500">
                {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                {editingId ? 'Save Changes' : 'Add Artist'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
};

export default ArtistRoster;
