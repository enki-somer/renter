'use client';

import { motion } from 'framer-motion';
import { LayoutDashboard, Receipt, Wallet, Building2, Clock, Banknote } from 'lucide-react';
import { cn } from '../../lib/utils';
import { glassStyles } from './tokens';
import { type CollectorTabType } from './types';

interface CollectorBottomNavProps {
  activeTab: CollectorTabType;
  onTabChange: (tab: CollectorTabType) => void;
  pendingExpensesCount?: number;
}

const tabs: { id: CollectorTabType; label: string; icon: React.ElementType }[] = [
  { id: 'overview', label: 'نظرة عامة', icon: LayoutDashboard },
  { id: 'collections', label: 'الإيصالات', icon: Receipt },
  { id: 'expenses', label: 'المصروفات', icon: Wallet },
  { id: 'buildings', label: 'المباني', icon: Building2 },
  { id: 'activities', label: 'الأنشطة', icon: Clock },
  { id: 'loans', label: 'السلف', icon: Banknote },
];

export default function CollectorBottomNav({
  activeTab,
  onTabChange,
  pendingExpensesCount = 0,
}: CollectorBottomNavProps) {
  return (
    <div 
      className="fixed bottom-0 left-0 right-0 z-50"
      style={{
        paddingBottom: 'env(safe-area-inset-bottom, 0px)'
      }}
    >
      {/* Glassmorphism container */}
      <div 
        className="mx-3 mb-3 rounded-2xl overflow-hidden"
        style={{
          ...glassStyles.card,
          boxShadow: '0 -4px 24px rgba(15, 23, 42, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.8)',
        }}
      >
        <div className="flex items-center justify-around h-16 px-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            const showBadge = tab.id === 'expenses' && pendingExpensesCount > 0;
            
            return (
              <motion.button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                whileTap={{ scale: 0.92 }}
                className={cn(
                  'relative flex flex-col items-center justify-center flex-1 h-full transition-colors rounded-xl mx-0.5',
                  isActive ? 'text-violet-400' : 'text-slate-400/70'
                )}
              >
                {/* Icon container */}
                <div className="relative">
                  <motion.div
                    animate={{ 
                      scale: isActive ? 1.1 : 1,
                      y: isActive ? -2 : 0 
                    }}
                    transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                  >
                    <Icon className="w-5 h-5" />
                  </motion.div>
                  
                  {/* Active glow */}
                  {isActive && (
                    <motion.div 
                      layoutId="navGlow"
                      className="absolute inset-0 rounded-full"
                      style={{
                        background: 'radial-gradient(circle, rgba(139, 92, 246, 0.4) 0%, transparent 70%)',
                        filter: 'blur(8px)',
                        transform: 'scale(2)',
                        zIndex: -1
                      }}
                    />
                  )}
                  
                  {/* Badge */}
                  {showBadge && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 bg-amber-500 text-[10px] font-bold text-white rounded-full flex items-center justify-center"
                    >
                      {pendingExpensesCount > 99 ? '99+' : pendingExpensesCount}
                    </motion.span>
                  )}
                </div>
                
                {/* Label */}
                <motion.span 
                  animate={{ 
                    opacity: isActive ? 1 : 0.7,
                    y: isActive ? 0 : 2
                  }}
                  className={cn(
                    'text-[10px] font-medium mt-1 transition-colors',
                    isActive ? 'text-violet-400' : 'text-slate-400/70'
                  )}
                >
                  {tab.label}
                </motion.span>
                
                {/* Active indicator pill */}
                {isActive && (
                  <motion.div 
                    layoutId="activeNavIndicator"
                    className="absolute bottom-1.5 w-6 h-1 bg-violet-500 rounded-full"
                    transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                    style={{
                      boxShadow: '0 0 8px rgba(139, 92, 246, 0.6)'
                    }}
                  />
                )}
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
