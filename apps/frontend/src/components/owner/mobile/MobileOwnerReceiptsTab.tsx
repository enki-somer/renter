'use client';

import { Receipt, Calendar, Printer } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { formatCurrency } from '@/utils/formatters';
import { useQuery } from '@tanstack/react-query';
import { ownerApi } from '@/lib/api';
import { useState } from 'react';
import OwnerCollectionReceiptPrint from './OwnerCollectionReceiptPrint';
import { ownerPremium, statCardClass } from './ownerPremiumTheme';
import { cn } from '@/lib/utils';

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
    payment_type?: string;
  };
}

function parseAmount(v: unknown): number {
  if (v === undefined || v === null) return 0;
  const n = typeof v === 'string' ? parseFloat(v) : Number(v);
  return Number.isFinite(n) ? n : 0;
}

function isPartialRent(receipt: Receipt): boolean {
  if (receipt.is_insurance || receipt.payment_type === 'prorata') return false;
  const rd = receipt.receipt_data;
  if (!rd) return false;
  const pt = rd.payment_type ?? receipt.payment_type;
  if (pt === 'prorata' || pt === 'insurance') return false;
  const rent = parseAmount(rd.rent_amount);
  const svc = parseAmount(rd.services_fee ?? 0);
  const total = rent + svc;
  if (total <= 0) return false;
  return parseAmount(receipt.amount) < total;
}

function buildContextLine(receipt: Receipt): string | null {
  const parts: string[] = [];
  if (receipt.building_name_ar) parts.push(receipt.building_name_ar);
  if (receipt.unit_number) parts.push(`وحدة ${receipt.unit_number}`);
  if (receipt.renter_name) parts.push(receipt.renter_name);
  if (parts.length === 0) return null;
  return parts.join(' · ');
}

function listBadge(receipt: Receipt): { className: string; label: string } | null {
  if (receipt.is_insurance) {
    return {
      className: 'bg-amber-100 text-amber-800',
      label: 'تأمين · للمتابعة فقط',
    };
  }
  if (receipt.payment_type === 'prorata') {
    return { className: 'bg-violet-100 text-violet-700', label: 'دخول مبكر' };
  }
  if (isPartialRent(receipt)) {
    return { className: 'bg-orange-100 text-orange-800', label: 'دفعة جزئية' };
  }
  return null;
}

function formatTimeOnly(iso: string): string {
  return new Date(iso).toLocaleTimeString('ar-IQ', { hour: '2-digit', minute: '2-digit' });
}

