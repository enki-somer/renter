'use client';

import React, { useState, useEffect } from 'react';
import { 
  X, 
  DollarSign, 
  AlertTriangle, 
  CheckCircle, 
  Clock,
  TrendingUp,
  Calculator,
  Receipt,
  ArrowRight
} from 'lucide-react';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { paymentApi } from '../../lib/api';
import { Payment } from '../../types';

interface FIFOPaymentModalProps {
  leaseId: string;
  renterName: string;
  renterNameAr: string;
  unitInfo: string;
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export function FIFOPaymentModal({
  leaseId,
  renterName,
  renterNameAr,
  unitInfo,
  isOpen,
  onClose,
  onSuccess
}: FIFOPaymentModalProps) {
  const [paymentAmount, setPaymentAmount] = useState<string>('');
  const [collectorName, setCollectorName] = useState('');
  const [notes, setNotes] = useState('');
  const [showSimulation, setShowSimulation] = useState(false);

  const queryClient = useQueryClient();

  // Fetch lease summary to show outstanding payments
  const { data: leaseSummary, isLoading: summaryLoading } = useQuery({
    queryKey: ['lease-summary', leaseId],
    queryFn: () => paymentApi.getLeaseSummary(leaseId),
    enabled: isOpen,
  });

  // FIFO payment collection mutation
  const collectPaymentMutation = useMutation({
    mutationFn: paymentApi.collectCarryoverPayment,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['payments'] });
      queryClient.invalidateQueries({ queryKey: ['payment-stats'] });
      queryClient.invalidateQueries({ queryKey: ['overdue-payments'] });
      queryClient.invalidateQueries({ queryKey: ['lease-summary'] });
      onSuccess?.();
      onClose();
      resetForm();
    },
  });

  const resetForm = () => {
    setPaymentAmount('');
    setCollectorName('');
    setNotes('');
    setShowSimulation(false);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('ar-IQ', {
      style: 'currency',
      currency: 'IQD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ar-IQ', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // Simulate payment application (FIFO logic)
  const simulatePayment = () => {
    if (!leaseSummary || !paymentAmount) return null;

    const amount = parseFloat(paymentAmount);
    const unpaidPayments = leaseSummary.payments
      .filter(p => p.balance > 0)
      .sort((a, b) => new Date(a.due_date).getTime() - new Date(b.due_date).getTime());

    let remainingAmount = amount;
    const appliedPayments = [];

    for (const payment of unpaidPayments) {
      if (remainingAmount <= 0) break;

      const amountToApply = Math.min(remainingAmount, payment.balance);
      const isFullyPaid = amountToApply >= payment.balance;

      appliedPayments.push({
        payment,
        appliedAmount: amountToApply,
        isFullyPaid,
        remainingBalance: payment.balance - amountToApply
      });

      remainingAmount -= amountToApply;
    }

    return {
      appliedPayments,
      remainingAmount,
      totalApplied: amount - remainingAmount
    };
  };

  const simulation = simulatePayment();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!paymentAmount || !collectorName) return;

    collectPaymentMutation.mutate({
      leaseId,
      amountPaid: parseFloat(paymentAmount),
      collectorName,
      notes: notes || undefined,
    });
  };

  const canSubmit = paymentAmount && collectorName && parseFloat(paymentAmount) > 0;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">
              تحصيل دفعة بنظام الأولوية (FIFO)
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              {renterNameAr} - {unitInfo}
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="h-8 w-8 p-0"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="p-6 space-y-6">
          {/* Lease Summary */}
          {summaryLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          ) : leaseSummary && (
            <Card className="border-l-4 border-l-blue-500">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-blue-500" />
                  ملخص الحساب
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-gray-900">
                      {formatCurrency(leaseSummary.financial_summary.total_balance)}
                    </div>
                    <div className="text-sm text-gray-600">إجمالي المتبقي</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-orange-600">
                      {formatCurrency(leaseSummary.financial_summary.total_carryover)}
                    </div>
                    <div className="text-sm text-gray-600">المتأخرات</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-red-600">
                      {formatCurrency(leaseSummary.financial_summary.total_penalty)}
                    </div>
                    <div className="text-sm text-gray-600">الغرامات</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-red-600">
                      {leaseSummary.payment_counts.overdue_payments}
                    </div>
                    <div className="text-sm text-gray-600">دفعات متأخرة</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Payment Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  مبلغ الدفع (دينار عراقي) *
                </label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    type="number"
                    value={paymentAmount}
                    onChange={(e) => {
                      setPaymentAmount(e.target.value);
                      setShowSimulation(false);
                    }}
                    placeholder="أدخل المبلغ"
                    className="pl-10"
                    min="1"
                    step="1"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  اسم المحصل *
                </label>
                <Input
                  type="text"
                  value={collectorName}
                  onChange={(e) => setCollectorName(e.target.value)}
                  placeholder="اسم الشخص الذي يحصل الدفعة"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                ملاحظات (اختياري)
              </label>
              <Input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="أي ملاحظات إضافية"
              />
            </div>

            {/* Simulation Button */}
            {paymentAmount && parseFloat(paymentAmount) > 0 && (
              <div className="flex justify-center">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowSimulation(true)}
                  className="flex items-center gap-2"
                >
                  <Calculator className="h-4 w-4" />
                  محاكاة توزيع الدفعة
                </Button>
              </div>
            )}
          </form>

          {/* Payment Simulation */}
          {showSimulation && simulation && (
            <Card className="border-l-4 border-l-green-500">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Calculator className="h-5 w-5 text-green-500" />
                  محاكاة توزيع الدفعة
                </CardTitle>
                <CardDescription>
                  كيف سيتم توزيع مبلغ {formatCurrency(parseFloat(paymentAmount))} على الدفعات المستحقة
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {simulation.appliedPayments.map((item, index) => (
                  <div key={item.payment.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center justify-center w-6 h-6 bg-blue-100 text-blue-600 rounded-full text-xs font-medium">
                        {index + 1}
                      </div>
                      <div>
                        <div className="font-medium text-sm">
                          {formatDate(item.payment.period_start)} - {formatDate(item.payment.period_end)}
                        </div>
                        <div className="text-xs text-gray-600">
                          المستحق: {formatCurrency(item.payment.balance)}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="text-right">
                        <div className="font-medium text-green-600">
                          {formatCurrency(item.appliedAmount)}
                        </div>
                        <div className="text-xs text-gray-600">
                          {item.isFullyPaid ? (
                            <span className="text-green-600 flex items-center gap-1">
                              <CheckCircle className="h-3 w-3" />
                              مدفوع بالكامل
                            </span>
                          ) : (
                            <span className="text-orange-600">
                              متبقي: {formatCurrency(item.remainingBalance)}
                            </span>
                          )}
                        </div>
                      </div>
                      <ArrowRight className="h-4 w-4 text-gray-400" />
                    </div>
                  </div>
                ))}

                {/* Summary */}
                <div className="border-t pt-4">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">إجمالي المطبق:</span>
                      <span className="font-medium text-green-600">
                        {formatCurrency(simulation.totalApplied)}
                      </span>
                    </div>
                    {simulation.remainingAmount > 0 && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">المتبقي:</span>
                        <span className="font-medium text-orange-600">
                          {formatCurrency(simulation.remainingAmount)}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Action Buttons */}
          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={collectPaymentMutation.isPending}
            >
              إلغاء
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={!canSubmit || collectPaymentMutation.isPending}
              className="flex items-center gap-2"
            >
              {collectPaymentMutation.isPending ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              ) : (
                <Receipt className="h-4 w-4" />
              )}
              تحصيل الدفعة
            </Button>
          </div>

          {/* Error Display */}
          {collectPaymentMutation.error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-center gap-2 text-red-700">
                <AlertTriangle className="h-4 w-4" />
                <span className="font-medium">خطأ في تحصيل الدفعة</span>
              </div>
              <p className="text-red-600 text-sm mt-1">
                {collectPaymentMutation.error.message}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default FIFOPaymentModal;



