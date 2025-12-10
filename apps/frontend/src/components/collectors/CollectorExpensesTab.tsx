'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState, useMemo, useEffect } from 'react';
import { collectorApi, expenseApi } from '../../lib/api';
import { Card, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { Building2, DollarSign, CheckCircle, XCircle, Clock, Eye } from 'lucide-react';
import { FullPageLoading } from '../ui/UnifiedLoadingSystem';
import { ExpenseReceipt, ExpenseReceiptWithCollector } from '../../types';
import ExpenseApprovalModal from './ExpenseApprovalModal';
import { toast } from 'sonner';
import { useMutation } from '@tanstack/react-query';
import { useIsMobile } from '../../hooks/useMediaQuery';
import { useSocket } from '../../hooks/useSocket';
import { useAuth } from '../../hooks/useAuth';
import ConfirmationDialog from '../ui/confirmation-dialog';

interface CollectorExpensesTabProps {
  collectorId: string;
  month?: number;
  year?: number;
}

type StatusFilter = 'all' | 'pending' | 'approved' | 'rejected';

export default function CollectorExpensesTab({ collectorId, month, year }: CollectorExpensesTabProps) {
  const isMobile = useIsMobile();
  const queryClient = useQueryClient();
  const { socket, isConnected, on } = useSocket();
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [expandedBuildings, setExpandedBuildings] = useState<Set<string>>(new Set());
  const [selectedExpense, setSelectedExpense] = useState<ExpenseReceiptWithCollector | null>(null);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [approvalDialog, setApprovalDialog] = useState<{ isOpen: boolean; expenseId: string | null; action: 'approve' | 'reject' | null }>({
    isOpen: false,
    expenseId: null,
    action: null,
  });

  const { data: expenseGroups = [], isLoading } = useQuery({
    queryKey: ['collector-expenses', collectorId, month, year],
    queryFn: () => collectorApi.getCollectorExpenses(collectorId),
  });

  // Set up socket listeners for real-time expense updates
  useEffect(() => {
    if (!socket || !isConnected) return;

    // Expense created event
    const unsubscribeExpenseCreated = on('expense_created', (data: any) => {
      console.log('Expense created:', data);
      // If admin, invalidate for the collector in the event data
      // If not admin, only invalidate if it's for this collector
      if (isAdmin || data.collector_id === collectorId) {
        const targetCollectorId = isAdmin ? data.collector_id : collectorId;
        queryClient.invalidateQueries({ queryKey: ['collector-expenses', targetCollectorId] });
      }
    });

    // Expense approved event
    const unsubscribeExpenseApproved = on('expense_approved', (data: any) => {
      console.log('Expense approved:', data);
      // If admin, invalidate for the collector in the event data
      // If not admin, only invalidate if it's for this collector
      if (isAdmin || data.collector_id === collectorId) {
        const targetCollectorId = isAdmin ? data.collector_id : collectorId;
        queryClient.invalidateQueries({ queryKey: ['collector-expenses', targetCollectorId] });
      }
    });

    // Expense rejected event
    const unsubscribeExpenseRejected = on('expense_rejected', (data: any) => {
      console.log('Expense rejected:', data);
      // If admin, invalidate for the collector in the event data
      // If not admin, only invalidate if it's for this collector
      if (isAdmin || data.collector_id === collectorId) {
        const targetCollectorId = isAdmin ? data.collector_id : collectorId;
        queryClient.invalidateQueries({ queryKey: ['collector-expenses', targetCollectorId] });
      }
    });

    return () => {
      unsubscribeExpenseCreated();
      unsubscribeExpenseApproved();
      unsubscribeExpenseRejected();
    };
  }, [socket, isConnected, on, queryClient, collectorId, isAdmin]);

  const formatCurrency = (amount: number | undefined): string => {
    if (amount === undefined || amount === null) return '0';
    return amount.toLocaleString('en-US', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    });
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('ar-IQ', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const toggleBuilding = (buildingId: string) => {
    const newExpanded = new Set(expandedBuildings);
    if (newExpanded.has(buildingId)) {
      newExpanded.delete(buildingId);
    } else {
      newExpanded.add(buildingId);
    }
    setExpandedBuildings(newExpanded);
  };

  const approveMutation = useMutation({
    mutationFn: async (expenseId: string) => {
      return expenseApi.approveExpense(expenseId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['collector-expenses', collectorId] });
      toast.success('تم الموافقة على المصروف بنجاح');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message_ar || 'فشل في الموافقة على المصروف');
    },
  });

  const rejectMutation = useMutation({
    mutationFn: async (expenseId: string) => {
      return expenseApi.rejectExpense(expenseId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['collector-expenses', collectorId] });
      toast.success('تم رفض المصروف بنجاح');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message_ar || 'فشل في رفض المصروف');
    },
  });

  const handleQuickApprove = (expenseId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setApprovalDialog({ isOpen: true, expenseId, action: 'approve' });
  };

  const handleQuickReject = (expenseId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setApprovalDialog({ isOpen: true, expenseId, action: 'reject' });
  };

  const handleConfirmApproval = () => {
    if (approvalDialog.expenseId && approvalDialog.action === 'approve') {
      approveMutation.mutate(approvalDialog.expenseId);
      setApprovalDialog({ isOpen: false, expenseId: null, action: null });
    } else if (approvalDialog.expenseId && approvalDialog.action === 'reject') {
      rejectMutation.mutate(approvalDialog.expenseId);
      setApprovalDialog({ isOpen: false, expenseId: null, action: null });
    }
  };

  const getExpenseForDialog = () => {
    if (!approvalDialog.expenseId) return null;
    // Find the expense in the expense groups
    for (const group of expenseGroups) {
      const expense = group.expenses.find((e: ExpenseReceipt) => e.id === approvalDialog.expenseId);
      if (expense) return expense;
    }
    return null;
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'approved':
        return (
          <span className="px-2.5 py-1 bg-green-100 text-green-800 rounded-full text-xs font-semibold flex items-center gap-1.5 border border-green-300">
            <CheckCircle className="w-3.5 h-3.5" />
            معتمد
          </span>
        );
      case 'rejected':
        return (
          <span className="px-2.5 py-1 bg-red-100 text-red-800 rounded-full text-xs font-semibold flex items-center gap-1.5 border border-red-300">
            <XCircle className="w-3.5 h-3.5" />
            مرفوض
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs font-semibold flex items-center gap-1.5 border border-yellow-300">
            <Clock className="w-3.5 h-3.5" />
            قيد المراجعة
          </span>
        );
    }
  };

  // Filter expenses based on status and month/year
  const filteredExpenseGroups = useMemo(() => {
    let filtered = expenseGroups;

    // First filter by month/year if provided
    if (month && year) {
      filtered = expenseGroups.map((group: any) => ({
        ...group,
        expenses: group.expenses.filter((expense: ExpenseReceipt) => {
          const expenseDate = new Date(expense.created_at);
          return expenseDate.getMonth() + 1 === month && expenseDate.getFullYear() === year;
        }),
      }));
    }

    // Then filter by status
    if (statusFilter === 'all') {
      // Filter out groups with no expenses even when showing all
      return filtered.filter((group: any) => group.expenses.length > 0);
    }
    
    const statusFiltered = filtered.map((group: any) => ({
      ...group,
      expenses: group.expenses.filter((expense: ExpenseReceipt) => {
        if (statusFilter === 'pending') return expense.status === 'pending';
        if (statusFilter === 'approved') return expense.status === 'approved';
        if (statusFilter === 'rejected') return expense.status === 'rejected';
        return true;
      }),
    })).filter((group: any) => group.expenses.length > 0);

    return statusFiltered;
  }, [expenseGroups, statusFilter, month, year]);

  // Calculate counts for each status (respecting month/year filter)
  const statusCounts = useMemo(() => {
    // Use filtered groups if month/year is set, otherwise use all groups
    const groupsToUse = (month && year) ? filteredExpenseGroups : expenseGroups;
    const allExpenses = groupsToUse.flatMap((group: any) => group.expenses);
    return {
      all: allExpenses.length,
      pending: allExpenses.filter((e: ExpenseReceipt) => e.status === 'pending').length,
      approved: allExpenses.filter((e: ExpenseReceipt) => e.status === 'approved').length,
      rejected: allExpenses.filter((e: ExpenseReceipt) => e.status === 'rejected').length,
    };
  }, [expenseGroups, filteredExpenseGroups, month, year]);

  // Calculate totals from filtered groups (respects month/year and status filters)
  const totals = useMemo(() => {
    return {
      total: filteredExpenseGroups.reduce((sum: number, group: any) => sum + group.total_amount, 0),
      approved: filteredExpenseGroups.reduce((sum: number, group: any) => sum + group.approved_amount, 0),
      pending: filteredExpenseGroups.reduce((sum: number, group: any) => sum + group.pending_amount, 0),
      rejected: filteredExpenseGroups.reduce((sum: number, group: any) => sum + (group.rejected_amount || 0), 0),
    };
  }, [filteredExpenseGroups]);

  const { total: totalExpenses, approved: totalApproved, pending: totalPending, rejected: totalRejected } = totals;

  if (isLoading) {
    return <FullPageLoading text="جاري تحميل المصروفات..." />;
  }

  if (isMobile) {
    return (
      <div className="space-y-4">
        {/* Summary Cards */}
        <div className="grid grid-cols-2 gap-2">
          <Card className="bg-gray-800/60 border-gray-700/50">
            <CardContent className="p-3">
              <div className="text-xs text-gray-400 mb-1">الإجمالي</div>
              <div className="text-lg font-bold text-red-400">{formatCurrency(totalExpenses)} د.ع</div>
            </CardContent>
          </Card>
          <Card className="bg-gray-800/60 border-gray-700/50">
            <CardContent className="p-3">
              <div className="text-xs text-gray-400 mb-1">المعتمدة</div>
              <div className="text-lg font-bold text-green-400">{formatCurrency(totalApproved)} د.ع</div>
            </CardContent>
          </Card>
          <Card className="bg-gray-800/60 border-gray-700/50">
            <CardContent className="p-3">
              <div className="text-xs text-gray-400 mb-1">قيد المراجعة</div>
              <div className="text-lg font-bold text-yellow-400">{formatCurrency(totalPending)} د.ع</div>
            </CardContent>
          </Card>
          <Card className="bg-gray-800/60 border-gray-700/50">
            <CardContent className="p-3">
              <div className="text-xs text-gray-400 mb-1">العدد</div>
              <div className="text-lg font-bold text-blue-400">
                {expenseGroups.reduce((sum: number, group: any) => sum + group.expenses.length, 0)}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Status Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide -mx-4 px-4">
          <button
            onClick={() => setStatusFilter('all')}
            className={`px-4 py-2 font-medium text-sm rounded-full whitespace-nowrap transition-colors touch-target min-h-[44px] flex-shrink-0 ${
              statusFilter === 'all'
                ? 'bg-primary text-white'
                : 'bg-gray-800 text-gray-300'
            }`}
          >
            الكل ({statusCounts.all})
          </button>
          <button
            onClick={() => setStatusFilter('pending')}
            className={`px-4 py-2 font-medium text-sm rounded-full whitespace-nowrap transition-colors relative touch-target min-h-[44px] flex-shrink-0 ${
              statusFilter === 'pending'
                ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
                : 'bg-gray-800 text-gray-300'
            }`}
          >
            قيد المراجعة ({statusCounts.pending})
            {statusCounts.pending > 0 && (
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-yellow-500 rounded-full"></span>
            )}
          </button>
          <button
            onClick={() => setStatusFilter('approved')}
            className={`px-4 py-2 font-medium text-sm rounded-full whitespace-nowrap transition-colors touch-target min-h-[44px] flex-shrink-0 ${
              statusFilter === 'approved'
                ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                : 'bg-gray-800 text-gray-300'
            }`}
          >
            المعتمدة ({statusCounts.approved})
          </button>
          <button
            onClick={() => setStatusFilter('rejected')}
            className={`px-4 py-2 font-medium text-sm rounded-full whitespace-nowrap transition-colors touch-target min-h-[44px] flex-shrink-0 ${
              statusFilter === 'rejected'
                ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                : 'bg-gray-800 text-gray-300'
            }`}
          >
            المرفوضة ({statusCounts.rejected})
          </button>
        </div>

        {/* Expense Groups by Building */}
        {filteredExpenseGroups.length === 0 ? (
          <Card className="bg-gray-800/60 border-gray-700/50">
            <CardContent className="p-8 text-center">
              <DollarSign className="w-16 h-16 mx-auto mb-4 text-gray-500" />
              <h3 className="text-base font-semibold text-white mb-2">
                {statusFilter === 'all' ? 'لا توجد مصروفات' : `لا توجد مصروفات ${statusFilter === 'pending' ? 'قيد المراجعة' : statusFilter === 'approved' ? 'معتمدة' : 'مرفوضة'}`}
              </h3>
              <p className="text-sm text-gray-400">
                {statusFilter === 'all' 
                  ? 'لا توجد مصروفات مسجلة لهذا المحصل'
                  : 'لا توجد مصروفات تطابق الفلتر المحدد'}
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {filteredExpenseGroups.map((group: any) => (
              <Card key={group.building_id} className="bg-gray-800/60 border-gray-700/50 overflow-hidden">
                <button
                  onClick={() => toggleBuilding(group.building_id)}
                  className="w-full p-4 bg-gray-700/50 hover:bg-gray-700 transition-colors flex items-center justify-between touch-target"
                >
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <Building2 className="w-5 h-5 text-primary flex-shrink-0" />
                    <div className="text-right flex-1 min-w-0">
                      <h3 className="font-semibold text-white truncate">{group.building_name_ar}</h3>
                      <p className="text-xs text-gray-400">
                        {group.expenses.length} مصروف • {formatCurrency(group.total_amount)} د.ع
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <div className="text-right">
                      <div className="text-xs text-gray-400">معتمد</div>
                      <div className="text-sm font-semibold text-green-400">
                        {formatCurrency(group.approved_amount)}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-gray-400">قيد المراجعة</div>
                      <div className="text-sm font-semibold text-yellow-400">
                        {formatCurrency(group.pending_amount)}
                      </div>
                    </div>
                    <span className="text-gray-400 text-lg">
                      {expandedBuildings.has(group.building_id) ? '▼' : '▶'}
                    </span>
                  </div>
                </button>

                {expandedBuildings.has(group.building_id) && (
                  <div className="border-t border-gray-700 divide-y divide-gray-700">
                    {group.expenses.map((expense: ExpenseReceipt) => (
                      <div 
                        key={expense.id} 
                        className={`p-4 transition-colors ${
                          expense.status === 'pending' 
                            ? 'bg-yellow-500/10 border-r-4 border-yellow-400' 
                            : ''
                        }`}
                      >
                        <div className="space-y-3">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-2 flex-wrap">
                                {getStatusBadge(expense.status)}
                                <span className="font-bold text-lg text-white">
                                  {formatCurrency(expense.amount)} د.ع
                                </span>
                              </div>
                              <p className="text-xs text-gray-400 mb-2">
                                {formatDate(expense.created_at)}
                              </p>
                              {expense.description_ar && (
                                <p className="text-sm text-gray-300 mb-2">{expense.description_ar}</p>
                              )}
                              {expense.review_notes && (
                                <div className="mt-2 p-2 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                                  <p className="text-xs font-semibold text-blue-300 mb-1">ملاحظات المراجعة:</p>
                                  <p className="text-xs text-blue-200">{expense.review_notes}</p>
                                </div>
                              )}
                              {expense.reviewed_at && (
                                <p className="text-xs text-gray-500 mt-2">
                                  تمت المراجعة في: {formatDate(expense.reviewed_at)}
                                </p>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-2 pt-2 border-t border-gray-700">
                            {expense.status === 'pending' && (
                              <>
                                <Button
                                  size="sm"
                                  onClick={(e) => handleQuickApprove(expense.id, e)}
                                  disabled={approveMutation.isPending || rejectMutation.isPending}
                                  className="flex-1 bg-green-700 hover:bg-green-800 text-white text-xs h-10 touch-target font-bold shadow-md hover:shadow-lg transition-all"
                                >
                                  <CheckCircle className="w-4 h-4 ml-1" />
                                  موافقة
                                </Button>
                                <Button
                                  size="sm"
                                  onClick={(e) => handleQuickReject(expense.id, e)}
                                  disabled={approveMutation.isPending || rejectMutation.isPending}
                                  className="flex-1 bg-red-700 hover:bg-red-800 text-white text-xs h-10 touch-target font-bold shadow-md hover:shadow-lg transition-all"
                                >
                                  <XCircle className="w-4 h-4 ml-1" />
                                  رفض
                                </Button>
                              </>
                            )}
                            {expense.receipt_file_url && (
                              <Button
                                onClick={() => {
                                  const expenseWithCollector: ExpenseReceiptWithCollector = {
                                    ...expense,
                                    collector: { id: collectorId, name: '' },
                                  };
                                  setSelectedExpense(expenseWithCollector);
                                }}
                                variant="outline"
                                size="sm"
                                className="h-10 w-10 p-0 border-gray-600 text-gray-300 hover:bg-gray-700 touch-target"
                                title="عرض التفاصيل"
                              >
                                <Eye className="w-5 h-5" />
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            ))}
          </div>
        )}

        {/* Expense Approval Modal */}
        {selectedExpense && (
          <ExpenseApprovalModal
            expense={selectedExpense}
            collectorId={collectorId}
            onClose={() => setSelectedExpense(null)}
          />
        )}

        {/* Approval Confirmation Dialog */}
        <ConfirmationDialog
          isOpen={approvalDialog.isOpen}
          onClose={() => setApprovalDialog({ isOpen: false, expenseId: null, action: null })}
          onConfirm={handleConfirmApproval}
          title={approvalDialog.action === 'approve' ? 'تأكيد الموافقة على المصروف' : 'تأكيد رفض المصروف'}
          description={
            approvalDialog.action === 'approve'
              ? `هل أنت متأكد من الموافقة على هذا المصروف؟${getExpenseForDialog() ? `\nالمبلغ: ${formatCurrency(getExpenseForDialog()?.amount)} د.ع` : ''}`
              : `هل أنت متأكد من رفض هذا المصروف؟${getExpenseForDialog() ? `\nالمبلغ: ${formatCurrency(getExpenseForDialog()?.amount)} د.ع` : ''}`
          }
          confirmText={approvalDialog.action === 'approve' ? 'موافقة' : 'رفض'}
          cancelText="إلغاء"
          variant={approvalDialog.action === 'approve' ? 'success' : 'destructive'}
          isLoading={approveMutation.isPending || rejectMutation.isPending}
        />
      </div>
    );
  }

  // Desktop Layout
  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-4 bg-red-50 border-red-200">
          <div className="text-sm text-red-700 mb-1">إجمالي المصروفات</div>
          <div className="text-2xl font-bold text-red-900">{formatCurrency(totalExpenses)} دينار</div>
        </Card>
        <Card className="p-4 bg-green-50 border-green-200">
          <div className="text-sm text-green-700 mb-1">المعتمدة</div>
          <div className="text-2xl font-bold text-green-900">{formatCurrency(totalApproved)} دينار</div>
        </Card>
        <Card className="p-4 bg-yellow-50 border-yellow-200">
          <div className="text-sm text-yellow-700 mb-1">قيد المراجعة</div>
          <div className="text-2xl font-bold text-yellow-900">{formatCurrency(totalPending)} دينار</div>
        </Card>
        <Card className="p-4 bg-blue-50 border-blue-200">
          <div className="text-sm text-blue-700 mb-1">عدد المصروفات</div>
          <div className="text-2xl font-bold text-blue-900">
            {expenseGroups.reduce((sum: number, group: any) => sum + group.expenses.length, 0)}
          </div>
        </Card>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-gray-200">
        <button
          onClick={() => setStatusFilter('all')}
          className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors ${
            statusFilter === 'all'
              ? 'border-primary text-primary'
              : 'border-transparent text-gray-600 hover:text-gray-900'
          }`}
        >
          الكل ({statusCounts.all})
        </button>
        <button
          onClick={() => setStatusFilter('pending')}
          className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors relative ${
            statusFilter === 'pending'
              ? 'border-yellow-500 text-yellow-700'
              : 'border-transparent text-gray-600 hover:text-gray-900'
          }`}
        >
          قيد المراجعة ({statusCounts.pending})
          {statusCounts.pending > 0 && (
            <span className="absolute -top-1 -right-1 w-2 h-2 bg-yellow-500 rounded-full"></span>
          )}
        </button>
        <button
          onClick={() => setStatusFilter('approved')}
          className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors ${
            statusFilter === 'approved'
              ? 'border-green-500 text-green-700'
              : 'border-transparent text-gray-600 hover:text-gray-900'
          }`}
        >
          المعتمدة ({statusCounts.approved})
        </button>
        <button
          onClick={() => setStatusFilter('rejected')}
          className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors ${
            statusFilter === 'rejected'
              ? 'border-red-500 text-red-700'
              : 'border-transparent text-gray-600 hover:text-gray-900'
          }`}
        >
          المرفوضة ({statusCounts.rejected})
        </button>
      </div>

      {/* Expense Groups by Building */}
      {filteredExpenseGroups.length === 0 ? (
        <Card className="p-12 text-center">
          <DollarSign className="w-16 h-16 mx-auto mb-4 text-gray-300" />
          <h3 className="text-lg font-semibold text-gray-800 mb-2">
            {statusFilter === 'all' ? 'لا توجد مصروفات' : `لا توجد مصروفات ${statusFilter === 'pending' ? 'قيد المراجعة' : statusFilter === 'approved' ? 'معتمدة' : 'مرفوضة'}`}
          </h3>
          <p className="text-gray-600">
            {statusFilter === 'all' 
              ? 'لا توجد مصروفات مسجلة لهذا المحصل'
              : 'لا توجد مصروفات تطابق الفلتر المحدد'}
          </p>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredExpenseGroups.map((group: any) => (
            <Card key={group.building_id} className="overflow-hidden">
              <button
                onClick={() => toggleBuilding(group.building_id)}
                className="w-full p-4 bg-gray-50 hover:bg-gray-100 transition-colors flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <Building2 className="w-5 h-5 text-primary" />
                  <div className="text-right">
                    <h3 className="font-semibold text-gray-900">{group.building_name_ar}</h3>
                    <p className="text-sm text-gray-600">
                      {group.expenses.length} مصروف • إجمالي: {formatCurrency(group.total_amount)} دينار
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className="text-sm text-gray-600">معتمد</div>
                    <div className="font-semibold text-green-700">
                      {formatCurrency(group.approved_amount)} دينار
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-gray-600">قيد المراجعة</div>
                    <div className="font-semibold text-yellow-700">
                      {formatCurrency(group.pending_amount)} دينار
                    </div>
                  </div>
                  <span className="text-gray-400">
                    {expandedBuildings.has(group.building_id) ? '▼' : '▶'}
                  </span>
                </div>
              </button>

              {expandedBuildings.has(group.building_id) && (
                <div className="border-t border-gray-200 divide-y divide-gray-100">
                  {group.expenses.map((expense: ExpenseReceipt) => (
                    <div 
                      key={expense.id} 
                      className={`p-4 transition-colors ${
                        expense.status === 'pending' 
                          ? 'bg-yellow-50/50 hover:bg-yellow-50 border-r-4 border-yellow-400' 
                          : 'hover:bg-gray-50'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2 flex-wrap">
                            {getStatusBadge(expense.status)}
                            <span className="font-bold text-lg text-gray-900">
                              {formatCurrency(expense.amount)} دينار
                            </span>
                            <span className="text-sm text-gray-500">
                              {formatDate(expense.created_at)}
                            </span>
                          </div>
                          {expense.description_ar && (
                            <p className="text-sm text-gray-700 mb-2 font-medium">{expense.description_ar}</p>
                          )}
                          {expense.review_notes && (
                            <div className="mt-2 p-2 bg-blue-50 border border-blue-200 rounded-lg">
                              <p className="text-xs font-semibold text-blue-900 mb-1">ملاحظات المراجعة:</p>
                              <p className="text-xs text-blue-800">{expense.review_notes}</p>
                            </div>
                          )}
                          {expense.reviewed_at && (
                            <p className="text-xs text-gray-500 mt-2">
                              تمت المراجعة في: {formatDate(expense.reviewed_at)}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          {expense.status === 'pending' && (
                            <>
                              <Button
                                size="sm"
                                onClick={(e) => handleQuickApprove(expense.id, e)}
                                disabled={approveMutation.isPending || rejectMutation.isPending}
                                className="bg-green-600 hover:bg-green-700 text-white text-xs px-3 py-1.5 h-auto"
                                title="موافقة سريعة"
                              >
                                <CheckCircle className="w-3.5 h-3.5 ml-1" />
                                موافقة
                              </Button>
                              <Button
                                size="sm"
                                onClick={(e) => handleQuickReject(expense.id, e)}
                                disabled={approveMutation.isPending || rejectMutation.isPending}
                                className="bg-red-600 hover:bg-red-700 text-white text-xs px-3 py-1.5 h-auto"
                                title="رفض سريع"
                              >
                                <XCircle className="w-3.5 h-3.5 ml-1" />
                                رفض
                              </Button>
                            </>
                          )}
                          {expense.receipt_file_url && (
                            <button
                              onClick={() => {
                                // Convert ExpenseReceipt to ExpenseReceiptWithCollector
                                const expenseWithCollector: ExpenseReceiptWithCollector = {
                                  ...expense,
                                  collector: { id: collectorId, name: '' }, // Will be populated by modal if needed
                                };
                                setSelectedExpense(expenseWithCollector);
                              }}
                              className="p-2 hover:bg-gray-200 rounded-lg transition-colors border border-gray-300"
                              title="عرض التفاصيل والاعتماد"
                            >
                              <Eye className="w-5 h-5 text-gray-700" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      {/* Expense Approval Modal */}
      {selectedExpense && (
        <ExpenseApprovalModal
          expense={selectedExpense}
          collectorId={collectorId}
          onClose={() => setSelectedExpense(null)}
        />
      )}

      {/* Approval Confirmation Dialog */}
      <ConfirmationDialog
        isOpen={approvalDialog.isOpen}
        onClose={() => setApprovalDialog({ isOpen: false, expenseId: null, action: null })}
        onConfirm={handleConfirmApproval}
        title={approvalDialog.action === 'approve' ? 'تأكيد الموافقة على المصروف' : 'تأكيد رفض المصروف'}
        description={
          approvalDialog.action === 'approve'
            ? `هل أنت متأكد من الموافقة على هذا المصروف؟${getExpenseForDialog() ? `\nالمبلغ: ${formatCurrency(getExpenseForDialog()?.amount)} د.ع` : ''}`
            : `هل أنت متأكد من رفض هذا المصروف؟${getExpenseForDialog() ? `\nالمبلغ: ${formatCurrency(getExpenseForDialog()?.amount)} د.ع` : ''}`
        }
        confirmText={approvalDialog.action === 'approve' ? 'موافقة' : 'رفض'}
        cancelText="إلغاء"
        variant={approvalDialog.action === 'approve' ? 'success' : 'destructive'}
        isLoading={approveMutation.isPending || rejectMutation.isPending}
      />
    </div>
  );
}

