'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Building2,
  Calendar,
  Filter,
  Home,
  Loader2,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ownerApi } from '@/lib/api';
import { formatCurrency } from '@/utils/formatters';
import { Unit } from '@/types';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { OwnerWarmRippleNetHero } from './OwnerWarmRippleNetHero';
import { ownerPremium } from './ownerPremiumTheme';
import { ARABIC_MONTH_NAMES, monthNameAr } from './ownerMonthNames';
import { cn } from '@/lib/utils';

interface BuildingRow {
  building: {
    id: string;
    name_ar: string;
    address_ar?: string | null;
    total_area_sqm?: number | null;
  };
  owner_area_sqm: number;
  share_percentage: number;
  collectors: Array<{ id: string; name: string; phone?: string }>;
  total_units: number;
  occupied_units: number;
  total_income?: number;
}

interface FinancialSummaryRow {
  total_collections_share: number;
  total_expenses_share: number;
  net_amount: number;
  total_area_owned: number;
}

interface DashboardPayload {
  buildings: BuildingRow[];
  financial_summary: FinancialSummaryRow;
}

export default function MobileOwnerBuildingsTab({
  month,
  year,
  onViewUnit,
  selectedBuildingId,
  onViewTenantPayments,
}: {
  month: number;
  year: number;
  onViewUnit: (unit: Unit) => void;
  selectedBuildingId?: string | null;
  onViewTenantPayments: (buildingId: string) => void;
}) {
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState('');
  const [periodMonth, setPeriodMonth] = useState<number | null>(month);
  const [periodYear, setPeriodYear] = useState(year);
  const [periodOpen, setPeriodOpen] = useState(false);
  const [tempMonth, setTempMonth] = useState<number | null>(null);
  const [tempYear, setTempYear] = useState(year);

  useEffect(() => {
    setPeriodMonth(month);
    setPeriodYear(year);
  }, [month, year]);

  const openPeriod = () => {
    setTempMonth(periodMonth);
    setTempYear(periodYear);
    setPeriodOpen(true);
  };

  const qKey = useMemo(
    () => ['owner-dashboard', 'buildings-tab', periodMonth, periodYear, selectedBuildingId] as const,
    [periodMonth, periodYear, selectedBuildingId]
  );

  const {
    data: dashboardData,
    isLoading,
    isError,
    isFetching,
    refetch,
  } = useQuery({
    queryKey: qKey,
    queryFn: () =>
      ownerApi.getMyDashboard(
        periodMonth === null ? undefined : periodMonth,
        periodYear,
        selectedBuildingId || undefined
      ) as Promise<DashboardPayload>,
  });

  const buildingsSource = useMemo(
    () => (selectedBuildingId
      ? dashboardData?.buildings?.filter((b) => b.building.id === selectedBuildingId) ?? []
      : dashboardData?.buildings ?? []),
    [dashboardData?.buildings, selectedBuildingId]
  );

  const filteredBuildings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return buildingsSource;
    return buildingsSource.filter((b) => {
      const name = b.building.name_ar.toLowerCase();
      const addr = (b.building.address_ar ?? '').toLowerCase();
      return name.includes(q) || addr.includes(q);
    });
  }, [buildingsSource, searchQuery]);

  const periodLabel =
    periodMonth === null
      ? `سنة ${periodYear}`
      : `${monthNameAr(periodMonth)} ${periodYear}`;

  const financialSummary: FinancialSummaryRow = dashboardData?.financial_summary ?? {
    total_collections_share: 0,
    total_expenses_share: 0,
    net_amount: 0,
    total_area_owned: 0,
  };

  const portfolioExpenseShare = Number(financialSummary.total_expenses_share) || 0;
  const portfolioAreaOwned = Number(financialSummary.total_area_owned) || 0;

  const occMetrics = useMemo(() => {
    let totalUnits = 0;
    let occupiedSum = 0;
    for (const b of buildingsSource) {
      totalUnits += Number(b.total_units) || 0;
      occupiedSum += Number(b.occupied_units) || 0;
    }
    const occ = totalUnits > 0 ? occupiedSum / totalUnits : 0;
    return {
      occ,
      n: buildingsSource.length,
      totalArea: Number(financialSummary.total_area_owned) || 0,
    };
  }, [buildingsSource, financialSummary.total_area_owned]);

  const onRefresh = () => {
    void queryClient.invalidateQueries({ queryKey: qKey });
    void refetch();
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3">
        <Loader2 className="h-9 w-9 animate-spin text-indigo-600" />
        <p className="text-sm font-medium text-slate-500">جاري تحميل المباني…</p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="px-2 py-12 text-center">
        <p className="text-base font-semibold text-red-500">تعذر تحميل البيانات</p>
        <Button type="button" variant="outline" className="mt-4" onClick={() => void refetch()}>
          إعادة المحاولة
        </Button>
      </div>
    );
  }

  if (!buildingsSource.length) {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-4">
        <Building2 className="mb-4 h-20 w-20 text-slate-300" />
        <p className="text-lg font-medium text-slate-500">
          {selectedBuildingId ? 'لا توجد بيانات لهذا المبنى' : 'لا توجد مباني مخصصة لك'}
        </p>
        {!selectedBuildingId && (
          <p className="mt-1 text-center text-sm text-slate-400">يرجى الاتصال بالمدير لإضافة مباني</p>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-3 pb-4">
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-11 w-11 shrink-0"
          onClick={onRefresh}
          disabled={isFetching}
          aria-label="تحديث"
        >
          <RefreshCw className={cn('h-5 w-5 text-slate-600', isFetching && 'animate-spin')} />
        </Button>
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute right-3 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-slate-400" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="بحث في العقارات المملوكة..."
            className="h-11 rounded-2xl border-slate-200 bg-white pr-10 text-right text-slate-900 placeholder:text-slate-400"
          />
        </div>
      </div>

      <button
        type="button"
        onClick={openPeriod}
        className={cn(
          'flex w-full min-h-11 items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-2.5 text-right shadow-sm',
          ownerPremium.ringFocus
        )}
      >
        <Filter className="h-5 w-5 shrink-0 text-indigo-600" />
        <span className="min-w-0 flex-1 text-sm font-semibold text-slate-900">{periodLabel}</span>
        <Calendar className="h-5 w-5 shrink-0 text-slate-500" />
      </button>

      <div
        className="rounded-[26px] border-[1.5px] border-cyan-300/55 p-0.5"
        style={{ boxShadow: '0 10px 26px rgba(11, 42, 61, 0.12)' }}
      >
        <OwnerWarmRippleNetHero palette="portfolioSeaGlass" className="h-[224px] min-h-[224px] rounded-3xl">
          <div className="flex h-full flex-col p-6">
            <div className="grid grid-cols-3 gap-1">
              <HeroTopStat label="متوسط الإشغال" value={`${(occMetrics.occ * 100).toFixed(0)}%`} />
              <HeroTopStat label="عدد العقارات" value={String(occMetrics.n)} />
              <HeroTopStat
                label="إجمالي مساحة الحصص"
                value={`${formatNum(occMetrics.totalArea)} م²`}
              />
            </div>
            <div className="my-3 h-px w-full bg-white/20" />
            <div className="grid grid-cols-3 gap-2">
              <FrostChip
                label="الإيرادات"
                value={formatCurrency(financialSummary.total_collections_share)}
                valueClass="text-white"
              />
              <FrostChip
                label="المصاريف"
                value={formatCurrency(financialSummary.total_expenses_share)}
                valueClass="text-[#FF8A80]"
              />
              <FrostChip
                label="رصيدك الصافي"
                value={formatCurrency(financialSummary.net_amount)}
                valueClass="text-white"
              />
            </div>
          </div>
        </OwnerWarmRippleNetHero>
      </div>

      <h3 className="px-0 pt-1 text-[17px] font-semibold text-slate-900">
        عقاراتي ({filteredBuildings.length} عقار)
      </h3>

      {filteredBuildings.length === 0 && (
        <p className="text-center text-sm text-slate-500">لا نتائج للبحث</p>
      )}

      {filteredBuildings.map((row) => (
        <BuildingShareCard
          key={row.building.id}
          data={row}
          portfolioExpenseShare={portfolioExpenseShare}
          portfolioAreaOwned={portfolioAreaOwned}
          onViewUnit={onViewUnit}
          onViewTenantPayments={() => onViewTenantPayments(row.building.id)}
        />
      ))}

      {periodOpen && (
        <PeriodBottomSheet
          nowCalendarYear={new Date().getFullYear()}
          tempMonth={tempMonth}
          tempYear={tempYear}
          onTempYear={setTempYear}
          onClose={() => setPeriodOpen(false)}
          onApply={() => {
            setPeriodMonth(tempMonth);
            setPeriodYear(tempYear);
            setPeriodOpen(false);
          }}
          onReset={(m, y) => {
            setPeriodMonth(m);
            setPeriodYear(y);
            setTempMonth(m);
            setTempYear(y);
            setPeriodOpen(false);
          }}
        />
      )}
    </div>
  );
}

function HeroTopStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="px-0.5 text-center">
      <p className="text-[10px] font-semibold leading-tight text-white/75">{label}</p>
      <p className="mt-1 text-[17px] font-bold leading-tight text-white">{value}</p>
    </div>
  );
}

