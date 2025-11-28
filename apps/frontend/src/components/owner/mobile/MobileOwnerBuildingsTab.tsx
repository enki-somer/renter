'use client';

import { useState } from 'react';
import { Building2, ChevronDown, ChevronUp, Home, Users, Ruler, Percent, DollarSign, User, Filter } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ownerApi } from '@/lib/api';
import { useQuery } from '@tanstack/react-query';
import { formatCurrency } from '@/utils/formatters';
import { Unit } from '@/types';

interface BuildingData {
  building: {
    id: string;
    name_ar: string;
    address_ar?: string;
    total_area_sqm?: number;
  };
  owner_area_sqm: number;
  share_percentage: number;
  collectors: Array<{ id: string; name: string; phone?: string }>;
  total_units: number;
  occupied_units: number;
  total_income?: number;
}

interface MobileOwnerBuildingsTabProps {
  month: number;
  year: number;
  onViewUnit: (unit: Unit) => void;
  selectedBuildingId?: string | null;
}

export default function MobileOwnerBuildingsTab({ month, year, onViewUnit, selectedBuildingId }: MobileOwnerBuildingsTabProps) {
  const { data: dashboardData, isLoading } = useQuery({
    queryKey: ['owner-dashboard', month, year, selectedBuildingId],
    queryFn: () => ownerApi.getMyDashboard(month, year, selectedBuildingId || undefined),
  });

  // Filter buildings if a specific building is selected
  const buildingsToShow = selectedBuildingId 
    ? dashboardData?.buildings?.filter((b: any) => b.building.id === selectedBuildingId) || []
    : dashboardData?.buildings || [];

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="bg-gray-800/60 border-gray-700/50 animate-pulse">
            <CardContent className="p-5">
              <div className="h-32"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (!buildingsToShow || buildingsToShow.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-4">
        <Building2 className="w-20 h-20 text-gray-600 mb-4" />
        <p className="text-lg text-gray-400 mb-2 font-medium">
          {selectedBuildingId ? 'لا توجد بيانات لهذا المبنى' : 'لا توجد مباني مخصصة لك'}
        </p>
        {!selectedBuildingId && (
          <p className="text-sm text-gray-500 text-center">
            يرجى الاتصال بالمدير لإضافة مباني
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-3 pb-4">
      {buildingsToShow.map((buildingData: BuildingData) => (
        <BuildingCard
          key={buildingData.building.id}
          buildingData={buildingData}
          onViewUnit={onViewUnit}
        />
      ))}
    </div>
  );
}

type UnitFilter = 'all' | 'rented' | 'empty';

function BuildingCard({ buildingData, onViewUnit }: { buildingData: BuildingData; onViewUnit: (unit: Unit) => void }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [unitFilter, setUnitFilter] = useState<UnitFilter>('all');
  const { building, owner_area_sqm, share_percentage, collectors, total_units, occupied_units, total_income } = buildingData;

  const { data: buildingDetails, isLoading: isLoadingDetails } = useQuery({
    queryKey: ['owner-building-details', building.id],
    queryFn: () => ownerApi.getBuildingDetails(building.id),
    enabled: isExpanded,
  });

  // Filter units based on selected filter
  const filteredUnits = buildingDetails?.units?.filter((unit: Unit) => {
    const hasRenter = !!(unit as any).renter && !!(unit as any).lease;
    switch (unitFilter) {
      case 'rented':
        return hasRenter;
      case 'empty':
        return !hasRenter;
      default:
        return true;
    }
  }) || [];

  return (
    <Card className="bg-gray-800/60 border-gray-700/50">
      <CardContent className="p-4">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-start gap-3 flex-1">
            <div className="w-12 h-12 rounded-lg bg-primary/20 flex items-center justify-center flex-shrink-0">
              <Building2 className="w-6 h-6 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-lg font-bold text-white mb-1">{building.name_ar}</h3>
              {building.address_ar && (
                <p className="text-sm text-gray-400 truncate">{building.address_ar}</p>
              )}
            </div>
          </div>
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="h-10 w-10 flex items-center justify-center text-gray-400 hover:text-white hover:bg-gray-700/50 rounded-lg touch-target"
          >
            {isExpanded ? (
              <ChevronUp className="h-5 w-5" />
            ) : (
              <ChevronDown className="h-5 w-5" />
            )}
          </button>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 gap-2 mb-4">
          <div className="p-2.5 bg-gray-700/50 rounded-lg">
            <div className="flex items-center gap-2 mb-1">
              <Home className="h-4 w-4 text-gray-400" />
              <p className="text-xs text-gray-400">إجمالي الوحدات</p>
            </div>
            <p className="text-base font-bold text-white">{total_units}</p>
          </div>
          <div className="p-2.5 bg-gray-700/50 rounded-lg">
            <div className="flex items-center gap-2 mb-1">
              <Users className="h-4 w-4 text-green-400" />
              <p className="text-xs text-gray-400">وحدات مشغولة</p>
            </div>
            <p className="text-base font-bold text-green-400">{occupied_units}</p>
          </div>
          <div className="p-2.5 bg-gray-700/50 rounded-lg">
            <div className="flex items-center gap-2 mb-1">
              <DollarSign className="h-4 w-4 text-emerald-400" />
              <p className="text-xs text-gray-400">إجمالي الدخل</p>
            </div>
            <p className="text-base font-bold text-emerald-400">
              {total_income ? formatCurrency(total_income) : '0'} د.ع
            </p>
          </div>
          <div className="p-2.5 bg-gray-700/50 rounded-lg">
            <div className="flex items-center gap-2 mb-1">
              <Ruler className="h-4 w-4 text-purple-400" />
              <p className="text-xs text-gray-400">مساحتي</p>
            </div>
            <p className="text-base font-bold text-purple-400">
              {Number(owner_area_sqm || 0).toFixed(2)} م²
            </p>
          </div>
        </div>

        {/* Share Percentage */}
        <div className="mb-4 p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Percent className="h-4 w-4 text-blue-400" />
              <p className="text-sm text-gray-300">نسبة الحصة</p>
            </div>
            <p className="text-base font-bold text-blue-400">
              {Number(share_percentage || 0).toFixed(2)}%
            </p>
          </div>
        </div>

        {/* Collectors */}
        {collectors.length > 0 && (
          <div className="mb-4">
            <p className="text-sm font-medium text-gray-300 mb-2">المحصلين المخصصين:</p>
            <div className="flex flex-wrap gap-2">
              {collectors.map((collector) => (
                <div
                  key={collector.id}
                  className="flex items-center gap-2 px-3 py-1.5 bg-primary/30 border border-primary/50 rounded-lg backdrop-blur-sm"
                >
                  <User className="h-3.5 w-3.5 text-gray-300" />
                  <span className="text-xs font-semibold text-gray-300">{collector.name}</span>
                  {collector.phone && (
                    <span className="text-xs font-medium text-gray-300">({collector.phone})</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Expanded Content - Units */}
        {isExpanded && (
          <div className="mt-4 pt-4 border-t border-gray-700/50">
            {isLoadingDetails ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                <p className="text-sm text-gray-400 mt-2">جاري تحميل الوحدات...</p>
              </div>
            ) : buildingDetails?.units && buildingDetails.units.length > 0 ? (
              <div className="space-y-3">
                {/* Filter Buttons */}
                <div className="flex items-center gap-2 mb-3">
                  <Filter className="h-4 w-4 text-gray-400" />
                  <div className="flex items-center gap-2 flex-1 overflow-x-auto scrollbar-hide">
                    <button
                      onClick={() => setUnitFilter('all')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors touch-target whitespace-nowrap ${
                        unitFilter === 'all'
                          ? 'bg-primary text-white'
                          : 'bg-gray-700/50 text-gray-300 hover:bg-gray-700'
                      }`}
                    >
                      الكل ({buildingDetails.units.length})
                    </button>
                    <button
                      onClick={() => setUnitFilter('rented')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors touch-target whitespace-nowrap ${
                        unitFilter === 'rented'
                          ? 'bg-green-500/20 text-green-400 border border-green-500/50'
                          : 'bg-gray-700/50 text-gray-300 hover:bg-gray-700'
                      }`}
                    >
                      مشغولة ({buildingDetails.units.filter((u: Unit) => !!(u as any).renter && !!(u as any).lease).length})
                    </button>
                    <button
                      onClick={() => setUnitFilter('empty')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors touch-target whitespace-nowrap ${
                        unitFilter === 'empty'
                          ? 'bg-orange-500/20 text-orange-400 border border-orange-500/50'
                          : 'bg-gray-700/50 text-gray-300 hover:bg-gray-700'
                      }`}
                    >
                      فارغة ({buildingDetails.units.filter((u: Unit) => !(u as any).renter || !(u as any).lease).length})
                    </button>
                  </div>
                </div>

                {/* Units List */}
                {filteredUnits.length > 0 ? (
                  <div className="space-y-2">
                    <p className="text-sm font-medium text-gray-300">
                      الوحدات ({filteredUnits.length}):
                    </p>
                    {filteredUnits.map((unit: Unit) => (
                  <div
                    key={unit.id}
                    onClick={() => onViewUnit(unit)}
                    className="p-3 bg-gray-700/50 hover:bg-gray-700 rounded-lg cursor-pointer transition-colors border border-gray-600/50 touch-target"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-white mb-1">
                          {unit.unit_display_name || unit.unit_number}
                        </p>
                        <p className="text-xs text-gray-400">
                          {unit.unit_type_ar} - الطابق {(unit as any).floor_number || 'N/A'}
                        </p>
                        {(unit as any).renter && (
                          <p className="text-xs text-green-400 mt-1">
                            مستأجر: {(unit as any).renter.name}
                          </p>
                        )}
                      </div>
                      {unit.lease && (
                        <div className="text-left ml-3">
                          <p className="text-xs text-gray-400">الإيجار</p>
                          <p className="text-sm font-bold text-emerald-400">
                            {formatCurrency(unit.lease.rent_amount)} د.ع
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Filter className="w-12 h-12 text-gray-600 mx-auto mb-2" />
                    <p className="text-sm text-gray-400">
                      {unitFilter === 'rented' 
                        ? 'لا توجد وحدات مشغولة' 
                        : unitFilter === 'empty'
                        ? 'لا توجد وحدات فارغة'
                        : 'لا توجد وحدات'}
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-8">
                <Home className="w-12 h-12 text-gray-600 mx-auto mb-2" />
                <p className="text-sm text-gray-400">لا توجد وحدات في هذا المبنى</p>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

