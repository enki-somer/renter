'use client';

import { X, User, Phone, Mail, DollarSign, Calendar, FileText, Home, ArrowRight } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import ContractViewer from '@/components/lease/ContractViewer';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { paymentApi } from '@/lib/api';
import { Unit } from '@/types';

interface MobileOwnerUnitDetailsProps {
  unit: Unit;
  isOpen: boolean;
  onClose: () => void;
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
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

export default function MobileOwnerUnitDetails({ unit, isOpen, onClose }: MobileOwnerUnitDetailsProps) {
  const [showContract, setShowContract] = useState(false);

  const { data: receipts = [] } = useQuery({
    queryKey: ['unit-receipts', (unit as any).renter?.id],
    queryFn: () => (unit as any).renter?.id ? paymentApi.getReceiptsByRenterId((unit as any).renter.id) : Promise.resolve([]),
    enabled: isOpen && !!(unit as any).renter?.id,
  });

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 bg-gray-900 z-50 flex flex-col ios-safe-area">
        {/* Header */}
        <div className="sticky top-0 z-10 bg-gray-900/95 backdrop-blur-sm border-b border-gray-700/50">
          <div className="flex items-center justify-between p-4">
            <button
              onClick={onClose}
              className="h-10 w-10 flex items-center justify-center text-gray-400 hover:text-white hover:bg-gray-700/50 rounded-lg touch-target"
            >
              <ArrowRight className="w-5 h-5" />
            </button>
            <div className="flex-1 text-right mr-3">
              <h2 className="text-lg font-bold text-white">
                {unit.unit_display_name || unit.unit_number}
              </h2>
              <p className="text-sm text-gray-400">
                {unit.unit_type_ar} - الطابق {(unit as any).floor_number || 'N/A'}
              </p>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto mobile-scroll p-4 space-y-4">
          {/* Unit Details */}
          <Card className="bg-gray-800/60 border-gray-700/50">
            <div className="p-4">
              <h3 className="text-base font-semibold text-white mb-3">معلومات الوحدة</h3>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-gray-700/50 rounded-lg">
                  <p className="text-xs text-gray-400 mb-1">نوع الوحدة</p>
                  <p className="font-medium text-white">{unit.unit_type_ar}</p>
                </div>
                {unit.area_sqm && (
                  <div className="p-3 bg-gray-700/50 rounded-lg">
                    <p className="text-xs text-gray-400 mb-1">المساحة</p>
                    <p className="font-medium text-white">{unit.area_sqm} م²</p>
                  </div>
                )}
                {unit.bedrooms && (
                  <div className="p-3 bg-gray-700/50 rounded-lg">
                    <p className="text-xs text-gray-400 mb-1">عدد الغرف</p>
                    <p className="font-medium text-white">{unit.bedrooms}</p>
                  </div>
                )}
                {unit.bathrooms && (
                  <div className="p-3 bg-gray-700/50 rounded-lg">
                    <p className="text-xs text-gray-400 mb-1">عدد الحمامات</p>
                    <p className="font-medium text-white">{unit.bathrooms}</p>
                  </div>
                )}
              </div>
            </div>
          </Card>

          {/* Renter Info */}
          {(unit as any).renter ? (
            <Card className="bg-gray-800/60 border-gray-700/50">
              <div className="p-4">
                <h3 className="text-base font-semibold text-white mb-3">معلومات المستأجر</h3>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    {(unit as any).renter.profile_picture ? (
                      <img
                        src={(unit as any).renter.profile_picture}
                        alt={(unit as any).renter.name}
                        className="w-14 h-14 rounded-full object-cover border-2 border-primary/50"
                      />
                    ) : (
                      <div className="w-14 h-14 rounded-full bg-primary/20 flex items-center justify-center border-2 border-primary/50">
                        <User className="h-7 w-7 text-primary" />
                      </div>
                    )}
                    <div className="flex-1">
                      <p className="text-xs text-gray-400">الاسم</p>
                      <p className="font-semibold text-white">{(unit as any).renter.name}</p>
                    </div>
                  </div>
                  {(unit as any).renter.phone && (
                    <div className="flex items-center gap-3 p-2 bg-gray-700/50 rounded-lg">
                      <Phone className="h-5 w-5 text-primary" />
                      <div>
                        <p className="text-xs text-gray-400">الهاتف</p>
                        <a href={`tel:${(unit as any).renter.phone}`} className="font-semibold text-white">
                          {(unit as any).renter.phone}
                        </a>
                      </div>
                    </div>
                  )}
                  {(unit as any).renter.email && (
                    <div className="flex items-center gap-3 p-2 bg-gray-700/50 rounded-lg">
                      <Mail className="h-5 w-5 text-primary" />
                      <div>
                        <p className="text-xs text-gray-400">البريد الإلكتروني</p>
                        <p className="font-semibold text-white">{(unit as any).renter.email}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </Card>
          ) : (
            <Card className="bg-gray-800/60 border-gray-700/50">
              <div className="p-8 text-center">
                <Home className="w-12 h-12 text-gray-600 mx-auto mb-2" />
                <p className="text-gray-400">الوحدة فارغة - لا يوجد مستأجر</p>
              </div>
            </Card>
          )}

          {/* Lease Info */}
          {(unit as any).lease && (
            <Card className="bg-gray-800/60 border-gray-700/50">
              <div className="p-4">
                <h3 className="text-base font-semibold text-white mb-3">معلومات العقد</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-gray-700/50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <DollarSign className="h-5 w-5 text-green-400" />
                      <div>
                        <p className="text-xs text-gray-400">مبلغ الإيجار</p>
                        <p className="font-bold text-green-400 text-lg">
                          {formatCurrency((unit as any).lease.rent_amount)}
                        </p>
                      </div>
                    </div>
                    <div className="text-left">
                      <p className="text-xs text-gray-400">نوع الإيجار</p>
                      <p className="font-medium text-white">{(unit as any).lease.rent_type_ar}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 bg-gray-700/50 rounded-lg">
                    <Calendar className="h-5 w-5 text-primary" />
                    <div className="flex-1">
                      <p className="text-xs text-gray-400">تاريخ البدء</p>
                      <p className="font-medium text-white">{formatDate((unit as any).lease.lease_start_date)}</p>
                    </div>
                    {(unit as any).lease.lease_end_date && (
                      <div className="text-left">
                        <p className="text-xs text-gray-400">تاريخ الانتهاء</p>
                        <p className="font-medium text-white">{formatDate((unit as any).lease.lease_end_date)}</p>
                      </div>
                    )}
                  </div>
                  {(unit as any).lease.contract_file && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowContract(true)}
                      className="w-full bg-gray-700/50 border-gray-600 text-white hover:bg-gray-700 touch-target"
                    >
                      <FileText className="h-4 w-4 ml-2" />
                      عرض العقد
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          )}

          {/* Receipts */}
          {receipts.length > 0 && (
            <Card className="bg-gray-800/60 border-gray-700/50">
              <div className="p-4">
                <h3 className="text-base font-semibold text-white mb-3">الإيصالات</h3>
                <div className="space-y-2">
                  {receipts.slice(0, 5).map((receipt: any) => (
                    <div key={receipt.id} className="p-3 bg-gray-700/50 rounded-lg">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-white">
                            إيصال رقم: {receipt.receipt_number}
                          </p>
                          <p className="text-xs text-gray-400">
                            {receipt.issued_date ? formatDate(receipt.issued_date) : ''}
                          </p>
                        </div>
                        <p className="font-bold text-green-400">
                          {formatCurrency(receipt.amount)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>

      {/* Contract Viewer Modal */}
      {showContract && (unit as any).lease && (
        <ContractViewer
          leaseId={(unit as any).lease.id}
          onClose={() => setShowContract(false)}
        />
      )}
    </>
  );
}

