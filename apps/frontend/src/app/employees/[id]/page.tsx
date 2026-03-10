'use client';

import { useState } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  Archive,
  Briefcase,
  Building2,
  CheckCircle,
  CreditCard,
  Eye,
  Pencil,
  Phone,
  RotateCcw,
  Hash,
  CalendarDays,
  Paperclip,
  XCircle,
  UserCheck,
} from 'lucide-react';
import { employeeApi, collectorApi, collectorSalaryApi } from '../../../lib/api';
import { EmployeeWithAssignments, EmployeeSalaryPayment, Collector, CollectorSalaryPayment } from '../../../types';
import { Button } from '../../../components/ui/button';
import AdminLayout from '../../../components/layout/AdminLayout';
import ProtectedRoute from '../../../components/auth/ProtectedRoute';
import { FullPageLoading } from '../../../components/ui/UnifiedLoadingSystem';
import RenterDocumentsView from '../../../components/renter/RenterDocumentsView';
import WizardEmployeeModal from '../../../components/building/wizard/WizardEmployeeModal';
import WizardCollectorModal from '../../../components/building/wizard/WizardCollectorModal';
import EmployeeSalaryReceiptPrint from '../../../components/employee/EmployeeSalaryReceiptPrint';
import CollectorSalaryReceiptPrint from '../../../components/collector/CollectorSalaryReceiptPrint';
import { toast } from 'sonner';

// ── Formatters ───────────────────────────────────────────────────────────────

const formatNumber = (num: number | string | undefined | null): string => {
  if (num === undefined || num === null) return '0';
  const n = typeof num === 'string' ? parseFloat(num) : num;
  if (isNaN(n)) return '0';
  return n.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
};

const formatDisplayDate = (dateStr: string | undefined | null): string => {
  if (!dateStr) return 'غير محدد';
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return 'غير محدد';
  return `${date.getDate().toString().padStart(2, '0')}/${(date.getMonth() + 1).toString().padStart(2, '0')}/${date.getFullYear()}`;
};

const MONTH_NAMES_AR = [
  '', 'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
  'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر',
];

const ROLE_LABELS: Record<string, string> = {
  cleaning: 'تنظيف',
  security: 'حراسة',
  maintenance: 'صيانة',
  guard: 'بواب',
  other: 'أخرى',
};

const ROLE_COLORS: Record<string, string> = {
  cleaning: 'bg-cyan-100 text-cyan-700 border-cyan-200',
  security: 'bg-orange-100 text-orange-700 border-orange-200',
  maintenance: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  guard: 'bg-purple-100 text-purple-700 border-purple-200',
  other: 'bg-stone-100 text-stone-600 border-stone-200',
};

function getLast12Months(): { year: number; month: number }[] {
  const result = [];
  const now = new Date();
  for (let i = 0; i < 12; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    result.push({ year: d.getFullYear(), month: d.getMonth() + 1 });
  }
  return result;
}

// ── Section label ────────────────────────────────────────────────────────────

function SectionLabel({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-2">
      <div className="w-1 h-5 rounded-full bg-[#475569] shrink-0" />
      <span className="text-[11px] font-black uppercase tracking-[0.14em] text-stone-400">{label}</span>
    </div>
  );
}

// ── Info field ───────────────────────────────────────────────────────────────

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

// ── Pay salary modal ────────────────────────────────────────────────────────

interface PaySalaryModalProps {
  buildingId: string;
  buildingName: string;
  employeeId: string;
  paidMonths: Set<string>;
  onClose: () => void;
  onPaid: () => void;
}

