'use client';

import { useState, useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { X, Save, User, Phone, Lock, Building2, AlertTriangle } from 'lucide-react';
import { collectorApi, buildingApi } from '../../lib/api';
import { Collector, CreateCollectorRequest, UpdateCollectorRequest, Building } from '../../types';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Card } from '../ui/card';
import { toast } from 'sonner';
import { useIsMobile } from '../../hooks/useMediaQuery';

interface CollectorFormProps {
  collector?: Collector;
  onClose: () => void;
  onSuccess?: () => void;
}

export default function CollectorForm({ collector, onClose, onSuccess }: CollectorFormProps) {
  const queryClient = useQueryClient();
  const isMobile = useIsMobile();
  const isEditing = !!collector;

  const [formData, setFormData] = useState({
    name: collector?.name || '',
    phone: collector?.phone || '',
    username: collector?.username || '',
    password: '',
    confirmPassword: '',
    buildingIds: collector?.buildings?.map(b => b.id) || [] as string[],
  });

  const [errors, setErrors] = useState<Partial<Record<keyof typeof formData, string>>>({});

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
        };
        await updateMutation.mutateAsync({ id: collector.id, data: updateData });
        
        // Update building assignments separately
        if (formData.buildingIds.length > 0) {
          await collectorApi.assignBuildings(collector.id, formData.buildingIds);
        }
      } else {
        const createData: CreateCollectorRequest = {
          name: formData.name.trim(),
          username: formData.username.trim(),
          password: formData.password,
          ...(formData.phone.trim() && { phone: formData.phone.trim() }),
          ...(formData.buildingIds.length > 0 && { building_ids: formData.buildingIds }),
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
                  className={`pr-10 ${errors.username ? 'border-red-500' : ''}`}
                  placeholder="أدخل اسم المحصل"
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
                      placeholder="أدخل كلمة المرور"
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

            {/* Buildings Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                <Building2 className="inline ml-2 h-4 w-4" />
                المباني المخصصة
              </label>
              <div className="border border-gray-200 rounded-lg p-4 max-h-60 overflow-y-auto bg-gray-50">
                {buildings.length === 0 ? (
                  <p className="text-gray-500 text-sm text-center py-4">لا توجد مباني متاحة</p>
                ) : (
                  <div className="space-y-2">
                    {buildings.map((building) => (
                      <label
                        key={building.id}
                        className="flex items-center gap-3 p-2 hover:bg-gray-100 rounded cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={formData.buildingIds.includes(building.id)}
                          onChange={() => handleBuildingToggle(building.id)}
                          className="w-4 h-4 text-primary border-gray-300 rounded focus:ring-primary"
                        />
                        <span className="text-sm text-gray-700 flex-1">{building.name_ar}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>
            </div>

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

