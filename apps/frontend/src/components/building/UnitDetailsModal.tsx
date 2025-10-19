'use client';

import React from 'react';
import { 
  X, 
  User, 
  Phone, 
  Mail, 
  DollarSign,
  Calendar,
  Clock,
  CheckCircle,
  AlertCircle,
  FileText
} from 'lucide-react';
import { Unit, Renter, Lease } from '../../types';
import { Card } from '../ui/card';
import { Button } from '../ui/button';

interface UnitDetailsModalProps {
  unit: Unit;
  renter?: Renter;
  lease?: Lease;
  isOpen: boolean;
  onClose: () => void;
  onManageLease?: (unit: Unit, lease: Lease) => void;
  onPaymentRecords?: (unit: Unit, lease: Lease) => void;
  onRenterDetails?: (renter: Renter) => void;
}

export default function UnitDetailsModal({
  unit,
  renter,
  lease,
  isOpen,
  onClose,
  onManageLease,
  onPaymentRecords,
  onRenterDetails
}: UnitDetailsModalProps) {
  if (!isOpen) return null;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'IQD',
    }).format(amount);
  };

  const formatDate = (date: Date | string) => {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    return dateObj.toLocaleDateString('ar-EG', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const calculateLeaseDuration = () => {
    if (!lease) return '';
    const startDate = new Date(lease.lease_start_date);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - startDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    const years = Math.floor(diffDays / 365);
    const months = Math.floor((diffDays % 365) / 30);
    const days = diffDays % 30;
    
    if (years > 0) {
      return `${years} سنة ${months} شهر ${days} يوم`;
    } else if (months > 0) {
      return `${months} شهر ${days} يوم`;
    } else {
      return `${days} يوم`;
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b bg-gradient-to-r from-primary/5 to-primary/10">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
              <User className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                {renter ? `تفاصيل المستأجر - ${renter.name}` : 'الوحدة فارغة'}
              </h2>
              <p className="text-gray-600">
                {renter ? `وحدة ${unit.unit_number}` : 'لا يوجد مستأجر لهذه الوحدة'}
              </p>
            </div>
          </div>
          
          <Button
            variant="outline"
            size="sm"
            onClick={onClose}
            className="flex items-center gap-2"
          >
            <X className="w-4 h-4" />
            إغلاق
          </Button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {renter && lease ? (
            <div className="space-y-6">
              {/* Renter Information */}
              <Card className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <User className="w-5 h-5 text-blue-600" />
                  بيانات المستأجر
                </h3>
                
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm text-gray-600">الاسم</label>
                      <p className="font-medium text-lg">{renter.name}</p>
                    </div>
                    {renter.name_ar && (
                      <div>
                        <label className="text-sm text-gray-600">الاسم بالعربية</label>
                        <p className="font-medium">{renter.name_ar}</p>
                      </div>
                    )}
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {renter.phone && (
                      <div>
                        <label className="text-sm text-gray-600">رقم الهاتف</label>
                        <div className="flex items-center gap-2">
                          <Phone className="w-4 h-4 text-gray-500" />
                          <span dir="ltr" className="font-medium">{renter.phone}</span>
                        </div>
                      </div>
                    )}
                    {renter.email && (
                      <div>
                        <label className="text-sm text-gray-600">البريد الإلكتروني</label>
                        <div className="flex items-center gap-2">
                          <Mail className="w-4 h-4 text-gray-500" />
                          <span className="font-medium">{renter.email}</span>
                        </div>
                      </div>
                    )}
                  </div>
                  
                  {renter.national_id && (
                    <div>
                      <label className="text-sm text-gray-600">رقم الهوية</label>
                      <p className="font-medium">{renter.national_id}</p>
                    </div>
                  )}
                  
                  {renter.address && (
                    <div>
                      <label className="text-sm text-gray-600">العنوان</label>
                      <p className="text-gray-800">{renter.address_ar || renter.address}</p>
                    </div>
                  )}
                </div>
              </Card>

              {/* Lease Information */}
              <Card className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <DollarSign className="w-5 h-5 text-green-600" />
                  تفاصيل العقد
                </h3>
                
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm text-gray-600">مبلغ الإيجار</label>
                      <p className="font-medium text-lg text-green-600">
                        {formatCurrency(lease.rent_amount)} {lease.rent_type_ar}
                      </p>
                    </div>
                    <div>
                      <label className="text-sm text-gray-600">يوم الدفع</label>
                      <p className="font-medium">{lease.payment_day} من كل شهر</p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm text-gray-600">تاريخ بداية العقد</label>
                      <p className="font-medium">{formatDate(lease.lease_start_date)}</p>
                    </div>
                    {lease.lease_end_date && (
                      <div>
                        <label className="text-sm text-gray-600">تاريخ نهاية العقد</label>
                        <p className="font-medium">{formatDate(lease.lease_end_date)}</p>
                      </div>
                    )}
                  </div>
                  
                  {lease.security_deposit && (
                    <div>
                      <label className="text-sm text-gray-600">التأمين</label>
                      <p className="font-medium">{formatCurrency(lease.security_deposit)}</p>
                    </div>
                  )}
                  
                  <div className="p-3 bg-green-50 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span className="font-medium text-gray-900">حالة العقد</span>
                    </div>
                    <div className="text-sm text-gray-600">
                      <div className="flex items-center justify-between">
                        <span>الحالة:</span>
                        <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                          {lease.status_ar || 'نشط'}
                        </span>
                      </div>
                      <div className="mt-1">
                        <span className="text-gray-500">مدة الإيجار: </span>
                        <span className="font-medium">{calculateLeaseDuration()}</span>
                      </div>
                    </div>
                  </div>
                  
                  {(lease.notes || lease.notes_ar) && (
                    <div>
                      <label className="text-sm text-gray-600">ملاحظات</label>
                      <p className="text-gray-800 bg-gray-50 p-3 rounded-lg">
                        {lease.notes_ar || lease.notes}
                      </p>
                    </div>
                  )}
                </div>
              </Card>

              {/* Action Buttons */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <Button
                  onClick={() => onManageLease?.(unit, lease)}
                  className="flex items-center gap-2"
                >
                  <FileText className="w-4 h-4" />
                  إدارة العقد
                </Button>
                <Button
                  variant="outline"
                  onClick={() => onPaymentRecords?.(unit, lease)}
                  className="flex items-center gap-2"
                >
                  <FileText className="w-4 h-4" />
                  سجل المدفوعات
                </Button>
                <Button
                  variant="outline"
                  onClick={() => onRenterDetails?.(renter)}
                  className="flex items-center gap-2"
                >
                  <User className="w-4 h-4" />
                  بيانات المستأجر
                </Button>
              </div>
            </div>
          ) : (
            <Card className="p-8">
              <div className="text-center">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <AlertCircle className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  الوحدة فارغة
                </h3>
                <p className="text-gray-600 mb-4">
                  هذه الوحدة متاحة للإيجار ولا يوجد مستأجر حالياً
                </p>
                <p className="text-sm text-gray-500">
                  استخدم زر "إضافة مستأجر" في البطاقة الرئيسية لإضافة مستأجر جديد
                </p>
              </div>
            </Card>
          )}
        </div>
      </Card>
    </div>
  );
}
