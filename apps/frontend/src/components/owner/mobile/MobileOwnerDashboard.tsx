'use client';

import { useState, useEffect } from 'react';
import { ArrowRight, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { useQuery } from '@tanstack/react-query';
import { ownerApi, insuranceApi } from '@/lib/api';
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
import NotificationPermissionButton from '@/components/fcm/NotificationPermissionButton';
import NotificationPanel from '@/components/fcm/NotificationPanel';
import { Unit } from '@/types';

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
  
  // Get time-based greeting
  const getTimeGreeting = () => {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) return 'صباح الخير';
    if (hour >= 12 && hour < 17) return 'مساء الخير';
    if (hour >= 17 && hour < 21) return 'مساء الخير';
    return 'مساء الخير';
  };
  
  const ownerName = user?.name || 'المالك';
  const greeting = `${getTimeGreeting()}، السيد ${ownerName}`;

  const handleViewUnit = (unit: Unit) => {
    setSelectedUnit(unit);
  };

  const handleCloseUnitDetails = () => {
    setSelectedUnit(null);
  };

  return (
    <div className="flex-1 flex flex-col bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 overflow-hidden">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-gray-900/95 backdrop-blur-sm border-b border-gray-700/50 ios-safe-area">
        <div className="px-3 py-3">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex-1 text-right">
              <h1 className="text-lg font-bold text-white">مرحباً {greeting}</h1>
              <p className="text-xs text-gray-400 mt-0.5">عرض شامل لمباني وممتلكاتك</p>
            </div>
            <div className="flex items-center gap-2">
              <NotificationPanel />
              <NotificationPermissionButton />
              <Button
                variant="ghost"
                size="sm"
                onClick={() => logout()}
                className="h-10 w-10 p-0 text-gray-400 hover:text-red-400 hover:bg-red-500/10 touch-target"
              >
                <LogOut className="h-5 w-5" />
              </Button>
            </div>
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
      <div className="flex-1 overflow-y-auto mobile-scroll pb-20 md:pb-24 ios-content-padding">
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

      {/* Bottom Navigation */}
      <OwnerBottomNav 
        activeTab={activeTab} 
        onTabChange={setActiveTab}
        showInsuranceTab={hasInsuranceDeposits}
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

