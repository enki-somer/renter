'use client';

import { useState } from 'react';
import { Building2, ChevronDown, ChevronUp, Home, Users, Ruler, Percent, DollarSign, Filter } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import OwnerCollectorBadge from './OwnerCollectorBadge';
import { ownerApi } from '@/lib/api';
import { useQuery } from '@tanstack/react-query';
import { FullPageLoading } from '@/components/ui/UnifiedLoadingSystem';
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

interface OwnerBuildingCardProps {
  buildingData: BuildingData;
  onViewUnit?: (unitId: string) => void;
}

type UnitFilter = 'all' | 'rented' | 'empty';

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'IQD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function OwnerBuildingCard({ buildingData, onViewUnit }: OwnerBuildingCardProps) {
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
    <Card className="bg-white border-2 border-gray-200 hover:border-primary/50 transition-colors">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-3 flex-1">
            <div className="p-2 bg-primary/10 rounded-lg">
              <Building2 className="h-6 w-6 text-primary" />
            </div>
            <div className="flex-1">
              <CardTitle className="text-xl text-gray-900 mb-1">{building.name_ar}</CardTitle>
              {building.address_ar && (
                <p className="text-sm text-gray-600">{building.address_ar}</p>
              )}
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-2"
          >
            {isExpanded ? (
              <ChevronUp className="h-5 w-5" />
            ) : (
              <ChevronDown className="h-5 w-5" />
            )}
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          <div className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg">
            <Home className="h-4 w-4 text-gray-600" />
            <div>
              <p className="text-xs text-gray-600">إجمالي الوحدات</p>
              <p className="text-sm font-bold text-gray-900">{total_units}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 p-2 bg-green-50 rounded-lg">
            <Users className="h-4 w-4 text-green-600" />
            <div>
              <p className="text-xs text-gray-600">وحدات مشغولة</p>
              <p className="text-sm font-bold text-green-700">{occupied_units}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 p-2 bg-emerald-50 rounded-lg">
            <DollarSign className="h-4 w-4 text-emerald-600" />
            <div>
              <p className="text-xs text-gray-600">إجمالي الدخل</p>
              <p className="text-sm font-bold text-emerald-700">
                {total_income ? formatCurrency(total_income) : '0'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 p-2 bg-purple-50 rounded-lg">
            <Ruler className="h-4 w-4 text-purple-600" />
            <div>
              <p className="text-xs text-gray-600">مساحتي</p>
              <p className="text-sm font-bold text-purple-700">
                {Number(owner_area_sqm || 0).toFixed(2)} م²
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 p-2 bg-blue-50 rounded-lg">
            <Percent className="h-4 w-4 text-blue-600" />
            <div>
              <p className="text-xs text-gray-600">نسبة الحصة</p>
              <p className="text-sm font-bold text-blue-700">
                {Number(share_percentage || 0).toFixed(2)}%
              </p>
            </div>
          </div>
        </div>

        {/* Collectors */}
        <div>
          <p className="text-sm font-medium text-gray-700 mb-2">المحصلين المخصصين:</p>
          <OwnerCollectorBadge collectors={collectors} />
        </div>

        {/* Expanded Content */}
        {isExpanded && (
          <div className="mt-4 pt-4 border-t border-gray-200">
            {isLoadingDetails ? (
              <FullPageLoading text="جاري تحميل الوحدات..." />
            ) : buildingDetails?.units && buildingDetails.units.length > 0 ? (
              <div className="space-y-3">
                {/* Filter Buttons */}
                <div className="flex items-center gap-2 mb-3">
                  <Filter className="h-4 w-4 text-gray-500" />
                  <div className="flex items-center gap-2 flex-1">
                    <button
                      onClick={() => setUnitFilter('all')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                        unitFilter === 'all'
                          ? 'bg-primary text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      الكل ({buildingDetails.units.length})
                    </button>
                    <button
                      onClick={() => setUnitFilter('rented')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                        unitFilter === 'rented'
                          ? 'bg-green-100 text-green-700 border border-green-300'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      مشغولة ({buildingDetails.units.filter((u: Unit) => !!(u as any).renter && !!(u as any).lease).length})
                    </button>
                    <button
                      onClick={() => setUnitFilter('empty')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                        unitFilter === 'empty'
                          ? 'bg-orange-100 text-orange-700 border border-orange-300'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      فارغة ({buildingDetails.units.filter((u: Unit) => !(u as any).renter || !(u as any).lease).length})
                    </button>
                  </div>
                </div>

                {/* Units List */}
                {filteredUnits.length > 0 ? (
                  <div className="space-y-2">
                    <p className="text-sm font-medium text-gray-700">
                      الوحدات ({filteredUnits.length}):
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {filteredUnits.map((unit: Unit) => (
                    <div
                      key={unit.id}
                      onClick={() => onViewUnit?.(unit.id)}
                      className="p-3 bg-gray-50 hover:bg-gray-100 rounded-lg cursor-pointer transition-colors border border-gray-200"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-gray-900">
                            {unit.unit_display_name || unit.unit_number}
                          </p>
                          <p className="text-xs text-gray-600">
                            {unit.unit_type_ar} - الطابق {(unit as any).floor_number || 'N/A'}
                          </p>
                          {(unit as any).renter && (
                            <p className="text-xs text-green-600 mt-1">
                              مستأجر: {(unit as any).renter.name}
                            </p>
                          )}
                        </div>
                        {unit.lease && (
                          <div className="text-left">
                            <p className="text-xs text-gray-600">الإيجار</p>
                            <p className="text-sm font-bold text-primary">
                              {unit.lease.rent_amount.toLocaleString()} دينار
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Filter className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-500">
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
              <p className="text-sm text-gray-500 text-center py-4">
                لا توجد وحدات في هذا المبنى
              </p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

