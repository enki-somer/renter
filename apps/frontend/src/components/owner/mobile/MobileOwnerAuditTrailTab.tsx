'use client';

import { useState, useEffect } from 'react';
import { DollarSign, CheckCircle, XCircle, Building2, User, Home, Filter, Receipt } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { formatCurrency } from '@/utils/formatters';
import { useQuery } from '@tanstack/react-query';
import { ownerApi, advanceReceiptApi } from '@/lib/api';
import { OwnerAdvanceReceipt } from '@/types';
import LoanCreationReceipt from '@/components/advances/LoanCreationReceipt';
import DeductionReceipt from '@/components/advances/DeductionReceipt';
import { ownerPremium, statCardClass } from './ownerPremiumTheme';
import { cn } from '@/lib/utils';

interface AuditTrailItem {
  id: string;
  type: 'collection' | 'admin_collection' | 'expense_approved' | 'expense_rejected' | 'advance_loan' | 'advance_debt' | 'advance_settled';
  amount: number;
  description?: string;
  description_ar?: string;
  collector_name?: string;
  building_name?: string;
  building_name_ar?: string;
  unit_number?: string;
  renter_name?: string;
  created_at: string;
  metadata?: any;
  transaction_type?: 'loan' | 'debt';
  remaining_balance?: number;
  settled_amount?: number;
  settlement_type?: 'auto' | 'manual';
}

interface MobileOwnerAuditTrailTabProps {
  month: number;
  year: number;
  selectedBuildingId?: string | null;
}

type FilterType = 'all' | 'collection' | 'admin_collection' | 'expense_approved' | 'expense_rejected' | 'advances';

const FILTER_CHIPS: { id: FilterType; label: string }[] = [
  { id: 'all', label: 'الكل' },
  { id: 'collection', label: 'المجموعات' },
  { id: 'admin_collection', label: 'الإدارة' },
  { id: 'expense_approved', label: 'المصروفات' },
  { id: 'advances', label: 'السلف والديون' },
];

