// @ts-nocheck
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import db from '@/lib/shared/kliv-database.js';
import {
  Trash2, AlertTriangle, Search, Building2, Music, Users, 
  CheckCircle, XCircle, Loader, RefreshCw, Shield, Sparkles,
  ChevronRight, Eye, FileText, DollarSign, Video, Bell,
  Filter, Download, BarChart3, User, Crown, Zap, Database
} from 'lucide-react';

interface UserProfile {
  _row_id: number;
  user_id: string;
  display_name?: string;
  label_name?: string;
  account_type?: string;
  email?: string;
  phone?: string;
  kyc_status?: string;
  is_blocked?: boolean;
  profile_image?: string;
  _created_at?: number;
}

interface DataStats {
  tracks: number;
  videos: number;
  notifications: number;
  withdrawals: number;
  forms: number;
  artists: number;
}

export default function AdminDeleteByArtistLabel() {
  const { toast } = useToast();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'artist' | 'label'>('all');
  const [selectedUsers, setSelectedUsers] = useState<Set<string>>(new Set());
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [showDetailsDialog, setShowDetailsDialog] = useState(false);
  const [selectedUserDetails, setSelectedUserDetails] = useState<UserProfile | null>(null);
  const [userDataStats, setUserDataStats] = useState<DataStats | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteProgress, setDeleteProgress] = useState(0);
  const [deleteOptions, setDeleteOptions] = useState({
    tracks: true,
    videos: true,
    notifications: true,
    withdrawals: true,
    forms: true,
    artists: true,
    profile: true
  });

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const data = await db.query('user_profiles', { order: '_created_at.desc' });
      setUsers(data || []);
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUserDataStats = async (userId: string) => {
    try {
      const [tracks, videos, notifications, withdrawals, forms, artists] = await Promise.all([
        db.query('tracks', { _created_by: `eq.${userId}` }),
        db.query('video_distributions', { _created_by: `eq.${userId}` }),
        db.query('admin_notifications', { user_id: `eq.${userId}` }),
        db.query('withdrawals', { user_id: `eq.${userId}` }),
        db.query('form_submissions', { user_id: `eq.${userId}` }),
        db.query('artists', { _created_by: `eq.${userId}` })
      ].map(p => p.catch(() => [])));

      setUserDataStats({
        tracks: tracks?.length || 0,
        videos: videos?.length || 0,
        notifications: notifications?.length || 0,
        withdrawals: withdrawals?.length || 0,
        forms: forms?.length || 0,
        artists: artists?.length || 0
      });
    } catch (error) {
      console.error('Error fetching user stats:', error);
    }
  };

  const handleSelectUser = (userId: string) => {
    const newSelected = new Set(selectedUsers);
    if (newSelected.has(userId)) {
      newSelected.delete(userId);
    } else {
      newSelected.add(userId);
    }
    setSelectedUsers(newSelected);
  };

  const handleSelectAll = () => {
    if (selectedUsers.size === filteredUsers.length) {
      setSelectedUsers(new Set());
    } else {
      setSelectedUsers(new Set(filteredUsers.map(u => u.user_id)));
    }
  };

  const handleViewDetails = async (user: UserProfile) => {
    setSelectedUserDetails(user);
    await fetchUserDataStats(user.user_id);
    setShowDetailsDialog(true);
  };

  const handleDeleteSelected = async () => {
    if (selectedUsers.size === 0) return;

    setDeleting(true);
    setDeleteProgress(0);

    const usersToDelete = Array.from(selectedUsers);
    const totalSteps = usersToDelete.length * Object.values(deleteOptions).filter(Boolean).length;
    let completedSteps = 0;

    try {
      for (const userId of usersToDelete) {
        // Delete tracks
        if (deleteOptions.tracks) {
          try {
            const tracks = await db.query('tracks', { _created_by: `eq.${userId}` });
            for (const track of (tracks || [])) {
              await db.delete('tracks', { _row_id: `eq.${track._row_id}` });
            }
          } catch (e) { console.log('Error deleting tracks:', e); }
          completedSteps++;
          setDeleteProgress((completedSteps / totalSteps) * 100);
        }

        // Delete videos
        if (deleteOptions.videos) {
          try {
            const videos = await db.query('video_distributions', { _created_by: `eq.${userId}` });
            for (const video of (videos || [])) {
              await db.delete('video_distributions', { _row_id: `eq.${video._row_id}` });
            }
          } catch (e) { console.log('Error deleting videos:', e); }
          completedSteps++;
          setDeleteProgress((completedSteps / totalSteps) * 100);
        }

        // Delete notifications
        if (deleteOptions.notifications) {
          try {
            const notifs = await db.query('admin_notifications', { user_id: `eq.${userId}` });
            for (const notif of (notifs || [])) {
              await db.delete('admin_notifications', { _row_id: `eq.${notif._row_id}` });
            }
          } catch (e) { console.log('Error deleting notifications:', e); }
          completedSteps++;
          setDeleteProgress((completedSteps / totalSteps) * 100);
        }

        // Delete withdrawals
        if (deleteOptions.withdrawals) {
          try {
            const withdrawals = await db.query('withdrawals', { user_id: `eq.${userId}` });
            for (const w of (withdrawals || [])) {
              await db.delete('withdrawals', { _row_id: `eq.${w._row_id}` });
            }
          } catch (e) { console.log('Error deleting withdrawals:', e); }
          completedSteps++;
          setDeleteProgress((completedSteps / totalSteps) * 100);
        }

        // Delete forms
        if (deleteOptions.forms) {
          try {
            const forms = await db.query('form_submissions', { user_id: `eq.${userId}` });
            for (const form of (forms || [])) {
              await db.delete('form_submissions', { _row_id: `eq.${form._row_id}` });
            }
          } catch (e) { console.log('Error deleting forms:', e); }
          completedSteps++;
          setDeleteProgress((completedSteps / totalSteps) * 100);
        }

        // Delete artists (for labels)
        if (deleteOptions.artists) {
          try {
            const artists = await db.query('artists', { _created_by: `eq.${userId}` });
            for (const artist of (artists || [])) {
              await db.delete('artists', { _row_id: `eq.${artist._row_id}` });
            }
          } catch (e) { console.log('Error deleting artists:', e); }
          completedSteps++;
          setDeleteProgress((completedSteps / totalSteps) * 100);
        }

        // Delete profile
        if (deleteOptions.profile) {
          try {
            const profiles = await db.query('user_profiles', { user_id: `eq.${userId}` });
            for (const profile of (profiles || [])) {
              await db.delete('user_profiles', { _row_id: `eq.${profile._row_id}` });
            }
          } catch (e) { console.log('Error deleting profile:', e); }
          completedSteps++;
          setDeleteProgress((completedSteps / totalSteps) * 100);
        }
      }

      toast({
        title: '✅ Deletion Complete!',
        description: `Successfully deleted data for ${usersToDelete.length} user(s)`,
      });

      setSelectedUsers(new Set());
      setShowConfirmDialog(false);
      fetchUsers();
    } catch (error) {
      console.error('Error deleting data:', error);
      toast({
        title: '❌ Deletion Failed',
        description: 'An error occurred while deleting data',
        variant: 'destructive'
      });
    } finally {
      setDeleting(false);
      setDeleteProgress(0);
    }
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = (user.display_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.label_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email?.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesType = filterType === 'all' || user.account_type === filterType;
    return matchesSearch && matchesType;
  });

  if (loading) {
    return (
      <Card className="bg-gradient-to-br from-red-500/10 via-slate-900/50 to-slate-900 border-red-500/20">
        <CardContent className="flex items-center justify-center py-20">
          <Loader className="w-8 h-8 text-red-400 animate-spin" />
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <div className="space-y-6 animate-fadeIn">
        {/* Header */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-red-500 to-orange-600 flex items-center justify-center shadow-lg shadow-red-500/30 animate-pulse">
              <Trash2 className="w-7 h-7 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                Delete by Artist/Label
                <Sparkles className="w-5 h-5 text-yellow-400" />
              </h2>
              <p className="text-gray-400 text-sm">Select artists or labels to delete all their data</p>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Button 
              variant="outline" 
              onClick={fetchUsers} 
              className="border-white/20 text-white hover:bg-white/10"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh
            </Button>
            {selectedUsers.size > 0 && (
              <Button 
                onClick={() => setShowConfirmDialog(true)}
                className="bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 text-white animate-pulse"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Delete Selected ({selectedUsers.size})
              </Button>
            )}
          </div>
        </div>

        {/* Warning Banner */}
        <Card className="bg-gradient-to-r from-red-500/20 to-orange-500/20 border-red-500/40">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-6 h-6 text-red-400 animate-bounce" />
              <div>
                <p className="text-red-300 font-semibold">⚠️ Danger Zone</p>
                <p className="text-red-400/80 text-sm">Deleting data is permanent and cannot be undone. Please be careful!</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, email..."
              className="pl-10 bg-white/5 border-white/20 text-white"
            />
          </div>
          <Select value={filterType} onValueChange={(v: 'all' | 'artist' | 'label') => setFilterType(v)}>
            <SelectTrigger className="bg-white/5 border-white/20 text-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-slate-900 border-white/20">
              <SelectItem value="all" className="text-white">All Types</SelectItem>
              <SelectItem value="artist" className="text-white">🎤 Artists Only</SelectItem>
              <SelectItem value="label" className="text-white">🏢 Labels Only</SelectItem>
            </SelectContent>
          </Select>
          <Button
            variant="outline"
            onClick={handleSelectAll}
            className="border-white/20 text-white hover:bg-white/10"
          >
            <Checkbox 
              checked={selectedUsers.size === filteredUsers.length && filteredUsers.length > 0}
              className="mr-2"
            />
            {selectedUsers.size === filteredUsers.length ? 'Deselect All' : 'Select All'}
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="bg-gradient-to-br from-blue-500/20 to-cyan-500/10 border-blue-500/30 hover:scale-105 transition-transform">
            <CardContent className="p-4 text-center">
              <Users className="w-6 h-6 text-blue-400 mx-auto mb-2" />
              <p className="text-2xl font-bold text-blue-400">{users.length}</p>
              <p className="text-gray-400 text-sm">Total Users</p>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-purple-500/20 to-pink-500/10 border-purple-500/30 hover:scale-105 transition-transform">
            <CardContent className="p-4 text-center">
              <Music className="w-6 h-6 text-purple-400 mx-auto mb-2" />
              <p className="text-2xl font-bold text-purple-400">{users.filter(u => u.account_type === 'artist').length}</p>
              <p className="text-gray-400 text-sm">Artists</p>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-orange-500/20 to-amber-500/10 border-orange-500/30 hover:scale-105 transition-transform">
            <CardContent className="p-4 text-center">
              <Building2 className="w-6 h-6 text-orange-400 mx-auto mb-2" />
              <p className="text-2xl font-bold text-orange-400">{users.filter(u => u.account_type === 'label').length}</p>
              <p className="text-gray-400 text-sm">Labels</p>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-red-500/20 to-rose-500/10 border-red-500/30 hover:scale-105 transition-transform">
            <CardContent className="p-4 text-center">
              <Trash2 className="w-6 h-6 text-red-400 mx-auto mb-2" />
              <p className="text-2xl font-bold text-red-400">{selectedUsers.size}</p>
              <p className="text-gray-400 text-sm">Selected</p>
            </CardContent>
          </Card>
        </div>

        {/* Users List */}
        <Card className="bg-gradient-to-br from-slate-900/80 to-slate-800/50 border-white/10">
          <CardHeader className="border-b border-white/10">
            <CardTitle className="text-white flex items-center gap-2">
              <Database className="w-5 h-5 text-purple-400" />
              Users & Data ({filteredUsers.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea className="h-[500px]">
              {filteredUsers.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20">
                  <Users className="w-16 h-16 text-gray-600 mb-4" />
                  <p className="text-gray-400">No users found</p>
                </div>
              ) : (
                <div className="divide-y divide-white/5">
                  {filteredUsers.map((user, index) => (
                    <div
                      key={user._row_id}
                      className={`p-4 hover:bg-white/5 transition-all animate-slideIn ${
                        selectedUsers.has(user.user_id) ? 'bg-red-500/10 border-l-4 border-red-500' : ''
                      }`}
                      style={{ animationDelay: `${index * 30}ms` }}
                    >
                      <div className="flex items-center gap-4">
                        <Checkbox
                          checked={selectedUsers.has(user.user_id)}
                          onCheckedChange={() => handleSelectUser(user.user_id)}
                          className="data-[state=checked]:bg-red-500 data-[state=checked]:border-red-500"
                        />
                        
                        <div className="w-12 h-12 rounded-xl overflow-hidden bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center flex-shrink-0">
                          {user.profile_image ? (
                            <img src={user.profile_image} alt="" className="w-full h-full object-cover" />
                          ) : user.account_type === 'label' ? (
                            <Building2 className="w-6 h-6 text-white" />
                          ) : (
                            <User className="w-6 h-6 text-white" />
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="text-white font-semibold truncate">
                              {user.display_name || user.label_name || 'Unknown'}
                            </h4>
                            <Badge className={`text-xs ${
                              user.account_type === 'label' 
                                ? 'bg-orange-500/20 text-orange-400' 
                                : 'bg-purple-500/20 text-purple-400'
                            }`}>
                              {user.account_type === 'label' ? '🏢 Label' : '🎤 Artist'}
                            </Badge>
                            {user.kyc_status === 'approved' && (
                              <Badge className="bg-green-500/20 text-green-400 text-xs">
                                <CheckCircle className="w-3 h-3 mr-1" />
                                Verified
                              </Badge>
                            )}
                          </div>
                          <p className="text-gray-400 text-sm truncate">{user.email || 'No email'}</p>
                          <p className="text-gray-500 text-xs">ID: {user.user_id.substring(0, 12)}...</p>
                        </div>

                        <div className="flex items-center gap-2">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleViewDetails(user)}
                            className="text-blue-400 hover:text-blue-300 hover:bg-blue-500/10"
                          >
                            <Eye className="w-4 h-4 mr-1" />
                            View
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              setSelectedUsers(new Set([user.user_id]));
                              setShowConfirmDialog(true);
                            }}
                            className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>
      </div>

      {/* User Details Dialog */}
      <Dialog open={showDetailsDialog} onOpenChange={setShowDetailsDialog}>
        <DialogContent className="bg-gradient-to-br from-slate-900 via-purple-900/10 to-slate-900 border-purple-500/30 max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl overflow-hidden bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                {selectedUserDetails?.profile_image ? (
                  <img src={selectedUserDetails.profile_image} alt="" className="w-full h-full object-cover" />
                ) : selectedUserDetails?.account_type === 'label' ? (
                  <Building2 className="w-6 h-6 text-white" />
                ) : (
                  <User className="w-6 h-6 text-white" />
                )}
              </div>
              <div>
                <p>{selectedUserDetails?.display_name || selectedUserDetails?.label_name}</p>
                <p className="text-sm text-gray-400 font-normal">{selectedUserDetails?.email}</p>
              </div>
            </DialogTitle>
          </DialogHeader>

          {userDataStats && (
            <div className="space-y-4 mt-4">
              <h4 className="text-white font-semibold flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-purple-400" />
                Data Statistics
              </h4>
              <div className="grid grid-cols-3 gap-3">
                <div className="p-3 rounded-lg bg-purple-500/10 border border-purple-500/20 text-center">
                  <Music className="w-5 h-5 text-purple-400 mx-auto mb-1" />
                  <p className="text-xl font-bold text-white">{userDataStats.tracks}</p>
                  <p className="text-xs text-gray-400">Tracks</p>
                </div>
                <div className="p-3 rounded-lg bg-pink-500/10 border border-pink-500/20 text-center">
                  <Video className="w-5 h-5 text-pink-400 mx-auto mb-1" />
                  <p className="text-xl font-bold text-white">{userDataStats.videos}</p>
                  <p className="text-xs text-gray-400">Videos</p>
                </div>
                <div className="p-3 rounded-lg bg-orange-500/10 border border-orange-500/20 text-center">
                  <Users className="w-5 h-5 text-orange-400 mx-auto mb-1" />
                  <p className="text-xl font-bold text-white">{userDataStats.artists}</p>
                  <p className="text-xs text-gray-400">Artists</p>
                </div>
                <div className="p-3 rounded-lg bg-blue-500/10 border border-blue-500/20 text-center">
                  <Bell className="w-5 h-5 text-blue-400 mx-auto mb-1" />
                  <p className="text-xl font-bold text-white">{userDataStats.notifications}</p>
                  <p className="text-xs text-gray-400">Notifications</p>
                </div>
                <div className="p-3 rounded-lg bg-green-500/10 border border-green-500/20 text-center">
                  <DollarSign className="w-5 h-5 text-green-400 mx-auto mb-1" />
                  <p className="text-xl font-bold text-white">{userDataStats.withdrawals}</p>
                  <p className="text-xs text-gray-400">Withdrawals</p>
                </div>
                <div className="p-3 rounded-lg bg-cyan-500/10 border border-cyan-500/20 text-center">
                  <FileText className="w-5 h-5 text-cyan-400 mx-auto mb-1" />
                  <p className="text-xl font-bold text-white">{userDataStats.forms}</p>
                  <p className="text-xs text-gray-400">Forms</p>
                </div>
              </div>
            </div>
          )}

          <DialogFooter className="mt-4">
            <Button variant="outline" onClick={() => setShowDetailsDialog(false)} className="border-white/20 text-white">
              Close
            </Button>
            <Button
              onClick={() => {
                if (selectedUserDetails) {
                  setSelectedUsers(new Set([selectedUserDetails.user_id]));
                  setShowDetailsDialog(false);
                  setShowConfirmDialog(true);
                }
              }}
              className="bg-gradient-to-r from-red-600 to-orange-600 text-white"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Delete All Data
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Confirm Delete Dialog */}
      <Dialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <DialogContent className="bg-gradient-to-br from-slate-900 via-red-900/10 to-slate-900 border-red-500/30 max-w-md">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-red-500 to-orange-600 flex items-center justify-center animate-pulse">
                <AlertTriangle className="w-6 h-6 text-white" />
              </div>
              Confirm Deletion
            </DialogTitle>
            <DialogDescription className="text-gray-400">
              You are about to delete all data for <span className="text-red-400 font-bold">{selectedUsers.size}</span> user(s).
              This action cannot be undone!
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 mt-4">
            <h4 className="text-white font-semibold">Select what to delete:</h4>
            <div className="space-y-2">
              {Object.entries(deleteOptions).map(([key, value]) => (
                <div
                  key={key}
                  className="flex items-center justify-between p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <Checkbox
                      checked={value}
                      onCheckedChange={(checked) => setDeleteOptions(prev => ({ ...prev, [key]: !!checked }))}
                      className="data-[state=checked]:bg-red-500"
                    />
                    <span className="text-white capitalize">{key.replace('_', ' ')}</span>
                  </div>
                  <Badge className={`${value ? 'bg-red-500/20 text-red-400' : 'bg-gray-500/20 text-gray-400'}`}>
                    {value ? 'Will Delete' : 'Keep'}
                  </Badge>
                </div>
              ))}
            </div>

            {deleting && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400">Deleting...</span>
                  <span className="text-red-400">{Math.round(deleteProgress)}%</span>
                </div>
                <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-red-500 to-orange-500 transition-all duration-300"
                    style={{ width: `${deleteProgress}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          <DialogFooter className="mt-4">
            <Button 
              variant="outline" 
              onClick={() => setShowConfirmDialog(false)} 
              disabled={deleting}
              className="border-white/20 text-white"
            >
              Cancel
            </Button>
            <Button
              onClick={handleDeleteSelected}
              disabled={deleting || !Object.values(deleteOptions).some(Boolean)}
              className="bg-gradient-to-r from-red-600 to-orange-600 text-white"
            >
              {deleting ? (
                <>
                  <Loader className="w-4 h-4 mr-2 animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 className="w-4 h-4 mr-2" />
                  Confirm Delete
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes slideIn {
          from { opacity: 0; transform: translateX(-10px); }
          to { opacity: 1; transform: translateX(0); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.5s ease-out;
        }
        .animate-slideIn {
          animation: slideIn 0.3s ease-out forwards;
        }
      `}</style>
    </>
  );
}
