'use client';

import { X, User, Phone, Mail, DollarSign, Calendar, FileText, Home } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import ContractViewer from '@/components/lease/ContractViewer';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { paymentApi } from '@/lib/api';
import { FullPageLoading } from '@/components/ui/UnifiedLoadingSystem';

interface Unit {
  id: string;
  unit_number: string;
  unit_display_name?: string;
  unit_type: string;
  unit_type_ar: string;
  area_sqm?: number;
  bedrooms?: number;
  bathrooms?: number;
  floor_number: number;
      renter?: {
        id: string;
        name: string;
        phone?: string;
        email?: string;
        profile_picture?: string;
        profile_picture_mime_type?: string;
      };
  lease?: {
    id: string;
    rent_amount: number;
    rent_type: string;
    rent_type_ar: string;
    status: string;
    lease_start_date: string;
    lease_end_date?: string;
    payment_day: number;
    contract_file?: string;
  };
}

interface OwnerUnitDetailsProps {
  unit: Unit;
  isOpen: boolean;
  onClose: () => void;
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('ar-IQ', {
    style: 'currency',
    currency: 'IQD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatDate(date: string): string {
  return new Date(date).toLocaleDateString('ar-EG', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export default function OwnerUnitDetails({ unit, isOpen, onClose }: OwnerUnitDetailsProps) {
  const [showContract, setShowContract] = useState(false);

  const { data: receipts = [] } = useQuery({
    queryKey: ['unit-receipts', unit.renter?.id],
    queryFn: () => unit.renter?.id ? paymentApi.getReceiptsByRenterId(unit.renter.id) : Promise.resolve([]),
    enabled: isOpen && !!unit.renter?.id,
  });

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
        <Card className="w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b bg-gradient-to-r from-primary/5 to-primary/10">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
                <Home className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900">
                  {unit.unit_display_name || unit.unit_number}
                </h2>
                <p className="text-gray-600">
                  {unit.unit_type_ar} - الطابق {unit.floor_number}
                </p>
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={onClose}>
              <X className="h-5 w-5" />
            </Button>
          </div>

          {/* Content */}
          <div className="overflow-y-auto flex-1 p-6 space-y-6">
            {/* Unit Details */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">معلومات الوحدة</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-600">نوع الوحدة</p>
                  <p className="font-medium">{unit.unit_type_ar}</p>
                </div>
                {unit.area_sqm && (
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-xs text-gray-600">المساحة</p>
                    <p className="font-medium">{unit.area_sqm} م²</p>
                  </div>
                )}
                {unit.bedrooms && (
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-xs text-gray-600">عدد الغرف</p>
                    <p className="font-medium">{unit.bedrooms}</p>
                  </div>
                )}
                {unit.bathrooms && (
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-xs text-gray-600">عدد الحمامات</p>
                    <p className="font-medium">{unit.bathrooms}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Renter Info */}
            {unit.renter ? (
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">معلومات المستأجر</h3>
                <Card className="p-4 bg-blue-50 border-blue-200">
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      {unit.renter.profile_picture ? (
                        <img
                          src={unit.renter.profile_picture}
                          alt={unit.renter.name}
                          className="w-16 h-16 rounded-full object-cover border-2 border-blue-300"
                        />
                      ) : (
                        <div className="w-16 h-16 rounded-full bg-blue-200 flex items-center justify-center border-2 border-blue-300">
                          <User className="h-8 w-8 text-blue-600" />
                        </div>
                      )}
                      <div className="flex-1">
                        <p className="text-xs text-gray-600">الاسم</p>
                        <p className="font-semibold text-gray-900">{unit.renter.name}</p>
                      </div>
                    </div>
                    {unit.renter.phone && (
                      <div className="flex items-center gap-3">
                        <Phone className="h-5 w-5 text-blue-600" />
                        <div>
                          <p className="text-xs text-gray-600">الهاتف</p>
                          <p className="font-semibold text-gray-900">{unit.renter.phone}</p>
                        </div>
                      </div>
                    )}
                    {unit.renter.email && (
                      <div className="flex items-center gap-3">
                        <Mail className="h-5 w-5 text-blue-600" />
                        <div>
                          <p className="text-xs text-gray-600">البريد الإلكتروني</p>
                          <p className="font-semibold text-gray-900">{unit.renter.email}</p>
                        </div>
                      </div>
                    )}
                  </div>
                </Card>
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <p>الوحدة فارغة - لا يوجد مستأجر</p>
              </div>
            )}

            {/* Lease Info */}
            {unit.lease && (
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">معلومات العقد</h3>
                <Card className="p-4 bg-green-50 border-green-200">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <DollarSign className="h-5 w-5 text-green-600" />
                        <div>
                          <p className="text-xs text-gray-600">مبلغ الإيجار</p>
                          <p className="font-bold text-green-700 text-lg">
                            {formatCurrency(unit.lease.rent_amount)}
                          </p>
                        </div>
                      </div>
                      <div className="text-left">
                        <p className="text-xs text-gray-600">نوع الإيجار</p>
                        <p className="font-medium">{unit.lease.rent_type_ar}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Calendar className="h-5 w-5 text-green-600" />
                      <div className="flex-1">
                        <p className="text-xs text-gray-600">تاريخ البدء</p>
                        <p className="font-medium">{formatDate(unit.lease.lease_start_date)}</p>
                      </div>
                      {unit.lease.lease_end_date && (
                        <div className="text-left">
                          <p className="text-xs text-gray-600">تاريخ الانتهاء</p>
                          <p className="font-medium">{formatDate(unit.lease.lease_end_date)}</p>
                        </div>
                      )}
                    </div>
                    <div className="pt-3 border-t border-green-200">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setShowContract(true)}
                        className="w-full"
                      >
                        <FileText className="h-4 w-4 ml-2" />
                        عرض العقد
                      </Button>
                    </div>
                  </div>
                </Card>
              </div>
            )}

            {/* Receipts */}
            {receipts.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">الإيصالات</h3>
                <div className="space-y-2">
                  {receipts.slice(0, 5).map((receipt: any) => (
                    <Card key={receipt.id} className="p-3 bg-gray-50">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium">
                            إيصال رقم: {receipt.receipt_number}
                          </p>
                          <p className="text-xs text-gray-600">
                            {receipt.issued_date ? formatDate(receipt.issued_date) : ''}
                          </p>
                        </div>
                        <p className="font-bold text-primary">
                          {formatCurrency(receipt.amount)}
                        </p>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* Contract Viewer Modal */}
      {showContract && unit.lease && (
        <ContractViewer
          leaseId={unit.lease.id}
          onClose={() => setShowContract(false)}
        />
      )}
    </>
  );
}


