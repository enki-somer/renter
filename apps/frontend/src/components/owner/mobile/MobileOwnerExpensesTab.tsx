'use client';

import {
  DollarSign,
  Calendar,
  Building2,
  FileText,
  CheckCircle,
  XCircle,
  Clock,
  Printer,
  Image as ImageIcon,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { formatCurrency, formatDateTime } from '@/utils/formatters';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ownerApi } from '@/lib/api';
import { useState, useEffect, useMemo } from 'react';
import OwnerExpenseReceiptPrint from './OwnerExpenseReceiptPrint';
import { useSocket } from '@/hooks/useSocket';
import { ownerPremium, statCardClass } from './ownerPremiumTheme';
import { cn } from '@/lib/utils';

interface MobileOwnerExpensesTabProps {
  month: number;
  year: number;
  selectedBuildingId?: string | null;
}

interface ExpenseReceipt {
  id: string;
  amount: number;
  owner_share?: number;
  share_percentage?: number;
  description?: string;
  description_ar?: string;
  building_name_ar?: string;
  collector_name?: string;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
  receipt_file_url?: string;
  review_notes?: string;
}

function expenseStatusUi(status: ExpenseReceipt['status']): {
  cardAccent: string;
  iconBox: string;
  iconClass: string;
  badge: string;
} {
  switch (status) {
    case 'approved':
      return {
        cardAccent: 'border-emerald-200 bg-emerald-50/45 hover:bg-emerald-50/70',
        iconBox: 'bg-emerald-100',
        iconClass: 'text-emerald-600',
        badge: 'border border-emerald-200 bg-emerald-100 text-emerald-800',
      };
    case 'rejected':
      return {
        cardAccent: 'border-red-200 bg-red-50/40 hover:bg-red-50/65',
        iconBox: 'bg-red-100',
        iconClass: 'text-red-600',
        badge: 'border border-red-200 bg-red-100 text-red-800',
      };
    case 'pending':
      return {
        cardAccent: 'border-amber-200 bg-amber-50/45 hover:bg-amber-50/70',
        iconBox: 'bg-amber-100',
        iconClass: 'text-amber-600',
        badge: 'border border-amber-200 bg-amber-100 text-amber-900',
      };
  }
}

function StatusIcon({ status }: { status: ExpenseReceipt['status'] }) {
  const { iconClass } = expenseStatusUi(status);
  switch (status) {
    case 'approved':
      return <CheckCircle className={cn('h-5 w-5', iconClass)} />;
    case 'rejected':
      return <XCircle className={cn('h-5 w-5', iconClass)} />;
    case 'pending':
      return <Clock className={cn('h-5 w-5', iconClass)} />;
  }
}

