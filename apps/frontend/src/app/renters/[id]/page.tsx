'use client';

import { useState, useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, 
  User, 
  Phone, 
  Mail, 
  MapPin, 
  Calendar, 
  Hash, 
  FileText, 
  Edit, 
  Home, 
  DollarSign, 
  Clock, 
  XCircle, 
  AlertCircle, 
  CreditCard,
  FileSpreadsheet,
  Shield,
  Eye,
  Lock
} from 'lucide-react';
import { renterApi, leaseApi, paymentApi } from '../../../lib/api';
import { PaymentReceipt } from '../../../types';
import ReceiptPrint from '../../../components/collector/ReceiptPrint';
import { Renter, Lease, Payment } from '../../../types';
import { Button } from '../../../components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../../components/ui/table';
import AdminLayout from '../../../components/layout/AdminLayout';
import { FullPageLoading } from '../../../components/ui/UnifiedLoadingSystem';
import RenterForm from '../../../components/forms/RenterForm';
import LeaseForm from '../../../components/forms/LeaseForm';
import ContractViewer from '../../../components/lease/ContractViewer';
import AdminCollectionModal from '../../../components/admin/AdminCollectionModal';
import MonthFilter from '../../../components/collectors/MonthFilter';
import { toast } from 'sonner';
import { useAuth } from '../../../hooks/useAuth';

// Helper function to format numbers with commas (no decimal places)
const formatNumber = (num: number | string | undefined | null): string => {
  if (num === undefined || num === null) return '0';
  const numValue = typeof num === 'string' ? parseFloat(num) : num;
  if (isNaN(numValue)) return '0';
  return numValue.toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
};

// Helper function to format period date for advance payments
const formatPeriodDate = (periodStart: string | undefined | null): string => {
  if (!periodStart) return 'غير محدد';
  const date = new Date(periodStart);
  const monthNames = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 
                      'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  return `${monthNames[date.getMonth()]} ${date.getFullYear()}`;
};

// Helper function to format date for display
const formatDisplayDate = (dateStr: string | undefined | null): string => {
  if (!dateStr) return 'غير محدد';
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return 'غير محدد';
  return `${date.getDate().toString().padStart(2, '0')}/${(date.getMonth() + 1).toString().padStart(2, '0')}/${date.getFullYear()}`;
};

