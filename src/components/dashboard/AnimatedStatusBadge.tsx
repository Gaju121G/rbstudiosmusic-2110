// @ts-nocheck
import { useState, useEffect } from 'react';
import { 
  CheckCircle, 
  Clock, 
  XCircle, 
  AlertTriangle, 
  Loader2, 
  Music, 
  Eye,
  Sparkles,
  Zap,
  Star,
  Shield
} from 'lucide-react';

interface AnimatedStatusBadgeProps {
  status: string;
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
  animated?: boolean;
  glow?: boolean;
}

const statusConfig: Record<string, {
  label: string;
  bgClass: string;
  textClass: string;
  borderClass: string;
  glowClass: string;
  icon: typeof CheckCircle;
  pulseColor: string;
}> = {
  live: {
    label: 'Live',
    bgClass: 'bg-gradient-to-r from-green-500/20 via-emerald-500/20 to-green-500/20',
    textClass: 'text-green-400',
    borderClass: 'border-green-500/50',
    glowClass: 'shadow-[0_0_20px_rgba(34,197,94,0.3)]',
    icon: CheckCircle,
    pulseColor: 'bg-green-400'
  },
  approved: {
    label: 'Approved',
    bgClass: 'bg-gradient-to-r from-emerald-500/20 via-green-500/20 to-emerald-500/20',
    textClass: 'text-emerald-400',
    borderClass: 'border-emerald-500/50',
    glowClass: 'shadow-[0_0_20px_rgba(16,185,129,0.3)]',
    icon: Shield,
    pulseColor: 'bg-emerald-400'
  },
  pending: {
    label: 'Pending',
    bgClass: 'bg-gradient-to-r from-yellow-500/20 via-amber-500/20 to-yellow-500/20',
    textClass: 'text-yellow-400',
    borderClass: 'border-yellow-500/50',
    glowClass: 'shadow-[0_0_20px_rgba(234,179,8,0.3)]',
    icon: Clock,
    pulseColor: 'bg-yellow-400'
  },
  review: {
    label: 'In Review',
    bgClass: 'bg-gradient-to-r from-blue-500/20 via-cyan-500/20 to-blue-500/20',
    textClass: 'text-blue-400',
    borderClass: 'border-blue-500/50',
    glowClass: 'shadow-[0_0_20px_rgba(59,130,246,0.3)]',
    icon: Eye,
    pulseColor: 'bg-blue-400'
  },
  rejected: {
    label: 'Rejected',
    bgClass: 'bg-gradient-to-r from-red-500/20 via-rose-500/20 to-red-500/20',
    textClass: 'text-red-400',
    borderClass: 'border-red-500/50',
    glowClass: 'shadow-[0_0_20px_rgba(239,68,68,0.3)]',
    icon: XCircle,
    pulseColor: 'bg-red-400'
  },
  processing: {
    label: 'Processing',
    bgClass: 'bg-gradient-to-r from-purple-500/20 via-violet-500/20 to-purple-500/20',
    textClass: 'text-purple-400',
    borderClass: 'border-purple-500/50',
    glowClass: 'shadow-[0_0_20px_rgba(168,85,247,0.3)]',
    icon: Loader2,
    pulseColor: 'bg-purple-400'
  },
  draft: {
    label: 'Draft',
    bgClass: 'bg-gradient-to-r from-gray-500/20 via-slate-500/20 to-gray-500/20',
    textClass: 'text-gray-400',
    borderClass: 'border-gray-500/50',
    glowClass: 'shadow-[0_0_20px_rgba(107,114,128,0.2)]',
    icon: Music,
    pulseColor: 'bg-gray-400'
  },
  featured: {
    label: 'Featured',
    bgClass: 'bg-gradient-to-r from-amber-500/20 via-orange-500/20 to-amber-500/20',
    textClass: 'text-amber-400',
    borderClass: 'border-amber-500/50',
    glowClass: 'shadow-[0_0_20px_rgba(245,158,11,0.3)]',
    icon: Star,
    pulseColor: 'bg-amber-400'
  },
  trending: {
    label: 'Trending',
    bgClass: 'bg-gradient-to-r from-pink-500/20 via-rose-500/20 to-pink-500/20',
    textClass: 'text-pink-400',
    borderClass: 'border-pink-500/50',
    glowClass: 'shadow-[0_0_20px_rgba(236,72,153,0.3)]',
    icon: Zap,
    pulseColor: 'bg-pink-400'
  }
};

