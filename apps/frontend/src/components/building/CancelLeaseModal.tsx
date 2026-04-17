'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  X, AlertTriangle, DollarSign, Calendar, Clock, RotateCcw, Printer,
} from 'lucide-react';
import { Button } from '../ui/button';
import { Card, CardContent } from '../ui/card';
import { leaseApi } from '../../lib/api';
import CancelLeaseReceiptPrint from './CancelLeaseReceiptPrint';
import { toast } from 'sonner';

interface CancelLeaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  leaseId: string;
  unitNumber: string;
  renterName: string;
  onSuccess?: () => void;
}

export default function CancelLeaseModal({
  isOpen,
  onClose,
  leaseId,
  unitNumber,
  renterName,
  onSuccess,
}: CancelLeaseModalProps) {
  const queryClient = useQueryClient();
  const today = new Date().toISOString().split('T')[0];
  const [cancellationDate, setCancellationDate] = useState(today);
  const [refundRent, setRefundRent] = useState(false);
  const [refundRentOverride, setRefundRentOverride] = useState<string>('');
  const [refundServices, setRefundServices] = useState(false);
  const [refundServicesOverride, setRefundServicesOverride] = useState<string>('');
  const [refundInsurance, setRefundInsurance] = useState(false);
  const [refundInsuranceOverride, setRefundInsuranceOverride] = useState<string>('');
  const [reverseAdvances, setReverseAdvances] = useState(false);
  const [notes, setNotes] = useState('');
  const [showReceipt, setShowReceipt] = useState(false);
  const [receiptResult, setReceiptResult] = useState<any>(null);

  const { data: preview, isLoading: previewLoading } = useQuery({
    queryKey: ['cancel-preview', leaseId, cancellationDate],
    queryFn: () => leaseApi.getCancelPreview(leaseId, cancellationDate),
    enabled: isOpen && !!leaseId,
  });

  useEffect(() => {
    if (!isOpen) {
      setRefundRent(false);
      setRefundRentOverride('');
      setRefundServices(false);
      setRefundServicesOverride('');
      setRefundInsurance(false);
      setRefundInsuranceOverride('');
      setReverseAdvances(false);
      setNotes('');
      setShowReceipt(false);
      setReceiptResult(null);
      setCancellationDate(today);
    }
  }, [isOpen, today]);

  const cancelMutation = useMutation({
    mutationFn: (data: any) => leaseApi.cancel(leaseId, data),
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ['building'] });
      queryClient.invalidateQueries({ queryKey: ['units', 'occupied'] });
      queryClient.invalidateQueries({ queryKey: ['renters'] });
      queryClient.invalidateQueries({ queryKey: ['leases'] });
      if (result.total_refund_amount > 0) {
        setReceiptResult(result);
        setShowReceipt(true);
      } else {
        toast.success('تم فسخ العقد بنجاح');
        onSuccess?.();
        onClose();
      }
    },
    onError: (err: any) => {
      toast.error('فشل في فسخ العقد', { description: err?.message });
    },
  });

  const fmt = (n: number | string | undefined) => {
    if (n === undefined || n === null) return '0';
    const num = typeof n === 'string' ? parseFloat(n) : n;
    if (isNaN(num)) return '0';
    return num.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
  };

  const rentRefundAmount = useMemo(() => {
    if (!refundRent || !preview) return 0;
    if (refundRentOverride !== '') return parseFloat(refundRentOverride) || 0;
    return preview.auto_rent_refund;
  }, [refundRent, refundRentOverride, preview]);

  const servicesRefundAmount = useMemo(() => {
    if (!refundServices || !preview) return 0;
    if (refundServicesOverride !== '') return parseFloat(refundServicesOverride) || 0;
    return preview.period_services_fee;
  }, [refundServices, refundServicesOverride, preview]);

  const insuranceRefundAmount = useMemo(() => {
    if (!refundInsurance || !preview) return 0;
    if (refundInsuranceOverride !== '') return parseFloat(refundInsuranceOverride) || 0;
    return preview.insurance_amount;
  }, [refundInsurance, refundInsuranceOverride, preview]);

  const totalRefund = rentRefundAmount + servicesRefundAmount + insuranceRefundAmount;

  const handleConfirm = () => {
    cancelMutation.mutate({
      cancellation_date: cancellationDate,
      refund_rent: refundRent,
      refund_rent_amount: refundRent && refundRentOverride !== '' ? parseFloat(refundRentOverride) : null,
      refund_services_fee: refundServices,
      refund_services_amount: refundServices && refundServicesOverride !== '' ? parseFloat(refundServicesOverride) : null,
      refund_insurance: refundInsurance,
      refund_insurance_amount: refundInsurance && refundInsuranceOverride !== '' ? parseFloat(refundInsuranceOverride) : null,
      reverse_advance_settlements: reverseAdvances,
      notes: notes || undefined,
    });
  };

  if (!isOpen) return null;

  if (showReceipt && receiptResult) {
    return (
      <CancelLeaseReceiptPrint
        result={receiptResult}
        unitNumber={unitNumber}
        renterName={renterName}
        buildingName={preview?.building?.name_ar || ''}
        onClose={() => {
          setShowReceipt(false);
          toast.success('تم فسخ العقد بنجاح');
          onSuccess?.();
          onClose();
        }}
      />
    );
  }

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50" dir="rtl">
      <Card className="max-w-lg w-full max-h-[90vh] overflow-y-auto bg-white shadow-2xl rounded-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-red-100 bg-red-50/60 rounded-t-2xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-red-600" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">فسخ العقد</h2>
              <p className="text-sm text-gray-500">
                {renterName} — وحدة {unitNumber}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-red-100 transition-colors">
            <X className="w-4 h-4 text-gray-500" />
          </button>
        </div>

        <CardContent className="p-5 space-y-5">
          {previewLoading ? (
            <div className="text-center py-8 text-gray-400">جاري تحميل البيانات...</div>
          ) : preview ? (
            <>
              {/* Cancellation Date */}
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-1.5 block">تاريخ الفسخ</label>
                <input
                  type="date"
                  value={cancellationDate}
                  onChange={e => setCancellationDate(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-red-200 focus:border-red-400"
                />
              </div>

              {/* Period Info */}
              <div className="bg-slate-50 rounded-xl p-4 space-y-2">
                <h3 className="text-sm font-bold text-gray-700 flex items-center gap-2">
                  <Clock className="w-4 h-4" /> معلومات الفترة
                </h3>
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="bg-white rounded-lg p-2 border">
                    <div className="text-lg font-bold text-gray-900">{preview.days_used}</div>
                    <div className="text-xs text-gray-500">يوم مستخدم</div>
                  </div>
                  <div className="bg-white rounded-lg p-2 border">
                    <div className="text-lg font-bold text-amber-600">{preview.days_remaining}</div>
                    <div className="text-xs text-gray-500">يوم متبقي</div>
                  </div>
                  <div className="bg-white rounded-lg p-2 border">
                    <div className="text-lg font-bold text-gray-600">{preview.total_period_days}</div>
                    <div className="text-xs text-gray-500">إجمالي الأيام</div>
                  </div>
                </div>
              </div>

              {/* Paid Amounts this period */}
              <div className="bg-blue-50/60 rounded-xl p-4 space-y-2">
                <h3 className="text-sm font-bold text-gray-700 flex items-center gap-2">
                  <DollarSign className="w-4 h-4" /> المبالغ المدفوعة لهذه الفترة
                </h3>
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">الإيجار</span>
                    <span className="font-semibold">{fmt(preview.period_rent_amount)} د.ع</span>
                  </div>
                  {preview.period_services_fee > 0 && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">رسوم الخدمات</span>
                      <span className="font-semibold">{fmt(preview.period_services_fee)} د.ع</span>
                    </div>
                  )}
                  {preview.insurance_amount > 0 && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">التأمين</span>
                      <span className="font-semibold">{fmt(preview.insurance_amount)} د.ع</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Refund Configuration */}
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-gray-700">تحديد المبالغ المستردة</h3>

                {/* Rent refund */}
                <RefundRow
                  label="إرجاع الإيجار"
                  checked={refundRent}
                  onChange={setRefundRent}
                  autoAmount={preview.auto_rent_refund}
                  overrideValue={refundRentOverride}
                  onOverrideChange={setRefundRentOverride}
                  hint={`محسوب: ${preview.days_remaining} يوم × ${fmt(Math.round(preview.period_rent_amount / (preview.total_period_days || 1)))} = ${fmt(preview.auto_rent_refund)} د.ع`}
                />

                {/* Services refund */}
                {preview.period_services_fee > 0 && (
                  <RefundRow
                    label="إرجاع رسوم الخدمات"
                    checked={refundServices}
                    onChange={setRefundServices}
                    autoAmount={preview.period_services_fee}
                    overrideValue={refundServicesOverride}
                    onOverrideChange={setRefundServicesOverride}
                    hint={`المبلغ الكامل: ${fmt(preview.period_services_fee)} د.ع`}
                  />
                )}

                {/* Insurance refund */}
                {preview.insurance_amount > 0 && preview.insurance_status !== 'returned_to_tenant' && (
                  <RefundRow
                    label="إرجاع التأمين"
                    checked={refundInsurance}
                    onChange={setRefundInsurance}
                    autoAmount={preview.insurance_amount}
                    overrideValue={refundInsuranceOverride}
                    onOverrideChange={setRefundInsuranceOverride}
                    hint={`مبلغ التأمين: ${fmt(preview.insurance_amount)} د.ع`}
                  />
                )}
              </div>

              {/* Advance Settlements */}
              {preview.advance_settlements?.length > 0 && (
                <div className="bg-amber-50/60 rounded-xl p-4 space-y-2">
                  <h3 className="text-sm font-bold text-gray-700 flex items-center gap-2">
                    <RotateCcw className="w-4 h-4" /> تسويات السلف المرتبطة
                  </h3>
                  {preview.advance_settlements.map((s: any, i: number) => (
                    <div key={i} className="text-sm flex justify-between">
                      <span className="text-gray-600">{s.owner_name}</span>
                      <span className="font-semibold">{fmt(s.settled_amount)} د.ع</span>
                    </div>
                  ))}
                  <label className="flex items-center gap-2 mt-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={reverseAdvances}
                      onChange={e => setReverseAdvances(e.target.checked)}
                      className="w-4 h-4 accent-amber-600 rounded"
                    />
                    <span className="text-sm text-amber-800 font-medium">إلغاء تسويات السلف وإرجاعها</span>
                  </label>
                </div>
              )}

              {/* Total */}
              <div className="bg-red-50 rounded-xl p-4 flex items-center justify-between">
                <span className="text-sm font-bold text-red-700">إجمالي المبلغ المسترد</span>
                <span className="text-xl font-bold text-red-700">{fmt(totalRefund)} د.ع</span>
              </div>

              {/* Notes */}
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-1.5 block">ملاحظات</label>
                <textarea
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  rows={2}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm resize-none focus:ring-2 focus:ring-red-200 focus:border-red-400"
                  placeholder="ملاحظات اختيارية..."
                />
              </div>

              {/* Warning */}
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-sm text-amber-800">
                سيتم تحديد العقد كـ "عقد مفسوخ" وتحرير الوحدة فوراً. سيتم الاحتفاظ ببيانات المستأجر لمدة 60 يوماً.
                {totalRefund > 0 && ' سيتم خصم المبلغ المسترد من حصة المالك/الملاك.'}
              </div>
            </>
          ) : (
            <div className="text-center py-8 text-red-500">فشل في تحميل البيانات</div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <Button
              onClick={handleConfirm}
              disabled={cancelMutation.isPending || previewLoading || !preview}
              className="flex-1 bg-red-600 hover:bg-red-700 text-white font-semibold"
            >
              {cancelMutation.isPending ? 'جاري الفسخ...' : totalRefund > 0 ? `فسخ العقد وإرجاع ${fmt(totalRefund)} د.ع` : 'فسخ العقد'}
            </Button>
            <Button variant="outline" onClick={onClose} className="flex-1">
              إلغاء
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// ─── Refund Row ──────────────────────────────────────────────────────────

function RefundRow({
  label, checked, onChange, autoAmount, overrideValue, onOverrideChange, hint,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  autoAmount: number;
  overrideValue: string;
  onOverrideChange: (v: string) => void;
  hint: string;
}) {
  const fmt = (n: number) => n.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 });

  return (
    <div className={`rounded-xl border p-3 transition-all ${checked ? 'border-green-300 bg-green-50/50' : 'border-gray-200 bg-white'}`}>
      <label className="flex items-center gap-2 cursor-pointer">
        <input
          type="checkbox"
          checked={checked}
          onChange={e => onChange(e.target.checked)}
          className="w-4 h-4 accent-green-600 rounded"
        />
        <span className="text-sm font-semibold text-gray-800">{label}</span>
      </label>
      {checked && (
        <div className="mt-2 mr-6 space-y-1.5">
          <p className="text-xs text-gray-500">{hint}</p>
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500 whitespace-nowrap">محسوب:</span>
            <span className="text-sm font-bold text-green-700">{fmt(autoAmount)} د.ع</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500 whitespace-nowrap">تعديل يدوي:</span>
            <input
              type="number"
              min="0"
              value={overrideValue}
              onChange={e => onOverrideChange(e.target.value)}
              placeholder={fmt(autoAmount)}
              className="w-32 px-2 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-green-200 focus:border-green-400"
            />
            <span className="text-xs text-gray-400">د.ع</span>
          </div>
        </div>
      )}
    </div>
  );
}
