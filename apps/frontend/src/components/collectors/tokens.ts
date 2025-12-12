// ═══════════════════════════════════════════════════════════════════════════
// COLLECTORS PANEL DESIGN TOKENS
// A comprehensive design system for the Collectors Control Panel
// ═══════════════════════════════════════════════════════════════════════════

// ─────────────────────────────────────────────────────────────────────────────
// COLOR PALETTE
// ─────────────────────────────────────────────────────────────────────────────

export const brandPalette = {
  // Primary accent - Vibrant violet for hero elements and CTAs
  accent: '#7C3AED',
  accentLight: '#A78BFA',
  accentDark: '#5B21B6',
  accentMuted: '#DDD6FE',
  accentGlow: 'rgba(124, 58, 237, 0.18)',
  
  // Secondary accent - Cyan for charts, trends, secondary actions
  secondary: '#22D3EE',
  secondaryLight: '#67E8F9',
  secondaryDark: '#0891B2',
  secondaryMuted: '#CFFAFE',
  
  // Semantic colors
  success: '#10B981',
  successLight: '#34D399',
  successDark: '#059669',
  successMuted: '#D1FAE5',
  
  warning: '#F59E0B',
  warningLight: '#FBBF24',
  warningDark: '#D97706',
  warningMuted: '#FEF3C7',
  
  danger: '#EF4444',
  dangerLight: '#F87171',
  dangerDark: '#DC2626',
  dangerMuted: '#FEE2E2',
  
  info: '#0EA5E9',
  infoLight: '#38BDF8',
  infoDark: '#0284C7',
  infoMuted: '#E0F2FE',
  
  // Surface colors - Light mode (desktop)
  surface: '#FFFFFF',
  surfaceMuted: '#F8FAFC',
  surfaceElevated: '#FFFFFF',
  surfaceOverlay: 'rgba(255, 255, 255, 0.95)',
  
  // Surface colors - Dark mode (mobile)
  surfaceDark: '#0F172A',
  surfaceDarkMuted: '#1E293B',
  surfaceDarkElevated: '#334155',
  surfaceDarkOverlay: 'rgba(15, 23, 42, 0.95)',
  
  // Stroke colors
  stroke: '#E2E8F0',
  strokeMuted: '#F1F5F9',
  strokeStrong: '#CBD5E1',
  strokeDark: '#334155',
  strokeDarkMuted: '#475569',
  
  // Text colors
  textStrong: '#0F172A',
  textDefault: '#1E293B',
  textMuted: '#64748B',
  textSubtle: '#94A3B8',
  textInverse: '#FFFFFF',
  
  // Text colors - Dark mode
  textDarkStrong: '#F8FAFC',
  textDarkDefault: '#E2E8F0',
  textDarkMuted: '#94A3B8',
  textDarkSubtle: '#64748B',
};

// ─────────────────────────────────────────────────────────────────────────────
// SPACING SCALE (4px base)
// ─────────────────────────────────────────────────────────────────────────────

export const spacing = {
  px: '1px',
  0: '0',
  0.5: '2px',
  1: '4px',
  1.5: '6px',
  2: '8px',
  2.5: '10px',
  3: '12px',
  3.5: '14px',
  4: '16px',
  5: '20px',
  6: '24px',
  7: '28px',
  8: '32px',
  9: '36px',
  10: '40px',
  11: '44px',
  12: '48px',
  14: '56px',
  16: '64px',
  20: '80px',
  24: '96px',
  28: '112px',
  32: '128px',
};

// ─────────────────────────────────────────────────────────────────────────────
// BORDER RADIUS SCALE
// ─────────────────────────────────────────────────────────────────────────────

export const radii = {
  none: 'rounded-none',
  sm: 'rounded',
  md: 'rounded-lg',
  lg: 'rounded-xl',
  xl: 'rounded-2xl',
  '2xl': 'rounded-3xl',
  full: 'rounded-full',
};

export const radiiValues = {
  none: '0',
  sm: '4px',
  md: '8px',
  lg: '12px',
  xl: '16px',
  '2xl': '24px',
  full: '9999px',
};

// ─────────────────────────────────────────────────────────────────────────────
// SHADOW ELEVATION SYSTEM
// ─────────────────────────────────────────────────────────────────────────────

