import { useState, useEffect } from 'react';
import { Badge } from '@/components/ui/badge';

interface BlueTickVerifiedProps {
  userName?: string;
  trackCount?: number;
  isVerified?: boolean;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showLabel?: boolean;
  animateOnHover?: boolean;
  className?: string;
  onClick?: () => void;
}

export default function BlueTickVerified({
  userName,
  trackCount = 0,
  isVerified = true,
  size = 'md',
  showLabel = false,
  animateOnHover = true,
  className = '',
  onClick
}: BlueTickVerifiedProps) {
  const [isPulsing, setIsPulsing] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);

  useEffect(() => {
    // Continuous pulse animation for verified users
    if (isVerified) {
      const pulseInterval = setInterval(() => {
        setIsPulsing(true);
        setTimeout(() => setIsPulsing(false), 1500);
      }, 4000);
      return () => clearInterval(pulseInterval);
    }
  }, [isVerified]);

  const sizes = {
    sm: { container: 'w-5 h-5', icon: 'w-3 h-3', glow: 'w-6 h-6' },
    md: { container: 'w-6 h-6', icon: 'w-4 h-4', glow: 'w-8 h-8' },
    lg: { container: 'w-8 h-8', icon: 'w-5 h-5', glow: 'w-10 h-10' },
    xl: { container: 'w-10 h-10', icon: 'w-6 h-6', glow: 'w-12 h-12' }
  };

  const sizeConfig = sizes[size];

  if (!isVerified) {
    return null;
  }

  return (
    <div
      className={`relative inline-flex items-center ${className}`}
      onMouseEnter={() => setShowTooltip(true)}
      onMouseLeave={() => setShowTooltip(false)}
      onClick={onClick}
    >
      {/* Outer glow ring - multi-layer animated */}
      <div
        className={`absolute ${sizeConfig.glow} rounded-full animate-pulse-glow`}
        style={{
          background: 'radial-gradient(circle, rgba(0, 149, 246, 0.4) 0%, rgba(0, 149, 246, 0.1) 50%, transparent 70%)',
          filter: 'blur(2px)',
        }}
      />

      {/* Secondary glow ring */}
      <div
        className={`absolute ${sizeConfig.glow} rounded-full animate-pulse-ring`}
        style={{
          background: 'radial-gradient(circle, rgba(59, 130, 246, 0.3) 0%, transparent 70%)',
          animationDelay: '0.5s'
        }}
      />

      {/* Main blue tick container */}
      <div
        className={`relative ${sizeConfig.container} rounded-full flex items-center justify-center
          bg-gradient-to-br from-blue-400 via-blue-500 to-blue-600
          shadow-lg shadow-blue-500/50
          ${animateOnHover ? 'hover:scale-110' : ''}
          transition-all duration-300 cursor-pointer
          ${isPulsing ? 'animate-pulse-scale' : ''}
          border-2 border-white/30`}
      >
        {/* Inner gradient overlay */}
        <div className="absolute inset-0 rounded-full bg-gradient-to-t from-blue-600/30 via-transparent to-white/20" />

        {/* Shimmer effect */}
        <div className="absolute inset-0 rounded-full overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-full animate-shimmer" />
        </div>

        {/* Blue tick checkmark */}
        <svg
          className={`${sizeConfig.icon} text-white drop-shadow-md relative z-10`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M20 6L9 17l-5-5" />
        </svg>

        {/* Sparkle effects */}
        <div className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 bg-white rounded-full animate-twinkle" style={{ animationDelay: '0s' }} />
        <div className="absolute -bottom-0.5 -left-0.5 w-1 h-1 bg-white rounded-full animate-twinkle" style={{ animationDelay: '0.7s' }} />
        <div className="absolute top-0 left-0 w-1 h-1 bg-white rounded-full animate-twinkle" style={{ animationDelay: '1.4s' }} />
      </div>

      {/* Animated ring */}
      <div
        className={`absolute ${sizeConfig.glow} rounded-full border-2 border-blue-400/30 animate-spin-slow`}
        style={{ animationDuration: '8s' }}
      />

      {/* Optional label */}
      {showLabel && (
        <Badge className="ml-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white border-blue-400/50 shadow-lg shadow-blue-500/30">
          ✓ Verified
        </Badge>
      )}

      {/* Tooltip */}
      {showTooltip && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 z-50 animate-fade-in">
          <div className="bg-gradient-to-br from-blue-600 to-blue-800 backdrop-blur-sm border border-blue-400/30 rounded-xl px-4 py-3 shadow-2xl whitespace-nowrap">
            <div className="flex items-center gap-2 mb-1">
              <div className="w-3 h-3 rounded-full bg-gradient-to-r from-blue-400 to-blue-600" />
              <span className="text-white text-sm font-bold">Verified Label</span>
            </div>
            <p className="text-blue-100 text-xs">
              {trackCount > 0 ? `${trackCount}+ Releases` : 'Official Account'}
            </p>
            {userName && (
              <p className="text-blue-200/80 text-[10px] mt-1">@{userName}</p>
            )}
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 rotate-45 w-2 h-2 bg-blue-700 border-r border-b border-blue-400/30" />
          </div>
        </div>
      )}

      <style>{`
        @keyframes pulse-glow {
          0%, 100% {
            opacity: 0.5;
            transform: scale(1);
          }
          50% {
            opacity: 1;
            transform: scale(1.1);
          }
        }
        @keyframes pulse-ring {
          0%, 100% {
            opacity: 0.3;
            transform: scale(1);
          }
          50% {
            opacity: 0.6;
            transform: scale(1.15);
          }
        }
        @keyframes pulse-scale {
          0%, 100% {
            transform: scale(1);
          }
          50% {
            transform: scale(1.05);
          }
        }
        @keyframes shimmer {
          0% {
            transform: translateX(-100%);
          }
          100% {
            transform: translateX(100%);
          }
        }
        @keyframes twinkle {
          0%, 100% {
            opacity: 0;
            transform: scale(0);
          }
          50% {
            opacity: 1;
            transform: scale(1);
          }
        }
        @keyframes spin-slow {
          0% {
            transform: rotate(0deg);
          }
          100% {
            transform: rotate(360deg);
          }
        }
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translate(-50%, 5px);
          }
          to {
            opacity: 1;
            transform: translate(-50%, 0);
          }
        }
        .animate-pulse-glow {
          animation: pulse-glow 2s ease-in-out infinite;
        }
        .animate-pulse-ring {
          animation: pulse-ring 2s ease-in-out infinite;
        }
        .animate-pulse-scale {
          animation: pulse-scale 1.5s ease-in-out;
        }
        .animate-shimmer {
          animation: shimmer 2s infinite;
        }
        .animate-twinkle {
          animation: twinkle 2s ease-in-out infinite;
        }
        .animate-spin-slow {
          animation: spin-slow 8s linear infinite;
        }
        .animate-fade-in {
          animation: fade-in 0.2s ease-out;
        }
      `}</style>
    </div>
  );
}

