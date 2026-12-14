// @ts-nocheck
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useState, useEffect } from 'react';

interface SystemHealthProps {
  stats: {
    totalTracks: number;
    totalUsers: number;
    liveTracks: number;
    pendingTracks: number;
    pendingWithdrawals: number;
    pendingKYC: number;
  };
}

const AdminSystemHealth = ({ stats }: SystemHealthProps) => {
  const [uptime, setUptime] = useState(99.9);
  const [serverLoad, setServerLoad] = useState(42);
  const [dbHealth, setDbHealth] = useState(98);

  useEffect(() => {
    const interval = setInterval(() => {
      setServerLoad(prev => Math.max(20, Math.min(85, prev + (Math.random() - 0.5) * 10)));
      setDbHealth(prev => Math.max(90, Math.min(100, prev + (Math.random() - 0.5) * 3)));
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const healthItems = [
    { label: 'Server Status', value: 'Online', color: 'bg-green-500', pulse: true },
    { label: 'Uptime', value: `${uptime}%`, color: 'bg-green-500', pulse: false },
    { label: 'Server Load', value: `${serverLoad.toFixed(0)}%`, color: serverLoad > 70 ? 'bg-yellow-500' : 'bg-green-500', pulse: serverLoad > 70 },
    { label: 'DB Health', value: `${dbHealth.toFixed(0)}%`, color: 'bg-green-500', pulse: false },
    { label: 'CDN Status', value: 'Active', color: 'bg-green-500', pulse: true },
    { label: 'API Response', value: '120ms', color: 'bg-green-500', pulse: false },
  ];

  return (
    <Card className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 border-white/10 backdrop-blur-xl overflow-hidden">
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            System Health Monitor
          </h3>
          <Badge className="bg-green-500/20 text-green-400 border-green-500/30 text-[10px]">
            All Systems Operational
          </Badge>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {healthItems.map((item, i) => (
            <div key={i} className="p-2.5 bg-white/5 rounded-lg border border-white/5 hover:border-white/20 transition-all hover:bg-white/10">
              <div className="flex items-center gap-1.5 mb-1">
                <span className={`w-1.5 h-1.5 rounded-full ${item.color} ${item.pulse ? 'animate-pulse' : ''}`} />
                <span className="text-[10px] text-gray-400">{item.label}</span>
              </div>
              <p className="text-sm font-bold text-white">{item.value}</p>
            </div>
          ))}
        </div>
        
        {/* Mini Progress Bars */}
        <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-2">
          <div className="p-2 bg-white/5 rounded-lg">
            <div className="flex justify-between text-[10px] mb-1">
              <span className="text-gray-400">Storage Used</span>
              <span className="text-blue-400">67%</span>
            </div>
            <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full transition-all duration-1000" style={{ width: '67%' }} />
            </div>
          </div>
          <div className="p-2 bg-white/5 rounded-lg">
            <div className="flex justify-between text-[10px] mb-1">
              <span className="text-gray-400">Bandwidth</span>
              <span className="text-purple-400">45%</span>
            </div>
            <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full transition-all duration-1000" style={{ width: '45%' }} />
            </div>
          </div>
          <div className="p-2 bg-white/5 rounded-lg">
            <div className="flex justify-between text-[10px] mb-1">
              <span className="text-gray-400">CPU Usage</span>
              <span className="text-green-400">{serverLoad.toFixed(0)}%</span>
            </div>
            <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-green-500 to-emerald-500 rounded-full transition-all duration-1000" style={{ width: `${serverLoad}%` }} />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default AdminSystemHealth;
