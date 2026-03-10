'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import ReceiptWatermark from '@/components/receipt/ReceiptWatermark';
import { X, Printer } from 'lucide-react';
import { formatCurrency } from '@/utils/formatters';

interface ExpenseReceipt {
  id: string;
  amount: number;
  description?: string;
  description_ar?: string;
  building_name_ar?: string;
  collector_name?: string;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
  receipt_file_url?: string;
  review_notes?: string;
}

interface OwnerExpenseReceiptPrintProps {
  expense: ExpenseReceipt;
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

const getStatusLabel = (status: string): string => {
  switch (status) {
    case 'approved':
      return 'معتمد';
    case 'rejected':
      return 'مرفوض';
    case 'pending':
      return 'قيد المراجعة';
    default:
      return 'غير معروف';
  }
};

export default function OwnerExpenseReceiptPrint({
  expense,
  onClose,
}: OwnerExpenseReceiptPrintProps) {
  const fileUrl = expense.receipt_file_url
    ? (expense.receipt_file_url.startsWith('http')
        ? expense.receipt_file_url
        : `${process.env.NEXT_PUBLIC_API_URL || '/api'}${expense.receipt_file_url}`)
    : null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 ios-safe-area p-4">
      <Card className="relative w-full max-w-2xl bg-white receipt-print thermal-receipt md:rounded-lg ios-modal-enter max-h-[90vh] flex flex-col">
        <ReceiptWatermark />
        {/* Print Header - Hidden in print */}
        <div className="no-print p-3 md:p-4 border-b flex items-center justify-between sticky top-0 bg-white z-10">
          <h2 className="text-lg md:text-xl font-semibold">إيصال المصروف</h2>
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
          {/* Receipt Header */}
          <div className="text-center mb-2 border-b-2 border-black pb-3 receipt-header">
            <h1 className="text-lg md:text-xl lg:text-2xl font-bold text-black mb-1">إيصال مصروف</h1>
            <p className="text-xs md:text-sm text-black mb-2">Expense Receipt</p>
            <div className="text-xs md:text-sm text-black space-y-1">
              <p>رقم المصروف: {expense.id.slice(0, 8)}</p>
              <p>التاريخ: {formatDate(expense.created_at)}</p>
            </div>
          </div>

          {/* Status */}
          <div className="mb-2 receipt-section">
            <div className="border-b border-black pb-2 mb-2">
              <p className="text-xs font-bold text-black">الحالة: {getStatusLabel(expense.status)}</p>
            </div>
          </div>

          {/* Collector Info */}
          {expense.collector_name && (
            <div className="mb-2 receipt-section">
              <div className="border-b border-black pb-2 mb-2">
                <p className="text-xs font-bold text-black">المحصل: {expense.collector_name}</p>
              </div>
            </div>
          )}

          {/* Building Info */}
          {expense.building_name_ar && (
            <div className="mb-2 receipt-section">
              <div className="border-b border-black pb-2 mb-2">
                <p className="text-xs font-bold text-black">المبنى: {expense.building_name_ar}</p>
              </div>
            </div>
          )}

          {/* Description */}
          {(expense.description_ar || expense.description) && (
            <div className="mb-2 receipt-section">
              <div className="border-b border-black pb-2 mb-2">
                <p className="text-xs font-bold text-black">الوصف</p>
              </div>
              <div className="text-xs text-black">
                <p className="font-medium">{expense.description_ar || expense.description}</p>
              </div>
            </div>
          )}

          {/* Expense Amount */}
          <div className="mb-2 receipt-section">
            <div className="border-b-2 border-black pb-2 mb-2">
              <p className="text-xs font-bold text-black">المبلغ</p>
            </div>
            <div className="text-xs text-black space-y-1">
              <div className="border-t border-black pt-2 space-y-1">
                <div className="flex justify-between">
                  <span className="font-bold">المبلغ:</span>
                  <span className="text-base font-bold text-black">{formatCurrency(expense.amount)} د.ع</span>
                </div>
                <div className="text-xs text-black mt-1">
                  <span className="font-medium">فقط {numberToArabicWords(Math.floor(expense.amount))} دينار عراقي لا غير</span>
                </div>
              </div>
            </div>
          </div>

          {/* Review Notes */}
          {expense.review_notes && (
            <div className="mb-2 receipt-section">
              <div className="border-b border-black pb-2 mb-2">
                <p className="text-xs font-bold text-black">ملاحظات المراجعة</p>
              </div>
              <div className="text-xs text-black">
                <p>{expense.review_notes}</p>
              </div>
            </div>
          )}

          {/* Receipt Image */}
          {fileUrl && (
            <div className="mb-2 receipt-section">
              <div className="border-b border-black pb-2 mb-2">
                <p className="text-xs font-bold text-black">إيصال المصروف</p>
              </div>
              <div className="text-center">
                <img
                  src={fileUrl}
                  alt="Expense receipt"
                  className="max-w-full h-auto rounded border border-black mx-auto"
                  style={{ maxHeight: '400px' }}
                />
              </div>
            </div>
          )}

          {/* Footer */}
          <div className="mt-4 pt-3 border-t-2 border-black text-center receipt-footer">
            <p className="text-xs text-black mb-1">
                شكراً لاستخدامك نظام إدارة الإيجارات
            </p>
            <p className="text-xs text-black">
              {expense.id.slice(0, 8)} | {formatDate(expense.created_at)}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}




