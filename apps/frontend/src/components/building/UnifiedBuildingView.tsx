'use client';

import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { 
  Building2, 
  Users, 
  Home, 
  DollarSign, 
  TrendingUp,
  Search,
  Filter,
  Settings,
  RefreshCw,
  Plus,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { Building, Unit, Floor } from '../../types';
import { leaseApi } from '../../lib/api';
import { Card } from '../ui/card';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import FloorNavigationSidebar from '../../components/building/FloorNavigationSidebar';
import FloorAccordion from '../../components/building/FloorAccordion';
import BuildingStatsBar from '../../components/building/BuildingStatsBar';

interface UnifiedBuildingViewProps {
  building: Building;
  floors: Floor[];
  units: Unit[];
  onRefresh: () => void;
  onAddUnit?: (floorId?: string) => void;
  onBuildingSettings?: () => void;
  onFloorSettings?: (floorId: string) => void;
  onViewUnitDetails?: (unit: Unit) => void;
  onEditUnit?: (unit: Unit) => void;
  onMoreUnitActions?: (unit: Unit) => void;
  onManageLease?: (unit: Unit, lease: any) => void;
  onPaymentRecords?: (unit: Unit, lease: any) => void;
  onRenterDetails?: (renter: any) => void;
}

export default function UnifiedBuildingView({ 
  building, 
  floors, 
  units, 
  onRefresh,
  onAddUnit,
  onBuildingSettings,
  onFloorSettings,
  onViewUnitDetails,
  onEditUnit,
  onMoreUnitActions,
  onManageLease,
  onPaymentRecords,
  onRenterDetails
}: UnifiedBuildingViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'occupied' | 'vacant'>('all');
  const [filterFloor, setFilterFloor] = useState<string>('all');
  const [expandedFloors, setExpandedFloors] = useState<Set<string>>(new Set());
  const [selectedFloor, setSelectedFloor] = useState<string | null>(null);

  // Get all leases for this building's units
  const { data: occupiedUnits = [] } = useQuery({
    queryKey: ['units', 'occupied'],
    queryFn: leaseApi.getOccupiedUnits,
  });

  // Calculate statistics
  const stats = useMemo(() => {
    const totalUnits = units.length;
    const occupiedCount = occupiedUnits.filter(unit => 
      units.some(u => u.id === unit.id)
    ).length;
    const vacantCount = totalUnits - occupiedCount;
    const occupancyRate = totalUnits > 0 ? (occupiedCount / totalUnits) * 100 : 0;
    
    // Calculate total monthly revenue
    const monthlyRevenue = occupiedUnits
      .filter(unit => units.some(u => u.id === unit.id))
      .reduce((total, unit) => {
        const monthlyAmount = unit.rent_type === 'annual' 
          ? unit.rent_amount / 12 
          : unit.rent_amount;
        return total + monthlyAmount;
      }, 0);

    return {
      totalUnits,
      occupiedCount,
      vacantCount,
      occupancyRate,
      monthlyRevenue
    };
  }, [units, occupiedUnits]);

  // Filter units based on search and status
  const filteredUnits = useMemo(() => {
    const filtered = units.filter(unit => {
      const searchLower = searchTerm.toLowerCase();
      const matchesSearch = 
        unit.unit_number.toLowerCase().includes(searchLower) ||
        (unit.unit_display_name && unit.unit_display_name.toLowerCase().includes(searchLower));
      const isOccupied = occupiedUnits.some(ou => ou.id === unit.id);
      
      const matchesStatus = filterStatus === 'all' || 
        (filterStatus === 'occupied' && isOccupied) ||
        (filterStatus === 'vacant' && !isOccupied);
      
      const matchesFloor = filterFloor === 'all' || unit.floor_id === filterFloor;
      
      return matchesSearch && matchesStatus && matchesFloor;
    });
    
    // Deduplicate by ID to prevent React key conflicts
    return filtered.filter((unit, index, self) => 
      index === self.findIndex(u => u.id === unit.id)
    );
  }, [units, searchTerm, filterStatus, filterFloor, occupiedUnits]);

  // Group units by floor
  const unitsByFloor = useMemo(() => {
    return floors.map(floor => ({
      ...floor,
      units: filteredUnits.filter(unit => unit.floor_id === floor.id),
      occupiedUnits: occupiedUnits.filter(ou => 
        filteredUnits.some(u => u.id === ou.id && u.floor_id === floor.id)
      ),
      revenue: occupiedUnits
        .filter(ou => filteredUnits.some(u => u.id === ou.id && u.floor_id === floor.id))
        .reduce((total, unit) => {
          const monthlyAmount = unit.rent_type === 'annual' 
            ? unit.rent_amount / 12 
            : unit.rent_amount;
          return total + monthlyAmount;
        }, 0)
    }));
  }, [floors, filteredUnits, occupiedUnits]);

  const toggleFloorExpansion = (floorId: string) => {
    setExpandedFloors(prev => {
      const newSet = new Set(prev);
      if (newSet.has(floorId)) {
        newSet.delete(floorId);
      } else {
        newSet.add(floorId);
      }
      return newSet;
    });
  };

  const expandAllFloors = () => {
    setExpandedFloors(new Set(floors.map(f => f.id)));
  };

  const collapseAllFloors = () => {
    setExpandedFloors(new Set());
  };

  const scrollToFloor = (floorId: string) => {
    const element = document.getElementById(`floor-${floorId}`);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    setSelectedFloor(floorId);
  };

  return (
    <div className="flex h-full bg-gray-50">
      {/* Floor Navigation Sidebar */}
      <div className="w-80 bg-white border-l border-gray-200 flex-shrink-0">
        <FloorNavigationSidebar
          floors={unitsByFloor}
          selectedFloor={selectedFloor}
          onFloorSelect={scrollToFloor}
          expandedFloors={expandedFloors}
          onToggleExpansion={toggleFloorExpansion}
        />
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Building Header & Stats */}
        <div className="bg-white border-b border-gray-200 p-6">
          <BuildingStatsBar
            building={building}
            stats={stats}
            onRefresh={onRefresh}
            onAddUnit={() => onAddUnit?.()}
            onBuildingSettings={onBuildingSettings}
          />
        </div>

        {/* Search and Filter Bar */}
        <div className="bg-white border-b border-gray-200 p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 w-5 h-5" />
              <Input
                type="text"
                placeholder="البحث في الوحدات (رقم أو اسم مخصص)..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pr-10 text-right"
              />
            </div>
            
            <div className="flex gap-2">
              <select
                value={filterFloor}
                onChange={(e) => setFilterFloor(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm"
              >
                <option value="all">جميع الطوابق</option>
                {floors.map(floor => (
                  <option key={floor.id} value={floor.id}>
                    الطابق {floor.floor_number}
                  </option>
                ))}
              </select>
              
              <div className="flex space-x-2 space-x-reverse">
                <Button
                  variant={filterStatus === 'all' ? 'default' : 'outline'}
                  size="sm"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    console.log('Filter all clicked');
                    setFilterStatus('all');
                  }}
                >
                  الكل ({stats.totalUnits})
                </Button>
                <Button
                  variant={filterStatus === 'occupied' ? 'default' : 'outline'}
                  size="sm"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    console.log('Filter occupied clicked');
                    setFilterStatus('occupied');
                  }}
                  className="text-green-700 hover:text-green-800"
                >
                  مؤجرة ({stats.occupiedCount})
                </Button>
                <Button
                  variant={filterStatus === 'vacant' ? 'default' : 'outline'}
                  size="sm"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    console.log('Filter vacant clicked');
                    setFilterStatus('vacant');
                  }}
                  className="text-red-700 hover:text-red-800"
                >
                  فارغة ({stats.vacantCount})
                </Button>
              </div>
            </div>
          </div>
          
          {/* Quick Actions */}
          <div className="flex items-center justify-between mt-4">
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  console.log('Expand all floors clicked');
                  expandAllFloors();
                }}
                className="flex items-center gap-2"
              >
                <ChevronDown className="w-4 h-4" />
                فتح الكل
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  console.log('Collapse all floors clicked');
                  collapseAllFloors();
                }}
                className="flex items-center gap-2"
              >
                <ChevronUp className="w-4 h-4" />
                إغلاق الكل
              </Button>
            </div>
            
            <div className="text-sm text-gray-500">
              {filteredUnits.length} وحدة من أصل {stats.totalUnits}
            </div>
          </div>
        </div>

        {/* Floors Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {unitsByFloor.map(floor => (
            <FloorAccordion
              key={floor.id}
              floor={floor}
              isExpanded={expandedFloors.has(floor.id)}
              onToggle={() => toggleFloorExpansion(floor.id)}
              occupiedUnits={occupiedUnits}
              onAddUnit={onAddUnit}
              onFloorSettings={onFloorSettings}
              onViewUnitDetails={onViewUnitDetails}
              onEditUnit={onEditUnit}
              onMoreUnitActions={onMoreUnitActions}
              onManageLease={onManageLease}
              onPaymentRecords={onPaymentRecords}
              onRenterDetails={onRenterDetails}
            />
          ))}

          {/* Empty State */}
          {filteredUnits.length === 0 && (
            <Card className="p-8 text-center">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Home className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {searchTerm ? 'لا توجد نتائج' : 'لا توجد وحدات'}
              </h3>
              <p className="text-gray-600">
                {searchTerm 
                  ? 'لم يتم العثور على وحدات تطابق البحث'
                  : 'لم يتم إنشاء وحدات في هذا المبنى بعد'
                }
              </p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
