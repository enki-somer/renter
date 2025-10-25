'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  DollarSign, 
  Calendar, 
  Clock, 
  AlertTriangle, 
  CheckCircle, 
  Plus, 
  Receipt as ReceiptIcon, 
  Filter,
  TrendingUp,
  Eye,
  X,
  Calculator,
  Building
} from 'lucide-react';
import { formatCurrency, parseCurrency } from '../../utils/formatters';
import { paymentApi } from '../../lib/api';
import { PaymentWithDetails, PAYMENT_STATUS } from '../../types';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { ProfessionalNumberInput } from '../../components/ui/professional-number-input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from '../../components/ui/table';
import { ReceiptModal } from '../../components/payments/ReceiptModal';
import { CarryoverBreakdown } from '../../components/payments/CarryoverBreakdown';
import { Receipt } from '../../types';
import AdminLayout from '../../components/layout/AdminLayout';
import { FullPageLoading } from '../../components/ui/UnifiedLoadingSystem';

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

  // Receipt modal state
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [selectedReceipt, setSelectedReceipt] = useState<Receipt | null>(null);

  // Expanded lease state for grouped view
  const [expandedLease, setExpandedLease] = useState<string | null>(null);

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
    refetchOnMount: true,
    staleTime: 0,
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
      queryClient.invalidateQueries({ queryKey: ['payments-grouped'] });
      queryClient.invalidateQueries({ queryKey: ['payment-stats'] });
    },
  });

  // Generate all lease payments mutation
  const generateAllLeasePaymentsMutation = useMutation({
    mutationFn: (leaseId: string) => paymentApi.generateAllLeasePayments(leaseId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payments-grouped'] });
      queryClient.invalidateQueries({ queryKey: ['payment-stats'] });
    },
  });

  // Collect payment mutation
  const collectPaymentMutation = useMutation({
    mutationFn: paymentApi.collectPayment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payments-grouped'] });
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
      queryClient.invalidateQueries({ queryKey: ['payments-grouped'] });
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

  const handleGenerateAllLeasePayments = () => {
    // For now, we'll generate payments for all leases
    // In the future, this could be made more specific
    if (payments.length > 0) {
      // Get unique lease IDs from the payments
      const leaseIds = [...new Set(payments.map(p => p.lease_id))];
      
      // Generate payments for each lease
      leaseIds.forEach(leaseId => {
        generateAllLeasePaymentsMutation.mutate(leaseId);
      });
    }
  };

  const handleCollectPayment = () => {
    if (!showCollectModal || !collectAmount || !collectorName) return;

    const parsedAmount = parseFloat(collectAmount.replace(/,/g, '')) || 0;
    
    // Additional validation
    if (parsedAmount <= 0) {
      console.error('Invalid amount:', parsedAmount);
      return;
    }
    
    console.log('Collect Payment Debug:', {
      showCollectModal,
      collectAmount,
      parsedAmount,
      parsedAmountType: typeof parsedAmount,
      payment_id: showCollectModal.id,
      collector_name: collectorName,
      notes: notes || undefined,
      requestPayload: {
        payment_id: showCollectModal.id,
        amount_paid: parsedAmount,
        collector_name: collectorName,
        notes: notes || undefined,
      }
    });

    collectPaymentMutation.mutate({
      payment_id: showCollectModal.id,
      amount_paid: parsedAmount,
      collector_name: collectorName,
      notes: notes || undefined,
    });
  };

  const handleViewReceipt = async (receiptId: string) => {
    try {
      const receipt = await paymentApi.getReceiptById(receiptId);
      setSelectedReceipt(receipt);
      setShowReceiptModal(true);
    } catch (error) {
      console.error('Error fetching receipt:', error);
    }
  };

  const handleCloseReceiptModal = () => {
    setShowReceiptModal(false);
    setSelectedReceipt(null);
  };

  const handleFifoCollection = () => {
    if (!showCarryoverModal || !fifoAmount || !fifoCollector) return;

    collectCarryoverMutation.mutate({
      leaseId: showCarryoverModal,
      amountPaid: parseFloat(fifoAmount.replace(/,/g, '')) || 0,
      collectorName: fifoCollector,
      notes: fifoNotes || undefined,
    });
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

    const amount = parseFloat(fifoAmount.replace(/,/g, '')) || 0;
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

  // Detect if payment is from grouped view
  const isGroupedPayment = (payment: PaymentWithDetails) => {
    return payment.id.startsWith('lease-');
  };

  // Get appropriate button config based on payment type
  const getCollectionButtonConfig = (payment: PaymentWithDetails, hasCarryover: boolean) => {
    if (isGroupedPayment(payment)) {
      const groupedData = (payment as any)._grouped;
      return {
        variant: 'view',
        text: 'إدارة الدفعات',
        icon: 'eye',
        color: 'blue',
        useCarryoverModal: true,
        badge: groupedData?.total_payments || 0
      };
    }
    
    if (hasCarryover) {
      const groupedData = (payment as any)._grouped;
      return {
        variant: 'carryover',
        text: isGroupedView ? 'متأخرات' : `متأخرات (${groupedData?.overdue_count || 0})`,
        icon: 'eye',
        color: 'orange',
        useCarryoverModal: true
      };
    }
    
    return {
      variant: 'collect',
      text: 'تحصيل',
      icon: 'dollar',
      color: 'green',
      useCarryoverModal: false
    };
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminLayout>
        <div className="max-w-12xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Header */}
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between bg-white rounded-xl shadow-lg p-4 lg:p-6 border border-gray-200 gap-4">
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">إدارة المدفوعات</h1>
            <p className="text-gray-600 mt-1 lg:mt-2 text-base lg:text-lg">نظام إدارة الدفعات والمتأخرات</p>
          </div>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 lg:gap-3 w-full lg:w-auto">
            <Button
              onClick={() => refetch()}
              variant="outline"
              size="sm"
              className="flex items-center gap-2 border-2 border-blue-600 text-blue-700 hover:bg-blue-50 font-bold text-xs lg:text-sm px-3 lg:px-4 py-2"
            >
              <TrendingUp className="h-3 w-3 lg:h-4 lg:w-4" />
              تحديث
            </Button>
            
          </div>
        </div>

        {/* Statistics Cards - Enhanced Design */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-6">
          <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-2 border-blue-300 shadow-xl">
            <CardContent className="p-3 lg:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs lg:text-base font-bold text-blue-800 mb-1 lg:mb-2">إجمالي المستحق</p>
                  <div className="text-lg lg:text-3xl font-bold text-blue-900">
                    {statsLoading ? (
                      <div className="animate-pulse bg-blue-200 h-6 lg:h-8 w-16 lg:w-24 rounded"></div>
                    ) : (
                      formatCurrency(stats?.totalDue || 0)
                    )}
                  </div>
                </div>
                <div className="bg-blue-600 p-2 lg:p-4 rounded-xl shadow-lg">
                  <DollarSign className="h-4 w-4 lg:h-8 lg:w-8 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-50 to-green-100 border-2 border-green-300 shadow-xl">
            <CardContent className="p-3 lg:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs lg:text-base font-bold text-green-800 mb-1 lg:mb-2">المتحصل</p>
                  <div className="text-lg lg:text-3xl font-bold text-green-900">
                    {statsLoading ? (
                      <div className="animate-pulse bg-green-200 h-6 lg:h-8 w-16 lg:w-24 rounded"></div>
                    ) : (
                      formatCurrency(stats?.totalCollected || 0)
                    )}
                  </div>
                </div>
                <div className="bg-green-600 p-2 lg:p-4 rounded-xl shadow-lg">
                  <CheckCircle className="h-4 w-4 lg:h-8 lg:w-8 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-red-50 to-red-100 border-2 border-red-300 shadow-xl">
            <CardContent className="p-3 lg:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs lg:text-base font-bold text-red-800 mb-1 lg:mb-2">المتأخرات</p>
                  <div className="text-lg lg:text-3xl font-bold text-red-900">
                    {statsLoading ? (
                      <div className="animate-pulse bg-red-200 h-6 lg:h-8 w-16 lg:w-24 rounded"></div>
                    ) : (
                      formatCurrency(stats?.totalOverdue || 0)
                    )}
                  </div>
                </div>
                <div className="bg-red-600 p-2 lg:p-4 rounded-xl shadow-lg">
                  <AlertTriangle className="h-4 w-4 lg:h-8 lg:w-8 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-yellow-50 to-yellow-100 border-2 border-yellow-300 shadow-xl">
            <CardContent className="p-3 lg:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs lg:text-base font-bold text-yellow-800 mb-1 lg:mb-2">المعلقة</p>
                  <div className="text-lg lg:text-3xl font-bold text-yellow-900">
                    {statsLoading ? (
                      <div className="animate-pulse bg-yellow-200 h-6 lg:h-8 w-16 lg:w-24 rounded"></div>
                    ) : (
                      formatCurrency(stats?.totalPending || 0)
                    )}
                  </div>
                </div>
                <div className="bg-yellow-600 p-2 lg:p-4 rounded-xl shadow-lg">
                  <Clock className="h-4 w-4 lg:h-8 lg:w-8 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters - Enhanced Design */}
        <Card className="bg-white shadow-xl border-2 border-gray-200">
          <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-100 border-b-2 border-blue-200">
            <div className="flex items-center gap-3">
              <div className="bg-blue-600 p-2 rounded-lg">
                <Filter className="h-5 w-5 text-white" />
              </div>
              <CardTitle className="text-xl font-bold text-gray-900">فلاتر البحث</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="p-4 lg:p-6 bg-gray-50">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-6">
              <div className="space-y-2">
                <label className="block text-xs lg:text-sm font-semibold text-gray-800 mb-1 lg:mb-2">الشهر</label>
                <select
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
                  className="w-full px-3 py-2 lg:px-4 lg:py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-900 font-medium transition-colors text-sm lg:text-base"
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
                <label className="block text-xs lg:text-sm font-semibold text-gray-800 mb-1 lg:mb-2">السنة</label>
                <select
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                  className="w-full px-3 py-2 lg:px-4 lg:py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-900 font-medium transition-colors text-sm lg:text-base"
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
                <label className="block text-xs lg:text-sm font-semibold text-gray-800 mb-1 lg:mb-2">الحالة</label>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full px-3 py-2 lg:px-4 lg:py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-900 font-medium transition-colors text-sm lg:text-base"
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

        {/* Info Banner for "All months" View */}
        {selectedMonth === 0 && (
          <div className="bg-blue-50 border-l-4 border-blue-400 p-4 rounded-lg">
            <div className="flex items-center gap-3">
              <div className="text-blue-600">
                <Calendar className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-medium text-blue-800">
                  عرض شامل لجميع المستأجرين
                </p>
                <p className="text-xs text-blue-600 mt-1">
                  جميع الدفعات يتم إنشاؤها تلقائياً عند إنشاء العقد. للتحصيل المباشر لشهر معين، اختر الشهر من الفلتر أعلاه.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Payments Table - Enhanced Design */}
        <Card className="bg-gray-900 shadow-2xl border-2 border-gray-700">
          <CardHeader className="bg-gradient-to-r from-gray-800 to-gray-900 border-b-4 border-blue-500">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center shadow-lg">
                  <ReceiptIcon className="h-6 w-6 text-white" />
                </div>
                <div>
                  <CardTitle className="text-2xl font-bold text-white">
                    {isGroupedView ? `المستأجرين (${payments.length})` : `الدفعات الشهرية (${payments.length})`}
                  </CardTitle>
                  <p className="text-gray-300 mt-1 text-sm">
                    نظام إدارة الدفعات والمتأخرات
                  </p>
                </div>
              </div>
              <div className="text-sm text-gray-300">
                {selectedMonth > 0 && (
                  <span className="bg-blue-500 text-white px-4 py-2 rounded-lg font-bold shadow-lg">
                    {new Date(0, selectedMonth - 1).toLocaleDateString('ar-IQ', { month: 'long' })} {selectedYear}
                  </span>
                )}
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="text-center py-12 bg-gray-800 rounded-lg">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
                <p className="text-white text-lg font-medium mt-2">جاري تحميل المدفوعات...</p>
              </div>
            ) : payments.length === 0 ? (
              <div className="text-center py-12 bg-gray-800 rounded-lg">
                <Calendar className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-white text-lg font-medium">لا توجد مدفوعات لهذه الفترة</p>
                <Button 
                  onClick={handleGeneratePayments}
                  className="mt-4"
                  variant="outline"
                >
                  إنشاء دفعات الشهر
                </Button>
              </div>
            ) : (
              <>
                {/* Desktop Table View */}
                <div className="hidden lg:block overflow-x-auto">
                  <Table className="w-full">
                    <TableHeader>
                      <TableRow className="bg-gray-800 border-b-4 border-blue-500">
                        <TableHead className="text-center py-4 px-3 text-sm font-bold text-white border-l-2 border-gray-600">
                          المستأجر
                        </TableHead>
                        <TableHead className="text-center py-4 px-3 text-sm font-bold text-white border-l-2 border-gray-600">
                          العقار
                        </TableHead>
                        <TableHead className="text-center py-4 px-3 text-sm font-bold text-white border-l-2 border-gray-600">
                          الأساسي
                        </TableHead>
                        <TableHead className="text-center py-4 px-3 text-sm font-bold text-white border-l-2 border-gray-600">
                          المتأخرات
                        </TableHead>
                        <TableHead className="text-center py-4 px-3 text-sm font-bold text-white border-l-2 border-gray-600">
                          الإجمالي
                        </TableHead>
                        <TableHead className="text-center py-4 px-3 text-sm font-bold text-white border-l-2 border-gray-600">
                          المدفوع
                        </TableHead>
                        <TableHead className="text-center py-4 px-3 text-sm font-bold text-white border-l-2 border-gray-600">
                          المتبقي
                        </TableHead>
                        <TableHead className="text-center py-4 px-3 text-sm font-bold text-white border-l-2 border-gray-600">
                          الاستحقاق
                        </TableHead>
                        <TableHead className="text-center py-4 px-3 text-sm font-bold text-white border-l-2 border-gray-600">
                          الحالة
                        </TableHead>
                        <TableHead className="text-center py-4 px-3 text-sm font-bold text-white">
                          الإجراءات
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                  <TableBody>
                    {payments.map((payment, index) => {
                      const hasCarryover = (payment as any).total_carryover_amount > 0;
                      const groupedData = (payment as any)._grouped;
                      
                      return (
                        <React.Fragment key={payment.id}>
                          <TableRow 
                            className={`hover:!bg-gray-700 transition-colors duration-200 ${
                              index % 2 === 0 ? 'bg-gray-900' : 'bg-gray-800'
                            } ${hasCarryover ? 'border-r-4 border-orange-500' : ''}`}
                          >
                          <TableCell className="py-3 px-3 border-l-2 border-gray-600">
                            <div className="text-center">
                              <div className="text-sm font-bold text-white">
                                {payment.renter_name}
                              </div>
                              {payment.renter_phone && (
                                <div className="text-xs text-gray-300 mt-1">
                                  {payment.renter_phone}
                                </div>
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="py-3 px-3 border-l-2 border-gray-600">
                            <div className="text-center">
                              <div className="text-sm font-bold text-white">
                                {payment.building_name}
                              </div>
                              <div className="text-xs text-gray-300 mt-1">
                                ط{payment.floor_number} - و{payment.unit_number}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="py-3 px-3 border-l-2 border-gray-600">
                            <div className="flex justify-center">
                              <div className="inline-block bg-gradient-to-r from-gray-500 to-gray-600 text-white px-3 py-2 rounded-lg font-bold text-sm shadow-md">
                                {formatCurrency(payment.amount)}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="py-3 px-3 border-l-2 border-gray-600">
                            <div className="flex justify-center">
                              {hasCarryover ? (
                                <div className="bg-gradient-to-br from-orange-100 to-orange-200 rounded-xl p-3 border-2 border-orange-300 shadow-md">
                                  <div className="flex items-center gap-2">
                                    <AlertTriangle className="h-5 w-5 text-orange-600" />
                                    <div className="font-bold text-orange-900 text-base">
                                      {formatCurrency((payment as any).total_carryover_amount)}
                                    </div>
                                  </div>
                                  <div className="text-sm text-orange-700 font-medium mt-1">
                                    متأخرات ({groupedData?.overdue_count || (payment as any)._individual?.carryover_month_count || 0} شهور)
                                  </div>
                                  {isGroupedPayment(payment) && (
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      onClick={() => setExpandedLease(expandedLease === payment.lease_id ? null : payment.lease_id)}
                                      className="mt-2 text-xs border-orange-400 text-orange-700 hover:bg-orange-200"
                                    >
                                      {expandedLease === payment.lease_id ? 'إخفاء التفاصيل' : 'عرض التفاصيل'}
                                    </Button>
                                  )}
                                </div>
                              ) : (
                                <span className="text-gray-400 font-medium text-lg">-</span>
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="py-3 px-3 border-l-2 border-gray-600">
                            <div className="flex justify-center">
                              <div className="inline-block bg-gradient-to-r from-blue-500 to-blue-600 text-white px-4 py-2 rounded-lg font-bold text-base shadow-md">
                                {formatCurrency(payment.total_amount)}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="py-3 px-3 border-l-2 border-gray-600">
                            <div className="flex justify-center">
                              <div className="inline-block bg-gradient-to-r from-green-500 to-green-600 text-white px-4 py-2 rounded-lg font-bold text-base shadow-md">
                                {formatCurrency(payment.paid_amount)}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="py-3 px-3 border-l-2 border-gray-600">
                            <div className="flex justify-center">
                              <div className={`inline-block px-4 py-2 rounded-lg font-bold text-base shadow-md ${
                                payment.balance > 0 
                                  ? 'bg-gradient-to-r from-red-500 to-red-600 text-white' 
                                  : 'bg-gradient-to-r from-gray-500 to-gray-600 text-white'
                              }`}>
                                {formatCurrency(payment.balance)}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="py-3 px-3 border-l-2 border-gray-600">
                            <div className="flex justify-center">
                              <div className="bg-gray-700 rounded-lg px-3 py-2 border border-gray-500">
                                <span className="text-white font-bold text-sm">
                                  {formatPeriodDate(payment.due_date)}
                                </span>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="py-3 px-3 border-l-2 border-gray-600">
                            <div className="flex justify-center">
                              <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold shadow-md ${
                                getStatusColor(payment.status) === 'green' ? 'bg-gradient-to-r from-green-500 to-green-600 text-white' :
                                getStatusColor(payment.status) === 'blue' ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white' :
                                getStatusColor(payment.status) === 'red' ? 'bg-gradient-to-r from-red-500 to-red-600 text-white' :
                                getStatusColor(payment.status) === 'orange' ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white' :
                                'bg-gradient-to-r from-yellow-500 to-yellow-600 text-white'
                              }`}>
                                {getStatusIcon(payment.status)}
                                <span className="font-bold">{PAYMENT_STATUS.find(s => s.value === payment.status)?.label_ar}</span>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="py-3 px-3">
                            <div className="flex items-center justify-center space-x-1 space-x-reverse">
                              {payment.balance > 0 && (() => {
                                const config = getCollectionButtonConfig(payment, hasCarryover);
                                return (
                                  <Button
                                    size="sm"
                                    onClick={() => {
                                      if (config.useCarryoverModal) {
                                        setShowCarryoverModal(payment.lease_id);
                                      } else {
                                        setShowCollectModal(payment);
                                        setCollectAmount(formatCurrency(payment.balance));
                                      }
                                    }}
                                    className={`text-white text-xs font-bold px-1 py-1 shadow-md hover:shadow-lg transition-all ${
                                      config.color === 'orange' 
                                        ? 'bg-gradient-to-r from-orange-600 to-orange-700 hover:from-orange-700 hover:to-orange-800'
                                        : config.color === 'blue'
                                        ? 'bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800'
                                        : 'bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800'
                                    }`}
                                  >
                                    {config.icon === 'eye' ? <Eye className="w-3 h-3" /> : <DollarSign className="w-3 h-3" />}
                                    <span className="hidden sm:inline">{config.text}</span>
                                    {config.badge && <span className="mr-1">({config.badge})</span>}
                                  </Button>
                                );
                              })()}
                              {payment.receipts && payment.receipts.length > 0 && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleViewReceipt(payment.receipts[0].id)}
                                  className="text-xs font-bold px-1 py-1 border-blue-300 text-blue-700 hover:bg-blue-50"
                                >
                                  <ReceiptIcon className="w-3 h-3" />
                                  <span className="hidden sm:inline">({payment.receipts.length})</span>
                                </Button>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                        
                        {/* Expanded Carryover Breakdown Row */}
                        {isGroupedPayment(payment) && expandedLease === payment.lease_id && hasCarryover && (
                          <TableRow className="bg-gray-800">
                            <TableCell colSpan={10} className="py-4 px-4">
                              <div className="bg-gray-700 rounded-lg p-4">
                                <CarryoverBreakdown 
                                  breakdown={payment.carryover_breakdown || []}
                                  totalCarryover={(payment as any).total_carryover_amount}
                                  className="border-gray-600"
                                />
                              </div>
                            </TableCell>
                          </TableRow>
                        )}
                        </React.Fragment>
                      );
                    })}
                  </TableBody>
                </Table>
                </div>

                {/* Mobile/Tablet Card View */}
                <div className="lg:hidden space-y-4 p-4">
                  {payments.map((payment, index) => {
                    const hasCarryover = (payment as any).total_carryover_amount > 0;
                    const groupedData = (payment as any)._grouped;
                    
                    return (
                      <Card key={payment.id} className={`bg-gray-800 border-2 border-gray-700 shadow-lg ${
                        hasCarryover ? 'border-r-4 border-orange-500' : ''
                      }`}>
                        <CardContent className="p-4">
                          {/* Header with Renter Info */}
                          <div className="flex items-center justify-between mb-4">
                            <div className="flex-1">
                              <h3 className="text-lg font-bold text-white">{payment.renter_name}</h3>
                              {payment.renter_phone && (
                                <p className="text-sm text-gray-300">{payment.renter_phone}</p>
                              )}
                            </div>
                            <div className={`px-3 py-1 rounded-full text-xs font-bold ${
                              getStatusColor(payment.status) === 'green' ? 'bg-green-500 text-white' :
                              getStatusColor(payment.status) === 'blue' ? 'bg-blue-500 text-white' :
                              getStatusColor(payment.status) === 'red' ? 'bg-red-500 text-white' :
                              getStatusColor(payment.status) === 'orange' ? 'bg-orange-500 text-white' :
                              'bg-yellow-500 text-white'
                            }`}>
                              {PAYMENT_STATUS.find(s => s.value === payment.status)?.label_ar}
                            </div>
                          </div>

                          {/* Property Info */}
                          <div className="mb-4">
                            <div className="flex items-center gap-2 mb-2">
                              <Building className="h-4 w-4 text-blue-400" />
                              <span className="text-sm font-bold text-white">{payment.building_name}</span>
                            </div>
                            <p className="text-sm text-gray-300">
                              ط{payment.floor_number} - و{payment.unit_number}
                            </p>
                          </div>

                          {/* Financial Summary */}
                          <div className="grid grid-cols-2 gap-3 mb-4">
                            <div className="bg-gray-700 rounded-lg p-3">
                              <div className="text-xs text-gray-400 mb-1">الأساسي</div>
                              <div className="text-sm font-bold text-white">
                                {formatCurrency(payment.amount)}
                              </div>
                            </div>
                            
                            <div className="bg-gray-700 rounded-lg p-3">
                              <div className="text-xs text-gray-400 mb-1">الإجمالي</div>
                              <div className="text-sm font-bold text-blue-400">
                                {formatCurrency(payment.total_amount)}
                              </div>
                            </div>
                            
                            <div className="bg-gray-700 rounded-lg p-3">
                              <div className="text-xs text-gray-400 mb-1">المدفوع</div>
                              <div className="text-sm font-bold text-green-400">
                                {formatCurrency(payment.paid_amount)}
                              </div>
                            </div>
                            
                            <div className="bg-gray-700 rounded-lg p-3">
                              <div className="text-xs text-gray-400 mb-1">المتبقي</div>
                              <div className={`text-sm font-bold ${
                                payment.balance > 0 ? 'text-red-400' : 'text-gray-400'
                              }`}>
                                {formatCurrency(payment.balance)}
                              </div>
                            </div>
                          </div>

                          {/* Carryover Info */}
                          {hasCarryover && (
                            <div className="mb-4 p-3 bg-orange-900/20 border border-orange-500/30 rounded-lg">
                              <div className="flex items-center gap-2 mb-2">
                                <AlertTriangle className="h-4 w-4 text-orange-400" />
                                <span className="text-sm font-bold text-orange-400">المتأخرات</span>
                              </div>
                              <div className="text-lg font-bold text-orange-300">
                                {formatCurrency((payment as any).total_carryover_amount)}
                              </div>
                              <div className="text-xs text-orange-400">
                                متأخرات ({groupedData?.overdue_count || (payment as any)._individual?.carryover_month_count || 0} شهور)
                              </div>
                              {isGroupedPayment(payment) && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => setExpandedLease(expandedLease === payment.lease_id ? null : payment.lease_id)}
                                  className="mt-2 text-xs border-orange-400 text-orange-400 hover:bg-orange-400 hover:text-gray-900"
                                >
                                  {expandedLease === payment.lease_id ? 'إخفاء التفاصيل' : 'عرض التفاصيل'}
                                </Button>
                              )}
                            </div>
                          )}

                          {/* Expanded Carryover Breakdown */}
                          {isGroupedPayment(payment) && expandedLease === payment.lease_id && hasCarryover && (
                            <div className="mb-4">
                              <CarryoverBreakdown 
                                breakdown={payment.carryover_breakdown || []}
                                totalCarryover={(payment as any).total_carryover_amount}
                                className="border-gray-600 bg-gray-700"
                              />
                            </div>
                          )}

                          {/* Due Date */}
                          <div className="mb-4">
                            <div className="flex items-center gap-2">
                              <Calendar className="h-4 w-4 text-gray-400" />
                              <span className="text-sm text-gray-400">الاستحقاق:</span>
                              <span className="text-sm font-bold text-white">
                                {formatPeriodDate(payment.due_date)}
                              </span>
                            </div>
                          </div>

                          {/* Actions */}
                          <div className="flex gap-2">
                            {payment.balance > 0 && (() => {
                              const config = getCollectionButtonConfig(payment, hasCarryover);
                              return (
                                <Button
                                  size="sm"
                                  onClick={() => {
                                    if (config.useCarryoverModal) {
                                      setShowCarryoverModal(payment.lease_id);
                                    } else {
                                      setShowCollectModal(payment);
                                      setCollectAmount(formatCurrency(payment.balance));
                                    }
                                  }}
                                  className={`flex-1 text-white text-sm font-bold py-2 ${
                                    config.color === 'orange' 
                                      ? 'bg-gradient-to-r from-orange-600 to-orange-700 hover:from-orange-700 hover:to-orange-800'
                                      : config.color === 'blue'
                                      ? 'bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800'
                                      : 'bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800'
                                  }`}
                                >
                                  {config.icon === 'eye' ? (
                                    <>
                                      <Eye className="w-4 h-4 ml-2" />
                                      {config.text}
                                    </>
                                  ) : (
                                    <>
                                      <DollarSign className="w-4 h-4 ml-2" />
                                      {config.text}
                                    </>
                                  )}
                                  {config.badge && <span className="mr-1">({config.badge})</span>}
                                </Button>
                              );
                            })()}
                            
                            {payment.receipts && payment.receipts.length > 0 && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleViewReceipt(payment.receipts[0].id)}
                                className="px-4 py-2 border-blue-400 text-blue-400 hover:bg-blue-400 hover:text-gray-900"
                              >
                                <ReceiptIcon className="w-4 h-4" />
                                <span className="ml-1">({payment.receipts.length})</span>
                              </Button>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </>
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
                  <ProfessionalNumberInput
                    value={collectAmount}
                    onChange={setCollectAmount}
                    placeholder="أدخل المبلغ"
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
                                  {(payment as any).total_carryover_amount > 0 && (
                                    <div className="text-sm text-orange-600 font-medium">
                                      متأخرات سابقة: {formatCurrency((payment as any).total_carryover_amount)}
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
                          <ProfessionalNumberInput
                            value={fifoAmount}
                            onChange={(e) => {
                              setFifoAmount(e);
                              setShowFifoPreview(false);
                            }}
                            placeholder="Enter amount"
                            showCurrency={true}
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
                      {fifoAmount && parseFloat(fifoAmount.replace(/,/g, '')) > 0 && (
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
                              معاينة توزيع {formatCurrency(parseFloat(fifoAmount.replace(/,/g, '')) || 0)}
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
                            <ReceiptIcon className="h-4 w-4" />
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
    
    {/* Receipt Modal */}
    <ReceiptModal
      receipt={selectedReceipt}
      isOpen={showReceiptModal}
      onClose={handleCloseReceiptModal}
      copyType="renter"
    />
    </div>
  );
}












