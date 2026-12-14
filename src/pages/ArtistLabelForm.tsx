// @ts-nocheck
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { 
  FileSignature, Save, Clock, AlertCircle, Loader, Key, Fingerprint,
  Music, Globe, Phone, CreditCard, Building, Send, Sparkles, CheckCircle,
  XCircle, Eye, ChevronDown, ChevronUp, Award, Star, MapPin, AlertTriangle,
  Navigation, Info, Check, Shield, Home, Bell, Building2
} from 'lucide-react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import db from '@/lib/shared/kliv-database.js';
import auth from '@/lib/shared/kliv-auth.js';
import { useToast } from '@/hooks/use-toast';

interface LabelFormRequest {
  _row_id: number;
  user_id: string;
  user_name?: string;
  user_email?: string;
  label_name?: string;
  form_sent: number;
  form_sent_at?: number;
  form_filled: number;
  form_filled_at?: number;
  artist_code?: string;
  kyc_code?: string;
  label_code?: string;
  distributor_name?: string;
  primary_genre?: string;
  secondary_genre?: string;
  language?: string;
  country?: string;
  bio?: string;
  website_url?: string;
  spotify_url?: string;
  instagram_url?: string;
  youtube_url?: string;
  facebook_url?: string;
  twitter_url?: string;
  phone_number?: string;
  whatsapp_number?: string;
  address_line1?: string;
  address_line2?: string;
  city?: string;
  state?: string;
  pincode?: string;
  bank_name?: string;
  bank_account_name?: string;
  bank_account_number?: string;
  bank_ifsc?: string;
  bank_branch?: string;
  upi_id?: string;
  gst_number?: string;
  emergency_contact_name?: string;
  emergency_contact_number?: string;
  emergency_contact_relation?: string;
  status: string;
  admin_notes?: string;
  rejection_reason?: string;
  _created_at?: number;
}

const GENRES = [
  'Pop', 'Rock', 'Hip Hop', 'R&B', 'Electronic', 'Dance', 'Jazz', 'Classical',
  'Folk', 'Country', 'Bollywood', 'Devotional', 'Bhajan', 'Ghazal', 'Indie',
  'Regional', 'Punjabi', 'Tamil', 'Telugu', 'Marathi', 'Banjara', 'Other'
];

const LANGUAGES = [
  'Hindi', 'English', 'Punjabi', 'Tamil', 'Telugu', 'Bengali', 'Marathi',
  'Gujarati', 'Kannada', 'Malayalam', 'Banjara', 'Lambadi', 'Rajasthani', 'Other'
];

const COUNTRIES = [
  'India', 'United States', 'United Kingdom', 'Canada', 'Australia', 'Germany',
  'France', 'Japan', 'South Korea', 'Brazil', 'Other'
];

