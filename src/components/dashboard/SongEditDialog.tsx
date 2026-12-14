import { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import db from '@/lib/shared/kliv-database.js';
import { content } from '@/lib/shared/kliv-content.js';
import functions from '@/lib/shared/kliv-functions.js';
import { toast } from 'sonner';
import { Music, Save, Upload } from 'lucide-react';

// SONG FULL EDIT DIALOG — kisi bhi song ka poora detail edit:
// saare metadata fields + nayi cover art. Rejected song par ye resubmit ban
// jaata hai (status wapas pending + admin ko khabar), baaki songs par details
// save hote hain aur admin ko "edited" khabar jaati hai.
export interface SongEditTrack {
  _row_id: number;
  title?: string; singer?: string; featuring_artists?: string; composer?: string;
  arranger?: string; lyricist?: string; producer?: string; album_name?: string;
  genre?: string; language?: string; mood?: string; release_date?: string;
  label?: string; song_link?: string; callertune_start_time?: string;
  cover_art?: string; status?: string; rejection_reason?: string;
  [k: string]: unknown;
}

interface SongEditDialogProps {
  track: SongEditTrack | null;
  open: boolean;
  onClose: () => void;
  onSaved?: (rowId: number, patch: Record<string, unknown>) => void;
  /** purane testids bachaane ke liye — LabelDashboard 'label-' prefix use karta hai */
  testPrefix?: string;
}

const EMPTY = {
  title: '', singer: '', featuring_artists: '', composer: '', arranger: '', lyricist: '', producer: '',
  album_name: '', genre: '', language: '', mood: '', release_date: '', label: '', song_link: '', callertune_start_time: '',
};

export default function SongEditDialog({ track, open, onClose, onSaved, testPrefix = '' }: SongEditDialogProps) {
  const [form, setForm] = useState({ ...EMPTY });
  const [saving, setSaving] = useState(false);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState('');

  useEffect(() => {
    if (!track) return;
    setForm({
      title: String(track.title || ''),
      singer: String(track.singer || ''),
      featuring_artists: String(track.featuring_artists || ''),
      composer: String(track.composer || ''),
      arranger: String(track.arranger || ''),
      lyricist: String(track.lyricist || ''),
      producer: String(track.producer || ''),
      album_name: String(track.album_name || ''),
      genre: String(track.genre || ''),
      language: String(track.language || ''),
      mood: String(track.mood || ''),
      release_date: String(track.release_date || '').slice(0, 10),
      label: String(track.label || ''),
      song_link: String(track.song_link || ''),
      callertune_start_time: String(track.callertune_start_time || ''),
    });
    setCoverFile(null);
    setCoverPreview('');
  }, [track]);

  if (!track) return null;
  const isRejected = String(track.status || '') === 'rejected';
  const set = (k: keyof typeof EMPTY, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const pickCover = (f: File | null) => {
    setCoverFile(f);
    if (f) setCoverPreview(URL.createObjectURL(f));
    else setCoverPreview('');
  };

  const save = async () => {
    if (!form.title.trim() || !form.singer.trim()) {
      toast.error('Title aur Singer/Artist zaroori hai');
      return;
    }
    setSaving(true);
    try {
      const patch: Record<string, string | null> = {
        title: form.title.trim(),
        singer: form.singer.trim(),
        featuring_artists: form.featuring_artists.trim(),
        composer: form.composer.trim(),
        arranger: form.arranger.trim(),
        lyricist: form.lyricist.trim(),
        producer: form.producer.trim(),
        album_name: form.album_name.trim(),
        genre: form.genre.trim(),
        language: form.language.trim(),
        mood: form.mood.trim(),
        release_date: form.release_date.trim(),
        label: form.label.trim(),
        song_link: form.song_link.trim(),
        callertune_start_time: form.callertune_start_time.trim(),
      };
      if (coverFile) {
        try {
          const up = await content.uploadFile(coverFile, '/content/covers/');
          if (up?.path) patch.cover_art = up.path;
        } catch {
          toast.error('Cover art upload fail hua — baaki details save ho rahi hain');
        }
      }
      if (isRejected) {
        patch.status = 'pending';
        patch.rejection_reason = '';
      }
      await db.update('tracks', { _row_id: `eq.${track._row_id}` }, patch);
      // Admin ko khabar — resubmit ya details edit
      try {
        await functions.post('notify-admin-upload', {
          trackTitle: patch.title,
          artistName: patch.singer,
          genre: patch.genre,
          language: patch.language,
          trackId: track._row_id,
          resubmitted: isRejected,
          edited: !isRejected,
        });
      } catch { /* best-effort */ }
      toast.success(isRejected
        ? 'Song fix karke dobara bhej diya gaya — review me hai ✅'
        : 'Song details save ho gayi ✅');
      onSaved?.(track._row_id, patch);
      onClose();
    } catch {
      toast.error('Save nahi hua — thodi der baad try karein');
    } finally {
      setSaving(false);
    }
  };

  const fld = (key: keyof typeof EMPTY, label: string, opts?: { type?: string; required?: boolean; tid?: string; placeholder?: string }) => (
    <div>
      <label className="text-xs text-gray-300 mb-1 block">{label}{opts?.required ? ' *' : ''}</label>
      <Input
        type={opts?.type || 'text'}
        value={form[key]}
        placeholder={opts?.placeholder}
        onChange={(e) => set(key, e.target.value)}
        data-testid={opts?.tid || `${testPrefix}edit-${key}`}
        className="bg-white/5 border-white/15 text-white"
      />
    </div>
  );

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="bg-[#150b2e] border-purple-500/30 max-w-2xl max-h-[85vh] overflow-y-auto" data-testid={`${testPrefix}resubmit-dialog`}>
        <DialogHeader>
          <DialogTitle className="text-white flex items-center gap-2">
            ✏️ {isRejected ? 'Edit & Resubmit' : 'Edit Song Details'}
          </DialogTitle>
          <DialogDescription className="text-xs">
            {isRejected ? (
              <span className="text-red-300">
                Rejection reason: <b>{track.rejection_reason || 'Admin ne reason nahi diya'}</b> — details thik karke resubmit karein.
              </span>
            ) : (
              <span className="text-purple-300">Song ka poora detail yahan edit karein — cover art bhi badal sakte hain.</span>
            )}
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-2">
          {/* Cover art */}
          <div className="flex items-center gap-4 rounded-xl bg-white/5 border border-white/10 p-3">
            <div className="w-16 h-16 rounded-lg overflow-hidden bg-purple-500/20 flex items-center justify-center shrink-0">
              {coverPreview || track.cover_art ? (
                <img src={coverPreview || track.cover_art} alt="cover" className="w-full h-full object-cover" />
              ) : (
                <Music className="w-6 h-6 text-purple-300" />
              )}
            </div>
            <div className="flex-1">
              <p className="text-xs text-gray-300 mb-1">Cover Art (optional — nayi photo lagayein)</p>
              <div className="flex items-center gap-2">
                <label className="inline-flex items-center gap-1.5 text-xs font-bold text-purple-200 bg-purple-500/20 border border-purple-400/30 rounded-lg px-3 py-2 cursor-pointer hover:bg-purple-500/30">
                  <Upload className="w-3.5 h-3.5" /> Photo choose karein
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => pickCover(e.target.files?.[0] || null)}
                    data-testid={`${testPrefix}edit-cover-input`}
                  />
                </label>
                {coverFile && <span className="text-[11px] text-emerald-300 truncate max-w-[180px]">{coverFile.name}</span>}
              </div>
            </div>
          </div>

          {/* Song info */}
          <div>
            <p className="text-[11px] font-bold text-amber-300 mb-2 tracking-wide">📝 SONG INFO</p>
            <div className="grid gap-3">
              {fld('title', 'Song Title', { required: true, tid: `${testPrefix}edit-title` })}
              {fld('singer', 'Singer / Artists', { required: true, tid: `${testPrefix}edit-singer` })}
              {fld('featuring_artists', 'Featuring Artists', { placeholder: 'jaise: Shreya Ghoshal, Armaan Malik' })}
              {fld('album_name', 'Album Name')}
            </div>
          </div>

          {/* Music credits */}
          <div>
            <p className="text-[11px] font-bold text-amber-300 mb-2 tracking-wide">🎼 MUSIC CREDITS</p>
            <div className="grid sm:grid-cols-2 gap-3">
              {fld('composer', 'Composer')}
              {fld('lyricist', 'Lyricist')}
              {fld('arranger', 'Arranger')}
              {fld('producer', 'Producer')}
            </div>
          </div>

          {/* Release details */}
          <div>
            <p className="text-[11px] font-bold text-amber-300 mb-2 tracking-wide">🌍 RELEASE DETAILS</p>
            <div className="grid sm:grid-cols-2 gap-3">
              {fld('genre', 'Genre')}
              {fld('language', 'Language')}
              {fld('mood', 'Mood')}
              {fld('release_date', 'Release Date', { type: 'date' })}
              {fld('label', 'Label')}
            </div>
          </div>

          {/* Extras */}
          <div>
            <p className="text-[11px] font-bold text-amber-300 mb-2 tracking-wide">🔗 EXTRA DETAILS</p>
            <div className="grid sm:grid-cols-2 gap-3">
              {fld('song_link', 'YouTube / Streaming Link', { placeholder: 'https://youtube.com/...' })}
              {fld('callertune_start_time', 'Caller Tune Start (mm:ss)', { placeholder: '00:45' })}
            </div>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onClose} className="border-white/20 text-gray-300">Cancel</Button>
          <Button onClick={save} disabled={saving} data-testid={`${testPrefix}resubmit-submit`} className="bg-gradient-to-r from-orange-500 to-pink-500 hover:from-orange-600 hover:to-pink-600 text-white font-bold">
            <Save className="w-4 h-4 mr-1" />
            {saving ? 'Save ho raha hai…' : isRejected ? '🚀 Resubmit for Review' : '💾 Save Details'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
