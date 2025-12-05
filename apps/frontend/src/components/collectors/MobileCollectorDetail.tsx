'use client';

import { Collector } from '../../types';
import { ArrowRight, Users } from 'lucide-react';
import CollectorOverviewTab from './CollectorOverviewTab';
import CollectorCollectionsTab from './CollectorCollectionsTab';
import CollectorExpensesTab from './CollectorExpensesTab';
import CollectorBuildingsTab from './CollectorBuildingsTab';
import CollectorActivityLog from './CollectorActivityLog';
import NotificationPermissionButton from '../fcm/NotificationPermissionButton';
import NotificationPanel from '../fcm/NotificationPanel';
import { formatNumber } from '../../utils/formatters';

type TabType = 'overview' | 'collections' | 'expenses' | 'buildings' | 'activities';

interface MobileCollectorDetailProps {
  collector: Collector | null;
  selectedMonth: number;
  selectedYear: number;
  onMonthChange: (month: number) => void;
  onYearChange: (year: number) => void;
  onBack: () => void;
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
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
      <div className="flex-1 flex items-center justify-center bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
        <div className="text-center px-4 animate-fade-in">
          <div className="w-24 h-24 rounded-full bg-gray-800/60 flex items-center justify-center mx-auto mb-4 shadow-lg">
            <Users className="w-12 h-12 text-gray-500" />
          </div>
          <h3 className="text-xl font-semibold text-white mb-2">
            اختر محصل لعرض التفاصيل
          </h3>
          <p className="text-gray-400 text-sm">
            حدد محصل من القائمة لعرض جميع الأنشطة والإحصائيات
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 overflow-hidden">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-gradient-to-r from-gray-900/98 via-gray-800/98 to-gray-900/98 backdrop-blur-xl border-b border-gray-700/50 ios-safe-area shadow-xl">
        <div className="px-4 py-3.5">
          <div className="flex items-center justify-between gap-3 mb-3">
            <button
              onClick={onBack}
              className="h-11 w-11 flex items-center justify-center text-gray-300 hover:text-white hover:bg-gray-700/60 rounded-xl touch-target transition-all duration-300 hover:scale-110 active:scale-95 shadow-lg"
            >
              <ArrowRight className="w-5 h-5" />
            </button>
            <div className="flex-1 text-right">
              <h2 className="text-xl font-bold text-white tracking-tight">{collector.name}</h2>
              <p className="text-xs text-gray-400 mt-1 font-medium">
                {formatNumber(collector.buildings?.length || 0)} مبنى • {formatNumber(collector.total_collections_count || 0)} تحصيل
              </p>
            </div>
            <div className="flex items-center gap-1">
              <NotificationPanel />
              <NotificationPermissionButton />
            </div>
          </div>

          {/* Month/Year Selector */}
          <div className="flex items-center justify-end gap-2">
            <div className="flex items-center gap-1.5 bg-gray-800/60 rounded-lg px-2 py-1.5 border border-gray-700/50">
              <select
                value={selectedMonth}
                onChange={(e) => onMonthChange(Number(e.target.value))}
                className="text-sm bg-transparent text-white border-none focus:outline-none focus:ring-0 touch-action-manipulation min-h-[44px] cursor-pointer font-medium"
              >
                {Array.from({ length: 12 }, (_, i) => i + 1).map(month => (
                  <option key={month} value={month}>{month}</option>
                ))}
              </select>
              <span className="text-gray-400 text-sm">/</span>
              <select
                value={selectedYear}
                onChange={(e) => onYearChange(Number(e.target.value))}
                className="text-sm bg-transparent text-white border-none focus:outline-none focus:ring-0 touch-action-manipulation min-h-[44px] cursor-pointer font-medium"
              >
                {Array.from({ length: 10 }, (_, i) => new Date().getFullYear() - 5 + i).map(year => (
                  <option key={year} value={year}>{year}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto mobile-scroll">
        <div className="p-4 animate-fade-in">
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
        </div>
      </div>
    </div>
  );
}


