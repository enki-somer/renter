'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X, User, Phone, MapPin, FileText, Shield, AlertCircle,
  Paperclip, CheckCircle, XCircle, Upload,
  PhoneCall, StickyNote, Pencil, Save, RotateCcw, Eye, EyeOff,
  Banknote, Calendar, Loader2, RefreshCw,
} from 'lucide-react';
import { renterApi, leaseApi } from '../../lib/api';
import {
  Unit, RenterDocument, RENT_TYPES, LEASE_STATUS,
  UpdateRenterRequest, UpdateLeaseRequest,
} from '../../types';
import { FormattedCurrencyInput } from '../ui/formatted-currency-input';
import { DatePicker } from '../ui/date-picker';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import ProfilePictureUpload from '../ui/profile-picture-upload';
import RenterDocumentsView from '../renter/RenterDocumentsView';

// ─── Types ────────────────────────────────────────────────────────────────────

interface TenantProfileModalProps {
  renterId: string;
  leaseId?: string;
  unit?: Pick<Unit, 'unit_number' | 'unit_display_name'>;
  onClose: () => void;
  initialEditMode?: boolean;
}

interface TenantEditForm {
  name: string; phone: string; national_id: string;
  address: string; address_ar: string;
  emergency_contact_name: string; emergency_contact_phone: string;
  notes: string; notes_ar: string;
  profile_picture: string; profile_picture_mime_type: string;
  documents: RenterDocument[];
  username: string; password: string;
}

interface LeaseEditForm {
  payment_type: 'basic' | 'promotional';
  rent_amount: string; rent_type: 'monthly' | 'annual'; rent_type_ar: string;
  promotional_rent_amount: string; promotional_period_months: number | '';
  regular_rent_amount: string;
  security_deposit: string; services_fee: string;
  lease_start_date: string; lease_end_date: string; actual_move_in_date: string;
  payment_day: number | '';
  status: 'active' | 'expired' | 'terminated' | 'cancelled' | 'renewed'; status_ar: string;
  notes: string; notes_ar: string;
}

// ─── Small reusable pieces ────────────────────────────────────────────────────

const SectionHead = ({ icon: Icon, children, action }: {
  icon: React.ComponentType<{ className?: string }>; children: React.ReactNode; action?: React.ReactNode;
}) => (
  <div className="flex items-center justify-between mb-3">
    <div className="flex items-center gap-2">
      <div className="w-1 h-4 rounded-full bg-blue-600" />
      <Icon className="w-3.5 h-3.5 text-blue-600" />
      <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">{children}</span>
    </div>
    {action}
  </div>
);

const ViewRow = ({ label, value, dir, mono }: { label: string; value?: string | null; dir?: 'ltr' | 'rtl'; mono?: boolean }) => {
  if (!value) return null;
  return (
    <div className="flex justify-between items-start gap-2 py-2 border-b border-slate-100 last:border-0">
      <span className="text-[11px] text-slate-400 font-medium shrink-0 mt-0.5">{label}</span>
      <span className={`text-sm font-semibold text-slate-800 text-left ${mono ? 'font-mono' : ''}`} dir={dir}>{value}</span>
    </div>
  );
};

const EditInput = ({ value, onChange, placeholder, dir, type = 'text', className = '', autoComplete }: {
  value: string; onChange: (v: string) => void; placeholder?: string; dir?: 'ltr' | 'rtl'; type?: string; className?: string; autoComplete?: string;
}) => (
  <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} dir={dir} autoComplete={autoComplete}
    className={`w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 bg-white text-slate-800 placeholder:text-slate-500 ${className}`}
  />
);

const FieldLabel = ({ children }: { children: React.ReactNode }) => (
  <p className="text-[11px] text-slate-400 font-medium mb-1">{children}</p>
);

// ─── Main component ───────────────────────────────────────────────────────────

