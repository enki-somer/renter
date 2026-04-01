'use client';

import { UnitWithRenter, PaymentReceipt } from '@/types';
import { Card, CardContent } from '@/components/ui/card';
import ReceiptWatermark from '@/components/receipt/ReceiptWatermark';
import { Button } from '@/components/ui/button';
import { X, Printer } from 'lucide-react';

interface ReceiptPrintProps {
  receipt: PaymentReceipt;
  unit: UnitWithRenter;
  amount: number;
  paymentMethod: string;
  onClose: () => void;
}

// Calculate remaining balance for partial payments (including service fee)
const calculateRemainingBalance = (unit: UnitWithRenter, amount: number, receiptData?: any): number => {
  // Use rent_amount from receipt_data if available (for promotional payments), otherwise use lease rent_amount
  // Parse as number to handle string values from JSON
  const rentAmount = parseFloat(String(receiptData?.rent_amount || unit.lease?.rent_amount || 0)) || 0;
  // Always get service fee from receipt_data first, then fallback to lease, ensure it's a number
  const servicesFee = parseFloat(String(receiptData?.services_fee ?? unit.lease?.services_fee ?? 0)) || 0;
  const totalAmount = rentAmount + servicesFee;
  return Math.max(0, totalAmount - amount);
};

export default function ReceiptPrint({
  receipt,
  unit,
  amount,
  paymentMethod,
  onClose,
}: ReceiptPrintProps) {
  // Removed auto-print - user must click print button manually

  const formatCurrency = (amount: number | string | undefined): string => {
    if (amount === undefined || amount === null) return '0';
    const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
    if (isNaN(numAmount)) return '0';
    return numAmount.toLocaleString('en-US', { 
      minimumFractionDigits: 0,
      maximumFractionDigits: 0 
    });
  };

  // Convert number to Arabic words
  const numberToArabicWords = (num: number): string => {
    if (num === 0) return 'صفر';
    if (num < 0) return 'سالب ' + numberToArabicWords(-num);
    
    const ones = ['', 'واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة'];
    const tens = ['', '', 'عشرون', 'ثلاثون', 'أربعون', 'خمسون', 'ستون', 'سبعون', 'ثمانون', 'تسعون'];
    
    if (num < 10) return ones[num];
    if (num < 20) {
      if (num === 10) return 'عشرة';
      if (num === 11) return 'أحد عشر';
      if (num === 12) return 'اثنا عشر';
      if (num === 13) return 'ثلاثة عشر';
      if (num === 14) return 'أربعة عشر';
      if (num === 15) return 'خمسة عشر';
      if (num === 16) return 'ستة عشر';
      if (num === 17) return 'سبعة عشر';
      if (num === 18) return 'ثمانية عشر';
      if (num === 19) return 'تسعة عشر';
    }
    if (num < 100) {
      const onesDigit = num % 10;
      const tensDigit = Math.floor(num / 10);
      if (onesDigit === 0) return tens[tensDigit];
      return ones[onesDigit] + ' و' + tens[tensDigit];
    }
    if (num < 1000) {
      const remainder = num % 100;
      const hundredsDigit = Math.floor(num / 100);
      let hundredsText = '';
      if (hundredsDigit === 1) hundredsText = 'مائة';
      else if (hundredsDigit === 2) hundredsText = 'مائتان';
      else hundredsText = ones[hundredsDigit] + 'مائة';
      
      if (remainder === 0) return hundredsText;
      return hundredsText + ' و' + numberToArabicWords(remainder);
    }
    if (num < 1000000) {
      const remainder = num % 1000;
      const thousandsDigit = Math.floor(num / 1000);
      let thousandsText = '';
      if (thousandsDigit === 1) thousandsText = 'ألف';
      else if (thousandsDigit === 2) thousandsText = 'ألفان';
      else if (thousandsDigit < 11) thousandsText = numberToArabicWords(thousandsDigit) + ' آلاف';
      else thousandsText = numberToArabicWords(thousandsDigit) + ' ألف';
      
      if (remainder === 0) return thousandsText;
      if (remainder < 100) return thousandsText + ' و' + numberToArabicWords(remainder);
      return thousandsText + ' و' + numberToArabicWords(remainder);
    }
    if (num < 1000000000) {
      const remainder = num % 1000000;
      const millionsDigit = Math.floor(num / 1000000);
      let millionsText = '';
      if (millionsDigit === 1) millionsText = 'مليون';
      else if (millionsDigit === 2) millionsText = 'مليونان';
      else if (millionsDigit < 11) millionsText = numberToArabicWords(millionsDigit) + ' ملايين';
      else millionsText = numberToArabicWords(millionsDigit) + ' مليون';
      
      if (remainder === 0) return millionsText;
      return millionsText + ' و' + numberToArabicWords(remainder);
    }
    
    // For very large numbers, use a simpler approach
    return num.toLocaleString('ar-IQ') + ' دينار';
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('ar-IQ', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatIsoDateOnly = (value: string | undefined | null) => {
    if (!value) return '—';
    const d = String(value).split('T')[0];
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return formatDate(value);
    const [y, mo, day] = d.split('-').map(Number);
    return new Date(y, mo - 1, day).toLocaleDateString('ar-IQ', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const getMonthName = (month: number): string => {
    const months = [
      'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
      'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
    ];
    return months[month - 1] || '';
  };

  // Check if this is an insurance payment
  const isInsurancePayment = receipt.receipt_data?.payment_type === 'insurance';
  // Check if this is a pro-rata payment
  const isProrataPayment = receipt.receipt_data?.payment_type === 'prorata';
  const isProrataWaived =
    isProrataPayment &&
    (receipt.receipt_data?.prorata_waived === true ||
      (amount === 0 && receipt.receipt_data?.prorata_would_have_been_amount != null));
  const prorataWouldHave = receipt.receipt_data?.prorata_would_have_been_amount != null
    ? parseFloat(String(receipt.receipt_data.prorata_would_have_been_amount))
    : null;
  
  // Use rent_amount from receipt_data if available (for promotional payments), otherwise use lease rent_amount
  // Parse as number to handle string values from JSON
  const rentAmount = parseFloat(String(receipt.receipt_data?.rent_amount || unit.lease?.rent_amount || 0)) || 0;
  // Always get service fee from receipt_data first, then fallback to lease, ensure it's a number
  const servicesFee = parseFloat(String(receipt.receipt_data?.services_fee ?? unit.lease?.services_fee ?? 0)) || 0;
  const totalAmount = rentAmount + servicesFee;
  const remainingBalance = calculateRemainingBalance(unit, amount, receipt.receipt_data);
  // Pro-rata payments are always fully paid, so don't show as partial
  // Check against total amount (rent + service fee) for rent payments
  const isPartialPayment = !isInsurancePayment && !isProrataPayment && amount < totalAmount;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 ios-safe-area p-4">
      <Card className="relative w-full max-w-2xl bg-white receipt-print thermal-receipt md:rounded-lg ios-modal-enter max-h-[90vh] flex flex-col">
        <ReceiptWatermark />
        {/* Print Header - Hidden in print */}
        <div className="no-print p-3 md:p-4 border-b flex items-center justify-between sticky top-0 bg-white z-10">
          <h2 className="text-lg md:text-xl font-semibold">
            {isInsurancePayment ? 'إيصال استلام تأمين' : isProrataWaived ? 'إيصال توثيقي — إعفاء دخول مبكر' : 'إيصال التحصيل'}
          </h2>
          <div className="flex gap-2">
            <Button
              onClick={() => window.print()}
              variant="outline"
              size="sm"
              className="mobile-button touch-target min-h-[44px]"
            >
              <Printer className="w-4 h-4 mr-2" />
              <span className="hidden md:inline">طباعة</span>
            </Button>
            <Button
              onClick={onClose}
              variant="outline"
              size="sm"
              className="touch-target min-w-[44px] min-h-[44px]"
            >
              <X className="w-5 h-5" />
            </Button>
          </div>
        </div>

        <CardContent className="relative z-10 p-3 md:p-4 receipt-content mobile-scroll flex-1 overflow-y-auto">
          {/* Receipt Header - Compact for thermal */}
          <div className="text-center mb-2 border-b-2 border-black pb-3 receipt-header">
            <h1 className="text-lg md:text-xl lg:text-2xl font-bold text-black mb-1">
              {isInsurancePayment ? 'إيصال استلام تأمين' : isProrataWaived ? 'إيصال توثيقي — إعفاء دخول مبكر' : 'إيصال استلام'}
            </h1>
            <p className="text-xs md:text-sm text-black mb-2">
              {isInsurancePayment ? 'Insurance Receipt' : isProrataWaived ? 'Documentation — early move-in waived' : 'Receipt'}
            </p>
            <div className="text-xs md:text-sm text-black space-y-1">
              <p>رقم الإيصال: {receipt.receipt_number}</p>
              <p>التاريخ: {formatDate(receipt.issued_date)}</p>
            </div>
          </div>

          {/* Collector Info - Compact */}
          <div className="mb-2 receipt-section">
            <div className="border-b border-black pb-2 mb-2">
              <p className="text-xs font-bold text-black">المحصل: {receipt.collector_name}</p>
            </div>
          </div>

          {/* Renter Name - Prominent Display (Critical) */}
          <div className="mb-2 receipt-section">
            <div className="border-b-2 border-black pb-2 mb-2">
              <p className="text-xs md:text-sm font-bold text-black mb-2">المستأجر</p>
              <p className="text-base md:text-lg font-bold text-black text-center py-3 md:py-2 bg-transparent rounded">
                {unit.renter?.name || 'لا يوجد'}
              </p>
            </div>
          </div>

          {/* Unit Info - Compact */}
          <div className="mb-2 receipt-section">
            <div className="border-b border-black pb-2 mb-2">
              <p className="text-xs font-bold text-black">معلومات الوحدة</p>
            </div>
            <div className="text-xs text-black space-y-1">
              <div className="flex justify-between">
                <span>المبنى:</span>
                <span className="font-medium">{unit.building_name_ar || 'غير محدد'}</span>
              </div>
              <div className="flex justify-between">
                <span>الوحدة:</span>
                <span className="font-medium">
                  {unit.unit_number}
                  {unit.floor_number !== undefined && ` (ط${unit.floor_number})`}
                </span>
              </div>
              {unit.renter?.phone && (
                <div className="flex justify-between">
                  <span>الهاتف:</span>
                  <span className="font-medium">{unit.renter.phone}</span>
                </div>
              )}
            </div>
          </div>

          {/* Payment Details - Compact */}
          <div className="mb-2 receipt-section">
            <div className="border-b-2 border-black pb-2 mb-2">
              <p className="text-xs font-bold text-black">
                {isInsurancePayment ? 'تفاصيل دفع التأمين' : 'تفاصيل الدفع'}
              </p>
            </div>
            <div className="text-xs text-black space-y-1">
              {/* Pro-rata payment details */}
              {isProrataPayment && receipt.receipt_data?.prorata_days && (
                <div className="mb-2 p-2 bg-transparent  space-y-1">
                  <div className="flex justify-between mb-1">
                    <span className="font-bold text-purple-700">نوع الدفع:</span>
                    <span className="font-medium text-purple-700">
                      {isProrataWaived ? 'دخول مبكر — معفى' : 'دخول مبكر'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-xs text-purple-600">عدد الأيام:</span>
                    <span className="text-xs font-medium text-purple-700">{receipt.receipt_data.prorata_days} يوم</span>
                  </div>
                  {(receipt.receipt_data?.actual_move_in_date || unit.lease?.actual_move_in_date) && (
                    <div className="flex justify-between">
                      <span className="text-xs text-purple-600">تاريخ الدخول الفعلي:</span>
                      <span className="text-xs font-medium text-purple-700" dir="ltr">
                        {formatIsoDateOnly(
                          receipt.receipt_data?.actual_move_in_date ?? unit.lease?.actual_move_in_date
                        )}
                      </span>
                    </div>
                  )}
                  {(receipt.receipt_data?.lease_start_date || unit.lease?.lease_start_date) && (
                    <div className="flex justify-between">
                      <span className="text-xs text-purple-600">تاريخ بداية العقد (الرسمي):</span>
                      <span className="text-xs font-medium text-purple-700" dir="ltr">
                        {formatIsoDateOnly(
                          receipt.receipt_data?.lease_start_date ?? unit.lease?.lease_start_date
                        )}
                      </span>
                    </div>
                  )}
                  {isProrataWaived && prorataWouldHave != null && !isNaN(prorataWouldHave) && (
                    <div className="flex justify-between">
                      <span className="text-xs text-purple-600">المبلغ المرجعي (محسوب):</span>
                      <span className="text-xs font-medium text-purple-700">{formatCurrency(prorataWouldHave)} د.ع</span>
                    </div>
                  )}
                  {isProrataWaived && (
                    <p className="text-xs text-purple-800 font-medium pt-1 border-t border-purple-200">
                      لم يُستوفَ أي مبلغ عن هذه الأيام (إعفاء إداري).
                    </p>
                  )}
                  {receipt.receipt_data?.period_month && receipt.receipt_data?.period_year && (
                    <div className="flex justify-between mt-1">
                      <span className="text-xs text-purple-600">الفترة:</span>
                      <span className="text-xs font-medium text-purple-700">
                        {getMonthName(receipt.receipt_data.period_month)} {receipt.receipt_data.period_year}
                      </span>
                    </div>
                  )}
                </div>
              )}
              {/* Period information - only show for rent payments (not pro-rata) */}
              {!isInsurancePayment && !isProrataPayment && receipt.receipt_data?.period_month && receipt.receipt_data?.period_year && (
                <div className="flex justify-between">
                  <span className="font-bold">الفترة:</span>
                  <span className="font-medium">
                    {getMonthName(receipt.receipt_data.period_month)} {receipt.receipt_data.period_year}
                  </span>
                </div>
              )}
              {/* Rent amount and services_fee breakdown - only show for rent payments (not pro-rata) */}
              {!isInsurancePayment && !isProrataPayment && unit.lease && (
                <>
                  <div className="flex justify-between">
                    <span>مبلغ الإيجار:</span>
                    <span className="font-medium">
                      {formatCurrency(receipt.receipt_data?.rent_amount ?? rentAmount)} د.ع
                    </span>
                  </div>
                  {/* Always show service fee line, even if 0, to make it clear what's included */}
                  <div className="flex justify-between">
                    <span>رسوم الخدمات:</span>
                    <span className="font-medium">
                      {formatCurrency(servicesFee)} د.ع
                    </span>
                  </div>
                  {/* Show total amount due (rent + service fee) */}
                  <div className="flex justify-between border-t border-gray-300 pt-1 mt-1">
                    <span className="font-bold">المبلغ الإجمالي المستحق:</span>
                    <span className="font-bold text-primary">
                      {formatCurrency(totalAmount)} د.ع
                    </span>
                  </div>
                </>
              )}
              {/* Insurance amount - only show for insurance payments */}
              {isInsurancePayment && (
                <div className="flex justify-between">
                  <span className="font-bold">مبلغ التأمين:</span>
                  <span className="font-medium">{formatCurrency(amount)} د.ع</span>
                </div>
              )}
              <div className="border-t border-black pt-2 space-y-1">
                <div className="flex justify-between">
                  <span className="font-bold">
                    {isInsurancePayment
                      ? 'المبلغ المحصل (تأمين):'
                      : isProrataWaived
                        ? 'المبلغ المحصل (إعفاء):'
                        : isProrataPayment
                          ? 'المبلغ المحصل (دخول مبكر):'
                          : 'المبلغ المحصل:'}
                  </span>
                  <span className="text-base font-bold text-black">{formatCurrency(amount)} د.ع</span>
                </div>
                <div className="text-xs text-black mt-1">
                  <span className="font-medium">
                    {isProrataWaived ? (
                      <>صفر دينار عراقي — إعفاء أجرة الدخول المبكر (لا تحصيل)</>
                    ) : (
                      <>
                        فقط {numberToArabicWords(Math.floor(amount))} دينار عراقي لا غير
                        {isInsurancePayment && ' (تأمين)'}
                        {isProrataPayment && ' (دخول مبكر)'}
                      </>
                    )}
                  </span>
                </div>
              </div>
              {/* Remaining balance - only show for partial rent payments */}
              {isPartialPayment && (
                <div className="flex justify-between text-red-600">
                  <span>المبلغ المتبقي:</span>
                  <span className="font-bold">{formatCurrency(remainingBalance)} د.ع</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>طريقة الدفع:</span>
                <span className="font-medium">{paymentMethod}</span>
              </div>
              {isProrataPayment ? (
                receipt.receipt_data?.notes_ar && (
                  <div className="mt-2 pt-2 border-t border-black">
                    <p className="font-bold mb-1">ملاحظات:</p>
                    <p className="text-xs">{receipt.receipt_data.notes_ar}</p>
                  </div>
                )
              ) : (
                receipt.receipt_data?.notes && (
                  <div className="mt-2 pt-2 border-t border-black">
                    <p className="font-bold mb-1">ملاحظات:</p>
                    <p className="text-xs">{receipt.receipt_data.notes}</p>
                  </div>
                )
              )}
            </div>
          </div>

          {/* Footer - Compact */}
          <div className="mt-4 pt-3 border-t-2 border-black text-center receipt-footer">
            <p className="text-xs text-black mb-1">
              الملكية للخدمات القانونية- قسم ادارة العقود
            </p>
            <p className="text-xs text-black">
              {receipt.receipt_number} | {formatDate(receipt.issued_date)}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

