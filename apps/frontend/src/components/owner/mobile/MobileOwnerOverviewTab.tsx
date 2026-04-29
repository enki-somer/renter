'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import { TrendingUp, TrendingDown, Wallet, ArrowDownToLine, Hourglass, Undo2, Home, Users, Building2, Banknote } from 'lucide-react';
import { formatCurrency } from '@/utils/formatters';
import { useQuery, useQueries } from '@tanstack/react-query';
import { ownerApi, advanceApi } from '@/lib/api';
import { useOwnerAnimation } from '@/contexts/OwnerAnimationContext';
import { useAuth } from '@/hooks/useAuth';
import { cn } from '@/lib/utils';
import OwnerNetTrendChart from './OwnerNetTrendChart';
import { statCardClass } from './ownerPremiumTheme';
import { OwnerWarmRippleNetHero } from './OwnerWarmRippleNetHero';
import { Button } from '@/components/ui/button';

interface MobileOwnerOverviewTabProps {
  month: number;
  year: number;
  selectedBuildingId?: string | null;
  onNavigateToBuildings?: () => void;
}

interface FinancialSummary {
  total_collections_share: number;
  total_expenses_share: number;
  net_amount: number;
  total_area_owned: number;
  settlements_this_period?: number;
  cancellation_refunds_share?: number;
  cancellation_refunds_rent_services_share?: number;
  cancellation_refunds_insurance_share?: number;
}

interface DashboardBuildingRow {
  building: { id: string; name_ar: string };
  share_percentage?: number | string;
  total_units: number;
  occupied_units: number;
  total_income?: number;
  period_rent_expected?: number;
  period_rent_collected?: number;
  period_rent_outstanding?: number;
}

interface DashboardData {
  buildings?: DashboardBuildingRow[];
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
  children: React.ReactNode;
  colorClass: string;
}) {
  return (
    <div
      className={cn('flex h-10 w-10 items-center justify-center rounded-lg', colorClass)}
    >
      {children}
    </div>
  );
}

