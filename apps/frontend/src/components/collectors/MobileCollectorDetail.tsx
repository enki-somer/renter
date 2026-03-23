'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Collector } from '../../types';
import { ArrowRight, Users, Building2, Receipt, Phone, CheckCircle, XCircle } from 'lucide-react';
import CollectorOverviewTab from './CollectorOverviewTab';
import CollectorCollectionsTab from './CollectorCollectionsTab';
import CollectorExpensesTab from './CollectorExpensesTab';
import CollectorBuildingsTab from './CollectorBuildingsTab';
import CollectorActivityLog from './CollectorActivityLog';
import CollectorLoansTab from './CollectorLoansTab';
import { type CollectorTabType } from './types';
import { formatNumber } from '../../utils/formatters';
import { StatusPill } from './design-primitives';
import { cn } from '../../lib/utils';
import { glassStyles } from './tokens';

interface MobileCollectorDetailProps {
  collector: Collector | null;
  selectedMonth: number;
  selectedYear: number;
  onMonthChange: (month: number) => void;
  onYearChange: (year: number) => void;
  onBack: () => void;
  activeTab: CollectorTabType;
  onTabChange: (tab: CollectorTabType) => void;
}

export default function MobileCollectorDetail({
  collector,
  selectedMonth,
  selectedYear,
  onMonthChange,
  onYearChange,
  onBack,
  activeTab,
  onTabChange,
}: MobileCollectorDetailProps) {

  if (!collector) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center px-6"
        >
          <div className="w-20 h-20 rounded-2xl bg-slate-800/60 flex items-center justify-center mx-auto mb-4 border border-slate-700/50">
            <Users className="w-10 h-10 text-slate-500" />
          </div>
          <h3 className="text-lg font-bold text-white mb-2">
            اختر محصل لعرض التفاصيل
          </h3>
          <p className="text-sm text-slate-400">
            حدد محصل من القائمة لعرض جميع الأنشطة والإحصائيات
          </p>
        </motion.div>
      </div>
    );
  }

  // Calculate collection rate for header badge
  const collectionRate = collector.total_expected_collection 
    ? ((collector.total_collections_amount || 0) / collector.total_expected_collection) * 100 
    : 0;

  return (
    <div className="flex-1 flex flex-col bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 overflow-hidden">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex-shrink-0 z-30"
        style={{
          ...glassStyles.frostDark,
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
        }}
      >
        <div className="px-4 py-3.5 ios-safe-area">
          {/* Top Row: Back, Info, Month Selector */}
          <div className="flex items-center justify-between gap-3 mb-3">
            <button
              onClick={onBack}
              className="h-10 w-10 flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/10 rounded-xl transition-all active:scale-95"
            >
              <ArrowRight className="w-5 h-5" />
            </button>
            
            <div className="flex-1 text-center">
              <h2 className="text-lg font-bold text-white tracking-tight truncate">{collector.name}</h2>
            </div>

            {/* Month/Year Selector */}
            <div 
              className="flex items-center gap-1 px-2 py-1.5 rounded-lg border"
              style={{
                background: 'rgba(255, 255, 255, 0.05)',
                borderColor: 'rgba(255, 255, 255, 0.1)',
              }}
            >
              <select
                value={selectedMonth}
                onChange={(e) => onMonthChange(Number(e.target.value))}
                className="text-xs bg-transparent text-white border-none focus:outline-none focus:ring-0 min-h-[36px] cursor-pointer font-medium"
              >
                {Array.from({ length: 12 }, (_, i) => i + 1).map(month => (
                  <option key={month} value={month} className="bg-slate-800">{month}</option>
                ))}
              </select>
              <span className="text-slate-500 text-xs">/</span>
              <select
                value={selectedYear}
                onChange={(e) => onYearChange(Number(e.target.value))}
                className="text-xs bg-transparent text-white border-none focus:outline-none focus:ring-0 min-h-[36px] cursor-pointer font-medium"
              >
                {Array.from({ length: 10 }, (_, i) => new Date().getFullYear() - 5 + i).map(year => (
                  <option key={year} value={year} className="bg-slate-800">{year}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Collector Info Row */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {/* Mini Avatar */}
              <div className={cn(
                'w-10 h-10 rounded-xl flex items-center justify-center',
                collectionRate >= 100 ? 'bg-emerald-500/20 text-emerald-400' :
                collectionRate >= 80 ? 'bg-amber-500/20 text-amber-400' :
                'bg-violet-500/20 text-violet-400'
              )}>
                <Receipt className="w-5 h-5" />
              </div>
              <div className="text-xs text-slate-400">
                <div className="flex items-center gap-2 mb-0.5">
                  <Building2 className="w-3 h-3" />
                  <span>{formatNumber(collector.buildings?.length || 0)} مبنى</span>
                </div>
                <div className="flex items-center gap-2">
                  <Receipt className="w-3 h-3" />
                  <span>{formatNumber(collector.total_collections_count || 0)} تحصيل</span>
                </div>
              </div>
            </div>
            
            <StatusPill tone={collector.status === 'active' ? 'success' : 'neutral'}>
              {collector.status === 'active' ? (
                <CheckCircle className="w-3 h-3" />
              ) : (
                <XCircle className="w-3 h-3" />
              )}
              {collector.status === 'active' ? 'نشط' : 'غير نشط'}
            </StatusPill>
          </div>
        </div>
      </motion.div>

      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto mobile-scroll">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="p-4"
          >
            {activeTab === 'overview' && (
              <CollectorOverviewTab collector={collector} month={selectedMonth} year={selectedYear} />
            )}
            {activeTab === 'collections' && (
              <CollectorCollectionsTab
                collectorId={collector.id}
                month={selectedMonth}
                year={selectedYear}
              />
            )}
            {activeTab === 'expenses' && (
              <CollectorExpensesTab 
                collectorId={collector.id} 
                month={selectedMonth}
                year={selectedYear}
              />
            )}
            {activeTab === 'buildings' && (
              <CollectorBuildingsTab
                collectorId={collector.id}
                month={selectedMonth}
                year={selectedYear}
              />
            )}
            {activeTab === 'activities' && (
              <CollectorActivityLog
                collectorId={collector.id}
                month={selectedMonth}
                year={selectedYear}
              />
            )}
            {activeTab === 'loans' && (
              <CollectorLoansTab collectorId={collector.id} />
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
