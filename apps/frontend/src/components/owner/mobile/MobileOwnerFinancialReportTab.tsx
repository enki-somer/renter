'use client';

import { useMemo, type ReactNode } from 'react';
import {
  ArrowDownToLine,
  Building2,
  ChartPie,
  ChevronLeft,
  Download,
  Hourglass,
  TrendingUp,
  Undo2,
  Wallet,
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { useQueries, useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { formatCurrency } from '@/utils/formatters';
import { ownerApi } from '@/lib/api';
import { cn } from '@/lib/utils';
import type { UnitInsuranceWithDetails } from '@/types';
import { OwnerWarmRippleNetHero } from './OwnerWarmRippleNetHero';
import OwnerHeroNetTrend from './OwnerHeroNetTrend';
import { statCardClass } from './ownerPremiumTheme';
import { ARABIC_MONTH_NAMES, monthNameAr } from './ownerMonthNames';
import { yearDepositedInsuranceIqd } from './yearDepositedInsuranceIqd';

const COL_SUCCESS = '#10B981';
const COL_ERROR = '#EF4444';
const COL_ACCENT = '#F59E0B';
const COL_PRIMARY = '#4F46E5';

interface FinancialSummary {
  total_collections_share: number;
  total_expenses_share: number;
  net_amount: number;
  settlements_this_period?: number;
  cancellation_refunds_share?: number;
  cancellation_refunds_rent_services_share?: number;
  cancellation_refunds_insurance_share?: number;
  insurance_collections_share?: number;
}

interface BuildingOption {
  id: string;
  name_ar: string;
}

interface DashboardBuildingRow {
  building: { id: string; name_ar: string };
  share_percentage?: number | string;
}

interface MobileOwnerFinancialReportTabProps {
  month: number;
  year: number;
  selectedBuildingId: string | null;
  onMonthChange: (month: number) => void;
  onBuildingChange: (buildingId: string | null) => void;
  buildings: BuildingOption[];
  insuranceDeposits: UnitInsuranceWithDetails[];
  onNavigateToInsurances: () => void;
}

function getSixMonthEndpoints(year: number, month: number) {
  const end = new Date(year, month - 1, 1);
  const out: { month: number; year: number }[] = [];
  for (let i = 5; i >= 0; i -= 1) {
    const d = new Date(end);
    d.setMonth(d.getMonth() - i);
    out.push({ month: d.getMonth() + 1, year: d.getFullYear() });
  }
  return out;
}

function StatIconBox({
  children,
  colorClass,
}: {
  children: ReactNode;
  colorClass: string;
}) {
  return (
    <div className={cn('flex h-10 w-10 items-center justify-center rounded-lg', colorClass)}>{children}</div>
  );
}

function buildExportText(params: {
  month: number;
  year: number;
  summary: FinancialSummary;
  insuranceYearTotalIqd: number;
}): string {
  const m = monthNameAr(params.month);
  const y = params.year;
  const s = params.summary;
  const lines: string[] = [];
  lines.push(`تقرير المالك — ${m} ${y}`);
  lines.push(`رصيدك الصافي: ${formatCurrency(s.net_amount)}`);
  lines.push(`إيرادات حصتك: ${formatCurrency(s.total_collections_share)}`);
  lines.push(`المصاريف على حصتك: ${formatCurrency(s.total_expenses_share)}`);
  if ((s.cancellation_refunds_share ?? 0) > 0) {
    lines.push(`استرداد فسخ عقد (إجمالي حصتك): ${formatCurrency(s.cancellation_refunds_share ?? 0)}`);
    if ((s.cancellation_refunds_rent_services_share ?? 0) > 0) {
      lines.push(
        `  منها إيجار وخدمات (من حصة التحصيل): ${formatCurrency(s.cancellation_refunds_rent_services_share ?? 0)}`,
      );
    }
    if ((s.cancellation_refunds_insurance_share ?? 0) > 0) {
      lines.push(`  منها تأمين (من حصة التأمين): ${formatCurrency(s.cancellation_refunds_insurance_share ?? 0)}`);
    }
  }
  lines.push(`تسوية السلف: ${formatCurrency(s.settlements_this_period ?? 0)}`);
  lines.push(`حصة التأمين (الشهر ${m}): ${formatCurrency(s.insurance_collections_share ?? 0)}`);
  lines.push(`إجمالي التأمين المودع (${y}): ${formatCurrency(params.insuranceYearTotalIqd)}`);
  return lines.join('\n');
}

async function shareOrCopyReport(text: string) {
  const title = 'تقرير المالك';
  try {
    if (typeof navigator !== 'undefined' && navigator.share) {
      await navigator.share({ title, text });
      return;
    }
  } catch {
    /* user cancelled or share failed */
  }
  try {
    await navigator.clipboard.writeText(text);
    toast.success('تم نسخ التقرير');
  } catch {
    toast.error('تعذر مشاركة أو نسخ التقرير');
  }
}

export default function MobileOwnerFinancialReportTab({
  month,
  year,
  selectedBuildingId,
  onMonthChange,
  onBuildingChange,
  buildings,
  insuranceDeposits,
  onNavigateToInsurances,
}: MobileOwnerFinancialReportTabProps) {
  const {
    data: totalFinancialSummary,
    isLoading: isLoadingTotalSummary,
    isError: isErrorTotal,
    refetch: refetchTotal,
  } = useQuery<FinancialSummary>({
    queryKey: ['owner-total-financial-summary', month, year],
    queryFn: () => ownerApi.getTotalFinancialSummary(month, year),
    staleTime: 0,
    gcTime: 0,
    refetchOnWindowFocus: true,
    refetchOnMount: true,
  });

  const {
    data: buildingFinancialSummary,
    isLoading: isLoadingBuildingSummary,
    isError: isErrorBuilding,
    refetch: refetchBuilding,
  } = useQuery<FinancialSummary>({
    queryKey: ['owner-financial-summary', month, year, selectedBuildingId],
    queryFn: () => ownerApi.getFinancialSummary(month, year, selectedBuildingId || undefined),
    enabled: !!selectedBuildingId,
    staleTime: 0,
    gcTime: 0,
    refetchOnWindowFocus: true,
    refetchOnMount: true,
  });

  const { data: dashboardData, isLoading: isLoadingDashboard } = useQuery<{ buildings?: DashboardBuildingRow[] }>({
    queryKey: ['owner-dashboard', month, year, selectedBuildingId],
    queryFn: () => ownerApi.getMyDashboard(month, year, selectedBuildingId || undefined),
    staleTime: 0,
    gcTime: 0,
  });

  const monthEndpoints = useMemo(() => getSixMonthEndpoints(year, month), [year, month]);

  const trendQueries = useQueries({
    queries: monthEndpoints.map((d) => ({
      queryKey: ['owner-financial-summary-trend', d.month, d.year, selectedBuildingId ?? 'all'],
      queryFn: () => ownerApi.getFinancialSummary(d.month, d.year, selectedBuildingId || undefined),
      staleTime: 0,
      gcTime: 0,
    })),
  });

  const trendLoading = trendQueries.some((q) => q.isLoading);
  const trendPoints = monthEndpoints.map((d, i) => ({
    month: d.month,
    year: d.year,
    netAmount: trendQueries[i]?.data?.net_amount ?? 0,
  }));

  const financialSummary = selectedBuildingId ? buildingFinancialSummary : totalFinancialSummary;
  const isLoadingSummary = selectedBuildingId ? isLoadingBuildingSummary : isLoadingTotalSummary;
  const isErrorSummary = selectedBuildingId ? isErrorBuilding : isErrorTotal;

  const summary: FinancialSummary = financialSummary || {
    total_collections_share: 0,
    total_expenses_share: 0,
    net_amount: 0,
  };

  const insuranceYearIqd = useMemo(
    () => yearDepositedInsuranceIqd(year, selectedBuildingId, insuranceDeposits),
    [year, selectedBuildingId, insuranceDeposits],
  );

  const selectedBuildingRow = useMemo(() => {
    if (!selectedBuildingId || !dashboardData?.buildings?.length) return null;
    return dashboardData.buildings.find((b) => b.building.id === selectedBuildingId) ?? null;
  }, [dashboardData?.buildings, selectedBuildingId]);

  const rawSharePct = selectedBuildingRow ? Number(selectedBuildingRow.share_percentage ?? NaN) : null;
  const showSharePill =
    selectedBuildingId != null && rawSharePct != null && Number.isFinite(rawSharePct);

  const selectedBuildingName = selectedBuildingRow?.building.name_ar;

  const insScopeLabel =
    selectedBuildingId == null
      ? `عام ${year} · جميع العقارات`
      : `عام ${year} · ${selectedBuildingName ?? 'هذا العقار'}`;

  const col = summary.total_collections_share;
  const exp = summary.total_expenses_share;
  const net = summary.net_amount;
  const stl = summary.settlements_this_period ?? 0;
  const cancelRef = summary.cancellation_refunds_share ?? 0;
  const cancelRs = summary.cancellation_refunds_rent_services_share ?? 0;
  const cancelIns = summary.cancellation_refunds_insurance_share ?? 0;

  let refundSubtitle: string | undefined;
  if (cancelRef > 0) {
    if (cancelRs > 0 && cancelIns > 0) {
      refundSubtitle = `إيجار وخدمات: ${formatCurrency(cancelRs)} · تأمين: ${formatCurrency(cancelIns)}`;
    } else if (cancelRs > 0) {
      refundSubtitle = 'يُخصم من حصة التحصيل (إيجار وخدمات)';
    } else if (cancelIns > 0) {
      refundSubtitle = 'يُخصم من حصة التأمين';
    }
  }

  const pieSlices = useMemo(() => {
    const inc = summary.total_collections_share;
    const expS = summary.total_expenses_share;
    const slf = summary.settlements_this_period ?? 0;
    const ins = insuranceYearIqd;
    const total = inc + expS + slf + ins;
    if (total <= 0) return [];
    const pct = (v: number) => (v / total) * 100;
    return [
      { label: 'إيرادات', value: inc, pctOfTotal: pct(inc), color: COL_SUCCESS },
      { label: 'مصاريف', value: expS, pctOfTotal: pct(expS), color: COL_ERROR },
      { label: 'سلف', value: slf, pctOfTotal: pct(slf), color: COL_ACCENT },
      { label: 'تأمين', value: ins, pctOfTotal: pct(ins), color: COL_PRIMARY },
    ];
  }, [
    summary.total_collections_share,
    summary.total_expenses_share,
    summary.settlements_this_period,
    insuranceYearIqd,
  ]);

  const pieChartData = pieSlices.filter((s) => s.value > 0);

  const handleExport = () => {
    const text = buildExportText({
      month,
      year,
      summary,
      insuranceYearTotalIqd: insuranceYearIqd,
    });
    void shareOrCopyReport(text);
  };

  if (isLoadingSummary || isLoadingDashboard) {
    return (
      <div className="space-y-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-24 animate-pulse rounded-2xl border border-slate-200 bg-slate-100" />
        ))}
      </div>
    );
  }

  if (isErrorSummary) {
    return (
      <div className="rounded-2xl border border-red-100 bg-red-50/90 px-4 py-8 text-center">
        <p className="font-semibold text-red-600">تعذر تحميل تقرير المالك</p>
        <button
          type="button"
          className={cn(
            'mt-4 min-h-[44px] rounded-xl border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-700 touch-target',
          )}
          onClick={() => void (selectedBuildingId ? refetchBuilding() : refetchTotal())}
        >
          إعادة المحاولة
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-6">
      {/* Hero */}
      <div
        className={cn(
          showSharePill ? 'min-h-[380px]' : 'min-h-[348px]',
          '[box-shadow:0_8px_24px_rgba(79,70,229,0.18)]',
        )}
      >
        <OwnerWarmRippleNetHero palette="nightSlate" className={cn('flex min-h-[inherit] flex-col')}>
          <div className="flex flex-1 flex-col px-6 pb-4 pt-6">
            {showSharePill && (
              <div className="mb-2 flex justify-center">
                <span className="rounded-full bg-white/15 px-3 py-1 text-[10px] font-semibold text-white">
                  حصة الملكية: {rawSharePct!.toFixed(0)}%
                </span>
              </div>
            )}
            <p className="text-center text-[17px] font-semibold text-white/80">الرصيد النهائي</p>
            <p className="mt-1 text-center text-3xl font-extrabold text-white sm:text-[32px]" dir="ltr">
              {formatCurrency(net)}{' '}
              <span className="text-lg font-semibold text-white/90">د.ع</span>
            </p>
            <div className="mt-3 flex items-center justify-center gap-4">
              <div className="min-w-0 flex-1 text-center">
                <p className="text-[10px] font-semibold text-white/70">الإيرادات</p>
                <p className="truncate text-[15px] font-bold text-white" dir="ltr">
                  {formatCurrency(col)}
                </p>
              </div>
              <div className="h-7 w-px bg-white/25" aria-hidden />
              <div className="min-w-0 flex-1 text-center">
                <p className="text-[10px] font-semibold text-white/70">المصاريف</p>
                <p className="truncate text-[15px] font-bold text-[#FF8A80]" dir="ltr">
                  {formatCurrency(exp)}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onNavigateToInsurances}
              className="mt-3 flex min-h-[44px] w-full touch-target items-center gap-2 rounded-lg bg-white/12 px-3 py-2 text-right transition-colors active:bg-white/18"
            >
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-semibold text-white/75">إجمالي التأمين المودع</p>
                <p className="truncate text-[9px] font-medium text-white/55">{insScopeLabel}</p>
              </div>
              <span className="shrink-0 text-[14px] font-bold text-indigo-100" dir="ltr">
                {formatCurrency(insuranceYearIqd)}
              </span>
              <ChevronLeft className="h-5 w-5 shrink-0 text-white/65" aria-hidden />
            </button>

            <OwnerHeroNetTrend points={trendPoints} isLoading={trendLoading} />
          </div>
        </OwnerWarmRippleNetHero>
      </div>

      {/* Month strip */}
      <section aria-labelledby="financial-report-month-heading">
        <div className="mb-2 flex items-start justify-between gap-2">
          <div className="text-right">
            <h2 id="financial-report-month-heading" className="text-sm font-semibold text-slate-900">
              تصفية حسب الشهر
            </h2>
            <p className="text-xs font-semibold text-slate-500">{year}</p>
          </div>
        </div>
        <div
          className="-mx-1 flex gap-3 overflow-x-auto pb-2 [-webkit-overflow-scrolling:touch] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          dir="rtl"
        >
          {ARABIC_MONTH_NAMES.map((name, i) => {
            const mIdx = i + 1;
            const selected = mIdx === month;
            return (
              <button
                key={name}
                type="button"
                onClick={() => onMonthChange(mIdx)}
                className={cn(
                  'touch-target shrink-0 rounded-lg border px-3 py-2 text-[13px] font-semibold transition-colors min-h-[40px]',
                  selected
                    ? 'border-indigo-600 bg-indigo-600 text-white'
                    : 'border-slate-200 bg-white text-slate-900',
                )}
              >
                {name}
              </button>
            );
          })}
        </div>
      </section>

      {/* Building chips */}
      <section aria-labelledby="financial-report-building-heading">
        <h2 id="financial-report-building-heading" className="mb-2 text-sm font-semibold text-slate-900">
          اختر العقار
        </h2>
        <div
          className="-mx-1 flex gap-3 overflow-x-auto pb-2 [-webkit-overflow-scrolling:touch] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          dir="rtl"
        >
          <button
            type="button"
            onClick={() => onBuildingChange(null)}
            className={cn(
              buildingChipTone(selectedBuildingId == null),
              'touch-target shrink-0 rounded-lg border px-3 py-2 text-[13px] font-semibold min-h-[40px]',
            )}
          >
            الكل
          </button>
          {buildings.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => onBuildingChange(b.id)}
              className={cn(
                buildingChipTone(selectedBuildingId === b.id),
                'flex shrink-0 touch-target items-center gap-1 rounded-lg border px-3 py-2 text-[13px] font-semibold min-h-[40px]',
              )}
            >
              <Building2 className="h-3.5 w-3.5 opacity-80" aria-hidden />
              {b.name_ar}
            </button>
          ))}
        </div>
      </section>

      {/* Stat grid */}
      <div className="grid grid-cols-2 gap-3">
        <div className={statCardClass}>
          <StatIconBox colorClass="bg-emerald-500/10 text-emerald-600">
            <Wallet className="h-5 w-5" />
          </StatIconBox>
          <p className="mt-2 text-[11px] font-semibold text-slate-500">الإيرادات</p>
          <p className="text-lg font-bold text-slate-900" dir="ltr">
            {formatCurrency(col)} <span className="text-[11px] font-normal text-slate-500">IQD</span>
          </p>
        </div>
        <div className={statCardClass}>
          <StatIconBox colorClass="bg-red-500/10 text-red-600">
            <ArrowDownToLine className="h-5 w-5" />
          </StatIconBox>
          <p className="mt-2 text-[11px] font-semibold text-slate-500">المصاريف</p>
          <p className="text-lg font-bold text-slate-900" dir="ltr">
            {formatCurrency(exp)} <span className="text-[11px] font-normal text-slate-500">IQD</span>
          </p>
        </div>
      </div>

      {cancelRef > 0 && (
        <div className={statCardClass}>
          <div className="flex items-start gap-2">
            <StatIconBox colorClass="bg-amber-500/10 text-amber-600">
              <Undo2 className="h-5 w-5" />
            </StatIconBox>
            <div className="min-w-0 flex-1 text-right">
              <p className="text-[11px] font-semibold text-slate-500">استرداد فسخ عقد</p>
              <p className="text-lg font-bold text-slate-900" dir="ltr">
                {formatCurrency(cancelRef)} <span className="text-[11px] font-normal text-slate-500">IQD</span>
              </p>
              {refundSubtitle && <p className="mt-1 text-[10px] font-medium text-slate-500">{refundSubtitle}</p>}
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        <div className={statCardClass}>
          <StatIconBox colorClass="bg-indigo-500/10 text-indigo-600">
            <TrendingUp className="h-5 w-5" />
          </StatIconBox>
          <p className="mt-2 text-[11px] font-semibold text-slate-500">رصيدك الصافي</p>
          <p className="text-lg font-bold text-slate-900" dir="ltr">
            {formatCurrency(net)} <span className="text-[11px] font-normal text-slate-500">IQD</span>
          </p>
        </div>
        <div className={statCardClass}>
          <StatIconBox colorClass="bg-amber-500/10 text-amber-600">
            <Hourglass className="h-5 w-5" />
          </StatIconBox>
          <p className="mt-2 text-[11px] font-semibold text-slate-500">تسوية السلف</p>
          <p className="text-lg font-bold text-slate-900" dir="ltr">
            {formatCurrency(stl)} <span className="text-[11px] font-normal text-slate-500">IQD</span>
          </p>
        </div>
      </div>

      {/* Distribution */}
      <div className={cn(statCardClass, 'shadow-sm shadow-slate-900/5')}>
        <div className="mb-4 flex items-center justify-between gap-2">
          <ChartPie className="h-[22px] w-[22px] shrink-0 text-violet-600" aria-hidden />
          <h3 className="text-[17px] font-semibold text-slate-900">توزيع المكونات المالية</h3>
        </div>
        {pieSlices.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">لا بيانات كافية لهذا التوزيع</p>
        ) : (
          <div className="flex flex-row-reverse flex-wrap items-center gap-4">
            <div className="min-w-0 flex-1 space-y-3">
              {pieSlices.map((slice) => (
                <AnalyticsRow key={slice.label} slice={slice} />
              ))}
            </div>
            <div className="mx-auto h-[120px] w-[120px] shrink-0" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieChartData}
                    dataKey="value"
                    nameKey="label"
                    cx="50%"
                    cy="50%"
                    innerRadius={35}
                    outerRadius={48}
                    paddingAngle={2}
                    stroke="none"
                    isAnimationActive={false}
                  >
                    {pieChartData.map((entry) => (
                      <Cell key={entry.label} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>

      {/* Export */}
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => void handleExport()}
          className="inline-flex min-h-[44px] touch-target items-center gap-2 rounded-lg border border-indigo-600/50 px-4 py-2 text-xs font-semibold text-indigo-600 transition-colors active:bg-indigo-50"
        >
          <Download className="h-4 w-4 shrink-0" aria-hidden />
          تصدير التقارير
        </button>
      </div>
    </div>
  );
}

function buildingChipTone(selected: boolean) {
  return selected ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-slate-200 bg-white text-slate-900';
}

function AnalyticsRow({
  slice,
}: {
  slice: { label: string; pctOfTotal: number; color: string };
}) {
  const p = Math.min(100, Math.max(0, slice.pctOfTotal));
  return (
    <div>
      <div className="flex justify-between gap-2 text-right">
        <span className="text-[11px] font-bold" style={{ color: slice.color }}>
          {p.toFixed(0)}%
        </span>
        <span className="text-xs font-semibold text-slate-900">{slice.label}</span>
      </div>
      <div className="mt-1 h-[5px] overflow-hidden rounded bg-slate-200">
        <div className="h-full rounded transition-all" style={{ width: `${p}%`, backgroundColor: slice.color }} />
      </div>
    </div>
  );
}
