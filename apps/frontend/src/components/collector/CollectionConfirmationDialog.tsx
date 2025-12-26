'use client';

import { useState, useMemo } from 'react';
import { useMutation } from '@tanstack/react-query';
import { UnitWithRenter, Lease } from '@/types';
import { collectorApi } from '@/lib/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { X, AlertTriangle, CheckCircle, Tag } from 'lucide-react';
import { toast } from 'sonner';
import ReceiptPrint from './ReceiptPrint';

// Helper function to calculate rent amount for a period considering promotions
function calculateRentAmountForPeriod(
  lease: Lease | undefined,
  month: number,
  year: number
): { amount: number; isPromotional: boolean; promotionalAmount?: number; regularAmount: number } | null {
  if (!lease) return null;
  
  if (!lease.payment_type || lease.payment_type !== 'promotional') {
    const regularAmount = lease.regular_rent_amount ?? lease.rent_amount;
    return {
      amount: regularAmount,
      isPromotional: false,
      regularAmount: regularAmount,
    };
  }

  if (
    !lease.promotional_rent_amount ||
    !lease.promotional_period_months ||
    !lease.lease_start_date
  ) {
    const regularAmount = lease.regular_rent_amount ?? lease.rent_amount;
    return {
      amount: regularAmount,
      isPromotional: false,
      regularAmount: regularAmount,
    };
  }

  const leaseStartDate = new Date(lease.lease_start_date);
  const leaseStartMonth = leaseStartDate.getMonth() + 1;
  const leaseStartYear = leaseStartDate.getFullYear();

  const monthsFromStart = (year - leaseStartYear) * 12 + (month - leaseStartMonth);
  const isPromotional = monthsFromStart >= 0 && monthsFromStart < lease.promotional_period_months;

  const promotionalAmount = lease.promotional_rent_amount;
  const regularAmount = lease.regular_rent_amount ?? lease.rent_amount;

  return {
    amount: isPromotional ? promotionalAmount : regularAmount,
    isPromotional,
    promotionalAmount: isPromotional ? promotionalAmount : undefined,
    regularAmount,
  };
}

interface CollectionConfirmationDialogProps {
  unit: UnitWithRenter;
  amount: number;
  paymentMethod: 'cash' | 'bank_transfer' | 'check';
  notes: string;
  month: number;
  year: number;
  onClose: () => void;
  onConfirm: () => void;
}

