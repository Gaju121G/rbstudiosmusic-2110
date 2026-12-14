// @ts-nocheck
import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import db from '@/lib/shared/kliv-database.js';
import auth from '@/lib/shared/kliv-auth.js';
import {
  Share2, Instagram, Youtube, Facebook, Twitter, Music2, Loader2, Save, Link2, Copy, Check, ExternalLink, Sparkles,
} from 'lucide-react';

const PLATFORMS = [
  { key: 'instagram', label: 'Instagram', icon: Instagram, color: 'from-pink-500 to-purple-600', placeholder: 'https://instagram.com/yourhandle' },
  { key: 'youtube', label: 'YouTube', icon: Youtube, color: 'from-red-500 to-red-700', placeholder: 'https://youtube.com/@yourchannel' },
  { key: 'facebook', label: 'Facebook', icon: Facebook, color: 'from-blue-500 to-blue-700', placeholder: 'https://facebook.com/yourpage' },
  { key: 'twitter', label: 'X (Twitter)', icon: Twitter, color: 'from-slate-500 to-gray-700', placeholder: 'https://x.com/yourhandle' },
  { key: 'spotify', label: 'Spotify Artist', icon: Music2, color: 'from-green-500 to-emerald-600', placeholder: 'https://open.spotify.com/artist/...' },
  { key: 'jiosaavn', label: 'JioSaavn Artist', icon: Music2, color: 'from-emerald-500 to-teal-600', placeholder: 'https://jiosaavn.com/artist/...' },
];

/**
 * SOCIAL MEDIA — apne accounts real me link karo (DB me save hote hain).
 * Kam se kam ek account link karte hi PROFILE LINK activate ho jata hai —
 * wahan sab kuch ek page par: intro + saare social links + live songs.
 */
