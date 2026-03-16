'use client';

import { useState, useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Eye, CreditCard, MessageSquareWarning, ChevronDown,
  ImageIcon, X, Clock3, Banknote, Calendar,
  ShieldCheck, ShieldOff, PlusCircle, BadgeDollarSign,
  CheckCircle2, AlertCircle, ArrowDownToLine, ArrowUpFromLine,
} from 'lucide-react';
import { paymentApi, adminApi, insuranceApi } from '../../lib/api';
import { Payment, PaymentReceipt, Lease, Renter, Unit, UnitInsuranceWithDetails } from '../../types';
import ReceiptPrint from '../collector/ReceiptPrint';
import AdminCollectionModal from '../admin/AdminCollectionModal';
import ComplaintDetailModal from './ComplaintDetailModal';

// ── types ──────────────────────────────────────────────────────────────────

interface UnitTenantRecordsSectionProps {
  renterId: string;
  renter: Renter;
  lease: Lease;
  unit: Unit;
  initialActiveTab?: ActiveTab;
}

interface Complaint {
  id: string;
  description_ar: string | null;
  image_url: string;
  status: 'pending' | 'in_progress' | 'resolved' | 'closed';
  created_at: string;
  updated_at: string;
  response_ar?: string | null;
  reopened_count?: number;
  resolved_by_id?: string | null;
  tenant_approved_at?: string | null;
  tenant_name?: string;
  building_name?: string;
  unit_number?: string;
  unit_display_name?: string;
  image_urls?: string[];
  follow_ups?: {
    notes_ar: string | null;
    admin_notes_ar: string | null;
    previous_response_ar?: string | null;
    created_at: string;
    image_urls?: string[];
  }[];
}

type ActiveTab = 'payments' | 'complaints' | 'insurance';

// ── constants ──────────────────────────────────────────────────────────────

const MONTHS_AR = [
  'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
  'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر',
];

const COMPLAINT_STATUS: Record<string, { label: string; bg: string; text: string; dot: string }> = {
  pending:     { label: 'قيد المراجعة',            bg: 'bg-amber-100',     text: 'text-amber-800',     dot: 'bg-amber-400' },
  in_progress: { label: 'قيد المراجعة',            bg: 'bg-amber-100',     text: 'text-amber-800',     dot: 'bg-amber-400' },
  resolved:    { label: 'بانتظار موافقة المستأجر', bg: 'bg-sky-100',      text: 'text-sky-800',       dot: 'bg-sky-500' },
  closed:      { label: 'مغلقة',                    bg: 'bg-emerald-100',  text: 'text-emerald-800',   dot: 'bg-emerald-500' },
};

const PAYMENT_STATUS: Record<string, { bar: string; badge: string }> = {
  paid:    { bar: 'bg-emerald-400', badge: 'bg-emerald-50 text-emerald-700 ring-emerald-200' },
  partial: { bar: 'bg-amber-400',   badge: 'bg-amber-50 text-amber-700 ring-amber-200' },
  overdue: { bar: 'bg-red-400',     badge: 'bg-red-50 text-red-700 ring-red-200' },
  default: { bar: 'bg-gray-300',    badge: 'bg-gray-100 text-gray-500 ring-gray-200' },
};

const now = new Date();
const currentYear = now.getFullYear();
const currentMonth = now.getMonth() + 1;
const YEARS = [currentYear - 2, currentYear - 1, currentYear, currentYear + 1];

// ── formatters ─────────────────────────────────────────────────────────────

const fmtNum = (v: number | string | undefined | null) => {
  const n = typeof v === 'string' ? parseFloat(v) : (v ?? 0);
  return isNaN(n) ? '0' : n.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
};

const fmtPeriod = (d: string | undefined | null) => {
  if (!d) return '—';
  const dt = new Date(d);
  return `${MONTHS_AR[dt.getMonth()]} ${dt.getFullYear()}`;
};

const fmtDate = (d: string | undefined | null) => {
  if (!d) return '—';
  const dt = new Date(d);
  if (isNaN(dt.getTime())) return '—';
  return `${dt.getDate().toString().padStart(2, '0')}/${(dt.getMonth() + 1).toString().padStart(2, '0')}/${dt.getFullYear()}`;
};

const getComplaintImageUrl = (url: string | null | undefined): string | null => {
  if (!url) return null;
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  if (url.startsWith('/uploads/complaints')) return url.replace('/uploads/complaints', '/api/uploads/complaints');
  return url;
};

