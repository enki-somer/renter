'use client';

import { Users, Receipt, DollarSign, Building2, Clock } from 'lucide-react';

type TabType = 'overview' | 'collections' | 'expenses' | 'buildings' | 'activities';

interface CollectorBottomNavProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
}

export default function CollectorBottomNav({
  activeTab,
  onTabChange,
}: CollectorBottomNavProps) {
  const tabs: { id: TabType; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'نظرة عامة', icon: <Users className="w-5 h-5" /> },
    { id: 'collections', label: 'الإيصالات', icon: <Receipt className="w-5 h-5" /> },
    { id: 'expenses', label: 'المصروفات', icon: <DollarSign className="w-5 h-5" /> },
    { id: 'buildings', label: 'المباني', icon: <Building2 className="w-5 h-5" /> },
    { id: 'activities', label: 'الأنشطة', icon: <Clock className="w-5 h-5" /> },
  ];

  return (
    <div 
      className="fixed bottom-0 left-0 right-0 z-50 ios-safe-area"
      style={{
        paddingBottom: 'env(safe-area-inset-bottom)'
      }}
    >
      {/* iPhone-style glassmorphism container */}
      <div 
        className="mx-4 mb-4 rounded-3xl overflow-hidden"
        style={{
          background: 'rgba(255, 255, 255, 0.08)',
          backdropFilter: 'blur(40px) saturate(180%)',
          WebkitBackdropFilter: 'blur(40px) saturate(180%)',
          border: '1px solid rgba(255, 255, 255, 0.18)',
          boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.37), inset 0 1px 0 0 rgba(255, 255, 255, 0.2)',
        }}
      >
        <div className="flex items-center justify-around h-16 md:h-20 px-2">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={`relative flex flex-col items-center justify-center gap-1 flex-1 h-full transition-all duration-300 touch-target rounded-2xl mx-1 ${
                  isActive
                    ? 'text-blue-500'
                    : 'text-gray-300/70 hover:text-gray-200 active:scale-95'
                }`}
                style={{
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
                }}
              >
                <div 
                  className={`relative transition-all duration-300 ${
                    isActive 
                      ? 'text-blue-500 scale-110' 
                      : 'text-gray-300/70'
                  }`}
                  style={{
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
                  }}
                >
                  {tab.icon}
                  {isActive && (
                    <div 
                      className="absolute inset-0 rounded-full"
                      style={{
                        background: 'radial-gradient(circle, rgba(59, 130, 246, 0.3) 0%, transparent 70%)',
                        filter: 'blur(8px)',
                        transform: 'scale(1.5)',
                        zIndex: -1
                      }}
                    />
                  )}
                </div>
                <span 
                  className={`text-xs md:text-sm font-medium transition-all duration-300 ${
                    isActive ? 'text-blue-500 font-semibold' : 'text-gray-300/70'
                  }`}
                  style={{
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
                  }}
                >
                  {tab.label}
                </span>
                {isActive && (
                  <div 
                    className="absolute bottom-1 left-1/2 transform -translate-x-1/2 rounded-full"
                    style={{
                      width: '32px',
                      height: '4px',
                      background: 'linear-gradient(90deg, rgba(59, 130, 246, 0.8) 0%, rgba(59, 130, 246, 1) 50%, rgba(59, 130, 246, 0.8) 100%)',
                      boxShadow: '0 2px 8px rgba(59, 130, 246, 0.4)',
                    }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

