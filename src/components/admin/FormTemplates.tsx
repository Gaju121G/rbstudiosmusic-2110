// @ts-nocheck
import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  FileText, FileSignature, ClipboardList, Award, Shield, User,
  CreditCard, Building2, Music, Globe, Phone, Mail, CheckCircle,
  Sparkles, Crown, Zap, Star, Copy, Plus, Gift, Video, Radio,
  Album, Disc, Headphones, RadioIcon, Podcast, Megaphone,
  TrendingUp, DollarSign, Target, Users, Calendar, MapPin,
  Briefcase, GraduationCap, Code, Wrench, Settings, Trophy,
  AlertCircle, Film, Mic, Brush, PenTool
} from 'lucide-react';

interface FormTemplate {
  id: string;
  name: string;
  type: string;
  description: string;
  icon: React.ElementType;
  color: string;
  fields: FormField[];
  tags: string[];
}

interface FormField {
  id: string;
  label: string;
  type: 'text' | 'email' | 'phone' | 'textarea' | 'select' | 'checkbox' | 'file' | 'date' | 'number';
  required: boolean;
  placeholder?: string;
  options?: string[];
}

interface FormTemplatesProps {
  onSelectTemplate: (template: FormTemplate) => void;
}

export default function FormTemplates({ onSelectTemplate }: FormTemplatesProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const templates: FormTemplate[] = [
    {
      id: 'kyc-basic',
      name: 'KYC Basic Verification',
      type: 'kyc',
      description: 'Basic identity verification form for artists and labels',
      icon: Shield,
      color: 'from-blue-500 to-cyan-500',
      tags: ['verification', 'identity', 'required'],
      fields: [
        { id: 'full_name', label: 'Full Legal Name', type: 'text', required: true, placeholder: 'As per government ID' },
        { id: 'email', label: 'Email Address', type: 'email', required: true, placeholder: 'your@email.com' },
        { id: 'phone', label: 'Phone Number', type: 'phone', required: true, placeholder: '+91 XXXXXXXXXX' },
        { id: 'dob', label: 'Date of Birth', type: 'date', required: true },
        { id: 'address', label: 'Full Address', type: 'textarea', required: true, placeholder: 'Enter your complete address' },
        { id: 'id_type', label: 'ID Type', type: 'select', required: true, options: ['Aadhar Card', 'PAN Card', 'Passport', 'Driving License'] },
        { id: 'id_number', label: 'ID Number', type: 'text', required: true, placeholder: 'Enter ID number' },
        { id: 'id_upload', label: 'Upload ID Document', type: 'file', required: true }
      ]
    },
    {
      id: 'kyc-advanced',
      name: 'KYC Advanced Verification',
      type: 'kyc',
      description: 'Complete verification with bank details and business info',
      icon: FileSignature,
      color: 'from-indigo-500 to-purple-500',
      tags: ['verification', 'banking', 'business', 'premium'],
      fields: [
        { id: 'full_name', label: 'Full Legal Name', type: 'text', required: true },
        { id: 'email', label: 'Email Address', type: 'email', required: true },
        { id: 'phone', label: 'Phone Number', type: 'phone', required: true },
        { id: 'pan_number', label: 'PAN Number', type: 'text', required: true, placeholder: 'ABCDE1234F' },
        { id: 'aadhar_number', label: 'Aadhar Number', type: 'text', required: true, placeholder: 'XXXX XXXX XXXX' },
        { id: 'bank_name', label: 'Bank Name', type: 'text', required: true },
        { id: 'account_number', label: 'Bank Account Number', type: 'text', required: true },
        { id: 'ifsc_code', label: 'IFSC Code', type: 'text', required: true },
        { id: 'gst_number', label: 'GST Number (Optional)', type: 'text', required: false },
        { id: 'business_address', label: 'Business Address', type: 'textarea', required: true },
        { id: 'terms', label: 'I agree to Terms & Conditions', type: 'checkbox', required: true }
      ]
    },
    {
      id: 'artist-agreement',
      name: 'Artist Distribution Agreement',
      type: 'agreement',
      description: 'Standard distribution agreement for artists',
      icon: Award,
      color: 'from-purple-500 to-pink-500',
      tags: ['contract', 'legal', 'distribution'],
      fields: [
        { id: 'artist_name', label: 'Artist/Stage Name', type: 'text', required: true },
        { id: 'legal_name', label: 'Legal Name', type: 'text', required: true },
        { id: 'email', label: 'Email Address', type: 'email', required: true },
        { id: 'phone', label: 'Contact Number', type: 'phone', required: true },
        { id: 'address', label: 'Permanent Address', type: 'textarea', required: true },
        { id: 'royalty_split', label: 'Agreed Royalty Split (%)', type: 'number', required: true, placeholder: '70' },
        { id: 'exclusive', label: 'Exclusive Distribution', type: 'select', required: true, options: ['Yes', 'No'] },
        { id: 'terms_accept', label: 'I accept the Distribution Agreement Terms', type: 'checkbox', required: true },
        { id: 'signature_date', label: 'Date of Agreement', type: 'date', required: true }
      ]
    },
    {
      id: 'label-agreement',
      name: 'Label Partnership Agreement',
      type: 'agreement',
      description: 'Partnership agreement for record labels',
      icon: Building2,
      color: 'from-orange-500 to-amber-500',
      tags: ['contract', 'legal', 'label', 'premium'],
      fields: [
        { id: 'label_name', label: 'Label Name', type: 'text', required: true },
        { id: 'owner_name', label: 'Owner/Director Name', type: 'text', required: true },
        { id: 'business_email', label: 'Business Email', type: 'email', required: true },
        { id: 'phone', label: 'Business Phone', type: 'phone', required: true },
        { id: 'registration_number', label: 'Business Registration Number', type: 'text', required: false },
        { id: 'business_type', label: 'Business Type', type: 'select', required: true, options: ['Sole Proprietorship', 'Partnership', 'Private Limited', 'LLP', 'Other'] },
        { id: 'catalog_size', label: 'Current Catalog Size', type: 'number', required: true },
        { id: 'artist_count', label: 'Number of Artists', type: 'number', required: true },
        { id: 'office_address', label: 'Office Address', type: 'textarea', required: true },
        { id: 'agreement_accept', label: 'I accept the Label Partnership Terms', type: 'checkbox', required: true }
      ]
    },
    {
      id: 'tax-w9',
      name: 'Tax Information Form (W-9)',
      type: 'tax',
      description: 'Tax information for royalty payments',
      icon: ClipboardList,
      color: 'from-green-500 to-emerald-500',
      tags: ['tax', 'financial', 'required'],
      fields: [
        { id: 'legal_name', label: 'Legal Name', type: 'text', required: true },
        { id: 'business_name', label: 'Business Name (if different)', type: 'text', required: false },
        { id: 'tax_classification', label: 'Tax Classification', type: 'select', required: true, options: ['Individual', 'Sole Proprietorship', 'Partnership', 'Corporation', 'LLC'] },
        { id: 'pan_number', label: 'PAN Number', type: 'text', required: true },
        { id: 'tan_number', label: 'TAN Number (if applicable)', type: 'text', required: false },
        { id: 'address', label: 'Address', type: 'textarea', required: true },
        { id: 'city', label: 'City', type: 'text', required: true },
        { id: 'state', label: 'State', type: 'text', required: true },
        { id: 'pincode', label: 'PIN Code', type: 'text', required: true },
        { id: 'certification', label: 'I certify that the information provided is correct', type: 'checkbox', required: true }
      ]
    },
    {
      id: 'profile-update',
      name: 'Artist Profile Update',
      type: 'profile',
      description: 'Update artist information for streaming platforms',
      icon: User,
      color: 'from-yellow-500 to-orange-500',
      tags: ['profile', 'update', 'social'],
      fields: [
        { id: 'artist_name', label: 'Artist Name', type: 'text', required: true },
        { id: 'bio', label: 'Artist Bio (250 words max)', type: 'textarea', required: true, placeholder: 'Tell your story...' },
        { id: 'genre', label: 'Primary Genre', type: 'select', required: true, options: ['Pop', 'Hip-Hop', 'Rock', 'Electronic', 'Folk', 'Classical', 'Banjara', 'Bollywood', 'Other'] },
        { id: 'secondary_genre', label: 'Secondary Genre', type: 'select', required: false, options: ['Pop', 'Hip-Hop', 'Rock', 'Electronic', 'Folk', 'Classical', 'Banjara', 'Bollywood', 'Other'] },
        { id: 'instagram', label: 'Instagram URL', type: 'text', required: false, placeholder: 'https://instagram.com/...' },
        { id: 'youtube', label: 'YouTube Channel URL', type: 'text', required: false, placeholder: 'https://youtube.com/...' },
        { id: 'spotify', label: 'Spotify Artist URL', type: 'text', required: false },
        { id: 'website', label: 'Official Website', type: 'text', required: false },
        { id: 'profile_photo', label: 'Profile Photo', type: 'file', required: false }
      ]
    },
    {
      id: 'vevo-application',
      name: 'VEVO Channel Application',
      type: 'verification',
      description: 'Application for official VEVO artist channel',
      icon: Star,
      color: 'from-red-500 to-pink-500',
      tags: ['vevo', 'youtube', 'premium', 'verification'],
      fields: [
        { id: 'artist_name', label: 'Official Artist Name', type: 'text', required: true },
        { id: 'youtube_channel', label: 'Current YouTube Channel URL', type: 'text', required: true },
        { id: 'subscriber_count', label: 'Current Subscribers', type: 'number', required: true },
        { id: 'total_views', label: 'Total Channel Views', type: 'number', required: true },
        { id: 'music_video_count', label: 'Number of Music Videos', type: 'number', required: true },
        { id: 'spotify_monthly', label: 'Spotify Monthly Listeners', type: 'number', required: false },
        { id: 'instagram_followers', label: 'Instagram Followers', type: 'number', required: false },
        { id: 'why_vevo', label: 'Why do you want a VEVO channel?', type: 'textarea', required: true },
        { id: 'vevo_terms', label: 'I agree to VEVO Channel Terms', type: 'checkbox', required: true }
      ]
    },
    {
      id: 'copyright-registration',
      name: 'Copyright Registration',
      type: 'verification',
      description: 'Register copyright for your original music',
      icon: Shield,
      color: 'from-cyan-500 to-blue-500',
      tags: ['copyright', 'legal', 'protection'],
      fields: [
        { id: 'song_title', label: 'Song Title', type: 'text', required: true },
        { id: 'composer_name', label: 'Composer Name', type: 'text', required: true },
        { id: 'lyricist_name', label: 'Lyricist Name', type: 'text', required: true },
        { id: 'producer_name', label: 'Producer Name', type: 'text', required: false },
        { id: 'creation_date', label: 'Date of Creation', type: 'date', required: true },
        { id: 'first_release', label: 'First Release Date', type: 'date', required: false },
        { id: 'ownership', label: 'Ownership Declaration', type: 'textarea', required: true, placeholder: 'Declare your ownership of this work...' },
        { id: 'audio_file', label: 'Audio File', type: 'file', required: true },
        { id: 'declaration', label: 'I declare this is my original work', type: 'checkbox', required: true }
      ]
    },
    {
      id: 'payment-setup',
      name: 'Payment Setup Form',
      type: 'general',
      description: 'Set up payment method for royalty withdrawals',
      icon: CreditCard,
      color: 'from-emerald-500 to-teal-500',
      tags: ['payment', 'banking', 'withdrawal'],
      fields: [
        { id: 'account_holder', label: 'Account Holder Name', type: 'text', required: true },
        { id: 'account_number', label: 'Bank Account Number', type: 'text', required: true },
        { id: 'confirm_account', label: 'Confirm Account Number', type: 'text', required: true },
        { id: 'bank_name', label: 'Bank Name', type: 'text', required: true },
        { id: 'branch_name', label: 'Branch Name', type: 'text', required: true },
        { id: 'ifsc_code', label: 'IFSC Code', type: 'text', required: true },
        { id: 'account_type', label: 'Account Type', type: 'select', required: true, options: ['Savings', 'Current'] },
        { id: 'upi_id', label: 'UPI ID (Optional)', type: 'text', required: false, placeholder: 'yourname@upi' },
        { id: 'passbook', label: 'Passbook/Cancelled Cheque', type: 'file', required: true },
        { id: 'confirm_details', label: 'I confirm my bank details are correct', type: 'checkbox', required: true }
      ]
    },
    {
      id: 'feedback-form',
      name: 'Feedback & Suggestions',
      type: 'general',
      description: 'Collect feedback from artists and labels',
      icon: Gift,
      color: 'from-pink-500 to-rose-500',
      tags: ['feedback', 'survey', 'improvement'],
      fields: [
        { id: 'name', label: 'Your Name', type: 'text', required: false },
        { id: 'email', label: 'Email (Optional)', type: 'email', required: false },
        { id: 'rating', label: 'Overall Experience (1-10)', type: 'number', required: true },
        { id: 'liked', label: 'What do you like most?', type: 'textarea', required: false },
        { id: 'improvement', label: 'Areas for Improvement', type: 'textarea', required: false },
        { id: 'feature_request', label: 'Feature Request', type: 'textarea', required: false },
        { id: 'recommend', label: 'Would you recommend us?', type: 'select', required: true, options: ['Definitely Yes', 'Probably Yes', 'Not Sure', 'Probably No', 'Definitely No'] }
      ]
    },
    {
      id: 'feedback-form',
      name: 'Feedback & Suggestions',
      type: 'general',
      description: 'Collect feedback from artists and labels',
      icon: Gift,
      color: 'from-pink-500 to-rose-500',
      tags: ['feedback', 'survey', 'improvement'],
      fields: [
        { id: 'name', label: 'Your Name', type: 'text', required: false },
        { id: 'email', label: 'Email (Optional)', type: 'email', required: false },
        { id: 'rating', label: 'Overall Experience (1-10)', type: 'number', required: true },
        { id: 'liked', label: 'What do you like most?', type: 'textarea', required: false },
        { id: 'improvement', label: 'Areas for Improvement', type: 'textarea', required: false },
        { id: 'feature_request', label: 'Feature Request', type: 'textarea', required: false },
        { id: 'recommend', label: 'Would you recommend us?', type: 'select', required: true, options: ['Definitely Yes', 'Probably Yes', 'Not Sure', 'Probably No', 'Definitely No'] }
      ]
    },
    // NEW TEMPLATES ADDED BELOW
    {
      id: 'music-submission',
      name: 'Music Submission Form',
      type: 'general',
      description: 'Submit new music for distribution consideration',
      icon: Music,
      color: 'from-violet-500 to-purple-500',
      tags: ['music', 'submission', 'distribution'],
      fields: [
        { id: 'song_title', label: 'Song Title', type: 'text', required: true },
        { id: 'artist_name', label: 'Artist Name', type: 'text', required: true },
        { id: 'genre', label: 'Genre', type: 'select', required: true, options: ['Pop', 'Hip-Hop', 'Rock', 'Electronic', 'Folk', 'Classical', 'Banjara', 'Bollywood', 'Other'] },
        { id: 'release_date', label: 'Planned Release Date', type: 'date', required: true },
        { id: 'featuring_artists', label: 'Featuring Artists (if any)', type: 'text', required: false },
        { id: 'producer_name', label: 'Producer Name', type: 'text', required: false },
        { id: 'lyricist_name', label: 'Lyricist Name', type: 'text', required: false },
        { id: 'composer_name', label: 'Composer Name', type: 'text', required: false },
        { id: 'language', label: 'Language', type: 'select', required: true, options: ['Hindi', 'English', 'Punjabi', 'Marathi', 'Telugu', 'Tamil', 'Banjara', 'Other'] },
        { id: 'explicit_content', label: 'Contains Explicit Content?', type: 'select', required: true, options: ['Yes', 'No'] },
        { id: 'cover_art', label: 'Upload Cover Art (3000x3000px)', type: 'file', required: true },
        { id: 'audio_file', label: 'Upload Audio File (WAV/FLAC)', type: 'file', required: true },
        { id: 'additional_notes', label: 'Additional Notes', type: 'textarea', required: false }
      ]
    },
    {
      id: 'album-submission',
      name: 'Album/EP Submission Form',
      type: 'general',
      description: 'Submit complete album or EP for distribution',
      icon: Album,
      color: 'from-fuchsia-500 to-pink-500',
      tags: ['album', 'ep', 'distribution', 'premium'],
      fields: [
        { id: 'album_title', label: 'Album/EP Title', type: 'text', required: true },
        { id: 'album_type', label: 'Type', type: 'select', required: true, options: ['Album', 'EP', 'Single'] },
        { id: 'artist_name', label: 'Main Artist Name', type: 'text', required: true },
        { id: 'release_date', label: 'Release Date', type: 'date', required: true },
        { id: 'total_tracks', label: 'Number of Tracks', type: 'number', required: true },
        { id: 'genre', label: 'Primary Genre', type: 'select', required: true, options: ['Pop', 'Hip-Hop', 'Rock', 'Electronic', 'Folk', 'Classical', 'Banjara', 'Bollywood', 'Other'] },
        { id: 'upc_code', label: 'UPC Code (if you have)', type: 'text', required: false },
        { id: 'label_name', label: 'Label Name (if applicable)', type: 'text', required: false },
        { id: 'copyright_year', label: 'Copyright Year', type: 'number', required: true },
        { id: 'copyright_holder', label: 'Copyright Holder', type: 'text', required: true },
        { id: 'cover_art', label: 'Album Cover Art (3000x3000px)', type: 'file', required: true },
        { id: 'tracklist', label: 'Tracklist (one per line)', type: 'textarea', required: true }
      ]
    },
    {
      id: 'podcast-submission',
      name: 'Podcast Distribution Form',
      type: 'general',
      description: 'Submit podcast for distribution to platforms',
      icon: Podcast,
      color: 'from-orange-500 to-red-500',
      tags: ['podcast', 'audio', 'distribution'],
      fields: [
        { id: 'podcast_name', label: 'Podcast Name', type: 'text', required: true },
        { id: 'host_name', label: 'Host Name', type: 'text', required: true },
        { id: 'category', label: 'Category', type: 'select', required: true, options: ['Music', 'Comedy', 'Education', 'News', 'Technology', 'Entertainment', 'Other'] },
        { id: 'language', label: 'Primary Language', type: 'select', required: true, options: ['Hindi', 'English', 'Punjabi', 'Marathi', 'Telugu', 'Tamil', 'Banjara', 'Other'] },
        { id: 'episode_count', label: 'Episodes per Month', type: 'number', required: true },
        { id: 'description', label: 'Podcast Description', type: 'textarea', required: true },
        { id: 'cover_art', label: 'Podcast Cover Art (3000x3000px)', type: 'file', required: true },
        { id: 'rss_feed', label: 'Existing RSS Feed (if any)', type: 'text', required: false },
        { id: 'website', label: 'Website URL', type: 'text', required: false },
        { id: 'explicit_content', label: 'Contains Explicit Content?', type: 'select', required: true, options: ['Yes', 'No'] }
      ]
    },
    {
      id: 'video-distribution',
      name: 'Music Video Distribution Form',
      type: 'general',
      description: 'Submit music video for distribution to YouTube and VEVO',
      icon: Video,
      color: 'from-red-500 to-rose-500',
      tags: ['video', 'youtube', 'vevo', 'distribution'],
      fields: [
        { id: 'video_title', label: 'Video Title', type: 'text', required: true },
        { id: 'artist_name', label: 'Artist Name', type: 'text', required: true },
        { id: 'song_title', label: 'Song Title', type: 'text', required: true },
        { id: 'genre', label: 'Genre', type: 'select', required: true, options: ['Pop', 'Hip-Hop', 'Rock', 'Electronic', 'Folk', 'Classical', 'Banjara', 'Bollywood', 'Other'] },
        { id: 'video_description', label: 'Video Description', type: 'textarea', required: true },
        { id: 'video_director', label: 'Video Director', type: 'text', required: false },
        { id: 'producer', label: 'Video Producer', type: 'text', required: false },
        { id: 'release_date', label: 'Release Date', type: 'date', required: true },
        { id: 'thumbnail', label: 'Video Thumbnail (1280x720px)', type: 'file', required: true },
        { id: 'video_file', label: 'Upload Video File', type: 'file', required: true },
        { id: 'platforms', label: 'Select Platforms', type: 'select', required: true, options: ['YouTube Only', 'VEVO', 'YouTube + VEVO', 'Other Platforms'] },
        { id: 'monetization', label: 'Enable Monetization?', type: 'select', required: true, options: ['Yes', 'No'] }
      ]
    },
    {
      id: 'royalty-report-request',
      name: 'Royalty Report Request',
      type: 'general',
      description: 'Request detailed royalty report for specific period',
      icon: TrendingUp,
      color: 'from-green-500 to-emerald-500',
      tags: ['royalty', 'report', 'financial'],
      fields: [
        { id: 'report_type', label: 'Report Type', type: 'select', required: true, options: ['Monthly', 'Quarterly', 'Yearly', 'Custom Range'] },
        { id: 'start_date', label: 'Start Date', type: 'date', required: true },
        { id: 'end_date', label: 'End Date', type: 'date', required: true },
        { id: 'include_platforms', label: 'Include Platforms', type: 'select', required: true, options: ['All Platforms', 'Spotify Only', 'YouTube Only', 'Apple Music Only'] },
        { id: 'report_format', label: 'Report Format', type: 'select', required: true, options: ['PDF', 'Excel', 'CSV'] },
        { id: 'additional_notes', label: 'Additional Requirements', type: 'textarea', required: false }
      ]
    },
    {
      id: 'marketing-request',
      name: 'Marketing & Promotion Request',
      type: 'general',
      description: 'Request marketing support for your release',
      icon: Megaphone,
      color: 'from-yellow-500 to-orange-500',
      tags: ['marketing', 'promotion', 'support'],
      fields: [
        { id: 'release_title', label: 'Release Title', type: 'text', required: true },
        { id: 'release_date', label: 'Release Date', type: 'date', required: true },
        { id: 'marketing_budget', label: 'Marketing Budget (INR)', type: 'number', required: true },
        { id: 'target_audience', label: 'Target Audience', type: 'textarea', required: true },
        { id: 'marketing_goals', label: 'Marketing Goals', type: 'textarea', required: true },
        { id: 'social_media_links', label: 'Social Media Links', type: 'textarea', required: false },
        { id: 'previous_releases', label: 'Previous Releases (if any)', type: 'textarea', required: false },
        { id: 'services_needed', label: 'Services Needed', type: 'select', required: true, options: ['Social Media Campaign', 'Playlist Pitching', 'PR Campaign', 'Full Package', 'Other'] },
        { id: 'special_requirements', label: 'Special Requirements', type: 'textarea', required: false }
      ]
    },
    {
      id: 'content-claim',
      name: 'Content Claim / Copyright Issue',
      type: 'verification',
      description: 'Report copyright infringement or claim content',
      icon: Shield,
      color: 'from-red-600 to-orange-600',
      tags: ['copyright', 'claim', 'legal', 'urgent'],
      fields: [
        { id: 'claim_type', label: 'Claim Type', type: 'select', required: true, options: ['Copyright Infringement', 'Unauthorized Use', 'Stolen Content', 'Other'] },
        { id: 'your_content', label: 'Your Content Link', type: 'text', required: true },
        { id: 'infringing_content', label: 'Infringing Content Link', type: 'text', required: true },
        { id: 'platform', label: 'Platform', type: 'select', required: true, options: ['YouTube', 'Spotify', 'Instagram', 'Facebook', 'Other'] },
        { id: 'description', label: 'Description of Issue', type: 'textarea', required: true },
        { id: 'evidence', label: 'Upload Evidence/Documents', type: 'file', required: true },
        { id: 'contact_email', label: 'Contact Email', type: 'email', required: true },
        { id: 'phone', label: 'Contact Number', type: 'phone', required: false },
        { id: 'urgency', label: 'Urgency Level', type: 'select', required: true, options: ['Low', 'Medium', 'High', 'Critical'] }
      ]
    },
    {
      id: 'artist-services',
      name: 'Artist Services Request',
      type: 'general',
      description: 'Request additional artist services and features',
      icon: Users,
      color: 'from-blue-500 to-indigo-500',
      tags: ['services', 'artist', 'support'],
      fields: [
        { id: 'service_type', label: 'Service Type', type: 'select', required: true, options: ['Audio Mixing', 'Audio Mastering', 'Cover Art Design', 'Video Editing', 'Song Writing', 'Composition', 'Other'] },
        { id: 'project_name', label: 'Project/Song Name', type: 'text', required: true },
        { id: 'deadline', label: 'Required Deadline', type: 'date', required: true },
        { id: 'budget', label: 'Budget Range (INR)', type: 'select', required: true, options: ['Under 5000', '5000-10000', '10000-25000', '25000-50000', 'Above 50000'] },
        { id: 'requirements', label: 'Detailed Requirements', type: 'textarea', required: true },
        { id: 'reference_links', label: 'Reference Links (if any)', type: 'textarea', required: false },
        { id: 'file_upload', label: 'Upload Project Files', type: 'file', required: false }
      ]
    },
    {
      id: 'technical-support',
      name: 'Technical Support Request',
      type: 'general',
      description: 'Get technical help with dashboard or services',
      icon: Wrench,
      color: 'from-slate-500 to-gray-600',
      tags: ['support', 'technical', 'help'],
      fields: [
        { id: 'issue_type', label: 'Issue Type', type: 'select', required: true, options: ['Login Issue', 'Upload Problem', 'Payment Issue', 'Dashboard Bug', 'Distribution Delay', 'Other'] },
        { id: 'priority', label: 'Priority Level', type: 'select', required: true, options: ['Low', 'Medium', 'High', 'Urgent'] },
        { id: 'description', label: 'Issue Description', type: 'textarea', required: true },
        { id: 'steps_to_reproduce', label: 'Steps to Reproduce', type: 'textarea', required: false },
        { id: 'screenshot', label: 'Upload Screenshot', type: 'file', required: false },
        { id: 'browser', label: 'Browser/Device', type: 'text', required: false }
      ]
    },
    {
      id: 'collaboration-request',
      name: 'Artist Collaboration Request',
      type: 'general',
      description: 'Request collaboration with other artists',
      icon: Users,
      color: 'from-purple-500 to-violet-500',
      tags: ['collaboration', 'featured', 'artist'],
      fields: [
        { id: 'your_artist_name', label: 'Your Artist Name', type: 'text', required: true },
        { id: 'collaboration_type', label: 'Collaboration Type', type: 'select', required: true, options: ['Featured Artist', 'Producer', 'Songwriter', 'Remix', 'Other'] },
        { id: 'project_title', label: 'Project Title', type: 'text', required: true },
        { id: 'genre', label: 'Genre', type: 'select', required: true, options: ['Pop', 'Hip-Hop', 'Rock', 'Electronic', 'Folk', 'Classical', 'Banjara', 'Bollywood', 'Other'] },
        { id: 'timeline', label: 'Project Timeline', type: 'textarea', required: true },
        { id: 'compensation', label: 'Compensation Type', type: 'select', required: true, options: ['Paid', 'Revenue Share', 'Free/Credit', 'To Discuss'] },
        { id: 'requirements', label: 'Requirements', type: 'textarea', required: true },
        { id: 'sample_work', label: 'Link to Your Sample Work', type: 'text', required: false }
      ]
    },
    {
      id: 'competition-application',
      name: 'Music Competition Application',
      type: 'competition',
      description: 'Apply for music competitions and contests',
      icon: Trophy,
      color: 'from-yellow-500 to-amber-500',
      tags: ['competition', 'contest', 'award', 'hot'],
      fields: [
        { id: 'competition_name', label: 'Competition Name', type: 'select', required: true, options: ['Royal Banjara Music Awards', 'Indie Artist Challenge', 'Songwriting Contest', 'Battle of Bands', 'Online Music Festival', 'Other'] },
        { id: 'artist_name', label: 'Artist/Stage Name', type: 'text', required: true },
        { id: 'real_name', label: 'Real Name', type: 'text', required: true },
        { id: 'email', label: 'Email Address', type: 'email', required: true },
        { id: 'phone', label: 'Phone Number', type: 'phone', required: true },
        { id: 'song_title', label: 'Entry Song Title', type: 'text', required: true },
        { id: 'genre', label: 'Genre', type: 'select', required: true, options: ['Pop', 'Hip-Hop', 'Rock', 'Electronic', 'Folk', 'Classical', 'Banjara', 'Bollywood', 'Other'] },
        { id: 'song_link', label: 'Song Link (Spotify/YouTube)', type: 'text', required: true },
        { id: 'release_date', label: 'Song Release Date', type: 'date', required: true },
        { id: 'original_composition', label: 'Is this an original composition?', type: 'select', required: true, options: ['Yes - 100% Original', 'Yes - Cover/Remix', 'No - Public Domain'] },
        { id: 'lyrics_language', label: 'Lyrics Language', type: 'select', required: true, options: ['Hindi', 'English', 'Punjabi', 'Marathi', 'Telugu', 'Tamil', 'Banjara', 'Other'] },
        { id: 'artist_bio', label: 'Artist Bio (200 words)', type: 'textarea', required: true },
        { id: 'social_media', label: 'Social Media Links', type: 'textarea', required: false },
        { id: 'previous_awards', label: 'Previous Awards/Recognition', type: 'textarea', required: false },
        { id: 'why_competition', label: 'Why do you want to participate?', type: 'textarea', required: true },
        { id: 'terms', label: 'I agree to competition rules and terms', type: 'checkbox', required: true }
      ]
    },
    {
      id: 'award-nomination',
      name: 'Award Nomination Form',
      type: 'competition',
      description: 'Nominate yourself or others for music awards',
      icon: Award,
      color: 'from-amber-500 to-yellow-500',
      tags: ['award', 'nomination', 'recognition'],
      fields: [
        { id: 'award_category', label: 'Award Category', type: 'select', required: true, options: ['Best New Artist', 'Best Male Artist', 'Best Female Artist', 'Best Song', 'Best Album', 'Best Composer', 'Best Lyricist', 'Best Producer', 'People\'s Choice'] },
        { id: 'nomination_type', label: 'Nomination Type', type: 'select', required: true, options: ['Self Nomination', 'Nominate Someone Else'] },
        { id: 'artist_name', label: 'Artist Name to Nominate', type: 'text', required: true },
        { id: 'work_title', label: 'Work Title (Song/Album)', type: 'text', required: true },
        { id: 'release_year', label: 'Release Year', type: 'number', required: true },
        { id: 'platforms', label: 'Available On', type: 'textarea', required: true, placeholder: 'Spotify, YouTube, Apple Music...' },
        { id: 'reason', label: 'Reason for Nomination', type: 'textarea', required: true },
        { id: 'achievements', label: 'Key Achievements', type: 'textarea', required: false },
        { id: 'supporting_links', label: 'Supporting Links', type: 'textarea', required: false },
        { id: 'your_name', label: 'Your Name', type: 'text', required: true },
        { id: 'your_email', label: 'Your Email', type: 'email', required: true },
        { id: 'relationship', label: 'Relationship to Nominee', type: 'select', required: true, options: ['Self', 'Fan', 'Manager', 'Label', 'Friend', 'Family', 'Industry Professional'] },
        { id: 'declaration', label: 'I confirm all information is accurate', type: 'checkbox', required: true }
      ]
    },
    {
      id: 'festival-submission',
      name: 'Music Festival Submission',
      type: 'competition',
      description: 'Submit to perform at music festivals',
      icon: Calendar,
      color: 'from-pink-500 to-rose-500',
      tags: ['festival', 'live', 'performance', 'hot'],
      fields: [
        { id: 'festival_name', label: 'Festival Name', type: 'select', required: true, options: ['Royal Banjara Music Festival', 'Indie Music Fest', 'Electronic Dance Festival', 'Rock Fest', 'Cultural Festival', 'Other'] },
        { id: 'artist_band_name', label: 'Artist/Band Name', type: 'text', required: true },
        { id: 'contact_person', label: 'Contact Person Name', type: 'text', required: true },
        { id: 'email', label: 'Email Address', type: 'email', required: true },
        { id: 'phone', label: 'Phone Number', type: 'phone', required: true },
        { id: 'genre', label: 'Music Genre', type: 'select', required: true, options: ['Pop', 'Rock', 'Hip-Hop', 'Electronic', 'Folk', 'Classical', 'Banjara', 'Bollywood', 'Other'] },
        { id: 'performance_type', label: 'Performance Type', type: 'select', required: true, options: ['Solo', 'Band', 'DJ Set', 'Acoustic', 'Dance Group', 'Other'] },
        { id: 'group_size', label: 'Number of Members', type: 'number', required: true },
        { id: 'performance_duration', label: 'Preferred Duration (minutes)', type: 'number', required: true },
        { id: 'tech_requirements', label: 'Technical Requirements', type: 'textarea', required: false },
        { id: 'epk_link', label: 'Electronic Press Kit (EPK) Link', type: 'text', required: false },
        { id: 'demo_tracks', label: 'Demo Track Links', type: 'textarea', required: true },
        { id: 'previous_gigs', label: 'Previous Notable Gigs', type: 'textarea', required: false },
        { id: 'social_media', label: 'Social Media Links', type: 'textarea', required: false },
        { id: 'travel_assistance', label: 'Need Travel Assistance?', type: 'select', required: true, options: ['Yes', 'No'] },
        { id: 'accommodation', label: 'Need Accommodation?', type: 'select', required: true, options: ['Yes', 'No'] },
        { id: 'availability', label: 'Available Dates', type: 'textarea', required: true },
        { id: 'terms', label: 'I agree to festival terms', type: 'checkbox', required: true }
      ]
    },
    {
      id: 'showcase-event',
      name: 'Artist Showcase Event Registration',
      type: 'competition',
      description: 'Register for artist showcase events',
      icon: Star,
      color: 'from-purple-500 to-violet-500',
      tags: ['showcase', 'event', 'exposure'],
      fields: [
        { id: 'event_name', label: 'Event Name', type: 'select', required: true, options: ['Monthly Showcase', 'New Artist Spotlight', 'Producer Night', 'Songwriters Circle', 'Label Showcase'] },
        { id: 'artist_name', label: 'Artist Name', type: 'text', required: true },
        { id: 'email', label: 'Email', type: 'email', required: true },
        { id: 'phone', label: 'Phone', type: 'phone', required: true },
        { id: 'city', label: 'City', type: 'text', required: true },
        { id: 'genre', label: 'Genre', type: 'select', required: true, options: ['Pop', 'Hip-Hop', 'Rock', 'Electronic', 'Folk', 'Classical', 'Banjara', 'Bollywood', 'Other'] },
        { id: 'set_length', label: 'Preferred Set Length (minutes)', type: 'number', required: true },
        { id: 'original_material', label: '% Original Material', type: 'number', required: true },
        { id: 'demo_link', label: 'Demo Link', type: 'text', required: true },
        { id: 'bio', label: 'Short Artist Bio (100 words)', type: 'textarea', required: true },
        { id: 'stage_experience', label: 'Previous Stage Experience', type: 'textarea', required: false },
        { id: 'special_requirements', label: 'Special Requirements', type: 'textarea', required: false }
      ]
    },
    {
      id: 'talent-hunt',
      name: 'Talent Hunt Registration',
      type: 'competition',
      description: 'Register for talent discovery programs',
      icon: Zap,
      color: 'from-orange-500 to-red-500',
      tags: ['talent', 'discovery', 'opportunity'],
      fields: [
        { id: 'program_name', label: 'Program', type: 'select', required: true, options: ['Emerging Artists Program', 'Producer Discovery', 'Songwriter Camp', 'Vocal Talent Hunt'] },
        { id: 'full_name', label: 'Full Name', type: 'text', required: true },
        { id: 'age', label: 'Age', type: 'number', required: true },
        { id: 'email', label: 'Email', type: 'email', required: true },
        { id: 'phone', label: 'Phone', type: 'phone', required: true },
        { id: 'city', label: 'Current City', type: 'text', required: true },
        { id: 'talent_category', label: 'Talent Category', type: 'select', required: true, options: ['Singing', 'Rapping', 'Music Production', 'Songwriting', 'Instrument', 'DJ', 'Other'] },
        { id: 'primary_instrument', label: 'Primary Instrument/Voice', type: 'text', required: false },
        { id: 'training', label: 'Formal Training?', type: 'select', required: true, options: ['Yes - Classical', 'Yes - Western', 'Yes - Both', 'No - Self Taught', 'No - No Training'] },
        { id: 'years_experience', label: 'Years of Experience', type: 'number', required: true },
        { id: 'notable_achievements', label: 'Notable Achievements', type: 'textarea', required: false },
        { id: 'portfolio_link', label: 'Portfolio Link', type: 'text', required: true },
        { id: 'influences', label: 'Musical Influences', type: 'textarea', required: false },
        { id: 'goals', label: 'Career Goals (3 years)', type: 'textarea', required: true },
        { id: 'why_program', label: 'Why this program?', type: 'textarea', required: true }
      ]
    },
    {
      id: 'label-signing',
      name: 'Label Signing Application',
      type: 'competition',
      description: 'Apply for label signing opportunities',
      icon: Crown,
      color: 'from-yellow-500 to-orange-500',
      tags: ['label', 'signing', 'contract', 'premium'],
      fields: [
        { id: 'artist_name', label: 'Artist Name', type: 'text', required: true },
        { id: 'legal_name', label: 'Legal Name', type: 'text', required: true },
        { id: 'email', label: 'Email', type: 'email', required: true },
        { id: 'phone', label: 'Phone', type: 'phone', required: true },
        { id: 'location', label: 'Current Location', type: 'text', required: true },
        { id: 'genre', label: 'Primary Genre', type: 'select', required: true, options: ['Pop', 'Hip-Hop', 'Rock', 'Electronic', 'Folk', 'Classical', 'Banjara', 'Bollywood', 'Other'] },
        { id: 'years_active', label: 'Years Active in Music', type: 'number', required: true },
        { id: 'total_releases', label: 'Total Releases', type: 'number', required: true },
        { id: 'monthly_listeners', label: 'Average Monthly Listeners', type: 'number', required: false },
        { id: 'social_media_following', label: 'Total Social Following', type: 'number', required: false },
        { id: 'spotify_link', label: 'Spotify Profile', type: 'text', required: true },
        { id: 'youtube_link', label: 'YouTube Channel', type: 'text', required: true },
        { id: 'instagram_handle', label: 'Instagram Handle', type: 'text', required: true },
        { id: 'achievements', label: 'Key Achievements', type: 'textarea', required: false },
        { id: 'career_goals', label: 'Career Goals', type: 'textarea', required: true },
        { id: 'why_label', label: 'Why do you want to join our label?', type: 'textarea', required: true },
        { id: 'exclusive_deal', label: 'Open to Exclusive Deal?', type: 'select', required: true, options: ['Yes', 'No', 'Maybe'] },
        { id: 'terms', label: 'I understand signing is subject to approval', type: 'checkbox', required: true }
      ]
    },
    {
      id: 'sponsorship-request',
      name: 'Event Sponsorship Request',
      type: 'competition',
      description: 'Request sponsorship for your music event',
      icon: DollarSign,
      color: 'from-green-500 to-emerald-500',
      tags: ['sponsorship', 'funding', 'event'],
      fields: [
        { id: 'organizer_name', label: 'Organizer/Artist Name', type: 'text', required: true },
        { id: 'email', label: 'Email', type: 'email', required: true },
        { id: 'phone', label: 'Phone', type: 'phone', required: true },
        { id: 'event_name', label: 'Event Name', type: 'text', required: true },
        { id: 'event_type', label: 'Event Type', type: 'select', required: true, options: ['Concert', 'Festival', 'Album Launch', 'Tour', 'Workshop', 'Other'] },
        { id: 'event_date', label: 'Event Date', type: 'date', required: true },
        { id: 'venue', label: 'Venue/Location', type: 'text', required: true },
        { id: 'expected_attendees', label: 'Expected Attendance', type: 'number', required: true },
        { id: 'sponsorship_amount', label: 'Sponsorship Amount Needed (INR)', type: 'number', required: true },
        { id: 'purpose', label: 'Purpose of Sponsorship', type: 'textarea', required: true },
        { id: 'sponsor_benefits', label: 'Benefits for Sponsor', type: 'textarea', required: true },
        { id: 'marketing_plan', label: 'Marketing Plan', type: 'textarea', required: true },
        { id: 'past_events', label: 'Past Successful Events', type: 'textarea', required: false },
        { id: 'social_media', label: 'Social Media Links', type: 'textarea', required: false },
        { id: 'sponsorship_levels', label: 'Sponsorship Levels Available', type: 'textarea', required: false }
      ]
    },
    // NEW STYLISH TEMPLATES FOR ADMIN
    {
      id: 'exclusive-contract',
      name: 'Exclusive Distribution Contract',
      type: 'agreement',
      description: 'Premium exclusive distribution agreement for top artists',
      icon: Crown,
      color: 'from-yellow-500 to-amber-600',
      tags: ['contract', 'exclusive', 'premium', 'hot'],
      fields: [
        { id: 'artist_name', label: 'Artist/Label Name', type: 'text', required: true },
        { id: 'legal_name', label: 'Legal Representative Name', type: 'text', required: true },
        { id: 'email', label: 'Official Email', type: 'email', required: true },
        { id: 'phone', label: 'Contact Number', type: 'phone', required: true },
        { id: 'country', label: 'Country', type: 'text', required: true },
        { id: 'address', label: 'Registered Address', type: 'textarea', required: true },
        { id: 'exclusive_duration', label: 'Exclusivity Duration', type: 'select', required: true, options: ['1 Year', '2 Years', '3 Years', '5 Years'] },
        { id: 'royalty_percentage', label: 'Royalty Percentage (%)', type: 'number', required: true },
        { id: 'advance_amount', label: 'Advance Amount (INR)', type: 'number', required: false },
        { id: 'catalog_size', label: 'Current Catalog Size', type: 'number', required: true },
        { id: 'monthly_releases', label: 'Expected Monthly Releases', type: 'number', required: true },
        { id: 'marketing_budget', label: 'Marketing Budget (INR)', type: 'number', required: false },
        { id: 'previous_label', label: 'Previous Label/Distributor', type: 'text', required: false },
        { id: 'reason_switch', label: 'Reason for Choosing Us', type: 'textarea', required: true },
        { id: 'special_requests', label: 'Special Requests/Requirements', type: 'textarea', required: false },
        { id: 'agreement_accept', label: 'I agree to exclusive distribution terms', type: 'checkbox', required: true }
      ]
    },
    {
      id: 'label-partnership',
      name: 'Strategic Label Partnership',
      type: 'agreement',
      description: 'Partnership agreement for established record labels',
      icon: Building2,
      color: 'from-indigo-600 to-violet-600',
      tags: ['partnership', 'label', 'business', 'premium'],
      fields: [
        { id: 'label_name', label: 'Label Name', type: 'text', required: true },
        { id: 'company_registration', label: 'Company Registration Number', type: 'text', required: true },
        { id: 'gst_number', label: 'GST Number (if applicable)', type: 'text', required: false },
        { id: 'owner_name', label: 'Owner/CEO Name', type: 'text', required: true },
        { id: 'email', label: 'Business Email', type: 'email', required: true },
        { id: 'phone', label: 'Business Phone', type: 'phone', required: true },
        { id: 'office_address', label: 'Office Address', type: 'textarea', required: true },
        { id: 'years_operation', label: 'Years in Operation', type: 'number', required: true },
        { id: 'artist_roster', label: 'Number of Artists on Roster', type: 'number', required: true },
        { id: 'annual_releases', label: 'Annual Release Count', type: 'number', required: true },
        { id: 'total_streams', label: 'Total Lifetime Streams', type: 'number', required: false },
        { id: 'genre_focus', label: 'Genre Focus', type: 'select', required: true, options: ['Pop', 'Hip-Hop/Rap', 'Rock', 'Electronic', 'Folk/Traditional', 'Bollywood', 'Regional', 'Multi-Genre'] },
        { id: 'notable_artists', label: 'Notable Artists (Top 5)', type: 'textarea', required: false },
        { id: 'partnership_goals', label: 'Partnership Goals', type: 'textarea', required: true },
        { id: 'revenue_share', label: 'Proposed Revenue Share (%)', type: 'number', required: true },
        { id: 'terms_accept', label: 'I accept the partnership terms', type: 'checkbox', required: true }
      ]
    },
    {
      id: 'royalty-advance',
      name: 'Royalty Advance Application',
      type: 'general',
      description: 'Apply for an advance on future royalty earnings',
      icon: DollarSign,
      color: 'from-emerald-500 to-green-600',
      tags: ['royalty', 'advance', 'financial', 'hot'],
      fields: [
        { id: 'artist_name', label: 'Artist/Label Name', type: 'text', required: true },
        { id: 'email', label: 'Email', type: 'email', required: true },
        { id: 'phone', label: 'Phone', type: 'phone', required: true },
        { id: 'advance_amount', label: 'Requested Advance Amount (INR)', type: 'number', required: true },
        { id: 'repayment_period', label: 'Preferred Repayment Period', type: 'select', required: true, options: ['3 Months', '6 Months', '12 Months', '18 Months', '24 Months'] },
        { id: 'monthly_earnings', label: 'Average Monthly Earnings (INR)', type: 'number', required: true },
        { id: 'total_streams', label: 'Total Lifetime Streams', type: 'number', required: true },
        { id: 'active_tracks', label: 'Number of Active Tracks', type: 'number', required: true },
        { id: 'upcoming_releases', label: 'Upcoming Releases (next 6 months)', type: 'number', required: true },
        { id: 'purpose', label: 'Purpose of Advance', type: 'select', required: true, options: ['Music Production', 'Marketing/Promotion', 'Music Video', 'Equipment Purchase', 'Tour/Events', 'Other'] },
        { id: 'purpose_details', label: 'Detailed Purpose Description', type: 'textarea', required: true },
        { id: 'bank_name', label: 'Bank Name', type: 'text', required: true },
        { id: 'account_number', label: 'Account Number', type: 'text', required: true },
        { id: 'ifsc_code', label: 'IFSC Code', type: 'text', required: true },
        { id: 'terms_accept', label: 'I agree to the advance repayment terms', type: 'checkbox', required: true }
      ]
    },
    {
      id: 'youtube-adsense',
      name: 'YouTube AdSense Setup',
      type: 'verification',
      description: 'Configure YouTube AdSense for music videos',
      icon: Star,
      color: 'from-red-500 to-red-600',
      tags: ['youtube', 'adsense', 'monetization', 'verification'],
      fields: [
        { id: 'channel_name', label: 'YouTube Channel Name', type: 'text', required: true },
        { id: 'channel_url', label: 'Channel URL', type: 'text', required: true },
        { id: 'subscriber_count', label: 'Current Subscribers', type: 'number', required: true },
        { id: 'total_views', label: 'Total Channel Views', type: 'number', required: true },
        { id: 'watch_hours', label: 'Watch Hours (Last 12 months)', type: 'number', required: true },
        { id: 'content_type', label: 'Primary Content Type', type: 'select', required: true, options: ['Music Videos', 'Lyrics Videos', 'Live Performances', 'Behind the Scenes', 'Mixed'] },
        { id: 'adsense_email', label: 'Google AdSense Email', type: 'email', required: true },
        { id: 'bank_name', label: 'Bank Name for Payments', type: 'text', required: true },
        { id: 'account_holder', label: 'Account Holder Name', type: 'text', required: true },
        { id: 'account_number', label: 'Bank Account Number', type: 'text', required: true },
        { id: 'ifsc_code', label: 'IFSC Code', type: 'text', required: true },
        { id: 'pan_number', label: 'PAN Number', type: 'text', required: true },
        { id: 'accept_terms', label: 'I authorize YouTube AdSense integration', type: 'checkbox', required: true }
      ]
    },
    {
      id: 'content-id-claim',
      name: 'Content ID Claim Form',
      type: 'verification',
      description: 'Submit Content ID claim for unauthorized usage',
      icon: Shield,
      color: 'from-orange-500 to-red-500',
      tags: ['contentid', 'claim', 'copyright', 'urgent'],
      fields: [
        { id: 'claimant_name', label: 'Your Name/Label Name', type: 'text', required: true },
        { id: 'email', label: 'Contact Email', type: 'email', required: true },
        { id: 'phone', label: 'Contact Phone', type: 'phone', required: true },
        { id: 'original_content_url', label: 'Your Original Content URL', type: 'text', required: true },
        { id: 'original_release_date', label: 'Original Release Date', type: 'date', required: true },
        { id: 'infringing_url', label: 'Infringing Content URL', type: 'text', required: true },
        { id: 'platform', label: 'Platform', type: 'select', required: true, options: ['YouTube', 'Facebook', 'Instagram', 'TikTok', 'Spotify', 'Other'] },
        { id: 'claim_type', label: 'Claim Type', type: 'select', required: true, options: ['Full Song Usage', 'Partial Usage', 'Cover Version', 'Remix', 'Sampling', 'Other'] },
        { id: 'ownership_proof', label: 'Ownership Proof Description', type: 'textarea', required: true },
        { id: 'action_requested', label: 'Action Requested', type: 'select', required: true, options: ['Takedown', 'Monetization Claim', 'Both', 'License Discussion'] },
        { id: 'additional_info', label: 'Additional Information', type: 'textarea', required: false },
        { id: 'declaration', label: 'I declare all information is accurate under penalty of perjury', type: 'checkbox', required: true }
      ]
    },
    {
      id: 'live-performance-license',
      name: 'Live Performance License',
      type: 'agreement',
      description: 'License for live performance rights',
      icon: Mic,
      color: 'from-pink-500 to-rose-600',
      tags: ['license', 'live', 'performance', 'legal'],
      fields: [
        { id: 'performer_name', label: 'Performer/Band Name', type: 'text', required: true },
        { id: 'legal_name', label: 'Legal Name', type: 'text', required: true },
        { id: 'email', label: 'Email', type: 'email', required: true },
        { id: 'phone', label: 'Phone', type: 'phone', required: true },
        { id: 'performance_type', label: 'Performance Type', type: 'select', required: true, options: ['Concert', 'Festival', 'Corporate Event', 'Private Event', 'Wedding', 'Club/Bar', 'Other'] },
        { id: 'venue_name', label: 'Venue Name', type: 'text', required: true },
        { id: 'venue_address', label: 'Venue Address', type: 'textarea', required: true },
        { id: 'event_date', label: 'Event Date', type: 'date', required: true },
        { id: 'event_duration', label: 'Performance Duration (hours)', type: 'number', required: true },
        { id: 'expected_audience', label: 'Expected Audience Size', type: 'number', required: true },
        { id: 'ticket_price', label: 'Average Ticket Price (INR)', type: 'number', required: false },
        { id: 'songs_to_perform', label: 'List of Songs to Perform', type: 'textarea', required: true },
        { id: 'recording_allowed', label: 'Recording/Streaming Allowed?', type: 'select', required: true, options: ['No Recording', 'Audio Only', 'Video Recording', 'Live Streaming', 'All Allowed'] },
        { id: 'license_fee', label: 'Proposed License Fee (INR)', type: 'number', required: false },
        { id: 'terms_accept', label: 'I agree to performance license terms', type: 'checkbox', required: true }
      ]
    },
    {
      id: 'merchandise-license',
      name: 'Merchandise License Agreement',
      type: 'agreement',
      description: 'License for artist merchandise production',
      icon: Gift,
      color: 'from-cyan-500 to-blue-600',
      tags: ['merchandise', 'license', 'brand', 'business'],
      fields: [
        { id: 'artist_name', label: 'Artist/Brand Name', type: 'text', required: true },
        { id: 'business_name', label: 'Business/Company Name', type: 'text', required: true },
        { id: 'email', label: 'Business Email', type: 'email', required: true },
        { id: 'phone', label: 'Phone', type: 'phone', required: true },
        { id: 'merchandise_type', label: 'Merchandise Types', type: 'select', required: true, options: ['Clothing', 'Accessories', 'Posters/Art', 'Music Merchandise', 'All Categories'] },
        { id: 'production_quantity', label: 'Estimated Production Quantity', type: 'number', required: true },
        { id: 'sales_channels', label: 'Sales Channels', type: 'select', required: true, options: ['Online Only', 'Physical Stores', 'Events/Tours', 'All Channels'] },
        { id: 'territory', label: 'Sales Territory', type: 'select', required: true, options: ['India Only', 'South Asia', 'Worldwide'] },
        { id: 'license_duration', label: 'License Duration', type: 'select', required: true, options: ['6 Months', '1 Year', '2 Years', 'Perpetual'] },
        { id: 'royalty_percentage', label: 'Royalty Percentage (%)', type: 'number', required: true },
        { id: 'minimum_guarantee', label: 'Minimum Guarantee (INR)', type: 'number', required: false },
        { id: 'design_samples', label: 'Design Sample Links', type: 'textarea', required: false },
        { id: 'terms_accept', label: 'I agree to merchandise license terms', type: 'checkbox', required: true }
      ]
    },
    {
      id: 'sync-placement',
      name: 'Sync Placement Request',
      type: 'general',
      description: 'Request music placement in films, TV, or ads',
      icon: Film,
      color: 'from-violet-500 to-purple-600',
      tags: ['sync', 'placement', 'film', 'advertising'],
      fields: [
        { id: 'requester_name', label: 'Your Name/Company', type: 'text', required: true },
        { id: 'requester_role', label: 'Your Role', type: 'select', required: true, options: ['Music Supervisor', 'Film Producer', 'Ad Agency', 'Brand Manager', 'Content Creator', 'Other'] },
        { id: 'email', label: 'Email', type: 'email', required: true },
        { id: 'phone', label: 'Phone', type: 'phone', required: true },
        { id: 'project_type', label: 'Project Type', type: 'select', required: true, options: ['Feature Film', 'TV Series', 'Web Series', 'Commercial/Ad', 'Documentary', 'Video Game', 'Trailer', 'Other'] },
        { id: 'project_title', label: 'Project Title', type: 'text', required: true },
        { id: 'production_company', label: 'Production Company', type: 'text', required: true },
        { id: 'track_requested', label: 'Track(s) Requested', type: 'textarea', required: true },
        { id: 'usage_type', label: 'Usage Type', type: 'select', required: true, options: ['Background Music', 'Featured/Prominently Used', 'Theme Song', 'End Credits', 'Trailer Only'] },
        { id: 'usage_duration', label: 'Usage Duration (seconds)', type: 'number', required: true },
        { id: 'territory', label: 'Distribution Territory', type: 'select', required: true, options: ['India Only', 'South Asia', 'Asia Pacific', 'Worldwide'] },
        { id: 'media_types', label: 'Media Types', type: 'select', required: true, options: ['Theatrical', 'TV Broadcast', 'Streaming/OTT', 'All Media'] },
        { id: 'release_date', label: 'Projected Release Date', type: 'date', required: true },
        { id: 'budget_range', label: 'Sync License Budget (INR)', type: 'select', required: true, options: ['Under ₹50,000', '₹50,000-₹1,00,000', '₹1,00,000-₹5,00,000', '₹5,00,000-₹10,00,000', 'Above ₹10,00,000'] },
        { id: 'additional_info', label: 'Project Description & Scene Context', type: 'textarea', required: true }
      ]
    },
    {
      id: 'emergency-support',
      name: 'Emergency Support Request',
      type: 'general',
      description: 'Urgent support request for critical issues',
      icon: AlertCircle,
      color: 'from-red-600 to-rose-700',
      tags: ['emergency', 'urgent', 'support', 'hot'],
      fields: [
        { id: 'contact_name', label: 'Your Name', type: 'text', required: true },
        { id: 'email', label: 'Email', type: 'email', required: true },
        { id: 'phone', label: 'Emergency Contact Number', type: 'phone', required: true },
        { id: 'issue_type', label: 'Issue Type', type: 'select', required: true, options: ['Account Hacked', 'Unauthorized Release', 'Payment Issue', 'Copyright Emergency', 'Distribution Error', 'Platform Removal', 'Legal Matter', 'Other Critical'] },
        { id: 'severity', label: 'Severity Level', type: 'select', required: true, options: ['Critical - Needs Immediate Action', 'High - Within 24 Hours', 'Medium - Within 48 Hours'] },
        { id: 'affected_content', label: 'Affected Content (Track/Release Names)', type: 'textarea', required: true },
        { id: 'affected_platforms', label: 'Affected Platforms', type: 'textarea', required: true },
        { id: 'issue_description', label: 'Detailed Issue Description', type: 'textarea', required: true },
        { id: 'steps_taken', label: 'Steps Already Taken', type: 'textarea', required: false },
        { id: 'evidence_links', label: 'Evidence/Screenshot Links', type: 'textarea', required: false },
        { id: 'preferred_contact', label: 'Preferred Contact Method', type: 'select', required: true, options: ['Phone Call', 'WhatsApp', 'Email', 'Any'] },
        { id: 'available_hours', label: 'Best Hours to Reach You', type: 'text', required: true },
        { id: 'acknowledgment', label: 'I understand this is for emergencies only', type: 'checkbox', required: true }
      ]
    },
    {
      id: 'release-schedule',
      name: 'Release Schedule Planning',
      type: 'general',
      description: 'Plan and schedule your upcoming releases',
      icon: Calendar,
      color: 'from-teal-500 to-cyan-600',
      tags: ['schedule', 'planning', 'release', 'calendar'],
      fields: [
        { id: 'artist_name', label: 'Artist/Label Name', type: 'text', required: true },
        { id: 'email', label: 'Email', type: 'email', required: true },
        { id: 'release_title', label: 'Release Title', type: 'text', required: true },
        { id: 'release_type', label: 'Release Type', type: 'select', required: true, options: ['Single', 'EP', 'Album', 'Remix', 'Live Recording', 'Compilation'] },
        { id: 'track_count', label: 'Number of Tracks', type: 'number', required: true },
        { id: 'preferred_date', label: 'Preferred Release Date', type: 'date', required: true },
        { id: 'backup_date', label: 'Backup Release Date', type: 'date', required: false },
        { id: 'release_time', label: 'Preferred Release Time (IST)', type: 'select', required: true, options: ['12:00 AM (Midnight)', '6:00 AM', '12:00 PM', '6:00 PM', 'Any Time'] },
        { id: 'priority_platforms', label: 'Priority Platforms', type: 'select', required: true, options: ['Spotify & Apple Music', 'YouTube Music', 'JioSaavn & Indian Platforms', 'All Platforms Equally'] },
        { id: 'pre_save_campaign', label: 'Pre-Save Campaign?', type: 'select', required: true, options: ['Yes', 'No'] },
        { id: 'promo_start_date', label: 'Promotion Start Date', type: 'date', required: false },
        { id: 'marketing_assets', label: 'Marketing Assets Ready?', type: 'select', required: true, options: ['All Ready', 'Partially Ready', 'Need Help'] },
        { id: 'special_notes', label: 'Special Instructions', type: 'textarea', required: false }
      ]
    },
    // 🆕 NEW STYLISH TEMPLATES FOR 2024/2025
    {
      id: 'instant-advance-loan',
      name: '⚡ Instant Advance Loan',
      type: 'general',
      description: 'Quick cash advance against your royalty earnings',
      icon: Zap,
      color: 'from-emerald-500 to-teal-600',
      tags: ['advance', 'loan', 'instant', 'hot'],
      fields: [
        { id: 'artist_name', label: 'Artist/Label Name', type: 'text', required: true },
        { id: 'email', label: 'Email', type: 'email', required: true },
        { id: 'phone', label: 'Phone', type: 'phone', required: true },
        { id: 'loan_amount', label: 'Requested Amount (₹)', type: 'number', required: true },
        { id: 'monthly_earnings', label: 'Monthly Royalty Earnings (₹)', type: 'number', required: true },
        { id: 'repayment_term', label: 'Repayment Term', type: 'select', required: true, options: ['3 Months', '6 Months', '12 Months'] },
        { id: 'reason', label: 'Purpose of Loan', type: 'select', required: true, options: ['Music Production', 'Marketing', 'Equipment', 'Emergency', 'Other'] },
        { id: 'pan_number', label: 'PAN Number', type: 'text', required: true },
        { id: 'bank_details', label: 'Bank Account Details', type: 'textarea', required: true },
        { id: 'terms', label: 'I agree to repayment terms', type: 'checkbox', required: true }
      ]
    },
    {
      id: 'playlist-pitching',
      name: '🎯 Playlist Pitching Request',
      type: 'general',
      description: 'Get your music featured on major playlists',
      icon: Target,
      color: 'from-green-500 to-emerald-600',
      tags: ['playlist', 'promotion', 'spotify', 'hot'],
      fields: [
        { id: 'track_name', label: 'Track Name', type: 'text', required: true },
        { id: 'artist_name', label: 'Artist Name', type: 'text', required: true },
        { id: 'spotify_link', label: 'Spotify Track Link', type: 'text', required: true },
        { id: 'genre', label: 'Genre', type: 'select', required: true, options: ['Pop', 'Hip-Hop', 'Rock', 'Electronic', 'Folk', 'Bollywood', 'Indie', 'Lo-Fi', 'Other'] },
        { id: 'mood', label: 'Track Mood', type: 'select', required: true, options: ['Happy', 'Sad', 'Energetic', 'Chill', 'Romantic', 'Motivational', 'Party'] },
        { id: 'target_playlists', label: 'Target Playlists (if any)', type: 'textarea', required: false },
        { id: 'release_date', label: 'Release Date', type: 'date', required: true },
        { id: 'story', label: 'Story Behind the Song', type: 'textarea', required: true },
        { id: 'budget', label: 'Marketing Budget (₹)', type: 'select', required: true, options: ['Under ₹5,000', '₹5,000-₹10,000', '₹10,000-₹25,000', 'Above ₹25,000'] }
      ]
    },
    {
      id: 'instagram-verification',
      name: '✓ Instagram Verification Request',
      type: 'verification',
      description: 'Request for Instagram blue tick verification support',
      icon: CheckCircle,
      color: 'from-pink-500 to-rose-600',
      tags: ['instagram', 'verification', 'social', 'hot'],
      fields: [
        { id: 'artist_name', label: 'Artist/Brand Name', type: 'text', required: true },
        { id: 'instagram_handle', label: 'Instagram Handle (@)', type: 'text', required: true },
        { id: 'followers_count', label: 'Current Followers', type: 'number', required: true },
        { id: 'email', label: 'Email linked to Instagram', type: 'email', required: true },
        { id: 'phone', label: 'Phone Number', type: 'phone', required: true },
        { id: 'govt_id', label: 'Upload Government ID', type: 'file', required: true },
        { id: 'press_coverage', label: 'Press/Media Coverage Links', type: 'textarea', required: false },
        { id: 'wikipedia', label: 'Wikipedia Page (if any)', type: 'text', required: false },
        { id: 'other_verified', label: 'Other Verified Accounts', type: 'textarea', required: false },
        { id: 'impersonation', label: 'Evidence of Impersonation (if any)', type: 'file', required: false }
      ]
    },
    {
      id: 'spotify-verification',
      name: '🟢 Spotify Verified Artist',
      type: 'verification',
      description: 'Get blue checkmark on Spotify for Artists',
      icon: CheckCircle,
      color: 'from-green-500 to-emerald-600',
      tags: ['spotify', 'verification', 'premium', 'hot'],
      fields: [
        { id: 'artist_name', label: 'Artist Name (as on Spotify)', type: 'text', required: true },
        { id: 'spotify_uri', label: 'Spotify Artist URI', type: 'text', required: true },
        { id: 'email', label: 'Email', type: 'email', required: true },
        { id: 'monthly_listeners', label: 'Monthly Listeners', type: 'number', required: true },
        { id: 'total_streams', label: 'Total Streams', type: 'number', required: true },
        { id: 'social_links', label: 'Social Media Links', type: 'textarea', required: true },
        { id: 'press_articles', label: 'Press/Media Articles', type: 'textarea', required: false },
        { id: 'notable_achievements', label: 'Notable Achievements', type: 'textarea', required: true }
      ]
    },
    {
      id: 'tiktok-distribution',
      name: '🎵 TikTok Sound Distribution',
      type: 'general',
      description: 'Distribute your music as TikTok sounds',
      icon: Music,
      color: 'from-black to-gray-800',
      tags: ['tiktok', 'distribution', 'viral', 'hot'],
      fields: [
        { id: 'track_name', label: 'Track Name', type: 'text', required: true },
        { id: 'artist_name', label: 'Artist Name', type: 'text', required: true },
        { id: 'isrc', label: 'ISRC Code', type: 'text', required: false },
        { id: 'audio_file', label: 'Audio File (WAV/MP3)', type: 'file', required: true },
        { id: 'suggested_hashtags', label: 'Suggested Hashtags', type: 'textarea', required: false },
        { id: 'target_audience', label: 'Target Audience', type: 'select', required: true, options: ['Gen Z', 'Millennials', 'All Ages'] },
        { id: 'preferred_start_time', label: 'Best Part (timestamp for 15s clip)', type: 'text', required: true },
        { id: 'tiktok_handle', label: 'Your TikTok Handle (if any)', type: 'text', required: false }
      ]
    },
    {
      id: 'ai-mastering',
      name: '🤖 AI Audio Mastering Request',
      type: 'general',
      description: 'Professional AI-powered audio mastering service',
      icon: Headphones,
      color: 'from-purple-600 to-violet-700',
      tags: ['ai', 'mastering', 'audio', 'hot'],
      fields: [
        { id: 'track_name', label: 'Track Name', type: 'text', required: true },
        { id: 'artist_name', label: 'Artist Name', type: 'text', required: true },
        { id: 'email', label: 'Email', type: 'email', required: true },
        { id: 'genre', label: 'Genre', type: 'select', required: true, options: ['Pop', 'Hip-Hop', 'Rock', 'Electronic', 'Folk', 'Classical', 'Other'] },
        { id: 'reference_track', label: 'Reference Track (Spotify/YouTube link)', type: 'text', required: false },
        { id: 'loudness_target', label: 'Loudness Target', type: 'select', required: true, options: ['Spotify (-14 LUFS)', 'YouTube (-13 LUFS)', 'Apple Music (-16 LUFS)', 'Club/DJ', 'Radio'] },
        { id: 'special_instructions', label: 'Special Instructions', type: 'textarea', required: false },
        { id: 'audio_file', label: 'Upload Audio File (WAV)', type: 'file', required: true },
        { id: 'deadline', label: 'Required By', type: 'date', required: true }
      ]
    },
    {
      id: 'cover-art-design',
      name: '🎨 Cover Art Design Request',
      type: 'general',
      description: 'Professional album/single cover art design',
      icon: Brush,
      color: 'from-rose-500 to-pink-600',
      tags: ['design', 'cover', 'artwork', 'hot'],
      fields: [
        { id: 'release_title', label: 'Release Title', type: 'text', required: true },
        { id: 'artist_name', label: 'Artist Name', type: 'text', required: true },
        { id: 'email', label: 'Email', type: 'email', required: true },
        { id: 'style', label: 'Design Style', type: 'select', required: true, options: ['Minimalist', 'Abstract', 'Photo-based', '3D Render', 'Illustrated', 'Anime/Manga', 'Vintage', 'Modern'] },
        { id: 'color_preference', label: 'Color Preference', type: 'textarea', required: false },
        { id: 'references', label: 'Reference Images/Links', type: 'textarea', required: false },
        { id: 'artist_photo', label: 'Artist Photo (optional)', type: 'file', required: false },
        { id: 'text_on_cover', label: 'Text to Include on Cover', type: 'textarea', required: true },
        { id: 'budget', label: 'Budget Range', type: 'select', required: true, options: ['₹500-₹1,000', '₹1,000-₹2,500', '₹2,500-₹5,000', 'Above ₹5,000'] },
        { id: 'deadline', label: 'Required By', type: 'date', required: true }
      ]
    },
    {
      id: 'music-video-production',
      name: '🎬 Music Video Production',
      type: 'general',
      description: 'Full music video production and direction',
      icon: Film,
      color: 'from-red-600 to-orange-600',
      tags: ['video', 'production', 'premium'],
      fields: [
        { id: 'track_name', label: 'Song Title', type: 'text', required: true },
        { id: 'artist_name', label: 'Artist Name', type: 'text', required: true },
        { id: 'email', label: 'Email', type: 'email', required: true },
        { id: 'phone', label: 'Phone', type: 'phone', required: true },
        { id: 'video_type', label: 'Video Type', type: 'select', required: true, options: ['Performance', 'Narrative/Story', 'Lyric Video', 'Visualizer', 'Dance', 'Mixed'] },
        { id: 'budget', label: 'Budget Range', type: 'select', required: true, options: ['Under ₹25,000', '₹25,000-₹50,000', '₹50,000-₹1,00,000', 'Above ₹1,00,000'] },
        { id: 'concept', label: 'Video Concept/Story', type: 'textarea', required: true },
        { id: 'location_preference', label: 'Preferred Location', type: 'textarea', required: false },
        { id: 'reference_videos', label: 'Reference Video Links', type: 'textarea', required: false },
        { id: 'shoot_date', label: 'Preferred Shoot Date', type: 'date', required: true },
        { id: 'audio_file', label: 'Song Audio File', type: 'file', required: true }
      ]
    },
    {
      id: 'lyric-video-request',
      name: '📝 Lyric Video Creation',
      type: 'general',
      description: 'Animated lyric video for your song',
      icon: FileText,
      color: 'from-blue-500 to-indigo-600',
      tags: ['lyric', 'video', 'animation'],
      fields: [
        { id: 'track_name', label: 'Song Title', type: 'text', required: true },
        { id: 'artist_name', label: 'Artist Name', type: 'text', required: true },
        { id: 'email', label: 'Email', type: 'email', required: true },
        { id: 'style', label: 'Animation Style', type: 'select', required: true, options: ['Kinetic Typography', 'Minimal', '3D Text', 'Neon/Glow', 'Particle Effects', 'Handwritten'] },
        { id: 'lyrics', label: 'Full Song Lyrics', type: 'textarea', required: true },
        { id: 'audio_file', label: 'Audio File', type: 'file', required: true },
        { id: 'color_theme', label: 'Color Theme', type: 'text', required: false },
        { id: 'background', label: 'Background Preference', type: 'select', required: true, options: ['Solid Color', 'Gradient', 'Abstract', 'Image/Video', 'Animated'] },
        { id: 'deadline', label: 'Required By', type: 'date', required: true }
      ]
    },
    {
      id: 'radio-submission',
      name: '📻 Radio Play Submission',
      type: 'general',
      description: 'Submit your song for radio airplay',
      icon: RadioIcon,
      color: 'from-yellow-500 to-amber-600',
      tags: ['radio', 'airplay', 'promotion'],
      fields: [
        { id: 'track_name', label: 'Track Name', type: 'text', required: true },
        { id: 'artist_name', label: 'Artist Name', type: 'text', required: true },
        { id: 'email', label: 'Email', type: 'email', required: true },
        { id: 'genre', label: 'Genre', type: 'select', required: true, options: ['Pop', 'Hip-Hop', 'Rock', 'Bollywood', 'Indie', 'Folk', 'Classical', 'Other'] },
        { id: 'language', label: 'Language', type: 'select', required: true, options: ['Hindi', 'English', 'Punjabi', 'Tamil', 'Telugu', 'Other'] },
        { id: 'target_stations', label: 'Target Radio Stations', type: 'select', required: true, options: ['All India Radio', 'Radio Mirchi', 'Red FM', 'Radio City', 'Big FM', 'International'] },
        { id: 'press_release', label: 'Press Release/Bio', type: 'textarea', required: true },
        { id: 'audio_file', label: 'Radio Edit Audio (3:30 max)', type: 'file', required: true },
        { id: 'cover_art', label: 'Cover Art', type: 'file', required: true }
      ]
    },
    {
      id: 'brand-collaboration',
      name: '🤝 Brand Collaboration Request',
      type: 'general',
      description: 'Connect with brands for collaborations',
      icon: Briefcase,
      color: 'from-teal-500 to-cyan-600',
      tags: ['brand', 'collaboration', 'partnership'],
      fields: [
        { id: 'artist_name', label: 'Artist/Creator Name', type: 'text', required: true },
        { id: 'email', label: 'Email', type: 'email', required: true },
        { id: 'phone', label: 'Phone', type: 'phone', required: true },
        { id: 'social_following', label: 'Total Social Following', type: 'number', required: true },
        { id: 'category', label: 'Collaboration Category', type: 'select', required: true, options: ['Fashion', 'Technology', 'Food & Beverage', 'Lifestyle', 'Gaming', 'Sports', 'Any'] },
        { id: 'past_collaborations', label: 'Past Brand Collaborations', type: 'textarea', required: false },
        { id: 'rate_card', label: 'Rate Card (₹)', type: 'textarea', required: true },
        { id: 'media_kit', label: 'Upload Media Kit', type: 'file', required: false },
        { id: 'availability', label: 'Available For', type: 'select', required: true, options: ['Sponsored Content', 'Brand Ambassador', 'Product Endorsement', 'All'] }
      ]
    },
    {
      id: 'songwriter-registration',
      name: '✍️ Songwriter Registration',
      type: 'verification',
      description: 'Register as a professional songwriter',
      icon: PenTool,
      color: 'from-orange-500 to-yellow-600',
      tags: ['songwriter', 'registration', 'pro'],
      fields: [
        { id: 'legal_name', label: 'Legal Name', type: 'text', required: true },
        { id: 'pen_name', label: 'Pen Name (if any)', type: 'text', required: false },
        { id: 'email', label: 'Email', type: 'email', required: true },
        { id: 'phone', label: 'Phone', type: 'phone', required: true },
        { id: 'experience_years', label: 'Years of Experience', type: 'number', required: true },
        { id: 'languages', label: 'Languages You Write In', type: 'textarea', required: true },
        { id: 'genres', label: 'Preferred Genres', type: 'textarea', required: true },
        { id: 'published_works', label: 'Published Works (titles)', type: 'textarea', required: false },
        { id: 'sample_lyrics', label: 'Sample Lyrics/Portfolio Link', type: 'textarea', required: true },
        { id: 'ipi_number', label: 'IPI Number (if registered)', type: 'text', required: false },
        { id: 'pro_membership', label: 'PRO Membership', type: 'select', required: false, options: ['IPRS', 'ASCAP', 'BMI', 'PRS', 'None'] }
      ]
    },
    {
      id: 'producer-registration',
      name: '🎹 Music Producer Registration',
      type: 'verification',
      description: 'Register as a professional music producer',
      icon: Disc,
      color: 'from-violet-600 to-purple-700',
      tags: ['producer', 'registration', 'pro'],
      fields: [
        { id: 'producer_name', label: 'Producer/Stage Name', type: 'text', required: true },
        { id: 'legal_name', label: 'Legal Name', type: 'text', required: true },
        { id: 'email', label: 'Email', type: 'email', required: true },
        { id: 'phone', label: 'Phone', type: 'phone', required: true },
        { id: 'experience_years', label: 'Years of Experience', type: 'number', required: true },
        { id: 'daw_used', label: 'Primary DAW', type: 'select', required: true, options: ['FL Studio', 'Ableton Live', 'Logic Pro', 'Pro Tools', 'Cubase', 'Other'] },
        { id: 'genres', label: 'Genres You Produce', type: 'textarea', required: true },
        { id: 'credits', label: 'Production Credits', type: 'textarea', required: false },
        { id: 'portfolio', label: 'Portfolio/Demo Links', type: 'textarea', required: true },
        { id: 'sample_pack', label: 'Upload Beat/Sample', type: 'file', required: false }
      ]
    },
    {
      id: 'dj-booking',
      name: '🎧 DJ Booking Request',
      type: 'general',
      description: 'Request DJ booking for events',
      icon: Headphones,
      color: 'from-pink-600 to-rose-700',
      tags: ['dj', 'booking', 'event'],
      fields: [
        { id: 'organizer_name', label: 'Organizer Name', type: 'text', required: true },
        { id: 'email', label: 'Email', type: 'email', required: true },
        { id: 'phone', label: 'Phone', type: 'phone', required: true },
        { id: 'event_type', label: 'Event Type', type: 'select', required: true, options: ['Club Night', 'Festival', 'Wedding', 'Corporate', 'Private Party', 'College Event'] },
        { id: 'event_date', label: 'Event Date', type: 'date', required: true },
        { id: 'venue', label: 'Venue Name & Address', type: 'textarea', required: true },
        { id: 'expected_crowd', label: 'Expected Crowd Size', type: 'number', required: true },
        { id: 'set_duration', label: 'Set Duration (hours)', type: 'number', required: true },
        { id: 'music_genre', label: 'Preferred Music Genre', type: 'select', required: true, options: ['EDM', 'Hip-Hop', 'Bollywood', 'Commercial', 'Techno/House', 'Mixed'] },
        { id: 'budget', label: 'Budget Range (₹)', type: 'select', required: true, options: ['Under ₹25,000', '₹25,000-₹50,000', '₹50,000-₹1,00,000', 'Above ₹1,00,000'] },
        { id: 'equipment_provided', label: 'Equipment Provided?', type: 'select', required: true, options: ['Full Setup', 'DJ Needs to Bring', 'Partial'] }
      ]
    },
    {
      id: 'remix-request',
      name: '🔄 Official Remix Request',
      type: 'general',
      description: 'Request an official remix of your song',
      icon: Music,
      color: 'from-cyan-500 to-blue-600',
      tags: ['remix', 'collaboration', 'production'],
      fields: [
        { id: 'original_track', label: 'Original Track Name', type: 'text', required: true },
        { id: 'artist_name', label: 'Original Artist Name', type: 'text', required: true },
        { id: 'email', label: 'Email', type: 'email', required: true },
        { id: 'remix_style', label: 'Desired Remix Style', type: 'select', required: true, options: ['EDM', 'Lo-Fi', 'Acoustic', 'Hip-Hop', 'Trap', 'House', 'Techno', 'Other'] },
        { id: 'preferred_remixer', label: 'Preferred Remixer (if any)', type: 'text', required: false },
        { id: 'stems_available', label: 'Stems Available?', type: 'select', required: true, options: ['Yes - Full Stems', 'Yes - Partial', 'No'] },
        { id: 'deadline', label: 'Required By', type: 'date', required: true },
        { id: 'budget', label: 'Remix Budget (₹)', type: 'number', required: true },
        { id: 'royalty_split', label: 'Proposed Royalty Split', type: 'text', required: true },
        { id: 'original_audio', label: 'Upload Original Audio', type: 'file', required: true }
      ]
    },
    {
      id: 'fan-club-registration',
      name: '💜 Fan Club Registration',
      type: 'general',
      description: 'Set up official artist fan club',
      icon: Users,
      color: 'from-purple-500 to-indigo-600',
      tags: ['fanclub', 'community', 'engagement'],
      fields: [
        { id: 'artist_name', label: 'Artist Name', type: 'text', required: true },
        { id: 'email', label: 'Email', type: 'email', required: true },
        { id: 'fan_club_name', label: 'Fan Club Name', type: 'text', required: true },
        { id: 'current_fanbase', label: 'Current Total Followers', type: 'number', required: true },
        { id: 'exclusive_content', label: 'Exclusive Content Plans', type: 'textarea', required: true },
        { id: 'membership_tiers', label: 'Membership Tiers (Free/Paid)', type: 'select', required: true, options: ['Free Only', 'Paid Only', 'Both Free & Paid'] },
        { id: 'pricing', label: 'Monthly Membership Price (₹)', type: 'number', required: false },
        { id: 'benefits', label: 'Member Benefits', type: 'textarea', required: true }
      ]
    },
    {
      id: 'nft-music-release',
      name: '🎨 NFT Music Release',
      type: 'general',
      description: 'Release your music as NFT collectibles',
      icon: Code,
      color: 'from-gradient-500 to-emerald-600',
      tags: ['nft', 'web3', 'blockchain', 'premium'],
      fields: [
        { id: 'track_name', label: 'Track Name', type: 'text', required: true },
        { id: 'artist_name', label: 'Artist Name', type: 'text', required: true },
        { id: 'email', label: 'Email', type: 'email', required: true },
        { id: 'wallet_address', label: 'Crypto Wallet Address', type: 'text', required: true },
        { id: 'nft_type', label: 'NFT Type', type: 'select', required: true, options: ['Music Only', 'Music + Artwork', 'Music Video', 'Exclusive Bundle'] },
        { id: 'editions', label: 'Number of Editions', type: 'select', required: true, options: ['1 of 1', 'Limited (10)', 'Limited (100)', 'Open Edition'] },
        { id: 'starting_price', label: 'Starting Price (ETH/MATIC)', type: 'text', required: true },
        { id: 'blockchain', label: 'Preferred Blockchain', type: 'select', required: true, options: ['Ethereum', 'Polygon', 'Solana', 'Tezos'] },
        { id: 'royalty_percentage', label: 'Creator Royalty (%)', type: 'number', required: true },
        { id: 'artwork', label: 'Upload NFT Artwork', type: 'file', required: true },
        { id: 'audio_file', label: 'Upload Audio', type: 'file', required: true }
      ]
    },
    {
      id: 'emergency-takedown',
      name: '🚨 Emergency Takedown Request',
      type: 'verification',
      description: 'Urgent request to remove unauthorized content',
      icon: AlertCircle,
      color: 'from-red-600 to-red-800',
      tags: ['emergency', 'takedown', 'urgent', 'hot'],
      fields: [
        { id: 'requestor_name', label: 'Your Name', type: 'text', required: true },
        { id: 'email', label: 'Email', type: 'email', required: true },
        { id: 'phone', label: 'Emergency Phone', type: 'phone', required: true },
        { id: 'content_url', label: 'Unauthorized Content URL', type: 'text', required: true },
        { id: 'platform', label: 'Platform', type: 'select', required: true, options: ['YouTube', 'Spotify', 'Apple Music', 'TikTok', 'Instagram', 'Facebook', 'Other'] },
        { id: 'original_content', label: 'Your Original Content Link', type: 'text', required: true },
        { id: 'issue_type', label: 'Issue Type', type: 'select', required: true, options: ['Copyright Infringement', 'Unauthorized Upload', 'Stolen Release', 'Fake Account', 'Other'] },
        { id: 'description', label: 'Detailed Description', type: 'textarea', required: true },
        { id: 'proof', label: 'Upload Proof/Evidence', type: 'file', required: true },
        { id: 'declaration', label: 'I declare this information is accurate', type: 'checkbox', required: true }
      ]
    }
  ];

  const categories = [
    { id: 'all', label: 'All Templates', icon: FileText, count: templates.length },
    { id: 'kyc', label: 'KYC', icon: Shield, count: templates.filter(t => t.type === 'kyc').length },
    { id: 'agreement', label: 'Agreements', icon: FileSignature, count: templates.filter(t => t.type === 'agreement').length },
    { id: 'tax', label: 'Tax', icon: ClipboardList, count: templates.filter(t => t.type === 'tax').length },
    { id: 'profile', label: 'Profile', icon: User, count: templates.filter(t => t.type === 'profile').length },
    { id: 'verification', label: 'Verification', icon: Award, count: templates.filter(t => t.type === 'verification').length },
    { id: 'general', label: 'General', icon: FileText, count: templates.filter(t => t.type === 'general').length },
    { id: 'competition', label: 'Events & Competitions', icon: Trophy, count: templates.filter(t => t.type === 'competition').length }
  ];

  // Filter for "hot" (new/featured) templates
  const hotTemplates = templates.filter(t => t.tags.includes('hot'));

  const filteredTemplates = selectedCategory === 'all' 
    ? templates 
    : templates.filter(t => t.type === selectedCategory);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-lg shadow-purple-500/30 animate-pulse">
          <Sparkles className="w-7 h-7 text-white" />
        </div>
        <div>
          <h3 className="text-xl font-bold text-white flex items-center gap-2">
            Form Templates Library
            <Badge className="bg-purple-500/20 text-purple-400 border-purple-500/30">
              {templates.length} Templates
            </Badge>
          </h3>
          <p className="text-gray-400 text-sm">Choose a template to create your form quickly</p>
        </div>
      </div>

      {/* Categories */}
      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => {
          const Icon = cat.icon;
          return (
            <Button
              key={cat.id}
              variant={selectedCategory === cat.id ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedCategory(cat.id)}
              className={`${
                selectedCategory === cat.id 
                  ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white' 
                  : 'border-white/20 text-white hover:bg-white/10'
              }`}
            >
              <Icon className="w-4 h-4 mr-1" />
              {cat.label}
              <Badge className="ml-1 bg-white/20 text-current text-xs">{cat.count}</Badge>
            </Button>
          );
        })}
      </div>

      {/* Templates Grid */}
      <ScrollArea className="h-[500px]">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pr-4">
          {filteredTemplates.map((template, index) => {
            const Icon = template.icon;
            return (
              <Card
                key={template.id}
                className="group relative overflow-hidden bg-gradient-to-br from-slate-800/50 to-slate-900/50 border-white/10 hover:border-purple-500/50 transition-all hover:scale-[1.02] cursor-pointer animate-slide-in"
                style={{ animationDelay: `${index * 50}ms` }}
                onClick={() => onSelectTemplate(template)}
              >
                {/* Background glow */}
                <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${template.color} opacity-10 rounded-full blur-3xl group-hover:opacity-20 transition-opacity`} />
                
                {/* Premium badge */}
                {template.tags.includes('premium') && (
                  <div className="absolute top-2 right-2">
                    <Badge className="bg-gradient-to-r from-yellow-400 to-amber-500 text-black text-xs animate-pulse">
                      <Crown className="w-3 h-3 mr-1" />
                      Premium
                    </Badge>
                  </div>
                )}

                <CardContent className="p-4 relative z-10">
                  <div className="flex items-start gap-4">
                    <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${template.color} flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform`}>
                      <Icon className="w-7 h-7 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-white font-bold text-lg group-hover:text-purple-300 transition-colors">
                        {template.name}
                      </h4>
                      <p className="text-gray-400 text-sm mt-1 line-clamp-2">
                        {template.description}
                      </p>
                      <div className="flex flex-wrap gap-1 mt-2">
                        {template.tags.slice(0, 3).map((tag) => (
                          <Badge key={tag} className="bg-white/10 text-gray-300 text-xs border-0">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                      <p className="text-gray-500 text-xs mt-2">
                        {template.fields.length} fields • {template.fields.filter(f => f.required).length} required
                      </p>
                    </div>
                  </div>

                  {/* Action */}
                  <Button
                    className="w-full mt-4 bg-gradient-to-r from-purple-500 to-pink-500 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                    size="sm"
                    onClick={(e) => { e.stopPropagation(); onSelectTemplate(template); }}
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Use This Template
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </ScrollArea>

      <style>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes slide-in {
          from { opacity: 0; transform: translateX(-10px); }
          to { opacity: 1; transform: translateX(0); }
        }
        .animate-fade-in {
          animation: fade-in 0.5s ease-out;
        }
        .animate-slide-in {
          animation: slide-in 0.3s ease-out forwards;
        }
      `}</style>
    </div>
  );
}
