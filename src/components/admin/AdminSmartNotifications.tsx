// @ts-nocheck
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useToast } from '@/hooks/use-toast';
import { 
  Cake, 
  Gift, 
  Mail, 
  Bell, 
  Calendar, 
  Users, 
  Sparkles, 
  Send, 
  Plus, 
  Edit2, 
  Trash2, 
  CheckCircle, 
  Clock, 
  PartyPopper,
  RefreshCw,
  Eye,
  Search,
  Filter,
  Download,
  Loader,
  Heart,
  Star,
  Zap,
  Music,
  Award,
  MessageSquare,
  Settings,
  BellRing,
  CalendarDays,
  UserPlus
} from 'lucide-react';
import db from '@/lib/shared/kliv-database.js';
import functions from '@/lib/shared/kliv-functions.js';

interface ArtistBirthday {
  _row_id: number;
  user_id: string;
  user_name?: string;
  user_email?: string;
  birth_date: string;
  birth_month?: number;
  birth_day?: number;
  phone?: string;
  account_type?: string;
  label_name?: string;
  notify_via_email?: number;
  custom_message?: string;
  is_active?: number;
  last_birthday_wish_sent?: number;
}

interface BirthdayWishLog {
  _row_id: number;
  user_id: string;
  user_name?: string;
  user_email?: string;
  wish_year: number;
  email_sent?: number;
  notification_sent?: number;
  sent_at?: number;
  message_content?: string;
}

interface UserProfile {
  _row_id: number;
  user_id: string;
  display_name?: string;
  label_name?: string;
  email?: string;
  account_type?: string;
}

