'use client';

import { DollarSign, Building2, Clock, Receipt, TrendingDown, Users, Shield } from 'lucide-react';

type TabType = 'overview' | 'buildings' | 'receipts' | 'expenses' | 'activity' | 'tenants' | 'insurances';

interface OwnerBottomNavProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
  showInsuranceTab?: boolean;
}

export default function OwnerBottomNav({
  activeTab,
  onTabChange,
  showInsuranceTab = false,
}: OwnerBottomNavProps) {
  const allTabs: { id: TabType; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'نظرة عامة', icon: <DollarSign className="w-[18px] h-[18px]" /> },
    { id: 'buildings', label: 'المباني', icon: <Building2 className="w-[18px] h-[18px]" /> },
    { id: 'receipts', label: 'الإيصالات', icon: <Receipt className="w-[18px] h-[18px]" /> },
    { id: 'expenses', label: 'المصروفات', icon: <TrendingDown className="w-[18px] h-[18px]" /> },
    { id: 'insurances', label: 'التأمينات', icon: <Shield className="w-[18px] h-[18px]" /> },
    { id: 'tenants', label: 'المستأجرين', icon: <Users className="w-[18px] h-[18px]" /> },
    { id: 'activity', label: 'الأنشطة', icon: <Clock className="w-[18px] h-[18px]" /> },
  ];

  // Filter out insurance tab if owner has no deposits
  const tabs = allTabs.filter(tab => tab.id !== 'insurances' || showInsuranceTab);

  return (
    <div 
      className="fixed left-0 right-0 z-50 mx-2 mb-3 rounded-2xl overflow-hidden shadow-2xl"
      style={{ 
        bottom: 'max(12px, env(safe-area-inset-bottom))',
      }}
    >
      {/* Glassmorphism background */}
      <div className="absolute inset-0 bg-gradient-to-t from-gray-900/95 via-gray-900/90 to-gray-900/80 backdrop-blur-xl"></div>
      <div className="absolute inset-0 border border-white/10 rounded-2xl"></div>
      
      <div className="relative flex items-center justify-around h-[68px] px-1 overflow-x-auto scrollbar-hide"
           style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={`relative flex flex-col items-center justify-center gap-0.5 flex-1 h-full transition-all duration-300 ease-out rounded-xl min-w-[68px] active:scale-95 px-1.5 ${
              activeTab === tab.id
                ? 'text-primary'
                : 'text-gray-400 active:text-gray-300'
            }`}
          >
            <div className={`transition-all duration-300 ease-out ${
              activeTab === tab.id 
                ? 'text-primary scale-105' 
                : 'text-gray-400 scale-100'
            }`}>
              {tab.icon}
            </div>
            <span 
              className={`text-[11px] font-medium leading-tight text-center transition-all duration-300 ease-out whitespace-nowrap ${
                activeTab === tab.id ? 'font-semibold text-primary' : ''
              }`}
              style={{ maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis' }}
            >
              {tab.label}
            </span>
            {activeTab === tab.id && (
              <div className="absolute bottom-1.5 left-1/2 transform -translate-x-1/2 w-1/2 h-1 bg-primary rounded-full shadow-lg shadow-primary/50"></div>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}

