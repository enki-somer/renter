'use client';

import { createPortal } from 'react-dom';
import { useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import ReceiptWatermark from '@/components/receipt/ReceiptWatermark';
import { X, Printer } from 'lucide-react';
import { formatCurrency } from '@/utils/formatters';

interface Receipt {
  id: string;
  receipt_number: string;
  amount: number;
  issued_date: string;
  building_name_ar?: string;
  unit_number?: string;
  renter_name?: string;
  collector_name?: string;
  payment_type?: string;
  payment_type_ar?: string;
  receipt_data?: {
    period_month?: number;
    period_year?: number;
    payment_type?: string;
    payment_type_ar?: string;
    prorata_days?: number;
    notes?: string;
    rent_amount?: number;
    services_fee?: number;
    total_amount?: number;
  };
}

interface OwnerCollectionReceiptPrintProps {
  receipt: Receipt;
  onClose: () => void;
}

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

const getMonthName = (month: number): string => {
  const months = [
    'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
    'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
  ];
  return months[month - 1] || '';
};

export default function OwnerCollectionReceiptPrint({
  receipt,
  onClose,
}: OwnerCollectionReceiptPrintProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const receiptData = receipt.receipt_data || {};
  const rentAmount = parseFloat(String(receiptData.rent_amount || 0)) || 0;
  const servicesFee = parseFloat(String(receiptData.services_fee ?? 0)) || 0;
  const totalAmount = rentAmount + servicesFee;
  const paidAmount = parseFloat(String(receipt.amount)) || 0;
  const remainingBalance = Math.max(0, totalAmount - paidAmount);
  const isPartialPayment =
    receiptData.payment_type !== 'prorata' &&
    receiptData.payment_type !== 'insurance' &&
    paidAmount < totalAmount &&
    totalAmount > 0;

  const panel = (
    <>
      <ReceiptWatermark />
      <div className="no-print relative z-20 flex shrink-0 items-center justify-between border-b border-slate-200 bg-white p-3 md:p-4">
        <h2 className="text-lg font-semibold text-slate-900 md:text-xl">إيصال التحصيل</h2>
        <div className="flex gap-2">
          <Button
            type="button"
            onClick={() => window.print()}
            variant="outline"
            size="sm"
            className="mobile-button touch-target min-h-[44px]"
          >
            <Printer className="mr-2 h-4 w-4 shrink-0" />
            طباعة
          </Button>
          <Button
            type="button"
            onClick={onClose}
            variant="outline"
            size="sm"
            className="touch-target min-h-[44px] min-w-[44px]"
            aria-label="إغلاق"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>
      </div>

      <CardContent className="relative z-10 flex-1 min-h-0 overflow-y-auto overscroll-contain p-3 receipt-content mobile-scroll md:p-4">
          {/* Receipt Header */}
          <div className="text-center mb-2 border-b-2 border-black pb-3 receipt-header">
            <h1 className="text-lg md:text-xl lg:text-2xl font-bold text-black mb-1">إيصال استلام</h1>
            <p className="text-xs md:text-sm text-black mb-2">Collection Receipt</p>
            <div className="text-xs md:text-sm text-black space-y-1">
              <p>رقم الإيصال: {receipt.receipt_number}</p>
              <p>التاريخ: {formatDate(receipt.issued_date)}</p>
            </div>
          </div>

          {/* Collector Info */}
          {receipt.collector_name && (
            <div className="mb-2 receipt-section">
              <div className="border-b border-black pb-2 mb-2">
                <p className="text-xs font-bold text-black">المحصل: {receipt.collector_name}</p>
              </div>
            </div>
          )}

          {/* Renter Name */}
          {receipt.renter_name && (
            <div className="mb-2 receipt-section">
              <div className="border-b-2 border-black pb-2 mb-2">
                <p className="text-xs md:text-sm font-bold text-black mb-2">المستأجر</p>
                <p className="text-base md:text-lg font-bold text-black text-center py-3 md:py-2 bg-gray-100 rounded">
                  {receipt.renter_name}
                </p>
              </div>
            </div>
          )}

          {/* Unit Info */}
          {(receipt.building_name_ar || receipt.unit_number) && (
            <div className="mb-2 receipt-section">
              <div className="border-b border-black pb-2 mb-2">
                <p className="text-xs font-bold text-black">معلومات الوحدة</p>
              </div>
              <div className="text-xs text-black space-y-1">
                {receipt.building_name_ar && (
                  <div className="flex justify-between">
                    <span>المبنى:</span>
                    <span className="font-medium">{receipt.building_name_ar}</span>
                  </div>
                )}
                {receipt.unit_number && (
                  <div className="flex justify-between">
                    <span>الوحدة:</span>
                    <span className="font-medium">{receipt.unit_number}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Payment Details */}
          <div className="mb-2 receipt-section">
            <div className="border-b-2 border-black pb-2 mb-2">
              <p className="text-xs font-bold text-black">
                {receipt.receipt_data?.payment_type === 'insurance' ? 'تفاصيل دفع التأمين' : receipt.receipt_data?.payment_type === 'prorata' ? 'تفاصيل الدخول المبكر' : 'تفاصيل الدفع'}
              </p>
            </div>
            <div className="text-xs text-black space-y-1">
              {/* Pro-rata payment details */}
              {receipt.receipt_data?.payment_type === 'prorata' && receipt.receipt_data?.prorata_days && (
                <div className="mb-2 p-2 bg-purple-50 border border-purple-200 rounded">
                  <div className="flex justify-between mb-1">
                    <span className="font-bold text-purple-700">نوع الدفع:</span>
                    <span className="font-medium text-purple-700">دخول مبكر</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-xs text-purple-600">عدد الأيام:</span>
                    <span className="text-xs font-medium text-purple-700">{receipt.receipt_data.prorata_days} يوم</span>
                  </div>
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
              {/* Period information - only show for rent payments (not pro-rata, not insurance) */}
              {receipt.receipt_data?.payment_type !== 'prorata' && receipt.receipt_data?.payment_type !== 'insurance' && receipt.receipt_data?.period_month && receipt.receipt_data?.period_year && (
                <div className="flex justify-between">
                  <span className="font-bold">الفترة:</span>
                  <span className="font-medium">
                    {getMonthName(receipt.receipt_data.period_month)} {receipt.receipt_data.period_year}
                  </span>
                </div>
              )}
              {/* Insurance amount - only show for insurance payments */}
              {receipt.receipt_data?.payment_type === 'insurance' && (
                <div className="flex justify-between">
                  <span className="font-bold">مبلغ التأمين:</span>
                  <span className="font-medium">{formatCurrency(paidAmount)} د.ع</span>
                </div>
              )}
              {/* Rent amount and services_fee breakdown - only show for rent payments (not pro-rata, not insurance) */}
              {receipt.receipt_data?.payment_type !== 'prorata' && receipt.receipt_data?.payment_type !== 'insurance' && (
                <>
                  {receipt.receipt_data?.rent_amount !== undefined && (
                    <div className="flex justify-between">
                      <span>مبلغ الإيجار:</span>
                      <span className="font-medium">
                        {formatCurrency(receipt.receipt_data.rent_amount)} د.ع
                      </span>
                    </div>
                  )}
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
              <div className="border-t border-black pt-2 space-y-1">
                <div className="flex justify-between">
                  <span className="font-bold">
                    {receipt.receipt_data?.payment_type === 'insurance' ? 'المبلغ المحصل (تأمين):' : receipt.receipt_data?.payment_type === 'prorata' ? 'المبلغ المحصل (دخول مبكر):' : 'المبلغ المحصل:'}
                  </span>
                  <span className="text-base font-bold text-black">{formatCurrency(paidAmount)} د.ع</span>
                </div>
                <div className="text-xs text-black mt-1">
                  <span className="font-medium">
                    فقط {numberToArabicWords(Math.floor(paidAmount))} دينار عراقي لا غير
                    {receipt.receipt_data?.payment_type === 'insurance' && ' (تأمين)'}
                    {receipt.receipt_data?.payment_type === 'prorata' && ' (دخول مبكر)'}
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
              {receipt.payment_type_ar && receipt.receipt_data?.payment_type !== 'prorata' && (
                <div className="flex justify-between">
                  <span>طريقة الدفع:</span>
                  <span className="font-medium">{receipt.payment_type_ar}</span>
                </div>
              )}
              {receipt.receipt_data?.notes && (
                <div className="mt-2 pt-2 border-t border-black">
                  <p className="font-bold mb-1">ملاحظات:</p>
                  <p className="text-xs">{receipt.receipt_data.notes}</p>
                </div>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="mt-4 pt-3 border-t-2 border-black text-center receipt-footer">
            <p className="text-xs text-black mb-1">
            الملكية للخدمات القانونية- قسم ادارة العقود
            </p>
            <p className="text-xs text-black">
              {receipt.receipt_number} | {formatDate(receipt.issued_date)}
            </p>
          </div>
      </CardContent>
    </>
  );

  const overlay = (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      style={{
        paddingTop: 'max(1rem, env(safe-area-inset-top, 0px))',
        paddingBottom: 'max(1rem, env(safe-area-inset-bottom, 0px))',
      }}
    >
      <div
        role="presentation"
        className="absolute inset-0 min-h-[100dvh] bg-slate-900/60 backdrop-blur-sm"
        onClick={onClose}
      />
      <Card
        className="ios-modal-enter relative z-10 flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden bg-white receipt-print thermal-receipt md:rounded-lg"
        onClick={(e) => e.stopPropagation()}
      >
        {panel}
      </Card>
    </div>
  );

  if (!mounted || typeof document === 'undefined') {
    return null;
  }

  return createPortal(overlay, document.body);
}