export default function TenantProfileModal({ renterId, leaseId, unit, onClose, initialEditMode = false }: TenantProfileModalProps) {
  const queryClient = useQueryClient();
  const docInputRef = useRef<HTMLInputElement>(null);

  const [isEditing, setIsEditing] = useState(false);
  const [autoEditTriggered, setAutoEditTriggered] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const [tf, setTF] = useState<TenantEditForm>({
    name: '', phone: '', national_id: '', address: '', address_ar: '',
    emergency_contact_name: '', emergency_contact_phone: '',
    notes: '', notes_ar: '', profile_picture: '', profile_picture_mime_type: '',
    documents: [], username: '', password: '',
  });
  const [lf, setLF] = useState<LeaseEditForm>({
    payment_type: 'basic', rent_amount: '', rent_type: 'monthly', rent_type_ar: 'شهري',
    promotional_rent_amount: '', promotional_period_months: '' as number | '', regular_rent_amount: '',
    security_deposit: '', services_fee: '',
    lease_start_date: '', lease_end_date: '', actual_move_in_date: '',
    payment_day: 1, status: 'active', status_ar: 'نشط', notes: '', notes_ar: '',
  });

  // ── Queries ─────────────────────────────────────────────────────────────────
  const { data: renter, isLoading: renterLoading, isError: renterError } = useQuery({
    queryKey: ['renters', renterId],
    queryFn: () => renterApi.getById(renterId),
    enabled: !!renterId,
  });

  const { data: lease, isLoading: leaseLoading } = useQuery({
    queryKey: ['leases', leaseId],
    queryFn: () => leaseApi.getById(leaseId!),
    enabled: !!leaseId,
  });

  // ── Mutations ────────────────────────────────────────────────────────────────
  const updateRenter = useMutation({
    mutationFn: (data: UpdateRenterRequest) => renterApi.update(renterId, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['renters', renterId] }); queryClient.invalidateQueries({ queryKey: ['renters'] }); },
  });

  const updateLease = useMutation({
    mutationFn: (data: UpdateLeaseRequest) => leaseApi.update(leaseId!, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['leases', leaseId] }); queryClient.invalidateQueries({ queryKey: ['leases'] }); },
  });

  const isSaving = updateRenter.isPending || updateLease.isPending;

  // ── Sync rent_type_ar ───────────────────────────────────────────────────────
  useEffect(() => {
    const rt = RENT_TYPES.find(t => t.value === lf.rent_type);
    if (rt) setLF(p => ({ ...p, rent_type_ar: rt.label_ar }));
  }, [lf.rent_type]);

  useEffect(() => {
    const s = LEASE_STATUS.find(s => s.value === lf.status);
    if (s) setLF(p => ({ ...p, status_ar: s.label_ar }));
  }, [lf.status]);

  // ── Enter / cancel edit ─────────────────────────────────────────────────────
  const enterEditMode = useCallback(() => {
    if (!renter) return;
    setTF({
      name: renter.name || '', phone: renter.phone || '', national_id: renter.national_id || '',
      address: renter.address || '', address_ar: renter.address_ar || '',
      emergency_contact_name: renter.emergency_contact_name || '',
      emergency_contact_phone: renter.emergency_contact_phone || '',
      notes: renter.notes || '', notes_ar: renter.notes_ar || '',
      profile_picture: renter.profile_picture || '', profile_picture_mime_type: renter.profile_picture_mime_type || '',
      documents: renter.documents ?? [], username: '', password: '',
    });
    if (lease) {
      setLF({
        payment_type: (lease as any).payment_type || 'basic',
        rent_amount: lease.rent_amount ? String(lease.rent_amount) : '',
        rent_type: lease.rent_type || 'monthly',
        rent_type_ar: lease.rent_type_ar || 'شهري',
        promotional_rent_amount: (lease as any).promotional_rent_amount ? String((lease as any).promotional_rent_amount) : '',
        promotional_period_months: (lease as any).promotional_period_months || '',
        regular_rent_amount: (lease as any).regular_rent_amount ? String((lease as any).regular_rent_amount) : '',
        security_deposit: lease.security_deposit ? String(lease.security_deposit) : '',
        services_fee: lease.services_fee ? String(lease.services_fee) : '',
        lease_start_date: lease.lease_start_date ? String(lease.lease_start_date).split('T')[0] : '',
        lease_end_date: lease.lease_end_date ? String(lease.lease_end_date).split('T')[0] : '',
        actual_move_in_date: (lease as any).actual_move_in_date ? String((lease as any).actual_move_in_date).split('T')[0] : '',
        payment_day: lease.payment_day || 1,
        status: lease.status || 'active', status_ar: lease.status_ar || 'نشط',
        notes: lease.notes || '', notes_ar: lease.notes_ar || '',
      });
    }
    setSaveError(null);
    setIsEditing(true);
  }, [renter, lease]);

  const cancelEdit = () => { setIsEditing(false); setSaveError(null); };

  // Auto-enter edit mode when initialEditMode prop is set and data is ready
  useEffect(() => {
    if (initialEditMode && !autoEditTriggered && renter && !isEditing) {
      setAutoEditTriggered(true);
      enterEditMode();
    }
  }, [initialEditMode, autoEditTriggered, renter, isEditing, enterEditMode]);

  // ── Save ────────────────────────────────────────────────────────────────────
  const handleSave = async () => {
    setSaveError(null);
    try {
      if (leaseId && lease) {
        const leaseErrs: string[] = [];
        if (lf.payment_type === 'basic') {
          if (!lf.rent_amount || Number(lf.rent_amount) <= 0) leaseErrs.push('مبلغ الإيجار مطلوب');
        } else {
          if (!lf.promotional_rent_amount || Number(lf.promotional_rent_amount) <= 0) leaseErrs.push('الإيجار الترويجي مطلوب');
          if (!lf.promotional_period_months || Number(lf.promotional_period_months) < 1) leaseErrs.push('مدة الترويج مطلوبة');
          if (!lf.regular_rent_amount || Number(lf.regular_rent_amount) <= 0) leaseErrs.push('الإيجار العادي مطلوب');
        }
        if (leaseErrs.length > 0) {
          setSaveError(leaseErrs[0]);
          return;
        }
      }

      const usernameVal = tf.username.trim() || undefined;
      const passwordVal = tf.password.trim() || undefined;
      const renterPayload: UpdateRenterRequest = {
        name: tf.name || undefined, phone: tf.phone || undefined, national_id: tf.national_id || undefined,
        address: tf.address || undefined, address_ar: tf.address_ar || undefined,
        emergency_contact_name: tf.emergency_contact_name || undefined,
        emergency_contact_phone: tf.emergency_contact_phone || undefined,
        notes: tf.notes || undefined, notes_ar: tf.notes_ar || undefined,
        profile_picture: tf.profile_picture || undefined,
        profile_picture_mime_type: tf.profile_picture_mime_type || undefined,
        documents: tf.documents.length > 0 ? tf.documents : undefined,
        username: usernameVal, password: passwordVal,
      };
      await updateRenter.mutateAsync(renterPayload);

      if (leaseId && lease) {
        const rentAmt = lf.payment_type === 'basic' ? Number(lf.rent_amount) : Number(lf.regular_rent_amount || lf.rent_amount);
        const svc = lf.services_fee ? Number(lf.services_fee) : undefined;
        const sec = lf.security_deposit ? Number(lf.security_deposit) : undefined;
        const leasePayload: UpdateLeaseRequest = {
          rent_amount: rentAmt || undefined,
          rent_type: lf.rent_type, rent_type_ar: lf.rent_type_ar,
          payment_type: lf.payment_type,
          promotional_rent_amount: lf.payment_type === 'promotional' && lf.promotional_rent_amount ? Number(lf.promotional_rent_amount) : undefined,
          promotional_period_months: lf.payment_type === 'promotional' && lf.promotional_period_months ? Number(lf.promotional_period_months) : undefined,
          regular_rent_amount: rentAmt || undefined,
          security_deposit: (sec && sec !== 0) ? sec : undefined,
          services_fee: (svc && svc !== 0) ? svc : undefined,
          lease_start_date: lf.lease_start_date || undefined, lease_end_date: lf.lease_end_date || undefined,
          actual_move_in_date: lf.actual_move_in_date || undefined,
          payment_day: lf.payment_day ? Number(lf.payment_day) : undefined,
          status: lf.status, status_ar: lf.status_ar,
          notes: lf.notes || undefined, notes_ar: lf.notes_ar || undefined,
        };
        await updateLease.mutateAsync(leasePayload);
      }
      setIsEditing(false);
    } catch (e: unknown) {
      const err = e as { response?: { data?: { error?: string; message_ar?: string } }; message?: string };
      const msg = err?.response?.data?.error || err?.response?.data?.message_ar || err?.message || 'فشل في الحفظ، حاول مجدداً';
      setSaveError(msg);
    }
  };

  // ── Document handling ───────────────────────────────────────────────────────
  const handleDocFiles = useCallback((files: FileList | null) => {
    if (!files) return;
    Array.from(files).forEach(f => {
      if (f.size > 10 * 1024 * 1024) return;
      const reader = new FileReader();
      reader.onload = e => {
        const data = e.target?.result as string;
        setTF(p => ({ ...p, documents: [...p.documents, { name: f.name, data, mime_type: f.type }] }));
      };
      reader.readAsDataURL(f);
    });
  }, []);

  // ── Helpers ─────────────────────────────────────────────────────────────────
  const fc = (n?: number | null) => n ? new Intl.NumberFormat('en-US').format(n) + ' د.ع' : null;
  const fd = (d?: string | null) => d ? new Date(d).toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' }) : null;
  const statusLabel = (s?: string) => LEASE_STATUS.find(x => x.value === s)?.label_ar ?? s;

  const docs = isEditing ? tf.documents : (renter?.documents ?? []);
  const isLoading = renterLoading || leaseLoading;

  return (
    <>
      <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-[60]">
        <motion.div
          initial={{ opacity: 0, scale: 0.97, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.18 }}
          className="w-full max-w-3xl max-h-[90vh] bg-white rounded-2xl shadow-2xl shadow-slate-900/20 border border-slate-200 overflow-hidden flex flex-col"
        >
          {/* ── Header ───────────────────────────────────────────────────── */}
          <div className="flex items-center gap-4 px-6 py-4 border-b border-slate-200 bg-gradient-to-l from-blue-50 to-white shrink-0">
            {/* Avatar — clickable in edit mode */}
            {isEditing ? (
              <div className="shrink-0">
                <ProfilePictureUpload
                  value={tf.profile_picture}
                  onChange={(v, mt) => setTF(p => ({ ...p, profile_picture: v, profile_picture_mime_type: mt }))}
                  onRemove={() => setTF(p => ({ ...p, profile_picture: '', profile_picture_mime_type: '' }))}
                />
              </div>
            ) : (
              <div className="w-14 h-14 rounded-2xl overflow-hidden bg-slate-100 flex items-center justify-center shrink-0 border-2 border-white shadow-md">
                {renter?.profile_picture
                  ? <img src={renter.profile_picture} alt="" className="w-full h-full object-cover" />
                  : <User className="w-7 h-7 text-slate-400" />}
              </div>
            )}

            <div className="flex-1 min-w-0">
              {isEditing ? (
                <input value={tf.name} onChange={e => setTF(p => ({ ...p, name: e.target.value }))}
                  className="text-base font-bold text-slate-900 bg-transparent border-b-2 border-blue-400 focus:outline-none w-full max-w-xs placeholder:text-slate-500"
                  placeholder="اسم المستأجر"
                />
              ) : (
                <h2 className="text-base font-bold text-slate-900 truncate">
                  {isLoading ? '...' : renter?.name ?? 'مستأجر'}
                </h2>
              )}
              {unit && (
                <p className="text-xs text-slate-500 mt-0.5">
                  وحدة {unit.unit_display_name || unit.unit_number}
                </p>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {isEditing ? (
                <>
                  {saveError && (
                    <span className="text-[11px] text-red-600 font-medium max-w-[200px] truncate" title={saveError}>
                      {saveError}
                    </span>
                  )}
                  <button onClick={cancelEdit} disabled={isSaving}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 text-slate-600 text-xs font-semibold hover:bg-slate-50 transition-colors disabled:opacity-50">
                    <RotateCcw className="w-3.5 h-3.5" /> إلغاء
                  </button>
                  <button onClick={handleSave} disabled={isSaving}
                    className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors disabled:opacity-60 shadow-sm">
                    {isSaving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                    حفظ
                  </button>
                </>
              ) : (
                <button onClick={enterEditMode} disabled={!renter}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 text-slate-600 text-xs font-semibold hover:bg-blue-50 hover:border-blue-300 hover:text-blue-600 transition-colors">
                  <Pencil className="w-3.5 h-3.5" /> تعديل
                </button>
              )}
              <button onClick={onClose}
                className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* ── Body ─────────────────────────────────────────────────────── */}
          <div className="flex-1 overflow-y-auto min-h-0">
            {isLoading && (
              <div className="flex items-center justify-center py-16 text-slate-400 text-sm gap-2">
                <div className="w-4 h-4 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
                جاري تحميل البيانات...
              </div>
            )}
            {renterError && (
              <div className="flex items-center justify-center py-16 gap-2 text-red-500 text-sm">
                <AlertCircle className="w-4 h-4" /> تعذر تحميل بيانات المستأجر
              </div>
            )}

            {renter && (
              <>
                {/* ── 2-column: Tenant left, Lease right ──────────────── */}
                <div className="grid grid-cols-2 divide-x divide-x-reverse divide-slate-100">

                  {/* LEFT: Tenant info */}
                  <div className="px-6 py-5 space-y-5">

                    {/* Personal */}
                    <div>
                      <SectionHead icon={User}>البيانات الشخصية</SectionHead>
                      {isEditing ? (
                        <div className="space-y-3">
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <FieldLabel>رقم الهاتف</FieldLabel>
                              <EditInput value={tf.phone} onChange={v => setTF(p => ({ ...p, phone: v }))} placeholder="+966..." dir="ltr" />
                            </div>
                            <div>
                              <FieldLabel>رقم الهوية</FieldLabel>
                              <EditInput value={tf.national_id} onChange={v => setTF(p => ({ ...p, national_id: v }))} placeholder="الهوية / الإقامة" dir="ltr" />
                            </div>
                          </div>
                          <div>
                            <FieldLabel>العنوان (عربي)</FieldLabel>
                            <EditInput value={tf.address_ar} onChange={v => setTF(p => ({ ...p, address_ar: v }))} placeholder="العنوان" />
                          </div>
                          <div>
                            <FieldLabel>Address (English)</FieldLabel>
                            <EditInput value={tf.address} onChange={v => setTF(p => ({ ...p, address: v }))} placeholder="Address" dir="ltr" />
                          </div>
                        </div>
                      ) : (
                        <div className="bg-slate-50 rounded-xl px-4 py-1">
                          <ViewRow label="الهاتف" value={renter.phone} dir="ltr" />
                          <ViewRow label="الهوية" value={renter.national_id} dir="ltr" mono />
                          <ViewRow label="العنوان" value={renter.address_ar || renter.address} />
                          {renter.address && renter.address_ar && renter.address !== renter.address_ar && (
                            <ViewRow label="Address" value={renter.address} dir="ltr" />
                          )}
                          {!renter.phone && !renter.national_id && !renter.address && !renter.address_ar && (
                            <p className="text-xs text-slate-400 py-3 text-center">لا توجد بيانات إضافية</p>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Emergency contact */}
                    <div>
                      <SectionHead icon={PhoneCall}>جهة الطوارئ</SectionHead>
                      {isEditing ? (
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <FieldLabel>الاسم</FieldLabel>
                            <EditInput value={tf.emergency_contact_name} onChange={v => setTF(p => ({ ...p, emergency_contact_name: v }))} placeholder="الاسم" />
                          </div>
                          <div>
                            <FieldLabel>الهاتف</FieldLabel>
                            <EditInput value={tf.emergency_contact_phone} onChange={v => setTF(p => ({ ...p, emergency_contact_phone: v }))} placeholder="+966..." dir="ltr" />
                          </div>
                        </div>
                      ) : (
                        <div className="bg-slate-50 rounded-xl px-4 py-1">
                          <ViewRow label="الاسم" value={renter.emergency_contact_name} />
                          <ViewRow label="الهاتف" value={renter.emergency_contact_phone} dir="ltr" />
                          {!renter.emergency_contact_name && !renter.emergency_contact_phone && (
                            <p className="text-xs text-slate-400 py-3 text-center">غير محدد</p>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Notes */}
                    <div>
                      <SectionHead icon={StickyNote}>ملاحظات</SectionHead>
                      {isEditing ? (
                        <textarea value={tf.notes_ar} onChange={e => { setTF(p => ({ ...p, notes_ar: e.target.value, notes: e.target.value })); }}
                          rows={3} placeholder="ملاحظات..."
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 bg-white text-slate-800 resize-none placeholder:text-slate-500"
                        />
                      ) : (
                        <p className={`text-sm rounded-xl px-4 py-3 leading-relaxed ${renter.notes_ar || renter.notes ? 'bg-amber-50 border border-amber-100 text-slate-700' : 'bg-slate-50 text-slate-400 text-center text-xs'}`}>
                          {renter.notes_ar || renter.notes || 'لا توجد ملاحظات'}
                        </p>
                      )}
                    </div>

                    {/* Portal credentials */}
                    <div>
                      <SectionHead icon={Shield}>بوابة المستأجر</SectionHead>
                      {isEditing ? (
                        <div className="space-y-2">
                          <div>
                            <FieldLabel>اسم المستخدم</FieldLabel>
                            <EditInput value={tf.username} onChange={v => setTF(p => ({ ...p, username: v }))} placeholder="اسم المستخدم (اتركه فارغاً لعدم التغيير)" dir="ltr" autoComplete="off" />
                          </div>
                          <div>
                            <FieldLabel>كلمة المرور</FieldLabel>
                            <div className="relative">
                              <EditInput value={tf.password} onChange={v => setTF(p => ({ ...p, password: v }))} type={showPassword ? 'text' : 'password'} placeholder="كلمة المرور (اتركها فارغة لعدم التغيير)" dir="ltr" className="pl-9" autoComplete="new-password" />
                              <button type="button" onClick={() => setShowPassword(p => !p)}
                                className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors">
                                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                              </button>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className={`flex items-center gap-3 px-4 py-3 rounded-xl border ${renter.user_id ? 'bg-emerald-50 border-emerald-200' : 'bg-slate-50 border-slate-200'}`}>
                          {renter.user_id
                            ? <><CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" /><span className="text-sm font-medium text-emerald-700">يمتلك حساباً في البوابة</span></>
                            : <><XCircle className="w-4 h-4 text-slate-400 shrink-0" /><span className="text-sm text-slate-500">لا يوجد حساب في البوابة</span></>
                          }
                        </div>
                      )}
                    </div>
                  </div>

                  {/* RIGHT: Lease info */}
                  <div className="px-6 py-5 space-y-5">
                    {!lease && !leaseId ? (
                      <div className="flex flex-col items-center justify-center h-full gap-2 text-slate-400">
                        <FileText className="w-8 h-8 opacity-30" />
                        <p className="text-xs">لا توجد بيانات عقد</p>
                      </div>
                    ) : leaseLoading ? (
                      <div className="flex items-center justify-center h-32 text-slate-400 text-sm">جاري تحميل العقد...</div>
                    ) : lease ? (
                      <>
                        {/* Amounts */}
                        <div>
                          <SectionHead icon={Banknote}>تفاصيل الإيجار</SectionHead>
                          {isEditing ? (
                            <div className="space-y-3">
                              <div>
                                <FieldLabel>نوع العقد</FieldLabel>
                                <Select value={lf.payment_type} onValueChange={v => setLF(p => ({ ...p, payment_type: v as 'basic' | 'promotional' }))}>
                                  <SelectTrigger className="h-9 text-sm bg-white border-slate-300 text-slate-800"><SelectValue /></SelectTrigger>
                                  <SelectContent className="z-[80] bg-white border-slate-200">
                                    <SelectItem value="basic">أساسي - إيجار ثابت</SelectItem>
                                    <SelectItem value="promotional">ترويجي - سعر مخفض مؤقت</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                              {lf.payment_type === 'basic' ? (
                                <div className="grid grid-cols-2 gap-3">
                                  <div>
                                    <FieldLabel>مبلغ الإيجار</FieldLabel>
                                    <FormattedCurrencyInput value={lf.rent_amount} onChange={v => setLF(p => ({ ...p, rent_amount: v }))} placeholder="0" dir="ltr" />
                                  </div>
                                  <div>
                                    <FieldLabel>نوع الإيجار</FieldLabel>
                                    <Select value={lf.rent_type} onValueChange={v => setLF(p => ({ ...p, rent_type: v as 'monthly' | 'annual' }))}>
                                      <SelectTrigger className="h-9 text-sm bg-white border-slate-300 text-slate-800"><SelectValue /></SelectTrigger>
                                      <SelectContent className="z-[80] bg-white border-slate-200">{RENT_TYPES.map(t => <SelectItem key={t.value} value={t.value}>{t.label_ar}</SelectItem>)}</SelectContent>
                                    </Select>
                                  </div>
                                </div>
                              ) : (
                                <div className="grid grid-cols-2 gap-3">
                                  <div>
                                    <FieldLabel>الإيجار الترويجي</FieldLabel>
                                    <FormattedCurrencyInput value={lf.promotional_rent_amount} onChange={v => setLF(p => ({ ...p, promotional_rent_amount: v }))} placeholder="0" dir="ltr" />
                                  </div>
                                  <div>
                                    <FieldLabel>مدة الترويج (شهر)</FieldLabel>
                                    <input type="number" value={lf.promotional_period_months} onChange={e => setLF(p => ({ ...p, promotional_period_months: Number(e.target.value) }))} min="1" dir="ltr" className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 bg-white" />
                                  </div>
                                  <div>
                                    <FieldLabel>الإيجار العادي</FieldLabel>
                                    <FormattedCurrencyInput value={lf.regular_rent_amount} onChange={v => setLF(p => ({ ...p, regular_rent_amount: v }))} placeholder="0" dir="ltr" />
                                  </div>
                                  <div>
                                    <FieldLabel>نوع الإيجار</FieldLabel>
                                    <Select value={lf.rent_type} onValueChange={v => setLF(p => ({ ...p, rent_type: v as 'monthly' | 'annual' }))}>
                                      <SelectTrigger className="h-9 text-sm bg-white border-slate-300 text-slate-800"><SelectValue /></SelectTrigger>
                                      <SelectContent className="z-[80] bg-white border-slate-200">{RENT_TYPES.map(t => <SelectItem key={t.value} value={t.value}>{t.label_ar}</SelectItem>)}</SelectContent>
                                    </Select>
                                  </div>
                                </div>
                              )}
                              <div className="grid grid-cols-2 gap-3">
                                <div>
                                  <FieldLabel>رسوم الخدمات</FieldLabel>
                                  <FormattedCurrencyInput value={lf.services_fee} onChange={v => setLF(p => ({ ...p, services_fee: v }))} placeholder="—" dir="ltr" />
                                </div>
                                <div>
                                  <FieldLabel>التأمين / الضمان</FieldLabel>
                                  <FormattedCurrencyInput value={lf.security_deposit} onChange={v => setLF(p => ({ ...p, security_deposit: v }))} placeholder="—" dir="ltr" />
                                </div>
                              </div>
                            </div>
                          ) : (
                            <div className="bg-slate-50 rounded-xl px-4 py-1">
                              {(lease as any).payment_type === 'promotional' ? (
                                <>
                                  <ViewRow label="نوع" value="ترويجي" />
                                  <ViewRow label="الإيجار الترويجي" value={fc((lease as any).promotional_rent_amount) ?? undefined} />
                                  <ViewRow label="مدة الترويج" value={(lease as any).promotional_period_months ? `${(lease as any).promotional_period_months} شهر` : null} />
                                  <ViewRow label="الإيجار العادي" value={fc((lease as any).regular_rent_amount) ?? undefined} />
                                </>
                              ) : (
                                <ViewRow label="الإيجار" value={`${fc(lease.rent_amount)} / ${lease.rent_type_ar}`} />
                              )}
                              <ViewRow label="رسوم الخدمات" value={fc(lease.services_fee) ?? undefined} />
                              <ViewRow label="الضمان" value={fc(lease.security_deposit) ?? undefined} />
                            </div>
                          )}
                        </div>

                        {/* Dates */}
                        <div>
                          <SectionHead icon={Calendar}>مدة العقد</SectionHead>
                          {isEditing ? (
                            <div className="space-y-3">
                              <div className="grid grid-cols-2 gap-3">
                                <div>
                                  <FieldLabel>تاريخ البداية *</FieldLabel>
                                  <DatePicker value={lf.lease_start_date} onChange={v => setLF(p => ({ ...p, lease_start_date: v }))} placeholder="اختر التاريخ" className="bg-white border-slate-300 h-9 !border" />
                                </div>
                                <div>
                                  <FieldLabel>تاريخ النهاية</FieldLabel>
                                  <DatePicker value={lf.lease_end_date} onChange={v => setLF(p => ({ ...p, lease_end_date: v }))} placeholder="اختياري" minDate={lf.lease_start_date ? new Date(lf.lease_start_date) : undefined} className="bg-white border-slate-300 h-9 !border" />
                                </div>
                                <div>
                                  <FieldLabel>يوم الدفع (1-31)</FieldLabel>
                                  <input type="number" value={lf.payment_day} onChange={e => setLF(p => ({ ...p, payment_day: Number(e.target.value) }))} min="1" max="31" dir="ltr" className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 bg-white" />
                                </div>
                                <div>
                                  <FieldLabel>تاريخ الدخول الفعلي</FieldLabel>
                                  <DatePicker value={lf.actual_move_in_date} onChange={v => setLF(p => ({ ...p, actual_move_in_date: v }))} placeholder="اختياري" maxDate={lf.lease_start_date ? new Date(lf.lease_start_date) : undefined} className="bg-white border-slate-300 h-9 !border" />
                                </div>
                              </div>
                              <div>
                                <FieldLabel>حالة العقد</FieldLabel>
                                <Select value={lf.status} onValueChange={v => setLF(p => ({ ...p, status: v as 'active' | 'expired' | 'terminated' | 'cancelled' | 'renewed' }))}>
                                  <SelectTrigger className="h-9 text-sm bg-white border-slate-300 text-slate-800"><SelectValue /></SelectTrigger>
                                  <SelectContent className="z-[80] bg-white border-slate-200">{LEASE_STATUS.map(s => <SelectItem key={s.value} value={s.value}>{s.label_ar}</SelectItem>)}</SelectContent>
                                </Select>
                              </div>
                              <div>
                                <FieldLabel>ملاحظات العقد</FieldLabel>
                                <textarea value={lf.notes_ar} onChange={e => setLF(p => ({ ...p, notes_ar: e.target.value, notes: e.target.value }))} rows={2} placeholder="ملاحظات..."
                                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 bg-white resize-none placeholder:text-slate-500"
                                />
                              </div>
                            </div>
                          ) : (
                            <div className="bg-slate-50 rounded-xl px-4 py-1">
                              <ViewRow label="البداية" value={fd(String(lease.lease_start_date))} />
                              <ViewRow label="النهاية" value={lease.lease_end_date ? fd(String(lease.lease_end_date)) : 'مفتوح'} />
                              <ViewRow label="يوم الدفع" value={lease.payment_day ? `${lease.payment_day} من كل شهر` : null} />
                              <ViewRow label="الحالة" value={statusLabel(lease.status)} />
                              {(lease as any).actual_move_in_date && <ViewRow label="تاريخ الدخول" value={fd(String((lease as any).actual_move_in_date))} />}
                              {(lease.notes_ar || lease.notes) && <ViewRow label="ملاحظات" value={lease.notes_ar || lease.notes} />}
                              {lease.status === 'expired' && (
                                <div className="pt-3 pb-2">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      enterEditMode();
                                      setLF(p => ({
                                        ...p,
                                        status: 'renewed',
                                        status_ar: 'عقد مُجدد',
                                        lease_end_date: '',
                                      }));
                                    }}
                                    className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 transition-colors"
                                  >
                                    <RefreshCw className="w-4 h-4" />
                                    تجديد العقد
                                  </button>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </>
                    ) : null}
                  </div>
                </div>

                {/* ── Full-width: Documents ────────────────────────────── */}
                <div className="border-t border-slate-100 px-6 py-5">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-1 h-4 rounded-full bg-blue-600" />
                    <Paperclip className="w-3.5 h-3.5 text-blue-600" />
                  </div>
                  <RenterDocumentsView
                    documents={docs}
                    renterName={renter.name}
                    showPrintAll={true}
                    onRemove={isEditing ? (i) => setTF(p => ({ ...p, documents: p.documents.filter((_, j) => j !== i) })) : undefined}
                    headerAction={isEditing && (
                      <>
                        <input ref={docInputRef} type="file" multiple accept="image/*,application/pdf" className="hidden" onChange={e => handleDocFiles(e.target.files)} />
                        <button type="button" onClick={() => docInputRef.current?.click()}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors border border-slate-200">
                          <Upload className="w-3.5 h-3.5" /> إضافة
                        </button>
                      </>
                    )}
                  />
                </div>
              </>
            )}
          </div>

          {/* ── Footer ───────────────────────────────────────────────────── */}
          {!isEditing && (
            <div className="px-6 py-3.5 border-t border-slate-200 bg-slate-50 flex justify-end shrink-0">
              <button onClick={onClose}
                className="px-5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-sm font-medium text-slate-700 transition-colors shadow-sm">
                إغلاق
              </button>
            </div>
          )}
        </motion.div>
      </div>

    </>
  );
}
