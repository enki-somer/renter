'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { X, User, Paperclip, Upload, Trash2, Eye, EyeOff, Building2 } from 'lucide-react';
import { ownerApi } from '../../lib/api';
import { Owner, OwnerBuilding } from '../../types';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { toast } from 'sonner';

interface OwnerFormModalProps {
  owner?: Owner;
  onClose: () => void;
  onSuccess?: () => void;
}

export default function OwnerFormModal({ owner, onClose, onSuccess }: OwnerFormModalProps) {
  const queryClient = useQueryClient();
  const isEditing = !!owner;
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    name: owner?.name || '',
    phone: owner?.phone || '',
    national_id: owner?.national_id || '',
    username: owner?.username || '',
    password: '',
    confirmPassword: '',
    status: owner?.status || 'active' as 'active' | 'inactive',
  });

  const [documents, setDocuments] = useState<{ name: string; data: string; mime_type: string }[]>(
    owner?.documents || []
  );
  const [buildingVisibility, setBuildingVisibility] = useState<Record<string, boolean>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (owner) {
      setFormData({
        name: owner.name || '',
        phone: owner.phone || '',
        national_id: owner.national_id || '',
        username: owner.username || '',
        password: '',
        confirmPassword: '',
        status: owner.status || 'active',
      });
      setDocuments(owner.documents || []);
      const vis: Record<string, boolean> = {};
      (owner.owner_buildings || []).forEach((ob: OwnerBuilding) => {
        vis[ob.building.id] = ob.is_visible !== false;
      });
      setBuildingVisibility(vis);
    }
  }, [owner]);

  const parseBackendError = (error: any): { field?: string; message: string } => {
    const errorData = error.response?.data;
    const errorMessage = errorData?.message_ar || errorData?.message || error.message || '';
    const errorText = errorMessage.toLowerCase();
    const errorField = errorData?.error || '';

    if (errorData?.data && Array.isArray(errorData.data)) {
      for (const ve of errorData.data) {
        const field = ve.param;
        if (field === 'name') return { field: 'name', message: 'الاسم مطلوب' };
        if (field === 'username') {
          if (ve.msg?.toLowerCase().includes('already') || ve.msg?.toLowerCase().includes('exists')) {
            return { field: 'username', message: 'اسم المستخدم أو البريد الإلكتروني مستخدم بالفعل.' };
          }
          return { field: 'username', message: 'اسم المستخدم مطلوب' };
        }
        if (field === 'password') return { field: 'password', message: 'كلمة المرور يجب أن تكون 6 أحرف على الأقل' };
      }
      return { message: 'بيانات الإدخال غير صحيحة.' };
    }

    if (errorText.includes('duplicate') || errorText.includes('unique') || errorField.includes('email_or_phone')) {
      return { field: 'username', message: 'اسم المستخدم أو البريد الإلكتروني مستخدم بالفعل.' };
    }

    if (error.response?.status === 400) {
      return { message: errorData?.message_ar || 'بيانات الإدخال غير صحيحة.' };
    }
    if (!error.response) return { message: 'فشل الاتصال بالخادم.' };
    if (error.response?.status >= 500) return { message: 'حدث خطأ في الخادم.' };
    return { message: errorData?.message_ar || 'حدث خطأ أثناء العملية.' };
  };

  const createMutation = useMutation({
    mutationFn: (data: Parameters<typeof ownerApi.create>[0]) => ownerApi.create(data),
    throwOnError: false,
    retry: false,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['owners'] });
      toast.success('تم إنشاء المالك بنجاح');
      onSuccess?.();
      onClose();
    },
    onError: (error: any) => {
      const parsed = parseBackendError(error);
      if (parsed.field) setErrors(prev => ({ ...prev, [parsed.field!]: parsed.message }));
      toast.error(parsed.message);
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data, visibilityUpdates }: {
      id: string;
      data: any;
      visibilityUpdates?: { buildingId: string; areaSqm: number; isVisible: boolean }[];
    }) => {
      await ownerApi.update(id, data);
      for (const u of visibilityUpdates || []) {
        await ownerApi.updateBuildingArea(id, u.buildingId, u.areaSqm, u.isVisible);
      }
    },
    throwOnError: false,
    retry: false,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['owners'] });
      if (owner) queryClient.invalidateQueries({ queryKey: ['owners', owner.id] });
      toast.success('تم تحديث المالك بنجاح');
      onSuccess?.();
      onClose();
    },
    onError: (error: any) => {
      const parsed = parseBackendError(error);
      if (parsed.field) setErrors(prev => ({ ...prev, [parsed.field!]: parsed.message }));
      toast.error(parsed.message);
    },
  });

  const handleChange = (field: string, value: string | 'active' | 'inactive') => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }));
  };

  const handleDocumentFiles = useCallback((files: FileList | null) => {
    if (!files) return;
    Array.from(files).forEach(file => {
      if (file.size > 10 * 1024 * 1024) return;
      const reader = new FileReader();
      reader.onload = (e) => {
        const data = e.target?.result as string;
        setDocuments(prev => [...prev, { name: file.name, data, mime_type: file.type }]);
      };
      reader.readAsDataURL(file);
    });
    if (fileInputRef.current) fileInputRef.current.value = '';
  }, []);

  const removeDocument = (idx: number) => setDocuments(prev => prev.filter((_, i) => i !== idx));

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!formData.name.trim()) newErrors.name = 'الاسم مطلوب';
    if (!formData.username.trim()) newErrors.username = 'اسم المستخدم مطلوب';
    if (!isEditing && !formData.password) newErrors.password = 'كلمة المرور مطلوبة';
    else if (formData.password && formData.password.length < 6) newErrors.password = 'كلمة المرور يجب أن تكون 6 أحرف على الأقل';
    if (formData.password && formData.password !== formData.confirmPassword) newErrors.confirmPassword = 'كلمة المرور غير متطابقة';
    if (formData.phone && !/^[\d\s\-\+\(\)]+$/.test(formData.phone.trim())) newErrors.phone = 'رقم الهاتف غير صحيح';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    if (!validate()) return;

    if (isEditing && owner) {
      const updateData: any = {
        name: formData.name.trim(),
        phone: formData.phone.trim() || undefined,
        national_id: formData.national_id.trim() || undefined,
        username: formData.username.trim(),
        status: formData.status,
        documents,
      };
      if (formData.password) updateData.password = formData.password;
      const visibilityUpdates: { buildingId: string; areaSqm: number; isVisible: boolean }[] = [];
      for (const ob of owner.owner_buildings || []) {
        const bid = ob.building.id;
        const newVis = buildingVisibility[bid] !== false;
        const oldVis = ob.is_visible !== false;
        if (newVis !== oldVis) {
          visibilityUpdates.push({ buildingId: bid, areaSqm: Number(ob.owner_area_sqm), isVisible: newVis });
        }
      }
      updateMutation.mutate({ id: owner.id, data: updateData, visibilityUpdates });
    } else {
      createMutation.mutate({
        name: formData.name.trim(),
        username: formData.username.trim(),
        password: formData.password,
        phone: formData.phone.trim() || undefined,
        national_id: formData.national_id.trim() || undefined,
        documents: documents.length > 0 ? documents : undefined,
      });
    }
  };

  const isLoading = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className={`bg-white rounded-2xl shadow-2xl w-full ${owner?.owner_buildings && owner.owner_buildings.length > 0 ? 'max-w-xl' : 'max-w-lg'}`} dir="rtl">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
              <User className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                {isEditing ? 'تعديل المالك' : 'إضافة مالك جديد'}
              </h2>
              {isEditing && owner && (
                <p className="text-sm text-gray-500">
                  تعديل بيانات: <span className="font-semibold text-primary">{owner.name}</span>
                </p>
              )}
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
        <form onSubmit={handleSubmit} className="flex flex-col">
          <div className="p-6 space-y-4 max-h-[65vh] overflow-y-auto">
          {/* Owner Info - same as WizardOwnerModal */}
          <div className="bg-gray-50 rounded-xl p-4 space-y-4">
            <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2">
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
              error={errors.phone}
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

            {!isEditing && (
              <>
                <Input
                  label="كلمة المرور *"
                  type="password"
                  value={formData.password}
                  onChange={e => handleChange('password', e.target.value)}
                  placeholder="6 أحرف على الأقل"
                  error={errors.password}
                />
                <Input
                  label="تأكيد كلمة المرور *"
                  type="password"
                  value={formData.confirmPassword}
                  onChange={e => handleChange('confirmPassword', e.target.value)}
                  placeholder="أعد إدخال كلمة المرور"
                  error={errors.confirmPassword}
                />
              </>
            )}

            {isEditing && (
              <div>
                <label className="block text-sm font-medium text-gray-900 mb-2">كلمة المرور الجديدة (اختياري)</label>
                <Input
                  type="password"
                  value={formData.password}
                  onChange={e => handleChange('password', e.target.value)}
                  placeholder="اتركه فارغاً إذا لم تريد تغيير كلمة المرور"
                  error={errors.password}
                />
                {formData.password && (
                  <div className="mt-3">
                    <Input
                      label="تأكيد كلمة المرور الجديدة"
                      type="password"
                      value={formData.confirmPassword}
                      onChange={e => handleChange('confirmPassword', e.target.value)}
                      placeholder="أعد إدخال كلمة المرور"
                      error={errors.confirmPassword}
                    />
                  </div>
                )}
              </div>
            )}

            {isEditing && (
              <>
                <div className={`flex items-center justify-between rounded-lg px-3 py-2 border ${
                  formData.status === 'inactive' ? 'bg-amber-50 border-amber-200' : 'bg-white border-gray-200'
                }`}>
                  <div>
                    <p className="text-sm font-medium text-gray-900">إظهار في العقود (عام)</p>
                    <p className="text-xs text-gray-500">
                      {formData.status === 'inactive' ? 'المالك مخفي في جميع العقود' : 'اختر لكل مبنى أدناه'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleChange('status', formData.status === 'active' ? 'inactive' : 'active')}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                      formData.status === 'active'
                        ? 'bg-green-100 text-green-700 hover:bg-green-200'
                        : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                    }`}
                  >
                    {formData.status === 'active' ? (
                      <><Eye className="w-4 h-4" /> ظاهر</>
                    ) : (
                      <><EyeOff className="w-4 h-4" /> مخفي</>
                    )}
                  </button>
                </div>
                {owner?.owner_buildings && owner.owner_buildings.length > 0 && (
                  <div className="bg-gray-50 rounded-xl p-4 space-y-3 border border-gray-200">
                    <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                      <Building2 className="w-4 h-4 text-primary" />
                      إظهار في عقود كل مبنى
                    </h3>
                    <p className="text-xs text-gray-500">
                      اختر في أي عقود المباني يظهر هذا المالك كطرف أول
                    </p>
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {owner.owner_buildings.map((ob: OwnerBuilding) => (
                        <div
                          key={ob.building.id}
                          className="flex items-center justify-between gap-3 px-3 py-2.5 bg-white rounded-lg border border-gray-200"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium text-gray-900 truncate">{ob.building.name_ar}</p>
                            <p className="text-xs text-gray-500">
                              {Number(ob.owner_area_sqm).toLocaleString()} م²
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => formData.status === 'active' && setBuildingVisibility(prev => ({
                              ...prev,
                              [ob.building.id]: !(prev[ob.building.id] !== false),
                            }))}
                            disabled={formData.status === 'inactive'}
                            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors shrink-0 ${
                              formData.status === 'inactive'
                                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                : (buildingVisibility[ob.building.id] !== false)
                                ? 'bg-green-100 text-green-700 hover:bg-green-200'
                                : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                            }`}
                          >
                            {(buildingVisibility[ob.building.id] !== false) ? (
                              <><Eye className="w-3.5 h-3.5" /> ظاهر</>
                            ) : (
                              <><EyeOff className="w-3.5 h-3.5" /> مخفي</>
                            )}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Identity Documents - same as WizardOwnerModal */}
          <div className="bg-gray-50 rounded-xl p-4 space-y-3">
            <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2">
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
          </div>

          {/* Footer */}

          <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-200 shrink-0">
            <Button type="button" variant="outline" onClick={onClose} disabled={isLoading}>
              إلغاء
            </Button>
            <Button type="submit" disabled={isLoading}>
            {isLoading ? 'جاري الحفظ...' : isEditing ? 'حفظ التغييرات' : 'إضافة المالك'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
