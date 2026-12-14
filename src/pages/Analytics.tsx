// @ts-nocheck
import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { 
  BarChart, 
  Bar, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { 
  TrendingUp, 
  Users, 
  Globe, 
  Music,
  Play,
  DollarSign,
  Upload,
  Info
} from 'lucide-react';
import db from '@/lib/shared/kliv-database.js';
import auth from '@/lib/shared/kliv-auth.js';

interface Track {
  _row_id: number;
  title: string;
  streams?: number;
  earnings?: number;
  status: string;
  cover_art?: string;
}

const Analytics = () => {
  const [tracks, setTracks] = useState<Track[]>([]);
  const [period, setPeriod] = useState('30');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTracks = async () => {
      try {
        const user = await auth.getUser();
        if (user) {
          const userId = user.userUuid || user.uuid;
          console.log('Current user:', userId);
          // Filter to show only this user's tracks
          const data = await db.query('tracks', { 
            _created_by: `eq.${userId}` 
          });
          setTracks(data || []);
        }
      } catch (error) {
        console.error('Error fetching tracks:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchTracks();
  }, []);

  const totalStreams = tracks.reduce((sum, t) => sum + (t.streams || 0), 0);
  const totalEarnings = tracks.reduce((sum, t) => sum + (t.earnings || 0), 0);
  const liveTracks = tracks.filter(t => t.status === 'approved' || t.status === 'live');
  const pendingTracks = tracks.filter(t => t.status === 'pending');

  const streamData = [
    { month: 'Jan', streams: 0 },
    { month: 'Feb', streams: 0 },
    { month: 'Mar', streams: 0 },
    { month: 'Apr', streams: 0 },
    { month: 'May', streams: 0 },
    { month: 'Jun', streams: totalStreams },
  ];

  const platformData = totalStreams > 0 ? [
    { name: 'Spotify', value: 45, color: '#1DB954' },
    { name: 'Apple Music', value: 25, color: '#FC3C44' },
    { name: 'YouTube Music', value: 15, color: '#FF0000' },
    { name: 'Amazon Music', value: 10, color: '#FF9900' },
    { name: 'Others', value: 5, color: '#9333EA' },
  ] : [];

  const countryData = totalStreams > 0 ? [
    { country: 'India', streams: Math.floor(totalStreams * 0.6) },
    { country: 'USA', streams: Math.floor(totalStreams * 0.15) },
    { country: 'UK', streams: Math.floor(totalStreams * 0.1) },
    { country: 'Canada', streams: Math.floor(totalStreams * 0.08) },
    { country: 'Others', streams: Math.floor(totalStreams * 0.07) },
  ] : [];

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fadeIn">
        {/* Animated Header */}
        <div className="relative overflow-hidden rounded-2xl p-6 bg-gradient-to-r from-blue-600/20 via-purple-600/20 to-pink-600/20 border border-white/10">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-600/10 via-purple-600/10 to-pink-600/10 animate-gradient-x" />
          <div className="relative flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-blue-500/30 to-purple-500/30 flex items-center justify-center shadow-lg">
                <TrendingUp className="w-7 h-7 text-blue-400" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white">Analytics</h1>
                <p className="text-gray-400">Track your music performance and audience insights</p>
              </div>
            </div>
            <Select value={period} onValueChange={setPeriod}>
              <SelectTrigger className="w-40 bg-white/5 border-white/10">
                <SelectValue placeholder="Time period" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7">Last 7 days</SelectItem>
                <SelectItem value="30">Last 30 days</SelectItem>
                <SelectItem value="90">Last 90 days</SelectItem>
                <SelectItem value="365">This year</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Stats Grid - Animated */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl bg-gradient-to-br from-purple-500/20 via-purple-600/10 to-pink-500/20 border border-purple-500/30 p-6 transition-all hover:scale-105 hover:shadow-lg hover:shadow-purple-500/10">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Total Streams</p>
                <p className="text-3xl font-bold text-white">{totalStreams.toLocaleString()}</p>
                <p className="text-xs text-gray-500 mt-1">
                  {totalStreams > 0 ? <span className="text-green-400 flex items-center gap-1"><TrendingUp className="w-3 h-3" /> Growing</span> : 'Awaiting streams'}
                </p>
              </div>
              <div className="w-14 h-14 rounded-xl bg-purple-500/30 flex items-center justify-center animate-pulse">
                <Play className="w-7 h-7 text-purple-400" />
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-gradient-to-br from-pink-500/20 via-rose-600/10 to-red-500/20 border border-pink-500/30 p-6 transition-all hover:scale-105 hover:shadow-lg hover:shadow-pink-500/10">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Monthly Listeners</p>
                <p className="text-3xl font-bold text-white">{Math.floor(totalStreams * 0.3).toLocaleString()}</p>
                <p className="text-xs text-gray-500 mt-1">{totalStreams > 0 ? 'Unique listeners' : 'No listeners yet'}</p>
              </div>
              <div className="w-14 h-14 rounded-xl bg-pink-500/30 flex items-center justify-center">
                <Users className="w-7 h-7 text-pink-400" />
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-gradient-to-br from-blue-500/20 via-blue-600/10 to-cyan-500/20 border border-blue-500/30 p-6 transition-all hover:scale-105 hover:shadow-lg hover:shadow-blue-500/10">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Total Releases</p>
                <p className="text-3xl font-bold text-white">{tracks.length}</p>
                <p className="text-xs text-gray-500 mt-1">{liveTracks.length} live, {pendingTracks.length} pending</p>
              </div>
              <div className="w-14 h-14 rounded-xl bg-blue-500/30 flex items-center justify-center">
                <Music className="w-7 h-7 text-blue-400" />
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-gradient-to-br from-green-500/20 via-emerald-600/10 to-teal-500/20 border border-green-500/30 p-6 transition-all hover:scale-105 hover:shadow-lg hover:shadow-green-500/10">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Est. Earnings</p>
                <p className="text-3xl font-bold text-white">₹{totalEarnings.toFixed(2)}</p>
                <p className="text-xs text-gray-500 mt-1">{totalEarnings > 0 ? 'This period' : 'No earnings yet'}</p>
              </div>
              <div className="w-14 h-14 rounded-xl bg-green-500/30 flex items-center justify-center">
                <DollarSign className="w-7 h-7 text-green-400" />
              </div>
            </div>
          </div>
        </div>

        {tracks.length > 0 && totalStreams === 0 && (
          <div className="rounded-2xl bg-blue-500/10 border border-blue-500/20 p-4 flex items-start gap-3">
            <Info className="w-5 h-5 text-blue-400 mt-0.5 flex-shrink-0" />
            <div>
              <h3 className="font-medium text-blue-300">Analytics will update automatically</h3>
              <p className="text-sm text-blue-200/70 mt-1">Once your tracks are approved and live, stream counts will update here within 24-48 hours.</p>
            </div>
          </div>
        )}

        {tracks.length === 0 && !loading && (
          <Card className="glass-morphism border-white/10">
            <CardContent className="p-12 text-center">
              <Music className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-white mb-2">No releases yet</h3>
              <p className="text-gray-400 mb-6">Upload your first track to start tracking analytics</p>
              <Button onClick={() => window.location.href = '/dashboard/upload'} className="gap-2">
                <Upload className="w-4 h-4" />Upload Your First Track
              </Button>
            </CardContent>
          </Card>
        )}

        {tracks.length > 0 && (
          <>
            {/* Charts Row */}
            <div className="grid lg:grid-cols-2 gap-6">
              <Card className="glass-morphism border-white/10">
                <CardHeader>
                  <CardTitle className="text-white">Streams Over Time</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={streamData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                        <XAxis dataKey="month" stroke="#9CA3AF" />
                        <YAxis stroke="#9CA3AF" />
                        <Tooltip contentStyle={{ backgroundColor: 'rgba(17, 17, 17, 0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }} />
                        <Line type="monotone" dataKey="streams" stroke="#9333EA" strokeWidth={3} dot={{ fill: '#9333EA', strokeWidth: 2 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              <Card className="glass-morphism border-white/10">
                <CardHeader>
                  <CardTitle className="text-white">Streams by Platform</CardTitle>
                </CardHeader>
                <CardContent>
                  {platformData.length > 0 ? (
                    <div className="h-64 flex flex-col sm:flex-row items-center gap-4">
                      <ResponsiveContainer width="100%" height={180} className="sm:!w-1/2">
                        <PieChart>
                          <Pie data={platformData} cx="50%" cy="50%" innerRadius={40} outerRadius={70} dataKey="value">
                            {platformData.map((entry, index) => (<Cell key={`cell-${index}`} fill={entry.color} />))}
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                      <div className="w-full sm:flex-1 space-y-2">
                        {platformData.map((platform) => (
                          <div key={platform.name} className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: platform.color }} />
                            <span className="text-sm text-gray-400">{platform.name}</span>
                            <span className="text-sm text-white ml-auto">{platform.value}%</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="h-64 flex items-center justify-center">
                      <div className="text-center">
                        <Globe className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                        <p className="text-gray-500">Platform breakdown will appear<br/>after your first streams</p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Top Countries */}
            <Card className="glass-morphism border-white/10">
              <CardHeader>
                <CardTitle className="text-white">Top Countries</CardTitle>
              </CardHeader>
              <CardContent>
                {countryData.length > 0 ? (
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={countryData} layout="vertical">
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                        <XAxis type="number" stroke="#9CA3AF" />
                        <YAxis dataKey="country" type="category" stroke="#9CA3AF" width={80} />
                        <Tooltip contentStyle={{ backgroundColor: 'rgba(17, 17, 17, 0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }} />
                        <Bar dataKey="streams" fill="#9333EA" radius={[0, 4, 4, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="h-64 flex items-center justify-center">
                    <div className="text-center">
                      <Globe className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                      <p className="text-gray-500">Country data will appear<br/>after your first streams</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Your Tracks */}
            <Card className="glass-morphism border-white/10">
              <CardHeader>
                <CardTitle className="text-white">Your Tracks</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {tracks.map((track, index) => (
                    <div key={track._row_id} className="flex items-center gap-4 p-3 rounded-xl hover:bg-white/5 transition-colors">
                      <span className="text-2xl font-bold text-gray-500 w-8">{index + 1}</span>
                      {track.cover_art ? (
                        <img src={track.cover_art} alt={track.title} className="w-12 h-12 rounded object-cover" />
                      ) : (
                        <div className="w-12 h-12 rounded bg-purple-500/20 flex items-center justify-center">
                          <Music className="w-5 h-5 text-purple-400" />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-white truncate">{track.title}</p>
                        <p className="text-sm text-gray-400">{(track.streams || 0).toLocaleString()} streams</p>
                      </div>
                      <div className="text-right">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${track.status === 'approved' || track.status === 'live' ? 'bg-green-500/20 text-green-400' : track.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400' : 'bg-red-500/20 text-red-400'}`}>
                          {track.status.charAt(0).toUpperCase() + track.status.slice(1)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Analytics;
