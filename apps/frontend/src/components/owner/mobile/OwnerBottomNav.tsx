'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { DollarSign, Building2, Clock, Receipt, TrendingDown, Users, Shield } from 'lucide-react';

type TabType = 'overview' | 'buildings' | 'receipts' | 'expenses' | 'activity' | 'tenants' | 'insurances';

interface OwnerBottomNavProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
  showInsuranceTab?: boolean;
  isOpen?: boolean;
  onClose?: () => void;
}

export default function OwnerBottomNav({
  activeTab,
  onTabChange,
  showInsuranceTab = false,
  isOpen: externalIsOpen,
  onClose: externalOnClose,
}: OwnerBottomNavProps) {
  const [internalIsOpen, setInternalIsOpen] = useState(false);
  const isOpen = externalIsOpen !== undefined ? externalIsOpen : internalIsOpen;

  const allTabs: { id: TabType; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'نظرة عامة', icon: <DollarSign className="w-5 h-5" /> },
    { id: 'buildings', label: 'المباني', icon: <Building2 className="w-5 h-5" /> },
    { id: 'receipts', label: 'الإيصالات', icon: <Receipt className="w-5 h-5" /> },
    { id: 'expenses', label: 'المصروفات', icon: <TrendingDown className="w-5 h-5" /> },
    { id: 'insurances', label: 'التأمينات', icon: <Shield className="w-5 h-5" /> },
    { id: 'tenants', label: 'المستأجرين', icon: <Users className="w-5 h-5" /> },
    { id: 'activity', label: 'الأنشطة', icon: <Clock className="w-5 h-5" /> },
  ];

  // Filter out insurance tab if owner has no deposits
  const tabs = allTabs.filter(tab => tab.id !== 'insurances' || showInsuranceTab);

  const handleTabClick = (tabId: TabType) => {
    onTabChange(tabId);
    if (externalOnClose) {
      externalOnClose();
    } else {
      setInternalIsOpen(false);
    }
  };

  const closeSidebar = () => {
    if (externalOnClose) {
      externalOnClose();
    } else {
      setInternalIsOpen(false);
    }
  };

  return (
    <>
      {/* Backdrop */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeSidebar}
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
            style={{ 
              top: 'env(safe-area-inset-top, 0px)',
              bottom: 'env(safe-area-inset-bottom, 0px)',
            }}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ 
              type: 'spring',
              damping: 25,
              stiffness: 200
            }}
            className="fixed top-0 right-0 bottom-0 z-50 w-[280px] max-w-[85vw]"
            style={{ 
              top: 'env(safe-area-inset-top, 0px)',
              bottom: 'env(safe-area-inset-bottom, 0px)',
            }}
          >
            {/* Glassmorphism Sidebar Background */}
            <div className="h-full bg-gradient-to-br from-gray-900/98 via-gray-900/95 to-gray-800/98 backdrop-blur-xl border-l border-white/10 shadow-2xl">
              {/* Sidebar Header */}
              <div className="px-4 py-6 border-b border-white/10">
                <h2 className="text-lg font-bold text-white">القائمة</h2>
                <p className="text-xs text-gray-400 mt-1">اختر القسم المطلوب</p>
              </div>

              {/* Navigation Items */}
              <div className="px-2 py-4 overflow-y-auto h-[calc(100%-120px)]">
                {tabs.map((tab, index) => {
                  const isActive = activeTab === tab.id;
                  return (
                    <motion.button
                      key={tab.id}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      onClick={() => handleTabClick(tab.id)}
                      className={`w-full flex items-center gap-3 px-4 py-3.5 mb-2 rounded-xl transition-all duration-200 touch-target min-h-[44px] ${
                        isActive
                          ? 'bg-primary/20 text-primary border border-primary/30 shadow-lg shadow-primary/10'
                          : 'text-gray-300 hover:text-white hover:bg-gray-800/50 border border-transparent'
                      }`}
                    >
                      <div className={`flex-shrink-0 transition-transform duration-200 ${
                        isActive ? 'scale-110' : 'scale-100'
                      }`}>
                        {tab.icon}
                      </div>
                      <span className={`text-sm font-medium flex-1 text-right ${
                        isActive ? 'font-semibold' : 'font-medium'
                      }`}>
                        {tab.label}
                      </span>
                      {isActive && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="w-2 h-2 rounded-full bg-primary shadow-lg shadow-primary/50"
                        />
                      )}
                    </motion.button>
                  );
                })}
              </div>

              {/* Sidebar Footer */}
              <div className="absolute bottom-0 left-0 right-0 px-4 py-4 border-t border-white/10 bg-gray-900/50">
                <p className="text-xs text-gray-500 text-center">إدارة الممتلكات</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

