// @ts-nocheck
import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import {
  Users, Building2, Mic2, Plus, X, Check, Star, Crown,
  Sparkles, Globe, Mail, Phone, MapPin, User, Shield,
  Tag, Zap, CheckCircle, Clock
} from 'lucide-react';

interface AddUserFormData {
  display_name: string;
  label_name: string;
  email: string;
  phone: string;
  country: string;
  genre: string;
  bio: string;
  password: string;
  account_type: string;
}

interface AdminUserOptionsProps {
  onAddUser: (data: AddUserFormData) => Promise<void>;
  artistCount: number;
  labelCount: number;
  totalCount: number;
}

export default function AdminUserOptions({ onAddUser, artistCount, labelCount, totalCount }: AdminUserOptionsProps) {
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [addType, setAddType] = useState<'artist' | 'label'>('artist');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [formData, setFormData] = useState<AddUserFormData>({
    display_name: '',
    label_name: '',
    email: '',
    phone: '',
    country: '',
    genre: '',
    bio: '',
    password: '',
    account_type: 'artist'
  });

  const resetForm = () => {
    setFormData({
      display_name: '',
      label_name: '',
      email: '',
      phone: '',
      country: '',
      genre: '',
      bio: '',
      password: '',
      account_type: 'artist'
    });
  };

  const openAddDialog = (type: 'artist' | 'label') => {
    setAddType(type);
    setFormData(prev => ({ ...prev, account_type: type }));
    setShowAddDialog(true);
    setShowSuccess(false);
  };

  const handleSubmit = async () => {
    if (!formData.display_name && !formData.label_name) return;
    setIsSubmitting(true);
    try {
      await onAddUser(formData);
      setShowSuccess(true);
      setTimeout(() => {
        setShowAddDialog(false);
        setShowSuccess(false);
        resetForm();
      }, 1500);
    } catch (err) {
      console.log('Error adding user:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      {/* Stylish Action Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Add New Artist Card */}
        <Card
          className="group relative overflow-hidden cursor-pointer border-purple-500/30 hover:border-purple-400/60 transition-all duration-500 hover:shadow-2xl hover:shadow-purple-500/20 hover:-translate-y-1"
          onClick={() => openAddDialog('artist')}
        >
          {/* Animated gradient background */}
          <div className="absolute inset-0 bg-gradient-to-br from-purple-600/20 via-pink-600/10 to-blue-600/20 opacity-60 group-hover:opacity-100 transition-opacity duration-500" />
          <div className="absolute inset-0 bg-gradient-to-r from-purple-500/0 via-purple-500/10 to-purple-500/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />

          {/* Floating particles */}
          <div className="absolute top-3 right-3 w-2 h-2 rounded-full bg-purple-400/50 animate-float-vertical" />
          <div className="absolute top-8 right-8 w-1.5 h-1.5 rounded-full bg-pink-400/40 animate-bounce-subtle" style={{ animationDelay: '0.5s' }} />
          <div className="absolute bottom-5 left-5 w-1 h-1 rounded-full bg-blue-400/30 animate-pulse" />

          <CardContent className="relative p-6">
            <div className="flex items-center gap-4">
              <div className="relative">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center shadow-lg shadow-purple-500/30 group-hover:shadow-purple-500/50 transition-shadow duration-300 group-hover:scale-110 transform-gpu">
                  <Mic2 className="w-8 h-8 text-white group-hover:animate-bounce-subtle" />
                </div>
                <div className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center border-2 border-slate-900 group-hover:scale-110 transition-transform">
                  <Plus className="w-4 h-4 text-white" />
                </div>
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  Add New Artist
                  <Star className="w-4 h-4 text-yellow-400 group-hover:animate-spin-slow" />
                </h3>
                <p className="text-sm text-gray-400 mt-0.5">Register a new artist to the platform</p>
                <div className="flex items-center gap-2 mt-2">
                  <Badge className="bg-purple-500/20 text-purple-400 border-purple-500/30 text-xs">
                    🎤 {artistCount} Artists
                  </Badge>
                </div>
              </div>
            </div>

            {/* Hover reveal action hint */}
            <div className="mt-4 flex items-center gap-2 text-purple-400 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-2 group-hover:translate-y-0">
              <Zap className="w-4 h-4" />
              <span className="text-sm font-medium">Click to add artist</span>
            </div>
          </CardContent>
        </Card>

        {/* Add New Label Card */}
        <Card
          className="group relative overflow-hidden cursor-pointer border-orange-500/30 hover:border-orange-400/60 transition-all duration-500 hover:shadow-2xl hover:shadow-orange-500/20 hover:-translate-y-1"
          onClick={() => openAddDialog('label')}
        >
          {/* Animated gradient background */}
          <div className="absolute inset-0 bg-gradient-to-br from-orange-600/20 via-amber-600/10 to-yellow-600/20 opacity-60 group-hover:opacity-100 transition-opacity duration-500" />
          <div className="absolute inset-0 bg-gradient-to-r from-orange-500/0 via-orange-500/10 to-orange-500/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />

          {/* Floating particles */}
          <div className="absolute top-3 right-3 w-2 h-2 rounded-full bg-orange-400/50 animate-float-vertical" style={{ animationDelay: '0.3s' }} />
          <div className="absolute top-8 right-8 w-1.5 h-1.5 rounded-full bg-amber-400/40 animate-bounce-subtle" style={{ animationDelay: '0.8s' }} />
          <div className="absolute bottom-5 left-5 w-1 h-1 rounded-full bg-yellow-400/30 animate-pulse" />

          <CardContent className="relative p-6">
            <div className="flex items-center gap-4">
              <div className="relative">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-600 flex items-center justify-center shadow-lg shadow-orange-500/30 group-hover:shadow-orange-500/50 transition-shadow duration-300 group-hover:scale-110 transform-gpu">
                  <Building2 className="w-8 h-8 text-white group-hover:animate-bounce-subtle" />
                </div>
                <div className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center border-2 border-slate-900 group-hover:scale-110 transition-transform">
                  <Plus className="w-4 h-4 text-white" />
                </div>
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  Add New Label
                  <Crown className="w-4 h-4 text-orange-400 group-hover:animate-float-label" />
                </h3>
                <p className="text-sm text-gray-400 mt-0.5">Register a new record label</p>
                <div className="flex items-center gap-2 mt-2">
                  <Badge className="bg-orange-500/20 text-orange-400 border-orange-500/30 text-xs">
                    🏢 {labelCount} Labels
                  </Badge>
                </div>
              </div>
            </div>

            {/* Hover reveal action hint */}
            <div className="mt-4 flex items-center gap-2 text-orange-400 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-2 group-hover:translate-y-0">
              <Zap className="w-4 h-4" />
              <span className="text-sm font-medium">Click to add label</span>
            </div>
          </CardContent>
        </Card>

        {/* Quick Stats Summary Card */}
        <Card className="group relative overflow-hidden border-cyan-500/30 hover:border-cyan-400/60 transition-all duration-500 hover:shadow-2xl hover:shadow-cyan-500/20">
          <div className="absolute inset-0 bg-gradient-to-br from-cyan-600/20 via-blue-600/10 to-indigo-600/20 opacity-60 group-hover:opacity-100 transition-opacity duration-500" />
          <CardContent className="relative p-6">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg">
                <Users className="w-7 h-7 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Platform Stats</h3>
                <p className="text-sm text-gray-400">Users overview</p>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="text-center p-3 bg-white/5 rounded-xl border border-white/5 hover:border-purple-500/30 transition-colors">
                <p className="text-2xl font-bold text-purple-400 animate-fade-in">{totalCount}</p>
                <p className="text-[10px] text-gray-400 mt-1 uppercase tracking-wider">Total</p>
              </div>
              <div className="text-center p-3 bg-white/5 rounded-xl border border-white/5 hover:border-pink-500/30 transition-colors">
                <p className="text-2xl font-bold text-pink-400 animate-fade-in">{artistCount}</p>
                <p className="text-[10px] text-gray-400 mt-1 uppercase tracking-wider">Artists</p>
              </div>
              <div className="text-center p-3 bg-white/5 rounded-xl border border-white/5 hover:border-orange-500/30 transition-colors">
                <p className="text-2xl font-bold text-orange-400 animate-fade-in">{labelCount}</p>
                <p className="text-[10px] text-gray-400 mt-1 uppercase tracking-wider">Labels</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Add Artist/Label Dialog */}
      <Dialog open={showAddDialog} onOpenChange={(v) => { setShowAddDialog(v); if (!v) { resetForm(); setShowSuccess(false); } }}>
        <DialogContent className="bg-gradient-to-br from-slate-900 via-purple-900/20 to-slate-900 border-white/10 max-w-lg max-h-[90vh] overflow-y-auto p-0">
          {/* Header with animated gradient */}
          <div className={`relative overflow-hidden p-6 border-b border-white/10 ${
            addType === 'artist' 
              ? 'bg-gradient-to-r from-purple-600/30 via-pink-600/20 to-purple-600/30' 
              : 'bg-gradient-to-r from-orange-600/30 via-amber-600/20 to-orange-600/30'
          }`}>
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent animate-shimmer" style={{ backgroundSize: '200% 100%' }} />
            <DialogHeader className="relative">
              <div className="flex items-center gap-4">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg animate-elastic-pop ${
                  addType === 'artist'
                    ? 'bg-gradient-to-br from-purple-500 to-pink-600 shadow-purple-500/30'
                    : 'bg-gradient-to-br from-orange-500 to-amber-600 shadow-orange-500/30'
                }`}>
                  {addType === 'artist' 
                    ? <Mic2 className="w-7 h-7 text-white" /> 
                    : <Building2 className="w-7 h-7 text-white" />
                  }
                </div>
                <div>
                  <DialogTitle className="text-xl font-bold text-white flex items-center gap-2">
                    {addType === 'artist' ? '🎤 Add New Artist' : '🏢 Add New Label'}
                    {addType === 'artist' 
                      ? <Sparkles className="w-5 h-5 text-yellow-400 animate-pulse" /> 
                      : <Crown className="w-5 h-5 text-orange-400 animate-float-label" />
                    }
                  </DialogTitle>
                  <DialogDescription className="text-gray-400 mt-1">
                    {addType === 'artist' 
                      ? 'Register a new artist to Royal Banjara Studio' 
                      : 'Register a new record label to the platform'
                    }
                  </DialogDescription>
                </div>
              </div>
            </DialogHeader>
          </div>

          {/* Success State */}
          {showSuccess ? (
            <div className="p-12 text-center animate-scale-in">
              <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center animate-bounce-in shadow-lg shadow-green-500/30">
                <CheckCircle className="w-10 h-10 text-white" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">
                {addType === 'artist' ? '🎤 Artist Added!' : '🏢 Label Added!'}
              </h3>
              <p className="text-gray-400">Successfully added to the platform</p>
            </div>
          ) : (
            /* Form Content */
            <div className="p-6 space-y-5 animate-fade-in">
              {/* Type Selector - Animated Toggle */}
              <div className="flex gap-3">
                <button
                  onClick={() => { setAddType('artist'); setFormData(prev => ({ ...prev, account_type: 'artist' })); }}
                  className={`flex-1 p-4 rounded-xl border-2 transition-all duration-300 flex items-center gap-3 ${
                    addType === 'artist'
                      ? 'border-purple-500 bg-purple-500/20 shadow-lg shadow-purple-500/10 scale-[1.02]'
                      : 'border-white/10 bg-white/5 hover:border-purple-500/30 hover:bg-purple-500/5'
                  }`}
                >
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                    addType === 'artist' ? 'bg-purple-500 shadow-purple-500/30 shadow-md' : 'bg-white/10'
                  }`}>
                    <Mic2 className={`w-5 h-5 ${addType === 'artist' ? 'text-white' : 'text-gray-400'}`} />
                  </div>
                  <div className="text-left">
                    <p className={`font-bold text-sm ${addType === 'artist' ? 'text-white' : 'text-gray-400'}`}>Artist</p>
                    <p className="text-xs text-gray-500">Music creator</p>
                  </div>
                  {addType === 'artist' && <Check className="w-5 h-5 text-purple-400 ml-auto animate-scale-in" />}
                </button>
                <button
                  onClick={() => { setAddType('label'); setFormData(prev => ({ ...prev, account_type: 'label' })); }}
                  className={`flex-1 p-4 rounded-xl border-2 transition-all duration-300 flex items-center gap-3 ${
                    addType === 'label'
                      ? 'border-orange-500 bg-orange-500/20 shadow-lg shadow-orange-500/10 scale-[1.02]'
                      : 'border-white/10 bg-white/5 hover:border-orange-500/30 hover:bg-orange-500/5'
                  }`}
                >
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                    addType === 'label' ? 'bg-orange-500 shadow-orange-500/30 shadow-md' : 'bg-white/10'
                  }`}>
                    <Building2 className={`w-5 h-5 ${addType === 'label' ? 'text-white' : 'text-gray-400'}`} />
                  </div>
                  <div className="text-left">
                    <p className={`font-bold text-sm ${addType === 'label' ? 'text-white' : 'text-gray-400'}`}>Label</p>
                    <p className="text-xs text-gray-500">Record label</p>
                  </div>
                  {addType === 'label' && <Check className="w-5 h-5 text-orange-400 ml-auto animate-scale-in" />}
                </button>
              </div>

              {/* Form Fields with icons */}
              <div className="space-y-4">
                {/* Name */}
                <div className="space-y-2">
                  <Label className="text-gray-300 flex items-center gap-2 text-sm">
                    <User className="w-4 h-4 text-purple-400" />
                    {addType === 'artist' ? 'Artist / Display Name *' : 'Label Name *'}
                  </Label>
                  <Input
                    placeholder={addType === 'artist' ? "Enter artist name..." : "Enter label name..."}
                    value={addType === 'artist' ? formData.display_name : formData.label_name}
                    onChange={(e) => {
                      if (addType === 'artist') {
                        setFormData(prev => ({ ...prev, display_name: e.target.value }));
                      } else {
                        setFormData(prev => ({ ...prev, label_name: e.target.value, display_name: e.target.value }));
                      }
                    }}
                    className="bg-white/5 border-white/10 h-11 focus:border-purple-500/50 transition-colors"
                  />
                </div>

                {/* Email & Phone Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-gray-300 flex items-center gap-2 text-sm">
                      <Mail className="w-4 h-4 text-blue-400" />
                      Email
                    </Label>
                    <Input
                      type="email"
                      placeholder="email@example.com"
                      value={formData.email}
                      onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                      className="bg-white/5 border-white/10 h-11 focus:border-blue-500/50 transition-colors"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-300 flex items-center gap-2 text-sm">
                      <Phone className="w-4 h-4 text-green-400" />
                      Phone
                    </Label>
                    <Input
                      placeholder="+91 XXXXX XXXXX"
                      value={formData.phone}
                      onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                      className="bg-white/5 border-white/10 h-11 focus:border-green-500/50 transition-colors"
                    />
                  </div>
                </div>

                {/* Country & Genre Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-gray-300 flex items-center gap-2 text-sm">
                      <Globe className="w-4 h-4 text-cyan-400" />
                      Country
                    </Label>
                    <Select value={formData.country} onValueChange={(v) => setFormData(prev => ({ ...prev, country: v }))}>
                      <SelectTrigger className="bg-white/5 border-white/10 h-11">
                        <SelectValue placeholder="Select country" />
                      </SelectTrigger>
                      <SelectContent className="bg-slate-900 border-white/10">
                        <SelectItem value="India">🇮🇳 India</SelectItem>
                        <SelectItem value="USA">🇺🇸 USA</SelectItem>
                        <SelectItem value="UK">🇬🇧 UK</SelectItem>
                        <SelectItem value="Canada">🇨🇦 Canada</SelectItem>
                        <SelectItem value="Australia">🇦🇺 Australia</SelectItem>
                        <SelectItem value="Germany">🇩🇪 Germany</SelectItem>
                        <SelectItem value="France">🇫🇷 France</SelectItem>
                        <SelectItem value="Japan">🇯🇵 Japan</SelectItem>
                        <SelectItem value="Brazil">🇧🇷 Brazil</SelectItem>
                        <SelectItem value="Other">🌍 Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-gray-300 flex items-center gap-2 text-sm">
                      <Tag className="w-4 h-4 text-pink-400" />
                      Genre
                    </Label>
                    <Select value={formData.genre} onValueChange={(v) => setFormData(prev => ({ ...prev, genre: v }))}>
                      <SelectTrigger className="bg-white/5 border-white/10 h-11">
                        <SelectValue placeholder="Select genre" />
                      </SelectTrigger>
                      <SelectContent className="bg-slate-900 border-white/10">
                        <SelectItem value="Banjara">🎵 Banjara</SelectItem>
                        <SelectItem value="Bollywood">🎬 Bollywood</SelectItem>
                        <SelectItem value="Pop">🎤 Pop</SelectItem>
                        <SelectItem value="Hip-Hop">🎧 Hip-Hop</SelectItem>
                        <SelectItem value="Classical">🎻 Classical</SelectItem>
                        <SelectItem value="Folk">🪕 Folk</SelectItem>
                        <SelectItem value="Rock">🎸 Rock</SelectItem>
                        <SelectItem value="EDM">🎹 EDM</SelectItem>
                        <SelectItem value="Devotional">🙏 Devotional</SelectItem>
                        <SelectItem value="Marathi">🎶 Marathi</SelectItem>
                        <SelectItem value="Punjabi">🎶 Punjabi</SelectItem>
                        <SelectItem value="Other">🎵 Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Bio */}
                <div className="space-y-2">
                  <Label className="text-gray-300 flex items-center gap-2 text-sm">
                    <Sparkles className="w-4 h-4 text-yellow-400" />
                    Bio / Description
                  </Label>
                  <Textarea
                    placeholder={addType === 'artist' ? "Tell us about the artist..." : "Describe the record label..."}
                    value={formData.bio}
                    onChange={(e) => setFormData(prev => ({ ...prev, bio: e.target.value }))}
                    className="bg-white/5 border-white/10 min-h-[80px] resize-none focus:border-yellow-500/50 transition-colors"
                  />
                </div>

                {/* Password */}
                <div className="space-y-2">
                  <Label className="text-gray-300 flex items-center gap-2 text-sm">
                    <Shield className="w-4 h-4 text-green-400" />
                    Password (Optional)
                  </Label>
                  <Input
                    type="password"
                    placeholder="Set initial password..."
                    value={formData.password}
                    onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                    className="bg-white/5 border-white/10 h-11 focus:border-green-500/50 transition-colors"
                  />
                  <p className="text-xs text-gray-500 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {formData.password ? 'Password will be set for this account' : 'No password - user can set later via email link'}
                  </p>
                </div>
              </div>

              {/* Submit Button with animation */}
              <div className="flex gap-3 pt-2">
                <Button
                  variant="outline"
                  onClick={() => { setShowAddDialog(false); resetForm(); }}
                  className="flex-1 border-white/20 text-gray-400 hover:bg-white/5"
                >
                  <X className="w-4 h-4 mr-2" />
                  Cancel
                </Button>
                <Button
                  onClick={handleSubmit}
                  disabled={isSubmitting || (!formData.display_name && !formData.label_name)}
                  className={`flex-1 btn-animate shadow-lg ${
                    addType === 'artist'
                      ? 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 shadow-purple-500/20'
                      : 'bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 shadow-orange-500/20'
                  }`}
                >
                  {isSubmitting ? (
                    <Clock className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Plus className="w-4 h-4 mr-2" />
                  )}
                  {isSubmitting ? 'Adding...' : addType === 'artist' ? '🎤 Add Artist' : '🏢 Add Label'}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