export const shadows = {
  none: 'shadow-none',
  sm: 'shadow-sm',
  soft: 'shadow-[0_4px_12px_-2px_rgba(15,23,42,0.08)]',
  md: 'shadow-[0_8px_24px_-4px_rgba(15,23,42,0.12)]',
  lg: 'shadow-[0_16px_40px_-8px_rgba(15,23,42,0.16)]',
  xl: 'shadow-[0_24px_60px_-12px_rgba(15,23,42,0.20)]',
  
  // Colored shadows for accent elements
  accent: 'shadow-[0_10px_30px_-8px_rgba(124,58,237,0.35)]',
  accentLg: 'shadow-[0_18px_45px_-12px_rgba(124,58,237,0.45)]',
  success: 'shadow-[0_10px_30px_-8px_rgba(16,185,129,0.35)]',
  warning: 'shadow-[0_10px_30px_-8px_rgba(245,158,11,0.35)]',
  danger: 'shadow-[0_10px_30px_-8px_rgba(239,68,68,0.35)]',
  
  // Inner shadows
  inner: 'shadow-inner',
  innerSoft: 'shadow-[inset_0_2px_4px_0_rgba(15,23,42,0.06)]',
  
  // Card shadow (for elevated cards)
  card: 'shadow-[0_1px_3px_rgba(15,23,42,0.04),0_6px_16px_-4px_rgba(15,23,42,0.10)]',
  cardHover: 'shadow-[0_2px_8px_rgba(15,23,42,0.06),0_12px_32px_-8px_rgba(15,23,42,0.16)]',
  
  // Dark mode shadows
  darkSm: 'shadow-[0_4px_12px_-2px_rgba(0,0,0,0.3)]',
  darkMd: 'shadow-[0_8px_24px_-4px_rgba(0,0,0,0.4)]',
  darkLg: 'shadow-[0_16px_40px_-8px_rgba(0,0,0,0.5)]',
};

// Raw shadow values for use in style props
export const shadowValues = {
  none: 'none',
  soft: '0 4px 12px -2px rgba(15,23,42,0.08)',
  md: '0 8px 24px -4px rgba(15,23,42,0.12)',
  lg: '0 16px 40px -8px rgba(15,23,42,0.16)',
  xl: '0 24px 60px -12px rgba(15,23,42,0.20)',
  accent: '0 10px 30px -8px rgba(124,58,237,0.35)',
  card: '0 1px 3px rgba(15,23,42,0.04), 0 6px 16px -4px rgba(15,23,42,0.10)',
};

// ─────────────────────────────────────────────────────────────────────────────
// GLASS MORPHISM UTILITIES
// ─────────────────────────────────────────────────────────────────────────────

export const glass = {
  // Light mode glass effects
  card: 'bg-white/80 backdrop-blur-xl border border-white/60',
  cardStrong: 'bg-white/90 backdrop-blur-2xl border border-white/80',
  panel: 'bg-slate-50/90 backdrop-blur-md border border-white/50',
  overlay: 'bg-white/70 backdrop-blur-xl',
  
  // Dark mode glass effects
  darkCard: 'bg-slate-900/60 backdrop-blur-xl border border-slate-700/50',
  darkCardStrong: 'bg-slate-900/80 backdrop-blur-2xl border border-slate-700/60',
  darkPanel: 'bg-slate-800/70 backdrop-blur-md border border-slate-700/40',
  darkOverlay: 'bg-slate-900/80 backdrop-blur-xl',
  
  // Frosted effects (iOS-style)
  frost: 'bg-white/[0.08] backdrop-blur-[40px] backdrop-saturate-[180%] border border-white/[0.18]',
  frostDark: 'bg-slate-900/[0.08] backdrop-blur-[40px] backdrop-saturate-[180%] border border-white/[0.08]',
};

// Glass styles for inline use
export const glassStyles = {
  frost: {
    background: 'rgba(255, 255, 255, 0.08)',
    backdropFilter: 'blur(40px) saturate(180%)',
    WebkitBackdropFilter: 'blur(40px) saturate(180%)',
    border: '1px solid rgba(255, 255, 255, 0.18)',
  },
  frostDark: {
    background: 'rgba(15, 23, 42, 0.60)',
    backdropFilter: 'blur(40px) saturate(180%)',
    WebkitBackdropFilter: 'blur(40px) saturate(180%)',
    border: '1px solid rgba(255, 255, 255, 0.08)',
  },
  card: {
    background: 'rgba(255, 255, 255, 0.80)',
    backdropFilter: 'blur(24px)',
    WebkitBackdropFilter: 'blur(24px)',
    border: '1px solid rgba(255, 255, 255, 0.60)',
  },
};