function formatDateTime(date: string): string {
  return new Date(date).toLocaleString('ar-EG', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function getTypeIcon(type: AuditTrailItem['type']) {
  switch (type) {
    case 'collection':
      return <DollarSign className="h-5 w-5 text-emerald-600" />;
    case 'admin_collection':
      return <DollarSign className="h-5 w-5 text-sky-600" />;
    case 'expense_approved':
      return <CheckCircle className="h-5 w-5 text-red-600" />;
    case 'expense_rejected':
      return <XCircle className="h-5 w-5 text-slate-500" />;
    case 'advance_loan':
      return <DollarSign className="h-5 w-5 text-violet-600" />;
    case 'advance_debt':
      return <DollarSign className="h-5 w-5 text-amber-600" />;
    case 'advance_settled':
      return <CheckCircle className="h-5 w-5 text-cyan-700" />;
  }
}

function getTypeLabel(type: AuditTrailItem['type']): string {
  switch (type) {
    case 'collection':
      return 'مجموعة من المحصل';
    case 'admin_collection':
      return 'مجموعة من الإدارة';
    case 'expense_approved':
      return 'مصروف معتمد';
    case 'expense_rejected':
      return 'مصروف مرفوض';
    case 'advance_loan':
      return 'سلفة مسجلة';
    case 'advance_debt':
      return 'دين مسجل';
    case 'advance_settled':
      return 'تسوية سلفة';
  }
}

/** Light-surface card accent (border-l + tint) for list rows */
function getTypeListAccent(type: AuditTrailItem['type']): string {
  switch (type) {
    case 'collection':
      return 'border-l-emerald-500 bg-emerald-50/45';
    case 'admin_collection':
      return 'border-l-sky-500 bg-sky-50/45';
    case 'expense_approved':
      return 'border-l-red-500 bg-red-50/40';
    case 'expense_rejected':
      return 'border-l-slate-400 bg-slate-50/80';
    case 'advance_loan':
      return 'border-l-violet-500 bg-violet-50/45';
    case 'advance_debt':
      return 'border-l-amber-500 bg-amber-50/45';
    case 'advance_settled':
      return 'border-l-cyan-600 bg-cyan-50/45';
  }
}

function iconWrapClass(type: AuditTrailItem['type']): string {
  switch (type) {
    case 'collection':
      return 'bg-emerald-100';
    case 'admin_collection':
      return 'bg-sky-100';
    case 'expense_approved':
      return 'bg-red-100';
    case 'expense_rejected':
      return 'bg-slate-100';
    case 'advance_loan':
      return 'bg-violet-100';
    case 'advance_debt':
      return 'bg-amber-100';
    case 'advance_settled':
      return 'bg-cyan-100';
  }
}

export default function MobileOwnerAuditTrailTab({ month, year, selectedBuildingId }: MobileOwnerAuditTrailTabProps) {
  const [filter, setFilter] = useState<FilterType>('all');
  const [newItems, setNewItems] = useState<Set<string>>(new Set());
  const [selectedReceipt, setSelectedReceipt] = useState<OwnerAdvanceReceipt | null>(null);

  const { data: auditTrail = [], isLoading } = useQuery<AuditTrailItem[]>({
    queryKey: ['owner-audit-trail', month, year, selectedBuildingId ?? 'all'],
    queryFn: () => ownerApi.getAuditTrail(month, year, selectedBuildingId || undefined),
  });

  useEffect(() => {
    if (auditTrail.length > 0) {
      const latestIds = new Set(auditTrail.slice(0, 3).map((item) => item.id));
      setNewItems(latestIds);
      setTimeout(() => setNewItems(new Set()), 1000);
    }
  }, [auditTrail]);

  const filteredItems =
    filter === 'all'
      ? auditTrail
      : filter === 'advances'
        ? auditTrail.filter(
            (item) =>
              item.type === 'advance_loan' || item.type === 'advance_debt' || item.type === 'advance_settled',
          )
        : auditTrail.filter((item) => item.type === filter);

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className={cn(statCardClass, 'animate-pulse')}>
            <div className="h-24 rounded-xl bg-slate-100" />
          </div>
        ))}
      </div>
    );
  }

  if (auditTrail.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center px-4 py-16">
        <DollarSign className="mb-4 h-20 w-20 text-slate-300" />
        <p className="mb-2 text-lg font-medium text-slate-600">لا توجد سجلات في هذا الشهر</p>
        <p className="text-center text-sm text-slate-500">سيتم عرض الأنشطة هنا عند حدوثها</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-4">
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
        {FILTER_CHIPS.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            onClick={() => setFilter(id)}
            className={cn(
              ownerPremium.chipBase,
              ownerPremium.ringFocus,
              filter === id ? ownerPremium.chipSelected : ownerPremium.chipIdle,
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {filteredItems.length === 0 ? (
        <div className="py-12 text-center">
          <Filter className="mx-auto mb-4 h-16 w-16 text-slate-300" />
          <p className="text-slate-500">لا توجد سجلات تطابق الفلتر المحدد</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredItems.map((item) => {
            const isNew = newItems.has(item.id);
            return (
              <Card
                key={item.id}
                className={cn(
                  statCardClass,
                  'border-l-4 transition-all',
                  getTypeListAccent(item.type),
                  isNew && 'animate-pulse',
                )}
              >
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div
                      className={cn(
                        'flex shrink-0 rounded-lg p-2',
                        iconWrapClass(item.type),
                      )}
                    >
                      {getTypeIcon(item.type)}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="mb-2 flex items-start justify-between">
                        <div className="min-w-0 flex-1">
                          <p className="mb-1 font-semibold text-slate-900">{getTypeLabel(item.type)}</p>
                          <p className="text-xs text-slate-500">{formatDateTime(item.created_at)}</p>
                        </div>
                        <div className="ml-2 shrink-0 text-left">
                          <p
                            className={cn(
                              'text-lg font-bold',
                              item.type.includes('expense') ? 'text-red-600' : 'text-emerald-600',
                            )}
                          >
                            {item.type.includes('expense') ? '-' : '+'} {formatCurrency(item.amount)} د.ع
                          </p>
                        </div>
                      </div>

                      <div className="mt-3 space-y-1.5">
                        {item.building_name_ar && (
                          <div className="flex items-center gap-2 text-sm text-slate-600">
                            <Building2 className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                            <span className="truncate">{item.building_name_ar}</span>
                          </div>
                        )}
                        {item.unit_number && (
                          <div className="flex items-center gap-2 text-sm text-slate-600">
                            <Home className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                            <span>الوحدة {item.unit_number}</span>
                          </div>
                        )}
                        {item.renter_name && (
                          <div className="flex items-center gap-2 text-sm text-slate-600">
                            <User className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                            <span>المستأجر: {item.renter_name}</span>
                          </div>
                        )}
                        {item.collector_name && (
                          <div className="flex items-center gap-2 text-sm text-slate-600">
                            <User className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                            <span>المحصل: {item.collector_name}</span>
                          </div>
                        )}
                        {(item.type === 'advance_loan' || item.type === 'advance_debt') &&
                          item.metadata?.remaining_balance !== undefined && (
                            <div className="mt-2 rounded-lg bg-slate-100/90 p-2">
                              <p className="text-xs text-slate-600">
                                المبلغ المتبقي: {formatCurrency(item.metadata.remaining_balance)} د.ع
                              </p>
                            </div>
                          )}
                        {item.type === 'advance_settled' &&
                          item.metadata?.settled_amount !== undefined && (
                            <div className="mt-2 rounded-lg bg-slate-100/90 p-2">
                              <p className="text-xs text-slate-600">
                                مبلغ التسوية: {formatCurrency(item.metadata.settled_amount)} د.ع
                                {item.metadata?.settlement_type && (
                                  <span className="mr-2">
                                    (
                                    {item.metadata.settlement_type === 'auto'
                                      ? 'خصم تلقائي'
                                      : 'تسوية يدوية'}
                                    )
                                  </span>
                                )}
                              </p>
                            </div>
                          )}

                        {(item.type === 'advance_loan' || item.type === 'advance_settled') && (
                          <div className="mt-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={async () => {
                                try {
                                  let receipt: OwnerAdvanceReceipt | null = null;
                                  if (item.type === 'advance_loan' && item.metadata?.advance_id) {
                                    const receipts = await advanceReceiptApi.getByAdvance(item.metadata.advance_id);
                                    receipt = receipts.find((r) => r.receipt_type === 'loan_creation') || null;
                                  } else if (
                                    item.type === 'advance_settled' &&
                                    item.metadata?.advance_id &&
                                    item.metadata?.settlement_id
                                  ) {
                                    const receipts = await advanceReceiptApi.getByAdvance(item.metadata.advance_id);
                                    receipt =
                                      receipts.find((r) => r.settlement_id === item.metadata.settlement_id) || null;
                                  }
                                  if (receipt) {
                                    setSelectedReceipt(receipt);
                                  }
                                } catch (error) {
                                  console.error('Error fetching receipt:', error);
                                }
                              }}
                              className={cn(
                                'w-full min-h-[44px] rounded-xl border-slate-200 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50',
                                ownerPremium.ringFocus,
                              )}
                            >
                              <Receipt className="ml-2 h-4 w-4" />
                              {item.type === 'advance_loan' ? 'عرض إيصال السلفة' : 'عرض إيصال الخصم'}
                            </Button>
                          </div>
                        )}
                        {item.description_ar && (
                          <p className="mt-2 text-sm text-slate-600">{item.description_ar}</p>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {selectedReceipt && selectedReceipt.receipt_type === 'loan_creation' && (
        <LoanCreationReceipt receipt={selectedReceipt} onClose={() => setSelectedReceipt(null)} />
      )}
      {selectedReceipt && selectedReceipt.receipt_type === 'deduction' && (
        <DeductionReceipt receipt={selectedReceipt} onClose={() => setSelectedReceipt(null)} />
      )}
    </div>
  );
}
