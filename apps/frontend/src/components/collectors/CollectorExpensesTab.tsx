'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { collectorApi, expenseApi } from '../../lib/api';
import { Card, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { 
  Building2, 
  DollarSign, 
  CheckCircle, 
  XCircle, 
  Clock, 
  Eye, 
  TrendingUp,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Image as ImageIcon
} from 'lucide-react';
import { FullPageLoading } from '../ui/UnifiedLoadingSystem';
import { ExpenseReceipt, ExpenseReceiptWithCollector } from '../../types';
import ExpenseApprovalModal from './ExpenseApprovalModal';
import { toast } from 'sonner';
import { useMutation } from '@tanstack/react-query';
import { useIsMobile } from '../../hooks/useMediaQuery';
import { useSocket } from '../../hooks/useSocket';
import { useAuth } from '../../hooks/useAuth';
import ConfirmationDialog from '../ui/confirmation-dialog';
import { 
  MetricTile, 
  SectionCard, 
  FilterChip, 
  AlertBanner,
  StatusPill,
  EmptyState
} from './design-primitives';
import { cn } from '../../lib/utils';
import { formatCurrency } from '../../utils/formatters';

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

    const unsubscribeExpenseCreated = on('expense_created', (data: any) => {
      if (isAdmin || data.collector_id === collectorId) {
        const targetCollectorId = isAdmin ? data.collector_id : collectorId;
        queryClient.invalidateQueries({ queryKey: ['collector-expenses', targetCollectorId] });
      }
    });

    const unsubscribeExpenseApproved = on('expense_approved', (data: any) => {
      if (isAdmin || data.collector_id === collectorId) {
        const targetCollectorId = isAdmin ? data.collector_id : collectorId;
        queryClient.invalidateQueries({ queryKey: ['collector-expenses', targetCollectorId] });
      }
    });

    const unsubscribeExpenseRejected = on('expense_rejected', (data: any) => {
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
          <StatusPill tone="success">
            <CheckCircle className="w-3 h-3" />
            معتمد
          </StatusPill>
        );
      case 'rejected':
        return (
          <StatusPill tone="danger">
            <XCircle className="w-3 h-3" />
            مرفوض
          </StatusPill>
        );
      default:
        return (
          <StatusPill tone="warning" pulse>
            <Clock className="w-3 h-3" />
            قيد المراجعة
          </StatusPill>
        );
    }
  };

  // Filter expenses based on status and month/year
  const filteredExpenseGroups = useMemo(() => {
    let filtered = expenseGroups;

    if (month && year) {
      filtered = expenseGroups.map((group: any) => ({
        ...group,
        expenses: group.expenses.filter((expense: ExpenseReceipt) => {
          const expenseDate = new Date(expense.created_at);
          return expenseDate.getMonth() + 1 === month && expenseDate.getFullYear() === year;
        }),
      }));
    }

    if (statusFilter === 'all') {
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

  // Calculate counts for each status
  const statusCounts = useMemo(() => {
    const groupsToUse = (month && year) ? filteredExpenseGroups : expenseGroups;
    const allExpenses = groupsToUse.flatMap((group: any) => group.expenses);
    return {
      all: allExpenses.length,
      pending: allExpenses.filter((e: ExpenseReceipt) => e.status === 'pending').length,
      approved: allExpenses.filter((e: ExpenseReceipt) => e.status === 'approved').length,
      rejected: allExpenses.filter((e: ExpenseReceipt) => e.status === 'rejected').length,
    };
  }, [expenseGroups, filteredExpenseGroups, month, year]);

  // Calculate totals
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
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="space-y-4"
      >
        {/* Pending Banner */}
        <AnimatePresence>
          {statusCounts.pending > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
            >
              <Card className="bg-gradient-to-r from-amber-500/20 to-amber-500/10 border-amber-500/30">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center">
                      <AlertTriangle className="w-5 h-5 text-amber-400" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-amber-400">
                        {statusCounts.pending} مصروف بحاجة للمراجعة
                      </p>
                      <p className="text-xs text-amber-400/70">
                        إجمالي {formatCurrency(totalPending)} د.ع
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 gap-2">
          <Card className="bg-slate-800/60 border-slate-700/50">
            <CardContent className="p-3">
              <div className="text-[10px] text-slate-400 mb-1">الإجمالي</div>
              <div className="text-lg font-bold text-rose-400 tabular-nums">{formatCurrency(totalExpenses)} <span className="text-xs text-slate-400">د.ع</span></div>
            </CardContent>
          </Card>
          <Card className="bg-slate-800/60 border-slate-700/50">
            <CardContent className="p-3">
              <div className="text-[10px] text-slate-400 mb-1">المعتمدة</div>
              <div className="text-lg font-bold text-emerald-400 tabular-nums">{formatCurrency(totalApproved)} <span className="text-xs text-slate-400">د.ع</span></div>
            </CardContent>
          </Card>
          <Card className="bg-slate-800/60 border-slate-700/50">
            <CardContent className="p-3">
              <div className="text-[10px] text-slate-400 mb-1">قيد المراجعة</div>
              <div className="text-lg font-bold text-amber-400 tabular-nums">{formatCurrency(totalPending)} <span className="text-xs text-slate-400">د.ع</span></div>
            </CardContent>
          </Card>
          <Card className="bg-slate-800/60 border-slate-700/50">
            <CardContent className="p-3">
              <div className="text-[10px] text-slate-400 mb-1">العدد</div>
              <div className="text-lg font-bold text-slate-900 tabular-nums">
                {expenseGroups.reduce((sum: number, group: any) => sum + group.expenses.length, 0)}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Status Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide -mx-4 px-4">
          {[
            { key: 'all', label: 'الكل', count: statusCounts.all },
            { key: 'pending', label: 'قيد المراجعة', count: statusCounts.pending },
            { key: 'approved', label: 'المعتمدة', count: statusCounts.approved },
            { key: 'rejected', label: 'المرفوضة', count: statusCounts.rejected },
          ].map((filter) => (
            <button
              key={filter.key}
              onClick={() => setStatusFilter(filter.key as StatusFilter)}
              className={cn(
                'px-4 py-2 font-medium text-sm rounded-full whitespace-nowrap transition-colors min-h-[44px] flex-shrink-0',
                statusFilter === filter.key
                  ? filter.key === 'pending' 
                    ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                    : filter.key === 'approved'
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                    : filter.key === 'rejected'
                    ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                    : 'bg-violet-500 text-white'
                  : 'bg-slate-800 text-slate-300'
              )}
            >
              {filter.label} ({filter.count})
            </button>
          ))}
        </div>

        {/* Expense Groups by Building */}
        {filteredExpenseGroups.length === 0 ? (
          <Card className="bg-slate-800/60 border-slate-700/50">
            <CardContent className="p-8 text-center">
              <div className="w-16 h-16 rounded-2xl bg-slate-700/50 flex items-center justify-center mx-auto mb-4">
                <DollarSign className="w-8 h-8 text-slate-500" />
              </div>
              <h3 className="text-base font-semibold text-slate-900 mb-2">
                {statusFilter === 'all' ? 'لا توجد مصروفات' : `لا توجد مصروفات ${statusFilter === 'pending' ? 'قيد المراجعة' : statusFilter === 'approved' ? 'معتمدة' : 'مرفوضة'}`}
              </h3>
              <p className="text-sm text-slate-400">
                {statusFilter === 'all' 
                  ? 'لا توجد مصروفات مسجلة لهذا المحصل'
                  : 'لا توجد مصروفات تطابق الفلتر المحدد'}
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {filteredExpenseGroups.map((group: any) => (
              <Card key={group.building_id} className="bg-slate-800/60 border-slate-700/50 overflow-hidden">
                <button
                  onClick={() => toggleBuilding(group.building_id)}
                  className="w-full p-4 bg-slate-700/50 hover:bg-slate-700 transition-colors flex items-center justify-between"
                >
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-violet-500/20 flex items-center justify-center flex-shrink-0">
                      <Building2 className="w-5 h-5 text-violet-400" />
                    </div>
                    <div className="text-right flex-1 min-w-0">
                      <h3 className="font-semibold text-slate-900 truncate">{group.building_name_ar}</h3>
                      <p className="text-xs text-slate-400">
                        {group.expenses.length} مصروف • {formatCurrency(group.total_amount)} د.ع
                      </p>
                    </div>
                  </div>
                  {expandedBuildings.has(group.building_id) ? (
                    <ChevronUp className="w-5 h-5 text-slate-400" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-slate-400" />
                  )}
                </button>

                <AnimatePresence>
                  {expandedBuildings.has(group.building_id) && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="border-t border-slate-700 divide-y divide-slate-700"
                    >
                      {group.expenses.map((expense: ExpenseReceipt) => (
                        <div 
                          key={expense.id} 
                          className={cn(
                            'p-4 transition-colors',
                            expense.status === 'pending' && 'bg-amber-500/5 border-r-2 border-amber-400'
                          )}
                        >
                          <div className="space-y-3">
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-2 flex-wrap">
                                  {getStatusBadge(expense.status)}
                                  <span className="font-bold text-lg text-slate-900 tabular-nums">
                                    {formatCurrency(expense.amount)} د.ع
                                  </span>
                                </div>
                                <p className="text-xs text-slate-400 mb-2">
                                  {formatDate(expense.created_at)}
                                </p>
                                {expense.description_ar && (
                                  <p className="text-sm text-slate-300 mb-2">{expense.description_ar}</p>
                                )}
                              </div>
                            </div>
                            <div className="flex items-center gap-2 pt-2 border-t border-slate-700">
                              {expense.status === 'pending' && (
                                <>
                                  <Button
                                    size="sm"
                                    onClick={(e) => handleQuickApprove(expense.id, e)}
                                    disabled={approveMutation.isPending || rejectMutation.isPending}
                                    className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs h-10 font-bold"
                                  >
                                    <CheckCircle className="w-4 h-4 ml-1" />
                                    موافقة
                                  </Button>
                                  <Button
                                    size="sm"
                                    onClick={(e) => handleQuickReject(expense.id, e)}
                                    disabled={approveMutation.isPending || rejectMutation.isPending}
                                    className="flex-1 bg-rose-600 hover:bg-rose-700 text-white text-xs h-10 font-bold"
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
                                  className="h-10 w-10 p-0 border-slate-600 text-slate-300 hover:bg-slate-700"
                                >
                                  <Eye className="w-5 h-5" />
                                </Button>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </Card>
            ))}
          </div>
        )}

        {selectedExpense && (
          <ExpenseApprovalModal
            expense={selectedExpense}
            collectorId={collectorId}
            onClose={() => setSelectedExpense(null)}
          />
        )}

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
      </motion.div>
    );
  }

  // Desktop Layout
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      {/* Pending Banner */}
      <AnimatePresence>
        {statusCounts.pending > 0 && (
          <AlertBanner
            tone="warning"
            icon={<AlertTriangle className="w-5 h-5" />}
            title={`${statusCounts.pending} مصروف بحاجة للمراجعة`}
            description={`إجمالي المصروفات المعلقة: ${formatCurrency(totalPending)} دينار`}
            action={
              <Button
                size="sm"
                onClick={() => setStatusFilter('pending')}
                className="bg-amber-600 hover:bg-amber-700 text-white"
              >
                عرض المعلقة
              </Button>
            }
          />
        )}
      </AnimatePresence>

      {/* Summary Section */}
      <SectionCard
        title="ملخص المصروفات"
        description="رؤية سريعة لحجم المصروفات وحالتها"
        icon={<DollarSign className="w-5 h-5" />}
      >
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <MetricTile
            label="إجمالي المصروفات"
            value={`${formatCurrency(totalExpenses)} د.ع`}
            icon={<DollarSign className="w-5 h-5" />}
            tone="warning"
            size="sm"
          />
          <MetricTile
            label="المعتمدة"
            value={`${formatCurrency(totalApproved)} د.ع`}
            icon={<CheckCircle className="w-5 h-5" />}
            tone="success"
            size="sm"
          />
          <MetricTile
            label="قيد المراجعة"
            value={`${formatCurrency(totalPending)} د.ع`}
            icon={<Clock className="w-5 h-5" />}
            tone="info"
            size="sm"
          />
          <MetricTile
            label="عدد المصروفات"
            value={expenseGroups.reduce((sum: number, group: any) => sum + group.expenses.length, 0)}
            icon={<TrendingUp className="w-5 h-5" />}
            tone="accent"
            size="sm"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <FilterChip 
            active={statusFilter === 'all'} 
            onClick={() => setStatusFilter('all')}
            count={statusCounts.all}
          >
            الكل
          </FilterChip>
          <FilterChip 
            active={statusFilter === 'pending'} 
            onClick={() => setStatusFilter('pending')}
            count={statusCounts.pending}
          >
            قيد المراجعة
          </FilterChip>
          <FilterChip 
            active={statusFilter === 'approved'} 
            onClick={() => setStatusFilter('approved')}
            count={statusCounts.approved}
          >
            المعتمدة
          </FilterChip>
          <FilterChip 
            active={statusFilter === 'rejected'} 
            onClick={() => setStatusFilter('rejected')}
            count={statusCounts.rejected}
          >
            المرفوضة
          </FilterChip>
        </div>
      </SectionCard>

      {/* Expense Groups */}
      {filteredExpenseGroups.length === 0 ? (
        <EmptyState
          icon={<DollarSign className="w-10 h-10" />}
          title={statusFilter === 'all' ? 'لا توجد مصروفات' : `لا توجد مصروفات ${statusFilter === 'pending' ? 'قيد المراجعة' : statusFilter === 'approved' ? 'معتمدة' : 'مرفوضة'}`}
          description={statusFilter === 'all'
            ? 'لا توجد مصروفات مسجلة لهذا المحصل'
            : 'لا توجد مصروفات تطابق الفلتر المحدد'}
        />
      ) : (
        <div className="space-y-4">
          {filteredExpenseGroups.map((group: any) => (
            <SectionCard
              key={group.building_id}
              title={group.building_name_ar}
              icon={<Building2 className="w-5 h-5" />}
              description={`${group.expenses.length} مصروف • إجمالي ${formatCurrency(group.total_amount)} دينار`}
              collapsible
              defaultCollapsed={false}
            >
              {/* Building Summary */}
              <div className="flex items-center gap-4 mb-4 p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                <div className="text-right">
                  <p className="text-xs text-slate-500">معتمد</p>
                  <p className="font-semibold text-emerald-700 tabular-nums">{formatCurrency(group.approved_amount)} د.ع</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-500">قيد المراجعة</p>
                  <p className="font-semibold text-amber-700 tabular-nums">{formatCurrency(group.pending_amount)} د.ع</p>
                </div>
              </div>

              {/* Expenses List */}
              <div className="space-y-3">
                {group.expenses.map((expense: ExpenseReceipt) => (
                  <motion.div
                    key={expense.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={cn(
                      'p-4 rounded-xl border transition-all',
                      expense.status === 'pending'
                        ? 'bg-amber-50/50 border-amber-200'
                        : 'bg-white border-slate-200/80 hover:border-slate-300'
                    )}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3 flex-1">
                        {expense.receipt_file_url && (
                          <div className="w-16 h-16 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center overflow-hidden flex-shrink-0">
                            <img 
                              src={expense.receipt_file_url} 
                              alt="Receipt"
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                (e.target as HTMLImageElement).style.display = 'none';
                                (e.target as HTMLImageElement).nextElementSibling?.classList.remove('hidden');
                              }}
                            />
                            <ImageIcon className="w-6 h-6 text-slate-400 hidden" />
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-3 mb-2 flex-wrap">
                            {getStatusBadge(expense.status)}
                            <span className="font-bold text-lg text-slate-900 tabular-nums">
                              {formatCurrency(expense.amount)} دينار
                            </span>
                            <span className="text-sm text-slate-500">{formatDate(expense.created_at)}</span>
                          </div>
                          {expense.description_ar && (
                            <p className="text-sm text-slate-700 mb-2 font-medium">{expense.description_ar}</p>
                          )}
                          {expense.review_notes && (
                            <div className="mt-2 p-2.5 bg-slate-100 border border-slate-200 rounded-lg">
                              <p className="text-xs font-semibold text-slate-700 mb-1">ملاحظات المراجعة:</p>
                              <p className="text-xs text-slate-600">{expense.review_notes}</p>
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {expense.status === 'pending' && (
                          <>
                            <Button
                              size="sm"
                              onClick={(e) => handleQuickApprove(expense.id, e)}
                              disabled={approveMutation.isPending || rejectMutation.isPending}
                              className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs px-3"
                            >
                              <CheckCircle className="w-3.5 h-3.5 ml-1" />
                              موافقة
                            </Button>
                            <Button
                              size="sm"
                              onClick={(e) => handleQuickReject(expense.id, e)}
                              disabled={approveMutation.isPending || rejectMutation.isPending}
                              className="bg-rose-600 hover:bg-rose-700 text-white text-xs px-3"
                            >
                              <XCircle className="w-3.5 h-3.5 ml-1" />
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
                            className="h-8 w-8 p-0 hover:bg-violet-50 hover:border-violet-200"
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </SectionCard>
          ))}
        </div>
      )}

      {selectedExpense && (
        <ExpenseApprovalModal
          expense={selectedExpense}
          collectorId={collectorId}
          onClose={() => setSelectedExpense(null)}
        />
      )}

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
    </motion.div>
  );
}
