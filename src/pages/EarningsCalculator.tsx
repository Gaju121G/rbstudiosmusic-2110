// @ts-nocheck
import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Calculator, TrendingUp, Music, PlayCircle, DollarSign, Info, Sparkles } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import db from '@/lib/shared/kliv-database.js';
import auth from '@/lib/shared/kliv-auth.js';

interface Track {
  _row_id: number;
  title: string;
  streams?: number;
  earnings?: number;
}

const EarningsCalculator = () => {
  const [tracks, setTracks] = useState<Track[]>([]);
  const [selectedTrack, setSelectedTrack] = useState<string>('all');
  const [projectedStreams, setProjectedStreams] = useState<number[]>([10000]);
  const [platform, setPlatform] = useState('spotify');
  const [monthlyGrowth, setMonthlyGrowth] = useState<number[]>([10]);

  const platformRates: Record<string, number> = {
    spotify: 0.004,
    apple: 0.007,
    youtube: 0.002,
    amazon: 0.004,
    jiosaavn: 0.003,
  };

  useEffect(() => {
    const fetchTracks = async () => {
      try {
        const user = await auth.getUser();
        if (!user) return;
        
        const userId = user.userUuid || user.uuid;
        const data = await db.query('tracks', { 
          _created_by: `eq.${userId}` 
        });
        setTracks(data || []);
      } catch (error) {
        console.error('Error fetching tracks:', error);
      }
    };
    fetchTracks();
  }, []);

  const selectedTrackData = selectedTrack === 'all' 
    ? null 
    : tracks.find(t => t._row_id === Number(selectedTrack));

  const baseStreams = selectedTrackData?.streams || projectedStreams[0];
  const rate = platformRates[platform] || 0.004;

  const calculateProjections = () => {
    const projections = [];
    let currentStreams = baseStreams;
    const growthRate = monthlyGrowth[0] / 100;

    for (let month = 1; month <= 12; month++) {
      const monthStreams = Math.round(currentStreams);
      const monthEarnings = monthStreams * rate * 30;
      projections.push({
        month,
        streams: monthStreams,
        earnings: monthEarnings,
      });
      currentStreams = currentStreams * (1 + growthRate);
    }

    return projections;
  };

  const projections = calculateProjections();
  const totalProjectedEarnings = projections.reduce((sum, p) => sum + p.earnings, 0);
  const totalProjectedStreams = projections.reduce((sum, p) => sum + p.streams, 0);

  const currentEarnings = tracks.reduce((sum, t) => sum + (t.earnings || 0), 0);
  const currentStreams = tracks.reduce((sum, t) => sum + (t.streams || 0), 0);

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fadeIn">
        {/* Header */}
        <div className="relative overflow-hidden rounded-2xl p-6 bg-gradient-to-r from-green-600/20 via-emerald-600/20 to-teal-600/20 border border-white/10">
          <div className="absolute inset-0 bg-gradient-to-r from-green-600/10 via-emerald-600/10 to-teal-600/10 animate-gradient-x" />
          <div className="relative flex items-center gap-4">
            <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-green-500/30 to-emerald-500/30 flex items-center justify-center shadow-lg">
              <Calculator className="w-7 h-7 text-green-400" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white flex items-center gap-2">
                Earnings Calculator
                <Sparkles className="w-6 h-6 text-yellow-400 animate-pulse" />
              </h1>
              <p className="text-gray-400">Project your future earnings based on streams</p>
            </div>
          </div>
        </div>

        {/* Input Section */}
        <div className="grid md:grid-cols-2 gap-6">
          <Card className="glass-morphism">
            <CardContent className="p-6 space-y-6">
              <div>
                <Label className="text-white flex items-center gap-2 mb-2">
                  <Music className="w-4 h-4" />
                  Track Selection
                </Label>
                <Select value={selectedTrack} onValueChange={setSelectedTrack}>
                  <SelectTrigger className="bg-white/5 border-white/10">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-card border-white/10">
                    <SelectItem value="all">All Tracks (Combined)</SelectItem>
                    {tracks.map(track => (
                      <SelectItem key={track._row_id} value={track._row_id.toString()}>
                        {track.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {selectedTrackData && (
                  <div className="mt-3 p-3 bg-white/5 rounded-lg">
                    <p className="text-sm text-gray-400">Current Stats</p>
                    <p className="text-white font-medium">{selectedTrackData.title}</p>
                    <p className="text-sm text-gray-400">{selectedTrackData.streams || 0} streams • ₹{(selectedTrackData.earnings || 0).toFixed(2)}</p>
                  </div>
                )}
              </div>

              <div>
                <Label className="text-white flex items-center gap-2 mb-2">
                  <PlayCircle className="w-4 h-4" />
                  Daily Streams: {projectedStreams[0].toLocaleString()}
                </Label>
                <Slider
                  value={projectedStreams}
                  onValueChange={setProjectedStreams}
                  min={1000}
                  max={100000}
                  step={1000}
                  className="py-4"
                />
                <div className="flex justify-between text-xs text-gray-500">
                  <span>1K</span>
                  <span>50K</span>
                  <span>100K</span>
                </div>
              </div>

              <div>
                <Label className="text-white flex items-center gap-2 mb-2">
                  <TrendingUp className="w-4 h-4" />
                  Monthly Growth Rate: {monthlyGrowth[0]}%
                </Label>
                <Slider
                  value={monthlyGrowth}
                  onValueChange={setMonthlyGrowth}
                  min={0}
                  max={50}
                  step={1}
                  className="py-4"
                />
                <div className="flex justify-between text-xs text-gray-500">
                  <span>0%</span>
                  <span>25%</span>
                  <span>50%</span>
                </div>
              </div>

              <div>
                <Label className="text-white flex items-center gap-2 mb-2">
                  <Music className="w-4 h-4" />
                  Platform
                </Label>
                <Select value={platform} onValueChange={setPlatform}>
                  <SelectTrigger className="bg-white/5 border-white/10">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-card border-white/10">
                    <SelectItem value="spotify">Spotify (₹{platformRates.spotify}/stream)</SelectItem>
                    <SelectItem value="apple">Apple Music (₹{platformRates.apple}/stream)</SelectItem>
                    <SelectItem value="youtube">YouTube Music (₹{platformRates.youtube}/stream)</SelectItem>
                    <SelectItem value="amazon">Amazon Music (₹{platformRates.amazon}/stream)</SelectItem>
                    <SelectItem value="jiosaavn">JioSaavn (₹{platformRates.jiosaavn}/stream)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Results */}
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <Card className="bg-gradient-to-br from-green-500/20 to-emerald-500/10 border border-green-500/30 p-6">
                <DollarSign className="w-8 h-8 text-green-400 mb-3" />
                <p className="text-sm text-gray-400">Projected Annual Earnings</p>
                <p className="text-3xl font-bold text-white">₹{totalProjectedEarnings.toFixed(2)}</p>
                <p className="text-xs text-green-400 mt-1">+{((totalProjectedEarnings - currentEarnings) / (currentEarnings || 1) * 100).toFixed(0)}% growth</p>
              </Card>
              
              <Card className="bg-gradient-to-br from-blue-500/20 to-cyan-500/10 border border-blue-500/30 p-6">
                <PlayCircle className="w-8 h-8 text-blue-400 mb-3" />
                <p className="text-sm text-gray-400">Total Streams</p>
                <p className="text-3xl font-bold text-white">{totalProjectedStreams.toLocaleString()}</p>
                <p className="text-xs text-blue-400 mt-1">12 months projection</p>
              </Card>
            </div>

            <Card className="glass-morphism">
              <CardContent className="p-6">
                <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-purple-400" />
                  Monthly Projection
                </h3>
                <div className="space-y-3 max-h-80 overflow-y-auto">
                  {projections.map((proj) => (
                    <div key={proj.month} className="flex items-center justify-between p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors">
                      <div>
                        <p className="text-white font-medium">Month {proj.month}</p>
                        <p className="text-sm text-gray-400">{proj.streams.toLocaleString()} streams/day</p>
                      </div>
                      <p className="text-green-400 font-bold">₹{proj.earnings.toFixed(2)}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-start gap-3">
              <Info className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm text-blue-300 font-medium">How it works</p>
                <p className="text-xs text-blue-200/70 mt-1">
                  This calculator uses platform-specific payout rates and applies your selected monthly growth rate. 
                  Actual earnings may vary based on listener location, subscription type, and platform agreements.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default EarningsCalculator;