export default function MobileOwnerOverviewTab({
  month,
  year,
  selectedBuildingId,
  onNavigateToBuildings,
}: MobileOwnerOverviewTabProps) {
  const { user } = useAuth();
  const [displayNetAmount, setDisplayNetAmount] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [hasInitialized, setHasInitialized] = useState(false);
  const animationRef = useRef<number | null>(null);
  const { netAmountIncrease, clearAnimation } = useOwnerAnimation();

  useEffect(() => {
    setHasInitialized(false);
    setIsAnimating(false);
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }
    clearAnimation();
  }, [month, year, clearAnimation]);

  const { data: totalFinancialSummary, isLoading: isLoadingTotalSummary } = useQuery<FinancialSummary>({
    queryKey: ['owner-total-financial-summary', month, year],
    queryFn: () => ownerApi.getTotalFinancialSummary(month, year),
    staleTime: 0,
    gcTime: 0,
    refetchOnWindowFocus: true,
    refetchOnMount: true,
  });

  const { data: buildingFinancialSummary, isLoading: isLoadingBuildingSummary } = useQuery<FinancialSummary>({
    queryKey: ['owner-financial-summary', month, year, selectedBuildingId],
    queryFn: () => ownerApi.getFinancialSummary(month, year, selectedBuildingId || undefined),
    enabled: !!selectedBuildingId,
    staleTime: 0,
    gcTime: 0,
    refetchOnWindowFocus: true,
    refetchOnMount: true,
  });

  const { data: dashboardData, isLoading: isLoadingDashboard } = useQuery<DashboardData>({
    queryKey: ['owner-dashboard', month, year, selectedBuildingId],
    queryFn: () => ownerApi.getMyDashboard(month, year, selectedBuildingId || undefined),
    staleTime: 0,
    gcTime: 0,
  });

  const { data: advancesSummary } = useQuery({
    queryKey: ['owner-advances-summary', user?.id],
    queryFn: () => advanceApi.getSummary(user?.id),
    enabled: !!user?.id,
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

  const summary: FinancialSummary = financialSummary || {
    total_collections_share: 0,
    total_expenses_share: 0,
    net_amount: 0,
    total_area_owned: 0,
  };

  const selectedSharePct = (() => {
    if (!selectedBuildingId || !dashboardData?.buildings?.length) return null;
    const row = dashboardData.buildings.find((b) => b.building.id === selectedBuildingId);
    if (!row) return null;
    return Number(row.share_percentage ?? 0);
  })();

  useEffect(() => {
    if (!hasInitialized && financialSummary && !isLoadingSummary) {
      setDisplayNetAmount(financialSummary.net_amount || 0);
      setHasInitialized(true);
    }
  }, [financialSummary, isLoadingSummary, hasInitialized]);

  useEffect(() => {
    if (!hasInitialized) return;
    if (!isAnimating) {
      setDisplayNetAmount(summary.net_amount || 0);
    } else {
      const expectedEnd = displayNetAmount + (netAmountIncrease || 0);
      const actualSummary = summary.net_amount || 0;
      const diff = Math.abs(actualSummary - expectedEnd);
      if (diff > (netAmountIncrease || 0) * 0.1 && netAmountIncrease) {
        setDisplayNetAmount(actualSummary);
        setIsAnimating(false);
        if (animationRef.current) {
          cancelAnimationFrame(animationRef.current);
        }
        clearAnimation();
      }
    }
  }, [summary.net_amount, hasInitialized, isAnimating, displayNetAmount, netAmountIncrease, clearAnimation]);

  useEffect(() => {
    if (!netAmountIncrease || netAmountIncrease <= 0 || !hasInitialized) {
      return;
    }

    const startValue = displayNetAmount;
    const currentNetAmount = summary.net_amount || 0;
    const expectedEndValue = startValue + netAmountIncrease;
    const endValue =
      Math.abs(currentNetAmount - expectedEndValue) < netAmountIncrease * 0.5
        ? currentNetAmount
        : expectedEndValue;

    if (endValue <= startValue) {
      clearAnimation();
      return;
    }

    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }

    setIsAnimating(true);
    const duration = 4000;
    const startTime = Date.now();

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easeOutCubic = 1 - (1 - progress) ** 3;
      const currentValue = startValue + (endValue - startValue) * easeOutCubic;
      setDisplayNetAmount(Math.round(currentValue));

      if (progress < 1) {
        animationRef.current = requestAnimationFrame(animate);
      } else {
        const finalValue = summary.net_amount || endValue;
        setDisplayNetAmount(finalValue);
        setTimeout(() => {
          setIsAnimating(false);
          clearAnimation();
        }, 500);
      }
    };

    animationRef.current = requestAnimationFrame(animate);
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
        animationRef.current = null;
      }
    };
  }, [netAmountIncrease, hasInitialized, summary.net_amount, displayNetAmount, clearAnimation]);

  useEffect(() => {
    if (hasInitialized && !isAnimating && !netAmountIncrease) {
      setDisplayNetAmount(summary.net_amount || 0);
    }
  }, [summary.net_amount, hasInitialized, isAnimating, netAmountIncrease]);

  const totalSummary = totalFinancialSummary || {
    total_collections_share: 0,
    total_expenses_share: 0,
    net_amount: 0,
    total_area_owned: 0,
  };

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

  const contributionItems = useMemo(() => {
    const rows = dashboardData?.buildings || [];
    const ranked = [...rows].sort((a, b) => {
      const oa = a.period_rent_outstanding ?? 0;
      const ob = b.period_rent_outstanding ?? 0;
      const c = ob - oa;
      if (c !== 0) return c;
      return (b.period_rent_expected ?? 0) - (a.period_rent_expected ?? 0);
    });
    return ranked.map((b, i) => {
      const expB = b.period_rent_expected ?? 0;
      const coll = b.period_rent_collected ?? 0;
      const out = b.period_rent_outstanding ?? 0;
      const share = Number(b.share_percentage ?? 0);
      const collectionProgress = expB > 0 ? Math.min(1, Math.max(0, coll / expB)) : 0;
      return {
        id: b.building.id,
        rank: i + 1,
        name: b.building.name_ar,
        shareLabel: `حصة ${share.toFixed(0)}%`,
        expectedIqd: expB,
        collectedIqd: coll,
        outstandingIqd: out,
        collectionProgress,
      };
    });
  }, [dashboardData?.buildings]);

  const totalBuildings = dashboardData?.buildings?.length || 0;
  const totalUnits = dashboardData?.buildings?.reduce((sum, b) => sum + (b.total_units || 0), 0) || 0;
  const occupiedUnits = dashboardData?.buildings?.reduce((sum, b) => sum + (b.occupied_units || 0), 0) || 0;

  if (isLoadingSummary || isLoadingDashboard) {
    return (
      <div className="space-y-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="h-24 animate-pulse rounded-2xl border border-slate-200 bg-slate-100"
          />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-4">
      <OwnerWarmRippleNetHero
        className={selectedSharePct != null ? 'min-h-[220px]' : 'min-h-[190px]'}
      >
        <div className="px-6 py-8 text-center">
        {selectedSharePct != null && (
          <div className="mb-2 flex justify-center">
            <span className="rounded-full bg-white/15 px-3 py-1 text-[10px] font-semibold text-white">
              حصة الملكية: {selectedSharePct.toFixed(0)}%
            </span>
          </div>
        )}
        <p className="text-[17px] font-semibold text-white/80">الرصيد الصافي</p>
        <p className="mt-1 text-3xl font-extrabold text-white sm:text-4xl" dir="ltr">
          {formatCurrency(Math.abs(displayNetAmount))} <span className="text-lg font-semibold">د.ع</span>
        </p>
        {isAnimating && netAmountIncrease && netAmountIncrease > 0 && (
          <div className="mt-2 text-sm font-bold text-white">
            +{formatCurrency(netAmountIncrease)} د.ع
          </div>
        )}
        {summary.net_amount >= 0 ? (
          <div className="mt-2 flex items-center justify-center gap-1 text-white/90">
            <TrendingUp className={cn('h-4 w-4', isAnimating && 'animate-bounce')} />
          </div>
        ) : (
          <div className="mt-2 flex items-center justify-center gap-1 text-amber-100">
            <TrendingDown className="h-4 w-4" />
          </div>
        )}
        </div>
      </OwnerWarmRippleNetHero>

      {/* Stat grid */}
      <div className="grid grid-cols-2 gap-3">
        <div className={statCardClass}>
          <StatIconBox colorClass="bg-emerald-500/10 text-emerald-600">
            <Wallet className="h-5 w-5" />
          </StatIconBox>
          <p className="mt-2 text-[11px] font-semibold text-slate-500">الإيرادات</p>
          <p className="text-lg font-bold text-slate-900" dir="ltr">
            {formatCurrency(col)} <span className="text-[11px] font-normal text-slate-500">د.ع</span>
          </p>
        </div>
        <div className={statCardClass}>
          <StatIconBox colorClass="bg-red-500/10 text-red-600">
            <ArrowDownToLine className="h-5 w-5" />
          </StatIconBox>
          <p className="mt-2 text-[11px] font-semibold text-slate-500">المصاريف</p>
          <p className="text-lg font-bold text-slate-900" dir="ltr">
            {formatCurrency(exp)} <span className="text-[11px] font-normal text-slate-500">د.ع</span>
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
                {formatCurrency(cancelRef)} <span className="text-[11px] font-normal text-slate-500">د.ع</span>
              </p>
              {refundSubtitle && (
                <p className="mt-1 text-[10px] font-medium text-slate-500">{refundSubtitle}</p>
              )}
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
            {formatCurrency(net)} <span className="text-[11px] font-normal text-slate-500">د.ع</span>
          </p>
        </div>
        <div className={statCardClass}>
          <StatIconBox colorClass="bg-amber-500/10 text-amber-600">
            <Hourglass className="h-5 w-5" />
          </StatIconBox>
          <p className="mt-2 text-[11px] font-semibold text-slate-500">تسوية السلف</p>
          <p className="text-lg font-bold text-slate-900" dir="ltr">
            {formatCurrency(stl)} <span className="text-[11px] font-normal text-slate-500">د.ع</span>
          </p>
        </div>
      </div>

      <OwnerNetTrendChart points={trendPoints} isLoading={trendLoading} />

      {/* Portfolio summary (all buildings) — small context when a building is selected */}
      {selectedBuildingId && (
        <div className="rounded-2xl border border-indigo-100 bg-indigo-50/50 p-3 text-center text-sm text-slate-700">
          <p className="text-xs font-medium text-slate-500">إجمالي (جميع المباني)</p>
          <p className="mt-1 font-semibold text-slate-900" dir="ltr">
            صافي: {formatCurrency(totalSummary.net_amount)} د.ع
          </p>
        </div>
      )}

      {/* Building contribution */}
      <div className="pt-1">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-[17px] font-semibold text-slate-900">مساهمة العقارات</h3>
          {onNavigateToBuildings && (
            <Button
              type="button"
              variant="ghost"
              className="h-auto p-0 text-sm font-semibold text-indigo-600 hover:bg-transparent hover:text-indigo-700"
              onClick={onNavigateToBuildings}
            >
              التفاصيل
            </Button>
          )}
        </div>
        {contributionItems.length === 0 ? (
          <p className="text-sm text-slate-500">لا توجد عقارات</p>
        ) : (
          <div className="rounded-3xl border border-slate-200 bg-white p-3 shadow-sm shadow-slate-900/5">
            {contributionItems.map((item, i) => (
              <div key={item.id}>
                {i > 0 && <div className="my-2 h-px bg-slate-200" />}
                <div className="flex gap-2 py-1">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-100 text-sm font-bold text-indigo-600">
                    {item.rank}
                  </div>
                  <div className="min-w-0 flex-1 text-right">
                    <p className="text-sm font-semibold text-slate-900">{item.name}</p>
                    <p className="text-[11px] text-slate-500">{item.shareLabel}</p>
                    <p className="mt-0.5 text-[11px] font-medium text-slate-800">
                      محصّل {formatCurrency(item.collectedIqd)} · متبقي {formatCurrency(item.outstandingIqd)}
                    </p>
                  </div>
                  <div className="shrink-0 text-left">
                    <p className="text-sm font-bold text-slate-900">
                      {item.expectedIqd > 0
                        ? `${Math.round(item.collectionProgress * 100)}%`
                        : '—'}
                    </p>
                    <div className="mt-1 h-1.5 w-20 overflow-hidden rounded bg-slate-200">
                      <div
                        className="h-full rounded bg-indigo-600"
                        style={{
                          width: `${(item.expectedIqd > 0 ? item.collectionProgress : 0) * 100}%`,
                        }}
                      />
                    </div>
                    <p className="mt-0.5 text-[9px] font-semibold text-slate-500">من المستحق</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Area + quick stats */}
      <div className={statCardClass}>
        <p className="text-sm font-semibold text-slate-500">المساحة المملوكة</p>
        <p className="text-2xl font-bold text-slate-900">
          {Number(summary.total_area_owned || 0).toFixed(2)} م²
        </p>
        {summary.total_area_owned > 0 && summary.total_collections_share > 0 && (
          <p className="text-xs text-slate-500">
            {formatCurrency(summary.total_collections_share / summary.total_area_owned)} د.ع/م²
          </p>
        )}
      </div>

      {totalBuildings > 0 && (
        <div className="grid grid-cols-2 gap-3">
          <div className={statCardClass}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-500">المباني</p>
                <p className="text-xl font-bold text-slate-900">{totalBuildings}</p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 text-indigo-600">
                <Building2 className="h-5 w-5" />
              </div>
            </div>
          </div>
          <div className={statCardClass}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-500">إجمالي الوحدات</p>
                <p className="text-xl font-bold text-slate-900">{totalUnits}</p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                <Home className="h-5 w-5" />
              </div>
            </div>
          </div>
          <div className={statCardClass}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-500">وحدات مشغولة</p>
                <p className="text-xl font-bold text-emerald-700">{occupiedUnits}</p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                <Users className="h-5 w-5" />
              </div>
            </div>
          </div>
          <div className={statCardClass}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-500">نسبة الإشغال</p>
                <p className="text-xl font-bold text-slate-900">
                  {totalUnits > 0 ? Math.round((occupiedUnits / totalUnits) * 100) : 0}%
                </p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-violet-100 text-violet-600">
                <TrendingUp className="h-5 w-5" />
              </div>
            </div>
          </div>
        </div>
      )}

      {advancesSummary && (advancesSummary.total_pending_loans > 0 || advancesSummary.total_pending_debts > 0) && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-4">
          <div className="mb-2 flex items-center gap-2 text-amber-900">
            <Banknote className="h-5 w-5" />
            <span className="text-sm font-semibold">السلف المعلقة</span>
          </div>
          {advancesSummary.total_pending_loans > 0 && (
            <div className="flex justify-between text-sm">
              <span className="text-amber-800">سلف مستلمة:</span>
              <span className="font-bold text-amber-900" dir="ltr">
                {formatCurrency(advancesSummary.total_pending_loans)} د.ع
              </span>
            </div>
          )}
          {advancesSummary.total_pending_debts > 0 && (
            <div className="mt-1 flex justify-between text-sm">
              <span className="text-slate-700">ديون مستحقة:</span>
              <span className="font-bold text-emerald-700" dir="ltr">
                {formatCurrency(advancesSummary.total_pending_debts)} د.ع
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
