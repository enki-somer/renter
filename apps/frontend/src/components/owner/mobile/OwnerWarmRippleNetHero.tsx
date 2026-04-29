'use client';

import { useId, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** indigoViolet (WarmRipplePalette) — orbs sit on edges, never a center spotlight */
const indigoViolet = {
  air: '#8CD6F2',
  indigo: '#6030DC',
  berry: '#7C1D61',
  softViolet: '#A78BFA',
} as const;

/** portfolioSeaGlass — Flutter `WarmRipplePalette.portfolioSeaGlass` */
const portfolioSeaGlass = {
  air: '#B8E8F2',
  indigo: '#2A8FAB',
  berry: '#0B2A3D',
  softViolet: '#5EC4D4',
} as const;

/** Flutter `WarmRipplePalette.nightSlate` — financial report hero */
const nightSlate = {
  air: '#818CF8',
  indigo: '#4F46E5',
  berry: '#1E1B4B',
  softViolet: '#6366F1',
} as const;

const palettes = { indigoViolet, portfolioSeaGlass, nightSlate } as const;

export type OwnerWarmRipplePalette = keyof typeof palettes;

type OwnerWarmRippleNetHeroProps = {
  className?: string;
  children: ReactNode;
  /** @default 'indigoViolet' */
  palette?: OwnerWarmRipplePalette;
};

/**
 * Next.js–friendly “warm ripple” / aurora mesh: stacked gradient base + 4 large
 * off-center blurred color fields with slow transform drift (no conic, no center radial dot).
 */
export function OwnerWarmRippleNetHero({ className, children, palette = 'indigoViolet' }: OwnerWarmRippleNetHeroProps) {
  const C = palettes[palette];
  const isSea = palette === 'portfolioSeaGlass';
  const isNight = palette === 'nightSlate';
  const uid = useId();
  const grainFilterId = `owner-hero-grain-${uid.replace(/:/g, '')}`;

  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-3xl text-white',
        isSea
          ? '[box-shadow:0_10px_26px_rgba(11,42,61,0.22),inset_0_0_0_1.5px_rgba(125,211,252,0.55)]'
          : isNight
            ? '[box-shadow:inset_0_0_0_1px_rgba(255,255,255,0.06),0_8px_32px_rgba(30,27,75,0.42)]'
            : 'shadow-lg shadow-indigo-500/20 [box-shadow:inset_0_0_0_1px_rgba(255,255,255,0.08),0_8px_32px_rgba(79,70,229,0.2)]',
        className
      )}
    >
      {/* Stable base wash — full-bleed, no moving focal point in the middle */}
      <div
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background: isSea
            ? `linear-gradient(128deg, ${C.berry} 0%, ${C.indigo} 45%, #134a5c 100%)`
            : isNight
              ? `linear-gradient(128deg, ${C.berry} 0%, ${C.indigo} 45%, #312e81 100%)`
              : `linear-gradient(128deg, ${C.berry} 0%, ${C.indigo} 45%, #4c1d95 100%)`,
        }}
      />
      <div
        className="pointer-events-none absolute inset-0 z-0 opacity-95 mix-blend-soft-light"
        style={{
          background: `linear-gradient(200deg, ${C.air} 0%, transparent 42%, ${C.berry} 100%)`,
        }}
      />

      {/* Mesh / aurora blobs: corners & edges, heavy blur; drift animations in globals.css */}
      <div
        className="owner-aurora-blob owner-aurora-blob-1 pointer-events-none absolute z-0 h-[100%] min-h-[200px] w-[100%] min-w-[200px]"
        style={{
          left: '-38%',
          top: '-32%',
          background: `radial-gradient(ellipse 90% 75% at 25% 35%, ${C.air} 0%, transparent 70%)`,
          filter: 'blur(56px)',
          opacity: 0.75,
        }}
      />
      <div
        className="owner-aurora-blob owner-aurora-blob-2 pointer-events-none absolute z-0 h-[95%] min-h-[200px] w-[95%] min-w-[200px]"
        style={{
          right: '-40%',
          top: '-8%',
          background: `radial-gradient(ellipse 80% 75% at 75% 25%, ${C.indigo} 0%, transparent 65%)`,
          filter: 'blur(52px)',
          opacity: 0.7,
        }}
      />
      <div
        className="owner-aurora-blob owner-aurora-blob-3 pointer-events-none absolute z-0 h-[105%] w-[100%] min-w-[200px]"
        style={{
          left: '-15%',
          bottom: '-45%',
          background: `radial-gradient(ellipse 85% 80% at 30% 90%, ${C.berry} 0%, ${C.indigo} 40%, transparent 68%)`,
          filter: 'blur(60px)',
          opacity: 0.65,
        }}
      />
      <div
        className="owner-aurora-blob owner-aurora-blob-4 pointer-events-none absolute z-0 h-[85%] w-[80%] min-w-[180px]"
        style={{
          right: '-18%',
          bottom: '-20%',
          background: `radial-gradient(ellipse 75% 70% at 80% 75%, ${C.softViolet} 0%, transparent 64%)`,
          filter: 'blur(48px)',
          opacity: 0.5,
        }}
      />

      {/* Subtle film grain (uniform; avoids plastic gradient look) */}
      <svg
        className="pointer-events-none absolute inset-0 z-[1] h-full w-full opacity-[0.1] mix-blend-overlay"
        aria-hidden
      >
        <defs>
          <filter id={grainFilterId} x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="3" stitchTiles="stitch" result="n" />
            <feColorMatrix in="n" type="saturate" values="0" result="g" />
            <feComponentTransfer in="g" result="o">
              <feFuncA type="linear" slope="0.45" />
            </feComponentTransfer>
          </filter>
        </defs>
        <rect width="100%" height="100%" filter={`url(#${grainFilterId})`} />
      </svg>

      {/* Very gentle edge darkening (not a center spot) for contrast */}
      <div
        className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-t from-black/20 via-transparent to-transparent"
        aria-hidden
      />

      <div className="relative z-10 [text-shadow:0_1px_14px_rgba(0,0,0,0.25)]">{children}</div>
    </div>
  );
}