// ── skeleton ───────────────────────────────────────────────────────────────

function SkeletonRows() {
  return (
    <div className="divide-y divide-gray-100">
      {[1, 2, 3].map(i => (
        <div key={i} className="flex items-center gap-3 px-5 py-4 animate-pulse">
          <div className="w-1.5 h-12 rounded bg-gray-200 shrink-0" />
          <div className="flex-1 space-y-2">
            <div className="h-3 bg-gray-200 rounded w-28" />
            <div className="h-2.5 bg-gray-100 rounded w-20" />
          </div>
          <div className="h-3 bg-gray-200 rounded w-16" />
          <div className="h-6 bg-gray-100 rounded-full w-14" />
        </div>
      ))}
    </div>
  );
}

// ── empty state ────────────────────────────────────────────────────────────

function EmptyState({ icon: Icon, message }: { icon: React.ElementType; message: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 gap-3">
      <div className="w-14 h-14 rounded-2xl bg-gray-50 border border-gray-100 flex items-center justify-center">
        <Icon className="w-6 h-6 text-gray-300" />
      </div>
      <p className="text-sm text-gray-400 font-medium">{message}</p>
    </div>
  );
}

// ── main component ─────────────────────────────────────────────────────────

export default function UnitTenantRecordsSection({
  renterId,
  renter,
  lease,
  unit,
  initialActiveTab = 'payments',
}: UnitTenantRecordsSectionProps) {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<ActiveTab>(initialActiveTab);
  const [filterMonth, setFilterMonth] = useState(currentMonth);
  const [filterYear, setFilterYear] = useState(currentYear);
  const [selectedReceipt, setSelectedReceipt] = useState<PaymentReceipt | null>(null);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const [showCollection, setShowCollection] = useState(false);
  const [isInsuranceCollection, setIsInsuranceCollection] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);

  // ── queries ──────────────────────────────────────────────────────────────

  const { data: payments = [], isLoading: paymentsLoading } = useQuery<Payment[]>({
    queryKey: ['payments', 'renter', renterId],
    queryFn: () => paymentApi.getByRenterId(renterId),
    enabled: !!renterId,
  });

  const { data: receipts = [] } = useQuery<PaymentReceipt[]>({
    queryKey: ['receipts', 'renter', renterId],
    queryFn: () => paymentApi.getReceiptsByRenterId(renterId),
    enabled: !!renterId,
  });

  const { data: complaints = [], isLoading: complaintsLoading } = useQuery<Complaint[]>({
    queryKey: ['complaints', 'renter', renterId],
    queryFn: () => adminApi.getComplaintsByRenterId(renterId),
    enabled: !!renterId && activeTab === 'complaints',
  });

  const { data: unitInsuranceData, isLoading: insuranceLoading } = useQuery<UnitInsuranceWithDetails | null>({
    queryKey: ['insurances', 'unit', unit.id],
    queryFn: () => insuranceApi.getByUnitId(unit.id),
    enabled: !!unit.id && activeTab === 'insurance',
  });

  // ── derived ───────────────────────────────────────────────────────────────

  const getReceipt = (paymentId: string) => receipts.find(r => r.payment_id === paymentId);

  const rentPayments = useMemo(() => payments.filter(p => p.payment_type !== 'insurance'), [payments]);
  const insurancePayment = useMemo(() => payments.find(p => p.payment_type === 'insurance'), [payments]);
  const insurancePaymentReceipt = insurancePayment ? getReceipt(insurancePayment.id) : undefined;

  const filteredPayments = useMemo(() => {
    return rentPayments.filter(p => {
      if (filterMonth === 0) return true;
      const raw = p.period_start || p.payment_date;
      if (!raw) return false;
      const str = String(raw).split('T')[0];
      if (!str || !/^\d{4}-\d{2}-\d{2}$/.test(str)) return false;
      const [y, m] = str.split('-').slice(0, 2).map(Number);
      return m === filterMonth && y === filterYear;
    });
  }, [rentPayments, filterMonth, filterYear]);

  const filteredComplaints = useMemo(() => {
    return complaints.filter(c => {
      if (filterMonth === 0) return true;
      const raw = c.created_at;
      if (!raw) return false;
      const str = String(raw).split('T')[0];
      if (!str || !/^\d{4}-\d{2}-\d{2}$/.test(str)) return false;
      const [y, m] = str.split('-').slice(0, 2).map(Number);
      return m === filterMonth && y === filterYear;
    });
  }, [complaints, filterMonth, filterYear]);

  const buildingNameAr = (unit as any).building_name_ar || (unit as any).building_name || (lease as any).building_name_ar || '';
  const receiptUnit = { ...unit, lease, renter, building_name_ar: buildingNameAr } as any;

  // ── collection success handler ────────────────────────────────────────────

  const handleCollectionSuccess = () => {
    setShowCollection(false);
    setIsInsuranceCollection(false);
    queryClient.invalidateQueries({ queryKey: ['payments', 'renter', renterId] });
    queryClient.invalidateQueries({ queryKey: ['receipts', 'renter', renterId] });
    queryClient.invalidateQueries({ queryKey: ['insurances', 'unit', unit.id] });
  };

  const openRentCollection = () => {
    setIsInsuranceCollection(false);
    setShowCollection(true);
  };

  const openInsuranceCollection = () => {
    setIsInsuranceCollection(true);
    setShowCollection(true);
  };

  // ── tab definitions ───────────────────────────────────────────────────────

  const unpaidCount = rentPayments.filter(p => p.status !== 'paid' && !getReceipt(p.id)).length;
  const complaintsAlertCount = complaints.filter(c => c.status === 'in_progress' || c.status === 'pending').length;
  const allPaidOrReceipted = filteredPayments.length > 0 && filteredPayments.every(p => p.status === 'paid' || !!getReceipt(p.id));
  const collectBtnDisabled =
    filterMonth === 0 ||
    allPaidOrReceipted;
  const collectBtnDisabledReason = collectBtnDisabled
    ? filterMonth === 0
      ? 'اختر شهراً محدداً للتحصيل'
      : 'جميع مدفوعات هذه الفترة مدفوعة أو لديها إيصالات'
    : undefined;
  const tabs = [
    { id: 'payments'   as const, label: 'المدفوعات', Icon: CreditCard,           count: rentPayments.length, alert: unpaidCount },
    { id: 'complaints' as const, label: 'الشكاوى',   Icon: MessageSquareWarning, count: complaints.length, alert: complaintsAlertCount },
    { id: 'insurance'  as const, label: 'التأمين',   Icon: ShieldCheck,          count: 0,                 alert: unitInsuranceData?.payment_status === 'unpaid' ? 1 : 0 },
  ];

  // ── render ────────────────────────────────────────────────────────────────

  return (
    <>
      <div className="rounded-2xl border border-gray-200 bg-white overflow-hidden shadow-[0_2px_12px_rgba(0,0,0,0.07)]">

        {/* ── toolbar ── */}
        <div className="flex items-center justify-between gap-2 px-4 pt-3 pb-0 bg-white">

          {/* underline tabs */}
          <div className="flex items-center">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex items-center gap-2 px-4 py-3 text-sm font-semibold transition-colors duration-150 ${
                  activeTab === tab.id
                    ? 'text-[#6d1625]'
                    : 'text-gray-400 hover:text-gray-700'
                }`}
              >
                <tab.Icon className="w-4 h-4" />
                {tab.label}
                {/* count badge */}
                {tab.count > 0 && (
                  <span className={`text-xs font-bold px-1.5 py-0.5 rounded-full ${
                    activeTab === tab.id
                      ? 'bg-[#6d1625]/10 text-[#6d1625]'
                      : 'bg-gray-100 text-gray-400'
                  }`}>
                    {tab.count}
                  </span>
                )}
                {/* alert dot */}
                {tab.alert > 0 && (
                  <span className="absolute top-2 right-1 w-2 h-2 rounded-full bg-red-500 border-2 border-white" />
                )}
                {/* active underline */}
                {activeTab === tab.id && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#6d1625] rounded-t-full" />
                )}
              </button>
            ))}
          </div>

          {/* collect button — shown on payments tab */}
          {activeTab === 'payments' && (
            <span title={collectBtnDisabledReason} className="inline-block shrink-0">
              <button
                onClick={openRentCollection}
                disabled={collectBtnDisabled}
                className="flex items-center gap-1.5 text-sm font-semibold px-3.5 py-1.5 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 active:scale-95 transition-all shadow-sm shrink-0 mb-2 disabled:opacity-40 disabled:cursor-not-allowed disabled:active:scale-100"
              >
                <BadgeDollarSign className="w-4 h-4" />
                تحصيل
              </button>
            </span>
          )}

          {/* filter selects — hidden for insurance tab */}
          {activeTab !== 'insurance' && (
            <div className="flex items-center gap-2 pb-2" dir="rtl">
              <div className="relative">
                <select
                  value={filterMonth}
                  onChange={e => setFilterMonth(Number(e.target.value))}
                  className="appearance-none h-9 text-sm font-medium border border-gray-200 bg-gray-50 hover:bg-gray-100 rounded-lg pl-6 pr-3 text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#6d1625]/20 focus:border-[#6d1625]/40 transition-colors cursor-pointer"
                >
                  <option value={0}>كل الأشهر</option>
                  {MONTHS_AR.map((m, i) => (
                    <option key={i + 1} value={i + 1}>{m}</option>
                  ))}
                </select>
                <ChevronDown className="absolute left-1.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
              </div>
              <div className="relative">
                <select
                  value={filterYear}
                  onChange={e => setFilterYear(Number(e.target.value))}
                  className="appearance-none h-9 text-sm font-medium border border-gray-200 bg-gray-50 hover:bg-gray-100 rounded-lg pl-6 pr-3 text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#6d1625]/20 focus:border-[#6d1625]/40 transition-colors cursor-pointer"
                >
                  {YEARS.map(y => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
                <ChevronDown className="absolute left-1.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
              </div>
            </div>
          )}
        </div>

        {/* divider */}
        <div className="h-px bg-gray-100" />

        {/* ── body ── */}
        <div className="max-h-80 overflow-y-auto" dir="rtl">
          {activeTab === 'payments' ? (
            <PaymentsBody
              payments={filteredPayments}
              allCount={payments.length}
              loading={paymentsLoading}
              getReceipt={getReceipt}
              onViewReceipt={setSelectedReceipt}
              onCollect={openRentCollection}
            />
          ) : activeTab === 'complaints' ? (
            <ComplaintsBody
              complaints={filteredComplaints}
              allCount={complaints.length}
              loading={complaintsLoading}
              onViewImage={setLightboxUrl}
              onSelectComplaint={setSelectedComplaint}
              onResolveComplaint={async (id, responseAr) => {
                await adminApi.resolveComplaint(id, responseAr ? { response_ar: responseAr } : undefined);
                queryClient.invalidateQueries({ queryKey: ['complaints', 'renter', renterId] });
              }}
            />
          ) : (
            <InsuranceBody
              insurance={unitInsuranceData ?? undefined}
              lease={lease}
              loading={insuranceLoading}
              insurancePayment={insurancePayment}
              insuranceReceipt={insurancePaymentReceipt}
              onCollect={openInsuranceCollection}
              onViewReceipt={setSelectedReceipt}
            />
          )}
        </div>
      </div>

      {/* ── receipt overlay ── */}
      {selectedReceipt && (
        <ReceiptPrint
          receipt={selectedReceipt}
          unit={receiptUnit}
          amount={selectedReceipt.amount}
          paymentMethod={selectedReceipt.receipt_data?.payment_method_ar || 'نقدي'}
          onClose={() => setSelectedReceipt(null)}
        />
      )}

      {/* ── complaint detail modal ── */}
      {selectedComplaint && (
        <ComplaintDetailModal
          complaint={selectedComplaint}
          onClose={() => setSelectedComplaint(null)}
          onViewImage={setLightboxUrl}
          onResolve={async (id, responseAr) => {
            await adminApi.resolveComplaint(id, responseAr ? { response_ar: responseAr } : undefined);
            queryClient.invalidateQueries({ queryKey: ['complaints', 'renter', renterId] });
          }}
        />
      )}

      {/* ── lightbox ── */}
      {lightboxUrl && (
        <div
          className="fixed inset-0 bg-black/85 flex items-center justify-center z-[90] p-6"
          onClick={() => setLightboxUrl(null)}
        >
          <div className="relative max-w-xl w-full" onClick={e => e.stopPropagation()}>
            <button
              onClick={() => setLightboxUrl(null)}
              className="absolute -top-4 -left-4 z-10 w-8 h-8 bg-white/15 hover:bg-white/25 rounded-full flex items-center justify-center text-white transition-colors backdrop-blur-sm"
            >
              <X className="w-4 h-4" />
            </button>
            <img
              src={lightboxUrl}
              alt="مرفق الشكوى"
              className="w-full rounded-2xl shadow-2xl object-contain max-h-[75vh] ring-1 ring-white/10"
            />
          </div>
        </div>
      )}

      {/* ── collection modal ── */}
      {showCollection && (
        <AdminCollectionModal
          lease={lease}
          renterName={renter.name}
          unitNumber={unit.unit_display_name || unit.unit_number}
          buildingName={buildingNameAr}
          isInsuranceCollection={isInsuranceCollection}
          initialMonth={!isInsuranceCollection && filterMonth ? filterMonth : undefined}
          initialYear={!isInsuranceCollection && filterMonth ? filterYear : undefined}
          onClose={() => { setShowCollection(false); setIsInsuranceCollection(false); }}
          onSuccess={handleCollectionSuccess}
        />
      )}
    </>
  );
}

// ── PaymentsBody ───────────────────────────────────────────────────────────

function PaymentsBody({
  payments,
  allCount,
  loading,
  getReceipt,
  onViewReceipt,
  onCollect,
}: {
  payments: Payment[];
  allCount: number;
  loading: boolean;
  getReceipt: (id: string) => PaymentReceipt | undefined;
  onViewReceipt: (r: PaymentReceipt) => void;
  onCollect: () => void;
}) {
  if (loading) return <SkeletonRows />;

  if (payments.length === 0) {
    return (
      <EmptyState
        icon={Banknote}
        message={allCount === 0 ? 'لا توجد مدفوعات مسجلة' : 'لا توجد مدفوعات في هذه الفترة'}
      />
    );
  }

  return (
    <div className="divide-y divide-gray-50">
      {payments.map(p => {
        const receipt = getReceipt(p.id);
        const isAdvance = p.advance_payment_id || p.is_advance_payment;
        const isPaid = parseFloat(String(p.paid_amount)) >= parseFloat(String(p.amount));
        const isCollectable = !receipt && p.status !== 'paid';
        const st = PAYMENT_STATUS[p.status] ?? PAYMENT_STATUS.default;

        return (
          <div
            key={p.id}
            className="group flex items-center gap-4 px-5 py-4 hover:bg-gray-50/80 transition-colors duration-100"
          >
            {/* status bar */}
            <div className={`w-1.5 h-12 rounded-full shrink-0 ${st.bar}`} />

            {/* date */}
            <div className="min-w-[100px]">
              {isAdvance ? (
                <>
                  <p className="text-sm font-semibold text-gray-800 leading-tight">{fmtPeriod(p.period_start)}</p>
                  <p className="text-xs text-[#6d1625] font-medium leading-tight mt-0.5">
                    {p.is_advance_payment ? `مقدمة ${p.advance_period_months} أشهر` : 'مدفوع مسبقاً'}
                  </p>
                </>
              ) : (
                <div className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                  <p className="text-sm text-gray-700">{fmtDate(p.payment_date)}</p>
                </div>
              )}
            </div>

            {/* amounts */}
            <div className="flex-1 flex items-baseline gap-2">
              <span className="text-base font-bold text-gray-900">{fmtNum(p.amount)}</span>
              <span className="text-xs text-gray-400 font-medium">د.ع</span>
              {!isPaid && (
                <span className="text-xs text-amber-600 font-medium">
                  / {fmtNum(p.paid_amount)} مدفوع
                </span>
              )}
            </div>

            {/* type badge */}
            {p.payment_type === 'prorata' && (
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-violet-100 text-violet-700 shrink-0">
                دخول مبكر
              </span>
            )}

            {/* status badge */}
            <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ring-1 ring-inset shrink-0 ${st.badge}`}>
              {p.status_ar || p.status}
            </span>

            {/* action: receipt view OR collect button */}
            {receipt ? (
              <button
                onClick={() => onViewReceipt(receipt)}
                className="shrink-0 flex items-center gap-1.5 text-sm font-semibold px-3.5 py-1.5 rounded-lg bg-[#6d1625] text-white hover:bg-[#8a1c2f] active:scale-95 transition-all duration-100 shadow-sm"
              >
                <Eye className="w-3.5 h-3.5" />
                إيصال
              </button>
            ) : isCollectable ? (
              <button
                onClick={onCollect}
                className="shrink-0 flex items-center gap-1.5 text-sm font-semibold px-3.5 py-1.5 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 active:scale-95 transition-all duration-100 shadow-sm"
              >
                <BadgeDollarSign className="w-3.5 h-3.5" />
                تحصيل
              </button>
            ) : (
              <div className="shrink-0 w-[66px] flex items-center justify-center">
                <span className="text-gray-200 text-lg">—</span>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

// ── InsuranceBody ──────────────────────────────────────────────────────────

function InsuranceBody({
  insurance,
  lease,
  loading,
  insurancePayment,
  insuranceReceipt,
  onCollect,
  onViewReceipt,
}: {
  insurance: UnitInsuranceWithDetails | undefined;
  lease: Lease;
  loading: boolean;
  insurancePayment?: Payment;
  insuranceReceipt?: PaymentReceipt;
  onCollect: () => void;
  onViewReceipt: (r: PaymentReceipt) => void;
}) {
  if (loading) return <SkeletonRows />;

  const leaseInsuranceAmount = parseFloat(String(lease.insurance_amount || 0)) || 0;

  if (!insurance && leaseInsuranceAmount === 0) {
    return (
      <EmptyState icon={ShieldOff} message="لا يوجد تأمين مرتبط بهذا العقد" />
    );
  }

  // If insurance record not yet created but lease has an insurance amount
  if (!insurance) {
    return (
      <div className="px-5 py-6 flex flex-col gap-4">
        <div className="flex items-center gap-4 p-4 rounded-xl border border-amber-200 bg-amber-50">
          <div className="w-11 h-11 rounded-xl bg-amber-100 flex items-center justify-center shrink-0">
            <AlertCircle className="w-5 h-5 text-amber-600" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold text-amber-900">التأمين غير محصّل</p>
            <p className="text-xs text-amber-700 mt-0.5">
              مبلغ التأمين المحدد في العقد: <span className="font-bold">{fmtNum(leaseInsuranceAmount)} د.ل</span>
            </p>
          </div>
          <button
            onClick={onCollect}
            className="shrink-0 flex items-center gap-1.5 text-sm font-semibold px-4 py-2 rounded-lg bg-amber-600 text-white hover:bg-amber-700 active:scale-95 transition-all shadow-sm"
          >
            <BadgeDollarSign className="w-4 h-4" />
            تحصيل التأمين
          </button>
        </div>
      </div>
    );
  }

  const isPaid      = insurance.payment_status === 'paid';
  const isHeld      = insurance.insurance_status === 'held';
  const isDeposited = insurance.insurance_status === 'deposited_to_owner';
  const isReturned  = insurance.insurance_status === 'returned_to_tenant';

  const insuranceStatusConfig = {
    held:               { label: 'محتجز',            bg: 'bg-blue-50',    text: 'text-blue-700',    dot: 'bg-blue-500',    Icon: ShieldCheck },
    deposited_to_owner: { label: 'مودَّع للمالك',    bg: 'bg-purple-50',  text: 'text-purple-700',  dot: 'bg-purple-500',  Icon: ArrowDownToLine },
    returned_to_tenant: { label: 'مُعاد للمستأجر',   bg: 'bg-gray-100',   text: 'text-gray-600',    dot: 'bg-gray-400',    Icon: ArrowUpFromLine },
  };

  const iSt = insuranceStatusConfig[insurance.insurance_status] ?? insuranceStatusConfig.held;

  return (
    <div className="px-5 py-5 space-y-4" dir="rtl">

      {/* main card */}
      <div className="rounded-xl border border-gray-200 overflow-hidden">

        {/* amount header */}
        <div className={`flex items-center justify-between px-5 py-4 ${isPaid ? 'bg-emerald-50 border-b border-emerald-100' : 'bg-red-50 border-b border-red-100'}`}>
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isPaid ? 'bg-emerald-100' : 'bg-red-100'}`}>
              {isPaid
                ? <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                : <AlertCircle className="w-5 h-5 text-red-500" />
              }
            </div>
            <div>
              <p className={`text-xs font-semibold ${isPaid ? 'text-emerald-700' : 'text-red-600'}`}>
                {isPaid ? 'تم تحصيل التأمين' : 'التأمين غير محصّل'}
              </p>
              <p className="text-xl font-bold text-gray-900 mt-0.5">
                {fmtNum(insurance.insurance_amount)} <span className="text-sm font-medium text-gray-500">د.ل</span>
              </p>
            </div>
          </div>

          {/* collect button — shown only if unpaid */}
          {!isPaid && (
            <button
              onClick={onCollect}
              className="flex items-center gap-2 text-sm font-semibold px-4 py-2 rounded-lg bg-[#6d1625] text-white hover:bg-[#8a1c2f] active:scale-95 transition-all shadow-sm"
            >
              <BadgeDollarSign className="w-4 h-4" />
              تحصيل التأمين
            </button>
          )}
        </div>

        {/* details rows */}
        <div className="divide-y divide-gray-50 bg-white">

          {/* insurance status */}
          <div className="flex items-center justify-between px-5 py-3">
            <span className="text-sm text-gray-500">حالة التأمين</span>
            <span className={`flex items-center gap-1.5 text-sm font-semibold px-3 py-1 rounded-full ${iSt.bg} ${iSt.text}`}>
              <span className={`w-2 h-2 rounded-full ${iSt.dot}`} />
              {iSt.label}
            </span>
          </div>

          {/* payment status */}
          <div className="flex items-center justify-between px-5 py-3">
            <span className="text-sm text-gray-500">حالة الدفع</span>
            <span className={`text-sm font-semibold px-3 py-1 rounded-full ${
              isPaid ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'
            }`}>
              {isPaid ? 'مدفوع' : 'غير مدفوع'}
            </span>
          </div>

          {/* receipt */}
          {insuranceReceipt && (
            <div className="flex items-center justify-between px-5 py-3">
              <span className="text-sm text-gray-500">إيصال التحصيل</span>
              <button
                onClick={() => onViewReceipt(insuranceReceipt)}
                className="flex items-center gap-1.5 text-sm font-semibold px-3.5 py-1.5 rounded-lg bg-[#6d1625] text-white hover:bg-[#8a1c2f] active:scale-95 transition-all shadow-sm"
              >
                <Eye className="w-3.5 h-3.5" />
                عرض الإيصال
              </button>
            </div>
          )}

          {/* collection date */}
          {insurancePayment?.payment_date && (
            <div className="flex items-center justify-between px-5 py-3">
              <span className="text-sm text-gray-500">تاريخ التحصيل</span>
              <span className="text-sm font-medium text-gray-800">{fmtDate(insurancePayment.payment_date)}</span>
            </div>
          )}

          {/* deposit date */}
          {insurance.deposit_date && (
            <div className="flex items-center justify-between px-5 py-3">
              <span className="text-sm text-gray-500">تاريخ الإيداع للمالك</span>
              <span className="text-sm font-medium text-gray-800">{fmtDate(insurance.deposit_date)}</span>
            </div>
          )}

          {/* return date */}
          {insurance.return_date && (
            <div className="flex items-center justify-between px-5 py-3">
              <span className="text-sm text-gray-500">تاريخ الإعادة للمستأجر</span>
              <span className="text-sm font-medium text-gray-800">{fmtDate(insurance.return_date)}</span>
            </div>
          )}

          {/* notes */}
          {insurance.notes_ar && (
            <div className="flex items-start justify-between px-5 py-3 gap-4">
              <span className="text-sm text-gray-500 shrink-0">ملاحظات</span>
              <span className="text-sm text-gray-700 text-left">{insurance.notes_ar}</span>
            </div>
          )}
        </div>
      </div>

      {/* reminder if held and deposited */}
      {isPaid && isHeld && (
        <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-blue-50 border border-blue-100">
          <ShieldCheck className="w-4 h-4 text-blue-500 shrink-0" />
          <p className="text-xs text-blue-700">التأمين محتجز حالياً وسيُودَع للمالك أو يُعاد للمستأجر عند انتهاء العقد.</p>
        </div>
      )}
    </div>
  );
}

// ── ComplaintsBody ─────────────────────────────────────────────────────────

function ComplaintsBody({
  complaints,
  allCount,
  loading,
  onViewImage,
  onSelectComplaint,
  onResolveComplaint,
}: {
  complaints: Complaint[];
  allCount: number;
  loading: boolean;
  onViewImage: (url: string) => void;
  onSelectComplaint?: (c: Complaint) => void;
  onResolveComplaint?: (id: string, responseAr?: string) => Promise<void>;
}) {
  const [expandedResolveId, setExpandedResolveId] = useState<string | null>(null);
  const [resolveResponseAr, setResolveResponseAr] = useState('');
  const [resolvingId, setResolvingId] = useState<string | null>(null);

  if (loading) return <SkeletonRows />;

  if (complaints.length === 0) {
    return (
      <EmptyState
        icon={MessageSquareWarning}
        message={allCount === 0 ? 'لا توجد شكاوى مسجلة' : 'لا توجد شكاوى في هذه الفترة'}
      />
    );
  }

  const handleResolve = async (c: Complaint) => {
    if (!onResolveComplaint) return;
    setResolvingId(c.id);
    try {
      await onResolveComplaint(c.id, resolveResponseAr.trim() || undefined);
      setExpandedResolveId(null);
      setResolveResponseAr('');
    } finally {
      setResolvingId(null);
    }
  };

  return (
    <div className="divide-y divide-gray-50">
      {complaints.map(c => {
        const st = COMPLAINT_STATUS[c.status] ?? COMPLAINT_STATUS.closed;
        const canResolve = (c.status === 'in_progress' || c.status === 'pending') && onResolveComplaint;
        const isExpanded = expandedResolveId === c.id;
        const isResolving = resolvingId === c.id;
        const imageUrl = getComplaintImageUrl(c.image_url);
        return (
          <div
            key={c.id}
            className="flex flex-col gap-0 px-5 py-4 hover:bg-gray-50/80 transition-colors duration-100"
          >
            <div className="flex items-start gap-4">
              {/* thumbnail */}
              {imageUrl ? (
                <button
                  onClick={() => onViewImage(imageUrl)}
                  className="shrink-0 w-14 h-14 rounded-xl overflow-hidden border border-gray-200 hover:ring-2 hover:ring-[#6d1625]/30 hover:scale-105 transition-all duration-150 shadow-sm"
                >
                  <img
                    src={imageUrl}
                    alt=""
                    className="w-full h-full object-cover"
                    onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }}
                  />
                </button>
              ) : (
                <div className="shrink-0 w-14 h-14 rounded-xl border border-dashed border-gray-200 bg-gray-50 flex items-center justify-center">
                  <ImageIcon className="w-5 h-5 text-gray-300" />
                </div>
              )}

              {/* text */}
              <div className="flex-1 min-w-0 pt-0.5">
                <p className="text-sm font-medium text-gray-800 leading-relaxed line-clamp-2">
                  {c.description_ar || <span className="italic text-gray-400">لا يوجد وصف</span>}
                </p>
                {c.response_ar && c.status !== 'in_progress' && c.status !== 'pending' && (
                  <div className="mt-1.5 p-2 rounded-lg bg-sky-50 border border-sky-100">
                    <p className="text-xs text-sky-800 leading-relaxed">{c.response_ar}</p>
                  </div>
                )}
                <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                  <Clock3 className="w-3.5 h-3.5 text-gray-300 shrink-0" />
                  <p className="text-xs text-gray-400">{fmtDate(c.created_at)}</p>
                  {(c.reopened_count ?? 0) > 0 && (
                    <span className="text-xs font-medium px-2 py-0.5 rounded bg-amber-100 text-amber-800">
                      أُعيد فتحها {c.reopened_count} مرة
                    </span>
                  )}
                </div>
              </div>

              {/* status badge + actions */}
              <div className="shrink-0 self-start mt-0.5 flex flex-col items-end gap-1.5">
                <span className={`flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full ${st.bg} ${st.text}`}>
                  <span className={`w-2 h-2 rounded-full shrink-0 ${st.dot}`} />
                  {st.label}
                </span>
                {onSelectComplaint && (
                  <button
                    onClick={() => onSelectComplaint(c)}
                    className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-[#6d1625] text-white hover:bg-[#8a1c2f] flex items-center gap-1"
                  >
                    <Eye className="w-3 h-3" />
                    عرض التفاصيل
                  </button>
                )}
                {canResolve && !isExpanded && (
                  <button
                    onClick={() => setExpandedResolveId(c.id)}
                    className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700"
                  >
                    تم الحل
                  </button>
                )}
              </div>
            </div>

            {/* inline resolve form */}
            {canResolve && isExpanded && (
              <div className="mt-3 pl-[72px] pr-0 flex flex-col gap-2">
                <textarea
                  value={resolveResponseAr}
                  onChange={e => setResolveResponseAr(e.target.value)}
                  placeholder="رد / تعليق (اختياري)"
                  rows={2}
                  className="text-sm border border-gray-200 rounded-lg px-3 py-2 resize-none focus:ring-2 focus:ring-[#6d1625]/20 focus:border-[#6d1625]/40"
                />
                <div className="flex gap-2">
                  <button
                    onClick={() => handleResolve(c)}
                    disabled={isResolving}
                    className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50"
                  >
                    {isResolving ? 'جاري...' : 'تأكيد'}
                  </button>
                  <button
                    onClick={() => { setExpandedResolveId(null); setResolveResponseAr(''); }}
                    className="text-xs font-medium px-3 py-1.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50"
                  >
                    إلغاء
                  </button>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
