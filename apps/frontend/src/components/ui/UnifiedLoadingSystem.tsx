'use client';

import React, { useEffect, useState } from 'react';
import { Card } from './card';
import QueenLogo from './queen-logo';

// Responsive hook for device detection
function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    const media = window.matchMedia(query);
    if (media.matches !== matches) {
      setMatches(media.matches);
    }
    const listener = () => setMatches(media.matches);
    media.addEventListener('change', listener);
    return () => media.removeEventListener('change', listener);
  }, [matches, query]);

  return matches;
}

// Animation configuration based on device
function useAnimationConfig() {
  const isMobile = useMediaQuery('(max-width: 767px)');
  const isTablet = useMediaQuery('(min-width: 768px) and (max-width: 1023px)');
  const prefersReducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');

  return {
    isMobile,
    isTablet,
    isDesktop: !isMobile && !isTablet,
    prefersReducedMotion,
    shimmerDuration: prefersReducedMotion ? '0.5s' : isMobile ? '1s' : isTablet ? '1.2s' : '1.5s',
    ringDuration: prefersReducedMotion ? '0s' : isMobile ? '1.5s' : isTablet ? '1.8s' : '2s',
    innerRingDuration: prefersReducedMotion ? '0s' : isMobile ? '1.2s' : isTablet ? '1.5s' : '1.5s',
    logoPulseDuration: prefersReducedMotion ? '0s' : '2s',
    glowDuration: prefersReducedMotion ? '0s' : '3s',
    showDualRings: !isMobile && !prefersReducedMotion,
    showInnerRing: !prefersReducedMotion,
  };
}

// Base Loading Spinner Component
interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  text?: string;
  className?: string;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ 
  size = 'md', 
  text = 'جاري التحميل...',
  className = '' 
}) => {
  const config = useAnimationConfig();
  
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-12 h-12',
    lg: 'w-16 h-16',
    xl: 'w-20 h-20'
  };

  const logoSize = {
    sm: 24,
    md: 32,
    lg: 48,
    xl: 64
  };

  const textSize = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg',
    xl: 'text-xl'
  };

  return (
    <div className={`flex flex-col items-center justify-center space-y-4 ${className}`}>
      {/* Spinning Logo Container */}
      <div className={`relative ${sizeClasses[size]}`}>
        {/* Outer Ring */}
        {config.showDualRings && (
          <div 
            className={`absolute inset-0 rounded-full border-4 border-transparent border-t-red-500/30 border-r-red-500/20`}
            style={{
              animation: config.prefersReducedMotion ? 'none' : `spin ${config.ringDuration} linear infinite`,
            }}
          />
        )}
        
        {/* Inner Ring */}
        {config.showInnerRing && (
          <div 
            className={`absolute inset-2 rounded-full border-2 border-transparent border-b-red-600/40 border-l-red-600/30`}
            style={{
              animation: config.prefersReducedMotion ? 'none' : `spin ${config.innerRingDuration} linear infinite reverse`,
            }}
          />
        )}
        
        {/* Centered Logo */}
        <div className="absolute inset-0 flex items-center justify-center">
          <QueenLogo 
            size={logoSize[size]} 
            color="#6d1625" 
            className="drop-shadow-lg"
            style={{
              animation: config.prefersReducedMotion ? 'none' : `pulse ${config.logoPulseDuration} ease-in-out infinite`,
            }}
          />
        </div>
      </div>
      
      {/* Loading Text */}
      <div className={`text-center ${textSize[size]}`}>
        <p className="text-slate-700 font-medium mb-1">{text}</p>
        {!config.prefersReducedMotion && (
          <div className="flex items-center justify-center space-x-1 space-x-reverse">
            <div className="w-1 h-1 bg-red-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
            <div className="w-1 h-1 bg-red-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
            <div className="w-1 h-1 bg-red-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
          </div>
        )}
      </div>
    </div>
  );
};

// Full Page Loading Component
export const FullPageLoading: React.FC<{ text?: string }> = ({ text = 'جاري تحميل النظام...' }) => {
  const config = useAnimationConfig();
  
  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{
        background: 'linear-gradient(180deg, #f8fafc 0%, #f1f5f9 55%, #eef2ff 100%)'
      }}
    >
      {/* Background Pattern */}
      <div 
        className="absolute inset-0 opacity-5"
        style={{
          backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(109, 22, 37, 0.3) 1px, transparent 0)',
          backgroundSize: '20px 20px'
        }}
      />
      
      {/* Loading Content */}
      <div className="relative z-10">
        <LoadingSpinner size="xl" text={text} />
      </div>
      
      {/* Subtle Glow Effect */}
      {!config.prefersReducedMotion && (
        <div 
          className="absolute inset-0 bg-gradient-to-r from-transparent via-red-500/5 to-transparent"
          style={{
            animation: `pulse ${config.glowDuration} ease-in-out infinite`
          }}
        />
      )}
    </div>
  );
};

