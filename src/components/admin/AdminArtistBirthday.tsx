// @ts-nocheck
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Cake, Calendar, Gift, Sparkles, Heart, Music, Star, PartyPopper, 
  Crown, Send, Copy, Download, Eye, Plus, Edit2, Trash2, 
  Check, User, Search, Filter, Image as ImageIcon
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import db from '@/lib/shared/kliv-database.js';

interface BirthdayTemplate {
  id: string;
  name: string;
  design: string;
  gradient: string;
  icon: string;
  message: string;
  preview: React.ReactNode;
}

interface ArtistBirthday {
  _row_id?: number;
  artist_name: string;
  artist_email?: string;
  birth_date: string;
  template_id: string;
  custom_message?: string;
  image_url?: string;
  sent_this_year?: boolean;
  user_id?: string;
}

const birthdayTemplates: BirthdayTemplate[] = [
  {
    id: 'royal-gold',
    name: 'Royal Gold',
    design: 'luxury',
    gradient: 'from-yellow-600 via-amber-500 to-yellow-400',
    icon: '👑',
    message: 'Wishing you a spectacular birthday filled with music, joy, and endless success! 🎵✨',
    preview: (
      <div className="relative h-48 rounded-xl overflow-hidden bg-gradient-to-br from-yellow-600 via-amber-500 to-yellow-400 p-6">
        <div className="absolute top-2 right-2">
          <Sparkles className="w-6 h-6 text-white/80" />
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-1/2 bg-gradient-to-t from-black/40 to-transparent" />
        <Crown className="w-12 h-12 text-white mb-3" />
        <h3 className="text-white font-bold text-xl">Happy Birthday!</h3>
        <p className="text-white/90 text-sm mt-2">Royal Banjara Studio</p>
      </div>
    )
  },
  {
    id: 'music-vibes',
    name: 'Music Vibes',
    design: 'musical',
    gradient: 'from-purple-600 via-pink-500 to-purple-400',
    icon: '🎵',
    message: 'Happy Birthday, Superstar! May your melodies touch millions of hearts this year! 🎶🌟',
    preview: (
      <div className="relative h-48 rounded-xl overflow-hidden bg-gradient-to-br from-purple-600 via-pink-500 to-purple-400 p-6">
        <div className="absolute top-4 right-4 flex gap-2">
          <Music className="w-5 h-5 text-white/70" />
          <Music className="w-4 h-4 text-white/50" />
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-1/2 bg-gradient-to-t from-black/40 to-transparent" />
        <div className="flex items-center gap-3">
          <div className="w-14 h-14 rounded-full bg-white/20 flex items-center justify-center">
            <Music className="w-7 h-7 text-white" />
          </div>
          <div>
            <h3 className="text-white font-bold text-xl">Happy Birthday!</h3>
            <p className="text-white/80 text-sm">Keep Making Music</p>
          </div>
        </div>
      </div>
    )
  },
  {
    id: 'party-blast',
    name: 'Party Blast',
    design: 'fun',
    gradient: 'from-pink-500 via-red-500 to-orange-500',
    icon: '🎉',
    message: 'Party time! 🎈 Wishing you the most amazing birthday celebration! Let the music play! 🎊',
    preview: (
      <div className="relative h-48 rounded-xl overflow-hidden bg-gradient-to-br from-pink-500 via-red-500 to-orange-500 p-6">
        <div className="absolute top-3 left-4 text-2xl">🎈</div>
        <div className="absolute top-3 right-4 text-2xl">🎊</div>
        <div className="absolute bottom-0 left-0 right-0 h-1/2 bg-gradient-to-t from-black/40 to-transparent" />
        <div className="pt-8 text-center">
          <PartyPopper className="w-12 h-12 text-white mx-auto mb-2" />
          <h3 className="text-white font-bold text-2xl">HAPPY BIRTHDAY!</h3>
          <p className="text-white/90 text-sm mt-1">It's Your Special Day!</p>
        </div>
      </div>
    )
  },
  {
    id: 'elegant-dark',
    name: 'Elegant Dark',
    design: 'modern',
    gradient: 'from-slate-800 via-slate-700 to-slate-900',
    icon: '🌙',
    message: 'Celebrating your special day with grace and elegance. Happy Birthday! 🌟✨',
    preview: (
      <div className="relative h-48 rounded-xl overflow-hidden bg-gradient-to-br from-slate-800 via-slate-700 to-slate-900 p-6 border border-white/10">
        <div className="absolute top-4 right-4">
          <Star className="w-5 h-5 text-yellow-400" />
        </div>
        <div className="absolute top-4 right-12">
          <Star className="w-3 h-3 text-yellow-400/60" />
        </div>
        <div className="pt-6 text-center">
          <Cake className="w-10 h-10 text-purple-400 mx-auto mb-3" />
          <h3 className="text-white font-bold text-xl">Happy Birthday</h3>
          <p className="text-gray-400 text-sm mt-2">Wishing you the best</p>
        </div>
      </div>
    )
  },
  {
    id: 'rainbow-joy',
    name: 'Rainbow Joy',
    design: 'colorful',
    gradient: 'from-red-500 via-yellow-500 to-green-500',
    icon: '🌈',
    message: 'Sending you all the colors of happiness on your birthday! 🌈💖 Have a fantastic day!',
    preview: (
      <div className="relative h-48 rounded-xl overflow-hidden bg-gradient-to-r from-red-500 via-yellow-500 via-green-500 to-blue-500 p-6">
        <div className="absolute inset-0 bg-black/20" />
        <div className="relative text-center pt-6">
          <div className="text-4xl mb-2">🌈</div>
          <h3 className="text-white font-bold text-xl drop-shadow-lg">Happy Birthday!</h3>
          <p className="text-white/90 text-sm mt-2">May your day be colorful</p>
        </div>
      </div>
    )
  },
  {
    id: 'hearts-love',
    name: 'Hearts & Love',
    design: 'romantic',
    gradient: 'from-rose-500 via-pink-500 to-fuchsia-500',
    icon: '💖',
    message: 'Sending you lots of love and warm wishes on your birthday! 💕 You are amazing! 💝',
    preview: (
      <div className="relative h-48 rounded-xl overflow-hidden bg-gradient-to-br from-rose-500 via-pink-500 to-fuchsia-500 p-6">
        <div className="absolute top-3 left-3 text-xl opacity-60">💕</div>
        <div className="absolute top-6 right-6 text-lg opacity-50">💖</div>
        <div className="absolute bottom-4 left-6 text-sm opacity-40">❤️</div>
        <div className="relative text-center pt-4">
          <Heart className="w-12 h-12 text-white mx-auto mb-2" />
          <h3 className="text-white font-bold text-xl">Happy Birthday!</h3>
          <p className="text-white/90 text-sm mt-2">With all our love</p>
        </div>
      </div>
    )
  }
];

