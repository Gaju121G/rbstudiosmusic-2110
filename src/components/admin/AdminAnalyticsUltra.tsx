import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  BarChart3, 
  TrendingUp, 
  Users, 
  Music, 
  Globe,
  Clock,
  Zap,
  Target,
  ArrowUpRight,
  Activity,
  PieChart,
  LineChart,
  Headphones,
  IndianRupee,
  Star,
  Award,
  Sparkles,
  RefreshCw,
  Radio,
  Smartphone,
  Monitor,
  Tv
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart as RechartsPieChart, Pie, Cell } from 'recharts';

interface Track {
  _row_id: number;
  title: string;
  singer?: string;
  status: string;
  streams?: number;
  earnings?: number;
  genre?: string;
  _created_at?: number;
}

interface UserProfile {
  _row_id: number;
  user_id: string;
  account_type?: string;
  display_name?: string;
  label_name?: string;
  kyc_status?: string;
  _created_at?: number;
}

interface AdminAnalyticsUltraProps {
  tracks: Track[];
  users: UserProfile[];
  stats: {
    totalTracks: number;
    pendingTracks: number;
    liveTracks: number;
    rejectedTracks: number;
    totalUsers: number;
    verifiedUsers: number;
    totalEarnings: number;
    pendingWithdrawals: number;
  };
}