// ─────────────────────────────────────────────────────────────────────────────
// GRADIENTS
// ─────────────────────────────────────────────────────────────────────────────

export const gradients = {
  // Primary gradients
  accent: 'bg-gradient-to-br from-[#7C3AED] via-[#6366F1] to-[#22D3EE]',
  accentSubtle: 'bg-gradient-to-br from-[#7C3AED]/10 via-[#6366F1]/5 to-[#22D3EE]/10',
  accentReverse: 'bg-gradient-to-tl from-[#7C3AED] via-[#6366F1] to-[#22D3EE]',
  
  // Status gradients
  success: 'bg-gradient-to-br from-[#10B981] via-[#22C55E] to-[#34D399]',
  successSubtle: 'bg-gradient-to-br from-[#10B981]/10 via-[#22C55E]/5 to-[#34D399]/10',
  
  warning: 'bg-gradient-to-br from-[#F59E0B] via-[#FBBF24] to-[#FCD34D]',
  warningSubtle: 'bg-gradient-to-br from-[#F59E0B]/10 via-[#FBBF24]/5 to-[#FCD34D]/10',
  
  danger: 'bg-gradient-to-br from-[#EF4444] via-[#F87171] to-[#FCA5A5]',
  dangerSubtle: 'bg-gradient-to-br from-[#EF4444]/10 via-[#F87171]/5 to-[#FCA5A5]/10',
  
  info: 'bg-gradient-to-br from-[#0EA5E9] via-[#22D3EE] to-[#7C3AED]',
  infoSubtle: 'bg-gradient-to-br from-[#0EA5E9]/10 via-[#22D3EE]/5 to-[#7C3AED]/10',
  
  // Surface gradients
  surfaceLight: 'bg-gradient-to-br from-slate-50 via-white to-slate-50',
  surfaceDark: 'bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900',
  
  // Shimmer effect for loading
  shimmer: 'bg-gradient-to-r from-transparent via-white/20 to-transparent',
};

// ─────────────────────────────────────────────────────────────────────────────
// TYPOGRAPHY
// ─────────────────────────────────────────────────────────────────────────────

export const typography = {
  // Labels
  label: 'text-[11px] font-semibold uppercase tracking-wider text-slate-500',
  labelLg: 'text-xs font-semibold uppercase tracking-wide text-slate-500',
  
  // Headings
  h1: 'text-3xl font-bold text-slate-900 tracking-tight',
  h2: 'text-2xl font-bold text-slate-900 tracking-tight',
  h3: 'text-xl font-semibold text-slate-900',
  h4: 'text-lg font-semibold text-slate-900',
  title: 'text-lg font-semibold text-slate-900',
  subtitle: 'text-base font-medium text-slate-700',
  
  // Body text
  body: 'text-sm text-slate-700',
  bodyMuted: 'text-sm text-slate-500',
  small: 'text-xs text-slate-600',
  smallMuted: 'text-xs text-slate-400',
  
  // Numbers and metrics
  number: 'text-2xl font-bold text-slate-900 tabular-nums',
  numberLg: 'text-3xl font-bold text-slate-900 tabular-nums',
  numberXl: 'text-4xl font-bold text-slate-900 tabular-nums',
  metric: 'text-xl font-bold text-slate-900 tabular-nums',
  
  // Code and mono
  mono: 'font-mono text-sm',
  
  // Dark mode variants
  darkLabel: 'text-[11px] font-semibold uppercase tracking-wider text-slate-400',
  darkTitle: 'text-lg font-semibold text-white',
  darkBody: 'text-sm text-slate-300',
  darkMuted: 'text-sm text-slate-400',
  darkNumber: 'text-2xl font-bold text-white tabular-nums',
};

// ─────────────────────────────────────────────────────────────────────────────
// ANIMATION TIMING CURVES
// ─────────────────────────────────────────────────────────────────────────────