export default function CollectionConfirmationDialog({
  unit,
  amount,
  paymentMethod,
  notes,
  month,
  year,
  onClose,
  onConfirm,
}: CollectionConfirmationDialogProps) {
  const [showReceipt, setShowReceipt] = useState(false);
  const [receiptData, setReceiptData] = useState<any>(null);

  const collectionMutation = useMutation({
    mutationFn: () =>
      collectorApi.recordCollection({
        lease_id: unit.lease!.id,
        amount,
        payment_method: paymentMethod,
        period_month: month,
        period_year: year,
        notes: notes || undefined,
      }),
    onSuccess: (data) => {
      setReceiptData(data);
      setShowReceipt(true);
      onConfirm();
      toast.success('تم تسجيل التحصيل بنجاح');
    },
    onError: (error: any) => {
      toast.error(error.message || 'فشل في تسجيل التحصيل');
    },
  });

  const handleConfirm = () => {
    collectionMutation.mutate();
  };

  const formatCurrency = (amount: number | undefined): string => {
    if (amount === undefined || amount === null) return '0';
    return amount.toLocaleString('en-US', { 
      minimumFractionDigits: 0,
      maximumFractionDigits: 0 
    });
  };

  const paymentMethodAr =
    paymentMethod === 'cash'
      ? 'نقدي'
      : paymentMethod === 'bank_transfer'
      ? 'تحويل بنكي'
      : 'شيك';

  // Calculate promotion info for current period
  const currentPeriodPromo = useMemo(() => {
    return calculateRentAmountForPeriod(unit.lease, month, year);
  }, [unit.lease, month, year]);

  // Calculate rent amount and services_fee
  // Use parseFloat to ensure proper numeric conversion (handles both string and number types)
  const rentAmount = useMemo(() => {
    if (!unit.lease) return 0;
    if (currentPeriodPromo) {
      return currentPeriodPromo.amount;
    }
    return parseFloat(String(unit.lease.rent_amount || 0)) || 0;
  }, [unit.lease, currentPeriodPromo]);

  const servicesFee = useMemo(() => {
    if (!unit.lease) return 0;
    return parseFloat(String(unit.lease.services_fee || 0)) || 0;
  }, [unit.lease]);

  if (showReceipt && receiptData) {
    return (
      <ReceiptPrint
        receipt={receiptData.receipt}
        unit={unit}
        amount={amount}
        paymentMethod={paymentMethodAr}
        onClose={() => {
          setShowReceipt(false);
          onClose();
        }}
      />
    );
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-end md:items-center justify-center z-50 ios-safe-area">
      <Card className="w-full max-w-2xl bg-white mobile-full-screen md:rounded-lg ios-modal-enter">
        <CardHeader className="sticky top-0 bg-white z-10 border-b md:border-b-0 pb-3 md:pb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 md:w-12 md:h-12 bg-yellow-100 rounded-full flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 md:w-6 md:h-6 text-yellow-600" />
              </div>
              <div>
                <CardTitle className="text-lg md:text-xl">تأكيد التحصيل</CardTitle>
                <CardDescription className="text-sm md:text-base">يرجى مراجعة التفاصيل قبل التأكيد</CardDescription>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={onClose}
              className="border-gray-300 touch-target min-w-[44px] min-h-[44px]"
              disabled={collectionMutation.isPending}
            >
              <X className="w-5 h-5" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4 md:space-y-6 pb-4 md:pb-6 mobile-scroll max-h-[calc(100vh-120px)] md:max-h-none overflow-y-auto">
          {/* Warning */}
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-yellow-600 mt-0.5" />
              <div>
                <p className="font-semibold text-yellow-900 mb-1">تحذير مهم</p>
                <p className="text-sm text-yellow-800">
                  يرجى التأكد من صحة المبلغ والمستأجر قبل التأكيد. لا يمكن التراجع عن هذه العملية بعد التأكيد.
                </p>
              </div>
            </div>
          </div>

          {/* Collection Details */}
          <div className="bg-gray-50 rounded-lg p-4 md:p-4 space-y-4">
            <h3 className="font-semibold text-gray-900 mb-4 text-base md:text-lg">تفاصيل التحصيل</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4 text-sm md:text-sm">
              <div>
                <span className="text-gray-600">المبنى:</span>
                <span className="mr-2 font-medium">{unit.building_name_ar || 'غير محدد'}</span>
              </div>
              <div>
                <span className="text-gray-600">الوحدة:</span>
                <span className="mr-2 font-medium">
                  {unit.unit_number}
                  {unit.floor_number !== undefined && ` (طابق ${unit.floor_number})`}
                </span>
              </div>
              <div className="md:col-span-1">
                <span className="text-gray-600">المستأجر:</span>
                <span className="mr-2 font-medium text-base md:text-lg block mt-1">{unit.renter?.name || 'لا يوجد'}</span>
              </div>
              <div>
                <span className="text-gray-600">الهاتف:</span>
                <span className="mr-2 font-medium">{unit.renter?.phone || '-'}</span>
              </div>
              <div>
                <span className="text-gray-600">مبلغ الإيجار:</span>
                <span className="mr-2 font-medium">
                  {formatCurrency(rentAmount)} دينار
                </span>
                {servicesFee > 0 && (
                  <div className="mt-1">
                    <span className="text-xs text-gray-600">
                      + رسوم الخدمات: {formatCurrency(servicesFee)} دينار
                    </span>
                  </div>
                )}
                <div className="mt-1">
                  <span className="text-sm font-semibold text-primary">
                    الإجمالي: {formatCurrency(rentAmount + servicesFee)} دينار
                  </span>
                </div>
                {currentPeriodPromo?.isPromotional && (
                  <div className="mt-1 flex items-center gap-1 text-xs">
                    <Tag className="w-3 h-3 text-purple-600" />
                    <span className="text-purple-600 font-medium">
                      ترويجي: {formatCurrency(currentPeriodPromo.promotionalAmount)} دينار
                    </span>
                  </div>
                )}
              </div>
              <div className="md:col-span-1">
                <span className="text-gray-600">المبلغ المحصل:</span>
                <span className="mr-2 font-medium text-base md:text-lg text-primary block mt-1">
                  {formatCurrency(amount)} دينار
                </span>
                {currentPeriodPromo?.isPromotional && (
                  <div className="mt-1 text-xs text-purple-600">
                    (مبلغ ترويجي مطبق)
                  </div>
                )}
              </div>
              {amount < (rentAmount + servicesFee) && (
                <div>
                  <span className="text-gray-600">المبلغ المتبقي:</span>
                  <span className="mr-2 font-medium text-base md:text-lg text-red-600 block mt-1">
                    {formatCurrency((rentAmount + servicesFee) - amount)} دينار
                  </span>
                </div>
              )}
              <div>
                <span className="text-gray-600">طريقة الدفع:</span>
                <span className="mr-2 font-medium">{paymentMethodAr}</span>
              </div>
              <div>
                <span className="text-gray-600">الفترة:</span>
                <span className="mr-2 font-medium">{month}/{year}</span>
              </div>
              {notes && (
                <div className="col-span-2">
                  <span className="text-gray-600">ملاحظات:</span>
                  <span className="mr-2 font-medium">{notes}</span>
                </div>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col md:flex-row gap-3 justify-end pt-4 border-t sticky bottom-0 bg-white pb-2 md:pb-0">
            <Button
              variant="outline"
              onClick={onClose}
              disabled={collectionMutation.isPending}
              className="w-full md:w-auto mobile-button order-2 md:order-1 touch-target"
            >
              إلغاء
            </Button>
            <Button
              onClick={handleConfirm}
              className="w-full md:w-auto mobile-button bg-primary hover:bg-primary/90 text-white order-1 md:order-2 touch-target"
              disabled={collectionMutation.isPending}
            >
              {collectionMutation.isPending ? (
                <>
                  <span className="animate-spin mr-2">⏳</span>
                  جاري المعالجة...
                </>
              ) : (
                <>
                  <CheckCircle className="w-4 h-4 mr-2" />
                  تأكيد التحصيل
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

