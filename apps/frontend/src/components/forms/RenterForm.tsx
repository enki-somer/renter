'use client';

import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { X, Save, User, Phone, Mail, MapPin, FileText, AlertTriangle } from 'lucide-react';
import { renterApi } from '../../lib/api';
import { Renter, CreateRenterRequest, UpdateRenterRequest, RenterFormData } from '../../types';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Card } from '../ui/card';

interface RenterFormProps {
  renter?: Renter;
  onClose: () => void;
  onSuccess?: () => void;
}

export default function RenterForm({ renter, onClose, onSuccess }: RenterFormProps) {
  const queryClient = useQueryClient();
  const isEditing = !!renter;

  const [formData, setFormData] = useState<RenterFormData>({
    name: renter?.name || '',
    name_ar: renter?.name_ar || '',
    phone: renter?.phone || '',
    email: renter?.email || '',
    national_id: renter?.national_id || '',
    address: renter?.address || '',
    address_ar: renter?.address_ar || '',
    emergency_contact_name: renter?.emergency_contact_name || '',
    emergency_contact_phone: renter?.emergency_contact_phone || '',
    notes: renter?.notes || '',
    notes_ar: renter?.notes_ar || '',
  });

  const [errors, setErrors] = useState<Partial<RenterFormData>>({});

  // Create renter mutation
  const createRenterMutation = useMutation({
    mutationFn: renterApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['renters'] });
      onSuccess?.();
      onClose();
    },
    onError: (error: any) => {
      console.error('Error creating renter:', error);
    },
  });

  // Update renter mutation
  const updateRenterMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateRenterRequest }) =>
      renterApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['renters'] });
      if (renter) {
        queryClient.invalidateQueries({ queryKey: ['renters', renter.id] });
      }
      onSuccess?.();
      onClose();
    },
    onError: (error: any) => {
      console.error('Error updating renter:', error);
    },
  });

  const handleInputChange = (field: keyof RenterFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<RenterFormData> = {};

    // Required fields
    if (!formData.name.trim()) {
      newErrors.name = 'الاسم مطلوب';
    }

    // Email validation
    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'البريد الإلكتروني غير صحيح';
    }

    // Phone validation (basic) - Allow Egyptian phone numbers
    if (formData.phone && !/^[\d\s\-\+\(\)]+$/.test(formData.phone.trim())) {
      newErrors.phone = 'رقم الهاتف غير صحيح';
    }

    if (formData.emergency_contact_phone && !/^[\d\s\-\+\(\)]+$/.test(formData.emergency_contact_phone.trim())) {
      newErrors.emergency_contact_phone = 'رقم هاتف الطوارئ غير صحيح';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    // Prepare data for API (remove empty strings)
    const apiData: CreateRenterRequest = {
      name: formData.name.trim(),
      ...(formData.name_ar.trim() && { name_ar: formData.name_ar.trim() }),
      ...(formData.phone.trim() && { phone: formData.phone.trim() }),
      ...(formData.email.trim() && { email: formData.email.trim() }),
      ...(formData.national_id.trim() && { national_id: formData.national_id.trim() }),
      ...(formData.address.trim() && { address: formData.address.trim() }),
      ...(formData.address_ar.trim() && { address_ar: formData.address_ar.trim() }),
      ...(formData.emergency_contact_name.trim() && { emergency_contact_name: formData.emergency_contact_name.trim() }),
      ...(formData.emergency_contact_phone.trim() && { emergency_contact_phone: formData.emergency_contact_phone.trim() }),
      ...(formData.notes.trim() && { notes: formData.notes.trim() }),
      ...(formData.notes_ar.trim() && { notes_ar: formData.notes_ar.trim() }),
    };

    try {
      if (isEditing && renter) {
        await updateRenterMutation.mutateAsync({ id: renter.id, data: apiData });
      } else {
        await createRenterMutation.mutateAsync(apiData);
      }
    } catch (error) {
      console.error('Form submission error:', error);
    }
  };

  const isLoading = createRenterMutation.isPending || updateRenterMutation.isPending;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center">
              <User className="w-6 h-6 text-blue-600 ml-3" />
              <h2 className="text-xl font-bold text-gray-900">
                {isEditing ? 'تعديل المستأجر' : 'إضافة مستأجر جديد'}
              </h2>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={onClose}
              disabled={isLoading}
            >
              <X className="w-4 h-4" />
            </Button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Information */}
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                <User className="w-5 h-5 ml-2 text-gray-600" />
                المعلومات الأساسية
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    الاسم (مطلوب) *
                  </label>
                  <Input
                    type="text"
                    value={formData.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    className={`text-right ${errors.name ? 'border-red-300' : ''}`}
                    placeholder="أدخل اسم المستأجر"
                    disabled={isLoading}
                  />
                  {errors.name && (
                    <p className="mt-1 text-sm text-red-600 flex items-center">
                      <AlertTriangle className="w-4 h-4 ml-1" />
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    الاسم بالعربية
                  </label>
                  <Input
                    type="text"
                    value={formData.name_ar}
                    onChange={(e) => handleInputChange('name_ar', e.target.value)}
                    className="text-right"
                    placeholder="الاسم بالعربية"
                    disabled={isLoading}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    رقم الهاتف
                  </label>
                  <Input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    className={`text-left ${errors.phone ? 'border-red-300' : ''}`}
                    placeholder="01234567890"
                    disabled={isLoading}
                    dir="ltr"
                  />
                  {errors.phone && (
                    <p className="mt-1 text-sm text-red-600 flex items-center">
                      <AlertTriangle className="w-4 h-4 ml-1" />
                      {errors.phone}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    البريد الإلكتروني
                  </label>
                  <Input
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    className={`text-left ${errors.email ? 'border-red-300' : ''}`}
                    placeholder="example@email.com"
                    disabled={isLoading}
                    dir="ltr"
                  />
                  {errors.email && (
                    <p className="mt-1 text-sm text-red-600 flex items-center">
                      <AlertTriangle className="w-4 h-4 ml-1" />
                      {errors.email}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    رقم الهوية الوطنية
                  </label>
                  <Input
                    type="text"
                    value={formData.national_id}
                    onChange={(e) => handleInputChange('national_id', e.target.value)}
                    className="text-left"
                    placeholder="1234567890123"
                    disabled={isLoading}
                    dir="ltr"
                  />
                </div>
              </div>
            </div>

            {/* Address Information */}
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                <MapPin className="w-5 h-5 ml-2 text-gray-600" />
                معلومات العنوان
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    العنوان
                  </label>
                  <Input
                    type="text"
                    value={formData.address}
                    onChange={(e) => handleInputChange('address', e.target.value)}
                    className="text-right"
                    placeholder="العنوان الكامل"
                    disabled={isLoading}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    العنوان بالعربية
                  </label>
                  <Input
                    type="text"
                    value={formData.address_ar}
                    onChange={(e) => handleInputChange('address_ar', e.target.value)}
                    className="text-right"
                    placeholder="العنوان بالعربية"
                    disabled={isLoading}
                  />
                </div>
              </div>
            </div>

            {/* Emergency Contact */}
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                <Phone className="w-5 h-5 ml-2 text-gray-600" />
                جهة الاتصال في الطوارئ
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    اسم جهة الاتصال
                  </label>
                  <Input
                    type="text"
                    value={formData.emergency_contact_name}
                    onChange={(e) => handleInputChange('emergency_contact_name', e.target.value)}
                    className="text-right"
                    placeholder="اسم الشخص المسؤول"
                    disabled={isLoading}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    رقم هاتف الطوارئ
                  </label>
                  <Input
                    type="tel"
                    value={formData.emergency_contact_phone}
                    onChange={(e) => handleInputChange('emergency_contact_phone', e.target.value)}
                    className={`text-left ${errors.emergency_contact_phone ? 'border-red-300' : ''}`}
                    placeholder="01234567890"
                    disabled={isLoading}
                    dir="ltr"
                  />
                  {errors.emergency_contact_phone && (
                    <p className="mt-1 text-sm text-red-600 flex items-center">
                      <AlertTriangle className="w-4 h-4 ml-1" />
                      {errors.emergency_contact_phone}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Notes */}
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                <FileText className="w-5 h-5 ml-2 text-gray-600" />
                ملاحظات
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    ملاحظات
                  </label>
                  <textarea
                    value={formData.notes}
                    onChange={(e) => handleInputChange('notes', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-right resize-none"
                    rows={3}
                    placeholder="ملاحظات إضافية"
                    disabled={isLoading}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    ملاحظات بالعربية
                  </label>
                  <textarea
                    value={formData.notes_ar}
                    onChange={(e) => handleInputChange('notes_ar', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-right resize-none"
                    rows={3}
                    placeholder="ملاحظات بالعربية"
                    disabled={isLoading}
                  />
                </div>
              </div>
            </div>

            {/* Form Actions */}
            <div className="flex justify-end space-x-4 space-x-reverse pt-6 border-t">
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
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                {isLoading ? (
                  <div className="flex items-center">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin ml-2" />
                    جاري الحفظ...
                  </div>
                ) : (
                  <div className="flex items-center">
                    <Save className="w-4 h-4 ml-2" />
                    {isEditing ? 'تحديث' : 'حفظ'}
                  </div>
                )}
              </Button>
            </div>
          </form>
        </div>
      </Card>
    </div>
  );
}
