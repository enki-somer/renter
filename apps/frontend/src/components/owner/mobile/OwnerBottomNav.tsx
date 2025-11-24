'use client';

import { DollarSign, Building2, Clock, Receipt, TrendingDown, Users } from 'lucide-react';

type TabType = 'overview' | 'buildings' | 'receipts' | 'expenses' | 'activity' | 'tenants';

interface OwnerBottomNavProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
}

export default function OwnerBottomNav({
  activeTab,
  onTabChange,
}: OwnerBottomNavProps) {
  const tabs: { id: TabType; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'نظرة عامة', icon: <DollarSign className="w-5 h-5" /> },
    { id: 'buildings', label: 'المباني', icon: <Building2 className="w-5 h-5" /> },
    { id: 'receipts', label: 'الإيصالات', icon: <Receipt className="w-5 h-5" /> },
    { id: 'expenses', label: 'المصروفات', icon: <TrendingDown className="w-5 h-5" /> },
    { id: 'tenants', label: 'المستأجرين', icon: <Users className="w-5 h-5" /> },
    { id: 'activity', label: 'الأنشطة', icon: <Clock className="w-5 h-5" /> },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-gray-900/95 backdrop-blur-sm border-t border-gray-700/50 ios-safe-area">
      <div className="flex items-center justify-around h-16 md:h-20 px-1 overflow-x-auto scrollbar-hide">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={`relative flex flex-col items-center justify-center gap-0.5 flex-1 h-full transition-colors touch-target rounded-lg min-w-[60px] ${
              activeTab === tab.id
                ? 'text-primary'
                : 'text-gray-400'
            }`}
          >
            <div className={`${activeTab === tab.id ? 'text-primary' : 'text-gray-400'}`}>
              {tab.icon}
            </div>
            <span className="text-[10px] md:text-xs font-medium leading-tight">{tab.label}</span>
            {activeTab === tab.id && (
              <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-2/3 h-0.5 bg-primary rounded-t-full"></div>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}

