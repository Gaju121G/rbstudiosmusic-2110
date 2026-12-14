// @ts-nocheck
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Upload as UploadIcon, Music, Image, Loader, Check, Info, CreditCard, Smartphone, Building, AlertCircle, Plus, Bot, Sparkles } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { content } from '@/lib/shared/kliv-content.js';
import { fingerprintFile } from '@/lib/audioFingerprint';
import { shortName, fmtSize, fmtDur } from '@/lib/uploadFiles';
import { audioToWavBlob, squareCoverBlob } from '@/lib/masterPrep';
import db from '@/lib/shared/kliv-database.js';
import auth from '@/lib/shared/kliv-auth.js';
import functions from '@/lib/shared/kliv-functions.js';
import { readPosterInfo, splitArtistTitle, verifyPoster, verifyTrack, type PosterInfo } from '@/lib/trackVerify';

const genres = [
  'Pop', 'Hip Hop', 'R&B', 'Rock', 'Electronic', 'Jazz', 'Classical', 
  'Country', 'Folk', 'Reggae', 'Latin', 'Indian', 'Devotional', 'Bhojpuri',
  'Punjabi', 'Haryanvi', 'Rajasthani', 'World', 'Instrumental', 'Other'
];

const languages = [
  'Hindi', 'English', 'Punjabi', 'Bhojpuri', 'Haryanvi', 'Rajasthani',
  'Tamil', 'Telugu', 'Kannada', 'Malayalam', 'Bengali', 'Marathi',
  'Gujarati', 'Odia', 'Assamese', 'Urdu', 'Sanskrit', 'Banjara', 'Instrumental', 'Other'
];

const contentCategories = [
  'Music', 'Podcast', 'Audiobook', 'Spoken Word', 'Comedy', 'Religious/Spiritual', 'Other'
];

const moods = [
  'Happy', 'Sad', 'Romantic', 'Party', 'Chill', 'Motivational', 'Devotional',
  'Energetic', 'Peaceful', 'Nostalgic', 'Angry', 'Emotional', 'Other'
];

// AI Music Generation Platforms (Expanded List)
const aiPlatforms = [
  { value: 'suno_ai', label: 'Suno AI', icon: '🎵' },
  { value: 'udio', label: 'Udio', icon: '🎶' },
  { value: 'aiva', label: 'AIVA', icon: '🎼' },
  { value: 'soundraw', label: 'Soundraw', icon: '🔊' },
  { value: 'amper_music', label: 'Amper Music', icon: '🎹' },
  { value: 'beatoven_ai', label: 'Beatoven.ai', icon: '🥁' },
  { value: 'mubert', label: 'Mubert', icon: '🎧' },
  { value: 'boomy', label: 'Boomy', icon: '💥' },
  { value: 'loudly', label: 'Loudly', icon: '📢' },
  { value: 'stable_audio', label: 'Stable Audio', icon: '🌊' },
  { value: 'musicfy', label: 'Musicfy', icon: '🎤' },
  { value: 'soundful', label: 'Soundful', icon: '🎸' },
  { value: 'ecrett_music', label: 'Ecrett Music', icon: '🎻' },
  { value: 'splash_pro', label: 'Splash Pro', icon: '💦' },
  { value: 'riffusion', label: 'Riffusion', icon: '🌀' },
  { value: 'jukebox_openai', label: 'Jukebox (OpenAI)', icon: '📻' },
  { value: 'magenta', label: 'Google Magenta', icon: '🔮' },
  { value: 'melobytes', label: 'Melobytes', icon: '🎵' },
  { value: 'evoke_music', label: 'Evoke Music', icon: '✨' },
  { value: 'wavtool', label: 'WavTool', icon: '📊' },
  { value: 'ai_music_generator', label: 'AI Music Generator', icon: '🤖' },
  { value: 'voicify', label: 'Voicify AI', icon: '🎙️' },
  { value: 'kits_ai', label: 'Kits.AI', icon: '🧰' },
  { value: 'audiogen', label: 'AudioGen', icon: '🔈' },
  { value: 'other', label: 'Other AI Tool', icon: '🤖' },
];

