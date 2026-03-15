'use client';

import { useState, useEffect } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { utilityBillApi } from '../../lib/api';
import { useAuth } from '../../hooks/useAuth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { X, Upload, Camera, CheckCircle, Search, XCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import ImageViewer from '../ui/ImageViewer';

interface BillUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  editingBill?: any | null;
}

export default function BillUploadModal({ isOpen, onClose, onSuccess, editingBill }: BillUploadModalProps) {
  const { user } = useAuth();
  const [note, setNote] = useState<string>('');
  const [noteAr, setNoteAr] = useState<string>('');
  const [amount, setAmount] = useState<string>('');
  const [billType, setBillType] = useState<'electric' | 'water' | 'combined'>('combined');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [selectedRecipients, setSelectedRecipients] = useState<Set<string>>(new Set());
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [showImagePreview, setShowImagePreview] = useState(false);

  // Load available recipients - uses the same query as backend which joins with users table
  const { data: recipients = [], isLoading: loadingRecipients, error: recipientsError } = useQuery({
    queryKey: ['bill-recipients', user?.id],
    queryFn: () => utilityBillApi.getAvailableRecipients(),
    enabled: isOpen && !!user, // Load recipients for both create and edit
    retry: 2,
  });

  // Debug logging
  useEffect(() => {
    if (isOpen && !editingBill) {
      console.log('BillUploadModal - Recipients data:', {
        recipients,
        count: recipients.length,
        loading: loadingRecipients,
        error: recipientsError,
        userId: user?.id,
      });
    }
  }, [isOpen, editingBill, recipients, loadingRecipients, recipientsError, user?.id]);

  // Load bill data if editing
  useEffect(() => {
    if (editingBill) {
      setNote(editingBill.note || '');
      setNoteAr(editingBill.note_ar || '');
      setAmount(editingBill.amount?.toString() || '');
      setBillType(editingBill.bill_type || 'combined');
      setSelectedFile(null); // Reset selected file - user can choose to replace or keep current
      if (editingBill.bill_image_url) {
        const imageUrl = editingBill.bill_image_url.startsWith('/uploads/bills')
          ? editingBill.bill_image_url.replace('/uploads/bills', '/api/uploads/bills')
          : editingBill.bill_image_url;
        setFilePreview(imageUrl);
      } else {
        setFilePreview(null);
      }
      // Pre-select recipients if editing - now editable
      if (editingBill.recipients) {
        const recipientIds = editingBill.recipients.map((r: any) => r.tenant_id);
        setSelectedRecipients(new Set(recipientIds));
      } else {
        setSelectedRecipients(new Set());
      }
    } else {
      // Reset form when creating new
      setNote('');
      setNoteAr('');
      setAmount('');
      setBillType('combined');
      setSelectedFile(null);
      setFilePreview(null);
      setSelectedRecipients(new Set());
      setSearchTerm('');
    }
  }, [editingBill, isOpen]);

  const uploadMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      if (editingBill) {
        // Update existing bill - send FormData (with or without image)
        return utilityBillApi.updateBillWithImage(editingBill.id, formData);
      } else {
        // Create new bill
        return utilityBillApi.uploadBill(formData);
      }
    },
    onSuccess: () => {
      toast.success(editingBill ? 'تم تحديث الفاتورة بنجاح' : 'تم رفع الفاتورة بنجاح');
      onSuccess?.();
      onClose();
    },
    onError: (error: any) => {
      toast.error(error.message || (editingBill ? 'فشل في تحديث الفاتورة' : 'فشل في رفع الفاتورة'));
    },
  });

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg'];
    if (!allowedTypes.includes(file.type)) {
      toast.error('نوع الملف غير مدعوم. يُسمح بصور JPEG/PNG فقط');
      return;
    }

    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      toast.error('حجم الملف يتجاوز الحد المسموح به (5 ميجابايت)');
      return;
    }

    setSelectedFile(file);

    const reader = new FileReader();
    reader.onloadend = () => {
      setFilePreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const toggleRecipient = (tenantId: string) => {
    const newSet = new Set(selectedRecipients);
    if (newSet.has(tenantId)) {
      newSet.delete(tenantId);
    } else {
      newSet.add(tenantId);
    }
    setSelectedRecipients(newSet);
  };

  const handleSubmit = () => {
    // Validate amount (required)
    const amountNum = parseFloat(amount);
    if (!amount || isNaN(amountNum) || amountNum < 0) {
      toast.error('يرجى إدخال المبلغ');
      return;
    }

    if (editingBill) {
      // Validate recipients
      if (selectedRecipients.size === 0) {
        toast.error('يرجى اختيار مستلم واحد على الأقل');
        return;
      }

      // Update existing bill
      const formData = new FormData();
      
      // Add new image if selected
      if (selectedFile) {
        formData.append('bill_image', selectedFile);
      }
      
      // Add other fields
      if (note) formData.append('note', note);
      if (noteAr) formData.append('note_ar', noteAr);
      if (amount) formData.append('amount', amount);
      formData.append('bill_type', billType);

      // Add recipients (always required)
      const recipientsArray = Array.from(selectedRecipients).map(tenantId => {
        const recipient = recipients.find((r: any) => r.tenant_id === tenantId);
        return {
          tenant_id: tenantId,
          unit_id: recipient?.unit_id || undefined,
          renter_id: recipient?.renter_id || undefined,
        };
      });
      formData.append('recipients', JSON.stringify(recipientsArray));

      uploadMutation.mutate(formData);
      return;
    }

    // Validate for new bill - recipients required
    if (selectedRecipients.size === 0) {
      toast.error('يرجى اختيار مستلم واحد على الأقل');
      return;
    }

    const formData = new FormData();
    if (selectedFile) formData.append('bill_image', selectedFile);
    if (note) formData.append('note', note);
    if (noteAr) formData.append('note_ar', noteAr);
    if (amount) formData.append('amount', amount);
    formData.append('bill_type', billType);

    // Add recipients
    const recipientsArray = Array.from(selectedRecipients).map(tenantId => {
      const recipient = recipients.find((r: any) => r.tenant_id === tenantId);
      return {
        tenant_id: tenantId,
        unit_id: recipient?.unit_id || undefined,
        renter_id: recipient?.renter_id || undefined,
      };
    });
    formData.append('recipients', JSON.stringify(recipientsArray));

    uploadMutation.mutate(formData);
  };

  const filteredRecipients = recipients.filter((recipient: any) => {
    const searchLower = searchTerm.toLowerCase();
    return (
      recipient.tenant_name?.toLowerCase().includes(searchLower) ||
      recipient.unit_number?.toLowerCase().includes(searchLower) ||
      recipient.building_name_ar?.toLowerCase().includes(searchLower)
    );
  });

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 ios-safe-area p-4">
        <Card className="w-full max-w-2xl bg-white md:rounded-lg ios-modal-enter max-h-[90vh] flex flex-col">
          <CardHeader className="sticky top-0 bg-white z-10 border-b pb-3 md:pb-6">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-lg md:text-xl">
                  {editingBill ? 'تعديل الفاتورة' : 'رفع فاتورة خدمات'}
                </CardTitle>
                <CardDescription className="text-sm md:text-base">
                  {editingBill ? 'قم بتعديل تفاصيل الفاتورة' : 'قم برفع صورة الفاتورة واختر المستلمين'}
                </CardDescription>
              </div>
              <Button variant="ghost" size="sm" onClick={onClose}>
                <X className="w-5 h-5" />
              </Button>
            </div>
          </CardHeader>

          <CardContent className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
            {/* Bill Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">نوع الفاتورة</label>
              <div className="flex gap-2">
                {(['electric', 'water', 'combined'] as const).map((type) => (
                  <Button
                    key={type}
                    variant={billType === type ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setBillType(type)}
                  >
                    {type === 'electric' ? 'كهرباء' : type === 'water' ? 'مياه' : 'مشتركة'}
                  </Button>
                ))}
              </div>
            </div>

            {/* Image Upload */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                صورة الفاتورة <span className="text-gray-500 text-xs">(اختياري)</span>
              </label>
              {filePreview ? (
                <div className="relative">
                  <img
                    src={filePreview}
                    alt="Preview"
                    className="w-full h-48 object-contain rounded-lg border border-gray-200 cursor-pointer"
                    onClick={() => setShowImagePreview(true)}
                  />
                  <Button
                    variant="destructive"
                    size="sm"
                    className="absolute top-2 right-2 z-10"
                    onClick={(e) => {
                      e.stopPropagation(); // Prevent triggering image preview
                      setSelectedFile(null);
                      // Clear preview to allow selecting new image
                      setFilePreview(null);
                    }}
                  >
                    <XCircle className="w-4 h-4" />
                  </Button>
                  {editingBill && (
                    <div className="absolute bottom-2 left-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
                      {selectedFile ? 'صورة جديدة' : 'الصورة الحالية'}
                    </div>
                  )}
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                  <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    <Upload className="w-10 h-10 text-gray-400 mb-2" />
                    <p className="text-sm text-gray-600 mb-1">
                      {editingBill ? 'انقر لاستبدال الصورة' : 'انقر لرفع الصورة'}
                    </p>
                    <p className="text-xs text-gray-500">JPEG أو PNG (حد أقصى 5 ميجابايت)</p>
                  </div>
                  <input
                    type="file"
                    className="hidden"
                    accept="image/jpeg,image/png,image/jpg"
                    onChange={handleFileSelect}
                  />
                </label>
              )}
            </div>

            {/* Amount */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">المبلغ *</label>
              <Input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                step="0.01"
                min="0"
              />
            </div>

            {/* Note (English) */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">ملاحظة (إنجليزي)</label>
              <Textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Note (optional)"
                rows={2}
              />
            </div>

            {/* Note (Arabic) */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">ملاحظة (عربي)</label>
              <Textarea
                value={noteAr}
                onChange={(e) => setNoteAr(e.target.value)}
                placeholder="ملاحظة (اختياري)"
                rows={2}
              />
            </div>

            {/* Recipients Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                المستلمون * ({selectedRecipients.size} محدّد)
              </label>
                <div className="relative mb-3">
                  <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <Input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="ابحث عن مستأجر أو وحدة..."
                    className="pr-10"
                  />
                </div>
                <div className="border border-gray-200 rounded-lg max-h-60 overflow-y-auto">
                  {loadingRecipients ? (
                    <div className="p-4 text-center text-gray-500">جاري التحميل...</div>
                  ) : recipientsError ? (
                    <div className="p-4 text-center text-red-500">
                      <p className="text-sm font-medium">خطأ في تحميل المستأجرين</p>
                      <p className="text-xs mt-1 text-gray-500">
                        {recipientsError instanceof Error ? recipientsError.message : 'حدث خطأ غير متوقع'}
                      </p>
                    </div>
                  ) : filteredRecipients.length === 0 ? (
                    <div className="p-4 text-center text-gray-500">
                      {recipients.length === 0 
                        ? 'لا توجد مستأجرين متاحين. تأكد من أن المستأجرين لديهم حسابات مستخدمين نشطة مع دور "tenant".'
                        : 'لا توجد نتائج للبحث'}
                    </div>
                  ) : (
                    filteredRecipients.map((recipient: any) => {
                      const isSelected = selectedRecipients.has(recipient.tenant_id);
                      return (
                        <div
                          key={recipient.tenant_id}
                          className={`p-3 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors ${
                            isSelected ? 'bg-blue-50 border-blue-200' : ''
                          }`}
                          onClick={() => toggleRecipient(recipient.tenant_id)}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex-1">
                              <p className="font-medium text-gray-900">{recipient.tenant_name}</p>
                              <p className="text-sm text-gray-600">
                                {recipient.building_name_ar} - {recipient.unit_number}
                              </p>
                            </div>
                            {isSelected && (
                              <CheckCircle className="w-5 h-5 text-blue-600 flex-shrink-0" />
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
            </div>
          </CardContent>

          <div className="sticky bottom-0 bg-white border-t p-4 md:p-6 flex gap-3">
            <Button variant="outline" onClick={onClose} className="flex-1">
              إلغاء
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={
                uploadMutation.isPending || 
                (selectedRecipients.size === 0) ||
                !amount ||
                isNaN(parseFloat(amount)) ||
                parseFloat(amount) < 0
              }
              className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              title={
                selectedRecipients.size === 0 
                  ? 'يرجى اختيار مستلم واحد على الأقل'
                  : !amount || isNaN(parseFloat(amount)) || parseFloat(amount) < 0
                  ? 'يرجى إدخال المبلغ'
                  : undefined
              }
            >
              {uploadMutation.isPending
                ? 'جاري الحفظ...'
                : editingBill
                ? selectedRecipients.size === 0
                  ? 'اختر مستلمين أولاً'
                  : 'حفظ التغييرات'
                : selectedRecipients.size === 0
                ? 'اختر مستلمين أولاً'
                : !amount || isNaN(parseFloat(amount)) || parseFloat(amount) < 0
                ? 'أدخل المبلغ'
                : 'رفع الفاتورة'}
            </Button>
          </div>
        </Card>
      </div>

      {/* Image Preview Modal */}
      {showImagePreview && filePreview && (
        <ImageViewer
          imageUrl={filePreview}
          alt="Bill Preview"
          onClose={() => setShowImagePreview(false)}
        />
      )}
    </>
  );
}

