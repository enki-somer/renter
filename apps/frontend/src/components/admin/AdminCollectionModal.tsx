'use client';

import { useState } from 'react';
import { Lease } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FormattedCurrencyInput } from '@/components/ui/formatted-currency-input';
import { X } from 'lucide-react';
import { toast } from 'sonner';
import AdminCollectionConfirmationDialog from './AdminCollectionConfirmationDialog';

interface AdminCollectionModalProps {
  lease: Lease;
  renterName?: string;
  unitNumber?: string;
  buildingName?: string;
  onClose: () => void;
  onSuccess: () => void;
  isInsuranceCollection?: boolean;
  initialMonth?: number;
  initialYear?: number;
}

export default function AdminCollectionModal({
  lease,
  renterName,
  unitNumber,
  buildingName,
  onClose,
  onSuccess,
  isInsuranceCollection = false,
  initialMonth,
  initialYear,
}: AdminCollectionModalProps) {
  const now = new Date();
  const [startMonth, setStartMonth] = useState<number>(initialMonth ?? now.getMonth() + 1);
  const [startYear, setStartYear] = useState<number>(initialYear ?? now.getFullYear());
  
  // Calculate rent amount and services_fee
  // Use parseFloat to ensure proper numeric conversion (handles both string and number types)
  const rentAmount = parseFloat(String(lease.rent_amount || 0)) || 0;
  const servicesFee = parseFloat(String(lease.services_fee || 0)) || 0;
  const totalAmount = rentAmount + servicesFee;
  
  const [amount, setAmount] = useState<string>(
    isInsuranceCollection 
      ? (lease.insurance_amount?.toString() || '0')
      : totalAmount.toString()
  );
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'bank_transfer' | 'check'>('cash');
  const [notes, setNotes] = useState('');
  const [showConfirmation, setShowConfirmation] = useState(false);

  // Calculate base amount
  const baseAmount = isInsuranceCollection 
    ? (Number(lease.insurance_amount) || 0)
    : totalAmount;

  const amountNum = parseFloat(amount) || 0;

  const handleSubmit = () => {
    if (amountNum <= 0) {
      toast.error('يرجى إدخال مبلغ صحيح');
      return;
    }
    setShowConfirmation(true);
  };

  const formatCurrency = (amount: number | undefined): string => {
    if (amount === undefined || amount === null) return '0';
    return amount.toLocaleString('en-US', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    });
  };

  if (showConfirmation) {
    return (
      <AdminCollectionConfirmationDialog
        lease={lease}
        renterName={renterName}
        unitNumber={unitNumber}
        buildingName={buildingName}
        amount={amountNum}
        paymentMethod={paymentMethod}
        notes={notes}
        month={startMonth}
        year={startYear}
        isAdvancePayment={false}
        advancePeriodMonths={undefined}
        isInsuranceCollection={isInsuranceCollection}
        onClose={() => {
          setShowConfirmation(false);
          onClose();
        }}
        onConfirm={onSuccess}
      />
    );
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-2xl bg-white max-h-[90vh] overflow-y-auto">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>
                {isInsuranceCollection ? 'تسجيل تحصيل التأمين (مدير)' : 'تسجيل تحصيل إيجار (مدير)'}
              </CardTitle>
              <CardDescription>
                {isInsuranceCollection ? 'إدخال بيانات تحصيل التأمين' : 'إدخال بيانات التحصيل'}
              </CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={onClose}
              className="border-gray-300"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Unit and Renter Info */}
          <div className="bg-gray-50 rounded-lg p-4 space-y-2">
            <h3 className="font-semibold text-gray-900">معلومات الوحدة والمستأجر</h3>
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
                <span className="mr-2 font-medium">{renterName || 'لا يوجد'}</span>
              </div>
              <div>
                <span className="text-gray-600">
                  {isInsuranceCollection ? 'مبلغ التأمين:' : 'مبلغ الإيجار:'}
                </span>
                {isInsuranceCollection ? (
                  <span className="mr-2 font-medium text-primary">
                    {formatCurrency(baseAmount)} دينار
                  </span>
                ) : (
                  <>
                    <span className="mr-2 font-medium text-primary">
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
                        الإجمالي: {formatCurrency(totalAmount)} دينار
                      </span>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Amount Input */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              المبلغ المحصل *
            </label>
            <FormattedCurrencyInput
              value={amount}
              onChange={(value) => setAmount(value)}
              placeholder="أدخل المبلغ"
              className="text-lg font-semibold"
              dir="rtl"
            />
            <div className="text-xs text-gray-500 mt-1">
              {isInsuranceCollection ? (
                <p>المبلغ الأساسي: {formatCurrency(baseAmount)} دينار</p>
              ) : (
                <>
                  <p>الإيجار: {formatCurrency(rentAmount)} دينار</p>
                  {servicesFee > 0 && (
                    <p>رسوم الخدمات: {formatCurrency(servicesFee)} دينار</p>
                  )}
                  <p className="font-semibold text-primary">الإجمالي: {formatCurrency(totalAmount)} دينار</p>
                </>
              )}
            </div>
          </div>

          {/* Payment Method */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              طريقة الدفع *
            </label>
            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value as any)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="cash">نقدي</option>
              <option value="bank_transfer">تحويل بنكي</option>
              <option value="check">شيك</option>
            </select>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              ملاحظات (اختياري)
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="أضف أي ملاحظات..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary min-h-[100px]"
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 justify-end pt-4 border-t">
            <Button
              variant="outline"
              onClick={onClose}
            >
              إلغاء
            </Button>
            <Button
              onClick={handleSubmit}
              className="bg-primary hover:bg-primary/90 text-white"
              disabled={amountNum <= 0}
            >
              تأكيد وتحصيل
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