// Excel/CSV Export utility
const exportToExcel = (data: any[], filename: string, headers: { key: string; label: string }[]) => {
  const BOM = '\uFEFF';
  const headerRow = headers.map(h => h.label).join(',');
  const rows = data.map(item => 
    headers.map(h => {
      const value = item[h.key];
      const stringValue = String(value ?? '').replace(/"/g, '""');
      return stringValue.includes(',') || stringValue.includes('"') 
        ? `"${stringValue}"` 
        : stringValue;
    }).join(',')
  );
  
  const csvContent = BOM + [headerRow, ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${filename}_${new Date().toISOString().split('T')[0]}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  toast.success('تم تصدير البيانات بنجاح');
};

export default function RenterDetailPage() {
  const params = useParams();
  const router = useRouter();
  const renterId = params.id as string;
  const queryClient = useQueryClient();

  const [editingRenter, setEditingRenter] = useState<Renter | null>(null);
  const [viewingContract, setViewingContract] = useState<string | null>(null);
  const [editingLease, setEditingLease] = useState<Lease | null>(null);
  const [showCollectionModal, setShowCollectionModal] = useState(false);
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  // Month filter state
  const now = new Date();
  const [filterMonth, setFilterMonth] = useState(now.getMonth() + 1);
  const [filterYear, setFilterYear] = useState(now.getFullYear());

  // Fetch renter details
  const { data: renter, isLoading: renterLoading, error: renterError } = useQuery({
    queryKey: ['renters', renterId],
    queryFn: () => renterApi.getById(renterId),
    enabled: !!renterId,
  });

  // Fetch renter's leases
  const { data: leases = [] } = useQuery({
    queryKey: ['renters', renterId, 'leases'],
    queryFn: () => leaseApi.getByRenterId(renterId),
    enabled: !!renterId,
  });

  // Fetch payment history
  const { data: payments = [], isLoading: paymentsLoading } = useQuery({
    queryKey: ['renters', renterId, 'payments'],
    queryFn: () => paymentApi.getByRenterId(renterId),
    enabled: !!renterId,
  });

  // Fetch receipt history
  const { data: receipts = [] } = useQuery({
    queryKey: ['renters', renterId, 'receipts'],
    queryFn: () => paymentApi.getReceiptsByRenterId(renterId),
    enabled: !!renterId,
  });

  const [selectedReceipt, setSelectedReceipt] = useState<PaymentReceipt | null>(null);
  const [viewingReceipt, setViewingReceipt] = useState(false);

  // Type for leases with unit information
  type LeaseWithUnitInfo = Lease & {
    unit_number?: string;
    unit_type_ar?: string;
    building_name_ar?: string;
    floor_number?: number;
  };

  // Find receipt for a payment
  const getReceiptForPayment = (paymentId: string) => {
    return receipts.find(r => r.payment_id === paymentId);
  };

  // Filter payments by month/year
  const filteredPayments = useMemo(() => {
    return payments.filter(payment => {
      // Use payment_date or period_start for filtering
      const dateStr = payment.payment_date || payment.period_start;
      if (!dateStr) return false;
      
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) return false;
      
      const matchesMonthYear = date.getMonth() + 1 === filterMonth && date.getFullYear() === filterYear;
      
      if (!matchesMonthYear) return false;
      
      // For promotional payments, only show the one with a receipt
      if (payment.payment_method === 'promotional') {
        const receipt = receipts.find(r => r.payment_id === payment.id);
        return !!receipt;
      }
      
      // For non-promotional payments, show all
      return true;
    });
  }, [payments, filterMonth, filterYear, receipts]);

  // Get active lease (before early returns to maintain hook order)
  const activeLease = leases.find(l => l.status === 'active') || leases[0];
  const activeLeaseWithUnit = activeLease as LeaseWithUnitInfo | undefined;

  // Check if current month is within promotional period and already paid
  const isPromotionalMonthPaid = useMemo(() => {
    if (!activeLeaseWithUnit || activeLeaseWithUnit.payment_type !== 'promotional') return false;
    if (!activeLeaseWithUnit.promotional_period_months || !activeLeaseWithUnit.lease_start_date) return false;
    
    const now = new Date();
    const currentMonth = now.getMonth() + 1;
    const currentYear = now.getFullYear();
    const leaseStartDate = new Date(activeLeaseWithUnit.lease_start_date);
    const leaseStartMonth = leaseStartDate.getMonth() + 1;
    const leaseStartYear = leaseStartDate.getFullYear();
    
    const monthsFromStart = (currentYear - leaseStartYear) * 12 + (currentMonth - leaseStartMonth);
    const isWithinPromotionalPeriod = monthsFromStart >= 0 && monthsFromStart < activeLeaseWithUnit.promotional_period_months;
    
    if (!isWithinPromotionalPeriod) return false;
    
    // Check if payment exists for current month
    return payments.some(p => {
      if (!p.period_start) return false;
      const paymentDate = new Date(p.period_start);
      return paymentDate.getMonth() + 1 === currentMonth 
        && paymentDate.getFullYear() === currentYear 
        && p.status === 'paid'
        && p.payment_method === 'promotional';
    });
  }, [activeLeaseWithUnit, payments]);

  // Export handler - uses filtered data
  const handleExportPayments = () => {
    if (filteredPayments.length === 0) {
      toast.error('لا توجد بيانات للتصدير');
      return;
    }

    const monthNames = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 
                        'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

    const exportData = filteredPayments.map(p => {
      const receipt = getReceiptForPayment(p.id);
      const dateStr = p.payment_date || p.period_start;
      
      return {
        date: formatDisplayDate(dateStr),
        amount: formatNumber(p.amount),
        paid_amount: formatNumber(p.paid_amount),
        type: p.payment_type_ar || p.payment_type || 'إيجار',
        method: p.payment_method_ar || p.payment_method || 'غير محدد',
        status: p.status_ar || p.status,
        receipt_number: receipt?.receipt_number || '-',
      };
    });
    
    const filename = `مدفوعات_${renter?.name || 'مستأجر'}_${monthNames[filterMonth - 1]}_${filterYear}`;
    
    exportToExcel(exportData, filename, [
      { key: 'date', label: 'التاريخ' },
      { key: 'amount', label: 'المبلغ' },
      { key: 'paid_amount', label: 'المدفوع' },
      { key: 'type', label: 'النوع' },
      { key: 'method', label: 'الطريقة' },
      { key: 'status', label: 'الحالة' },
      { key: 'receipt_number', label: 'رقم الإيصال' },
    ]);
  };

  if (renterLoading) {
    return <FullPageLoading text="جاري تحميل بيانات المستأجر..." />;
  }

  if (renterError || !renter) {
    return (
      <AdminLayout>
        <div className="min-h-screen flex items-center justify-center p-6">
          <div className="bg-white rounded-2xl border border-gray-200 p-8 text-center max-w-md w-full shadow-sm">
            <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-4">
              <XCircle className="w-8 h-8 text-red-500" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">خطأ في تحميل البيانات</h3>
            <p className="text-sm text-gray-500 mb-6">لم يتم العثور على المستأجر</p>
            <Button onClick={() => router.push('/renters')} variant="outline">
              <ArrowLeft className="w-4 h-4 ml-2" />
              العودة
            </Button>
          </div>
        </div>
      </AdminLayout>
    );
  }

  const leasesWithUnit = leases as LeaseWithUnitInfo[];

  const hasUnpaidInsurance = activeLeaseWithUnit?.insurance_amount 
    && activeLeaseWithUnit.insurance_amount > 0
    && !payments.some(p => p.payment_type === 'insurance' && p.status === 'paid');

  return (
    <AdminLayout>
      <div className="min-h-screen bg-gray-50/30">
        {/* Header */}
        <div className="bg-white border-b border-gray-200">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5">
            <div className="flex flex-col sm:flex-row gap-4">
              {/* Back + Avatar + Info */}
              <div className="flex items-center gap-4 flex-1">
                <Button
                  onClick={() => router.push('/renters')}
                  variant="ghost"
                  size="sm"
                  className="shrink-0"
                >
                  <ArrowLeft className="w-4 h-4" />
                </Button>
                
                <div className="w-14 h-14 rounded-full bg-gradient-to-br from-primary/90 to-primary flex items-center justify-center shadow-md overflow-hidden shrink-0">
                  {renter.profile_picture ? (
                    <img src={renter.profile_picture} alt={renter.name} className="w-full h-full object-cover" />
                  ) : (
                    <User className="w-7 h-7 text-white" />
                  )}
                </div>
                
                <div className="flex-1 min-w-0">
                  <h1 className="text-xl font-bold text-gray-900 truncate">{renter.name}</h1>
                  
                  {/* Contact & Info Row */}
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1.5 text-sm text-gray-500">
                    {renter.phone && (
                      <span className="flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5" />
                        <span dir="ltr">{renter.phone}</span>
                      </span>
                    )}
                    {renter.email && (
                      <span className="flex items-center gap-1.5">
                        <Mail className="w-3.5 h-3.5" />
                        <span dir="ltr" className="truncate max-w-[160px]">{renter.email}</span>
                      </span>
                    )}
                    {renter.national_id && (
                      <span className="flex items-center gap-1.5">
                        <Hash className="w-3.5 h-3.5" />
                        {renter.national_id}
                      </span>
                    )}
                    <span className="flex items-center gap-1.5 text-gray-400">
                      <Calendar className="w-3.5 h-3.5" />
                      مسجل: {formatDisplayDate(renter.created_at)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 shrink-0">
                <Button onClick={() => setEditingRenter(renter)} variant="outline" size="sm">
                  <Edit className="w-4 h-4 ml-2" />
                  تعديل
                </Button>
                {isAdmin && activeLeaseWithUnit && !isPromotionalMonthPaid && (
                  <Button onClick={() => setShowCollectionModal(true)} size="sm">
                    <DollarSign className="w-4 h-4 ml-2" />
                    تحصيل
                  </Button>
                )}
                {isAdmin && activeLeaseWithUnit && isPromotionalMonthPaid && (
                  <div className="text-xs text-purple-600 font-medium px-2 py-1 bg-purple-50 rounded border border-purple-200">
                    مدفوع (ترويجي)
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-5">
          
          {/* Current Lease Card */}
          {activeLeaseWithUnit && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm"
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-gray-900 flex items-center gap-2">
                  <Home className="w-4 h-4 text-primary" />
                  العقد الحالي
                </h2>
                <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                  activeLeaseWithUnit.status === 'active' 
                    ? 'bg-green-50 text-green-600' 
                    : 'bg-gray-100 text-gray-600'
                }`}>
                  {activeLeaseWithUnit.status_ar}
                </span>
              </div>
              
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <p className="text-xs text-gray-400 mb-1">الإيجار</p>
                  <p className="text-lg font-bold text-primary">
                    {formatNumber(activeLeaseWithUnit.payment_type === 'promotional' 
                      ? activeLeaseWithUnit.promotional_rent_amount 
                      : activeLeaseWithUnit.rent_amount)} <span className="text-sm font-normal">د</span>
                  </p>
                  {activeLeaseWithUnit.payment_type === 'promotional' && (
                    <div className="mt-2 p-2 bg-amber-50 border border-amber-200 rounded-lg">
                      <p className="text-xs font-semibold text-amber-800 mb-1">
                        بعد {activeLeaseWithUnit.promotional_period_months} شهر:
                      </p>
                      <p className="text-sm font-bold text-amber-900">
                        {formatNumber(activeLeaseWithUnit.regular_rent_amount)} د
                      </p>
                    </div>
                  )}
                </div>
                <div>
                  <p className="text-xs text-gray-400 mb-1">الوحدة</p>
                  <p className="text-base font-semibold text-gray-900">{activeLeaseWithUnit.unit_number}</p>
                  <p className="text-xs text-gray-500">{activeLeaseWithUnit.unit_type_ar}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 mb-1">المبنى</p>
                  <p className="text-base font-medium text-gray-700">{activeLeaseWithUnit.building_name_ar}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 mb-1">يوم الدفع</p>
                  <p className="text-base font-medium text-gray-700">{activeLeaseWithUnit.payment_day || 1} من كل شهر</p>
                </div>
              </div>

              {/* Insurance Warning */}
              {hasUnpaidInsurance && (
                <div className="mt-4 bg-amber-50 border border-amber-200 rounded-lg p-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-amber-600" />
                    <span className="text-sm text-amber-700">
                      تأمين غير مدفوع: <strong>{formatNumber(activeLeaseWithUnit?.insurance_amount)} د</strong>
                    </span>
                  </div>
                  {isAdmin && (
                    <Button
                      onClick={() => {
                        setShowCollectionModal(true);
                        (window as any).__isInsuranceCollection = true;
                      }}
                      size="sm"
                      variant="outline"
                      className="h-7 text-xs border-amber-400 text-amber-700 hover:bg-amber-100 hover:text-color-black cursor-pointer"
                    >
                      تحصيل التأمين
                    </Button>
                  )}
                </div>
              )}
            </motion.div>
          )}

          {/* Tenant Credentials Section (Admin Only) */}
          {isAdmin && renter.user_id && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.03 }}
              className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm"
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-gray-900 flex items-center gap-2">
                  <Shield className="w-4 h-4 text-primary" />
                  بيانات تسجيل الدخول
                </h2>
                <Button 
                  onClick={() => {
                    // Get username from user_id - we'll need to fetch user details
                    // For now, show a message
                    toast.info('يمكن تعديل بيانات تسجيل الدخول من نموذج التعديل');
                    setEditingRenter(renter);
                  }} 
                  variant="outline" 
                  size="sm"
                >
                  <Edit className="w-4 h-4 ml-2" />
                  تعديل
                </Button>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm text-gray-600">معرف المستخدم</span>
                  <span className="font-mono text-sm text-gray-900">{renter.user_id}</span>
                </div>
                <div className="text-xs text-gray-500 flex items-center gap-1">
                  <Lock className="w-3 h-3" />
                  كلمة المرور محمية ولا يمكن عرضها
                </div>
              </div>
            </motion.div>
          )}

          {/* Additional Info Row */}
          {(renter.address || renter.address_ar || renter.emergency_contact_name || renter.notes || renter.notes_ar) && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 }}
              className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm"
            >
              <div className="flex flex-wrap gap-x-6 gap-y-3 text-sm">
                {(renter.address || renter.address_ar) && (
                  <div className="flex items-center gap-2 text-gray-600">
                    <MapPin className="w-4 h-4 text-gray-400" />
                    <span>{renter.address_ar || renter.address}</span>
                  </div>
                )}
                {renter.emergency_contact_name && (
                  <div className="flex items-center gap-2 text-gray-600">
                    <Shield className="w-4 h-4 text-gray-400" />
                    <span>طوارئ: {renter.emergency_contact_name}</span>
                    {renter.emergency_contact_phone && (
                      <span dir="ltr" className="text-gray-400">({renter.emergency_contact_phone})</span>
                    )}
                  </div>
                )}
                {(renter.notes || renter.notes_ar) && (
                  <div className="flex items-start gap-2 text-gray-500 w-full">
                    <FileText className="w-4 h-4 text-gray-400 mt-0.5" />
                    <span className="flex-1">{renter.notes_ar || renter.notes}</span>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* Payment History with Receipts */}
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 border-b border-gray-200">
              <h2 className="font-semibold text-gray-900 flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-primary" />
                سجل المدفوعات والإيصالات
                <span className="text-xs font-normal text-gray-400">
                  ({filteredPayments.length} من {payments.length})
                </span>
              </h2>
              <div className="flex items-center gap-2 flex-wrap">
                <MonthFilter
                  month={filterMonth}
                  year={filterYear}
                  onMonthChange={setFilterMonth}
                  onYearChange={setFilterYear}
                />
                {filteredPayments.length > 0 && (
                  <Button onClick={handleExportPayments} size="sm" variant="outline" className="h-9 text-xs">
                    <FileSpreadsheet className="w-3.5 h-3.5 ml-1.5" />
                    تصدير
                  </Button>
                )}
              </div>
            </div>
            
            <div className="overflow-x-auto">
              {paymentsLoading ? (
                <div className="py-16 text-center">
                  <Clock className="w-8 h-8 text-gray-300 mx-auto mb-2 animate-pulse" />
                  <p className="text-sm text-gray-400">جاري التحميل...</p>
                </div>
              ) : filteredPayments.length === 0 ? (
                <div className="py-16 text-center">
                  <CreditCard className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                  <p className="text-sm text-gray-400">لا توجد مدفوعات في هذا الشهر</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow className="bg-gray-50/80 hover:bg-gray-50/80">
                      <TableHead className="text-right font-medium text-gray-600">التاريخ</TableHead>
                      <TableHead className="text-right font-medium text-gray-600">المبلغ</TableHead>
                      <TableHead className="text-right font-medium text-gray-600">المدفوع</TableHead>
                      <TableHead className="text-right font-medium text-gray-600">النوع</TableHead>
                      <TableHead className="text-right font-medium text-gray-600">الحالة</TableHead>
                      <TableHead className="text-center font-medium text-gray-600">الإيصال</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredPayments.map((payment) => {
                      const receipt = getReceiptForPayment(payment.id);
                      return (
                        <TableRow key={payment.id} className="hover:bg-gray-50/50">
                          <TableCell className="py-3">
                            {payment.advance_payment_id || payment.is_advance_payment ? (
                              <div>
                                <span className="text-gray-900">{formatPeriodDate(payment.period_start)}</span>
                                <span className="text-xs text-primary block">
                                  {payment.is_advance_payment ? `مقدمة ${payment.advance_period_months} أشهر` : 'مدفوع مسبقاً'}
                                </span>
                              </div>
                            ) : (
                              <span className="text-gray-900">
                                {formatDisplayDate(payment.payment_date)}
                              </span>
                            )}
                          </TableCell>
                          <TableCell className="py-3 text-gray-900 font-medium">{formatNumber(payment.amount)} د</TableCell>
                          <TableCell className="py-3">
                            <span className={parseFloat(payment.paid_amount.toString()) >= parseFloat(payment.amount.toString()) ? 'text-green-600 font-medium' : 'text-amber-600'}>
                              {formatNumber(payment.paid_amount)} د
                            </span>
                          </TableCell>
                          <TableCell className="py-3">
                            {payment.payment_type === 'prorata' ? (
                              <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-purple-50 text-purple-700 border border-purple-200">
                                دخول مبكر
                              </span>
                            ) : (
                              <span className="text-gray-500">{payment.payment_type_ar || 'إيجار'}</span>
                            )}
                          </TableCell>
                          <TableCell className="py-3">
                            <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                              payment.status === 'paid' ? 'bg-green-50 text-green-600' :
                              payment.status === 'partial' ? 'bg-amber-50 text-amber-600' :
                              payment.status === 'overdue' ? 'bg-red-50 text-red-600' :
                              'bg-gray-100 text-gray-500'
                            }`}>
                              {payment.status_ar || payment.status}
                            </span>
                          </TableCell>
                          <TableCell className="py-3 text-center">
                            {receipt ? (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  setSelectedReceipt(receipt);
                                  setViewingReceipt(true);
                                }}
                                className="h-7 px-3 text-xs"
                              >
                                <Eye className="w-3.5 h-3.5 ml-1" />
                                عرض
                              </Button>
                            ) : (
                              <span className="text-gray-300 text-xs">—</span>
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              )}
            </div>
          </motion.div>

          {/* Lease History */}
          {leases.length > 0 && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden"
            >
              <div className="px-5 py-4 border-b border-gray-200">
                <h2 className="font-semibold text-gray-900 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-primary" />
                  تاريخ العقود
                  <span className="text-xs font-normal text-gray-400">({leases.length})</span>
                </h2>
              </div>
              
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-gray-50/80 hover:bg-gray-50/80">
                      <TableHead className="text-right font-medium text-gray-600">الوحدة</TableHead>
                      <TableHead className="text-right font-medium text-gray-600">المبنى</TableHead>
                      <TableHead className="text-right font-medium text-gray-600">الإيجار</TableHead>
                      <TableHead className="text-right font-medium text-gray-600">الفترة</TableHead>
                      <TableHead className="text-right font-medium text-gray-600">الحالة</TableHead>
                      <TableHead className="text-center font-medium text-gray-600">العقد</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {leasesWithUnit.map((lease) => (
                      <TableRow key={lease.id} className="hover:bg-gray-50/50">
                        <TableCell className="py-3">
                          <span className="font-medium text-gray-900">{lease.unit_number || '-'}</span>
                          {lease.unit_type_ar && <span className="text-xs text-gray-400 block">{lease.unit_type_ar}</span>}
                        </TableCell>
                        <TableCell className="py-3 text-gray-600">{lease.building_name_ar || '-'}</TableCell>
                        <TableCell className="py-3">
                          <span className="text-primary font-medium">
                            {formatNumber(lease.payment_type === 'promotional' ? lease.promotional_rent_amount : lease.rent_amount)} د
                          </span>
                          {lease.payment_type === 'promotional' && (
                            <span className="text-xs text-gray-400 block">ترويجي</span>
                          )}
                        </TableCell>
                        <TableCell className="py-3 text-gray-600 text-xs">
                          {formatDisplayDate(lease.lease_start_date)}
                          {lease.lease_end_date && <> ← {formatDisplayDate(lease.lease_end_date)}</>}
                        </TableCell>
                        <TableCell className="py-3">
                          <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                            lease.status === 'active' ? 'bg-green-50 text-green-600' :
                            lease.status === 'expired' ? 'bg-gray-100 text-gray-500' :
                            'bg-red-50 text-red-600'
                          }`}>
                            {lease.status_ar}
                          </span>
                        </TableCell>
                        <TableCell className="py-3 text-center">
                          <div className="flex gap-1 justify-center">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setViewingContract(lease.id)}
                              className="h-7 px-3 text-xs"
                            >
                              <Eye className="w-3.5 h-3.5 ml-1" />
                              عرض
                            </Button>
                            {lease.status === 'active' && (
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => setEditingLease(lease)}
                                className="h-7 px-2 text-xs"
                              >
                                <Edit className="w-3.5 h-3.5" />
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </motion.div>
          )}
        </div>

        {/* Modals */}
        {editingRenter && (
          <RenterForm
            renter={editingRenter}
            onClose={() => setEditingRenter(null)}
            onSuccess={() => {
              setEditingRenter(null);
              queryClient.invalidateQueries({ queryKey: ['renters', renterId] });
            }}
          />
        )}

        {editingLease && (
          <LeaseForm
            lease={editingLease}
            onClose={() => setEditingLease(null)}
            onSuccess={() => {
              setEditingLease(null);
              queryClient.invalidateQueries({ queryKey: ['renters', renterId, 'leases'] });
              queryClient.invalidateQueries({ queryKey: ['renters', renterId] });
            }}
          />
        )}

        {viewingContract && (
          <ContractViewer
            leaseId={viewingContract}
            onClose={() => setViewingContract(null)}
            onEdit={() => {
              setViewingContract(null);
              const lease = leases.find(l => l.id === viewingContract);
              if (lease) setEditingLease(lease);
            }}
          />
        )}

        {showCollectionModal && activeLeaseWithUnit && (
          <AdminCollectionModal
            lease={activeLeaseWithUnit}
            renterName={renter.name}
            unitNumber={activeLeaseWithUnit.unit_number}
            buildingName={activeLeaseWithUnit.building_name_ar}
            isInsuranceCollection={(window as any).__isInsuranceCollection || false}
            onClose={() => {
              setShowCollectionModal(false);
              (window as any).__isInsuranceCollection = false;
            }}
            onSuccess={() => {
              setShowCollectionModal(false);
              (window as any).__isInsuranceCollection = false;
              queryClient.invalidateQueries({ queryKey: ['renters', renterId, 'payments'] });
              queryClient.invalidateQueries({ queryKey: ['renters', renterId, 'receipts'] });
              queryClient.invalidateQueries({ queryKey: ['renters', renterId] });
            }}
          />
        )}

        {viewingReceipt && selectedReceipt && activeLeaseWithUnit && (
          <ReceiptPrint
            receipt={selectedReceipt}
            unit={{
              lease: activeLeaseWithUnit,
              renter: renter,
              unit_number: activeLeaseWithUnit.unit_number || '',
              building_name_ar: activeLeaseWithUnit.building_name_ar || '',
            } as any}
            amount={selectedReceipt.amount}
            paymentMethod={selectedReceipt.receipt_data?.payment_method_ar || 'نقدي'}
            onClose={() => {
              setViewingReceipt(false);
              setSelectedReceipt(null);
            }}
          />
        )}
      </div>
    </AdminLayout>
  );
}
