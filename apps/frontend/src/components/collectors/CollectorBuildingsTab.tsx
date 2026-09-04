'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { collectorApi } from '../../lib/api';
import { Card, CardContent } from '../ui/card';
import { 
  Building2, 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  CheckCircle,
  Wallet,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import { FullPageLoading } from '../ui/UnifiedLoadingSystem';
import { BuildingStats } from '../../types';
import { useIsMobile } from '../../hooks/useMediaQuery';
import { useSocket } from '../../hooks/useSocket';
import { 
  MetricTile, 
  SectionCard, 
  StatBadge, 
  StatusPill, 
  ProgressBar,
  EmptyState
} from './design-primitives';
import { formatCurrency, formatNumber } from '../../utils/formatters';
import { cn } from '../../lib/utils';

interface CollectorBuildingsTabProps {
  collectorId: string;
  month: number;
  year: number;
}

export default function CollectorBuildingsTab({
  collectorId,
  month,
  year,
}: CollectorBuildingsTabProps) {
  const isMobile = useIsMobile();
  const queryClient = useQueryClient();
  const { socket, isConnected, on } = useSocket();
  const { data: buildingStats = [], isLoading } = useQuery<BuildingStats[]>({
    queryKey: ['collector-building-stats', collectorId, month, year],
    queryFn: () => collectorApi.getCollectorBuildingStats(collectorId, month, year),
  });

  // Set up socket listeners for real-time updates
  useEffect(() => {
    if (!socket || !isConnected) return;

    const unsubscribePayment = on('payment_recorded', (data: any) => {
      if (data.collector_id === collectorId && data.month === month && data.year === year) {
        queryClient.invalidateQueries({ queryKey: ['collector-building-stats', collectorId, month, year] });
      }
    });

    const unsubscribeExpenseApproved = on('expense_approved', (data: any) => {
      if (data.collector_id === collectorId) {
        queryClient.invalidateQueries({ queryKey: ['collector-building-stats', collectorId, month, year] });
      }
    });

    const unsubscribeLeaseCreated = on('lease_created', (data: any) => {
      if (data.collector_ids && data.collector_ids.includes(collectorId)) {
        queryClient.invalidateQueries({ queryKey: ['collector-building-stats', collectorId, month, year] });
        queryClient.invalidateQueries({ queryKey: ['collector-dashboard', collectorId, month, year] });
      }
    });

    return () => {
      unsubscribePayment();
      unsubscribeExpenseApproved();
      unsubscribeLeaseCreated();
    };
  }, [socket, isConnected, on, queryClient, collectorId, month, year]);

  if (isLoading) {
    return <FullPageLoading text="جاري تحميل إحصائيات المباني..." />;
  }

  const totalExpected = buildingStats.reduce((sum, stat) => sum + stat.expected_rent, 0);
  const totalCollected = buildingStats.reduce((sum, stat) => sum + stat.collected_amount, 0);
  const totalExpenses = buildingStats.reduce((sum, stat) => sum + stat.expenses, 0);
  const totalNetRevenue = buildingStats.reduce((sum, stat) => sum + stat.net_revenue, 0);
  const overallRate = totalExpected > 0 ? (totalCollected / totalExpected) * 100 : 0;

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.08 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 16 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.3, ease: 'easeOut' as const }
    }
  };

  if (isMobile) {
    return (
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="space-y-4"
      >
        {/* Summary */}
        <motion.div variants={itemVariants} className="grid grid-cols-2 gap-2">
          <Card className="bg-gradient-to-br from-sky-500/10 to-sky-500/5 border-sky-500/20">
            <CardContent className="p-3">
              <div className="text-[10px] text-sky-400 mb-1 font-medium">المتوقع</div>
              <div className="text-lg font-bold text-slate-900 tabular-nums">{formatCurrency(totalExpected)} <span className="text-xs text-slate-400">د.ع</span></div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-emerald-500/10 to-emerald-500/5 border-emerald-500/20">
            <CardContent className="p-3">
              <div className="text-[10px] text-emerald-400 mb-1 font-medium">المحصّل</div>
              <div className="text-lg font-bold text-slate-900 tabular-nums">{formatCurrency(totalCollected)} <span className="text-xs text-slate-400">د.ع</span></div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-rose-500/10 to-rose-500/5 border-rose-500/20">
            <CardContent className="p-3">
              <div className="text-[10px] text-rose-400 mb-1 font-medium">المصروفات</div>
              <div className="text-lg font-bold text-slate-900 tabular-nums">{formatCurrency(totalExpenses)} <span className="text-xs text-slate-400">د.ع</span></div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-violet-500/10 to-violet-500/5 border-violet-500/20">
            <CardContent className="p-3">
              <div className="text-[10px] text-violet-400 mb-1 font-medium">صافي الإيرادات</div>
              <div className="text-lg font-bold text-slate-900 tabular-nums">{formatCurrency(totalNetRevenue)} <span className="text-xs text-slate-400">د.ع</span></div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Building Cards */}
        {buildingStats.length === 0 ? (
          <motion.div variants={itemVariants}>
          <Card className="bg-white border-slate-200">
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 rounded-2xl bg-slate-700/50 flex items-center justify-center mx-auto mb-4">
                  <Building2 className="w-8 h-8 text-slate-500" />
                </div>
                <h3 className="text-base font-semibold text-slate-900 mb-2">لا توجد مباني</h3>
                <p className="text-sm text-slate-400">لا توجد مباني مخصصة لهذا المحصل</p>
              </CardContent>
            </Card>
          </motion.div>
        ) : (
          <div className="space-y-3">
            {buildingStats.map((stat, index) => (
              <motion.div
                key={stat.building_id}
                variants={itemVariants}
              >
                <Card className="bg-white border-slate-200 overflow-hidden">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3 mb-4">
                      <div className={cn(
                        'w-12 h-12 rounded-xl flex items-center justify-center',
                        stat.collection_rate >= 100 ? 'bg-emerald-500/20' :
                        stat.collection_rate >= 80 ? 'bg-amber-500/20' : 'bg-rose-500/20'
                      )}>
                        <Building2 className={cn(
                          'w-6 h-6',
                          stat.collection_rate >= 100 ? 'text-emerald-400' :
                          stat.collection_rate >= 80 ? 'text-amber-400' : 'text-rose-400'
                        )} />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-base font-bold text-slate-900">{stat.building_name_ar}</h3>
                        <p className="text-xs text-slate-400">نسبة التحصيل: {stat.collection_rate.toFixed(1)}%</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 mb-3">
                      <div className="p-2.5 bg-sky-500/10 rounded-lg border border-sky-500/20">
                        <span className="text-[10px] text-sky-400 block mb-0.5">المتوقع</span>
                        <span className="text-sm font-bold text-slate-900 tabular-nums">
                          {formatCurrency(stat.expected_rent)} د.ع
                        </span>
                      </div>
                      <div className="p-2.5 bg-emerald-500/10 rounded-lg border border-emerald-500/20">
                        <span className="text-[10px] text-emerald-400 block mb-0.5">المحصّل</span>
                        <span className="text-sm font-bold text-slate-900 tabular-nums">
                          {formatCurrency(stat.collected_amount)} د.ع
                        </span>
                      </div>
                      <div className="p-2.5 bg-rose-500/10 rounded-lg border border-rose-500/20">
                        <span className="text-[10px] text-rose-400 block mb-0.5">المصروفات</span>
                        <span className="text-sm font-bold text-slate-900 tabular-nums">
                          {formatCurrency(stat.expenses)} د.ع
                        </span>
                      </div>
                      <div className="p-2.5 bg-violet-500/10 rounded-lg border border-violet-500/20">
                        <span className="text-[10px] text-violet-400 block mb-0.5">الصافي</span>
                        <span className="text-sm font-bold text-slate-900 tabular-nums">
                          {formatCurrency(stat.net_revenue)} د.ع
                        </span>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-700">
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-[10px] text-slate-400">نسبة التحصيل</span>
                        <span className="text-xs font-semibold text-slate-900 tabular-nums">
                          {stat.collection_rate.toFixed(1)}%
                        </span>
                      </div>
                      <div className="w-full bg-slate-700 rounded-full h-2 overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${Math.min(stat.collection_rate, 100)}%` }}
                          transition={{ duration: 0.6, delay: index * 0.1 }}
                          className={cn(
                            'h-full rounded-full',
                            stat.collection_rate >= 100 ? 'bg-emerald-500' :
                            stat.collection_rate >= 80 ? 'bg-amber-500' : 'bg-rose-500'
                          )}
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    );
  }

  // Desktop Layout
  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      {/* Summary Metrics */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <MetricTile
          label="إجمالي الإيجار المتوقع"
          value={`${formatCurrency(totalExpected)} د.ع`}
          icon={<TrendingUp className="w-5 h-5" />}
          tone="info"
          hint={`${buildingStats.length} مبنى`}
        />
        <MetricTile
          label="إجمالي المحصّل"
          value={`${formatCurrency(totalCollected)} د.ع`}
          icon={<DollarSign className="w-5 h-5" />}
          tone="success"
          trend={{ 
            value: `${overallRate.toFixed(1)}%`, 
            direction: overallRate >= 80 ? 'up' : 'down' 
          }}
        />
        <MetricTile
          label="إجمالي المصروفات"
          value={`${formatCurrency(totalExpenses)} د.ع`}
          icon={<TrendingDown className="w-5 h-5" />}
          tone="warning"
        />
        <MetricTile
          label="صافي الإيرادات"
          value={`${formatCurrency(totalNetRevenue)} د.ع`}
          icon={<Wallet className="w-5 h-5" />}
          tone="accent"
          hint="بعد خصم المصروفات"
        />
      </motion.div>

      {/* Building Cards */}
      {buildingStats.length === 0 ? (
        <motion.div variants={itemVariants}>
          <EmptyState
            icon={<Building2 className="w-10 h-10" />}
            title="لا توجد مباني"
            description="لا توجد مباني مخصصة لهذا المحصل"
          />
        </motion.div>
      ) : (
        <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {buildingStats.map((stat, index) => (
            <motion.div
              key={stat.building_id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.08 }}
            >
              <SectionCard
                title={stat.building_name_ar}
                icon={<Building2 className="w-5 h-5" />}
                description="ملخص الأداء الشهري"
              >
                {/* Performance Badge */}
                <div className="flex items-center justify-between mb-4">
                  <StatusPill 
                    tone={
                      stat.collection_rate >= 100 ? 'success' : 
                      stat.collection_rate >= 80 ? 'warning' : 'danger'
                    }
                  >
                    {stat.collection_rate >= 100 ? (
                      <CheckCircle className="w-3 h-3" />
                    ) : stat.collection_rate >= 80 ? (
                      <ArrowUpRight className="w-3 h-3" />
                    ) : (
                      <ArrowDownRight className="w-3 h-3" />
                    )}
                    نسبة التحصيل {stat.collection_rate.toFixed(1)}%
                  </StatusPill>
                  <span className="text-sm font-semibold text-violet-600 tabular-nums">
                    صافي {formatCurrency(stat.net_revenue)} د.ع
                  </span>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-2 gap-3 mb-4">
                  <StatBadge label="الإيجار المتوقع" value={`${formatCurrency(stat.expected_rent)} د.ع`} />
                  <StatBadge label="المحصّل" value={`${formatCurrency(stat.collected_amount)} د.ع`} />
                  <StatBadge label="المصروفات" value={`${formatCurrency(stat.expenses)} د.ع`} />
                  <StatBadge label="صافي الإيراد" value={`${formatCurrency(stat.net_revenue)} د.ع`} />
                </div>

                {/* Progress Bar */}
                <div>
                  <div className="flex items-center justify-between mb-2 text-sm">
                    <span className="text-slate-600">تقدم التحصيل</span>
                    <span className="font-semibold text-slate-900 tabular-nums">{stat.collection_rate.toFixed(1)}%</span>
                  </div>
                  <ProgressBar value={stat.collection_rate} size="md" />
                </div>
              </SectionCard>
            </motion.div>
          ))}
        </motion.div>
      )}
    </motion.div>
  );
}
