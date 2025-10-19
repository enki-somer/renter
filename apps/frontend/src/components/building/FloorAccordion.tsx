'use client';

import React, { useState } from 'react';
import { 
  ChevronDown, 
  ChevronUp, 
  Home, 
  Users, 
  DollarSign,
  Grid3X3,
  Map,
  Plus,
  Settings
} from 'lucide-react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import InteractiveUnitCard from './InteractiveUnitCard';

interface FloorData {
  id: string;
  floor_number: number;
  name?: string;
  name_ar?: string;
  units: any[];
  occupiedUnits: any[];
  revenue: number;
}

interface FloorAccordionProps {
  floor: FloorData;
  isExpanded: boolean;
  onToggle: () => void;
  occupiedUnits: any[];
  onAddUnit?: (floorId: string) => void;
  onFloorSettings?: (floorId: string) => void;
  onViewUnitDetails?: (unit: any) => void;
  onEditUnit?: (unit: any) => void;
  onMoreUnitActions?: (unit: any) => void;
  onManageLease?: (unit: any, lease: any) => void;
  onPaymentRecords?: (unit: any, lease: any) => void;
  onRenterDetails?: (renter: any) => void;
  onAddRenter?: (unit: any) => void;
}

export default function FloorAccordion({ 
  floor, 
  isExpanded, 
  onToggle, 
  occupiedUnits,
  onAddUnit,
  onFloorSettings,
  onViewUnitDetails,
  onEditUnit,
  onMoreUnitActions,
  onManageLease,
  onPaymentRecords,
  onRenterDetails,
  onAddRenter
}: FloorAccordionProps) {
  const [viewMode, setViewMode] = useState<'grid' | 'floorplan'>('grid');

  const occupancyPercentage = floor.units.length > 0 
    ? (floor.occupiedUnits.length / floor.units.length) * 100 
    : 0;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'IQD',
    }).format(amount);
  };

  const getOccupancyColor = (percentage: number) => {
    if (percentage >= 80) return 'bg-green-500';
    if (percentage >= 60) return 'bg-yellow-500';
    if (percentage >= 40) return 'bg-orange-500';
    return 'bg-red-500';
  };

  return (
    <Card 
      id={`floor-${floor.id}`}
      className={`transition-all duration-300 ${
        isExpanded ? 'shadow-lg' : 'shadow-sm hover:shadow-md'
      }`}
    >
      {/* Floor Header */}
      <div 
        className="p-4 cursor-pointer"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          console.log('Floor accordion toggle clicked:', floor.id);
          onToggle();
        }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
              <span className="text-blue-600 font-bold text-lg">
                {floor.floor_number}
              </span>
            </div>
            
            <div>
              <h3 className="text-xl font-semibold text-gray-900">
                الطابق {floor.floor_number}
              </h3>
              {floor.name_ar && (
                <p className="text-gray-600">{floor.name_ar}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Quick Stats */}
            <div className="flex items-center gap-6 text-sm">
              <div className="flex items-center gap-2">
                <Home className="w-4 h-4 text-gray-500" />
                <span className="text-gray-600">{floor.units.length} وحدة</span>
              </div>
              
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-green-500" />
                <span className="text-green-600">{floor.occupiedUnits.length} مؤجرة</span>
              </div>
              
              {floor.revenue > 0 && (
                <div className="flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-purple-500" />
                  <span className="text-purple-600 font-medium">
                    {formatCurrency(floor.revenue)}
                  </span>
                </div>
              )}
            </div>

            {/* Occupancy Indicator */}
            <div className="flex items-center gap-3">
              <div className="text-right">
                <div className="text-lg font-bold text-gray-900">
                  {occupancyPercentage.toFixed(0)}%
                </div>
                <div className="text-xs text-gray-500">إشغال</div>
              </div>
              
              <div className="w-16 bg-gray-200 rounded-full h-3">
                <div 
                  className={`h-3 rounded-full transition-all duration-500 ${getOccupancyColor(occupancyPercentage)}`}
                  style={{ width: `${occupancyPercentage}%` }}
                />
              </div>
            </div>

            {/* Expand/Collapse Button */}
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log('Floor accordion expand/collapse button clicked:', floor.id);
                onToggle();
              }}
              className="p-2"
            >
              {isExpanded ? (
                <ChevronUp className="w-5 h-5" />
              ) : (
                <ChevronDown className="w-5 h-5" />
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Floor Content */}
      {isExpanded && (
        <div className="border-t border-gray-200">
          {/* View Mode Toggle */}
          <div className="p-4 bg-gray-50 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Button
                  variant={viewMode === 'grid' ? 'default' : 'outline'}
                  size="sm"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    console.log('Grid view mode clicked');
                    setViewMode('grid');
                  }}
                  className="flex items-center gap-2"
                >
                  <Grid3X3 className="w-4 h-4" />
                  عرض الشبكة
                </Button>
                <Button
                  variant={viewMode === 'floorplan' ? 'default' : 'outline'}
                  size="sm"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    console.log('Floor plan view mode clicked');
                    setViewMode('floorplan');
                  }}
                  className="flex items-center gap-2"
                >
                  <Map className="w-4 h-4" />
                  المخطط المرئي
                </Button>
              </div>
              
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    console.log('Add unit to floor clicked:', floor.id);
                    onAddUnit?.(floor.id);
                  }}
                  className="flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  إضافة وحدة
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    console.log('Floor settings clicked:', floor.id);
                    onFloorSettings?.(floor.id);
                  }}
                  className="flex items-center gap-2"
                >
                  <Settings className="w-4 h-4" />
                  إعدادات الطابق
                </Button>
              </div>
            </div>
          </div>

          {/* Units Content */}
          <div className="p-4">
            {floor.units.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {floor.units.map((unit) => (
                  <InteractiveUnitCard
                    key={unit.id}
                    unit={unit}
                    occupiedUnits={occupiedUnits}
                    onViewDetails={onViewUnitDetails}
                    onEditUnit={onEditUnit}
                    onMoreActions={onMoreUnitActions}
                    onManageLease={onManageLease}
                    onPaymentRecords={onPaymentRecords}
                    onRenterDetails={onRenterDetails}
                    onAddRenter={onAddRenter}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Home className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  لا توجد وحدات في هذا الطابق
                </h3>
                <p className="text-gray-600 mb-4">
                  ابدأ بإضافة وحدات جديدة إلى هذا الطابق
                </p>
                <Button 
                  className="flex items-center gap-2"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    console.log('Add first unit to floor clicked:', floor.id);
                    onAddUnit?.(floor.id);
                  }}
                >
                  <Plus className="w-4 h-4" />
                  إضافة أول وحدة
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </Card>
  );
}
