'use client';

import { useState, useEffect } from 'react';
import { ArrowRight, LogOut, Menu, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { useQuery } from '@tanstack/react-query';
import { ownerApi, insuranceApi } from '@/lib/api';
import Image from 'next/image';
import MobileOwnerOverviewTab from './MobileOwnerOverviewTab';
import MobileOwnerBuildingsTab from './MobileOwnerBuildingsTab';
import MobileOwnerReceiptsTab from './MobileOwnerReceiptsTab';
import MobileOwnerExpensesTab from './MobileOwnerExpensesTab';
import MobileOwnerAuditTrailTab from './MobileOwnerAuditTrailTab';
import MobileOwnerTenantsTab from './MobileOwnerTenantsTab';
import MobileOwnerInsuranceDepositsTab from './MobileOwnerInsuranceDepositsTab';
import MobileOwnerUnitDetails from './MobileOwnerUnitDetails';
import OwnerBottomNav from './OwnerBottomNav';
import OwnerBuildingSelector from './OwnerBuildingSelector';
import { Unit } from '@/types';
import NotificationPanel from '@/components/fcm/NotificationPanel';

type TabType = 'overview' | 'buildings' | 'receipts' | 'expenses' | 'activity' | 'tenants' | 'insurances';

interface MobileOwnerDashboardProps {
  month: number;
  year: number;
  onMonthChange: (month: number) => void;
  onYearChange: (year: number) => void;
  selectedBuildingId: string | null;
  onBuildingChange: (buildingId: string | null) => void;
}

export default function MobileOwnerDashboard({
  month,
  year,
  onMonthChange,
  onYearChange,
  selectedBuildingId,
  onBuildingChange,
}: MobileOwnerDashboardProps) {
  const { logout, user } = useAuth();
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [selectedUnit, setSelectedUnit] = useState<Unit | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  // Fetch dashboard data to get buildings list
  const { data: dashboardData } = useQuery({
    queryKey: ['owner-dashboard', month, year],
    queryFn: () => ownerApi.getMyDashboard(month, year),
  });

  // Check if owner has insurance deposits
  const { data: insuranceDeposits = [] } = useQuery({
    queryKey: ['owner-insurance-deposits', user?.id],
    queryFn: () => {
      if (!user?.id) return [];
      return insuranceApi.getOwnerDeposits(user.id);
    },
    enabled: !!user?.id,
  });

  const hasInsuranceDeposits = insuranceDeposits.length > 0;

  // Redirect to overview if user is on insurance tab but has no deposits
  useEffect(() => {
    if (activeTab === 'insurances' && !hasInsuranceDeposits) {
      setActiveTab('overview');
    }
  }, [activeTab, hasInsuranceDeposits]);

  const buildings = dashboardData?.buildings?.map((b: any) => ({
    id: b.building.id,
    name_ar: b.building.name_ar,
  })) || [];

  // Auto-select if only one building
  useEffect(() => {
    if (buildings.length === 1 && !selectedBuildingId) {
      onBuildingChange(buildings[0].id);
    }
  }, [buildings, selectedBuildingId, onBuildingChange]);
  
  const ownerName = user?.name || 'المالك';

  const handleViewUnit = (unit: Unit) => {
    setSelectedUnit(unit);
  };

  const handleCloseUnitDetails = () => {
    setSelectedUnit(null);
  };

  return (
    <div className="flex-1 flex flex-col bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 overflow-hidden">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-gradient-to-br from-gray-900/98 via-gray-900/95 to-gray-800/98 backdrop-blur-xl border-b border-white/10 shadow-lg ios-safe-area">
        <div className="px-4 py-4">
          {/* Top Row: Actions and Logo */}
          <div className="flex items-center justify-between mb-4">
            {/* Left: Menu Button */}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="h-10 w-10 p-0 text-gray-300 hover:text-white hover:bg-white/10 touch-target rounded-xl transition-all duration-200"
              aria-label="Toggle menu"
            >
              <AnimatePresence mode="wait">
                {isSidebarOpen ? (
                  <motion.div
                    key="close"
                    initial={{ rotate: -90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: 90, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <X className="h-5 w-5" />
                  </motion.div>
                ) : (
                  <motion.div
                    key="menu"
                    initial={{ rotate: 90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: -90, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Menu className="h-5 w-5" />
                  </motion.div>
                )}
              </AnimatePresence>
            </Button>

            {/* Center: Logo */}
            <div className="flex-1 flex justify-center">
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.3 }}
                className="flex items-center justify-center"
              >
                <Image
                  src="/logo/queen.svg"
                  alt="الملكية"
                  width={48}
                  height={48}
                  className="h-12 w-12 object-contain"
                  priority
                />
              </motion.div>
            </div>

            {/* Right: Notifications and Logout */}
            <div className="flex items-center gap-2">
              <NotificationPanel user={user} />
              <Button
                variant="ghost"
                size="sm"
                onClick={() => logout()}
                className="h-10 w-10 p-0 text-gray-300 hover:text-red-400 hover:bg-red-500/10 touch-target rounded-xl transition-all duration-200"
              >
                <LogOut className="h-5 w-5" />
              </Button>
            </div>
          </div>

          {/* Greeting */}
          <div className="text-center mb-3 space-y-1">
            <h1 className="text-sm font-medium text-gray-300 leading-tight">
              أهلاً بك في نظام الملكية - قسم إدارة العقود
            </h1>
            <h2 className="text-base font-semibold text-white leading-tight">
              السيد <span className="text-amber-400 font-bold drop-shadow-[0_0_8px_rgba(251,191,36,0.4)]">{ownerName}</span> المحترم
            </h2>
          </div>

          {/* Building Selector */}
          <OwnerBuildingSelector
            buildings={buildings}
            selectedBuildingId={selectedBuildingId}
            onBuildingChange={onBuildingChange}
          />

          {/* Month/Year Selector */}
          <div className="flex items-center justify-end gap-1">
            <select
              value={month}
              onChange={(e) => onMonthChange(Number(e.target.value))}
              className="text-xs bg-gray-800 text-white border border-gray-600 rounded px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-primary touch-action-manipulation min-h-[44px]"
            >
              {Array.from({ length: 12 }, (_, i) => i + 1).map(m => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
            <span className="text-gray-400 text-xs">/</span>
            <select
              value={year}
              onChange={(e) => onYearChange(Number(e.target.value))}
              className="text-xs bg-gray-800 text-white border border-gray-600 rounded px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-primary touch-action-manipulation min-h-[44px]"
            >
              {Array.from({ length: 10 }, (_, i) => new Date().getFullYear() - 5 + i).map(y => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto mobile-scroll ios-content-padding">
        <div className="p-4">
          {activeTab === 'overview' && (
            <MobileOwnerOverviewTab 
              month={month} 
              year={year} 
              selectedBuildingId={selectedBuildingId}
            />
          )}
          {activeTab === 'buildings' && (
            <MobileOwnerBuildingsTab
              month={month}
              year={year}
              onViewUnit={handleViewUnit}
              selectedBuildingId={selectedBuildingId}
            />
          )}
          {activeTab === 'receipts' && (
            <MobileOwnerReceiptsTab 
              month={month} 
              year={year} 
              selectedBuildingId={selectedBuildingId}
            />
          )}
          {activeTab === 'expenses' && (
            <MobileOwnerExpensesTab 
              month={month} 
              year={year} 
              selectedBuildingId={selectedBuildingId}
            />
          )}
          {activeTab === 'activity' && (
            <MobileOwnerAuditTrailTab 
              month={month} 
              year={year} 
              selectedBuildingId={selectedBuildingId}
            />
          )}
          {activeTab === 'tenants' && (
            <MobileOwnerTenantsTab 
              month={month} 
              year={year} 
              selectedBuildingId={selectedBuildingId}
            />
          )}
          {activeTab === 'insurances' && (
            <MobileOwnerInsuranceDepositsTab 
              month={month} 
              year={year} 
            />
          )}
        </div>
      </div>

      {/* Sidebar Navigation */}
      <OwnerBottomNav 
        activeTab={activeTab} 
        onTabChange={setActiveTab}
        showInsuranceTab={hasInsuranceDeposits}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      {/* Unit Details Modal */}
      {selectedUnit && (
        <MobileOwnerUnitDetails
          unit={selectedUnit}
          isOpen={!!selectedUnit}
          onClose={handleCloseUnitDetails}
        />
      )}
    </div>
  );
}

