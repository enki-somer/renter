'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { expenseApi, authApi } from '@/lib/api';
import { Building } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { X, Upload, FileText, AlertCircle, Building2 } from 'lucide-react';
import { toast } from 'sonner';

interface ExpenseUploadModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

export default function ExpenseUploadModal({ onClose, onSuccess }: ExpenseUploadModalProps) {
  const queryClient = useQueryClient();
  const [amount, setAmount] = useState<string>('');
  const [buildingId, setBuildingId] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [descriptionAr, setDescriptionAr] = useState<string>('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);

  // Format number with commas for display
  const formatNumberWithCommas = (num: number): string => {
    return num.toLocaleString('en-US', { 
      minimumFractionDigits: 0,
      maximumFractionDigits: 0 
    });
  };

  // Parse formatted string to number (remove commas)
  const parseFormattedNumber = (str: string): number => {
    return parseFloat(str.replace(/,/g, '')) || 0;
  };

  // Handle amount input change with comma formatting
  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    // Remove all non-digit characters except decimal point
    const numericValue = value.replace(/[^\d.]/g, '');
    // Parse and format with commas
    const num = parseFloat(numericValue) || 0;
    setAmount(formatNumberWithCommas(num));
  };

  // Fetch collector's buildings
  const { data: buildings = [] } = useQuery({
    queryKey: ['my-buildings'],
    queryFn: authApi.getMyBuildings,
  });

  const uploadMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      return expenseApi.uploadExpense(formData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['expenses'] });
      toast.success('تم رفع إيصال المصروف بنجاح');
      onSuccess();
      onClose();
    },
    onError: (error: any) => {
      toast.error(error.message || 'فشل في رفع إيصال المصروف');
    },
  });

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];
    if (!allowedTypes.includes(file.type)) {
      toast.error('نوع الملف غير مدعوم. يُسمح بصور JPEG/PNG و PDF فقط');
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
    const amountNum = parseFormattedNumber(amount);
    if (!amount || amountNum <= 0) {
      toast.error('يرجى إدخال مبلغ صحيح');
      return;
    }

    if (!selectedFile) {
      toast.error('يرجى اختيار ملف الإيصال');
      return;
    }

    const formData = new FormData();
    formData.append('amount', amountNum.toString());
    formData.append('receipt_file', selectedFile);
    if (buildingId) formData.append('building_id', buildingId);
    if (description) formData.append('description', description);
    if (descriptionAr) formData.append('description_ar', descriptionAr);

    uploadMutation.mutate(formData);
  };

  const formatCurrency = (amount: number | undefined): string => {
    if (amount === undefined || amount === null) return '0';
    return amount.toLocaleString('en-US', { 
      minimumFractionDigits: 0,
      maximumFractionDigits: 0 
    });
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 ios-safe-area p-4">
      <Card className="w-full max-w-2xl bg-white md:rounded-lg ios-modal-enter max-h-[90vh] flex flex-col">
        <CardHeader className="sticky top-0 bg-white z-10 border-b md:border-b-0 pb-3 md:pb-6">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg md:text-xl">رفع إيصال مصروف</CardTitle>
              <CardDescription className="text-sm md:text-base">قم بتحميل إيصال المصروف للمراجعة من قبل المدير</CardDescription>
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
                  سيتم إرسال إيصال المصروف للمدير للمراجعة والموافقة عليه.
                </p>
              </div>
            </div>
          </div>

          {/* Amount Input */}
          <div>
            <label className="block text-sm md:text-base font-medium text-gray-700 mb-2">
              المبلغ * <span className="text-gray-500">(دينار عراقي)</span>
            </label>
            <Input
              type="text"
              value={amount}
              onChange={handleAmountChange}
              placeholder="أدخل المبلغ"
              className="mobile-input text-lg font-semibold"
              inputMode="numeric"
              disabled={uploadMutation.isPending}
            />
          </div>

          {/* Building Selection */}
          {buildings.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                المبنى (اختياري)
                <span className="text-gray-500 text-xs mr-2">- إذا لم يتم التحديد، سيتم توزيع المصروف على جميع المباني</span>
              </label>
              <div className="relative">
                <Building2 className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                <select
                  value={buildingId}
                  onChange={(e) => setBuildingId(e.target.value)}
                  className="w-full mobile-input px-4 py-2 pr-10 border-2 border-gray-300 rounded-lg text-right focus:border-primary focus:ring-3 focus:ring-primary/20 appearance-none bg-white touch-action-manipulation"
                  disabled={uploadMutation.isPending}
                >
                  <option value="">جميع المباني (توزيع تلقائي)</option>
                  {buildings.map((building: Building) => (
                    <option key={building.id} value={building.id}>
                      {building.name_ar}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {/* File Upload */}
          <div>
            <label className="block text-sm md:text-base font-medium text-gray-700 mb-2">
              ملف الإيصال * <span className="text-gray-500 text-xs">(صورة أو PDF، الحد الأقصى 5 ميجابايت)</span>
            </label>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 md:p-6 text-center hover:border-primary transition-colors min-h-[120px] flex items-center justify-center">
              <input
                type="file"
                id="receipt-file"
                accept="image/jpeg,image/png,image/jpg,application/pdf"
                onChange={handleFileSelect}
                className="hidden"
                disabled={uploadMutation.isPending}
                capture="environment"
              />
              <label
                htmlFor="receipt-file"
                className="cursor-pointer flex flex-col items-center gap-3 w-full touch-target"
              >
                {filePreview ? (
                  <>
                    <img
                      src={filePreview}
                      alt="Receipt preview"
                      className="max-h-64 md:max-h-48 w-full object-contain rounded-lg border border-gray-200"
                    />
                    <p className="text-sm text-gray-600 break-all px-2">{selectedFile?.name}</p>
                  </>
                ) : selectedFile ? (
                  <>
                    <FileText className="w-12 h-12 text-gray-400" />
                    <p className="text-sm text-gray-600 break-all px-2">{selectedFile.name}</p>
                  </>
                ) : (
                  <>
                    <Upload className="w-12 h-12 text-gray-400" />
                    <div>
                      <p className="text-sm md:text-base font-medium text-gray-700">
                        انقر لاختيار ملف أو التقط صورة
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        JPEG, PNG, PDF (حد أقصى 5 ميجابايت)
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
                إزالة الملف
              </Button>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm md:text-base font-medium text-gray-700 mb-2">
              الوصف (اختياري)
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="أضف وصفاً للمصروف..."
              className="w-full mobile-input px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary min-h-[80px] touch-action-manipulation"
              disabled={uploadMutation.isPending}
            />
          </div>

          {/* Description Arabic */}
          <div>
            <label className="block text-sm md:text-base font-medium text-gray-700 mb-2">
              الوصف بالعربية (اختياري)
            </label>
            <textarea
              value={descriptionAr}
              onChange={(e) => setDescriptionAr(e.target.value)}
              placeholder="أضف وصفاً للمصروف بالعربية..."
              className="w-full mobile-input px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary min-h-[80px] touch-action-manipulation"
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
              disabled={uploadMutation.isPending || !amount || !selectedFile}
            >
              {uploadMutation.isPending ? (
                <>
                  <span className="animate-spin mr-2">⏳</span>
                  جاري الرفع...
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4 mr-2" />
                  رفع الإيصال
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

