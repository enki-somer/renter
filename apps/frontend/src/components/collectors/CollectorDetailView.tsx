'use client';

import { useState } from 'react';
import { Collector } from '../../types';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Edit, Lock, Building2, User, Phone, CheckCircle, XCircle } from 'lucide-react';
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
  onEdit?: (collector: Collector, showPasswordFields?: boolean) => void;
  onManageBuildings?: (collector: Collector) => void;
}

type TabType = 'overview' | 'collections' | 'expenses' | 'buildings' | 'activities';

export default function CollectorDetailView({
  collector,
  selectedMonth,
  selectedYear,
  onMonthChange,
  onYearChange,
  onEdit,
  onManageBuildings,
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
    <div className="flex-1 flex flex-col bg-gradient-to-br from-gray-50 to-white h-full overflow-hidden">
      {/* Header */}
      <div className="bg-white border-b-2 border-gray-200 shadow-sm">
        <div className="p-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-start gap-5">
              <div className="w-20 h-20 bg-gradient-to-br from-primary via-primary/90 to-primary/80 rounded-2xl flex items-center justify-center shadow-lg ring-4 ring-primary/10">
                <User className="w-10 h-10 text-white" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h2 className="text-3xl font-bold text-gray-900">{collector.name}</h2>
                  <span
                    className={`text-xs px-3 py-1.5 rounded-full flex items-center font-semibold ${
                      collector.status === 'active'
                        ? 'bg-green-100 text-green-700 border border-green-200'
                        : 'bg-gray-100 text-gray-600 border border-gray-200'
                    }`}
                  >
                    {collector.status === 'active' ? (
                      <CheckCircle className="w-3.5 h-3.5 ml-1.5" />
                    ) : (
                      <XCircle className="w-3.5 h-3.5 ml-1.5" />
                    )}
                    {collector.status === 'active' ? 'نشط' : 'غير نشط'}
                  </span>
                </div>
                
                {/* Collector Info */}
                <div className="flex items-center gap-6 mt-4">
                 
                  {collector.phone && (
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Phone className="w-4 h-4 text-gray-400" />
                      <span>{collector.phone}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col gap-2">
              <MonthFilter
                month={selectedMonth}
                year={selectedYear}
                onMonthChange={onMonthChange}
                onYearChange={onYearChange}
              />
              {onEdit && (
                <div className="flex gap-2">
                  <Button
                    onClick={() => onEdit(collector)}
                    variant="default"
                    size="sm"
                    className="bg-primary hover:bg-primary/90 text-white shadow-md font-semibold"
                  >
                    <Edit className="w-4 h-4 ml-2" />
                    تعديل المعلومات
                  </Button>
                  <Button
                    onClick={() => {
                      if (onEdit) {
                        onEdit(collector, true);
                      }
                    }}
                    variant="outline"
                    size="sm"
                    className="border-blue-500 bg-blue-50 text-blue-800 hover:bg-blue-100 hover:border-blue-600 font-semibold shadow-sm"
                  >
                    <Lock className="w-4 h-4 ml-2" />
                    إعادة تعيين كلمة المرور
                  </Button>
                  {onManageBuildings && (
                    <Button
                      onClick={() => onManageBuildings(collector)}
                      variant="outline"
                      size="sm"
                      className="border-green-600 bg-green-50 text-green-800 hover:bg-green-100 hover:border-green-700 font-semibold shadow-sm"
                    >
                      <Building2 className="w-4 h-4 ml-2" />
                      إدارة المباني
                    </Button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 border-t border-gray-200 px-6 bg-gray-50/50">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-5 py-3 font-medium text-sm border-b-3 transition-all ${
                activeTab === tab.id
                  ? 'border-primary text-primary bg-white'
                  : 'border-transparent text-gray-600 hover:text-gray-900 hover:bg-gray-100/50'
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

