'use client';

import React from 'react';
import { 
  ChevronDown, 
  ChevronUp, 
  Home, 
  Users, 
  DollarSign,
  Search,
  Filter
} from 'lucide-react';
import { Card } from '../ui/card';
import { Input } from '../ui/input';
import { Button } from '../ui/button';

interface FloorData {
  id: string;
  floor_number: number;
  name?: string;
  name_ar?: string;
  units: any[];
  occupiedUnits: any[];
  revenue: number;
}

interface FloorNavigationSidebarProps {
  floors: FloorData[];
  selectedFloor: string | null;
  onFloorSelect: (floorId: string) => void;
  expandedFloors: Set<string>;
  onToggleExpansion: (floorId: string) => void;
}

export default function FloorNavigationSidebar({
  floors,
  selectedFloor,
  onFloorSelect,
  expandedFloors,
  onToggleExpansion
}: FloorNavigationSidebarProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'IQD',
    }).format(amount);
  };

  const getOccupancyPercentage = (floor: FloorData) => {
    if (floor.units.length === 0) return 0;
    return (floor.occupiedUnits.length / floor.units.length) * 100;
  };

  const getOccupancyColor = (percentage: number) => {
    if (percentage >= 80) return 'bg-green-500';
    if (percentage >= 60) return 'bg-yellow-500';
    if (percentage >= 40) return 'bg-orange-500';
    return 'bg-red-500';
  };

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Header */}
      <div className="p-4 border-b border-gray-200">
        <h2 className="text-lg font-semibold text-gray-900 mb-3">الطوابق</h2>
        
        {/* Search */}
        <div className="relative mb-3">
          <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 w-4 h-4" />
          <Input
            type="text"
            placeholder="البحث في الطوابق..."
            className="pr-10 text-sm"
          />
        </div>
        
        {/* Quick Stats */}
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="bg-gray-50 p-2 rounded">
            <div className="font-medium text-gray-900">{floors.length}</div>
            <div className="text-gray-600">طابق</div>
          </div>
          <div className="bg-gray-50 p-2 rounded">
            <div className="font-medium text-gray-900">
              {floors.reduce((sum, floor) => sum + floor.units.length, 0)}
            </div>
            <div className="text-gray-600">وحدة</div>
          </div>
        </div>
      </div>

      {/* Floors List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {floors.map((floor) => {
          const occupancyPercentage = getOccupancyPercentage(floor);
          const isExpanded = expandedFloors.has(floor.id);
          const isSelected = selectedFloor === floor.id;
          
          return (
            <Card 
              key={floor.id}
              className={`p-3 cursor-pointer transition-all hover:shadow-md ${
                isSelected ? 'ring-2 ring-primary bg-primary/5' : ''
              }`}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log('Floor navigation clicked:', floor.id);
                onFloorSelect(floor.id);
              }}
            >
              {/* Floor Header */}
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                    <span className="text-blue-600 font-bold text-sm">
                      {floor.floor_number}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900">
                      الطابق {floor.floor_number}
                    </h3>
                    {floor.name_ar && (
                      <p className="text-xs text-gray-600">{floor.name_ar}</p>
                    )}
                  </div>
                </div>
                
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    console.log('Toggle floor expansion clicked:', floor.id);
                    onToggleExpansion(floor.id);
                  }}
                  className="p-1 h-6 w-6"
                >
                  {isExpanded ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </Button>
              </div>

              {/* Occupancy Bar */}
              <div className="mb-2">
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-gray-600">
                    {floor.occupiedUnits.length}/{floor.units.length} وحدة
                  </span>
                  <span className="font-medium text-gray-900">
                    {occupancyPercentage.toFixed(0)}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full transition-all duration-300 ${getOccupancyColor(occupancyPercentage)}`}
                    style={{ width: `${occupancyPercentage}%` }}
                  />
                </div>
              </div>

              {/* Floor Stats */}
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="flex items-center gap-1 text-gray-600">
                  <Users className="w-3 h-3" />
                  <span>{floor.occupiedUnits.length} مؤجرة</span>
                </div>
                <div className="flex items-center gap-1 text-gray-600">
                  <Home className="w-3 h-3" />
                  <span>{floor.units.length - floor.occupiedUnits.length} فارغة</span>
                </div>
              </div>

              {/* Revenue */}
              {floor.revenue > 0 && (
                <div className="mt-2 pt-2 border-t border-gray-100">
                  <div className="flex items-center gap-1 text-xs text-green-600">
                    <DollarSign className="w-3 h-3" />
                    <span className="font-medium">
                      {formatCurrency(floor.revenue)}/شهر
                    </span>
                  </div>
                </div>
              )}

              {/* Status Indicator */}
              <div className="mt-2 flex items-center justify-between">
                <div className={`w-2 h-2 rounded-full ${
                  occupancyPercentage >= 80 ? 'bg-green-500' :
                  occupancyPercentage >= 60 ? 'bg-yellow-500' :
                  occupancyPercentage >= 40 ? 'bg-orange-500' : 'bg-red-500'
                }`} />
                <span className="text-xs text-gray-500">
                  {occupancyPercentage >= 80 ? 'ممتاز' :
                   occupancyPercentage >= 60 ? 'جيد' :
                   occupancyPercentage >= 40 ? 'متوسط' : 'ضعيف'}
                </span>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Footer Actions */}
      <div className="p-4 border-t border-gray-200">
        <Button
          variant="outline"
          size="sm"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            console.log('Filter floors button clicked');
            // TODO: Implement floor filtering
          }}
          className="w-full flex items-center gap-2"
        >
          <Filter className="w-4 h-4" />
          فلترة الطوابق
        </Button>
      </div>
    </div>
  );
}