export default function MobileOwnerExpensesTab({ month, year, selectedBuildingId }: MobileOwnerExpensesTabProps) {
  const [selectedExpense, setSelectedExpense] = useState<ExpenseReceipt | null>(null);
  const queryClient = useQueryClient();
  const { socket, isConnected, on } = useSocket();

  const expenseReceiptsQueryKey = useMemo(
    () => ['owner-expense-receipts', month, year, selectedBuildingId ?? 'all'] as const,
    [month, year, selectedBuildingId],
  );

  const { data: expenses = [], isLoading } = useQuery<ExpenseReceipt[]>({
    queryKey: expenseReceiptsQueryKey,
    queryFn: () => ownerApi.getExpenseReceipts(month, year, selectedBuildingId || undefined),
    refetchOnWindowFocus: true,
    refetchOnMount: true,
  });

  useEffect(() => {
    if (!socket || !isConnected) return;

    const matchesScope = (buildingId: string | null | undefined) =>
      !selectedBuildingId || buildingId === selectedBuildingId || buildingId === null;

    const unsubscribeExpenseCreated = on('expense_created', (data: any) => {
      console.log('Expense created:', data);
      if (matchesScope(data.building_id)) {
        queryClient.invalidateQueries({ queryKey: expenseReceiptsQueryKey });
        queryClient.refetchQueries({ queryKey: expenseReceiptsQueryKey });
      }
    });

    const unsubscribeExpenseApproved = on('expense_approved', async (data: any) => {
      console.log('Expense approved:', data);
      if (matchesScope(data.building_id)) {
        await Promise.all([
          queryClient.invalidateQueries({ queryKey: expenseReceiptsQueryKey }),
          queryClient.invalidateQueries({ queryKey: ['owner-expense-receipts', month, year] }),
          queryClient.invalidateQueries({ queryKey: ['owner-financial-summary', month, year, selectedBuildingId] }),
          queryClient.invalidateQueries({ queryKey: ['owner-total-financial-summary', month, year] }),
          queryClient.invalidateQueries({ queryKey: ['owner-dashboard', month, year, selectedBuildingId] }),
          queryClient.invalidateQueries({ queryKey: ['owner-dashboard', month, year] }),
        ]);

        await Promise.all([
          queryClient.refetchQueries({ queryKey: expenseReceiptsQueryKey }),
          queryClient.refetchQueries({ queryKey: ['owner-total-financial-summary', month, year] }),
          queryClient.refetchQueries({ queryKey: ['owner-financial-summary', month, year, selectedBuildingId] }),
        ]);
      }
    });

    const unsubscribeExpenseRejected = on('expense_rejected', async (data: any) => {
      console.log('Expense rejected:', data);
      if (matchesScope(data.building_id)) {
        await Promise.all([
          queryClient.invalidateQueries({ queryKey: expenseReceiptsQueryKey }),
          queryClient.invalidateQueries({ queryKey: ['owner-expense-receipts', month, year] }),
        ]);
        await queryClient.refetchQueries({ queryKey: expenseReceiptsQueryKey });
      }
    });

    return () => {
      unsubscribeExpenseCreated();
      unsubscribeExpenseApproved();
      unsubscribeExpenseRejected();
    };
  }, [socket, isConnected, on, queryClient, month, year, selectedBuildingId, expenseReceiptsQueryKey]);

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

  if (expenses.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center px-4 py-16">
        <DollarSign className="mb-4 h-20 w-20 text-slate-300" />
        <p className="mb-2 text-lg font-medium text-slate-600">لا توجد مصروفات في هذا الشهر</p>
        <p className="text-center text-sm text-slate-500">سيتم عرض المصروفات هنا عند اعتمادها</p>
      </div>
    );
  }

  const approvedExpenses = expenses.filter((e) => e.status === 'approved');
  const pendingExpenses = expenses.filter((e) => e.status === 'pending');

  const parseAmount = (amount: unknown): number => {
    const parsed = typeof amount === 'string' ? parseFloat(amount) : Number(amount || 0);
    return isNaN(parsed) ? 0 : parsed;
  };

  const totalApproved = approvedExpenses.reduce((sum, e) => sum + parseAmount(e.amount), 0);
  const totalApprovedOwnerShare = approvedExpenses.reduce((sum, e) => sum + parseAmount(e.owner_share), 0);
  const totalPending = pendingExpenses.reduce((sum, e) => sum + parseAmount(e.amount), 0);
  const totalPendingOwnerShare = pendingExpenses.reduce((sum, e) => sum + parseAmount(e.owner_share), 0);

  const groupedExpenses = expenses.reduce(
    (acc, expense) => {
      const date = new Date(expense.created_at).toLocaleDateString('ar-EG', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
      if (!acc[date]) {
        acc[date] = [];
      }
      acc[date].push(expense);
      return acc;
    },
    {} as Record<string, ExpenseReceipt[]>,
  );

  const getStatusLabel = (status: ExpenseReceipt['status']) => {
    switch (status) {
      case 'approved':
        return 'معتمد';
      case 'rejected':
        return 'مرفوض';
      case 'pending':
        return 'قيد المراجعة';
    }
  };

  return (
    <div className="space-y-4 pb-4">
      <div className="grid grid-cols-2 gap-3">
        <div className={cn(statCardClass, 'border-emerald-200 bg-emerald-50/50')}>
          <div className="flex items-center justify-between">
            <div className="min-w-0 flex-1">
              <p className="mb-1 text-xs font-medium text-slate-500">معتمد</p>
              <p className="text-xl font-bold text-emerald-700" dir="ltr">
                {formatCurrency(totalApproved)} <span className="text-sm font-normal text-slate-500">د.ع</span>
              </p>
              {totalApprovedOwnerShare > 0 && (
                <p className="mt-1 text-sm font-semibold text-indigo-600" dir="ltr">
                  حصتي: {formatCurrency(totalApprovedOwnerShare)} د.ع
                </p>
              )}
              <p className="mt-1 text-xs text-slate-500">{approvedExpenses.length} مصروف</p>
            </div>
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-500/15">
              <CheckCircle className="h-7 w-7 text-emerald-600" />
            </div>
          </div>
        </div>

        <div className={cn(statCardClass, 'border-amber-200 bg-amber-50/50')}>
          <div className="flex items-center justify-between">
            <div className="min-w-0 flex-1">
              <p className="mb-1 text-xs font-medium text-slate-500">قيد المراجعة</p>
              <p className="text-xl font-bold text-amber-800" dir="ltr">
                {formatCurrency(totalPending)} <span className="text-sm font-normal text-slate-500">د.ع</span>
              </p>
              {totalPendingOwnerShare > 0 && (
                <p className="mt-1 text-sm font-semibold text-indigo-600" dir="ltr">
                  حصتي: {formatCurrency(totalPendingOwnerShare)} د.ع
                </p>
              )}
              <p className="mt-1 text-xs text-slate-500">{pendingExpenses.length} مصروف</p>
            </div>
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-amber-500/15">
              <Clock className="h-7 w-7 text-amber-600" />
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {Object.entries(groupedExpenses).map(([date, dateExpenses]) => (
          <div key={date}>
            <div className="mb-3 flex items-center gap-2 px-1">
              <Calendar className="h-4 w-4 text-slate-400" />
              <p className="text-sm font-semibold text-slate-800">{date}</p>
              <span className="text-xs text-slate-500">({dateExpenses.length})</span>
            </div>
            <div className="space-y-2">
              {dateExpenses.map((expense) => {
                const ui = expenseStatusUi(expense.status);
                return (
                  <Card
                    key={expense.id}
                    className={cn(statCardClass, 'transition-colors', ui.cardAccent)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1 cursor-pointer" onClick={() => setSelectedExpense(expense)}>
                          <div className="mb-2 flex items-center gap-2">
                            <div
                              className={cn(
                                'flex h-10 w-10 shrink-0 items-center justify-center rounded-lg',
                                ui.iconBox,
                              )}
                            >
                              <StatusIcon status={expense.status} />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="mb-1 flex flex-wrap items-center gap-2">
                                <p className="font-bold text-slate-900">
                                  {expense.description_ar || expense.description || 'مصروف'}
                                </p>
                                <span className={cn('rounded-md px-2 py-0.5 text-xs font-semibold', ui.badge)}>
                                  {getStatusLabel(expense.status)}
                                </span>
                              </div>
                              <p className="text-xs text-slate-500">{formatDateTime(expense.created_at)}</p>
                            </div>
                          </div>
                          <div className="mt-3 space-y-1.5">
                            {expense.building_name_ar && (
                              <div className="flex items-center gap-2 text-sm text-slate-600">
                                <Building2 className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                                <span className="truncate">{expense.building_name_ar}</span>
                              </div>
                            )}
                            {expense.collector_name && (
                              <div className="flex items-center gap-2 text-sm text-slate-600">
                                <FileText className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                                <span>المحصل: {expense.collector_name}</span>
                              </div>
                            )}
                            {expense.receipt_file_url && (
                              <div className="flex items-center gap-2 text-sm text-slate-600">
                                <ImageIcon className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                                <span>يوجد إيصال</span>
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="flex shrink-0 flex-col items-end gap-2">
                          <div className="text-right">
                            <p className="text-2xl font-bold text-red-600" dir="ltr">
                              {formatCurrency(
                                typeof expense.amount === 'string'
                                  ? parseFloat(expense.amount)
                                  : expense.amount || 0,
                              )}{' '}
                              <span className="text-base font-normal text-slate-500">د.ع</span>
                            </p>
                            {expense.owner_share !== undefined && expense.owner_share !== null && (
                              <div className="mt-1">
                                <p className="text-sm font-semibold text-red-700" dir="ltr">
                                  حصتي: {formatCurrency(expense.owner_share)} د.ع
                                </p>
                                {expense.share_percentage !== undefined && (
                                  <p className="mt-0.5 text-xs text-slate-500">
                                    ({expense.share_percentage.toFixed(2)}%)
                                  </p>
                                )}
                              </div>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => setSelectedExpense(expense)}
                            className={cn(
                              'flex touch-target items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-indigo-600 hover:bg-indigo-50',
                              ownerPremium.ringFocus,
                            )}
                          >
                            <Printer className="h-3.5 w-3.5" />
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

      {selectedExpense && (
        <OwnerExpenseReceiptPrint expense={selectedExpense} onClose={() => setSelectedExpense(null)} />
      )}
    </div>
  );
}
