'use client';

import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from 'recharts';
import { monthNameAr } from './ownerMonthNames';
import { statCardClass } from './ownerPremiumTheme';

export type NetTrendPoint = { month: number; year: number; netAmount: number };

interface OwnerNetTrendChartProps {
  points: NetTrendPoint[];
  isLoading?: boolean;
}

function trendLabelAndTone(points: NetTrendPoint[]): { text: string; negative: boolean } {
  if (points.length < 2) return { text: '—', negative: false };
  const data = points.map((p) => p.netAmount);
  const a = data[data.length - 2];
  const b = data[data.length - 1];
  if (a === 0 && b === 0) return { text: '0% عن الشهر السابق', negative: false };
  if (a === 0) return { text: '—', negative: false };
  const pct = ((b - a) / a) * 100;
  const negative = pct < 0;
  const sign = pct >= 0 ? '+' : '';
  return { text: `${sign}${pct.toFixed(0)}% عن الشهر السابق`, negative };
}

function chartDomain(data: number[]): { min: number; max: number } {
  if (data.length === 0) return { min: 0, max: 1 };
  let minVal = Math.min(...data);
  let maxVal = Math.max(...data);
  if (maxVal <= minVal) maxVal = minVal + 1;
  if (minVal > 0) minVal = 0;
  if (maxVal < 0) maxVal = 0;
  const span = maxVal - minVal;
  const pad = span * 0.15;
  return { min: minVal - pad, max: maxVal + pad };
}

export default function OwnerNetTrendChart({ points, isLoading }: OwnerNetTrendChartProps) {
  if (isLoading) {
    return (
      <div
        className={`${statCardClass} flex h-[220px] items-center justify-center rounded-3xl`}
        aria-hidden
      >
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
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
  const hasNegative = values.some((v) => v < 0);
  const { text: trendText, negative: trendIsNegative } = trendLabelAndTone(points);
  const showEveryLabel = data.length <= 6;

  return (
    <div className={`${statCardClass} rounded-3xl p-4`}>
      <div className="mb-3 flex items-start justify-between gap-2">
        <h3 className="text-[17px] font-semibold text-slate-900">ملخص الأداء الشهري</h3>
        <span
          className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
            trendIsNegative
              ? 'bg-red-500/10 text-red-600'
              : 'bg-emerald-500/10 text-emerald-600'
          }`}
        >
          {trendText}
        </span>
      </div>
      <div className="h-[180px] w-full" dir="ltr">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={data}
            margin={{ top: 4, right: 4, left: 4, bottom: 4 }}
            accessibilityLayer
          >
            <defs>
              <linearGradient id="ownerNetFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#4F46E5" stopOpacity={0.22} />
                <stop offset="100%" stopColor="#4F46E5" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="#E2E8F0" strokeDasharray="4 4" vertical={false} />
            {hasNegative && (
              <ReferenceLine
                y={0}
                stroke="#94A3B8"
                strokeDasharray="4 4"
                strokeOpacity={0.8}
              />
            )}
            <XAxis
              dataKey="label"
              tick={{ fontSize: 10, fill: '#64748B' }}
              interval={showEveryLabel ? 0 : 1}
              tickLine={false}
              axisLine={false}
            />
            <YAxis domain={[minY, maxY]} hide />
            <Area
              type="monotone"
              dataKey="net"
              stroke="none"
              fill="url(#ownerNetFill)"
              connectNulls
            />
            <Line
              type="monotone"
              dataKey="net"
              stroke="#4F46E5"
              strokeWidth={2.5}
              dot={{ r: 4, fill: '#4F46E5', stroke: '#fff', strokeWidth: 1.5 }}
              activeDot={{ r: 5 }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