function PaySalaryModal({ buildingId, buildingName, employeeId, paidMonths, onClose, onPaid }: PaySalaryModalProps) {
  const months = getLast12Months();
  const [selected, setSelected] = useState<{ year: number; month: number } | null>(null);
  const [notes, setNotes] = useState('');

  const payMutation = useMutation({
    mutationFn: () => employeeApi.paySalary(employeeId, {
      building_id: buildingId,
      year: selected!.year,
      month: selected!.month,
      notes: notes || undefined,
    }),
    onSuccess: () => {
      toast.success(`تم دفع راتب ${MONTH_NAMES_AR[selected!.month]} ${selected!.year}`);
      onPaid();
      onClose();
    },
    onError: (err: any) => {
      const msg = err?.response?.data?.error || 'فشل في دفع الراتب';
      toast.error(msg);
    },
  });

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" dir="rtl">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md border border-stone-200">
        <div className="p-5 border-b border-stone-100">
          <h3 className="text-lg font-bold text-stone-900">دفع الراتب</h3>
          <p className="text-sm text-stone-500">{buildingName}</p>
        </div>
        <div className="p-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-2">اختر الشهر</label>
            <div className="grid grid-cols-3 gap-2 max-h-48 overflow-y-auto">
              {months.map(({ year, month }) => {
                const key = `${year}-${month}`;
                const isPaid = paidMonths.has(key);
                const isSelected = selected?.year === year && selected?.month === month;
                return (
                  <button
                    key={key}
                    onClick={() => !isPaid && setSelected({ year, month })}
                    disabled={isPaid}
                    className={`p-2 rounded-lg text-xs font-medium border transition-all  ${
                      isPaid
                        ? 'bg-green-50 border-green-200 text-green-600 cursor-not-allowed'
                        : isSelected
                        ? 'bg-slate-600 border-slate-600 text-white'
                        : 'bg-stone-50 border-stone-200 text-stone-700 hover:border-stone-300'
                    }`}
                  >
                    {isPaid && <CheckCircle className="w-3 h-3 mx-auto mb-0.5" />}
                    <div>{MONTH_NAMES_AR[month]}</div>
                    <div className="text-stone-400">{year}</div>
                  </button>
                );
              })}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">ملاحظات (اختياري)</label>
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="ملاحظات الدفع..."
              rows={2}
              className="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm text-right resize-none focus:outline-none focus:ring-2 focus:ring-slate-500"
            />
          </div>
        </div>
        <div className="flex gap-3 p-5 border-t border-stone-100">
          <Button
            onClick={() => payMutation.mutate()}
            disabled={!selected || payMutation.isPending}
            className="flex-1 bg-slate-600 hover:bg-slate-700 text-white transition-colors duration-150"
          >
            {payMutation.isPending ? 'جاري الدفع...' : 'تأكيد الدفع'}
          </Button>
          <Button variant="outline" onClick={onClose} className="flex-1">إلغاء</Button>
        </div>
      </div>
    </div>
  );
}

// ── Pay collector salary modal ───────────────────────────────────────────────

interface PayCollectorSalaryModalProps {
  buildingId: string;
  buildingName: string;
  collectorId: string;
  paidMonths: Set<string>;
  onClose: () => void;
  onPaid: () => void;
}

function PayCollectorSalaryModal({ buildingId, buildingName, collectorId, paidMonths, onClose, onPaid }: PayCollectorSalaryModalProps) {
  const months = getLast12Months();
  const [selected, setSelected] = useState<{ year: number; month: number } | null>(null);
  const [notes, setNotes] = useState('');

  const payMutation = useMutation({
    mutationFn: () => collectorSalaryApi.paySalary(collectorId, buildingId, {
      year: selected!.year,
      month: selected!.month,
      notes: notes || undefined,
    }),
    onSuccess: () => {
      toast.success(`تم دفع راتب ${MONTH_NAMES_AR[selected!.month]} ${selected!.year}`);
      onPaid();
      onClose();
    },
    onError: (err: any) => {
      const msg = err?.response?.data?.error || 'فشل في دفع الراتب';
      toast.error(msg);
    },
  });

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" dir="rtl">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md border border-stone-200">
        <div className="p-5 border-b border-stone-100">
          <h3 className="text-lg font-bold text-stone-900">دفع الراتب</h3>
          <p className="text-sm text-stone-500">{buildingName}</p>
        </div>
        <div className="p-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-2">اختر الشهر</label>
            <div className="grid grid-cols-3 gap-2 max-h-48 overflow-y-auto">
              {months.map(({ year, month }) => {
                const key = `${year}-${month}`;
                const isPaid = paidMonths.has(key);
                const isSelected = selected?.year === year && selected?.month === month;
                return (
                  <button
                    key={key}
                    onClick={() => !isPaid && setSelected({ year, month })}
                    disabled={isPaid}
                    className={`p-2 rounded-lg text-xs font-medium border transition-all  ${
                      isPaid
                        ? 'bg-green-50 border-green-200 text-green-600 cursor-not-allowed'
                        : isSelected
                        ? 'bg-slate-600 border-slate-600 text-white'
                        : 'bg-stone-50 border-stone-200 text-stone-700 hover:border-stone-300'
                    }`}
                  >
                    {isPaid && <CheckCircle className="w-3 h-3 mx-auto mb-0.5" />}
                    <div>{MONTH_NAMES_AR[month]}</div>
                    <div className="text-stone-400">{year}</div>
                  </button>
                );
              })}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">ملاحظات (اختياري)</label>
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="ملاحظات الدفع..."
              rows={2}
              className="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm text-right resize-none focus:outline-none focus:ring-2 focus:ring-slate-500"
            />
          </div>
        </div>
        <div className="flex gap-3 p-5 border-t border-stone-100">
          <Button
            onClick={() => payMutation.mutate()}
            disabled={!selected || payMutation.isPending}
            className="flex-1 bg-slate-600 hover:bg-slate-700 text-white transition-colors duration-150"
          >
            {payMutation.isPending ? 'جاري الدفع...' : 'تأكيد الدفع'}
          </Button>
          <Button variant="outline" onClick={onClose} className="flex-1">إلغاء</Button>
        </div>
      </div>
    </div>
  );
}

// ── Collector detail content ───────────────────────────────────────────────────

type CollectorBuildingRow = {
  id: string;
  building_id: string;
  building_name_ar: string;
  monthly_salary: number;
  salary_payments?: any[];
};

