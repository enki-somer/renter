'use client';

import { useState, useMemo, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft, User, Phone, Mail, MapPin, Hash, FileText, Home,
  Clock, XCircle, AlertCircle, CreditCard, FileSpreadsheet, Shield,
  Eye, Lock, X, Building2, Banknote, CalendarDays, ChevronLeft,
  ChevronRight, AlertTriangle, MessageSquareWarning, Paperclip,
} from 'lucide-react';
import { renterApi, leaseApi, paymentApi, adminApi } from '../../../lib/api';
import { PaymentReceipt, Renter, Lease, Payment } from '../../../types';
import ReceiptPrint from '../../../components/collector/ReceiptPrint';
import { Button } from '../../../components/ui/button';
import AdminLayout from '../../../components/layout/AdminLayout';
import { FullPageLoading } from '../../../components/ui/UnifiedLoadingSystem';
import ContractViewer from '../../../components/lease/ContractViewer';
import MonthFilter from '../../../components/collectors/MonthFilter';
import RenterDocumentsView from '../../../components/renter/RenterDocumentsView';
import { toast } from 'sonner';

// ── Types ────────────────────────────────────────────────────────────────────

type LeaseWithUnitInfo = Lease & {
  unit_number?: string;
  unit_type_ar?: string;
  building_name_ar?: string;
  floor_number?: number;
};

type ComplaintStatus = 'pending' | 'in_progress' | 'resolved' | 'closed';

// ── Formatters ───────────────────────────────────────────────────────────────

const formatNumber = (num: number | string | undefined | null): string => {
  if (num === undefined || num === null) return '0';
  const n = typeof num === 'string' ? parseFloat(num) : num;
  if (isNaN(n)) return '0';
  return n.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
};

const formatPeriodDate = (periodStart: string | undefined | null): string => {
  if (!periodStart) return 'غير محدد';
  const date = new Date(periodStart);
  const months = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
  return `${months[date.getMonth()]} ${date.getFullYear()}`;
};

const formatDisplayDate = (dateStr: string | undefined | null): string => {
  if (!dateStr) return 'غير محدد';
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return 'غير محدد';
  return `${date.getDate().toString().padStart(2, '0')}/${(date.getMonth() + 1).toString().padStart(2, '0')}/${date.getFullYear()}`;
};

const getComplaintImageUrl = (url: string | null | undefined): string | null => {
  if (!url) return null;
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  if (url.startsWith('/uploads/complaints')) return url.replace('/uploads/complaints', '/api/uploads/complaints');
  return url;
};

// ── Export utility ────────────────────────────────────────────────────────────

