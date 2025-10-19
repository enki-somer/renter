'use client';

import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { X, Save, User, Phone, Mail, MapPin, FileText, AlertTriangle } from 'lucide-react';
import { renterApi } from '../../lib/api';
import { Renter, CreateRenterRequest, UpdateRenterRequest, RenterFormData } from '../../types';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Card } from '../ui/card';
import ProfilePictureUpload from '../ui/profile-picture-upload';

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
    profile_picture: renter?.profile_picture || '',
    profile_picture_mime_type: renter?.profile_picture_mime_type || '',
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

  const handleProfilePictureChange = (value: string, mimeType: string) => {
    setFormData(prev => ({ 
      ...prev, 
      profile_picture: value,
      profile_picture_mime_type: mimeType
    }));
  };

  const handleProfilePictureRemove = () => {
    setFormData(prev => ({ 
      ...prev, 
      profile_picture: '',
      profile_picture_mime_type: ''
    }));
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
      ...(formData.profile_picture && { profile_picture: formData.profile_picture }),
      ...(formData.profile_picture_mime_type && { profile_picture_mime_type: formData.profile_picture_mime_type }),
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
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-4xl max-h-[95vh] overflow-y-auto">
        <div className="p-8">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center ml-4">
                <User className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900">
                  {isEditing ? 'تعديل المستأجر' : 'إضافة مستأجر جديد'}
                </h2>
                <p className="text-gray-600 mt-1">
                  {isEditing ? 'تحديث معلومات المستأجر' : 'إدخال معلومات المستأجر الجديد'}
                </p>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={onClose}
              disabled={isLoading}
              className="border-2 border-gray-300 hover:border-gray-400"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Profile Picture Section */}
            <div className="text-center">
              <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center justify-center">
                <User className="w-5 h-5 ml-2 text-primary" />
                صورة المستأجر
              </h3>
              <ProfilePictureUpload
                value={formData.profile_picture}
                onChange={handleProfilePictureChange}
                onRemove={handleProfilePictureRemove}
                disabled={isLoading}
              />
            </div>

            {/* Basic Information */}
            <div className="bg-gray-50 rounded-xl p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center ml-3">
                  <User className="w-4 h-4 text-white" />
                </div>
                المعلومات الأساسية
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-bold text-gray-900 mb-3">
                    الاسم (مطلوب) *
                  </label>
                  <Input
                    type="text"
                    value={formData.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    placeholder="أدخل اسم المستأجر"
                    disabled={isLoading}
                    error={errors.name}
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-900 mb-3">
                    الاسم بالعربية
                  </label>
                  <Input
                    type="text"
                    value={formData.name_ar}
                    onChange={(e) => handleInputChange('name_ar', e.target.value)}
                    placeholder="الاسم بالعربية"
                    disabled={isLoading}
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-900 mb-3">
                    رقم الهاتف
                  </label>
                  <Input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    placeholder="01234567890"
                    disabled={isLoading}
                    dir="ltr"
                    error={errors.phone}
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-900 mb-3">
                    البريد الإلكتروني
                  </label>
                  <Input
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    placeholder="example@email.com"
                    disabled={isLoading}
                    dir="ltr"
                    error={errors.email}
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-900 mb-3">
                    رقم الهوية الوطنية
                  </label>
                  <Input
                    type="text"
                    value={formData.national_id}
                    onChange={(e) => handleInputChange('national_id', e.target.value)}
                    placeholder="1234567890123"
                    disabled={isLoading}
                    dir="ltr"
                  />
                </div>
              </div>
            </div>

            {/* Address Information */}
            <div className="bg-gray-50 rounded-xl p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center ml-3">
                  <MapPin className="w-4 h-4 text-white" />
                </div>
                معلومات العنوان
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-bold text-gray-900 mb-3">
                    العنوان
                  </label>
                  <Input
                    type="text"
                    value={formData.address}
                    onChange={(e) => handleInputChange('address', e.target.value)}
                    placeholder="العنوان الكامل"
                    disabled={isLoading}
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-900 mb-3">
                    العنوان بالعربية
                  </label>
                  <Input
                    type="text"
                    value={formData.address_ar}
                    onChange={(e) => handleInputChange('address_ar', e.target.value)}
                    placeholder="العنوان بالعربية"
                    disabled={isLoading}
                  />
                </div>
              </div>
            </div>

            {/* Emergency Contact */}
            <div className="bg-gray-50 rounded-xl p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center ml-3">
                  <Phone className="w-4 h-4 text-white" />
                </div>
                جهة الاتصال في الطوارئ
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-bold text-gray-900 mb-3">
                    اسم جهة الاتصال
                  </label>
                  <Input
                    type="text"
                    value={formData.emergency_contact_name}
                    onChange={(e) => handleInputChange('emergency_contact_name', e.target.value)}
                    placeholder="اسم الشخص المسؤول"
                    disabled={isLoading}
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-900 mb-3">
                    رقم هاتف الطوارئ
                  </label>
                  <Input
                    type="tel"
                    value={formData.emergency_contact_phone}
                    onChange={(e) => handleInputChange('emergency_contact_phone', e.target.value)}
                    placeholder="01234567890"
                    disabled={isLoading}
                    dir="ltr"
                    error={errors.emergency_contact_phone}
                  />
                </div>
              </div>
            </div>

            {/* Notes */}
            <div className="bg-gray-50 rounded-xl p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center ml-3">
                  <FileText className="w-4 h-4 text-white" />
                </div>
                ملاحظات
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-bold text-gray-900 mb-3">
                    ملاحظات
                  </label>
                  <textarea
                    value={formData.notes}
                    onChange={(e) => handleInputChange('notes', e.target.value)}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg text-right resize-none font-medium text-gray-900 placeholder:text-gray-500 focus:border-primary focus:ring-3 focus:ring-primary/20 transition-all duration-200"
                    rows={3}
                    placeholder="ملاحظات إضافية"
                    disabled={isLoading}
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-900 mb-3">
                    ملاحظات بالعربية
                  </label>
                  <textarea
                    value={formData.notes_ar}
                    onChange={(e) => handleInputChange('notes_ar', e.target.value)}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg text-right resize-none font-medium text-gray-900 placeholder:text-gray-500 focus:border-primary focus:ring-3 focus:ring-primary/20 transition-all duration-200"
                    rows={3}
                    placeholder="ملاحظات بالعربية"
                    disabled={isLoading}
                  />
                </div>
              </div>
            </div>

            {/* Form Actions */}
            <div className="flex justify-end space-x-4 space-x-reverse pt-8 border-t-2 border-gray-200">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={isLoading}
                className="px-8"
              >
                إلغاء
              </Button>
              <Button
                type="submit"
                disabled={isLoading}
                className="px-8"
                loading={isLoading}
              >
                {isLoading ? (
                  'جاري الحفظ...'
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
