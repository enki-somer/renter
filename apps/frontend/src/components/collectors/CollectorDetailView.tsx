'use client';

import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Collector } from '../../types';
import { Button } from '../ui/button';
import { 
  Edit, 
  Lock, 
  Building2, 
  User, 
  Phone, 
  CheckCircle, 
  XCircle,
  LayoutDashboard,
  Receipt,
  Wallet,
  Clock,
  ChevronDown,
  MoreVertical,
  Users,
  Banknote,
} from 'lucide-react';
import MonthFilter from './MonthFilter';
import CollectorOverviewTab from './CollectorOverviewTab';
import CollectorCollectionsTab from './CollectorCollectionsTab';
import CollectorExpensesTab from './CollectorExpensesTab';
import CollectorBuildingsTab from './CollectorBuildingsTab';
import CollectorActivityLog from './CollectorActivityLog';
import CollectorLoansTab from './CollectorLoansTab';
import { StatusPill, Badge } from './design-primitives';
import { cn } from '../../lib/utils';
import { formatNumber } from '../../utils/formatters';
import { type CollectorTabType } from './types';

type TabType = CollectorTabType;

interface CollectorDetailViewProps {
  collector: Collector | null;
  selectedMonth: number;
  selectedYear: number;
  onMonthChange: (month: number) => void;
  onYearChange: (year: number) => void;
  onEdit?: (collector: Collector, showPasswordFields?: boolean) => void;
  onManageBuildings?: (collector: Collector) => void;
  activeTab?: TabType;
  onTabChange?: (tab: TabType) => void;
}

const tabs: { id: TabType; label: string; icon: React.ElementType }[] = [
  { id: 'overview', label: 'نظرة عامة', icon: LayoutDashboard },
  { id: 'collections', label: 'الإيصالات', icon: Receipt },
  { id: 'expenses', label: 'المصروفات', icon: Wallet },
  { id: 'buildings', label: 'المباني', icon: Building2 },
  { id: 'activities', label: 'سجل الأنشطة', icon: Clock },
  { id: 'loans', label: 'السلف', icon: Banknote },
];

