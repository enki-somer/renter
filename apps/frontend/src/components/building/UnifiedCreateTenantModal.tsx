'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X, User, Phone, MapPin, FileText, Shield, Eye, EyeOff,
  Paperclip, Trash2, Upload, Check, ChevronRight, ChevronLeft,
  Banknote, Calendar, Sparkles, AlertCircle, UserCheck, FileCheck,
  Building2
} from 'lucide-react';
import { renterApi, leaseApi } from '../../lib/api';
import {
  Renter, CreateRenterRequest, CreateLeaseRequest,
  LeaseFormData, RenterDocument, Unit, RENT_TYPES, LEASE_STATUS
} from '../../types';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import ProfilePictureUpload from '../ui/profile-picture-upload';
import { FormattedCurrencyInput } from '../ui/formatted-currency-input';
import { DatePicker } from '../ui/date-picker';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '../ui/select';

// ─── Props ────────────────────────────────────────────────────────────────────
interface UnifiedCreateTenantModalProps {
  unit: Unit;
  buildingId: string;
  onSuccess: (renter: Renter) => void;
  onLeaseClosed: (renterId: string, renterName: string) => void;
  onClose: () => void;
}

// ─── Tenant form state ────────────────────────────────────────────────────────
interface TenantFormData {
  name: string;
  phone: string;
  national_id: string;
  address: string;
  address_ar: string;
  emergency_contact_name: string;
  emergency_contact_phone: string;
  notes: string;
  notes_ar: string;
  profile_picture: string;
  profile_picture_mime_type: string;
  documents: RenterDocument[];
  username: string;
  password: string;
}

// ─── Sub-components (professional light theme) ─────────────────────────────────
const FieldLabel = ({
  children, required, hint,
}: { children: React.ReactNode; required?: boolean; hint?: string }) => (
  <div className="mb-1.5">
    <label className="block text-sm font-medium text-slate-700">
      {children}
      {required && <span className="text-red-600 mr-1">*</span>}
    </label>
    {hint && <p className="text-xs text-slate-500 mt-0.5">{hint}</p>}
  </div>
);

