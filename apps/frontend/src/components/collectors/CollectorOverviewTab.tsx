'use client';

import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Collector } from '../../types';
import { collectorApi } from '../../lib/api';
import { Card, CardContent } from '../ui/card';
import { 
  DollarSign, 
  TrendingUp, 
  Building2, 
  FileText, 
  CheckCircle, 
  Clock,
  User,
  Wallet,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import { FullPageLoading } from '../ui/UnifiedLoadingSystem';
import { useIsMobile } from '../../hooks/useMediaQuery';
import { formatCurrency, formatNumber } from '../../utils/formatters';
import { 
  MetricTile, 
  SectionCard, 
  StatusPill, 
  StatBadge, 
  ProgressRing,
  ProgressBar,
  AnimatedCounter
} from './design-primitives';
import { cn } from '../../lib/utils';

interface CollectorOverviewTabProps {
  collector: Collector;
  month: number;
  year: number;
}

export default function CollectorOverviewTab({
  collector,
  month,
  year,
}: CollectorOverviewTabProps) {
  const isMobile = useIsMobile();
  const { data: stats } = useQuery({
    queryKey: ['collector-stats', collector.id, month, year],
    queryFn: () => collectorApi.getStats(collector.id, month, year),
  });

  const expectedCollection = collector.total_expected_collection || 0;
  const collectedAmount = stats?.total_collections_amount || 0;
  const remainingAmount = expectedCollection - collectedAmount;
  const collectionRate = expectedCollection > 0 ? (collectedAmount / expectedCollection) * 100 : 0;
  const collectionCount = stats?.total_collections_count || 0;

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
        {/* Hero Progress Ring */}
        <motion.div variants={itemVariants}>
          <Card className="bg-gradient-to-br from-slate-800 via-slate-800 to-slate-900 border-slate-700/50 overflow-hidden">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <p className="text-xs text-slate-400 mb-1 font-medium">نسبة التحصيل</p>
                  <p className="text-3xl font-bold text-white mb-1 tabular-nums">
                    {collectionRate.toFixed(1)}%
                  </p>
                  <p className="text-xs text-slate-500">
                    {formatNumber(collectionCount)} تحصيل هذا الشهر
                  </p>
                </div>
                <div className="relative">
                  <svg width="80" height="80" className="transform -rotate-90">
                    <circle
                      cx="40"
                      cy="40"
                      r="32"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="8"
                      className="text-slate-700"
                    />
                    <motion.circle
                      cx="40"
                      cy="40"
                      r="32"
                      fill="none"
                      stroke={collectionRate >= 100 ? '#10B981' : collectionRate >= 80 ? '#F59E0B' : '#EF4444'}
                      strokeWidth="8"
                      strokeLinecap="round"
                      strokeDasharray={201}
                      initial={{ strokeDashoffset: 201 }}
                      animate={{ strokeDashoffset: 201 - (Math.min(collectionRate, 100) / 100) * 201 }}
                      transition={{ duration: 1, ease: [0.4, 0, 0.2, 1] }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <CheckCircle className={cn(
                      'w-6 h-6',
                      collectionRate >= 100 ? 'text-emerald-400' : 
                      collectionRate >= 80 ? 'text-amber-400' : 'text-rose-400'
                    )} />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Key Metrics Grid */}
        <motion.div variants={itemVariants} className="grid grid-cols-2 gap-3">
          <Card className="bg-gradient-to-br from-sky-500/10 to-sky-500/5 border-sky-500/20 backdrop-blur-sm">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-sky-400 mb-1">المتوقع</p>
                  <p className="text-lg font-bold text-white tabular-nums">{formatCurrency(expectedCollection)}</p>
                  <p className="text-[10px] text-slate-500 mt-0.5">د.ع</p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-sky-500/20 flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-sky-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-emerald-500/10 to-emerald-500/5 border-emerald-500/20 backdrop-blur-sm">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-emerald-400 mb-1">المحصّل</p>
                  <p className="text-lg font-bold text-white tabular-nums">{formatCurrency(collectedAmount)}</p>
                  <p className="text-[10px] text-slate-500 mt-0.5">د.ع</p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center">
                  <DollarSign className="w-5 h-5 text-emerald-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-amber-500/10 to-amber-500/5 border-amber-500/20 backdrop-blur-sm">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-amber-400 mb-1">المتبقي</p>
                  <p className="text-lg font-bold text-white tabular-nums">{formatCurrency(Math.max(remainingAmount, 0))}</p>
                  <p className="text-[10px] text-slate-500 mt-0.5">د.ع</p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center">
                  <Clock className="w-5 h-5 text-amber-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-violet-500/10 to-violet-500/5 border-violet-500/20 backdrop-blur-sm">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-violet-400 mb-1">التحصيلات</p>
                  <p className="text-lg font-bold text-white tabular-nums">{formatNumber(collectionCount)}</p>
                  <p className="text-[10px] text-slate-500 mt-0.5">إيصال</p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-violet-500/20 flex items-center justify-center">
                  <Wallet className="w-5 h-5 text-violet-400" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Progress Bar Card */}
        <motion.div variants={itemVariants}>
          <Card className="bg-slate-800/60 border-slate-700/50">
            <CardContent className="p-4">
              <h3 className="text-sm font-bold text-white mb-3">تقدم التحصيل</h3>
              <div className="space-y-3">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-slate-400">نسبة الإنجاز</span>
                    <span className="text-xs font-semibold text-white tabular-nums">
                      {collectionRate.toFixed(1)}%
                    </span>
                  </div>
                  <div className="w-full bg-slate-700 rounded-full h-2.5 overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min(collectionRate, 100)}%` }}
                      transition={{ duration: 0.8, ease: [0.4, 0, 0.2, 1] }}
                      className={cn(
                        'h-full rounded-full transition-colors',
                        collectionRate >= 100 ? 'bg-emerald-500' :
                        collectionRate >= 80 ? 'bg-amber-500' : 'bg-rose-500'
                      )}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-700">
                  <div className="text-center">
                    <div className="text-lg font-bold text-white">{formatNumber(collectionCount)}</div>
                    <div className="text-[10px] text-slate-400">التحصيلات</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg font-bold text-white">
                      {formatNumber(collector.buildings?.length || 0)}
                    </div>
                    <div className="text-[10px] text-slate-400">المباني</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg font-bold text-white">
                      {formatNumber(collector.units?.length || 0)}
                    </div>
                    <div className="text-[10px] text-slate-400">الوحدات</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Buildings Card */}
        <motion.div variants={itemVariants}>
          <Card className="bg-slate-800/60 border-slate-700/50">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-3">
                <Building2 className="w-4 h-4 text-violet-400" />
                <h3 className="text-sm font-bold text-white">المباني المخصصة</h3>
              </div>
              {collector.buildings && collector.buildings.length > 0 ? (
                <div className="space-y-2">
                  {collector.buildings.map((building) => (
                    <div
                      key={building.id}
                      className="p-2.5 bg-slate-700/50 rounded-lg border border-slate-600/50"
                    >
                      <div className="font-medium text-white text-sm">{building.name_ar}</div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-slate-400 text-sm">لا توجد مباني مخصصة</p>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Collector Info Card */}
        <motion.div variants={itemVariants}>
          <Card className="bg-slate-800/60 border-slate-700/50">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-3">
                <User className="w-4 h-4 text-violet-400" />
                <h3 className="text-sm font-bold text-white">معلومات المحصل</h3>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">اسم المستخدم:</span>
                  <span className="font-medium text-white">{collector.username}</span>
                </div>
                {collector.phone && (
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-400">الهاتف:</span>
                    <span className="font-medium text-white" dir="ltr">
                      {collector.phone}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">الحالة:</span>
                  <span className={cn(
                    'font-medium',
                    collector.status === 'active' ? 'text-emerald-400' : 'text-slate-400'
                  )}>
                    {collector.status === 'active' ? 'نشط' : 'غير نشط'}
                  </span>
                </div>
                {collector.owners && collector.owners.length > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-400">المالكون:</span>
                    <span className="font-medium text-white text-left">
                      {collector.owners.map((o) => o.name).join('، ')}
                    </span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>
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
      {/* Hero Metrics Row */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <MetricTile
          label="المتوقع"
          value={
            <span className="flex items-baseline gap-1">
              <AnimatedCounter value={expectedCollection} formatValue={formatCurrency} />
              <span className="text-sm font-normal text-slate-400">د.ع</span>
            </span>
          }
          icon={<TrendingUp className="w-5 h-5" />}
          tone="info"
          hint="إجمالي التوقعات للشهر"
        />
        <MetricTile
          label="المحصّل"
          value={
            <span className="flex items-baseline gap-1">
              <AnimatedCounter value={collectedAmount} formatValue={formatCurrency} />
              <span className="text-sm font-normal text-slate-400">د.ع</span>
            </span>
          }
          icon={<DollarSign className="w-5 h-5" />}
          tone="success"
          hint="صافي تحصيل فعلي"
          trend={{ 
            value: `${collectionRate.toFixed(1)}%`, 
            direction: collectionRate >= 80 ? 'up' : 'down' 
          }}
        />
        <MetricTile
          label="المتبقي"
          value={
            <span className="flex items-baseline gap-1">
              <AnimatedCounter value={Math.max(remainingAmount, 0)} formatValue={formatCurrency} />
              <span className="text-sm font-normal text-slate-400">د.ع</span>
            </span>
          }
          icon={<Clock className="w-5 h-5" />}
          tone={remainingAmount <= 0 ? 'success' : 'warning'}
          hint={remainingAmount <= 0 ? 'تم الإيفاء' : 'قابل للتحصيل'}
        />
        <MetricTile
          label="عدد التحصيلات"
          value={<AnimatedCounter value={collectionCount} />}
          icon={<Wallet className="w-5 h-5" />}
          tone="accent"
          hint="إجمالي الإيصالات"
        />
      </motion.div>

      {/* Main Content Grid */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Progress Section */}
        <SectionCard
          title="تقدم التحصيل"
          description="تابع الإنجاز الشهري والتحصيلات الحالية"
          icon={<TrendingUp className="w-5 h-5" />}
        >
          <div className="flex items-center gap-6">
            {/* Progress Ring */}
            <ProgressRing 
              value={collectionRate} 
              size="lg"
              tone={collectionRate >= 100 ? 'success' : collectionRate >= 80 ? 'warning' : 'danger'}
              label="التحصيل"
            />
            
            {/* Stats */}
            <div className="flex-1 space-y-3">
              <div className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-600">نسبة الإنجاز</span>
                  <span className="font-semibold text-slate-900 tabular-nums">
                    {collectionRate.toFixed(1)}%
                  </span>
                </div>
                <ProgressBar value={collectionRate} size="md" />
              </div>
              
              <div className="grid grid-cols-3 gap-3 pt-3">
                <StatBadge label="تحصيلات" value={formatNumber(collectionCount)} />
                <StatBadge label="مباني" value={formatNumber(collector.buildings?.length || 0)} />
                <StatBadge label="وحدات" value={formatNumber(collector.units?.length || 0)} />
              </div>
            </div>
          </div>
        </SectionCard>

        {/* Buildings Section */}
        <SectionCard
          title="المباني المخصصة"
          description="توزيع المباني والوحدات المرتبطة"
          icon={<Building2 className="w-5 h-5" />}
        >
          {collector.buildings && collector.buildings.length > 0 ? (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <StatBadge label="المباني" value={collector.buildings.length} />
                <StatBadge label="الوحدات" value={formatNumber(collector.units?.length || 0)} />
              </div>
              <div className="max-h-48 overflow-y-auto pr-1 space-y-2">
                {collector.buildings.map((building) => (
                  <motion.div
                    key={building.id}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex items-center gap-3 rounded-xl border border-slate-200/80 bg-gradient-to-r from-slate-50/80 to-white px-3 py-2.5"
                  >
                    <div className="h-8 w-8 rounded-lg bg-white shadow-sm border border-slate-100 flex items-center justify-center">
                      <Building2 className="w-4 h-4 text-violet-500" />
                    </div>
                    <span className="font-medium text-slate-800 text-sm">{building.name_ar}</span>
                  </motion.div>
                ))}
              </div>
            </div>
          ) : (
            <div className="py-8 text-center">
              <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center mx-auto mb-3">
                <Building2 className="w-6 h-6 text-slate-300" />
              </div>
              <p className="text-sm text-slate-500">لا توجد مباني مخصصة</p>
            </div>
          )}
        </SectionCard>

        {/* Collector Info Section */}
        <SectionCard
          title="معلومات المحصل"
          description="تفاصيل الحساب والحالة"
          icon={<FileText className="w-5 h-5" />}
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between py-2 border-b border-slate-100">
              <span className="text-sm text-slate-500">اسم المستخدم</span>
              <span className="font-semibold text-slate-900">{collector.username}</span>
            </div>
            {collector.phone && (
              <div className="flex items-center justify-between py-2 border-b border-slate-100">
                <span className="text-sm text-slate-500">الهاتف</span>
                <span className="font-semibold text-slate-900" dir="ltr">
                  {collector.phone}
                </span>
              </div>
            )}
            <div className="flex items-center justify-between py-2 border-b border-slate-100">
              <span className="text-sm text-slate-500">الحالة</span>
              <StatusPill tone={collector.status === 'active' ? 'success' : 'neutral'}>
                {collector.status === 'active' ? 'نشط' : 'غير نشط'}
              </StatusPill>
            </div>
            {collector.owners && collector.owners.length > 0 && (
              <div className="flex items-start justify-between py-2">
                <span className="text-sm text-slate-500 mt-0.5">المالكون</span>
                <div className="text-left">
                  {collector.owners.map((o, i) => (
                    <span key={o.id} className="font-semibold text-slate-900">
                      {o.name}{i < collector.owners!.length - 1 ? '، ' : ''}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </SectionCard>
      </motion.div>
    </motion.div>
  );
}
