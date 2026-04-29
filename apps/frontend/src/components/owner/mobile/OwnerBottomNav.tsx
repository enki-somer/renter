'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BarChart3,
  Building2,
  DollarSign,
  History,
  LogOut,
  Receipt,
  Shield,
  TrendingDown,
  User,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { OwnerMobileTabType } from './ownerMobileTabTypes';

/** Main bottom items — matches Android `OwnerRiveTabBar` indices 0–3 (+ profile on 4). */
const BOTTOM_TABS: { id: OwnerMobileTabType; label: string; icon: React.ReactNode }[] = [
  { id: 'overview', label: 'نظرة عامة', icon: <DollarSign className="w-5 h-5" /> },
  { id: 'buildings', label: 'المباني', icon: <Building2 className="w-5 h-5" /> },
  { id: 'receipts', label: 'الإيصالات', icon: <Receipt className="w-5 h-5" /> },
  { id: 'financialReport', label: 'تقارير مالية', icon: <BarChart3 className="w-5 h-5" /> },
];

interface OwnerBottomNavProps {
  activeTab: OwnerMobileTabType;
  onTabChange: (tab: OwnerMobileTabType) => void;
  showInsuranceTab?: boolean;
  isOpen?: boolean;
  onClose?: () => void;
  onLogout?: () => void;
}

