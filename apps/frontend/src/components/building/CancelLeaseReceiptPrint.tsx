'use client';

import React from 'react';
import { Card, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { X, Printer } from 'lucide-react';

interface CancelLeaseReceiptPrintProps {
  result: {
    receipt_number: string | null;
    total_refund_amount: number;
    rent_refund_amount: number;
    services_refund_amount: number;
    insurance_refund_amount: number;
    days_used: number;
    days_remaining: number;
    advance_settlements_reversed: boolean;
    reversed_settlement_total: number;
    receipt_data: any;
  };
  unitNumber: string;
  renterName: string;
  buildingName: string;
  onClose: () => void;
}

export default function CancelLeaseReceiptPrint({
  result,
  unitNumber,
  renterName,
  buildingName,
  onClose,
}: CancelLeaseReceiptPrintProps) {
  const fmt = (n: number | string | undefined) => {
    if (n === undefined || n === null) return '0';
    const num = typeof n === 'string' ? parseFloat(n) : n;
    if (isNaN(num)) return '0';
    return num.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
  };

  const formatDate = (dateString: string | undefined) => {
    if (!dateString) return '—';
    const d = new Date(dateString);
    return d.toLocaleDateString('ar-IQ', { year: 'numeric', month: 'long', day: 'numeric' });
  };

  const rd = result.receipt_data || {};

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4" dir="rtl">
      <Card className="relative w-full max-w-2xl bg-white receipt-print thermal-receipt md:rounded-lg max-h-[90vh] flex flex-col">
        {/* Print Header */}
        <div className="no-print p-3 md:p-4 border-b flex items-center justify-between sticky top-0 bg-white z-10">
          <h2 className="text-lg md:text-xl font-semibold">إيصال فسخ عقد</h2>
          <div className="flex gap-2">
            <Button onClick={() => window.print()} variant="outline" size="sm" className="min-h-[44px]">
              <Printer className="w-4 h-4 ml-2" />
              <span className="hidden md:inline">طباعة</span>
            </Button>
            <Button onClick={onClose} variant="outline" size="sm" className="min-w-[44px] min-h-[44px]">
              <X className="w-5 h-5" />
            </Button>
          </div>
        </div>

        <CardContent className="relative z-10 p-3 md:p-4 receipt-content flex-1 overflow-y-auto">
          {/* Receipt Header */}
          <div className="text-center mb-3 border-b-2 border-black pb-3">
            <div className="text-lg font-bold">إيصال استرداد — فسخ عقد</div>
            <div className="text-sm text-gray-600 mt-1">LEASE CANCELLATION REFUND RECEIPT</div>
            {result.receipt_number && (
              <div className="text-sm font-mono mt-2 bg-gray-100 inline-block px-3 py-1 rounded">
                {result.receipt_number}
              </div>
            )}
          </div>

          {/* Info Grid */}
          <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm mb-4 border-b pb-3">
            <div>
              <span className="text-gray-500">المبنى:</span>
              <span className="font-semibold mr-1">{buildingName}</span>
            </div>
            <div>
              <span className="text-gray-500">الوحدة:</span>
              <span className="font-semibold mr-1">{unitNumber}</span>
            </div>
            <div>
              <span className="text-gray-500">المستأجر:</span>
              <span className="font-semibold mr-1">{renterName}</span>
            </div>
            <div>
              <span className="text-gray-500">تاريخ الفسخ:</span>
              <span className="font-semibold mr-1">{formatDate(rd.cancellation_date)}</span>
            </div>
          </div>

          {/* Period */}
          <div className="bg-gray-50 rounded-lg p-3 mb-4 text-sm">
            <div className="font-bold mb-1">معلومات الفترة</div>
            <div className="flex justify-between">
              <span className="text-gray-600">أيام الاستخدام</span>
              <span className="font-semibold">{result.days_used} يوم</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">الأيام المتبقية</span>
              <span className="font-semibold">{result.days_remaining} يوم</span>
            </div>
          </div>

          {/* Refund Breakdown */}
          <div className="mb-4">
            <div className="font-bold text-sm mb-2">تفاصيل المبلغ المسترد</div>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-right py-1 text-gray-600 font-medium">البند</th>
                  <th className="text-left py-1 text-gray-600 font-medium">المبلغ المدفوع</th>
                  <th className="text-left py-1 text-gray-600 font-medium">المسترد</th>
                </tr>
              </thead>
              <tbody>
                {result.rent_refund_amount > 0 && (
                  <tr className="border-b border-dashed">
                    <td className="py-1.5">الإيجار</td>
                    <td className="py-1.5 text-left">{fmt(rd.period_rent_amount)} د.ع</td>
                    <td className="py-1.5 text-left font-semibold text-green-700">{fmt(result.rent_refund_amount)} د.ع</td>
                  </tr>
                )}
                {result.services_refund_amount > 0 && (
                  <tr className="border-b border-dashed">
                    <td className="py-1.5">رسوم الخدمات</td>
                    <td className="py-1.5 text-left">{fmt(rd.period_services_fee)} د.ع</td>
                    <td className="py-1.5 text-left font-semibold text-green-700">{fmt(result.services_refund_amount)} د.ع</td>
                  </tr>
                )}
                {result.insurance_refund_amount > 0 && (
                  <tr className="border-b border-dashed">
                    <td className="py-1.5">التأمين</td>
                    <td className="py-1.5 text-left">{fmt(rd.period_insurance_amount)} د.ع</td>
                    <td className="py-1.5 text-left font-semibold text-green-700">{fmt(result.insurance_refund_amount)} د.ع</td>
                  </tr>
                )}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-black">
                  <td className="py-2 font-bold">الإجمالي</td>
                  <td></td>
                  <td className="py-2 text-left font-bold text-lg text-red-700">{fmt(result.total_refund_amount)} د.ع</td>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* Advance reversal */}
          {result.advance_settlements_reversed && result.reversed_settlement_total > 0 && (
            <div className="bg-amber-50 rounded-lg p-3 mb-4 text-sm">
              <div className="font-bold mb-1">تسويات سلف ملغاة</div>
              <div className="flex justify-between">
                <span className="text-gray-600">مبلغ التسويات المسترجعة</span>
                <span className="font-semibold">{fmt(result.reversed_settlement_total)} د.ع</span>
              </div>
            </div>
          )}

          {/* Notes */}
          {rd.notes && (
            <div className="bg-gray-50 rounded-lg p-3 mb-4 text-sm">
              <div className="font-bold mb-1">ملاحظات</div>
              <div className="text-gray-700">{rd.notes}</div>
            </div>
          )}

          {/* Signatures */}
          <div className="grid grid-cols-2 gap-8 mt-8 pt-4 border-t">
            <div className="text-center text-sm">
              <div className="border-b border-gray-400 mb-1 h-12"></div>
              <div className="text-gray-600">توقيع المستأجر</div>
            </div>
            <div className="text-center text-sm">
              <div className="border-b border-gray-400 mb-1 h-12"></div>
              <div className="text-gray-600">توقيع الإدارة</div>
            </div>
          </div>

          {/* Print date */}
          <div className="text-center text-xs text-gray-400 mt-4">
            طُبع بتاريخ {new Date().toLocaleDateString('ar-IQ', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
