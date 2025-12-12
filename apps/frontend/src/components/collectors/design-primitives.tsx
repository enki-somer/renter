'use client';

import { ReactNode, useEffect, useState, useRef } from 'react';
import { motion, useSpring, useTransform, AnimatePresence } from 'framer-motion';
import { cn } from '../../lib/utils';
import { toneMap, Tone, animation, shadows, typography, glass } from './tokens';

// ═══════════════════════════════════════════════════════════════════════════
// PROGRESS RING - Circular progress indicator
// ═══════════════════════════════════════════════════════════════════════════

interface ProgressRingProps {
  value: number;
  max?: number;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  strokeWidth?: number;
  tone?: Tone;
  showValue?: boolean;
  label?: string;
  className?: string;
  animate?: boolean;
}

const ringSizes = {
  sm: { size: 64, stroke: 6, fontSize: 'text-sm' },
  md: { size: 96, stroke: 8, fontSize: 'text-lg' },
  lg: { size: 128, stroke: 10, fontSize: 'text-2xl' },
  xl: { size: 160, stroke: 12, fontSize: 'text-3xl' },
};

export function ProgressRing({
  value,
  max = 100,
  size = 'md',
  strokeWidth,
  tone = 'accent',
  showValue = true,
  label,
  className,
  animate = true,
}: ProgressRingProps) {
  const config = ringSizes[size];
  const actualStroke = strokeWidth ?? config.stroke;
  const radius = (config.size - actualStroke) / 2;
  const circumference = radius * 2 * Math.PI;
  const percentage = Math.min((value / max) * 100, 100);
  
  const springValue = useSpring(0, { stiffness: 100, damping: 30 });
  const strokeDashoffset = useTransform(
    springValue,
    [0, 100],
    [circumference, 0]
  );

  useEffect(() => {
    if (animate) {
      springValue.set(percentage);
    }
  }, [percentage, animate, springValue]);

  const toneStyles = toneMap[tone];
  const gradientId = `progress-gradient-${tone}-${Math.random().toString(36).substr(2, 9)}`;

  // Determine color based on percentage for collection rate
  const getProgressColor = () => {
    if (percentage >= 100) return '#10B981'; // emerald
    if (percentage >= 80) return '#F59E0B'; // amber
    return '#EF4444'; // rose
  };

  return (
    <div className={cn('relative inline-flex flex-col items-center', className)}>
      <svg
        width={config.size}
        height={config.size}
        className="transform -rotate-90"
      >
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={tone === 'accent' ? '#7C3AED' : getProgressColor()} />
            <stop offset="100%" stopColor={tone === 'accent' ? '#22D3EE' : getProgressColor()} />
          </linearGradient>
        </defs>
        
        {/* Background circle */}
        <circle
          cx={config.size / 2}
          cy={config.size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={actualStroke}
          className="text-slate-100 dark:text-slate-700"
        />
        
        {/* Progress circle */}
        <motion.circle
          cx={config.size / 2}
          cy={config.size / 2}
          r={radius}
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth={actualStroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          style={animate ? { strokeDashoffset } : { strokeDashoffset: circumference - (percentage / 100) * circumference }}
        />
      </svg>
      
      {showValue && (
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={cn(config.fontSize, 'font-bold tabular-nums', toneStyles.text)}>
            {Math.round(percentage)}%
          </span>
          {label && (
            <span className="text-xs text-slate-500 mt-0.5">{label}</span>
          )}
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// ANIMATED COUNTER - Animated number display
// ═══════════════════════════════════════════════════════════════════════════

interface AnimatedCounterProps {
  value: number;
  duration?: number;
  formatValue?: (value: number) => string;
  className?: string;
}

export function AnimatedCounter({
  value,
  duration = 1000,
  formatValue = (v) => v.toLocaleString(),
  className,
}: AnimatedCounterProps) {
  const [displayValue, setDisplayValue] = useState(0);
  const previousValue = useRef(0);
  const animationRef = useRef<number | null>(null);

  useEffect(() => {
    const startValue = previousValue.current;
    const endValue = value;
    const startTime = performance.now();

    const animateFrame = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Ease out cubic
      const easeOut = 1 - Math.pow(1 - progress, 3);
      const currentValue = startValue + (endValue - startValue) * easeOut;
      
      setDisplayValue(currentValue);
      
      if (progress < 1) {
        animationRef.current = requestAnimationFrame(animateFrame);
      } else {
        previousValue.current = endValue;
      }
    };

    animationRef.current = requestAnimationFrame(animateFrame);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [value, duration]);

  return (
    <span className={cn('tabular-nums', className)}>
      {formatValue(Math.round(displayValue))}
    </span>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// SKELETON - Loading placeholder
// ═══════════════════════════════════════════════════════════════════════════

interface SkeletonProps {
  className?: string;
  variant?: 'text' | 'circular' | 'rectangular' | 'rounded';
  width?: string | number;
  height?: string | number;
  animate?: boolean;
}

export function Skeleton({
  className,
  variant = 'text',
  width,
  height,
  animate = true,
}: SkeletonProps) {
  const baseClasses = 'bg-slate-200 dark:bg-slate-700';
  const animateClasses = animate ? 'animate-pulse' : '';
  
  const variantClasses = {
    text: 'rounded h-4',
    circular: 'rounded-full',
    rectangular: '',
    rounded: 'rounded-xl',
  };

  return (
    <div
      className={cn(
        baseClasses,
        animateClasses,
        variantClasses[variant],
        className
      )}
      style={{
        width: width ?? (variant === 'circular' ? height : '100%'),
        height: height ?? (variant === 'text' ? '1rem' : undefined),
      }}
    />
  );
}

// Skeleton card preset
export function SkeletonCard({ className }: { className?: string }) {
  return (
    <div className={cn('rounded-2xl border border-slate-200 bg-white p-5 space-y-4', className)}>
      <div className="flex items-center gap-3">
        <Skeleton variant="circular" width={48} height={48} />
        <div className="flex-1 space-y-2">
          <Skeleton width="60%" height={16} />
          <Skeleton width="40%" height={12} />
        </div>
      </div>
      <div className="space-y-2">
        <Skeleton height={12} />
        <Skeleton width="80%" height={12} />
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// EMPTY STATE - Illustrated empty state
// ═══════════════════════════════════════════════════════════════════════════

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className={cn('flex flex-col items-center justify-center py-12 px-4 text-center', className)}
    >
      {icon && (
        <div className="w-20 h-20 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-4 text-slate-400">
          {icon}
        </div>
      )}
      <h3 className="text-lg font-semibold text-slate-800 dark:text-white mb-2">
        {title}
      </h3>
      {description && (
        <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mb-4">
          {description}
        </p>
      )}
      {action}
    </motion.div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// SECTION CARD - Container with header
// ═══════════════════════════════════════════════════════════════════════════

interface SectionCardProps {
  title: string;
  description?: string;
  icon?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  collapsible?: boolean;
  defaultCollapsed?: boolean;
  noPadding?: boolean;
}

export function SectionCard({
  title,
  description,
  icon,
  actions,
  children,
  className,
  collapsible = false,
  defaultCollapsed = false,
  noPadding = false,
}: SectionCardProps) {
  const [isCollapsed, setIsCollapsed] = useState(defaultCollapsed);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
      className={cn(
        'relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white',
        shadows.card,
        className
      )}
    >
      {/* Subtle gradient overlay */}
      <div className="absolute inset-0 pointer-events-none opacity-50 bg-gradient-to-br from-white/40 via-transparent to-slate-50/20" />
      
      <div className={cn('relative', noPadding ? '' : 'p-5 md:p-6')}>
        {/* Header */}
        <div
          className={cn(
            'flex items-start justify-between gap-3 mb-4',
            collapsible && 'cursor-pointer'
          )}
          onClick={collapsible ? () => setIsCollapsed(!isCollapsed) : undefined}
        >
          <div className="flex items-start gap-3">
            {icon && (
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-slate-50 to-slate-100 border border-slate-200/60 flex items-center justify-center text-slate-600 flex-shrink-0">
                {icon}
              </div>
            )}
            <div className="space-y-0.5">
              <h3 className={typography.title}>{title}</h3>
              {description && (
                <p className="text-sm text-slate-500">{description}</p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            {actions}
            {collapsible && (
              <motion.div
                animate={{ rotate: isCollapsed ? -90 : 0 }}
                transition={{ duration: 0.2 }}
                className="text-slate-400"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </motion.div>
            )}
          </div>
        </div>
        
        {/* Content */}
        <AnimatePresence initial={false}>
          {!isCollapsed && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
            >
              {children}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// METRIC TILE - Enhanced metric display card
// ═══════════════════════════════════════════════════════════════════════════

interface MetricTileProps {
  label: string;
  value: ReactNode;
  hint?: string;
  icon?: ReactNode;
  tone?: Tone;
  trend?: { value: string; direction?: 'up' | 'down'; note?: string };
  className?: string;
  animate?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function MetricTile({
  label,
  value,
  hint,
  icon,
  tone = 'neutral',
  trend,
  className,
  animate = true,
  size = 'md',
}: MetricTileProps) {
  const toneStyles = toneMap[tone];
  
  const sizeClasses = {
    sm: 'p-4',
    md: 'p-5 md:p-6',
    lg: 'p-6 md:p-8',
  };

  const valueSizes = {
    sm: 'text-xl',
    md: 'text-2xl',
    lg: 'text-3xl',
  };

  return (
    <motion.div
      initial={animate ? { opacity: 0, y: 16 } : false}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2, transition: { duration: 0.2 } }}
      transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
      className={cn(
        'relative overflow-hidden rounded-2xl border bg-white/95 backdrop-blur-sm',
        `ring-1 ${toneStyles.ring} border-white/80`,
        shadows.card,
        'hover:shadow-lg transition-shadow duration-300',
        className
      )}
    >
      {/* Background gradient */}
      <div className={cn('absolute inset-0 opacity-60 bg-gradient-to-br', toneStyles.bg)} />
      
      <div className={cn('relative', sizeClasses[size], 'space-y-3')}>
        {/* Header row */}
        <div className="flex items-start justify-between">
          <div className="space-y-1.5 flex-1">
            <p className={typography.label}>{label}</p>
            <div className={cn(valueSizes[size], 'font-bold tabular-nums', toneStyles.text)}>
              {value}
            </div>
          </div>
          {icon && (
            <div className="h-11 w-11 rounded-xl bg-white/90 shadow-sm border border-slate-100 flex items-center justify-center text-slate-600">
              {icon}
            </div>
          )}
        </div>
        
        {/* Footer row */}
        {(trend || hint) && (
          <div className="flex items-center gap-3 pt-1">
            {trend && (
              <span
                className={cn(
                  'inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold',
                  trend.direction === 'down'
                    ? 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-100'
                    : 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-100'
                )}
              >
                <span className="text-[10px]">{trend.direction === 'down' ? '▼' : '▲'}</span>
                {trend.value}
              </span>
            )}
            {hint && <span className="text-xs text-slate-500">{hint}</span>}
          </div>
        )}
      </div>
    </motion.div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// STATUS PILL - Inline status indicator
// ═══════════════════════════════════════════════════════════════════════════

interface StatusPillProps {
  tone?: Tone;
  children: ReactNode;
  pulse?: boolean;
  size?: 'sm' | 'md';
  className?: string;
}

export function StatusPill({ 
  tone = 'neutral', 
  children, 
  pulse = false,
  size = 'md',
  className,
}: StatusPillProps) {
  const toneStyles = toneMap[tone];
  
  const sizeClasses = {
    sm: 'px-2 py-0.5 text-[10px]',
    md: 'px-2.5 py-1 text-xs',
  };

  return (
    <span className={cn(
      'inline-flex items-center gap-1 rounded-full font-semibold',
      sizeClasses[size],
      toneStyles.pill,
      pulse && tone === 'warning' && 'animate-pulse',
      className
    )}>
      {children}
    </span>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// TIMELINE ITEM - Activity timeline entry
// ═══════════════════════════════════════════════════════════════════════════

interface TimelineItemProps {
  icon: ReactNode;
  title: string;
  timestamp: string;
  meta?: string;
  tone?: Tone;
  children?: ReactNode;
  isLast?: boolean;
}

export function TimelineItem({
  icon,
  title,
  timestamp,
  meta,
  tone = 'neutral',
  children,
  isLast = false,
}: TimelineItemProps) {
  const toneStyles = toneMap[tone];
  
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
      className="relative pr-8"
    >
      {/* Timeline line */}
      {!isLast && (
        <div className="absolute top-10 right-[13px] bottom-0 w-px bg-gradient-to-b from-slate-200 to-transparent" />
      )}
      
      {/* Icon dot */}
      <div className="absolute right-0 top-1">
        <div className={cn(
          'h-7 w-7 rounded-full flex items-center justify-center ring-4 ring-white',
          toneStyles.bgSolid,
          toneStyles.icon
        )}>
          {icon}
        </div>
      </div>
      
      {/* Content */}
      <div className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm hover:shadow-md transition-shadow">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
          <div className="space-y-0.5">
            <p className="font-semibold text-slate-900">{title}</p>
            {meta && <p className="text-sm text-slate-500">{meta}</p>}
          </div>
          <span className="text-xs text-slate-400 font-medium">{timestamp}</span>
        </div>
        {children && (
          <div className="mt-3 pt-3 border-t border-slate-100 text-sm text-slate-700 space-y-2">
            {children}
          </div>
        )}
      </div>
    </motion.div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// STAT BADGE - Compact stat display
// ═══════════════════════════════════════════════════════════════════════════

interface StatBadgeProps {
  label: string;
  value: ReactNode;
  className?: string;
}

export function StatBadge({ label, value, className }: StatBadgeProps) {
  return (
    <div className={cn(
      'flex items-center justify-between rounded-xl border border-slate-200/80 bg-gradient-to-br from-white to-slate-50/50 px-3 py-2.5 text-sm',
      className
    )}>
      <span className="text-slate-500">{label}</span>
      <span className="font-semibold text-slate-900 tabular-nums">{value}</span>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// FILTER CHIP - Selectable filter button
// ═══════════════════════════════════════════════════════════════════════════

interface FilterChipProps {
  active?: boolean;
  children: ReactNode;
  onClick?: () => void;
  count?: number;
  className?: string;
}

export function FilterChip({
  active,
  children,
  onClick,
  count,
  className,
}: FilterChipProps) {
  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-all duration-200',
        active
          ? 'border-violet-300 bg-violet-50 text-violet-700 shadow-sm ring-1 ring-violet-200/50'
          : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900',
        className
      )}
      type="button"
    >
      {children}
      {count !== undefined && (
        <span className={cn(
          'inline-flex items-center justify-center min-w-[20px] h-5 rounded-full text-xs font-semibold',
          active ? 'bg-violet-200 text-violet-800' : 'bg-slate-100 text-slate-600'
        )}>
          {count}
        </span>
      )}
    </motion.button>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// PROGRESS BAR - Horizontal progress indicator
// ═══════════════════════════════════════════════════════════════════════════

interface ProgressBarProps {
  value: number;
  max?: number;
  size?: 'sm' | 'md' | 'lg';
  animate?: boolean;
  className?: string;
}

export function ProgressBar({
  value,
  max = 100,
  size = 'md',
  animate = true,
  className,
}: ProgressBarProps) {
  const percentage = Math.min((value / max) * 100, 115);
  
  const sizeClasses = {
    sm: 'h-1.5',
    md: 'h-2.5',
    lg: 'h-4',
  };

  const getColor = () => {
    if (percentage >= 100) return 'from-emerald-400 to-emerald-600';
    if (percentage >= 80) return 'from-amber-400 to-amber-500';
    return 'from-rose-400 to-rose-500';
  };

  return (
    <div className={cn('relative', className)}>
      <div className={cn(
        'w-full bg-slate-100 rounded-full overflow-visible',
        sizeClasses[size]
      )}>
        <motion.div
          initial={animate ? { width: 0 } : false}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.8, ease: [0.4, 0, 0.2, 1] }}
          className={cn(
            'h-full rounded-full bg-gradient-to-r transition-colors',
            getColor()
          )}
        />
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// BADGE - Simple count/status badge
// ═══════════════════════════════════════════════════════════════════════════

interface BadgeProps {
  children: ReactNode;
  tone?: Tone;
  size?: 'sm' | 'md';
  className?: string;
}

export function Badge({ 
  children, 
  tone = 'neutral',
  size = 'md',
  className 
}: BadgeProps) {
  const toneStyles = toneMap[tone];
  
  const sizeClasses = {
    sm: 'h-4 min-w-[16px] text-[10px]',
    md: 'h-5 min-w-[20px] text-xs',
  };

  return (
    <span className={cn(
      'inline-flex items-center justify-center rounded-full font-semibold px-1.5',
      sizeClasses[size],
      toneStyles.pill,
      className
    )}>
      {children}
    </span>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// DATA TABLE - Styled table wrapper
// ═══════════════════════════════════════════════════════════════════════════

interface DataTableProps {
  children: ReactNode;
  className?: string;
}

export function DataTable({ children, className }: DataTableProps) {
  return (
    <div className={cn('overflow-x-auto -mx-4 md:mx-0', className)}>
      <table className="w-full text-right">
        {children}
      </table>
    </div>
  );
}

interface DataTableHeaderProps {
  children: ReactNode;
  className?: string;
}

export function DataTableHeader({ children, className }: DataTableHeaderProps) {
  return (
    <thead className={cn(
      'bg-gradient-to-r from-slate-50 to-slate-50/50 border-b border-slate-200',
      className
    )}>
      {children}
    </thead>
  );
}

interface DataTableRowProps {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  highlighted?: boolean;
}

export function DataTableRow({ 
  children, 
  className, 
  onClick,
  highlighted 
}: DataTableRowProps) {
  return (
    <tr
      onClick={onClick}
      className={cn(
        'transition-colors border-b border-slate-100 last:border-0',
        onClick && 'cursor-pointer',
        highlighted 
          ? 'bg-amber-50/50 hover:bg-amber-50' 
          : 'hover:bg-slate-50/80',
        className
      )}
    >
      {children}
    </tr>
  );
}

interface DataTableCellProps {
  children: ReactNode;
  className?: string;
  header?: boolean;
}

export function DataTableCell({ 
  children, 
  className, 
  header 
}: DataTableCellProps) {
  const Component = header ? 'th' : 'td';
  
  return (
    <Component className={cn(
      'px-4 py-3 text-sm',
      header 
        ? 'font-semibold text-slate-700' 
        : 'text-slate-600',
      className
    )}>
      {children}
    </Component>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// ALERT BANNER - Prominent notification banner
// ═══════════════════════════════════════════════════════════════════════════

interface AlertBannerProps {
  tone?: Tone;
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  onDismiss?: () => void;
  className?: string;
}

export function AlertBanner({
  tone = 'warning',
  icon,
  title,
  description,
  action,
  onDismiss,
  className,
}: AlertBannerProps) {
  const toneStyles = toneMap[tone];

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      className={cn(
        'relative overflow-hidden rounded-xl border p-4',
        toneStyles.border,
        toneStyles.bgSolid,
        className
      )}
    >
      <div className="flex items-start gap-3">
        {icon && (
          <div className={cn('flex-shrink-0 mt-0.5', toneStyles.icon)}>
            {icon}
          </div>
        )}
        <div className="flex-1 min-w-0">
          <h4 className={cn('font-semibold', toneStyles.text)}>{title}</h4>
          {description && (
            <p className="text-sm text-slate-600 mt-1">{description}</p>
          )}
          {action && <div className="mt-3">{action}</div>}
        </div>
        {onDismiss && (
          <button
            onClick={onDismiss}
            className="flex-shrink-0 p-1 rounded-lg hover:bg-white/50 transition-colors text-slate-400 hover:text-slate-600"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>
    </motion.div>
  );
}