export default function OwnerBottomNav({
  activeTab,
  onTabChange,
  showInsuranceTab = false,
  isOpen: externalIsOpen,
  onClose: externalOnClose,
  onLogout,
}: OwnerBottomNavProps) {
  const [internalIsOpen, setInternalIsOpen] = useState(false);
  const isOpen = externalIsOpen !== undefined ? externalIsOpen : internalIsOpen;

  const sidebarOnlyTabs: { id: OwnerMobileTabType; label: string; icon: React.ReactNode }[] = [
    { id: 'auditTrail', label: 'سجل العمليات', icon: <History className="w-5 h-5" /> },
    { id: 'expenses', label: 'المصروفات', icon: <TrendingDown className="w-5 h-5" /> },
    ...(showInsuranceTab
      ? [{ id: 'insurances' as const, label: 'التأمينات', icon: <Shield className="w-5 h-5" /> }]
      : []),
  ];

  const isBottomBarActive = (id: OwnerMobileTabType) => activeTab === id;
  const bottomSelectionActive =
    activeTab === 'overview' ||
    activeTab === 'buildings' ||
    activeTab === 'receipts' ||
    activeTab === 'financialReport';

  const handleTabClick = (tabId: OwnerMobileTabType) => {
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
      {/* Fixed bottom tab bar (always visible on mobile) */}
      <nav
        className="owner-bottom-nav-safe fixed bottom-0 left-0 right-0 z-30 border-t border-slate-200 bg-white/95 shadow-[0_-4px_12px_rgba(15,23,42,0.06)] backdrop-blur-md"
        aria-label="أقسام المالك"
      >
        <div className="relative z-10 mx-auto grid max-w-lg grid-cols-5 gap-0.5 px-1.5 py-1.5">
          {BOTTOM_TABS.map((tab) => {
            const isActive = bottomSelectionActive && isBottomBarActive(tab.id);
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleTabClick(tab.id)}
                className={cn(
                  'flex min-h-[52px] min-w-0 touch-manipulation flex-col items-center justify-center gap-0.5 rounded-xl px-0.5 py-1.5 text-[9px] font-semibold transition-colors touch-target sm:text-[10px]',
                  isActive
                    ? 'bg-indigo-50 text-indigo-600'
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800',
                )}
              >
                <span className="flex [&>svg]:h-[18px] [&>svg]:w-[18px] sm:[&>svg]:h-5 sm:[&>svg]:w-5">
                  {tab.icon}
                </span>
                <span className="line-clamp-2 max-h-8 w-full text-center leading-tight">{tab.label}</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => handleTabClick('profile')}
            className={cn(
              'flex min-h-[52px] min-w-0 touch-manipulation flex-col items-center justify-center gap-0.5 rounded-xl px-0.5 py-1.5 text-[9px] font-semibold transition-colors touch-target sm:text-[10px]',
              activeTab === 'profile'
                ? 'bg-indigo-50 text-indigo-600'
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800',
            )}
          >
            <User className="h-[18px] w-[18px] sm:h-5 sm:w-5" />
            <span className="line-clamp-2 max-h-8 w-full text-center leading-tight">الملف</span>
          </button>
        </div>
      </nav>

      {/* Backdrop */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeSidebar}
            className="fixed inset-0 z-40 bg-black/20 backdrop-blur-sm"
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
              stiffness: 200,
            }}
            className="fixed top-0 right-0 bottom-0 z-50 w-[280px] max-w-[85vw]"
            style={{
              top: 'env(safe-area-inset-top, 0px)',
              bottom: 'env(safe-area-inset-bottom, 0px)',
            }}
          >
            {/* Glassmorphism Sidebar Background */}
            <div className="relative flex h-full flex-col border-l border-slate-200 bg-white shadow-2xl">
              {/* Sidebar Header */}
              <div className="border-b border-slate-200 px-4 py-6">
                <h2 className="text-lg font-bold text-slate-900">القائمة</h2>
                <p className="mt-1 text-xs text-slate-500">المزيد من الأقسام</p>
              </div>

              <div className="h-[calc(100%-140px)] overflow-y-auto px-2 py-4">
                <p className="mb-2 px-2 text-xs font-semibold text-slate-400">سريع</p>
                {BOTTOM_TABS.map((tab, index) => {
                  const isActive = activeTab === tab.id;
                  return (
                    <motion.button
                      key={tab.id}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.04 }}
                      onClick={() => handleTabClick(tab.id)}
                      className={cn(
                        'mb-2 flex min-h-[44px] w-full touch-target items-center gap-3 rounded-xl border px-4 py-3.5 transition-all duration-200 touch-manipulation',
                        isActive
                          ? 'border-indigo-200 bg-indigo-50 text-indigo-600 shadow-sm shadow-indigo-500/10'
                          : 'border-transparent text-slate-600 hover:border-slate-200 hover:bg-slate-50',
                      )}
                    >
                      <div
                        className={cn(
                          'flex-shrink-0 transition-transform duration-200',
                          isActive ? 'scale-110 text-indigo-600' : 'scale-100 text-slate-500',
                        )}
                      >
                        {tab.icon}
                      </div>
                      <span
                        className={cn(
                          'flex-1 text-right text-sm',
                          isActive ? 'font-semibold' : 'font-medium',
                        )}
                      >
                        {tab.label}
                      </span>
                      {isActive && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="h-2 w-2 rounded-full bg-indigo-600 shadow-md shadow-indigo-500/50"
                        />
                      )}
                    </motion.button>
                  );
                })}

                <p className="mb-2 mt-3 px-2 text-xs font-semibold text-slate-400">أخرى</p>
                {sidebarOnlyTabs.map((tab, index) => {
                  const isActive = activeTab === tab.id;
                  return (
                    <motion.button
                      key={tab.id}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: (BOTTOM_TABS.length + index) * 0.04 }}
                      onClick={() => handleTabClick(tab.id)}
                      className={cn(
                        'mb-2 flex min-h-[44px] w-full touch-target items-center gap-3 rounded-xl border px-4 py-3.5 transition-all duration-200 touch-manipulation',
                        isActive
                          ? 'border-indigo-200 bg-indigo-50 text-indigo-600 shadow-sm shadow-indigo-500/10'
                          : 'border-transparent text-slate-600 hover:border-slate-200 hover:bg-slate-50',
                      )}
                    >
                      <div
                        className={cn(
                          'flex-shrink-0 transition-transform duration-200',
                          isActive ? 'scale-110 text-indigo-600' : 'scale-100 text-slate-500',
                        )}
                      >
                        {tab.icon}
                      </div>
                      <span
                        className={cn(
                          'flex-1 text-right text-sm',
                          isActive ? 'font-semibold' : 'font-medium',
                        )}
                      >
                        {tab.label}
                      </span>
                      {isActive && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="h-2 w-2 rounded-full bg-indigo-600 shadow-md shadow-indigo-500/50"
                        />
                      )}
                    </motion.button>
                  );
                })}
              </div>

              <div className="absolute bottom-0 left-0 right-0 border-t border-slate-200 bg-slate-50/90 px-4 py-3">
                {onLogout && (
                  <button
                    type="button"
                    onClick={() => {
                      onLogout();
                      closeSidebar();
                    }}
                    className="mb-2 flex min-h-[44px] w-full touch-manipulation items-center justify-center gap-2 rounded-xl border border-red-200 bg-white py-2.5 text-sm font-semibold text-red-600 touch-target"
                  >
                    <LogOut className="h-4 w-4" />
                    تسجيل الخروج
                  </button>
                )}
                <p className="text-center text-xs text-slate-500">إدارة الممتلكات</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