const AdminSmartNotifications = () => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [birthdays, setBirthdays] = useState<ArtistBirthday[]>([]);
  const [birthdayLogs, setBirthdayLogs] = useState<BirthdayWishLog[]>([]);
  const [userProfiles, setUserProfiles] = useState<UserProfile[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMonth, setSelectedMonth] = useState<string>('all');
  const [processingId, setProcessingId] = useState<number | null>(null);
  const [sending, setSending] = useState(false);
  
  // Dialog states
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showSendDialog, setShowSendDialog] = useState(false);
  const [selectedBirthday, setSelectedBirthday] = useState<ArtistBirthday | null>(null);
  
  // Form states
  const [selectedUserId, setSelectedUserId] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [customMessage, setCustomMessage] = useState('');
  const [notifyViaEmail, setNotifyViaEmail] = useState(true);
  
  // Today's birthdays
  const [todaysBirthdays, setTodaysBirthdays] = useState<ArtistBirthday[]>([]);
  
  useEffect(() => {
    fetchData();
  }, []);
  
  const fetchData = async () => {
    try {
      setLoading(true);
      const [birthdaysData, logsData, usersData] = await Promise.all([
        db.query('artist_birthdays', { order: 'birth_month.asc,birth_day.asc' }),
        db.query('birthday_wishes_log', { order: '_created_at.desc', limit: 100 }),
        db.query('user_profiles', { order: 'display_name.asc' })
      ]);
      
      setBirthdays(birthdaysData || []);
      setBirthdayLogs(logsData || []);
      setUserProfiles(usersData || []);
      
      // Find today's birthdays
      const now = new Date();
      const currentMonth = now.getMonth() + 1;
      const currentDay = now.getDate();
      const today = (birthdaysData || []).filter((b: ArtistBirthday) => 
        b.birth_month === currentMonth && b.birth_day === currentDay && b.is_active === 1
      );
      setTodaysBirthdays(today);
      
    } catch (error) {
      console.error('Error fetching data:', error);
      toast({ title: 'Error loading data', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };
  
  const handleAddBirthday = async () => {
    if (!selectedUserId || !birthDate) {
      toast({ title: 'Please fill all required fields', variant: 'destructive' });
      return;
    }
    
    try {
      setProcessingId(-1);
      const user = userProfiles.find(u => u.user_id === selectedUserId);
      const date = new Date(birthDate);
      
      await db.insert('artist_birthdays', {
        user_id: selectedUserId,
        user_name: user?.display_name || user?.label_name || '',
        user_email: user?.email || '',
        birth_date: birthDate,
        birth_month: date.getMonth() + 1,
        birth_day: date.getDate(),
        account_type: user?.account_type || 'artist',
        label_name: user?.label_name || '',
        notify_via_email: notifyViaEmail ? 1 : 0,
        custom_message: customMessage,
        is_active: 1
      });
      
      toast({ title: '🎂 Birthday added successfully!' });
      setShowAddDialog(false);
      resetForm();
      fetchData();
    } catch (error) {
      console.error('Error adding birthday:', error);
      toast({ title: 'Error adding birthday', variant: 'destructive' });
    } finally {
      setProcessingId(null);
    }
  };
  
  const handleUpdateBirthday = async () => {
    if (!selectedBirthday) return;
    
    try {
      setProcessingId(selectedBirthday._row_id);
      const date = new Date(birthDate || selectedBirthday.birth_date);
      
      await db.update('artist_birthdays', 
        { _row_id: `eq.${selectedBirthday._row_id}` },
        {
          birth_date: birthDate || selectedBirthday.birth_date,
          birth_month: date.getMonth() + 1,
          birth_day: date.getDate(),
          notify_via_email: notifyViaEmail ? 1 : 0,
          custom_message: customMessage
        }
      );
      
      toast({ title: '✅ Birthday updated successfully!' });
      setShowEditDialog(false);
      resetForm();
      fetchData();
    } catch (error) {
      console.error('Error updating birthday:', error);
      toast({ title: 'Error updating birthday', variant: 'destructive' });
    } finally {
      setProcessingId(null);
    }
  };
  
  const handleDeleteBirthday = async (birthday: ArtistBirthday) => {
    if (!confirm('Are you sure you want to remove this birthday?')) return;
    
    try {
      setProcessingId(birthday._row_id);
      await db.delete('artist_birthdays', { _row_id: `eq.${birthday._row_id}` });
      toast({ title: 'Birthday removed' });
      fetchData();
    } catch (error) {
      console.error('Error deleting birthday:', error);
      toast({ title: 'Error deleting birthday', variant: 'destructive' });
    } finally {
      setProcessingId(null);
    }
  };
  
  const handleSendBirthdayWishes = async () => {
    try {
      setSending(true);
      const result = await functions.post('send-birthday-wish', { mode: 'send' });
      
      if (result.success) {
        toast({ 
          title: '🎉 Birthday wishes sent!', 
          description: `Sent ${result.results?.filter((r: { status: string }) => r.status === 'sent').length || 0} wishes` 
        });
        fetchData();
      } else {
        toast({ title: 'Error sending wishes', description: result.error, variant: 'destructive' });
      }
    } catch (error) {
      console.error('Error sending wishes:', error);
      toast({ title: 'Error sending birthday wishes', variant: 'destructive' });
    } finally {
      setSending(false);
      setShowSendDialog(false);
    }
  };
  
  const resetForm = () => {
    setSelectedUserId('');
    setBirthDate('');
    setCustomMessage('');
    setNotifyViaEmail(true);
    setSelectedBirthday(null);
  };
  
  const openEditDialog = (birthday: ArtistBirthday) => {
    setSelectedBirthday(birthday);
    setBirthDate(birthday.birth_date);
    setCustomMessage(birthday.custom_message || '');
    setNotifyViaEmail(birthday.notify_via_email === 1);
    setShowEditDialog(true);
  };
  
  const filteredBirthdays = birthdays.filter(b => {
    const matchesSearch = !searchQuery || 
      b.user_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.user_email?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesMonth = selectedMonth === 'all' || b.birth_month === parseInt(selectedMonth);
    return matchesSearch && matchesMonth;
  });
  
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  
  const getMonthName = (month?: number) => month ? months[month - 1] : 'Unknown';
  
  const upcomingBirthdays = birthdays
    .filter(b => b.is_active === 1)
    .sort((a, b) => {
      const now = new Date();
      const currentMonth = now.getMonth() + 1;
      const currentDay = now.getDate();
      
      const getNextBirthday = (m: number, d: number) => {
        if (m > currentMonth || (m === currentMonth && d >= currentDay)) {
          return (m * 100) + d;
        }
        return ((m + 12) * 100) + d;
      };
      
      return getNextBirthday(a.birth_month || 0, a.birth_day || 0) - 
             getNextBirthday(b.birth_month || 0, b.birth_day || 0);
    })
    .slice(0, 5);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader className="w-8 h-8 animate-spin text-purple-400" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-pink-500 via-purple-500 to-indigo-500 flex items-center justify-center shadow-xl shadow-purple-500/30 animate-pulse">
            <Sparkles className="w-8 h-8 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              Smart Notifications
              <Badge className="bg-gradient-to-r from-pink-500/20 to-purple-500/20 text-pink-400 border-pink-500/30">
                <Zap className="w-3 h-3 mr-1" /> Auto
              </Badge>
            </h2>
            <p className="text-gray-400">Automatic birthday wishes & special notifications</p>
          </div>
        </div>
        
        <div className="flex items-center gap-3 flex-wrap">
          <Button 
            onClick={() => setShowAddDialog(true)}
            className="bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-700 hover:to-purple-700 shadow-lg shadow-pink-500/30"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Birthday
          </Button>
          <Button 
            variant="outline" 
            onClick={fetchData}
            className="border-white/20 text-white hover:bg-white/10"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>
      
      {/* Today's Birthdays Alert */}
      {todaysBirthdays.length > 0 && (
        <Card className="bg-gradient-to-r from-pink-500/20 via-purple-500/20 to-indigo-500/20 border-pink-500/40 animate-pulse-slow overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-pink-600/10 via-transparent to-purple-600/10" />
          <CardContent className="p-6 relative">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-full bg-gradient-to-br from-pink-500 to-purple-500 flex items-center justify-center animate-bounce">
                  <PartyPopper className="w-7 h-7 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white flex items-center gap-2">
                    🎂 Today's Birthdays! 
                    <Badge className="bg-pink-500 text-white">{todaysBirthdays.length}</Badge>
                  </h3>
                  <p className="text-gray-300">
                    {todaysBirthdays.map(b => b.user_name).join(', ')}
                  </p>
                </div>
              </div>
              <Button 
                onClick={() => setShowSendDialog(true)}
                className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 shadow-lg"
                disabled={sending}
              >
                {sending ? (
                  <Loader className="w-4 h-4 animate-spin mr-2" />
                ) : (
                  <Send className="w-4 h-4 mr-2" />
                )}
                Send Birthday Wishes
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
      
      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-pink-500/10 to-rose-500/10 border-pink-500/30 hover:border-pink-400/50 transition-all duration-300 hover:scale-[1.02]">
          <CardContent className="p-5 text-center">
            <div className="w-12 h-12 rounded-xl bg-pink-500/20 flex items-center justify-center mx-auto mb-3">
              <Cake className="w-6 h-6 text-pink-400" />
            </div>
            <p className="text-3xl font-bold text-white">{birthdays.length}</p>
            <p className="text-sm text-gray-400">Total Birthdays</p>
          </CardContent>
        </Card>
        
        <Card className="bg-gradient-to-br from-green-500/10 to-emerald-500/10 border-green-500/30 hover:border-green-400/50 transition-all duration-300 hover:scale-[1.02]">
          <CardContent className="p-5 text-center">
            <div className="w-12 h-12 rounded-xl bg-green-500/20 flex items-center justify-center mx-auto mb-3">
              <CheckCircle className="w-6 h-6 text-green-400" />
            </div>
            <p className="text-3xl font-bold text-white">{birthdayLogs.filter(l => l.wish_year === new Date().getFullYear()).length}</p>
            <p className="text-sm text-gray-400">Wishes Sent (Year)</p>
          </CardContent>
        </Card>
        
        <Card className="bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border-blue-500/30 hover:border-blue-400/50 transition-all duration-300 hover:scale-[1.02]">
          <CardContent className="p-5 text-center">
            <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center mx-auto mb-3">
              <Mail className="w-6 h-6 text-blue-400" />
            </div>
            <p className="text-3xl font-bold text-white">{birthdays.filter(b => b.notify_via_email === 1).length}</p>
            <p className="text-sm text-gray-400">Email Enabled</p>
          </CardContent>
        </Card>
        
        <Card className="bg-gradient-to-br from-purple-500/10 to-indigo-500/10 border-purple-500/30 hover:border-purple-400/50 transition-all duration-300 hover:scale-[1.02]">
          <CardContent className="p-5 text-center">
            <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center mx-auto mb-3">
              <CalendarDays className="w-6 h-6 text-purple-400" />
            </div>
            <p className="text-3xl font-bold text-white">{todaysBirthdays.length}</p>
            <p className="text-sm text-gray-400">Today's Birthdays</p>
          </CardContent>
        </Card>
      </div>
      
      {/* Upcoming Birthdays */}
      {upcomingBirthdays.length > 0 && (
        <Card className="bg-gradient-to-br from-indigo-500/10 to-purple-500/10 border-indigo-500/30">
          <CardHeader className="border-b border-white/10">
            <CardTitle className="text-white flex items-center gap-2">
              <Calendar className="w-5 h-5 text-indigo-400" />
              Upcoming Birthdays
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {upcomingBirthdays.map((birthday, idx) => (
                <div 
                  key={birthday._row_id}
                  className="group relative overflow-hidden rounded-xl bg-white/5 border border-white/10 p-4 hover:bg-white/10 transition-all hover:scale-105 hover:border-purple-500/50"
                  style={{ animationDelay: `${idx * 0.1}s` }}
                >
                  <div className="absolute top-2 right-2">
                    <Badge className="bg-purple-500/20 text-purple-400 text-xs">
                      {getMonthName(birthday.birth_month)} {birthday.birth_day}
                    </Badge>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-pink-500 to-purple-500 flex items-center justify-center mb-3">
                    <Cake className="w-5 h-5 text-white" />
                  </div>
                  <p className="text-white font-semibold truncate">{birthday.user_name || 'Unknown'}</p>
                  <p className="text-xs text-gray-400 truncate">{birthday.user_email}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
      
      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name or email..."
            className="pl-10 bg-white/5 border-white/10 text-white"
          />
        </div>
        <Select value={selectedMonth} onValueChange={setSelectedMonth}>
          <SelectTrigger className="w-[180px] bg-white/5 border-white/10 text-white">
            <SelectValue placeholder="Filter by month" />
          </SelectTrigger>
          <SelectContent className="bg-slate-900 border-white/10">
            <SelectItem value="all">All Months</SelectItem>
            {months.map((month, idx) => (
              <SelectItem key={idx} value={(idx + 1).toString()}>{month}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      
      {/* Birthdays List */}
      <Card className="glass-morphism border-white/10">
        <CardHeader className="border-b border-white/10">
          <CardTitle className="text-white flex items-center gap-2">
            <Gift className="w-5 h-5 text-pink-400" />
            All Birthdays ({filteredBirthdays.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <ScrollArea className="h-[400px]">
            <div className="p-4 space-y-3">
              {filteredBirthdays.map((birthday) => (
                <div 
                  key={birthday._row_id}
                  className="flex items-center gap-4 p-4 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all group"
                >
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-pink-500/30 to-purple-500/30 flex items-center justify-center flex-shrink-0">
                    <Cake className="w-6 h-6 text-pink-400" />
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-white font-semibold">{birthday.user_name || 'Unknown'}</p>
                      <Badge className={`text-xs ${birthday.account_type === 'label' ? 'bg-purple-500/20 text-purple-400' : 'bg-blue-500/20 text-blue-400'}`}>
                        {birthday.account_type}
                      </Badge>
                      {birthday.notify_via_email === 1 && (
                        <Badge className="bg-green-500/20 text-green-400 text-xs">
                          <Mail className="w-3 h-3 mr-1" /> Email
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-gray-400 truncate">{birthday.user_email}</p>
                    <p className="text-xs text-pink-400 flex items-center gap-1 mt-1">
                      <Calendar className="w-3 h-3" />
                      {getMonthName(birthday.birth_month)} {birthday.birth_day}
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button 
                      size="sm" 
                      variant="ghost" 
                      onClick={() => openEditDialog(birthday)}
                      className="text-blue-400 hover:bg-blue-500/10"
                    >
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button 
                      size="sm" 
                      variant="ghost" 
                      onClick={() => handleDeleteBirthday(birthday)}
                      className="text-red-400 hover:bg-red-500/10"
                      disabled={processingId === birthday._row_id}
                    >
                      {processingId === birthday._row_id ? (
                        <Loader className="w-4 h-4 animate-spin" />
                      ) : (
                        <Trash2 className="w-4 h-4" />
                      )}
                    </Button>
                  </div>
                </div>
              ))}
              
              {filteredBirthdays.length === 0 && (
                <div className="text-center py-12">
                  <Cake className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                  <p className="text-gray-400">No birthdays found</p>
                  <Button 
                    variant="outline" 
                    onClick={() => setShowAddDialog(true)}
                    className="mt-4 border-white/20"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add First Birthday
                  </Button>
                </div>
              )}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
      
      {/* Recent Wish Logs */}
      <Card className="glass-morphism border-white/10">
        <CardHeader className="border-b border-white/10">
          <CardTitle className="text-white flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-green-400" />
            Recent Birthday Wishes Sent
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4">
          <div className="space-y-2">
            {birthdayLogs.slice(0, 10).map((log) => (
              <div 
                key={log._row_id}
                className="flex items-center gap-3 p-3 rounded-lg bg-white/5 border border-white/10"
              >
                <div className="w-8 h-8 rounded-full bg-green-500/20 flex items-center justify-center">
                  <CheckCircle className="w-4 h-4 text-green-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm font-medium">{log.user_name}</p>
                  <p className="text-xs text-gray-400">{log.user_email}</p>
                </div>
                <div className="text-right">
                  <Badge className="bg-purple-500/20 text-purple-400 text-xs">{log.wish_year}</Badge>
                  <p className="text-xs text-gray-400 mt-1">
                    {log.sent_at ? new Date(log.sent_at * 1000).toLocaleDateString() : 'Unknown'}
                  </p>
                </div>
              </div>
            ))}
            
            {birthdayLogs.length === 0 && (
              <div className="text-center py-6">
                <MessageSquare className="w-8 h-8 text-gray-600 mx-auto mb-2" />
                <p className="text-gray-400 text-sm">No wishes sent yet</p>
              </div>
            )}
          </div>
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
              Add a birthday to send automatic wishes
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label className="text-white">Select Artist/Label *</Label>
              <Select value={selectedUserId} onValueChange={setSelectedUserId}>
                <SelectTrigger className="bg-white/5 border-white/10 text-white mt-2">
                  <SelectValue placeholder="Select user" />
                </SelectTrigger>
                <SelectContent className="bg-slate-900 border-white/10 max-h-[200px]">
                  {userProfiles.map((user) => (
                    <SelectItem key={user.user_id} value={user.user_id}>
                      {user.display_name || user.label_name || user.email} ({user.account_type})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label className="text-white">Birth Date *</Label>
              <Input
                type="date"
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value)}
                className="bg-white/5 border-white/10 text-white mt-2"
              />
            </div>
            
            <div>
              <Label className="text-white">Custom Birthday Message (Optional)</Label>
              <Textarea
                value={customMessage}
                onChange={(e) => setCustomMessage(e.target.value)}
                placeholder="Add a personalized message..."
                className="bg-white/5 border-white/10 text-white mt-2"
              />
            </div>
            
            <div className="flex items-center justify-between p-3 rounded-lg bg-white/5 border border-white/10">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-blue-400" />
                <span className="text-white">Send Email Notification</span>
              </div>
              <Switch checked={notifyViaEmail} onCheckedChange={setNotifyViaEmail} />
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => { setShowAddDialog(false); resetForm(); }} className="border-white/20">
              Cancel
            </Button>
            <Button 
              onClick={handleAddBirthday}
              disabled={processingId === -1}
              className="bg-gradient-to-r from-pink-600 to-purple-600"
            >
              {processingId === -1 ? <Loader className="w-4 h-4 animate-spin mr-2" /> : <Plus className="w-4 h-4 mr-2" />}
              Add Birthday
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Edit Birthday Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="bg-slate-900 border-white/10 max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <Edit2 className="w-5 h-5 text-blue-400" />
              Edit Birthday
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="p-4 rounded-lg bg-white/5 border border-white/10">
              <p className="text-white font-semibold">{selectedBirthday?.user_name}</p>
              <p className="text-sm text-gray-400">{selectedBirthday?.user_email}</p>
            </div>
            
            <div>
              <Label className="text-white">Birth Date</Label>
              <Input
                type="date"
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value)}
                className="bg-white/5 border-white/10 text-white mt-2"
              />
            </div>
            
            <div>
              <Label className="text-white">Custom Birthday Message</Label>
              <Textarea
                value={customMessage}
                onChange={(e) => setCustomMessage(e.target.value)}
                placeholder="Add a personalized message..."
                className="bg-white/5 border-white/10 text-white mt-2"
              />
            </div>
            
            <div className="flex items-center justify-between p-3 rounded-lg bg-white/5 border border-white/10">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-blue-400" />
                <span className="text-white">Send Email Notification</span>
              </div>
              <Switch checked={notifyViaEmail} onCheckedChange={setNotifyViaEmail} />
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => { setShowEditDialog(false); resetForm(); }} className="border-white/20">
              Cancel
            </Button>
            <Button 
              onClick={handleUpdateBirthday}
              disabled={processingId === selectedBirthday?._row_id}
              className="bg-gradient-to-r from-blue-600 to-cyan-600"
            >
              {processingId === selectedBirthday?._row_id ? <Loader className="w-4 h-4 animate-spin mr-2" /> : <CheckCircle className="w-4 h-4 mr-2" />}
              Update Birthday
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Send Wishes Confirmation Dialog */}
      <Dialog open={showSendDialog} onOpenChange={setShowSendDialog}>
        <DialogContent className="bg-slate-900 border-white/10 max-w-md">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <PartyPopper className="w-5 h-5 text-pink-400" />
              Send Birthday Wishes
            </DialogTitle>
            <DialogDescription className="text-gray-400">
              Send automatic birthday wishes to all artists celebrating today
            </DialogDescription>
          </DialogHeader>
          
          <div className="p-4 rounded-lg bg-gradient-to-r from-pink-500/10 to-purple-500/10 border border-pink-500/30">
            <p className="text-white font-semibold text-center text-lg">
              🎂 {todaysBirthdays.length} Birthday(s) Today
            </p>
            <div className="mt-3 space-y-2">
              {todaysBirthdays.map((b) => (
                <div key={b._row_id} className="flex items-center gap-2 p-2 rounded bg-white/5">
                  <Cake className="w-4 h-4 text-pink-400" />
                  <span className="text-white text-sm">{b.user_name}</span>
                </div>
              ))}
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowSendDialog(false)} className="border-white/20">
              Cancel
            </Button>
            <Button 
              onClick={handleSendBirthdayWishes}
              disabled={sending}
              className="bg-gradient-to-r from-green-600 to-emerald-600"
            >
              {sending ? <Loader className="w-4 h-4 animate-spin mr-2" /> : <Send className="w-4 h-4 mr-2" />}
              Send Wishes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminSmartNotifications;
