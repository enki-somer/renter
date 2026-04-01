'use client';

import { useState, useMemo } from 'react';
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  Eye, CreditCard, MessageSquareWarning, ChevronDown, ChevronLeft,
  X, Clock3, Banknote, Calendar,
  ShieldCheck, ShieldOff, BadgeDollarSign,
  CheckCircle2, AlertCircle, ArrowDownToLine, ArrowUpFromLine,
  ArrowUpCircle, ArrowDownCircle, User, Receipt,
} from 'lucide-react';
import { paymentApi, adminApi, insuranceApi } from '../../lib/api';
import { Payment, PaymentReceipt, Lease, Renter, Unit, UnitInsuranceWithDetails } from '../../types';
import ReceiptPrint from '../collector/ReceiptPrint';
import AdminCollectionModal from '../admin/AdminCollectionModal';
import ComplaintDetailModal from './ComplaintDetailModal';
import { formatComplaintUiTitle, getComplaintUiTitleForId } from './complaintDisplay';
import DepositToOwnerModal from '../insurance/DepositToOwnerModal';
import ReturnToTenantModal from '../insurance/ReturnToTenantModal';
import InsuranceDepositReceiptPrint from '../insurance/InsuranceDepositReceiptPrint';
import InsuranceReturnReceiptPrint from '../insurance/InsuranceReturnReceiptPrint';
import { Button } from '../ui/button';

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
  const str = String(d).split('T')[0];
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
    const [y, mo] = str.split('-').map(Number);
    return `${MONTHS_AR[mo - 1]} ${y}`;
  }
  const dt = new Date(d);
  if (Number.isNaN(dt.getTime())) return '—';
  return `${MONTHS_AR[dt.getMonth()]} ${dt.getFullYear()}`;
};

