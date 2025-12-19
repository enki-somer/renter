'use client';

import { Receipt, Calendar, Building2, Home, User, Printer } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { formatCurrency, formatDateTime } from '@/utils/formatters';
import { useQuery } from '@tanstack/react-query';
import { ownerApi } from '@/lib/api';
import { useState } from 'react';
import OwnerCollectionReceiptPrint from './OwnerCollectionReceiptPrint';

interface MobileOwnerReceiptsTabProps {
  month: number;
  year: number;
  selectedBuildingId?: string | null;
}

interface Receipt {
  id: string;
  receipt_number: string;
  amount: number;
  owner_share?: number;
  share_percentage?: number;
  issued_date: string;
  building_name_ar?: string;
  unit_number?: string;
  renter_name?: string;
  collector_name?: string;
  payment_type?: string;
  payment_type_ar?: string;
  is_insurance?: boolean;
  receipt_data?: {
    rent_amount?: number;
    services_fee?: number;
    total_amount?: number;
    rent_amount_for_period?: number;
    total_due_for_period?: number;
  };
}

export default function MobileOwnerReceiptsTab({ month, year, selectedBuildingId }: MobileOwnerReceiptsTabProps) {
  const [selectedReceipt, setSelectedReceipt] = useState<Receipt | null>(null);

  const { data: receipts = [], isLoading } = useQuery<Receipt[]>({
    queryKey: ['owner-receipts', month, year, selectedBuildingId],
    queryFn: () => ownerApi.getReceipts(month, year, selectedBuildingId || undefined),
    enabled: !!selectedBuildingId,
  });

  if (!selectedBuildingId) {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-4">
        <p className="text-lg text-gray-400 mb-2 font-medium">اختر مبنى لعرض الإيصالات</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="bg-gray-800/60 border-gray-700/50 animate-pulse">
            <CardContent className="p-4">
              <div className="h-20"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (receipts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-4">
        <Receipt className="w-20 h-20 text-gray-600 mb-4" />
        <p className="text-lg text-gray-400 mb-2 font-medium">لا توجد إيصالات في هذا الشهر</p>
        <p className="text-sm text-gray-500 text-center">
          سيتم عرض الإيصالات هنا عند تسجيل الدفعات
        </p>
      </div>
    );
  }

  // Group receipts by date
  const groupedReceipts = receipts.reduce((acc, receipt) => {
    const date = new Date(receipt.issued_date).toLocaleDateString('ar-EG', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
    if (!acc[date]) {
      acc[date] = [];
    }
    acc[date].push(receipt);
    return acc;
  }, {} as Record<string, Receipt[]>);

  // Calculate totals excluding insurance (insurance is for tracking only, not profit)
  const totalAmount = receipts.reduce((sum, r) => {
    if (r.is_insurance) return sum; // Exclude insurance from totals
    const amount = typeof r.amount === 'string' ? parseFloat(r.amount) : (r.amount || 0);
    return sum + (isNaN(amount) ? 0 : amount);
  }, 0);
  const totalOwnerShare = receipts.reduce((sum, r) => {
    if (r.is_insurance) return sum; // Exclude insurance from totals
    const share = typeof r.owner_share === 'string' ? parseFloat(r.owner_share) : (r.owner_share || 0);
    return sum + (isNaN(share) ? 0 : share);
  }, 0);
  
  const rentReceiptsCount = receipts.filter(r => !r.is_insurance).length;
  const insuranceReceiptsCount = receipts.filter(r => r.is_insurance).length;

  return (
    <div className="space-y-4 pb-4">
      {/* Summary Card */}
      <Card className="bg-gradient-to-br from-emerald-500/20 to-emerald-600/10 border-emerald-500/30">
        <CardContent className="p-5">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <p className="text-sm text-gray-300 mb-1">إجمالي الإيصالات</p>
              <p className="text-3xl font-bold text-emerald-400">
                {formatCurrency(totalAmount)} د.ع
              </p>
              {totalOwnerShare > 0 && (
                <p className="text-lg font-semibold text-emerald-300 mt-2">
                  حصتي: {formatCurrency(totalOwnerShare)} د.ع
                </p>
              )}
              <p className="text-xs text-gray-400 mt-1">
                {rentReceiptsCount} إيصال إيجار
                {insuranceReceiptsCount > 0 && ` + ${insuranceReceiptsCount} تأمين (للمتابعة فقط)`}
              </p>
            </div>
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 flex items-center justify-center">
              <Receipt className="h-8 w-8 text-emerald-400" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Receipts List */}
      <div className="space-y-4">
        {Object.entries(groupedReceipts).map(([date, dateReceipts]) => (
          <div key={date}>
            <div className="flex items-center gap-2 mb-3 px-2">
              <Calendar className="h-4 w-4 text-gray-400" />
              <p className="text-sm font-semibold text-gray-300">{date}</p>
              <span className="text-xs text-gray-500">({dateReceipts.length})</span>
            </div>
            <div className="space-y-2">
              {dateReceipts.map((receipt) => (
                <Card
                  key={receipt.id}
                  className={`${
                    receipt.is_insurance 
                      ? 'bg-amber-900/20 border-amber-500/30 hover:bg-amber-900/30' 
                      : 'bg-gray-800/60 border-gray-700/50 hover:bg-gray-800/80'
                  } transition-colors`}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0 cursor-pointer" onClick={() => setSelectedReceipt(receipt)}>
                        <div className="flex items-center gap-2 mb-2">
                          <div className={`w-10 h-10 rounded-lg ${
                            receipt.is_insurance 
                              ? 'bg-amber-500/20' 
                              : 'bg-emerald-500/20'
                          } flex items-center justify-center flex-shrink-0`}>
                            <Receipt className={`h-5 w-5 ${
                              receipt.is_insurance 
                                ? 'text-amber-400' 
                                : 'text-emerald-400'
                            }`} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-bold text-white mb-1">
                              إيصال رقم: {receipt.receipt_number}
                            </p>
                            <p className="text-xs text-gray-400">
                              {formatDateTime(receipt.issued_date)}
                            </p>
                          </div>
                        </div>
                        <div className="space-y-1.5 mt-3">
                          {receipt.building_name_ar && (
                            <div className="flex items-center gap-2 text-sm">
                              <Building2 className="h-3.5 w-3.5 text-gray-400 flex-shrink-0" />
                              <span className="text-gray-300 truncate">{receipt.building_name_ar}</span>
                            </div>
                          )}
                          {receipt.unit_number && (
                            <div className="flex items-center gap-2 text-sm">
                              <Home className="h-3.5 w-3.5 text-gray-400 flex-shrink-0" />
                              <span className="text-gray-300">الوحدة {receipt.unit_number}</span>
                            </div>
                          )}
                          {receipt.renter_name && (
                            <div className="flex items-center gap-2 text-sm">
                              <User className="h-3.5 w-3.5 text-gray-400 flex-shrink-0" />
                              <span className="text-gray-300">المستأجر: {receipt.renter_name}</span>
                            </div>
                          )}
                          {receipt.collector_name && (
                            <div className="flex items-center gap-2 text-sm">
                              <User className="h-3.5 w-3.5 text-gray-400 flex-shrink-0" />
                              <span className="text-gray-300">المحصل: {receipt.collector_name}</span>
                            </div>
                          )}
                          {receipt.is_insurance && (
                            <div className="mt-2">
                              <span className="text-xs px-2 py-1 bg-amber-500/20 text-amber-400 rounded font-semibold">
                                {receipt.payment_type_ar || 'تأمين'} - للمتابعة فقط (لا يُحسب كربح)
                              </span>
                            </div>
                          )}
                          {receipt.payment_type === 'prorata' && (
                            <div className="mt-2">
                              <span className="text-xs px-2 py-1 bg-purple-500/20 text-purple-400 rounded font-semibold">
                                دخول مبكر
                              </span>
                            </div>
                          )}
                          {!receipt.is_insurance && receipt.payment_type !== 'prorata' && receipt.receipt_data?.rent_amount !== undefined && (
                            <div className="flex items-center gap-2 text-sm mt-1">
                              <span className="text-gray-400">الإيجار:</span>
                              <span className="text-gray-300">{formatCurrency(receipt.receipt_data.rent_amount)} د.ع</span>
                            </div>
                          )}
                          {!receipt.is_insurance && receipt.payment_type !== 'prorata' && receipt.receipt_data?.services_fee !== undefined && receipt.receipt_data.services_fee > 0 && (
                            <div className="flex items-center gap-2 text-sm">
                              <span className="text-gray-400">رسوم الخدمات:</span>
                              <span className="text-gray-300">{formatCurrency(receipt.receipt_data.services_fee)} د.ع</span>
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-2 flex-shrink-0">
                        <div className="text-right">
                          <p className={`text-2xl font-bold ${
                            receipt.is_insurance 
                              ? 'text-amber-400' 
                              : 'text-emerald-400'
                          }`}>
                            {formatCurrency(typeof receipt.amount === 'string' ? parseFloat(receipt.amount) : (receipt.amount || 0))} د.ع
                          </p>
                          {receipt.owner_share !== undefined && receipt.owner_share !== null && !receipt.is_insurance && (
                            <div className="mt-1">
                              <p className="text-sm text-emerald-300 font-semibold">
                                حصتي: {formatCurrency(receipt.owner_share)} د.ع
                              </p>
                              {receipt.share_percentage !== undefined && (
                                <p className="text-xs text-gray-400 mt-0.5">
                                  ({receipt.share_percentage.toFixed(2)}%)
                                </p>
                              )}
                            </div>
                          )}
                          {receipt.is_insurance && (
                            <p className="text-xs text-amber-400 mt-1 font-medium">
                              (وديعة تأمين)
                            </p>
                          )}
                        </div>
                        <button
                          onClick={() => setSelectedReceipt(receipt)}
                          className={`flex items-center gap-1 px-3 py-1.5 ${
                            receipt.is_insurance 
                              ? 'bg-amber-500/20 hover:bg-amber-500/30 text-amber-400' 
                              : 'bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400'
                          } rounded-lg text-xs font-medium touch-target`}
                        >
                          <Printer className="h-3.5 w-3.5" />
                          <span>طباعة</span>
                        </button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Receipt Print View */}
      {selectedReceipt && (
        <OwnerCollectionReceiptPrint
          receipt={selectedReceipt}
          onClose={() => setSelectedReceipt(null)}
        />
      )}
    </div>
  );
}