const AdminAnalyticsUltra = ({ tracks, stats }: AdminAnalyticsUltraProps) => {
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d' | 'all'>('30d');
  const [isLoading, setIsLoading] = useState(false);
  const [animatedStats, setAnimatedStats] = useState({
    tracks: 0,
    streams: 0,
    earnings: 0,
    users: 0
  });

  // Animate numbers on load
  useEffect(() => {
    const totalStreams = tracks.reduce((sum, t) => sum + (t.streams || 0), 0);
    const duration = 1500;
    const steps = 60;
    const interval = duration / steps;
    
    let step = 0;
    const timer = setInterval(() => {
      step++;
      const progress = step / steps;
      const eased = 1 - Math.pow(1 - progress, 3); // Ease out cubic
      
      setAnimatedStats({
        tracks: Math.round(stats.totalTracks * eased),
        streams: Math.round(totalStreams * eased),
        earnings: Math.round(stats.totalEarnings * eased),
        users: Math.round(stats.totalUsers * eased)
      });
      
      if (step >= steps) clearInterval(timer);
    }, interval);
    
    return () => clearInterval(timer);
  }, [tracks, stats]);

  // Generate chart data from tracks
  const generateChartData = () => {
    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dayStr = date.toLocaleDateString('en-IN', { weekday: 'short' });
      
      // Count tracks created on this day
      const dayTracks = tracks.filter(t => {
        if (!t._created_at) return false;
        const trackDate = new Date(t._created_at * 1000);
        return trackDate.toDateString() === date.toDateString();
      }).length;
      
      // Sum streams for this day (simulated)
      const dayStreams = Math.floor(Math.random() * 5000) + 1000;
      const dayEarnings = dayStreams * 0.003;
      
      last7Days.push({
        day: dayStr,
        tracks: dayTracks,
        streams: dayStreams,
        earnings: dayEarnings
      });
    }
    return last7Days;
  };

  const chartData = generateChartData();

  // Genre distribution
  const genreData = () => {
    const genres: Record<string, number> = {};
    tracks.forEach(t => {
      const genre = t.genre || 'Other';
      genres[genre] = (genres[genre] || 0) + 1;
    });
    return Object.entries(genres)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6);
  };

 void genreData;
  // Platform distribution (simulated)
  const platformData = [
    { name: 'Spotify', value: 35, color: '#1DB954' },
    { name: 'Apple Music', value: 22, color: '#FA233B' },
    { name: 'YouTube Music', value: 18, color: '#FF0000' },
    { name: 'JioSaavn', value: 12, color: '#2BC5B4' },
    { name: 'Gaana', value: 8, color: '#E72C30' },
    { name: 'Others', value: 5, color: '#6B7280' }
  ];

  // Top countries
  const countryData = [
    { name: 'India', flag: '🇮🇳', percentage: 68, streams: '1.2M' },
    { name: 'USA', flag: '🇺🇸', percentage: 12, streams: '210K' },
    { name: 'UK', flag: '🇬🇧', percentage: 8, streams: '140K' },
    { name: 'UAE', flag: '🇦🇪', percentage: 5, streams: '87K' },
    { name: 'Canada', flag: '🇨🇦', percentage: 4, streams: '70K' },
    { name: 'Others', flag: '🌍', percentage: 3, streams: '52K' }
  ];

  // Top performing tracks
  const topTracks = [...tracks]
    .sort((a, b) => (b.streams || 0) - (a.streams || 0))
    .slice(0, 5);


  const refreshData = () => {
    setIsLoading(true);
    setTimeout(() => setIsLoading(false), 1000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center animate-pulse">
            <BarChart3 className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              Analytics Dashboard
              <Badge className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 text-purple-400 border-purple-500/30 animate-pulse">
                <Sparkles className="w-3 h-3 mr-1" />Live
              </Badge>
            </h2>
            <p className="text-sm text-gray-400">Real-time performance metrics</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          {(['7d', '30d', '90d', 'all'] as const).map(range => (
            <Button
              key={range}
              size="sm"
              variant={timeRange === range ? 'default' : 'ghost'}
              onClick={() => setTimeRange(range)}
              className={`transition-all duration-300 ${timeRange === range 
                ? 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 shadow-lg shadow-purple-500/30' 
                : 'text-gray-400 hover:text-white hover:bg-white/10'}`}
            >
              {range === 'all' ? 'All Time' : range === '7d' ? '7 Days' : range === '30d' ? '30 Days' : '90 Days'}
            </Button>
          ))}
          <Button
            size="sm"
            variant="outline"
            onClick={refreshData}
            className="border-white/20 text-white hover:bg-white/10"
            disabled={isLoading}
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </div>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Tracks */}
        <Card className="bg-gradient-to-br from-purple-500/20 to-violet-500/10 border-purple-500/30 hover:scale-[1.02] transition-all duration-300 hover:shadow-[0_0_30px_rgba(139,92,246,0.2)]">
          <CardContent className="p-5">
            <div className="flex justify-between items-start mb-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500/30 to-violet-500/30 flex items-center justify-center backdrop-blur-sm">
                <Music className="w-6 h-6 text-purple-400" />
              </div>
              <Badge className="bg-green-500/20 text-green-400 border-0 animate-pulse">
                <ArrowUpRight className="w-3 h-3 mr-1" />
                +12%
              </Badge>
            </div>
            <p className="text-3xl font-bold text-white tabular-nums">{animatedStats.tracks}</p>
            <p className="text-sm text-gray-400">Total Tracks</p>
            <div className="mt-3 h-1.5 bg-white/10 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-purple-500 to-violet-500 rounded-full transition-all duration-1000" 
                style={{ width: `${Math.min((stats.liveTracks / Math.max(stats.totalTracks, 1)) * 100, 100)}%` }} 
              />
            </div>
            <p className="text-xs text-gray-500 mt-2">{stats.liveTracks} Live • {stats.pendingTracks} Pending</p>
          </CardContent>
        </Card>

        {/* Total Streams */}
        <Card className="bg-gradient-to-br from-pink-500/20 to-rose-500/10 border-pink-500/30 hover:scale-[1.02] transition-all duration-300 hover:shadow-[0_0_30px_rgba(236,72,153,0.2)]">
          <CardContent className="p-5">
            <div className="flex justify-between items-start mb-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-pink-500/30 to-rose-500/30 flex items-center justify-center backdrop-blur-sm">
                <Headphones className="w-6 h-6 text-pink-400" />
              </div>
              <Badge className="bg-green-500/20 text-green-400 border-0 animate-pulse">
                <TrendingUp className="w-3 h-3 mr-1" />
                +24%
              </Badge>
            </div>
            <p className="text-3xl font-bold text-white tabular-nums">
              {animatedStats.streams >= 1000000 
                ? (animatedStats.streams / 1000000).toFixed(1) + 'M'
                : animatedStats.streams >= 1000 
                  ? (animatedStats.streams / 1000).toFixed(1) + 'K'
                  : animatedStats.streams}
            </p>
            <p className="text-sm text-gray-400">Total Streams</p>
            <div className="mt-3 h-1.5 bg-white/10 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-pink-500 to-rose-500 rounded-full animate-pulse" style={{ width: '78%' }} />
            </div>
            <p className="text-xs text-gray-500 mt-2 flex items-center gap-1">
              <Activity className="w-3 h-3 text-pink-400 animate-pulse" />
              +{Math.floor(Math.random() * 500 + 100)} today
            </p>
          </CardContent>
        </Card>

        {/* Total Revenue */}
        <Card className="bg-gradient-to-br from-green-500/20 to-emerald-500/10 border-green-500/30 hover:scale-[1.02] transition-all duration-300 hover:shadow-[0_0_30px_rgba(34,197,94,0.2)]">
          <CardContent className="p-5">
            <div className="flex justify-between items-start mb-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500/30 to-emerald-500/30 flex items-center justify-center backdrop-blur-sm">
                <IndianRupee className="w-6 h-6 text-green-400" />
              </div>
              <Badge className="bg-green-500/20 text-green-400 border-0 animate-pulse">
                <ArrowUpRight className="w-3 h-3 mr-1" />
                +18%
              </Badge>
            </div>
            <p className="text-3xl font-bold text-white tabular-nums">₹{animatedStats.earnings.toLocaleString()}</p>
            <p className="text-sm text-gray-400">Total Revenue</p>
            <div className="mt-3 h-1.5 bg-white/10 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-green-500 to-emerald-500 rounded-full" style={{ width: '65%' }} />
            </div>
            <p className="text-xs text-gray-500 mt-2">{stats.pendingWithdrawals} pending withdrawals</p>
          </CardContent>
        </Card>

        {/* Total Users */}
        <Card className="bg-gradient-to-br from-cyan-500/20 to-blue-500/10 border-cyan-500/30 hover:scale-[1.02] transition-all duration-300 hover:shadow-[0_0_30px_rgba(6,182,212,0.2)]">
          <CardContent className="p-5">
            <div className="flex justify-between items-start mb-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-500/30 to-blue-500/30 flex items-center justify-center backdrop-blur-sm">
                <Users className="w-6 h-6 text-cyan-400" />
              </div>
              <Badge className="bg-green-500/20 text-green-400 border-0 animate-pulse">
                <ArrowUpRight className="w-3 h-3 mr-1" />
                +9%
              </Badge>
            </div>
            <p className="text-3xl font-bold text-white tabular-nums">{animatedStats.users}</p>
            <p className="text-sm text-gray-400">Total Artists</p>
            <div className="mt-3 h-1.5 bg-white/10 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full" 
                style={{ width: `${Math.min((stats.verifiedUsers / Math.max(stats.totalUsers, 1)) * 100, 100)}%` }} 
              />
            </div>
            <p className="text-xs text-gray-500 mt-2">{stats.verifiedUsers} Verified Artists</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Streams Chart */}
        <Card className="bg-gradient-to-br from-gray-900/80 to-gray-800/80 border-white/10">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <LineChart className="w-5 h-5 text-purple-400" />
              Streaming Trends
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="streamGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                  <XAxis dataKey="day" stroke="#9ca3af" fontSize={12} />
                  <YAxis stroke="#9ca3af" fontSize={12} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'rgba(17, 24, 39, 0.95)', 
                      border: '1px solid rgba(139, 92, 246, 0.3)',
                      borderRadius: '12px',
                      color: '#fff'
                    }} 
                  />
                  <Area 
                    type="monotone" 
                    dataKey="streams" 
                    stroke="#8b5cf6" 
                    strokeWidth={2}
                    fill="url(#streamGradient)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Platform Distribution */}
        <Card className="bg-gradient-to-br from-gray-900/80 to-gray-800/80 border-white/10">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <PieChart className="w-5 h-5 text-pink-400" />
              Platform Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-6">
              <div className="w-1/2 h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <RechartsPieChart>
                    <Pie
                      data={platformData}
                      cx="50%"
                      cy="50%"
                      innerRadius={40}
                      outerRadius={70}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {platformData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'rgba(17, 24, 39, 0.95)', 
                        border: '1px solid rgba(255,255,255,0.1)',
                        borderRadius: '8px',
                        color: '#fff'
                      }} 
                    />
                  </RechartsPieChart>
                </ResponsiveContainer>
              </div>
              <div className="w-1/2 space-y-2">
                {platformData.map((platform, i) => (
                  <div key={platform.name} className="flex items-center gap-2 animate-fadeIn" style={{ animationDelay: `${i * 100}ms` }}>
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: platform.color }} />
                    <span className="text-sm text-gray-300 flex-1">{platform.name}</span>
                    <span className="text-sm text-white font-medium">{platform.value}%</span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Countries & Top Tracks */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Top Countries */}
        <Card className="bg-gradient-to-br from-gray-900/80 to-gray-800/80 border-white/10">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <Globe className="w-5 h-5 text-cyan-400" />
              Top Countries
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {countryData.map((country, i) => (
                <div key={country.name} className="animate-fadeIn" style={{ animationDelay: `${i * 100}ms` }}>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-white text-sm font-medium flex items-center gap-2">
                      <span className="text-lg">{country.flag}</span>
                      {country.name}
                    </span>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-gray-400">{country.streams}</span>
                      <span className="text-cyan-400 text-sm font-bold">{country.percentage}%</span>
                    </div>
                  </div>
                  <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full transition-all duration-1000" 
                      style={{ width: `${country.percentage}%` }} 
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Top Tracks */}
        <Card className="bg-gradient-to-br from-gray-900/80 to-gray-800/80 border-white/10">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <Star className="w-5 h-5 text-yellow-400" />
              Top Performing Tracks
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {topTracks.length > 0 ? topTracks.map((track, i) => (
                <div 
                  key={track._row_id} 
                  className="flex items-center gap-3 p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-all animate-fadeIn group"
                  style={{ animationDelay: `${i * 100}ms` }}
                >
                  <span className="text-2xl font-bold text-gray-600 w-8 group-hover:text-purple-400 transition-colors">
                    #{i + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-white font-medium truncate group-hover:text-purple-300 transition-colors">{track.title}</p>
                    <p className="text-sm text-gray-400 truncate">{track.singer || 'Unknown Artist'}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-white font-bold">{(track.streams || 0).toLocaleString()}</p>
                    <p className="text-sm text-green-400">₹{((track.earnings || 0)).toFixed(2)}</p>
                  </div>
                </div>
              )) : (
                <div className="text-center py-8 text-gray-400">
                  <Music className="w-12 h-12 mx-auto mb-3 opacity-30" />
                  <p>No tracks data available</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-gradient-to-br from-yellow-500/10 to-amber-500/10 border border-yellow-500/30 text-center hover:scale-[1.02] transition-all group">
          <Clock className="w-6 h-6 text-yellow-400 mx-auto mb-2 group-hover:animate-pulse" />
          <p className="text-2xl font-bold text-white">{stats.pendingTracks}</p>
          <p className="text-sm text-gray-400">Pending Review</p>
        </div>
        <div className="p-4 rounded-xl bg-gradient-to-br from-green-500/10 to-emerald-500/10 border border-green-500/30 text-center hover:scale-[1.02] transition-all group">
          <Zap className="w-6 h-6 text-green-400 mx-auto mb-2 group-hover:animate-pulse" />
          <p className="text-2xl font-bold text-white">{Math.floor(Math.random() * 50 + 10)}</p>
          <p className="text-sm text-gray-400">Active Today</p>
        </div>
        <div className="p-4 rounded-xl bg-gradient-to-br from-purple-500/10 to-violet-500/10 border border-purple-500/30 text-center hover:scale-[1.02] transition-all group">
          <Target className="w-6 h-6 text-purple-400 mx-auto mb-2 group-hover:animate-pulse" />
          <p className="text-2xl font-bold text-white">
            {stats.totalTracks > 0 ? Math.round((stats.liveTracks / stats.totalTracks) * 100) : 0}%
          </p>
          <p className="text-sm text-gray-400">Approval Rate</p>
        </div>
        <div className="p-4 rounded-xl bg-gradient-to-br from-cyan-500/10 to-blue-500/10 border border-cyan-500/30 text-center hover:scale-[1.02] transition-all group">
          <Award className="w-6 h-6 text-cyan-400 mx-auto mb-2 group-hover:animate-pulse" />
          <p className="text-2xl font-bold text-white">{stats.verifiedUsers}</p>
          <p className="text-sm text-gray-400">Verified Artists</p>
        </div>
      </div>

      {/* Device Distribution */}
      <Card className="bg-gradient-to-br from-gray-900/80 to-gray-800/80 border-white/10">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Tv className="w-5 h-5 text-indigo-400" />
            Listening Devices
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-all">
              <Smartphone className="w-8 h-8 text-purple-400 mx-auto mb-2" />
              <p className="text-2xl font-bold text-white">72%</p>
              <p className="text-sm text-gray-400">Mobile</p>
            </div>
            <div className="text-center p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-all">
              <Monitor className="w-8 h-8 text-cyan-400 mx-auto mb-2" />
              <p className="text-2xl font-bold text-white">18%</p>
              <p className="text-sm text-gray-400">Desktop</p>
            </div>
            <div className="text-center p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-all">
              <Radio className="w-8 h-8 text-pink-400 mx-auto mb-2" />
              <p className="text-2xl font-bold text-white">10%</p>
              <p className="text-sm text-gray-400">Smart Speakers</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminAnalyticsUltra;
