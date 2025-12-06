'use client';

import { DollarSign, Calendar, Building2, FileText, CheckCircle, XCircle, Clock, Printer, Image as ImageIcon } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { formatCurrency, formatDateTime } from '@/utils/formatters';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ownerApi } from '@/lib/api';
import { useState, useEffect } from 'react';
import OwnerExpenseReceiptPrint from './OwnerExpenseReceiptPrint';
import { useSocket } from '@/hooks/useSocket';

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

export default function MobileOwnerExpensesTab({ month, year, selectedBuildingId }: MobileOwnerExpensesTabProps) {
  const [selectedExpense, setSelectedExpense] = useState<ExpenseReceipt | null>(null);
  const queryClient = useQueryClient();
  const { socket, isConnected, on } = useSocket();

  const { data: expenses = [], isLoading } = useQuery<ExpenseReceipt[]>({
    queryKey: ['owner-expense-receipts', month, year, selectedBuildingId],
    queryFn: () => ownerApi.getExpenseReceipts(month, year, selectedBuildingId || undefined),
    enabled: !!selectedBuildingId,
    refetchOnWindowFocus: true,
    refetchOnMount: true,
  });

  // Set up socket listeners for real-time expense updates
  useEffect(() => {
    if (!socket || !isConnected || !selectedBuildingId) return;

    // Expense created event - show immediately regardless of status
    const unsubscribeExpenseCreated = on('expense_created', (data: any) => {
      console.log('Expense created:', data);
      // Only invalidate if it's for the selected building
      // Also handle expenses without building_id (building_id will be null)
      if (data.building_id === selectedBuildingId || data.building_id === null) {
        queryClient.invalidateQueries({ queryKey: ['owner-expense-receipts', month, year, selectedBuildingId] });
        queryClient.refetchQueries({ queryKey: ['owner-expense-receipts', month, year, selectedBuildingId] });
      }
    });

    // Expense approved event - update status and financial summary
    const unsubscribeExpenseApproved = on('expense_approved', async (data: any) => {
      console.log('Expense approved:', data);
      // Only invalidate if it's for the selected building
      // Also handle expenses without building_id (building_id will be null)
      if (data.building_id === selectedBuildingId || data.building_id === null) {
        // Invalidate and refetch expenses
        await Promise.all([
          queryClient.invalidateQueries({ queryKey: ['owner-expense-receipts', month, year, selectedBuildingId] }),
          queryClient.invalidateQueries({ queryKey: ['owner-expense-receipts', month, year] }),
          queryClient.invalidateQueries({ queryKey: ['owner-financial-summary', month, year, selectedBuildingId] }),
          queryClient.invalidateQueries({ queryKey: ['owner-total-financial-summary', month, year] }),
          queryClient.invalidateQueries({ queryKey: ['owner-dashboard', month, year, selectedBuildingId] }),
          queryClient.invalidateQueries({ queryKey: ['owner-dashboard', month, year] }),
        ]);
        
        // Force refetch financial summary to update profit
        await Promise.all([
          queryClient.refetchQueries({ queryKey: ['owner-expense-receipts', month, year, selectedBuildingId] }),
          queryClient.refetchQueries({ queryKey: ['owner-total-financial-summary', month, year] }),
          queryClient.refetchQueries({ queryKey: ['owner-financial-summary', month, year, selectedBuildingId] }),
        ]);
      }
    });

    // Expense rejected event - update status
    const unsubscribeExpenseRejected = on('expense_rejected', async (data: any) => {
      console.log('Expense rejected:', data);
      // Only invalidate if it's for the selected building
      // Also handle expenses without building_id (building_id will be null)
      if (data.building_id === selectedBuildingId || data.building_id === null) {
        await Promise.all([
          queryClient.invalidateQueries({ queryKey: ['owner-expense-receipts', month, year, selectedBuildingId] }),
          queryClient.invalidateQueries({ queryKey: ['owner-expense-receipts', month, year] }),
        ]);
        await queryClient.refetchQueries({ queryKey: ['owner-expense-receipts', month, year, selectedBuildingId] });
      }
    });

    return () => {
      unsubscribeExpenseCreated();
      unsubscribeExpenseApproved();
      unsubscribeExpenseRejected();
    };
  }, [socket, isConnected, on, queryClient, month, year, selectedBuildingId]);

  if (!selectedBuildingId) {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-4">
        <p className="text-lg text-gray-400 mb-2 font-medium">اختر مبنى لعرض المصروفات</p>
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

  if (expenses.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-4">
        <DollarSign className="w-20 h-20 text-gray-600 mb-4" />
        <p className="text-lg text-gray-400 mb-2 font-medium">لا توجد مصروفات في هذا الشهر</p>
        <p className="text-sm text-gray-500 text-center">
          سيتم عرض المصروفات هنا عند اعتمادها
        </p>
      </div>
    );
  }

  // Group expenses by status
  const approvedExpenses = expenses.filter(e => e.status === 'approved');
  const rejectedExpenses = expenses.filter(e => e.status === 'rejected');
  const pendingExpenses = expenses.filter(e => e.status === 'pending');

  const parseAmount = (amount: any): number => {
    const parsed = typeof amount === 'string' ? parseFloat(amount) : (amount || 0);
    return isNaN(parsed) ? 0 : parsed;
  };

  const totalApproved = approvedExpenses.reduce((sum, e) => sum + parseAmount(e.amount), 0);
  const totalApprovedOwnerShare = approvedExpenses.reduce((sum, e) => sum + parseAmount(e.owner_share), 0);
  const totalRejected = rejectedExpenses.reduce((sum, e) => sum + parseAmount(e.amount), 0);
  const totalRejectedOwnerShare = rejectedExpenses.reduce((sum, e) => sum + parseAmount(e.owner_share), 0);
  const totalPending = pendingExpenses.reduce((sum, e) => sum + parseAmount(e.amount), 0);
  const totalPendingOwnerShare = pendingExpenses.reduce((sum, e) => sum + parseAmount(e.owner_share), 0);

  // Group expenses by date
  const groupedExpenses = expenses.reduce((acc, expense) => {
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
  }, {} as Record<string, ExpenseReceipt[]>);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="h-5 w-5 text-green-400" />;
      case 'rejected':
        return <XCircle className="h-5 w-5 text-red-400" />;
      case 'pending':
        return <Clock className="h-5 w-5 text-yellow-400" />;
      default:
        return <Clock className="h-5 w-5 text-gray-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'bg-green-500/20 border-green-500/30';
      case 'rejected':
        return 'bg-red-500/20 border-red-500/30';
      case 'pending':
        return 'bg-yellow-500/20 border-yellow-500/30';
      default:
        return 'bg-gray-500/20 border-gray-500/30';
    }
  };

  const getStatusLabel = (status: string) => {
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

  return (
    <div className="space-y-4 pb-4">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-3">
        <Card className="bg-gradient-to-br from-green-500/20 to-green-600/10 border-green-500/30">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-xs text-gray-300 mb-1">معتمد</p>
                <p className="text-xl font-bold text-green-400">
                  {formatCurrency(totalApproved)} د.ع
                </p>
                {totalApprovedOwnerShare > 0 && (
                  <p className="text-sm font-semibold text-green-300 mt-1">
                    حصتي: {formatCurrency(totalApprovedOwnerShare)} د.ع
                  </p>
                )}
                <p className="text-xs text-gray-400 mt-1">{approvedExpenses.length} مصروف</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-400" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-yellow-500/20 to-yellow-600/10 border-yellow-500/30">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-xs text-gray-300 mb-1">قيد المراجعة</p>
                <p className="text-xl font-bold text-yellow-400">
                  {formatCurrency(totalPending)} د.ع
                </p>
                {totalPendingOwnerShare > 0 && (
                  <p className="text-sm font-semibold text-yellow-300 mt-1">
                    حصتي: {formatCurrency(totalPendingOwnerShare)} د.ع
                  </p>
                )}
                <p className="text-xs text-gray-400 mt-1">{pendingExpenses.length} مصروف</p>
              </div>
              <Clock className="h-8 w-8 text-yellow-400" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Expenses List */}
      <div className="space-y-4">
        {Object.entries(groupedExpenses).map(([date, dateExpenses]) => (
          <div key={date}>
            <div className="flex items-center gap-2 mb-3 px-2">
              <Calendar className="h-4 w-4 text-gray-400" />
              <p className="text-sm font-semibold text-gray-300">{date}</p>
              <span className="text-xs text-gray-500">({dateExpenses.length})</span>
            </div>
            <div className="space-y-2">
              {dateExpenses.map((expense) => (
                <Card
                  key={expense.id}
                  className={`bg-gray-800/60 border-2 ${getStatusColor(expense.status)} hover:bg-gray-800/80 transition-colors`}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0 cursor-pointer" onClick={() => setSelectedExpense(expense)}>
                        <div className="flex items-center gap-2 mb-2">
                          <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${getStatusColor(expense.status)}`}>
                            {getStatusIcon(expense.status)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <p className="font-bold text-white">
                                {expense.description_ar || expense.description || 'مصروف'}
                              </p>
                              <span className={`text-xs px-2 py-0.5 rounded ${getStatusColor(expense.status)}`}>
                                {getStatusLabel(expense.status)}
                              </span>
                            </div>
                            <p className="text-xs text-gray-400">
                              {formatDateTime(expense.created_at)}
                            </p>
                          </div>
                        </div>
                        <div className="space-y-1.5 mt-3">
                          {expense.building_name_ar && (
                            <div className="flex items-center gap-2 text-sm">
                              <Building2 className="h-3.5 w-3.5 text-gray-400 flex-shrink-0" />
                              <span className="text-gray-300 truncate">{expense.building_name_ar}</span>
                            </div>
                          )}
                          {expense.collector_name && (
                            <div className="flex items-center gap-2 text-sm">
                              <FileText className="h-3.5 w-3.5 text-gray-400 flex-shrink-0" />
                              <span className="text-gray-300">المحصل: {expense.collector_name}</span>
                            </div>
                          )}
                          {expense.receipt_file_url && (
                            <div className="flex items-center gap-2 text-sm">
                              <ImageIcon className="h-3.5 w-3.5 text-gray-400 flex-shrink-0" />
                              <span className="text-gray-300">يوجد إيصال</span>
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-2 flex-shrink-0">
                        <div className="text-right">
                          <p className="text-2xl font-bold text-red-400">
                            {formatCurrency(typeof expense.amount === 'string' ? parseFloat(expense.amount) : (expense.amount || 0))} د.ع
                          </p>
                          {expense.owner_share !== undefined && expense.owner_share !== null && (
                            <div className="mt-1">
                              <p className="text-sm text-red-300 font-semibold">
                                حصتي: {formatCurrency(expense.owner_share)} د.ع
                              </p>
                              {expense.share_percentage !== undefined && (
                                <p className="text-xs text-gray-400 mt-0.5">
                                  ({expense.share_percentage.toFixed(2)}%)
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                        <button
                          onClick={() => setSelectedExpense(expense)}
                          className="flex items-center gap-1 px-3 py-1.5 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg text-xs font-medium touch-target"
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

      {/* Expense Print View */}
      {selectedExpense && (
        <OwnerExpenseReceiptPrint
          expense={selectedExpense}
          onClose={() => setSelectedExpense(null)}
        />
      )}
    </div>
  );
}