export default function MobileOwnerReceiptsTab({ month, year, selectedBuildingId }: MobileOwnerReceiptsTabProps) {
  const [selectedReceipt, setSelectedReceipt] = useState<Receipt | null>(null);

  const { data: receipts = [], isLoading } = useQuery<Receipt[]>({
    queryKey: ['owner-receipts', month, year, selectedBuildingId ?? 'all'],
    queryFn: () => ownerApi.getReceipts(month, year, selectedBuildingId || undefined),
  });

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className={cn(statCardClass, 'animate-pulse')}>
            <div className="h-20 rounded-xl bg-slate-100" />
          </div>
        ))}
      </div>
    );
  }

  if (receipts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center px-4 py-16">
        <Receipt className="mb-4 h-20 w-20 text-slate-300" />
        <p className="mb-2 text-lg font-medium text-slate-600">لا توجد إيصالات في هذا الشهر</p>
        <p className="text-center text-sm text-slate-500">سيتم عرض الإيصالات هنا عند تسجيل الدفعات</p>
      </div>
    );
  }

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

  const totalAmount = receipts.reduce((sum, r) => {
    if (r.is_insurance) return sum;
    return sum + parseAmount(r.amount);
  }, 0);
  const totalOwnerShare = receipts.reduce((sum, r) => {
    if (r.is_insurance) return sum;
    return sum + parseAmount(r.owner_share);
  }, 0);

  const rentReceiptsCount = receipts.filter((r) => !r.is_insurance).length;
  const insuranceReceiptsCount = receipts.filter((r) => r.is_insurance).length;

  return (
    <div className="space-y-4 pb-4">
      <div className={cn(statCardClass, 'border-indigo-100 bg-indigo-50/50')}>
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="mb-1 text-sm font-medium text-slate-500">إجمالي الإيصالات</p>
            <p className="text-2xl font-bold text-emerald-600 md:text-3xl" dir="ltr">
              {formatCurrency(totalAmount)} <span className="text-base font-normal text-slate-500">د.ع</span>
            </p>
            {totalOwnerShare > 0 && (
              <p className="mt-2 text-base font-semibold text-indigo-600" dir="ltr">
                حصتي: {formatCurrency(totalOwnerShare)} د.ع
              </p>
            )}
            <p className="mt-1 text-xs text-slate-500">
              {rentReceiptsCount} إيصال إيجار
              {insuranceReceiptsCount > 0 && ` + ${insuranceReceiptsCount} تأمين (للمتابعة فقط)`}
            </p>
          </div>
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-indigo-500/10">
            <Receipt className="h-7 w-7 text-indigo-600" />
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {Object.entries(groupedReceipts).map(([date, dateReceipts]) => (
          <div key={date}>
            <div className="mb-3 flex items-center gap-2 px-1">
              <Calendar className="h-4 w-4 text-slate-400" />
              <p className="text-sm font-semibold text-slate-800">{date}</p>
              <span className="text-xs text-slate-500">({dateReceipts.length})</span>
            </div>
            <div className="space-y-2">
              {dateReceipts.map((receipt) => {
                const badge = listBadge(receipt);
                const context = buildContextLine(receipt);
                const amount = parseAmount(receipt.amount);
                const ownerShare = parseAmount(receipt.owner_share);
                return (
                  <Card
                    key={receipt.id}
                    className={cn(
                      statCardClass,
                      'transition-colors',
                      receipt.is_insurance
                        ? 'border-amber-200 bg-amber-50/40 hover:bg-amber-50/70'
                        : 'hover:bg-slate-50/90',
                    )}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between gap-3">
                        <button
                          type="button"
                          className={cn(
                            'min-w-0 flex-1 rounded-xl text-right outline-none',
                            ownerPremium.ringFocus,
                          )}
                          onClick={() => setSelectedReceipt(receipt)}
                        >
                          <div className="flex gap-2">
                            <div
                              className={cn(
                                'flex h-10 w-10 shrink-0 items-center justify-center rounded-lg',
                                receipt.is_insurance
                                  ? 'bg-amber-500/10 text-amber-600'
                                  : 'bg-emerald-500/10 text-emerald-600',
                              )}
                            >
                              <Receipt className="h-5 w-5" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                                <span className="font-bold text-slate-900">إيصال {receipt.receipt_number}</span>
                                <span className="text-xs text-slate-500">{formatTimeOnly(receipt.issued_date)}</span>
                              </div>
                              {context && (
                                <p className="mt-2 line-clamp-2 text-sm text-slate-600">{context}</p>
                              )}
                              {badge && (
                                <span
                                  className={cn(
                                    'mt-2 inline-block rounded-md px-2 py-1 text-[11px] font-semibold',
                                    badge.className,
                                  )}
                                >
                                  {badge.label}
                                </span>
                              )}
                            </div>
                          </div>
                        </button>
                        <div className="flex shrink-0 flex-col items-end gap-2">
                          <div className="text-left" dir="ltr">
                            <p
                              className={cn(
                                'text-xl font-bold md:text-2xl',
                                receipt.is_insurance ? 'text-amber-700' : 'text-emerald-600',
                              )}
                            >
                              {formatCurrency(amount)} <span className="text-xs font-normal text-slate-500">د.ع</span>
                            </p>
                            {!receipt.is_insurance && ownerShare > 0 && (
                              <p className="mt-1 text-sm font-semibold text-indigo-600">
                                حصتي: {formatCurrency(ownerShare)} د.ع
                                {receipt.share_percentage !== undefined && (
                                  <span className="ms-1 text-xs font-normal text-slate-500">
                                    ({receipt.share_percentage.toFixed(2)}%)
                                  </span>
                                )}
                              </p>
                            )}
                            {receipt.is_insurance && (
                              <p className="mt-1 text-xs font-medium text-amber-700">وديعة تأمين</p>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => setSelectedReceipt(receipt)}
                            className={cn(
                              ownerPremium.chipBase,
                              ownerPremium.chipIdle,
                              'touch-target inline-flex min-h-[44px] items-center gap-1.5 border-indigo-200 text-indigo-600 hover:bg-indigo-50',
                            )}
                          >
                            <Printer className="h-3.5 w-3.5 shrink-0" />
                            <span>طباعة</span>
                          </button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {selectedReceipt && (
        <OwnerCollectionReceiptPrint receipt={selectedReceipt} onClose={() => setSelectedReceipt(null)} />
      )}
    </div>
  );
}
