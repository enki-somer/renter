'use client';

import React, { useState } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  AlertTriangle, 
  CheckCircle, 
  Clock,
  Receipt,
  Eye,
  EyeOff,
  BarChart3,
  PieChart,
  Calendar
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { paymentApi } from '../../lib/api';
import { CarryoverBreakdown } from './CarryoverBreakdown';
import { CarryoverHistory } from './CarryoverHistory';
import { FIFOPaymentModal } from './FIFOPaymentModal';

interface LeaseSummaryDashboardProps {
  leaseId: string;
  className?: string;
}

export function LeaseSummaryDashboard({ leaseId, className = '' }: LeaseSummaryDashboardProps) {
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedPaymentForHistory, setSelectedPaymentForHistory] = useState<string | null>(null);
  const [showAllPayments, setShowAllPayments] = useState(false);

  const { data: summary, isLoading, error, refetch } = useQuery({
    queryKey: ['lease-summary', leaseId],
    queryFn: () => paymentApi.getLeaseSummary(leaseId),
  });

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
    switch (status) {
      case 'paid': return 'text-green-600 bg-green-50 border-green-200';
      case 'partial': return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'overdue': return 'text-red-600 bg-red-50 border-red-200';
      case 'partial_overdue': return 'text-orange-600 bg-orange-50 border-orange-200';
      default: return 'text-yellow-600 bg-yellow-50 border-yellow-200';
    }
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

  if (isLoading) {
    return (
      <div className={`space-y-6 ${className}`}>
        {[1, 2, 3].map((i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader>
              <div className="h-6 bg-gray-200 rounded w-1/3"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            </CardHeader>
            <CardContent>
              <div className="h-32 bg-gray-200 rounded"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (error || !summary) {
    return (
      <Card className={className}>
        <CardContent className="py-8">
          <div className="text-center">
            <AlertTriangle className="h-12 w-12 text-red-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">خطأ في تحميل البيانات</h3>
            <p className="text-gray-600 mb-4">لا يمكن تحميل ملخص العقد في الوقت الحالي</p>
            <Button onClick={() => refetch()} variant="outline">
              إعادة المحاولة
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  const unpaidPayments = summary.payments.filter(p => p.balance > 0);
  const displayedPayments = showAllPayments ? summary.payments : summary.payments.slice(0, 5);

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header Card */}
      <Card className="border-l-4 border-l-blue-500">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-xl">
                ملخص عقد الإيجار
              </CardTitle>
              <CardDescription className="text-base mt-1">
                {summary.renter_info?.name_ar} - {summary.renter_info?.unit_number} ({summary.renter_info?.building_name_ar})
              </CardDescription>
            </div>
            {unpaidPayments.length > 0 && (
              <Button
                onClick={() => setShowPaymentModal(true)}
                className="flex items-center gap-2"
              >
                <Receipt className="h-4 w-4" />
                تحصيل دفعة
              </Button>
            )}
          </div>
        </CardHeader>
      </Card>

      {/* Financial Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">إجمالي المستحق</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatCurrency(summary.financial_summary.total_due)}
                </p>
              </div>
              <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <DollarSign className="h-6 w-6 text-blue-600" />
              </div>
            </div>
            <div className="mt-2 flex items-center text-sm">
              <span className="text-gray-600">
                معدل التحصيل: {summary.financial_summary.collection_rate.toFixed(1)}%
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">المتبقي</p>
                <p className="text-2xl font-bold text-red-600">
                  {formatCurrency(summary.financial_summary.total_balance)}
                </p>
              </div>
              <div className="h-12 w-12 bg-red-100 rounded-lg flex items-center justify-center">
                <TrendingDown className="h-6 w-6 text-red-600" />
              </div>
            </div>
            <div className="mt-2 flex items-center text-sm">
              <span className="text-gray-600">
                {summary.payment_counts.overdue_payments} دفعة متأخرة
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">المتأخرات</p>
                <p className="text-2xl font-bold text-orange-600">
                  {formatCurrency(summary.financial_summary.total_carryover)}
                </p>
              </div>
              <div className="h-12 w-12 bg-orange-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="h-6 w-6 text-orange-600" />
              </div>
            </div>
            <div className="mt-2 flex items-center text-sm">
              <span className="text-gray-600">من فترات سابقة</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">الغرامات</p>
                <p className="text-2xl font-bold text-red-600">
                  {formatCurrency(summary.financial_summary.total_penalty)}
                </p>
              </div>
              <div className="h-12 w-12 bg-red-100 rounded-lg flex items-center justify-center">
                <AlertTriangle className="h-6 w-6 text-red-600" />
              </div>
            </div>
            <div className="mt-2 flex items-center text-sm">
              <span className="text-gray-600">غرامات التأخير</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Payment Status Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <PieChart className="h-5 w-5" />
            حالة الدفعات
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600">
                {summary.payment_counts.paid_payments}
              </div>
              <div className="text-sm text-gray-600">مدفوعة</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600">
                {summary.payment_counts.partial_payments}
              </div>
              <div className="text-sm text-gray-600">جزئية</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-red-600">
                {summary.payment_counts.overdue_payments}
              </div>
              <div className="text-sm text-gray-600">متأخرة</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-gray-600">
                {summary.payment_counts.total_payments}
              </div>
              <div className="text-sm text-gray-600">إجمالي</div>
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
              سجل الدفعات
            </CardTitle>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowAllPayments(!showAllPayments)}
              className="flex items-center gap-2"
            >
              {showAllPayments ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              {showAllPayments ? 'إخفاء' : 'عرض الكل'}
            </Button>
          </div>
          <CardDescription>
            {summary.payments.length} دفعة إجمالية
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {displayedPayments.map((payment) => (
              <div key={payment.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className={`flex items-center gap-2 px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(payment.status)}`}>
                      {getStatusIcon(payment.status)}
                      {payment.status_ar}
                    </div>
                    <div className="text-sm text-gray-600">
                      <Calendar className="h-3 w-3 inline mr-1" />
                      {formatDate(payment.period_start)} - {formatDate(payment.period_end)}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold">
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
                {(payment.carryover_amount > 0 || payment.penalty_amount > 0) && (
                  <div className="mb-3">
                    <CarryoverBreakdown 
                      breakdown={[]}
                      totalCarryover={payment.carryover_amount || 0}
                      className="mb-0"
                    />
                  </div>
                )}

                {/* Actions */}
                <div className="flex justify-end gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSelectedPaymentForHistory(
                      selectedPaymentForHistory === payment.id ? null : payment.id
                    )}
                    className="flex items-center gap-2"
                  >
                    <Clock className="h-3 w-3" />
                    تاريخ الترحيل
                  </Button>
                </div>

                {/* Carryover History */}
                {selectedPaymentForHistory === payment.id && (
                  <div className="mt-4 pt-4 border-t">
                    <CarryoverHistory paymentId={payment.id} />
                  </div>
                )}
              </div>
            ))}

            {!showAllPayments && summary.payments.length > 5 && (
              <div className="text-center py-4">
                <Button
                  variant="outline"
                  onClick={() => setShowAllPayments(true)}
                  className="flex items-center gap-2"
                >
                  <Eye className="h-4 w-4" />
                  عرض {summary.payments.length - 5} دفعة أخرى
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* FIFO Payment Modal */}
      {showPaymentModal && summary.renter_info && (
        <FIFOPaymentModal
          leaseId={leaseId}
          renterName={summary.renter_info.name}
          renterNameAr={summary.renter_info.name_ar}
          unitInfo={`${summary.renter_info.unit_number} - ${summary.renter_info.building_name_ar}`}
          isOpen={showPaymentModal}
          onClose={() => setShowPaymentModal(false)}
          onSuccess={() => {
            refetch();
            setShowPaymentModal(false);
          }}
        />
      )}
    </div>
  );
}

export default LeaseSummaryDashboard;



