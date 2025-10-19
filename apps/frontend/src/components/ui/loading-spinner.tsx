import React from 'react';
import QueenLogo from './queen-logo';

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
        <div 
          className={`absolute inset-0 rounded-full border-4 border-transparent border-t-red-500/30 border-r-red-500/20 animate-spin`}
          style={{
            animationDuration: '2s',
            animationTimingFunction: 'linear'
          }}
        />
        
        {/* Inner Ring */}
        <div 
          className={`absolute inset-2 rounded-full border-2 border-transparent border-b-red-600/40 border-l-red-600/30 animate-spin`}
          style={{
            animationDuration: '1.5s',
            animationTimingFunction: 'linear',
            animationDirection: 'reverse'
          }}
        />
        
        {/* Centered Logo */}
        <div className="absolute inset-0 flex items-center justify-center">
          <QueenLogo 
            size={logoSize[size]} 
            color="#6d1625" 
            className="drop-shadow-lg animate-pulse"
            style={{
              animationDuration: '2s'
            }}
          />
        </div>
      </div>
      
      {/* Loading Text */}
      <div className={`text-center ${textSize[size]}`}>
        <p className="text-white font-medium mb-1">{text}</p>
        <div className="flex items-center justify-center space-x-1 space-x-reverse">
          <div className="w-1 h-1 bg-red-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
          <div className="w-1 h-1 bg-red-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
          <div className="w-1 h-1 bg-red-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
        </div>
      </div>
    </div>
  );
};

// Full Page Loading Component
export const FullPageLoading: React.FC<{ text?: string }> = ({ text = 'جاري تحميل النظام...' }) => {
  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{
        background: 'linear-gradient(135deg, #141414 0%, #1a1a1a 50%, #1e1e1e 100%)'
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
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-red-500/5 to-transparent animate-pulse"></div>
    </div>
  );
};

// Inline Loading Component for smaller areas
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

// Button Loading State
export const ButtonLoading: React.FC<{ size?: 'sm' | 'md' }> = ({ size = 'md' }) => {
  const logoSize = size === 'sm' ? 16 : 20;
  
  return (
    <div className="flex items-center space-x-2 space-x-reverse">
      <div className="relative w-4 h-4">
        <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-red-500/50 animate-spin"></div>
        <div className="absolute inset-1 rounded-full border border-transparent border-b-red-600/30 animate-spin" style={{ animationDirection: 'reverse', animationDuration: '0.8s' }}></div>
      </div>
      <QueenLogo size={logoSize} color="#6d1625" className="animate-pulse" />
    </div>
  );
};

export default LoadingSpinner;