function FrostChip({ label, value, valueClass }: { label: string; value: string; valueClass: string }) {
  return (
    <div className="flex min-h-[52px] flex-col items-center justify-center rounded-lg border border-white/20 bg-white/10 px-1.5 py-1.5">
      <p className="text-center text-[9px] font-semibold leading-tight text-white/80">{label}</p>
      <p
        className={cn('mt-0.5 max-w-full truncate text-center text-[11px] font-bold leading-tight', valueClass)}
        dir="ltr"
      >
        {value} <span className="text-[9px] font-normal opacity-90">د.ع</span>
      </p>
    </div>
  );
}

function formatNum(v: unknown) {
  const n = typeof v === 'number' && !Number.isNaN(v) ? v : Number(v);
  if (!Number.isFinite(n)) return '0';
  if (n === Math.round(n)) return n.toFixed(0);
  return n.toFixed(1);
}

function BuildingShareCard({
  data,
  portfolioExpenseShare,
  portfolioAreaOwned,
  onViewUnit,
  onViewTenantPayments,
}: {
  data: BuildingRow;
  portfolioExpenseShare: number;
  portfolioAreaOwned: number;
  onViewUnit: (u: Unit) => void;
  onViewTenantPayments: () => void;
}) {
  const [unitsOpen, setUnitsOpen] = useState(false);
  const b = data.building;
  const sharePct = Number(data.share_percentage ?? 0);
  const totalArea = Number(b.total_area_sqm ?? 0);
  const income = Number(data.total_income) || 0;

  let expenseAlloc = 0;
  if (portfolioAreaOwned > 0) {
    expenseAlloc = portfolioExpenseShare * ((Number(data.owner_area_sqm) || 0) / portfolioAreaOwned);
  }
  const netEst = income - expenseAlloc;
  const tu = Number(data.total_units) || 0;
  const ou = Number(data.occupied_units) || 0;
  const occ = tu > 0 ? ou / tu : 0;

  return (
    <>
      <div
        className="rounded-3xl border border-slate-400/25 bg-white/50 p-0 shadow-md shadow-black/5 backdrop-blur-md"
        style={{ boxShadow: '0 6px 20px rgba(0,0,0,0.05)' }}
      >
        <div className="p-4 text-right">
          <p className="text-base font-bold text-slate-900">{b.name_ar}</p>
          {b.address_ar && (
            <div className="mt-1 inline-block rounded-md bg-slate-50 px-2 py-0.5">
              <p className="text-[11px] text-slate-500">{b.address_ar}</p>
            </div>
          )}
          <p className="mt-2 text-xs font-semibold text-indigo-600">
            حصة: {formatNum(Number(data.owner_area_sqm) || 0)}م² من {formatNum(totalArea)}م² ({sharePct.toFixed(0)}%)
          </p>
          <div className="mt-2 flex items-center justify-between text-[10px] text-slate-500">
            <span>
              {ou}/{tu} وحدة
            </span>
            <span className="font-semibold">الإشغال</span>
          </div>
          <div className="mt-1 h-1.5 overflow-hidden rounded bg-slate-200">
            <div
              className="h-full rounded bg-teal-500"
              style={{ width: `${Math.min(100, Math.max(0, occ * 100))}%` }}
            />
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2">
            <MiniMetric label="صافي تقديري" value={formatCurrency(netEst)} accent="indigo" />
            <MiniMetric label="المصاريف" value={formatCurrency(expenseAlloc)} accent="error" />
            <MiniMetric label="الإيرادات" value={formatCurrency(income)} accent="success" />
          </div>
          <div className="mt-3 space-y-2">
            <Button
              type="button"
              variant="outline"
              className="h-auto w-full min-h-11 border-indigo-500/40 py-2.5 text-indigo-600 hover:bg-indigo-50"
              onClick={onViewTenantPayments}
            >
              <span className="text-sm font-semibold">مدفوعات المستأجرين</span>
            </Button>
            <Button
              type="button"
              variant="ghost"
              className="h-auto w-full min-h-10 text-sm font-semibold text-slate-600"
              onClick={() => setUnitsOpen(true)}
            >
              الوحدات والمستأجرين
            </Button>
          </div>
        </div>
      </div>

      {unitsOpen && (
        <UnitsBottomSheet
          buildingId={b.id}
          buildingNameAr={b.name_ar}
          collectors={data.collectors}
          onClose={() => setUnitsOpen(false)}
          onViewUnit={onViewUnit}
        />
      )}
    </>
  );
}

