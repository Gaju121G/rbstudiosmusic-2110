// @ts-nocheck
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useState } from 'react';

const dspPlatforms = [
  { name: 'Spotify', region: 'Global', type: 'Streaming', rate: '₹0.003-0.005/stream', icon: '🎵', status: 'active', color: 'from-green-500 to-green-600' },
  { name: 'Apple Music', region: 'Global', type: 'Streaming', rate: '₹0.006-0.008/stream', icon: '🍎', status: 'active', color: 'from-pink-500 to-pink-600' },
  { name: 'YouTube Music', region: 'Global', type: 'Streaming', rate: '₹0.002-0.004/stream', icon: '▶️', status: 'active', color: 'from-red-500 to-red-600' },
  { name: 'Amazon Music', region: 'Global', type: 'Streaming', rate: '₹0.003-0.005/stream', icon: '📦', status: 'active', color: 'from-blue-500 to-blue-600' },
  { name: 'JioSaavn', region: 'India', type: 'Streaming', rate: '₹0.001-0.003/stream', icon: '🎶', status: 'active', color: 'from-teal-500 to-teal-600' },
  { name: 'Gaana', region: 'India', type: 'Streaming', rate: '₹0.001-0.002/stream', icon: '🎧', status: 'active', color: 'from-orange-500 to-orange-600' },
  { name: 'Wynk Music', region: 'India', type: 'Streaming', rate: '₹0.001-0.002/stream', icon: '🎼', status: 'active', color: 'from-purple-500 to-purple-600' },
  { name: 'Instagram/Reels', region: 'Global', type: 'Social', rate: 'Revenue Share', icon: '📸', status: 'active', color: 'from-pink-500 to-purple-600' },
  { name: 'TikTok', region: 'Global', type: 'Social', rate: 'Revenue Share', icon: '🎭', status: 'active', color: 'from-slate-600 to-slate-700' },
  { name: 'Facebook/Meta', region: 'Global', type: 'Social', rate: 'Revenue Share', icon: '👤', status: 'active', color: 'from-blue-600 to-blue-700' },
  { name: 'Tidal', region: 'Global', type: 'Streaming', rate: '₹0.008-0.012/stream', icon: '🌊', status: 'active', color: 'from-slate-500 to-slate-600' },
  { name: 'Deezer', region: 'Global', type: 'Streaming', rate: '₹0.004-0.006/stream', icon: '🎹', status: 'active', color: 'from-purple-600 to-indigo-600' },
  { name: 'VEVO', region: 'Global', type: 'Video', rate: '₹0.005-0.01/view', icon: '📺', status: 'active', color: 'from-red-600 to-orange-600' },
  { name: 'Hungama', region: 'India', type: 'Streaming', rate: '₹0.001-0.002/stream', icon: '🎪', status: 'active', color: 'from-yellow-500 to-yellow-600' },
  { name: 'Resso', region: 'India/SEA', type: 'Streaming', rate: '₹0.001-0.003/stream', icon: '🎤', status: 'active', color: 'from-cyan-500 to-cyan-600' },
];

const AdminDSPManager = () => {
  const [filter, setFilter] = useState<'all' | 'Streaming' | 'Social' | 'Video'>('all');

  const filtered = filter === 'all' ? dspPlatforms : dspPlatforms.filter(p => p.type === filter);

  return (
    <div className="space-y-4 animate-fadeIn">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-purple-500/30">
          <span className="text-xl">📡</span>
        </div>
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            DSP Manager
            <Badge className="bg-gradient-to-r from-purple-500/20 to-indigo-500/20 text-purple-400 border-purple-500/30 text-[10px]">v4.0</Badge>
          </h2>
          <p className="text-gray-400 text-sm">{dspPlatforms.length} platforms connected</p>
        </div>
      </div>

      <div className="flex gap-2 flex-wrap">
        {(['all', 'Streaming', 'Social', 'Video'] as const).map(f => (
          <Button
            key={f}
            size="sm"
            variant={filter === f ? 'default' : 'outline'}
            onClick={() => setFilter(f)}
            className={filter === f ? 'bg-purple-600 hover:bg-purple-700' : 'border-white/10 text-gray-400'}
          >
            {f === 'all' ? 'All' : f} ({f === 'all' ? dspPlatforms.length : dspPlatforms.filter(p => p.type === f).length})
          </Button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {filtered.map((dsp, i) => (
          <Card key={i} className="bg-white/5 border-white/10 hover:border-purple-500/30 transition-all hover:scale-[1.02]">
            <CardContent className="p-4">
              <div className="flex items-center gap-3 mb-3">
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${dsp.color} flex items-center justify-center text-lg shadow-lg`}>
                  {dsp.icon}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-bold text-white">{dsp.name}</p>
                  <p className="text-[10px] text-gray-400">{dsp.region}</p>
                </div>
                <Badge className="bg-green-500/20 text-green-400 border-0 text-[10px]">Active</Badge>
              </div>
              <div className="flex justify-between items-center">
                <Badge variant="outline" className="border-white/10 text-gray-400 text-[10px]">{dsp.type}</Badge>
                <span className="text-[11px] text-yellow-400 font-medium">{dsp.rate}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default AdminDSPManager;
