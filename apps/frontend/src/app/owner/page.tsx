'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ownerApi } from '@/lib/api';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import { FullPageLoading } from '@/components/ui/UnifiedLoadingSystem';
import OwnerFinancialSummary from '@/components/owner/OwnerFinancialSummary';
import OwnerBuildingCard from '@/components/owner/OwnerBuildingCard';
import OwnerUnitDetails from '@/components/owner/OwnerUnitDetails';
import OwnerAuditTrail from '@/components/owner/OwnerAuditTrail';
import MonthFilter from '@/components/collectors/MonthFilter';
import { Building2, FileText, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';

export default function OwnerDashboard() {
  const { logout } = useAuth();
  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());
  const [selectedUnitId, setSelectedUnitId] = useState<string | null>(null);
  const [selectedUnit, setSelectedUnit] = useState<any | null>(null);

  // Fetch dashboard data
  const { data: dashboardData, isLoading: isLoadingDashboard } = useQuery({
    queryKey: ['owner-dashboard', selectedMonth, selectedYear],
    queryFn: () => ownerApi.getMyDashboard(selectedMonth, selectedYear),
  });

  // Fetch financial summary
  const { data: financialSummary, isLoading: isLoadingSummary } = useQuery({
    queryKey: ['owner-financial-summary', selectedMonth, selectedYear],
    queryFn: () => ownerApi.getFinancialSummary(selectedMonth, selectedYear),
  });

  // Fetch audit trail
  const { data: auditTrail = [], isLoading: isLoadingAuditTrail } = useQuery({
    queryKey: ['owner-audit-trail', selectedMonth, selectedYear],
    queryFn: () => ownerApi.getAuditTrail(selectedMonth, selectedYear),
  });

  const handleViewUnit = async (unitId: string) => {
    setSelectedUnitId(unitId);
    
    // Search through all buildings to find the unit
    if (dashboardData?.buildings) {
      for (const buildingData of dashboardData.buildings) {
        try {
          const details = await ownerApi.getBuildingDetails(buildingData.building.id);
          const unit = details?.units?.find((u: any) => u.id === unitId);
          if (unit) {
            setSelectedUnit(unit);
            return;
          }
        } catch (error) {
          console.error('Error fetching building details:', error);
        }
      }
    }
  };

  const handleCloseUnitDetails = () => {
    setSelectedUnit(null);
    setSelectedUnitId(null);
  };

  return (
    <ProtectedRoute allowedRoles={['owner']}>
      <div className="bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen p-4 md:p-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <header className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-primary/10 rounded-xl">
                  <Building2 className="h-8 w-8 text-primary" />
                </div>
                <div>
                  <h1 className="text-3xl md:text-4xl font-bold text-gray-900">
                    لوحة تحكم المالك
                  </h1>
                  <p className="text-gray-600 mt-1">
                    عرض شامل لمباني وممتلكاتك
                  </p>
                </div>
              </div>
              <Button
                variant="outline"
                onClick={() => logout()}
                className="flex items-center gap-2 border-red-300 text-red-700 hover:bg-red-50"
              >
                <LogOut className="h-5 w-5" />
                <span>تسجيل الخروج</span>
              </Button>
            </div>

            {/* Month Filter */}
            <div className="flex items-center justify-between flex-wrap gap-4">
              <MonthFilter
                month={selectedMonth}
                year={selectedYear}
                onMonthChange={setSelectedMonth}
                onYearChange={setSelectedYear}
              />
            </div>
          </header>

          {isLoadingDashboard ? (
            <FullPageLoading text="جاري تحميل البيانات..." />
          ) : (
            <div className="space-y-8">
              {/* Financial Summary */}
              <OwnerFinancialSummary
                summary={financialSummary || {
                  total_collections_share: 0,
                  total_expenses_share: 0,
                  net_amount: 0,
                  total_area_owned: 0,
                }}
                isLoading={isLoadingSummary}
              />

              {/* Buildings List */}
              <div>
                <div className="flex items-center gap-3 mb-6">
                  <FileText className="h-6 w-6 text-gray-700" />
                  <h2 className="text-2xl font-bold text-gray-900">المباني الخاصة بك</h2>
                </div>

                {dashboardData?.buildings && dashboardData.buildings.length > 0 ? (
                  <div className="space-y-4">
                    {dashboardData.buildings.map((buildingData: any) => (
                      <OwnerBuildingCard
                        key={buildingData.building.id}
                        buildingData={buildingData}
                        onViewUnit={handleViewUnit}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="bg-white rounded-lg border-2 border-gray-200 p-12 text-center">
                    <Building2 className="h-16 w-16 mx-auto mb-4 text-gray-400" />
                    <p className="text-lg text-gray-600 mb-2">لا توجد مباني مخصصة لك</p>
                    <p className="text-sm text-gray-500">
                      يرجى الاتصال بالمدير لإضافة مباني
                    </p>
                  </div>
                )}
              </div>

              {/* Audit Trail */}
              <div>
                <div className="flex items-center gap-3 mb-6">
                  <FileText className="h-6 w-6 text-gray-700" />
                  <h2 className="text-2xl font-bold text-gray-900">
                    سجل التدقيق - {selectedMonth}/{selectedYear}
                  </h2>
                </div>
                <OwnerAuditTrail items={auditTrail} isLoading={isLoadingAuditTrail} />
              </div>
            </div>
          )}
        </div>

        {/* Unit Details Modal */}
        {selectedUnit && (
          <OwnerUnitDetails
            unit={selectedUnit}
            isOpen={!!selectedUnit}
            onClose={handleCloseUnitDetails}
          />
        )}
      </div>
    </ProtectedRoute>
  );
}