const sizeClasses = {
  sm: {
    container: 'px-2 py-0.5 text-[10px]',
    icon: 'w-3 h-3',
    pulse: 'w-1.5 h-1.5'
  },
  md: {
    container: 'px-3 py-1 text-xs',
    icon: 'w-3.5 h-3.5',
    pulse: 'w-2 h-2'
  },
  lg: {
    container: 'px-4 py-1.5 text-sm',
    icon: 'w-4 h-4',
    pulse: 'w-2.5 h-2.5'
  }
};

const AnimatedStatusBadge = ({ 
  status, 
  size = 'md', 
  showIcon = true, 
  animated = true,
  glow = true
}: AnimatedStatusBadgeProps) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  const normalizedStatus = status?.toLowerCase() || 'pending';
  const config = statusConfig[normalizedStatus] || statusConfig.pending;
  const sizeConfig = sizeClasses[size];
  const IconComponent = config.icon;

  return (
    <div
      className={`
        inline-flex items-center gap-1.5 rounded-full font-semibold border
        ${config.bgClass} ${config.textClass} ${config.borderClass}
        ${glow ? config.glowClass : ''}
        ${sizeConfig.container}
        ${animated ? 'animate-[badge-pop_0.3s_ease-out]' : ''}
        ${isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}
        transition-all duration-300 backdrop-blur-sm
        hover:scale-105 cursor-default
      `}
      style={{
        animation: animated ? 'badge-pop 0.3s ease-out, shimmer 2s ease-in-out infinite' : undefined
      }}
    >
      {/* Animated Pulse Dot */}
      {animated && (normalizedStatus === 'live' || normalizedStatus === 'pending' || normalizedStatus === 'processing') && (
        <span className="relative flex">
          <span className={`absolute inline-flex h-full w-full rounded-full ${config.pulseColor} opacity-75 animate-ping`} />
          <span className={`relative inline-flex rounded-full ${config.pulseColor} ${sizeConfig.pulse}`} />
        </span>
      )}
      
      {/* Icon */}
      {showIcon && (
        <IconComponent 
          className={`
            ${sizeConfig.icon} 
            ${normalizedStatus === 'processing' ? 'animate-spin' : ''}
            ${normalizedStatus === 'featured' || normalizedStatus === 'trending' ? 'animate-pulse' : ''}
          `} 
        />
      )}
      
      {/* Sparkle effect for featured/trending */}
      {(normalizedStatus === 'featured' || normalizedStatus === 'trending') && (
        <Sparkles className={`${sizeConfig.icon} animate-pulse`} />
      )}
      
      {/* Label */}
      <span className="relative">
        {config.label}
        {/* Shimmer overlay */}
        <span 
          className="absolute inset-0 overflow-hidden rounded"
          style={{
            background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.1), transparent)',
            animation: 'shimmer 2s infinite'
          }}
        />
      </span>
    </div>
  );
};

// Add keyframes to index.css or use this component with global styles
const styleSheet = document.createElement('style');
styleSheet.textContent = `
  @keyframes badge-pop {
    0% { transform: scale(0.8); opacity: 0; }
    50% { transform: scale(1.05); }
    100% { transform: scale(1); opacity: 1; }
  }
  
  @keyframes shimmer {
    0% { transform: translateX(-100%); }
    100% { transform: translateX(100%); }
  }
`;
if (!document.getElementById('animated-badge-styles')) {
  styleSheet.id = 'animated-badge-styles';
  document.head.appendChild(styleSheet);
}

export default AnimatedStatusBadge;
