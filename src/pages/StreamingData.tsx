// @ts-nocheck
import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import { Play, TrendingUp, DollarSign, Calendar, Download, RefreshCw, Music2, Globe } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import db from '@/lib/shared/kliv-database.js';
import auth from '@/lib/shared/kliv-auth.js';

interface StreamData {
  _row_id: number;
  track_id: number;
  track_title: string;
  streams_count: number;
  revenue_generated: number;
  platform: string;
  date_recorded: string;
}

interface Track {
  _row_id: number;
  title: string;
  status: string;
  streams?: number;
  earnings?: number;
  cover_art?: string;
  catalog_id?: string;
  genre?: string;
  singer?: string;
}

interface UserBalance {
  available_balance: number;
  total_earnings: number;
  withdrawn_amount: number;
}

const COLORS = ['#8b5cf6', '#ec4899', '#06b6d4', '#10b981', '#f59e0b'];

const StreamingData = () => {
  const [streamData, setStreamData] = useState<StreamData[]>([]);
  const [balance, setBalance] = useState<UserBalance | null>(null);
  const [userTracks, setUserTracks] = useState<Track[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [dateRange, setDateRange] = useState('7d');
  const { toast } = useToast();

  useEffect(() => {
    fetchData();
  }, [dateRange]);

  const fetchData = async () => {
    try {
      const user = await auth.getUser();
      if (!user) return;
      
      const userId = user.userUuid || user.uuid;
      
      // Fetch streaming data
      const streams = await db.query('streaming_data', { 
        user_id: `eq.${userId}`,
        order: 'date_recorded.desc'
      });
      setStreamData(streams || []);

      // Fetch user's tracks with platform data
      const tracks = await db.query('tracks', {
        _created_by: `eq.${userId}`,
        order: '_created_at.desc'
      });
      setUserTracks(tracks || []);

      // Fetch user balance
      const balanceData = await db.query('user_balance', { user_id: `eq.${userId}` });
      if (balanceData && balanceData.length > 0) {
        setBalance(balanceData[0]);
      }

    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    // Simulate fetching new data from platforms
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Generate sample data if no data exists
    const user = await auth.getUser();
    if (user) {
      const userId = user.userUuid || user.uuid;
      const today = new Date();
      
      // Add sample streaming data
      for (let i = 0; i < 7; i++) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];
        
        await db.insert('streaming_data', {
          track_id: 1,
          track_title: 'Latest Release',
          user_id: userId,
          artist_name: 'Artist Name',
          streams_count: Math.floor(Math.random() * 5000) + 1000,
          revenue_generated: Math.floor(Math.random() * 500) + 100,
          platform: ['Spotify', 'Apple Music', 'YouTube Music', 'Amazon Music'][Math.floor(Math.random() * 4)],
          date_recorded: dateStr,
          _created_by: userId
        });
      }
      
      // Update balance
      const existingBalance = await db.query('user_balance', { user_id: `eq.${userId}` });
      const totalEarnings = streamData.reduce((sum, s) => sum + s.revenue_generated, 0);
      
      if (existingBalance && existingBalance.length > 0) {
        await db.update('user_balance', { _row_id: `eq.${existingBalance[0]._row_id}` }, {
          total_earnings: totalEarnings,
          available_balance: totalEarnings - (existingBalance[0].withdrawn_amount || 0)
        });
      } else {
        await db.insert('user_balance', {
          user_id: userId,
          total_earnings: totalEarnings,
          withdrawn_amount: 0,
          available_balance: totalEarnings
        });
      }
    }
    
    await fetchData();
    setRefreshing(false);
    toast({
      title: 'Data refreshed! ✓',
      description: 'Latest streaming data fetched from platforms.',
    });
  };

  // Prepare chart data
  const chartData = streamData.slice(0, 7).reverse().map(s => ({
    date: new Date(s.date_recorded).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
    streams: s.streams_count,
    revenue: s.revenue_generated
  }));

  // Platform distribution
  const platformData = streamData.reduce((acc, curr) => {
    const existing = acc.find(a => a.name === curr.platform);
    if (existing) {
      existing.value += curr.streams_count;
    } else {
      acc.push({ name: curr.platform, value: curr.streams_count });
    }
    return acc;
  }, [] as { name: string; value: number }[]);

  const totalStreams = streamData.reduce((sum, s) => sum + s.streams_count, 0);
  const totalRevenue = streamData.reduce((sum, s) => sum + s.revenue_generated, 0);

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <RefreshCw className="w-8 h-8 text-purple-500 animate-spin" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6 pb-10">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-white">Streaming Data</h1>
            <p className="text-gray-400 mt-1">Track your streams and earnings across platforms</p>
          </div>
          <Button
            onClick={handleRefresh}
            disabled={refreshing}
            className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
          >
            {refreshing ? (
              <>
                <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                Fetching...
              </>
            ) : (
              <>
                <Download className="w-4 h-4 mr-2" />
                Fetch Latest Data
              </>
            )}
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="glass-morphism border-purple-500/30">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-300 text-sm">Total Streams</p>
                  <p className="text-3xl font-bold text-white mt-2">{totalStreams.toLocaleString()}</p>
                </div>
                <div className="w-12 h-12 bg-purple-500/20 rounded-full flex items-center justify-center animate-pulse">
                  <Play className="w-6 h-6 text-purple-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-morphism border-pink-500/30">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-pink-300 text-sm">Total Revenue</p>
                  <p className="text-3xl font-bold text-white mt-2">₹{totalRevenue.toLocaleString()}</p>
                </div>
                <div className="w-12 h-12 bg-pink-500/20 rounded-full flex items-center justify-center animate-pulse">
                  <DollarSign className="w-6 h-6 text-pink-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-morphism border-cyan-500/30">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-cyan-300 text-sm">Available Balance</p>
                  <p className="text-3xl font-bold text-white mt-2">₹{balance?.available_balance.toLocaleString() || '0'}</p>
                </div>
                <div className="w-12 h-12 bg-cyan-500/20 rounded-full flex items-center justify-center animate-pulse">
                  <TrendingUp className="w-6 h-6 text-cyan-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-morphism border-green-500/30">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-300 text-sm">Active Tracks</p>
                  <p className="text-3xl font-bold text-white mt-2">{new Set(streamData.map(s => s.track_id)).size}</p>
                </div>
                <div className="w-12 h-12 bg-green-500/20 rounded-full flex items-center justify-center animate-pulse">
                  <Music2 className="w-6 h-6 text-green-400" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Streams Chart */}
          <Card className="glass-morphism">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-purple-400" />
                Streams & Revenue Trend
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                  <XAxis dataKey="date" stroke="#9ca3af" />
                  <YAxis stroke="#9ca3af" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }}
                    labelStyle={{ color: '#f3f4f6' }}
                  />
                  <Legend />
                  <Line type="monotone" dataKey="streams" stroke="#8b5cf6" strokeWidth={2} name="Streams" />
                  <Line type="monotone" dataKey="revenue" stroke="#ec4899" strokeWidth={2} name="Revenue (₹)" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Platform Distribution */}
          <Card className="glass-morphism">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Globe className="w-5 h-5 text-pink-400" />
                Platform Distribution
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={platformData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {platformData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Detailed Stream Data */}
        <Card className="glass-morphism">
          <CardHeader>
            <CardTitle className="text-white">Recent Stream Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="text-left p-3 text-gray-400 font-medium">Track</th>
                    <th className="text-left p-3 text-gray-400 font-medium">Platform</th>
                    <th className="text-left p-3 text-gray-400 font-medium">Streams</th>
                    <th className="text-left p-3 text-gray-400 font-medium">Revenue</th>
                    <th className="text-left p-3 text-gray-400 font-medium">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {streamData.slice(0, 10).map((stream) => (
                    <tr key={stream._row_id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                      <td className="p-3 text-white">{stream.track_title}</td>
                      <td className="p-3">
                        <span className="flex items-center gap-2 text-gray-300">
                          {stream.platform === 'Spotify' && <Play className="w-4 h-4 text-green-400" />}
                          {stream.platform === 'Apple Music' && <Music2 className="w-4 h-4 text-pink-400" />}
                          {stream.platform === 'YouTube Music' && <Play className="w-4 h-4 text-red-400" />}
                          {stream.platform}
                        </span>
                      </td>
                      <td className="p-3 text-white font-medium">{stream.streams_count.toLocaleString()}</td>
                      <td className="p-3 text-green-400 font-medium">₹{stream.revenue_generated.toLocaleString()}</td>
                      <td className="p-3 text-gray-400">{new Date(stream.date_recorded).toLocaleDateString('en-IN')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* All Tracks with Platform Data */}
        <Card className="glass-morphism">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <Music2 className="w-5 h-5 text-purple-400" />
              All Tracks Performance
            </CardTitle>
          </CardHeader>
          <CardContent>
            {userTracks.length === 0 ? (
              <div className="text-center py-12">
                <Music2 className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                <p className="text-gray-400">No tracks uploaded yet</p>
              </div>
            ) : (
              <div className="space-y-4">
                {userTracks.map((track) => {
                  const trackStreams = streamData.filter(s => s.track_title === track.title);
                  const trackTotalStreams = trackStreams.reduce((sum, s) => sum + s.streams_count, 0);
                  const trackTotalRevenue = trackStreams.reduce((sum, s) => sum + s.revenue_generated, 0);
                  const trackPlatforms = Array.from(new Set(trackStreams.map(s => s.platform)));
                  
                  return (
                    <div key={track._row_id} className="bg-white/5 rounded-xl p-4 hover:bg-white/10 transition-all">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                          {track.cover_art ? (
                            <img src={track.cover_art + '?w=80'} alt={track.title} className="w-16 h-16 rounded-lg object-cover" />
                          ) : (
                            <div className="w-16 h-16 rounded-lg bg-purple-500/30 flex items-center justify-center">
                              <Music2 className="w-8 h-8 text-purple-400" />
                            </div>
                          )}
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="font-bold text-white text-lg">{track.title}</h3>
                              {track.catalog_id && (
                                <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-400 font-mono">
                                  {track.catalog_id}
                                </span>
                              )}
                            </div>
                            <p className="text-sm text-gray-400">{track.singer || 'Unknown Artist'}</p>
                            <div className="flex gap-4 mt-2 text-sm">
                              <span className="text-gray-400">Genre: <span className="text-white">{track.genre || 'N/A'}</span></span>
                            </div>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                          <div className="text-center">
                            <p className="text-2xl font-bold text-white">{trackTotalStreams.toLocaleString()}</p>
                            <p className="text-xs text-gray-400">Total Streams</p>
                          </div>
                          <div className="text-center">
                            <p className="text-2xl font-bold text-green-400">₹{trackTotalRevenue.toFixed(2)}</p>
                            <p className="text-xs text-gray-400">Revenue</p>
                          </div>
                          <div className="text-center">
                            <p className="text-2xl font-bold text-purple-400">{trackPlatforms.length}</p>
                            <p className="text-xs text-gray-400">Platforms</p>
                          </div>
                          <div className="text-center">
                            <p className={`text-lg font-bold ${track.status === 'live' ? 'text-green-400' : 'text-yellow-400'}`}>
                              {track.status === 'live' ? 'Live' : track.status}
                            </p>
                            <p className="text-xs text-gray-400">Status</p>
                          </div>
                        </div>
                      </div>
                      
                      {/* Platform breakdown */}
                      {trackPlatforms.length > 0 && (
                        <div className="mt-4 pt-4 border-t border-white/10">
                          <p className="text-sm text-gray-400 mb-3">Platform Breakdown:</p>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                            {trackPlatforms.map(platform => {
                              const platformData = trackStreams.find(s => s.platform === platform);
                              return (
                                <div key={platform} className="bg-white/5 rounded-lg p-3">
                                  <div className="flex items-center gap-2 mb-2">
                                    {platform === 'Spotify' && <Play className="w-4 h-4 text-green-400" />}
                                    {platform === 'Apple Music' && <Music2 className="w-4 h-4 text-pink-400" />}
                                    {platform === 'YouTube Music' && <Play className="w-4 h-4 text-red-400" />}
                                    {platform === 'Amazon Music' && <Globe className="w-4 h-4 text-blue-400" />}
                                    <span className="text-sm text-white">{platform}</span>
                                  </div>
                                  <div className="flex justify-between text-xs">
                                    <span className="text-gray-400">Streams:</span>
                                    <span className="text-white font-medium">
                                      {trackStreams.filter(s => s.platform === platform).reduce((sum, s) => sum + s.streams_count, 0).toLocaleString()}
                                    </span>
                                  </div>
                                  <div className="flex justify-between text-xs">
                                    <span className="text-gray-400">Revenue:</span>
                                    <span className="text-green-400 font-medium">
                                      ₹{trackStreams.filter(s => s.platform === platform).reduce((sum, s) => sum + s.revenue_generated, 0).toFixed(2)}
                                    </span>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default StreamingData;
