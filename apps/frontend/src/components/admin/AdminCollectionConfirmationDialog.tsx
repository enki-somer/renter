'use client';

import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Lease } from '@/types';
import { collectorApi } from '@/lib/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { X, AlertTriangle, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';
import ReceiptPrint from '@/components/collector/ReceiptPrint';

interface AdminCollectionConfirmationDialogProps {
  lease: Lease;
  renterName?: string;
  unitNumber?: string;
  buildingName?: string;
  amount: number;
  paymentMethod: 'cash' | 'bank_transfer' | 'check';
  notes: string;
  month: number;
  year: number;
  isAdvancePayment: boolean;
  advancePeriodMonths?: number;
  isInsuranceCollection?: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export default function AdminCollectionConfirmationDialog({
  lease,
  renterName,
  unitNumber,
  buildingName,
  amount,
  paymentMethod,
  notes,
  month,
  year,
  isAdvancePayment,
  advancePeriodMonths,
  isInsuranceCollection = false,
  onClose,
  onConfirm,
}: AdminCollectionConfirmationDialogProps) {
  const [showReceipt, setShowReceipt] = useState(false);
  const [receiptData, setReceiptData] = useState<any>(null);

  const collectionMutation = useMutation({
    mutationFn: () => {
      if (isInsuranceCollection) {
        return collectorApi.recordInsurancePayment({
          lease_id: lease.id,
          amount,
          payment_method: paymentMethod,
          notes: notes || undefined,
        });
      } else {
        return collectorApi.recordAdminCollection({
          lease_id: lease.id,
          amount,
          payment_method: paymentMethod,
          period_month: month,
          period_year: year,
          notes: notes || undefined,
          is_advance_payment: isAdvancePayment && (advancePeriodMonths || 0) > 1,
          advance_period_months: isAdvancePayment ? advancePeriodMonths : undefined,
          advance_start_month: isAdvancePayment ? month : undefined,
          advance_start_year: isAdvancePayment ? year : undefined,
        });
      }
    },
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

  // Calculate rent amount and services_fee (only for non-insurance collections)
  // Use parseFloat to ensure proper numeric conversion (handles both string and number types)
  const rentAmount = isInsuranceCollection 
    ? 0 
    : (parseFloat(String(lease.regular_rent_amount ?? lease.rent_amount ?? 0)) || 0);
  const servicesFee = isInsuranceCollection 
    ? 0 
    : (parseFloat(String(lease.services_fee || 0)) || 0);
  const totalAmount = rentAmount + servicesFee;
  const remainingBalance = isInsuranceCollection 
    ? Math.max(0, (lease.insurance_amount ?? 0) - amount)
    : Math.max(0, totalAmount - amount);

  if (showReceipt && receiptData) {
    return (
      <ReceiptPrint
        receipt={receiptData.receipt}
        unit={{
          lease,
          renter: { name: renterName || '' },
          unit_number: unitNumber || '',
          building_name_ar: buildingName,
        } as any}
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
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-2xl bg-white">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-yellow-600" />
              </div>
              <div>
                <CardTitle>تأكيد التحصيل</CardTitle>
                <CardDescription>يرجى مراجعة التفاصيل قبل التأكيد</CardDescription>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={onClose}
              className="border-gray-300"
              disabled={collectionMutation.isPending}
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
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
          <div className="bg-gray-50 rounded-lg p-4 space-y-4">
            <h3 className="font-semibold text-gray-900 mb-4">تفاصيل التحصيل</h3>
            
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-600">المبنى:</span>
                <span className="mr-2 font-medium">{buildingName || 'غير محدد'}</span>
              </div>
              <div>
                <span className="text-gray-600">الوحدة:</span>
                <span className="mr-2 font-medium">{unitNumber || 'غير محدد'}</span>
              </div>
              <div>
                <span className="text-gray-600">المستأجر:</span>
                <span className="mr-2 font-medium text-lg">{renterName || 'لا يوجد'}</span>
              </div>
              <div>
                <span className="text-gray-600">
                  {isInsuranceCollection ? 'مبلغ التأمين:' : 'مبلغ الإيجار:'}
                </span>
                {isInsuranceCollection ? (
                  <span className="mr-2 font-medium">
                    {formatCurrency(lease.insurance_amount ?? 0)} دينار
                  </span>
                ) : (
                  <>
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
                  </>
                )}
              </div>
              <div>
                <span className="text-gray-600">المبلغ المحصل:</span>
                <span className="mr-2 font-medium text-lg text-primary">
                  {formatCurrency(amount)} دينار
                </span>
              </div>
              {remainingBalance > 0 && (
                <div>
                  <span className="text-gray-600">المبلغ المتبقي:</span>
                  <span className="mr-2 font-medium text-lg text-red-600">
                    {formatCurrency(remainingBalance)} دينار
                  </span>
                </div>
              )}
              <div>
                <span className="text-gray-600">طريقة الدفع:</span>
                <span className="mr-2 font-medium">{paymentMethodAr}</span>
              </div>
              {isAdvancePayment && advancePeriodMonths && (
                <>
                  <div>
                    <span className="text-gray-600">نوع الدفع:</span>
                    <span className="mr-2 font-medium text-blue-600">دفعة مقدمة</span>
                  </div>
                  <div>
                    <span className="text-gray-600">عدد الأشهر:</span>
                    <span className="mr-2 font-medium">{advancePeriodMonths} {advancePeriodMonths === 1 ? 'شهر' : 'أشهر'}</span>
                  </div>
                </>
              )}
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
          <div className="flex gap-3 justify-end pt-4 border-t">
            <Button
              variant="outline"
              onClick={onClose}
              disabled={collectionMutation.isPending}
            >
              إلغاء
            </Button>
            <Button
              onClick={handleConfirm}
              className="bg-primary hover:bg-primary/90 text-white"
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