type UnitFilter = 'all' | 'rented' | 'empty';

function MiniMetric({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent: 'indigo' | 'error' | 'success';
}) {
  const c =
    accent === 'indigo'
      ? { bg: 'bg-indigo-500/5', b: 'border-indigo-500/15' }
      : accent === 'error'
        ? { bg: 'bg-red-500/5', b: 'border-red-500/15' }
        : { bg: 'bg-emerald-500/5', b: 'border-emerald-500/15' };
  return (
    <div className={cn('rounded-lg border px-2 py-2', c.bg, c.b)}>
      <p className="text-[9px] font-semibold text-slate-500">{label}</p>
      <p className="mt-0.5 text-right text-[11px] font-bold text-slate-900" dir="ltr">
        {value} <span className="text-[9px] font-normal text-slate-500">د.ع</span>
      </p>
    </div>
  );
}

function UnitsBottomSheet({
  buildingId,
  buildingNameAr,
  collectors,
  onClose,
  onViewUnit,
}: {
  buildingId: string;
  buildingNameAr: string;
  collectors: BuildingRow['collectors'];
  onClose: () => void;
  onViewUnit: (u: Unit) => void;
}) {
  const [unitFilter, setUnitFilter] = useState<UnitFilter>('all');
  const { data: buildingDetails, isLoading } = useQuery({
    queryKey: ['owner-building-details', buildingId],
    queryFn: () => ownerApi.getBuildingDetails(buildingId),
  });

  const units = buildingDetails?.units ?? [];
  const filteredUnits = useMemo(() => {
    return units.filter((unit: Unit) => {
      const hasRenter = !!(unit as { renter?: unknown }).renter && !!(unit as { lease?: unknown }).lease;
      if (unitFilter === 'rented') return hasRenter;
      if (unitFilter === 'empty') return !hasRenter;
      return true;
    });
  }, [units, unitFilter]);

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col justify-end bg-black/50 p-0"
      role="dialog"
      aria-modal
      aria-labelledby="units-sheet-title"
    >
      <button type="button" className="min-h-0 flex-1 cursor-default" aria-label="إغلاق" onClick={onClose} />
      <div className="max-h-[85vh] overflow-y-auto rounded-t-3xl border border-slate-200 bg-white p-4 shadow-2xl">
        <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-3">
          <h2 id="units-sheet-title" className="min-w-0 flex-1 text-right text-lg font-bold text-slate-900">
            {buildingNameAr}
          </h2>
          <Button type="button" variant="ghost" size="icon" className="shrink-0" onClick={onClose} aria-label="إغلاق">
            <X className="h-5 w-5" />
          </Button>
        </div>

        {collectors.length > 0 && (
          <div className="mb-4 text-right">
            <p className="mb-2 text-sm font-medium text-slate-600">المحصلون</p>
            <div className="flex flex-wrap gap-2">
              {collectors.map((c) => (
                <span
                  key={c.id}
                  className="rounded-lg border border-indigo-200 bg-indigo-50 px-2 py-1 text-xs text-slate-800"
                >
                  {c.name}
                  {c.phone ? ` (${c.phone})` : ''}
                </span>
              ))}
            </div>
          </div>
        )}

        {isLoading ? (
          <div className="py-10 text-center">
            <Loader2 className="mx-auto h-8 w-8 animate-spin text-indigo-600" />
            <p className="mt-2 text-sm text-slate-500">جاري تحميل الوحدات…</p>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Filter className="h-4 w-4 text-slate-500" />
              {(['all', 'rented', 'empty'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setUnitFilter(f)}
                  className={cn(
                    'rounded-lg px-3 py-1.5 text-xs font-semibold',
                    unitFilter === f
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-600'
                  )}
                >
                  {f === 'all'
                    ? `الكل (${units.length})`
                    : f === 'rented'
                      ? 'مشغولة'
                      : 'فارغة'}
                </button>
              ))}
            </div>
            {filteredUnits.length === 0 ? (
              <p className="py-6 text-center text-sm text-slate-500">لا توجد وحدات مطابقة</p>
            ) : (
              <ul className="space-y-2">
                {filteredUnits.map((unit: Unit) => {
                  const u = unit as Unit & { renter?: { name: string }; floor_number?: number };
                  return (
                  <li key={unit.id}>
                    <button
                      type="button"
                      onClick={() => {
                        onViewUnit(unit);
                        onClose();
                      }}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/80 p-3 text-right transition hover:bg-slate-100"
                    >
                      <p className="font-semibold text-slate-900">
                        {unit.unit_display_name || unit.unit_number}
                      </p>
                      <p className="text-xs text-slate-500">
                        {unit.unit_type_ar} — الطابق {String(u.floor_number ?? '—')}
                      </p>
                      {u.renter && (
                        <p className="mt-1 text-xs text-emerald-600">مستأجر: {u.renter.name}</p>
                      )}
                      {unit.lease && (
                        <p className="mt-1 text-sm font-bold text-slate-800" dir="ltr">
                          {formatCurrency(unit.lease.rent_amount)} د.ع
                        </p>
                      )}
                    </button>
                  </li>
                );
                })}
              </ul>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function PeriodBottomSheet({
  nowCalendarYear,
  tempMonth,
  tempYear,
  onTempYear,
  onClose,
  onApply,
  onReset,
}: {
  nowCalendarYear: number;
  tempMonth: number | null;
  tempYear: number;
  onTempYear: (y: number) => void;
  onClose: () => void;
  onApply: () => void;
  onReset: (m: number | null, y: number) => void;
}) {
  const minYear = nowCalendarYear - 10;
  const maxYear = nowCalendarYear + 1;
  const years = useMemo(
    () => Array.from({ length: maxYear - minYear + 1 }, (_, i) => minYear + i),
    [minYear, maxYear]
  );
  const canReset = tempMonth !== null || tempYear !== nowCalendarYear;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col justify-end bg-black/50"
      role="dialog"
      aria-modal
      aria-labelledby="period-title"
    >
      <button type="button" className="min-h-0 flex-1 cursor-default" onClick={onClose} aria-label="إغلاق" />
      <div className="max-h-[90vh] overflow-y-auto rounded-t-3xl bg-white p-4 pb-8 shadow-2xl">
        <div className="mb-2 flex justify-center">
          <div className="h-1 w-10 rounded-full bg-slate-200" />
        </div>
        <div className="mb-2 flex items-center justify-between">
          <h2 id="period-title" className="text-right text-lg font-bold text-slate-900">
            الفترة
          </h2>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={!canReset}
            onClick={() => onReset(null, nowCalendarYear)}
            className="text-sm font-semibold text-indigo-600 disabled:opacity-40"
          >
            إعادة تعيين
          </Button>
        </div>
        <div className="mb-3 text-right">
          <label className="mb-1 block text-xs text-slate-500">السنة</label>
          <select
            value={tempYear}
            onChange={(e) => onTempYear(Number(e.target.value))}
            className={ownerPremium.popoverSelect}
          >
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
        <button
          type="button"
          onClick={() => onReset(null, tempYear)}
          className="flex w-full items-center justify-between border-b border-slate-100 py-3 text-right"
        >
          <span className="text-[15px] font-semibold text-slate-900">السنة كاملة</span>
          {tempMonth === null && <span className="text-indigo-600">✓</span>}
        </button>
        <p className="mb-2 mt-2 text-right text-xs font-semibold text-slate-500">شهر محدد</p>
        <div className="grid grid-cols-3 gap-2">
          {ARABIC_MONTH_NAMES.map((name, i) => {
            const m = i + 1;
            const sel = tempMonth === m;
            return (
              <button
                key={m}
                type="button"
                onClick={() => onReset(m, tempYear)}
                className={cn(
                  'min-h-10 rounded-lg border text-[11px] font-semibold',
                  sel
                    ? 'border-indigo-600 bg-indigo-600 text-white'
                    : 'border-slate-200 bg-slate-50 text-slate-900'
                )}
              >
                {name}
              </button>
            );
          })}
        </div>
        <Button
          type="button"
          className="mt-5 h-12 w-full rounded-2xl bg-indigo-600 text-[15px] font-semibold text-white hover:bg-indigo-700"
          onClick={onApply}
        >
          تم
        </Button>
      </div>
    </div>
  );
}
