'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { 
  Home, 
  User, 
  Phone, 
  Mail, 
  DollarSign,
  Calendar,
  AlertCircle,
  CheckCircle,
  Clock,
  RefreshCw
} from 'lucide-react';
import { Unit, Renter, Lease } from '../../types';
import { leaseApi, renterApi } from '../../lib/api';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { useUnitLease } from '../../hooks/useUnitLease';

interface UnitCardProps {
  unit: Unit;
  onUnitUpdate?: () => void;
}

export default function UnitCard({ unit, onUnitUpdate }: UnitCardProps) {
  const [showLeaseDetails, setShowLeaseDetails] = useState(false);

  // Check if unit already has lease data (most reliable)
  // Make status check case-insensitive and more lenient
  const unitHasLease = unit.lease && (
    unit.lease.status?.toLowerCase() === 'active' || 
    !unit.lease.status // If status is missing, assume active if lease exists
  );
  
  // Use custom hook for unit lease data (fallback)
  const { leases, activeLease, isOccupied, isLoading: leasesLoading, refetch } = useUnitLease(unit.id);

  // Fallback: Also check occupied units data
  const { data: occupiedUnits = [], refetch: refetchOccupiedUnits } = useQuery({
    queryKey: ['units', 'occupied'],
    queryFn: leaseApi.getOccupiedUnits,
    staleTime: 0,
  });

  // Check if this unit is in the occupied units list
  // Handle both unit.id and unit.unit_id (in case the API returns different field names)
  const isOccupiedFromOccupiedUnits = occupiedUnits.some(ou => 
    ou.id === unit.id || 
    ou.unit_id === unit.id
  );
  
  // Use unit.lease first, then occupiedUnits, then useUnitLease hook
  const finalIsOccupied = unitHasLease || isOccupiedFromOccupiedUnits || isOccupied;
  
  // Find the occupied unit data and map it to lease format
  // Handle multiple possible field names for unit identification
  const occupiedUnitData = occupiedUnits.find(ou => 
    ou.id === unit.id || 
    ou.unit_id === unit.id
  );
  
  const finalActiveLease = unit.lease || activeLease || (occupiedUnitData ? {
    id: occupiedUnitData.lease_id,
    renter_id: occupiedUnitData.renter_id,
    rent_amount: occupiedUnitData.rent_amount,
    rent_type: occupiedUnitData.rent_type,
    rent_type_ar: occupiedUnitData.rent_type_ar,
    security_deposit: occupiedUnitData.security_deposit,
    lease_start_date: occupiedUnitData.lease_start_date,
    lease_end_date: occupiedUnitData.lease_end_date,
    payment_day: occupiedUnitData.payment_day,
    status: occupiedUnitData.status,
    status_ar: occupiedUnitData.status_ar,
    notes: occupiedUnitData.notes,
    notes_ar: occupiedUnitData.notes_ar,
    contract_file: occupiedUnitData.contract_file,
    created_at: occupiedUnitData.lease_created_at,
    updated_at: occupiedUnitData.lease_updated_at,
  } : null);


  // Manual refresh function
  const handleRefresh = () => {
    refetch();
    refetchOccupiedUnits();
    onUnitUpdate?.();
  };

  // Get renter info if unit is occupied
  const { data: renter } = useQuery({
    queryKey: ['renters', finalActiveLease?.renter_id || unit.lease?.renter_id],
    queryFn: () => renterApi.getById((finalActiveLease?.renter_id || unit.lease?.renter_id)!),
    enabled: !!(finalActiveLease?.renter_id || unit.lease?.renter_id),
  });

  // Use renter data from unit.lease.renter first (most reliable), then from occupiedUnits, then API call
  const renterFromUnitLease = unit.lease?.renter;
  const renterFromOccupiedUnits = occupiedUnitData ? {
    id: occupiedUnitData.renter_id,
    name: occupiedUnitData.renter_name,
    name_ar: occupiedUnitData.renter_name_ar,
    phone: occupiedUnitData.renter_phone,
  } : null;

  const finalRenter = renterFromUnitLease || renter || renterFromOccupiedUnits;

  const getStatusColor = () => {
    if (finalIsOccupied) {
      return 'border-green-500/50 bg-green-900/20';
    }
    return 'border-gray-600/50 bg-gray-800/40';
  };

  const getStatusIcon = () => {
    if (finalIsOccupied) {
      return <CheckCircle className="w-5 h-5 text-green-400" />;
    }
    return <AlertCircle className="w-5 h-5 text-gray-500" />;
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'IQD',
    }).format(amount);
  };

  return (
    <>
      
      <Card className={`p-4 ${getStatusColor()} transition-all hover:shadow-md hover-lift`}>
        {/* Unit Header */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center">
            <Home className="w-4 h-4 text-gray-400 ml-2" />
            <span className="font-medium text-white">
              {unit.unit_display_name || `وحدة ${unit.unit_number}`}
            </span>
            {getStatusIcon()}
          </div>
          <div className="flex items-center space-x-2 space-x-reverse">
            <span className="text-sm text-gray-300 bg-gray-700/50 px-2 py-1 rounded">
              {unit.unit_type_ar}
            </span>
            <Button
              size="sm"
              variant="outline"
              onClick={handleRefresh}
              disabled={leasesLoading}
              className="h-6 w-6 p-0 border-gray-500 text-gray-400 hover:text-white"
              title="تحديث البيانات"
            >
              <RefreshCw className={`w-3 h-3 ${leasesLoading ? 'animate-spin' : ''}`} />
            </Button>
          </div>
        </div>

        {/* Unit Details */}
        <div className="space-y-2 text-sm text-gray-400">
          {unit.area_sqm && (
            <div>المساحة: {unit.area_sqm} م²</div>
          )}
          {unit.bedrooms && (
            <div>غرف النوم: {unit.bedrooms}</div>
          )}
        </div>


        {/* Occupancy Status */}
        {(finalIsOccupied || finalActiveLease) ? (
          <div className="mt-4 pt-4 border-t border-green-500/30">
            <div className="flex items-center gap-2 mb-2">
              <User className="w-4 h-4 text-green-400 ml-2" />
              <span className="font-medium text-green-400">مستأجرة</span>
              {finalActiveLease?.status === 'renewed' && (
                <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ background: 'rgba(251,191,36,0.15)', color: '#fbbf24' }}>
                  عقد مُجدد
                </span>
              )}
            </div>
            
            {/* Renter Info */}
            {finalRenter ? (
              <div className="space-y-1 text-sm">
                <div className="font-medium text-white">{finalRenter.name}</div>
                {finalRenter.phone && (
                  <div className="flex items-center text-gray-400">
                    <Phone className="w-3 h-3 ml-1" />
                    <span dir="ltr">{finalRenter.phone}</span>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-sm text-gray-400">جاري تحميل بيانات المستأجر...</div>
            )}

            {/* Lease Info */}
            {finalActiveLease && (
              <div className="mt-3 space-y-1 text-sm">
                <div className="flex items-center text-gray-300">
                  <DollarSign className="w-3 h-3 ml-1" />
                  <span>{formatCurrency(finalActiveLease.rent_amount)} {finalActiveLease.rent_type_ar}</span>
                </div>
                <div className="flex items-center text-gray-300">
                  <Calendar className="w-3 h-3 ml-1" />
                  <span>يوم {finalActiveLease.payment_day} من كل شهر</span>
                </div>
              </div>
            )}

            {/* View Details Only */}
            <div className="mt-4">
              <Button
                size="sm"
                variant="outline"
                onClick={() => setShowLeaseDetails(true)}
                className="text-xs w-full"
                disabled={!finalRenter}
              >
                عرض التفاصيل
              </Button>
            </div>
          </div>
        ) : (
          <div className="mt-4 pt-4 border-t border-gray-600/30">
            <div className="flex items-center mb-3">
              <AlertCircle className="w-4 h-4 text-gray-500 ml-2" />
              <span className="text-gray-400">وحدة فارغة</span>
            </div>
            
            {/* Unit Status Info */}
            <div className="text-center">
              <p className="text-sm text-gray-500">
                الوحدة متاحة للإيجار
              </p>
            </div>
          </div>
        )}
      </Card>

      {/* Modals */}
      {showLeaseDetails && finalActiveLease && finalRenter && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <Card className="max-w-md w-full max-h-[80vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold">تفاصيل العقد</h3>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setShowLeaseDetails(false)}
                >
                  ✕
                </Button>
              </div>

              <div className="space-y-4">
                {/* Renter Details */}
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">بيانات المستأجر</h4>
                  <div className="space-y-1 text-sm text-gray-600">
                    <div><strong>الاسم:</strong> {finalRenter.name}</div>
                    {finalRenter.phone && <div><strong>الهاتف:</strong> {finalRenter.phone}</div>}
                    {'email' in finalRenter && finalRenter.email && <div><strong>البريد:</strong> {finalRenter.email}</div>}
                    {'national_id' in finalRenter && finalRenter.national_id && <div><strong>الهوية:</strong> {finalRenter.national_id}</div>}
                  </div>
                </div>

                {/* Lease Details */}
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">تفاصيل العقد</h4>
                  <div className="space-y-1 text-sm text-gray-600">
                    <div><strong>الإيجار:</strong> {formatCurrency(finalActiveLease.rent_amount)} {finalActiveLease.rent_type_ar}</div>
                    <div><strong>التأمين:</strong> {finalActiveLease.security_deposit ? formatCurrency(finalActiveLease.security_deposit) : 'غير محدد'}</div>
                    <div><strong>تاريخ البداية:</strong>{' '}
                      {finalActiveLease.lease_start_date
                        ? new Date(finalActiveLease.lease_start_date).toLocaleDateString('ar-EG')
                        : '—'}
                    </div>
                    {finalActiveLease.lease_end_date && (
                      <div><strong>تاريخ النهاية:</strong> {new Date(finalActiveLease.lease_end_date).toLocaleDateString('ar-EG')}</div>
                    )}
                    <div><strong>يوم الدفع:</strong> {finalActiveLease.payment_day} من كل شهر</div>
                    <div><strong>الحالة:</strong> {finalActiveLease.status_ar}</div>
                  </div>
                </div>

                {/* Notes */}
                {(finalActiveLease.notes || finalActiveLease.notes_ar) && (
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">ملاحظات</h4>
                    <p className="text-sm text-gray-600">
                      {finalActiveLease.notes_ar || finalActiveLease.notes}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </Card>
        </div>
      )}
    </>
  );
}
