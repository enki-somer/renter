'use client';

import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import {
  Search, Users, Briefcase,
  DollarSign, Building2, UserCheck, CreditCard, CheckCircle,
  Eye, Loader2, X, Calendar, ChevronLeft, ChevronRight,
} from 'lucide-react';
import { employeeApi, collectorSalaryApi } from '../../lib/api';
import { EmployeeWithAssignments, CollectorWithSalary } from '../../types';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Card } from '../../components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import AdminLayout from '../../components/layout/AdminLayout';
import ProtectedRoute from '../../components/auth/ProtectedRoute';
import { toast } from 'sonner';
import EmployeeSalaryReceiptPrint from '../../components/employee/EmployeeSalaryReceiptPrint';
import CollectorSalaryReceiptPrint from '../../components/collector/CollectorSalaryReceiptPrint';

const ROLE_LABELS: Record<string, string> = {
  cleaning: 'تنظيف', security: 'حراسة', maintenance: 'صيانة', guard: 'بواب', other: 'أخرى',
};
const MONTH_NAMES_AR = ['', 'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

function getLast12Months() {
  return Array.from({ length: 12 }, (_, i) => {
    const d = new Date(new Date().getFullYear(), new Date().getMonth() - i, 1);
    return { year: d.getFullYear(), month: d.getMonth() + 1 };
  });
}

interface PayModalStateEmployee {
  type: 'employee';
  id: string;
  buildings: Array<{ buildingId: string; buildingName: string; monthlySalary: number; paidKeys: Set<string> }>;
}

interface PayModalStateCollector {
  type: 'collector';
  id: string;
  buildings: Array<{ buildingId: string; buildingName: string; monthlySalary: number; paidKeys: Set<string> }>;
}

type PayModalState = PayModalStateEmployee | PayModalStateCollector;

function PaySalaryModal({ modal, onClose, onPaid }: { modal: PayModalState; onClose: () => void; onPaid: () => void }) {
  const months = getLast12Months();
  const [selected, setSelected] = useState<{ year: number; month: number } | null>(null);
  const [notes, setNotes] = useState('');

  const totalAmount = modal.buildings.reduce((s, b) => s + b.monthlySalary, 0);

  const isMonthFullyPaid = (year: number, month: number) =>
    modal.buildings.every(b => b.paidKeys.has(`${year}-${month}`));

  const payMutation = useMutation({
    mutationFn: async () => {
      if (!selected) throw new Error('no month');
      if (modal.type === 'employee') {
        for (const b of modal.buildings) {
          await employeeApi.paySalary(modal.id, {
            building_id: b.buildingId, year: selected.year, month: selected.month, notes: notes || undefined,
          });
        }
      } else {
        for (const b of modal.buildings) {
          await collectorSalaryApi.paySalary(modal.id, b.buildingId, {
            year: selected.year, month: selected.month, notes: notes || undefined,
          });
        }
      }
    },
    onSuccess: () => {
      toast.success(`تم دفع راتب ${MONTH_NAMES_AR[selected!.month]} ${selected!.year}${modal.buildings.length > 1 ? ` (${totalAmount.toLocaleString()})` : ''}`);
      onPaid();
      onClose();
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.error || 'فشل في دفع الراتب');
    },
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" dir="rtl">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h3 className="text-lg font-bold text-slate-900">دفع الراتب</h3>
            <div className="mt-1.5 space-y-0.5">
              {modal.buildings.map(b => (
                <p key={b.buildingId} className="text-sm text-slate-500">
                  {b.buildingName}: {b.monthlySalary.toLocaleString()}
                </p>
              ))}
              {modal.buildings.length > 1 && (
                <p className="text-sm font-semibold text-emerald-400 mt-1">الإجمالي: {totalAmount.toLocaleString()}</p>
              )}
            </div>
          </div>
          <button onClick={onClose} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="space-y-4 p-6">
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-600">اختر الشهر</label>
            <div className="grid grid-cols-3 gap-2 max-h-44 overflow-y-auto rounded-xl bg-slate-50 p-2">
              {months.map(({ year, month }) => {
                const key = `${year}-${month}`;
                const isPaid = isMonthFullyPaid(year, month);
                const isSelected = selected?.year === year && selected?.month === month;
                return (
                  <button
                    key={key}
                    onClick={() => !isPaid && setSelected({ year, month })}
                    disabled={isPaid}
                    className={`rounded-lg p-2.5 text-xs font-medium transition-all ${
                      isPaid ? 'cursor-not-allowed bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
                      isSelected ? 'bg-primary text-primary-foreground border border-primary' :
                      'border border-slate-200 bg-slate-50 text-slate-600 hover:border-primary/50 hover:bg-primary/10'
                    }`}
                  >
                    {isPaid && <CheckCircle className="mx-auto mb-1 w-4 h-4" />}
                    <div>{MONTH_NAMES_AR[month]}</div>
                    <div className="text-slate-500">{year}</div>
                  </button>
                );
              })}
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-600">ملاحظات (اختياري)</label>
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              rows={2}
              className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              placeholder="أضف ملاحظة..."
            />
          </div>
        </div>
        <div className="flex gap-3 border-t border-slate-200 p-6">
          <Button
            onClick={() => payMutation.mutate()}
            disabled={!selected || payMutation.isPending}
            className="flex-1 gap-2 bg-emerald-600 hover:bg-emerald-500 text-white"
          >
            {payMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <CreditCard className="w-4 h-4" />}
            {payMutation.isPending ? 'جاري الدفع...' : 'تأكيد الدفع'}
          </Button>
          <Button variant="outline" onClick={onClose} className="flex-1 border-slate-200 text-slate-900 hover:bg-slate-100">
            إلغاء
          </Button>
        </div>
      </div>
    </div>
  );
}

type BatchReceiptItem = { type: 'employee'; payment: any; name: string; buildingNameAr: string } | { type: 'collector'; payment: any; name: string; buildingNameAr: string };

function BatchReceiptsModal({ receipts, onClose }: { receipts: BatchReceiptItem[]; onClose: () => void }) {
  const [idx, setIdx] = useState(0);
  const r = receipts[idx];
  if (!r || receipts.length === 0) return null;
  return (
    <div className="fixed inset-0 z-[60] flex flex-col" dir="rtl">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div className="relative flex-1 flex flex-col items-center justify-center p-4">
        <div className="flex items-center gap-4 mb-4 z-[70] relative">
          <Button variant="outline" size="sm" onClick={() => setIdx(Math.max(0, idx - 1))} disabled={idx === 0} className="bg-white/90">
            <ChevronRight className="w-4 h-4" />
          </Button>
          <span className="text-slate-900 font-medium">إيصال {idx + 1} من {receipts.length}</span>
          <Button variant="outline" size="sm" onClick={() => setIdx(Math.min(receipts.length - 1, idx + 1))} disabled={idx >= receipts.length - 1} className="bg-white/90">
            <ChevronLeft className="w-4 h-4" />
          </Button>
        </div>
        <div className="relative z-[65] w-full max-w-2xl">
          {r.type === 'employee' ? (
            <EmployeeSalaryReceiptPrint payment={r.payment} employeeName={r.name} buildingNameAr={r.buildingNameAr} onClose={onClose} />
          ) : (
            <CollectorSalaryReceiptPrint payment={r.payment} collectorName={r.name} buildingNameAr={r.buildingNameAr} onClose={onClose} />
          )}
        </div>
      </div>
    </div>
  );
}

function PayBatchEmployeeModal({
  rows,
  onClose,
  onPaid,
}: {
  rows: EmployeeGroupedRow[];
  onClose: () => void;
  onPaid: (receipts: BatchReceiptItem[]) => void;
}) {
  const months = getLast12Months();
  const now = new Date();
  const [selected, setSelected] = useState<{ year: number; month: number }>({ year: now.getFullYear(), month: now.getMonth() + 1 });
  const [notes, setNotes] = useState('');
  const [included, setIncluded] = useState<Record<string, boolean>>({});
  const payRows = rows.filter(r => r.totalSalary > 0 && r.buildings.some(b => b.is_active && b.building_id));

  const toggleInclude = (id: string) => setIncluded(prev => ({ ...prev, [id]: prev[id] === false }));
  const isIncluded = (id: string) => included[id] !== false;

  const includedRows = payRows.filter(r => isIncluded(r.emp.id));
  const totalAmount = useMemo(() => {
    if (!selected) return 0;
    return includedRows.reduce((sum, row) => {
      const unpaidForMonth = row.buildings.filter(b => {
        if (!b.is_active || !b.building_id || b.monthly_salary <= 0) return false;
        const hasPayment = (b.salary_payments || []).some((p: any) => p.payment_month === selected.month && p.payment_year === selected.year);
        return !hasPayment;
      });
      return sum + unpaidForMonth.reduce((s, b) => s + b.monthly_salary, 0);
    }, 0);
  }, [includedRows, selected]);

  const getPaymentStatusForRow = (row: EmployeeGroupedRow) => {
    if (!selected) return 'n/a';
    const withSalary = row.buildings.filter(b => b.monthly_salary > 0 && b.is_active);
    if (withSalary.length === 0) return 'n/a';
    let paid = 0;
    for (const b of withSalary) {
      const hasPayment = (b.salary_payments || []).some((p: any) => p.payment_month === selected.month && p.payment_year === selected.year);
      if (hasPayment) paid++;
    }
    if (paid === withSalary.length) return 'paid';
    if (paid === 0) return 'unpaid';
    return 'partial';
  };

  const payMutation = useMutation({
    mutationFn: () =>
      employeeApi.payBatchAll({
        year: selected!.year,
        month: selected!.month,
        notes: notes || undefined,
        exclude_employee_ids: payRows.filter(r => !isIncluded(r.emp.id)).map(r => r.emp.id),
      }),
    onSuccess: (data) => {
      const receipts: BatchReceiptItem[] = (data.payments || []).map((p: any) => ({
        type: 'employee' as const,
        payment: p,
        name: p.employee_name || '',
        buildingNameAr: p.building_name_ar || '',
      }));
      toast.success(`تم دفع ${data.paid} راتب`);
      onPaid(receipts);
      onClose();
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.error || 'فشل في دفع الرواتب');
    },
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" dir="rtl">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 shrink-0">
          <h3 className="text-lg font-bold text-slate-900">دفع رواتب الكل - موظفون</h3>
          <button onClick={onClose} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-600">اختر الشهر</label>
            <div className="grid grid-cols-3 gap-2 max-h-32 overflow-y-auto rounded-xl bg-slate-50 p-2">
              {months.map(({ year, month }) => {
                const key = `${year}-${month}`;
                const isSelected = selected?.year === year && selected?.month === month;
                return (
                  <button
                    key={key}
                    onClick={() => setSelected({ year, month })}
                    className={`rounded-lg p-2.5 text-xs font-medium transition-all ${
                      isSelected ? 'bg-primary text-primary-foreground border border-primary' :
                      'border border-slate-200 bg-slate-50 text-slate-600 hover:border-primary/50 hover:bg-primary/10'
                    }`}
                  >
                    <div>{MONTH_NAMES_AR[month]}</div>
                    <div className="text-slate-500">{year}</div>
                  </button>
                );
              })}
            </div>
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-600">اختر الموظفين (إلغاء التحديد لاستبعاد)</label>
            <div className="max-h-48 overflow-y-auto rounded-xl bg-slate-50 border border-slate-200 divide-y divide-slate-200">
              {payRows.map(row => {
                const status = getPaymentStatusForRow(row);
                const isFullyPaid = status === 'paid';
                return (
                  <div key={row.emp.id} className="flex items-center gap-3 px-4 py-3">
                    <input
                      type="checkbox"
                      checked={isIncluded(row.emp.id)}
                      onChange={() => toggleInclude(row.emp.id)}
                      disabled={isFullyPaid}
                      className="w-4 h-4 rounded border-white/30"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-slate-900">{row.emp.name}</p>
                      <div className="flex flex-wrap gap-2 text-xs text-slate-500 mt-0.5">
                        {row.buildings.filter(b => b.is_active && b.building_id).map(b => (
                          <span key={b.id || b.building_id}>{b.building_name}: {b.monthly_salary.toLocaleString()}</span>
                        ))}
                      </div>
                    </div>
                    <span className="font-semibold text-emerald-400">{row.totalSalary.toLocaleString()}</span>
                    {status === 'paid' && <span className="text-xs text-emerald-400">مدفوع</span>}
                    {status === 'partial' && <span className="text-xs text-amber-400">جزئي</span>}
                    {status === 'unpaid' && <span className="text-xs text-red-400">غير مدفوع</span>}
                  </div>
                );
              })}
            </div>
          </div>
          <div className="rounded-xl bg-emerald-500/20 border border-emerald-500/30 px-4 py-3">
            <p className="text-sm font-semibold text-emerald-400">المبلغ الإجمالي للدفع: {totalAmount.toLocaleString()}</p>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-600">ملاحظات (اختياري)</label>
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              rows={2}
              className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              placeholder="أضف ملاحظة..."
            />
          </div>
        </div>
        <div className="flex gap-3 border-t border-slate-200 p-6 shrink-0">
          <Button
            onClick={() => payMutation.mutate()}
            disabled={!selected || totalAmount <= 0 || payMutation.isPending}
            className="flex-1 gap-2 bg-emerald-600 hover:bg-emerald-500 text-white"
          >
            {payMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <CreditCard className="w-4 h-4" />}
            {payMutation.isPending ? 'جاري الدفع...' : 'تأكيد الدفع'}
          </Button>
          <Button variant="outline" onClick={onClose} className="flex-1 border-slate-200 text-slate-900 hover:bg-slate-100">
            إلغاء
          </Button>
        </div>
      </div>
    </div>
  );
}

function PayBatchCollectorModal({
  rows,
  onClose,
  onPaid,
}: {
  rows: CollectorGroupedRow[];
  onClose: () => void;
  onPaid: (receipts: BatchReceiptItem[]) => void;
}) {
  const months = getLast12Months();
  const now = new Date();
  const [selected, setSelected] = useState<{ year: number; month: number }>({ year: now.getFullYear(), month: now.getMonth() + 1 });
  const [notes, setNotes] = useState('');
  const [included, setIncluded] = useState<Record<string, boolean>>({});
  const payRows = rows.filter(r => r.totalSalary > 0);

  const toggleInclude = (id: string) => setIncluded(prev => ({ ...prev, [id]: prev[id] === false }));
  const isIncluded = (id: string) => included[id] !== false;

  const includedRows = payRows.filter(r => isIncluded(r.collectorId));
  const totalAmount = useMemo(() => {
    if (!selected) return 0;
    return includedRows.reduce((sum, row) => {
      const unpaidForMonth = row.buildings.filter(b => {
        const hasPayment = (b.salary_payments || []).some((p: any) => p.payment_month === selected.month && p.payment_year === selected.year);
        return !hasPayment;
      });
      return sum + unpaidForMonth.reduce((s, b) => s + b.monthly_salary, 0);
    }, 0);
  }, [includedRows, selected]);

  const getPaymentStatusForRow = (row: CollectorGroupedRow) => {
    if (!selected) return 'n/a';
    const withSalary = row.buildings.filter(b => b.monthly_salary > 0);
    if (withSalary.length === 0) return 'n/a';
    let paid = 0;
    for (const b of withSalary) {
      const hasPayment = (b.salary_payments || []).some((p: any) => p.payment_month === selected.month && p.payment_year === selected.year);
      if (hasPayment) paid++;
    }
    if (paid === withSalary.length) return 'paid';
    if (paid === 0) return 'unpaid';
    return 'partial';
  };

  const payMutation = useMutation({
    mutationFn: () =>
      collectorSalaryApi.payBatchAll({
        year: selected!.year,
        month: selected!.month,
        notes: notes || undefined,
        exclude_collector_ids: payRows.filter(r => !isIncluded(r.collectorId)).map(r => r.collectorId),
      }),
    onSuccess: (data) => {
      const receipts: BatchReceiptItem[] = (data.payments || []).map((p: any) => ({
        type: 'collector' as const,
        payment: p,
        name: p.collector_name || '',
        buildingNameAr: p.building_name_ar || '',
      }));
      toast.success(`تم دفع ${data.paid} راتب`);
      onPaid(receipts);
      onClose();
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.error || 'فشل في دفع الرواتب');
    },
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" dir="rtl">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 shrink-0">
          <h3 className="text-lg font-bold text-slate-900">دفع رواتب الكل - محصلون</h3>
          <button onClick={onClose} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-600">اختر الشهر</label>
            <div className="grid grid-cols-3 gap-2 max-h-32 overflow-y-auto rounded-xl bg-slate-50 p-2">
              {months.map(({ year, month }) => {
                const key = `${year}-${month}`;
                const isSelected = selected?.year === year && selected?.month === month;
                return (
                  <button
                    key={key}
                    onClick={() => setSelected({ year, month })}
                    className={`rounded-lg p-2.5 text-xs font-medium transition-all ${
                      isSelected ? 'bg-primary text-primary-foreground border border-primary' :
                      'border border-slate-200 bg-slate-50 text-slate-600 hover:border-primary/50 hover:bg-primary/10'
                    }`}
                  >
                    <div>{MONTH_NAMES_AR[month]}</div>
                    <div className="text-slate-500">{year}</div>
                  </button>
                );
              })}
            </div>
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-600">اختر المحصلين (إلغاء التحديد لاستبعاد)</label>
            <div className="max-h-48 overflow-y-auto rounded-xl bg-slate-50 border border-slate-200 divide-y divide-slate-200">
              {payRows.map(row => {
                const status = getPaymentStatusForRow(row);
                const isFullyPaid = status === 'paid';
                return (
                  <div key={row.collectorId} className="flex items-center gap-3 px-4 py-3">
                    <input
                      type="checkbox"
                      checked={isIncluded(row.collectorId)}
                      onChange={() => toggleInclude(row.collectorId)}
                      disabled={isFullyPaid}
                      className="w-4 h-4 rounded border-white/30"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-slate-900">{row.collectorName}</p>
                      <div className="flex flex-wrap gap-2 text-xs text-slate-500 mt-0.5">
                        {row.buildings.map(b => (
                          <span key={b.building_id}>{b.building_name_ar}: {b.monthly_salary.toLocaleString()}</span>
                        ))}
                      </div>
                    </div>
                    <span className="font-semibold text-emerald-400">{row.totalSalary.toLocaleString()}</span>
                    {status === 'paid' && <span className="text-xs text-emerald-400">مدفوع</span>}
                    {status === 'partial' && <span className="text-xs text-amber-400">جزئي</span>}
                    {status === 'unpaid' && <span className="text-xs text-red-400">غير مدفوع</span>}
                  </div>
                );
              })}
            </div>
          </div>
          <div className="rounded-xl bg-emerald-500/20 border border-emerald-500/30 px-4 py-3">
            <p className="text-sm font-semibold text-emerald-400">المبلغ الإجمالي للدفع: {totalAmount.toLocaleString()}</p>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-600">ملاحظات (اختياري)</label>
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              rows={2}
              className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              placeholder="أضف ملاحظة..."
            />
          </div>
        </div>
        <div className="flex gap-3 border-t border-slate-200 p-6 shrink-0">
          <Button
            onClick={() => payMutation.mutate()}
            disabled={!selected || totalAmount <= 0 || payMutation.isPending}
            className="flex-1 gap-2 bg-violet-600 hover:bg-violet-500 text-white"
          >
            {payMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <CreditCard className="w-4 h-4" />}
            {payMutation.isPending ? 'جاري الدفع...' : 'تأكيد الدفع'}
          </Button>
          <Button variant="outline" onClick={onClose} className="flex-1 border-slate-200 text-slate-900 hover:bg-slate-100">
            إلغاء
          </Button>
        </div>
      </div>
    </div>
  );
}

type EmployeeGroupedRow = {
  emp: EmployeeWithAssignments;
  buildings: Array<{
    id: string;
    building_id: string;
    building_name: string;
    monthly_salary: number;
    is_active: boolean;
    salary_payments?: any[];
  }>;
  totalSalary: number;
  lastPayment: { year: number; month: number } | null;
};

type CollectorGroupedRow = {
  collectorId: string;
  collectorName: string;
  buildings: Array<{
    building_id: string;
    building_name_ar: string;
    monthly_salary: number;
    salary_payments?: any[];
  }>;
  totalSalary: number;
  lastPayment: { year: number; month: number } | null;
};

export default function EmployeesPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const now = new Date();
  const [tab, setTab] = useState<'employees' | 'collectors'>('employees');
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [payModal, setPayModal] = useState<PayModalState | null>(null);
  const [batchEmployeeModal, setBatchEmployeeModal] = useState(false);
  const [batchCollectorModal, setBatchCollectorModal] = useState(false);
  const [batchReceipts, setBatchReceipts] = useState<BatchReceiptItem[]>([]);
  const [filterMonth, setFilterMonth] = useState<number | null>(now.getMonth() + 1);
  const [filterYear, setFilterYear] = useState<number>(now.getFullYear());

  const { data: employees = [], isLoading: loadingEmp } = useQuery<EmployeeWithAssignments[]>({
    queryKey: ['employees'],
    queryFn: () => employeeApi.list({ archived: false }),
  });

  const { data: collectorsWithSalary = [], isLoading: loadingCol } = useQuery<CollectorWithSalary[]>({
    queryKey: ['collectors-with-salary'],
    queryFn: () => collectorSalaryApi.getCollectorsWithSalary(),
  });

  const filteredEmployees = useMemo(() => employees.filter(emp => {
    const matchSearch = !searchTerm || emp.name.toLowerCase().includes(searchTerm.toLowerCase())
      || emp.national_id?.includes(searchTerm) || emp.name_ar?.includes(searchTerm);
    return matchSearch && (roleFilter === 'all' || emp.role === roleFilter);
  }), [employees, searchTerm, roleFilter]);

  const filteredCollectors = useMemo(() => collectorsWithSalary.filter(c =>
    !searchTerm || c.collector_name?.toLowerCase().includes(searchTerm.toLowerCase())
      || c.building_name_ar?.includes(searchTerm)
  ), [collectorsWithSalary, searchTerm]);

  const collectorGroupedRows = useMemo((): CollectorGroupedRow[] => {
    const byId = new Map<string, CollectorGroupedRow>();
    for (const c of filteredCollectors) {
      const existing = byId.get(c.id);
      const payments = (c.salary_payments || []).filter(Boolean).sort((a: any, b: any) =>
        (b.payment_year - a.payment_year) || (b.payment_month - a.payment_month));
      const lastPayment = payments[0] ? { year: (payments[0] as any).payment_year, month: (payments[0] as any).payment_month } : null;
      const building = {
        building_id: c.building_id,
        building_name_ar: c.building_name_ar || '—',
        monthly_salary: Number(c.monthly_salary),
        salary_payments: c.salary_payments,
      };
      if (existing) {
        existing.buildings.push(building);
        existing.totalSalary += building.monthly_salary;
        if (lastPayment && (!existing.lastPayment || lastPayment.year > existing.lastPayment.year || (lastPayment.year === existing.lastPayment.year && lastPayment.month > existing.lastPayment.month))) {
          existing.lastPayment = lastPayment;
        }
      } else {
        byId.set(c.id, {
          collectorId: c.id,
          collectorName: c.collector_name || '—',
          buildings: [building],
          totalSalary: building.monthly_salary,
          lastPayment,
        });
      }
    }
    return Array.from(byId.values());
  }, [filteredCollectors]);

  const employeeGroupedRows = useMemo((): EmployeeGroupedRow[] => {
    const rows: EmployeeGroupedRow[] = [];
    for (const emp of filteredEmployees) {
      const activeAssignments = emp.assignments?.filter(a => a.is_active) || [];
      if (activeAssignments.length > 0) {
        const buildings = activeAssignments.map(a => ({
          id: a.id,
          building_id: a.building_id,
          building_name: ((a.building as any)?.name_ar || (a.building as any)?.name || '').trim() || '—',
          monthly_salary: Number(a.monthly_salary),
          is_active: a.is_active,
          salary_payments: a.salary_payments,
        }));
        const totalSalary = buildings.reduce((s, b) => s + b.monthly_salary, 0);
        let lastPayment: { year: number; month: number } | null = null;
        for (const b of buildings) {
          const payments = (b.salary_payments || []).sort((a: any, b: any) =>
            (b.payment_year - a.payment_year) || (b.payment_month - a.payment_month));
          const lp = payments[0];
          if (lp && (!lastPayment || (lp as any).payment_year > lastPayment.year || ((lp as any).payment_year === lastPayment.year && (lp as any).payment_month > lastPayment.month))) {
            lastPayment = { year: (lp as any).payment_year, month: (lp as any).payment_month };
          }
        }
        rows.push({ emp, buildings, totalSalary, lastPayment });
      } else if (!emp.deleted_at) {
        rows.push({
          emp,
          buildings: [{ id: '', building_id: '', building_name: '—', monthly_salary: 0, is_active: false }],
          totalSalary: 0,
          lastPayment: null,
        });
      }
    }
    return rows;
  }, [filteredEmployees]);

  const totalEmpSalaries = employeeGroupedRows.reduce((s, r) => s + r.totalSalary, 0);
  const totalColSalaries = collectorGroupedRows.reduce((s, r) => s + r.totalSalary, 0);

  type PaymentStatus = 'paid' | 'unpaid' | 'partial' | 'n/a';
  const getPaymentStatusForMonth = (
    buildings: Array<{ monthly_salary: number; salary_payments?: any[] }>,
    month: number,
    year: number
  ): PaymentStatus => {
    const withSalary = buildings.filter(b => b.monthly_salary > 0);
    if (withSalary.length === 0) return 'n/a';
    let paid = 0;
    for (const b of withSalary) {
      const hasPayment = (b.salary_payments || []).some((p: any) => p.payment_month === month && p.payment_year === year);
      if (hasPayment) paid++;
    }
    if (paid === withSalary.length) return 'paid';
    if (paid === 0) return 'unpaid';
    return 'partial';
  };

  const displayedEmployeeRows = employeeGroupedRows;
  const displayedCollectorRows = collectorGroupedRows;

  return (
    <ProtectedRoute allowedRoles={['admin']}>
      <AdminLayout>
        <div className="min-h-screen" dir="rtl">
          {/* Hero Header */}
          <div className="relative overflow-hidden border-b border-slate-200 bg-white px-6 py-8">
            <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/20 shadow-lg">
                  <DollarSign className="h-7 w-7 text-primary" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">الرواتب والموظفون</h1>
                  <p className="mt-1 text-sm text-slate-500">إدارة موظفي ومحصلي المباني ودفع الرواتب الشهرية</p>
                </div>
              </div>
            </div>
          </div>

          <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
            {/* Stats + Month-Year Filter */}
            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 flex-1">
              <Card className="bg-white border-slate-200 p-4 transition-all hover:border-primary/30">
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-500/20">
                    <Briefcase className="h-6 w-6 text-blue-400" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-slate-900">{employeeGroupedRows.length}</p>
                    <p className="text-xs text-slate-500">موظف</p>
                  </div>
                </div>
              </Card>
              <Card className="bg-white border-slate-200 p-4 transition-all hover:border-primary/30">
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-violet-500/20">
                    <UserCheck className="h-6 w-6 text-violet-400" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-slate-900">{collectorGroupedRows.length}</p>
                    <p className="text-xs text-slate-500">محصل </p>
                  </div>
                </div>
              </Card>
              <Card className="bg-white col-span-2 border-slate-200 p-4 transition-all hover:border-emerald-500/30 lg:col-span-1">
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-500/20">
                    <DollarSign className="h-6 w-6 text-emerald-400" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-emerald-400">{(totalEmpSalaries + totalColSalaries).toLocaleString()}</p>
                    <p className="text-xs text-slate-500">إجمالي رواتب / شهر</p>
                  </div>
                </div>
              </Card>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                {tab === 'employees' && employeeGroupedRows.length > 0 && (
                  <Button
                    onClick={() => setBatchEmployeeModal(true)}
                    className="gap-2 bg-emerald-600 hover:bg-emerald-500 text-white"
                  >
                    <CreditCard className="w-4 h-4" />
                    دفع الكل
                  </Button>
                )}
                {tab === 'collectors' && collectorGroupedRows.length > 0 && (
                  <Button
                    onClick={() => setBatchCollectorModal(true)}
                    className="gap-2 bg-violet-600 hover:bg-violet-500 text-white"
                  >
                    <CreditCard className="w-4 h-4" />
                    دفع الكل
                  </Button>
                )}
                <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                  <Calendar className="w-4 h-4 text-slate-500 shrink-0" />
                <div className="flex items-center gap-1.5">
                  <select
                    value={filterMonth ?? ''}
                    onChange={e => setFilterMonth(e.target.value ? Number(e.target.value) : null)}
                    className="text-sm bg-transparent text-slate-900 border-none focus:outline-none focus:ring-0 cursor-pointer font-medium pr-1 min-w-[90px]"
                    style={{ direction: 'rtl' }}
                  >
                    <option value="" className="bg-white text-slate-900">الكل</option>
                    {MONTH_NAMES_AR.slice(1).map((name, i) => (
                      <option key={i + 1} value={i + 1} className="bg-white text-slate-900">{name}</option>
                    ))}
                  </select>
                  <span className="text-slate-400 text-sm">/</span>
                  <select
                    value={filterYear}
                    onChange={e => setFilterYear(Number(e.target.value))}
                    className="text-sm bg-transparent text-slate-900 border-none focus:outline-none focus:ring-0 cursor-pointer font-medium pr-1 min-w-[70px]"
                    style={{ direction: 'rtl' }}
                  >
                    {Array.from({ length: 12 }, (_, i) => now.getFullYear() - 5 + i).map(y => (
                      <option key={y} value={y} className="bg-white text-slate-900">{y}</option>
                    ))}
                  </select>
                </div>
                </div>
              </div>
            </div>

            {/* Tabs - Pill style */}
            <div className="mb-6 flex gap-2 rounded-xl bg-slate-50 p-1.5">
              <button
                onClick={() => setTab('employees')}
                className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-all ${
                  tab === 'employees'
                    ? 'bg-primary text-primary-foreground shadow-lg'
                    : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Briefcase className="h-4 w-4" />
                سجل الموظفين
                {employeeGroupedRows.length > 0 && (
                  <span className="rounded-full bg-slate-200 px-2 py-0.5 text-xs">{employeeGroupedRows.length}</span>
                )}
              </button>
              <button
                onClick={() => setTab('collectors')}
                className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-all ${
                  tab === 'collectors'
                    ? 'bg-primary text-primary-foreground shadow-lg'
                    : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <UserCheck className="h-4 w-4" />
                   سجل المحصلين
                {collectorGroupedRows.length > 0 && (
                  <span className="rounded-full bg-slate-200 px-2 py-0.5 text-xs">{collectorGroupedRows.length}</span>
                )}
              </button>
            </div>

            {/* Search & Filter */}
            <div className="mb-6 flex flex-col gap-4 sm:flex-row">
              <div className="relative flex-1">
                <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  placeholder={tab === 'employees' ? 'البحث بالاسم أو رقم الهوية...' : 'البحث بالاسم أو المبنى...'}
                  className="border-slate-200 bg-slate-50 pr-10 text-slate-900 placeholder:text-slate-400 focus:border-primary"
                />
              </div>
              {tab === 'employees' && (
                <Select value={roleFilter} onValueChange={setRoleFilter}>
                  <SelectTrigger className="w-full border-slate-200 bg-slate-50 text-slate-900 sm:w-[180px]">
                    <SelectValue placeholder="جميع الوظائف" />
                  </SelectTrigger>
                  <SelectContent className="border-slate-200 bg-white">
                    <SelectItem value="all" className="text-slate-900 focus:bg-slate-100">جميع الوظائف</SelectItem>
                    {Object.entries(ROLE_LABELS).map(([v, l]) => (
                      <SelectItem key={v} value={v} className="text-slate-900 focus:bg-slate-100">{l}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>

            {/* Content */}
            {tab === 'employees' && (
              loadingEmp ? (
                <Card className="bg-white flex flex-col items-center justify-center gap-4 border-slate-200 py-20">
                  <Loader2 className="h-10 w-10 animate-spin text-primary" />
                  <p className="text-slate-500">جاري التحميل...</p>
                </Card>
              ) : displayedEmployeeRows.length === 0 ? (
                <Card className="bg-white flex flex-col items-center justify-center gap-4 border-slate-200 py-20">
                  <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-slate-50">
                    <Users className="h-10 w-10 text-slate-300" />
                  </div>
                  <p className="text-lg font-medium text-slate-900">لا يوجد موظفون</p>
                  <p className="text-sm text-slate-500">أضف موظفين عند إنشاء مبنى جديد</p>
                </Card>
              ) : (
                <Card className="overflow-hidden border-slate-200 bg-slate-50">
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse">
                      <thead>
                        <tr className="border-b-2 border-primary/50 bg-slate-50">
                          <th className="px-4 py-4 text-right text-xs font-semibold uppercase tracking-wider text-slate-600">الموظف</th>
                          <th className="px-4 py-4 text-right text-xs font-semibold uppercase tracking-wider text-slate-600">المباني</th>
                          <th className="px-4 py-4 text-right text-xs font-semibold uppercase tracking-wider text-slate-600">الوظيفة</th>
                          <th className="px-4 py-4 text-right text-xs font-semibold uppercase tracking-wider text-slate-600">الراتب الإجمالي</th>
                          {filterMonth ? (
                            <th className="px-4 py-4 text-right text-xs font-semibold uppercase tracking-wider text-slate-600">
                              {MONTH_NAMES_AR[filterMonth]} {filterYear}
                            </th>
                          ) : (
                            <th className="px-4 py-4 text-right text-xs font-semibold uppercase tracking-wider text-slate-600">آخر دفعة</th>
                          )}
                          <th className="px-4 py-4 text-center text-xs font-semibold uppercase tracking-wider text-slate-600">إجراءات</th>
                        </tr>
                      </thead>
                      <tbody>
                        {displayedEmployeeRows.map(row => {
                          const payBuildings = row.buildings
                            .filter(b => b.is_active && b.building_id)
                            .map(b => {
                              const payments = (b.salary_payments || []).sort((a: any, b: any) =>
                                (b.payment_year - a.payment_year) || (b.payment_month - a.payment_month));
                              return {
                                buildingId: b.building_id,
                                buildingName: b.building_name,
                                monthlySalary: b.monthly_salary,
                                paidKeys: new Set(payments.map((p: any) => `${p.payment_year}-${p.payment_month}`)),
                              };
                            });
                          const canPay = payBuildings.length > 0 && !row.emp.deleted_at;
                          return (
                            <tr key={row.emp.id} className="border-b border-slate-100 transition-colors hover:bg-slate-50">
                              <td className="px-4 py-3">
                                <div className="flex items-center gap-3">
                                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/20">
                                    <Briefcase className="h-5 w-5 text-primary" />
                                  </div>
                                  <div>
                                    <p className="font-medium text-slate-900">{row.emp.name}</p>
                                    {row.emp.national_id && <p className="text-xs text-slate-500">هوية: {row.emp.national_id}</p>}
                                  </div>
                                </div>
                              </td>
                              <td className="px-4 py-3">
                                <div className="space-y-1">
                                  {row.buildings.map(b => (
                                    <div key={b.id || b.building_id} className="flex items-center gap-2 text-slate-600">
                                      <Building2 className="h-4 w-4 shrink-0 text-slate-400" />
                                      <span>{b.building_name}</span>
                                      {b.monthly_salary > 0 && (
                                        <span className="text-emerald-400/80 text-xs">({b.monthly_salary.toLocaleString()})</span>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              </td>
                              <td className="px-4 py-3">
                                <span className="inline-flex rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                                  {row.emp.role_ar || ROLE_LABELS[row.emp.role] || row.emp.role}
                                </span>
                              </td>
                              <td className="px-4 py-3">
                                {row.totalSalary > 0 ? (
                                  <span className="font-semibold text-emerald-400">{row.totalSalary.toLocaleString()} <span className="text-xs text-slate-400">/ شهر</span></span>
                                ) : (
                                  <span className="text-slate-400">—</span>
                                )}
                              </td>
                              <td className="px-4 py-3">
                                {filterMonth ? (() => {
                                  const status = getPaymentStatusForMonth(row.buildings, filterMonth, filterYear);
                                  if (status === 'n/a') return <span className="text-sm text-slate-400">—</span>;
                                  if (status === 'paid') return (
                                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-xs font-medium text-emerald-400 border border-emerald-500/30">
                                      <CheckCircle className="w-3.5 h-3.5" /> مدفوع
                                    </span>
                                  );
                                  if (status === 'partial') return (
                                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2.5 py-0.5 text-xs font-medium text-amber-400 border border-amber-500/30">
                                      جزئي
                                    </span>
                                  );
                                  return (
                                    <span className="inline-flex items-center gap-1 rounded-full bg-red-500/20 px-2.5 py-0.5 text-xs font-medium text-red-400 border border-red-500/30">
                                      غير مدفوع
                                    </span>
                                  );
                                })() : (
                                  row.lastPayment ? (
                                    <span className="text-sm text-slate-900/70">
                                      {MONTH_NAMES_AR[row.lastPayment.month]} {row.lastPayment.year}
                                    </span>
                                  ) : (
                                    <span className="text-sm text-slate-400">—</span>
                                  )
                                )}
                              </td>
                              <td className="px-4 py-3">
                                <div className="flex items-center justify-center gap-2" onClick={e => e.stopPropagation()}>
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    className="h-8 gap-1.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                                    onClick={() => router.push(`/employees/${row.emp.id}`)}
                                    title="عرض التفاصيل"
                                  >
                                    <Eye className="h-4 w-4" />
                                    <span className="hidden sm:inline">التفاصيل</span>
                                  </Button>
                                  {canPay && (
                                    <Button
                                      size="sm"
                                      className="h-8 gap-1.5 bg-gradient-to-l from-emerald-400 via-emerald-300 to-yellow-200 text-stone-900 hover:bg-gradient-to-l hover:from-yellow-200 hover:via-emerald-300 hover:to-emerald-400 border border-stone-200 cursor-pointer transition-none"
                                      onClick={() => setPayModal({
                                        type: 'employee', id: row.emp.id, buildings: payBuildings,
                                      })}
                                    >
                                      <CreditCard className="h-4 w-4" />
                                      <span className="hidden sm:inline">دفع</span>
                                    </Button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </Card>
              )
            )}

            {tab === 'collectors' && (
              loadingCol ? (
                <Card className="bg-white flex flex-col items-center justify-center gap-4 border-slate-200 py-20">
                  <Loader2 className="h-10 w-10 animate-spin text-primary" />
                  <p className="text-slate-500">جاري التحميل...</p>
                </Card>
              ) : displayedCollectorRows.length === 0 ? (
                <Card className="bg-white flex flex-col items-center justify-center gap-4 border-slate-200 py-20">
                  <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-slate-50">
                    <UserCheck className="h-10 w-10 text-slate-300" />
                  </div>
                  <p className="text-lg font-medium text-slate-900">لا يوجد محصلون براتب محدد</p>
                  <p className="text-sm text-slate-500">أضف راتباً للمحصل عند تعيينه في مبنى</p>
                </Card>
              ) : (
                <Card className="overflow-hidden border-slate-200 bg-slate-50">
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse">
                      <thead>
                        <tr className="border-b-2 border-primary/50 bg-slate-50">
                          <th className="px-4 py-4 text-right text-xs font-semibold uppercase tracking-wider text-slate-600">المحصل</th>
                          <th className="px-4 py-4 text-right text-xs font-semibold uppercase tracking-wider text-slate-600">المباني</th>
                          <th className="px-4 py-4 text-right text-xs font-semibold uppercase tracking-wider text-slate-600">الراتب الإجمالي</th>
                          {filterMonth ? (
                            <th className="px-4 py-4 text-right text-xs font-semibold uppercase tracking-wider text-slate-600">
                              {MONTH_NAMES_AR[filterMonth]} {filterYear}
                            </th>
                          ) : (
                            <th className="px-4 py-4 text-right text-xs font-semibold uppercase tracking-wider text-slate-600">آخر دفعة</th>
                          )}
                          <th className="px-4 py-4 text-center text-xs font-semibold uppercase tracking-wider text-slate-600">إجراءات</th>
                        </tr>
                      </thead>
                      <tbody>
                        {displayedCollectorRows.map(row => {
                          const payBuildings = row.buildings.map(b => {
                            const payments = (b.salary_payments || []).filter(Boolean).sort((a: any, b: any) =>
                              (b.payment_year - a.payment_year) || (b.payment_month - a.payment_month));
                            return {
                              buildingId: b.building_id,
                              buildingName: b.building_name_ar,
                              monthlySalary: b.monthly_salary,
                              paidKeys: new Set(payments.map((p: any) => `${(p as any).payment_year}-${(p as any).payment_month}`)),
                            };
                          });
                          return (
                            <tr key={row.collectorId} className="border-b border-slate-100 transition-colors hover:bg-slate-50">
                              <td className="px-4 py-3">
                                <div className="flex items-center gap-3">
                                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-500/20">
                                    <UserCheck className="h-5 w-5 text-violet-400" />
                                  </div>
                                  <p className="font-medium text-slate-900">{row.collectorName}</p>
                                </div>
                              </td>
                              <td className="px-4 py-3">
                                <div className="space-y-1">
                                  {row.buildings.map(b => (
                                    <div key={b.building_id} className="flex items-center gap-2 text-slate-600">
                                      <Building2 className="h-4 w-4 shrink-0 text-slate-400" />
                                      <span>{b.building_name_ar}</span>
                                      <span className="text-emerald-400/80 text-xs">({b.monthly_salary.toLocaleString()})</span>
                                    </div>
                                  ))}
                                </div>
                              </td>
                              <td className="px-4 py-3">
                                <span className="font-semibold text-emerald-400">{row.totalSalary.toLocaleString()} <span className="text-xs text-slate-400">/ شهر</span></span>
                              </td>
                              <td className="px-4 py-3">
                                {filterMonth ? (() => {
                                  const status = getPaymentStatusForMonth(row.buildings, filterMonth, filterYear);
                                  if (status === 'n/a') return <span className="text-sm text-slate-400">—</span>;
                                  if (status === 'paid') return (
                                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-xs font-medium text-emerald-400 border border-emerald-500/30">
                                      <CheckCircle className="w-3.5 h-3.5" /> مدفوع
                                    </span>
                                  );
                                  if (status === 'partial') return (
                                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2.5 py-0.5 text-xs font-medium text-amber-400 border border-amber-500/30">
                                      جزئي
                                    </span>
                                  );
                                  return (
                                    <span className="inline-flex items-center gap-1 rounded-full bg-red-500/20 px-2.5 py-0.5 text-xs font-medium text-red-400 border border-red-500/30">
                                      غير مدفوع
                                    </span>
                                  );
                                })() : (
                                  row.lastPayment ? (
                                    <span className="text-sm text-slate-900/70">
                                      {MONTH_NAMES_AR[row.lastPayment.month]} {row.lastPayment.year}
                                    </span>
                                  ) : (
                                    <span className="text-sm text-slate-400">—</span>
                                  )
                                )}
                              </td>
                              <td className="px-4 py-3">
                                <div className="flex items-center justify-center gap-2" onClick={e => e.stopPropagation()}>
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    className="h-8 gap-1.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
                                    onClick={() => router.push(`/employees/${row.collectorId}?type=collector`)}
                                    title="عرض التفاصيل"
                                  >
                                    <Eye className="h-4 w-4" />
                                    <span className="hidden sm:inline">التفاصيل</span>
                                  </Button>
                                  <Button
                                    size="sm"
                                    className="h-8 gap-1.5 bg-gradient-to-l from-violet-400 via-violet-300 to-pink-200 text-stone-900 hover:bg-gradient-to-l hover:from-pink-200 hover:via-violet-300 hover:to-violet-400 border border-stone-200 cursor-pointer transition-all"
                                    onClick={() => setPayModal({
                                      type: 'collector', id: row.collectorId, buildings: payBuildings,
                                    })}
                                  >
                                    <CreditCard className="h-4 w-4" />
                                    <span className="hidden sm:inline">دفع</span>
                                  </Button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </Card>
              )
            )}
          </div>
        </div>

        {payModal && (
          <PaySalaryModal
            modal={payModal}
            onClose={() => setPayModal(null)}
            onPaid={() => {
              queryClient.invalidateQueries({ queryKey: ['collectors-with-salary'] });
              queryClient.invalidateQueries({ queryKey: ['employees'] });
            }}
          />
        )}
        {batchEmployeeModal && (
          <PayBatchEmployeeModal
            rows={employeeGroupedRows}
            onClose={() => setBatchEmployeeModal(false)}
            onPaid={(receipts) => {
              setBatchReceipts(receipts);
              queryClient.invalidateQueries({ queryKey: ['employees'] });
            }}
          />
        )}
        {batchCollectorModal && (
          <PayBatchCollectorModal
            rows={collectorGroupedRows}
            onClose={() => setBatchCollectorModal(false)}
            onPaid={(receipts) => {
              setBatchReceipts(receipts);
              queryClient.invalidateQueries({ queryKey: ['collectors-with-salary'] });
            }}
          />
        )}
        {batchReceipts.length > 0 && (
          <BatchReceiptsModal receipts={batchReceipts} onClose={() => setBatchReceipts([])} />
        )}
      </AdminLayout>
    </ProtectedRoute>
  );
}
