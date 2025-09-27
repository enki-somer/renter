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
  TrendingUp
} from 'lucide-react';
import { paymentApi } from '../../lib/api';
import { PaymentWithDetails, PAYMENT_STATUS } from '../../types';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import AdminLayout from '../../components/layout/AdminLayout';

export default function PaymentsPage() {
  const [selectedMonth, setSelectedMonth] = useState(0); // 0 = All months
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [showCollectModal, setShowCollectModal] = useState<PaymentWithDetails | null>(null);
  const [collectAmount, setCollectAmount] = useState<string>('');
  const [collectorName, setCollectorName] = useState('');
  const [notes, setNotes] = useState('');

  const queryClient = useQueryClient();

  // Fetch payment statistics
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['payment-stats', selectedMonth, selectedYear],
    queryFn: () => paymentApi.getStats(selectedMonth === 0 ? undefined : selectedMonth, selectedYear),
  });

  // Fetch payments with filters
  const { data: payments = [], isLoading, error } = useQuery({
    queryKey: ['payments', selectedMonth, selectedYear, statusFilter],
    queryFn: () => paymentApi.getAll({
      month: selectedMonth === 0 ? undefined : selectedMonth, // Don't filter by month if 0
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

  const getStatusColor = (status: string) => {
    const statusConfig = PAYMENT_STATUS.find(s => s.value === status);
    return statusConfig?.color || 'gray';
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'paid': return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'partial': return <Clock className="w-4 h-4 text-blue-600" />;
      case 'partial_overdue': return <AlertTriangle className="w-4 h-4 text-orange-600" />;
      case 'overdue': return <AlertTriangle className="w-4 h-4 text-red-600" />;
      default: return <Calendar className="w-4 h-4 text-yellow-600" />;
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'IQD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    // Create date in Baghdad timezone to match server
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: '2-digit', 
      year: 'numeric',
      timeZone: 'Asia/Baghdad'
    });
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('en-US').format(num);
  };

  return (
    <AdminLayout>
      <div className="container mx-auto px-6 py-8">
        {/* Premium Header Section */}
        <div className="mb-12">
          <div className="flex justify-between items-start mb-8">
            <div className="space-y-2">
              <div className="flex items-center space-x-3 space-x-reverse">
                <div className="p-3 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 shadow-lg shadow-amber-500/25">
                  <Receipt className="h-8 w-8 text-white" />
                </div>
                <div>
                  <h1 className="text-4xl font-bold text-white mb-2">
                    إدارة المدفوعات
                  </h1>
                  <p className="text-xl text-slate-300 font-medium">
                    تحصيل الإيجارات والمدفوعات النقدية
                  </p>
                </div>
              </div>
            </div>
            <button
              onClick={handleGeneratePayments}
              disabled={generatePaymentsMutation.isPending}
              className="relative group px-8 py-4 rounded-2xl font-semibold text-slate-900 transition-all duration-300 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
              style={{
                background: 'linear-gradient(135deg, #D4AF37 0%, #B8860B 100%)',
                boxShadow: '0 4px 15px rgba(212, 175, 55, 0.4)'
              }}
              onMouseEnter={(e) => {
                if (!generatePaymentsMutation.isPending) {
                  e.currentTarget.style.boxShadow = '0 6px 20px rgba(212, 175, 55, 0.6)';
                }
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = '0 4px 15px rgba(212, 175, 55, 0.4)';
              }}
            >
              <div className="flex items-center space-x-2 space-x-reverse">
                <Plus className="w-5 h-5" />
                <span>إنشاء دفعات الشهر</span>
              </div>
            </button>
          </div>
        </div>

        {/* Premium Statistics Cards */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            {[
              {
                title: 'إجمالي المستحق',
                subtitle: 'Total Due',
                value: formatCurrency(stats.totalDue),
                icon: DollarSign,
                gradient: 'from-blue-500 to-cyan-500',
                glow: 'shadow-blue-500/25'
              },
              {
                title: 'تم التحصيل',
                subtitle: 'Collected',
                value: formatCurrency(stats.totalCollected),
                icon: CheckCircle,
                gradient: 'from-emerald-500 to-teal-500',
                glow: 'shadow-emerald-500/25'
              },
              {
                title: 'متأخرات',
                subtitle: 'Overdue',
                value: formatCurrency(stats.totalOverdue),
                icon: AlertTriangle,
                gradient: 'from-red-500 to-rose-500',
                glow: 'shadow-red-500/25'
              },
              {
                title: 'معدل التحصيل',
                subtitle: 'Collection Rate',
                value: `${formatNumber(stats.collectionRate)}%`,
                icon: TrendingUp,
                gradient: 'from-violet-500 to-purple-500',
                glow: 'shadow-violet-500/25'
              }
            ].map((card, index) => {
              const Icon = card.icon;
              return (
                <div
                  key={index}
                  className={`relative group p-6 rounded-2xl transition-all duration-300 hover:scale-105 hover:shadow-2xl ${card.glow}`}
                  style={{
                    background: 'rgba(37, 37, 71, 0.6)',
                    backdropFilter: 'blur(15px)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)'
                  }}
                >
                  {/* Background Glow Effect */}
                  <div className={`absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-gradient-to-r ${card.gradient} blur-xl -z-10`}></div>
                  
                  <div className="flex items-center justify-between mb-4">
                    <div className={`p-3 rounded-xl bg-gradient-to-r ${card.gradient} shadow-lg`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-1">
                        {card.subtitle}
                      </p>
                      <p className="text-sm font-medium text-slate-300">
                        {card.title}
                      </p>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <p className="text-3xl font-bold text-white">
                      {card.value}
                    </p>
                    <div className="flex items-center space-x-2 space-x-reverse">
                      <div className="w-full h-2 bg-slate-700 rounded-full overflow-hidden">
                        <div 
                          className={`h-full bg-gradient-to-r ${card.gradient} rounded-full transition-all duration-1000 ease-out`}
                          style={{ width: '75%' }}
                        ></div>
                      </div>
                      <span className="text-xs text-slate-400 font-medium">75%</span>
                    </div>
                  </div>
                  
                  {/* Corner Accent */}
                  <div className={`absolute top-2 right-2 w-2 h-2 rounded-full bg-gradient-to-r ${card.gradient} opacity-60`}></div>
                </div>
              );
            })}
          </div>
        )}

        {/* Premium Filters Section */}
        <div 
          className="mb-8 p-6 rounded-2xl"
          style={{
            background: 'rgba(37, 37, 71, 0.6)',
            backdropFilter: 'blur(15px)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)'
          }}
        >
          <div className="flex items-center space-x-3 space-x-reverse mb-6">
            <div className="p-2 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-500">
              <Filter className="w-5 h-5 text-white" />
            </div>
            <h3 className="text-xl font-semibold text-white">تصفية المدفوعات</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-300">الشهر</label>
              <div className="relative">
                 <select
                   value={selectedMonth}
                   onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
                   className="w-full p-3 rounded-xl text-white transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-amber-400 appearance-none cursor-pointer"
                   style={{
                     background: 'rgba(255, 255, 255, 0.05)',
                     border: '1px solid rgba(255, 255, 255, 0.1)',
                     backdropFilter: 'blur(10px)'
                   }}
                 >
                   <option value={0} className="bg-slate-800 text-white">
                     جميع الأشهر (All Months)
                   </option>
                   {[
                     'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
                     'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
                   ].map((monthName, i) => (
                     <option key={i + 1} value={i + 1} className="bg-slate-800 text-white">
                       {monthName}
                     </option>
                   ))}
                 </select>
                <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
                  <Calendar className="w-4 h-4 text-slate-400" />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-300">السنة</label>
              <div className="relative">
                <select
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                  className="w-full p-3 rounded-xl text-white transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-amber-400 appearance-none cursor-pointer"
                  style={{
                    background: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    backdropFilter: 'blur(10px)'
                  }}
                >
                  {Array.from({ length: 5 }, (_, i) => (
                    <option key={2023 + i} value={2023 + i} className="bg-slate-800 text-white">
                      {2023 + i}
                    </option>
                  ))}
                </select>
                <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
                  <Calendar className="w-4 h-4 text-slate-400" />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-300">الحالة</label>
              <div className="relative">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full p-3 rounded-xl text-white transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-amber-400 appearance-none cursor-pointer"
                  style={{
                    background: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    backdropFilter: 'blur(10px)'
                  }}
                >
                  <option value="" className="bg-slate-800 text-white">جميع الحالات</option>
                  {PAYMENT_STATUS.map(status => (
                    <option key={status.value} value={status.value} className="bg-slate-800 text-white">
                      {status.label_ar}
                    </option>
                  ))}
                </select>
                <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
                  <Filter className="w-4 h-4 text-slate-400" />
                </div>
              </div>
            </div>

            <div className="flex items-end">
               <button
                 onClick={() => {
                   setStatusFilter('');
                   setSelectedMonth(0); // Reset to "All Months"
                   setSelectedYear(new Date().getFullYear());
                 }}
                 className="w-full p-3 rounded-xl font-medium text-slate-300 hover:text-white transition-all duration-300 hover:scale-105"
                 style={{
                   background: 'rgba(255, 255, 255, 0.1)',
                   border: '1px solid rgba(255, 255, 255, 0.2)',
                   backdropFilter: 'blur(10px)'
                 }}
               >
                 مسح الفلاتر
               </button>
            </div>
          </div>
        </div>

      {/* Payments List */}
       <Card>
         <CardHeader>
           <CardTitle>قائمة المدفوعات</CardTitle>
           <CardDescription>
             {payments.length} دفعة {selectedMonth === 0 ? `لجميع أشهر ${selectedYear}` : `لشهر ${selectedMonth}/${selectedYear}`}
           </CardDescription>
         </CardHeader>
        <CardContent>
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
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-right p-3">المستأجر</th>
                    <th className="text-right p-3">العقار</th>
                    <th className="text-right p-3">المبلغ</th>
                    <th className="text-right p-3">المدفوع</th>
                    <th className="text-right p-3">المتبقي</th>
                    <th className="text-right p-3">تاريخ الاستحقاق</th>
                    <th className="text-right p-3">الحالة</th>
                    <th className="text-right p-3">الإجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((payment) => (
                    <tr key={payment.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="p-3">
                        <div>
                          <p className="font-medium">{payment.renter_name}</p>
                          {payment.renter_phone && (
                            <p className="text-sm text-gray-600">{payment.renter_phone}</p>
                          )}
                        </div>
                      </td>
                      <td className="p-3">
                        <div>
                          <p className="font-medium">{payment.building_name}</p>
                          <p className="text-sm text-gray-600">
                            الطابق {payment.floor_number} - وحدة {payment.unit_number}
                          </p>
                        </div>
                      </td>
                      <td className="p-3 font-medium">{formatCurrency(payment.amount)}</td>
                      <td className="p-3 text-green-600 font-medium">
                        {formatCurrency(payment.paid_amount)}
                      </td>
                      <td className="p-3 text-red-600 font-medium">
                        {formatCurrency(payment.balance)}
                      </td>
                      <td className="p-3">{formatDate(payment.due_date)}</td>
                      <td className="p-3">
                        <div className="flex items-center">
                          {getStatusIcon(payment.status)}
                          <span className="mr-2">
                            {PAYMENT_STATUS.find(s => s.value === payment.status)?.label_ar}
                          </span>
                        </div>
                      </td>
                      <td className="p-3">
                        {payment.balance > 0 && (
                          <Button
                            size="sm"
                            onClick={() => {
                              setShowCollectModal(payment);
                              setCollectAmount(payment.balance.toString());
                            }}
                            className="bg-green-600 hover:bg-green-700 text-white"
                          >
                            <DollarSign className="w-4 h-4 ml-1" />
                            تحصيل
                          </Button>
                        )}
                        {payment.receipts.length > 0 && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="mr-2"
                          >
                            <Receipt className="w-4 h-4 ml-1" />
                            إيصال
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Collect Payment Modal */}
      {showCollectModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-bold mb-4">تحصيل دفعة نقدية</h3>
            
            <div className="mb-4">
              <p className="text-sm text-gray-600">المستأجر: {showCollectModal.renter_name}</p>
              <p className="text-sm text-gray-600">
                العقار: {showCollectModal.building_name} - وحدة {showCollectModal.unit_number}
              </p>
              <p className="text-sm text-gray-600">
                المبلغ المستحق: {formatCurrency(showCollectModal.balance)}
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  المبلغ المحصل *
                </label>
                <Input
                  type="number"
                  value={collectAmount}
                  onChange={(e) => setCollectAmount(e.target.value)}
                  placeholder="أدخل المبلغ"
                  max={showCollectModal.balance}
                  step="0.01"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  اسم المحصل *
                </label>
                <Input
                  value={collectorName}
                  onChange={(e) => setCollectorName(e.target.value)}
                  placeholder="أدخل اسم المحصل"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  ملاحظات
                </label>
                <Input
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="ملاحظات إضافية (اختياري)"
                />
              </div>
            </div>

            <div className="flex justify-end space-x-2 space-x-reverse mt-6">
              <Button
                variant="outline"
                onClick={() => setShowCollectModal(null)}
              >
                إلغاء
              </Button>
              <Button
                onClick={handleCollectPayment}
                disabled={!collectAmount || !collectorName || collectPaymentMutation.isPending}
                className="bg-green-600 hover:bg-green-700 text-white"
              >
                {collectPaymentMutation.isPending ? 'جاري التحصيل...' : 'تحصيل الدفعة'}
              </Button>
            </div>
          </div>
        </div>
      )}
      </div>
    </AdminLayout>
  );
}
