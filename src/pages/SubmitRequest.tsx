// @ts-nocheck
import React, { useState, useEffect } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { 
  Send, CheckCircle, Clock, AlertCircle, Music, Mic2, Building2, 
  Smartphone, Instagram, AlertTriangle, FileEdit, HelpCircle, 
  XCircle, Sparkles, Zap, Globe, RefreshCw
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import db from '@/lib/shared/kliv-database.js';
import auth from '@/lib/shared/kliv-auth.js';
import functions from '@/lib/shared/kliv-functions.js';

interface Request {
  _row_id: number;
  request_type: string;
  title: string;
  description: string;
  track_title?: string;
  spotify_url?: string;
  instagram_url?: string;
  phone_number?: string;
  status: string;
  admin_response?: string;
  _created_at: number;
}

const requestTypes = [
  {
    id: 'song_not_live',
    title: 'Song Not Live on Platform',
    description: 'Your song was uploaded but not appearing on streaming platforms',
    icon: AlertTriangle,
    color: 'red',
    gradient: 'from-red-500/20 to-orange-500/20',
    borderColor: 'border-red-500/30',
    requiresTrack: true,
  },
  {
    id: 'spotify_profile',
    title: 'Spotify Profile Linking',
    description: 'Request to link your Spotify artist profile',
    icon: Music,
    color: 'green',
    gradient: 'from-green-500/20 to-emerald-500/20',
    borderColor: 'border-green-500/30',
    requiresUrl: true,
    urlPlaceholder: 'https://open.spotify.com/artist/...',
  },
  {
    id: 'caller_tune',
    title: 'Caller Tune Not Available',
    description: 'Request for caller tune/JioTunes availability',
    icon: Smartphone,
    color: 'blue',
    gradient: 'from-blue-500/20 to-cyan-500/20',
    borderColor: 'border-blue-500/30',
    requiresTrack: true,
    requiresPhone: true,
  },
  {
    id: 'instagram_profile',
    title: 'Link Instagram Profile',
    description: 'Link your Instagram profile for artist verification',
    icon: Instagram,
    color: 'pink',
    gradient: 'from-pink-500/20 to-rose-500/20',
    borderColor: 'border-pink-500/30',
    requiresUrl: true,
    urlPlaceholder: 'https://instagram.com/yourusername',
  },
  {
    id: 'song_correction',
    title: 'Song Correction Request',
    description: 'Correct metadata, artist credits, or track details',
    icon: FileEdit,
    color: 'yellow',
    gradient: 'from-yellow-500/20 to-amber-500/20',
    borderColor: 'border-yellow-500/30',
    requiresTrack: true,
  },
  {
    id: 'other',
    title: 'Other Request',
    description: 'Any other request or query',
    icon: HelpCircle,
    color: 'purple',
    gradient: 'from-purple-500/20 to-violet-500/20',
    borderColor: 'border-purple-500/30',
  },
];

const SubmitRequest = () => {
  const [selectedType, setSelectedType] = useState<string>('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [trackTitle, setTrackTitle] = useState('');
  const [spotifyUrl, setSpotifyUrl] = useState('');
  const [instagramUrl, setInstagramUrl] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [requests, setRequests] = useState<Request[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const user = await auth.getUser();
      if (user) {
        const userId = user.userUuid || user.uuid;
        console.log('Fetching requests for user:', userId);
        
        const data = await db.query('artist_requests', {
          user_id: `eq.${userId}`,
          order: '_created_at.desc'
        }) || [];
        setRequests(data);
      }
    } catch (error) {
      console.error('Error fetching requests:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedType || !description) {
      toast({ 
        title: 'Missing Information',
        description: 'Please select a request type and provide a description',
        variant: 'destructive' 
      });
      return;
    }

    const typeConfig = requestTypes.find(t => t.id === selectedType);
    
    if (typeConfig?.requiresTrack && !trackTitle) {
      toast({ 
        title: 'Track Required',
        description: 'Please enter the track title',
        variant: 'destructive' 
      });
      return;
    }

    if (typeConfig?.requiresUrl && typeConfig.id === 'spotify_profile' && !spotifyUrl) {
      toast({ 
        title: 'Spotify URL Required',
        description: 'Please provide your Spotify profile URL',
        variant: 'destructive' 
      });
      return;
    }

    if (typeConfig?.requiresUrl && typeConfig.id === 'instagram_profile' && !instagramUrl) {
      toast({ 
        title: 'Instagram URL Required',
        description: 'Please provide your Instagram profile URL',
        variant: 'destructive' 
      });
      return;
    }

    if (typeConfig?.requiresPhone && !phoneNumber) {
      toast({ 
        title: 'Phone Number Required',
        description: 'Please provide your phone number for caller tune',
        variant: 'destructive' 
      });
      return;
    }

    setSubmitting(true);
    try {
      const user = await auth.getUser();
      if (!user) {
        toast({ title: 'Authentication Error', variant: 'destructive' });
        return;
      }

      const userId = user.userUuid || user.uuid;
      const typeConfig = requestTypes.find(t => t.id === selectedType)!;

      await db.insert('artist_requests', {
        user_id: userId,
        user_email: user.email || '',
        request_type: selectedType,
        title: typeConfig.title,
        description,
        track_title: trackTitle || null,
        spotify_url: spotifyUrl || null,
        instagram_url: instagramUrl || null,
        phone_number: phoneNumber || null,
        status: 'pending',
        _created_at: Math.floor(Date.now() / 1000),
      });

      // 🧾 Automatic invoice PDF — artist ke Email/WhatsApp/Telegram/SMS par + admin alert (4 channels)
      let reqInvoiceNo = '';
      try {
        const inv: any = await functions.post('request-invoice-notify', {
          action: 'submit',
          kind: 'request',
          item: typeConfig.title,
          amount: 0,
          paymentStatus: 'FREE (no charges)',
          details: {
            'Request Type': typeConfig.title,
            'Track': trackTitle || '-',
            'Spotify': spotifyUrl || '-',
            'Instagram': instagramUrl || '-',
            'Phone': phoneNumber || '-',
          },
        });
        reqInvoiceNo = inv?.invoiceNo || '';
      } catch { /* invoice best-effort */ }

      toast({ 
        title: 'Request Submitted! ✨',
        description: reqInvoiceNo
          ? `Your request has been submitted. Invoice ${reqInvoiceNo} aapke email/WhatsApp par bhej di gayi hai.`
          : 'Your request has been submitted. We will review it shortly.',
      });

      // Reset form
      setSelectedType('');
      setTitle('');
      setDescription('');
      setTrackTitle('');
      setSpotifyUrl('');
      setInstagramUrl('');
      setPhoneNumber('');

      // Refresh requests
      fetchRequests();
    } catch (error) {
      console.error('Submit error:', error);
      toast({ 
        title: 'Error',
        description: 'Failed to submit request. Please try again.',
        variant: 'destructive' 
      });
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp * 1000).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-green-400" />;
      case 'pending':
        return <Clock className="w-4 h-4 text-yellow-400 animate-pulse" />;
      case 'rejected':
        return <XCircle className="w-4 h-4 text-red-400" />;
      case 'in_progress':
        return <RefreshCw className="w-4 h-4 text-blue-400 animate-spin" />;
      default:
        return <Clock className="w-4 h-4 text-gray-400" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const baseClass = 'px-3 py-1 rounded-full text-xs font-medium';
    switch (status) {
      case 'completed':
        return `${baseClass} bg-green-500/20 text-green-400 border border-green-500/30`;
      case 'pending':
        return `${baseClass} bg-yellow-500/20 text-yellow-400 border border-yellow-500/30`;
      case 'rejected':
        return `${baseClass} bg-red-500/20 text-red-400 border border-red-500/30`;
      case 'in_progress':
        return `${baseClass} bg-blue-500/20 text-blue-400 border border-blue-500/30`;
      default:
        return `${baseClass} bg-gray-500/20 text-gray-400 border border-gray-500/30`;
    }
  };

  const typeConfig = selectedType ? requestTypes.find(t => t.id === selectedType) : null;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="relative overflow-hidden rounded-2xl p-6 sm:p-8">
          <div className="absolute inset-0 bg-gradient-to-r from-purple-600 via-pink-600 to-orange-500 animate-gradient-x" />
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNIDQwIDAgTCAwIDAgMCA0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLW9wYWNpdHk9IjAuMSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-30" />
          
          <div className="relative">
            <div className="flex items-center gap-3 mb-2">
              <Zap className="w-8 h-8 text-yellow-300 animate-pulse" />
              <h1 className="text-2xl sm:text-3xl font-display font-bold text-white">
                Submit a Request
              </h1>
              <Sparkles className="w-6 h-6 text-yellow-300 animate-bounce" />
            </div>
            <p className="text-white/80 text-lg">
              Need help? Submit your request and our team will assist you! 🎵
            </p>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left - New Request Form */}
          <div className="lg:col-span-2">
            <Card className="glass-morphism border-white/10 overflow-hidden">
              <CardHeader className="bg-gradient-to-r from-purple-500/10 to-pink-500/10 border-b border-white/10">
                <CardTitle className="text-white flex items-center gap-2">
                  <Send className="w-5 h-5 text-purple-400" />
                  New Request
                </CardTitle>
                <CardDescription className="text-gray-400">
                  Select a request type and provide details
                </CardDescription>
              </CardHeader>
              <CardContent className="p-6">
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Request Type Selection */}
                  <div className="space-y-3">
                    <Label className="text-white font-medium">Select Request Type</Label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {requestTypes.map((type) => {
                        const IconComponent = type.icon;
                        return (
                          <button
                            key={type.id}
                            type="button"
                            onClick={() => setSelectedType(type.id)}
                            className={`relative p-4 rounded-xl border transition-all duration-300 hover:scale-[1.02] text-left ${
                              selectedType === type.id
                                ? `${type.gradient} ${type.borderColor} ring-2 ring-${type.color}-400/50`
                                : 'bg-white/5 border-white/10 hover:border-white/30'
                            }`}
                          >
                            <div className="flex items-start gap-3">
                              <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 bg-gradient-to-br ${type.gradient} ${type.borderColor}`}>
                                <IconComponent className={`w-5 h-5 text-${type.color}-400`} />
                              </div>
                              <div className="flex-1">
                                <h4 className={`text-sm font-semibold ${selectedType === type.id ? 'text-white' : 'text-gray-300'}`}>
                                  {type.title}
                                </h4>
                                <p className="text-xs text-gray-400 mt-1">
                                  {type.description}
                                </p>
                              </div>
                            </div>
                            {selectedType === type.id && (
                              <CheckCircle className="absolute top-2 right-2 w-5 h-5 text-green-400 animate-bounce" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Additional Fields based on selected type */}
                  {typeConfig?.requiresTrack && (
                    <div className="space-y-2 animate-fadeIn">
                      <Label htmlFor="trackTitle">Track Title *</Label>
                      <Input
                        id="trackTitle"
                        value={trackTitle}
                        onChange={(e) => setTrackTitle(e.target.value)}
                        placeholder="Enter the track name"
                        className="bg-white/5 border-white/10 focus:border-purple-500"
                      />
                    </div>
                  )}

                  {typeConfig?.requiresUrl && typeConfig.id === 'spotify_profile' && (
                    <div className="space-y-2 animate-fadeIn">
                      <Label htmlFor="spotifyUrl">Spotify Profile URL *</Label>
                      <Input
                        id="spotifyUrl"
                        value={spotifyUrl}
                        onChange={(e) => setSpotifyUrl(e.target.value)}
                        placeholder="https://open.spotify.com/artist/..."
                        className="bg-white/5 border-white/10 focus:border-green-500"
                      />
                    </div>
                  )}

                  {typeConfig?.requiresUrl && typeConfig.id === 'instagram_profile' && (
                    <div className="space-y-2 animate-fadeIn">
                      <Label htmlFor="instagramUrl">Instagram Profile URL *</Label>
                      <Input
                        id="instagramUrl"
                        value={instagramUrl}
                        onChange={(e) => setInstagramUrl(e.target.value)}
                        placeholder="https://instagram.com/yourusername"
                        className="bg-white/5 border-white/10 focus:border-pink-500"
                      />
                    </div>
                  )}

                  {typeConfig?.requiresPhone && (
                    <div className="space-y-2 animate-fadeIn">
                      <Label htmlFor="phoneNumber">Phone Number *</Label>
                      <Input
                        id="phoneNumber"
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        placeholder="+91 XXXXX XXXXX"
                        className="bg-white/5 border-white/10 focus:border-blue-500"
                      />
                    </div>
                  )}

                  {/* Description */}
                  <div className="space-y-2">
                    <Label htmlFor="description">Description *</Label>
                    <Textarea
                      id="description"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Provide detailed information about your request..."
                      className="bg-white/5 border-white/10 focus:border-purple-500 min-h-32"
                      required
                    />
                  </div>

                  {/* Submit Button */}
                  <Button
                    type="submit"
                    className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 shadow-lg shadow-purple-500/25 transition-all hover:scale-[1.02] font-semibold"
                    disabled={submitting}
                  >
                    {submitting ? (
                      <>
                        <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4 mr-2" />
                        Submit Request
                      </>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* Recent Requests */}
            <Card className="glass-morphism border-white/10 mt-6">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Clock className="w-5 h-5 text-blue-400" />
                  Your Requests
                </CardTitle>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="flex items-center justify-center py-8">
                    <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
                  </div>
                ) : requests.length === 0 ? (
                  <div className="text-center py-8">
                    <HelpCircle className="w-12 h-12 text-gray-500 mx-auto mb-3" />
                    <p className="text-gray-400">No requests submitted yet</p>
                    <p className="text-sm text-gray-500 mt-1">Submit your first request above!</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {requests.slice(0, 5).map((request) => (
                      <div
                        key={request._row_id}
                        className="p-4 rounded-xl bg-white/5 border border-white/10 hover:border-white/20 transition-all hover:bg-white/10 group"
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <h4 className="text-white font-medium truncate">{request.title}</h4>
                              <span className={getStatusBadge(request.status)}>
                                {request.status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                              </span>
                            </div>
                            {request.track_title && (
                              <p className="text-sm text-gray-400">
                                <span className="text-purple-400 font-medium">Track:</span> {request.track_title}
                              </p>
                            )}
                            {request.admin_response && (
                              <div className="mt-2 p-2 rounded-lg bg-blue-500/10 border border-blue-500/30">
                                <p className="text-xs text-blue-400 font-medium mb-1">Admin Response:</p>
                                <p className="text-sm text-blue-300">{request.admin_response}</p>
                              </div>
                            )}
                            <p className="text-xs text-gray-500 mt-2">{formatDate(request._created_at)}</p>
                          </div>
                          <div className="flex-shrink-0">
                            {getStatusIcon(request.status)}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right - Quick Actions */}
          <div className="space-y-6">
            {/* Status Stats */}
            <Card className="glass-morphism border-white/10">
              <CardHeader>
                <CardTitle className="text-white">Request Stats</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/30">
                    <span className="text-yellow-400 text-sm">Pending</span>
                    <span className="text-white font-bold">
                      {requests.filter(r => r.status === 'pending').length}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-lg bg-blue-500/10 border border-blue-500/30">
                    <span className="text-blue-400 text-sm">In Progress</span>
                    <span className="text-white font-bold">
                      {requests.filter(r => r.status === 'in_progress').length}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-lg bg-green-500/10 border border-green-500/30">
                    <span className="text-green-400 text-sm">Completed</span>
                    <span className="text-white font-bold">
                      {requests.filter(r => r.status === 'completed').length}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quick Contact */}
            <Card className="glass-morphism border-white/10">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-orange-400" />
                  Need Quick Help?
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <a
                  href="mailto:rbstudiosmusic@proton.me"
                  className="flex items-center gap-3 p-3 rounded-lg bg-white/5 border border-white/10 hover:border-purple-500/50 hover:bg-purple-500/10 transition-all group"
                >
                  <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center">
                    <Globe className="w-5 h-5 text-purple-400 group-hover:scale-110 transition-transform" />
                  </div>
                  <div>
                    <p className="text-white text-sm font-medium">Email Support</p>
                    <p className="text-xs text-gray-400">rbstudiosmusic@proton.me</p>
                  </div>
                </a>
                <div className="p-4 rounded-lg bg-gradient-to-br from-orange-500/20 to-red-500/20 border border-orange-500/30">
                  <p className="text-orange-300 text-sm font-medium mb-2">⚡ Quick Response</p>
                  <p className="text-xs text-gray-400">
                    Most requests are resolved within 24-48 hours
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Tips */}
            <Card className="glass-morphism border-white/10">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-yellow-400" />
                  Tips
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="p-3 rounded-lg bg-white/5 border border-white/10 text-sm text-gray-300">
                  💡 Provide detailed information for faster resolution
                </div>
                <div className="p-3 rounded-lg bg-white/5 border border-white/10 text-sm text-gray-300">
                  📍 Include track titles when submitting music-related requests
                </div>
                <div className="p-3 rounded-lg bg-white/5 border border-white/10 text-sm text-gray-300">
                  🔗 Double-check URLs before submitting
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default SubmitRequest;