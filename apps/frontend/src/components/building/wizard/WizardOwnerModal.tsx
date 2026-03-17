'use client';

import { useState, useRef, useCallback } from 'react';
import { X, User, Eye, EyeOff, SquareStack, Paperclip, Upload, Trash2 } from 'lucide-react';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { WizardOwnerWithArea, OwnerDocument } from '../../../types/wizard';

interface WizardOwnerModalProps {
  onAdd: (owner: WizardOwnerWithArea) => void;
  onClose: () => void;
  totalAreaSqm: number;
  allocatedAreaSqm: number;
  /** Edit mode: prefilled owner and replace callback */
  initialOwner?: WizardOwnerWithArea;
  editIndex?: number;
  onReplace?: (index: number, owner: WizardOwnerWithArea) => void;
}

export default function WizardOwnerModal({
  onAdd,
  onClose,
  totalAreaSqm,
  allocatedAreaSqm,
  initialOwner,
  editIndex = -1,
  onReplace,
}: WizardOwnerModalProps) {
  const isEditMode = editIndex >= 0 && !!initialOwner && !!onReplace;
  const remainingArea = totalAreaSqm - allocatedAreaSqm;
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    name: initialOwner?.name ?? '',
    phone: initialOwner?.phone ?? '',
    national_id: initialOwner?.national_id ?? '',
    username: initialOwner?.username ?? '',
    password: '',
    confirmPassword: '',
    area_sqm: initialOwner ? String(initialOwner.area_sqm) : '',
    is_visible: initialOwner?.is_visible ?? true,
  });

  const [documents, setDocuments] = useState<OwnerDocument[]>(initialOwner?.documents ?? []);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const sharePercentage =
    totalAreaSqm > 0 && parseFloat(formData.area_sqm) > 0
      ? ((parseFloat(formData.area_sqm) / totalAreaSqm) * 100).toFixed(1)
      : '0';

  // ── Document handlers ──────────────────────────────────────────────────────
  const handleDocumentFiles = useCallback((files: FileList | null) => {
    if (!files) return;
    Array.from(files).forEach(file => {
      if (file.size > 10 * 1024 * 1024) return; // skip >10 MB
      const reader = new FileReader();
      reader.onload = (e) => {
        const data = e.target?.result as string;
        setDocuments(prev => [...prev, { name: file.name, data, mime_type: file.type }]);
      };
      reader.readAsDataURL(file);
    });
    // Reset input so same file can be re-selected
    if (fileInputRef.current) fileInputRef.current.value = '';
  }, []);

  const removeDocument = (idx: number) => {
    setDocuments(prev => prev.filter((_, i) => i !== idx));
  };

  // ── Validation ─────────────────────────────────────────────────────────────
  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) newErrors.name = 'الاسم مطلوب';
    if (!formData.username.trim()) newErrors.username = 'اسم المستخدم مطلوب';
    if (!isEditMode) {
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

    const area = parseFloat(formData.area_sqm);
    if (!formData.area_sqm || isNaN(area) || area <= 0) {
      newErrors.area_sqm = 'المساحة يجب أن تكون أكبر من صفر';
    } else if (area > remainingArea && !isEditMode) {
      newErrors.area_sqm = `المساحة تتجاوز المتاح (${remainingArea.toFixed(2)} م²)`;
    } else if (isEditMode) {
      const otherAllocated = initialOwner
        ? allocatedAreaSqm - (Number(initialOwner.area_sqm) || 0)
        : allocatedAreaSqm;
      if (area > totalAreaSqm - otherAllocated) {
        newErrors.area_sqm = `المساحة تتجاوز المتاح`;
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;

    const password = isEditMode && !formData.password
      ? (initialOwner?.password ?? '')
      : formData.password;

    const owner: WizardOwnerWithArea = {
      ...(initialOwner?.id && { id: initialOwner.id }),
      name: formData.name.trim(),
      phone: formData.phone.trim() || undefined,
      national_id: formData.national_id.trim() || undefined,
      username: formData.username.trim(),
      password,
      area_sqm: parseFloat(formData.area_sqm),
      is_visible: formData.is_visible,
      documents,
    };

    if (isEditMode && onReplace) {
      onReplace(editIndex, owner);
    } else {
      onAdd(owner);
    }
  };

  const handleChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }));
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg" dir="rtl">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
              <User className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">{isEditMode ? 'تعديل المالك' : 'إضافة مالك'}</h2>
              <p className="text-sm text-gray-500">
                متبقي: <span className="font-semibold text-primary">{remainingArea.toFixed(2)} م²</span>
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

        {/* Body */}
        <div className="p-6 space-y-4 max-h-[65vh] overflow-y-auto">

          {/* Owner Info */}
          <div className="bg-gray-50 rounded-xl p-4 space-y-4">
            <h3 className="text-sm font-bold text-gray-700 flex items-center gap-2">
              <User className="w-4 h-4 text-primary" />
              بيانات المالك
            </h3>

            <Input
              label="الاسم الكامل *"
              value={formData.name}
              onChange={e => handleChange('name', e.target.value)}
              placeholder="أدخل الاسم الكامل"
              error={errors.name}
            />

            <Input
              label="رقم الهاتف"
              value={formData.phone}
              onChange={e => handleChange('phone', e.target.value)}
              placeholder="أدخل رقم الهاتف"
            />

            <Input
              label="رقم الهوية الوطنية"
              value={formData.national_id}
              onChange={e => handleChange('national_id', e.target.value)}
              placeholder="أدخل رقم الهوية"
            />

            <Input
              label="اسم المستخدم / البريد الإلكتروني *"
              value={formData.username}
              onChange={e => handleChange('username', e.target.value)}
              placeholder="أدخل اسم المستخدم أو البريد الإلكتروني"
              error={errors.username}
            />

            <Input
              label={isEditMode ? 'كلمة المرور (اتركها فارغة للإبقاء)' : 'كلمة المرور *'}
              type="password"
              autoComplete={isEditMode ? 'off' : 'new-password'}
              value={formData.password}
              onChange={e => handleChange('password', e.target.value)}
              placeholder={isEditMode ? 'اتركها فارغة للإبقاء' : '6 أحرف على الأقل'}
              error={errors.password}
            />

            <Input
              label={isEditMode ? 'تأكيد كلمة المرور' : 'تأكيد كلمة المرور *'}
              type="password"
              autoComplete={isEditMode ? 'off' : 'new-password'}
              value={formData.confirmPassword}
              onChange={e => handleChange('confirmPassword', e.target.value)}
              placeholder="أعد إدخال كلمة المرور"
              error={errors.confirmPassword}
            />
          </div>

          {/* Identity Documents */}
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
              onChange={e => handleDocumentFiles(e.target.files)}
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

          {/* Area Share */}
          <div className="bg-blue-50 rounded-xl p-4 space-y-3">
            <h3 className="text-sm font-bold text-gray-700 flex items-center gap-2">
              <SquareStack className="w-4 h-4 text-blue-600" />
              حصة المساحة في هذا المبنى
            </h3>

            <Input
              label="المساحة المخصصة (م²) *"
              type="number"
              min="0.01"
              max={remainingArea}
              step="0.01"
              value={formData.area_sqm}
              onChange={e => handleChange('area_sqm', e.target.value)}
              placeholder={`الحد الأقصى: ${remainingArea.toFixed(2)} م²`}
              error={errors.area_sqm}
            />

            {parseFloat(formData.area_sqm) > 0 && (
              <div className="flex items-center justify-between bg-white rounded-lg px-3 py-2 text-sm">
                <span className="text-gray-600">نسبة الحصة</span>
                <span className="font-bold text-blue-600">{sharePercentage}%</span>
              </div>
            )}

            <div className="flex items-center justify-between bg-white rounded-lg px-3 py-2">
              <div>
                <p className="text-sm font-medium text-gray-700">إظهار هذا المالك في القوائم</p>
                <p className="text-xs text-gray-500">يمكن إخفاؤه لاحقاً مع احتساب حصته</p>
              </div>
              <button
                type="button"
                onClick={() => handleChange('is_visible', !formData.is_visible)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  formData.is_visible
                    ? 'bg-green-100 text-green-700 hover:bg-green-200'
                    : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                }`}
              >
                {formData.is_visible ? (
                  <>
                    <Eye className="w-4 h-4" />
                    ظاهر
                  </>
                ) : (
                  <>
                    <EyeOff className="w-4 h-4" />
                    مخفي
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-200">
          <Button variant="outline" onClick={onClose}>
            إلغاء
          </Button>
          <Button onClick={handleSubmit}>
            {isEditMode ? 'حفظ التعديلات' : 'إضافة المالك'}
          </Button>
        </div>
      </div>
    </div>
  );
}
