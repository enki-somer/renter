'use client';

import { useState, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { X, Save, User, Phone, Lock, Mail, AlertTriangle } from 'lucide-react';
import { ownerApi } from '../../lib/api';
import { Owner } from '../../types';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Card } from '../ui/card';
import { toast } from 'sonner';

interface OwnerFormModalProps {
  owner?: Owner;
  onClose: () => void;
  onSuccess?: () => void;
}

export default function OwnerFormModal({ owner, onClose, onSuccess }: OwnerFormModalProps) {
  const queryClient = useQueryClient();
  const isEditing = !!owner;

  const [formData, setFormData] = useState({
    name: owner?.name || '',
    phone: owner?.phone || '',
    username: owner?.username || '',
    password: '',
    confirmPassword: '',
    status: owner?.status || 'active' as 'active' | 'inactive',
  });

  const [errors, setErrors] = useState<Partial<Record<keyof typeof formData, string>>>({});

  // Helper function to parse and translate backend errors
  const parseBackendError = (error: any): { field?: keyof typeof formData; message: string } => {
    const errorData = error.response?.data;
    const errorMessage = errorData?.message_ar || errorData?.message || error.message || '';
    const errorText = errorMessage.toLowerCase();
    const errorField = errorData?.error || '';

    // Handle express-validator errors (array of validation errors)
    if (errorData?.data && Array.isArray(errorData.data)) {
      const validationErrors = errorData.data;
      for (const validationError of validationErrors) {
        const field = validationError.param;
        const msg = validationError.msg || '';
        
        if (field === 'name') {
          return { field: 'name', message: 'الاسم مطلوب' };
        }
        if (field === 'username') {
          if (msg.includes('already') || msg.includes('exists') || msg.includes('duplicate')) {
            return { field: 'username', message: 'اسم المستخدم أو البريد الإلكتروني مستخدم بالفعل. يرجى اختيار اسم آخر.' };
          }
          return { field: 'username', message: 'اسم المستخدم مطلوب' };
        }
        if (field === 'password') {
          return { field: 'password', message: 'كلمة المرور يجب أن تكون 6 أحرف على الأقل' };
        }
      }
      // If we have validation errors but couldn't map them, use generic message
      return { message: 'بيانات الإدخال غير صحيحة. يرجى التحقق من جميع الحقول والمحاولة مرة أخرى.' };
    }

    // Check for duplicate username/email (database unique constraint)
    if (errorText.includes('duplicate') || errorText.includes('unique') || errorText.includes('already exists') || 
        errorField.includes('email_or_phone') || errorField.includes('username') ||
        errorText.includes('violates unique constraint') || errorText.includes('unique constraint')) {
      return {
        field: 'username',
        message: 'اسم المستخدم أو البريد الإلكتروني مستخدم بالفعل. يرجى اختيار اسم آخر.'
      };
    }

    // Check for validation errors from controller
    if (error.response?.status === 400) {
      if (errorText.includes('name') || errorText.includes('الاسم')) {
        return { field: 'name', message: errorData?.message_ar || 'الاسم مطلوب' };
      }
      if (errorText.includes('username') || errorText.includes('اسم المستخدم')) {
        return { field: 'username', message: errorData?.message_ar || 'اسم المستخدم مطلوب' };
      }
      if (errorText.includes('password') || errorText.includes('كلمة المرور')) {
        return { field: 'password', message: errorData?.message_ar || 'كلمة المرور يجب أن تكون 6 أحرف على الأقل' };
      }
      // Generic 400 error
      return { message: errorData?.message_ar || 'بيانات الإدخال غير صحيحة. يرجى التحقق من جميع الحقول.' };
    }

    // Network errors
    if (!error.response) {
      return { message: 'فشل الاتصال بالخادم. يرجى التحقق من اتصال الإنترنت والمحاولة مرة أخرى.' };
    }

    // Server errors (500)
    if (error.response?.status >= 500) {
      return { message: 'حدث خطأ في الخادم. يرجى المحاولة مرة أخرى لاحقاً.' };
    }

    // Generic error with Arabic message if available
    return { message: errorData?.message_ar || 'حدث خطأ أثناء العملية. يرجى المحاولة مرة أخرى.' };
  };

  // Create owner mutation
  const createMutation = useMutation({
    mutationFn: async (data: Parameters<typeof ownerApi.create>[0]) => {
      // Temporarily override console.error to suppress React Query error logging
      const originalError = console.error;
      const errorOverride = (...args: any[]) => {
        // Check if this is a React Query/Axios error for 400 status
        const firstArg = args[0];
        if (firstArg?.response?.status >= 400 && firstArg?.response?.status < 500) {
          return; // Suppress 400 errors
        }
        // For other errors, use original console.error
        originalError(...args);
      };
      console.error = errorOverride;
      
      try {
        const result = await ownerApi.create(data);
        console.error = originalError; // Restore
        return result;
      } catch (error: any) {
        console.error = originalError; // Restore
        throw error;
      }
    },
    throwOnError: false,
    retry: false,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['owners'] });
      toast.success('تم إنشاء المالك بنجاح');
      onSuccess?.();
      onClose();
    },
    onError: (error: any) => {
      const parsedError = parseBackendError(error);
      
      // Set field-specific error if available
      if (parsedError.field) {
        setErrors({ [parsedError.field]: parsedError.message });
      }
      
      // Show toast with user-friendly message
      toast.error(parsedError.message);
    },
  });

  // Update owner mutation
  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      // Temporarily override console.error to suppress React Query error logging
      const originalError = console.error;
      const errorOverride = (...args: any[]) => {
        // Check if this is a React Query/Axios error for 400 status
        const firstArg = args[0];
        if (firstArg?.response?.status >= 400 && firstArg?.response?.status < 500) {
          return; // Suppress 400 errors
        }
        // For other errors, use original console.error
        originalError(...args);
      };
      console.error = errorOverride;
      
      try {
        const result = await ownerApi.update(id, data);
        console.error = originalError; // Restore
        return result;
      } catch (error: any) {
        console.error = originalError; // Restore
        throw error;
      }
    },
    throwOnError: false,
    retry: false,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['owners'] });
      if (owner) {
        queryClient.invalidateQueries({ queryKey: ['owners', owner.id] });
      }
      toast.success('تم تحديث المالك بنجاح');
      onSuccess?.();
      onClose();
    },
    onError: (error: any) => {
      const parsedError = parseBackendError(error);
      
      // Set field-specific error if available
      if (parsedError.field) {
        setErrors({ [parsedError.field]: parsedError.message });
      }
      
      // Show toast with user-friendly message
      toast.error(parsedError.message);
    },
  });

  const handleInputChange = (field: keyof typeof formData, value: string | 'active' | 'inactive') => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof typeof formData, string>> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'الاسم مطلوب';
    }

    if (!formData.username.trim()) {
      newErrors.username = 'اسم المستخدم / البريد الإلكتروني مطلوب';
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

    // Clear previous errors
    setErrors({});

    if (!validateForm()) {
      return;
    }

    try {
      if (isEditing && owner) {
        const updateData: any = {
          name: formData.name.trim(),
          ...(formData.phone.trim() && { phone: formData.phone.trim() }),
          ...(formData.username.trim() && { username: formData.username.trim() }),
          ...(formData.password && { password: formData.password }),
          status: formData.status,
        };
        await updateMutation.mutateAsync({ id: owner.id, data: updateData });
      } else {
        const createData = {
          name: formData.name.trim(),
          username: formData.username.trim(),
          password: formData.password,
          ...(formData.phone.trim() && { phone: formData.phone.trim() }),
        };
        await createMutation.mutateAsync(createData);
      }
    } catch (error) {
      // Error handling is done in onError callbacks
      // This catch is just to prevent unhandled promise rejection
    }
  };

  const isLoading = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">
              {isEditing ? 'تعديل المالك' : 'إضافة مالك جديد'}
            </h2>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="h-8 w-8 p-0"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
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
                  className={`pr-10 ${errors.name ? 'border-red-500' : ''}`}
                  placeholder="أدخل اسم المالك"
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
                  className={`pr-10 ${errors.phone ? 'border-red-500' : ''}`}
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

            {/* Username / Email */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                البريد الإلكتروني / اسم المستخدم <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Mail className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                <Input
                  type="text"
                  value={formData.username}
                  onChange={(e) => handleInputChange('username', e.target.value)}
                  className={`pr-10 ${errors.username ? 'border-red-500' : ''}`}
                  placeholder="أدخل البريد الإلكتروني أو اسم المستخدم"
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

            {/* Password */}
            {!isEditing && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    كلمة المرور <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Lock className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                    <Input
                      type="password"
                      value={formData.password}
                      onChange={(e) => handleInputChange('password', e.target.value)}
                      className={`pr-10 ${errors.password ? 'border-red-500' : ''}`}
                      placeholder="أدخل كلمة المرور (6 أحرف على الأقل)"
                      dir="ltr"
                    />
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
                      type="password"
                      value={formData.confirmPassword}
                      onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                      className={`pr-10 ${errors.confirmPassword ? 'border-red-500' : ''}`}
                      placeholder="أعد إدخال كلمة المرور"
                      dir="ltr"
                    />
                  </div>
                  {errors.confirmPassword && (
                    <p className="text-red-500 text-sm mt-1 flex items-center gap-1">
                      <AlertTriangle className="h-4 w-4" />
                      {errors.confirmPassword}
                    </p>
                  )}
                </div>
              </>
            )}

            {/* Password for editing (optional) */}
            {isEditing && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  كلمة المرور الجديدة (اختياري)
                </label>
                <div className="relative">
                  <Lock className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                  <Input
                    type="password"
                    value={formData.password}
                    onChange={(e) => handleInputChange('password', e.target.value)}
                    className={`pr-10 ${errors.password ? 'border-red-500' : ''}`}
                    placeholder="اتركه فارغاً إذا لم تريد تغيير كلمة المرور"
                    dir="ltr"
                  />
                </div>
                {errors.password && (
                  <p className="text-red-500 text-sm mt-1 flex items-center gap-1">
                    <AlertTriangle className="h-4 w-4" />
                    {errors.password}
                  </p>
                )}
                {formData.password && (
                  <div className="mt-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      تأكيد كلمة المرور الجديدة
                    </label>
                    <div className="relative">
                      <Lock className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                      <Input
                        type="password"
                        value={formData.confirmPassword}
                        onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                        className={`pr-10 ${errors.confirmPassword ? 'border-red-500' : ''}`}
                        placeholder="أعد إدخال كلمة المرور الجديدة"
                        dir="ltr"
                      />
                    </div>
                    {errors.confirmPassword && (
                      <p className="text-red-500 text-sm mt-1 flex items-center gap-1">
                        <AlertTriangle className="h-4 w-4" />
                        {errors.confirmPassword}
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Status (for editing) */}
            {isEditing && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  الحالة
                </label>
                <select
                  value={formData.status}
                  onChange={(e) => handleInputChange('status', e.target.value as 'active' | 'inactive')}
                  className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg text-right focus:border-primary focus:ring-3 focus:ring-primary/20"
                >
                  <option value="active">نشط</option>
                  <option value="inactive">غير نشط</option>
                </select>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-3 justify-end pt-4 border-t">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={isLoading}
              >
                إلغاء
              </Button>
              <Button
                type="submit"
                disabled={isLoading}
                className="bg-primary hover:bg-primary/90"
              >
                <Save className="w-4 h-4 ml-2" />
                {isLoading ? 'جاري الحفظ...' : isEditing ? 'حفظ التغييرات' : 'إضافة المالك'}
              </Button>
            </div>
          </form>
        </div>
      </Card>
    </div>
  );
}

