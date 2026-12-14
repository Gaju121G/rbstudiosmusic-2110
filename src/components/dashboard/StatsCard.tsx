// @ts-nocheck
import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StatsCardProps {
  title: string;
  value: string;
  change?: string;
  changeType?: 'positive' | 'negative' | 'neutral';
  icon: LucideIcon;
  gradient: string;
}

const StatsCard = ({ title, value, change, changeType = 'neutral', icon: Icon, gradient }: StatsCardProps) => {
  return (
    <div className="rb-tool3d rb-stat relative p-6 rounded-2xl glass-morphism overflow-hidden group hover:bg-white/10">
      <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${gradient} opacity-10 rounded-full blur-2xl group-hover:opacity-20 transition-opacity`} />
      
      <div className="relative">
        <div className="flex items-center justify-between mb-4">
          <span className="text-gray-400 text-sm">{title}</span>
          <div className={`rb-icon3d2 w-10 h-10 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center shadow-[0_8px_18px_-4px_rgba(0,0,0,.6)] ring-1 ring-white/25`}>
            <Icon className="w-5 h-5 text-white" />
          </div>
        </div>
        
        <div className="flex items-end gap-2">
          <span className="rb-stat-num rb-deep text-3xl font-bold">{value}</span>
          {change && (
            <span className={cn(
              "text-sm font-medium mb-1",
              changeType === 'positive' && 'text-green-400',
              changeType === 'negative' && 'text-red-400',
              changeType === 'neutral' && 'text-gray-400'
            )}>
              {change}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default StatsCard;
