'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { tenantApi } from '@/lib/api';
import { FullPageLoading } from '@/components/ui/UnifiedLoadingSystem';
import { Receipt, CheckCircle, Clock, AlertCircle, XCircle, Eye } from 'lucide-react';
import ReceiptPrint from '@/components/collector/ReceiptPrint';
// Date formatting helper
const formatDate = (dateStr: string): string => {
  const date = new Date(dateStr);
  const months = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
};

export default function TenantPaymentsPage() {
  const [selectedPayment, setSelectedPayment] = useState<string | null>(null);
  const { data: paymentHistory, isLoading } = useQuery({
    queryKey: ['tenant', 'payments'],
    queryFn: tenantApi.getPaymentHistory,
  });

  const { data: receipt, isLoading: isLoadingReceipt } = useQuery({
    queryKey: ['tenant', 'receipt', selectedPayment],
    queryFn: () => tenantApi.getPaymentReceipt(selectedPayment!),
    enabled: !!selectedPayment,
  });

  if (isLoading) {
    return <FullPageLoading text="جاري تحميل سجل المدفوعات..." />;
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'paid':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'partial':
        return <Clock className="w-5 h-5 text-orange-600" />;
      case 'overdue':
      case 'partial_overdue':
        return <AlertCircle className="w-5 h-5 text-red-600" />;
      default:
        return <Clock className="w-5 h-5 text-gray-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid':
        return 'bg-green-100 text-green-700 border-green-200';
      case 'partial':
        return 'bg-orange-100 text-orange-700 border-orange-200';
      case 'overdue':
      case 'partial_overdue':
        return 'bg-red-100 text-red-700 border-red-200';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  // Format promotional payment title with all months
  const formatPromotionalTitle = (receiptData: any): string => {
    if (!receiptData?.payment_details || !Array.isArray(receiptData.payment_details)) {
      return '';
    }
    
    const monthNames = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 
                       'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
    
    const details = receiptData.payment_details;
    if (details.length === 0) return '';
    
    const firstMonth = details[0];
    const lastMonth = details[details.length - 1];
    
    const firstMonthName = monthNames[firstMonth.month - 1];
    const lastMonthName = monthNames[lastMonth.month - 1];
    
    if (details.length === 1) {
      return `${firstMonthName} ${firstMonth.year}`;
    }
    
    if (firstMonth.year === lastMonth.year) {
      return `${firstMonthName} - ${lastMonthName} ${firstMonth.year}`;
    } else {
      return `${firstMonthName} ${firstMonth.year} - ${lastMonthName} ${lastMonth.year}`;
    }
  };

  return (
    <div className="space-y-4 md:space-y-6">
      <div className="bg-white rounded-2xl p-4 md:p-6 shadow-sm border border-gray-200">
        <h2 className="text-lg md:text-xl font-bold text-gray-900 mb-1">سجل المدفوعات</h2>
        <p className="text-sm md:text-base text-gray-500">عرض جميع المدفوعات حسب الشهر</p>
      </div>

      {!paymentHistory || paymentHistory.length === 0 ? (
        <div className="bg-white rounded-2xl p-8 md:p-12 text-center border border-gray-200">
          <Receipt className="w-12 h-12 md:w-16 md:h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600 md:text-lg">لا توجد مدفوعات مسجلة</p>
        </div>
      ) : (
        <div className="space-y-3 md:space-y-4">
          {paymentHistory.map((monthData) => {
            // Check if this month has a promotional payment
            const promotionalPayment = monthData.payments.find(
              p => p.payment_method === 'promotional' || p.receipt_data?.is_promotional
            );
            
            const title = promotionalPayment?.receipt_data 
              ? formatPromotionalTitle(promotionalPayment.receipt_data)
              : `${monthData.month_name_ar} ${monthData.year}`;
            
            return (
            <div
              key={`${monthData.year}-${monthData.month}`}
              className="bg-white rounded-2xl p-4 md:p-6 shadow-sm border border-gray-200"
            >
              <div className="flex items-center justify-between mb-3 md:mb-4">
                <div>
                  <h3 className="font-bold text-gray-900 text-lg md:text-xl">
                    {title}
                  </h3>
                  {promotionalPayment?.receipt_data && (
                    <p className="text-xs md:text-sm text-amber-600 mt-1 font-medium">
                      دفعة ترويجية ({promotionalPayment.receipt_data.promotional_period_months} أشهر)
                    </p>
                  )}
                </div>
                <div className="text-left">
                  <div className="text-sm md:text-base text-gray-500">المدفوع</div>
                  <div className="font-bold text-gray-900 md:text-lg">
                    {monthData.total_paid.toLocaleString()} / {monthData.total_amount.toLocaleString()} د.ع
                  </div>
                </div>
              </div>

              <div className="space-y-2 md:space-y-3">
                {monthData.payments.map((payment) => (
                  <div
                    key={payment.id}
                    className="flex items-center justify-between p-3 md:p-4 rounded-xl border-2 bg-gray-50 cursor-pointer hover:bg-gray-100 transition-colors"
                    onClick={() => setSelectedPayment(payment.id)}
                  >
                    <div className="flex items-center gap-3 flex-1">
                      {getStatusIcon(payment.status)}
                      <div className="flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-semibold text-gray-900 md:text-base">
                            {payment.amount.toLocaleString()} د.ع
                          </span>
                          <span
                            className={`px-2 py-0.5 md:px-3 md:py-1 rounded-full text-xs md:text-sm font-medium border ${getStatusColor(
                              payment.status
                            )}`}
                          >
                            {payment.status_ar}
                          </span>
                        </div>
                        {payment.payment_date && (
                          <div className="text-xs md:text-sm text-gray-500 mt-1">
                            تم الدفع: {formatDate(payment.payment_date)}
                          </div>
                        )}
                        {payment.due_date && !payment.payment_date && (
                          <div className="text-xs md:text-sm text-gray-500 mt-1">
                            مستحق: {formatDate(payment.due_date)}
                          </div>
                        )}
                      </div>
                    </div>
                    {payment.receipt_number && payment.status === 'paid' && (
                      <button className="p-2 md:p-3 hover:bg-gray-200 rounded-lg transition-colors">
                        <Eye className="w-4 h-4 md:w-5 md:h-5 text-gray-600" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
            );
          })}
        </div>
      )}

      {/* Receipt Modal */}
      {selectedPayment && receipt && !isLoadingReceipt && (
        <ReceiptPrint
          receipt={receipt}
          unit={receipt.unit || {}}
          amount={receipt.amount || 0}
          paymentMethod={receipt.receipt_data?.payment_method_ar || receipt.receipt_data?.payment_method || 'نقدي'}
          onClose={() => setSelectedPayment(null)}
        />
      )}
    </div>
  );
}

