'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import ReceiptWatermark from '@/components/receipt/ReceiptWatermark';
import { X, Printer } from 'lucide-react';
import { UnitInsuranceWithDetails } from '@/types';

interface InsuranceDepositReceiptPrintProps {
  insurance: UnitInsuranceWithDetails;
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

const formatCurrency = (amount: number | undefined | null): string => {
  if (amount === undefined || amount === null) return '0';
  return amount.toLocaleString('en-US', { 
    minimumFractionDigits: 0,
    maximumFractionDigits: 0 
  });
};

const formatDate = (dateString?: string) => {
  if (!dateString) return '-';
  const date = new Date(dateString);
  return date.toLocaleDateString('ar-IQ', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

export default function InsuranceDepositReceiptPrint({
  insurance,
  onClose,
}: InsuranceDepositReceiptPrintProps) {
  const receipt = insurance.deposit_receipt;
  if (!receipt) {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 ios-safe-area p-4">
      <Card className="relative w-full max-w-2xl bg-white receipt-print thermal-receipt md:rounded-lg ios-modal-enter max-h-[90vh] flex flex-col">
        <ReceiptWatermark />
        {/* Print Header - Hidden in print */}
        <div className="no-print p-3 md:p-4 border-b flex items-center justify-between sticky top-0 bg-white z-10">
          <h2 className="text-lg md:text-xl font-semibold">إيصال إيداع التأمين</h2>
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
            <h1 className="text-lg md:text-xl lg:text-2xl font-bold text-black mb-1">إيصال إيداع التأمين</h1>
            <p className="text-xs md:text-sm text-black mb-2">Insurance Deposit Receipt</p>
            <div className="text-xs md:text-sm text-black space-y-1">
              <p>رقم الإيصال: {receipt.receipt_number}</p>
              <p>التاريخ: {formatDate(receipt.issued_date)}</p>
            </div>
          </div>

          {/* Owner Info */}
          {insurance.owner?.name && (
            <div className="mb-2 receipt-section">
              <div className="border-b-2 border-black pb-2 mb-2">
                <p className="text-xs md:text-sm font-bold text-black mb-2">المالك</p>
                <p className="text-base md:text-lg font-bold text-black text-center py-3 md:py-2 bg-gray-100 rounded">
                  {insurance.owner.name}
                </p>
              </div>
            </div>
          )}

          {/* Unit Info */}
          <div className="mb-2 receipt-section">
            <div className="border-b border-black pb-2 mb-2">
              <p className="text-xs font-bold text-black">معلومات الوحدة</p>
            </div>
            <div className="text-xs text-black space-y-1">
              {insurance.building?.name_ar && (
                <div className="flex justify-between">
                  <span>المبنى:</span>
                  <span className="font-medium">{insurance.building.name_ar}</span>
                </div>
              )}
              {insurance.unit && (
                <div className="flex justify-between">
                  <span>الوحدة:</span>
                  <span className="font-medium">
                    {insurance.unit.unit_display_name || insurance.unit.unit_number}
                  </span>
                </div>
              )}
              {insurance.renter?.name && (
                <div className="flex justify-between">
                  <span>المستأجر:</span>
                  <span className="font-medium">{insurance.renter.name}</span>
                </div>
              )}
            </div>
          </div>

          {/* Deposit Details */}
          <div className="mb-2 receipt-section">
            <div className="border-b-2 border-black pb-2 mb-2">
              <p className="text-xs font-bold text-black">تفاصيل الإيداع</p>
            </div>
            <div className="text-xs text-black space-y-1">
              <div className="flex justify-between">
                <span className="font-bold">تاريخ الإيداع:</span>
                <span className="font-medium">{formatDate(insurance.deposit_date)}</span>
              </div>
              <div className="border-t border-black pt-2 space-y-1">
                <div className="flex justify-between">
                  <span className="font-bold">مبلغ التأمين المودع:</span>
                  <span className="text-base font-bold text-black">{formatCurrency(insurance.insurance_amount)} د.ع</span>
                </div>
                <div className="text-xs text-black mt-1">
                  <span className="font-medium">
                    فقط {numberToArabicWords(Math.floor(insurance.insurance_amount))} دينار عراقي لا غير (تأمين)
                  </span>
                </div>
              </div>
              {(insurance.notes_ar || insurance.notes) && (
                <div className="mt-2 pt-2 border-t border-black">
                  <p className="font-bold mb-1">ملاحظات:</p>
                  <p className="text-xs">{insurance.notes_ar || insurance.notes}</p>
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
            <p className="text-xs text-black mt-2 text-gray-600">
              ملاحظة: هذا الإيصال لإيداع التأمين ولا يتم احتسابه في الأرباح أو المصروفات
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}