export const animation = {
  // Duration presets
  duration: {
    instant: 0,
    fast: 150,
    normal: 200,
    slow: 300,
    slower: 500,
    slowest: 700,
  },
  
  // Easing curves
  easing: {
    // Standard easings
    linear: 'linear',
    ease: 'ease',
    easeIn: 'ease-in',
    easeOut: 'ease-out',
    easeInOut: 'ease-in-out',
    
    // Custom curves for UI
    smooth: 'cubic-bezier(0.4, 0, 0.2, 1)',     // Material standard
    decelerate: 'cubic-bezier(0, 0, 0.2, 1)',   // Material decelerate
    accelerate: 'cubic-bezier(0.4, 0, 1, 1)',   // Material accelerate
    sharp: 'cubic-bezier(0.4, 0, 0.6, 1)',      // Material sharp
    
    // Spring-like curves
    bounce: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
    elastic: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
    
    // iOS-style curves
    ios: 'cubic-bezier(0.25, 0.1, 0.25, 1)',
    iosDecelerate: 'cubic-bezier(0, 0, 0.58, 1)',
  },
  
  // Framer Motion variants
  variants: {
    // Fade variants
    fadeIn: {
      hidden: { opacity: 0 },
      visible: { opacity: 1, transition: { duration: 0.2 } },
    },
    
    // Slide variants
    slideUp: {
      hidden: { opacity: 0, y: 20 },
      visible: { opacity: 1, y: 0, transition: { duration: 0.3, ease: [0.4, 0, 0.2, 1] } },
    },
    slideDown: {
      hidden: { opacity: 0, y: -20 },
      visible: { opacity: 1, y: 0, transition: { duration: 0.3, ease: [0.4, 0, 0.2, 1] } },
    },
    slideRight: {
      hidden: { opacity: 0, x: -20 },
      visible: { opacity: 1, x: 0, transition: { duration: 0.3, ease: [0.4, 0, 0.2, 1] } },
    },
    slideLeft: {
      hidden: { opacity: 0, x: 20 },
      visible: { opacity: 1, x: 0, transition: { duration: 0.3, ease: [0.4, 0, 0.2, 1] } },
    },
    
    // Scale variants
    scaleIn: {
      hidden: { opacity: 0, scale: 0.95 },
      visible: { opacity: 1, scale: 1, transition: { duration: 0.2, ease: [0.4, 0, 0.2, 1] } },
    },
    scaleUp: {
      hidden: { opacity: 0, scale: 0.8 },
      visible: { opacity: 1, scale: 1, transition: { duration: 0.3, ease: [0.34, 1.56, 0.64, 1] } },
    },
    
    // Stagger container
    staggerContainer: {
      hidden: { opacity: 0 },
      visible: {
        opacity: 1,
        transition: {
          staggerChildren: 0.08,
          delayChildren: 0.1,
        },
      },
    },
    
    // Stagger item
    staggerItem: {
      hidden: { opacity: 0, y: 16 },
      visible: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.3, ease: [0.4, 0, 0.2, 1] },
      },
    },
  },
  
  // Spring configurations for Framer Motion
  spring: {
    gentle: { type: 'spring', stiffness: 120, damping: 14 },
    wobbly: { type: 'spring', stiffness: 180, damping: 12 },
    stiff: { type: 'spring', stiffness: 400, damping: 30 },
    slow: { type: 'spring', stiffness: 80, damping: 20 },
    tab: { type: 'spring', stiffness: 500, damping: 30 },
  },
};

// ─────────────────────────────────────────────────────────────────────────────
// LAYOUT UTILITIES
// ─────────────────────────────────────────────────────────────────────────────

export const layout = {
  // Padding presets
  cardPadding: 'p-5 md:p-6',
  sectionPadding: 'p-6 md:p-8',
  pagePadding: 'p-4 md:p-6 lg:p-8',
  
  // Gap presets
  gap: {
    xs: 'gap-2',
    sm: 'gap-3',
    md: 'gap-4',
    lg: 'gap-6',
    xl: 'gap-8',
  },
  
  // Grid layouts
  gridCols2: 'grid grid-cols-1 sm:grid-cols-2',
  gridCols3: 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
  gridCols4: 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
  
  // Max widths
  maxWidth: {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
    '2xl': 'max-w-2xl',
    '4xl': 'max-w-4xl',
    '6xl': 'max-w-6xl',
    '7xl': 'max-w-7xl',
    full: 'max-w-full',
  },
};

// ─────────────────────────────────────────────────────────────────────────────
// Z-INDEX SCALE
// ─────────────────────────────────────────────────────────────────────────────

export const zIndex = {
  behind: -1,
  base: 0,
  raised: 10,
  dropdown: 20,
  sticky: 30,
  overlay: 40,
  modal: 50,
  popover: 60,
  toast: 70,
  tooltip: 80,
  max: 9999,
};

// ─────────────────────────────────────────────────────────────────────────────
// TONE MAPPINGS FOR COMPONENTS
// ─────────────────────────────────────────────────────────────────────────────

export type Tone = 'accent' | 'success' | 'warning' | 'danger' | 'info' | 'neutral';

