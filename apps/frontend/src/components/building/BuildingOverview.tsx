'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { 
  Building2, 
  Users, 
  Home, 
  DollarSign, 
  TrendingUp,
  AlertCircle,
  CheckCircle,
  Clock,
  Search,
  Filter
} from 'lucide-react';
import { Building, Unit } from '../../types';
import { leaseApi } from '../../lib/api';
import { Card } from '../ui/card';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import UnitCard from './UnitCard';

interface BuildingOverviewProps {
  building: Building;
  floors: any[];
  units: Unit[];
  onRefresh: () => void;
}

export default function BuildingOverview({ building, floors, units, onRefresh }: BuildingOverviewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'occupied' | 'vacant'>('all');

  // Get all leases for this building's units
  const { data: occupiedUnits = [] } = useQuery({
    queryKey: ['units', 'occupied'],
    queryFn: leaseApi.getOccupiedUnits,
  });

  // Calculate statistics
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

  // Filter units based on search and status
  const filteredUnits = units.filter(unit => {
    const searchLower = searchTerm.toLowerCase();
    const matchesSearch = 
      unit.unit_number.toLowerCase().includes(searchLower) ||
      (unit.unit_display_name && unit.unit_display_name.toLowerCase().includes(searchLower));
    const isOccupied = occupiedUnits.some(ou => ou.id === unit.id);
    
    const matchesStatus = filterStatus === 'all' || 
      (filterStatus === 'occupied' && isOccupied) ||
      (filterStatus === 'vacant' && !isOccupied);
    
    return matchesSearch && matchesStatus;
  }).filter((unit, index, self) => 
    index === self.findIndex(u => u.id === unit.id)
  );

  // Group units by floor
  const unitsByFloor = floors.map(floor => ({
    ...floor,
    units: filteredUnits.filter(unit => unit.floor_id === floor.id)
  }));

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'IQD',
    }).format(amount);
  };

  return (
    <div className="space-y-6">
      {/* Building Header & Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <Card className="lg:col-span-1 p-6">
          <div className="flex items-center">
            <Building2 className="w-8 h-8 text-red-400 ml-3" />
            <div>
              <h2 className="text-xl font-bold text-white">{building.name}</h2>
              <p className="text-gray-300">{building.name_ar}</p>
            </div>
          </div>
          {building.address && (
            <p className="text-sm text-gray-400 mt-2">
              {building.address_ar || building.address}
            </p>
          )}
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">إجمالي الوحدات</p>
              <p className="text-2xl font-bold text-white">{totalUnits}</p>
            </div>
            <Home className="w-8 h-8 text-gray-500" />
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">معدل الإشغال</p>
              <p className="text-2xl font-bold text-green-400">{occupancyRate.toFixed(1)}%</p>
              <div className="flex items-center text-sm text-gray-500">
                <CheckCircle className="w-4 h-4 text-green-400 ml-1" />
                <span>{occupiedCount} مؤجرة</span>
                <AlertCircle className="w-4 h-4 text-gray-500 ml-2" />
                <span>{vacantCount} فارغة</span>
              </div>
            </div>
            <TrendingUp className="w-8 h-8 text-green-400" />
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">الإيراد الشهري</p>
              <p className="text-2xl font-bold text-red-400">
                {formatCurrency(monthlyRevenue)}
              </p>
              <p className="text-sm text-gray-500">من {occupiedCount} وحدة مؤجرة</p>
            </div>
            <DollarSign className="w-8 h-8 text-red-400" />
          </div>
        </Card>
      </div>

      {/* Search and Filter */}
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
        <div className="flex space-x-2 space-x-reverse">
          <Button
            variant={filterStatus === 'all' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilterStatus('all')}
          >
            الكل ({totalUnits})
          </Button>
          <Button
            variant={filterStatus === 'occupied' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilterStatus('occupied')}
            className="text-green-700 hover:text-green-800"
          >
            مؤجرة ({occupiedCount})
          </Button>
          <Button
            variant={filterStatus === 'vacant' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilterStatus('vacant')}
            className="text-red-700 hover:text-red-800"
          >
            فارغة ({vacantCount})
          </Button>
        </div>
      </div>

      {/* Units by Floor */}
      <div className="space-y-6">
        {unitsByFloor.map(floor => (
          floor.units.length > 0 && (
            <div key={floor.id}>
              <div className="flex items-center mb-4">
                <div className="flex items-center">
                  <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center ml-3">
                    <span className="text-blue-600 font-bold text-sm">{floor.floor_number}</span>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      الطابق {floor.floor_number}
                    </h3>
                    {floor.name && (
                      <p className="text-sm text-gray-600">{floor.name_ar || floor.name}</p>
                    )}
                  </div>
                </div>
                <div className="mr-auto text-sm text-gray-500">
                  {floor.units.length} وحدة
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {floor.units.map((unit: any) => (
                  <UnitCard 
                    key={unit.id} 
                    unit={unit}
                    onUnitUpdate={onRefresh}
                  />
                ))}
              </div>
            </div>
          )
        ))}
      </div>

      {/* Empty State */}
      {filteredUnits.length === 0 && (
        <Card className="p-8 text-center">
          <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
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
  );
}
