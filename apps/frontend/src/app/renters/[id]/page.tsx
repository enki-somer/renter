'use client';

import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, User, Phone, Mail, MapPin, Calendar, Hash, FileText, Edit, Home, Building, DollarSign, TrendingUp, Clock, CheckCircle, XCircle, AlertCircle, CreditCard } from 'lucide-react';
import { renterApi, leaseApi, paymentApi } from '../../../lib/api';
import { PaymentReceipt } from '../../../types';
import ReceiptPrint from '../../../components/collector/ReceiptPrint';
import { Renter, Lease, Payment } from '../../../types';
import { Button } from '../../../components/ui/button';
import { Card } from '../../../components/ui/card';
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
          <Card className="p-8 text-center">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <XCircle className="w-8 h-8 text-red-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">خطأ في تحميل البيانات</h3>
            <p className="text-gray-600 mb-6">لم يتم العثور على المستأجر أو حدث خطأ في التحميل</p>
            <Button onClick={() => router.push('/renters')} variant="outline">
              <ArrowLeft className="w-4 h-4 ml-2" />
              العودة إلى قائمة المستأجرين
            </Button>
          </Card>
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
      <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50">
        {/* Header */}
        <div className="bg-gradient-to-r from-gray-800 to-gray-900 shadow-2xl border-b-4 border-primary">
          <div className="max-w-full mx-auto px-6 py-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => router.push('/renters')}
                  className="mr-4 border-white text-white hover:bg-white hover:text-gray-900"
                >
                  <ArrowLeft className="w-4 h-4 ml-2" />
                  العودة
                </Button>
                <div className="w-16 h-16 bg-primary rounded-xl flex items-center justify-center ml-4 shadow-lg">
                  {renter.profile_picture ? (
                    <img
                      src={renter.profile_picture}
                      alt={renter.name}
                      className="w-full h-full rounded-xl object-cover"
                    />
                  ) : (
                    <User className="w-8 h-8 text-white" />
                  )}
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-white">{renter.name}</h1>
                  <p className="text-gray-300 mt-1 text-lg">تفاصيل المستأجر</p>
                </div>
              </div>
              <div className="flex gap-3">
                <Button
                  onClick={() => setEditingRenter(renter)}
                  variant="outline"
                  className="border-white text-white hover:bg-white hover:text-gray-900"
                >
                  <Edit className="w-4 h-4 ml-2" />
                  تعديل البيانات
                </Button>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto p-6 space-y-6">
          {/* Personal Information */}
          <Card className="bg-white shadow-xl border-2 border-gray-200">
            <div className="p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
                <User className="w-6 h-6 ml-3 text-primary" />
                المعلومات الشخصية
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex items-start">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center ml-3">
                    <User className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-1">الاسم الكامل</p>
                    <p className="text-lg font-bold text-gray-900">{renter.name}</p>
                  </div>
                </div>

                {renter.phone && (
                  <div className="flex items-start">
                    <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center ml-3">
                      <Phone className="w-5 h-5 text-green-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">الهاتف</p>
                      <p className="text-lg font-bold text-gray-900" dir="ltr">{renter.phone}</p>
                    </div>
                  </div>
                )}

                {renter.email && (
                  <div className="flex items-start">
                    <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center ml-3">
                      <Mail className="w-5 h-5 text-purple-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">البريد الإلكتروني</p>
                      <p className="text-lg font-bold text-gray-900" dir="ltr">{renter.email}</p>
                    </div>
                  </div>
                )}

                {renter.national_id && (
                  <div className="flex items-start">
                    <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center ml-3">
                      <Hash className="w-5 h-5 text-orange-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">رقم الهوية الوطنية</p>
                      <p className="text-lg font-bold text-gray-900">{renter.national_id}</p>
                    </div>
                  </div>
                )}

                {(renter.address || renter.address_ar) && (
                  <div className="flex items-start md:col-span-2">
                    <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center ml-3">
                      <MapPin className="w-5 h-5 text-red-600" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-gray-600 mb-1">العنوان</p>
                      <p className="text-lg font-bold text-gray-900">{renter.address_ar || renter.address}</p>
                    </div>
                  </div>
                )}

                <div className="flex items-start">
                  <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center ml-3">
                    <Calendar className="w-5 h-5 text-gray-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-1">تاريخ التسجيل</p>
                    <p className="text-lg font-bold text-gray-900">
                      {new Date(renter.created_at).toLocaleDateString('en-GB', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </p>
                  </div>
                </div>

                {renter.emergency_contact_name && (
                  <div className="flex items-start">
                    <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center ml-3">
                      <Phone className="w-5 h-5 text-yellow-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">جهة الاتصال للطوارئ</p>
                      <p className="text-lg font-bold text-gray-900">{renter.emergency_contact_name}</p>
                      {renter.emergency_contact_phone && (
                        <p className="text-sm text-gray-600" dir="ltr">{renter.emergency_contact_phone}</p>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {(renter.notes || renter.notes_ar) && (
                <div className="mt-6 pt-6 border-t border-gray-200">
                  <p className="text-sm text-gray-600 mb-2">ملاحظات</p>
                  <p className="text-gray-900">{renter.notes_ar || renter.notes}</p>
                </div>
              )}
            </div>
          </Card>

          {/* Current Lease Information */}
          {activeLeaseWithUnit && (
            <Card className="bg-white shadow-xl border-2 border-gray-200">
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-gray-900 flex items-center">
                    <Home className="w-6 h-6 ml-3 text-primary" />
                    معلومات العقد الحالي
                  </h2>
                  {isAdmin && (
                    <Button
                      onClick={() => setShowCollectionModal(true)}
                      className="bg-primary hover:bg-primary/90 text-white"
                    >
                      <DollarSign className="w-4 h-4 ml-2" />
                      تحصيل إيجار
                    </Button>
                  )}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-4 border-2 border-blue-300">
                    <p className="text-sm text-gray-700 mb-1">مبلغ الإيجار</p>
                    <p className="text-2xl font-bold text-blue-800">
                      {activeLeaseWithUnit.payment_type === 'promotional' && activeLeaseWithUnit.promotional_rent_amount
                        ? `${formatNumber(activeLeaseWithUnit.promotional_rent_amount)} دينار`
                        : `${formatNumber(activeLeaseWithUnit.regular_rent_amount ?? activeLeaseWithUnit.rent_amount)} دينار`}
                    </p>
                    {activeLeaseWithUnit.payment_type === 'promotional' && (
                      <p className="text-xs text-gray-600 mt-1">
                        بعد {activeLeaseWithUnit.promotional_period_months} شهر: {formatNumber(activeLeaseWithUnit.regular_rent_amount)} دينار
                      </p>
                    )}
                  </div>

                  <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-4 border-2 border-green-300">
                    <p className="text-sm text-gray-700 mb-1">الوحدة المؤجرة</p>
                    <p className="text-lg font-bold text-green-800">
                      {activeLeaseWithUnit.unit_number || 'غير محدد'}
                    </p>
                    <p className="text-xs text-gray-600 mt-1">
                      {activeLeaseWithUnit.unit_type_ar || ''}
                    </p>
                  </div>

                  <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-4 border-2 border-purple-300">
                    <p className="text-sm text-gray-700 mb-1">حالة العقد</p>
                    <p className="text-lg font-bold text-purple-800">{activeLeaseWithUnit.status_ar}</p>
                    <p className="text-xs text-gray-600 mt-1">
                      تاريخ البدء: {new Date(activeLeaseWithUnit.lease_start_date).toLocaleDateString('en-GB')}
                    </p>
                  </div>
                </div>

                {/* Insurance Payment Status */}
                {hasUnpaidInsurance && (
                  <div className="mt-6 p-4 bg-orange-50 border-2 border-orange-300 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <AlertCircle className="w-5 h-5 text-orange-600 ml-2" />
                        <div>
                          <p className="text-sm font-semibold text-orange-900">تأمين غير مدفوع</p>
                          <p className="text-xs text-orange-700 mt-1">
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
                          className="bg-orange-600 hover:bg-orange-700 text-white"
                        >
                          <DollarSign className="w-4 h-4 ml-2" />
                          تحصيل التأمين
                        </Button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </Card>
          )}

          {/* Payment History */}
          <Card className="bg-white shadow-xl border-2 border-gray-200">
            <div className="p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
                <CreditCard className="w-6 h-6 ml-3 text-primary" />
                تاريخ المدفوعات
              </h2>
              
              {paymentsLoading ? (
                <div className="text-center py-12">
                  <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Clock className="w-12 h-12 text-gray-400 animate-spin" />
                  </div>
                  <p className="text-gray-600">جاري تحميل تاريخ المدفوعات...</p>
                </div>
              ) : payments.length === 0 ? (
                <div className="text-center py-12">
                  <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <CreditCard className="w-12 h-12 text-gray-400" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-800 mb-2">لا توجد مدفوعات</h3>
                  <p className="text-gray-600">لم يتم تسجيل أي مدفوعات لهذا المستأجر</p>
                </div>
              ) : (
                <div className="overflow-x-auto rounded-lg border border-gray-200">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/50 border-b-2">
                        <TableHead className="text-center font-bold text-gray-900 h-12 px-4 border-r">التاريخ</TableHead>
                        <TableHead className="text-center font-bold text-gray-900 h-12 px-4 border-r">المبلغ</TableHead>
                        <TableHead className="text-center font-bold text-gray-900 h-12 px-4 border-r">المبلغ المدفوع</TableHead>
                        <TableHead className="text-center font-bold text-gray-900 h-12 px-4 border-r">النوع</TableHead>
                        <TableHead className="text-center font-bold text-gray-900 h-12 px-4 border-r">الطريقة</TableHead>
                        <TableHead className="text-center font-bold text-gray-900 h-12 px-4 border-r">الحالة</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {payments.map((payment, index) => (
                        <TableRow 
                          key={payment.id}
                          className="hover:bg-muted/50 border-b"
                        >
                          <TableCell className="text-center px-4 py-4 border-r font-medium">
                            {payment.advance_payment_id || payment.is_advance_payment ? (
                              <div className="flex flex-col items-center">
                                <span className="text-sm font-semibold text-gray-700">
                                  {formatPeriodDate(payment.period_start)}
                                </span>
                                {payment.is_advance_payment && payment.advance_period_months ? (
                                  <span className="text-xs text-blue-600 mt-1 font-medium">
                                    (دفعة مقدمة لـ {payment.advance_period_months} أشهر)
                                  </span>
                                ) : (
                                  <span className="text-xs text-gray-500 mt-1">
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
                          <TableCell className="text-center px-4 py-4 border-r">
                            <span className="font-bold text-gray-900 text-lg">
                              {formatNumber(payment.amount)} دينار
                            </span>
                          </TableCell>
                          <TableCell className="text-center px-4 py-4 border-r">
                            <span className={`font-semibold ${
                              parseFloat(payment.paid_amount.toString()) >= parseFloat(payment.amount.toString())
                                ? 'text-green-600' 
                                : 'text-blue-600'
                            }`}>
                              {formatNumber(payment.paid_amount)} دينار
                            </span>
                          </TableCell>
                          <TableCell className="text-center px-4 py-4 border-r">
                            <span className="px-3 py-1 bg-purple-50 text-purple-700 rounded-md text-sm font-medium">
                              {payment.payment_type_ar || payment.payment_type || 'إيجار'}
                            </span>
                          </TableCell>
                          <TableCell className="text-center px-4 py-4 border-r">
                            <span className="px-3 py-1 bg-indigo-50 text-indigo-700 rounded-md text-sm font-medium">
                              {payment.payment_method_ar || payment.payment_method || 'غير محدد'}
                            </span>
                          </TableCell>
                          <TableCell className="text-center px-4 py-4 border-r">
                            <span className={`px-3 py-1.5 rounded-full text-xs font-semibold inline-flex items-center ${
                              payment.status === 'paid' ? 'bg-green-100 text-green-800' :
                              payment.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                              payment.status === 'partial' ? 'bg-blue-100 text-blue-800' :
                              payment.status === 'overdue' ? 'bg-red-100 text-red-800' :
                              'bg-gray-100 text-gray-800'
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
          </Card>

          {/* Receipt History */}
          <Card className="bg-white shadow-xl border-2 border-gray-200">
            <div className="p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
                <CreditCard className="w-6 h-6 ml-3 text-primary" />
                سجل الإيصالات ({receipts.length})
              </h2>
              {receiptsLoading ? (
                <div className="text-center py-8">
                  <p className="text-gray-500">جاري تحميل الإيصالات...</p>
                </div>
              ) : receipts.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-gray-500">لا توجد إيصالات مسجلة</p>
                </div>
              ) : (
                <div className="overflow-x-auto rounded-lg border border-gray-200">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/50 border-b-2">
                        <TableHead className="text-center font-bold text-gray-900 h-12 px-4 border-r">رقم الإيصال</TableHead>
                        <TableHead className="text-center font-bold text-gray-900 h-12 px-4 border-r">التاريخ</TableHead>
                        <TableHead className="text-center font-bold text-gray-900 h-12 px-4 border-r">المبلغ</TableHead>
                        <TableHead className="text-center font-bold text-gray-900 h-12 px-4 border-r">المحصل</TableHead>
                        <TableHead className="text-center font-bold text-gray-900 h-12 px-4 border-r">الإجراءات</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {receipts.map((receipt) => (
                        <TableRow 
                          key={receipt.id}
                          className="hover:bg-muted/50 border-b"
                        >
                          <TableCell className="text-center px-4 py-4 border-r font-medium">
                            {receipt.receipt_number || 'غير محدد'}
                          </TableCell>
                          <TableCell className="text-center px-4 py-4 border-r font-medium">
                            {receipt.issued_date 
                              ? new Date(receipt.issued_date).toLocaleDateString('en-GB', {
                                  year: 'numeric',
                                  month: 'short',
                                  day: 'numeric'
                                })
                              : 'غير محدد'}
                          </TableCell>
                          <TableCell className="text-center px-4 py-4 border-r">
                            <span className="font-bold text-gray-900 text-lg">
                              {formatNumber(receipt.amount)} دينار
                            </span>
                          </TableCell>
                          <TableCell className="text-center px-4 py-4 border-r">
                            <span className="px-3 py-1 bg-indigo-50 text-indigo-700 rounded-md text-sm font-medium">
                              {receipt.collector_name_ar || receipt.collector_name || 'غير محدد'}
                            </span>
                          </TableCell>
                          <TableCell className="text-center px-4 py-4 border-r">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setSelectedReceipt(receipt);
                                setViewingReceipt(true);
                              }}
                              className="border-primary text-primary hover:bg-primary hover:text-white"
                            >
                              <FileText className="w-4 h-4 ml-1" />
                              عرض / طباعة
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </div>
          </Card>

          {/* Leases History */}
          {leases.length > 0 && (
            <Card className="bg-white shadow-xl border-2 border-gray-200">
              <div className="p-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
                  <FileText className="w-6 h-6 ml-3 text-primary" />
                  تاريخ العقود ({leases.length})
                </h2>
                <div className="overflow-x-auto rounded-lg border border-gray-200">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/50 border-b-2">
                        <TableHead className="text-center font-bold text-gray-900 h-12 px-4 border-r">الوحدة</TableHead>
                        <TableHead className="text-center font-bold text-gray-900 h-12 px-4 border-r">المبنى</TableHead>
                        <TableHead className="text-center font-bold text-gray-900 h-12 px-4 border-r">مبلغ الإيجار</TableHead>
                        <TableHead className="text-center font-bold text-gray-900 h-12 px-4 border-r">تاريخ البدء</TableHead>
                        <TableHead className="text-center font-bold text-gray-900 h-12 px-4 border-r">تاريخ الانتهاء</TableHead>
                        <TableHead className="text-center font-bold text-gray-900 h-12 px-4 border-r">الحالة</TableHead>
                        <TableHead className="text-center font-bold text-gray-900 h-12 px-4 border-r">الإجراءات</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {leasesWithUnit.map((lease) => (
                        <TableRow 
                          key={lease.id}
                          className="hover:bg-muted/50 border-b"
                        >
                          <TableCell className="text-center px-4 py-4 border-r font-semibold text-gray-900">
                            <div className="flex items-center justify-center">
                              <Home className="w-4 h-4 text-blue-600 ml-2" />
                              <span>{lease.unit_number || 'غير محدد'}</span>
                            </div>
                          </TableCell>
                          <TableCell className="text-center px-4 py-4 border-r">
                            <div className="flex items-center justify-center">
                              <Building className="w-4 h-4 text-green-600 ml-2" />
                              <span className="font-medium">{lease.building_name_ar || 'غير محدد'}</span>
                            </div>
                          </TableCell>
                          <TableCell className="text-center px-4 py-4 border-r">
                            <div className="flex items-center justify-center">
                              <DollarSign className="w-4 h-4 text-green-600 ml-1" />
                              <span className="font-bold text-lg text-gray-900">
                                {lease.payment_type === 'promotional' && lease.promotional_rent_amount
                                  ? `${formatNumber(lease.promotional_rent_amount)} دينار`
                                  : `${formatNumber(lease.regular_rent_amount ?? lease.rent_amount)} دينار`}
                              </span>
                            </div>
                            {lease.payment_type === 'promotional' && (
                              <p className="text-xs text-purple-600 mt-1 font-medium">
                                ترويجي: {lease.promotional_period_months} شهر
                              </p>
                            )}
                          </TableCell>
                          <TableCell className="text-center px-4 py-4 border-r">
                            <div className="flex items-center justify-center">
                              <Calendar className="w-4 h-4 text-yellow-600 ml-2" />
                              <span className="font-medium">
                                {new Date(lease.lease_start_date).toLocaleDateString('en-GB', {
                                  year: 'numeric',
                                  month: 'short',
                                  day: 'numeric'
                                })}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell className="text-center px-4 py-4 border-r">
                            <div className="flex items-center justify-center">
                              <Calendar className="w-4 h-4 text-red-600 ml-2" />
                              <span className="font-medium">
                                {lease.lease_end_date
                                  ? new Date(lease.lease_end_date).toLocaleDateString('en-GB', {
                                      year: 'numeric',
                                      month: 'short',
                                      day: 'numeric'
                                    })
                                  : 'غير محدد'}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell className="text-center px-4 py-4 border-r">
                            <span className={`px-3 py-1.5 rounded-full text-xs font-semibold inline-flex items-center ${
                              lease.status === 'active' ? 'bg-green-100 text-green-800' :
                              lease.status === 'expired' ? 'bg-gray-100 text-gray-800' :
                              'bg-red-100 text-red-800'
                            }`}>
                              {lease.status_ar}
                            </span>
                          </TableCell>
                          <TableCell className="text-center px-4 py-4 border-r">
                            <div className="flex gap-2 justify-center">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setViewingContract(lease.id)}
                                className="hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 transition-colors"
                              >
                                <FileText className="w-3 h-3 ml-1" />
                                عرض العقد
                              </Button>
                              {lease.status === 'active' && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => setEditingLease(lease)}
                                  className="hover:bg-green-50 hover:border-green-300 hover:text-green-700 transition-colors"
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
            </Card>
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

