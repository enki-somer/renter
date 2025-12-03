'use client';

import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, User, Phone, Mail, MapPin, Calendar, Hash, FileText, Edit, Home, Building, DollarSign, Clock, XCircle, AlertCircle, CreditCard } from 'lucide-react';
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
import { toast } from 'sonner';
import { useAuth } from '../../../hooks/useAuth';

// Helper function to format numbers with commas
const formatNumber = (num: number | string | undefined | null): string => {
  if (num === undefined || num === null) return '0';
  const numValue = typeof num === 'string' ? parseFloat(num) : num;
  if (isNaN(numValue)) return '0';
  return numValue.toLocaleString('en-US');
};

// Helper function to format period date for advance payments
const formatPeriodDate = (periodStart: string | undefined | null): string => {
  if (!periodStart) return 'غير محدد';
  const date = new Date(periodStart);
  const monthNames = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 
                      'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  return `${monthNames[date.getMonth()]} ${date.getFullYear()}`;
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

  // Fetch renter details
  const { data: renter, isLoading: renterLoading, error: renterError } = useQuery({
    queryKey: ['renters', renterId],
    queryFn: () => renterApi.getById(renterId),
    enabled: !!renterId,
  });

  // Fetch renter's leases
  const { data: leases = [], isLoading: leasesLoading } = useQuery({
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
  const { data: receipts = [], isLoading: receiptsLoading } = useQuery({
    queryKey: ['renters', renterId, 'receipts'],
    queryFn: () => paymentApi.getReceiptsByRenterId(renterId),
    enabled: !!renterId,
  });

  const [selectedReceipt, setSelectedReceipt] = useState<PaymentReceipt | null>(null);
  const [viewingReceipt, setViewingReceipt] = useState(false);

  // Type for leases with unit information (returned from API)
  type LeaseWithUnitInfo = Lease & {
    unit_number?: string;
    unit_type_ar?: string;
    building_name_ar?: string;
    floor_number?: number;
  };

  if (renterLoading) {
    return <FullPageLoading text="جاري تحميل بيانات المستأجر..." />;
  }

  if (renterError || !renter) {
    return (
      <AdminLayout>
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
          <div className="bg-white border border-gray-300 p-8 text-center max-w-md w-full">
            <div className="w-12 h-12 border border-red-300 bg-red-50 flex items-center justify-center mx-auto mb-4">
              <XCircle className="w-6 h-6 text-red-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">خطأ في تحميل البيانات</h3>
            <p className="text-sm text-gray-600 mb-6">لم يتم العثور على المستأجر أو حدث خطأ في التحميل</p>
            <Button onClick={() => router.push('/renters')} variant="outline" size="sm" className="border-gray-300 text-gray-700 hover:bg-gray-50">
              <ArrowLeft className="w-4 h-4 ml-2" />
              العودة إلى قائمة المستأجرين
            </Button>
          </div>
        </div>
      </AdminLayout>
    );
  }

  const activeLease = leases.find(l => l.status === 'active') || leases[0];

  // Type assertion for leases with unit info
  const activeLeaseWithUnit = activeLease as LeaseWithUnitInfo | undefined;
  const leasesWithUnit = leases as LeaseWithUnitInfo[];

  // Check if insurance is unpaid
  const hasUnpaidInsurance = activeLeaseWithUnit?.insurance_amount 
    && activeLeaseWithUnit.insurance_amount > 0
    && !payments.some(p => p.payment_type === 'insurance' && p.status === 'paid');

  return (
    <AdminLayout>
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <div className="bg-white border-b border-gray-300">
          <div className="max-w-full mx-auto px-4 sm:px-6 lg:px-8">
            {/* Header Content */}
            <div className="py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <Button
                  onClick={() => router.push('/renters')}
                  variant="outline"
                  size="sm"
                  className="border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white transition-all shadow-sm hover:shadow-md"
                >
                  <ArrowLeft className="w-4 h-4 ml-2" />
                  العودة
                </Button>
                <div className="w-12 h-12 border border-gray-300 bg-gray-50 flex items-center justify-center">
                  {renter.profile_picture ? (
                    <img
                      src={renter.profile_picture}
                      alt={renter.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <User className="w-6 h-6 text-gray-700" />
                  )}
                </div>
                <div>
                  <h1 className="text-2xl font-semibold text-gray-900">{renter.name || 'بدون اسم'}</h1>
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={() => setEditingRenter(renter)}
                  variant="outline"
                  size="sm"
                  className="border-blue-600 text-blue-600 hover:bg-blue-600/10"
                >
                  <Edit className="w-4 h-4 ml-2" />
                  تعديل البيانات
                </Button>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
          {/* Personal Information */}
          <div className="bg-white border border-gray-300">
            <div className="px-6 py-4 border-b border-gray-300 bg-gray-50">
              <h2 className="text-lg font-semibold text-gray-900">المعلومات الشخصية</h2>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">الاسم الكامل</label>
                  <div className="flex items-center gap-2 pt-1">
                    <User className="w-4 h-4 text-gray-400" />
                    <p className="text-base text-gray-900 font-medium">{renter.name || 'غير محدد'}</p>
                  </div>
                </div>

                {renter.phone && (
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">الهاتف</label>
                    <div className="flex items-center gap-2 pt-1">
                      <Phone className="w-4 h-4 text-gray-400" />
                      <p className="text-base text-gray-900 font-medium" dir="ltr">{renter.phone}</p>
                    </div>
                  </div>
                )}

                {renter.email && (
                  <div className="space-y-1 md:col-span-2">
                    <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">البريد الإلكتروني</label>
                    <div className="flex items-center gap-2 pt-1">
                      <Mail className="w-4 h-4 text-gray-400" />
                      <p className="text-base text-gray-900 font-medium break-all" dir="ltr">{renter.email}</p>
                    </div>
                  </div>
                )}

                {renter.national_id && (
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">رقم الهوية الوطنية</label>
                    <div className="flex items-center gap-2 pt-1">
                      <Hash className="w-4 h-4 text-gray-400" />
                      <p className="text-base text-gray-900 font-medium">{renter.national_id}</p>
                    </div>
                  </div>
                )}

                {(renter.address || renter.address_ar) && (
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">العنوان</label>
                    <div className="flex items-center gap-2 pt-1">
                      <MapPin className="w-4 h-4 text-gray-400" />
                      <p className="text-base text-gray-900 font-medium">{renter.address_ar || renter.address}</p>
                    </div>
                  </div>
                )}

                <div className="space-y-1">
                  <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">تاريخ التسجيل</label>
                  <div className="flex items-center gap-2 pt-1">
                    <Calendar className="w-4 h-4 text-gray-400" />
                    <p className="text-base text-gray-900 font-medium">
                      {new Date(renter.created_at).toLocaleDateString('en-GB', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </p>
                  </div>
                </div>

                {renter.emergency_contact_name && (
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">جهة الاتصال للطوارئ</label>
                    <div className="flex items-center gap-2 pt-1">
                      <Phone className="w-4 h-4 text-gray-400" />
                      <div>
                        <p className="text-base text-gray-900 font-medium">{renter.emergency_contact_name}</p>
                        {renter.emergency_contact_phone && (
                          <p className="text-sm text-gray-600" dir="ltr">{renter.emergency_contact_phone}</p>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {(renter.notes || renter.notes_ar) && (
                <div className="mt-6 pt-6 border-t border-gray-200">
                  <label className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2 block">ملاحظات</label>
                  <p className="text-sm text-gray-900">{renter.notes_ar || renter.notes}</p>
                </div>
              )}
            </div>
          </div>

          {/* Current Lease Information */}
          {activeLeaseWithUnit && (
            <div className="bg-white border border-gray-300">
              <div className="px-6 py-4 border-b border-gray-300 bg-gray-50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <h2 className="text-lg font-semibold text-gray-900">معلومات العقد الحالي</h2>
                {isAdmin && (
                  <Button
                    onClick={() => setShowCollectionModal(true)}
                    size="sm"
                    className="bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    <DollarSign className="w-4 h-4 ml-2" />
                    تحصيل إيجار
                  </Button>
                )}
              </div>
              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">مبلغ الإيجار</label>
                    <div className="flex items-center gap-2 pt-1">
                      <DollarSign className="w-4 h-4 text-blue-600" />
                      <p className="text-lg text-gray-900 font-semibold">
                        {activeLeaseWithUnit.payment_type === 'promotional' && activeLeaseWithUnit.promotional_rent_amount
                          ? `${formatNumber(activeLeaseWithUnit.promotional_rent_amount)} دينار`
                          : `${formatNumber(activeLeaseWithUnit.regular_rent_amount ?? activeLeaseWithUnit.rent_amount)} دينار`}
                      </p>
                    </div>
                    {activeLeaseWithUnit.payment_type === 'promotional' && (
                      <p className="text-xs text-gray-500 mt-1">
                        بعد {activeLeaseWithUnit.promotional_period_months} شهر: {formatNumber(activeLeaseWithUnit.regular_rent_amount)} دينار
                      </p>
                    )}
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">الوحدة المؤجرة</label>
                    <div className="flex items-center gap-2 pt-1">
                      <Home className="w-4 h-4 text-blue-600" />
                      <div>
                        <p className="text-base text-gray-900 font-medium">
                          {activeLeaseWithUnit.unit_number || 'غير محدد'}
                        </p>
                        {activeLeaseWithUnit.unit_type_ar && (
                          <p className="text-xs text-gray-500 mt-1">
                            {activeLeaseWithUnit.unit_type_ar}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">حالة العقد</label>
                    <div className="flex items-center gap-2 pt-1">
                      <FileText className="w-4 h-4 text-gray-400" />
                      <div>
                        <p className="text-base text-gray-900 font-medium">{activeLeaseWithUnit.status_ar}</p>
                        <p className="text-xs text-gray-500 mt-1">
                          تاريخ البدء: {new Date(activeLeaseWithUnit.lease_start_date).toLocaleDateString('en-GB')}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Insurance Payment Status */}
                {hasUnpaidInsurance && (
                  <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <AlertCircle className="w-5 h-5 text-blue-600 ml-2" />
                        <div>
                          <p className="text-sm font-semibold text-blue-900">تأمين غير مدفوع</p>
                          <p className="text-xs text-blue-700 mt-1">
                            المبلغ المطلوب: {formatNumber(activeLeaseWithUnit?.insurance_amount)} دينار
                          </p>
                        </div>
                      </div>
                      {isAdmin && (
                        <Button
                          onClick={() => {
                            // Open insurance collection modal
                            setShowCollectionModal(true);
                            // Set flag to indicate this is insurance collection
                            (window as any).__isInsuranceCollection = true;
                          }}
                          size="sm"
                          className="bg-blue-600 hover:bg-blue-700 text-white"
                        >
                          <DollarSign className="w-4 h-4 ml-2" />
                          تحصيل التأمين
                        </Button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Payment History */}
          <div className="bg-white border border-gray-300">
            <div className="px-6 py-4 border-b border-gray-300 bg-gray-50">
              <h2 className="text-lg font-semibold text-gray-900">تاريخ المدفوعات</h2>
            </div>
            <div className="p-6">
              
              {paymentsLoading ? (
                <div className="p-12 text-center border-t border-gray-200">
                  <Clock className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <h3 className="text-base font-medium text-gray-700 mb-1">جاري تحميل تاريخ المدفوعات...</h3>
                </div>
              ) : payments.length === 0 ? (
                <div className="p-12 text-center border-t border-gray-200">
                  <CreditCard className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <h3 className="text-base font-medium text-gray-700 mb-1">لا توجد مدفوعات</h3>
                  <p className="text-sm text-gray-500 mb-4">لم يتم تسجيل أي مدفوعات لهذا المستأجر</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-gray-50 border-b border-gray-300">
                        <TableHead className="text-right font-semibold text-gray-700 h-11 px-4 border-l border-gray-300 text-xs uppercase">التاريخ</TableHead>
                        <TableHead className="text-right font-semibold text-gray-700 h-11 px-4 border-l border-gray-300 text-xs uppercase">المبلغ</TableHead>
                        <TableHead className="text-right font-semibold text-gray-700 h-11 px-4 border-l border-gray-300 text-xs uppercase">المبلغ المدفوع</TableHead>
                        <TableHead className="text-right font-semibold text-gray-700 h-11 px-4 border-l border-gray-300 text-xs uppercase">النوع</TableHead>
                        <TableHead className="text-right font-semibold text-gray-700 h-11 px-4 border-l border-gray-300 text-xs uppercase">الطريقة</TableHead>
                        <TableHead className="text-right font-semibold text-gray-700 h-11 px-4 border-l border-gray-300 text-xs uppercase">الحالة</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {payments.map((payment, index) => (
                        <TableRow 
                          key={payment.id}
                          className="border-b border-gray-200 hover:bg-gray-50 transition-colors"
                        >
                          <TableCell className="px-4 py-3 border-l border-gray-200">
                            {payment.advance_payment_id || payment.is_advance_payment ? (
                              <div>
                                <span className="text-sm text-gray-900 font-medium">
                                  {formatPeriodDate(payment.period_start)}
                                </span>
                                {payment.is_advance_payment && payment.advance_period_months ? (
                                  <span className="text-xs text-blue-600 mt-1 block">
                                    (دفعة مقدمة لـ {payment.advance_period_months} أشهر)
                                  </span>
                                ) : (
                                  <span className="text-xs text-gray-500 mt-1 block">
                                    (مدفوع مسبقاً)
                                  </span>
                                )}
                              </div>
                            ) : (
                              payment.payment_date 
                                ? new Date(payment.payment_date).toLocaleDateString('en-GB', {
                                    year: 'numeric',
                                    month: 'short',
                                    day: 'numeric'
                                  })
                                : 'غير محدد'
                            )}
                          </TableCell>
                          <TableCell className="px-4 py-3 border-l border-gray-200">
                            <span className="text-gray-700 text-sm font-medium">
                              {formatNumber(payment.amount)} <span className="text-gray-500">دينار</span>
                            </span>
                          </TableCell>
                          <TableCell className="px-4 py-3 border-l border-gray-200">
                            <span className={`text-sm font-medium ${
                              parseFloat(payment.paid_amount.toString()) >= parseFloat(payment.amount.toString())
                                ? 'text-green-600' 
                                : 'text-blue-600'
                            }`}>
                              {formatNumber(payment.paid_amount)} <span className="text-gray-500">دينار</span>
                            </span>
                          </TableCell>
                          <TableCell className="px-4 py-3 border-l border-gray-200">
                            <span className="text-sm text-gray-700">
                              {payment.payment_type_ar || payment.payment_type || 'إيجار'}
                            </span>
                          </TableCell>
                          <TableCell className="px-4 py-3 border-l border-gray-200">
                            <span className="text-sm text-gray-700">
                              {payment.payment_method_ar || payment.payment_method || 'غير محدد'}
                            </span>
                          </TableCell>
                          <TableCell className="px-4 py-3 border-l border-gray-200">
                            <span className={`text-xs font-medium ${
                              payment.status === 'paid' ? 'text-green-600' :
                              payment.status === 'pending' ? 'text-yellow-600' :
                              payment.status === 'partial' ? 'text-blue-600' :
                              payment.status === 'overdue' ? 'text-red-600' :
                              'text-gray-600'
                            }`}>
                              {payment.status_ar || payment.status}
                            </span>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </div>
          </div>

          {/* Receipt History */}
          <div className="bg-white border border-gray-300">
            <div className="px-6 py-4 border-b border-gray-300 bg-gray-50">
              <h2 className="text-lg font-semibold text-gray-900">
                سجل الإيصالات ({receipts.length})
              </h2>
            </div>
            <div className="p-6">
              {receiptsLoading ? (
                <div className="p-12 text-center border-t border-gray-200">
                  <Clock className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <h3 className="text-base font-medium text-gray-700 mb-1">جاري تحميل الإيصالات...</h3>
                </div>
              ) : receipts.length === 0 ? (
                <div className="p-12 text-center border-t border-gray-200">
                  <CreditCard className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <h3 className="text-base font-medium text-gray-700 mb-1">لا توجد إيصالات مسجلة</h3>
                  <p className="text-sm text-gray-500">لم يتم تسجيل أي إيصالات لهذا المستأجر</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-gray-50 border-b border-gray-300">
                        <TableHead className="text-right font-semibold text-gray-700 h-11 px-4 border-l border-gray-300 text-xs uppercase">رقم الإيصال</TableHead>
                        <TableHead className="text-right font-semibold text-gray-700 h-11 px-4 border-l border-gray-300 text-xs uppercase">التاريخ</TableHead>
                        <TableHead className="text-right font-semibold text-gray-700 h-11 px-4 border-l border-gray-300 text-xs uppercase">المبلغ</TableHead>
                        <TableHead className="text-right font-semibold text-gray-700 h-11 px-4 border-l border-gray-300 text-xs uppercase">المحصل</TableHead>
                        <TableHead className="text-center font-semibold text-gray-700 h-11 px-4 text-xs uppercase">الإجراءات</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {receipts.map((receipt) => (
                        <TableRow 
                          key={receipt.id}
                          className="border-b border-gray-200 hover:bg-gray-50 transition-colors"
                        >
                          <TableCell className="px-4 py-3 border-l border-gray-200">
                            <span className="text-gray-900 font-medium">{receipt.receipt_number || 'غير محدد'}</span>
                          </TableCell>
                          <TableCell className="px-4 py-3 border-l border-gray-200">
                            <span className="text-gray-700 text-sm">
                              {receipt.issued_date 
                                ? new Date(receipt.issued_date).toLocaleDateString('en-GB', {
                                    year: 'numeric',
                                    month: 'short',
                                    day: 'numeric'
                                  })
                                : 'غير محدد'}
                            </span>
                          </TableCell>
                          <TableCell className="px-4 py-3 border-l border-gray-200">
                            <span className="text-gray-700 text-sm font-medium">
                              {formatNumber(receipt.amount)} <span className="text-gray-500">دينار</span>
                            </span>
                          </TableCell>
                          <TableCell className="px-4 py-3 border-l border-gray-200">
                            <span className="text-sm text-gray-700">
                              {receipt.collector_name_ar || receipt.collector_name || 'غير محدد'}
                            </span>
                          </TableCell>
                          <TableCell className="px-4 py-3">
                            <div className="flex gap-1 justify-center">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  setSelectedReceipt(receipt);
                                  setViewingReceipt(true);
                                }}
                                className="h-7 px-2 text-xs border-blue-600 text-blue-600 hover:bg-blue-600/10"
                              >
                                <FileText className="w-3 h-3 ml-1" />
                                عرض / طباعة
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </div>
          </div>

          {/* Leases History */}
          {leases.length > 0 && (
            <div className="bg-white border border-gray-300">
              <div className="px-6 py-4 border-b border-gray-300 bg-gray-50">
                <h2 className="text-lg font-semibold text-gray-900">
                  تاريخ العقود ({leases.length})
                </h2>
              </div>
              <div className="p-6">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-gray-50 border-b border-gray-300">
                        <TableHead className="text-right font-semibold text-gray-700 h-11 px-4 border-l border-gray-300 text-xs uppercase">الوحدة</TableHead>
                        <TableHead className="text-right font-semibold text-gray-700 h-11 px-4 border-l border-gray-300 text-xs uppercase">المبنى</TableHead>
                        <TableHead className="text-right font-semibold text-gray-700 h-11 px-4 border-l border-gray-300 text-xs uppercase">مبلغ الإيجار</TableHead>
                        <TableHead className="text-right font-semibold text-gray-700 h-11 px-4 border-l border-gray-300 text-xs uppercase">تاريخ البدء</TableHead>
                        <TableHead className="text-right font-semibold text-gray-700 h-11 px-4 border-l border-gray-300 text-xs uppercase">تاريخ الانتهاء</TableHead>
                        <TableHead className="text-right font-semibold text-gray-700 h-11 px-4 border-l border-gray-300 text-xs uppercase">الحالة</TableHead>
                        <TableHead className="text-center font-semibold text-gray-700 h-11 px-4 text-xs uppercase">الإجراءات</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {leasesWithUnit.map((lease) => (
                        <TableRow 
                          key={lease.id}
                          className="border-b border-gray-200 hover:bg-gray-50 transition-colors"
                        >
                          <TableCell className="px-4 py-3 border-l border-gray-200">
                            <div className="flex items-center gap-2">
                              <Home className="w-4 h-4 text-blue-600" />
                              <span className="font-medium text-gray-900">{lease.unit_number || 'غير محدد'}</span>
                            </div>
                          </TableCell>
                          <TableCell className="px-4 py-3 border-l border-gray-200">
                            <div className="flex items-center gap-2">
                              <Building className="w-4 h-4 text-blue-600" />
                              <span className="text-gray-700">{lease.building_name_ar || 'غير محدد'}</span>
                            </div>
                          </TableCell>
                          <TableCell className="px-4 py-3 border-l border-gray-200">
                            <div>
                              <span className="text-blue-600 text-sm font-semibold">
                                {lease.payment_type === 'promotional' && lease.promotional_rent_amount
                                  ? `${formatNumber(lease.promotional_rent_amount)} دينار`
                                  : `${formatNumber(lease.regular_rent_amount ?? lease.rent_amount)} دينار`}
                              </span>
                              {lease.payment_type === 'promotional' && (
                                <p className="text-xs text-gray-500 mt-1">
                                  ترويجي: {lease.promotional_period_months} شهر
                                </p>
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="px-4 py-3 border-l border-gray-200">
                            <span className="text-gray-700 text-sm">
                              {new Date(lease.lease_start_date).toLocaleDateString('en-GB', {
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric'
                              })}
                            </span>
                          </TableCell>
                          <TableCell className="px-4 py-3 border-l border-gray-200">
                            <span className="text-gray-700 text-sm">
                              {lease.lease_end_date
                                ? new Date(lease.lease_end_date).toLocaleDateString('en-GB', {
                                    year: 'numeric',
                                    month: 'short',
                                    day: 'numeric'
                                  })
                                : 'غير محدد'}
                            </span>
                          </TableCell>
                          <TableCell className="px-4 py-3 border-l border-gray-200">
                            <span className={`text-xs font-medium ${
                              lease.status === 'active' ? 'text-green-600' :
                              lease.status === 'expired' ? 'text-gray-600' :
                              'text-red-600'
                            }`}>
                              {lease.status_ar}
                            </span>
                          </TableCell>
                          <TableCell className="px-4 py-3">
                            <div className="flex gap-1 justify-center">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setViewingContract(lease.id)}
                                className="h-7 px-2 text-xs border-blue-600 text-blue-600 hover:bg-blue-600/10"
                              >
                                <FileText className="w-3 h-3 ml-1" />
                                عرض العقد
                              </Button>
                              {lease.status === 'active' && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => setEditingLease(lease)}
                                  className="h-7 px-2 text-xs border-blue-600 text-blue-600 hover:bg-blue-600/10"
                                >
                                  <Edit className="w-3 h-3 ml-1" />
                                  تعديل
                                </Button>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </div>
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
              if (lease) {
                setEditingLease(lease);
              }
            }}
          />
        )}

        {/* Admin Collection Modal */}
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

        {/* Receipt Print Modal */}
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