const SocialMedia = () => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [userId, setUserId] = useState('');
  const [values, setValues] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const user = await auth.getUser();
        if (!user) return;
        const uid = user.userUuid || user.uuid;
        setUserId(uid);
        const rows = await db.query('social_links', { user_id: `eq.${uid}` });
        const map: Record<string, string> = {};
        (rows || []).forEach((r) => { map[r.platform] = r.url; });
        setValues(map);
        setSaved(map);
        // profile na ho (edge case) to minimal profile bana do — public page ke liye
        try {
          const profiles = await db.query('user_profiles', { user_id: `eq.${uid}` });
          if (!profiles || profiles.length === 0) {
            const nm = String(user.firstName || user.email?.split('@')[0] || 'Artist');
            await db.insert('user_profiles', {
              user_id: uid, account_type: 'artist', display_name: nm,
              email: user.email || '', verification_status: 'pending', email_verified: 1,
            });
          }
        } catch { /* non-blocking */ }
      } catch (e) {
        console.error('social links load fail', e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const linkedCount = Object.values(saved).filter((u) => u && u.trim()).length;
  const profileActive = linkedCount > 0;
  const profileUrl = userId ? `${window.location.origin}/artist/${userId}` : '';

  const saveAll = async () => {
    setSaving(true);
    try {
      const rows = await db.query('social_links', { user_id: `eq.${userId}` });
      const existing: Record<string, any> = {};
      (rows || []).forEach((r) => { existing[r.platform] = r; });

      for (const p of PLATFORMS) {
        const val = (values[p.key] || '').trim();
        const ex = existing[p.key];
        if (val && !/^https?:\/\//i.test(val)) {
          toast({ title: `${p.label} ka poora URL daalein`, description: 'https:// se shuru hone wala link chahiye.', variant: 'destructive' });
          setSaving(false);
          return;
        }
        if (val && !ex) {
          await db.insert('social_links', { user_id: userId, platform: p.key, url: val });
        } else if (val && ex && ex.url !== val) {
          await db.update('social_links', { _row_id: `eq.${ex._row_id}` }, { url: val });
        } else if (!val && ex) {
          await db.delete('social_links', { _row_id: `eq.${ex._row_id}` });
        }
      }
      setSaved({ ...values });
      toast({
        title: '✅ Social accounts save ho gaye!',
        description: linkedCount === 0 && Object.values(values).some((v) => v && v.trim())
          ? 'Profile Link ab ACTIVATE ho gaya — neeche dekho 🎉'
          : 'Sab links update ho gaye.',
      });
    } catch (e) {
      toast({ title: 'Save fail', description: String((e as Error)?.message || e), variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  const copyProfile = async () => {
    try {
      await navigator.clipboard.writeText(profileUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast({ title: '📋 Profile link copy ho gaya!', description: 'Bio me, WhatsApp par, kahin bhi paste karein.' });
    } catch {
      toast({ title: 'Copy fail', description: 'Link manually copy karein.', variant: 'destructive' });
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="rounded-2xl bg-gradient-to-r from-pink-900/40 via-purple-900/40 to-indigo-900/40 border border-pink-500/20 p-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-pink-500/20 flex items-center justify-center">
              <Share2 className="w-6 h-6 text-pink-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">Social Media</h1>
              <p className="text-gray-400">Accounts link karo — Profile Link khud activate ho jayega</p>
            </div>
            <Badge className="ml-auto bg-gradient-to-r from-pink-500 to-purple-500 text-white border-0">
              {linkedCount} Linked
            </Badge>
          </div>
        </div>

        {/* PROFILE LINK status card */}
        <div className={`rounded-2xl border p-5 ${profileActive ? 'bg-gradient-to-r from-emerald-900/40 to-green-900/30 border-green-500/30' : 'bg-gray-900/50 border-white/10'}`} data-testid="profile-link-card">
          {profileActive ? (
            <div className="flex flex-col md:flex-row md:items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-green-500/20 border border-green-500/40 flex items-center justify-center shrink-0">
                <Check className="w-5 h-5 text-green-400" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-base font-bold text-white">Profile Link Activated! 🎉</h2>
                  <Badge className="bg-green-500/20 text-green-300 border-green-500/40 text-[10px] animate-pulse">LIVE</Badge>
                </div>
                <p className="text-xs text-gray-400 mt-1">Aapka public page ready hai — bio me lagao, fans ko bhejo.</p>
                <div className="mt-2.5 flex items-center gap-2 bg-black/40 border border-white/10 rounded-xl px-3 py-2" data-testid="profile-link-url">
                  <Link2 className="w-4 h-4 text-green-400 shrink-0" />
                  <span className="text-xs text-gray-200 font-mono truncate flex-1">{profileUrl}</span>
                  <Button size="sm" variant="ghost" onClick={copyProfile} className="h-7 px-2 text-xs" data-testid="profile-link-copy">
                    {copied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </Button>
                </div>
              </div>
              <a href={profileUrl} target="_blank" rel="noopener noreferrer" data-testid="profile-link-open">
                <Button className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 whitespace-nowrap">
                  <ExternalLink className="w-4 h-4 mr-2" /> Page Kholo
                </Button>
              </a>
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5 text-gray-400" />
              </div>
              <div>
                <h2 className="text-base font-bold text-white">Profile Link — abhi inactive</h2>
                <p className="text-xs text-gray-400 mt-1">
                  Neeche se <strong>kam se kam ek</strong> account link + save karo — profile link turant activate ho jayega.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Platform inputs */}
        <div className="rounded-2xl bg-gray-900/50 border border-white/10 p-6">
          {loading ? (
            <div className="flex justify-center py-10"><Loader2 className="w-6 h-6 text-pink-400 animate-spin" /></div>
          ) : (
            <>
              <div className="grid sm:grid-cols-2 gap-4">
                {PLATFORMS.map((p) => {
                  const Icon = p.icon;
                  const val = values[p.key] || '';
                  const isSaved = !!saved[p.key];
                  return (
                    <div key={p.key} className="rounded-xl border border-white/10 bg-white/5 p-4" data-testid={`social-${p.key}`}>
                      <div className="flex items-center gap-2.5 mb-2.5">
                        <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${p.color} flex items-center justify-center`}>
                          <Icon className="w-4 h-4 text-white" />
                        </div>
                        <Label className="text-sm text-white font-medium">{p.label}</Label>
                        {isSaved && (
                          <Badge className="ml-auto bg-green-500/15 text-green-300 border-green-500/40 text-[10px]">LINKED</Badge>
                        )}
                      </div>
                      <Input
                        value={val}
                        onChange={(e) => setValues((v) => ({ ...v, [p.key]: e.target.value }))}
                        placeholder={p.placeholder}
                        className="bg-black/30 border-white/10 text-white text-xs"
                        data-testid={`social-${p.key}-input`}
                      />
                    </div>
                  );
                })}
              </div>
              <Button onClick={saveAll} disabled={saving} data-testid="social-save-btn"
                className="mt-5 w-full bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-700 hover:to-purple-700">
                {saving ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Save ho raha hai...</> : <><Save className="w-4 h-4 mr-2" /> Links Save Karo</>}
              </Button>
            </>
          )}
        </div>

        {/* tips */}
        <div className="rounded-2xl bg-gradient-to-br from-purple-900/30 to-pink-900/30 border border-purple-500/20 p-5">
          <h3 className="text-sm font-bold text-white mb-3">💡 Tips — links ka best use</h3>
          <div className="grid sm:grid-cols-3 gap-3 text-xs text-gray-300">
            <div className="p-3 rounded-lg bg-white/5">📱 Profile link ko Instagram/TikTok bio me lagao — ek click me fans sab jagah pahunchenge</div>
            <div className="p-3 rounded-lg bg-white/5">🎵 Spotify + JioSaavn artist profile link karo — verified artist badge ke liye zaroori</div>
            <div className="p-3 rounded-lg bg-white/5">📢 Har release par social par post karo — Marketing Hub se tips lo</div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default SocialMedia;