export const toneMap: Record<Tone, {
  bg: string;
  bgSolid: string;
  text: string;
  textDark: string;
  ring: string;
  border: string;
  icon: string;
  pill: string;
  pillDark: string;
  gradient: string;
}> = {
  accent: {
    bg: 'from-[#7C3AED]/12 via-[#6366F1]/8 to-[#22D3EE]/10',
    bgSolid: 'bg-violet-50',
    text: 'text-violet-700',
    textDark: 'text-violet-400',
    ring: 'ring-violet-200/70',
    border: 'border-violet-200',
    icon: 'text-violet-600',
    pill: 'text-violet-700 bg-violet-50 ring-1 ring-inset ring-violet-200/60',
    pillDark: 'text-violet-300 bg-violet-500/20 ring-1 ring-inset ring-violet-500/30',
    gradient: 'bg-gradient-to-br from-[#7C3AED] via-[#6366F1] to-[#22D3EE]',
  },
  success: {
    bg: 'from-emerald-500/12 via-emerald-400/8 to-teal-400/10',
    bgSolid: 'bg-emerald-50',
    text: 'text-emerald-700',
    textDark: 'text-emerald-400',
    ring: 'ring-emerald-200/70',
    border: 'border-emerald-200',
    icon: 'text-emerald-600',
    pill: 'text-emerald-700 bg-emerald-50 ring-1 ring-inset ring-emerald-200/60',
    pillDark: 'text-emerald-300 bg-emerald-500/20 ring-1 ring-inset ring-emerald-500/30',
    gradient: 'bg-gradient-to-br from-emerald-500 via-emerald-400 to-teal-400',
  },
  warning: {
    bg: 'from-amber-500/15 via-amber-400/10 to-yellow-400/10',
    bgSolid: 'bg-amber-50',
    text: 'text-amber-700',
    textDark: 'text-amber-400',
    ring: 'ring-amber-200/70',
    border: 'border-amber-200',
    icon: 'text-amber-600',
    pill: 'text-amber-700 bg-amber-50 ring-1 ring-inset ring-amber-200/60',
    pillDark: 'text-amber-300 bg-amber-500/20 ring-1 ring-inset ring-amber-500/30',
    gradient: 'bg-gradient-to-br from-amber-500 via-amber-400 to-yellow-400',
  },
  danger: {
    bg: 'from-rose-500/15 via-rose-400/10 to-red-400/10',
    bgSolid: 'bg-rose-50',
    text: 'text-rose-700',
    textDark: 'text-rose-400',
    ring: 'ring-rose-200/70',
    border: 'border-rose-200',
    icon: 'text-rose-600',
    pill: 'text-rose-700 bg-rose-50 ring-1 ring-inset ring-rose-200/60',
    pillDark: 'text-rose-300 bg-rose-500/20 ring-1 ring-inset ring-rose-500/30',
    gradient: 'bg-gradient-to-br from-rose-500 via-rose-400 to-red-400',
  },
  info: {
    bg: 'from-sky-500/15 via-cyan-400/10 to-blue-400/10',
    bgSolid: 'bg-sky-50',
    text: 'text-sky-700',
    textDark: 'text-sky-400',
    ring: 'ring-sky-200/70',
    border: 'border-sky-200',
    icon: 'text-sky-600',
    pill: 'text-sky-700 bg-sky-50 ring-1 ring-inset ring-sky-200/60',
    pillDark: 'text-sky-300 bg-sky-500/20 ring-1 ring-inset ring-sky-500/30',
    gradient: 'bg-gradient-to-br from-sky-500 via-cyan-400 to-blue-400',
  },
  neutral: {
    bg: 'from-slate-100 via-slate-50 to-white',
    bgSolid: 'bg-slate-50',
    text: 'text-slate-700',
    textDark: 'text-slate-300',
    ring: 'ring-slate-200/70',
    border: 'border-slate-200',
    icon: 'text-slate-500',
    pill: 'text-slate-700 bg-slate-100 ring-1 ring-inset ring-slate-200/60',
    pillDark: 'text-slate-300 bg-slate-500/20 ring-1 ring-inset ring-slate-500/30',
    gradient: 'bg-gradient-to-br from-slate-200 via-slate-100 to-white',
  },
};

// ─────────────────────────────────────────────────────────────────────────────
// BREAKPOINTS (for reference, actual values from Tailwind)
// ─────────────────────────────────────────────────────────────────────────────

export const breakpoints = {
  sm: '640px',
  md: '768px',
  lg: '1024px',
  xl: '1280px',
  '2xl': '1536px',
};
