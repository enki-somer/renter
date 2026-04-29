'use client';

import {
  Area,
  ComposedChart,
  Line,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from 'recharts';
import type { NetTrendPoint } from './OwnerNetTrendChart';
import { monthNameAr } from './ownerMonthNames';

function chartDomain(data: number[]): { min: number; max: number } {
  if (data.length === 0) return { min: 0, max: 1 };
  let minVal = Math.min(...data);
  let maxVal = Math.max(...data);
  if (maxVal <= minVal) maxVal = minVal + 1;
  const span = maxVal - minVal;
  const pad = span * 0.12;
  minVal -= pad;
  maxVal += pad;
  return { min: minVal, max: maxVal };
}

interface OwnerHeroNetTrendProps {
  points: NetTrendPoint[];
  isLoading?: boolean;
}

/** Minimal net trend line for dark hero cards — Flutter `financial_report_screen` `_HeroLineChart`. */
export default function OwnerHeroNetTrend({ points, isLoading }: OwnerHeroNetTrendProps) {
  if (isLoading) {
    return (
      <div className="flex min-h-[88px] flex-1 items-center justify-center py-2" aria-hidden>
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-white/40 border-t-white" />
      </div>
    );
  }

  if (points.length === 0) {
    return null;
  }

  const data = points.map((p) => ({
    label: monthNameAr(p.month),
    net: p.netAmount,
  }));

  const values = points.map((p) => p.netAmount);
  const { min: minY, max: maxY } = chartDomain(values);
  const showEveryLabel = data.length <= 8;

  return (
    <div className="min-h-[88px] w-full flex-1 pt-1" dir="ltr">
      <ResponsiveContainer width="100%" height={112}>
        <ComposedChart data={data} margin={{ top: 4, right: 4, left: 4, bottom: 4 }} accessibilityLayer>
          <defs>
            <linearGradient id="ownerHeroNetFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffffff" stopOpacity={0.22} />
              <stop offset="100%" stopColor="#ffffff" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <XAxis
            dataKey="label"
            tick={{ fontSize: 9, fill: 'rgba(255,255,255,0.72)' }}
            tickLine={false}
            axisLine={false}
            interval={showEveryLabel ? 0 : 1}
          />
          <YAxis domain={[minY, maxY]} hide />
          <Area
            type="monotone"
            dataKey="net"
            stroke="none"
            fill="url(#ownerHeroNetFill)"
            connectNulls
          />
          <Line
            type="monotone"
            dataKey="net"
            stroke="#ffffff"
            strokeWidth={2.5}
            dot={false}
            connectNulls
            isAnimationActive={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