const Upload = () => {
  // Basic Info
  const [title, setTitle] = useState('');
  const [albumName, setAlbumName] = useState('');
  const [genre, setGenre] = useState('');
  const [language, setLanguage] = useState('');
  const [releaseDate, setReleaseDate] = useState('');
  
  // Artists & Credits - Now arrays for multiple entries
  const [singers, setSingers] = useState<string[]>(['']);
  const [spQuery, setSpQuery] = useState('');
  const [spLoading, setSpLoading] = useState(false);
  const [spMsg, setSpMsg] = useState('');
  const [spResults, setSpResults] = useState<{ id: string; name: string; image: string; followers: number; url: string }[]>([]);
  const [spIdx, setSpIdx] = useState(0);
  const [spPicked, setSpPicked] = useState('');
  useEffect(() => {
    const q = spQuery.trim();
    if (q.length < 2 || q === spPicked) { setSpResults([]); return; }
    const t = setTimeout(() => searchSpotify(), 500);
    return () => clearTimeout(t);
  }, [spQuery]);
  const searchSpotify = async (source?: string) => {
    if (spQuery.trim().length < 2) return;
    setSpLoading(true); setSpMsg('');
    try {
      const r: any = await functions.post('spotify-artist-search', { q: spQuery.trim(), source });
      const d = r?.data ?? r;
      setSpResults(d?.artists || []);
      if (d?.error) setSpMsg(d.error);
      else if (!d?.artists?.length) setSpMsg('Koi artist nahi mila');
    } catch { setSpMsg('Search nahi ho paya'); }
    setSpLoading(false);
  };
  const [featuringArtists, setFeaturingArtists] = useState<string[]>(['']);
  const [composers, setComposers] = useState<string[]>(['']);
  const [arrangers, setArrangers] = useState<string[]>(['']);
  const [lyricists, setLyricists] = useState<string[]>(['']);
  const [producers, setProducers] = useState<string[]>(['']);
  const [label, setLabel] = useState('');

  // Helper functions for array management
  const addArrayItem = (array: string[], setter: (val: string[]) => void) => {
    setter([...array, '']);
  };
  const removeArrayItem = (array: string[], index: number, setter: (val: string[]) => void) => {
    if (array.length > 1) {
      setter(array.filter((_, i) => i !== index));
    }
  };
  const updateArrayItem = (array: string[], index: number, value: string, setter: (val: string[]) => void) => {
    const newArray = [...array];
    newArray[index] = value;
    setter(newArray);
  };

  // CREDIT SUGGESTIONS — aapke purane gaano ke naam automatic suggestions me
  // (baar-baar keyboard se type karne ki zaroorat nahi — click karke choose karein)
  const [creditSuggestions, setCreditSuggestions] = useState<string[]>([]);
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const u = await auth.getCurrentUser();
        if (!u?.uuid) return;
        const rows = await db.query('tracks', { _created_by: `eq.${u.uuid}`, limit: 50, order: '_row_id.desc' });
        const names = new Set<string>();
        for (const t of (rows || []) as any[]) {
          for (const field of ['singer', 'composer', 'lyricist', 'arranger', 'producer']) {
            const raw = String(t?.[field] || '');
            for (const part of raw.split(',')) {
              const n = part.trim();
              if (n && n.length > 1 && n.length < 60) names.add(n);
            }
          }
        }
        if (alive && names.size > 0) setCreditSuggestions(Array.from(names).slice(0, 60));
      } catch { /* suggestions best-effort */ }
    })();
    return () => { alive = false; };
  }, []);
  
  useEffect(() => {
    (async () => {
      try {
        const u = await auth.getCurrentUser();
        if (!u?.uuid) return;
        const rows = await db.query('tracks', { _created_by: `eq.${u.uuid}`, limit: 500 });
        setMyTitles(((rows || []) as any[]).map((r) => String(r?.title || '').trim().toLowerCase()).filter(Boolean));
      } catch { /* best-effort */ }
    })();
  }, []);

  // Codes & IDs
  const [hasUpcIsrc, setHasUpcIsrc] = useState(false);
  const [upc, setUpc] = useState('');
  const [isrc, setIsrc] = useState('');
  
  // Content Details
  const [contentCategory, setContentCategory] = useState('');
  const [mood, setMood] = useState('');
  const [youtubeContentIdOption, setYoutubeContentIdOption] = useState('');
  const [songLink, setSongLink] = useState('');
  const [callertuneStartTime, setCallertuneStartTime] = useState('');
  
  // AI Content
  const [aiDeclaration, setAiDeclaration] = useState('');
  const [aiPlatform, setAiPlatform] = useState('');
  const isAiContent = aiDeclaration === 'ai_assisted' || aiDeclaration === 'ai_generated';
  
  // Admin Message
  const [adminMessage, setAdminMessage] = useState('');
  
  // Payment Details
  const [paymentMethod, setPaymentMethod] = useState('');
  const [phonePayNumber, setPhonePayNumber] = useState('');
  const [gpayNumber, setGpayNumber] = useState('');
  const [bankAccountName, setBankAccountName] = useState('');
  const [bankAccountNumber, setBankAccountNumber] = useState('');
  const [bankIfscCode, setBankIfscCode] = useState('');
  const [bankName, setBankName] = useState('');
  
  // Files
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [coverArt, setCoverArt] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [posterInfo, setPosterInfo] = useState<PosterInfo | null>(null);
  const [dupTitle, setDupTitle] = useState(false);
  const [myTitles, setMyTitles] = useState<string[]>([]);
  useEffect(() => { setDupTitle(!!title.trim() && myTitles.includes(title.trim().toLowerCase())); }, [title, myTitles]);
  const [audioDuration, setAudioDuration] = useState('');
  
  // Upload state
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  
  // Consent
  const [consentAgreed, setConsentAgreed] = useState(false);
  
  const navigate = useNavigate();
  const { toast } = useToast();

  const [ocrBusy, setOcrBusy] = useState(false);
  const readPosterText = async (file: File) => {
    setOcrBusy(true);
    try {
      // Browser build CDN se load hota hai (bundled version "dirname is not defined" deta tha)
      const w: any = window;
      if (!w.Tesseract) {
        await new Promise<void>((ok, bad) => {
          const s = document.createElement("script");
          s.src = "https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js";
          s.onload = () => ok();
          s.onerror = () => bad(new Error("Text-reader load nahi hua, internet check karein"));
          document.head.appendChild(s);
        });
      }
      const T: any = w.Tesseract;
      const recognize = T.recognize;
      // Image ko bada + saaf (grayscale, contrast) karke padhte hain
      let src: any = file;
      try {
        const bmp = await createImageBitmap(file);
        const scale = Math.min(3, Math.max(1, 1600 / Math.max(bmp.width, 1)));
        const cv = document.createElement("canvas");
        cv.width = Math.round(bmp.width * scale);
        cv.height = Math.round(bmp.height * scale);
        const cx = cv.getContext("2d");
        if (cx) {
          cx.filter = "grayscale(1) contrast(1.4)";
          cx.drawImage(bmp, 0, 0, cv.width, cv.height);
          const blob: Blob | null = await new Promise((r) => cv.toBlob(r, "image/png"));
          src = blob || cv;
        }
      } catch { /* original file use hoga */ }
      let res: any;
      try { res = await recognize(src, "eng"); }
      catch { res = await recognize(file, "eng"); }
      let rawLines: any[] = res?.data?.lines?.length
        ? res.data.lines
        : (res?.data?.blocks || []).flatMap((b: any) => (b.paragraphs || []).flatMap((p: any) => p.lines || []));
      if (!rawLines.length && res?.data?.text) {
        rawLines = String(res.data.text).split("\n").map((t: string, i: number) => ({ text: t, confidence: 90, bbox: { y0: 0, y1: 100 - i } }));
      }
      const lines: { text: string; conf: number; h: number }[] = rawLines.map((l: any) => ({
        text: String(l.text || "").replace(/[^\p{L}\p{N}\s'\-]/gu, " ").replace(/\s+/g, " ").trim(),
        conf: l.confidence || 0,
        h: (l.bbox?.y1 || 0) - (l.bbox?.y0 || 0),
      })).filter((l) => l.text.length >= 3 && /\p{L}{3}/u.test(l.text) && l.conf > 35);
      if (!lines.length) { toast({ title: "Poster me text nahi mila", description: "Song name khud likhein." }); return; }
      lines.sort((a, b) => b.h - a.h);
      const cap = (s: string) => s.toLowerCase().replace(/\b\p{L}/gu, (c) => c.toUpperCase());
      const best = cap(lines[0].text);
      setTitle(best);
      setAlbumName(best);
      const second = lines[1] && lines[1].text !== lines[0].text ? cap(lines[1].text) : "";
      if (second) setSingers((s) => (s.some((x) => x.trim()) ? s : [second]));
      toast({ title: "Poster se naam mila", description: second ? `${best} • Singer: ${second}` : best });
    } catch (e: any) {
      toast({ title: "Poster text padh nahi paya", description: String(e?.message || e || "").slice(0, 120) || "Song name khud likhein." });
    } finally { setOcrBusy(false); }
  };

  const handleCoverChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setCoverArt(file);
      setPosterInfo(null);
      readPosterInfo(file).then(setPosterInfo).catch(() => setPosterInfo({ width: 0, height: 0, bytes: file.size, type: file.type }));
      const auto = splitArtistTitle(file.name).title;
      readPosterText(file);
      if (auto.length > 1) {
        setTitle((t) => t || auto);
        setAlbumName((a) => a || auto);
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setCoverPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const clearCover = () => {
    setCoverArt(null);
    setCoverPreview(null);
    setPosterInfo(null);
  };

  const handleAudioChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAudioFile(file);
      setAudioDuration('');
      const { artist, title: autoTitle } = splitArtistTitle(file.name);
      if (autoTitle.length > 1) {
        setTitle(autoTitle);
        setAlbumName((a) => a || autoTitle);
      }
      if (artist) setSingers((s) => (s.some((x) => x.trim()) ? s : [artist]));
      // Audio ki duration nikaal lo (chhota badge dikhane ke liye)
      try {
        const url = URL.createObjectURL(file);
        const audio = new Audio();
        audio.preload = 'metadata';
        audio.onloadedmetadata = () => {
          setAudioDuration(fmtDur(audio.duration));
          URL.revokeObjectURL(url);
        };
        audio.onerror = () => URL.revokeObjectURL(url);
        audio.src = url;
      } catch { /* duration best-effort */ }
    }
  };

  const clearAudio = () => {
    setAudioFile(null);
    setAudioDuration('');
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    {
      const bad = [...verifyPoster(posterInfo), ...verifyTrack({ title, singers, genre, language, hasAudio: !!audioFile, aiDeclaration, aiPlatform, duplicate: dupTitle })].filter((x) => !x.ok);
      if (bad.length) {
        toast({ title: 'Strict verification fail', description: bad.map((b) => '• ' + b.label).join('\n'), variant: 'destructive' });
        return;
      }
    }
    if (!audioFile) {
      toast({
        title: 'Audio file required',
        description: 'Please upload an audio file for your track.',
        variant: 'destructive',
      });
      return;
    }

    if (!singers.some(s => s.trim())) {
      toast({
        title: 'Singer name required',
        description: 'Please enter at least one singer/artist name.',
        variant: 'destructive',
      });
      return;
    }
    
    if (!consentAgreed) {
      toast({
        title: 'Consent required',
        description: 'Please agree to the distribution consent to proceed.',
        variant: 'destructive',
      });
      return;
    }

    if (isAiContent && !aiPlatform) {
      toast({
        title: 'AI platform required',
        description: 'Please select which AI platform was used for this content.',
        variant: 'destructive',
      });
      return;
    }

    setUploading(true);
    setUploadProgress(0);

    // Audio fingerprint / copyright match check
    const fpInfo = await fingerprintFile(audioFile);
    if (fpInfo) {
      try {
        const chk: any = await functions.post('audio-fingerprint', { action: 'check', ...fpInfo });
        if (chk?.match) {
          toast({
            title: 'Copyright match found',
            description: `This audio matches an existing track${chk.title ? ` ("${chk.title}")` : ''}. Upload stopped.`,
            variant: 'destructive',
          });
          setUploading(false);
          return;
        }
      } catch (e) {
        console.warn('fingerprint check unavailable', e);
      }
    }

    try {
      let coverUrl = null;
      let audioUrl = null;

      // Upload cover art
      if (coverArt) {
        setUploadProgress(10);
        console.log('Uploading cover art...');
        const coverResult = await content.uploadFile(coverArt, '/content/covers/');
        coverUrl = coverResult.path;
        console.log('Cover uploaded:', coverUrl);
        setUploadProgress(30);
      }

      // Upload audio file
      setUploadProgress(40);
      console.log('Uploading audio file...');
      const audioResult = await content.uploadFile(audioFile, '/content/music/');
      audioUrl = audioResult.path;
      console.log('Audio uploaded:', audioUrl);
      setUploadProgress(70);

      // ---- AUTOMATIC RELEASE PREP (distribution-ready assets) ----
      // WAV master + 3000x3000 square cover yahin ban jaate hain — admin ke
      // approve karte hi Automatic Release Engine seedha sab platforms par
      // bhej deta hai (koi manual prepare step nahi). Best-effort: fail ho to
      // bhi upload poori hoti hai, engine baad me 1-click prepare hint deta hai.
      let masterPath = '';
      let squarePath = '';
      try {
        if (/\.(wav|flac)$/i.test(audioUrl)) {
          masterPath = audioUrl; // artist ne hi lossless master diya
        } else {
          const wavBlob = await audioToWavBlob(audioUrl);
          setUploadProgress(74);
          masterPath = (await content.uploadFile(wavBlob, '/content/music/masters/')).path;
        }
      } catch (prepError) {
        console.log('WAV master auto-prep skip (non-blocking):', prepError);
      }
      try {
        if (coverUrl) {
          const sqBlob = await squareCoverBlob(coverUrl, 3000);
          setUploadProgress(78);
          squarePath = (await content.uploadFile(sqBlob, '/content/covers/square/')).path;
        }
      } catch (prepError) {
        console.log('Square cover auto-prep skip (non-blocking):', prepError);
      }

      // Generate Catalog ID
      setUploadProgress(80);
      const catalogId = `RBS-${Date.now().toString().slice(-6)}`;
      console.log('Generated Catalog ID:', catalogId);

      // Save track to database
      setUploadProgress(85);
      console.log('Saving to database...');
      
      // Get the AI platform label for display
      const aiPlatformLabel = isAiContent && aiPlatform 
        ? aiPlatforms.find(p => p.value === aiPlatform)?.label || aiPlatform 
        : null;

      const trackData = {
        catalog_id: catalogId,
        title,
        album_name: albumName || null,
        genre,
        language,
        release_date: releaseDate || null,
        cover_art: coverUrl,
        audio_file: audioUrl,
        master_file: masterPath || null,
        cover_square: squarePath || null,
        singer: singers.filter(s => s.trim()).join(', '),
        featuring_artists: featuringArtists.filter(s => s.trim()).join(', ') || null,
        composer: composers.filter(s => s.trim()).join(', ') || null,
        arranger: arrangers.filter(s => s.trim()).join(', ') || null,
        lyricist: lyricists.filter(s => s.trim()).join(', ') || null,
        producer: producers.filter(p => p.trim()).join(', ') || null,
        label: label || null,
        has_upc_isrc: hasUpcIsrc ? 1 : 0,
        upc: hasUpcIsrc ? upc : null,
        isrc: hasUpcIsrc ? isrc : null,
        content_category: contentCategory || null,
        mood: mood || null,
        youtube_content_id: youtubeContentIdOption === 'enable' ? 1 : 0,
        song_link: songLink || null,
        callertune_start_time: callertuneStartTime || null,
        admin_message: adminMessage || null,
        payment_method: paymentMethod || null,
        phone_pay_number: phonePayNumber || null,
        gpay_number: gpayNumber || null,
        bank_account_name: bankAccountName || null,
        bank_account_number: bankAccountNumber || null,
        bank_ifsc_code: bankIfscCode || null,
        bank_name: bankName || null,
        consent_agreed: consentAgreed ? 1 : 0,
        status: 'pending',
        streams: 0,
        earnings: 0,
        // AI Content Fields
        ai_status: isAiContent ? 'declared_ai' : null,
        ai_platform: aiPlatformLabel,
        ai_scan_date: isAiContent ? new Date().toISOString() : null,
      };
      
      console.log('Track data:', trackData);
      await db.insert('tracks', trackData);
      if (fpInfo) {
        functions.post('audio-fingerprint', { action: 'register', ...fpInfo, title, audio_file: audioUrl }).catch(() => {});
      }
      console.log('Track saved to database');
      
      // Notify admin via edge function
      try {
        const user = await auth.getUser();
        await functions.post('notify-admin-upload', {
          trackTitle: title,
          artistName: singers.filter(s => s.trim()).join(', '),
          artistEmail: user?.email,
          genre: genre,
          language: language
        });
        console.log('Admin notification sent for song upload');
      } catch (emailError) {
        console.log('Email notification failed (non-blocking):', emailError);
      }

      // WhatsApp — artist confirm + admin ko khabar (FREE, company branding ke saath)
      try {
        await functions.post('wa-notify', { action: 'notify', kind: 'song_uploaded', vars: { title } });
        await functions.post('wa-notify', { action: 'notify', kind: 'upload_admin', vars: { artist: singers.filter(s => s.trim()).join(', '), title } });
      } catch { /* WhatsApp best-effort */ }

      // 🧾 Automatic invoice PDF — artist ke Email/WhatsApp/Telegram/SMS par + admin alert (4 channels)
      let uploadInvoiceNo = '';
      try {
        const inv: any = await functions.post('request-invoice-notify', {
          action: 'submit',
          kind: 'song',
          item: title,
          amount: 0,
          paymentStatus: 'FREE (no charges)',
          details: {
            'Catalog ID': catalogId,
            'Artist(s)': singers.filter(s => s.trim()).join(', '),
            'Genre': genre,
            'Language': language,
            'Release Date': releaseDate || '-',
            'Category': contentCategory || '-',
          },
        });
        uploadInvoiceNo = inv?.invoiceNo || '';
      } catch { /* invoice best-effort */ }

      setUploadProgress(100);
      
      toast({
        title: 'Track uploaded successfully! 🎵',
        description: uploadInvoiceNo
          ? `Your track has been submitted for review. Invoice ${uploadInvoiceNo} aapke email/WhatsApp par bhej di gayi hai.`
          : 'Your track has been submitted for review. You\'ll receive an email once approved.',
      });

      navigate('/dashboard/releases');
    } catch (error) {
      console.error('Upload error:', error);
      toast({
        title: 'Upload failed',
        description: error instanceof Error ? error.message : 'Please try again.',
        variant: 'destructive',
      });
    } finally {
      setUploading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto pb-10">
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-white">Upload New Release</h1>
          <p className="text-gray-400 mt-1">Distribute your music to 150+ streaming platforms.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* File Uploads — COMPACT CARDS: lambi file name page ko bada nahi karti */}
          <div className="rounded-2xl glass-morphism p-3 sm:p-4 space-y-3" data-testid="upload-files-panel">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-white flex items-center gap-2"><Music className="w-4 h-4 text-purple-400" /> Release Files</h2>
              <span className="text-[10px] text-gray-500">WAV / FLAC / MP3 + Poster (3000×3000)</span>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              {/* Cover Art — compact card */}
              <div className="flex items-center gap-3 rounded-xl bg-white/5 border border-white/10 p-3 min-h-[88px]">
                <label
                  htmlFor="cover-upload"
                  className="relative w-16 h-16 rounded-xl overflow-hidden border-2 border-dashed border-white/25 hover:border-purple-400/70 transition-colors cursor-pointer flex items-center justify-center shrink-0 group bg-white/5"
                >
                  {coverPreview ? (
                    <>
                      <img src={coverPreview} alt="Cover preview" className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/55 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <span className="text-[9px] text-white font-bold">CHANGE</span>
                      </div>
                    </>
                  ) : (
                    <Image className="w-5 h-5 text-gray-500 group-hover:text-purple-400 transition-colors" />
                  )}
                  <input
                    id="cover-upload"
                    type="file"
                    accept="image/*"
                    onChange={handleCoverChange}
                    className="hidden"
                  />
                </label>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-white">Album Poster <span className="text-red-400">*</span></p>
                  {coverArt ? (
                    <>
                      <p className="text-xs text-gray-300 truncate mt-0.5" title={coverArt.name} data-testid="cover-name">{shortName(coverArt.name)}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-[10px] text-emerald-400 font-semibold">✅ {fmtSize(coverArt.size)}</span>
                        <button type="button" onClick={clearCover} className="text-[10px] text-red-400 hover:text-red-300 font-bold" data-testid="cover-remove">✕ REMOVE</button>
                      </div>
                    </>
                  ) : (
                    <p className="text-xs text-gray-500 mt-1">Box par click karke poster chunein</p>
                  )}
                </div>
              </div>

              {/* Audio File — compact card */}
              <div className="flex items-center gap-3 rounded-xl bg-white/5 border border-white/10 p-3 min-h-[88px]">
                <label
                  htmlFor="audio-upload"
                  className="relative w-16 h-16 rounded-xl overflow-hidden border-2 border-dashed border-white/25 hover:border-purple-400/70 transition-colors cursor-pointer flex items-center justify-center shrink-0 group bg-gradient-to-br from-purple-500/15 to-pink-500/15"
                >
                  {audioFile ? (
                    <>
                      <Check className="w-6 h-6 text-purple-300" />
                      <div className="absolute inset-0 bg-black/55 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <span className="text-[9px] text-white font-bold">CHANGE</span>
                      </div>
                    </>
                  ) : (
                    <Music className="w-5 h-5 text-gray-500 group-hover:text-purple-400 transition-colors" />
                  )}
                  <input
                    id="audio-upload"
                    type="file"
                    accept="audio/*"
                    onChange={handleAudioChange}
                    className="hidden"
                  />
                </label>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-white">Audio File <span className="text-red-400">*</span></p>
                  {audioFile ? (
                    <>
                      <p className="text-xs text-gray-300 truncate mt-0.5" title={audioFile.name} data-testid="audio-name">{shortName(audioFile.name)}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-[10px] text-emerald-400 font-semibold">✅ {fmtSize(audioFile.size)}</span>
                        {audioDuration && <span className="text-[10px] text-purple-300 font-semibold">⏱ {audioDuration}</span>}
                        <button type="button" onClick={clearAudio} className="text-[10px] text-red-400 hover:text-red-300 font-bold" data-testid="audio-remove">✕ REMOVE</button>
                      </div>
                    </>
                  ) : (
                    <p className="text-xs text-gray-500 mt-1">Box par click karke audio chunein</p>
                  )}
                </div>
              </div>
            </div>
          </div>
          {/* Strict verification panel hidden by request */}
          <div className="hidden" aria-hidden="true" data-testid="release-readiness-panel">
            <h2 className="text-sm font-bold text-white mb-2">🚀 Release Readiness</h2>
            <ul className="space-y-1 text-xs">
              {[
                { ok: !!title.trim(), label: 'Track title added' },
                { ok: !!audioFile, label: 'Audio file selected' },
                { ok: !!posterInfo, label: 'Album poster selected' },
                { ok: !!genre, label: 'Genre chosen' },
                { ok: !!language, label: 'Language chosen' },
                { ok: !!singers, label: 'Singer / artist credit added' },
              ].map((c, i) => (
                <li key={i} className={c.ok ? 'text-emerald-400' : 'text-amber-300'}>{c.ok ? '✅' : '⬜'} {c.label}</li>
              ))}
            </ul>
            <p className="mt-2 text-[10px] text-gray-400">Tip: Complete metadata + HD poster = faster approval and wider store reach.</p>
          </div>

          {/* Basic Track Details */}
          <div className="rounded-2xl glass-morphism p-4 sm:p-6 space-y-4">
            <h2 className="text-lg font-bold text-white">Basic Information</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="title">Track Title *</Label>
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Enter track title"
                  required
                  className="bg-white/5 border-white/10 focus:border-purple-500"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="album">Album / EP Name</Label>
                <Input
                  id="album"
                  value={albumName}
                  onChange={(e) => setAlbumName(e.target.value)}
                  placeholder="Enter album name (optional)"
                  className="bg-white/5 border-white/10 focus:border-purple-500"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="language">Language *</Label>
                <Select value={language} onValueChange={setLanguage} required>
                  <SelectTrigger className="bg-white/5 border-white/10">
                    <SelectValue placeholder="Select language" />
                  </SelectTrigger>
                  <SelectContent className="bg-card border-white/10 max-h-60">
                    {languages.map((l) => (
                      <SelectItem key={l} value={l.toLowerCase()}>{l}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="genre">Genre *</Label>
                <Select value={genre} onValueChange={setGenre} required>
                  <SelectTrigger className="bg-white/5 border-white/10">
                    <SelectValue placeholder="Select genre" />
                  </SelectTrigger>
                  <SelectContent className="bg-card border-white/10 max-h-60">
                    {genres.map((g) => (
                      <SelectItem key={g} value={g.toLowerCase()}>{g}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="release-date">Release Date</Label>
                <Input
                  id="release-date"
                  type="date"
                  value={releaseDate}
                  onChange={(e) => setReleaseDate(e.target.value)}
                  className="bg-white/5 border-white/10 focus:border-purple-500"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="label">Record Label</Label>
                <Input
                  id="label"
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  placeholder="e.g., Royal Banjara Studios"
                  className="bg-white/5 border-white/10 focus:border-purple-500"
                />
              </div>
            </div>
          </div>

          {/* Artists & Credits */}
          <div className="rounded-2xl glass-morphism p-4 sm:p-6 space-y-4">
            <h2 className="text-lg font-bold text-white">Artists & Credits</h2>
            {creditSuggestions.length > 0 && (
              <p className="text-[11px] text-purple-200/80 bg-purple-500/10 border border-purple-500/20 rounded-lg px-3 py-2">
                💡 Tip: naam type karte hi neeche aapke purane gaano ke naam suggest honge — click karke choose karein, dobara type karne ki zaroorat nahi
              </p>
            )}
            {/* Sabhi credit inputs ke liye common suggestions list */}
            <datalist id="rb-credit-names">
              {creditSuggestions.map((n) => (
                <option key={n} value={n} />
              ))}
            </datalist>
            <div className="grid sm:grid-cols-1 gap-4">
              {/* Singers */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Singer / Primary Artist *</Label>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => addArrayItem(singers, setSingers)}
                    className="h-7 px-2 text-xs border-purple-500/50 hover:bg-purple-500/10"
                  >
                    <Plus className="w-3 h-3 mr-1" />
                    Add Singer
                  </Button>
                </div>
                {singers.map((singer, index) => (
                  <div key={`singer-${index}`} className="flex gap-2">
                    <Input
                      value={singer}
                      onChange={(e) => { updateArrayItem(singers, index, e.target.value, setSingers); setSpIdx(index); setSpQuery(e.target.value); }}
                      placeholder={`Singer ${index + 1} name`}
                      required={index === 0}
                      list="rb-credit-names"
                      className="bg-white/5 border-white/10 focus:border-purple-500 flex-1"
                    />
                    {singers.length > 1 && (
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => removeArrayItem(singers, index, setSingers)}
                        className="h-9 w-9 p-0 text-red-400 hover:text-red-300 hover:bg-red-500/10"
                      >
                        ✕
                      </Button>
                    )}
                  </div>
                ))}
                {(spLoading || spResults.length > 0 || spMsg) && (
                  <div className="rounded-2xl border border-amber-400/30 bg-gradient-to-br from-purple-950/60 to-black/60 p-3 space-y-2 shadow-xl backdrop-blur">
                    <p className="text-xs font-semibold text-amber-300 tracking-wide">🎤 {spLoading ? 'Artist profile dhoondh rahe hain...' : 'Artist profile chuniye'}</p>
                    {spResults.map((a) => (
                      <button type="button" key={a.id} onClick={() => {
                        setSingers((s) => { const n = [...s]; n[spIdx] = a.name; return n; });
                        setSpResults([]); setSpMsg(''); setSpPicked(a.name);
                      }} className="w-full flex items-center gap-3 rounded-xl p-2 text-left border border-white/10 bg-white/5 hover:bg-amber-400/10 hover:border-amber-400/40 transition">
                        {a.image ? <img src={a.image} alt="" className="w-11 h-11 rounded-full object-cover ring-2 ring-amber-400/60" /> : <div className="w-11 h-11 rounded-full bg-white/10" />}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold truncate">{a.name}</p>
                          <p className="text-xs text-muted-foreground">{a.followers.toLocaleString()} followers</p>
                        </div>
                        <span className="text-xs px-3 py-1 rounded-full bg-amber-400 text-black font-semibold">Select</span>
                      </button>
                    ))}
                    {!spLoading && (
                      <button type="button" onClick={() => { setSpResults([]); setSpMsg(''); setSpPicked(singers[spIdx]); }}
                        className="w-full rounded-xl p-2 text-sm font-semibold border border-dashed border-purple-400/60 text-purple-200 hover:bg-purple-500/10 transition">
                        ➕ Naya artist add karo "{singers[spIdx]}"
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Featuring Artists */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Featuring Artists / Actors</Label>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => addArrayItem(featuringArtists, setFeaturingArtists)}
                    className="h-7 px-2 text-xs border-purple-500/50 hover:bg-purple-500/10"
                  >
                    <Plus className="w-3 h-3 mr-1" />
                    Add Artist
                  </Button>
                </div>
                {featuringArtists.map((artist, index) => (
                  <div key={`feat-${index}`} className="flex gap-2">
                    <Input
                      value={artist}
                      onChange={(e) => updateArrayItem(featuringArtists, index, e.target.value, setFeaturingArtists)}
                      placeholder={`Featuring artist ${index + 1} name`}
                      list="rb-credit-names"
                      className="bg-white/5 border-white/10 focus:border-purple-500 flex-1"
                    />
                    {featuringArtists.length > 1 && (
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => removeArrayItem(featuringArtists, index, setFeaturingArtists)}
                        className="h-9 w-9 p-0 text-red-400 hover:text-red-300 hover:bg-red-500/10"
                      >
                        ✕
                      </Button>
                    )}
                  </div>
                ))}
              </div>

              {/* Composers */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Composer / Music Director</Label>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => addArrayItem(composers, setComposers)}
                    className="h-7 px-2 text-xs border-purple-500/50 hover:bg-purple-500/10"
                  >
                    <Plus className="w-3 h-3 mr-1" />
                    Add Composer
                  </Button>
                </div>
                {composers.map((composer, index) => (
                  <div key={`composer-${index}`} className="flex gap-2">
                    <Input
                      value={composer}
                      onChange={(e) => updateArrayItem(composers, index, e.target.value, setComposers)}
                      placeholder={`Composer ${index + 1} name`}
                      list="rb-credit-names"
                      className="bg-white/5 border-white/10 focus:border-purple-500 flex-1"
                    />
                    {composers.length > 1 && (
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => removeArrayItem(composers, index, setComposers)}
                        className="h-9 w-9 p-0 text-red-400 hover:text-red-300 hover:bg-red-500/10"
                      >
                        ✕
                      </Button>
                    )}
                  </div>
                ))}
              </div>

              {/* Music Arrangers */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Music Arranger</Label>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => addArrayItem(arrangers, setArrangers)}
                    className="h-7 px-2 text-xs border-purple-500/50 hover:bg-purple-500/10"
                  >
                    <Plus className="w-3 h-3 mr-1" />
                    Add Arranger
                  </Button>
                </div>
                {arrangers.map((arranger, index) => (
                  <div key={`arranger-${index}`} className="flex gap-2">
                    <Input
                      value={arranger}
                      onChange={(e) => updateArrayItem(arrangers, index, e.target.value, setArrangers)}
                      placeholder={`Arranger ${index + 1} name`}
                      list="rb-credit-names"
                      className="bg-white/5 border-white/10 focus:border-purple-500 flex-1"
                    />
                    {arrangers.length > 1 && (
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => removeArrayItem(arrangers, index, setArrangers)}
                        className="h-9 w-9 p-0 text-red-400 hover:text-red-300 hover:bg-red-500/10"
                      >
                        ✕
                      </Button>
                    )}
                  </div>
                ))}
              </div>

              {/* Lyricists */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Lyricist</Label>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => addArrayItem(lyricists, setLyricists)}
                    className="h-7 px-2 text-xs border-purple-500/50 hover:bg-purple-500/10"
                  >
                    <Plus className="w-3 h-3 mr-1" />
                    Add Lyricist
                  </Button>
                </div>
                {lyricists.map((lyricist, index) => (
                  <div key={`lyricist-${index}`} className="flex gap-2">
                    <Input
                      value={lyricist}
                      onChange={(e) => updateArrayItem(lyricists, index, e.target.value, setLyricists)}
                      placeholder={`Lyricist ${index + 1} name`}
                      list="rb-credit-names"
                      className="bg-white/5 border-white/10 focus:border-purple-500 flex-1"
                    />
                    {lyricists.length > 1 && (
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => removeArrayItem(lyricists, index, setLyricists)}
                        className="h-9 w-9 p-0 text-red-400 hover:text-red-300 hover:bg-red-500/10"
                      >
                        ✕
                      </Button>
                    )}
                  </div>
                ))}
              </div>
              {/* Producers — multiple entries with Add button */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Producer</Label>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => addArrayItem(producers, setProducers)}
                    className="h-7 px-2 text-xs border-purple-500/50 hover:bg-purple-500/10"
                  >
                    <Plus className="w-3 h-3 mr-1" />
                    Add Producer
                  </Button>
                </div>
                {producers.map((prod, index) => (
                  <div key={`producer-${index}`} className="flex gap-2">
                    <Input
                      value={prod}
                      onChange={(e) => updateArrayItem(producers, index, e.target.value, setProducers)}
                      placeholder={`Producer ${index + 1} name (optional)`}
                      list="rb-credit-names"
                      className="bg-white/5 border-white/10 focus:border-purple-500 flex-1"
                    />
                    {producers.length > 1 && (
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => removeArrayItem(producers, index, setProducers)}
                        className="h-9 w-9 p-0 text-red-400 hover:text-red-300 hover:bg-red-500/10"
                      >
                        ✕
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* UPC & ISRC Codes */}
          <div className="rounded-2xl glass-morphism p-4 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">UPC & ISRC Codes</h2>
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-400">I have codes</span>
                <Switch checked={hasUpcIsrc} onCheckedChange={setHasUpcIsrc} />
              </div>
            </div>
            
            {hasUpcIsrc ? (
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="upc">UPC Code</Label>
                  <Input
                    id="upc"
                    value={upc}
                    onChange={(e) => setUpc(e.target.value)}
                    placeholder="Enter UPC code"
                    className="bg-white/5 border-white/10 focus:border-purple-500"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="isrc">ISRC Code</Label>
                  <Input
                    id="isrc"
                    value={isrc}
                    onChange={(e) => setIsrc(e.target.value)}
                    placeholder="Enter ISRC code"
                    className="bg-white/5 border-white/10 focus:border-purple-500"
                  />
                </div>
              </div>
            ) : (
              <div className="flex items-start gap-2 p-3 bg-blue-500/10 rounded-lg border border-blue-500/20">
                <Info className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-blue-300">
                  Don't worry! We'll generate UPC and ISRC codes for your release automatically.
                </p>
              </div>
            )}
          </div>

          {/* Content Details */}
          <div className="rounded-2xl glass-morphism p-4 sm:p-6 space-y-4">
            <h2 className="text-lg font-bold text-white">Content Details</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="category">Content Category</Label>
                <Select value={contentCategory} onValueChange={setContentCategory}>
                  <SelectTrigger className="bg-white/5 border-white/10">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent className="bg-card border-white/10">
                    {contentCategories.map((c) => (
                      <SelectItem key={c} value={c.toLowerCase()}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="mood">Mood</Label>
                <Select value={mood} onValueChange={setMood}>
                  <SelectTrigger className="bg-white/5 border-white/10">
                    <SelectValue placeholder="Select mood" />
                  </SelectTrigger>
                  <SelectContent className="bg-card border-white/10 max-h-60">
                    {moods.map((m) => (
                      <SelectItem key={m} value={m.toLowerCase()}>{m}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="song-link">Song Link (YouTube/Other)</Label>
                <Input
                  id="song-link"
                  value={songLink}
                  onChange={(e) => setSongLink(e.target.value)}
                  placeholder="https://youtube.com/watch?v=..."
                  className="bg-white/5 border-white/10 focus:border-purple-500"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="callertune">Callertune Start Time</Label>
                <Input
                  id="callertune"
                  value={callertuneStartTime}
                  onChange={(e) => setCallertuneStartTime(e.target.value)}
                  placeholder="e.g., 0:30 or 1:15"
                  className="bg-white/5 border-white/10 focus:border-purple-500"
                />
              </div>
            </div>
            
            {/* YouTube Content ID — select option */}
            <div className="space-y-2 p-3 bg-white/5 rounded-lg">
              <div>
                <p className="text-white font-medium">YouTube Content ID *</p>
                <p className="text-sm text-gray-400">Protect & monetize your content on YouTube</p>
              </div>
              <Select value={youtubeContentIdOption} onValueChange={setYoutubeContentIdOption} required>
                <SelectTrigger className="bg-white/5 border-white/10">
                  <SelectValue placeholder="Select YouTube Content ID option" />
                </SelectTrigger>
                <SelectContent className="bg-card border-white/10 max-h-60">
                  <SelectItem value="enable">✅ Yes — Enable Content ID (recommended)</SelectItem>
                  <SelectItem value="disable">❌ No — Don't enable</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* AI Content Declaration */}
          <div className="rounded-2xl glass-morphism p-4 sm:p-6 space-y-4 border border-cyan-500/30 bg-gradient-to-r from-cyan-500/5 to-blue-500/5">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-gradient-to-br from-cyan-500/30 to-blue-500/30">
                <Bot className="w-5 h-5 text-cyan-400" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  AI Content Declaration
                  <Sparkles className="w-4 h-4 text-yellow-400" />
                </h2>
                <p className="text-sm text-gray-400">Declare if your content uses AI-generated music or vocals</p>
              </div>
            </div>
            
            {/* AI Content Declaration — select option */}
            <div className="space-y-2 p-4 bg-gradient-to-r from-cyan-500/10 to-blue-500/10 rounded-xl border border-cyan-500/20">
              <div className="flex items-center gap-3">
                <Bot className="w-6 h-6 text-cyan-400" />
                <div>
                  <p className="text-white font-medium">AI Content Declaration *</p>
                  <p className="text-sm text-gray-400">Declare if your content uses AI-generated music or vocals</p>
                </div>
              </div>
              <Select value={aiDeclaration} onValueChange={(v) => { setAiDeclaration(v); if (v === 'human') setAiPlatform(''); }} required>
                <SelectTrigger className="bg-white/5 border-white/10 hover:border-cyan-500/50 transition-all">
                  <SelectValue placeholder="Select AI content declaration..." />
                </SelectTrigger>
                <SelectContent className="bg-card border-white/10 max-h-60">
                  <SelectItem value="human">👤 No — 100% Human Created</SelectItem>
                  <SelectItem value="ai_assisted">🤖 Yes — AI Assisted (partially AI)</SelectItem>
                  <SelectItem value="ai_generated">⚡ Yes — Fully AI Generated</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {isAiContent && (
              <div className="space-y-3 animate-in fade-in slide-in-from-top-2 duration-300">
                <div className="p-3 bg-orange-500/10 rounded-lg border border-orange-500/20">
                  <p className="text-orange-400 text-sm flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                    <span>
                      <strong>Important:</strong> Some streaming platforms may have restrictions on AI-generated content. 
                      Please ensure you have the rights to distribute this content.
                    </span>
                  </p>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="ai-platform" className="text-gray-300 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-yellow-400" />
                    Which AI Platform was used? *
                  </Label>
                  <Select value={aiPlatform} onValueChange={setAiPlatform} required>
                    <SelectTrigger className="bg-white/5 border-white/10 hover:border-cyan-500/50 transition-all">
                      <SelectValue placeholder="Select AI Platform..." />
                    </SelectTrigger>
                    <SelectContent className="bg-card border-white/10 max-h-72">
                      {aiPlatforms.map((platform) => (
                        <SelectItem 
                          key={platform.value} 
                          value={platform.value}
                          className="hover:bg-cyan-500/10"
                        >
                          <span className="flex items-center gap-2">
                            <span>{platform.icon}</span>
                            <span>{platform.label}</span>
                          </span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* AI Platforms Grid Preview */}
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 mt-3">
                  {aiPlatforms.slice(0, 10).map((platform) => (
                    <button
                      key={platform.value}
                      type="button"
                      onClick={() => setAiPlatform(platform.value)}
                      className={`p-2 rounded-lg text-center transition-all text-xs ${
                        aiPlatform === platform.value 
                          ? 'bg-gradient-to-br from-cyan-500/30 to-blue-500/30 border-cyan-500/50 border-2 scale-105' 
                          : 'bg-white/5 border border-white/10 hover:border-cyan-500/30 hover:bg-white/10'
                      }`}
                    >
                      <span className="text-lg">{platform.icon}</span>
                      <p className="text-gray-300 truncate text-[10px] mt-1">{platform.label}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Payment Details - HIDDEN (Payment info managed in profile settings) */}
          {/* Payment section removed - artists can manage payment details in Profile/Settings */}

          {/* Message to Admin */}
          <div className="rounded-2xl glass-morphism p-4 sm:p-6 space-y-4">
            <h2 className="text-lg font-bold text-white">Message to Admin (Optional)</h2>
            <Textarea
              value={adminMessage}
              onChange={(e) => setAdminMessage(e.target.value)}
              placeholder="Any special instructions or notes for the review team..."
              className="bg-white/5 border-white/10 focus:border-purple-500 min-h-24"
            />
          </div>

          {/* Distribution Agreement & Takedown Notice */}
          <div className="rounded-2xl glass-morphism p-4 sm:p-6 space-y-4 border border-orange-500/30 bg-gradient-to-r from-orange-500/5 to-red-500/5">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-orange-400 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <h3 className="text-lg font-bold text-white mb-2">Takedown Policy</h3>
                <div className="bg-white/5 rounded-lg p-3 space-y-2">
                  <p className="text-orange-300 font-semibold flex items-center gap-2">
                    <span className="text-xl">💰</span>
                    Takedown Charge: Rs. 200 (180+ days) / Rs. 690 incl. GST (before 180 days)
                  </p>
                  <p className="text-sm text-gray-300">
                    Please note: A fee of <strong className="text-orange-400">Rs. 200</strong> (after 180 days) or <strong className="text-orange-400">Rs. 690 incl. GST</strong> (before 180 days) will be charged for song takedown requests.
                  </p>
                  <p className="text-sm text-gray-300">
                    After successful payment, takedown will be initiated within <strong className="text-blue-400">24 to 48 working hours</strong>.
                  </p>
                  <p className="text-xs text-gray-400 mt-2">
                    ⏰ Processing time may vary based on platform policies.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Distribution Consent */}
          <div className="rounded-2xl glass-morphism p-4 sm:p-6 space-y-4 border border-purple-500/30 bg-gradient-to-r from-purple-500/5 to-pink-500/5">
            <div className="flex items-start gap-3">
              <Info className="w-5 h-5 text-purple-400 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <h3 className="text-lg font-bold text-white mb-3">Distribution Consent</h3>
                <div className="bg-white/5 rounded-lg p-4 space-y-3">
                  <p className="text-sm text-gray-300 leading-relaxed">
                    I, hereby grant <strong className="text-purple-400">Royal Banjara Studio</strong> the rights to distribute, publish, and promote my audio/video content on all digital platforms, including but not limited to:
                  </p>
                  <ul className="text-sm text-gray-300 space-y-1 ml-4 list-disc">
                    <li>Streaming services (Spotify, Apple Music, etc.)</li>
                    <li>Social media platforms</li>
                    <li>Digital music stores</li>
                    <li>Websites and mobile applications</li>
                  </ul>
                  <p className="text-sm text-gray-300 leading-relaxed">
                    I affirm that I hold the necessary rights to this content and consent to its use as outlined above.
                  </p>
                  <div className="flex items-start gap-3 mt-4 pt-4 border-t border-white/10">
                    <Checkbox
                      id="consent"
                      checked={consentAgreed}
                      onCheckedChange={(checked) => setConsentAgreed(checked as boolean)}
                      className="mt-1"
                    />
                    <div className="flex-1">
                      <label htmlFor="consent" className="text-white font-medium cursor-pointer flex items-center gap-2">
                        <span className="text-lg">✅</span>
                        I agree to the terms and conditions
                      </label>
                      <p className="text-xs text-gray-400 mt-1">
                        By checking this box, you confirm that you have the authority to distribute this content.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Upload Progress */}
          {uploading && (
            <div className="rounded-xl glass-morphism p-4">
              <div className="flex items-center gap-3 mb-2">
                <Loader className="w-5 h-5 text-purple-400 animate-spin" />
                <span className="text-white">Uploading your release...</span>
              </div>
              <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
              <p className="text-sm text-gray-400 mt-2">{uploadProgress}% complete</p>
            </div>
          )}

          {/* Submit Buttons */}
          <div className="flex flex-col sm:flex-row gap-3">
            <Button
              type="button"
              variant="outline"
              className="flex-1 order-2 sm:order-1"
              onClick={() => navigate('/dashboard/releases')}
              disabled={uploading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1 order-1 sm:order-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
              disabled={uploading}
            >
              {uploading ? (
                <>
                  <Loader className="w-4 h-4 mr-2 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <UploadIcon className="w-4 h-4 mr-2" />
                  Submit for Distribution
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
};

export default Upload;
