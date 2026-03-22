'use client';

import React, { useState } from 'react';
import { 
  Building2, 
  MapPin, 
  Layers, 
  Users, 
  DollarSign, 
  Eye, 
  Edit, 
  Settings, 
  Trash2, 
  MoreVertical,
  TrendingUp,
  AlertCircle,
  Ruler,
  FileText
} from 'lucide-react';
import { Building } from '../../types';
import { Card } from '../ui/card';
import { Button } from '../ui/button';

interface BuildingCardModernProps {
  building: Building;
  index?: number;
  stats?: {
    totalUnits: number;
    occupiedUnits: number;
    monthlyRevenue: number;
    occupancyRate: number;
  };
  hasUnreadNotifications?: boolean;
  onView: (building: Building) => void;
  onEdit: (building: Building) => void;
  onDelete: (buildingId: string) => void;
  onSettings?: (building: Building) => void;
  onContractPreview?: (building: Building) => void;
}

export default function BuildingCardModern({ 
  building, 
  index = 0,
  stats,
  hasUnreadNotifications = false,
  onView, 
  onEdit, 
  onDelete, 
  onSettings,
  onContractPreview,
}: BuildingCardModernProps) {
  const [showActions, setShowActions] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  // Use provided stats or calculate basic stats from building data
  const buildingStats = stats || {
    totalUnits: 0, // Will be calculated from actual data
    occupiedUnits: 0, // Will be calculated from actual data
    monthlyRevenue: 0, // Will be calculated from actual data
    occupancyRate: 0 // Will be calculated from actual data
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'IQD',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const getOccupancyColor = (rate: number) => {
    if (rate >= 90) return 'from-green-500 to-emerald-600';
    if (rate >= 70) return 'from-blue-500 to-cyan-600';
    if (rate >= 50) return 'from-yellow-500 to-orange-500';
    return 'from-red-500 to-pink-500';
  };

  const getStatusBadge = () => {
    // High occupancy - building is performing well
    if (buildingStats.occupancyRate >= 90) {
      return { text: 'ممتلئ', color: 'bg-green-100 text-green-800', icon: TrendingUp };
    }
    
    // Good occupancy - building is active and healthy
    if (buildingStats.occupancyRate >= 70) {
      return { text: 'نشط', color: 'bg-blue-100 text-blue-800', icon: Building2 };
    }
    
    // Low occupancy - needs attention to improve performance
    if (buildingStats.occupancyRate < 50) {
      return { text: 'يحتاج انتباه', color: 'bg-red-100 text-red-800', icon: AlertCircle };
    }
    
    // Moderate occupancy - normal status
    return { text: 'عادي', color: 'bg-gray-100 text-gray-800', icon: Building2 };
  };

  const statusBadge = getStatusBadge();
  const StatusIcon = statusBadge.icon;

  return (
    <div className="relative">
      {hasUnreadNotifications && (
        <style>{`
          @keyframes card-pulse-ring {
            0%, 100% {
              opacity: 0.5;
              box-shadow: inset 0 0 0 2px rgba(245, 158, 11, 0.5), 0 0 8px rgba(245, 158, 11, 0.1);
            }
            50% {
              opacity: 1;
              box-shadow: inset 0 0 0 4px rgba(245, 158, 11, 0.95), 0 0 24px 4px rgba(245, 158, 11, 0.45), 0 0 40px 8px rgba(245, 158, 11, 0.2);
            }
          }
        `}</style>
      )}
      <Card 
        className={`
          glass-card hover-lift card-entrance-delayed interactive-scale ripple
          relative overflow-hidden group cursor-pointer
          transition-all duration-300 ease-out
          ${isHovered ? 'shadow-2xl' : 'shadow-lg'}
        `}
        style={{ '--delay': index } as React.CSSProperties}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onClick={() => onView(building)}
        title={hasUnreadNotifications ? 'إشعارات غير مقروءة' : undefined}
        aria-label={hasUnreadNotifications ? 'إشعارات غير مقروءة' : undefined}
      >
      {/* Unread: pulsing ring + badge */}
      {hasUnreadNotifications && (
        <>
          <div
            className="absolute inset-0 rounded-[inherit] pointer-events-none z-[1]"
            style={{
              animation: 'card-pulse-ring 6s ease-in-out infinite',
            }}
          />
          <div
            className="absolute top-4 left-12 z-10 px-2 py-0.5 rounded-md text-[10px] font-medium bg-amber-500/90 text-white backdrop-blur-sm"
            title="إشعارات غير مقروءة"
          >
            إشعارات
          </div>
        </>
      )}
      {/* Background Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

      {/* Status Badge */}
      <div className="absolute top-4 right-4 z-10">
        <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold ${statusBadge.color} backdrop-blur-sm`}>
          <StatusIcon className="w-3 h-3" />
          {statusBadge.text}
        </div>
      </div>

      {/* Quick Actions Menu */}
      <div className="absolute top-4 left-4 z-10">
        <div className="relative">
          <Button
            variant="ghost"
            size="sm"
            className="w-8 h-8 p-0 bg-white/80 backdrop-blur-sm hover:bg-white/90"
            onClick={(e) => {
              e.stopPropagation();
              setShowActions(!showActions);
            }}
          >
            <MoreVertical className="w-4 h-4" />
          </Button>
          
          {showActions && (
            <div className="absolute top-10 left-0 bg-white/95 backdrop-blur-md rounded-lg shadow-lg border border-gray-200 py-2 min-w-[120px] z-20">
              <button
                className="w-full px-4 py-2 text-sm text-left hover:bg-gray-100 flex items-center gap-2"
                onClick={(e) => {
                  e.stopPropagation();
                  onView(building);
                  setShowActions(false);
                }}
              >
                <Eye className="w-4 h-4" />
                عرض
              </button>
              <button
                className="w-full px-4 py-2 text-sm text-left hover:bg-gray-100 flex items-center gap-2"
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit(building);
                  setShowActions(false);
                }}
              >
                <Edit className="w-4 h-4" />
                تعديل
              </button>
              {onSettings && (
                <button
                  className="w-full px-4 py-2 text-sm text-left hover:bg-gray-100 flex items-center gap-2"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSettings(building);
                    setShowActions(false);
                  }}
                >
                  <Settings className="w-4 h-4" />
                  إعدادات
                </button>
              )}
              {onContractPreview && (
                <button
                  className="w-full px-4 py-2 text-sm text-left hover:bg-gray-100 flex items-center gap-2 text-blue-600"
                  onClick={(e) => {
                    e.stopPropagation();
                    onContractPreview(building);
                    setShowActions(false);
                  }}
                >
                  <FileText className="w-4 h-4" />
                  عقد نموذجي
                </button>
              )}
              <hr className="my-1" />
              <button
                className="w-full px-4 py-2 text-sm text-left hover:bg-red-50 text-red-600 flex items-center gap-2"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(building.id);
                  setShowActions(false);
                }}
              >
                <Trash2 className="w-4 h-4" />
                حذف
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Card Content */}
      <div className="p-6 relative z-0 pt-16">
        {/* Building Header */}
        <div className="flex items-start gap-4 mb-6">
          <div className="w-16 h-16 bg-gradient-to-br from-primary to-primary/80 rounded-2xl flex items-center justify-center shadow-lg">
            <Building2 className="w-8 h-8 text-white" />
          </div>
          <div className="flex-1 min-w-0 pr-20">
            <h3 className="text-xl font-bold text-gray-900 mb-1 truncate">
              {building.name_ar}
            </h3>
            {(building.address_ar) && (
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <MapPin className="w-3 h-3 flex-shrink-0" />
                <span className="truncate">
                  {building.address_ar}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-white/60 backdrop-blur-sm rounded-xl p-3 border border-white/20">
            <div className="flex items-center gap-2 mb-1">
              <Layers className="w-4 h-4 text-blue-600" />
              <span className="text-xs text-gray-600">الطوابق</span>
            </div>
            <p className="text-lg font-bold text-gray-900">{building.total_floors}</p>
          </div>
          
          <div className="bg-white/60 backdrop-blur-sm rounded-xl p-3 border border-white/20">
            <div className="flex items-center gap-2 mb-1">
              <Users className="w-4 h-4 text-green-600" />
              <span className="text-xs text-gray-600">الوحدات</span>
            </div>
            <p className="text-lg font-bold text-gray-900">{buildingStats.totalUnits}</p>
          </div>
        </div>

        {/* Total Area Display */}
        {building.total_area_sqm && (
          <div className="mb-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl p-3 border border-blue-100">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Ruler className="w-4 h-4 text-blue-600" />
                <span className="text-sm font-medium text-gray-700">المساحة الإجمالية</span>
              </div>
              <span className="text-base font-bold text-blue-700">
                {Number(building.total_area_sqm).toFixed(2)} م²
              </span>
            </div>
          </div>
        )}

        {/* Occupancy Progress */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">معدل الإشغال</span>
            <span className="text-sm font-bold text-gray-900">{buildingStats.occupancyRate}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
            <div 
              className={`h-2 rounded-full bg-gradient-to-r ${getOccupancyColor(buildingStats.occupancyRate)} transition-all duration-1000 ease-out`}
              style={{ width: `${buildingStats.occupancyRate}%` }}
            />
          </div>
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>{buildingStats.occupiedUnits} مستأجرة</span>
            <span>{buildingStats.totalUnits - buildingStats.occupiedUnits} فارغة</span>
          </div>
        </div>

        {/* Revenue Display */}
        <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-4 border border-purple-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-purple-600" />
              <span className="text-sm font-medium text-gray-700">الإيراد الشهري</span>
            </div>
            <span className="text-lg font-bold text-purple-700">
              {formatCurrency(buildingStats.monthlyRevenue)}
            </span>
          </div>
        </div>
      </div>

      {/* Hover Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
    </Card>
    </div>
  );
}
