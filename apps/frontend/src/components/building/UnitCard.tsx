'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  Home, 
  User, 
  Plus, 
  Edit, 
  Trash2, 
  Phone, 
  Mail, 
  DollarSign,
  Calendar,
  AlertCircle,
  CheckCircle,
  Clock
} from 'lucide-react';
import { Unit, Renter, Lease } from '../../types';
import { leaseApi, renterApi } from '../../lib/api';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import RenterForm from '../forms/RenterForm';
import LeaseForm from '../forms/LeaseForm';

interface UnitCardProps {
  unit: Unit;
  onUnitUpdate?: () => void;
}

export default function UnitCard({ unit, onUnitUpdate }: UnitCardProps) {
  const [showRenterForm, setShowRenterForm] = useState(false);
  const [showLeaseForm, setShowLeaseForm] = useState(false);
  const [showLeaseDetails, setShowLeaseDetails] = useState(false);
  const queryClient = useQueryClient();

  // Get lease information for this unit
  const { data: leases = [] } = useQuery({
    queryKey: ['leases', 'unit', unit.id],
    queryFn: () => leaseApi.getByUnitId(unit.id),
  });

  const activeLease = leases.find(lease => lease.status === 'active');
  const isOccupied = !!activeLease;

  // Get renter info if unit is occupied
  const { data: renter } = useQuery({
    queryKey: ['renters', activeLease?.renter_id],
    queryFn: () => renterApi.getById(activeLease!.renter_id),
    enabled: !!activeLease?.renter_id,
  });

  // Terminate lease mutation
  const terminateLeaseMutation = useMutation({
    mutationFn: (leaseId: string) => 
      leaseApi.update(leaseId, { status: 'terminated', status_ar: 'مفسوخ' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leases'] });
      queryClient.invalidateQueries({ queryKey: ['units', 'available'] });
      queryClient.invalidateQueries({ queryKey: ['units', 'occupied'] });
      onUnitUpdate?.();
    },
  });

  const handleTerminateLease = () => {
    if (activeLease && window.confirm('هل أنت متأكد من إنهاء عقد الإيجار؟')) {
      terminateLeaseMutation.mutate(activeLease.id);
    }
  };

  const getStatusColor = () => {
    if (isOccupied) {
      return 'border-green-500 bg-green-50';
    }
    return 'border-gray-300 bg-white';
  };

  const getStatusIcon = () => {
    if (isOccupied) {
      return <CheckCircle className="w-5 h-5 text-green-600" />;
    }
    return <AlertCircle className="w-5 h-5 text-gray-400" />;
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('ar-EG', {
      style: 'currency',
      currency: 'EGP',
    }).format(amount);
  };

  return (
    <>
      <Card className={`p-4 ${getStatusColor()} transition-all hover:shadow-md`}>
        {/* Unit Header */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center">
            <Home className="w-4 h-4 text-gray-600 ml-2" />
            <span className="font-medium text-gray-900">
              وحدة {unit.unit_number}
            </span>
            {getStatusIcon()}
          </div>
          <span className="text-sm text-gray-600 bg-gray-100 px-2 py-1 rounded">
            {unit.unit_type_ar}
          </span>
        </div>

        {/* Unit Details */}
        <div className="space-y-2 text-sm text-gray-600">
          {unit.area_sqm && (
            <div>المساحة: {unit.area_sqm} م²</div>
          )}
          {unit.bedrooms && (
            <div>غرف النوم: {unit.bedrooms}</div>
          )}
        </div>

        {/* Occupancy Status */}
        {isOccupied && activeLease && renter ? (
          <div className="mt-4 pt-4 border-t border-green-200">
            <div className="flex items-center mb-2">
              <User className="w-4 h-4 text-green-600 ml-2" />
              <span className="font-medium text-green-800">مؤجرة</span>
            </div>
            
            {/* Renter Info */}
            <div className="space-y-1 text-sm">
              <div className="font-medium text-gray-900">{renter.name}</div>
              {renter.phone && (
                <div className="flex items-center text-gray-600">
                  <Phone className="w-3 h-3 ml-1" />
                  <span dir="ltr">{renter.phone}</span>
                </div>
              )}
            </div>

            {/* Lease Info */}
            <div className="mt-3 space-y-1 text-sm">
              <div className="flex items-center text-gray-700">
                <DollarSign className="w-3 h-3 ml-1" />
                <span>{formatCurrency(activeLease.rent_amount)} {activeLease.rent_type_ar}</span>
              </div>
              <div className="flex items-center text-gray-700">
                <Calendar className="w-3 h-3 ml-1" />
                <span>يوم {activeLease.payment_day} من كل شهر</span>
              </div>
            </div>

            {/* Actions */}
            <div className="mt-4 flex space-x-2 space-x-reverse">
              <Button
                size="sm"
                variant="outline"
                onClick={() => setShowLeaseDetails(true)}
                className="text-xs"
              >
                التفاصيل
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={handleTerminateLease}
                className="text-xs text-red-600 hover:text-red-700"
                disabled={terminateLeaseMutation.isPending}
              >
                إنهاء العقد
              </Button>
            </div>
          </div>
        ) : (
          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="flex items-center mb-3">
              <AlertCircle className="w-4 h-4 text-gray-400 ml-2" />
              <span className="text-gray-600">وحدة فارغة</span>
            </div>
            
            {/* Quick Actions */}
            <div className="space-y-2">
              <Button
                size="sm"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white text-xs"
                onClick={() => setShowLeaseForm(true)}
              >
                <Plus className="w-3 h-3 ml-1" />
                تأجير لمستأجر موجود
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="w-full text-xs"
                onClick={() => setShowRenterForm(true)}
              >
                <User className="w-3 h-3 ml-1" />
                إضافة مستأجر جديد
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* Modals */}
      {showRenterForm && (
        <RenterForm
          onClose={() => setShowRenterForm(false)}
          onSuccess={() => {
            setShowRenterForm(false);
            setShowLeaseForm(true); // Auto-open lease form after creating renter
          }}
        />
      )}

      {showLeaseForm && (
        <LeaseForm
          unitId={unit.id}
          onClose={() => setShowLeaseForm(false)}
          onSuccess={() => {
            setShowLeaseForm(false);
            onUnitUpdate?.();
          }}
        />
      )}

      {showLeaseDetails && activeLease && renter && (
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
                    <div><strong>الاسم:</strong> {renter.name}</div>
                    {renter.phone && <div><strong>الهاتف:</strong> {renter.phone}</div>}
                    {renter.email && <div><strong>البريد:</strong> {renter.email}</div>}
                    {renter.national_id && <div><strong>الهوية:</strong> {renter.national_id}</div>}
                  </div>
                </div>

                {/* Lease Details */}
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">تفاصيل العقد</h4>
                  <div className="space-y-1 text-sm text-gray-600">
                    <div><strong>الإيجار:</strong> {formatCurrency(activeLease.rent_amount)} {activeLease.rent_type_ar}</div>
                    <div><strong>التأمين:</strong> {activeLease.security_deposit ? formatCurrency(activeLease.security_deposit) : 'غير محدد'}</div>
                    <div><strong>تاريخ البداية:</strong> {new Date(activeLease.lease_start_date).toLocaleDateString('ar-EG')}</div>
                    {activeLease.lease_end_date && (
                      <div><strong>تاريخ النهاية:</strong> {new Date(activeLease.lease_end_date).toLocaleDateString('ar-EG')}</div>
                    )}
                    <div><strong>يوم الدفع:</strong> {activeLease.payment_day} من كل شهر</div>
                    <div><strong>الحالة:</strong> {activeLease.status_ar}</div>
                  </div>
                </div>

                {/* Notes */}
                {(activeLease.notes || activeLease.notes_ar) && (
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">ملاحظات</h4>
                    <p className="text-sm text-gray-600">
                      {activeLease.notes_ar || activeLease.notes}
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
