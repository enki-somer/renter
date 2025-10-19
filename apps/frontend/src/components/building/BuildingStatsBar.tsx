'use client';

import React from 'react';
import { 
  Building2, 
  Users, 
  Home, 
  DollarSign, 
  TrendingUp,
  RefreshCw,
  Plus,
  Settings
} from 'lucide-react';
import { Building } from '../../types';
import { Card } from '../ui/card';
import { Button } from '../ui/button';

interface BuildingStatsBarProps {
  building: Building;
  stats: {
    totalUnits: number;
    occupiedCount: number;
    vacantCount: number;
    occupancyRate: number;
    monthlyRevenue: number;
  };
  onRefresh: () => void;
  onAddUnit?: () => void;
  onBuildingSettings?: () => void;
}

export default function BuildingStatsBar({ 
  building, 
  stats, 
  onRefresh, 
  onAddUnit, 
  onBuildingSettings 
}: BuildingStatsBarProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'IQD',
    }).format(amount);
  };

  return (
    <div className="space-y-6">
      {/* Building Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-primary/10 rounded-xl flex items-center justify-center">
            <Building2 className="w-8 h-8 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{building.name_ar}</h1>
            <p className="text-gray-600">{building.name}</p>
            {building.address_ar && (
              <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
                <span>{building.address_ar}</span>
              </div>
            )}
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              console.log('Refresh button clicked!');
              onRefresh();
            }}
            className="flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            تحديث
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              console.log('Building settings button clicked!');
              onBuildingSettings?.();
            }}
            className="flex items-center gap-2"
          >
            <Settings className="w-4 h-4" />
            إعدادات المبنى
          </Button>
          <Button
            size="sm"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              console.log('Add unit button clicked!');
              onAddUnit?.();
            }}
            className="flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            إضافة وحدة
          </Button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Units */}
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">إجمالي الوحدات</p>
              <p className="text-3xl font-bold text-gray-900">{stats.totalUnits}</p>
              <p className="text-xs text-gray-500 mt-1">وحدة</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <Home className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </Card>

        {/* Occupied Units */}
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">الوحدات المؤجرة</p>
              <p className="text-3xl font-bold text-green-600">{stats.occupiedCount}</p>
              <p className="text-xs text-gray-500 mt-1">
                {stats.totalUnits > 0 ? ((stats.occupiedCount / stats.totalUnits) * 100).toFixed(1) : 0}% من الإجمالي
              </p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <Users className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </Card>

        {/* Vacant Units */}
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">الوحدات الفارغة</p>
              <p className="text-3xl font-bold text-red-600">{stats.vacantCount}</p>
              <p className="text-xs text-gray-500 mt-1">
                {stats.totalUnits > 0 ? ((stats.vacantCount / stats.totalUnits) * 100).toFixed(1) : 0}% من الإجمالي
              </p>
            </div>
            <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
              <Home className="w-6 h-6 text-red-600" />
            </div>
          </div>
        </Card>

        {/* Monthly Revenue */}
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">الإيراد الشهري</p>
              <p className="text-3xl font-bold text-purple-600">
                {formatCurrency(stats.monthlyRevenue)}
              </p>
              <p className="text-xs text-gray-500 mt-1">من {stats.occupiedCount} وحدة مؤجرة</p>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <DollarSign className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </Card>
      </div>

      {/* Unit Management Focus */}
      <Card className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Home className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">إدارة الوحدات</h3>
              <p className="text-sm text-gray-600">
                يمكنك تعديل أرقام وأسماء الوحدات، عرض حالة الإشغال، وإدارة تفاصيل كل وحدة
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-600">الوحدات المتاحة للتعديل</p>
            <p className="text-2xl font-bold text-blue-600">{stats.totalUnits}</p>
          </div>
        </div>
      </Card>
    </div>
  );
}
