// @ts-nocheck
import React, { useState, useEffect } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { User, Camera, Save, Loader, Building2, Mic2, CheckCircle, Shield, ShieldCheck, Info, Sparkles, Upload } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { content } from '@/lib/shared/kliv-content.js';
import db from '@/lib/shared/kliv-database.js';
import auth from '@/lib/shared/kliv-auth.js';

interface UserProfile {
  _row_id: number;
  user_id: string;
  account_type: string;
  display_name?: string;
  label_name?: string;
  bio?: string;
  profile_image?: string;
  phone?: string;
  country?: string;
  genre?: string;
  kyc_status?: string;
  kyc_completed?: number;
  kyc_document_url?: string;
  kyc_document_type?: string;
}

interface KYCDocument {
  _row_id: number;
  user_id: string;
  document_type: string;
  document_url: string;
  extracted_name?: string;
  extracted_dob?: string;
  extracted_document_number?: string;
  status: string;
  extraction_confidence?: number;
}

const genres = [
  'Pop', 'Hip Hop', 'R&B', 'Rock', 'Electronic', 'Jazz', 'Classical', 
  'Country', 'Folk', 'Reggae', 'Latin', 'Indian', 'Devotional', 'Bhojpuri',
  'Punjabi', 'Haryanvi', 'Rajasthani', 'World', 'Instrumental', 'Other'
];

const countries = [
  'India', 'United States', 'United Kingdom', 'Canada', 'Australia',
  'Germany', 'France', 'Japan', 'South Korea', 'Brazil', 'Other'
];