const FieldError = ({ error }: { error?: string }) => {
  if (!error) return null;
  return (
    <motion.p
      initial={{ opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      className="mt-1 text-xs text-red-600 flex items-center gap-1 font-medium"
    >
      <AlertCircle className="w-3 h-3" />
      {error}
    </motion.p>
  );
};

const SectionCard = ({
  children, icon: Icon, title, className = '',
}: { children: React.ReactNode; icon: React.ComponentType<{ className?: string }>; title: string; className?: string }) => (
  <div className={`rounded-lg border border-slate-200 bg-slate-50/80 p-4 ${className}`}>
    <div className="flex items-center gap-2.5 mb-4">
      <div className="w-8 h-8 rounded-md bg-slate-700 flex items-center justify-center">
        <Icon className="w-4 h-4 text-white" />
      </div>
      <span className="text-sm font-semibold text-slate-800">{title}</span>
    </div>
    {children}
  </div>
);

const ContractTypeCard = ({
  type, selected, onSelect, disabled,
}: { type: 'basic' | 'promotional'; selected: boolean; onSelect: () => void; disabled?: boolean }) => {
  const isBasic = type === 'basic';
  const Icon = isBasic ? Banknote : Sparkles;
  return (
    <button
      type="button"
      onClick={onSelect}
      disabled={disabled}
      className={`
        relative flex-1 p-3 rounded-lg border-2 text-right transition-all
        ${selected ? 'border-slate-700 bg-slate-100 shadow-sm' : 'border-slate-200 bg-white hover:border-slate-400 hover:bg-slate-50'}
        ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
      `}
    >
      {selected && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute top-2 left-2 w-5 h-5 rounded-full bg-slate-700 flex items-center justify-center"
        >
          <Check className="w-3 h-3 text-white" />
        </motion.div>
      )}
      <div className="flex items-center gap-2">
        <div className={`w-8 h-8 rounded-md flex items-center justify-center ${selected ? 'bg-slate-700 text-white' : 'bg-slate-200 text-slate-600'}`}>
          <Icon className="w-4 h-4" />
        </div>
        <div>
          <div className="text-sm font-semibold text-slate-800">{isBasic ? 'أساسي' : 'ترويجي'}</div>
          <div className="text-xs text-slate-500">{isBasic ? 'إيجار ثابت' : 'سعر مخفض مؤقت'}</div>
        </div>
      </div>
    </button>
  );
};

// ─── Step indicator ───────────────────────────────────────────────────────────
const StepIndicator = ({ step }: { step: 1 | 2 }) => (
  <div className="flex items-center justify-center gap-3 py-3 px-6 border-b border-slate-200 bg-slate-50">
    {([
      { id: 1, icon: UserCheck, label: 'بيانات المستأجر' },
      { id: 2, icon: FileCheck, label: 'تفاصيل العقد' },
    ] as const).map((s, idx) => {
      const Icon = s.icon;
      const isActive = s.id === step;
      const isDone = s.id < step;
      return (
        <div key={s.id} className="flex items-center gap-2">
          <div className={`
            w-8 h-8 rounded-full flex items-center justify-center transition-all
            ${isActive ? 'bg-slate-700 text-white shadow-sm'
              : isDone ? 'bg-slate-600 text-white' : 'bg-slate-200 text-slate-500'}
          `}>
            {isDone ? <Check className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
          </div>
          <span className={`text-xs font-medium hidden sm:block ${isActive ? 'text-slate-800' : 'text-slate-500'}`}>
            {s.label}
          </span>
          {idx === 0 && (
            <div className={`w-8 h-0.5 mx-1 transition-colors ${step === 2 ? 'bg-slate-400' : 'bg-slate-200'}`} />
          )}
        </div>
      );
    })}
  </div>
);

// ─── Main component ───────────────────────────────────────────────────────────
export default function UnifiedCreateTenantModal({
  unit, buildingId, onSuccess, onLeaseClosed, onClose,
}: UnifiedCreateTenantModalProps) {
  const queryClient = useQueryClient();
  const [step, setStep] = useState<1 | 2>(1);
  const [createdRenter, setCreatedRenter] = useState<Renter | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [tenantErrors, setTenantErrors] = useState<Record<string, string>>({});
  const [leaseErrors, setLeaseErrors] = useState<Record<string, string>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);

  // ── Tenant form state ───────────────────────────────────────────────────────
  const [tenant, setTenant] = useState<TenantFormData>({
    name: '', phone: '', national_id: '',
    address: '', address_ar: '',
    emergency_contact_name: '', emergency_contact_phone: '',
    notes: '', notes_ar: '',
    profile_picture: '', profile_picture_mime_type: '',
    documents: [],
    username: '', password: '',
  });

  // ── Lease form state ────────────────────────────────────────────────────────
  const [lease, setLease] = useState<Omit<LeaseFormData, 'unit_id' | 'renter_id'>>({
    rent_amount: '',
    rent_type: 'monthly',
    rent_type_ar: 'شهري',
    security_deposit: '',
    insurance_amount: '',
    services_fee: '',
    lease_start_date: '',
    lease_end_date: '',
    payment_day: 1,
    status: 'active',
    status_ar: 'نشط',
    notes: '',
    notes_ar: '',
    payment_type: 'basic',
    promotional_rent_amount: '',
    promotional_period_months: '',
    regular_rent_amount: '',
    actual_move_in_date: '',
    prorata_days: '',
    prorata_amount: '',
    prorata_waived: false,
  });

  // ── Sync rent_type_ar / status_ar ─────────────────────────────────────────
  useEffect(() => {
    const rt = RENT_TYPES.find(t => t.value === lease.rent_type);
    if (rt) setLease(p => ({ ...p, rent_type_ar: rt.label_ar }));
  }, [lease.rent_type]);

  useEffect(() => {
    const s = LEASE_STATUS.find(s => s.value === lease.status);
    if (s) setLease(p => ({ ...p, status_ar: s.label_ar }));
  }, [lease.status]);

  useEffect(() => {
    if (lease.payment_type === 'basic') {
      setLease(p => ({ ...p, promotional_rent_amount: '', promotional_period_months: '', regular_rent_amount: p.rent_amount || '' }));
    }
  }, [lease.payment_type]);

  const showProrataEarly =
    !!lease.actual_move_in_date &&
    !!lease.lease_start_date &&
    new Date(lease.actual_move_in_date) < new Date(lease.lease_start_date);

  useEffect(() => {
    if (!showProrataEarly && lease.prorata_waived) {
      setLease(p => ({ ...p, prorata_waived: false }));
    }
  }, [showProrataEarly, lease.prorata_waived]);

  // ── Tenant field helpers ───────────────────────────────────────────────────
  const setT = (field: keyof TenantFormData, value: string) => {
    setTenant(p => ({ ...p, [field]: value }));
    if (tenantErrors[field]) setTenantErrors(p => { const n = { ...p }; delete n[field]; return n; });
  };

  // ── Document attachment ────────────────────────────────────────────────────
  const handleDocumentFiles = useCallback((files: FileList | null) => {
    if (!files) return;
    Array.from(files).forEach(file => {
      if (file.size > 10 * 1024 * 1024) return; // skip >10MB
      const reader = new FileReader();
      reader.onload = (e) => {
        const data = e.target?.result as string;
        setTenant(p => ({
          ...p,
          documents: [...p.documents, { name: file.name, data, mime_type: file.type }],
        }));
      };
      reader.readAsDataURL(file);
    });
  }, []);

  const removeDocument = (idx: number) => {
    setTenant(p => ({ ...p, documents: p.documents.filter((_, i) => i !== idx) }));
  };

  // ── Lease field helper ─────────────────────────────────────────────────────
  const setL = (field: keyof typeof lease, value: string | number | boolean) => {
    setLease(p => ({ ...p, [field]: value }));
    if (leaseErrors[field]) setLeaseErrors(p => { const n = { ...p }; delete n[field]; return n; });
  };

  // ── Mutations ──────────────────────────────────────────────────────────────
  const createTenantMutation = useMutation({
    mutationFn: (data: CreateRenterRequest) => renterApi.create(data),
    onSuccess: (renter: Renter) => {
      setCreatedRenter(renter);
      queryClient.invalidateQueries({ queryKey: ['renters'] });
      setStep(2);
    },
  });

  const createLeaseMutation = useMutation({
    mutationFn: (data: CreateLeaseRequest) => leaseApi.create(data),
    onSuccess: async () => {
      await new Promise(r => setTimeout(r, 300));
      queryClient.invalidateQueries({ queryKey: ['leases'] });
      queryClient.invalidateQueries({ queryKey: ['units'] });
      queryClient.invalidateQueries({ queryKey: ['renters'] });
      queryClient.invalidateQueries({ queryKey: ['buildings'] });
      queryClient.invalidateQueries({ queryKey: ['building', buildingId] });
      queryClient.invalidateQueries({ queryKey: ['floors'] });
      if (createdRenter) onSuccess(createdRenter);
    },
  });

  // ── Validate step 1 ────────────────────────────────────────────────────────
  const validateTenant = (): boolean => {
    const errs: Record<string, string> = {};
    if (!tenant.name.trim()) errs.name = 'الاسم مطلوب';
    if (tenant.phone && !/^[\d\s\+\-\(\)]+$/.test(tenant.phone)) errs.phone = 'رقم هاتف غير صالح';
    if (tenant.emergency_contact_phone && !/^[\d\s\+\-\(\)]+$/.test(tenant.emergency_contact_phone)) errs.emergency_contact_phone = 'رقم هاتف غير صالح';
    if ((tenant.username && !tenant.password) || (!tenant.username && tenant.password)) errs.username = 'يجب إدخال الاسم وكلمة المرور معاً';
    if (tenant.password && tenant.password.length < 6) errs.password = 'كلمة المرور يجب أن تكون 6 أحرف على الأقل';
    setTenantErrors(errs);
    return Object.keys(errs).length === 0;
  };

  // ── Validate step 2 ────────────────────────────────────────────────────────
  const validateLease = (): boolean => {
    const errs: Record<string, string> = {};
    if (lease.payment_type === 'basic') {
      if (!lease.rent_amount || Number(lease.rent_amount) <= 0) errs.rent_amount = 'يجب إدخال مبلغ الإيجار';
    } else {
      if (!lease.promotional_rent_amount || Number(lease.promotional_rent_amount) <= 0) errs.promotional_rent_amount = 'يجب إدخال الإيجار الترويجي';
      if (!lease.promotional_period_months || Number(lease.promotional_period_months) < 1) errs.promotional_period_months = 'يجب إدخال عدد الأشهر';
      if (!lease.regular_rent_amount || Number(lease.regular_rent_amount) <= 0) errs.regular_rent_amount = 'يجب إدخال الإيجار العادي';
    }
    if (!lease.lease_start_date) errs.lease_start_date = 'يجب تحديد تاريخ البداية';
    if (!lease.payment_day || Number(lease.payment_day) < 1 || Number(lease.payment_day) > 31) errs.payment_day = 'يوم الدفع يجب أن يكون بين 1 و 31';
    if (lease.lease_start_date && lease.lease_end_date && new Date(lease.lease_end_date) <= new Date(lease.lease_start_date)) {
      errs.lease_end_date = 'تاريخ النهاية يجب أن يكون بعد البداية';
    }
    setLeaseErrors(errs);
    return Object.keys(errs).length === 0;
  };

  // ── Submit step 1 ──────────────────────────────────────────────────────────
  const handleNextStep = async () => {
    if (!validateTenant()) return;
    const payload: CreateRenterRequest = {
      name: tenant.name.trim(),
      phone: tenant.phone || undefined,
      national_id: tenant.national_id || undefined,
      address: tenant.address || undefined,
      address_ar: tenant.address_ar || undefined,
      emergency_contact_name: tenant.emergency_contact_name || undefined,
      emergency_contact_phone: tenant.emergency_contact_phone || undefined,
      notes: tenant.notes || undefined,
      notes_ar: tenant.notes_ar || undefined,
      profile_picture: tenant.profile_picture || undefined,
      profile_picture_mime_type: tenant.profile_picture_mime_type || undefined,
      documents: tenant.documents.length > 0 ? tenant.documents : undefined,
      username: tenant.username || undefined,
      password: tenant.password || undefined,
    };
    createTenantMutation.mutate(payload);
  };

  // ── Submit step 2 ──────────────────────────────────────────────────────────
  const handleCreateLease = async () => {
    if (!validateLease() || !createdRenter) return;
    const rentAmt = lease.payment_type === 'basic'
      ? Number(lease.rent_amount)
      : Number(lease.regular_rent_amount || lease.rent_amount);

    const payload: CreateLeaseRequest = {
      unit_id: unit.id,
      renter_id: createdRenter.id,
      rent_amount: rentAmt,
      rent_type: lease.rent_type,
      rent_type_ar: lease.rent_type_ar,
      security_deposit: (lease.security_deposit && Number(lease.security_deposit) !== 0) ? Number(lease.security_deposit) : undefined,
      insurance_amount: (lease.insurance_amount && Number(lease.insurance_amount) !== 0) ? Number(lease.insurance_amount) : undefined,
      services_fee: (lease.services_fee && Number(lease.services_fee) !== 0) ? Number(lease.services_fee) : undefined,
      lease_start_date: lease.lease_start_date,
      lease_end_date: lease.lease_end_date || undefined,
      payment_day: Number(lease.payment_day),
      status: lease.status,
      status_ar: lease.status_ar,
      notes: lease.notes || undefined,
      notes_ar: lease.notes_ar || undefined,
      payment_type: lease.payment_type,
      promotional_rent_amount: lease.payment_type === 'promotional' && lease.promotional_rent_amount ? Number(lease.promotional_rent_amount) : undefined,
      promotional_period_months: lease.payment_type === 'promotional' && lease.promotional_period_months ? Number(lease.promotional_period_months) : undefined,
      regular_rent_amount: rentAmt,
      actual_move_in_date: lease.actual_move_in_date || undefined,
      prorata_days: lease.prorata_days ? Number(lease.prorata_days) : undefined,
      prorata_amount: lease.prorata_waived ? 0 : (lease.prorata_amount ? Number(lease.prorata_amount) : undefined),
      prorata_waived: lease.prorata_waived || undefined,
    };
    createLeaseMutation.mutate(payload);
  };

  // ── Handle close mid step 2 ─────────────────────────────────────────────────
  const handleClose = () => {
    if (step === 2 && createdRenter) {
      onLeaseClosed(createdRenter.id, createdRenter.name);
    }
    onClose();
  };

  const isTenantLoading = createTenantMutation.isPending;
  const isLeaseLoading = createLeaseMutation.isPending;

  // ── Pro-rata calculation helpers ───────────────────────────────────────────
  const showProrata = showProrataEarly;

  const rentAmt = lease.payment_type === 'basic' ? Number(lease.rent_amount) : Number(lease.regular_rent_amount || lease.rent_amount);
  const autoProrataCalc = (() => {
    if (!showProrata) return null;
    const diff = new Date(lease.lease_start_date).getTime() - new Date(lease.actual_move_in_date!).getTime();
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    const amount = Math.round((rentAmt / 30) * days * 100) / 100;
    return { days, amount };
  })();

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <motion.div
        initial={{ opacity: 0, scale: 0.98, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.98, y: 8 }}
        transition={{ duration: 0.2 }}
        className="w-full max-w-2xl max-h-[92vh] bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden flex flex-col"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 bg-white">
          <div>
            <h2 className="text-base font-semibold text-slate-800">إضافة مستأجر جديد</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              وحدة {unit.unit_display_name || unit.unit_number}
            </p>
          </div>
          <Button variant="ghost" size="icon" onClick={handleClose} className="rounded-lg h-8 w-8 text-slate-600 hover:text-slate-900 hover:bg-slate-100">
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* Step indicator */}
        <StepIndicator step={step} />

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 bg-slate-50/50">
          <AnimatePresence mode="wait">
            {step === 1 ? (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                className="space-y-4"
              >
                {/* Profile picture */}
                <div className="flex justify-center">
                  <ProfilePictureUpload
                    value={tenant.profile_picture}
                    onChange={(v, mt) => setTenant(p => ({ ...p, profile_picture: v, profile_picture_mime_type: mt }))}
                    onRemove={() => setTenant(p => ({ ...p, profile_picture: '', profile_picture_mime_type: '' }))}
                    disabled={isTenantLoading}
                  />
                </div>

                {/* Basic info */}
                <SectionCard icon={User} title="البيانات الأساسية">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="col-span-2">
                      <FieldLabel required>الاسم</FieldLabel>
                      <Input
                        value={tenant.name}
                        onChange={e => setT('name', e.target.value)}
                        placeholder="اسم المستأجر"
                        className={tenantErrors.name ? 'border-destructive' : ''}
                        disabled={isTenantLoading}
                      />
                      <FieldError error={tenantErrors.name} />
                    </div>
                    <div>
                      <FieldLabel>رقم الهاتف</FieldLabel>
                      <Input
                        value={tenant.phone}
                        onChange={e => setT('phone', e.target.value)}
                        placeholder="+966 5x xxx xxxx"
                        dir="ltr"
                        className={tenantErrors.phone ? 'border-destructive' : ''}
                        disabled={isTenantLoading}
                      />
                      <FieldError error={tenantErrors.phone} />
                    </div>
                    <div>
                      <FieldLabel>رقم الهوية / الإقامة</FieldLabel>
                      <Input
                        value={tenant.national_id}
                        onChange={e => setT('national_id', e.target.value)}
                        placeholder="رقم الهوية أو الإقامة"
                        dir="ltr"
                        disabled={isTenantLoading}
                      />
                    </div>
                    <div>
                      <FieldLabel>العنوان</FieldLabel>
                      <Input
                        value={tenant.address_ar}
                        onChange={e => setT('address_ar', e.target.value)}
                        placeholder="العنوان بالعربية"
                        disabled={isTenantLoading}
                      />
                    </div>
                    <div>
                      <FieldLabel>Address</FieldLabel>
                      <Input
                        value={tenant.address}
                        onChange={e => setT('address', e.target.value)}
                        placeholder="Address in English"
                        dir="ltr"
                        disabled={isTenantLoading}
                      />
                    </div>
                  </div>
                </SectionCard>

                {/* Emergency contact */}
                <SectionCard icon={Phone} title="جهة الاتصال للطوارئ">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <FieldLabel>الاسم</FieldLabel>
                      <Input
                        value={tenant.emergency_contact_name}
                        onChange={e => setT('emergency_contact_name', e.target.value)}
                        placeholder="اسم جهة الاتصال"
                        disabled={isTenantLoading}
                      />
                    </div>
                    <div>
                      <FieldLabel>رقم الهاتف</FieldLabel>
                      <Input
                        value={tenant.emergency_contact_phone}
                        onChange={e => setT('emergency_contact_phone', e.target.value)}
                        placeholder="+966 5x xxx xxxx"
                        dir="ltr"
                        className={tenantErrors.emergency_contact_phone ? 'border-destructive' : ''}
                        disabled={isTenantLoading}
                      />
                      <FieldError error={tenantErrors.emergency_contact_phone} />
                    </div>
                  </div>
                </SectionCard>

                {/* Notes */}
                <SectionCard icon={FileText} title="ملاحظات">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <FieldLabel>ملاحظات (عربي)</FieldLabel>
                      <textarea
                        value={tenant.notes_ar}
                        onChange={e => { setT('notes_ar', e.target.value); setT('notes', e.target.value); }}
                        rows={3}
                        placeholder="ملاحظات إضافية..."
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-slate-800 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-slate-400/30 focus:border-slate-400 transition-all"
                        disabled={isTenantLoading}
                      />
                    </div>
                    <div>
                      <FieldLabel>Notes (English)</FieldLabel>
                      <textarea
                        value={tenant.notes}
                        onChange={e => setT('notes', e.target.value)}
                        rows={3}
                        placeholder="Additional notes..."
                        dir="ltr"
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-slate-800 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-slate-400/30 focus:border-slate-400 transition-all"
                        disabled={isTenantLoading}
                      />
                    </div>
                  </div>
                </SectionCard>

                {/* Documents */}
                <SectionCard icon={Paperclip} title="المستندات (هوية، جواز سفر، ...)">
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept="image/*,application/pdf"
                    className="hidden"
                    onChange={e => handleDocumentFiles(e.target.files)}
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isTenantLoading}
                    className="w-full flex items-center justify-center gap-2 py-3 border-2 border-dashed border-slate-300 rounded-lg text-sm text-slate-500 hover:border-slate-500 hover:text-slate-700 hover:bg-slate-50 transition-all"
                  >
                    <Upload className="w-4 h-4" />
                    رفع مستندات (اختياري)
                  </button>
                  {tenant.documents.length > 0 && (
                    <div className="mt-3 space-y-2">
                      {tenant.documents.map((doc, idx) => (
                        <div key={idx} className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-white border border-slate-200">
                          <div className="flex items-center gap-2 min-w-0">
                            <Paperclip className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                            <span className="text-xs text-slate-700 truncate">{doc.name}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeDocument(idx)}
                            className="text-slate-500 hover:text-red-600 transition-colors shrink-0"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </SectionCard>

                {/* Portal credentials */}
                <SectionCard icon={Shield} title="بيانات تسجيل الدخول (اختياري)">
                  <p className="text-xs text-slate-500 mb-3">
                    أدخل بيانات الدخول إذا أردت منح المستأجر حساباً في البوابة
                  </p>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <FieldLabel>اسم المستخدم</FieldLabel>
                      <Input
                        value={tenant.username}
                        onChange={e => setT('username', e.target.value)}
                        placeholder="اسم المستخدم أو رقم الهاتف"
                        dir="ltr"
                        className={tenantErrors.username ? 'border-destructive' : ''}
                        disabled={isTenantLoading}
                        autoComplete="off"
                      />
                      <FieldError error={tenantErrors.username} />
                    </div>
                    <div>
                      <FieldLabel>كلمة المرور</FieldLabel>
                      <div className="relative">
                        <Input
                          type={showPassword ? 'text' : 'password'}
                          value={tenant.password}
                          onChange={e => setT('password', e.target.value)}
                          placeholder="6 أحرف على الأقل"
                          dir="ltr"
                          className={`pl-10 ${tenantErrors.password ? 'border-destructive' : ''}`}
                          disabled={isTenantLoading}
                          autoComplete="new-password"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(p => !p)}
                          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-700 transition-colors"
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                      <FieldError error={tenantErrors.password} />
                    </div>
                  </div>
                </SectionCard>

                {/* API error */}
                {createTenantMutation.isError && (
                  <p className="text-sm text-red-600 text-center">
                    حدث خطأ أثناء حفظ بيانات المستأجر
                  </p>
                )}
              </motion.div>
            ) : (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                className="space-y-4"
              >
                {/* Unit context banner */}
                <div className="flex items-center gap-3 px-4 py-3 rounded-lg bg-slate-100 border border-slate-200">
                  <Building2 className="w-4 h-4 text-slate-600 shrink-0" />
                  <div className="text-sm">
                    <span className="text-slate-500">الوحدة: </span>
                    <span className="font-medium text-slate-800">{unit.unit_display_name || unit.unit_number}</span>
                    <span className="mx-2 text-slate-400">·</span>
                    <span className="text-slate-500">المستأجر: </span>
                    <span className="font-medium text-slate-800">{createdRenter?.name}</span>
                  </div>
                </div>

                {/* Payment type */}
                <SectionCard icon={Banknote} title="نوع الدفع والمبالغ">
                  <div className="flex gap-3 mb-4">
                    <ContractTypeCard type="basic" selected={lease.payment_type === 'basic'} onSelect={() => setL('payment_type', 'basic')} disabled={isLeaseLoading} />
                    <ContractTypeCard type="promotional" selected={lease.payment_type === 'promotional'} onSelect={() => setL('payment_type', 'promotional')} disabled={isLeaseLoading} />
                  </div>

                  <AnimatePresence mode="wait">
                    {lease.payment_type === 'basic' ? (
                      <motion.div key="basic" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="grid grid-cols-2 gap-3">
                        <div>
                          <FieldLabel required>مبلغ الإيجار</FieldLabel>
                          <FormattedCurrencyInput value={lease.rent_amount} onChange={v => setL('rent_amount', v)} placeholder="0" disabled={isLeaseLoading} dir="ltr" className={leaseErrors.rent_amount ? 'border-destructive' : ''} />
                          <FieldError error={leaseErrors.rent_amount} />
                        </div>
                        <div>
                          <FieldLabel>نوع الإيجار</FieldLabel>
                          <Select value={lease.rent_type} onValueChange={v => setL('rent_type', v)} disabled={isLeaseLoading}>
                            <SelectTrigger className="h-10 bg-white border-slate-200 text-slate-800"><SelectValue /></SelectTrigger>
                            <SelectContent>
                              {RENT_TYPES.map(t => <SelectItem key={t.value} value={t.value}>{t.label_ar}</SelectItem>)}
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <FieldLabel>رسوم الخدمات</FieldLabel>
                          <FormattedCurrencyInput value={lease.services_fee} onChange={v => setL('services_fee', v)} placeholder="—" disabled={isLeaseLoading} dir="ltr" />
                        </div>
                        <div>
                          <FieldLabel>التأمين</FieldLabel>
                          <FormattedCurrencyInput value={lease.insurance_amount} onChange={v => setL('insurance_amount', v)} placeholder="—" disabled={isLeaseLoading} dir="ltr" />
                        </div>
                      </motion.div>
                    ) : (
                      <motion.div key="promo" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="grid grid-cols-2 gap-3">
                        <div>
                          <FieldLabel required hint="الإيجار خلال فترة العرض">الإيجار الترويجي</FieldLabel>
                          <FormattedCurrencyInput value={lease.promotional_rent_amount} onChange={v => setL('promotional_rent_amount', v)} placeholder="0" disabled={isLeaseLoading} dir="ltr" className={leaseErrors.promotional_rent_amount ? 'border-destructive' : ''} />
                          <FieldError error={leaseErrors.promotional_rent_amount} />
                        </div>
                        <div>
                          <FieldLabel required hint="عدد الأشهر الترويجية">مدة الترويج (شهر)</FieldLabel>
                          <Input type="number" value={lease.promotional_period_months} onChange={e => setL('promotional_period_months', Number(e.target.value))} placeholder="3" min="1" dir="ltr" disabled={isLeaseLoading} className={leaseErrors.promotional_period_months ? 'border-destructive' : ''} />
                          <FieldError error={leaseErrors.promotional_period_months} />
                        </div>
                        <div>
                          <FieldLabel required hint="السعر بعد انتهاء الترويج">الإيجار العادي</FieldLabel>
                          <FormattedCurrencyInput value={lease.regular_rent_amount} onChange={v => setL('regular_rent_amount', v)} placeholder="0" disabled={isLeaseLoading} dir="ltr" className={leaseErrors.regular_rent_amount ? 'border-destructive' : ''} />
                          <FieldError error={leaseErrors.regular_rent_amount} />
                        </div>
                        <div>
                          <FieldLabel>نوع الإيجار</FieldLabel>
                          <Select value={lease.rent_type} onValueChange={v => setL('rent_type', v)} disabled={isLeaseLoading}>
                            <SelectTrigger className="h-10 bg-white border-slate-200 text-slate-800"><SelectValue /></SelectTrigger>
                            <SelectContent>
                              {RENT_TYPES.map(t => <SelectItem key={t.value} value={t.value}>{t.label_ar}</SelectItem>)}
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <FieldLabel>رسوم الخدمات</FieldLabel>
                          <FormattedCurrencyInput value={lease.services_fee} onChange={v => setL('services_fee', v)} placeholder="—" disabled={isLeaseLoading} dir="ltr" />
                        </div>
                        <div>
                          <FieldLabel>التأمين</FieldLabel>
                          <FormattedCurrencyInput value={lease.insurance_amount} onChange={v => setL('insurance_amount', v)} placeholder="—" disabled={isLeaseLoading} dir="ltr" />
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </SectionCard>

                {/* Dates */}
                <SectionCard icon={Calendar} title="مدة العقد">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <FieldLabel required>تاريخ البداية</FieldLabel>
                      <DatePicker value={lease.lease_start_date} onChange={v => setL('lease_start_date', v)} placeholder="اختر التاريخ" disabled={isLeaseLoading} error={!!leaseErrors.lease_start_date} />
                      <FieldError error={leaseErrors.lease_start_date} />
                    </div>
                    <div>
                      <FieldLabel>تاريخ النهاية</FieldLabel>
                      <DatePicker value={lease.lease_end_date} onChange={v => setL('lease_end_date', v)} placeholder="اختياري" disabled={isLeaseLoading} error={!!leaseErrors.lease_end_date} minDate={lease.lease_start_date ? new Date(lease.lease_start_date) : undefined} />
                      <FieldError error={leaseErrors.lease_end_date} />
                    </div>
                    <div>
                      <FieldLabel hint="تاريخ الدخول الفعلي قبل بداية العقد">تاريخ الدخول الفعلي</FieldLabel>
                      <DatePicker value={lease.actual_move_in_date} onChange={v => setL('actual_move_in_date', v)} placeholder="اختياري" disabled={isLeaseLoading} maxDate={lease.lease_start_date ? new Date(lease.lease_start_date) : undefined} />
                    </div>
                    <div>
                      <FieldLabel required hint="يوم من الشهر (1-31)">يوم الدفع</FieldLabel>
                      <Input type="number" value={lease.payment_day} onChange={e => setL('payment_day', Number(e.target.value))} placeholder="1" min="1" max="31" dir="ltr" disabled={isLeaseLoading} className={leaseErrors.payment_day ? 'border-destructive' : ''} />
                      <FieldError error={leaseErrors.payment_day} />
                    </div>
                  </div>

                  {/* Pro-rata section */}
                  {showProrata && autoProrataCalc && (
                    <motion.div
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-4 p-3 bg-slate-100 border border-slate-200 rounded-lg space-y-3"
                    >
                      <div className="flex items-center gap-2">
                        <Calendar className="w-3.5 h-3.5 text-slate-600" />
                        <span className="text-xs font-semibold text-slate-700">حساب الدخول المبكر</span>
                      </div>
                      <label className="flex items-start gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={lease.prorata_waived}
                          onChange={e => setL('prorata_waived', e.target.checked)}
                          disabled={isLeaseLoading}
                          className="mt-0.5 rounded border-slate-300"
                        />
                        <span className="text-xs text-slate-700 leading-snug">
                          إعفاء من أجرة الأيام قبل بداية العقد (لا يُستوفى مبلغ الدخول المبكر)
                          <span className="block text-slate-500 mt-0.5">سيُنشأ إيصال بمبلغ صفر يوضح الأيام والمبلغ المرجعي المحسوب للسجل.</span>
                        </span>
                      </label>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <FieldLabel hint="الأيام بين تاريخ الدخول وبداية العقد">عدد الأيام</FieldLabel>
                          <Input
                            type="number"
                            value={lease.prorata_days || autoProrataCalc.days}
                            onChange={e => {
                              const d = e.target.value ? Number(e.target.value) : '';
                              setL('prorata_days', d);
                              if (!lease.prorata_waived && d && rentAmt) setL('prorata_amount', Math.round((rentAmt / 30) * Number(d) * 100) / 100);
                            }}
                            placeholder={String(autoProrataCalc.days)}
                            min="1" dir="ltr" disabled={isLeaseLoading}
                          />
                          <p className="text-xs text-slate-500 mt-0.5">محسوب: {autoProrataCalc.days} يوم</p>
                        </div>
                        <div>
                          <FieldLabel hint="المبلغ المحسوب تلقائياً">مبلغ الدخول المبكر</FieldLabel>
                          <FormattedCurrencyInput
                            value={lease.prorata_waived ? '' : (lease.prorata_amount || autoProrataCalc.amount)}
                            onChange={v => setL('prorata_amount', v)}
                            placeholder={String(autoProrataCalc.amount)}
                            disabled={isLeaseLoading || lease.prorata_waived}
                          />
                          <p className="text-xs text-slate-500 mt-0.5">
                            {lease.prorata_waived
                              ? `مرجعي: ${autoProrataCalc.amount.toLocaleString('en-US')} دينار (غير محصّل)`
                              : `محسوب: ${autoProrataCalc.amount.toLocaleString('en-US')} دينار`}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </SectionCard>

                {/* Status & notes */}
                <SectionCard icon={FileCheck} title="الحالة والملاحظات">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <FieldLabel>حالة العقد</FieldLabel>
                      <Select value={lease.status} onValueChange={v => setL('status', v)} disabled={isLeaseLoading}>
                        <SelectTrigger className="h-10 bg-white border-slate-200 text-slate-800"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {LEASE_STATUS.map(s => <SelectItem key={s.value} value={s.value}>{s.label_ar}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="col-span-2">
                      <FieldLabel>ملاحظات</FieldLabel>
                      <textarea
                        value={lease.notes_ar || lease.notes}
                        onChange={e => { setL('notes', e.target.value); setL('notes_ar', e.target.value); }}
                        rows={2}
                        placeholder="ملاحظات إضافية حول العقد (اختياري)..."
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-slate-800 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-slate-400/30 focus:border-slate-400 transition-all"
                        disabled={isLeaseLoading}
                      />
                    </div>
                  </div>
                </SectionCard>

                {/* API error */}
                {createLeaseMutation.isError && (
                  <p className="text-sm text-red-600 text-center">
                    حدث خطأ أثناء إنشاء العقد
                  </p>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-t border-slate-200 bg-slate-50">
          {step === 1 ? (
            <>
              <Button variant="outline" onClick={handleClose} disabled={isTenantLoading} className="min-w-[90px] border-slate-300 text-slate-700 hover:bg-slate-100">
                إلغاء
              </Button>
              <Button onClick={handleNextStep} disabled={isTenantLoading} loading={isTenantLoading} className="min-w-[140px] gap-2 bg-slate-700 hover:bg-slate-800 text-white">
                التالي: تفاصيل العقد
                <ChevronLeft className="w-4 h-4" />
              </Button>
            </>
          ) : (
            <>
              <Button
                variant="outline"
                onClick={() => setStep(1)}
                disabled={isLeaseLoading}
                className="min-w-[90px] gap-2 border-slate-300 text-slate-700 hover:bg-slate-100"
              >
                <ChevronRight className="w-4 h-4" />
                السابق
              </Button>
              <Button onClick={handleCreateLease} disabled={isLeaseLoading} loading={isLeaseLoading} className="min-w-[140px] bg-slate-700 hover:bg-slate-800 text-white">
                إنشاء العقد
              </Button>
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
}
