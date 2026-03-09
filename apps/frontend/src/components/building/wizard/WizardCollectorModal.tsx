'use client';

import { useState, useRef, useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import { X, User, Paperclip, Upload, Trash2, Users, Plus, Check } from 'lucide-react';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { WizardCollector, WizardCollectorNew, OwnerDocument } from '../../../types/wizard';
import { collectorApi } from '../../../lib/api';

type Mode = 'create' | 'choose';

interface WizardCollectorModalProps {
  onAdd: (collector: WizardCollector) => void;
  onClose: () => void;
}

export default function WizardCollectorModal({ onAdd, onClose }: WizardCollectorModalProps) {
  const [mode, setMode] = useState<Mode>('create');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    username: '',
    password: '',
    confirmPassword: '',
    national_id: '',
  });

  const [documents, setDocuments] = useState<OwnerDocument[]>([]);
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
    if (!formData.password) {
      newErrors.password = 'كلمة المرور مطلوبة';
    } else if (formData.password.length < 6) {
      newErrors.password = 'كلمة المرور يجب أن تكون 6 أحرف على الأقل';
    }
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'كلمة المرور غير متطابقة';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmitCreate = () => {
    if (!validateCreate()) return;
    const newCollector: WizardCollectorNew = {
      type: 'new',
      name: formData.name.trim(),
      phone: formData.phone.trim() || undefined,
      username: formData.username.trim(),
      password: formData.password,
      national_id: formData.national_id.trim() || undefined,
      documents,
    };
    onAdd(newCollector);
  };

  const handleSelectExisting = (collector: { id: string; name?: string; username?: string }) => {
    onAdd({ type: 'existing', collector_id: collector.id, name: collector.name, username: collector.username });
  };

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg" dir="rtl">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
              <Users className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">إضافة محصل</h2>
              <p className="text-sm text-gray-500">
                إنشاء محصل جديد أو اختيار من الموجودين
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

        {/* Mode Tabs */}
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

        {/* Body */}
        <div className="p-6 space-y-4 max-h-[65vh] overflow-y-auto">
          {mode === 'create' ? (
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
                  label="كلمة المرور *"
                  type="password"
                  value={formData.password}
                  onChange={(e) => handleChange('password', e.target.value)}
                  placeholder="6 أحرف على الأقل"
                  error={errors.password}
                />

                <Input
                  label="تأكيد كلمة المرور *"
                  type="password"
                  value={formData.confirmPassword}
                  onChange={(e) => handleChange('confirmPassword', e.target.value)}
                  placeholder="أعد إدخال كلمة المرور"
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
            </>
          ) : (
            <div className="space-y-3">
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

        {/* Footer */}
        <div className="flex justify-end gap-3 p-6 border-t border-gray-200">
          <Button variant="outline" onClick={onClose}>
            إلغاء
          </Button>
          {mode === 'create' ? (
            <Button onClick={handleSubmitCreate}>إضافة المحصل</Button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