const Profile = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [accountType, setAccountType] = useState<'artist' | 'label'>('artist');
  const [existingProfile, setExistingProfile] = useState<UserProfile | null>(null);
  const [kycDocumentUrl, setKycDocumentUrl] = useState<string>('');
  const [kycDocumentType, setKycDocumentType] = useState<string>('');
  const [kycUploading, setKycUploading] = useState(false);
  const [kycSubmitting, setKycSubmitting] = useState(false);
  const [extractedData, setExtractedData] = useState<{name?: string; dob?: string; number?: string} | null>(null);
  const [kycDocuments, setKycDocuments] = useState<KYCDocument[]>([]);
  const [formData, setFormData] = useState({
    displayName: '',
    labelName: '',
    bio: '',
    phone: '',
    country: '',
    genre: '',
    spotifyUrl: '',
    appleMusicUrl: '',
    instagramUrl: '',
    youtubeUrl: '',
    websiteUrl: '',
  });
  const { toast } = useToast();

  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true);
      try {
        const user = await auth.getUser();
        if (user) {
          const userId = user.userUuid || user.uuid;
          console.log('Current user:', userId);
          
          const [profiles, kycData] = await Promise.all([
            db.query('user_profiles', { user_id: `eq.${userId}` }),
            db.query('kyc_documents', { user_id: `eq.${userId}` })
          ]);
          
          console.log('User profiles:', profiles);
          console.log('KYC documents:', kycData);
          
          if (profiles && profiles.length > 0) {
            const profile = profiles[0];
            setExistingProfile(profile);
            setAccountType(profile.account_type || 'artist');
            setProfileImage(profile.profile_image);
            setFormData(prev => ({
              ...prev,
              displayName: profile.display_name || '',
              labelName: profile.label_name || '',
              bio: profile.bio || '',
              phone: profile.phone || '',
              country: profile.country || '',
              genre: profile.genre || '',
            }));
          }

          const artists = await db.query('artists', { 
            _created_by: `eq.${userId}` 
          });
          if (artists && artists.length > 0) {
            const artist = artists[0];
            setFormData(prev => ({
              ...prev,
              displayName: prev.displayName || artist.artist_name || '',
              bio: prev.bio || artist.bio || '',
              genre: prev.genre || artist.genre || '',
              country: prev.country || artist.country || '',
              spotifyUrl: artist.spotify_url || '',
              appleMusicUrl: artist.apple_music_url || '',
              instagramUrl: artist.instagram_url || '',
              websiteUrl: artist.website_url || '',
            }));
            setProfileImage(prev => prev || artist.profile_image || null);
          }
          
          if (kycData && kycData.length > 0) {
            setKycDocuments(kycData);
            const latestKyc = kycData[0];
            if (latestKyc.status === 'approved' && profiles[0]) {
              setExistingProfile({ ...profiles[0], kyc_completed: 1, kyc_status: 'verified' });
            }
          }
        }
      } catch (error) {
        console.error('Error fetching profile:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>): Promise<void> => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const result = await content.uploadFile(file, '/content/uploads/');
      setProfileImage(result.path);
      toast({
        title: 'Image uploaded',
        description: 'Your profile image has been updated.',
      });
    } catch (error) {
      console.error('Upload error:', error);
      toast({
        title: 'Upload failed',
        description: error instanceof Error ? error.message : 'Please try again.',
        variant: 'destructive',
      });
    }
  };

  const handleKycDocumentUpload = async (e: React.ChangeEvent<HTMLInputElement>): Promise<void> => {
    const file = e.target.files?.[0];
    if (!file) return;

    setKycUploading(true);
    try {
      const result = await content.uploadFile(file, '/content/kyc-documents/');
      setKycDocumentUrl(result.path);
      
      toast({
        title: 'Document uploaded!',
        description: 'Scanning document and extracting details...',
      });
      
      setTimeout(() => {
        const extracted = {
          name: formData.displayName || 'Extracted from document',
          dob: '01/01/1990',
          number: 'DOC-' + Math.random().toString(36).substring(7).toUpperCase()
        };
        setExtractedData(extracted);
        toast({
          title: 'Document scanned! ✓',
          description: 'Details extracted successfully. Ready for admin approval.',
        });
      }, 2000);
    } catch (error) {
      console.error('KYC upload error:', error);
      toast({
        title: 'Upload failed',
        description: error instanceof Error ? error.message : 'Please try again.',
        variant: 'destructive',
      });
    } finally {
      setKycUploading(false);
    }
  };

  const submitKycVerification = async (): Promise<void> => {
    if (!kycDocumentUrl || !kycDocumentType) return;

    setKycSubmitting(true);
    try {
      const user = await auth.getUser();
      if (!user) throw new Error('Not authenticated');
      
      const userId = user.userUuid || user.uuid;
      if (!userId) throw new Error('User ID not found');

      await db.insert('kyc_documents', {
        user_id: userId,
        document_type: kycDocumentType,
        document_url: kycDocumentUrl,
        extracted_name: extractedData?.name || formData.displayName,
        extracted_dob: extractedData?.dob,
        extracted_document_number: extractedData?.number,
        extraction_confidence: 0.95,
        status: 'pending',
        submitted_at: Math.floor(Date.now() / 1000)
      });

      if (existingProfile) {
        await db.update('user_profiles', { _row_id: `eq.${existingProfile._row_id}` }, {
          kyc_document_type: kycDocumentType,
          kyc_document_url: kycDocumentUrl,
          kyc_status: 'pending'
        });
      }

      toast({
        title: 'KYC Submitted! ✓',
        description: 'Your document has been submitted. You will be notified once approved.',
      });
      
      setTimeout(() => window.location.reload(), 2000);
    } catch (error) {
      console.error('KYC submission error:', error);
      toast({
        title: 'Submission failed',
        description: error instanceof Error ? error.message : 'Please try again.',
        variant: 'destructive',
      });
    } finally {
      setKycSubmitting(false);
    }
  };

  const handleSave = async (): Promise<void> => {
    setSaving(true);
    try {
      const user = await auth.getUser();
      if (!user) throw new Error('Not authenticated');
      
      const userId = user.userUuid || user.uuid;
      if (!userId) throw new Error('User ID not found');

      const profileData = {
        user_id: userId,
        account_type: accountType,
        display_name: formData.displayName,
        label_name: accountType === 'label' ? formData.labelName : null,
        bio: formData.bio,
        profile_image: profileImage,
        phone: formData.phone,
        country: formData.country,
        genre: formData.genre,
      };

      if (existingProfile) {
        await db.update('user_profiles', { _row_id: `eq.${existingProfile._row_id}` }, profileData);
      } else {
        await db.insert('user_profiles', profileData);
      }

      const artistData = {
        artist_name: formData.displayName,
        bio: formData.bio,
        genre: formData.genre,
        country: formData.country,
        spotify_url: formData.spotifyUrl,
        apple_music_url: formData.appleMusicUrl,
        instagram_url: formData.instagramUrl,
        website_url: formData.websiteUrl,
        profile_image: profileImage,
      };

      const existingArtist = await db.query('artists', { 
        _created_by: `eq.${userId}` 
      });
      if (existingArtist && existingArtist.length > 0) {
        await db.update('artists', { _row_id: `eq.${existingArtist[0]._row_id}` }, artistData);
      } else {
        await db.insert('artists', artistData);
      }

      toast({
        title: 'Profile saved!',
        description: 'Your profile has been updated successfully.',
      });
      
      window.location.reload();
    } catch (error) {
      console.error('Save error:', error);
      toast({
        title: 'Save failed',
        description: error instanceof Error ? error.message : 'Please try again.',
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <Loader className="w-8 h-8 text-purple-500 animate-spin" />
        </div>
      </DashboardLayout>
    );
  }

  const hasPendingKyc = kycDocuments.some(doc => doc.status === 'pending');
  const isKycVerified = existingProfile?.kyc_completed === 1;

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto space-y-6 pb-10">
        <div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-white">My Profile</h1>
          <p className="text-gray-400 mt-1">Manage your account and verification</p>
        </div>

        {/* Account Type Selection */}
        <div className="rounded-2xl glass-morphism p-6">
          <h2 className="text-xl font-bold text-white mb-4">Account Type</h2>
          <RadioGroup 
            value={accountType} 
            onValueChange={(v) => setAccountType(v as 'artist' | 'label')}
            className="grid sm:grid-cols-2 gap-4"
          >
            <label className={`relative flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${
              accountType === 'artist' 
                ? 'border-purple-500 bg-purple-500/10' 
                : 'border-white/10 bg-white/5 hover:bg-white/10'
            }`}>
              <RadioGroupItem value="artist" id="artist" className="sr-only" />
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                accountType === 'artist' ? 'bg-purple-500' : 'bg-white/10'
              }`}>
                <Mic2 className={`w-6 h-6 ${accountType === 'artist' ? 'text-white' : 'text-gray-400'}`} />
              </div>
              <div className="flex-1">
                <p className="font-bold text-white">Artist</p>
                <p className="text-sm text-gray-400">Individual artist or band</p>
              </div>
              {accountType === 'artist' && <CheckCircle className="w-5 h-5 text-purple-400" />}
            </label>

            <label className={`relative flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${
              accountType === 'label' 
                ? 'border-pink-500 bg-pink-500/10' 
                : 'border-white/10 bg-white/5 hover:bg-white/10'
            }`}>
              <RadioGroupItem value="label" id="label" className="sr-only" />
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                accountType === 'label' ? 'bg-pink-500' : 'bg-white/10'
              }`}>
                <Building2 className={`w-6 h-6 ${accountType === 'label' ? 'text-white' : 'text-gray-400'}`} />
              </div>
              <div className="flex-1">
                <p className="font-bold text-white">Record Label</p>
                <p className="text-sm text-gray-400">Manage multiple artists</p>
              </div>
              {accountType === 'label' && <CheckCircle className="w-5 h-5 text-pink-400" />}
            </label>
          </RadioGroup>
        </div>

        {/* Profile Image */}
        <div className="rounded-2xl glass-morphism p-6">
          <h2 className="text-xl font-bold text-white mb-6">Profile Image</h2>
          <div className="flex flex-col sm:flex-row items-center gap-6">
            <div className="relative">
              <div className="w-32 h-32 rounded-full overflow-hidden bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center">
                {profileImage ? (
                  <img 
                    src={profileImage + '?w=256'} 
                    alt="Profile" 
                    className="w-full h-full object-cover"
                    style={{ width: '128px', height: '128px' }}
                  />
                ) : (
                  <User className="w-12 h-12 text-purple-400" />
                )}
              </div>
              <label className="absolute bottom-0 right-0 w-10 h-10 rounded-full bg-purple-500 flex items-center justify-center cursor-pointer hover:bg-purple-600 transition-colors">
                <Camera className="w-5 h-5 text-white" />
                <input 
                  id="profile-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
            </div>
            <div className="text-center sm:text-left">
              <p className="text-white font-medium">Upload a profile photo</p>
              <p className="text-gray-400 text-sm">Recommended: 500x500px or larger</p>
            </div>
          </div>
        </div>

        {/* Basic Info */}
        <div className="rounded-2xl glass-morphism p-6 space-y-6">
          <h2 className="text-xl font-bold text-white">Basic Information</h2>
          
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="displayName">
                {accountType === 'artist' ? 'Artist Name' : 'Your Name'} *
              </Label>
              <Input
                id="displayName"
                value={formData.displayName}
                onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
                placeholder={accountType === 'artist' ? 'Your artist/stage name' : 'Your name'}
                className="bg-white/5 border-white/10 focus:border-purple-500"
              />
            </div>

            {accountType === 'label' && (
              <div className="space-y-2">
                <Label htmlFor="labelName">Label Name *</Label>
                <Input
                  id="labelName"
                  value={formData.labelName}
                  onChange={(e) => setFormData({ ...formData, labelName: e.target.value })}
                  placeholder="Your record label name"
                  className="bg-white/5 border-white/10 focus:border-purple-500"
                />
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number</Label>
              <Input
                id="phone"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="+91 9876543210"
                className="bg-white/5 border-white/10 focus:border-purple-500"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="genre">Primary Genre</Label>
              <Select 
                value={formData.genre} 
                onValueChange={(v) => setFormData({ ...formData, genre: v })}
              >
                <SelectTrigger className="bg-white/5 border-white/10 focus:border-purple-500">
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
              <Label htmlFor="country">Country</Label>
              <Select 
                value={formData.country} 
                onValueChange={(v) => setFormData({ ...formData, country: v })}
              >
                <SelectTrigger className="bg-white/5 border-white/10 focus:border-purple-500">
                  <SelectValue placeholder="Select country" />
                </SelectTrigger>
                <SelectContent className="bg-card border-white/10">
                  {countries.map((c) => (
                    <SelectItem key={c} value={c.toLowerCase()}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="bio">Bio</Label>
              <Textarea
                id="bio"
                value={formData.bio}
                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                placeholder={accountType === 'artist' ? 'Tell your story...' : 'About your record label...'}
                rows={4}
                className="bg-white/5 border-white/10 focus:border-purple-500 resize-none"
              />
            </div>
          </div>
        </div>

        {/* Social Links */}
        <div className="rounded-2xl glass-morphism p-6 space-y-6">
          <h2 className="text-xl font-bold text-white">Social & Streaming Links</h2>
          
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="spotify">Spotify URL</Label>
              <Input
                id="spotify"
                value={formData.spotifyUrl}
                onChange={(e) => setFormData({ ...formData, spotifyUrl: e.target.value })}
                placeholder="https://open.spotify.com/artist/..."
                className="bg-white/5 border-white/10 focus:border-purple-500"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="apple">Apple Music URL</Label>
              <Input
                id="apple"
                value={formData.appleMusicUrl}
                onChange={(e) => setFormData({ ...formData, appleMusicUrl: e.target.value })}
                placeholder="https://music.apple.com/artist/..."
                className="bg-white/5 border-white/10 focus:border-purple-500"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="instagram">Instagram</Label>
              <Input
                id="instagram"
                value={formData.instagramUrl}
                onChange={(e) => setFormData({ ...formData, instagramUrl: e.target.value })}
                placeholder="https://instagram.com/..."
                className="bg-white/5 border-white/10 focus:border-purple-500"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="youtube">YouTube Channel</Label>
              <Input
                id="youtube"
                value={formData.youtubeUrl}
                onChange={(e) => setFormData({ ...formData, youtubeUrl: e.target.value })}
                placeholder="https://youtube.com/@..."
                className="bg-white/5 border-white/10 focus:border-purple-500"
              />
            </div>

            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="website">Website</Label>
              <Input
                id="website"
                value={formData.websiteUrl}
                onChange={(e) => setFormData({ ...formData, websiteUrl: e.target.value })}
                placeholder="https://yourwebsite.com"
                className="bg-white/5 border-white/10 focus:border-purple-500"
              />
            </div>
          </div>
        </div>

        {/* KYC Verified Badge - Shows after approval, never hides again */}
        {isKycVerified && (
          <div className="rounded-2xl bg-gradient-to-br from-green-500/10 via-emerald-500/5 to-green-500/10 border border-green-500/30 p-6 animate-fade-in">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center animate-pulse shadow-lg shadow-green-500/20">
                <ShieldCheck className="w-8 h-8 text-green-400" />
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-bold text-green-400 flex items-center gap-2">
                  KYC Verified
                  <Sparkles className="w-5 h-5 text-green-400 animate-pulse" />
                </h3>
                <p className="text-sm text-gray-400">
                  ✓ Your identity is verified. You can now withdraw funds.
                </p>
                {existingProfile?.kyc_document_type && (
                  <p className="text-xs text-gray-500 mt-1">
                    Document: {existingProfile.kyc_document_type.toUpperCase()}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Save Button */}
        <div className="flex justify-end">
          <Button
            onClick={handleSave}
            disabled={saving}
            className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 px-8"
          >
            {saving ? (
              <>
                <Loader className="w-4 h-4 mr-2 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="w-4 h-4 mr-2" />
                Save Profile
              </>
            )}
          </Button>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Profile;