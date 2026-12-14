// @ts-nocheck
import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';

interface QuickCommandProps {
  onNavigate: (view: string) => void;
  onClose: () => void;
}

const commands = [
  { id: 'overview', label: 'Dashboard Overview', shortcut: 'O', category: 'Navigation' },
  { id: 'tracks', label: 'Manage Tracks', shortcut: 'T', category: 'Navigation' },
  { id: 'users', label: 'Manage Users', shortcut: 'U', category: 'Navigation' },
  { id: 'withdrawals', label: 'Withdrawals', shortcut: 'W', category: 'Finance' },
  { id: 'kyc', label: 'KYC Verification', shortcut: 'K', category: 'Verification' },
  { id: 'certificates', label: 'Certificates', shortcut: 'C', category: 'Documents' },
  { id: 'email-send', label: 'Send Email', shortcut: 'E', category: 'Communication' },
  { id: 'notifications', label: 'Notifications', shortcut: 'N', category: 'Communication' },
  { id: 'analytics', label: 'Analytics', shortcut: 'A', category: 'Reports' },
  { id: 'videos', label: 'Video Distribution', shortcut: 'V', category: 'Content' },
  { id: 'streaming', label: 'Streaming Data', shortcut: 'S', category: 'Content' },
  { id: 'ai-tools', label: 'AI Tools', shortcut: 'I', category: 'Tools' },
  { id: 'bulk-actions', label: 'Bulk Actions', shortcut: 'B', category: 'Tools' },
  { id: 'revenue-tracking', label: 'Revenue Tracking', shortcut: 'R', category: 'Finance' },
  { id: 'bluetick-manager', label: 'Blue Tick Manager', shortcut: '', category: 'Verification' },
  { id: 'vevo-manager', label: 'VEVO Manager', shortcut: '', category: 'Content' },
  { id: 'catalog', label: 'Music Catalog', shortcut: 'M', category: 'Content' },
  { id: 'social-media', label: 'Social Media', shortcut: '', category: 'Marketing' },
  { id: 'settings', label: 'Settings', shortcut: ',', category: 'System' },
];

const AdminQuickCommand = ({ onNavigate, onClose }: QuickCommandProps) => {
  const [search, setSearch] = useState('');

  const filtered = commands.filter(c =>
    c.label.toLowerCase().includes(search.toLowerCase()) ||
    c.category.toLowerCase().includes(search.toLowerCase())
  );

  const categories = [...new Set(filtered.map(c => c.category))];

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[15vh] bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div
        className="w-[90vw] max-w-lg bg-slate-900/95 border border-white/20 rounded-2xl shadow-2xl shadow-purple-500/20 overflow-hidden animate-in fade-in-up duration-200"
        onClick={e => e.stopPropagation()}
      >
        <div className="p-4 border-b border-white/10">
          <Input
            autoFocus
            placeholder="Type a command or search..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="bg-white/5 border-white/10 text-white placeholder:text-gray-500 text-sm h-11"
            onKeyDown={e => {
              if (e.key === 'Escape') onClose();
              if (e.key === 'Enter' && filtered.length > 0) {
                onNavigate(filtered[0].id);
                onClose();
              }
            }}
          />
          <p className="text-[10px] text-gray-500 mt-2">Press Enter to select • Esc to close</p>
        </div>
        <ScrollArea className="max-h-[50vh]">
          <div className="p-2">
            {categories.map(cat => (
              <div key={cat}>
                <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider px-3 py-1.5">{cat}</p>
                {filtered.filter(c => c.category === cat).map(cmd => (
                  <button
                    key={cmd.id}
                    className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg hover:bg-white/10 transition-colors text-left group"
                    onClick={() => { onNavigate(cmd.id); onClose(); }}
                  >
                    <span className="text-sm text-gray-300 group-hover:text-white transition-colors">{cmd.label}</span>
                    {cmd.shortcut && (
                      <Badge variant="outline" className="border-white/10 text-gray-500 text-[10px] font-mono">
                        {cmd.shortcut}
                      </Badge>
                    )}
                  </button>
                ))}
              </div>
            ))}
            {filtered.length === 0 && (
              <div className="text-center py-6 text-gray-500 text-sm">No commands found</div>
            )}
          </div>
        </ScrollArea>
      </div>
    </div>
  );
};

export default AdminQuickCommand;
