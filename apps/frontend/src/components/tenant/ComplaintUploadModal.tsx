'use client';

import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { tenantApi } from '@/lib/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { X, Upload, Camera, CheckCircle, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';

interface ComplaintUploadModalProps {
  onClose: () => void;
  onSuccess?: () => void;
}

export default function ComplaintUploadModal({ onClose, onSuccess }: ComplaintUploadModalProps) {
  const [description, setDescription] = useState<string>('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);

  const uploadMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      return tenantApi.createComplaint(formData);
    },
    onSuccess: () => {
      setShowSuccess(true);
      // Auto close after 3 seconds
      setTimeout(() => {
        setShowSuccess(false);
        onSuccess?.();
        onClose();
      }, 3000);
    },
    onError: (error: any) => {
      toast.error(error.message || 'فشل في رفع الشكوى');
    },
  });

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg'];
    if (!allowedTypes.includes(file.type)) {
      toast.error('نوع الملف غير مدعوم. يُسمح بصور JPEG/PNG فقط');
      return;
    }

    // Validate file size (5MB max)
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      toast.error('حجم الملف يتجاوز الحد المسموح به (5 ميجابايت)');
      return;
    }

    setSelectedFile(file);

    // Create preview for images
    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFilePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      setFilePreview(null);
    }
  };

  const handleSubmit = () => {
    if (!selectedFile) {
      toast.error('يرجى اختيار صورة للشكوى');
      return;
    }

    const formData = new FormData();
    formData.append('image', selectedFile);
    if (description) formData.append('description_ar', description);

    uploadMutation.mutate(formData);
  };

  // Success message overlay
  if (showSuccess) {
    return (
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 ios-safe-area p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          className="bg-white rounded-2xl p-8 md:p-10 max-w-md w-full mx-4 shadow-2xl"
        >
          <div className="flex flex-col items-center text-center space-y-4">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.1, type: 'spring', stiffness: 200 }}
              className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center"
            >
              <CheckCircle className="w-12 h-12 text-green-600" />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="space-y-2"
            >
              <h3 className="text-2xl font-bold text-gray-900">تم بنجاح!</h3>
              <p className="text-gray-600 text-lg leading-relaxed">
                تم رفع الشكوى بنجاح! تم استلامها من قبل الإدارة وسيتم اصلاح المشكلة في اقرب وقت
              </p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="pt-4"
            >
              <div className="w-16 h-1 bg-gray-200 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: '0%' }}
                  animate={{ width: '100%' }}
                  transition={{ duration: 3, ease: 'linear' }}
                  className="h-full bg-primary"
                />
              </div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 ios-safe-area p-4">
      <Card className="w-full max-w-2xl bg-white md:rounded-lg ios-modal-enter max-h-[90vh] flex flex-col">
        <CardHeader className="sticky top-0 bg-white z-10 border-b md:border-b-0 pb-3 md:pb-6">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg md:text-xl">رفع شكوى</CardTitle>
              <CardDescription className="text-sm md:text-base">
                قم برفع صورة توضح المشكلة مع وصف مختصر
              </CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={onClose}
              disabled={uploadMutation.isPending}
              className="touch-target min-w-[44px] min-h-[44px]"
            >
              <X className="w-5 h-5" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4 md:space-y-6 pb-4 md:pb-6 mobile-scroll flex-1 overflow-y-auto">
          {/* Info Alert */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5" />
              <div>
                <p className="font-semibold text-blue-900 mb-1">معلومة</p>
                <p className="text-sm text-blue-800">
                  سيتم إرسال الشكوى للإدارة والمحصلين للمراجعة والمتابعة.
                </p>
              </div>
            </div>
          </div>

          {/* Image Upload */}
          <div>
            <label className="block text-sm md:text-base font-medium text-gray-700 mb-2">
              صورة الشكوى * <span className="text-gray-500 text-xs">(JPEG, PNG، الحد الأقصى 5 ميجابايت)</span>
            </label>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 md:p-6 text-center hover:border-primary transition-colors min-h-[120px] flex items-center justify-center">
              <input
                type="file"
                id="complaint-image"
                accept="image/jpeg,image/png,image/jpg"
                capture="environment"
                onChange={handleFileSelect}
                className="hidden"
                disabled={uploadMutation.isPending}
              />
              <label
                htmlFor="complaint-image"
                className="cursor-pointer flex flex-col items-center gap-3 w-full touch-target"
              >
                {filePreview ? (
                  <>
                    <img
                      src={filePreview}
                      alt="Complaint preview"
                      className="max-h-64 md:max-h-48 w-full object-contain rounded-lg border border-gray-200"
                    />
                    <p className="text-sm text-gray-600 break-all px-2">{selectedFile?.name}</p>
                  </>
                ) : (
                  <>
                    <div className="flex gap-4">
                      <div className="flex flex-col items-center gap-2">
                        <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center">
                          <Camera className="w-8 h-8 text-gray-400" />
                        </div>
                        <span className="text-xs text-gray-500">التقط صورة</span>
                      </div>
                      <div className="flex flex-col items-center gap-2">
                        <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center">
                          <Upload className="w-8 h-8 text-gray-400" />
                        </div>
                        <span className="text-xs text-gray-500">اختر من المعرض</span>
                      </div>
                    </div>
                    <div>
                      <p className="text-sm md:text-base font-medium text-gray-700">
                        انقر لاختيار صورة أو التقط صورة
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        JPEG, PNG (حد أقصى 5 ميجابايت)
                      </p>
                    </div>
                  </>
                )}
              </label>
            </div>
            {selectedFile && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSelectedFile(null);
                  setFilePreview(null);
                }}
                className="mt-2"
                disabled={uploadMutation.isPending}
              >
                إزالة الصورة
              </Button>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm md:text-base font-medium text-gray-700 mb-2">
              وصف المشكلة (اختياري)
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="أضف وصفاً للمشكلة..."
              className="w-full mobile-input px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary min-h-[100px] touch-action-manipulation text-right"
              rows={4}
              disabled={uploadMutation.isPending}
            />
          </div>

          {/* Actions */}
          <div className="flex flex-col md:flex-row gap-3 justify-end pt-4 border-t sticky bottom-0 bg-white pb-2 md:pb-0">
            <Button
              variant="outline"
              onClick={onClose}
              disabled={uploadMutation.isPending}
              className="w-full md:w-auto mobile-button order-2 md:order-1 touch-target"
            >
              إلغاء
            </Button>
            <Button
              onClick={handleSubmit}
              className="w-full md:w-auto mobile-button bg-primary hover:bg-primary/90 text-white order-1 md:order-2 touch-target"
              disabled={uploadMutation.isPending || !selectedFile}
            >
              {uploadMutation.isPending ? (
                <>
                  <span className="animate-spin mr-2">⏳</span>
                  جاري الرفع...
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4 mr-2" />
                  رفع الشكوى
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}




