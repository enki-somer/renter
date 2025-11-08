'use client';

import { useState, useEffect, useMemo } from 'react';
import { Lease } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { X, Tag } from 'lucide-react';
import { toast } from 'sonner';
import AdminCollectionConfirmationDialog from './AdminCollectionConfirmationDialog';

// Helper function to calculate rent amount for a period considering promotions
function calculateRentAmountForPeriod(
  lease: Lease,
  month: number,
  year: number
): { amount: number; isPromotional: boolean; promotionalAmount?: number; regularAmount: number } {
  // If lease doesn't have promotional type, return regular rent amount
  if (!lease.payment_type || lease.payment_type !== 'promotional') {
    const regularAmount = lease.regular_rent_amount ?? lease.rent_amount;
    return {
      amount: regularAmount,
      isPromotional: false,
      regularAmount: regularAmount,
    };
  }

  // Check if promotional fields exist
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
  const leaseStartMonth = leaseStartDate.getMonth() + 1; // 1-12
  const leaseStartYear = leaseStartDate.getFullYear();

  // Calculate months difference from lease start
  const monthsFromStart = (year - leaseStartYear) * 12 + (month - leaseStartMonth);

  // Check if period is within promotional window (0-indexed, so < promotional_period_months)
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

interface AdminCollectionModalProps {
  lease: Lease;
  renterName?: string;
  unitNumber?: string;
  buildingName?: string;
  onClose: () => void;
  onSuccess: () => void;
  isInsuranceCollection?: boolean;
}

export default function AdminCollectionModal({
  lease,
  renterName,
  unitNumber,
  buildingName,
  onClose,
  onSuccess,
  isInsuranceCollection = false,
}: AdminCollectionModalProps) {
  const now = new Date();
  const [isAdvancePayment, setIsAdvancePayment] = useState(false);
  const [advancePeriodMonths, setAdvancePeriodMonths] = useState<number>(1);
  const [startMonth, setStartMonth] = useState<number>(now.getMonth() + 1);
  const [startYear, setStartYear] = useState<number>(now.getFullYear());
  const [amount, setAmount] = useState<string>(
    isInsuranceCollection 
      ? (lease.insurance_amount?.toString() || '0')
      : (lease.rent_amount?.toString() || '0')
  );
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'bank_transfer' | 'check'>('cash');
  const [notes, setNotes] = useState('');
  const [showConfirmation, setShowConfirmation] = useState(false);

  // Calculate promotion info for current period
  const currentPeriodPromo = useMemo(() => {
    if (isInsuranceCollection) return null;
    return calculateRentAmountForPeriod(lease, startMonth, startYear);
  }, [lease, startMonth, startYear, isInsuranceCollection]);

  // Calculate base amount (considering promotions for current period)
  const baseAmount = useMemo(() => {
    if (isInsuranceCollection) {
      return lease.insurance_amount || 0;
    }
    // For regular payment, use promotional amount if applicable
    if (!isAdvancePayment && currentPeriodPromo) {
      return currentPeriodPromo.amount;
    }
    // For advance payment, we'll calculate per period
    return lease.rent_amount || 0;
  }, [isInsuranceCollection, isAdvancePayment, currentPeriodPromo, lease]);

  const amountNum = parseFloat(amount) || 0;

  // Calculate total amount for advance payment (considering promotions for each period)
  useEffect(() => {
    if (isInsuranceCollection) {
      setAmount(baseAmount.toString());
    } else if (isAdvancePayment && advancePeriodMonths > 0) {
      let total = 0;
      for (let i = 0; i < advancePeriodMonths; i++) {
        let calcMonth = startMonth + i;
        let calcYear = startYear;
        
        while (calcMonth > 12) {
          calcMonth -= 12;
          calcYear += 1;
        }
        
        const periodPromo = calculateRentAmountForPeriod(lease, calcMonth, calcYear);
        total += periodPromo.amount;
      }
      setAmount(total.toString());
    } else if (!isAdvancePayment) {
      setAmount(baseAmount.toString());
    }
  }, [isInsuranceCollection, isAdvancePayment, advancePeriodMonths, baseAmount, startMonth, startYear, lease]);

  const handleSubmit = () => {
    if (amountNum <= 0) {
      toast.error('يرجى إدخال مبلغ صحيح');
      return;
    }
    if (isAdvancePayment && advancePeriodMonths < 1) {
      toast.error('يرجى تحديد عدد الأشهر المدفوعة مسبقاً');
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
        isAdvancePayment={isAdvancePayment}
        advancePeriodMonths={advancePeriodMonths}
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
                  {isInsuranceCollection ? 'مبلغ التأمين:' : 'مبلغ الإيجار الأساسي:'}
                </span>
                <span className="mr-2 font-medium text-primary">
                  {formatCurrency(baseAmount)} دينار
                </span>
                {!isInsuranceCollection && currentPeriodPromo?.isPromotional && (
                  <div className="mt-1 flex items-center gap-1">
                    <Tag className="w-3 h-3 text-purple-600" />
                    <span className="text-xs text-purple-600 font-medium">
                      ترويجي: {formatCurrency(currentPeriodPromo.promotionalAmount)} دينار
                      {currentPeriodPromo.regularAmount !== currentPeriodPromo.promotionalAmount && (
                        <span className="text-gray-500 mr-1">
                          (العادي: {formatCurrency(currentPeriodPromo.regularAmount)} دينار)
                        </span>
                      )}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Advance Payment Toggle - Only show for rent collection, not insurance */}
          {!isInsuranceCollection && (
            <>
              <div className="flex items-center gap-3 p-4 bg-blue-50 rounded-lg border border-blue-200">
                <input
                  type="checkbox"
                  id="advance-payment"
                  checked={isAdvancePayment}
                  onChange={(e) => setIsAdvancePayment(e.target.checked)}
                  className="w-5 h-5 text-primary rounded"
                />
                <label htmlFor="advance-payment" className="font-semibold text-gray-900 cursor-pointer">
                  دفع مسبق (لعدة أشهر)
                </label>
              </div>

              {/* Advance Payment Options */}
              {isAdvancePayment && (
            <div className="bg-blue-50 rounded-lg p-4 space-y-4 border border-blue-200">
              <h4 className="font-semibold text-gray-900">خيارات الدفع المسبق</h4>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    عدد الأشهر المدفوعة مسبقاً *
                  </label>
                  <select
                    value={advancePeriodMonths}
                    onChange={(e) => setAdvancePeriodMonths(parseInt(e.target.value))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((m) => (
                      <option key={m} value={m}>
                        {m} {m === 1 ? 'شهر' : 'أشهر'}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    شهر البداية *
                  </label>
                  <select
                    value={startMonth}
                    onChange={(e) => setStartMonth(parseInt(e.target.value))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    سنة البداية *
                  </label>
                  <Input
                    type="number"
                    value={startYear}
                    onChange={(e) => setStartYear(parseInt(e.target.value))}
                    min={2000}
                    max={2100}
                    className="w-full"
                  />
                </div>
              </div>

              <div className="bg-white rounded-lg p-3 border border-blue-300">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">المبلغ الإجمالي:</span>
                  <span className="text-xl font-bold text-primary">
                    {formatCurrency(amountNum)} دينار
                  </span>
                </div>
                <div className="mt-2 space-y-1">
                  {(() => {
                    const promoDetails: Array<{ month: number; year: number; isPromotional: boolean; amount: number }> = [];
                    for (let i = 0; i < advancePeriodMonths; i++) {
                      let calcMonth = startMonth + i;
                      let calcYear = startYear;
                      while (calcMonth > 12) {
                        calcMonth -= 12;
                        calcYear += 1;
                      }
                      const periodPromo = calculateRentAmountForPeriod(lease, calcMonth, calcYear);
                      promoDetails.push({
                        month: calcMonth,
                        year: calcYear,
                        isPromotional: periodPromo.isPromotional,
                        amount: periodPromo.amount,
                      });
                    }
                    const promotionalCount = promoDetails.filter(p => p.isPromotional).length;
                    return (
                      <>
                        <p className="text-xs text-gray-500">
                          ({advancePeriodMonths} {advancePeriodMonths === 1 ? 'شهر' : 'أشهر'})
                        </p>
                        {promotionalCount > 0 && (
                          <div className="flex items-center gap-1 text-xs">
                            <Tag className="w-3 h-3 text-purple-600" />
                            <span className="text-purple-600 font-medium">
                              {promotionalCount} {promotionalCount === 1 ? 'شهر ترويجي' : 'أشهر ترويجية'} من {advancePeriodMonths}
                            </span>
                          </div>
                        )}
                      </>
                    );
                  })()}
                </div>
              </div>
            </div>
              )}
            </>
          )}

          {/* Amount Input (if not advance payment or insurance collection) */}
          {(!isAdvancePayment || isInsuranceCollection) && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                المبلغ المحصل *
              </label>
              <Input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="أدخل المبلغ"
                className="text-lg font-semibold"
                min="0"
                step="0.01"
              />
              <div className="text-xs text-gray-500 mt-1 space-y-1">
                <p>المبلغ الأساسي: {formatCurrency(baseAmount)} دينار</p>
                {currentPeriodPromo?.isPromotional && (
                  <div className="flex items-center gap-1 text-purple-600">
                    <Tag className="w-3 h-3" />
                    <span className="font-medium">
                      مبلغ ترويجي (المبلغ العادي: {formatCurrency(currentPeriodPromo.regularAmount)} دينار)
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}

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