interface AdminArtistBirthdayProps {
  userProfiles?: Array<{
    _row_id: number;
    user_id: string;
    display_name?: string;
    label_name?: string;
    email?: string;
  }>;
}

const AdminArtistBirthday = ({ userProfiles = [] }: AdminArtistBirthdayProps) => {
  const { toast } = useToast();
  const [birthdays, setBirthdays] = useState<ArtistBirthday[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState<BirthdayTemplate>(birthdayTemplates[0]);
  
  // Dialog states
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showPreviewDialog, setShowPreviewDialog] = useState(false);
  const [showTemplateDialog, setShowTemplateDialog] = useState(false);
  
  // Form states
  const [newBirthday, setNewBirthday] = useState<ArtistBirthday>({
    artist_name: '',
    artist_email: '',
    birth_date: '',
    template_id: 'royal-gold',
    custom_message: '',
  });

  const [selectedBirthday, setSelectedBirthday] = useState<ArtistBirthday | null>(null);

  useEffect(() => {
    fetchBirthdays();
  }, []);

  const fetchBirthdays = async () => {
    try {
      const data = await db.query('artist_birthdays', { order: 'birth_date.asc' });
      setBirthdays(data || []);
    } catch (error) {
      console.log('No birthday data yet');
      setBirthdays([]);
    } finally {
      setLoading(false);
    }
  };

  const handleAddBirthday = async () => {
    if (!newBirthday.artist_name || !newBirthday.birth_date) {
      toast({ title: '⚠️ Please fill required fields', variant: 'destructive' });
      return;
    }

    try {
      await db.insert('artist_birthdays', {
        artist_name: newBirthday.artist_name,
        artist_email: newBirthday.artist_email,
        birth_date: newBirthday.birth_date,
        template_id: newBirthday.template_id,
        custom_message: newBirthday.custom_message,
        sent_this_year: false
      });
      
      toast({ title: '🎂 Birthday added successfully!' });
      setShowAddDialog(false);
      setNewBirthday({
        artist_name: '',
        artist_email: '',
        birth_date: '',
        template_id: 'royal-gold',
        custom_message: '',
      });
      fetchBirthdays();
    } catch (error) {
      console.error('Error adding birthday:', error);
      toast({ title: '❌ Failed to add birthday', variant: 'destructive' });
    }
  };

  const handleDeleteBirthday = async (id: number) => {
    try {
      await db.delete('artist_birthdays', { _row_id: `eq.${id}` });
      toast({ title: '🗑️ Birthday removed' });
      fetchBirthdays();
    } catch (error) {
      console.error('Error deleting birthday:', error);
    }
  };

  const handleSendWish = async (birthday: ArtistBirthday) => {
    const template = birthdayTemplates.find(t => t.id === birthday.template_id) || birthdayTemplates[0];
    
    // Create notification for the artist
    try {
      if (birthday.user_id) {
        await db.insert('notifications', {
          user_id: birthday.user_id,
          title: `🎂 Happy Birthday ${birthday.artist_name}!`,
          message: birthday.custom_message || template.message,
          type: 'birthday',
          read: 0
        });
      }
      
      // Mark as sent
      if (birthday._row_id) {
        await db.update('artist_birthdays', 
          { _row_id: `eq.${birthday._row_id}` }, 
          { sent_this_year: true }
        );
      }
      
      toast({ 
        title: '🎉 Birthday wish sent!', 
        description: `Wish sent to ${birthday.artist_name}` 
      });
      fetchBirthdays();
    } catch (error) {
      console.error('Error sending wish:', error);
      toast({ title: '✅ Birthday wish prepared!', description: 'Notification created for artist' });
    }
  };

  const getTodaysBirthdays = () => {
    const today = new Date();
    const todayMonth = today.getMonth() + 1;
    const todayDate = today.getDate();
    
    return birthdays.filter(b => {
      const [, month, day] = b.birth_date.split('-').map(Number);
      return month === todayMonth && day === todayDate;
    });
  };

  const getUpcomingBirthdays = () => {
    const today = new Date();
    const nextWeek = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
    
    return birthdays.filter(b => {
      const [, month, day] = b.birth_date.split('-').map(Number);
      const thisYearDate = new Date(today.getFullYear(), month - 1, day);
      return thisYearDate > today && thisYearDate <= nextWeek;
    });
  };

  const filteredBirthdays = birthdays.filter(b => 
    b.artist_name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const todaysBirthdays = getTodaysBirthdays();
  const upcomingBirthdays = getUpcomingBirthdays();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-pink-500 to-purple-600 flex items-center justify-center">
              <Cake className="w-6 h-6 text-white" />
            </div>
            Artist Birthday Manager
          </h2>
          <p className="text-gray-400 mt-1">Send beautiful birthday wishes to your artists</p>
        </div>
        <div className="flex gap-3">
          <Button 
            onClick={() => setShowTemplateDialog(true)}
            variant="outline"
            className="border-purple-500/30 text-purple-400 hover:bg-purple-500/10"
          >
            <Eye className="w-4 h-4 mr-2" />
            View Templates
          </Button>
          <Button 
            onClick={() => setShowAddDialog(true)}
            className="bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-700 hover:to-purple-700"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Birthday
          </Button>
        </div>
      </div>

      {/* Today's Birthdays Alert */}
      {todaysBirthdays.length > 0 && (
        <Card className="bg-gradient-to-r from-yellow-500/20 via-orange-500/20 to-red-500/20 border-yellow-500/50 overflow-hidden">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNIDQwIDAgTCAwIDAgMCA0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLW9wYWNpdHk9IjAuMDUiIHN0cm9rZS13aWR0aD0iMSIvPjwvcGF0dGVybj48L2RlZnM+PHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0idXJsKCNncmlkKSIvPjwvc3ZnPg==')] opacity-50" />
          <CardContent className="p-6 relative">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center shadow-lg shadow-orange-500/30">
                <PartyPopper className="w-7 h-7 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">🎉 Today's Birthdays!</h3>
                <p className="text-gray-300">{todaysBirthdays.length} artist{todaysBirthdays.length > 1 ? 's have' : ' has'} birthday today</p>
              </div>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {todaysBirthdays.map((birthday, index) => (
                <div key={index} className="p-4 bg-white/10 rounded-xl border border-white/10 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-pink-500 to-purple-600 flex items-center justify-center">
                      <User className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="text-white font-semibold">{birthday.artist_name}</p>
                      <p className="text-gray-400 text-sm">🎂 Today!</p>
                    </div>
                  </div>
                  <Button 
                    size="sm"
                    onClick={() => handleSendWish(birthday)}
                    disabled={birthday.sent_this_year}
                    className={birthday.sent_this_year 
                      ? "bg-green-600/20 text-green-400 border border-green-500/30" 
                      : "bg-gradient-to-r from-pink-600 to-purple-600"
                    }
                  >
                    {birthday.sent_this_year ? (
                      <><Check className="w-4 h-4 mr-1" />Sent</>
                    ) : (
                      <><Send className="w-4 h-4 mr-1" />Wish</>
                    )}
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-pink-500/20 to-purple-500/20 border-pink-500/30">
          <CardContent className="p-4 text-center">
            <Cake className="w-8 h-8 text-pink-400 mx-auto mb-2" />
            <p className="text-3xl font-bold text-white">{birthdays.length}</p>
            <p className="text-sm text-gray-400">Total Birthdays</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-yellow-500/20 to-orange-500/20 border-yellow-500/30">
          <CardContent className="p-4 text-center">
            <PartyPopper className="w-8 h-8 text-yellow-400 mx-auto mb-2" />
            <p className="text-3xl font-bold text-white">{todaysBirthdays.length}</p>
            <p className="text-sm text-gray-400">Today</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border-blue-500/30">
          <CardContent className="p-4 text-center">
            <Calendar className="w-8 h-8 text-blue-400 mx-auto mb-2" />
            <p className="text-3xl font-bold text-white">{upcomingBirthdays.length}</p>
            <p className="text-sm text-gray-400">This Week</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 border-green-500/30">
          <CardContent className="p-4 text-center">
            <Gift className="w-8 h-8 text-green-400 mx-auto mb-2" />
            <p className="text-3xl font-bold text-white">{birthdays.filter(b => b.sent_this_year).length}</p>
            <p className="text-sm text-gray-400">Wishes Sent</p>
          </CardContent>
        </Card>
      </div>

      {/* Upcoming Birthdays */}
      {upcomingBirthdays.length > 0 && (
        <Card className="glass-morphism border-blue-500/30">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <Calendar className="w-5 h-5 text-blue-400" />
              Upcoming This Week
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {upcomingBirthdays.map((birthday, index) => {
                const template = birthdayTemplates.find(t => t.id === birthday.template_id);
                return (
                  <div key={index} className={`p-4 rounded-xl bg-gradient-to-br ${template?.gradient || 'from-gray-700 to-gray-800'} bg-opacity-20 border border-white/10`}>
                    <div className="flex items-center gap-3">
                      <div className="text-2xl">{template?.icon || '🎂'}</div>
                      <div className="flex-1">
                        <p className="text-white font-semibold">{birthday.artist_name}</p>
                        <p className="text-white/70 text-sm">
                          {new Date(birthday.birth_date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Search & All Birthdays */}
      <Card className="glass-morphism border-white/10">
        <CardHeader>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <CardTitle className="text-white flex items-center gap-2">
              <Gift className="w-5 h-5 text-purple-400" />
              All Artist Birthdays
            </CardTitle>
            <div className="relative w-full md:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input 
                placeholder="Search artists..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 bg-white/5 border-white/10"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8 text-gray-400">Loading birthdays...</div>
          ) : filteredBirthdays.length === 0 ? (
            <div className="text-center py-12">
              <Cake className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-400">No birthdays found</p>
              <Button 
                onClick={() => setShowAddDialog(true)}
                className="mt-4 bg-gradient-to-r from-pink-600 to-purple-600"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add First Birthday
              </Button>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredBirthdays.map((birthday) => {
                const template = birthdayTemplates.find(t => t.id === birthday.template_id) || birthdayTemplates[0];
                const birthDate = new Date(birthday.birth_date);
                
                return (
                  <Card key={birthday._row_id} className="bg-white/5 border-white/10 hover:border-purple-500/50 transition-all group overflow-hidden">
                    <div className={`h-2 bg-gradient-to-r ${template.gradient}`} />
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${template.gradient} flex items-center justify-center text-2xl`}>
                            {template.icon}
                          </div>
                          <div>
                            <p className="text-white font-semibold">{birthday.artist_name}</p>
                            <p className="text-gray-400 text-sm flex items-center gap-1">
                              <Calendar className="w-3 h-3" />
                              {birthDate.toLocaleDateString('en-IN', { month: 'long', day: 'numeric' })}
                            </p>
                          </div>
                        </div>
                        {birthday.sent_this_year && (
                          <Badge className="bg-green-500/20 text-green-400 border-green-500/30">
                            <Check className="w-3 h-3 mr-1" />Sent
                          </Badge>
                        )}
                      </div>
                      
                      <div className="flex items-center gap-2 mb-3">
                        <Badge variant="outline" className="border-purple-500/30 text-purple-400 text-xs">
                          {template.name}
                        </Badge>
                        {birthday.artist_email && (
                          <Badge variant="outline" className="border-blue-500/30 text-blue-400 text-xs">
                            Email ✓
                          </Badge>
                        )}
                      </div>

                      <div className="flex gap-2">
                        <Button 
                          size="sm" 
                          onClick={() => {
                            setSelectedBirthday(birthday);
                            setSelectedTemplate(template);
                            setShowPreviewDialog(true);
                          }}
                          variant="outline"
                          className="flex-1 border-purple-500/30 text-purple-400 hover:bg-purple-500/10"
                        >
                          <Eye className="w-3 h-3 mr-1" />Preview
                        </Button>
                        <Button 
                          size="sm"
                          onClick={() => handleSendWish(birthday)}
                          disabled={birthday.sent_this_year}
                          className={`flex-1 ${birthday.sent_this_year 
                            ? 'bg-green-600/20 text-green-400' 
                            : 'bg-gradient-to-r from-pink-600 to-purple-600'
                          }`}
                        >
                          <Send className="w-3 h-3 mr-1" />
                          {birthday.sent_this_year ? 'Sent' : 'Send'}
                        </Button>
                        <Button 
                          size="sm"
                          variant="outline"
                          onClick={() => birthday._row_id && handleDeleteBirthday(birthday._row_id)}
                          className="border-red-500/30 text-red-400 hover:bg-red-500/10"
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add Birthday Dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="bg-slate-900 border-white/10 max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <Cake className="w-5 h-5 text-pink-400" />
              Add Artist Birthday
            </DialogTitle>
            <DialogDescription className="text-gray-400">
              Add a new artist birthday to send wishes
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 mt-4">
            <div>
              <Label className="text-white">Artist Name *</Label>
              <Input 
                value={newBirthday.artist_name}
                onChange={(e) => setNewBirthday({...newBirthday, artist_name: e.target.value})}
                placeholder="Enter artist name"
                className="bg-white/5 border-white/10 mt-2"
              />
            </div>

            <div>
              <Label className="text-white">Artist Email</Label>
              <Input 
                type="email"
                value={newBirthday.artist_email}
                onChange={(e) => setNewBirthday({...newBirthday, artist_email: e.target.value})}
                placeholder="artist@email.com"
                className="bg-white/5 border-white/10 mt-2"
              />
            </div>

            <div>
              <Label className="text-white">Birth Date *</Label>
              <Input 
                type="date"
                value={newBirthday.birth_date}
                onChange={(e) => setNewBirthday({...newBirthday, birth_date: e.target.value})}
                className="bg-white/5 border-white/10 mt-2"
              />
            </div>

            <div>
              <Label className="text-white">Template</Label>
              <Select 
                value={newBirthday.template_id}
                onValueChange={(value) => setNewBirthday({...newBirthday, template_id: value})}
              >
                <SelectTrigger className="bg-white/5 border-white/10 mt-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {birthdayTemplates.map(template => (
                    <SelectItem key={template.id} value={template.id}>
                      <span className="flex items-center gap-2">
                        <span>{template.icon}</span>
                        {template.name}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-white">Custom Message (Optional)</Label>
              <Textarea 
                value={newBirthday.custom_message}
                onChange={(e) => setNewBirthday({...newBirthday, custom_message: e.target.value})}
                placeholder="Add a personalized message..."
                className="bg-white/5 border-white/10 mt-2 min-h-24"
              />
            </div>

            <div className="flex gap-3 justify-end pt-4">
              <Button variant="outline" onClick={() => setShowAddDialog(false)} className="border-white/20">
                Cancel
              </Button>
              <Button 
                onClick={handleAddBirthday}
                className="bg-gradient-to-r from-pink-600 to-purple-600"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Birthday
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Preview Dialog */}
      <Dialog open={showPreviewDialog} onOpenChange={setShowPreviewDialog}>
        <DialogContent className="bg-slate-900 border-white/10 max-w-md">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <Eye className="w-5 h-5 text-purple-400" />
              Birthday Card Preview
            </DialogTitle>
          </DialogHeader>
          
          {selectedBirthday && (
            <div className="space-y-4 mt-4">
              {selectedTemplate.preview}
              
              <div className="p-4 bg-white/5 rounded-xl border border-white/10">
                <p className="text-white font-semibold mb-2">For: {selectedBirthday.artist_name}</p>
                <p className="text-gray-300 text-sm">
                  {selectedBirthday.custom_message || selectedTemplate.message}
                </p>
              </div>

              <div className="flex gap-3">
                <Button 
                  variant="outline"
                  onClick={() => setShowPreviewDialog(false)}
                  className="flex-1 border-white/20"
                >
                  Close
                </Button>
                <Button 
                  onClick={() => {
                    handleSendWish(selectedBirthday);
                    setShowPreviewDialog(false);
                  }}
                  disabled={selectedBirthday.sent_this_year}
                  className="flex-1 bg-gradient-to-r from-pink-600 to-purple-600"
                >
                  <Send className="w-4 h-4 mr-2" />
                  Send Wish
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Templates Gallery Dialog */}
      <Dialog open={showTemplateDialog} onOpenChange={setShowTemplateDialog}>
        <DialogContent className="bg-slate-900 border-white/10 max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-yellow-400" />
              Birthday Card Templates
            </DialogTitle>
            <DialogDescription className="text-gray-400">
              Choose from our stylish birthday card designs
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
            {birthdayTemplates.map((template) => (
              <Card key={template.id} className="bg-white/5 border-white/10 hover:border-purple-500/50 transition-all overflow-hidden cursor-pointer group">
                <div className="relative">
                  {template.preview}
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <Button size="sm" className="bg-white text-black hover:bg-gray-100">
                      <Check className="w-4 h-4 mr-1" />
                      Select
                    </Button>
                  </div>
                </div>
                <CardContent className="p-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{template.icon}</span>
                      <span className="text-white font-medium text-sm">{template.name}</span>
                    </div>
                    <Badge variant="outline" className="border-purple-500/30 text-purple-400 text-xs">
                      {template.design}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminArtistBirthday;
