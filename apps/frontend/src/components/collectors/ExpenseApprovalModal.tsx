'use client';

import { useState, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { expenseApi } from '@/lib/api';
import { ExpenseReceiptWithCollector } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { X, CheckCircle, XCircle, Clock, User, Building2, Calendar, FileText, ZoomIn, ZoomOut, Maximize2, Download } from 'lucide-react';
import { toast } from 'sonner';

interface ExpenseApprovalModalProps {
  expense: ExpenseReceiptWithCollector;
  collectorId: string;
  onClose: () => void;
}

export default function ExpenseApprovalModal({ expense, collectorId, onClose }: ExpenseApprovalModalProps) {
  const queryClient = useQueryClient();
  const [reviewNotes, setReviewNotes] = useState('');
  const [imageZoom, setImageZoom] = useState(1);
  const [showReviewNotes, setShowReviewNotes] = useState(false);
  const [isImageLightboxOpen, setIsImageLightboxOpen] = useState(false);

  const formatCurrency = (amount: number | string | undefined): string => {
    if (amount === undefined || amount === null) return '0';
    const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
    if (isNaN(numAmount)) return '0';
    return numAmount.toLocaleString('en-US', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    });
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('ar-IQ', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const approveMutation = useMutation({
    mutationFn: async () => {
      return expenseApi.approveExpense(expense.id, reviewNotes || undefined);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['collector-expenses', collectorId] });
      toast.success('تم الموافقة على المصروف بنجاح');
      onClose();
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message_ar || 'فشل في الموافقة على المصروف');
    },
  });

  const rejectMutation = useMutation({
    mutationFn: async () => {
      return expenseApi.rejectExpense(expense.id, reviewNotes || undefined);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['collector-expenses', collectorId] });
      toast.success('تم رفض المصروف بنجاح');
      onClose();
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message_ar || 'فشل في رفض المصروف');
    },
  });

  const getStatusBadge = () => {
    switch (expense.status) {
      case 'approved':
        return (
          <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-semibold flex items-center gap-2">
            <CheckCircle className="w-4 h-4" />
            معتمد
          </span>
        );
      case 'rejected':
        return (
          <span className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-sm font-semibold flex items-center gap-2">
            <XCircle className="w-4 h-4" />
            مرفوض
          </span>
        );
      default:
        return (
          <span className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-sm font-semibold flex items-center gap-2">
            <Clock className="w-4 h-4" />
            قيد المراجعة
          </span>
        );
    }
  };

  const handleZoomIn = () => {
    setImageZoom((prev) => Math.min(prev + 0.25, 3));
  };

  const handleZoomOut = () => {
    setImageZoom((prev) => Math.max(prev - 0.25, 0.5));
  };

  const handleResetZoom = () => {
    setImageZoom(1);
  };

  const getImageUrl = () => {
    return expense.receipt_file_url.startsWith('http')
      ? expense.receipt_file_url
      : `${process.env.NEXT_PUBLIC_API_URL || '/api'}${expense.receipt_file_url}`;
  };

  const handleDownloadImage = () => {
    const imageUrl = getImageUrl();
    const link = document.createElement('a');
    link.href = imageUrl;
    link.download = `expense-receipt-${expense.id}.${expense.receipt_file_url.split('.').pop() || 'jpg'}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const isLoading = approveMutation.isPending || rejectMutation.isPending;
  const canApprove = expense.status === 'pending' && !isLoading;

  // Handle Escape key to close modal
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isLoading && !isImageLightboxOpen) {
        onClose();
      }
      if (e.key === 'Escape' && isImageLightboxOpen) {
        setIsImageLightboxOpen(false);
      }
    };

    document.addEventListener('keydown', handleEscape);
    // Prevent body scroll when modal is open
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = '';
    };
  }, [onClose, isLoading, isImageLightboxOpen]);

  return (
<<<<<<< HEAD
    <>
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[60] p-4 pb-24 md:pb-4" onClick={onClose}>
        <Card 
          className="w-full max-w-4xl bg-white shadow-2xl max-h-[90vh] overflow-hidden flex flex-col"
          onClick={(e) => e.stopPropagation()}
        >
=======
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[60] p-4 pb-24 md:pb-4" onClick={onClose}>
      <Card 
        className="w-full max-w-4xl bg-white shadow-2xl max-h-[90vh] overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
>>>>>>> 7fd9f4b676c87f9ba6fa517d0a2e76313b333198
        {/* Header */}
        <CardHeader className="border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gradient-to-br from-primary to-primary/80 rounded-xl flex items-center justify-center shadow-lg">
                <FileText className="w-6 h-6 text-white" />
              </div>
              <div>
                <CardTitle className="text-2xl text-gray-900">تفاصيل المصروف</CardTitle>
                <p className="text-sm text-gray-600 mt-1">مراجعة واعتماد المصروف</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {getStatusBadge()}
              <button
                onClick={onClose}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                disabled={isLoading}
              >
                <X className="w-5 h-5 text-gray-600" />
              </button>
            </div>
          </div>
        </CardHeader>

        <CardContent className="flex-1 overflow-y-auto p-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left Column - Expense Details */}
            <div className="space-y-6">
              {/* Amount & Status */}
              <div className="bg-gradient-to-br from-primary/5 to-primary/10 rounded-xl p-6 border border-primary/20">
                <div className="text-sm text-gray-600 mb-2">المبلغ</div>
                <div className="text-4xl font-bold text-primary">{formatCurrency(expense.amount)} دينار</div>
              </div>

              {/* Expense Information */}
              <div className="space-y-4">
                <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                  <User className="w-5 h-5 text-gray-600 mt-0.5" />
                  <div className="flex-1">
                    <div className="text-sm text-gray-600">المحصل</div>
                    <div className="font-semibold text-gray-900">
                      {expense.collector && expense.collector.name ? expense.collector.name : 'غير محدد'}
<<<<<<< HEAD
                    </div>
=======
                    </div>                 
>>>>>>> 7fd9f4b676c87f9ba6fa517d0a2e76313b333198
                  </div>
                </div>

                {expense.building_id && (
                  <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                    <Building2 className="w-5 h-5 text-gray-600 mt-0.5" />
                    <div className="flex-1">
                      <div className="text-sm text-gray-600">المبنى</div>
                      <div className="font-semibold text-gray-900">مرفق بالمبنى</div>
                    </div>
                  </div>
                )}

                <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                  <Calendar className="w-5 h-5 text-gray-600 mt-0.5" />
                  <div className="flex-1">
                    <div className="text-sm text-gray-600">تاريخ الرفع</div>
                    <div className="font-semibold text-gray-900">{formatDate(expense.created_at)}</div>
                  </div>
                </div>
              </div>

              {/* Description */}
              {(expense.description || expense.description_ar) && (
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="text-sm font-semibold text-gray-700 mb-2">الوصف</div>
                  {expense.description_ar && (
                    <p className="text-gray-900 mb-2">{expense.description_ar}</p>
                  )}
                  {expense.description && (
                    <p className="text-sm text-gray-600">{expense.description}</p>
                  )}
                </div>
              )}

              {/* Review History */}
              {expense.status !== 'pending' && expense.reviewer && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="text-sm font-semibold text-blue-900 mb-2">تاريخ المراجعة</div>
                  <div className="text-sm text-blue-800 mb-1">
                    <span className="font-medium">المراجع:</span> {expense.reviewer.name}
                  </div>
                  {expense.reviewed_at && (
                    <div className="text-sm text-blue-800 mb-2">
                      <span className="font-medium">التاريخ:</span> {formatDate(expense.reviewed_at)}
                    </div>
                  )}
                  {expense.review_notes && (
                    <div className="mt-2 pt-2 border-t border-blue-200">
                      <div className="text-sm font-medium text-blue-900 mb-1">ملاحظات المراجعة:</div>
                      <p className="text-sm text-blue-800">{expense.review_notes}</p>
                    </div>
                  )}
                </div>
              )}

              {/* Review Notes Input (for pending expenses) */}
              {canApprove && (
                <div className="border-t border-gray-200 pt-4">
                  <div className="flex items-center justify-between mb-3">
                    <label className="text-sm font-semibold text-gray-700">ملاحظات المراجعة (اختياري)</label>
                    <button
                      onClick={() => setShowReviewNotes(!showReviewNotes)}
                      className="text-sm text-primary hover:text-primary/80"
                    >
                      {showReviewNotes ? 'إخفاء' : 'إضافة ملاحظات'}
                    </button>
                  </div>
                  {showReviewNotes && (
                    <textarea
                      value={reviewNotes}
                      onChange={(e) => setReviewNotes(e.target.value)}
                      placeholder="أضف ملاحظات حول هذا المصروف..."
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent resize-none"
                      rows={4}
                      disabled={isLoading}
                    />
                  )}
                </div>
              )}
            </div>

            {/* Right Column - Receipt Image */}
            <div className="space-y-4">
              <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                <div className="flex items-center justify-between mb-3">
                  <div className="text-sm font-semibold text-gray-700">إيصال المصروف</div>
                  {expense.receipt_file_url && (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={handleDownloadImage}
                        className="p-1.5 hover:bg-gray-200 rounded transition-colors"
                        title="تحميل الصورة"
                      >
                        <Download className="w-4 h-4 text-gray-600" />
                      </button>
                      <button
                        onClick={() => setIsImageLightboxOpen(true)}
                        className="p-1.5 hover:bg-gray-200 rounded transition-colors"
                        title="عرض كامل الشاشة"
                      >
                        <Maximize2 className="w-4 h-4 text-gray-600" />
                      </button>
                    </div>
                  )}
                </div>
                {expense.receipt_file_url ? (
                  <div 
                    className="relative bg-white rounded-lg border-2 border-gray-300 overflow-hidden cursor-pointer group"
                    onClick={() => setIsImageLightboxOpen(true)}
                  >
                    <div className="relative aspect-video bg-gray-100 flex items-center justify-center">
                      <img
                        src={getImageUrl()}
                        alt="Expense receipt"
                        className="w-full h-full object-contain transition-transform duration-200 group-hover:scale-105"
                        onError={(e) => {
                          console.error('Failed to load expense receipt image:', expense.receipt_file_url);
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-200 flex items-center justify-center">
                        <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-white/90 rounded-full p-3 shadow-lg">
                          <Maximize2 className="w-6 h-6 text-gray-700" />
                        </div>
                      </div>
                    </div>
                    <div className="absolute bottom-2 left-2 bg-black/70 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                      انقر لعرض كامل الشاشة
                    </div>
                  </div>
                ) : (
                  <div className="h-64 flex items-center justify-center bg-gray-100 rounded-lg border-2 border-dashed border-gray-300">
                    <div className="text-center">
                      <FileText className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                      <p className="text-sm text-gray-500">لا يوجد إيصال متاح</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </CardContent>

        {/* Footer - Action Buttons */}
        {canApprove && (
          <div className="border-t border-gray-200 bg-gray-50 p-4 flex items-center justify-end gap-3 sticky bottom-0 z-10">
            <Button
              variant="outline"
              onClick={onClose}
              disabled={isLoading}
              className="border-gray-300"
            >
              إلغاء
            </Button>
            <Button
              onClick={() => rejectMutation.mutate()}
              disabled={isLoading}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              <XCircle className="w-4 h-4 ml-2" />
              رفض
            </Button>
            <Button
              onClick={() => approveMutation.mutate()}
              disabled={isLoading}
              className="bg-green-600 hover:bg-green-700 text-white"
            >
              <CheckCircle className="w-4 h-4 ml-2" />
              موافقة
            </Button>
          </div>
        )}
        </Card>
      </div>

      {/* Full-Screen Image Lightbox */}
      {isImageLightboxOpen && expense.receipt_file_url && (
        <div 
          className="fixed inset-0 bg-black/95 backdrop-blur-sm z-[70] flex items-center justify-center p-4"
          onClick={() => setIsImageLightboxOpen(false)}
        >
          <div className="relative w-full h-full flex items-center justify-center">
            {/* Close Button */}
            <button
              onClick={() => setIsImageLightboxOpen(false)}
              className="absolute top-4 right-4 z-10 p-3 bg-white/10 hover:bg-white/20 rounded-full backdrop-blur-sm transition-colors"
              title="إغلاق"
            >
              <X className="w-6 h-6 text-white" />
            </button>

            {/* Download Button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleDownloadImage();
              }}
              className="absolute top-4 left-4 z-10 p-3 bg-white/10 hover:bg-white/20 rounded-full backdrop-blur-sm transition-colors"
              title="تحميل"
            >
              <Download className="w-6 h-6 text-white" />
            </button>

            {/* Zoom Controls */}
            <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 z-10 flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-full px-4 py-2">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleZoomOut();
                }}
                disabled={imageZoom <= 0.5}
                className="p-2 hover:bg-white/20 rounded-full transition-colors disabled:opacity-50"
                title="تصغير"
              >
                <ZoomOut className="w-5 h-5 text-white" />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleResetZoom();
                }}
                className="px-4 py-2 text-sm bg-white/20 hover:bg-white/30 rounded-full transition-colors text-white font-medium min-w-[60px]"
              >
                {Math.round(imageZoom * 100)}%
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleZoomIn();
                }}
                disabled={imageZoom >= 3}
                className="p-2 hover:bg-white/20 rounded-full transition-colors disabled:opacity-50"
                title="تكبير"
              >
                <ZoomIn className="w-5 h-5 text-white" />
              </button>
            </div>

            {/* Image */}
            <div 
              className="relative max-w-full max-h-full overflow-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={getImageUrl()}
                alt="Expense receipt - Full screen"
                className="max-w-full max-h-[90vh] object-contain"
                style={{ transform: `scale(${imageZoom})` }}
                onError={(e) => {
                  console.error('Failed to load expense receipt image:', expense.receipt_file_url);
                  e.currentTarget.style.display = 'none';
                }}
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}