const fmtDate = (d: string | undefined | null) => {
  if (!d) return '—';
  const dt = new Date(d);
  if (isNaN(dt.getTime())) return '—';
  return `${dt.getDate().toString().padStart(2, '0')}/${(dt.getMonth() + 1).toString().padStart(2, '0')}/${dt.getFullYear()}`;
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

/** Compact metric tile — label + value, icon implies meaning (insurance tab) */
function InsuranceMetaTile({
  label,
  value,
  icon: Icon,
  className = '',
}: {
  label: string;
  value: string;
  icon?: React.ElementType;
  className?: string;
}) {
  return (
    <div
      className={`rounded-xl border border-gray-100/90 bg-gradient-to-b from-gray-50/90 to-white p-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] ${className}`}
    >
      <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-gray-500">
        {Icon && <Icon className="w-3.5 h-3.5 shrink-0 text-[#6d1625]/65" aria-hidden />}
        {label}
      </div>
      <p className="mt-1 text-sm font-bold text-gray-900 leading-snug tabular-nums">{value}</p>
    </div>
  );
}

function InsuranceReceiptChip({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group inline-flex items-center gap-1.5 rounded-lg border border-[#6d1625]/20 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#5c1422] shadow-sm transition-colors duration-200 ease-out hover:border-[#6d1625]/35 hover:bg-stone-100 hover:text-[#3f0f18] active:bg-stone-200/80"
    >
      <Receipt className="w-3.5 h-3.5 shrink-0 text-[#6d1625] opacity-90 transition-colors duration-200 group-hover:text-[#5c1422]" />
      {label}
    </button>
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
  const [showDepositModal, setShowDepositModal] = useState(false);
  const [showReturnModal, setShowReturnModal] = useState(false);
  const [insuranceForAction, setInsuranceForAction] = useState<UnitInsuranceWithDetails | null>(null);
  const [insuranceReceiptView, setInsuranceReceiptView] = useState<{
    type: 'deposit' | 'return';
    insurance: UnitInsuranceWithDetails;
  } | null>(null);

  const depositMutation = useMutation({
    mutationFn: ({
      insuranceId,
      ownerId,
      notes,
      notes_ar,
    }: {
      insuranceId: string;
      ownerId: string;
      notes?: string;
      notes_ar?: string;
    }) => insuranceApi.depositToOwner(insuranceId, { owner_id: ownerId, notes, notes_ar }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['insurances', 'unit', unit.id] });
      queryClient.invalidateQueries({ queryKey: ['insurances'] });
      queryClient.invalidateQueries({ queryKey: ['insurances-summary'] });
      setShowDepositModal(false);
      setInsuranceForAction(null);
      toast.success('تم إيداع التأمين للمالك بنجاح');
    },
    onError: (error: any) => {
      toast.error(error.message || 'فشل في إيداع التأمين');
    },
  });

  const returnMutation = useMutation({
    mutationFn: ({
      insuranceId,
      notes,
      notes_ar,
    }: {
      insuranceId: string;
      notes?: string;
      notes_ar?: string;
    }) => insuranceApi.returnToTenant(insuranceId, { notes, notes_ar }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['insurances', 'unit', unit.id] });
      queryClient.invalidateQueries({ queryKey: ['insurances'] });
      queryClient.invalidateQueries({ queryKey: ['insurances-summary'] });
      setShowReturnModal(false);
      setInsuranceForAction(null);
      toast.success('تم إرجاع التأمين للمستأجر بنجاح');
    },
    onError: (error: any) => {
      toast.error(error.message || 'فشل في إرجاع التأمين');
    },
  });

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

  const sortedFilteredComplaints = useMemo(() => {
    return [...filteredComplaints].sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
    );
  }, [filteredComplaints]);

  const selectedComplaintUiTitle = useMemo(() => {
    if (!selectedComplaint) return undefined;
    return getComplaintUiTitleForId(sortedFilteredComplaints, selectedComplaint.id);
  }, [selectedComplaint, sortedFilteredComplaints]);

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
        <div
          className={`overflow-y-auto ${activeTab === 'insurance' ? 'max-h-[min(26rem,56vh)]' : 'max-h-80'}`}
          dir="rtl"
        >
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
              complaints={sortedFilteredComplaints}
              allCount={complaints.length}
              loading={complaintsLoading}
              onSelectComplaint={setSelectedComplaint}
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
              onOpenDeposit={() => {
                if (!unitInsuranceData) return;
                setInsuranceForAction(unitInsuranceData);
                setShowDepositModal(true);
              }}
              onOpenReturn={() => {
                if (!unitInsuranceData) return;
                setInsuranceForAction(unitInsuranceData);
                setShowReturnModal(true);
              }}
              onViewDepositReceipt={() => {
                if (!unitInsuranceData) return;
                setInsuranceReceiptView({ type: 'deposit', insurance: unitInsuranceData });
              }}
              onViewReturnReceipt={() => {
                if (!unitInsuranceData) return;
                setInsuranceReceiptView({ type: 'return', insurance: unitInsuranceData });
              }}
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
          uiTitle={selectedComplaintUiTitle}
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

      {showDepositModal && insuranceForAction && (
        <DepositToOwnerModal
          insurance={insuranceForAction}
          restrictOwnersToBuildingId={unit.building_id}
          onClose={() => {
            setShowDepositModal(false);
            setInsuranceForAction(null);
          }}
          onDeposit={(ownerId, notes, notes_ar) => {
            depositMutation.mutate({
              insuranceId: insuranceForAction.id,
              ownerId,
              notes,
              notes_ar,
            });
          }}
        />
      )}

      {showReturnModal && insuranceForAction && (
        <ReturnToTenantModal
          insurance={insuranceForAction}
          onClose={() => {
            setShowReturnModal(false);
            setInsuranceForAction(null);
          }}
          onReturn={(notes, notes_ar) => {
            returnMutation.mutate({
              insuranceId: insuranceForAction.id,
              notes,
              notes_ar,
            });
          }}
        />
      )}

      {insuranceReceiptView?.type === 'deposit' && (
        <InsuranceDepositReceiptPrint
          insurance={insuranceReceiptView.insurance}
          onClose={() => setInsuranceReceiptView(null)}
        />
      )}
      {insuranceReceiptView?.type === 'return' && (
        <InsuranceReturnReceiptPrint
          insurance={insuranceReceiptView.insurance}
          onClose={() => setInsuranceReceiptView(null)}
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
        const rd = receipt?.receipt_data;
        const rdParsed = typeof rd === 'string' ? (() => { try { return JSON.parse(rd); } catch { return null; } })() : rd;
        const isProrataWaived =
          p.payment_type === 'prorata' &&
          (rdParsed?.prorata_waived === true || parseFloat(String(p.amount)) === 0);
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
              <span className={`text-base font-bold ${isProrataWaived ? 'text-gray-500' : 'text-gray-900'}`}>
                {isProrataWaived ? '—' : fmtNum(p.amount)}
              </span>
              {!isProrataWaived && <span className="text-xs text-gray-400 font-medium">د.ع</span>}
              {!isPaid && (
                <span className="text-xs text-amber-600 font-medium">
                  / {fmtNum(p.paid_amount)} مدفوع
                </span>
              )}
            </div>

            {/* type badge */}
            {p.payment_type === 'prorata' && (
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-violet-100 text-violet-700 shrink-0">
                {isProrataWaived ? 'دخول مبكر — معفى' : 'دخول مبكر'}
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
  onOpenDeposit,
  onOpenReturn,
  onViewDepositReceipt,
  onViewReturnReceipt,
}: {
  insurance: UnitInsuranceWithDetails | undefined;
  lease: Lease;
  loading: boolean;
  insurancePayment?: Payment;
  insuranceReceipt?: PaymentReceipt;
  onCollect: () => void;
  onViewReceipt: (r: PaymentReceipt) => void;
  onOpenDeposit: () => void;
  onOpenReturn: () => void;
  onViewDepositReceipt: () => void;
  onViewReturnReceipt: () => void;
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
      <div className="px-4 py-4" dir="rtl">
        <div className="rounded-2xl border border-amber-200/80 bg-gradient-to-br from-amber-50 via-white to-amber-50/30 p-4 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
          <div className="flex items-start gap-3 flex-1 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-amber-100 flex items-center justify-center shrink-0 ring-1 ring-amber-200/50">
              <AlertCircle className="w-5 h-5 text-amber-600" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-amber-950">تأمين العقد غير محصّل بعد</p>
              <p className="text-xl font-bold text-gray-900 mt-0.5 tabular-nums">
                {fmtNum(leaseInsuranceAmount)} <span className="text-sm font-medium text-gray-500">د.ل</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCollect}
            className="shrink-0 flex items-center justify-center gap-2 text-sm font-semibold px-4 py-2.5 rounded-xl bg-amber-600 text-white shadow-sm transition-colors duration-200 ease-out hover:bg-amber-700 hover:text-white active:bg-amber-800 w-full sm:w-auto"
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
  const StatusIcon = iSt.Icon;

  const metaTiles: {
    key: string;
    label: string;
    value: string;
    icon: React.ElementType;
    tileClass?: string;
  }[] = [];
  if (insurancePayment?.payment_date) {
    metaTiles.push({
      key: 'collect',
      label: 'تاريخ التحصيل',
      value: fmtDate(insurancePayment.payment_date),
      icon: Calendar,
    });
  }
  if (insurance.deposit_date) {
    metaTiles.push({
      key: 'dep',
      label: 'تاريخ الإيداع للمالك',
      value: fmtDate(insurance.deposit_date),
      icon: ArrowDownToLine,
    });
  }
  if ((isDeposited || isReturned) && insurance.deposited_to_owner_id) {
    metaTiles.push({
      key: 'owner',
      label: 'مالك الإيداع',
      value: insurance.owner?.name || '—',
      icon: User,
      tileClass: 'col-span-2',
    });
  }
  if (insurance.return_date) {
    metaTiles.push({
      key: 'ret',
      label: 'تاريخ الإرجاع للمستأجر',
      value: fmtDate(insurance.return_date),
      icon: ArrowUpFromLine,
    });
  }

  const hasReceiptChips =
    !!insuranceReceipt ||
    !!insurance.deposit_receipt ||
    !!insurance.return_receipt;

  const showActionsHeld = isHeld;
  const showFooter = showActionsHeld;

  return (
    <div className="px-4 py-4" dir="rtl">
      <div className="rounded-2xl border border-gray-200/90 bg-white shadow-[0_2px_12px_rgba(0,0,0,0.04)] overflow-hidden ring-1 ring-black/[0.03]">

        {/* Hero: amount + payment state — self-explanatory */}
        <div
          className={`relative px-4 pt-4 pb-3 ${
            isPaid
              ? 'bg-gradient-to-br from-emerald-50/90 via-white to-white'
              : 'bg-gradient-to-br from-red-50/70 via-white to-white'
          }`}
        >
          {/* Deposited: primary action top-left (physical) — visible without scrolling */}
          {isDeposited && (
            <div className="absolute top-3 left-3 z-10">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onOpenReturn}
                className="border border-[#6d1625]/28 !bg-white !text-gray-900 shadow-sm transition-colors duration-200 ease-out hover:scale-100 hover:!border-[#6d1625]/40 hover:!bg-stone-100 hover:!text-gray-950 hover:!shadow-none active:scale-100 active:!bg-stone-200/90 gap-1.5 h-9 rounded-xl font-semibold"
              >
                <ArrowDownCircle className="w-4 h-4 shrink-0 text-current" />
                إرجاع للمستأجر
              </Button>
            </div>
          )}

          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0">
              <div
                className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-sm ${
                  isPaid ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-600'
                }`}
              >
                {isPaid ? <CheckCircle2 className="w-6 h-6" /> : <AlertCircle className="w-6 h-6" />}
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-wide text-gray-500">مبلغ التأمين</p>
                <p className="text-2xl font-bold text-gray-900 tabular-nums leading-tight mt-0.5">
                  {fmtNum(insurance.insurance_amount)}{' '}
                  <span className="text-sm font-semibold text-gray-500">د.ل</span>
                </p>
                <p className={`text-xs font-semibold mt-1 ${isPaid ? 'text-emerald-700' : 'text-red-600'}`}>
                  {isPaid ? 'تم تحصيل المبلغ من المستأجر' : 'المبلغ غير محصّل بعد'}
                </p>
              </div>
            </div>
            {!isPaid && (
              <button
                type="button"
                onClick={onCollect}
                className="shrink-0 flex items-center gap-1.5 text-xs font-bold px-3 py-2 rounded-xl bg-[#6d1625] text-white shadow-sm transition-colors duration-200 ease-out hover:bg-[#722c3f] hover:text-white active:bg-[#5c1422]"
              >
                <BadgeDollarSign className="w-4 h-4 shrink-0 opacity-95" />
                تحصيل
              </button>
            )}
          </div>

          {/* Status: lifecycle + payment — inline, no table rows */}
          <div className="flex flex-wrap items-center gap-2 mt-3">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full ${iSt.bg} ${iSt.text} pl-2.5 pr-3 py-1 text-xs font-bold ring-1 ring-inset ring-black/[0.04]`}
            >
              <StatusIcon className="w-3.5 h-3.5 shrink-0 text-current opacity-90" />
              {iSt.label}
            </span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ring-1 ring-inset ring-black/[0.04] ${
                isPaid ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-red-700'
              }`}
            >
              <Banknote className="w-3.5 h-3.5 shrink-0 opacity-80" />
              {isPaid ? 'مدفوع' : 'غير مدفوع'}
            </span>
          </div>
        </div>

        {/* Receipts — one row of chips (opens print) */}
        {hasReceiptChips && (
          <div className="px-4 pt-3 flex flex-wrap gap-2 ">
            {insuranceReceipt && (
              <InsuranceReceiptChip
                label="إيصال التحصيل"
                onClick={() => onViewReceipt(insuranceReceipt)}
              />
            )}
            {insurance.deposit_receipt && (
              <InsuranceReceiptChip
                label={`إيصال إيداع ${insurance.deposit_receipt.receipt_number}`}
                onClick={onViewDepositReceipt}
              />
            )}
            {insurance.return_receipt && (
              <InsuranceReceiptChip
                label={`إيصال إرجاع ${insurance.return_receipt.receipt_number}`}
                onClick={onViewReturnReceipt}
              />
            )}
          </div>
        )}

        {/* Meta grid — dates & owner (no label-value rows) */}
        {metaTiles.length > 0 && (
          <div className="px-4 pt-3 grid grid-cols-2 gap-2">
            {metaTiles.map(tile => (
              <InsuranceMetaTile
                key={tile.key}
                label={tile.label}
                value={tile.value}
                icon={tile.icon}
                className={tile.tileClass}
              />
            ))}
          </div>
        )}

        {/* Notes */}
        {insurance.notes_ar && (
          <div className="px-4 pt-3">
            <div className="rounded-xl border border-gray-100 bg-gray-50/60 px-3 py-2.5">
              <p className="text-[10px] font-bold uppercase tracking-wide text-gray-500 mb-1">ملاحظات</p>
              <p className="text-xs text-gray-700 leading-relaxed">{insurance.notes_ar}</p>
            </div>
          </div>
        )}

        {/* Actions — single footer strip */}
        {showFooter && (
          <div className="mt-3 border-t border-gray-100 bg-gray-50/40 px-4 py-3 space-y-2.5">
            {showActionsHeld && (
              <>
                <div className="flex items-center gap-2 text-[11px] text-gray-500">
                  <ShieldCheck className="w-4 h-4 text-[#6d1625]/70 shrink-0" />
                  <span>بعد التحصيل يمكن إيداع المبلغ للمالك أو إرجاعه للمستأجر.</span>
                </div>
                <div className="flex flex-wrap gap-2 justify-end">
                  <span title={!isPaid ? 'يجب دفع التأمين أولاً' : undefined} className="inline-flex">
                    <Button
                      type="button"
                      size="sm"
                      onClick={onOpenDeposit}
                      disabled={!isPaid}
                      className="border-0 bg-[#6d1625] text-white shadow-sm transition-colors duration-200 ease-out hover:scale-100 hover:bg-[#722c3f] hover:text-white active:scale-100 active:bg-[#5c1422] gap-1.5 h-9 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl"
                    >
                      <ArrowUpCircle className="w-4 h-4 shrink-0 text-current" />
                      إيداع للمالك
                    </Button>
                  </span>
                  <span title={!isPaid ? 'يجب دفع التأمين أولاً' : undefined} className="inline-flex">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={onOpenReturn}
                      disabled={!isPaid}
                      className="border border-[#6d1625]/28 !bg-white !text-gray-900 shadow-none transition-colors duration-200 ease-out hover:scale-100 hover:!border-[#6d1625]/40 hover:!bg-stone-100 hover:!text-gray-950 hover:!shadow-none active:scale-100 active:!bg-stone-200/90 gap-1.5 h-9 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl"
                    >
                      <ArrowDownCircle className="w-4 h-4 shrink-0 text-current" />
                      إرجاع للمستأجر
                    </Button>
                  </span>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ── ComplaintsBody ─────────────────────────────────────────────────────────

function ComplaintsBody({
  complaints,
  allCount,
  loading,
  onSelectComplaint,
}: {
  complaints: Complaint[];
  allCount: number;
  loading: boolean;
  onSelectComplaint?: (c: Complaint) => void;
}) {
  if (loading) return <SkeletonRows />;

  if (complaints.length === 0) {
    return (
      <EmptyState
        icon={MessageSquareWarning}
        message={allCount === 0 ? 'لا توجد شكاوى مسجلة' : 'لا توجد شكاوى في هذه الفترة'}
      />
    );
  }

  const n = complaints.length;

  return (
    <ul className="flex flex-col gap-2.5 p-3 list-none">
      {complaints.map((c, i) => {
        const st = COMPLAINT_STATUS[c.status] ?? COMPLAINT_STATUS.closed;
        const uiTitle = formatComplaintUiTitle(n - i);
        return (
          <li key={c.id}>
            <button
              type="button"
              disabled={!onSelectComplaint}
              onClick={() => onSelectComplaint?.(c)}
              className="group w-full flex items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white px-4 py-3 text-start shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-all hover:border-[#6d1625]/35 hover:shadow-[0_2px_8px_rgba(109,22,37,0.08)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6d1625]/30 disabled:opacity-60 disabled:pointer-events-none"
            >
              <div className="flex flex-col gap-1 min-w-0 flex-1">
                <span className="text-sm font-semibold text-gray-900 tabular-nums">{uiTitle}</span>
                <span className="flex items-center gap-1.5 text-xs text-gray-500">
                  <Clock3 className="w-3.5 h-3.5 shrink-0 text-gray-400" aria-hidden />
                  <span>{fmtDate(c.created_at)}</span>
                  {(c.reopened_count ?? 0) > 0 && (
                    <span className="text-amber-800 font-medium">· أُعيد فتحها {c.reopened_count}</span>
                  )}
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span
                  className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full ${st.bg} ${st.text}`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${st.dot}`} />
                  {st.label}
                </span>
                <ChevronLeft
                  className="w-4 h-4 text-gray-400 group-hover:text-[#6d1625] transition-colors shrink-0"
                  aria-hidden
                />
              </div>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
