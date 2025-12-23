'use client';

import { useState, useMemo, useEffect } from 'react';
import { UnitWithRenter, Lease } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { X, Tag } from 'lucide-react';
import CollectionConfirmationDialog from './CollectionConfirmationDialog';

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

interface CollectionModalProps {
  unit: UnitWithRenter;
  month: number;
  year: number;
  onClose: () => void;
  onSuccess: () => void;
}

export default function CollectionModal({
  unit,
  month,
  year,
  onClose,
  onSuccess,
}: CollectionModalProps) {
  // Calculate promotion info for current period
  const currentPeriodPromo = useMemo(() => {
    return calculateRentAmountForPeriod(unit.lease, month, year);
  }, [unit.lease, month, year]);

  // Calculate rent amount (without services_fee)
  const rentAmount = useMemo(() => {
    if (!unit.lease) return 0;
    
    // If payment is partial, calculate rent portion of remaining balance
    if (unit.payment_status === 'partial' && unit.payment_details && unit.payment_details.balance > 0) {
      // For partial payments, we need to calculate the rent portion
      // This is a simplified approach - in reality, we'd need to track rent vs services_fee in partial payments
      const servicesFee = parseFloat(String(unit.lease.services_fee || 0)) || 0;
      const rentAmt = currentPeriodPromo?.amount || parseFloat(String(unit.lease.rent_amount || 0)) || 0;
      const totalDue = rentAmt + servicesFee;
      const rentPortion = totalDue > 0 ? (unit.payment_details.balance * rentAmt) / totalDue : 0;
      return rentPortion;
    }
    
    // Otherwise use promotional amount or regular rent amount
    if (currentPeriodPromo) {
      return currentPeriodPromo.amount;
    }
    return parseFloat(String(unit.lease.rent_amount || 0)) || 0;
  }, [unit.lease, unit.payment_status, unit.payment_details, currentPeriodPromo]);

  // Calculate services_fee
  const servicesFee = useMemo(() => {
    if (!unit.lease) return 0;
    return parseFloat(String(unit.lease.services_fee || 0)) || 0;
  }, [unit.lease]);

  // Calculate base amount (rent + services_fee, considering promotions and partial payments)
  const baseAmount = useMemo(() => {
    if (!unit.lease) return 0;
    
    // If payment is partial, use remaining balance instead of full amount
    if (unit.payment_status === 'partial' && unit.payment_details && unit.payment_details.balance > 0) {
      return unit.payment_details.balance;
    }
    
    // Otherwise calculate total: rent + services_fee
    return rentAmount + servicesFee;
  }, [rentAmount, servicesFee, unit.lease, unit.payment_status, unit.payment_details]);

  // Format number with commas for display
  const formatNumberWithCommas = (num: number): string => {
    return num.toLocaleString('en-US', { 
      minimumFractionDigits: 0,
      maximumFractionDigits: 0 
    });
  };

  // Parse formatted string to number (remove commas)
  const parseFormattedNumber = (str: string): number => {
    return parseFloat(str.replace(/,/g, '')) || 0;
  };

  const [amount, setAmount] = useState<string>(
    formatNumberWithCommas(baseAmount)
  );
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'bank_transfer' | 'check'>('cash');
  const [notes, setNotes] = useState('');
  const [showConfirmation, setShowConfirmation] = useState(false);

  const amountNum = parseFormattedNumber(amount);

  // Update amount when baseAmount changes
  useEffect(() => {
    setAmount(formatNumberWithCommas(baseAmount));
  }, [baseAmount]);

  // Handle amount input change with comma formatting
  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    // Remove all non-digit characters except decimal point
    const numericValue = value.replace(/[^\d.]/g, '');
    // Parse and format with commas
    const num = parseFloat(numericValue) || 0;
    setAmount(formatNumberWithCommas(num));
  };

  const handleSubmit = () => {
    if (amountNum <= 0) {
      alert('يرجى إدخال مبلغ صحيح');
      return;
    }
    setShowConfirmation(true);
  };

  const formatCurrency = (amount: number | undefined): string => {
    if (amount === undefined || amount === null) return '0';
    return amount.toLocaleString('en-US', { 
      minimumFractionDigits: 0,
      maximumFractionDigits: 0 
    });
  };

  if (showConfirmation) {
    return (
      <CollectionConfirmationDialog
        unit={unit}
        amount={amountNum}
        paymentMethod={paymentMethod}
        notes={notes}
        month={month}
        year={year}
        onClose={() => {
          setShowConfirmation(false);
          onClose();
        }}
        onConfirm={onSuccess}
      />
    );
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 ios-safe-area p-4">
      <Card className="w-full max-w-2xl bg-white md:rounded-lg ios-modal-enter max-h-[90vh] flex flex-col">
        <CardHeader className="sticky top-0 bg-white z-10 border-b md:border-b-0 pb-3 md:pb-6">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg md:text-xl">تسجيل تحصيل إيجار</CardTitle>
              <CardDescription className="text-sm md:text-base">إدخال بيانات التحصيل</CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={onClose}
              className="border-gray-300 touch-target min-w-[44px] min-h-[44px]"
            >
              <X className="w-5 h-5" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4 md:space-y-6 pb-4 md:pb-6 mobile-scroll flex-1 overflow-y-auto">
          {/* Unit and Renter Info */}
          <div className="bg-gray-50 rounded-lg p-4 md:p-4 space-y-3 md:space-y-2">
            <h3 className="font-semibold text-gray-900 text-base md:text-lg">معلومات الوحدة والمستأجر</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4 text-sm">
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
              <div>
                <span className="text-gray-600">المستأجر:</span>
                <span className="mr-2 font-medium">{unit.renter?.name || 'لا يوجد'}</span>
              </div>
              <div>
                <span className="text-gray-600">الهاتف:</span>
                <span className="mr-2 font-medium">{unit.renter?.phone || '-'}</span>
              </div>
              <div className="md:col-span-2">
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">مبلغ الإيجار:</span>
                    <span className="mr-2 font-medium text-primary">
                      {formatCurrency(rentAmount)} دينار
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">رسوم الخدمات:</span>
                    <span className="mr-2 font-medium">
                      {servicesFee > 0 ? formatCurrency(servicesFee) : 'بلا'} دينار
                    </span>
                  </div>
                  <div className="flex items-center justify-between pt-1 border-t border-gray-200">
                    <span className="text-gray-700 font-semibold">الإجمالي:</span>
                    <span className="mr-2 font-bold text-primary text-lg">
                      {formatCurrency(baseAmount)} دينار
                    </span>
                  </div>
                  {currentPeriodPromo?.isPromotional && (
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
              <div>
                <span className="text-gray-600">الفترة:</span>
                <span className="mr-2 font-medium">{month}/{year}</span>
              </div>
            </div>
          </div>

          {/* Amount Input */}
          <div>
            <label className="block text-sm md:text-base font-medium text-gray-700 mb-2">
              المبلغ المحصل *
            </label>
            <Input
              type="text"
              value={amount}
              onChange={handleAmountChange}
              placeholder="أدخل المبلغ"
              className="mobile-input text-lg font-semibold"
              inputMode="numeric"
            />
            <div className="text-xs text-gray-500 mt-1 space-y-1">
              {unit.payment_status === 'partial' && unit.payment_details ? (
                <>
                  <p className="text-yellow-600 font-medium">
                    المبلغ المتبقي: {formatCurrency(unit.payment_details.balance)} دينار
                  </p>
                  <p className="text-gray-500">
                    المبلغ الإجمالي: {formatCurrency(unit.payment_details.total_amount)} دينار
                    {' | '}
                    المدفوع: {formatCurrency(unit.payment_details.paid_amount)} دينار
                  </p>
                </>
              ) : (
                <>
                  <p>الإيجار: {formatCurrency(rentAmount)} دينار</p>
                  <p>رسوم الخدمات: {servicesFee > 0 ? formatCurrency(servicesFee) : 'بلا'} دينار</p>
                  <p className="font-semibold text-primary">الإجمالي: {formatCurrency(baseAmount)} دينار</p>
                  {currentPeriodPromo?.isPromotional && (
                    <div className="flex items-center gap-1 text-purple-600">
                      <Tag className="w-3 h-3" />
                      <span className="font-medium">
                        مبلغ ترويجي (المبلغ العادي: {formatCurrency(currentPeriodPromo.regularAmount)} دينار)
                      </span>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Payment Method */}
          <div>
            <label className="block text-sm md:text-base font-medium text-gray-700 mb-2">
              طريقة الدفع *
            </label>
            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value as any)}
              className="w-full mobile-input px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary touch-action-manipulation"
            >
              <option value="cash">نقدي</option>
              <option value="bank_transfer">تحويل بنكي</option>
              <option value="check">شيك</option>
            </select>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm md:text-base font-medium text-gray-700 mb-2">
              ملاحظات (اختياري)
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="أضف أي ملاحظات..."
              className="w-full mobile-input px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary min-h-[100px] touch-action-manipulation"
            />
          </div>

          {/* Actions */}
          <div className="flex flex-col md:flex-row gap-3 justify-end pt-4 border-t sticky bottom-0 bg-white pb-2 md:pb-0">
            <Button
              variant="outline"
              onClick={onClose}
              className="w-full md:w-auto mobile-button order-2 md:order-1 touch-target"
            >
              إلغاء
            </Button>
            <Button
              onClick={handleSubmit}
              className="w-full md:w-auto mobile-button bg-primary hover:bg-primary/90 text-white order-1 md:order-2 touch-target"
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

