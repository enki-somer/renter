'use client';

import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, 
  User, 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  Package, 
  CheckCircle, 
  XCircle, 
  Trash2, 
  Edit, 
  Building2, 
  Phone,
  ChevronLeft,
  Plus
} from 'lucide-react';
import { Collector } from '../../types';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { Card, CardContent } from '../ui/card';
import { formatCurrency, formatNumber } from '../../utils/formatters';
import { ProgressBar, StatusPill } from './design-primitives';
import { cn } from '../../lib/utils';
import { glassStyles } from './tokens';

interface MobileCollectorListProps {
  collectors: Collector[];
  selectedCollectorId: string | null;
  onSelectCollector: (collectorId: string) => void;
  onDeleteCollector: (collector: Collector) => void;
  onEditCollector: (collector: Collector) => void;
  onManageBuildings: (collector: Collector) => void;
  searchTerm: string;
  onSearchChange: (term: string) => void;
  selectedMonth: number;
  selectedYear: number;
  onAddClick: () => void;
}

export default function MobileCollectorList({
  collectors,
  selectedCollectorId,
  onSelectCollector,
  onDeleteCollector,
  onEditCollector,
  onManageBuildings,
  searchTerm,
  onSearchChange,
  selectedMonth,
  selectedYear,
  onAddClick,
}: MobileCollectorListProps) {
  const [swipeState, setSwipeState] = useState<{ [key: string]: { startX: number; currentX: number } }>({});

  const filteredCollectors = useMemo(() => {
    return collectors.filter((collector) =>
      collector.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      collector.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      collector.phone?.includes(searchTerm) ||
      collector.buildings?.some((b) => b.name_ar.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  }, [collectors, searchTerm]);

  const calculateCollectionRate = (collector: Collector): number => {
    const expected = Number(collector.total_expected_collection) || 0;
    if (!expected || expected === 0) {
      return 0;
    }
    const collected = Number(collector.total_collections_amount) || 0;
    return (collected / expected) * 100;
  };

  // Calculate overall stats
  const overallStats = useMemo(() => {
    const totalExpected = collectors.reduce((sum, c) => sum + (Number(c.total_expected_collection) || 0), 0);
    const totalCollected = collectors.reduce((sum, c) => sum + (Number(c.total_collections_amount) || 0), 0);
    const totalRemaining = totalExpected - totalCollected;
    const totalCount = collectors.reduce((sum, c) => sum + (Number(c.total_collections_count) || 0), 0);
    const overallRate = totalExpected > 0 ? (totalCollected / totalExpected) * 100 : 0;
    return { totalExpected, totalCollected, totalRemaining, totalCount, overallRate };
  }, [collectors]);

  // Swipe gesture handlers
  const handleTouchStart = (e: React.TouchEvent, collectorId: string) => {
    const touch = e.touches[0];
    setSwipeState(prev => ({
      ...prev,
      [collectorId]: { startX: touch.clientX, currentX: touch.clientX }
    }));
  };

  const handleTouchMove = (e: React.TouchEvent, collectorId: string) => {
    const touch = e.touches[0];
    setSwipeState(prev => ({
      ...prev,
      [collectorId]: { ...prev[collectorId], currentX: touch.clientX }
    }));
  };

  const handleTouchEnd = (collector: Collector, collectorId: string) => {
    const swipe = swipeState[collectorId];
    if (!swipe) return;

    const deltaX = swipe.currentX - swipe.startX;
    const threshold = 50;

    if (Math.abs(deltaX) > threshold) {
      if (deltaX < 0) {
        onEditCollector(collector);
      } else {
        onManageBuildings(collector);
      }
    }

    setSwipeState(prev => {
      const newState = { ...prev };
      delete newState[collectorId];
      return newState;
    });
  };

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.05 }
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

  return (
    <div className="flex-1 overflow-y-auto mobile-scroll bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900">
      {/* Hero Stats Section */}
      <div className="p-4 pb-0">
        {/* Overall Progress Card */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-4"
        >
          <Card 
            className="border-0 overflow-hidden"
            style={{
              ...glassStyles.frostDark,
              boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)'
            }}
          >
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-0.5">نسبة التحصيل الإجمالية</p>
                  <p className="text-2xl font-bold text-white tabular-nums">{overallStats.overallRate.toFixed(1)}%</p>
                </div>
                <div className="relative w-16 h-16">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                    <circle
                      cx="18"
                      cy="18"
                      r="14"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      className="text-slate-700"
                    />
                    <motion.circle
                      cx="18"
                      cy="18"
                      r="14"
                      fill="none"
                      stroke={overallStats.overallRate >= 100 ? '#10B981' : overallStats.overallRate >= 80 ? '#F59E0B' : '#EF4444'}
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeDasharray={88}
                      initial={{ strokeDashoffset: 88 }}
                      animate={{ strokeDashoffset: 88 - (Math.min(overallStats.overallRate, 100) / 100) * 88 }}
                      transition={{ duration: 1, ease: 'easeOut' }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <CheckCircle className={cn(
                      'w-5 h-5',
                      overallStats.overallRate >= 100 ? 'text-emerald-400' :
                      overallStats.overallRate >= 80 ? 'text-amber-400' : 'text-rose-400'
                    )} />
                  </div>
                </div>
              </div>
              <div className="text-xs text-slate-400">
                {formatNumber(collectors.length)} محصل • {selectedMonth}/{selectedYear}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Stats Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-2 gap-3 mb-4"
        >
          <motion.div variants={itemVariants}>
            <Card className="bg-gradient-to-br from-emerald-500/15 to-emerald-500/5 border-emerald-500/20 backdrop-blur-sm">
              <CardContent className="p-3.5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-emerald-400 mb-1">المحصل</p>
                    <p className="text-lg font-bold text-white tabular-nums">{formatCurrency(overallStats.totalCollected)}</p>
                    <p className="text-[10px] text-slate-500 mt-0.5">د.ع</p>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center">
                    <DollarSign className="w-5 h-5 text-emerald-400" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div variants={itemVariants}>
            <Card className="bg-gradient-to-br from-sky-500/15 to-sky-500/5 border-sky-500/20 backdrop-blur-sm">
              <CardContent className="p-3.5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-sky-400 mb-1">المتوقع</p>
                    <p className="text-lg font-bold text-white tabular-nums">{formatCurrency(overallStats.totalExpected)}</p>
                    <p className="text-[10px] text-slate-500 mt-0.5">د.ع</p>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-sky-500/20 flex items-center justify-center">
                    <TrendingUp className="w-5 h-5 text-sky-400" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div variants={itemVariants}>
            <Card className="bg-gradient-to-br from-amber-500/15 to-amber-500/5 border-amber-500/20 backdrop-blur-sm">
              <CardContent className="p-3.5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-amber-400 mb-1">المتبقي</p>
                    <p className="text-lg font-bold text-white tabular-nums">{formatCurrency(overallStats.totalRemaining)}</p>
                    <p className="text-[10px] text-slate-500 mt-0.5">د.ع</p>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center">
                    <TrendingDown className="w-5 h-5 text-amber-400" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div variants={itemVariants}>
            <Card className="bg-gradient-to-br from-violet-500/15 to-violet-500/5 border-violet-500/20 backdrop-blur-sm">
              <CardContent className="p-3.5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-violet-400 mb-1">التحصيلات</p>
                    <p className="text-lg font-bold text-white tabular-nums">{formatNumber(overallStats.totalCount)}</p>
                    <p className="text-[10px] text-slate-500 mt-0.5">إيصال</p>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-violet-500/20 flex items-center justify-center">
                    <Package className="w-5 h-5 text-violet-400" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>
      </div>

      {/* Search Bar */}
      <div className="px-4 pb-3">
        <div className="relative">
          <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400 z-10" />
          <Input
            type="text"
            placeholder="بحث بالاسم، اسم المستخدم، أو الهاتف..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pr-10 h-11 text-sm bg-slate-800/80 text-white border-slate-700 focus:border-violet-500 focus:ring-violet-500/20 rounded-xl placeholder:text-slate-500"
          />
        </div>
        <div className="flex items-center justify-between mt-2.5">
          <p className="text-xs text-slate-400 font-medium">
            {formatNumber(filteredCollectors.length)} من {formatNumber(collectors.length)} محصل
          </p>
          <Button
            onClick={onAddClick}
            size="sm"
            className="h-8 px-3 bg-violet-600 hover:bg-violet-700 text-white text-xs font-medium rounded-lg"
          >
            <Plus className="w-3.5 h-3.5 ml-1" />
            إضافة
          </Button>
        </div>
      </div>

      {/* Collectors List */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="px-3 pb-4 space-y-2.5"
      >
        <AnimatePresence mode="popLayout">
          {filteredCollectors.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-12"
            >
              <div className="w-16 h-16 rounded-2xl bg-slate-800/60 flex items-center justify-center mx-auto mb-4">
                <User className="w-8 h-8 text-slate-500" />
              </div>
              <p className="text-base font-semibold text-white mb-1">لا توجد نتائج</p>
              <p className="text-sm text-slate-500">جرب تغيير البحث</p>
            </motion.div>
          ) : (
            filteredCollectors.map((collector, index) => {
              const collectorId = collector.id;
              const swipe = swipeState[collectorId];
              const swipeOffset = swipe ? swipe.currentX - swipe.startX : 0;
              const maxSwipe = 60;
              const clampedOffset = Math.max(-maxSwipe, Math.min(maxSwipe, swipeOffset));
              const collectionRate = calculateCollectionRate(collector);
              const isSelected = collector.id === selectedCollectorId;

              return (
                <motion.div
                  key={collectorId}
                  layout
                  variants={itemVariants}
                  exit={{ opacity: 0, scale: 0.95 }}
                  onTouchStart={(e) => handleTouchStart(e, collectorId)}
                  onTouchMove={(e) => handleTouchMove(e, collectorId)}
                  onTouchEnd={() => handleTouchEnd(collector, collectorId)}
                  className={cn(
                    'relative rounded-2xl overflow-hidden border backdrop-blur-sm',
                    isSelected 
                      ? 'border-violet-500/50 bg-gradient-to-br from-violet-500/10 to-violet-500/5' 
                      : 'border-slate-700/50 bg-slate-800/60'
                  )}
                  style={{
                    transform: swipeOffset !== 0 ? `translateX(${clampedOffset}px)` : undefined,
                    transition: swipeOffset === 0 ? 'transform 0.3s ease-out' : 'transform 0.05s linear',
                  }}
                >
                  {/* Swipe indicators */}
                  <AnimatePresence>
                    {swipeOffset < -20 && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute left-0 top-0 bottom-0 w-14 bg-sky-500/30 flex items-center justify-center"
                      >
                        <Edit className="w-5 h-5 text-sky-400" />
                      </motion.div>
                    )}
                    {swipeOffset > 20 && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute right-0 top-0 bottom-0 w-14 bg-emerald-500/30 flex items-center justify-center"
                      >
                        <Building2 className="w-5 h-5 text-emerald-400" />
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div className="p-3.5">
                    <div className="flex items-start gap-3">
                      {/* Avatar */}
                      <div className={cn(
                        'w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 transition-all',
                        isSelected
                          ? 'bg-gradient-to-br from-violet-500 to-violet-600 text-white'
                          : 'bg-slate-700/50 text-slate-400 border border-slate-600/50'
                      )}>
                        <User className="w-5 h-5" />
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        {/* Header */}
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <div className="flex-1 min-w-0">
                            <h3 className={cn(
                              'text-sm font-bold truncate',
                              isSelected ? 'text-violet-300' : 'text-white'
                            )}>
                              {collector.name}
                            </h3>
                            <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5">
                              <span className="truncate">{collector.username}</span>
                              {collector.phone && (
                                <>
                                  <span className="text-slate-600">•</span>
                                  <span dir="ltr">{collector.phone}</span>
                                </>
                              )}
                            </div>
                          </div>
                          <StatusPill
                            tone={collector.status === 'active' ? 'success' : 'neutral'}
                            size="sm"
                          >
                            {collector.status === 'active' ? 'نشط' : 'غير نشط'}
                          </StatusPill>
                        </div>

                        {/* Stats Row */}
                        <div className="flex items-center gap-2 text-xs mb-2.5">
                          <span className="px-2 py-1 rounded-md bg-emerald-500/10 text-emerald-400 font-medium tabular-nums">
                            {formatCurrency(Number(collector.total_collections_amount) || 0)} د.ع
                          </span>
                          <span className="text-slate-500">من</span>
                          <span className="px-2 py-1 rounded-md bg-sky-500/10 text-sky-400 font-medium tabular-nums">
                            {formatCurrency(Number(collector.total_expected_collection) || 0)} د.ع
                          </span>
                        </div>

                        {/* Progress */}
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-[10px]">
                            <span className="text-slate-500">نسبة التحصيل</span>
                            <span className={cn(
                              'font-bold tabular-nums',
                              collectionRate >= 100 ? 'text-emerald-400' :
                              collectionRate >= 80 ? 'text-amber-400' : 'text-rose-400'
                            )}>
                              {collectionRate.toFixed(1)}%
                            </span>
                          </div>
                          <div className="w-full bg-slate-700 rounded-full h-1.5 overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${Math.min(collectionRate, 100)}%` }}
                              transition={{ duration: 0.5, delay: index * 0.03 }}
                              className={cn(
                                'h-full rounded-full',
                                collectionRate >= 100 ? 'bg-emerald-500' :
                                collectionRate >= 80 ? 'bg-amber-500' : 'bg-rose-500'
                              )}
                            />
                          </div>
                        </div>

                        {/* Building badge */}
                        {collector.buildings && collector.buildings.length > 0 && (
                          <div className="flex items-center gap-1 mt-2 text-[10px] text-slate-500">
                            <Building2 className="w-3 h-3" />
                            {formatNumber(collector.buildings.length)} مبنى
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Actions Row */}
                    <div className="flex items-center gap-2 mt-3 pt-3 border-t border-slate-700/50">
                      <Button
                        onClick={() => onSelectCollector(collector.id)}
                        size="sm"
                        className={cn(
                          'flex-1 h-9 text-xs font-semibold rounded-lg transition-all',
                          isSelected
                            ? 'bg-violet-600 hover:bg-violet-700 text-white'
                            : 'bg-slate-700 hover:bg-slate-600 text-white'
                        )}
                      >
                        <ChevronLeft className="w-3.5 h-3.5 ml-1" />
                        عرض التفاصيل
                      </Button>
                      <Button
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteCollector(collector);
                        }}
                        variant="ghost"
                        size="sm"
                        className="h-9 w-9 p-0 text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </motion.div>
              );
            })
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
