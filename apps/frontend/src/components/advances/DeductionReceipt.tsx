'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import ReceiptWatermark from '@/components/receipt/ReceiptWatermark';
import { X, Printer } from 'lucide-react';
import { formatCurrency } from '@/utils/formatters';

interface DeductionReceiptProps {
  receipt: any;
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

export default function DeductionReceipt({
  receipt,
  onClose,
}: DeductionReceiptProps) {
  const receiptData = receipt.receipt_data || {};
  const settlement = receiptData.settlement || {};
  const advance = receiptData.advance || {};
  const owner = receipt.owner || receiptData.owner || {};
  const admin = receipt.admin || receiptData.admin || {};
  const building = receipt.building || receiptData.building || {};

  const settlementTypeText = receipt.settlement_type === 'auto' ? 'تلقائي' : 'يدوي';
  const remainingBalance = receipt.remaining_balance || 0;

  return (
    <>
      <style jsx global>{`
        @media print {
          @page {
            size: A4;
            margin: 20mm;
          }
          body * {
            visibility: hidden;
          }
          .receipt-print-a4, .receipt-print-a4 * {
            visibility: visible;
          }
          .receipt-print-a4 {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            background: white;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 ios-safe-area p-4">
        <Card className="relative w-full max-w-4xl bg-white receipt-print-a4 md:rounded-lg ios-modal-enter max-h-[90vh] flex flex-col">
          <ReceiptWatermark />
          {/* Print Header - Hidden in print */}
          <div className="no-print p-3 md:p-4 border-b flex items-center justify-between sticky top-0 bg-white z-10">
            <h2 className="text-lg md:text-xl font-semibold">إيصال خصم سلفة</h2>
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

          <CardContent className="relative z-10 p-6 md:p-8 receipt-content mobile-scroll flex-1 overflow-y-auto">
            {/* Receipt Header */}
            <div className="text-center mb-6 border-b-2 border-black pb-4 receipt-header">
              <h1 className="text-2xl md:text-3xl font-bold text-black mb-2">إيصال خصم سلفة</h1>
              <p className="text-base md:text-lg text-black mb-3">Loan Deduction Receipt</p>
              <div className="text-sm md:text-base text-black space-y-1">
                <p className="font-semibold">رقم الإيصال: {receipt.receipt_number}</p>
                <p>التاريخ: {formatDate(receipt.issued_date)}</p>
              </div>
            </div>

            {/* Owner Information */}
            <div className="mb-4 receipt-section">
              <div className="border-b-2 border-black pb-2 mb-3">
                <p className="text-base md:text-lg font-bold text-black">معلومات المالك</p>
              </div>
              <div className="text-sm md:text-base text-black space-y-2">
                <div className="flex justify-between">
                  <span className="font-semibold">الاسم:</span>
                  <span className="font-medium">{owner.name || 'غير محدد'}</span>
                </div>
              </div>
            </div>

            {/* Building Information */}
            {building.name_ar && (
              <div className="mb-4 receipt-section">
                <div className="border-b-2 border-black pb-2 mb-3">
                  <p className="text-base md:text-lg font-bold text-black">معلومات المبنى</p>
                </div>
                <div className="text-sm md:text-base text-black">
                  <div className="flex justify-between">
                    <span className="font-semibold">اسم المبنى:</span>
                    <span className="font-medium">{building.name_ar}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Deduction Details */}
            <div className="mb-4 receipt-section">
              <div className="border-b-2 border-black pb-2 mb-3">
                <p className="text-base md:text-lg font-bold text-black">تفاصيل الخصم</p>
              </div>
              <div className="text-sm md:text-base text-black space-y-2">
                <div className="flex justify-between">
                  <span className="font-semibold">نوع التسوية:</span>
                  <span className="font-medium">{settlementTypeText}</span>
                </div>
                {settlement.settled_date && (
                  <div className="flex justify-between">
                    <span className="font-semibold">تاريخ التسوية:</span>
                    <span className="font-medium">{formatDate(settlement.settled_date)}</span>
                  </div>
                )}
                <div className="border-t-2 border-black pt-3 mt-3">
                  <div className="flex justify-between mb-2">
                    <span className="text-base md:text-lg font-bold">المبلغ المخصوم:</span>
                    <span className="text-xl md:text-2xl font-bold text-black">{formatCurrency(receipt.amount)} د.ع</span>
                  </div>
                  <div className="text-sm md:text-base text-black mt-2">
                    <span className="font-medium">فقط {numberToArabicWords(Math.floor(receipt.amount))} دينار عراقي لا غير</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Remaining Balance - Highlighted */}
            <div className="mb-4 receipt-section bg-gray-50 p-4 rounded-lg border-2 border-black">
              <div className="border-b-2 border-black pb-2 mb-3">
                <p className="text-base md:text-lg font-bold text-black">المبلغ المتبقي للسداد</p>
              </div>
              <div className="text-center">
                <div className="text-2xl md:text-3xl font-bold text-black mb-2">
                  {formatCurrency(remainingBalance)} د.ع
                </div>
                <div className="text-sm md:text-base text-black">
                  <span className="font-medium">فقط {numberToArabicWords(Math.floor(remainingBalance))} دينار عراقي لا غير</span>
                </div>
              </div>
            </div>

            {/* Original Loan Amount */}
            {advance.original_amount && (
              <div className="mb-4 receipt-section">
                <div className="border-b border-black pb-2 mb-3">
                  <p className="text-sm md:text-base font-bold text-black">مبلغ السلفة الأصلي</p>
                </div>
                <div className="text-sm md:text-base text-black">
                  <div className="flex justify-between">
                    <span className="font-semibold">المبلغ الأصلي:</span>
                    <span className="font-medium">{formatCurrency(advance.original_amount)} د.ع</span>
                  </div>
                </div>
              </div>
            )}

            {/* Admin Information */}
            <div className="mb-4 receipt-section">
              <div className="border-b-2 border-black pb-2 mb-3">
                <p className="text-base md:text-lg font-bold text-black">معلومات المسؤول</p>
              </div>
              <div className="text-sm md:text-base text-black">
                <div className="flex justify-between">
                  <span className="font-semibold">اسم المسؤول:</span>
                  <span className="font-medium">{admin.name || 'غير محدد'}</span>
                </div>
              </div>
            </div>

            {/* Notes */}
            {(settlement.notes_ar || settlement.notes) && (
              <div className="mb-4 receipt-section">
                <div className="border-b-2 border-black pb-2 mb-3">
                  <p className="text-base md:text-lg font-bold text-black">ملاحظات</p>
                </div>
                <div className="text-sm md:text-base text-black">
                  <p>{settlement.notes_ar || settlement.notes}</p>
                </div>
              </div>
            )}

            {/* Footer */}
            <div className="mt-6 pt-4 border-t-2 border-black text-center receipt-footer">
              <p className="text-sm md:text-base text-black mb-2">
                الملكية للخدمات القانونية - قسم إدارة العقود
              </p>
              <p className="text-xs md:text-sm text-black">
                {receipt.receipt_number} | {formatDate(receipt.issued_date)}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}







