'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import ReceiptWatermark from '@/components/receipt/ReceiptWatermark';
import { X, Printer } from 'lucide-react';
import { CollectorSalaryPayment } from '@/types';

interface CollectorSalaryReceiptPrintProps {
  payment: CollectorSalaryPayment;
  collectorName: string;
  buildingNameAr: string;
  onClose: () => void;
}

const MONTH_NAMES_AR = [
  '', 'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
  'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر',
];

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
    let hundredsText = hundredsDigit === 1 ? 'مائة' : hundredsDigit === 2 ? 'مائتان' : ones[hundredsDigit] + 'مائة';
    if (remainder === 0) return hundredsText;
    return hundredsText + ' و' + numberToArabicWords(remainder);
  }
  if (num < 1000000) {
    const remainder = num % 1000;
    const thousandsDigit = Math.floor(num / 1000);
    let thousandsText = thousandsDigit === 1 ? 'ألف' : thousandsDigit === 2 ? 'ألفان' : thousandsDigit < 11 ? numberToArabicWords(thousandsDigit) + ' آلاف' : numberToArabicWords(thousandsDigit) + ' ألف';
    if (remainder === 0) return thousandsText;
    return thousandsText + ' و' + numberToArabicWords(remainder);
  }
  if (num < 1000000000) {
    const remainder = num % 1000000;
    const millionsDigit = Math.floor(num / 1000000);
    let millionsText = millionsDigit === 1 ? 'مليون' : millionsDigit === 2 ? 'مليونان' : millionsDigit < 11 ? numberToArabicWords(millionsDigit) + ' ملايين' : numberToArabicWords(millionsDigit) + ' مليون';
    if (remainder === 0) return millionsText;
    return millionsText + ' و' + numberToArabicWords(remainder);
  }
  return num.toLocaleString('ar-IQ') + ' دينار';
};

const formatCurrency = (amount: number | undefined | null): string => {
  if (amount === undefined || amount === null) return '0';
  return amount.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
};

const formatDate = (dateString?: string) => {
  if (!dateString) return '-';
  const date = new Date(dateString);
  return date.toLocaleDateString('ar-IQ', { year: 'numeric', month: 'long', day: 'numeric' });
};

const generateReceiptNumber = (payment: CollectorSalaryPayment): string => {
  return `COL-SAL-${payment.payment_year}${String(payment.payment_month).padStart(2, '0')}-${payment.id.slice(0, 8)}`;
};

export default function CollectorSalaryReceiptPrint({
  payment,
  collectorName,
  buildingNameAr,
  onClose,
}: CollectorSalaryReceiptPrintProps) {
  const receiptNumber = generateReceiptNumber(payment);
  const amount = Number(payment.amount);

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 ios-safe-area p-4">
      <Card className="relative w-full max-w-2xl bg-white receipt-print thermal-receipt md:rounded-lg ios-modal-enter max-h-[90vh] flex flex-col">
        <ReceiptWatermark />
        <div className="no-print p-3 md:p-4 border-b flex items-center justify-between sticky top-0 bg-white z-10">
          <h2 className="text-lg md:text-xl font-semibold">إيصال صرف راتب محصل</h2>
          <div className="flex gap-2">
            <Button onClick={() => window.print()} variant="outline" size="sm" className="mobile-button touch-target min-h-[44px]">
              <Printer className="w-4 h-4 mr-2" />
              <span className="hidden md:inline">طباعة</span>
            </Button>
            <Button onClick={onClose} variant="outline" size="sm" className="touch-target min-w-[44px] min-h-[44px]">
              <X className="w-5 h-5" />
            </Button>
          </div>
        </div>

        <CardContent className="relative z-10 p-3 md:p-4 receipt-content mobile-scroll flex-1 overflow-y-auto">
          <div className="text-center mb-2 border-b-2 border-black pb-3 receipt-header">
            <h1 className="text-lg md:text-xl lg:text-2xl font-bold text-black mb-1">إيصال صرف راتب محصل</h1>
            <p className="text-xs md:text-sm text-black mb-2">Collector Salary Payment Receipt</p>
            <div className="text-xs md:text-sm text-black space-y-1">
              <p>رقم الإيصال: {receiptNumber}</p>
              <p>التاريخ: {formatDate(payment.paid_at)}</p>
            </div>
          </div>

          <div className="mb-2 receipt-section">
            <div className="border-b-2 border-black pb-2 mb-2">
              <p className="text-xs md:text-sm font-bold text-black mb-2">المحصل</p>
              <p className="text-base md:text-lg font-bold text-black text-center py-3 md:py-2 bg-gray-100 rounded">
                {collectorName}
              </p>
            </div>
          </div>

          <div className="mb-2 receipt-section">
            <div className="border-b border-black pb-2 mb-2">
              <p className="text-xs font-bold text-black">تفاصيل الدفع</p>
            </div>
            <div className="text-xs text-black space-y-1">
              <div className="flex justify-between">
                <span>المبنى:</span>
                <span className="font-medium">{buildingNameAr}</span>
              </div>
              <div className="flex justify-between">
                <span>الشهر / السنة:</span>
                <span className="font-medium">{MONTH_NAMES_AR[payment.payment_month]} {payment.payment_year}</span>
              </div>
              <div className="flex justify-between">
                <span>تاريخ الدفع:</span>
                <span className="font-medium">{formatDate(payment.paid_at)}</span>
              </div>
              <div className="border-t border-black pt-2 space-y-1">
                <div className="flex justify-between">
                  <span className="font-bold">المبلغ المدفوع:</span>
                  <span className="text-base font-bold text-black">{formatCurrency(amount)} د.ع</span>
                </div>
                <div className="text-xs text-black mt-1">
                  <span className="font-medium">
                    فقط {numberToArabicWords(Math.floor(amount))} دينار عراقي لا غير (راتب شهر {MONTH_NAMES_AR[payment.payment_month]} {payment.payment_year})
                  </span>
                </div>
              </div>
              {payment.notes && (
                <div className="mt-2 pt-2 border-t border-black">
                  <p className="font-bold mb-1">ملاحظات:</p>
                  <p className="text-xs">{payment.notes}</p>
                </div>
              )}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t-2 border-black text-center receipt-footer">
            <p className="text-xs text-black mb-1">الملكية للخدمات القانونية- قسم ادارة العقود</p>
            <p className="text-xs text-black">{receiptNumber} | {formatDate(payment.paid_at)}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
