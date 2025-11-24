'use client';

import { Collector } from '../../types';
import { ArrowRight, Users } from 'lucide-react';
import CollectorOverviewTab from './CollectorOverviewTab';
import CollectorCollectionsTab from './CollectorCollectionsTab';
import CollectorExpensesTab from './CollectorExpensesTab';
import CollectorBuildingsTab from './CollectorBuildingsTab';
import CollectorActivityLog from './CollectorActivityLog';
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
        <div className="text-center px-4">
          <Users className="w-24 h-24 text-gray-600 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-white mb-2">
            اختر محصل لعرض التفاصيل
          </h3>
          <p className="text-gray-400">
            حدد محصل من القائمة لعرض جميع الأنشطة والإحصائيات
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 overflow-hidden">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-gray-900/95 backdrop-blur-sm border-b border-gray-700/50 ios-safe-area">
        <div className="px-3 py-3">
          <div className="flex items-center justify-between gap-2 mb-3">
            <button
              onClick={onBack}
              className="h-10 w-10 flex items-center justify-center text-gray-400 hover:text-white hover:bg-gray-700/50 rounded-lg touch-target"
            >
              <ArrowRight className="w-5 h-5" />
            </button>
            <div className="flex-1 text-right">
              <h2 className="text-lg font-bold text-white">{collector.name}</h2>
              <p className="text-xs text-gray-400 mt-0.5">
                {formatNumber(collector.buildings?.length || 0)} مبنى • {formatNumber(collector.total_collections_count || 0)} تحصيل
              </p>
            </div>
          </div>

          {/* Month/Year Selector */}
          <div className="flex items-center justify-end gap-1">
            <select
              value={selectedMonth}
              onChange={(e) => onMonthChange(Number(e.target.value))}
              className="text-xs bg-gray-800 text-white border border-gray-600 rounded px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-primary touch-action-manipulation min-h-[44px]"
            >
              {Array.from({ length: 12 }, (_, i) => i + 1).map(month => (
                <option key={month} value={month}>{month}</option>
              ))}
            </select>
            <span className="text-gray-400 text-xs">/</span>
            <select
              value={selectedYear}
              onChange={(e) => onYearChange(Number(e.target.value))}
              className="text-xs bg-gray-800 text-white border border-gray-600 rounded px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-primary touch-action-manipulation min-h-[44px]"
            >
              {Array.from({ length: 10 }, (_, i) => new Date().getFullYear() - 5 + i).map(year => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto mobile-scroll">
        <div className="p-4">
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
            <CollectorExpensesTab collectorId={collector.id} />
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


