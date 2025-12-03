'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { 
  Home, 
  User, 
  Phone, 
  DollarSign,
  CheckCircle,
  AlertCircle,
  Eye,
  Edit,
  Trash2
} from 'lucide-react';
import { Unit, Renter, Lease } from '../../types';
import { renterApi } from '../../lib/api';
import { Card } from '../ui/card';
import { Button } from '../ui/button';

interface InteractiveUnitCardProps {
  unit: Unit;
  occupiedUnits: any[];
  onViewDetails?: (unit: Unit) => void;
  onEditUnit?: (unit: Unit) => void;
  onMoreActions?: (unit: Unit) => void;
  onManageLease?: (unit: Unit, lease: any) => void;
  onRenterDetails?: (renter: any) => void;
  onAddRenter?: (unit: Unit) => void;
  onDeleteUnit?: (unit: Unit) => void;
}

export default function InteractiveUnitCard({ 
  unit, 
  occupiedUnits, 
  onViewDetails, 
  onEditUnit, 
  onMoreActions,
  onManageLease,
  onRenterDetails,
  onAddRenter,
  onDeleteUnit
}: InteractiveUnitCardProps) {
  // Find active lease for this unit
  // Handle multiple possible field names for unit identification
  const activeLease = occupiedUnits.find(lease => 
    lease.unit_id === unit.id || 
    lease.id === unit.id ||
    lease.unit_number === unit.unit_number
  );
  const isOccupied = !!activeLease;

  // Get renter info if unit is occupied
  const { data: renter } = useQuery({
    queryKey: ['renters', activeLease?.renter_id],
    queryFn: () => renterApi.getById(activeLease!.renter_id),
    enabled: !!activeLease?.renter_id,
  });

  const getStatusColor = () => {
    if (isOccupied) {
      return 'border-green-500/50 bg-green-50 hover:bg-green-100';
    }
    return 'border-gray-300 bg-gray-50 hover:bg-gray-100';
  };

  const getStatusIcon = () => {
    if (isOccupied) {
      return <CheckCircle className="w-5 h-5 text-green-500" />;
    }
    return <AlertCircle className="w-5 h-5 text-gray-400" />;
  };

  const getStatusText = () => {
    if (isOccupied) {
      return 'مؤجرة';
    }
    return 'فارغة';
  };

  const getStatusBadgeColor = () => {
    if (isOccupied) {
      return 'bg-green-100 text-green-800';
    }
    return 'bg-gray-100 text-gray-800';
  };

  return (
    <Card 
      className={`p-4 transition-all duration-200 hover:shadow-lg hover:-translate-y-1 ${getStatusColor()}`}
    >
        {/* Unit Header */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Home className="w-4 h-4 text-gray-600" />
            <span className="font-semibold text-gray-900">
              {unit.unit_display_name || `وحدة ${unit.unit_number}`}
            </span>
            {getStatusIcon()}
          </div>
          
          <div className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusBadgeColor()}`}>
            {getStatusText()}
          </div>
        </div>

        {/* Unit Details */}
        <div className="space-y-2 text-sm text-gray-600 mb-4">
          <div className="flex items-center justify-between">
            <span>النوع:</span>
            <span className="font-medium">{unit.unit_type_ar}</span>
          </div>
          
          {unit.area_sqm && (
            <div className="flex items-center justify-between">
              <span>المساحة:</span>
              <span className="font-medium">{unit.area_sqm} م²</span>
            </div>
          )}
          
          {unit.bedrooms && (
            <div className="flex items-center justify-between">
              <span>غرف النوم:</span>
              <span className="font-medium">{unit.bedrooms}</span>
            </div>
          )}
          
          {unit.bathrooms && (
            <div className="flex items-center justify-between">
              <span>الحمامات:</span>
              <span className="font-medium">{unit.bathrooms}</span>
            </div>
          )}
        </div>

        {/* Occupancy Info */}
        {isOccupied && renter && activeLease ? (
          <div className="pt-3 border-t border-gray-200">
            <div className="flex items-center gap-2 mb-2">
              <User className="w-4 h-4 text-green-600" />
              <span className="text-sm font-medium text-gray-900">{renter.name}</span>
            </div>
            
            <div className="space-y-1 text-xs text-gray-600">
              {renter.phone && (
                <div className="flex items-center gap-1">
                  <Phone className="w-3 h-3" />
                  <span dir="ltr">{renter.phone}</span>
                </div>
              )}
              
              <div className="flex items-center gap-1">
                <DollarSign className="w-3 h-3" />
                <span>
                  {new Intl.NumberFormat('en-US', {
                    style: 'currency',
                    currency: 'IQD',
                  }).format(activeLease.rent_amount)} {activeLease.rent_type_ar}
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div className="pt-3 border-t border-gray-200">
            <div className="flex items-center gap-2 mb-3">
              <AlertCircle className="w-4 h-4 text-gray-400" />
              <span className="text-sm text-gray-600">وحدة متاحة للإيجار</span>
            </div>
            
            {/* Unit Status Info */}
            <div className="text-center">
              <p className="text-sm text-gray-500">
                الوحدة متاحة للإيجار
              </p>
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-200">
          <Button
            variant="outline"
            size="sm"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              console.log('View unit details clicked:', unit);
              onViewDetails?.(unit);
            }}
            className="flex items-center gap-1 text-xs"
          >
            <Eye className="w-3 h-3" />
            عرض
          </Button>
          
          <Button
            size="sm"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              console.log('Edit unit clicked:', unit);
              onEditUnit?.(unit);
            }}
            className="flex items-center gap-1 text-xs bg-primary text-white hover:bg-primary/90"
          >
            <Edit className="w-3 h-3" />
            تعديل
          </Button>
          
          {onDeleteUnit && (
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onDeleteUnit(unit);
              }}
              className="p-1 text-red-600 hover:text-red-700 hover:bg-red-50"
              title="حذف الوحدة"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          )}
        </div>
      </Card>
  );
}
