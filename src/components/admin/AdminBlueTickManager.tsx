// @ts-nocheck
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useToast } from '@/hooks/use-toast';
import db from '@/lib/shared/kliv-database.js';
import {
  ShieldCheck, Crown, Sparkles, Trophy, Award, Star, Search, RefreshCw,
  CheckCircle, XCircle, Clock, TrendingUp, Zap, Flame
} from 'lucide-react';
import BlueTickVerified, { PremiumBlueTick } from '@/components/BlueTickVerified';

interface UserProfile {
  _row_id: number;
  user_id: string;
  display_name?: string;
  label_name?: string;
  email?: string;
  account_type?: string;
  is_verified?: number;
  tracks_count?: number;
  _created_at?: string | number;
}

export default function AdminBlueTickManager() {
  const { toast } = useToast();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'artist' | 'label'>('all');
  const [filterStatus, setFilterStatus] = useState<'all' | 'verified' | 'unverified'>('all');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const profiles = await db.query('user_profiles', {
        order: '_created_at.desc'
      });
      
      // Fetch track counts for each user
      const enrichedUsers = await Promise.all(
        (profiles || []).map(async (user: UserProfile) => {
          try {
            const tracks = await db.query('tracks', {
              _created_by: `eq.${user.user_id}`,
              status: 'eq.live'
            });
            return {
              ...user,
              tracks_count: tracks?.length || 0
            };
          } catch {
            return {
              ...user,
              tracks_count: 0
            };
          }
        })
      );
      
      setUsers(enrichedUsers);
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleVerification = async (user: UserProfile) => {
    try {
      await db.update('user_profiles',
        { user_id: `eq.${user.user_id}` },
        { is_verified: user.is_verified ? 0 : 1 }
      );

      toast({
        title: user.is_verified ? '✓ Verification Removed' : '✓ User Verified',
        description: `${user.display_name || user.label_name || user.email} ${user.is_verified ? 'is no longer verified' : 'is now verified with Blue Tick!'}`
      });

      fetchUsers();
    } catch (error) {
      console.error('Error updating verification:', error);
      toast({
        title: '❌ Update Failed',
        description: 'Failed to update verification status',
        variant: 'destructive'
      });
    }
  };

  const getVerificationLevel = (trackCount: number) => {
    if (trackCount >= 50) return { level: 'Diamond', color: 'text-cyan-400', bg: 'bg-cyan-500/20' };
    if (trackCount >= 25) return { level: 'Platinum', color: 'text-gray-300', bg: 'bg-gray-500/20' };
    if (trackCount >= 10) return { level: 'Gold', color: 'text-yellow-400', bg: 'bg-yellow-500/20' };
    if (trackCount >= 5) return { level: 'Verified', color: 'text-blue-400', bg: 'bg-blue-500/20' };
    if (trackCount >= 1) return { level: 'New', color: 'text-purple-400', bg: 'bg-purple-500/20' };
    return { level: 'Starter', color: 'text-gray-400', bg: 'bg-gray-500/20' };
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = !searchQuery || 
      user.display_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.label_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesType = filterType === 'all' || user.account_type === filterType;
    const matchesStatus = filterStatus === 'all' || 
      (filterStatus === 'verified' && user.is_verified) ||
      (filterStatus === 'unverified' && !user.is_verified);

    return matchesSearch && matchesType && matchesStatus;
  });

  const stats = {
    total: users.length,
    verified: users.filter(u => u.is_verified).length,
    unverified: users.filter(u => !u.is_verified).length,
    artists: users.filter(u => u.account_type === 'artist').length,
    labels: users.filter(u => u.account_type === 'label').length,
    diamond: users.filter(u => (u.tracks_count || 0) >= 50).length,
    platinum: users.filter(u => (u.tracks_count || 0) >= 25 && (u.tracks_count || 0) < 50).length,
    gold: users.filter(u => (u.tracks_count || 0) >= 10 && (u.tracks_count || 0) < 25).length
  };

  if (loading) {
    return (
      <Card className="bg-gradient-to-br from-blue-500/10 via-slate-900/50 to-slate-900 border-blue-500/20">
        <CardContent className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-4 border-blue-400 border-t-transparent rounded-full animate-spin" />
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center shadow-xl shadow-blue-500/30">
              <ShieldCheck className="w-7 h-7 text-white" />
            </div>
            <div className="absolute -bottom-1 -right-1">
              <PremiumBlueTick className="w-8 h-8" />
            </div>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              Blue Tick Verification
              <Sparkles className="w-5 h-5 text-yellow-400 animate-pulse" />
            </h2>
            <p className="text-gray-400 text-sm">Manage verified artists and labels</p>
          </div>
        </div>
        <Button onClick={fetchUsers} variant="outline" className="border-white/20 text-white hover:bg-white/10">
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
        <Card className="bg-gradient-to-br from-blue-500/20 to-cyan-500/10 border-blue-500/30">
          <CardContent className="p-3 text-center">
            <p className="text-2xl font-bold text-blue-400">{stats.total}</p>
            <p className="text-gray-400 text-xs">Total</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-green-500/20 to-emerald-500/10 border-green-500/30">
          <CardContent className="p-3 text-center">
            <p className="text-2xl font-bold text-green-400">{stats.verified}</p>
            <p className="text-gray-400 text-xs">Verified</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-gray-500/20 to-slate-500/10 border-gray-500/30">
          <CardContent className="p-3 text-center">
            <p className="text-2xl font-bold text-gray-400">{stats.unverified}</p>
            <p className="text-gray-400 text-xs">Unverified</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-purple-500/20 to-pink-500/10 border-purple-500/30">
          <CardContent className="p-3 text-center">
            <p className="text-2xl font-bold text-purple-400">{stats.artists}</p>
            <p className="text-gray-400 text-xs">Artists</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-orange-500/20 to-amber-500/10 border-orange-500/30">
          <CardContent className="p-3 text-center">
            <p className="text-2xl font-bold text-orange-400">{stats.labels}</p>
            <p className="text-gray-400 text-xs">Labels</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-cyan-500/20 to-blue-500/10 border-cyan-500/30">
          <CardContent className="p-3 text-center">
            <p className="text-2xl font-bold text-cyan-400">{stats.diamond}</p>
            <p className="text-gray-400 text-xs">Diamond</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-yellow-500/20 to-orange-500/10 border-yellow-500/30">
          <CardContent className="p-3 text-center">
            <p className="text-2xl font-bold text-yellow-400">{stats.gold}</p>
            <p className="text-gray-400 text-xs">Gold</p>
          </CardContent>
        </Card>
      </div>

      {/* Search & Filter */}
      <Card className="bg-white/5 border-white/10">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by name, email..."
                className="pl-10 bg-white/5 border-white/20 text-white"
              />
            </div>
            <div className="flex gap-2">
              <Button
                variant={filterType === 'all' ? 'default' : 'outline'}
                onClick={() => setFilterType('all')}
                size="sm"
                className={filterType === 'all' ? 'bg-blue-600 text-white' : 'border-white/20 text-white hover:bg-white/10'}
              >
                All
              </Button>
              <Button
                variant={filterType === 'artist' ? 'default' : 'outline'}
                onClick={() => setFilterType('artist')}
                size="sm"
                className={filterType === 'artist' ? 'bg-purple-600 text-white' : 'border-white/20 text-white hover:bg-white/10'}
              >
                Artists
              </Button>
              <Button
                variant={filterType === 'label' ? 'default' : 'outline'}
                onClick={() => setFilterType('label')}
                size="sm"
                className={filterType === 'label' ? 'bg-orange-600 text-white' : 'border-white/20 text-white hover:bg-white/10'}
              >
                Labels
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Users List */}
      <Card className="bg-gradient-to-br from-slate-900/80 to-slate-800/50 border-white/10">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Crown className="w-5 h-5 text-yellow-400" />
            User Verification Status
            <Badge className="bg-blue-500/20 text-blue-400 ml-2">{filteredUsers.length}</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[500px]">
            <div className="space-y-3">
              {filteredUsers.map((user, index) => {
                const levelInfo = getVerificationLevel(user.tracks_count || 0);
                return (
                  <div
                    key={user._row_id}
                    className="p-4 rounded-xl bg-white/5 border border-white/10 hover:border-blue-500/30 transition-all animate-slide-in"
                    style={{ animationDelay: `${index * 30}ms` }}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        {/* Avatar with Blue Tick */}
                        <div className="relative">
                          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center">
                            <span className="text-white font-bold text-lg">
                              {(user.display_name || user.label_name || user.email || 'U').charAt(0).toUpperCase()}
                            </span>
                          </div>
                          {user.is_verified && (
                            <div className="absolute -bottom-1 -right-1">
                              <BlueTickVerified size="sm" />
                            </div>
                          )}
                        </div>

                        {/* User Info */}
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="text-white font-semibold">
                              {user.display_name || user.label_name || 'Unknown'}
                            </h4>
                            <Badge className={`text-xs ${levelInfo.bg} ${levelInfo.color} border-0`}>
                              {levelInfo.level}
                            </Badge>
                            <Badge className="bg-purple-500/20 text-purple-400 text-xs border-0">
                              {user.account_type}
                            </Badge>
                          </div>
                          <p className="text-gray-400 text-sm">{user.email}</p>
                          <div className="flex items-center gap-3 mt-1">
                            <span className="text-gray-500 text-xs">{user.tracks_count || 0} tracks</span>
                            {user._created_at && (
                              <span className="text-gray-500 text-xs">
                                Joined {new Date(typeof user._created_at === 'number' ? user._created_at * 1000 : String(user._created_at)).toLocaleDateString()}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-3">
                        {user.is_verified ? (
                          <Badge className="bg-green-500/20 text-green-400 border-green-500/30">
                            <CheckCircle className="w-3 h-3 mr-1" />
                            Verified
                          </Badge>
                        ) : (
                          <Badge className="bg-gray-500/20 text-gray-400 border-gray-500/30">
                            <Clock className="w-3 h-3 mr-1" />
                            Unverified
                          </Badge>
                        )}
                        
                        <Switch
                          checked={user.is_verified === 1}
                          onCheckedChange={() => toggleVerification(user)}
                          className="data-[state=checked]:bg-blue-500"
                        />
                        
                        <Button
                          size="sm"
                          onClick={() => toggleVerification(user)}
                          variant={user.is_verified ? 'destructive' : 'default'}
                          className={user.is_verified ? 'bg-red-600 hover:bg-red-700' : 'bg-blue-600 hover:bg-blue-700'}
                        >
                          {user.is_verified ? (
                            <>
                              <XCircle className="w-4 h-4 mr-1" />
                              Revoke
                            </>
                          ) : (
                            <>
                              <ShieldCheck className="w-4 h-4 mr-1" />
                              Verify
                            </>
                          )}
                        </Button>
                      </div>
                    </div>

                    {/* Progress to next level */}
                    {!user.is_verified && (user.tracks_count || 0) < 5 && (
                      <div className="mt-3 p-2 rounded-lg bg-purple-500/10 border border-purple-500/20">
                        <div className="flex items-center justify-between text-xs text-gray-400 mb-1">
                          <span>Progress to Verified Badge</span>
                          <span>{user.tracks_count || 0} / 5</span>
                        </div>
                        <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-gradient-to-r from-purple-400 to-blue-500 rounded-full"
                            style={{ width: `${((user.tracks_count || 0) / 5) * 100}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>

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
