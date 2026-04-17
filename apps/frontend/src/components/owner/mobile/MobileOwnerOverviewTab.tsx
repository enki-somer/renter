'use client';

import { useState, useEffect, useRef } from 'react';
import { DollarSign, TrendingUp, TrendingDown, Ruler, Building2, Home, Users, Banknote } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { formatCurrency } from '@/utils/formatters';
import { useQuery } from '@tanstack/react-query';
import { ownerApi, advanceApi } from '@/lib/api';
import { useOwnerAnimation } from '@/contexts/OwnerAnimationContext';
import { useAuth } from '@/hooks/useAuth';

interface MobileOwnerOverviewTabProps {
  month: number;
  year: number;
  selectedBuildingId?: string | null;
}

interface FinancialSummary {
  total_collections_share: number;
  total_expenses_share: number;
  net_amount: number;
  total_area_owned: number;
  cancellation_refunds_share?: number;
}

interface DashboardData {
  buildings?: Array<{
    building: {
      id: string;
      name_ar: string;
    };
    total_units: number;
    occupied_units: number;
    total_income?: number;
  }>;
}

export default function MobileOwnerOverviewTab({ month, year, selectedBuildingId }: MobileOwnerOverviewTabProps) {
  const { user } = useAuth();
  const [displayNetAmount, setDisplayNetAmount] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [hasInitialized, setHasInitialized] = useState(false);
  const animationRef = useRef<number | null>(null);
  const { netAmountIncrease, clearAnimation } = useOwnerAnimation();

  // Reset initialization when month/year changes
  useEffect(() => {
    setHasInitialized(false);
    setIsAnimating(false);
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }
    clearAnimation();
  }, [month, year, clearAnimation]);

  // Get total financial summary (all buildings)
  const { data: totalFinancialSummary, isLoading: isLoadingTotalSummary } = useQuery<FinancialSummary>({
    queryKey: ['owner-total-financial-summary', month, year],
    queryFn: () => ownerApi.getTotalFinancialSummary(month, year),
    staleTime: 0, // Always consider data stale
    gcTime: 0, // Don't cache in memory (was cacheTime in older versions)
    refetchOnWindowFocus: true,
    refetchOnMount: true,
  });

  // Get building-specific financial summary
  const { data: buildingFinancialSummary, isLoading: isLoadingBuildingSummary } = useQuery<FinancialSummary>({
    queryKey: ['owner-financial-summary', month, year, selectedBuildingId],
    queryFn: () => ownerApi.getFinancialSummary(month, year, selectedBuildingId || undefined),
    enabled: !!selectedBuildingId,
    staleTime: 0, // Always consider data stale
    gcTime: 0, // Don't cache in memory
    refetchOnWindowFocus: true,
    refetchOnMount: true,
  });

  // Get dashboard data (filtered by building if selected)
  const { data: dashboardData, isLoading: isLoadingDashboard } = useQuery<DashboardData>({
    queryKey: ['owner-dashboard', month, year, selectedBuildingId],
    queryFn: () => ownerApi.getMyDashboard(month, year, selectedBuildingId || undefined),
    staleTime: 0, // Always consider data stale
    gcTime: 0, // Don't cache in memory
  });

  // Get advances summary
  const { data: advancesSummary } = useQuery({
    queryKey: ['owner-advances-summary', user?.id],
    queryFn: () => advanceApi.getSummary(user?.id),
    enabled: !!user?.id,
  });

  // Use building-specific summary if building selected, otherwise use total
  const financialSummary = selectedBuildingId ? buildingFinancialSummary : totalFinancialSummary;
  const isLoadingSummary = selectedBuildingId ? isLoadingBuildingSummary : isLoadingTotalSummary;

  const summary = financialSummary || {
    total_collections_share: 0,
    total_expenses_share: 0,
    net_amount: 0,
    total_area_owned: 0,
  };

  // Initialize display amount on first load (no animation)
  useEffect(() => {
    if (!hasInitialized && financialSummary && !isLoadingSummary) {
      setDisplayNetAmount(financialSummary.net_amount || 0);
      setHasInitialized(true);
    }
  }, [financialSummary, isLoadingSummary, hasInitialized]);

  // Update display amount when summary changes (without animation unless triggered by socket)
  useEffect(() => {
    if (!hasInitialized) return;
    
    console.log('💰 Summary net_amount changed:', summary.net_amount, 'Display:', displayNetAmount, 'Animating:', isAnimating);
    
    if (!isAnimating) {
      // Not animating - sync display with summary
      setDisplayNetAmount(summary.net_amount || 0);
      console.log('✅ Updated displayNetAmount to:', summary.net_amount);
    } else {
      // If animating, check if summary changed significantly (more than expected increase)
      const expectedEnd = displayNetAmount + (netAmountIncrease || 0);
      const actualSummary = summary.net_amount || 0;
      const diff = Math.abs(actualSummary - expectedEnd);
      
      // If difference is significant (more than 10% of increase), something else changed
      if (diff > (netAmountIncrease || 0) * 0.1 && netAmountIncrease) {
        // Update immediately and cancel animation
        setDisplayNetAmount(actualSummary);
        setIsAnimating(false);
        if (animationRef.current) {
          cancelAnimationFrame(animationRef.current);
        }
        clearAnimation();
        console.log('⚠️ Animation interrupted, updated to:', actualSummary);
      }
    }
  }, [summary.net_amount, hasInitialized, isAnimating, displayNetAmount, netAmountIncrease, clearAnimation]);

  // Animate only when triggered by socket event (real-time collection)
  useEffect(() => {
    if (!netAmountIncrease || netAmountIncrease <= 0 || !hasInitialized) {
      return;
    }

    const startValue = displayNetAmount;
    // Use the latest summary value, or calculate expected end value
    const currentNetAmount = summary.net_amount || 0;
    const expectedEndValue = startValue + netAmountIncrease;
    // Use the actual summary if it's close to expected, otherwise use expected
    const endValue = Math.abs(currentNetAmount - expectedEndValue) < netAmountIncrease * 0.5 
      ? currentNetAmount 
      : expectedEndValue;
    
    // Only animate if there's an actual increase and endValue is greater than startValue
    if (endValue <= startValue) {
      clearAnimation();
      return;
    }

    // Cancel any existing animation
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }

    setIsAnimating(true);
    
    // Animation duration: 3-5 seconds (4000ms = 4 seconds)
    const duration = 4000;
    const startTime = Date.now();
    
    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Easing function for smooth animation (ease-out)
      const easeOutCubic = 1 - Math.pow(1 - progress, 3);
      const currentValue = startValue + (endValue - startValue) * easeOutCubic;
      
      setDisplayNetAmount(Math.round(currentValue));
      
      if (progress < 1) {
        animationRef.current = requestAnimationFrame(animate);
      } else {
        // Animation complete - ensure final value is set (use latest summary)
        const finalValue = summary.net_amount || endValue;
        setDisplayNetAmount(finalValue);
        // Clear animation state after a brief delay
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

  // Ensure display syncs with summary after animation completes
  useEffect(() => {
    if (hasInitialized && !isAnimating && !netAmountIncrease) {
      setDisplayNetAmount(summary.net_amount || 0);
    }
  }, [summary.net_amount, hasInitialized, isAnimating, netAmountIncrease]);

  const totalBuildings = dashboardData?.buildings?.length || 0;
  const totalUnits = dashboardData?.buildings?.reduce((sum, b) => sum + (b.total_units || 0), 0) || 0;
  const occupiedUnits = dashboardData?.buildings?.reduce((sum, b) => sum + (b.occupied_units || 0), 0) || 0;

  if (isLoadingSummary || isLoadingDashboard) {
    return (
      <div className="space-y-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="bg-gray-800/60 border-gray-700/50 animate-pulse">
            <CardContent className="p-6">
              <div className="h-24"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const totalSummary = totalFinancialSummary || {
    total_collections_share: 0,
    total_expenses_share: 0,
    net_amount: 0,
    total_area_owned: 0,
  };

  return (
    <div className="space-y-4 pb-4">
      {/* Total Financial Summary (All Buildings) - Always Visible */}
      {!selectedBuildingId && (
        <>
          <Card className={`bg-gradient-to-br from-blue-600/30 via-blue-500/20 to-blue-600/30 border-2 border-blue-500/40 shadow-lg shadow-blue-500/20 transition-all duration-500`}>
            <CardContent className="p-6">
              <div className="text-center mb-4 relative">
                <p className="text-sm text-blue-200 mb-1 font-medium">إجمالي صافي المبلغ (جميع المباني)</p>
                <p className={`text-3xl md:text-4xl font-extrabold transition-all duration-300 ${
                  totalSummary.net_amount >= 0 ? 'text-blue-300' : 'text-orange-300'
                }`}>
                  {formatCurrency(Math.abs(totalSummary.net_amount))} د.ع
                </p>
                {totalSummary.net_amount >= 0 ? (
                  <div className="flex items-center justify-center gap-2 mt-2">
                    <TrendingUp className="h-5 w-5 text-blue-300" />
                    <p className="text-sm text-blue-200">إجمالي الأرباح</p>
                  </div>
                ) : (
                  <div className="flex items-center justify-center gap-2 mt-2">
                    <TrendingDown className="h-5 w-5 text-orange-300" />
                    <p className="text-sm text-orange-200">إجمالي الخسارة</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Total Collections and Expenses */}
          <div className="grid grid-cols-2 gap-3">
            <Card className="bg-gradient-to-br from-emerald-500/20 to-emerald-600/10 border-emerald-500/30">
              <CardContent className="p-4">
                <p className="text-xs text-gray-300 mb-1">إجمالي المجموعات</p>
                <p className="text-2xl font-bold text-emerald-400">
                  {formatCurrency(totalSummary.total_collections_share)} د.ع
                </p>
              </CardContent>
            </Card>
            <Card className="bg-gradient-to-br from-red-500/20 to-red-600/10 border-red-500/30">
              <CardContent className="p-4">
                <p className="text-xs text-gray-300 mb-1">إجمالي المصروفات</p>
                <p className="text-2xl font-bold text-red-400">
                  {formatCurrency(totalSummary.total_expenses_share)} د.ع
                </p>
              </CardContent>
            </Card>
          </div>

          {(totalSummary.cancellation_refunds_share ?? 0) > 0 && (
            <Card className="bg-gradient-to-br from-amber-500/15 to-amber-600/10 border-amber-500/30">
              <CardContent className="p-4">
                <p className="text-xs text-amber-200/90 mb-1">استرداد فسخ عقد (حصتك)</p>
                <p className="text-[10px] text-amber-100/70 mb-2">ليست من المصاريف التشغيلية</p>
                <p className="text-xl font-bold text-amber-300">
                  {formatCurrency(totalSummary.cancellation_refunds_share ?? 0)} د.ع
                </p>
              </CardContent>
            </Card>
          )}

          <div className="text-center py-8">
            <p className="text-gray-400 text-sm">اختر مبنى لعرض التفاصيل</p>
          </div>
        </>
      )}

      {/* Building-Specific Financial Summary - When Building Selected */}
      {selectedBuildingId && financialSummary && (
        <>
          {/* Total Summary Header */}
          <Card className="bg-gradient-to-br from-blue-600/20 via-blue-500/10 to-blue-600/20 border border-blue-500/30">
            <CardContent className="p-4">
              <div className="text-center">
                <p className="text-xs text-blue-300 mb-2 font-medium">إجمالي (جميع المباني)</p>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <p className="text-gray-400">المجموعات</p>
                    <p className="text-blue-300 font-bold">{formatCurrency(totalSummary.total_collections_share)} د.ع</p>
                  </div>
                  <div>
                    <p className="text-gray-400">المصروفات</p>
                    <p className="text-red-300 font-bold">{formatCurrency(totalSummary.total_expenses_share)} د.ع</p>
                  </div>
                </div>
                {(totalSummary.cancellation_refunds_share ?? 0) > 0 && (
                  <p className="text-[11px] text-amber-200/90 mt-2">
                    استرداد فسخ عقد (حصتك): {formatCurrency(totalSummary.cancellation_refunds_share ?? 0)} د.ع
                    <span className="text-amber-100/60"> — ليست من المصاريف</span>
                  </p>
                )}
                <p className="text-sm text-blue-200 mt-2 font-bold">
                  صافي: {formatCurrency(totalSummary.net_amount)} د.ع
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Main Financial Summary - Large and Attractive with Animation */}
          <Card className={`bg-gradient-to-br from-emerald-600/30 via-emerald-500/20 to-emerald-600/30 border-2 border-emerald-500/40 shadow-lg shadow-emerald-500/20 transition-all duration-500 ${
            isAnimating ? 'scale-105 ring-4 ring-emerald-500/50 animate-pulse' : ''
          }`}>
            <CardContent className="p-6">
              <div className="text-center mb-4 relative">
                <p className="text-sm text-emerald-200 mb-1 font-medium">صافي المبلغ الشهري (هذا المبنى)</p>
            <div className={`relative inline-block ${isAnimating ? '' : ''}`}>
              <p className={`text-4xl md:text-5xl font-extrabold transition-all duration-300 ${
                summary.net_amount >= 0 ? 'text-emerald-300' : 'text-orange-300'
              } ${isAnimating ? 'scale-110' : ''}`}>
                {formatCurrency(Math.abs(displayNetAmount))} د.ع
              </p>
              {isAnimating && netAmountIncrease && netAmountIncrease > 0 && (
                <>
                  <div className="absolute -top-3 -right-3 animate-bounce z-10">
                    <div className="w-8 h-8 bg-emerald-400 rounded-full flex items-center justify-center shadow-lg">
                      <TrendingUp className="h-5 w-5 text-white" />
                    </div>
                  </div>
                  <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 animate-bounce z-10">
                    <div className="bg-emerald-500 text-white px-3 py-1.5 rounded-full text-sm font-bold shadow-lg whitespace-nowrap">
                      +{formatCurrency(netAmountIncrease)} د.ع
                    </div>
                  </div>
                </>
              )}
            </div>
            {summary.net_amount >= 0 ? (
              <div className="flex items-center justify-center gap-2 mt-2">
                <TrendingUp className={`h-5 w-5 text-emerald-300 ${isAnimating ? 'animate-bounce' : ''}`} />
                <p className="text-sm text-emerald-200">أرباح</p>
                {isAnimating && netAmountIncrease && netAmountIncrease > 0 && (
                  <span className="text-xs text-emerald-300 animate-pulse font-bold">
                    ↑ زيادة {formatCurrency(netAmountIncrease)} د.ع!
                  </span>
                )}
              </div>
            ) : (
              <div className="flex items-center justify-center gap-2 mt-2">
                <TrendingDown className="h-5 w-5 text-orange-300" />
                <p className="text-sm text-orange-200">خسارة</p>
              </div>
            )}
              </div>
            </CardContent>
          </Card>

          {/* Financial Breakdown Cards */}
          <div className="space-y-3">
        {/* Collections Share */}
        <Card className="bg-gradient-to-br from-emerald-500/20 to-emerald-600/10 border-emerald-500/30 shadow-md">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="flex-1">
                <p className="text-sm text-gray-300 mb-1 font-medium">حصيلة المجموعات</p>
                <p className="text-3xl font-bold text-emerald-400">
                  {formatCurrency(summary.total_collections_share)} د.ع
                </p>
              </div>
              <div className="w-16 h-16 rounded-full bg-emerald-500/20 flex items-center justify-center shadow-lg">
                <DollarSign className="h-8 w-8 text-emerald-400" />
              </div>
            </div>
            {/* Progress Bar */}
            {(summary.total_collections_share + summary.total_expenses_share) > 0 && (
              <div className="w-full bg-gray-700/50 rounded-full h-2 overflow-hidden">
                <div
                  className="bg-emerald-400 h-2 rounded-full transition-all duration-500"
                  style={{
                    width: `${(summary.total_collections_share / (summary.total_collections_share + summary.total_expenses_share)) * 100}%`
                  }}
                />
              </div>
            )}
          </CardContent>
        </Card>

        {/* Expenses Share */}
        <Card className="bg-gradient-to-br from-red-500/20 to-red-600/10 border-red-500/30 shadow-md">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="flex-1">
                <p className="text-sm text-gray-300 mb-1 font-medium">حصيلة المصروفات</p>
                <p className="text-3xl font-bold text-red-400">
                  {formatCurrency(summary.total_expenses_share)} د.ع
                </p>
              </div>
              <div className="w-16 h-16 rounded-full bg-red-500/20 flex items-center justify-center shadow-lg">
                <TrendingDown className="h-8 w-8 text-red-400" />
              </div>
            </div>
            {/* Progress Bar */}
            {(summary.total_collections_share + summary.total_expenses_share) > 0 && (
              <div className="w-full bg-gray-700/50 rounded-full h-2 overflow-hidden">
                <div
                  className="bg-red-400 h-2 rounded-full transition-all duration-500"
                  style={{
                    width: `${(summary.total_expenses_share / (summary.total_collections_share + summary.total_expenses_share)) * 100}%`
                  }}
                />
              </div>
            )}
            {(summary.cancellation_refunds_share ?? 0) > 0 && (
              <p className="text-xs text-amber-200/90 mt-3 text-right">
                استرداد فسخ عقد (حصتك): {formatCurrency(summary.cancellation_refunds_share ?? 0)} د.ع
                <span className="text-amber-100/60"> — ليست من المصاريف</span>
              </p>
            )}
          </CardContent>
        </Card>

        {/* Owner Share Area */}
        <Card className="bg-gradient-to-br from-purple-500/20 to-purple-600/10 border-purple-500/30 shadow-md">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm text-gray-300 mb-1 font-medium">المساحة المملوكة</p>
                <p className="text-3xl font-bold text-purple-400">
                  {Number(summary.total_area_owned || 0).toFixed(2)} م²
                </p>
                {summary.total_area_owned > 0 && summary.total_collections_share > 0 && (
                  <p className="text-xs text-gray-400 mt-1">
                    {formatCurrency(summary.total_collections_share / summary.total_area_owned)} د.ع/م²
                  </p>
                )}
              </div>
              <div className="w-16 h-16 rounded-full bg-purple-500/20 flex items-center justify-center shadow-lg">
                <Ruler className="h-8 w-8 text-purple-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Pending Advances */}
        {advancesSummary && (advancesSummary.total_pending_loans > 0 || advancesSummary.total_pending_debts > 0) && (
          <Card className="bg-gradient-to-br from-orange-900/40 to-orange-800/40 border-orange-700/50 shadow-md">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Banknote className="h-5 w-5 text-orange-400" />
                  <span className="text-sm text-orange-200 font-medium">السلف المعلقة</span>
                </div>
              </div>
              <div className="space-y-2">
                {advancesSummary.total_pending_loans > 0 && (
                  <div className="flex justify-between items-center">
                    <p className="text-xs text-orange-300">سلف مستلمة:</p>
                    <p className="text-xl font-bold text-orange-400">
                      {formatCurrency(advancesSummary.total_pending_loans)} د.ع
                    </p>
                  </div>
                )}
                {advancesSummary.total_pending_debts > 0 && (
                  <div className="flex justify-between items-center">
                    <p className="text-xs text-emerald-300">ديون مستحقة:</p>
                    <p className="text-xl font-bold text-emerald-400">
                      {formatCurrency(advancesSummary.total_pending_debts)} د.ع
                    </p>
                  </div>
                )}
                {advancesSummary.pending_advances_count > 0 && (
                  <p className="text-xs text-orange-300 mt-2">
                    {advancesSummary.pending_advances_count} معاملة معلقة
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        )}
          </div>
        </>
      )}

      {/* Quick Stats Grid - Always Show (filtered by building if selected) */}
      {selectedBuildingId && (
        <div className="grid grid-cols-2 gap-3">
          <Card className="bg-gray-800/60 border-gray-700/50">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-400 mb-1">المباني</p>
                  <p className="text-xl font-bold text-white">{totalBuildings}</p>
                </div>
                <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center">
                  <Building2 className="w-5 h-5 text-blue-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gray-800/60 border-gray-700/50">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-400 mb-1">إجمالي الوحدات</p>
                  <p className="text-xl font-bold text-white">{totalUnits}</p>
                </div>
                <div className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center">
                  <Home className="w-5 h-5 text-green-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gray-800/60 border-gray-700/50">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-400 mb-1">وحدات مشغولة</p>
                  <p className="text-xl font-bold text-green-400">{occupiedUnits}</p>
                </div>
                <div className="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center">
                  <Users className="w-5 h-5 text-emerald-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gray-800/60 border-gray-700/50">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-400 mb-1">نسبة الإشغال</p>
                  <p className="text-xl font-bold text-white">
                    {totalUnits > 0 ? Math.round((occupiedUnits / totalUnits) * 100) : 0}%
                  </p>
                </div>
                <div className="w-10 h-10 rounded-full bg-purple-500/20 flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-purple-400" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

