// @ts-nocheck
import { useState } from 'react';
import { Shield, AlertTriangle, CheckCircle, XCircle, Eye, Music, Flag, Bot, Sparkles, Filter } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

const AdminContentModeration = () => {
  const [filter, setFilter] = useState<'all' | 'flagged' | 'clean'>('all');

  const moderationItems = [
    { title: 'AI Content Scan', status: 'active', flagged: 3, clean: 45, icon: Bot, color: 'text-purple-400', description: 'Automated AI content detection' },
    { title: 'Copyright Check', status: 'active', flagged: 1, clean: 47, icon: Shield, color: 'text-blue-400', description: 'Copyright infringement scanning' },
    { title: 'Audio Quality', status: 'active', flagged: 5, clean: 43, icon: Music, color: 'text-green-400', description: 'Audio quality validation' },
    { title: 'Explicit Content', status: 'active', flagged: 2, clean: 46, icon: AlertTriangle, color: 'text-orange-400', description: 'Explicit content filtering' },
    { title: 'Metadata Check', status: 'active', flagged: 0, clean: 48, icon: Eye, color: 'text-cyan-400', description: 'Metadata completeness check' },
    { title: 'Duplicate Detection', status: 'active', flagged: 1, clean: 47, icon: Flag, color: 'text-red-400', description: 'Duplicate track detection' },
  ];

  return (
    <div className="rounded-2xl bg-gradient-to-br from-gray-900/90 to-gray-800/90 border border-white/10 p-6">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <Shield className="w-5 h-5 text-blue-400" />
          <h3 className="text-lg font-bold text-white">Content Moderation</h3>
          <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30 text-xs">
            <Sparkles className="w-3 h-3 mr-1" /> AI Powered
          </Badge>
        </div>
        <div className="flex gap-1">
          {(['all', 'flagged', 'clean'] as const).map(f => (
            <Button
              key={f}
              size="sm"
              variant={filter === f ? 'default' : 'ghost'}
              className={`text-xs h-7 ${filter === f ? 'bg-blue-600' : 'text-gray-400'}`}
              onClick={() => setFilter(f)}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </Button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {moderationItems.map((item, index) => (
          <div key={index} className="p-4 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all duration-300">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center">
                <item.icon className={`w-5 h-5 ${item.color}`} />
              </div>
              <div>
                <p className="text-sm font-medium text-white">{item.title}</p>
                <p className="text-xs text-gray-400">{item.description}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1">
                <CheckCircle className="w-3.5 h-3.5 text-green-400" />
                <span className="text-xs text-green-400">{item.clean} clean</span>
              </div>
              <div className="flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5 text-orange-400" />
                <span className="text-xs text-orange-400">{item.flagged} flagged</span>
              </div>
              <Badge className="ml-auto bg-green-500/20 text-green-400 border-0 text-[10px]">
                Active
              </Badge>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminContentModeration;
