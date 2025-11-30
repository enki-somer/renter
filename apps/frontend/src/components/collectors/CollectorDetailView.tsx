'use client';

import { useState } from 'react';
import { Collector } from '../../types';
import { Card } from '../ui/card';
import MonthFilter from './MonthFilter';
import CollectorOverviewTab from './CollectorOverviewTab';
import CollectorCollectionsTab from './CollectorCollectionsTab';
import CollectorExpensesTab from './CollectorExpensesTab';
import CollectorBuildingsTab from './CollectorBuildingsTab';
import CollectorActivityLog from './CollectorActivityLog';

interface CollectorDetailViewProps {
  collector: Collector | null;
  selectedMonth: number;
  selectedYear: number;
  onMonthChange: (month: number) => void;
  onYearChange: (year: number) => void;
}

type TabType = 'overview' | 'collections' | 'expenses' | 'buildings' | 'activities';

export default function CollectorDetailView({
  collector,
  selectedMonth,
  selectedYear,
  onMonthChange,
  onYearChange,
}: CollectorDetailViewProps) {
  const [activeTab, setActiveTab] = useState<TabType>('overview');

  if (!collector) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg
              className="w-12 h-12 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
              />
            </svg>
          </div>
          <h3 className="text-xl font-semibold text-gray-800 mb-2">
            اختر محصل لعرض التفاصيل
          </h3>
          <p className="text-gray-600">
            حدد محصل من القائمة الجانبية لعرض جميع الأنشطة والإحصائيات
          </p>
        </div>
      </div>
    );
  }

  const tabs: { id: TabType; label: string; icon: string }[] = [
    { id: 'overview', label: 'نظرة عامة', icon: '📊' },
    { id: 'collections', label: 'الإيصالات', icon: '🧾' },
    { id: 'expenses', label: 'المصروفات', icon: '💰' },
    { id: 'buildings', label: 'المباني', icon: '🏢' },
    { id: 'activities', label: 'سجل الأنشطة', icon: '📝' },
  ];

  return (
    <div className="flex-1 flex flex-col bg-gray-50 h-full overflow-hidden">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-gradient-to-br from-primary to-primary/80 rounded-xl flex items-center justify-center shadow-lg">
              <span className="text-2xl">👤</span>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">{collector.name}</h2>
              <p className="text-gray-600 mt-1">
                {collector.buildings?.length || 0} مبنى •{' '}
                {collector.total_collections_count || 0} تحصيل
              </p>
            </div>
          </div>
          <MonthFilter
            month={selectedMonth}
            year={selectedYear}
            onMonthChange={onMonthChange}
            onYearChange={onYearChange}
          />
        </div>

        {/* Tabs */}
        <div className="flex gap-2 border-b border-gray-200 -mb-6">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-3 font-medium text-sm border-b-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-primary text-primary'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              <span className="ml-2">{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto p-6">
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
  );
}