// Premium Blue Tick with extra effects for verified labels
export function PremiumBlueTick({ className = '' }: { className?: string }) {
  return (
    <div className={`relative ${className}`}>
      {/* Triple-layer glow effect */}
      <div className="absolute inset-0 rounded-full bg-blue-500/40 blur-xl animate-pulse-glow" />
      
      {/* Rotating outer ring */}
      <div className="absolute -inset-1 rounded-full border-2 border-dashed border-blue-400/50 animate-spin-slow" />
      
      {/* Main badge */}
      <div className="relative w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 via-blue-500 to-blue-600 flex items-center justify-center shadow-2xl shadow-blue-500/60 animate-pulse-scale">
        {/* Shimmer overlay */}
        <div className="absolute inset-0 rounded-full overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent animate-shimmer" />
        </div>
        
        {/* Checkmark */}
        <svg className="w-6 h-6 text-white drop-shadow-lg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
          <path d="M20 6L9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        
        {/* Sparkles */}
        <div className="absolute -top-1 -right-1 w-2 h-2 bg-white rounded-full animate-twinkle" />
        <div className="absolute -bottom-1 -left-1 w-1.5 h-1.5 bg-white rounded-full animate-twinkle" style={{ animationDelay: '0.7s' }} />
        <div className="absolute top-0 left-0 w-1.5 h-1.5 bg-white rounded-full animate-twinkle" style={{ animationDelay: '1.4s' }} />
      </div>
      
      {/* Crown for premium */}
      <div className="absolute -top-2 left-1/2 -translate-x-1/2">
        <svg className="w-4 h-4 text-yellow-400 animate-bounce" style={{ animationDuration: '2s' }} viewBox="0 0 24 24" fill="currentColor">
          <path d="M5 16L3 5l5.5 5L12 4l3.5 6L21 5l-2 11H5z"/>
        </svg>
      </div>
      
      <style>{`
        @keyframes pulse-glow {
          0%, 100% { opacity: 0.4; transform: scale(1); }
          50% { opacity: 0.8; transform: scale(1.1); }
        }
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        @keyframes twinkle {
          0%, 100% { opacity: 0; transform: scale(0); }
          50% { opacity: 1; transform: scale(1); }
        }
        @keyframes pulse-scale {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
        }
        @keyframes spin-slow {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
