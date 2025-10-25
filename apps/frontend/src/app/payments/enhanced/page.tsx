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
  TrendingDown,
  Eye,
  BarChart3,
  Users,
  Building,
  Search,
  RefreshCw
} from 'lucide-react';
import { paymentApi } from '../../../lib/api';
import { PaymentWithDetails, PAYMENT_STATUS } from '../../../types';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card';
import AdminLayout from '../../../components/layout/AdminLayout';
import { CarryoverBreakdown } from '../../../components/payments/CarryoverBreakdown';
import { FIFOPaymentModal } from '../../../components/payments/FIFOPaymentModal';
import { FullPageLoading } from '../../../components/ui/UnifiedLoadingSystem';
import { LeaseSummaryDashboard } from '../../../components/payments/LeaseSummaryDashboard';

export default function EnhancedPaymentsPage() {
  const [selectedMonth, setSelectedMonth] = useState(0); // 0 = All months
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLeaseForSummary, setSelectedLeaseForSummary] = useState<string | null>(null);
  const [showFIFOModal, setShowFIFOModal] = useState<{
    leaseId: string;
    renterName: string;
    renterNameAr: string;
    unitInfo: string;
  } | null>(null);
  const [expandedPayments, setExpandedPayments] = useState<Set<string>>(new Set());

  const queryClient = useQueryClient();

  // Fetch payment statistics
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['payment-stats', selectedMonth, selectedYear],
    queryFn: () => paymentApi.getStats(selectedMonth === 0 ? undefined : selectedMonth, selectedYear),
  });

  // Fetch payments with filters
  const { data: payments = [], isLoading, error, refetch } = useQuery({
    queryKey: ['payments', selectedMonth, selectedYear, statusFilter],
    queryFn: () => paymentApi.getAll({
      month: selectedMonth === 0 ? undefined : selectedMonth,
      year: selectedYear,
      status: statusFilter || undefined,
    }),
  });

  // Fetch overdue payments
  const { data: overduePayments = [] } = useQuery({
    queryKey: ['overdue-payments'],
    queryFn: paymentApi.getOverduePayments,
  });

  // Generate payments mutation
  const generatePaymentsMutation = useMutation({
    mutationFn: (params: { month: number; year: number }) => paymentApi.generatePayments(params),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payments'] });
      queryClient.invalidateQueries({ queryKey: ['payment-stats'] });
      queryClient.invalidateQueries({ queryKey: ['overdue-payments'] });
    },
  });

  // Show loading spinner while fetching payments
  if (isLoading || statsLoading) {
    return <FullPageLoading text="جاري تحميل المدفوعات المحسنة..." />;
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

  const getStatusColor = (status: string) => {
    const statusConfig = PAYMENT_STATUS.find(s => s.value === status);
    return statusConfig?.color || 'gray';
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'paid': return <CheckCircle className="h-4 w-4" />;
      case 'partial': return <Clock className="h-4 w-4" />;
      case 'overdue': return <AlertTriangle className="h-4 w-4" />;
      case 'partial_overdue': return <AlertTriangle className="h-4 w-4" />;
      default: return <Clock className="h-4 w-4" />;
    }
  };

  // Filter payments based on search term
  const filteredPayments = payments.filter(payment => {
    if (!searchTerm) return true;
    const searchLower = searchTerm.toLowerCase();
    return (
      payment.lease?.renter?.name?.toLowerCase().includes(searchLower) ||
      payment.lease?.renter?.name_ar?.toLowerCase().includes(searchLower) ||
      payment.lease?.unit?.unit_number?.toLowerCase().includes(searchLower) ||
      (payment.lease as any)?.building?.name?.toLowerCase().includes(searchLower) ||
      (payment.lease as any)?.building?.name_ar?.toLowerCase().includes(searchLower)
    );
  });

  // Group payments by lease for better organization
  const paymentsByLease = filteredPayments.reduce((acc, payment) => {
    const leaseId = payment.lease_id;
    if (!acc[leaseId]) {
      acc[leaseId] = [];
    }
    acc[leaseId].push(payment);
    return acc;
  }, {} as Record<string, PaymentWithDetails[]>);

  const togglePaymentExpansion = (paymentId: string) => {
    const newExpanded = new Set(expandedPayments);
    if (newExpanded.has(paymentId)) {
      newExpanded.delete(paymentId);
    } else {
      newExpanded.add(paymentId);
    }
    setExpandedPayments(newExpanded);
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              إدارة الدفعات المتقدمة
            </h1>
            <p className="text-gray-600 mt-1">
              نظام شامل لإدارة الدفعات مع المتأخرات والغرامات
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button
              onClick={() => refetch()}
              variant="outline"
              size="sm"
              className="flex items-center gap-2"
            >
              <RefreshCw className="h-4 w-4" />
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

        {/* Enhanced Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">إجمالي المستحق</p>
                  <p className="text-3xl font-bold text-gray-900">
                    {statsLoading ? '...' : formatCurrency(stats?.totalDue || 0)}
                  </p>
                </div>
                <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <DollarSign className="h-6 w-6 text-blue-600" />
                </div>
              </div>
              <div className="mt-4 flex items-center text-sm">
                <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
                <span className="text-green-600">
                  معدل التحصيل: {statsLoading ? '...' : `${stats?.collectionRate || 0}%`}
                </span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">المتحصل</p>
                  <p className="text-3xl font-bold text-green-600">
                    {statsLoading ? '...' : formatCurrency(stats?.totalCollected || 0)}
                  </p>
                </div>
                <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <CheckCircle className="h-6 w-6 text-green-600" />
                </div>
              </div>
              <div className="mt-4 flex items-center text-sm">
                <span className="text-gray-600">
                  {payments.filter(p => p.status === 'paid').length} دفعة مكتملة
                </span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">المتأخرات</p>
                  <p className="text-3xl font-bold text-red-600">
                    {statsLoading ? '...' : formatCurrency(stats?.totalOverdue || 0)}
                  </p>
                </div>
                <div className="h-12 w-12 bg-red-100 rounded-lg flex items-center justify-center">
                  <AlertTriangle className="h-6 w-6 text-red-600" />
                </div>
              </div>
              <div className="mt-4 flex items-center text-sm">
                <TrendingDown className="h-4 w-4 text-red-500 mr-1" />
                <span className="text-red-600">
                  {overduePayments.length} دفعة متأخرة
                </span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">المعلقة</p>
                  <p className="text-3xl font-bold text-yellow-600">
                    {statsLoading ? '...' : formatCurrency(stats?.totalPending || 0)}
                  </p>
                </div>
                <div className="h-12 w-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                  <Clock className="h-6 w-6 text-yellow-600" />
                </div>
              </div>
              <div className="mt-4 flex items-center text-sm">
                <span className="text-gray-600">
                  {payments.filter(p => p.status === 'pending').length} دفعة معلقة
                </span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters and Search */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              البحث والتصفية
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  البحث
                </label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    type="text"
                    placeholder="ابحث بالاسم أو رقم الوحدة..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  الشهر
                </label>
                <select
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value={0}>جميع الأشهر</option>
                  {Array.from({ length: 12 }, (_, i) => (
                    <option key={i + 1} value={i + 1}>
                      {new Date(0, i).toLocaleDateString('ar-IQ', { month: 'long' })}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  السنة
                </label>
                <select
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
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

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  الحالة
                </label>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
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

        {/* Payments List */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                الدفعات ({filteredPayments.length})
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="animate-pulse border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                      <div className="h-4 bg-gray-200 rounded w-1/6"></div>
                    </div>
                    <div className="h-20 bg-gray-200 rounded"></div>
                  </div>
                ))}
              </div>
            ) : error ? (
              <div className="text-center py-8">
                <AlertTriangle className="h-12 w-12 text-red-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">خطأ في تحميل البيانات</h3>
                <p className="text-gray-600 mb-4">لا يمكن تحميل الدفعات في الوقت الحالي</p>
                <Button onClick={refetch} variant="outline">
                  إعادة المحاولة
                </Button>
              </div>
            ) : filteredPayments.length === 0 ? (
              <div className="text-center py-8">
                <Receipt className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">لا توجد دفعات تطابق المعايير المحددة</p>
              </div>
            ) : (
              <div className="space-y-4">
                {Object.entries(paymentsByLease).map(([leaseId, leasePayments]) => {
                  const firstPayment = leasePayments[0];
                  const hasCarryover = leasePayments.some(p => p.carryover_amount > 0 || p.penalty_amount > 0);
                  const unpaidCount = leasePayments.filter(p => p.balance > 0).length;
                  
                  return (
                    <div key={leaseId} className="border border-gray-200 rounded-lg overflow-hidden">
                      {/* Lease Header */}
                      <div className="bg-gray-50 px-4 py-3 border-b">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="flex items-center gap-2">
                              <Building className="h-4 w-4 text-gray-500" />
                              <span className="font-medium">
                                {firstPayment.lease?.renter?.name_ar} - {firstPayment.lease?.unit?.unit_number}
                              </span>
                            </div>
                            <div className="text-sm text-gray-600">
                              {(firstPayment.lease as any)?.building?.name_ar}
                            </div>
                            {hasCarryover && (
                              <div className="px-2 py-1 bg-orange-100 text-orange-700 rounded-full text-xs font-medium">
                                يحتوي على متأخرات
                              </div>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            {unpaidCount > 0 && (
                              <Button
                                size="sm"
                                onClick={() => setShowFIFOModal({
                                  leaseId,
                                  renterName: firstPayment.lease?.renter?.name || '',
                                  renterNameAr: firstPayment.lease?.renter?.name_ar || '',
                                  unitInfo: `${firstPayment.lease?.unit?.unit_number} - ${(firstPayment.lease as any)?.building?.name_ar}`
                                })}
                                className="flex items-center gap-2"
                              >
                                <Receipt className="h-3 w-3" />
                                تحصيل FIFO
                              </Button>
                            )}
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setSelectedLeaseForSummary(
                                selectedLeaseForSummary === leaseId ? null : leaseId
                              )}
                              className="flex items-center gap-2"
                            >
                              <Eye className="h-3 w-3" />
                              ملخص العقد
                            </Button>
                          </div>
                        </div>
                      </div>

                      {/* Payments for this lease */}
                      <div className="divide-y divide-gray-200">
                        {leasePayments.map((payment) => (
                          <div key={payment.id} className="p-4">
                            <div className="flex items-center justify-between mb-3">
                              <div className="flex items-center gap-3">
                                <div className={`flex items-center gap-2 px-2 py-1 rounded-full text-xs font-medium border ${
                                  getStatusColor(payment.status) === 'green' ? 'text-green-700 bg-green-50 border-green-200' :
                                  getStatusColor(payment.status) === 'blue' ? 'text-blue-700 bg-blue-50 border-blue-200' :
                                  getStatusColor(payment.status) === 'red' ? 'text-red-700 bg-red-50 border-red-200' :
                                  getStatusColor(payment.status) === 'orange' ? 'text-orange-700 bg-orange-50 border-orange-200' :
                                  'text-yellow-700 bg-yellow-50 border-yellow-200'
                                }`}>
                                  {getStatusIcon(payment.status)}
                                  {payment.status_ar}
                                </div>
                                <div className="text-sm text-gray-600">
                                  <Calendar className="h-3 w-3 inline mr-1" />
                                  {formatDate(payment.period_start)} - {formatDate(payment.period_end)}
                                </div>
                                <div className="text-sm text-gray-500">
                                  استحقاق: {formatDate(payment.due_date)}
                                </div>
                              </div>
                              <div className="text-right">
                                <div className="font-semibold text-lg">
                                  {formatCurrency(payment.total_amount)}
                                </div>
                                {payment.balance > 0 && (
                                  <div className="text-sm text-red-600">
                                    متبقي: {formatCurrency(payment.balance)}
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* Carryover Breakdown */}
                            <CarryoverBreakdown 
                              payment={payment}
                              showDetails={expandedPayments.has(payment.id)}
                              onToggleDetails={() => togglePaymentExpansion(payment.id)}
                            />
                          </div>
                        ))}
                      </div>

                      {/* Lease Summary */}
                      {selectedLeaseForSummary === leaseId && (
                        <div className="border-t bg-gray-50 p-4">
                          <LeaseSummaryDashboard leaseId={leaseId} />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* FIFO Payment Modal */}
        {showFIFOModal && (
          <FIFOPaymentModal
            leaseId={showFIFOModal.leaseId}
            renterName={showFIFOModal.renterName}
            renterNameAr={showFIFOModal.renterNameAr}
            unitInfo={showFIFOModal.unitInfo}
            isOpen={!!showFIFOModal}
            onClose={() => setShowFIFOModal(null)}
            onSuccess={() => {
              queryClient.invalidateQueries({ queryKey: ['payments'] });
              queryClient.invalidateQueries({ queryKey: ['payment-stats'] });
              queryClient.invalidateQueries({ queryKey: ['overdue-payments'] });
              setShowFIFOModal(null);
            }}
          />
        )}
      </div>
    </AdminLayout>
  );
}
