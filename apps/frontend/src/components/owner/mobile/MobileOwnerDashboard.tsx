'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { Menu, X, ChevronRight } from 'lucide-react';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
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
import MobileOwnerFinancialReportTab from './MobileOwnerFinancialReportTab';
import MobileOwnerUnitDetails from './MobileOwnerUnitDetails';
import MobileOwnerProfileTab from './MobileOwnerProfileTab';
import OwnerBottomNav from './OwnerBottomNav';
import OwnerPropertyFilterRow from './OwnerPropertyFilterRow';
import type { OwnerMobileTabType } from './ownerMobileTabTypes';
import { Unit } from '@/types';
import NotificationPanel from '@/components/fcm/NotificationPanel';
import { monthNameAr } from './ownerMonthNames';
import { ownerPremium } from './ownerPremiumTheme';
import { cn } from '@/lib/utils';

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
  const [activeTab, setActiveTab] = useState<OwnerMobileTabType>('overview');
  const [selectedUnit, setSelectedUnit] = useState<Unit | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const tabBeforeProfileRef = useRef<OwnerMobileTabType>('overview');

  const { data: dashboardData } = useQuery({
    queryKey: ['owner-dashboard', month, year],
    queryFn: () => ownerApi.getMyDashboard(month, year),
  });

  const { data: insuranceDeposits = [] } = useQuery({
    queryKey: ['owner-insurance-deposits', user?.id],
    queryFn: () => {
      if (!user?.id) return [];
      return insuranceApi.getOwnerDeposits(user.id);
    },
    enabled: !!user?.id,
  });

  const hasInsuranceDeposits = insuranceDeposits.length > 0;

  useEffect(() => {
    if (activeTab === 'insurances' && !hasInsuranceDeposits) {
      setActiveTab('overview');
    }
  }, [activeTab, hasInsuranceDeposits]);

  const handleTabChange = useCallback(
    (t: OwnerMobileTabType) => {
      if (t === 'profile' && activeTab !== 'profile') {
        tabBeforeProfileRef.current = activeTab;
      }
      setActiveTab(t);
    },
    [activeTab],
  );

  const exitProfile = useCallback(() => {
    setActiveTab(tabBeforeProfileRef.current);
  }, []);

  const buildings =
    dashboardData?.buildings?.map((b: { building: { id: string; name_ar: string } }) => ({
      id: b.building.id,
      name_ar: b.building.name_ar,
    })) || [];

  const periodLabel = `${monthNameAr(month)} ${year}`;

  const handleViewUnit = (unit: Unit) => {
    setSelectedUnit(unit);
  };

  const handleCloseUnitDetails = () => {
    setSelectedUnit(null);
  };

  const isProfile = activeTab === 'profile';

  return (
    <div
      className={cn(
        ownerPremium.bg,
        'flex flex-1 flex-col overflow-hidden text-slate-900',
      )}
    >
      <div className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur-md ios-safe-area">
        <div className="px-4 py-3">
          <div className="mb-1 flex items-center gap-2 overflow-visible">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center">
              {isProfile ? (
                <button
                  type="button"
                  onClick={exitProfile}
                  className={ownerPremium.iconButton}
                  aria-label="رجوع"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                  className={ownerPremium.iconButton}
                  aria-label="القائمة"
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
                </button>
              )}
            </div>

            <div className="min-w-0 flex-1 text-center">
              <h1 className="text-[22px] font-bold leading-tight text-slate-900">
                {isProfile
                  ? 'الملف الشخصي'
                  : activeTab === 'buildings'
                    ? 'المباني'
                    : activeTab === 'financialReport'
                      ? 'التقارير المالية'
                      : 'الرئيسية'}
              </h1>
              {!isProfile ? (
                <p className="mt-0.5 text-xs font-semibold text-slate-500">{periodLabel}</p>
              ) : null}
            </div>

            <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-visible">
              {isProfile ? (
                <span className="h-11 w-11" aria-hidden />
              ) : (
                <NotificationPanel
                  user={user}
                  triggerButtonClassName="h-11 w-11 min-h-[44px] min-w-[44px] shrink-0 rounded-full border-0 bg-transparent p-0 text-slate-900 shadow-none hover:bg-slate-100/90"
                  triggerIconClassName="h-[22px] w-[22px] text-slate-900"
                  triggerClassName="flex h-full w-full items-center justify-center"
                />
              )}
            </div>
          </div>

          {!isProfile ? (
            <OwnerPropertyFilterRow
              buildings={buildings}
              selectedBuildingId={selectedBuildingId}
              onBuildingChange={onBuildingChange}
              month={month}
              year={year}
              onMonthChange={onMonthChange}
              onYearChange={onYearChange}
            />
          ) : null}
        </div>
      </div>

      <div className="mobile-scroll ios-content-padding flex-1 overflow-y-auto pb-[calc(4.5rem+env(safe-area-inset-bottom,0px))]">
        <div className="p-4">
          {activeTab === 'overview' && (
            <MobileOwnerOverviewTab
              month={month}
              year={year}
              selectedBuildingId={selectedBuildingId}
              onNavigateToBuildings={() => setActiveTab('buildings')}
            />
          )}
          {activeTab === 'buildings' && (
            <MobileOwnerBuildingsTab
              month={month}
              year={year}
              onViewUnit={handleViewUnit}
              selectedBuildingId={selectedBuildingId}
              onViewTenantPayments={(buildingId) => {
                onBuildingChange(buildingId);
                setActiveTab('receipts');
                toast.info('الإيصالات', { description: 'يعرض تبويب الإيصالات دفعات المستأجرين لهذا المبنى.' });
              }}
            />
          )}
          {activeTab === 'receipts' && (
            <MobileOwnerReceiptsTab month={month} year={year} selectedBuildingId={selectedBuildingId} />
          )}
          {activeTab === 'expenses' && (
            <MobileOwnerExpensesTab month={month} year={year} selectedBuildingId={selectedBuildingId} />
          )}
          {activeTab === 'financialReport' && (
            <MobileOwnerFinancialReportTab
              month={month}
              year={year}
              selectedBuildingId={selectedBuildingId}
              onMonthChange={onMonthChange}
              onBuildingChange={onBuildingChange}
              buildings={buildings}
              insuranceDeposits={insuranceDeposits}
              onNavigateToInsurances={() => setActiveTab('insurances')}
            />
          )}
          {activeTab === 'auditTrail' && (
            <MobileOwnerAuditTrailTab month={month} year={year} selectedBuildingId={selectedBuildingId} />
          )}
          {activeTab === 'tenants' && (
            <MobileOwnerTenantsTab month={month} year={year} selectedBuildingId={selectedBuildingId} />
          )}
          {activeTab === 'insurances' && (
            <MobileOwnerInsuranceDepositsTab month={month} year={year} />
          )}
          {activeTab === 'profile' && <MobileOwnerProfileTab onLogout={() => logout()} />}
        </div>
      </div>

      <OwnerBottomNav
        activeTab={activeTab}
        onTabChange={handleTabChange}
        showInsuranceTab={hasInsuranceDeposits}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        onLogout={() => logout()}
      />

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