const exportToExcel = (data: any[], filename: string, headers: { key: string; label: string }[]) => {
  const BOM = '\uFEFF';
  const headerRow = headers.map(h => h.label).join(',');
  const rows = data.map(item =>
    headers.map(h => {
      const s = String(item[h.key] ?? '').replace(/"/g, '""');
      return s.includes(',') || s.includes('"') ? `"${s}"` : s;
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

// ── Complaint status config ───────────────────────────────────────────────────

const COMPLAINT_STATUS: Record<ComplaintStatus, { label: string; badge: string }> = {
  pending:     { label: 'معلق',          badge: 'bg-amber-50 text-amber-700 border-amber-200' },
  in_progress: { label: 'قيد المعالجة',  badge: 'bg-sky-50 text-sky-700 border-sky-200' },
  resolved:    { label: 'محلول',         badge: 'bg-green-50 text-green-700 border-green-200' },
  closed:      { label: 'مغلق',          badge: 'bg-stone-100 text-stone-600 border-stone-200' },
};

// ── Section label component ───────────────────────────────────────────────────

function SectionLabel({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-2">
      <div className="w-1 h-5 rounded-full bg-[#6d1625] shrink-0" />
      <span className="text-[11px] font-black uppercase tracking-[0.14em] text-stone-400">{label}</span>
    </div>
  );
}

// ── Info field component ──────────────────────────────────────────────────────

function InfoField({ icon: Icon, label, value, mono = false }: {
  icon: React.ElementType;
  label: string;
  value: React.ReactNode;
  mono?: boolean;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="w-8 h-8 rounded-lg bg-stone-100 flex items-center justify-center shrink-0 mt-0.5">
        <Icon className="w-3.5 h-3.5 text-stone-500" />
      </div>
      <div className="min-w-0">
        <div className="text-[10px] text-stone-400 uppercase tracking-wider leading-none mb-1">{label}</div>
        <div className={`text-stone-700 text-sm leading-snug ${mono ? 'font-mono text-xs break-all' : ''}`}>{value}</div>
      </div>
    </div>
  );
}

// ── Stat chip component ───────────────────────────────────────────────────────

function StatChip({ icon: Icon, label, value, compact }: { icon: React.ElementType; label: string; value: React.ReactNode; compact?: boolean }) {
  if (compact) {
    return (
      <div className="bg-white/10 backdrop-blur-sm border border-white/15 rounded-lg px-2.5 py-1.5 flex items-center gap-2">
        <Icon className="w-3.5 h-3.5 text-[#e8dcc8]/70 shrink-0" />
        <span className="text-[#e8dcc8] text-sm font-bold">{value}</span>
        <span className="text-[#e8dcc8]/50 text-[10px]">{label}</span>
      </div>
    );
  }
  return (
    <div className="bg-white/10 backdrop-blur-sm border border-white/15 rounded-xl px-4 py-3 flex items-center gap-3 min-w-[150px]">
      <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
        <Icon className="w-4 h-4 text-[#e8dcc8]/70" />
      </div>
      <div>
        <div className="text-[#e8dcc8]/50 text-[10px] uppercase tracking-wider leading-none mb-1">{label}</div>
        <div className="text-[#e8dcc8] text-lg font-bold leading-none">{value}</div>
      </div>
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────

export default function RenterDetailPage() {
  const params = useParams();
  const router = useRouter();
  const renterId = params.id as string;

  // State
  const [viewingContract, setViewingContract] = useState<string | null>(null);
  const now = new Date();
  const [filterMonth, setFilterMonth] = useState(now.getMonth() + 1);
  const [filterYear, setFilterYear] = useState(now.getFullYear());
  const [selectedReceipt, setSelectedReceipt] = useState<PaymentReceipt | null>(null);
  const [viewingReceipt, setViewingReceipt] = useState(false);
  const [complaintStatusFilter, setComplaintStatusFilter] = useState<string>('all');
  const [lightboxComplaintId, setLightboxComplaintId] = useState<string | null>(null);

  // Queries
  const { data: renter, isLoading: renterLoading, error: renterError } = useQuery({
    queryKey: ['renters', renterId],
    queryFn: () => renterApi.getById(renterId),
    enabled: !!renterId,
  });

  const { data: leases = [] } = useQuery({
    queryKey: ['renters', renterId, 'leases'],
    queryFn: () => leaseApi.getByRenterId(renterId),
    enabled: !!renterId,
  });

  const { data: payments = [], isLoading: paymentsLoading } = useQuery({
    queryKey: ['renters', renterId, 'payments'],
    queryFn: () => paymentApi.getByRenterId(renterId),
    enabled: !!renterId,
  });

  const { data: receipts = [] } = useQuery({
    queryKey: ['renters', renterId, 'receipts'],
    queryFn: () => paymentApi.getReceiptsByRenterId(renterId),
    enabled: !!renterId,
  });

  const { data: complaints = [] } = useQuery({
    queryKey: ['renters', renterId, 'complaints'],
    queryFn: () => adminApi.getComplaintsByRenterId(renterId),
    enabled: !!renterId,
  });

  // Derived state
  const activeLease = (leases as LeaseWithUnitInfo[]).find(l => l.status === 'active') || null;
  const leasesWithUnit = leases as LeaseWithUnitInfo[];

  const hasUnpaidInsurance =
    activeLease?.insurance_amount &&
    activeLease.insurance_amount > 0 &&
    !payments.some(p => p.payment_type === 'insurance' && p.status === 'paid');

  const getReceiptForPayment = (paymentId: string) => receipts.find(r => r.payment_id === paymentId);

  const filteredPayments = useMemo(() => {
    return payments.filter(payment => {
      const dateStr = payment.payment_date || payment.period_start;
      if (!dateStr) return false;
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) return false;
      if (date.getMonth() + 1 !== filterMonth || date.getFullYear() !== filterYear) return false;
      if (payment.payment_method === 'promotional') {
        return !!receipts.find(r => r.payment_id === payment.id);
      }
      return true;
    });
  }, [payments, filterMonth, filterYear, receipts]);

  const filteredComplaints = useMemo(() => {
    if (complaintStatusFilter === 'all') return complaints;
    return complaints.filter((c: any) => c.status === complaintStatusFilter);
  }, [complaints, complaintStatusFilter]);

  const complaintsWithImages = useMemo(
    () => filteredComplaints.filter((c: any) => c.image_url),
    [filteredComplaints]
  );

  const currentLightboxIndex = complaintsWithImages.findIndex((c: any) => c.id === lightboxComplaintId);
  const currentLightboxComplaint = currentLightboxIndex >= 0 ? complaintsWithImages[currentLightboxIndex] : null;

  const totalPaid = payments
    .filter(p => p.status === 'paid')
    .reduce((sum, p) => sum + parseFloat(String(p.paid_amount || 0)), 0);

  const rentAmount = activeLease
    ? (activeLease.payment_type === 'promotional' ? activeLease.promotional_rent_amount : activeLease.rent_amount)
    : null;

  // ESC / arrow keys for lightbox
  useEffect(() => {
    if (!lightboxComplaintId) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxComplaintId(null);
      if (e.key === 'ArrowRight' && currentLightboxIndex > 0)
        setLightboxComplaintId((complaintsWithImages[currentLightboxIndex - 1] as any).id);
      if (e.key === 'ArrowLeft' && currentLightboxIndex < complaintsWithImages.length - 1)
        setLightboxComplaintId((complaintsWithImages[currentLightboxIndex + 1] as any).id);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [lightboxComplaintId, currentLightboxIndex, complaintsWithImages]);

  // Export
  const handleExportPayments = () => {
    if (filteredPayments.length === 0) { toast.error('لا توجد بيانات للتصدير'); return; }
    const monthNames = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
    const exportData = filteredPayments.map(p => ({
      date: formatDisplayDate(p.payment_date || p.period_start),
      amount: formatNumber(p.amount),
      paid_amount: formatNumber(p.paid_amount),
      type: p.payment_type_ar || p.payment_type || 'إيجار',
      method: p.payment_method_ar || p.payment_method || 'غير محدد',
      status: p.status_ar || p.status,
      receipt_number: getReceiptForPayment(p.id)?.receipt_number || '-',
    }));
    exportToExcel(
      exportData,
      `مدفوعات_${renter?.name || 'مستأجر'}_${monthNames[filterMonth - 1]}_${filterYear}`,
      [
        { key: 'date', label: 'التاريخ' },
        { key: 'amount', label: 'المبلغ' },
        { key: 'paid_amount', label: 'المدفوع' },
        { key: 'type', label: 'النوع' },
        { key: 'method', label: 'الطريقة' },
        { key: 'status', label: 'الحالة' },
        { key: 'receipt_number', label: 'رقم الإيصال' },
      ]
    );
  };

  // ── Loading / error ───────────────────────────────────────────────────────

  if (renterLoading) return <FullPageLoading text="جاري تحميل بيانات المستأجر..." />;

  if (renterError || !renter) {
    return (
      <AdminLayout>
        <div className="min-h-screen flex items-center justify-center p-6">
          <div className="bg-white rounded-2xl border border-stone-200 p-8 text-center max-w-md w-full shadow-sm">
            <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-4">
              <XCircle className="w-8 h-8 text-red-500" />
            </div>
            <h3 className="text-lg font-bold text-stone-900 mb-2">خطأ في تحميل البيانات</h3>
            <p className="text-sm text-stone-500 mb-6">لم يتم العثور على المستأجر</p>
            <Button onClick={() => router.push('/renters')} variant="outline">
              <ArrowLeft className="w-4 h-4 ml-2" />
              العودة
            </Button>
          </div>
        </div>
      </AdminLayout>
    );
  }

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <AdminLayout>
      <div className="min-h-screen bg-[#f5f3f0]">

        {/* ═══════════════════════════════════════════════════════════════
            HERO HEADER (compact)
        ═══════════════════════════════════════════════════════════════ */}
        <div className="bg-gradient-to-br from-[#6d1625] via-[#7d1a2a] to-[#3d0c15]">
          <div className="max-w-[1440px] mx-auto px-6 lg:px-10 py-4">

            <div className="flex flex-wrap items-center gap-4">
              <button
                onClick={() => router.push('/renters')}
                className="inline-flex items-center gap-1.5 text-[#e8dcc8]/60 hover:text-[#e8dcc8] text-sm transition-colors shrink-0"
              >
                <ArrowLeft className="w-4 h-4" />
                العودة
              </button>

              <div className="w-10 h-10 rounded-full border-2 border-[#e8dcc8]/25 bg-white/10 flex items-center justify-center overflow-hidden shrink-0">
                {renter.profile_picture ? (
                  <img src={renter.profile_picture} alt={renter.name} className="w-full h-full object-cover" />
                ) : (
                  <User className="w-5 h-5 text-[#e8dcc8]/50" />
                )}
              </div>

              <h1 className="text-xl font-bold text-[#e8dcc8] leading-none">{renter.name}</h1>

              <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${
                activeLease
                  ? 'bg-green-500/20 text-green-200 border-green-400/30'
                  : 'bg-white/10 text-[#e8dcc8]/50 border-white/10'
              }`}>
                {activeLease ? 'مستأجر نشط' : 'غير نشط'}
              </span>

              <div className="flex-1" />

              {/* Stats inline */}
              <div className="flex flex-wrap gap-2">
                <StatChip icon={Banknote} label="المدفوعات" value={`${formatNumber(totalPaid)} د.ع`} compact />
                <StatChip icon={FileText} label="العقود" value={leases.length} compact />
                <StatChip icon={Paperclip} label="الوثائق" value={renter.documents?.length ?? 0} compact />
                <StatChip icon={MessageSquareWarning} label="الشكاوى" value={complaints.length} compact />
              </div>
            </div>
          </div>
        </div>

        {/* ═══════════════════════════════════════════════════════════════
            CONTENT
        ═══════════════════════════════════════════════════════════════ */}
        <div className="max-w-[1440px] mx-auto px-6 lg:px-10 py-7 space-y-6">

          {/* ── ROW 1: Active Lease + Personal Info ─────────────────────── */}
          <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-6">

            {/* Active Lease */}
            <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
              <div className="p-6">
                <div className="mb-5"><SectionLabel label="العقد الحالي" /></div>
                {activeLease ? (
                  <>
                    {/* Rent hero */}
                    <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
                      <div>
                        <div className="text-stone-400 text-xs uppercase tracking-wider mb-2">قيمة بدل الإيجاري الشهري</div>
                        <div className="flex items-baseline gap-1.5">
                          <span className="text-[2.6rem] font-black text-[#6d1625] leading-none">
                            {formatNumber(rentAmount)}
                          </span>
                          <span className="text-base text-stone-400 font-medium">د.ع</span>
                        </div>
                        {activeLease.payment_type === 'promotional' && (
                          <div className="mt-2.5 inline-flex items-center gap-1.5 bg-amber-50 border border-amber-200 rounded-lg px-3 py-1.5 text-xs text-amber-800">
                            بعد {activeLease.promotional_period_months} شهر:
                            <strong className="mr-1">{formatNumber(activeLease.regular_rent_amount)} د.ع</strong>
                          </div>
                        )}
                      </div>
                      <span className={`text-xs font-semibold px-3 py-1.5 rounded-full border ${
                        activeLease.status === 'active'
                          ? 'bg-green-50 text-green-700 border-green-200'
                          : 'bg-stone-100 text-stone-600 border-stone-200'
                      }`}>
                        {activeLease.status_ar}
                      </span>
                    </div>

                    {/* Details grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3">
                      {[
                        {
                          key: 'unit', label: 'الوحدة',
                          value: <>{activeLease.unit_number || '—'}{activeLease.unit_type_ar && <span className="block text-[11px] text-stone-400 mt-0.5">{activeLease.unit_type_ar}</span>}</>,
                        },
                        { key: 'bldg', label: 'المبنى', value: activeLease.building_name_ar || '—' },
                        { key: 'start', label: 'بداية العقد', value: formatDisplayDate(activeLease.lease_start_date) },
                        {
                          key: 'day', label: 'يوم الدفع',
                          value: <>{activeLease.payment_day || 1} <span className="font-normal text-stone-400">من كل شهر</span></>,
                        },
                        {
                          key: 'services', label: 'رسوم الخدمات',
                          value: (activeLease.services_fee != null && activeLease.services_fee > 0)
                            ? <><span className="font-bold">{formatNumber(activeLease.services_fee)}</span> <span className="text-stone-400 text-xs">د.ع</span></>
                            : '—',
                        },
                      ].map(item => (
                        <div key={item.key} className="bg-stone-50 rounded-xl p-3.5">
                          <div className="text-[10px] text-stone-400 uppercase tracking-wider mb-1.5">{item.label}</div>
                          <div className="text-stone-900 font-bold text-sm">{item.value}</div>
                        </div>
                      ))}
                    </div>

                    {/* Insurance warning */}
                    {hasUnpaidInsurance && (
                      <div className="mt-4 flex items-center gap-2.5 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
                        <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                        <span className="text-sm text-amber-800">
                          تأمين غير مدفوع:
                          <strong className="mr-1">{formatNumber(activeLease.insurance_amount)} د.ع</strong>
                        </span>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="py-12 flex flex-col items-center justify-center text-center">
                    <div className="w-14 h-14 rounded-full bg-stone-100 flex items-center justify-center mb-3">
                      <Home className="w-6 h-6 text-stone-400" />
                    </div>
                    <p className="text-stone-400 text-sm">لا يوجد عقد نشط حالياً</p>
                  </div>
                )}
              </div>
            </div>

            {/* Personal Info */}
            <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
              <div className="p-6">
                <div className="mb-5"><SectionLabel label="البيانات الشخصية" /></div>
                <div className="space-y-4">
                  {renter.phone && (
                    <InfoField icon={Phone} label="الهاتف" value={<span dir="ltr">{renter.phone}</span>} mono />
                  )}
                  {renter.email && (
                    <InfoField icon={Mail} label="البريد الإلكتروني" value={<span dir="ltr" className="break-all">{renter.email}</span>} mono />
                  )}
                  {renter.national_id && (
                    <InfoField icon={Hash} label="الرقم الوطني" value={renter.national_id} mono />
                  )}
                  <InfoField icon={CalendarDays} label="تاريخ التسجيل" value={formatDisplayDate(renter.created_at)} />
                  {(renter.address || renter.address_ar) && (
                    <InfoField icon={MapPin} label="العنوان" value={renter.address_ar || renter.address} />
                  )}
                  {renter.emergency_contact_name && (
                    <InfoField
                      icon={Shield}
                      label="جهة الطوارئ"
                      value={
                        <>
                          {renter.emergency_contact_name}
                          {renter.emergency_contact_phone && (
                            <span className="block text-stone-500 text-xs mt-0.5 font-mono" dir="ltr">
                              {renter.emergency_contact_phone}
                            </span>
                          )}
                        </>
                      }
                    />
                  )}
                  {(renter.notes || renter.notes_ar) && (
                    <InfoField icon={FileText} label="ملاحظات" value={
                      <span className="text-stone-600 leading-relaxed">{renter.notes_ar || renter.notes}</span>
                    } />
                  )}
                  {renter.user_id && (
                    <InfoField icon={Lock} label="حساب البوابة" value={renter.user_id} mono />
                  )}
                  {!renter.phone && !renter.email && !renter.national_id &&
                   !renter.address && !renter.address_ar &&
                   !renter.emergency_contact_name &&
                   !renter.notes && !renter.notes_ar &&
                   !renter.user_id && (
                    <p className="text-stone-400 text-sm py-4 text-center">لا توجد بيانات إضافية</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* ── ROW 2: Lease History + Documents ────────────────────────── */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

            {/* Lease History */}
            <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden flex flex-col">
              <div className="px-6 pt-6 pb-4 border-b border-stone-100">
                <SectionLabel label={`تاريخ العقود · ${leases.length}`} />
              </div>
              {leases.length === 0 ? (
                <div className="flex-1 py-14 flex flex-col items-center justify-center text-center">
                  <div className="w-12 h-12 rounded-full bg-stone-100 flex items-center justify-center mb-3">
                    <FileText className="w-5 h-5 text-stone-400" />
                  </div>
                  <p className="text-stone-400 text-sm">لا توجد عقود مسجلة</p>
                </div>
              ) : (
                <div className="overflow-y-auto scrollbar-none" style={{ maxHeight: 380 }}>
                  <table className="w-full">
                    <thead className="bg-stone-50 sticky top-0 z-10 border-b border-stone-100">
                      <tr>
                        {['الوحدة', 'بدل الإيجار', 'الفترة', 'الحالة', 'العقد'].map(h => (
                          <th key={h} className={`px-5 py-3 text-[10px] font-bold text-stone-400 uppercase tracking-wider ${h === 'العقد' ? 'text-center' : 'text-right'}`}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {leasesWithUnit.map(lease => (
                        <tr key={lease.id} className="hover:bg-stone-50/60 transition-colors">
                          <td className="px-5 py-3.5">
                            <div className="font-semibold text-stone-900 text-sm">{lease.unit_number || '—'}</div>
                            <div className="text-[11px] text-stone-400">{lease.building_name_ar}</div>
                          </td>
                          <td className="px-5 py-3.5 text-sm font-semibold text-stone-800 whitespace-nowrap">
                            {formatNumber(lease.payment_type === 'promotional' ? lease.promotional_rent_amount : lease.rent_amount)}
                            <span className="font-normal text-stone-400 text-xs mr-0.5"> د</span>
                          </td>
                          <td className="px-5 py-3.5 text-xs text-stone-500 whitespace-nowrap">
                            <div>{formatDisplayDate(lease.lease_start_date)}</div>
                            {lease.lease_end_date && <div className="text-stone-400">{formatDisplayDate(lease.lease_end_date)}</div>}
                          </td>
                          <td className="px-5 py-3.5">
                            <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border whitespace-nowrap ${
                              lease.status === 'active'   ? 'bg-green-50 text-green-700 border-green-200' :
                              lease.status === 'expired'  ? 'bg-stone-100 text-stone-500 border-stone-200' :
                              'bg-red-50 text-red-600 border-red-200'
                            }`}>
                              {lease.status_ar}
                            </span>
                          </td>
                          <td className="px-5 py-3.5 text-center">
                            <button
                              onClick={() => setViewingContract(lease.id)}
                              className="inline-flex items-center gap-1 text-[#6d1625] hover:text-[#3d0c15] text-xs font-medium transition-colors"
                            >
                              <Eye className="w-3.5 h-3.5" /> عرض
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Documents */}
            <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
              <div className="px-6 pt-6 pb-4 border-b border-stone-100">
                <SectionLabel label={`الوثائق والمرفقات · ${renter.documents?.length ?? 0}`} />
              </div>
              <div className="p-6">
                <RenterDocumentsView
                  documents={renter.documents ?? []}
                  renterName={renter.name}
                  showPrintAll
                />
              </div>
            </div>
          </div>

          {/* ── ROW 3: Payments ─────────────────────────────────────────── */}
          <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-5 border-b border-stone-100">
              <div className="flex items-center gap-3">
                <SectionLabel label="سجل المدفوعات" />
                <span className="text-xs text-stone-400">· {filteredPayments.length} من {payments.length}</span>
              </div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <MonthFilter
                  month={filterMonth}
                  year={filterYear}
                  onMonthChange={setFilterMonth}
                  onYearChange={setFilterYear}
                />
                {filteredPayments.length > 0 && (
                  <button
                    onClick={handleExportPayments}
                    className="inline-flex items-center gap-1.5 text-xs px-3 h-8 rounded-lg border border-stone-200 text-stone-600 hover:border-stone-300 hover:text-stone-900 transition-colors bg-stone-50"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5" />
                    تصدير
                  </button>
                )}
              </div>
            </div>

            <div className="overflow-y-auto scrollbar-none" style={{ maxHeight: 480 }}>
              {paymentsLoading ? (
                <div className="py-20 flex flex-col items-center justify-center">
                  <Clock className="w-8 h-8 text-stone-300 animate-pulse mb-3" />
                  <p className="text-stone-400 text-sm">جاري التحميل...</p>
                </div>
              ) : filteredPayments.length === 0 ? (
                <div className="py-20 flex flex-col items-center justify-center">
                  <div className="w-12 h-12 rounded-full bg-stone-100 flex items-center justify-center mb-3">
                    <CreditCard className="w-5 h-5 text-stone-400" />
                  </div>
                  <p className="text-stone-400 text-sm">لا توجد مدفوعات في هذه الفترة</p>
                </div>
              ) : (
                <table className="w-full">
                  <thead className="bg-stone-50 sticky top-0 z-10 border-b border-stone-100">
                    <tr>
                      {[
                        { label: 'التاريخ', align: 'text-right', px: 'px-6' },
                        { label: 'المبلغ', align: 'text-right', px: 'px-5' },
                        { label: 'المدفوع', align: 'text-right', px: 'px-5' },
                        { label: 'النوع', align: 'text-right', px: 'px-5' },
                        { label: 'الحالة', align: 'text-right', px: 'px-5' },
                        { label: 'الإيصال', align: 'text-center', px: 'px-5' },
                      ].map(h => (
                        <th key={h.label} className={`${h.px} py-3 text-[10px] font-bold text-stone-400 uppercase tracking-wider ${h.align}`}>
                          {h.label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {filteredPayments.map(payment => {
                      const receipt = getReceiptForPayment(payment.id);
                      return (
                        <tr key={payment.id} className="hover:bg-stone-50/60 transition-colors">
                          <td className="px-6 py-4">
                            {payment.advance_payment_id || payment.is_advance_payment ? (
                              <div>
                                <div className="text-stone-900 text-sm">{formatPeriodDate(payment.period_start)}</div>
                                <div className="text-[11px] text-stone-400 mt-0.5">
                                  {payment.is_advance_payment ? `مقدمة ${payment.advance_period_months} أشهر` : 'مدفوع مسبقاً'}
                                </div>
                              </div>
                            ) : (
                              <span className="text-stone-900 text-sm">{formatDisplayDate(payment.payment_date)}</span>
                            )}
                          </td>
                          <td className="px-5 py-4 text-stone-900 font-semibold text-sm whitespace-nowrap">
                            {formatNumber(payment.amount)} <span className="text-stone-400 font-normal text-xs">د</span>
                          </td>
                          <td className="px-5 py-4 whitespace-nowrap">
                            <span className={`text-sm font-semibold ${
                              parseFloat(String(payment.paid_amount)) >= parseFloat(String(payment.amount))
                                ? 'text-green-600' : 'text-amber-600'
                            }`}>
                              {formatNumber(payment.paid_amount)} <span className="font-normal opacity-60 text-xs">د</span>
                            </span>
                          </td>
                          <td className="px-5 py-4">
                            {payment.payment_type === 'prorata' ? (
                              <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200 whitespace-nowrap">
                                دخول مبكر
                              </span>
                            ) : (
                              <span className="text-stone-500 text-sm">{payment.payment_type_ar || 'إيجار'}</span>
                            )}
                          </td>
                          <td className="px-5 py-4">
                            <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border whitespace-nowrap ${
                              payment.status === 'paid'    ? 'bg-green-50 text-green-700 border-green-200' :
                              payment.status === 'partial' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                              payment.status === 'overdue' ? 'bg-red-50 text-red-600 border-red-200' :
                              'bg-stone-100 text-stone-500 border-stone-200'
                            }`}>
                              {payment.status_ar || payment.status}
                            </span>
                          </td>
                          <td className="px-5 py-4 text-center">
                            {receipt ? (
                              <button
                                onClick={() => { setSelectedReceipt(receipt); setViewingReceipt(true); }}
                                className="inline-flex items-center gap-1 text-[#6d1625] hover:text-[#3d0c15] text-xs font-medium transition-colors"
                              >
                                <Eye className="w-3.5 h-3.5" /> عرض
                              </button>
                            ) : (
                              <span className="text-stone-300 text-sm">—</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </div>

          {/* ── ROW 4: Complaints ────────────────────────────────────────── */}
          <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
            <div className="px-6 py-5 border-b border-stone-100">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <SectionLabel label="الشكاوى" />
                  <span className="text-xs text-stone-400">· {complaints.length}</span>
                </div>
                {/* Status filter pills */}
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { key: 'all',         label: 'الكل' },
                    { key: 'pending',     label: 'معلق' },
                    { key: 'in_progress', label: 'قيد المعالجة' },
                    { key: 'resolved',    label: 'محلول' },
                    { key: 'closed',      label: 'مغلق' },
                  ].map(f => (
                    <button
                      key={f.key}
                      onClick={() => setComplaintStatusFilter(f.key)}
                      className={`text-xs px-3 py-1 rounded-full border transition-colors ${
                        complaintStatusFilter === f.key
                          ? 'bg-[#6d1625] text-white border-[#6d1625]'
                          : 'bg-stone-50 text-stone-500 border-stone-200 hover:border-stone-300 hover:text-stone-700'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-6">
              {filteredComplaints.length === 0 ? (
                <div className="py-14 flex flex-col items-center justify-center text-center">
                  <div className="w-14 h-14 rounded-full bg-stone-100 flex items-center justify-center mb-3">
                    <MessageSquareWarning className="w-6 h-6 text-stone-400" />
                  </div>
                  <p className="text-stone-400 text-sm">
                    {complaintStatusFilter === 'all' ? 'لا توجد شكاوى مسجلة' : 'لا توجد شكاوى بهذا التصنيف'}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredComplaints.map((complaint: any) => {
                    const status = (complaint.status || 'pending') as ComplaintStatus;
                    const statusCfg = COMPLAINT_STATUS[status] ?? COMPLAINT_STATUS.pending;
                    const imageUrl = getComplaintImageUrl(complaint.image_url);
                    return (
                      <div key={complaint.id} className="border border-stone-200 rounded-xl overflow-hidden hover:border-stone-300 hover:shadow-md transition-all duration-200 flex flex-col">

                        {/* Thumbnail */}
                        {imageUrl ? (
                          <button
                            onClick={() => setLightboxComplaintId(complaint.id)}
                            className="w-full aspect-video bg-stone-100 overflow-hidden block relative group shrink-0"
                          >
                            <img
                              src={imageUrl}
                              alt="صورة الشكوى"
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors flex items-center justify-center">
                              <div className="opacity-0 group-hover:opacity-100 transition-opacity w-10 h-10 rounded-full bg-white/90 flex items-center justify-center shadow-lg">
                                <Eye className="w-5 h-5 text-stone-700" />
                              </div>
                            </div>
                          </button>
                        ) : (
                          <div className="w-full aspect-video bg-stone-100 flex items-center justify-center shrink-0">
                            <MessageSquareWarning className="w-9 h-9 text-stone-300" />
                          </div>
                        )}

                        {/* Card body */}
                        <div className="p-4 flex-1 flex flex-col gap-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border ${statusCfg.badge}`}>
                              {statusCfg.label}
                            </span>
                            <span className="text-[11px] text-stone-400">{formatDisplayDate(complaint.created_at)}</span>
                          </div>

                          {(complaint.building_name || complaint.unit_number || complaint.unit_display_name) && (
                            <div className="flex flex-wrap gap-1.5">
                              {complaint.building_name && (
                                <span className="inline-flex items-center gap-1 text-[11px] bg-stone-100 text-stone-600 px-2 py-0.5 rounded-md">
                                  <Building2 className="w-3 h-3" />{complaint.building_name}
                                </span>
                              )}
                              {(complaint.unit_display_name || complaint.unit_number) && (
                                <span className="inline-flex items-center gap-1 text-[11px] bg-stone-100 text-stone-600 px-2 py-0.5 rounded-md">
                                  <Home className="w-3 h-3" />{complaint.unit_display_name || complaint.unit_number}
                                </span>
                              )}
                            </div>
                          )}

                          {(complaint.description_ar || complaint.description) && (
                            <p className="text-sm text-stone-600 leading-relaxed line-clamp-3 flex-1">
                              {complaint.description_ar || complaint.description}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

        </div>{/* end content */}

        {/* ═══════════════════════════════════════════════════════════════
            MODALS
        ═══════════════════════════════════════════════════════════════ */}

        {viewingContract && (
          <ContractViewer leaseId={viewingContract} onClose={() => setViewingContract(null)} viewOnly />
        )}

        {viewingReceipt && selectedReceipt && activeLease && (
          <ReceiptPrint
            receipt={selectedReceipt}
            unit={{
              lease: activeLease,
              renter: renter,
              unit_number: activeLease.unit_number || '',
              building_name_ar: activeLease.building_name_ar || '',
            } as any}
            amount={selectedReceipt.amount}
            paymentMethod={selectedReceipt.receipt_data?.payment_method_ar || 'نقدي'}
            onClose={() => { setViewingReceipt(false); setSelectedReceipt(null); }}
          />
        )}

        {/* Complaint image lightbox */}
        {lightboxComplaintId && currentLightboxComplaint && (
          <div
            className="fixed inset-0 z-50 bg-black/92 flex items-center justify-center p-4"
            onClick={() => setLightboxComplaintId(null)}
          >
            {/* Close */}
            <button
              className="absolute top-5 left-5 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors z-10"
              onClick={() => setLightboxComplaintId(null)}
            >
              <X className="w-5 h-5" />
            </button>

            {/* Counter */}
            {complaintsWithImages.length > 1 && (
              <div className="absolute top-5 right-5 text-white/50 text-sm z-10">
                {currentLightboxIndex + 1} / {complaintsWithImages.length}
              </div>
            )}

            {/* Prev (RTL: right arrow = previous) */}
            {currentLightboxIndex > 0 && (
              <button
                className="absolute right-5 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors z-10"
                onClick={e => { e.stopPropagation(); setLightboxComplaintId((complaintsWithImages[currentLightboxIndex - 1] as any).id); }}
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            )}

            {/* Next (RTL: left arrow = next) */}
            {currentLightboxIndex < complaintsWithImages.length - 1 && (
              <button
                className="absolute left-5 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors z-10"
                onClick={e => { e.stopPropagation(); setLightboxComplaintId((complaintsWithImages[currentLightboxIndex + 1] as any).id); }}
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}

            {/* Image + caption */}
            <div className="max-w-4xl max-h-[88vh] flex flex-col items-center gap-4" onClick={e => e.stopPropagation()}>
              <img
                src={getComplaintImageUrl((currentLightboxComplaint as any).image_url) || ''}
                alt="صورة الشكوى"
                className="max-w-full max-h-[72vh] object-contain rounded-xl shadow-2xl"
              />
              <div className="flex flex-wrap items-center justify-center gap-3">
                {(() => {
                  const s = ((currentLightboxComplaint as any).status || 'pending') as ComplaintStatus;
                  const cfg = COMPLAINT_STATUS[s] ?? COMPLAINT_STATUS.pending;
                  return (
                    <span className={`text-xs px-2.5 py-1 rounded-full border ${cfg.badge}`}>{cfg.label}</span>
                  );
                })()}
                <span className="text-white/50 text-xs">{formatDisplayDate((currentLightboxComplaint as any).created_at)}</span>
                {(currentLightboxComplaint as any).building_name && (
                  <span className="text-white/50 text-xs">{(currentLightboxComplaint as any).building_name}</span>
                )}
              </div>
              {((currentLightboxComplaint as any).description_ar || (currentLightboxComplaint as any).description) && (
                <p className="text-white/65 text-sm max-w-xl text-center leading-relaxed">
                  {(currentLightboxComplaint as any).description_ar || (currentLightboxComplaint as any).description}
                </p>
              )}
            </div>
          </div>
        )}

      </div>
    </AdminLayout>
  );
}
