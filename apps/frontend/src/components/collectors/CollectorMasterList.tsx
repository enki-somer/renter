'use client';

import { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, 
  User, 
  DollarSign, 
  TrendingUp, 
  CheckCircle, 
  XCircle, 
  Trash2, 
  Edit, 
  Building2,
  Users,
  ChevronLeft
} from 'lucide-react';
import { Collector } from '../../types';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { SectionCard, StatusPill, ProgressBar, FilterChip, Badge } from './design-primitives';
import { animation, toneMap } from './tokens';
import { cn } from '../../lib/utils';

interface CollectorMasterListProps {
  collectors: Collector[];
  selectedCollectorId: string | null;
  onSelectCollector: (collectorId: string) => void;
  onEditCollector: (collector: Collector) => void;
  onDeleteCollector: (collector: Collector) => void;
  searchTerm: string;
  onSearchChange: (term: string) => void;
  selectedMonth: number;
  selectedYear: number;
}

export default function CollectorMasterList({
  collectors,
  selectedCollectorId,
  onSelectCollector,
  onEditCollector,
  onDeleteCollector,
  searchTerm,
  onSearchChange,
  selectedMonth,
  selectedYear,
}: CollectorMasterListProps) {
  const formatCurrency = (amount: number | undefined): string => {
    if (amount === undefined || amount === null || isNaN(amount)) return '0';
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(Math.round(amount));
  };

  const filteredCollectors = useMemo(() => {
    return collectors.filter((collector) =>
      collector.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      collector.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      collector.phone?.includes(searchTerm) ||
      collector.buildings?.some((b) => b.name_ar.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  }, [collectors, searchTerm]);

  const calculateCollectionRate = (collector: Collector): number => {
    if (!collector.total_expected_collection || collector.total_expected_collection === 0) {
      return 0;
    }
    const collected = collector.total_collections_amount || 0;
    return (collected / collector.total_expected_collection) * 100;
  };

  // Calculate summary stats
  const summaryStats = useMemo(() => {
    const total = collectors.length;
    const active = collectors.filter(c => c.status === 'active').length;
    const totalExpected = collectors.reduce((sum, c) => sum + (Number(c.total_expected_collection) || 0), 0);
    const totalCollected = collectors.reduce((sum, c) => sum + (Number(c.total_collections_amount) || 0), 0);
    return { total, active, totalExpected, totalCollected };
  }, [collectors]);

  return (
    <div className="w-full md:w-[420px] h-full flex flex-col bg-gradient-to-b from-slate-50/80 to-white border-l border-slate-200/80">
      {/* Header Section */}
      <div className="flex-shrink-0 p-5 border-b border-slate-200/60 bg-white/80 backdrop-blur-sm">
        {/* Title Row */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-violet-500 to-violet-600 flex items-center justify-center shadow-lg shadow-violet-500/25">
              <Users className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">المحصلين</h2>
              <p className="text-xs text-slate-500">
                {summaryStats.active} نشط من {summaryStats.total}
              </p>
            </div>
          </div>
          <div className="text-left">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-medium">
              <TrendingUp className="w-3 h-3" />
              {selectedMonth}/{selectedYear}
            </span>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 gap-2 mb-4">
          <div className="px-3 py-2.5 rounded-xl bg-gradient-to-br from-emerald-50 to-emerald-50/50 border border-emerald-100">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-emerald-600 mb-0.5">المحصّل</p>
            <div className="flex items-baseline gap-1 flex-wrap">
              <p className="text-base font-bold text-emerald-700 tabular-nums break-words">{formatCurrency(summaryStats.totalCollected)}</p>
              <span className="text-xs font-normal text-emerald-600">د.ع</span>
            </div>
          </div>
          <div className="px-3 py-2.5 rounded-xl bg-gradient-to-br from-sky-50 to-sky-50/50 border border-sky-100">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-sky-600 mb-0.5">المتوقع</p>
            <div className="flex items-baseline gap-1 flex-wrap">
              <p className="text-base font-bold text-sky-700 tabular-nums break-words">{formatCurrency(summaryStats.totalExpected)}</p>
              <span className="text-xs font-normal text-sky-600">د.ع</span>
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
          <Input
            type="text"
            placeholder="ابحث عن محصل..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pr-10 h-10 bg-white border-slate-200 focus:border-violet-300 focus:ring-violet-200 rounded-xl text-sm"
            dir="rtl"
          />
        </div>

        {/* Results Count */}
        <div className="flex items-center justify-between mt-3 text-xs text-slate-500">
          <span>عرض {filteredCollectors.length} من {collectors.length}</span>
        </div>
      </div>

      {/* Collectors List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        <AnimatePresence mode="popLayout">
          {filteredCollectors.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center py-12 text-slate-400"
            >
              <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mb-3">
                <User className="w-8 h-8 text-slate-300" />
              </div>
              <p className="text-sm font-medium text-slate-600">لا توجد نتائج</p>
              <p className="text-xs text-slate-400 mt-1">جرب تغيير البحث</p>
            </motion.div>
          ) : (
            filteredCollectors.map((collector, index) => {
              const isSelected = collector.id === selectedCollectorId;
              const collectionRate = calculateCollectionRate(collector);
              const isOverTarget = collectionRate >= 100;
              const isNearTarget = collectionRate >= 80;

              return (
                <motion.div
                  key={collector.id}
                  layout
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ 
                    duration: 0.25,
                    delay: index * 0.03,
                    ease: [0.4, 0, 0.2, 1]
                  }}
                  whileHover={{ y: -2 }}
                  className={cn(
                    'group relative cursor-pointer overflow-hidden rounded-2xl border transition-all duration-200',
                    isSelected
                      ? 'border-violet-300 bg-gradient-to-br from-violet-50 via-white to-sky-50/30 shadow-lg shadow-violet-500/10 ring-1 ring-violet-200/50'
                      : 'border-slate-200/80 bg-white hover:border-slate-300 hover:shadow-md'
                  )}
                  onClick={() => onSelectCollector(collector.id)}
                >
                  <div className="p-4">
                    {/* Header Row */}
                    <div className="flex items-start gap-3 mb-3">
                      {/* Avatar */}
                      <div
                        className={cn(
                          'w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm transition-all duration-200',
                          isSelected
                            ? 'bg-gradient-to-br from-violet-500 to-violet-600 text-white shadow-violet-500/30'
                            : 'bg-gradient-to-br from-slate-100 to-slate-50 text-slate-500 border border-slate-200/60'
                        )}
                      >
                        <User className="w-5 h-5" />
                      </div>

                      {/* Name & Status */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <h3 className={cn(
                            'font-bold text-base truncate transition-colors',
                            isSelected ? 'text-violet-900' : 'text-slate-900'
                          )}>
                            {collector.name}
                          </h3>
                          <StatusPill 
                            tone={collector.status === 'active' ? 'success' : 'neutral'}
                            size="sm"
                          >
                            {collector.status === 'active' ? 'نشط' : 'غير نشط'}
                          </StatusPill>
                        </div>
                        
                        {/* Username & Buildings */}
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <span className="truncate">{collector.username}</span>
                          {collector.buildings && collector.buildings.length > 0 && (
                            <>
                              <span className="text-slate-300">•</span>
                              <span className="inline-flex items-center gap-1">
                                <Building2 className="w-3 h-3" />
                                {collector.buildings.length}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Metrics */}
                    <div className="grid grid-cols-2 gap-2 mb-3">
                      <div className="px-3 py-2 rounded-lg bg-slate-50/80 border border-slate-100">
                        <div className="flex items-center gap-1.5 mb-0.5">
                          <DollarSign className="w-3 h-3 text-emerald-500" />
                          <span className="text-[10px] font-medium text-slate-500">محصّل</span>
                        </div>
                        <div className="flex items-baseline gap-1 flex-wrap">
                          <span className="text-sm font-bold text-emerald-700 tabular-nums break-words">
                            {formatCurrency(Number(collector.total_collections_amount) || 0)}
                          </span>
                          <span className="text-[10px] font-normal text-slate-400">د.ع</span>
                        </div>
                      </div>
                      <div className="px-3 py-2 rounded-lg bg-slate-50/80 border border-slate-100">
                        <div className="flex items-center gap-1.5 mb-0.5">
                          <TrendingUp className="w-3 h-3 text-sky-500" />
                          <span className="text-[10px] font-medium text-slate-500">متوقع</span>
                        </div>
                        <div className="flex items-baseline gap-1 flex-wrap">
                          <span className="text-sm font-bold text-sky-700 tabular-nums break-words">
                            {formatCurrency(Number(collector.total_expected_collection) || 0)}
                          </span>
                          <span className="text-[10px] font-normal text-slate-400">د.ع</span>
                        </div>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-500">نسبة التحصيل</span>
                        <span className={cn(
                          'font-bold tabular-nums',
                          isOverTarget ? 'text-emerald-600' : isNearTarget ? 'text-amber-600' : 'text-rose-600'
                        )}>
                          {collectionRate.toFixed(1)}%
                        </span>
                      </div>
                      <ProgressBar value={collectionRate} size="sm" animate={false} />
                    </div>
                  </div>

                  {/* Hover Actions */}
                  <div className={cn(
                    'absolute top-3 left-3 flex gap-1 transition-all duration-200',
                    'opacity-0 group-hover:opacity-100 translate-x-2 group-hover:translate-x-0'
                  )}>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        onEditCollector(collector);
                      }}
                      className="h-8 w-8 p-0 rounded-lg bg-white/90 border border-slate-200 shadow-sm hover:bg-sky-50 hover:border-sky-200 hover:text-sky-600"
                      title="تعديل"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteCollector(collector);
                      }}
                      className="h-8 w-8 p-0 rounded-lg bg-white/90 border border-slate-200 shadow-sm hover:bg-rose-50 hover:border-rose-200 hover:text-rose-600"
                      title="حذف"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>

                  {/* Selected Indicator */}
                  {isSelected && (
                    <motion.div
                      layoutId="selectedIndicator"
                      className="absolute right-0 top-1/2 -translate-y-1/2 w-1 h-12 bg-gradient-to-b from-violet-500 to-violet-600 rounded-l-full"
                      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                    />
                  )}
                </motion.div>
              );
            })
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
