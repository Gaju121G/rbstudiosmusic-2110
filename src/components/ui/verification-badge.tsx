// @ts-nocheck
import React from 'react';
import { CheckCircle, Sparkles, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

interface VerificationBadgeProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  animated?: boolean;
  showTooltip?: boolean;
  variant?: 'blue' | 'gradient';
  className?: string;
}

const VerificationBadge = ({ 
  size = 'sm', 
  animated = true,
  showTooltip = false,
  variant = 'gradient',
  className 
}: VerificationBadgeProps) => {
  const sizes = {
    sm: 'w-3 h-3',
    md: 'w-4 h-4',
    lg: 'w-5 h-5',
    xl: 'w-6 h-6'
  };
  
  const checkSizes = {
    sm: 'w-2 h-2',
    md: 'w-2.5 h-2.5',
    lg: 'w-3 h-3',
    xl: 'w-3.5 h-3.5'
  };

  const gradientBg = variant === 'gradient' 
    ? 'bg-gradient-to-br from-blue-500 to-cyan-400' 
    : 'bg-blue-500';

  return (
    <div 
      className={cn(
        'relative rounded-full flex items-center justify-center',
        sizes[size],
        gradientBg,
        animated && 'animate-pulse',
        className
      )}
      title={showTooltip ? 'Verified Artist/Label' : undefined}
    >
      {/* Glow effect */}
      {animated && (
        <div className={`absolute inset-0 rounded-full ${gradientBg} opacity-50 blur-[2px] animate-ping`} />
      )}
      
      {/* Check icon */}
      <Check className={`${checkSizes[size]} text-white`} strokeWidth={3} />
      
      {/* Sparkle decoration */}
      {variant === 'gradient' && size !== 'sm' && (
        <Sparkles 
          className={`absolute -top-1 -right-1 ${size === 'xl' ? 'w-1.5 h-1.5' : 'w-1 h-1'} text-yellow-300 animate-pulse`} 
        />
      )}
    </div>
  );
};

// Blue tick badge for social media style
export const BlueTickBadge = ({ size = 'md', animated = true }: Pick<VerificationBadgeProps, 'size' | 'animated'>) => {
  return (
    <div 
      className={`relative rounded-full flex items-center justify-center ${size === 'sm' ? 'w-3.5 h-3.5' : size === 'lg' ? 'w-5 h-5' : 'w-4 h-4'} ${animated ? 'animate-pulse' : ''}`}
      title="Verified"
    >
      <CheckCircle 
        className="w-full h-full text-[#1DA1F2]"
        fill="#1DA1F2"
      />
      <path 
        className={`absolute ${size === 'sm' ? 'w-1.5 h-1.5' : 'w-2 h-2'} text-white`} 
        fill="white"
        d="M4.5 8.5L6.5 10.5L9.5 6.5"
        transform={size === 'sm' ? 'translate(-3, -4)' : size === 'lg' ? 'translate(-4, -5)' : 'translate(-3.5, -4.5)'}
      />
    </div>
  );
};

// Blue tick with Instagram-style blue
export const InstagramBlueTick = ({ size = 'md', animated = true }: Pick<VerificationBadgeProps, 'size' | 'animated'>) => {
  const sizeClass = size === 'sm' ? 'w-3.5 h-3.5' : size === 'lg' ? 'w-5 h-5' : 'w-4 h-4';
  
  return (
    <div 
      className={`relative ${sizeClass} ${animated ? 'animate-pulse' : ''}`}
      title="Verified Account"
    >
      <svg 
        viewBox="0 0 24 24" 
        className="w-full h-full"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <circle cx="12" cy="12" r="12" fill="#0095F6"/>
        <path 
          d="M9 12L11 14L15 10" 
          stroke="white" 
          strokeWidth="2.5" 
          strokeLinecap="round" 
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};

// WhatsApp style green tick
export const WhatsAppGreenTick = ({ size = 'md', animated = true }: Pick<VerificationBadgeProps, 'size' | 'animated'>) => {
  const sizeClass = size === 'sm' ? 'w-3.5 h-3.5' : size === 'lg' ? 'w-5 h-5' : 'w-4 h-4';
  
  return (
    <div 
      className={`relative ${sizeClass} ${animated ? 'animate-pulse' : ''}`}
      title="Verified Business"
    >
      <svg 
        viewBox="0 0 24 24" 
        className="w-full h-full"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <circle cx="12" cy="12" r="12" fill="#25D366"/>
        <path 
          d="M9 12L11 14L15 10" 
          stroke="white" 
          strokeWidth="2.5" 
          strokeLinecap="round" 
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};

export default VerificationBadge;