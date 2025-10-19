'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  DollarSign, 
  Calendar, 
  Clock, 
  AlertTriangle, 
  CheckCircle, 
  Plus, 
  Receipt,
  Filter,
  TrendingUp,
  Eye,
  X,
  Calculator
} from 'lucide-react';
import { paymentApi } from '../../lib/api';
import { PaymentWithDetails, PAYMENT_STATUS } from '../../types';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import AdminLayout from '../../components/layout/AdminLayout';
import { FullPageLoading } from '../../components/ui/loading-spinner';

export default function PaymentsPage() {
  const [selectedMonth, setSelectedMonth] = useState(0); // 0 = All months
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [showCollectModal, setShowCollectModal] = useState<PaymentWithDetails | null>(null);
  const [showCarryoverModal, setShowCarryoverModal] = useState<string | null>(null);
  const [collectAmount, setCollectAmount] = useState<string>('');
  const [collectorName, setCollectorName] = useState('');
  const [notes, setNotes] = useState('');

  // FIFO Collection state
  const [fifoAmount, setFifoAmount] = useState<string>('');
  const [fifoCollector, setFifoCollector] = useState('');
  const [fifoNotes, setFifoNotes] = useState('');
  const [showFifoPreview, setShowFifoPreview] = useState(false);

  const queryClient = useQueryClient();

  // Fetch payment statistics
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['payment-stats', selectedMonth, selectedYear],
    queryFn: () => paymentApi.getStats(selectedMonth === 0 ? undefined : selectedMonth, selectedYear),
  });

  // Fetch payments with filters (grouped by lease)
  const { data: payments = [], isLoading, refetch, error } = useQuery({
    queryKey: ['payments-grouped', selectedMonth, selectedYear, statusFilter],
    queryFn: () => paymentApi.getAllGrouped({
      month: selectedMonth === 0 ? undefined : selectedMonth,
      year: selectedYear,
      status: statusFilter || undefined,
    }),
  });

  // Determine if we're showing grouped view or individual month view
  const isGroupedView = selectedMonth === 0;

  // Fetch lease summary for carryover modal
  const { data: leaseSummary, isLoading: summaryLoading } = useQuery({
    queryKey: ['lease-summary', showCarryoverModal],
    queryFn: () => paymentApi.getLeaseSummary(showCarryoverModal!),
    enabled: !!showCarryoverModal,
  });

  // Generate payments mutation
  const generatePaymentsMutation = useMutation({
    mutationFn: (params: { month: number; year: number }) => paymentApi.generatePayments(params),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payments'] });
      queryClient.invalidateQueries({ queryKey: ['payment-stats'] });
    },
  });

  // Collect payment mutation
  const collectPaymentMutation = useMutation({
    mutationFn: paymentApi.collectPayment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payments'] });
      queryClient.invalidateQueries({ queryKey: ['payment-stats'] });
      queryClient.invalidateQueries({ queryKey: ['overdue-payments'] });
      setShowCollectModal(null);
      setCollectAmount('');
      setCollectorName('');
      setNotes('');
    },
  });

  // FIFO Carryover payment mutation
  const collectCarryoverMutation = useMutation({
    mutationFn: paymentApi.collectCarryoverPayment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payments'] });
      queryClient.invalidateQueries({ queryKey: ['payment-stats'] });
      queryClient.invalidateQueries({ queryKey: ['lease-summary'] });
      setShowCarryoverModal(null);
      setFifoAmount('');
      setFifoCollector('');
      setFifoNotes('');
      setShowFifoPreview(false);
    },
  });

  // Show loading spinner while fetching payments
  if (isLoading || statsLoading) {
    return <FullPageLoading text="جاري تحميل المدفوعات..." />;
  }

  // Show error state with loading spinner if API fails
  if (error) {
    return <FullPageLoading text="جاري إعادة المحاولة..." />;
  }

  const handleGeneratePayments = () => {
    const targetMonth = selectedMonth === 0 ? new Date().getMonth() + 1 : selectedMonth;
    const targetYear = selectedYear;
    generatePaymentsMutation.mutate({ month: targetMonth, year: targetYear });
  };

  const handleCollectPayment = () => {
    if (!showCollectModal || !collectAmount || !collectorName) return;

    collectPaymentMutation.mutate({
      payment_id: showCollectModal.id,
      amount_paid: parseFloat(collectAmount),
      collector_name: collectorName,
      notes: notes || undefined,
    });
  };

  const handleFifoCollection = () => {
    if (!showCarryoverModal || !fifoAmount || !fifoCollector) return;

    collectCarryoverMutation.mutate({
      leaseId: showCarryoverModal,
      amountPaid: parseFloat(fifoAmount),
      collectorName: fifoCollector,
      notes: fifoNotes || undefined,
    });
  };

  // Format currency in English numbers
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-GB', {
      style: 'currency',
      currency: 'IQD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatPeriodDate = (dateString: string) => {
    const date = new Date(dateString);
    const day = date.getDate();
    const month = date.getMonth() + 1;
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  const getStatusColor = (status: string) => {
    const statusConfig = PAYMENT_STATUS.find(s => s.value === status);
    return statusConfig?.color || 'gray';
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'paid': return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'partial': return <Clock className="h-4 w-4 text-blue-600" />;
      case 'overdue': return <AlertTriangle className="h-4 w-4 text-red-600" />;
      case 'partial_overdue': return <AlertTriangle className="h-4 w-4 text-orange-600" />;
      default: return <Clock className="h-4 w-4 text-yellow-600" />;
    }
  };

  // Simulate FIFO payment application
  const simulatePayment = () => {
    if (!leaseSummary || !fifoAmount) return null;

    const amount = parseFloat(fifoAmount);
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

  return (
    <AdminLayout>
      <div className="max-w-12xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">إدارة المدفوعات</h1>
            <p className="text-gray-600 mt-1">نظام إدارة الدفعات والمتأخرات</p>
          </div>
          <div className="flex items-center gap-3">
            <Button
              onClick={() => refetch()}
              variant="outline"
              size="sm"
              className="flex items-center gap-2"
            >
              <TrendingUp className="h-4 w-4" />
              تحديث
            </Button>
            <Button
              onClick={handleGeneratePayments}
              disabled={generatePaymentsMutation.isPending}
              className="flex items-center gap-2"
            >
              {generatePaymentsMutation.isPending ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              ) : (
                <Plus className="h-4 w-4" />
              )}
              إنشاء دفعات
            </Button>
          </div>
        </div>

        {/* Statistics Cards - Enhanced Design */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200 shadow-lg hover:shadow-xl transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-blue-700 mb-1">إجمالي المستحق</p>
                  <div className="text-2xl font-bold text-blue-900">
                    {statsLoading ? (
                      <div className="animate-pulse bg-blue-200 h-8 w-24 rounded"></div>
                    ) : (
                      formatCurrency(stats?.totalDue || 0)
                    )}
                  </div>
                </div>
                <div className="bg-blue-500 p-3 rounded-full">
                  <DollarSign className="h-6 w-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200 shadow-lg hover:shadow-xl transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-green-700 mb-1">المتحصل</p>
                  <div className="text-2xl font-bold text-green-900">
                    {statsLoading ? (
                      <div className="animate-pulse bg-green-200 h-8 w-24 rounded"></div>
                    ) : (
                      formatCurrency(stats?.totalCollected || 0)
                    )}
                  </div>
                </div>
                <div className="bg-green-500 p-3 rounded-full">
                  <CheckCircle className="h-6 w-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-red-50 to-red-100 border-red-200 shadow-lg hover:shadow-xl transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-red-700 mb-1">المتأخرات</p>
                  <div className="text-2xl font-bold text-red-900">
                    {statsLoading ? (
                      <div className="animate-pulse bg-red-200 h-8 w-24 rounded"></div>
                    ) : (
                      formatCurrency(stats?.totalOverdue || 0)
                    )}
                  </div>
                </div>
                <div className="bg-red-500 p-3 rounded-full">
                  <AlertTriangle className="h-6 w-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-yellow-50 to-yellow-100 border-yellow-200 shadow-lg hover:shadow-xl transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-yellow-700 mb-1">المعلقة</p>
                  <div className="text-2xl font-bold text-yellow-900">
                    {statsLoading ? (
                      <div className="animate-pulse bg-yellow-200 h-8 w-24 rounded"></div>
                    ) : (
                      formatCurrency(stats?.totalPending || 0)
                    )}
                  </div>
                </div>
                <div className="bg-yellow-500 p-3 rounded-full">
                  <Clock className="h-6 w-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters - Enhanced Design */}
        <Card className="bg-white shadow-lg border-0">
          <CardHeader className="bg-gradient-to-r from-gray-50 to-gray-100 border-b">
            <div className="flex items-center gap-2">
              <Filter className="h-5 w-5 text-gray-600" />
              <CardTitle className="text-lg font-semibold text-gray-800">فلاتر البحث</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-800 mb-2">الشهر</label>
                <select
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-900 font-medium transition-colors"
                >
                  <option value={0}>جميع الأشهر</option>
                  {Array.from({ length: 12 }, (_, i) => (
                    <option key={i + 1} value={i + 1}>
                      {new Date(0, i).toLocaleDateString('ar-IQ', { month: 'long' })}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-800 mb-2">السنة</label>
                <select
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-900 font-medium transition-colors"
                >
                  {Array.from({ length: 5 }, (_, i) => {
                    const year = new Date().getFullYear() - 2 + i;
                    return (
                      <option key={year} value={year}>
                        {year}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-800 mb-2">الحالة</label>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-900 font-medium transition-colors"
                >
                  <option value="">جميع الحالات</option>
                  {PAYMENT_STATUS.map(status => (
                    <option key={status.value} value={status.value}>
                      {status.label_ar}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Payments Table - Enhanced Design */}
        <Card className="bg-white shadow-lg border-0">
          <CardHeader className="bg-gradient-to-r from-gray-50 to-gray-100 border-b">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Receipt className="h-6 w-6 text-gray-600" />
                <CardTitle className="text-xl font-bold text-gray-800">
                  {isGroupedView ? `المستأجرين (${payments.length})` : `الدفعات الشهرية (${payments.length})`}
                </CardTitle>
              </div>
              <div className="text-sm text-gray-600">
                {selectedMonth > 0 && (
                  <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full font-medium">
                    {new Date(0, selectedMonth - 1).toLocaleDateString('ar-IQ', { month: 'long' })} {selectedYear}
                  </span>
                )}
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                <p className="text-gray-600 mt-2">جاري تحميل المدفوعات...</p>
              </div>
            ) : payments.length === 0 ? (
              <div className="text-center py-8">
                <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">لا توجد مدفوعات لهذه الفترة</p>
                <Button 
                  onClick={handleGeneratePayments}
                  className="mt-4"
                  variant="outline"
                >
                  إنشاء دفعات الشهر
                </Button>
              </div>
            ) : (
              <div className="overflow-hidden">
                <table className="w-full table-fixed">
                  <thead>
                    <tr className="bg-gradient-to-r from-gray-100 to-gray-200 border-b-2 border-gray-300">
                      <th className="text-right p-2 font-bold text-gray-800 text-xs w-[12%]">المستأجر</th>
                      <th className="text-right p-2 font-bold text-gray-800 text-xs w-[12%]">العقار</th>
                      <th className="text-right p-2 font-bold text-gray-800 text-xs w-[10%]">الأساسي</th>
                      <th className="text-right p-2 font-bold text-gray-800 text-xs w-[12%]">المتأخرات</th>
                      <th className="text-right p-2 font-bold text-gray-800 text-xs w-[10%]">الإجمالي</th>
                      <th className="text-right p-2 font-bold text-gray-800 text-xs w-[10%]">المدفوع</th>
                      <th className="text-right p-2 font-bold text-gray-800 text-xs w-[10%]">المتبقي</th>
                      <th className="text-right p-2 font-bold text-gray-800 text-xs w-[8%]">الاستحقاق</th>
                      <th className="text-right p-2 font-bold text-gray-800 text-xs w-[8%]">الحالة</th>
                      <th className="text-right p-2 font-bold text-gray-800 text-xs w-[8%]">الإجراءات</th>
                    </tr>
                  </thead>
                  <tbody>
                    {payments.map((payment) => {
                      const hasCarryover = payment.carryover_amount > 0;
                      const groupedData = (payment as any)._grouped;
                      
                      return (
                        <tr 
                        key={payment.id} 
                        className={`border-b-2 border-gray-100 hover:bg-gray-50 transition-colors ${
                          hasCarryover ? 'bg-gradient-to-r from-orange-50 to-orange-100 hover:from-orange-100 hover:to-orange-150' : 'hover:bg-blue-50'
                        }`}
                      >
                          <td className="p-2 truncate">
                            <div>
                              <p className="font-bold text-gray-900 text-xs truncate">{payment.renter_name}</p>
                              {payment.renter_phone && (
                                <p className="text-xs text-gray-600 truncate">{payment.renter_phone}</p>
                              )}
                            </div>
                          </td>
                          <td className="p-2 truncate">
                            <div>
                              <p className="font-bold text-gray-900 text-xs truncate">{payment.building_name}</p>
                              <p className="text-xs text-gray-600 truncate">
                                ط{payment.floor_number} - و{payment.unit_number}
                              </p>
                            </div>
                          </td>
                          <td className="p-2 truncate">
                            <span className="font-bold text-gray-900 text-xs block truncate">
                              {formatCurrency(payment.amount)}
                            </span>
                          </td>
                          <td className="p-2">
                            {hasCarryover ? (
                              <div className="bg-orange-100 rounded p-1 border border-orange-200">
                                <div className="font-bold text-orange-800 text-xs truncate">
                                  {formatCurrency(payment.carryover_amount)}
                                </div>
                                <div className="text-xs text-orange-600 truncate">
                                  {isGroupedView ? `متأخرات (${groupedData?.overdue_count || 0} شهور)` : 'متأخرات سابقة'}
                                </div>
                              </div>
                            ) : (
                              <span className="text-gray-400 font-medium">-</span>
                            )}
                          </td>
                          <td className="p-2">
                            <span className="font-bold text-blue-900 text-xs bg-blue-50 px-1 py-1 rounded block truncate">
                              {formatCurrency(payment.total_amount)}
                            </span>
                          </td>
                          <td className="p-2">
                            <span className="font-bold text-green-700 text-xs bg-green-50 px-1 py-1 rounded block truncate">
                              {formatCurrency(payment.paid_amount)}
                            </span>
                          </td>
                          <td className="p-2">
                            <span className={`font-bold text-xs px-1 py-1 rounded block truncate ${
                              payment.balance > 0 
                                ? 'text-red-700 bg-red-50' 
                                : 'text-gray-500 bg-gray-50'
                            }`}>
                              {formatCurrency(payment.balance)}
                            </span>
                          </td>
                          <td className="p-2">
                            <span className="text-gray-800 font-medium text-xs block truncate">
                              {formatPeriodDate(payment.due_date)}
                            </span>
                          </td>
                          <td className="p-2">
                            <div className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-bold shadow-sm ${
                              getStatusColor(payment.status) === 'green' ? 'bg-green-100 text-green-800 border border-green-200' :
                              getStatusColor(payment.status) === 'blue' ? 'bg-blue-100 text-blue-800 border border-blue-200' :
                              getStatusColor(payment.status) === 'red' ? 'bg-red-100 text-red-800 border border-red-200' :
                              getStatusColor(payment.status) === 'orange' ? 'bg-orange-100 text-orange-800 border border-orange-200' :
                              'bg-yellow-100 text-yellow-800 border border-yellow-200'
                            }`}>
                              {getStatusIcon(payment.status)}
                              <span className="truncate">{PAYMENT_STATUS.find(s => s.value === payment.status)?.label_ar}</span>
                            </div>
                          </td>
                          <td className="p-2">
                            <div className="flex flex-col gap-1">
                              {payment.balance > 0 && (
                                <Button
                                  size="sm"
                                  onClick={() => {
                                    if (hasCarryover) {
                                      setShowCarryoverModal(payment.lease_id);
                                    } else {
                                      setShowCollectModal(payment);
                                      setCollectAmount(payment.balance.toString());
                                    }
                                  }}
                                  className={`text-white text-xs font-bold px-1 py-1 shadow-md hover:shadow-lg transition-all ${
                                    hasCarryover 
                                      ? 'bg-gradient-to-r from-orange-600 to-orange-700 hover:from-orange-700 hover:to-orange-800'
                                      : 'bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800'
                                  }`}
                                >
                                  {hasCarryover ? (
                                    <>
                                      <Eye className="w-3 h-3" />
                                      <span className="hidden sm:inline">
                                        {isGroupedView ? `متأخرات (${groupedData?.overdue_count || 0})` : 'متأخرات'}
                                      </span>
                                    </>
                                  ) : (
                                    <>
                                      <DollarSign className="w-3 h-3" />
                                      <span className="hidden sm:inline">تحصيل</span>
                                    </>
                                  )}
                                </Button>
                              )}
                              {payment.receipts && payment.receipts.length > 0 && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="text-xs font-bold px-1 py-1 border-blue-300 text-blue-700 hover:bg-blue-50"
                                >
                                  <Receipt className="w-3 h-3" />
                                  <span className="hidden sm:inline">({payment.receipts.length})</span>
                                </Button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Simple Collection Modal - Enhanced Design */}
        {showCollectModal && (
          <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
            <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full border-0 overflow-hidden">
              <div className="flex items-center justify-between p-6 bg-gradient-to-r from-green-50 to-green-100 border-b-2 border-green-200">
                <div className="flex items-center gap-3">
                  <div className="bg-green-500 p-2 rounded-full">
                    <DollarSign className="h-5 w-5 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-green-800">تحصيل دفعة</h3>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowCollectModal(null)}
                  className="h-10 w-10 p-0 hover:bg-green-200 rounded-full"
                >
                  <X className="h-5 w-5 text-green-700" />
                </Button>
              </div>
              
              <div className="p-6 space-y-6">
                <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                  <p className="text-sm font-bold text-gray-800 mb-1">المستأجر: <span className="text-blue-700">{showCollectModal.renter_name}</span></p>
                  <p className="text-sm font-bold text-gray-800">المبلغ المطلوب: <span className="text-red-700">{formatCurrency(showCollectModal.balance)}</span></p>
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-bold text-gray-800 mb-2">
                    مبلغ الدفع *
                  </label>
                  <Input
                    type="number"
                    value={collectAmount}
                    onChange={(e) => setCollectAmount(e.target.value)}
                    placeholder="أدخل المبلغ"
                    max={showCollectModal.balance}
                    className="border-2 border-gray-300 focus:border-green-500 focus:ring-2 focus:ring-green-200 rounded-lg p-3 text-gray-900 font-medium"
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-bold text-gray-800 mb-2">
                    اسم المحصل *
                  </label>
                  <Input
                    type="text"
                    value={collectorName}
                    onChange={(e) => setCollectorName(e.target.value)}
                    placeholder="اسم الشخص الذي يحصل الدفعة"
                    className="border-2 border-gray-300 focus:border-green-500 focus:ring-2 focus:ring-green-200 rounded-lg p-3 text-gray-900 font-medium"
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-bold text-gray-800 mb-2">
                    ملاحظات
                  </label>
                  <Input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="ملاحظات إضافية"
                    className="border-2 border-gray-300 focus:border-green-500 focus:ring-2 focus:ring-green-200 rounded-lg p-3 text-gray-900 font-medium"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 p-6 bg-gray-50 border-t-2 border-gray-200">
                <Button
                  variant="outline"
                  onClick={() => setShowCollectModal(null)}
                  className="px-6 py-3 font-bold border-2 border-gray-300 hover:bg-gray-100"
                >
                  إلغاء
                </Button>
                <Button
                  onClick={handleCollectPayment}
                  disabled={!collectAmount || !collectorName || collectPaymentMutation.isPending}
                  className="px-6 py-3 font-bold bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 shadow-lg"
                >
                  {collectPaymentMutation.isPending ? 'جاري التحصيل...' : 'تحصيل'}
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Carryover Details Modal - Enhanced Design */}
        {showCarryoverModal && (
          <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
            <div className="bg-white rounded-2xl shadow-2xl max-w-5xl w-full max-h-[90vh] overflow-y-auto border-0">
              {/* Header */}
              <div className="flex items-center justify-between p-6 bg-gradient-to-r from-orange-50 to-orange-100 border-b-2 border-orange-200">
                <div className="flex items-center gap-4">
                  <div className="bg-orange-500 p-3 rounded-full">
                    <Eye className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-orange-800">
                      تفاصيل المتأخرات والتحصيل
                    </h2>
                    <p className="text-sm text-orange-600 mt-1 font-medium">
                      {leaseSummary?.renter_info?.name_ar} - {leaseSummary?.renter_info?.unit_number}
                    </p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowCarryoverModal(null)}
                  className="h-12 w-12 p-0 hover:bg-orange-200 rounded-full"
                >
                  <X className="h-6 w-6 text-orange-700" />
                </Button>
              </div>

              <div className="p-6 space-y-6">
                {/* Financial Summary */}
                {summaryLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  </div>
                ) : leaseSummary && (
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <Card className="border-red-200 bg-red-50">
                      <CardContent className="p-4 text-center">
                        <div className="text-2xl font-bold text-red-700">
                          {formatCurrency(leaseSummary.financial_summary.total_balance)}
                        </div>
                        <div className="text-sm text-red-600">إجمالي المتبقي</div>
                      </CardContent>
                    </Card>

                    <Card className="border-orange-200 bg-orange-50">
                      <CardContent className="p-4 text-center">
                        <div className="text-2xl font-bold text-orange-700">
                          {formatCurrency(leaseSummary.financial_summary.total_carryover)}
                        </div>
                        <div className="text-sm text-orange-600">المتأخرات</div>
                      </CardContent>
                    </Card>

                    <Card className="border-blue-200 bg-blue-50">
                      <CardContent className="p-4 text-center">
                        <div className="text-2xl font-bold text-blue-700">
                          {formatCurrency(leaseSummary.financial_summary.total_due)}
                        </div>
                        <div className="text-sm text-blue-600">إجمالي المستحق</div>
                      </CardContent>
                    </Card>

                    <Card className="border-gray-200 bg-gray-50">
                      <CardContent className="p-4 text-center">
                        <div className="text-2xl font-bold text-gray-700">
                          {leaseSummary.payment_counts.overdue_payments}
                        </div>
                        <div className="text-sm text-gray-600">دفعات متأخرة</div>
                      </CardContent>
                    </Card>
                  </div>
                )}

                {/* Outstanding Payments List */}
                {leaseSummary && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">الدفعات المستحقة (FIFO Order)</CardTitle>
                      <CardDescription>
                        سيتم تطبيق الدفعة على أقدم المستحقات أولاً
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {leaseSummary.payments
                          .filter(p => p.balance > 0)
                          .sort((a, b) => new Date(a.due_date).getTime() - new Date(b.due_date).getTime())
                          .map((payment, index) => {
                            const periodStart = new Date(payment.period_start);
                            const dueDate = new Date(payment.due_date);
                            const monthName = periodStart.toLocaleDateString('ar-IQ', { month: 'long' });
                            const year = periodStart.getFullYear();
                            const isOverdue = new Date() > dueDate;
                            
                            return (
                              <div key={payment.id} className="flex items-center justify-between p-4 bg-white rounded-lg border-2 border-gray-200 hover:border-orange-300 transition-colors">
                                <div className="flex items-center gap-4">
                                  <div className="flex items-center justify-center w-8 h-8 bg-orange-100 text-orange-700 rounded-full text-sm font-bold">
                                    {index + 1}
                                  </div>
                                  <div>
                                    <div className="font-bold text-gray-900 text-base">
                                      {monthName} {year}
                                    </div>
                                      <div className="text-sm text-gray-600">
                                        الفترة: {formatPeriodDate(payment.period_start)} - {formatPeriodDate(payment.period_end)}
                                      </div>
                                    <div className={`text-sm font-medium ${
                                      isOverdue ? 'text-red-600' : 'text-gray-600'
                                    }`}>
                                      الاستحقاق: {formatPeriodDate(payment.due_date)}
                                      {isOverdue && (
                                        <span className="ml-2 bg-red-100 text-red-800 px-2 py-1 rounded-full text-xs">
                                          متأخر
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                </div>
                                <div className="text-right">
                                  <div className="font-bold text-red-700 text-lg">
                                    {formatCurrency(payment.balance)}
                                  </div>
                                  <div className="text-sm text-gray-600">
                                    المبلغ الأساسي: {formatCurrency(payment.amount)}
                                  </div>
                                  {payment.carryover_amount > 0 && (
                                    <div className="text-sm text-orange-600 font-medium">
                                      متأخرات سابقة: {formatCurrency(payment.carryover_amount)}
                                    </div>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* FIFO Payment Form */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">تحصيل دفعة بنظام FIFO</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            مبلغ الدفع (IQD) *
                          </label>
                          <Input
                            type="number"
                            value={fifoAmount}
                            onChange={(e) => {
                              setFifoAmount(e.target.value);
                              setShowFifoPreview(false);
                            }}
                            placeholder="Enter amount"
                            min="1"
                            step="1"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            اسم المحصل *
                          </label>
                          <Input
                            type="text"
                            value={fifoCollector}
                            onChange={(e) => setFifoCollector(e.target.value)}
                            placeholder="Collector name"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          ملاحظات
                        </label>
                        <Input
                          type="text"
                          value={fifoNotes}
                          onChange={(e) => setFifoNotes(e.target.value)}
                          placeholder="Additional notes"
                        />
                      </div>

                      {/* FIFO Preview Button */}
                      {fifoAmount && parseFloat(fifoAmount) > 0 && (
                        <div className="flex justify-center">
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => setShowFifoPreview(true)}
                            className="flex items-center gap-2"
                          >
                            <Calculator className="h-4 w-4" />
                            معاينة توزيع الدفعة
                          </Button>
                        </div>
                      )}

                      {/* FIFO Preview */}
                      {showFifoPreview && simulation && (
                        <Card className="border-green-200 bg-green-50">
                          <CardHeader>
                            <CardTitle className="text-lg text-green-800">
                              معاينة توزيع {formatCurrency(parseFloat(fifoAmount))}
                            </CardTitle>
                          </CardHeader>
                          <CardContent className="space-y-3">
                            {simulation.appliedPayments.map((item, index) => (
                              <div key={item.payment.id} className="flex items-center justify-between p-3 bg-white rounded-lg border">
                                <div className="flex items-center gap-3">
                                  <div className="flex items-center justify-center w-6 h-6 bg-green-100 text-green-600 rounded-full text-xs font-medium">
                                    {index + 1}
                                  </div>
                                  <div>
                                    <div className="font-medium text-sm">
                                      {formatPeriodDate(item.payment.period_start)} - {formatPeriodDate(item.payment.period_end)}
                                    </div>
                                    <div className="text-xs text-gray-600">
                                      المستحق: {formatCurrency(item.payment.balance)}
                                    </div>
                                  </div>
                                </div>
                                <div className="text-right">
                                  <div className="font-bold text-green-600">
                                    -{formatCurrency(item.appliedAmount)}
                                  </div>
                                  <div className="text-xs">
                                    {item.isFullyPaid ? (
                                      <span className="text-green-600 font-medium">✓ مدفوع بالكامل</span>
                                    ) : (
                                      <span className="text-orange-600">
                                        المتبقي: {formatCurrency(item.remainingBalance)}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>
                            ))}

                            {/* Summary */}
                            <div className="border-t pt-3 mt-3">
                              <div className="flex justify-between items-center text-sm font-medium">
                                <span>إجمالي المطبق:</span>
                                <span className="text-green-600">
                                  {formatCurrency(simulation.totalApplied)}
                                </span>
                              </div>
                              {simulation.remainingAmount > 0 && (
                                <div className="flex justify-between items-center text-sm">
                                  <span>المتبقي من الدفعة:</span>
                                  <span className="text-orange-600">
                                    {formatCurrency(simulation.remainingAmount)}
                                  </span>
                                </div>
                              )}
                            </div>
                          </CardContent>
                        </Card>
                      )}

                      {/* Action Buttons */}
                      <div className="flex justify-end gap-3 pt-4 border-t">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setShowCarryoverModal(null)}
                          disabled={collectCarryoverMutation.isPending}
                        >
                          إلغاء
                        </Button>
                        <Button
                          onClick={handleFifoCollection}
                          disabled={!fifoAmount || !fifoCollector || collectCarryoverMutation.isPending}
                          className="flex items-center gap-2"
                        >
                          {collectCarryoverMutation.isPending ? (
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                          ) : (
                            <Receipt className="h-4 w-4" />
                          )}
                          تحصيل الدفعة
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Error Display */}
                {collectCarryoverMutation.error && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                    <div className="flex items-center gap-2 text-red-700">
                      <AlertTriangle className="h-4 w-4" />
                      <span className="font-medium">خطأ في تحصيل الدفعة</span>
                    </div>
                    <p className="text-red-600 text-sm mt-1">
                      {collectCarryoverMutation.error.message}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}












