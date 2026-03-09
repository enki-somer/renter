'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { X, Save, User, Phone, Lock, Building2, AlertTriangle, Eye, EyeOff, CheckCircle, XCircle, Paperclip, Upload, Trash2 } from 'lucide-react';
import { collectorApi, buildingApi } from '../../lib/api';
import { Collector, CreateCollectorRequest, UpdateCollectorRequest, Building, RenterDocument } from '../../types';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Card } from '../ui/card';
import { toast } from 'sonner';
import { useIsMobile } from '../../hooks/useMediaQuery';

interface CollectorFormProps {
  collector?: Collector;
  onClose: () => void;
  onSuccess?: () => void;
  showPasswordFields?: boolean;
  buildingIdToAssign?: string;
}

export default function CollectorForm({ collector, onClose, onSuccess, showPasswordFields: initialShowPasswordFields = false, buildingIdToAssign }: CollectorFormProps) {
  const queryClient = useQueryClient();
  const isMobile = useIsMobile();
  const isEditing = !!collector;

  const [formData, setFormData] = useState({
    name: collector?.name || '',
    phone: collector?.phone || '',
    username: collector?.username || '',
    password: '',
    confirmPassword: '',
    national_id: collector?.national_id || '',
    status: collector?.status || 'active' as 'active' | 'inactive',
    buildingIds: buildingIdToAssign ? [buildingIdToAssign] : (collector?.buildings?.map(b => b.id) || []),
  });

  const [documents, setDocuments] = useState<RenterDocument[]>(collector?.documents || []);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [errors, setErrors] = useState<Partial<Record<keyof typeof formData, string>>>({});
  const [showPasswordFields, setShowPasswordFields] = useState(initialShowPasswordFields);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Fetch all buildings for selection
  const { data: buildings = [] } = useQuery({
    queryKey: ['buildings'],
    queryFn: buildingApi.getAll,
  });

  // Create collector mutation
  const createMutation = useMutation({
    mutationFn: collectorApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['collectors'] });
      toast.success('تم إنشاء المحصل بنجاح');
      onSuccess?.();
      onClose();
    },
    onError: (error: any) => {
      console.error('Error creating collector:', error);
      toast.error(error.response?.data?.message_ar || 'فشل في إنشاء المحصل');
    },
  });

  // Update collector mutation
  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateCollectorRequest }) =>
      collectorApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['collectors'] });
      if (collector) {
        queryClient.invalidateQueries({ queryKey: ['collectors', collector.id] });
      }
      toast.success('تم تحديث المحصل بنجاح');
      onSuccess?.();
      onClose();
    },
    onError: (error: any) => {
      console.error('Error updating collector:', error);
      toast.error(error.response?.data?.message_ar || 'فشل في تحديث المحصل');
    },
  });

  const handleInputChange = (field: keyof typeof formData, value: string | string[]) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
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

  const removeDocument = (idx: number) => {
    setDocuments(prev => prev.filter((_, i) => i !== idx));
  };

  const handleBuildingToggle = (buildingId: string) => {
    setFormData(prev => {
      const newBuildingIds = prev.buildingIds.includes(buildingId)
        ? prev.buildingIds.filter(id => id !== buildingId)
        : [...prev.buildingIds, buildingId];
      return { ...prev, buildingIds: newBuildingIds };
    });
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof typeof formData, string>> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'الاسم مطلوب';
    }

    if (!formData.username.trim()) {
      newErrors.username = 'اسم المستخدم مطلوب';
    }

    if (!isEditing && !formData.password) {
      newErrors.password = 'كلمة المرور مطلوبة';
    }

    if (formData.password && formData.password.length < 6) {
      newErrors.password = 'كلمة المرور يجب أن تكون 6 أحرف على الأقل';
    }

    if (formData.password && formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'كلمة المرور غير متطابقة';
    }

    if (formData.phone && !/^[\d\s\-\+\(\)]+$/.test(formData.phone.trim())) {
      newErrors.phone = 'رقم الهاتف غير صحيح';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      if (isEditing && collector) {
        const updateData: UpdateCollectorRequest = {
          name: formData.name.trim(),
          ...(formData.phone.trim() && { phone: formData.phone.trim() }),
          ...(formData.username.trim() && { username: formData.username.trim() }),
          ...(formData.password && { password: formData.password }),
          status: formData.status,
        };
        await updateMutation.mutateAsync({ id: collector.id, data: updateData });
        
        // Update building assignments separately
        await collectorApi.assignBuildings(collector.id, formData.buildingIds);
      } else {
        const createData: CreateCollectorRequest = {
          name: formData.name.trim(),
          username: formData.username.trim(),
          password: formData.password,
          ...(formData.phone.trim() && { phone: formData.phone.trim() }),
          ...(formData.national_id.trim() && { national_id: formData.national_id.trim() }),
          ...(documents.length > 0 && { documents }),
          building_ids: buildingIdToAssign ? [buildingIdToAssign] : (formData.buildingIds.length > 0 ? formData.buildingIds : undefined),
        };
        await createMutation.mutateAsync(createData);
      }
    } catch (error) {
      console.error('Form submission error:', error);
    }
  };

  const isLoading = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className={`w-full ${isMobile ? 'h-full max-h-screen rounded-none' : 'max-w-2xl max-h-[90vh]'} overflow-y-auto bg-white`}>
        <div className={`${isMobile ? 'h-full flex flex-col' : 'p-6'}`}>
          {/* Header */}
          <div className={`flex items-center justify-between ${isMobile ? 'p-4 border-b sticky top-0 bg-white z-10' : 'mb-6'}`}>
            <h2 className={`${isMobile ? 'text-xl' : 'text-2xl'} font-bold text-gray-900`}>
              {isEditing ? 'تعديل المحصل' : 'إضافة محصل جديد'}
            </h2>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className={`${isMobile ? 'h-10 w-10 touch-target' : 'h-8 w-8'} p-0`}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          <form onSubmit={handleSubmit} className={`${isMobile ? 'flex-1 overflow-y-auto p-4 space-y-4' : 'space-y-6'}`}>
            {/* Current Info Display (Edit Mode) */}
            {isEditing && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                <p className="text-sm text-blue-800 font-medium mb-2">تعديل معلومات المحصل</p>
                <div className="text-xs text-blue-600">
                  سيتم تحديث الحقول المعدلة فقط. اترك كلمة المرور فارغة إذا لم ترد تغييرها.
                </div>
              </div>
            )}

            {/* Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                الاسم <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <User className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                <Input
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  className={`pr-10 ${errors.name ? 'border-red-500' : ''} ${isEditing && formData.name !== collector?.name ? 'bg-yellow-50 border-yellow-300' : ''}`}
                  placeholder="أدخل اسم المحصل"
                  dir="rtl"
                />
              </div>
              {errors.name && (
                <p className="text-red-500 text-sm mt-1 flex items-center gap-1">
                  <AlertTriangle className="h-4 w-4" />
                  {errors.name}
                </p>
              )}
            </div>

            {/* Phone */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                رقم الهاتف
              </label>
              <div className="relative">
                <Phone className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                <Input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => handleInputChange('phone', e.target.value)}
                  className={`pr-10 ${errors.phone ? 'border-red-500' : ''} ${isEditing && formData.phone !== collector?.phone ? 'bg-yellow-50 border-yellow-300' : ''}`}
                  placeholder="أدخل رقم الهاتف"
                  dir="ltr"
                />
              </div>
              {errors.phone && (
                <p className="text-red-500 text-sm mt-1 flex items-center gap-1">
                  <AlertTriangle className="h-4 w-4" />
                  {errors.phone}
                </p>
              )}
            </div>

            {/* National ID */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                رقم الهوية / الإقامة
              </label>
              <Input
                type="text"
                value={formData.national_id}
                onChange={(e) => handleInputChange('national_id', e.target.value)}
                placeholder="رقم الهوية أو الإقامة"
                dir="ltr"
              />
            </div>

            {/* Username */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                اسم المستخدم <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <User className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                <Input
                  type="text"
                  value={formData.username}
                  onChange={(e) => handleInputChange('username', e.target.value)}
                  className={`pr-10 ${errors.username ? 'border-red-500' : ''} ${isEditing && formData.username !== collector?.username ? 'bg-yellow-50 border-yellow-300' : ''}`}
                  placeholder="أدخل اسم المستخدم"
                  dir="ltr"
                />
              </div>
              {errors.username && (
                <p className="text-red-500 text-sm mt-1 flex items-center gap-1">
                  <AlertTriangle className="h-4 w-4" />
                  {errors.username}
                </p>
              )}
            </div>

            {/* Status (Edit Mode Only) */}
            {isEditing && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  الحالة
                </label>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => handleInputChange('status', 'active')}
                    className={`flex-1 flex items-center justify-center gap-2 p-3 rounded-lg border-2 transition-all ${
                      formData.status === 'active'
                        ? 'border-green-500 bg-green-50 text-green-700'
                        : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'
                    }`}
                  >
                    <CheckCircle className="w-5 h-5" />
                    <span className="font-medium">نشط</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleInputChange('status', 'inactive')}
                    className={`flex-1 flex items-center justify-center gap-2 p-3 rounded-lg border-2 transition-all ${
                      formData.status === 'inactive'
                        ? 'border-gray-500 bg-gray-50 text-gray-700'
                        : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'
                    }`}
                  >
                    <XCircle className="w-5 h-5" />
                    <span className="font-medium">غير نشط</span>
                  </button>
                </div>
              </div>
            )}

            {/* Password */}
            {!isEditing ? (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    كلمة المرور <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Lock className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                    <Input
                      type={showPassword ? 'text' : 'password'}
                      value={formData.password}
                      onChange={(e) => handleInputChange('password', e.target.value)}
                      className={`pr-10 ${errors.password ? 'border-red-500' : ''}`}
                      placeholder="أدخل كلمة المرور"
                      dir="ltr"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="text-red-500 text-sm mt-1 flex items-center gap-1">
                      <AlertTriangle className="h-4 w-4" />
                      {errors.password}
                    </p>
                  )}
                </div>

                {/* Confirm Password */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    تأكيد كلمة المرور <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Lock className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                    <Input
                      type={showConfirmPassword ? 'text' : 'password'}
                      value={formData.confirmPassword}
                      onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                      className={`pr-10 ${errors.confirmPassword ? 'border-red-500' : ''}`}
                      placeholder="أعد إدخال كلمة المرور"
                      dir="ltr"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {errors.confirmPassword && (
                    <p className="text-red-500 text-sm mt-1 flex items-center gap-1">
                      <AlertTriangle className="h-4 w-4" />
                      {errors.confirmPassword}
                    </p>
                  )}
                </div>
              </>
            ) : (
              /* Password Reset Toggle (Edit Mode) */
              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="block text-sm font-medium text-gray-700">
                    كلمة المرور
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setShowPasswordFields(!showPasswordFields);
                      if (!showPasswordFields) {
                        setFormData(prev => ({ ...prev, password: '', confirmPassword: '' }));
                      }
                    }}
                    className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1"
                  >
                    <Lock className="w-4 h-4" />
                    {showPasswordFields ? 'إلغاء تغيير كلمة المرور' : 'تغيير كلمة المرور'}
                  </button>
                </div>
                
                {showPasswordFields && (
                  <div className="space-y-4 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        كلمة المرور الجديدة
                      </label>
                      <div className="relative">
                        <Lock className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                        <Input
                          type={showPassword ? 'text' : 'password'}
                          value={formData.password}
                          onChange={(e) => handleInputChange('password', e.target.value)}
                          className={`pr-10 ${errors.password ? 'border-red-500' : ''}`}
                          placeholder="أدخل كلمة المرور الجديدة"
                          dir="ltr"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                        >
                          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                      {errors.password && (
                        <p className="text-red-500 text-sm mt-1 flex items-center gap-1">
                          <AlertTriangle className="h-4 w-4" />
                          {errors.password}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        تأكيد كلمة المرور الجديدة
                      </label>
                      <div className="relative">
                        <Lock className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                        <Input
                          type={showConfirmPassword ? 'text' : 'password'}
                          value={formData.confirmPassword}
                          onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                          className={`pr-10 ${errors.confirmPassword ? 'border-red-500' : ''}`}
                          placeholder="أعد إدخال كلمة المرور الجديدة"
                          dir="ltr"
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                        >
                          {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                      {errors.confirmPassword && (
                        <p className="text-red-500 text-sm mt-1 flex items-center gap-1">
                          <AlertTriangle className="h-4 w-4" />
                          {errors.confirmPassword}
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Documents */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Paperclip className="inline ml-2 h-4 w-4" />
                المستندات (هوية، جواز سفر، ...)
              </label>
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
                رفع مستندات (اختياري)
              </button>
              {documents.length > 0 && (
                <div className="mt-3 space-y-2">
                  {documents.map((doc, idx) => (
                    <div key={idx} className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-gray-50 border border-gray-200">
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

            {/* Buildings Selection - hidden when buildingIdToAssign (wizard context) */}
            {!buildingIdToAssign && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                <Building2 className="inline ml-2 h-4 w-4" />
                المباني المخصصة
                {isEditing && (
                  <span className="text-xs text-gray-500 mr-2">
                    ({formData.buildingIds.length} مبنى محدد)
                  </span>
                )}
              </label>
              <div className="border-2 border-gray-200 rounded-lg p-4 max-h-60 overflow-y-auto bg-gray-50">
                {buildings.length === 0 ? (
                  <p className="text-gray-500 text-sm text-center py-4">لا توجد مباني متاحة</p>
                ) : (
                  <div className="space-y-2">
                    {buildings.map((building) => {
                      const isSelected = formData.buildingIds.includes(building.id);
                      const wasOriginallySelected = collector?.buildings?.some(b => b.id === building.id);
                      const isChanged = isEditing && (isSelected !== wasOriginallySelected);
                      
                      return (
                        <label
                          key={building.id}
                          className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-all border-2 ${
                            isSelected
                              ? 'bg-primary/10 border-primary/30 hover:bg-primary/15'
                              : 'bg-white border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                          } ${isChanged ? 'ring-2 ring-yellow-400 ring-offset-1' : ''}`}
                        >
                          <div className="relative">
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => handleBuildingToggle(building.id)}
                              className="w-5 h-5 text-primary border-gray-300 rounded focus:ring-2 focus:ring-primary focus:ring-offset-1 cursor-pointer"
                            />
                            {isSelected && (
                              <CheckCircle className="absolute -top-0.5 -right-0.5 w-3 h-3 text-primary bg-white rounded-full" />
                            )}
                          </div>
                          <span className={`text-sm flex-1 font-medium ${isSelected ? 'text-primary' : 'text-gray-700'}`}>
                            {building.name_ar}
                          </span>
                          {isChanged && (
                            <span className="text-xs text-yellow-600 bg-yellow-100 px-2 py-0.5 rounded">
                              تغيير
                            </span>
                          )}
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>
              {isEditing && formData.buildingIds.length === 0 && (
                <p className="text-yellow-600 text-xs mt-2 flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" />
                  سيتم إلغاء تخصيص جميع المباني لهذا المحصل
                </p>
              )}
            </div>
            )}

            {/* Actions */}
            <div className={`flex gap-3 ${isMobile ? 'flex-col' : 'justify-end'} pt-4 border-t ${isMobile ? 'sticky bottom-0 bg-white pb-4' : ''}`}>
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={isLoading}
                className={isMobile ? 'w-full touch-target min-h-[44px]' : ''}
              >
                إلغاء
              </Button>
              <Button
                type="submit"
                disabled={isLoading}
                className={`bg-primary hover:bg-primary/90 ${isMobile ? 'w-full touch-target min-h-[44px]' : ''}`}
              >
                <Save className="w-4 h-4 ml-2" />
                {isLoading ? 'جاري الحفظ...' : isEditing ? 'تحديث' : 'إنشاء'}
              </Button>
            </div>
          </form>
        </div>
      </Card>
    </div>
  );
}