// Section Loading Component
export const SectionLoading: React.FC<{ text?: string; size?: 'sm' | 'md' | 'lg' }> = ({ 
  text = 'جاري التحميل...', 
  size = 'md' 
}) => {
  return (
    <div className="flex items-center justify-center py-16">
      <LoadingSpinner size={size} text={text} />
    </div>
  );
};

// Button Loading Component
export const ButtonLoading: React.FC<{ size?: 'sm' | 'md' }> = ({ size = 'md' }) => {
  const config = useAnimationConfig();
  const logoSize = size === 'sm' ? 16 : 20;
  
  return (
    <div className="flex items-center space-x-2 space-x-reverse">
      <div className="relative w-4 h-4">
        {!config.prefersReducedMotion && (
          <>
            <div 
              className="absolute inset-0 rounded-full border-2 border-transparent border-t-red-500/50"
              style={{
                animation: `spin ${config.ringDuration} linear infinite`
              }}
            />
            <div 
              className="absolute inset-1 rounded-full border border-transparent border-b-red-600/30"
              style={{ 
                animation: `spin ${config.innerRingDuration} linear infinite reverse`
              }}
            />
          </>
        )}
      </div>
      <QueenLogo 
        size={logoSize} 
        color="#6d1625" 
        className={config.prefersReducedMotion ? '' : 'animate-pulse'} 
      />
    </div>
  );
};

// Skeleton Card Component
interface SkeletonCardProps {
  index?: number;
  variant?: 'card' | 'row';
}

export const SkeletonCard: React.FC<SkeletonCardProps> = ({ index = 0, variant = 'card' }) => {
  const config = useAnimationConfig();
  
  if (variant === 'row') {
    return (
      <div 
        className="flex items-center gap-4 p-4 bg-white/5 rounded-xl"
        style={{ '--delay': index } as React.CSSProperties}
      >
        <div className="w-12 h-12 skeleton-dark rounded-xl" />
        <div className="flex-1">
          <div className="h-4 skeleton-dark rounded-lg mb-2 w-3/4" />
          <div className="h-3 skeleton-dark rounded-lg w-1/2" />
        </div>
        <div className="w-20 h-8 skeleton-dark rounded-lg" />
      </div>
    );
  }

  return (
    <Card 
      className="glass-card hover-lift card-entrance-delayed"
      style={{ '--delay': index } as React.CSSProperties}
    >
      <div className="p-6">
        {/* Header Skeleton */}
        <div className="flex items-start gap-4 mb-6">
          <div className="w-16 h-16 skeleton-dark rounded-2xl" />
          <div className="flex-1">
            <div className="h-6 skeleton-dark rounded-lg mb-2 w-3/4" />
            <div className="h-4 skeleton-dark rounded-lg mb-2 w-1/2" />
            <div className="h-3 skeleton-dark rounded-lg w-2/3" />
          </div>
        </div>

        {/* Stats Grid Skeleton */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-white/60 rounded-xl p-3">
            <div className="h-4 skeleton-dark rounded-lg mb-2 w-1/2" />
            <div className="h-6 skeleton-dark rounded-lg w-1/3" />
          </div>
          <div className="bg-white/60 rounded-xl p-3">
            <div className="h-4 skeleton-dark rounded-lg mb-2 w-1/2" />
            <div className="h-6 skeleton-dark rounded-lg w-1/3" />
          </div>
        </div>

        {/* Progress Bar Skeleton */}
        <div className="mb-4">
          <div className="flex justify-between mb-2">
            <div className="h-4 skeleton-dark rounded-lg w-1/3" />
            <div className="h-4 skeleton-dark rounded-lg w-1/6" />
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div className="h-2 skeleton-dark rounded-full w-3/4" />
          </div>
          <div className="flex justify-between mt-1">
            <div className="h-3 skeleton-dark rounded-lg w-1/4" />
            <div className="h-3 skeleton-dark rounded-lg w-1/4" />
          </div>
        </div>

        {/* Revenue Skeleton */}
        <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-4">
          <div className="flex justify-between">
            <div className="h-4 skeleton-dark rounded-lg w-1/3" />
            <div className="h-5 skeleton-dark rounded-lg w-1/4" />
          </div>
        </div>
      </div>
    </Card>
  );
};

// Skeleton Grid Component
export const SkeletonGrid: React.FC<{ count?: number }> = ({ count = 6 }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: count }).map((_, index) => (
        <SkeletonCard key={index} index={index} />
      ))}
    </div>
  );
};

// Skeleton Row Component (for list views)
export const SkeletonRow: React.FC<{ count?: number }> = ({ count = 5 }) => {
  return (
    <div className="space-y-4">
      {Array.from({ length: count }).map((_, index) => (
        <SkeletonCard key={index} index={index} variant="row" />
      ))}
    </div>
  );
};

// Inline Loading Component
export const InlineLoading: React.FC<{ text?: string; size?: 'sm' | 'md' | 'lg' }> = ({ 
  text = 'جاري التحميل...', 
  size = 'md' 
}) => {
  return (
    <div className="flex items-center justify-center py-8">
      <LoadingSpinner size={size} text={text} />
    </div>
  );
};

// Default export for backward compatibility
export default LoadingSpinner;