function CollectorDetailContent({
  collector,
  collectorBuildings,
  id,
  payModal,
  setPayModal,
  editCollectorModalOpen,
  setEditCollectorModalOpen,
  receiptCollectorPayment,
  setReceiptCollectorPayment,
  updateCollectorMutation,
  queryClient,
  router,
}: {
  collector: Collector;
  collectorBuildings: CollectorBuildingRow[];
  id: string;
  payModal: { buildingId: string; buildingName: string } | null;
  setPayModal: (v: { buildingId: string; buildingName: string } | null) => void;
  editCollectorModalOpen: boolean;
  setEditCollectorModalOpen: (v: boolean) => void;
  receiptCollectorPayment: { payment: CollectorSalaryPayment; buildingNameAr: string } | null;
  setReceiptCollectorPayment: (v: { payment: CollectorSalaryPayment; buildingNameAr: string } | null) => void;
  updateCollectorMutation: any;
  queryClient: any;
  router: any;
}) {
  const allCollectorPayments: CollectorSalaryPayment[] = collectorBuildings.flatMap(b => {
    const payments = (b.salary_payments || []).filter(Boolean);
    return payments.map((p: any) => ({
      ...p,
      building_id: b.building_id,
      building_name_ar: b.building_name_ar,
    }));
  });

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="bg-gradient-to-br from-slate-700 via-slate-800 to-slate-900">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-10 py-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.push('/employees')}
              className="inline-flex items-center gap-1.5 text-slate-300 hover:text-slate-100 text-sm transition-colors duration-150 shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              العودة
            </button>
            <h1 className="text-xl font-bold text-slate-100 leading-none">{collector.name}</h1>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-violet-500/20 text-violet-200 text-xs font-medium">
              <UserCheck className="w-3.5 h-3.5" />
              محصل
            </span>
          </div>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-6 lg:px-10 py-7 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-6">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-6">
              <div className="mb-5"><SectionLabel label="المباني المرتبطة" /></div>
              {collectorBuildings.length > 0 ? (
                <div className="space-y-4">
                  {collectorBuildings.map((b: CollectorBuildingRow) => {
                    const payments = [...(b.salary_payments || [])].filter(Boolean).sort((a: any, b: any) =>
                      (b.payment_year - a.payment_year) || (b.payment_month - a.payment_month));
                    const paidMonths = new Set(payments.map((p: any) => `${p.payment_year}-${p.payment_month}`));
                    const paymentsCount = payments.length;
                    const totalPaid = payments.reduce((s: number, p: any) => s + Number(p.amount), 0);
                    const lastPayment = payments[0];

                    return (
                      <div key={b.building_id} className="rounded-xl border border-slate-200 bg-slate-50/50 p-4">
                        <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-violet-100 rounded-lg flex items-center justify-center">
                              <Building2 className="w-5 h-5 text-violet-600" />
                            </div>
                            <div>
                              <p className="font-bold text-stone-900">{b.building_name_ar || '—'}</p>
                              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full border bg-green-50 text-green-700 border-green-200">نشط</span>
                            </div>
                          </div>
                          <div className="text-left">
                            <div className="text-xl font-black text-slate-700 leading-none">{formatNumber(b.monthly_salary)}</div>
                            <div className="text-xs text-stone-400">د.ع / شهر</div>
                          </div>
                        </div>

                        <div className="grid grid-cols-3 gap-3 mb-3">
                          <div className="bg-white rounded-lg p-2.5 text-center border border-stone-100">
                            <p className="text-sm font-bold text-stone-900">{paymentsCount}</p>
                            <p className="text-[10px] text-stone-400 uppercase">دفعة</p>
                          </div>
                          <div className="bg-white rounded-lg p-2.5 text-center border border-stone-100">
                            <p className="text-sm font-bold text-green-600">{formatNumber(totalPaid)}</p>
                            <p className="text-[10px] text-stone-400 uppercase">إجمالي مدفوع</p>
                          </div>
                          <div className="bg-white rounded-lg p-2.5 text-center border border-stone-100">
                            <p className="text-sm font-bold text-stone-900">
                              {lastPayment ? `${MONTH_NAMES_AR[(lastPayment as any).payment_month]} ${(lastPayment as any).payment_year}` : '—'}
                            </p>
                            <p className="text-[10px] text-stone-400 uppercase">آخر دفعة</p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => setPayModal({ buildingId: b.building_id, buildingName: b.building_name_ar || '—' })}
                          className="w-full py-3 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-sm gap-2 flex items-center justify-center shadow-md shadow-emerald-900/20 hover:shadow-lg hover:shadow-emerald-900/25 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 cursor-pointer"
                        >
                          <CreditCard className="w-4 h-4" />
                          دفع الراتب
                        </button>

                        <div className="mt-3 pt-3 border-t border-stone-200">
                          <div className="text-[10px] font-bold uppercase tracking-wider text-stone-400 mb-2">سجل الدفعات · {paymentsCount}</div>
                          <div className="max-h-[180px] overflow-y-auto overflow-x-auto rounded-lg border border-stone-100">
                            {payments.length > 0 ? (
                              <table className="w-full text-xs min-w-[320px]">
                                <thead className="sticky top-0 bg-slate-50/95 z-10">
                                  <tr className="border-b border-stone-100">
                                    <th className="text-right py-2 px-2 font-semibold text-stone-600">الشهر / السنة</th>
                                    <th className="text-right py-2 px-2 font-semibold text-stone-600">المبلغ</th>
                                    <th className="text-right py-2 px-2 font-semibold text-stone-600">تاريخ الدفع</th>
                                    <th className="text-right py-2 px-2 font-semibold text-stone-600">ملاحظات</th>
                                    <th className="text-center py-2 px-2 font-semibold text-stone-600">إيصال</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {payments.map((payment: any) => (
                                    <tr key={payment.id} className="border-b border-stone-50 hover:bg-slate-50/50">
                                      <td className="py-2 px-2 text-stone-600">{MONTH_NAMES_AR[payment.payment_month]} {payment.payment_year}</td>
                                      <td className="py-2 px-2 font-semibold text-green-600">{formatNumber(payment.amount)}</td>
                                      <td className="py-2 px-2 text-stone-600">{formatDisplayDate(payment.paid_at)}</td>
                                      <td className="py-2 px-2 text-stone-500 max-w-[100px] truncate" title={payment.notes || ''}>{payment.notes || '—'}</td>
                                      <td className="py-2 px-2 text-center">
                                        <button
                                          type="button"
                                          onClick={() => setReceiptCollectorPayment({ payment: { ...payment, building_id: b.building_id, building_name_ar: b.building_name_ar }, buildingNameAr: b.building_name_ar || '—' })}
                                          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 border border-slate-200 transition-colors cursor-pointer"
                                        >
                                          <Eye className="w-3 h-3" />
                                          عرض
                                        </button>
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            ) : (
                              <div className="py-6 flex flex-col items-center justify-center text-center text-stone-400 text-xs">
                                <CreditCard className="w-5 h-5 mb-1 opacity-50" />
                                لا توجد دفعات
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="py-12 flex flex-col items-center justify-center text-center">
                  <div className="w-14 h-14 rounded-full bg-stone-100 flex items-center justify-center mb-3">
                    <Building2 className="w-6 h-6 text-stone-400" />
                  </div>
                  <p className="text-stone-400 text-sm">لا توجد مباني براتب محدد</p>
                </div>
              )}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-6">
              <div className="mb-5"><SectionLabel label="البيانات الشخصية" /></div>
              <div className="space-y-4">
                <InfoField
                  icon={UserCheck}
                  label="الدور"
                  value={<span className="inline-flex px-2 py-0.5 rounded-full text-xs font-semibold border bg-violet-100 text-violet-700 border-violet-200">محصل</span>}
                />
                {collector.national_id && (
                  <InfoField icon={Hash} label="رقم الهوية" value={collector.national_id} mono />
                )}
                {collector.phone && (
                  <InfoField icon={Phone} label="رقم الهاتف" value={<span dir="ltr">{collector.phone}</span>} mono />
                )}
                {collector.username && (
                  <InfoField icon={Briefcase} label="اسم المستخدم" value={collector.username} mono />
                )}
                <InfoField icon={CalendarDays} label="تاريخ التسجيل" value={formatDisplayDate(collector.created_at)} />
                <div className="pt-3 border-t border-stone-100 space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-stone-500">المباني</span>
                    <span className="font-semibold text-stone-900">{collectorBuildings.length}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-stone-500">الراتب الشهري</span>
                    <span className="font-semibold text-green-600">{formatNumber(collectorBuildings.reduce((s, b) => s + Number(b.monthly_salary), 0))} د.ع</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-stone-500">الدفعات</span>
                    <span className="font-semibold text-stone-900">{allCollectorPayments.length}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-stone-500">الوثائق</span>
                    <span className="font-semibold text-stone-900">{collector.documents?.length ?? 0}</span>
                  </div>
                </div>
                <div className="pt-3">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setEditCollectorModalOpen(true)}
                    className="w-full gap-1.5 cursor-pointer"
                  >
                    <Pencil className="w-4 h-4" />
                    تعديل
                  </Button>
                </div>
                <div className="pt-4 border-t border-stone-100">
                  <div className="mb-3"><SectionLabel label={`الوثائق والمرفقات · ${collector.documents?.length ?? 0}`} /></div>
                  {collector.documents && collector.documents.length > 0 ? (
                    <RenterDocumentsView
                      documents={collector.documents}
                      renterName={collector.name}
                      showPrintAll
                    />
                  ) : (
                    <div className="py-8 flex flex-col items-center justify-center text-center rounded-xl bg-stone-50/80 border border-stone-100">
                      <div className="w-12 h-12 rounded-full bg-stone-100 flex items-center justify-center mb-2">
                        <Paperclip className="w-5 h-5 text-stone-400" />
                      </div>
                      <p className="text-stone-400 text-sm">لا توجد وثائق مرفقة</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {editCollectorModalOpen && (
        <WizardCollectorModal
          initialData={{
            name: collector.name,
            phone: collector.phone,
            username: collector.username,
            national_id: collector.national_id,
            documents: collector.documents,
            assignments: collectorBuildings.map(b => ({
              building_id: b.building_id,
              building_name_ar: b.building_name_ar,
              monthly_salary: Number(b.monthly_salary),
            })),
          }}
          collectorId={id}
          onUpdate={(_, data) => updateCollectorMutation.mutate(data)}
          onAdd={() => {}}
          onClose={() => setEditCollectorModalOpen(false)}
        />
      )}

      {payModal && (
        <PayCollectorSalaryModal
          buildingId={payModal.buildingId}
          buildingName={payModal.buildingName}
          collectorId={id}
          paidMonths={new Set(
            allCollectorPayments
              .filter(p => p.building_id === payModal.buildingId)
              .map(p => `${p.payment_year}-${p.payment_month}`)
          )}
          onClose={() => setPayModal(null)}
          onPaid={() => {
            queryClient.invalidateQueries({ queryKey: ['collector', id] });
            queryClient.invalidateQueries({ queryKey: ['collectors-with-salary'] });
          }}
        />
      )}

      {receiptCollectorPayment && (
        <CollectorSalaryReceiptPrint
          payment={receiptCollectorPayment.payment}
          collectorName={collector.name}
          buildingNameAr={receiptCollectorPayment.buildingNameAr}
          onClose={() => setReceiptCollectorPayment(null)}
        />
      )}
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────

export default function EmployeeDetailPage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const id = params.id as string;
  const isCollector = searchParams.get('type') === 'collector';

  const [payModal, setPayModal] = useState<{ buildingId: string; buildingName: string } | null>(null);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [receiptPayment, setReceiptPayment] = useState<{ payment: EmployeeSalaryPayment; buildingNameAr: string } | null>(null);
  const [receiptCollectorPayment, setReceiptCollectorPayment] = useState<{ payment: CollectorSalaryPayment; buildingNameAr: string } | null>(null);
  const [editCollectorModalOpen, setEditCollectorModalOpen] = useState(false);

  const { data: employee, isLoading: loadingEmployee, error: employeeError } = useQuery<EmployeeWithAssignments>({
    queryKey: ['employee', id],
    queryFn: () => employeeApi.getById(id),
    enabled: !!id && !isCollector,
  });

  const { data: collector, isLoading: loadingCollector, error: collectorError } = useQuery<Collector>({
    queryKey: ['collector', id],
    queryFn: () => collectorApi.getById(id),
    enabled: !!id && isCollector,
  });

  const { data: collectorsWithSalary = [] } = useQuery<any[]>({
    queryKey: ['collectors-with-salary'],
    queryFn: () => collectorSalaryApi.getCollectorsWithSalary(),
    enabled: !!id && isCollector,
  });

  const collectorBuildings = isCollector ? collectorsWithSalary.filter((r: any) => r.id === id) : [];

  const restoreMutation = useMutation({
    mutationFn: () => employeeApi.restore(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employees'] });
      queryClient.invalidateQueries({ queryKey: ['employee', id] });
      toast.success('تم استعادة الموظف');
    },
    onError: () => toast.error('فشل في استعادة الموظف'),
  });

  const updateMutation = useMutation({
    mutationFn: async (data: Parameters<typeof employeeApi.update>[1] & { assignmentUpdates?: Array<{ buildingId: string; monthly_salary: number }> }) => {
      const { assignmentUpdates, ...employeeData } = data;
      await employeeApi.update(id, employeeData);
      if (assignmentUpdates?.length) {
        for (const u of assignmentUpdates) {
          await employeeApi.updateAssignment(id, u.buildingId, { monthly_salary: u.monthly_salary });
        }
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employees'] });
      queryClient.invalidateQueries({ queryKey: ['employee', id] });
      toast.success('تم تحديث بيانات الموظف');
      setEditModalOpen(false);
    },
    onError: (err: any) => toast.error(err?.response?.data?.error || 'فشل في تحديث الموظف'),
  });

  const updateCollectorMutation = useMutation({
    mutationFn: async (data: { name?: string; phone?: string; username?: string; national_id?: string; documents?: any[]; assignmentUpdates?: Array<{ buildingId: string; monthly_salary: number }> }) => {
      const { assignmentUpdates, ...collectorData } = data;
      await collectorApi.update(id, collectorData);
      if (assignmentUpdates?.length) {
        for (const u of assignmentUpdates) {
          await collectorSalaryApi.setCollectorBuildingSalary(id, u.buildingId, u.monthly_salary);
        }
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['collectors'] });
      queryClient.invalidateQueries({ queryKey: ['collector', id] });
      queryClient.invalidateQueries({ queryKey: ['collectors-with-salary'] });
      toast.success('تم تحديث بيانات المحصل');
      setEditCollectorModalOpen(false);
    },
    onError: (err: any) => toast.error(err?.response?.data?.error || 'فشل في تحديث المحصل'),
  });

  // ── Loading / error ───────────────────────────────────────────────────────

  const isLoading = isCollector ? loadingCollector : loadingEmployee;
  const hasError = isCollector ? collectorError : employeeError;
  const notFound = isCollector ? !collector : !employee;

  if (isLoading) return <FullPageLoading text={isCollector ? 'جاري تحميل بيانات المحصل...' : 'جاري تحميل بيانات الموظف...'} />;

  if (hasError || notFound) {
    return (
      <ProtectedRoute allowedRoles={['admin']}>
        <AdminLayout>
          <div className="min-h-screen flex items-center justify-center p-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center max-w-md w-full shadow-sm">
              <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-4">
                <XCircle className="w-8 h-8 text-red-500" />
              </div>
              <h3 className="text-lg font-bold text-stone-900 mb-2">خطأ في تحميل البيانات</h3>
              <p className="text-sm text-stone-500 mb-6">{isCollector ? 'لم يتم العثور على المحصل' : 'لم يتم العثور على الموظف'}</p>
              <Button onClick={() => router.push('/employees')} variant="outline">
                <ArrowLeft className="w-4 h-4 ml-2" />
                العودة
              </Button>
            </div>
          </div>
        </AdminLayout>
      </ProtectedRoute>
    );
  }

  if (isCollector && collector) {
    return (
      <ProtectedRoute allowedRoles={['admin']}>
        <AdminLayout>
          <CollectorDetailContent
            collector={collector}
            collectorBuildings={collectorBuildings}
            id={id}
            payModal={payModal}
            setPayModal={setPayModal}
            editCollectorModalOpen={editCollectorModalOpen}
            setEditCollectorModalOpen={setEditCollectorModalOpen}
            receiptCollectorPayment={receiptCollectorPayment}
            setReceiptCollectorPayment={setReceiptCollectorPayment}
            updateCollectorMutation={updateCollectorMutation}
            queryClient={queryClient}
            router={router}
          />
        </AdminLayout>
      </ProtectedRoute>
    );
  }

  const emp = employee!;
  const activeAssignments = emp.assignments?.filter(a => a.is_active) || [];
  const totalMonthlySalary = activeAssignments.reduce((s, a) => s + Number(a.monthly_salary), 0);
  const allPayments: EmployeeSalaryPayment[] = emp.assignments?.flatMap(a => a.salary_payments || []) || [];

  return (
    <ProtectedRoute allowedRoles={['admin']}>
      <AdminLayout>
        <div className="min-h-screen bg-slate-50">

          {/* ═══════════════════════════════════════════════════════════════
              HERO HEADER
          ═══════════════════════════════════════════════════════════════ */}
          <div className="bg-gradient-to-br from-slate-700 via-slate-800 to-slate-900">
            <div className="max-w-[1440px] mx-auto px-6 lg:px-10 py-4">
              <div className="flex items-center gap-4">
                <button
                  onClick={() => router.push('/employees')}
                  className="inline-flex items-center gap-1.5 text-slate-300 hover:text-slate-100 text-sm transition-colors duration-150 shrink-0"
                >
                  <ArrowLeft className="w-4 h-4" />
                  العودة
                </button>
                <h1 className="text-xl font-bold text-slate-100 leading-none">{emp.name}</h1>
              </div>
            </div>
          </div>

          {/* ═══════════════════════════════════════════════════════════════
              CONTENT
          ═══════════════════════════════════════════════════════════════ */}
          <div className="max-w-[1440px] mx-auto px-6 lg:px-10 py-7 space-y-6">

            {/* ── ROW 1: Assignments + Personal Info ─────────────────────── */}
            <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-6">

              {/* Assignments / Buildings */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-6">
                  <div className="mb-5"><SectionLabel label="المباني المرتبطة" /></div>
                  {emp.assignments && emp.assignments.length > 0 ? (
                    <div className="space-y-4">
                      {emp.assignments!.map(assignment => {
                        const paidMonths = new Set(
                          (assignment.salary_payments || []).map(p => `${p.payment_year}-${p.payment_month}`)
                        );
                        const paymentsCount = assignment.salary_payments?.length || 0;
                        const totalPaid = (assignment.salary_payments || []).reduce((s, p) => s + Number(p.amount), 0);
                        const lastPayment = assignment.salary_payments?.[0];

                        return (
                          <div
                            key={assignment.id}
                            className={`rounded-xl border p-4 ${assignment.is_active ? 'border-slate-200 bg-slate-50/50' : 'border-slate-100 opacity-60'}`}
                          >
                            <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center">
                                  <Building2 className="w-5 h-5 text-slate-600" />
                                </div>
                                <div>
                                  <p className="font-bold text-stone-900">{assignment.building?.name_ar || '—'}</p>
                                  <div className="flex items-center gap-2 mt-0.5">
                                    <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${
                                      assignment.is_active ? 'bg-green-50 text-green-700 border-green-200' : 'bg-stone-100 text-stone-500 border-stone-200'
                                    }`}>
                                      {assignment.is_active ? 'نشط' : 'غير نشط'}
                                    </span>
                                    {assignment.start_date && (
                                      <span className="text-[11px] text-stone-400">منذ {formatDisplayDate(assignment.start_date)}</span>
                                    )}
                                  </div>
                                </div>
                              </div>
                              <div className="text-left">
                                <div className="text-xl font-black text-slate-700 leading-none">
                                  {formatNumber(assignment.monthly_salary)}
                                </div>
                                <div className="text-xs text-stone-400">د.ع / شهر</div>
                              </div>
                            </div>

                            <div className="grid grid-cols-3 gap-3 mb-3">
                              <div className="bg-white rounded-lg p-2.5 text-center border border-stone-100">
                                <p className="text-sm font-bold text-stone-900">{paymentsCount}</p>
                                <p className="text-[10px] text-stone-400 uppercase">دفعة</p>
                              </div>
                              <div className="bg-white rounded-lg p-2.5 text-center border border-stone-100">
                                <p className="text-sm font-bold text-green-600">{formatNumber(totalPaid)}</p>
                                <p className="text-[10px] text-stone-400 uppercase">إجمالي مدفوع</p>
                              </div>
                              <div className="bg-white rounded-lg p-2.5 text-center border border-stone-100">
                                <p className="text-sm font-bold text-stone-900">
                                  {lastPayment ? `${MONTH_NAMES_AR[lastPayment.payment_month]} ${lastPayment.payment_year}` : '—'}
                                </p>
                                <p className="text-[10px] text-stone-400 uppercase">آخر دفعة</p>
                              </div>
                            </div>

                            {assignment.is_active && !emp.deleted_at && (
                              <button
                                type="button"
                                onClick={() => setPayModal({ buildingId: assignment.building_id, buildingName: assignment.building?.name_ar || '—' })}
                                className="w-full py-3 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-sm gap-2 flex items-center justify-center shadow-md shadow-emerald-900/20 hover:shadow-lg hover:shadow-emerald-900/25 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 cursor-pointer"
                              >
                                <CreditCard className="w-4 h-4" />
                                دفع الراتب
                              </button>
                            )}
                            <div className="mt-3 pt-3 border-t border-stone-200">
                              <div className="text-[10px] font-bold uppercase tracking-wider text-stone-400 mb-2">سجل الدفعات · {paymentsCount}</div>
                              <div className="max-h-[180px] overflow-y-auto overflow-x-auto rounded-lg border border-stone-100">
                                {(assignment.salary_payments || []).length > 0 ? (
                                  <table className="w-full text-xs min-w-[320px]">
                                    <thead className="sticky top-0 bg-slate-50/95 z-10">
                                      <tr className="border-b border-stone-100">
                                        <th className="text-right py-2 px-2 font-semibold text-stone-600">الشهر / السنة</th>
                                        <th className="text-right py-2 px-2 font-semibold text-stone-600">المبلغ</th>
                                        <th className="text-right py-2 px-2 font-semibold text-stone-600">تاريخ الدفع</th>
                                        <th className="text-right py-2 px-2 font-semibold text-stone-600">ملاحظات</th>
                                        <th className="text-center py-2 px-2 font-semibold text-stone-600">إيصال</th>
                                      </tr>
                                    </thead>
                                    <tbody>
                                      {[...(assignment.salary_payments || [])]
                                        .sort((a, b) => b.payment_year - a.payment_year || b.payment_month - a.payment_month)
                                        .map(payment => (
                                        <tr key={payment.id} className="border-b border-stone-50 hover:bg-slate-50/50">
                                          <td className="py-2 px-2 text-stone-600">{MONTH_NAMES_AR[payment.payment_month]} {payment.payment_year}</td>
                                          <td className="py-2 px-2 font-semibold text-green-600">{formatNumber(payment.amount)}</td>
                                          <td className="py-2 px-2 text-stone-600">{formatDisplayDate(payment.paid_at)}</td>
                                          <td className="py-2 px-2 text-stone-500 max-w-[100px] truncate" title={payment.notes || ''}>{payment.notes || '—'}</td>
                                          <td className="py-2 px-2 text-center">
                                            <button
                                              type="button"
                                              onClick={() => setReceiptPayment({ payment, buildingNameAr: assignment.building?.name_ar || '—' })}
                                              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 border border-slate-200 transition-colors cursor-pointer"
                                            >
                                              <Eye className="w-3 h-3" />
                                              عرض
                                            </button>
                                          </td>
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                ) : (
                                  <div className="py-6 flex flex-col items-center justify-center text-center text-stone-400 text-xs">
                                    <CreditCard className="w-5 h-5 mb-1 opacity-50" />
                                    لا توجد دفعات
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="py-12 flex flex-col items-center justify-center text-center">
                      <div className="w-14 h-14 rounded-full bg-stone-100 flex items-center justify-center mb-3">
                        <Building2 className="w-6 h-6 text-stone-400" />
                      </div>
                      <p className="text-stone-400 text-sm">لا توجد مهام مرتبطة</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Personal Info */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-6">
                  <div className="mb-5"><SectionLabel label="البيانات الشخصية" /></div>
                  <div className="space-y-4">
                    <InfoField
                      icon={Briefcase}
                      label="نوع الوظيفة"
                      value={
                        <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-semibold border ${ROLE_COLORS[emp.role] || ROLE_COLORS.other}`}>
                          {emp.role_ar || ROLE_LABELS[emp.role] || emp.role}
                        </span>
                      }
                    />
                    {emp.deleted_at && (
                      <InfoField
                        icon={Archive}
                        label="الحالة"
                        value={<span className="text-red-600 font-medium">مؤرشف</span>}
                      />
                    )}
                    {emp.national_id && (
                      <InfoField icon={Hash} label="رقم الهوية" value={emp.national_id} mono />
                    )}
                    {emp.phone && (
                      <InfoField icon={Phone} label="رقم الهاتف" value={<span dir="ltr">{emp.phone}</span>} mono />
                    )}
                    <InfoField icon={CalendarDays} label="تاريخ التسجيل" value={formatDisplayDate(emp.created_at)} />
                    <div className="pt-3 border-t border-stone-100 space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-stone-500">المباني</span>
                        <span className="font-semibold text-stone-900">{activeAssignments.length}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-stone-500">الراتب الشهري</span>
                        <span className="font-semibold text-green-600">{formatNumber(totalMonthlySalary)} د.ع</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-stone-500">الدفعات</span>
                        <span className="font-semibold text-stone-900">{allPayments.length}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-stone-500">الوثائق</span>
                        <span className="font-semibold text-stone-900">{emp.documents?.length ?? 0}</span>
                      </div>
                    </div>
                    <div className="pt-3">
                      {emp.deleted_at ? (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => restoreMutation.mutate()}
                          disabled={restoreMutation.isPending}
                          className="w-full gap-1.5 cursor-pointer"
                        >
                          <RotateCcw className="w-4 h-4" />
                          استعادة
                        </Button>
                      ) : (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setEditModalOpen(true)}
                          className="w-full gap-1.5 cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                          تعديل
                        </Button>
                      )}
                    </div>
                    <div className="pt-4 border-t border-stone-100">
                      <div className="mb-3"><SectionLabel label={`الوثائق والمرفقات · ${emp.documents?.length ?? 0}`} /></div>
                      {emp.documents && emp.documents.length > 0 ? (
                        <RenterDocumentsView
                          documents={emp.documents}
                          renterName={emp.name}
                          showPrintAll
                        />
                      ) : (
                        <div className="py-8 flex flex-col items-center justify-center text-center rounded-xl bg-stone-50/80 border border-stone-100">
                          <div className="w-12 h-12 rounded-full bg-stone-100 flex items-center justify-center mb-2">
                            <Paperclip className="w-5 h-5 text-stone-400" />
                          </div>
                          <p className="text-stone-400 text-sm">لا توجد وثائق مرفقة</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* Edit Modal */}
          {editModalOpen && emp && (
            <WizardEmployeeModal
              initialData={{
                name: emp.name,
                name_ar: emp.name_ar,
                national_id: emp.national_id,
                phone: emp.phone,
                role: emp.role,
                documents: emp.documents,
                assignments: emp.assignments?.filter(a => a.building_id).map(a => ({
                  building_id: a.building_id,
                  building_name_ar: a.building?.name_ar,
                  monthly_salary: Number(a.monthly_salary),
                })),
              }}
              employeeId={id}
              onUpdate={(_, data) => updateMutation.mutate(data)}
              onAdd={() => {}}
              onClose={() => setEditModalOpen(false)}
            />
          )}

          {/* Pay Salary Modal */}
          {payModal && (
            <PaySalaryModal
              buildingId={payModal.buildingId}
              buildingName={payModal.buildingName}
              employeeId={id}
              paidMonths={new Set(
                allPayments
                  .filter(p => p.building_id === payModal.buildingId)
                  .map(p => `${p.payment_year}-${p.payment_month}`)
              )}
              onClose={() => setPayModal(null)}
              onPaid={() => queryClient.invalidateQueries({ queryKey: ['employee', id] })}
            />
          )}

          {receiptPayment && (
            <EmployeeSalaryReceiptPrint
              payment={receiptPayment.payment}
              employeeName={emp.name}
              buildingNameAr={receiptPayment.buildingNameAr}
              onClose={() => setReceiptPayment(null)}
            />
          )}
        </div>
      </AdminLayout>
    </ProtectedRoute>
  );
}
