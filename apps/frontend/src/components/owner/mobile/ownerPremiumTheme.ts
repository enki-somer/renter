/**
 * Light "premium" owner dashboard tokens — aligned with Flutter `_DC` in
 * `premium_overview_tab.dart` (indigo primary, slate surfaces).
 */
export const ownerPremium = {
  bg: 'bg-[#F8FAFC]',
  surface: 'bg-white',
  border: 'border border-slate-200',
  text: 'text-slate-900',
  muted: 'text-slate-500',
  primary: 'text-indigo-600',
  primaryBg: 'bg-indigo-600',
  ringFocus: 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2',
  iconButton:
    'inline-flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-sm',
  chipBase: 'shrink-0 rounded-lg border px-3 py-2 text-sm font-semibold transition-colors min-h-[40px]',
  chipSelected: 'border-indigo-600 bg-indigo-600 text-white',
  chipIdle: 'border-slate-200 bg-white text-slate-900',
  /** Radix `PopoverContent` — overrides global `bg-popover` / `text-popover-foreground` */
  popoverPanel:
    'border-slate-200 !bg-white !text-slate-900 shadow-lg shadow-slate-900/10 [color-scheme:light]',
  popoverFieldLabel: 'text-xs font-medium text-slate-500',
  popoverTitle: 'text-sm font-semibold text-slate-900',
  popoverSelect:
    'w-full min-h-[44px] rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 [color-scheme:light] focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20',
} as const;

export const statCardClass =
  'rounded-2xl border border-slate-200 bg-white p-4 shadow-sm shadow-slate-900/5';

/** Static gradient fallback; use `<OwnerWarmRippleNetHero>` for animated mesh */
export const heroGradientClass =
  'rounded-3xl bg-gradient-to-br from-[#8CD6F2] via-[#6030DC] to-[#7C1D61] text-white shadow-lg shadow-indigo-500/15';

/** Flutter `WarmRipplePalette.portfolioSeaGlass` static fallback (buildings tab hero) */
export const heroGradientSeaGlassClass =
  'rounded-3xl bg-gradient-to-br from-[#B8E8F2] via-[#2A8FAB] to-[#0B2A3D] text-white shadow-lg shadow-cyan-900/20';

/** @deprecated Use `<OwnerWarmRippleNetHero>` — aurora mesh + grain (see `OwnerWarmRippleNetHero.tsx`) */
export const warmRippleNetHeroClass = 'rounded-3xl text-white';
