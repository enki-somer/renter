'use client';

import { useState, useRef, useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import { X, User, Paperclip, Upload, Trash2, Users, Plus, Check, DollarSign, Building2 } from 'lucide-react';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { WizardCollector, WizardCollectorNew, OwnerDocument } from '../../../types/wizard';
import { collectorApi } from '../../../lib/api';

const formatSalary = (raw: string): string => {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '';
  return parseInt(digits, 10).toLocaleString('en-US');
};

const parseSalary = (s: string): number => {
  const digits = (s ?? '').replace(/\D/g, '');
  return digits ? parseInt(digits, 10) : 0;
};

type Mode = 'create' | 'choose';

interface WizardCollectorModalProps {
  onAdd: (collector: WizardCollector) => void;
  onClose: () => void;
  /** Edit mode: prefilled data and update callback */
  initialData?: {
    name: string;
    phone?: string;
    username?: string;
    national_id?: string;
    documents?: OwnerDocument[];
    assignments?: Array<{ building_id: string; building_name_ar?: string; monthly_salary: number }>;
  };
  collectorId?: string;
  onUpdate?: (id: string, data: {
    name?: string;
    phone?: string;
    username?: string;
    national_id?: string;
    documents?: OwnerDocument[];
    assignmentUpdates?: Array<{ buildingId: string; monthly_salary: number }>;
  }) => void;
  /** Wizard edit: replace collector in wizard state */
  initialCollector?: WizardCollector;
  editIndex?: number;
  onReplace?: (index: number, collector: WizardCollector) => void;
}

export default function WizardCollectorModal({ onAdd, onClose, initialData, collectorId, onUpdate, initialCollector, editIndex = -1, onReplace }: WizardCollectorModalProps) {
  const isApiEditMode = !!(collectorId && initialData && onUpdate);
  const isWizardEditMode = editIndex >= 0 && !!initialCollector && !!onReplace;
  const isEditMode = isApiEditMode || isWizardEditMode;
  const [mode, setMode] = useState<Mode>('create');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const initFromCollector = () => {
    if (initialCollector?.type === 'new') {
      const c = initialCollector;
      return {
        name: c.name ?? '',
        phone: c.phone ?? '',
        username: c.username ?? '',
        password: '',
        confirmPassword: '',
        national_id: c.national_id ?? '',
        monthly_salary: c.monthly_salary ? String(c.monthly_salary) : '',
      };
    }
    if (initialCollector?.type === 'existing') {
      const c = initialCollector;
      return {
        name: c.name ?? '',
        phone: '',
        username: c.username ?? '',
        password: '',
        confirmPassword: '',
        national_id: '',
        monthly_salary: c.monthly_salary ? String(c.monthly_salary) : '',
      };
    }
    return {
      name: initialData?.name ?? '',
      phone: initialData?.phone ?? '',
      username: initialData?.username ?? '',
      password: '',
      confirmPassword: '',
      national_id: initialData?.national_id ?? '',
      monthly_salary: '',
    };
  };

  const [formData, setFormData] = useState(initFromCollector);
  const [existingSalary, setExistingSalary] = useState(
    initialCollector?.type === 'existing' && initialCollector.monthly_salary
      ? String(initialCollector.monthly_salary)
      : ''
  );

  const [documents, setDocuments] = useState<OwnerDocument[]>(
    (initialCollector?.type === 'new' ? initialCollector.documents : initialData?.documents) ?? []
  );
  const [assignmentSalaries, setAssignmentSalaries] = useState<Record<string, string>>(
    () => (initialData?.assignments ?? []).reduce((acc, a) => {
      const val = a.monthly_salary;
      acc[a.building_id] = (val != null && !isNaN(Number(val)) && Number(val) >= 0)
        ? String(Math.floor(Number(val)))
        : '';
      return acc;
    }, {} as Record<string, string>)
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [searchTerm, setSearchTerm] = useState('');

  const { data: collectors = [], isLoading: loadingCollectors } = useQuery({
    queryKey: ['collectors'],
    queryFn: () => collectorApi.getAll(),
  });

  const filteredCollectors = searchTerm.trim()
    ? collectors.filter(
        (c) =>
          c.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          c.username?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : collectors;

  const handleDocumentFiles = useCallback((files: FileList | null) => {
    if (!files) return;
    Array.from(files).forEach((file) => {
      if (file.size > 10 * 1024 * 1024) return;
      const reader = new FileReader();
      reader.onload = (e) => {
        const data = e.target?.result as string;
        setDocuments((prev) => [...prev, { name: file.name, data, mime_type: file.type }]);
      };
      reader.readAsDataURL(file);
    });
    if (fileInputRef.current) fileInputRef.current.value = '';
  }, []);

  const removeDocument = (idx: number) => {
    setDocuments((prev) => prev.filter((_, i) => i !== idx));
  };

  const validateCreate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!formData.name.trim()) newErrors.name = 'الاسم مطلوب';
    if (!formData.username.trim()) newErrors.username = 'اسم المستخدم مطلوب';
    if (!isWizardEditMode) {
      if (!formData.password) {
        newErrors.password = 'كلمة المرور مطلوبة';
      } else if (formData.password.length < 6) {
        newErrors.password = 'كلمة المرور يجب أن تكون 6 أحرف على الأقل';
      }
      if (formData.password !== formData.confirmPassword) {
        newErrors.confirmPassword = 'كلمة المرور غير متطابقة';
      }
    } else if (formData.password && formData.password.length < 6) {
      newErrors.password = 'كلمة المرور يجب أن تكون 6 أحرف على الأقل';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'كلمة المرور غير متطابقة';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmitCreate = () => {
    if (!validateCreate()) return;
    const salary = parseSalary(formData.monthly_salary);
    const password = isWizardEditMode && !formData.password ? '' : formData.password;
    const newCollector: WizardCollectorNew = {
      type: 'new',
      name: formData.name.trim(),
      phone: formData.phone.trim() || undefined,
      username: formData.username.trim(),
      password,
      national_id: formData.national_id.trim() || undefined,
      documents,
      monthly_salary: formData.monthly_salary && salary > 0 ? salary : undefined,
    };
    if (isWizardEditMode && onReplace) {
      onReplace(editIndex, newCollector);
      onClose();
    } else {
      onAdd(newCollector);
    }
  };

  const handleSubmitWizardEditExisting = () => {
    if (initialCollector?.type !== 'existing' || !onReplace) return;
    const salary = parseSalary(existingSalary);
    onReplace(editIndex, {
      ...initialCollector,
      monthly_salary: existingSalary && salary > 0 ? salary : undefined,
    });
    onClose();
  };

  const handleSelectExisting = (collector: { id: string; name?: string; username?: string }) => {
    const salary = parseSalary(existingSalary);
    onAdd({
      type: 'existing',
      collector_id: collector.id,
      name: collector.name,
      username: collector.username,
      monthly_salary: existingSalary && salary > 0 ? salary : undefined,
    });
  };

  const validateEdit = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!formData.name.trim()) newErrors.name = 'الاسم مطلوب';
    if (!formData.username?.trim()) newErrors.username = 'اسم المستخدم مطلوب';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmitEdit = () => {
    if (!validateEdit() || !collectorId || !onUpdate) return;
    const assignmentUpdates = (initialData?.assignments ?? [])
      .map((a) => {
        const val = assignmentSalaries[a.building_id];
        const num = parseSalary(val ?? '');
        if (val !== undefined && val !== '' && num >= 0) {
          return { buildingId: a.building_id, monthly_salary: num };
        }
        return null;
      })
      .filter((u): u is { buildingId: string; monthly_salary: number } => u !== null);
    onUpdate(collectorId, {
      name: formData.name.trim(),
      phone: formData.phone.trim() || undefined,
      username: formData.username?.trim() || undefined,
      national_id: formData.national_id.trim() || undefined,
      documents,
      assignmentUpdates: assignmentUpdates.length > 0 ? assignmentUpdates : undefined,
    });
    onClose();
  };

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto" dir="rtl">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
              <Users className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">{isEditMode ? 'تعديل المحصل' : 'إضافة محصل'}</h2>
              <p className="text-sm text-gray-500">
                {isEditMode ? 'تعديل بيانات المحصل' : 'إنشاء محصل جديد أو اختيار من الموجودين'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg hover:bg-gray-100 flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4 text-gray-500" />
          </button>
        </div>

        {isApiEditMode ? (
          /* API Edit mode body */
          <div className="p-6 space-y-4">
            <div className="bg-gray-50 rounded-xl p-4 space-y-4">
              <h3 className="text-sm font-bold text-gray-700 flex items-center gap-2">
                <User className="w-4 h-4 text-primary" />
                بيانات المحصل
              </h3>
              <Input
                label="الاسم الكامل *"
                value={formData.name}
                onChange={(e) => handleChange('name', e.target.value)}
                placeholder="أدخل الاسم الكامل"
                error={errors.name}
              />
              <Input
                label="رقم الهاتف"
                value={formData.phone}
                onChange={(e) => handleChange('phone', e.target.value)}
                placeholder="أدخل رقم الهاتف"
              />
              <Input
                label="رقم الهوية / الإقامة"
                value={formData.national_id}
                onChange={(e) => handleChange('national_id', e.target.value)}
                placeholder="اختياري"
              />
              <Input
                label="اسم المستخدم / البريد الإلكتروني *"
                value={formData.username}
                onChange={(e) => handleChange('username', e.target.value)}
                placeholder="أدخل اسم المستخدم أو البريد الإلكتروني"
                error={errors.username}
              />
            </div>

            {initialData?.assignments && initialData.assignments.length > 0 && (
              <div className="bg-green-50 rounded-xl p-4 space-y-3 border border-green-100">
                <h3 className="text-sm font-bold text-gray-700 flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-green-600" />
                  الراتب الشهري لكل مبنى
                </h3>
                {initialData.assignments.map((a) => (
                  <div key={a.building_id} className="flex items-center gap-2">
                    <div className="flex items-center gap-1.5 min-w-0 flex-1">
                      <Building2 className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                      <span className="text-xs text-gray-600 truncate">{a.building_name_ar || a.building_id}</span>
                    </div>
                    <div className="relative w-32 shrink-0">
                      <DollarSign className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
                      <input
                        type="text"
                        inputMode="numeric"
                        value={formatSalary(assignmentSalaries[a.building_id] ?? '')}
                        onChange={(e) => setAssignmentSalaries((prev) => ({ ...prev, [a.building_id]: e.target.value.replace(/\D/g, '') }))}
                        onWheel={(e) => (e.target as HTMLInputElement).blur()}
                        placeholder="0"
                        className="w-full pr-8 pl-3 py-2 text-sm text-right text-gray-900 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                      />
                    </div>
                  </div>
                ))}
                <div className="flex items-center justify-between pt-2 mt-2 border-t border-green-200">
                  <span className="text-sm font-bold text-gray-700"> الراتب الإجمالي الشهري  </span>
                  <span className="text-base font-bold text-green-700">
                    {formatSalary(
                      String(
                        initialData.assignments.reduce(
                          (sum, a) => sum + parseSalary(assignmentSalaries[a.building_id] ?? ''),
                          0
                        )
                      )
                    )}{' '}
                    د.ع
                  </span>
                </div>
              </div>
            )}

            <div className="bg-gray-50 rounded-xl p-4 space-y-3">
              <h3 className="text-sm font-bold text-gray-700 flex items-center gap-2">
                <Paperclip className="w-4 h-4 text-primary" />
                وثائق الهوية (اختياري)
              </h3>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/*,application/pdf"
                className="hidden"
                onChange={(e) => handleDocumentFiles(e.target.files)}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full flex items-center justify-center gap-2 py-3 border-2 border-dashed border-gray-300 rounded-xl text-sm text-gray-500 hover:border-primary/50 hover:text-primary transition-all"
              >
                <Upload className="w-4 h-4" />
                رفع هوية، جواز سفر أو وثائق أخرى
              </button>
              {documents.length > 0 && (
                <div className="space-y-2">
                  {documents.map((doc, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-white border border-gray-200"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <Paperclip className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                        <span className="text-xs text-gray-700 truncate">{doc.name}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeDocument(idx)}
                        className="text-gray-400 hover:text-red-500 transition-colors shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          <>
        {/* Mode Tabs - hide when wizard edit new */}
        {!isWizardEditMode && (
        <div className="flex border-b border-gray-200">
          <button
            type="button"
            onClick={() => setMode('create')}
            className={`flex-1 py-3 px-4 text-sm font-medium transition-colors ${
              mode === 'create'
                ? 'border-b-2 border-primary text-primary'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <Plus className="w-4 h-4 inline ml-1" />
            إنشاء جديد
          </button>
          <button
            type="button"
            onClick={() => setMode('choose')}
            className={`flex-1 py-3 px-4 text-sm font-medium transition-colors ${
              mode === 'choose'
                ? 'border-b-2 border-primary text-primary'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <Users className="w-4 h-4 inline ml-1" />
            اختيار من الموجودين
          </button>
        </div>
        )}

        {/* Body */}
        <div className="p-6 space-y-4 max-h-[65vh] overflow-y-auto">
          {(mode === 'create' || (isWizardEditMode && (initialCollector?.type === 'new' || initialCollector?.type === 'existing'))) ? (
            <>
              <div className="bg-gray-50 rounded-xl p-4 space-y-4">
                <h3 className="text-sm font-bold text-gray-700 flex items-center gap-2">
                  <User className="w-4 h-4 text-primary" />
                  بيانات المحصل
                </h3>

                <Input
                  label="الاسم الكامل *"
                  value={formData.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                  placeholder="أدخل الاسم الكامل"
                  error={errors.name}
                />

                <Input
                  label="رقم الهاتف"
                  value={formData.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                  placeholder="أدخل رقم الهاتف"
                />

                <Input
                  label="رقم الهوية / الإقامة"
                  value={formData.national_id}
                  onChange={(e) => handleChange('national_id', e.target.value)}
                  placeholder="اختياري"
                />

                <Input
                  label="اسم المستخدم / البريد الإلكتروني *"
                  value={formData.username}
                  onChange={(e) => handleChange('username', e.target.value)}
                  placeholder="أدخل اسم المستخدم أو البريد الإلكتروني"
                  error={errors.username}
                />

                <Input
                  label={isWizardEditMode && initialCollector?.type === 'existing' ? 'كلمة المرور (اتركها فارغة للإبقاء)' : 'كلمة المرور *'}
                  type="password"
                  autoComplete={isWizardEditMode && initialCollector?.type === 'existing' ? 'off' : 'new-password'}
                  value={formData.password}
                  onChange={(e) => handleChange('password', e.target.value)}
                  placeholder={isWizardEditMode && initialCollector?.type === 'existing' ? 'اتركها فارغة للإبقاء' : '6 أحرف على الأقل'}
                  error={errors.password}
                />

                <Input
                  label={isWizardEditMode && initialCollector?.type === 'existing' ? 'تأكيد كلمة المرور (اتركها فارغة للإبقاء)' : 'تأكيد كلمة المرور *'}
                  type="password"
                  autoComplete={isWizardEditMode && initialCollector?.type === 'existing' ? 'off' : 'new-password'}
                  value={formData.confirmPassword}
                  onChange={(e) => handleChange('confirmPassword', e.target.value)}
                  placeholder={isWizardEditMode && initialCollector?.type === 'existing' ? 'اتركها فارغة للإبقاء' : 'أعد إدخال كلمة المرور'}
                  error={errors.confirmPassword}
                />
              </div>

              <div className="bg-gray-50 rounded-xl p-4 space-y-3">
                <h3 className="text-sm font-bold text-gray-700 flex items-center gap-2">
                  <Paperclip className="w-4 h-4 text-primary" />
                  وثائق الهوية (اختياري)
                </h3>

                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept="image/*,application/pdf"
                  className="hidden"
                  onChange={(e) => handleDocumentFiles(e.target.files)}
                />

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full flex items-center justify-center gap-2 py-3 border-2 border-dashed border-gray-300 rounded-xl text-sm text-gray-500 hover:border-primary/50 hover:text-primary transition-all"
                >
                  <Upload className="w-4 h-4" />
                  رفع هوية، جواز سفر أو وثائق أخرى
                </button>

                {documents.length > 0 && (
                  <div className="space-y-2">
                    {documents.map((doc, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-white border border-gray-200"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <Paperclip className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                          <span className="text-xs text-gray-700 truncate">{doc.name}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeDocument(idx)}
                          className="text-gray-400 hover:text-red-500 transition-colors shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Monthly Salary — shared for both create and existing */}
              <div className="bg-green-50 rounded-xl p-4 space-y-2 border border-green-100">
                <h3 className="text-sm font-bold text-gray-700 flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-green-600" />
                  الراتب الشهري <span className="font-normal text-gray-400">(اختياري)</span>
                </h3>
                <p className="text-xs text-gray-500">إذا كان المحصل يتقاضى راتباً ثابتاً من هذا المبنى، أدخله هنا ليُخصم من حصة الملاك</p>
                <div className="relative">
                  <DollarSign className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    inputMode="numeric"
                    value={formatSalary(isWizardEditMode && initialCollector?.type === 'existing' ? existingSalary : formData.monthly_salary)}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, '');
                      if (isWizardEditMode && initialCollector?.type === 'existing') {
                        setExistingSalary(val);
                      } else {
                        handleChange('monthly_salary', val);
                      }
                    }}
                    onWheel={(e) => (e.target as HTMLInputElement).blur()}
                    placeholder="0"
                    className="w-full pr-9 pl-3 py-2 border border-gray-300 rounded-lg text-sm text-right focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>
              </div>
            </>
          ) : (
            <div className="space-y-3">
              {/* Salary for existing collector */}
              <div className="bg-green-50 rounded-xl p-4 space-y-2 border border-green-100">
                <h3 className="text-sm font-bold text-gray-700 flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-green-600" />
                  الراتب الشهري <span className="font-normal text-gray-400">(اختياري)</span>
                </h3>
                <p className="text-xs text-gray-500">إذا كان المحصل يتقاضى راتباً من هذا المبنى، أدخله ليُخصم من حصة الملاك</p>
                <div className="relative">
                  <DollarSign className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    inputMode="numeric"
                    value={formatSalary(existingSalary)}
                    onChange={(e) => setExistingSalary(e.target.value.replace(/\D/g, ''))}
                    onWheel={(e) => (e.target as HTMLInputElement).blur()}
                    placeholder="0"
                    className="w-full pr-9 pl-3 py-2 border border-gray-300 rounded-lg text-sm text-right focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>
              </div>

              <Input
                placeholder="بحث بالاسم أو اسم المستخدم..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              {loadingCollectors ? (
                <p className="text-center py-3 text-gray-500 text-sm">جاري التحميل...</p>
              ) : filteredCollectors.length === 0 ? (
                <p className="text-center py-3 text-gray-500 text-sm">لا يوجد محصلون</p>
              ) : (
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {filteredCollectors.map((collector) => (
                    <button
                      key={collector.id}
                      type="button"
                      onClick={() => handleSelectExisting(collector)}
                      className="w-full flex items-center gap-3 p-3 rounded-lg border-2 border-gray-200 hover:border-primary/40 hover:bg-primary/5 transition-all text-right"
                    >
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                        <Users className="w-4 h-4 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-sm truncate">{collector.name}</p>
                        <p className="text-xs text-gray-500 truncate">{collector.username}</p>
                      </div>
                      <Check className="w-5 h-5 text-primary shrink-0" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
          </>
        )}

        {/* Footer */}
        <div className="flex justify-end gap-3 p-6 border-t border-gray-200">
          <Button variant="outline" onClick={onClose}>
            إلغاء
          </Button>
          {isWizardEditMode && initialCollector?.type === 'existing' ? (
            <Button onClick={handleSubmitWizardEditExisting}>حفظ التعديلات</Button>
          ) : isApiEditMode ? (
            <Button onClick={handleSubmitEdit}>حفظ التعديلات</Button>
          ) : mode === 'create' || (isWizardEditMode && initialCollector?.type === 'new') ? (
            <Button onClick={handleSubmitCreate}>{isWizardEditMode ? 'حفظ التعديلات' : 'إضافة المحصل'}</Button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
