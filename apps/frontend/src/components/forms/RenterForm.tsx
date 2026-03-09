'use client';

import { useState, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { 
  X, 
  Save, 
  User, 
  Phone, 
  Mail, 
  MapPin, 
  FileText, 
  AlertCircle,
  IdCard,
  UserCircle,
  Shield
} from 'lucide-react';
import { renterApi } from '../../lib/api';
import { Renter, CreateRenterRequest, UpdateRenterRequest, RenterFormData } from '../../types';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import ProfilePictureUpload from '../ui/profile-picture-upload';

interface RenterFormProps {
  renter?: Renter;
  onClose: () => void;
  onSuccess?: (renter?: Renter) => void;
  closeOnSuccess?: boolean;
}

// Section Card Component - Teal/Cyan accent
const SectionCard = ({ 
  children, 
  icon: Icon, 
  title,
  className = ''
}: { 
  children: React.ReactNode; 
  icon: React.ComponentType<{ className?: string }>; 
  title: string;
  className?: string;
}) => (
  <div className={`bg-cyan-950/20 rounded-2xl border border-cyan-900/20 p-5 ${className}`}>
    <div className="flex items-center gap-3 mb-5">
      <div className="w-10 h-10 rounded-xl bg-cyan-500/15 flex items-center justify-center">
        <Icon className="w-5 h-5 text-cyan-400" />
      </div>
      <h3 className="font-bold text-foreground">{title}</h3>
    </div>
    {children}
  </div>
);

// Field Label Component
const FieldLabel = ({ children, required, hint }: { children: React.ReactNode; required?: boolean; hint?: string }) => (
  <div className="mb-2">
    <label className="block text-sm font-semibold text-foreground">
      {children}
      {required && <span className="text-cyan-400 mr-1">*</span>}
    </label>
    {hint && <p className="text-xs text-muted-foreground mt-0.5">{hint}</p>}
  </div>
);

// Field Error Component
const FieldError = ({ error }: { error?: string }) => {
  if (!error) return null;
  return (
    <motion.p 
      initial={{ opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      className="mt-2 text-xs text-red-400 flex items-center gap-1.5 font-medium"
    >
      <AlertCircle className="w-3.5 h-3.5" />
      {error}
    </motion.p>
  );
};

export default function RenterForm({ renter, onClose, onSuccess, closeOnSuccess = true }: RenterFormProps) {
  const queryClient = useQueryClient();
  const isEditing = !!renter;

  const [formData, setFormData] = useState<RenterFormData>({
    name: renter?.name || '',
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
    username: '',
    password: '',
  });

  // Update form data when renter prop changes
  useEffect(() => {
    if (renter) {
      setFormData({
        name: renter.name || '',
        phone: renter.phone || '',
        email: renter.email || '',
        national_id: renter.national_id || '',
        address: renter.address || '',
        address_ar: renter.address_ar || '',
        emergency_contact_name: renter.emergency_contact_name || '',
        emergency_contact_phone: renter.emergency_contact_phone || '',
        notes: renter.notes || '',
        notes_ar: renter.notes_ar || '',
        profile_picture: renter.profile_picture || '',
        profile_picture_mime_type: renter.profile_picture_mime_type || '',
        username: '',
        password: '',
      });
    }
  }, [renter]);

  const [errors, setErrors] = useState<Partial<RenterFormData>>({});

  // Create renter mutation
  const createRenterMutation = useMutation({
    mutationFn: renterApi.create,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['renters'] });
      onSuccess?.(data);
      if (closeOnSuccess) onClose();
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

  const handleInputChange = (field: keyof RenterFormData | 'username' | 'password', value: string) => {
    setFormData(prev => ({ ...prev, [field]: value } as RenterFormData));
    // Clear error when user starts typing
    if (errors[field as keyof RenterFormData]) {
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

    // Username/password validation (if provided, both must be provided)
    if (formData.username || formData.password) {
      if (!formData.username?.trim()) {
        newErrors.username = 'اسم المستخدم مطلوب عند إدخال كلمة المرور';
      }
      if (!formData.password?.trim()) {
        newErrors.password = 'كلمة المرور مطلوبة عند إدخال اسم المستخدم';
      } else if (formData.password.trim().length < 6) {
        newErrors.password = 'كلمة المرور يجب أن تكون 6 أحرف على الأقل';
      }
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
      ...(formData.username?.trim() && { username: formData.username.trim() }),
      ...(formData.password?.trim() && { password: formData.password.trim() }),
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
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.2 }}
        className="w-full max-w-2xl max-h-[90vh] bg-background rounded-3xl shadow-2xl overflow-hidden flex flex-col"
      >
        {/* Header - Cyan/Teal accent */}
        <div className="flex items-center justify-between p-6 border-b border-border/50 bg-gradient-to-l from-cyan-500/10 to-transparent">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-cyan-500 to-cyan-600 flex items-center justify-center shadow-lg shadow-cyan-500/30">
              <UserCircle className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-foreground">
                {isEditing ? 'تعديل المستأجر' : 'مستأجر جديد'}
              </h2>
              <p className="text-sm text-muted-foreground">
                {isEditing ? 'تحديث معلومات المستأجر' : 'إدخال معلومات المستأجر الجديد'}
              </p>
            </div>
          </div>
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={onClose} 
            disabled={isLoading}
            className="rounded-xl hover:bg-muted"
          >
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Form Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* Profile Picture Section */}
            <SectionCard icon={User} title="صورة المستأجر">
              <div className="flex justify-center">
                <ProfilePictureUpload
                  value={formData.profile_picture}
                  onChange={handleProfilePictureChange}
                  onRemove={handleProfilePictureRemove}
                  disabled={isLoading}
                />
              </div>
            </SectionCard>

            {/* Basic Information */}
            <SectionCard icon={IdCard} title="المعلومات الأساسية">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <FieldLabel required>الاسم</FieldLabel>
                  <Input
                    type="text"
                    value={formData.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    placeholder="أدخل اسم المستأجر"
                    disabled={isLoading}
                    className={errors.name ? 'border-red-500' : ''}
                  />
                  <FieldError error={errors.name} />
                </div>

                <div>
                  <FieldLabel>رقم الهاتف</FieldLabel>
                  <Input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    placeholder="01234567890"
                    disabled={isLoading}
                    dir="ltr"
                    className={errors.phone ? 'border-red-500' : ''}
                  />
                  <FieldError error={errors.phone} />
                </div>

                <div>
                  <FieldLabel>البريد الإلكتروني</FieldLabel>
                  <Input
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    placeholder="example@email.com"
                    disabled={isLoading}
                    dir="ltr"
                    className={errors.email ? 'border-red-500' : ''}
                  />
                  <FieldError error={errors.email} />
                </div>

                <div>
                  <FieldLabel >رقم البطاقة الموحدة \ جواز السفر</FieldLabel>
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
            </SectionCard>

            {/* Address Information */}
            <SectionCard icon={MapPin} title="معلومات العنوان">
              <div>
                <FieldLabel>العنوان</FieldLabel>
                <Input
                  type="text"
                  value={formData.address}
                  onChange={(e) => handleInputChange('address', e.target.value)}
                  placeholder="العنوان الكامل"
                  disabled={isLoading}
                />
              </div>
            </SectionCard>

            {/* Emergency Contact */}
            <SectionCard icon={Shield} title="جهة الاتصال في الطوارئ">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <FieldLabel>اسم جهة الاتصال</FieldLabel>
                  <Input
                    type="text"
                    value={formData.emergency_contact_name}
                    onChange={(e) => handleInputChange('emergency_contact_name', e.target.value)}
                    placeholder="اسم الشخص المسؤول"
                    disabled={isLoading}
                  />
                </div>

                <div>
                  <FieldLabel>رقم هاتف الطوارئ</FieldLabel>
                  <Input
                    type="tel"
                    value={formData.emergency_contact_phone}
                    onChange={(e) => handleInputChange('emergency_contact_phone', e.target.value)}
                    placeholder="01234567890"
                    disabled={isLoading}
                    dir="ltr"
                    className={errors.emergency_contact_phone ? 'border-red-500' : ''}
                  />
                  <FieldError error={errors.emergency_contact_phone} />
                </div>
              </div>
            </SectionCard>

            {/* Tenant Credentials (only for creating new tenant accounts) */}
            {!isEditing && (
              <SectionCard icon={Shield} title="بيانات تسجيل الدخول (اختياري)">
                <div className="space-y-4">
                  <p className="text-sm text-muted-foreground mb-4 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4" />
                    إضافة بيانات تسجيل الدخول تتيح للمستأجر الوصول إلى البوابة الإلكترونية
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <FieldLabel>اسم المستخدم</FieldLabel>
                      <Input
                        type="text"
                        value={formData.username || ''}
                        onChange={(e) => handleInputChange('username', e.target.value)}
                        placeholder="اسم المستخدم أو البريد الإلكتروني"
                        disabled={isLoading}
                        dir="ltr"
                        className={errors.username ? 'border-red-500' : ''}
                      />
                      <FieldError error={errors.username} />
                    </div>

                    <div>
                      <FieldLabel>كلمة المرور</FieldLabel>
                      <Input
                        type="password"
                        value={formData.password || ''}
                        onChange={(e) => handleInputChange('password', e.target.value)}
                        placeholder="كلمة المرور (6 أحرف على الأقل)"
                        disabled={isLoading}
                        dir="ltr"
                        className={errors.password ? 'border-red-500' : ''}
                      />
                      <FieldError error={errors.password} />
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    ملاحظة: إذا تم إدخال اسم المستخدم وكلمة المرور، سيتم إنشاء حساب للمستأجر للوصول إلى البوابة
                  </p>
                </div>
              </SectionCard>
            )}

            {/* Notes */}
            <SectionCard icon={FileText} title="ملاحظات">
              <div>
                <FieldLabel>ملاحظات إضافية</FieldLabel>
                <textarea
                  value={formData.notes}
                  onChange={(e) => handleInputChange('notes', e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border-2 border-border bg-background text-right resize-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all duration-200 min-h-[100px]"
                  rows={3}
                  placeholder="أضف ملاحظات إضافية حول المستأجر (اختياري)..."
                  disabled={isLoading}
                />
              </div>
            </SectionCard>
          </form>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-4 p-6 border-t border-border/50 bg-cyan-950/10">
          <Button 
            variant="outline" 
            onClick={onClose} 
            disabled={isLoading}
            className="text-color-white min-w-[100px]"
          >
            إلغاء
          </Button>
          <Button 
            onClick={handleSubmit} 
            disabled={isLoading} 
            loading={isLoading}
            className="min-w-[140px] bg-cyan-600 hover:bg-cyan-700 border-cyan-600"
          >
            <Save className="w-4 h-4 ml-2" />
            {isEditing ? 'حفظ التعديلات' : 'إضافة المستأجر'}
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