export default function CollectorDetailView({
  collector,
  selectedMonth,
  selectedYear,
  onMonthChange,
  onYearChange,
  onEdit,
  onManageBuildings,
  activeTab: controlledTab,
  onTabChange,
}: CollectorDetailViewProps) {
  const [internalTab, setInternalTab] = useState<TabType>('overview');
  const activeTab = controlledTab ?? internalTab;
  const setActiveTab = onTabChange ?? setInternalTab;
  const [showActions, setShowActions] = useState(false);
  const tabsRef = useRef<HTMLDivElement>(null);

  if (!collector) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gradient-to-br from-slate-50 via-white to-slate-50">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center px-6"
        >
          <div className="w-24 h-24 bg-gradient-to-br from-slate-100 to-slate-50 rounded-3xl flex items-center justify-center mx-auto mb-5 shadow-inner border border-slate-200/60">
            <Users className="w-10 h-10 text-slate-300" />
          </div>
          <h3 className="text-xl font-bold text-slate-800 mb-2">
            اختر محصل لعرض التفاصيل
          </h3>
          <p className="text-slate-500 max-w-sm">
            حدد محصل من القائمة الجانبية لعرض جميع الأنشطة والإحصائيات
          </p>
        </motion.div>
      </div>
    );
  }

  // Calculate collection rate for avatar ring color
  const collectionRate = collector.total_expected_collection 
    ? ((collector.total_collections_amount || 0) / collector.total_expected_collection) * 100 
    : 0;
  
  const getRingColor = () => {
    if (collectionRate >= 100) return 'from-emerald-400 to-emerald-600';
    if (collectionRate >= 80) return 'from-amber-400 to-amber-500';
    return 'from-violet-500 to-violet-600';
  };

  return (
    <div className="flex-1 flex flex-col bg-gradient-to-br from-slate-50/50 via-white to-slate-50/30 h-full overflow-hidden">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex-shrink-0 bg-white/80 backdrop-blur-xl border-b border-slate-200/60 shadow-sm"
      >
        <div className="p-6 pb-0">
          {/* Top Row: Avatar, Info, Actions */}
          <div className="flex items-start justify-between gap-6 mb-5">
            {/* Left: Avatar & Info */}
            <div className="flex items-start gap-5">
              {/* Avatar with performance ring */}
              <div className="relative">
                <div className={cn(
                  'w-20 h-20 rounded-2xl bg-gradient-to-br flex items-center justify-center shadow-lg',
                  getRingColor()
                )}>
                  <div className="w-[72px] h-[72px] rounded-xl bg-white flex items-center justify-center">
                    <User className="w-8 h-8 text-slate-600" />
                  </div>
                </div>
                {/* Status indicator */}
                <div className={cn(
                  'absolute -bottom-1 -right-1 w-6 h-6 rounded-full border-[3px] border-white flex items-center justify-center',
                  collector.status === 'active' ? 'bg-emerald-500' : 'bg-slate-400'
                )}>
                  {collector.status === 'active' ? (
                    <CheckCircle className="w-3.5 h-3.5 text-white" />
                  ) : (
                    <XCircle className="w-3.5 h-3.5 text-white" />
                  )}
                </div>
              </div>

              {/* Info */}
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
                    {collector.name}
                  </h2>
                  <StatusPill tone={collector.status === 'active' ? 'success' : 'neutral'}>
                    {collector.status === 'active' ? 'نشط' : 'غير نشط'}
                  </StatusPill>
                </div>
                
                {/* Quick Stats Row */}
                <div className="flex items-center gap-4 text-sm">
                  {collector.phone && (
                    <div className="flex items-center gap-1.5 text-slate-600">
                      <Phone className="w-4 h-4 text-slate-400" />
                      <span dir="ltr">{collector.phone}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-1.5 text-slate-600">
                    <Building2 className="w-4 h-4 text-slate-400" />
                    <span>{formatNumber(collector.buildings?.length || 0)} مبنى</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-600">
                    <Receipt className="w-4 h-4 text-slate-400" />
                    <span>{formatNumber(collector.total_collections_count || 0)} تحصيل</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Actions */}
            <div className="flex items-center gap-3">
              <MonthFilter
                month={selectedMonth}
                year={selectedYear}
                onMonthChange={onMonthChange}
                onYearChange={onYearChange}
              />
              
              {onEdit && (
                <div className="relative">
                {/*  <Button
                    onClick={() => setShowActions(!showActions)}
                    variant="outline"
                    size="sm"
                    className="h-10 px-3 border-violet-200 hover:border-violet-300 hover:bg-violet-50 hover:text-violet-700 transition-all duration-200"
                  >
                    <span className="ml-2">إجراءات</span>
                    <ChevronDown className={cn(
                      'w-4 h-4 transition-transform duration-200',
                      showActions && 'rotate-180'
                    )} />
                  </Button> */}
                  
                  <AnimatePresence>
                    {showActions && (
                      <>
                        {/* Backdrop */}
                        <div
                          className="fixed inset-0 z-40"
                          onClick={() => setShowActions(false)}
                        />
                        
                        {/* Dropdown */}
                        <motion.div
                          initial={{ opacity: 0, y: 8, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 8, scale: 0.95 }}
                          transition={{ duration: 0.15 }}
                          className="absolute left-0 mt-2 w-56 bg-white rounded-xl shadow-2xl border border-slate-200 py-2 z-50"
                        >
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onEdit(collector);
                              setShowActions(false);
                            }}
                            className="w-full px-4 py-2.5 text-right text-sm text-slate-700 hover:bg-violet-50 hover:text-violet-700 flex items-center gap-3 transition-colors"
                          >
                            <Edit className="w-4 h-4 text-slate-500 group-hover:text-violet-600" />
                            تعديل المعلومات
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onEdit(collector, true);
                              setShowActions(false);
                            }}
                            className="w-full px-4 py-2.5 text-right text-sm text-slate-700 hover:bg-amber-50 hover:text-amber-700 flex items-center gap-3 transition-colors"
                          >
                            <Lock className="w-4 h-4 text-slate-500 group-hover:text-amber-600" />
                            إعادة تعيين كلمة المرور
                          </button>
                          {onManageBuildings && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onManageBuildings(collector);
                                setShowActions(false);
                              }}
                              className="w-full px-4 py-2.5 text-right text-sm text-slate-700 hover:bg-sky-50 hover:text-sky-700 flex items-center gap-3 transition-colors"
                            >
                              <Building2 className="w-4 h-4 text-slate-500 group-hover:text-sky-600" />
                              إدارة المباني
                            </button>
                          )}
                        </motion.div>
                      </>
                    )}
                  </AnimatePresence>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div ref={tabsRef} className="relative px-6">
          <div className="flex items-center gap-1 overflow-x-auto scrollbar-hide pb-px">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    'relative px-4 py-3 font-medium text-sm transition-colors whitespace-nowrap flex items-center gap-2',
                    isActive
                      ? 'text-violet-700'
                      : 'text-slate-500 hover:text-slate-700'
                  )}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                  
                  {/* Active indicator */}
                  {isActive && (
                    <motion.div
                      layoutId="activeTabIndicator"
                      className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-violet-500 to-violet-600 rounded-full"
                      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </motion.div>

      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
            className="p-6"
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

      {/* Click outside to close actions */}
      {showActions && (
        <div 
          className="fixed inset-0 z-40" 
          onClick={() => setShowActions(false)}
        />
      )}
    </div>
  );
}