export default function ArtistLabelForm() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formRequest, setFormRequest] = useState<LabelFormRequest | null>(null);
  const [hasActiveForm, setHasActiveForm] = useState(false);
  
  // Form data - Distributor name auto-filled and non-editable
  const [formData, setFormData] = useState({
    artist_code: '',
    kyc_code: '',
    label_code: '',
    distributor_name: 'Royal Banjara Studio', // Auto-filled, non-editable
    primary_genre: '',
    secondary_genre: '',
    language: '',
    country: '',
    bio: '',
    website_url: '',
    spotify_url: '',
    instagram_url: '',
    youtube_url: '',
    facebook_url: '',
    twitter_url: '',
    phone_number: '',
    whatsapp_number: '',
    address_line1: '',
    address_line2: '',
    city: '',
    state: '',
    pincode: '',
    bank_name: '',
    bank_account_name: '',
    bank_account_number: '',
    bank_ifsc: '',
    bank_branch: '',
    upi_id: '',
    gst_number: '',
    emergency_contact_name: '',
    emergency_contact_number: '',
    emergency_contact_relation: '',
    terms_agreed: false
  });

  // Expanded sections
  const [expandedSections, setExpandedSections] = useState({
    codes: true,
    social: false,
    banking: false,
    address: false
  });

  useEffect(() => {
    checkFormAccess();
  }, []);

  const checkFormAccess = async () => {
    try {
      const user = await auth.getUser();
      if (!user) {
        navigate('/login');
        return;
      }

      const userId = user.userUuid || user.uuid;
      const forms = await db.query('label_form_requests', { 
        user_id: `eq.${userId}`
      });
      
      const activeForms = (forms || []).filter((f: LabelFormRequest) => f.form_sent === 1);

      if (activeForms && activeForms.length > 0) {
        const activeForm = activeForms[0];
        setFormRequest(activeForm);
        setHasActiveForm(true);
        
        // Pre-fill form data if already partially filled (keep distributor_name as Royal Banjara Studio)
        setFormData({
          artist_code: activeForm.artist_code || '',
          kyc_code: activeForm.kyc_code || '',
          label_code: activeForm.label_code || '',
          distributor_name: 'Royal Banjara Studio', // Always set to Royal Banjara Studio
          primary_genre: activeForm.primary_genre || '',
          secondary_genre: activeForm.secondary_genre || '',
          language: activeForm.language || '',
          country: activeForm.country || '',
          bio: activeForm.bio || '',
          website_url: activeForm.website_url || '',
          spotify_url: activeForm.spotify_url || '',
          instagram_url: activeForm.instagram_url || '',
          youtube_url: activeForm.youtube_url || '',
          facebook_url: activeForm.facebook_url || '',
          twitter_url: activeForm.twitter_url || '',
          phone_number: activeForm.phone_number || '',
          whatsapp_number: activeForm.whatsapp_number || '',
          address_line1: activeForm.address_line1 || '',
          address_line2: activeForm.address_line2 || '',
          city: activeForm.city || '',
          state: activeForm.state || '',
          pincode: activeForm.pincode || '',
          bank_name: activeForm.bank_name || '',
          bank_account_name: activeForm.bank_account_name || '',
          bank_account_number: activeForm.bank_account_number || '',
          bank_ifsc: activeForm.bank_ifsc || '',
          bank_branch: activeForm.bank_branch || '',
          upi_id: activeForm.upi_id || '',
          gst_number: activeForm.gst_number || '',
          emergency_contact_name: activeForm.emergency_contact_name || '',
          emergency_contact_number: activeForm.emergency_contact_number || '',
          emergency_contact_relation: activeForm.emergency_contact_relation || '',
          terms_agreed: false
        });
      }
    } catch (error) {
      console.error('Error checking form access:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const handleSubmit = async () => {
    if (!formRequest) return;
    
    // Validation
    if (!formData.artist_code && !formData.kyc_code && !formData.label_code) {
      toast({
        title: 'Please fill required fields',
        description: 'At least one code (Artist, KYC, or Label) is required',
        variant: 'destructive'
      });
      return;
    }
    
    if (!formData.terms_agreed) {
      toast({
        title: 'Terms Required',
        description: 'Please agree to the terms and conditions',
        variant: 'destructive'
      });
      return;
    }

    setSaving(true);
    try {
      await db.update('label_form_requests', { _row_id: `eq.${formRequest._row_id}` }, {
        ...formData,
        form_filled: 1,
        form_filled_at: Math.floor(Date.now() / 1000),
        status: 'submitted'
      });

      toast({
        title: '✅ Form Submitted Successfully!',
        description: 'Your form has been sent to admin for review.'
      });

      // Refresh form data
      checkFormAccess();
    } catch (error) {
      console.error('Error submitting form:', error);
      toast({ title: 'Error submitting form', variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  const handleSaveDraft = async () => {
    if (!formRequest) return;
    setSaving(true);
    try {
      await db.update('label_form_requests', { _row_id: `eq.${formRequest._row_id}` }, {
        ...formData
      });
      toast({ title: '💾 Draft Saved!' });
    } catch (error) {
      toast({ title: 'Error saving draft', variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  const getStatusInfo = (status: string) => {
    const statusConfig: Record<string, { color: string; icon: React.ElementType; label: string; description: string }> = {
      pending: { 
        color: 'from-yellow-500/20 to-orange-500/20 border-yellow-500/30', 
        icon: Clock, 
        label: 'Form Pending',
        description: 'Please fill out the form below to complete your profile verification.'
      },
      submitted: { 
        color: 'from-blue-500/20 to-cyan-500/20 border-blue-500/30', 
        icon: Send, 
        label: 'Submitted',
        description: 'Your form has been submitted and is waiting for admin review.'
      },
      under_review: { 
        color: 'from-purple-500/20 to-pink-500/20 border-purple-500/30', 
        icon: Eye, 
        label: 'Under Review',
        description: 'Admin is currently reviewing your form. You will be notified once processed.'
      },
      approved: { 
        color: 'from-green-500/20 to-emerald-500/20 border-green-500/30', 
        icon: CheckCircle, 
        label: 'Approved',
        description: 'Congratulations! Your form has been approved. You now have full access.'
      },
      rejected: { 
        color: 'from-red-500/20 to-rose-500/20 border-red-500/30', 
        icon: XCircle, 
        label: 'Rejected',
        description: 'Your form was rejected. Please review the feedback and resubmit.'
      }
    };
    return statusConfig[status] || statusConfig.pending;
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="min-h-[60vh] flex items-center justify-center">
          <div className="text-center">
            <Loader className="w-12 h-12 text-purple-400 mx-auto animate-spin mb-4" />
            <p className="text-gray-400">Loading form...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (!hasActiveForm) {
    return (
      <DashboardLayout>
        <div className="min-h-[60vh] flex items-center justify-center">
          <Card className="max-w-md w-full glass-morphism border-white/10">
            <CardContent className="p-8 text-center">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-gray-500/20 to-slate-500/20 flex items-center justify-center mx-auto mb-6">
                <FileSignature className="w-10 h-10 text-gray-400" />
              </div>
              <h2 className="text-xl font-bold text-white mb-2">No Form Available</h2>
              <p className="text-gray-400 mb-6">
                Admin has not sent you a label completion form yet. Please wait or contact support if you believe this is an error.
              </p>
              <Button onClick={() => navigate('/dashboard')} variant="outline" className="border-white/20">
                Back to Dashboard
              </Button>
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    );
  }

  const statusInfo = getStatusInfo(formRequest?.status || 'pending');
  const StatusIcon = statusInfo.icon;
  const isEditable = formRequest?.status === 'pending' || formRequest?.status === 'rejected';

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6 pb-20">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="relative inline-block">
            <div className="absolute inset-0 bg-gradient-to-r from-purple-500/30 to-cyan-500/30 rounded-full blur-xl" />
            <div className="relative w-20 h-20 rounded-full bg-gradient-to-br from-purple-500 to-cyan-600 flex items-center justify-center mx-auto mb-4 animate-pulse">
              <FileSignature className="w-10 h-10 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">
            <span className="bg-gradient-to-r from-purple-400 via-cyan-400 to-purple-400 bg-clip-text text-transparent animate-gradient-x">
              Label Completion Form
            </span>
          </h1>
          <p className="text-gray-400">Complete your profile for verification</p>
        </div>

        {/* Status Card */}
        <Card className={`bg-gradient-to-r ${statusInfo.color} overflow-hidden`}>
          <div className={`h-1 bg-gradient-to-r ${
            formRequest?.status === 'approved' ? 'from-green-500 to-emerald-500' :
            formRequest?.status === 'rejected' ? 'from-red-500 to-rose-500' :
            formRequest?.status === 'submitted' || formRequest?.status === 'under_review' ? 'from-blue-500 to-cyan-500' :
            'from-yellow-500 to-orange-500'
          } animate-pulse`} />
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-xl bg-white/10 flex items-center justify-center flex-shrink-0">
                <StatusIcon className="w-7 h-7 text-white" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="text-lg font-bold text-white">{statusInfo.label}</h3>
                  {formRequest?.status === 'approved' && (
                    <Badge className="bg-green-500/30 text-green-300 animate-bounce">
                      <Star className="w-3 h-3 mr-1" /> Verified
                    </Badge>
                  )}
                </div>
                <p className="text-gray-300 text-sm">{statusInfo.description}</p>
                
                {formRequest?.rejection_reason && (
                  <div className="mt-4 p-3 bg-red-500/20 rounded-lg border border-red-500/30">
                    <p className="text-sm text-red-300 flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                      <span><strong>Rejection Reason:</strong> {formRequest.rejection_reason}</span>
                    </p>
                  </div>
                )}
                
                {formRequest?.form_sent_at && (
                  <p className="text-xs text-gray-400 mt-3">
                    Form sent on: {new Date(formRequest.form_sent_at * 1000).toLocaleDateString('en-IN', {
                      day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
                    })}
                  </p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Form Sections */}
        {isEditable ? (
          <div className="space-y-4">
            {/* Codes & Identifiers Section */}
            <Card className="glass-morphism border-white/10 overflow-hidden">
              <button 
                onClick={() => toggleSection('codes')}
                className="w-full p-4 flex items-center justify-between text-left hover:bg-white/5 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500/30 to-pink-500/30 flex items-center justify-center">
                    <Key className="w-5 h-5 text-purple-400" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-white">Codes & Identifiers</h4>
                    <p className="text-xs text-gray-400">Artist code, KYC code, ISRC, UPC</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className="bg-purple-500/20 text-purple-400 text-xs">Required</Badge>
                  {expandedSections.codes ? <ChevronUp className="w-5 h-5 text-gray-400" /> : <ChevronDown className="w-5 h-5 text-gray-400" />}
                </div>
              </button>
              {expandedSections.codes && (
                <CardContent className="pt-0 p-6 border-t border-white/10">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-gray-300 flex items-center gap-2">
                        <Key className="w-4 h-4 text-purple-400" /> Artist Code *
                      </Label>
                      <Input
                        value={formData.artist_code}
                        onChange={(e) => handleInputChange('artist_code', e.target.value)}
                        placeholder="e.g., ART-12345"
                        className="bg-white/5 border-white/10 font-mono"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-gray-300 flex items-center gap-2">
                        <Fingerprint className="w-4 h-4 text-blue-400" /> KYC Code *
                      </Label>
                      <Input
                        value={formData.kyc_code}
                        onChange={(e) => handleInputChange('kyc_code', e.target.value)}
                        placeholder="e.g., KYC-67890"
                        className="bg-white/5 border-white/10 font-mono"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-gray-300 flex items-center gap-2">
                        <Building className="w-4 h-4 text-yellow-400" /> Label Code
                      </Label>
                      <Input
                        value={formData.label_code}
                        onChange={(e) => handleInputChange('label_code', e.target.value)}
                        placeholder="e.g., LBL-11111"
                        className="bg-white/5 border-white/10 font-mono"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-gray-300 flex items-center gap-2">
                        <Building2 className="w-4 h-4 text-pink-400" /> Distributor Name
                      </Label>
                      <Input
                        value={formData.distributor_name}
                        disabled
                        className="bg-purple-500/20 border-purple-500/30 text-purple-300 font-semibold cursor-not-allowed"
                      />
                      <p className="text-xs text-gray-500 flex items-center gap-1">
                        <Shield className="w-3 h-3" /> Automatically assigned - cannot be changed
                      </p>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-gray-300">Primary Genre</Label>
                      <Select value={formData.primary_genre} onValueChange={(v) => handleInputChange('primary_genre', v)}>
                        <SelectTrigger className="bg-white/5 border-white/10">
                          <SelectValue placeholder="Select genre" />
                        </SelectTrigger>
                        <SelectContent className="bg-slate-900 border-white/10">
                          {GENRES.map(genre => (
                            <SelectItem key={genre} value={genre}>{genre}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-gray-300">Secondary Genre</Label>
                      <Select value={formData.secondary_genre} onValueChange={(v) => handleInputChange('secondary_genre', v)}>
                        <SelectTrigger className="bg-white/5 border-white/10">
                          <SelectValue placeholder="Select genre" />
                        </SelectTrigger>
                        <SelectContent className="bg-slate-900 border-white/10">
                          {GENRES.map(genre => (
                            <SelectItem key={genre} value={genre}>{genre}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-gray-300">Language</Label>
                      <Select value={formData.language} onValueChange={(v) => handleInputChange('language', v)}>
                        <SelectTrigger className="bg-white/5 border-white/10">
                          <SelectValue placeholder="Select language" />
                        </SelectTrigger>
                        <SelectContent className="bg-slate-900 border-white/10">
                          {LANGUAGES.map(lang => (
                            <SelectItem key={lang} value={lang}>{lang}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-gray-300">Country</Label>
                      <Select value={formData.country} onValueChange={(v) => handleInputChange('country', v)}>
                        <SelectTrigger className="bg-white/5 border-white/10">
                          <SelectValue placeholder="Select country" />
                        </SelectTrigger>
                        <SelectContent className="bg-slate-900 border-white/10">
                          {COUNTRIES.map(country => (
                            <SelectItem key={country} value={country}>{country}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </CardContent>
              )}
            </Card>

            {/* Social & Contact Section */}
            <Card className="glass-morphism border-white/10 overflow-hidden">
              <button 
                onClick={() => toggleSection('social')}
                className="w-full p-4 flex items-center justify-between text-left hover:bg-white/5 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-cyan-500/30 to-blue-500/30 flex items-center justify-center">
                    <Globe className="w-5 h-5 text-cyan-400" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-white">Social & Contact</h4>
                    <p className="text-xs text-gray-400">Website, social media, phone</p>
                  </div>
                </div>
                {expandedSections.social ? <ChevronUp className="w-5 h-5 text-gray-400" /> : <ChevronDown className="w-5 h-5 text-gray-400" />}
              </button>
              {expandedSections.social && (
                <CardContent className="pt-0 p-6 border-t border-white/10">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-gray-300">Website URL</Label>
                      <Input
                        value={formData.website_url}
                        onChange={(e) => handleInputChange('website_url', e.target.value)}
                        placeholder="https://example.com"
                        className="bg-white/5 border-white/10"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-gray-300">Spotify URL</Label>
                      <Input
                        value={formData.spotify_url}
                        onChange={(e) => handleInputChange('spotify_url', e.target.value)}
                        placeholder="https://open.spotify.com/artist/..."
                        className="bg-white/5 border-white/10"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-gray-300">YouTube URL</Label>
                      <Input
                        value={formData.youtube_url}
                        onChange={(e) => handleInputChange('youtube_url', e.target.value)}
                        placeholder="https://youtube.com/@..."
                        className="bg-white/5 border-white/10"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-gray-300">Instagram URL</Label>
                      <Input
                        value={formData.instagram_url}
                        onChange={(e) => handleInputChange('instagram_url', e.target.value)}
                        placeholder="https://instagram.com/..."
                        className="bg-white/5 border-white/10"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-gray-300">Facebook URL</Label>
                      <Input
                        value={formData.facebook_url}
                        onChange={(e) => handleInputChange('facebook_url', e.target.value)}
                        placeholder="https://facebook.com/..."
                        className="bg-white/5 border-white/10"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-gray-300">Twitter/X URL</Label>
                      <Input
                        value={formData.twitter_url}
                        onChange={(e) => handleInputChange('twitter_url', e.target.value)}
                        placeholder="https://twitter.com/..."
                        className="bg-white/5 border-white/10"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-gray-300 flex items-center gap-2">
                        <Phone className="w-4 h-4 text-green-400" /> Phone Number
                      </Label>
                      <Input
                        value={formData.phone_number}
                        onChange={(e) => handleInputChange('phone_number', e.target.value)}
                        placeholder="+91 9876543210"
                        className="bg-white/5 border-white/10"
                      />
                    </div>
                  </div>
                  <div className="mt-4 space-y-2">
                    <Label className="text-gray-300">Bio / About</Label>
                    <Textarea
                      value={formData.bio}
                      onChange={(e) => handleInputChange('bio', e.target.value)}
                      placeholder="Tell us about yourself or your label..."
                      className="bg-white/5 border-white/10 min-h-[100px]"
                    />
                  </div>
                </CardContent>
              )}
            </Card>

            {/* Banking & Tax Section */}
            <Card className="glass-morphism border-white/10 overflow-hidden">
              <button 
                onClick={() => toggleSection('banking')}
                className="w-full p-4 flex items-center justify-between text-left hover:bg-white/5 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-green-500/30 to-emerald-500/30 flex items-center justify-center">
                    <CreditCard className="w-5 h-5 text-green-400" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-white">Banking & Tax Details</h4>
                    <p className="text-xs text-gray-400">Payment information for royalties</p>
                  </div>
                </div>
                {expandedSections.banking ? <ChevronUp className="w-5 h-5 text-gray-400" /> : <ChevronDown className="w-5 h-5 text-gray-400" />}
              </button>
              {expandedSections.banking && (
                <CardContent className="pt-0 p-6 border-t border-white/10">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-gray-300">Bank Name</Label>
                      <Input
                        value={formData.bank_name}
                        onChange={(e) => handleInputChange('bank_name', e.target.value)}
                        placeholder="e.g., State Bank of India"
                        className="bg-white/5 border-white/10"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-gray-300">Account Holder Name</Label>
                      <Input
                        value={formData.bank_account_name}
                        onChange={(e) => handleInputChange('bank_account_name', e.target.value)}
                        placeholder="Full name as per bank"
                        className="bg-white/5 border-white/10"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-gray-300">Account Number</Label>
                      <Input
                        value={formData.bank_account_number}
                        onChange={(e) => handleInputChange('bank_account_number', e.target.value)}
                        placeholder="Enter account number"
                        className="bg-white/5 border-white/10 font-mono"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-gray-300">IFSC Code</Label>
                      <Input
                        value={formData.bank_ifsc}
                        onChange={(e) => handleInputChange('bank_ifsc', e.target.value.toUpperCase())}
                        placeholder="e.g., SBIN0001234"
                        className="bg-white/5 border-white/10 font-mono uppercase"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-gray-300">UPI ID</Label>
                      <Input
                        value={formData.upi_id}
                        onChange={(e) => handleInputChange('upi_id', e.target.value)}
                        placeholder="e.g., name@upi"
                        className="bg-white/5 border-white/10"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-gray-300">Bank Branch</Label>
                      <Input
                        value={formData.bank_branch}
                        onChange={(e) => handleInputChange('bank_branch', e.target.value)}
                        placeholder="e.g., Main Branch"
                        className="bg-white/5 border-white/10"
                      />
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <Label className="text-gray-300">GST Number (Optional)</Label>
                      <Input
                        value={formData.gst_number}
                        onChange={(e) => handleInputChange('gst_number', e.target.value.toUpperCase())}
                        placeholder="e.g., 22AAAAA0000A1Z5"
                        className="bg-white/5 border-white/10 font-mono uppercase"
                      />
                    </div>
                  </div>
                </CardContent>
              )}
            </Card>

            {/* Address & Emergency Contact Section */}
            <Card className="glass-morphism border-white/10 overflow-hidden">
              <button 
                onClick={() => toggleSection('address')}
                className="w-full p-4 flex items-center justify-between text-left hover:bg-white/5 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-orange-500/30 to-amber-500/30 flex items-center justify-center">
                    <Home className="w-5 h-5 text-orange-400" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-white">Address & Emergency Contact</h4>
                    <p className="text-xs text-gray-400">Complete address and emergency details</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className="bg-orange-500/20 text-orange-400 text-xs">Important</Badge>
                  {expandedSections.address ? <ChevronUp className="w-5 h-5 text-gray-400" /> : <ChevronDown className="w-5 h-5 text-gray-400" />}
                </div>
              </button>
              {expandedSections.address && (
                <CardContent className="pt-0 p-6 border-t border-white/10">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2 md:col-span-2">
                      <Label className="text-gray-300 flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-orange-400" /> Address Line 1
                      </Label>
                      <Input
                        value={formData.address_line1}
                        onChange={(e) => handleInputChange('address_line1', e.target.value)}
                        placeholder="House/Flat no., Building name, Street"
                        className="bg-white/5 border-white/10"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-gray-300">Address Line 2</Label>
                      <Input
                        value={formData.address_line2}
                        onChange={(e) => handleInputChange('address_line2', e.target.value)}
                        placeholder="Area, Locality"
                        className="bg-white/5 border-white/10"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-gray-300">City</Label>
                      <Input
                        value={formData.city}
                        onChange={(e) => handleInputChange('city', e.target.value)}
                        placeholder="e.g., Mumbai"
                        className="bg-white/5 border-white/10"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-gray-300">State</Label>
                      <Input
                        value={formData.state}
                        onChange={(e) => handleInputChange('state', e.target.value)}
                        placeholder="e.g., Maharashtra"
                        className="bg-white/5 border-white/10"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-gray-300">PIN Code</Label>
                      <Input
                        value={formData.pincode}
                        onChange={(e) => handleInputChange('pincode', e.target.value)}
                        placeholder="e.g., 400001"
                        className="bg-white/5 border-white/10 font-mono"
                        maxLength={6}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-gray-300">WhatsApp Number</Label>
                      <Input
                        value={formData.whatsapp_number}
                        onChange={(e) => handleInputChange('whatsapp_number', e.target.value)}
                        placeholder="+91 9876543210"
                        className="bg-white/5 border-white/10"
                      />
                    </div>
                  </div>
                  <div className="mt-6 p-4 bg-red-500/10 rounded-lg border border-red-500/30">
                    <p className="text-sm font-semibold text-red-300 mb-3 flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4" /> Emergency Contact
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label className="text-gray-300 text-xs">Emergency Contact Name</Label>
                        <Input
                          value={formData.emergency_contact_name}
                          onChange={(e) => handleInputChange('emergency_contact_name', e.target.value)}
                          placeholder="Full name"
                          className="bg-white/5 border-white/10 text-sm"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-gray-300 text-xs">Emergency Contact Number</Label>
                        <Input
                          value={formData.emergency_contact_number}
                          onChange={(e) => handleInputChange('emergency_contact_number', e.target.value)}
                          placeholder="+91 9876543210"
                          className="bg-white/5 border-white/10 text-sm"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-gray-300 text-xs">Relationship</Label>
                        <Input
                          value={formData.emergency_contact_relation}
                          onChange={(e) => handleInputChange('emergency_contact_relation', e.target.value)}
                          placeholder="e.g., Spouse, Parent"
                          className="bg-white/5 border-white/10 text-sm"
                        />
                      </div>
                    </div>
                  </div>
                </CardContent>
              )}
            </Card>

            {/* Terms & Conditions */}
            <Card className="glass-morphism border-purple-500/30">
              <CardContent className="p-6">
                <div className="flex items-start gap-3">
                  <Checkbox
                    id="terms"
                    checked={formData.terms_agreed}
                    onCheckedChange={(checked) => handleInputChange('terms_agreed', checked as boolean)}
                    className="mt-1"
                  />
                  <div className="flex-1">
                    <label htmlFor="terms" className="text-white text-sm cursor-pointer">
                      I agree to the <span className="text-purple-400 font-semibold">Terms & Conditions</span> and confirm that all information provided is accurate and complete. *
                    </label>
                    <p className="text-xs text-gray-400 mt-2">
                      By submitting this form, you certify that you are authorized to provide this information and agree to Royal Banjara Studio's policies.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Terms & Conditions */}
            <Card className="glass-morphism border-purple-500/30">
              <CardContent className="p-6">
                <div className="flex items-start gap-3">
                  <Checkbox
                    id="terms"
                    checked={formData.terms_agreed}
                    onCheckedChange={(checked) => handleInputChange('terms_agreed', checked as boolean)}
                    className="mt-1"
                  />
                  <div className="flex-1">
                    <label htmlFor="terms" className="text-white text-sm cursor-pointer">
                      I agree to the <span className="text-purple-400 font-semibold">Terms & Conditions</span> and confirm that all information provided is accurate and complete. *
                    </label>
                    <p className="text-xs text-gray-400 mt-2">
                      By submitting this form, you certify that you are authorized to provide this information and agree to Royal Banjara Studio's policies.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Submit Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-4">
              <Button
                onClick={handleSaveDraft}
                variant="outline"
                disabled={saving}
                className="flex-1 border-white/20 hover:bg-white/10"
              >
                {saving ? <Loader className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                Save Draft
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={saving}
                className="flex-1 bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-700 hover:to-cyan-700"
              >
                {saving ? <Loader className="w-4 h-4 animate-spin mr-2" /> : <Send className="w-4 h-4 mr-2" />}
                Submit for Approval
              </Button>
            </div>
          </div>
        ) : (
          /* Read-only View for non-editable status */
          <Card className="glass-morphism border-white/10">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Eye className="w-5 h-5 text-cyan-400" />
                Submitted Information
              </CardTitle>
              <CardDescription className="text-gray-400">
                Your form has been submitted. You cannot edit it while it's being reviewed.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {formData.artist_code && (
                  <div className="p-3 bg-purple-500/10 rounded-lg border border-purple-500/30">
                    <p className="text-xs text-gray-400 mb-1">Artist Code</p>
                    <p className="text-white font-mono font-bold">{formData.artist_code}</p>
                  </div>
                )}
                {formData.kyc_code && (
                  <div className="p-3 bg-blue-500/10 rounded-lg border border-blue-500/30">
                    <p className="text-xs text-gray-400 mb-1">KYC Code</p>
                    <p className="text-white font-mono font-bold">{formData.kyc_code}</p>
                  </div>
                )}
                {formData.label_code && (
                  <div className="p-3 bg-yellow-500/10 rounded-lg border border-yellow-500/30">
                    <p className="text-xs text-gray-400 mb-1">Label Code</p>
                    <p className="text-white font-mono font-bold">{formData.label_code}</p>
                  </div>
                )}
                {formData.primary_genre && (
                  <div className="p-3 bg-green-500/10 rounded-lg border border-green-500/30">
                    <p className="text-xs text-gray-400 mb-1">Primary Genre</p>
                    <p className="text-white font-bold">{formData.primary_genre}</p>
                  </div>
                )}
                {formData.language && (
                  <div className="p-3 bg-cyan-500/10 rounded-lg border border-cyan-500/30">
                    <p className="text-xs text-gray-400 mb-1">Language</p>
                    <p className="text-white font-bold">{formData.language}</p>
                  </div>
                )}
                {formData.country && (
                  <div className="p-3 bg-pink-500/10 rounded-lg border border-pink-500/30">
                    <p className="text-xs text-gray-400 mb-1">Country</p>
                    <p className="text-white font-bold">{formData.country}</p>
                  </div>
                )}
              </div>
              
              {formRequest?.status === 'rejected' && (
                <Button
                  onClick={() => checkFormAccess()}
                  className="mt-6 w-full bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700"
                >
                  <Sparkles className="w-4 h-4 mr-2" />
                  Edit and Resubmit Form
                </Button>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
