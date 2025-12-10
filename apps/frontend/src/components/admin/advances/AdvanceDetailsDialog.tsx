'use client';

import { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { X, DollarSign, Calendar, FileText, CheckCircle2, Clock, Receipt } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { advanceApi, advanceReceiptApi } from '@/lib/api';
import { OwnerAdvance, OwnerAdvanceSettlement, OwnerAdvanceReceipt } from '@/types';
import { formatCurrency } from '@/utils/formatters';
import { toast } from 'sonner';
import SettleAdvanceDialog from './SettleAdvanceDialog';
import LoanCreationReceipt from '@/components/advances/LoanCreationReceipt';
import DeductionReceipt from '@/components/advances/DeductionReceipt';

interface AdvanceDetailsDialogProps {
  advance: OwnerAdvance;
  open: boolean;
  onClose: () => void;
  onUpdate: () => void;
}

export default function AdvanceDetailsDialog({ advance, open, onClose, onUpdate }: AdvanceDetailsDialogProps) {
  const [isSettleDialogOpen, setIsSettleDialogOpen] = useState(false);
  const [selectedReceipt, setSelectedReceipt] = useState<OwnerAdvanceReceipt | null>(null);

  // Fetch settlements
  const { data: settlements = [], refetch: refetchSettlements } = useQuery<OwnerAdvanceSettlement[]>({
    queryKey: ['advance-settlements', advance.id],
    queryFn: () => advanceApi.getSettlements(advance.id),
    enabled: open,
  });

  // Fetch receipts
  const { data: receipts = [] } = useQuery<OwnerAdvanceReceipt[]>({
    queryKey: ['advance-receipts', advance.id],
    queryFn: () => advanceReceiptApi.getByAdvance(advance.id),
    enabled: open,
  });

  const [autoDeductUI, setAutoDeductUI] = useState(advance.auto_deduct);

  useEffect(() => {
    setAutoDeductUI(advance.auto_deduct);
  }, [advance.auto_deduct]);

  // Toggle auto-deduct mutation with optimistic update
  const toggleAutoDeductMutation = useMutation({
    mutationFn: (nextValue: boolean) => advanceApi.update(advance.id, { auto_deduct: nextValue }),
    onMutate: async (nextValue: boolean) => {
      const previous = autoDeductUI;
      setAutoDeductUI(nextValue);
      return { previous };
    },
    onSuccess: () => {
      toast.success('تم تحديث الإعدادات بنجاح');
      onUpdate();
      refetchSettlements();
    },
    onError: (error: any, _variables, context: any) => {
      if (context?.previous !== undefined) {
        setAutoDeductUI(context.previous);
      } else {
        setAutoDeductUI(advance.auto_deduct);
      }
      toast.error(error.response?.data?.message_ar || 'فشل في تحديث الإعدادات');
    },
  });

  const getStatusBadge = (status: string) => {
    const styles = {
      pending: 'bg-yellow-100 text-yellow-700 border-yellow-200',
      partially_settled: 'bg-blue-100 text-blue-700 border-blue-200',
      fully_settled: 'bg-green-100 text-green-700 border-green-200',
    };
    const labels = {
      pending: 'معلق',
      partially_settled: 'مسدد جزئياً',
      fully_settled: 'مسدد كلياً',
    };
    return (
      <span className={`px-3 py-1.5 rounded-lg text-sm font-medium border ${styles[status as keyof typeof styles] || styles.pending}`}>
        {labels[status as keyof typeof labels] || status}
      </span>
    );
  };

  if (!open) return null;

  const totalPaid = advance.amount - advance.remaining_balance;
  const progressPercentage = (totalPaid / advance.amount) * 100;

  return (
    <>
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <Card className="w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-white border-gray-300">
          <div className="p-6">
            {/* Header */}
            <div className="flex justify-between items-center mb-6 pb-4 border-b border-gray-200">
              <h2 className="text-2xl font-bold text-gray-900">تفاصيل السلفة</h2>
              <div className="flex gap-3">
                {advance.status !== 'fully_settled' && (
                  <button
                    onClick={() => setIsSettleDialogOpen(true)}
                    className="inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-[#10B981] to-[#059669] rounded-lg shadow-sm hover:shadow-md transition-all duration-200 hover:scale-105"
                  >
                    <DollarSign className="h-4 w-4 ml-1.5" />
                    <span>تسديد</span>
                  </button>
                )}
                <button
                  onClick={onClose}
                  className="inline-flex items-center justify-center w-9 h-9 text-gray-500 bg-gray-100 rounded-lg hover:bg-gray-200 hover:text-gray-700 transition-all duration-200 hover:scale-105"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

          <div className="space-y-6">
            {/* Auto-deduct Settings - Enhanced Design */}
            <div className="relative bg-gradient-to-br from-white via-gray-50/30 to-gray-100/50 border border-gray-200/60 rounded-2xl px-6 py-4 shadow-lg shadow-gray-100/50 backdrop-blur-sm">
              {/* Subtle background pattern */}
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(0,0,0,0.04)_1px,transparent_0)] bg-[size:18px_18px] rounded-2xl pointer-events-none"></div>

              <div className="relative flex items-center justify-between gap-6">
                <div className="flex items-center gap-4">
                  {/* Enhanced status indicator */}
                  <div className="relative">
                    <div className={`w-3 h-3 rounded-full transition-all duration-500 ${
                      autoDeductUI
                        ? 'bg-gradient-to-br from-emerald-400 to-emerald-600 shadow-emerald-200 shadow-lg animate-pulse'
                        : 'bg-gradient-to-br from-gray-300 to-gray-400 shadow-gray-200 shadow-md'
                    }`} />
                    {autoDeductUI && (
                      <div className="absolute inset-0 w-3 h-3 rounded-full bg-emerald-400 animate-ping opacity-40"></div>
                    )}
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-bold text-gray-800 leading-tight">الخصم التلقائي</span>
                    <span className="text-xs text-gray-500 leading-tight">تفعيل الخصم التلقائي من الإيجارات</span>
                  </div>
                </div>

                {/* Enhanced Toggle Button */}
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => toggleAutoDeductMutation.mutate(!autoDeductUI)}
                    disabled={toggleAutoDeductMutation.isPending || advance.status === 'fully_settled'}
                    className={`
                      group relative inline-flex h-8 w-16 items-center rounded-full transition-all duration-300 ease-out transform overflow-hidden
                      ${autoDeductUI
                        ? 'bg-gradient-to-r from-emerald-400 via-emerald-500 to-emerald-600 shadow-emerald-200 shadow-xl hover:shadow-emerald-300 hover:shadow-2xl'
                        : 'bg-gradient-to-r from-gray-200 via-gray-300 to-gray-400 shadow-gray-200 shadow-lg hover:shadow-gray-300 hover:shadow-xl'
                      }
                      ${toggleAutoDeductMutation.isPending || advance.status === 'fully_settled'
                        ? 'opacity-60 cursor-not-allowed scale-95'
                        : 'cursor-pointer hover:scale-105 active:scale-95'
                      }
                      focus:outline-none focus:ring-4 focus:ring-emerald-200 focus:ring-opacity-50
                    `}
                  >
                    {/* Toggle knob with enhanced styling */}
                    <span
                      className={`
                        relative inline-flex h-6 w-6 transform rounded-full bg-white shadow-md transition-all duration-300 ease-out
                        ${autoDeductUI ? 'translate-x-16' : 'translate-x-0'}
                        group-hover:shadow-lg
                      `}
                    >
                      {/* Inner glow effect */}
                      <span className={`absolute inset-0 rounded-full transition-opacity duration-300 ${
                        autoDeductUI ? 'bg-emerald-200/60 opacity-40' : 'bg-gray-200/60 opacity-30'
                      }`} />
                    </span>
                  </button>

                  {/* Enhanced status badge */}
                  <div className={`relative px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-300 ${
                    autoDeductUI
                      ? 'bg-gradient-to-r from-emerald-50 to-green-50 text-emerald-700 border border-emerald-200/50 shadow-emerald-100 shadow-sm'
                      : 'bg-gradient-to-r from-gray-50 to-gray-100 text-gray-600 border border-gray-200/50 shadow-gray-100 shadow-sm'
                  }`}>
                    <span className="flex items-center gap-1.5">
                      {autoDeductUI ? (
                        <>
                          <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></div>
                          مفعّل
                        </>
                      ) : (
                        <>
                          <div className="w-1.5 h-1.5 bg-gray-400 rounded-full"></div>
                          معطّل
                        </>
                      )}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Financial Summary Cards */}
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-5">
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">المبلغ الإجمالي</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatCurrency(advance.amount)}
                </p>
                <p className="text-sm text-gray-500 mt-1">IQD</p>
              </div>
              <div className="bg-green-50 border border-green-200 rounded-lg p-5">
                <p className="text-xs font-medium text-green-700 uppercase tracking-wide mb-2">المبلغ المسدد</p>
                <p className="text-2xl font-bold text-green-700">
                  {formatCurrency(totalPaid)}
                </p>
                <p className="text-sm text-green-600 mt-1">IQD</p>
              </div>
              <div className="bg-red-50 border border-red-200 rounded-lg p-5">
                <p className="text-xs font-medium text-red-700 uppercase tracking-wide mb-2">المبلغ المتبقي</p>
                <p className="text-2xl font-bold text-red-700">
                  {formatCurrency(advance.remaining_balance)}
                </p>
                <p className="text-sm text-red-600 mt-1">IQD</p>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-gray-700">نسبة التسديد</span>
                <span className="text-sm font-bold text-gray-900">{progressPercentage.toFixed(1)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-[#10B981] to-[#059669] h-full transition-all duration-500 rounded-full"
                  style={{ width: `${Math.min(progressPercentage, 100)}%` }}
                />
              </div>
            </div>

            {/* Status and Date Info */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Calendar className="h-4 w-4 text-gray-500" />
                  <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">تاريخ السلفة</span>
                </div>
                <p className="text-base font-semibold text-gray-900">
                  {new Date(advance.transaction_date).toLocaleDateString('ar-IQ', { 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })}
                </p>
              </div>
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle2 className="h-4 w-4 text-gray-500" />
                  <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">الحالة</span>
                </div>
                {getStatusBadge(advance.status)}
              </div>
            </div>

            {/* Notes */}
            {advance.notes_ar && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <FileText className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="text-xs font-medium text-blue-700 uppercase tracking-wide mb-1">ملاحظات</p>
                    <p className="text-sm text-gray-700 leading-relaxed">{advance.notes_ar}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Receipts Section */}
            {receipts.length > 0 && (
              <div className="border-t border-gray-200 pt-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <Receipt className="h-5 w-5 text-gray-600" />
                  الإيصالات ({receipts.length})
                </h3>
                <div className="space-y-2 mb-4">
                  {receipts.map((receipt) => (
                    <button
                      key={receipt.id}
                      onClick={() => setSelectedReceipt(receipt)}
                      className="w-full text-right p-3 bg-gray-50 border border-gray-200 rounded-lg hover:bg-gray-100 transition-colors"
                    >
                      <div className="flex justify-between items-center">
                        <div>
                          <p className="font-medium text-gray-900">
                            {receipt.receipt_type === 'loan_creation' ? 'إيصال إنشاء سلفة' : 'إيصال خصم سلفة'}
                          </p>
                          <p className="text-sm text-gray-500">{receipt.receipt_number}</p>
                        </div>
                        <Receipt className="h-5 w-5 text-gray-400" />
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Settlement History */}
            {settlements.length > 0 && (
              <div className="border-t border-gray-200 pt-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <Clock className="h-5 w-5 text-gray-600" />
                  سجل التسديدات ({settlements.length})
                </h3>
                <div className="space-y-3">
                  {settlements.map((settlement, index) => (
                    <div
                      key={settlement.id}
                      className="relative bg-white border border-gray-200/60 rounded-xl p-5 hover:shadow-lg hover:shadow-gray-100/50 transition-all duration-300 hover:border-gray-300/60 hover:-translate-y-0.5"
                    >
                      {/* Enhanced Timeline connector */}
                      {index < settlements.length - 1 && (
                        <div className="absolute right-[42px] top-[60px] w-1 h-[calc(100%+8px)] bg-gradient-to-b from-gray-200 via-gray-300 to-gray-200 rounded-full shadow-inner">
                          {/* Animated pulse effect */}
                          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-gray-400/30 to-transparent rounded-full animate-pulse"></div>
                          {/* Decorative dots */}
                          <div className="absolute top-2 left-1/2 transform -translate-x-1/2 w-1 h-1 bg-gray-400 rounded-full opacity-60"></div>
                          <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 w-1 h-1 bg-gray-400 rounded-full opacity-60"></div>
                        </div>
                      )}

                      <div className="flex items-start gap-5">
                        {/* Enhanced Timeline dot */}
                        <div className={`relative flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center shadow-lg transition-all duration-300 hover:scale-110 ${
                          settlement.settlement_type === 'auto'
                            ? 'bg-gradient-to-br from-blue-100 to-blue-200 text-blue-700 border-2 border-blue-300 shadow-blue-200/50'
                            : 'bg-gradient-to-br from-emerald-100 to-emerald-200 text-emerald-700 border-2 border-emerald-300 shadow-emerald-200/50'
                        }`}>
                          {/* Inner glow effect */}
                          <div className={`absolute inset-1 rounded-full ${
                            settlement.settlement_type === 'auto'
                              ? 'bg-blue-50'
                              : 'bg-emerald-50'
                          }`}></div>
                          <DollarSign className="relative h-5 w-5 z-10" />
                          {/* Subtle pulse animation */}
                          <div className={`absolute inset-0 rounded-full animate-ping opacity-20 ${
                            settlement.settlement_type === 'auto'
                              ? 'bg-blue-400'
                              : 'bg-emerald-400'
                          }`}></div>
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-4 mb-2">
                            <div>
                              <p className="text-lg font-bold text-gray-900">
                                {formatCurrency(settlement.settled_amount)} <span className="text-sm font-normal text-gray-500">IQD</span>
                              </p>
                              <p className="text-sm text-gray-600 mt-1">
                                {new Date(settlement.settled_date).toLocaleDateString('ar-IQ', { 
                                  year: 'numeric', 
                                  month: 'long', 
                                  day: 'numeric' 
                                })}
                              </p>
                            </div>
                            <span className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap ${
                              settlement.settlement_type === 'auto' 
                                ? 'bg-blue-100 text-blue-700 border border-blue-200' 
                                : 'bg-green-100 text-green-700 border border-green-200'
                            }`}>
                              {settlement.settlement_type === 'auto' ? 'تسديد تلقائي' : 'تسديد يدوي'}
                            </span>
                          </div>
                          {settlement.notes_ar && (
                            <p className="text-sm text-gray-600 bg-gray-50 rounded p-2 mt-2">
                              {settlement.notes_ar}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>
        </div>
      </Card>
    </div>

      {/* Settle Dialog */}
      <SettleAdvanceDialog
        advance={advance}
        open={isSettleDialogOpen}
        onClose={() => setIsSettleDialogOpen(false)}
        onSuccess={() => {
          refetchSettlements();
          onUpdate();
          setIsSettleDialogOpen(false);
        }}
      />

      {/* Receipt Modals */}
      {selectedReceipt && selectedReceipt.receipt_type === 'loan_creation' && (
        <LoanCreationReceipt
          receipt={selectedReceipt}
          onClose={() => setSelectedReceipt(null)}
        />
      )}
      {selectedReceipt && selectedReceipt.receipt_type === 'deduction' && (
        <DeductionReceipt
          receipt={selectedReceipt}
          onClose={() => setSelectedReceipt(null)}
        />
      )}
    </>
  );
}

