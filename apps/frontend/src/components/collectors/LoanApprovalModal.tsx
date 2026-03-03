'use client';

import { useState, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { advanceApi } from '@/lib/api';
import { OwnerAdvance } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  X, CheckCircle, XCircle, User, Building2, Calendar, FileText,
  ZoomIn, ZoomOut, Maximize2, Download, DollarSign,
} from 'lucide-react';
import { toast } from 'sonner';

interface LoanApprovalModalProps {
  advance: OwnerAdvance;
  collectorId: string;
  onClose: () => void;
}

export default function LoanApprovalModal({ advance, collectorId, onClose }: LoanApprovalModalProps) {
  const queryClient = useQueryClient();
  const [autoDeduct, setAutoDeduct] = useState(true);
  const [rejectReason, setRejectReason] = useState('');
  const [showRejectReason, setShowRejectReason] = useState(false);
  const [imageZoom, setImageZoom] = useState(1);
  const [isImageLightboxOpen, setIsImageLightboxOpen] = useState(false);

  const formatCurrency = (v: number | string | undefined) => {
    if (v === undefined || v === null) return '0';
    const n = typeof v === 'string' ? parseFloat(v) : v;
    return isNaN(n) ? '0' : n.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
  };

  const formatDate = (s: string) =>
    new Date(s).toLocaleDateString('ar-IQ', {
      year: 'numeric', month: 'long', day: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });

  const approveMutation = useMutation({
    mutationFn: () => advanceApi.approve(advance.id, autoDeduct),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['collector-loans', collectorId] });
      queryClient.invalidateQueries({ queryKey: ['advances'] });
      queryClient.invalidateQueries({ queryKey: ['advances-summary'] });
      toast.success('تمت الموافقة على طلب السلفة بنجاح');
      onClose();
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message_ar || 'فشل في الموافقة على الطلب');
    },
  });

  const rejectMutation = useMutation({
    mutationFn: () => advanceApi.reject(advance.id, rejectReason || undefined),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['collector-loans', collectorId] });
      queryClient.invalidateQueries({ queryKey: ['advances'] });
      queryClient.invalidateQueries({ queryKey: ['advances-summary'] });
      toast.success('تم رفض طلب السلفة');
      onClose();
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message_ar || 'فشل في رفض الطلب');
    },
  });

  const isLoading = approveMutation.isPending || rejectMutation.isPending;
  const canAct = advance.status === 'awaiting_approval' && !isLoading;

  const getImageUrl = () => {
    if (!advance.receipt_url) return '';
    return advance.receipt_url.startsWith('http')
      ? advance.receipt_url
      : `${process.env.NEXT_PUBLIC_API_URL || '/api'}${advance.receipt_url}`;
  };

  const handleDownload = () => {
    const url = getImageUrl();
    const link = document.createElement('a');
    link.href = url;
    link.download = `loan-receipt-${advance.id}.${advance.receipt_url?.split('.').pop() || 'jpg'}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isLoading && !isImageLightboxOpen) onClose();
      if (e.key === 'Escape' && isImageLightboxOpen) setIsImageLightboxOpen(false);
    };
    document.addEventListener('keydown', handleEscape);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = '';
    };
  }, [onClose, isLoading, isImageLightboxOpen]);

  return (
    <>
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[60] p-4 pb-24 md:pb-4"
        onClick={onClose}
        dir="rtl"
      >
        <Card
          className="w-full max-w-4xl bg-white shadow-2xl max-h-[90vh] overflow-hidden flex flex-col"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <CardHeader className="border-b border-slate-200 bg-gradient-to-r from-amber-50 to-white">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-amber-500 to-amber-600 rounded-xl flex items-center justify-center shadow-lg">
                  <DollarSign className="w-6 h-6 text-white" />
                </div>
                <div>
                  <CardTitle className="text-2xl text-slate-900">طلب سلفة بانتظار الموافقة</CardTitle>
                  <p className="text-sm text-slate-600 mt-1">مراجعة والبت في طلب السلفة المقدم من المحصل</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="px-3 py-1 bg-amber-100 text-amber-800 rounded-full text-sm font-semibold flex items-center gap-2">
                  <FileText className="w-4 h-4" />
                  بانتظار الموافقة
                </span>
                <button
                  onClick={onClose}
                  className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                  disabled={isLoading}
                >
                  <X className="w-5 h-5 text-slate-600" />
                </button>
              </div>
            </div>
          </CardHeader>

          <CardContent className="flex-1 overflow-y-auto p-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Left Column - Loan Details */}
              <div className="space-y-6">
                {/* Amount */}
                <div className="bg-gradient-to-br from-amber-50 to-amber-100/50 rounded-xl p-6 border border-amber-200">
                  <div className="text-sm text-slate-600 mb-2">مبلغ السلفة</div>
                  <div className="text-4xl font-bold text-amber-800">{formatCurrency(advance.amount)} دينار</div>
                </div>

                {/* Details */}
                <div className="space-y-3">
                  <div className="flex items-start gap-3 p-3 bg-slate-50 rounded-lg">
                    <User className="w-5 h-5 text-slate-600 mt-0.5" />
                    <div>
                      <div className="text-xs text-slate-500">المالك</div>
                      <div className="font-semibold text-slate-900">{advance.owner?.name || 'غير محدد'}</div>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 bg-amber-50 rounded-lg border border-amber-200">
                    <User className="w-5 h-5 text-amber-600 mt-0.5" />
                    <div>
                      <div className="text-xs text-amber-700">المحصل (مقدم الطلب)</div>
                      <div className="font-semibold text-amber-900">
                        {advance.requested_by_collector?.name || 'غير محدد'}
                      </div>
                    </div>
                  </div>

                  {advance.building && (
                    <div className="flex items-start gap-3 p-3 bg-slate-50 rounded-lg">
                      <Building2 className="w-5 h-5 text-slate-600 mt-0.5" />
                      <div>
                        <div className="text-xs text-slate-500">المبنى</div>
                        <div className="font-semibold text-slate-900">{advance.building.name_ar}</div>
                      </div>
                    </div>
                  )}

                  <div className="flex items-start gap-3 p-3 bg-slate-50 rounded-lg">
                    <Calendar className="w-5 h-5 text-slate-600 mt-0.5" />
                    <div>
                      <div className="text-xs text-slate-500">تاريخ الطلب</div>
                      <div className="font-semibold text-slate-900">{formatDate(advance.created_at)}</div>
                    </div>
                  </div>
                </div>

                {/* Notes */}
                {advance.notes_ar && (
                  <div className="bg-slate-50 rounded-lg p-4">
                    <div className="text-sm font-semibold text-slate-700 mb-1">ملاحظات المحصل</div>
                    <p className="text-slate-800">{advance.notes_ar}</p>
                  </div>
                )}
                {advance.notes && advance.notes !== advance.notes_ar && (
                  <div className="bg-slate-50 rounded-lg p-4">
                    <div className="text-sm font-semibold text-slate-700 mb-1">Notes</div>
                    <p className="text-slate-800">{advance.notes}</p>
                  </div>
                )}

                {/* auto_deduct toggle — admin sets this */}
                {canAct && (
                  <div className="border border-slate-200 rounded-lg p-4">
                    <div className="text-sm font-semibold text-slate-700 mb-3">إعدادات الخصم</div>
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={autoDeduct}
                        onChange={(e) => setAutoDeduct(e.target.checked)}
                        className="w-5 h-5 accent-violet-600"
                      />
                      <div>
                        <div className="text-sm font-medium text-slate-800">خصم تلقائي من الإيجار</div>
                        <div className="text-xs text-slate-500">يُخصم تلقائياً من حصة المالك عند تحصيل الإيجار</div>
                      </div>
                    </label>
                  </div>
                )}

                {/* Reject reason toggle */}
                {canAct && (
                  <div className="border-t border-slate-200 pt-4">
                    <button
                      onClick={() => setShowRejectReason(!showRejectReason)}
                      className="text-sm text-rose-600 hover:text-rose-700"
                    >
                      {showRejectReason ? 'إخفاء' : '+ إضافة سبب الرفض (اختياري)'}
                    </button>
                    {showRejectReason && (
                      <textarea
                        value={rejectReason}
                        onChange={(e) => setRejectReason(e.target.value)}
                        placeholder="سبب الرفض..."
                        className="mt-2 w-full p-3 border border-slate-300 rounded-lg resize-none text-sm focus:border-violet-400 focus:ring-1 focus:ring-violet-400"
                        rows={3}
                        disabled={isLoading}
                      />
                    )}
                  </div>
                )}
              </div>

              {/* Right Column - Receipt */}
              <div className="space-y-4">
                <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                  <div className="flex items-center justify-between mb-3">
                    <div className="text-sm font-semibold text-slate-700">إيصال السلفة (إن وجد)</div>
                    {advance.receipt_url && (
                      <div className="flex items-center gap-2">
                        <button
                          onClick={handleDownload}
                          className="p-1.5 hover:bg-slate-200 rounded transition-colors"
                          title="تحميل"
                        >
                          <Download className="w-4 h-4 text-slate-600" />
                        </button>
                        <button
                          onClick={() => setIsImageLightboxOpen(true)}
                          className="p-1.5 hover:bg-slate-200 rounded transition-colors"
                          title="عرض كامل الشاشة"
                        >
                          <Maximize2 className="w-4 h-4 text-slate-600" />
                        </button>
                      </div>
                    )}
                  </div>
                  {advance.receipt_url ? (
                    <div
                      className="relative bg-white rounded-lg border-2 border-slate-300 overflow-hidden cursor-pointer group"
                      onClick={() => setIsImageLightboxOpen(true)}
                    >
                      <div className="relative aspect-video bg-slate-100 flex items-center justify-center">
                        <img
                          src={getImageUrl()}
                          alt="Loan receipt"
                          className="w-full h-full object-contain transition-transform duration-200 group-hover:scale-105"
                          onError={(e) => { e.currentTarget.style.display = 'none'; }}
                        />
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center">
                          <div className="opacity-0 group-hover:opacity-100 transition-opacity bg-white/90 rounded-full p-3 shadow-lg">
                            <Maximize2 className="w-6 h-6 text-slate-700" />
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="h-48 flex items-center justify-center bg-slate-100 rounded-lg border-2 border-dashed border-slate-300">
                      <div className="text-center">
                        <FileText className="w-10 h-10 text-slate-400 mx-auto mb-2" />
                        <p className="text-sm text-slate-500">لا يوجد إيصال مرفق</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </CardContent>

          {/* Footer */}
          {canAct && (
            <div className="border-t border-slate-200 bg-slate-50 p-4 flex items-center justify-end gap-3 sticky bottom-0 z-10">
              <Button variant="outline" onClick={onClose} disabled={isLoading} className="border-slate-300">
                إلغاء
              </Button>
              <Button
                onClick={() => rejectMutation.mutate()}
                disabled={isLoading}
                className="bg-rose-600 hover:bg-rose-700 text-white font-semibold"
              >
                <XCircle className="w-4 h-4 ml-2" />
                رفض
              </Button>
              <Button
                onClick={() => approveMutation.mutate()}
                disabled={isLoading}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
              >
                <CheckCircle className="w-4 h-4 ml-2" />
                موافقة
              </Button>
            </div>
          )}
        </Card>
      </div>

      {/* Lightbox */}
      {isImageLightboxOpen && advance.receipt_url && (
        <div
          className="fixed inset-0 bg-black/95 backdrop-blur-sm z-[70] flex items-center justify-center p-4"
          onClick={() => setIsImageLightboxOpen(false)}
        >
          <div className="relative w-full h-full flex items-center justify-center">
            <button
              onClick={() => setIsImageLightboxOpen(false)}
              className="absolute top-4 right-4 z-10 p-3 bg-white/10 hover:bg-white/20 rounded-full backdrop-blur-sm transition-colors"
            >
              <X className="w-6 h-6 text-white" />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); handleDownload(); }}
              className="absolute top-4 left-4 z-10 p-3 bg-white/10 hover:bg-white/20 rounded-full backdrop-blur-sm transition-colors"
            >
              <Download className="w-6 h-6 text-white" />
            </button>
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-full px-4 py-2">
              <button
                onClick={(e) => { e.stopPropagation(); setImageZoom(z => Math.max(z - 0.25, 0.5)); }}
                disabled={imageZoom <= 0.5}
                className="p-2 hover:bg-white/20 rounded-full transition-colors disabled:opacity-50"
              >
                <ZoomOut className="w-5 h-5 text-white" />
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); setImageZoom(1); }}
                className="px-4 py-2 text-sm bg-white/20 hover:bg-white/30 rounded-full transition-colors text-white font-medium min-w-[60px]"
              >
                {Math.round(imageZoom * 100)}%
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); setImageZoom(z => Math.min(z + 0.25, 3)); }}
                disabled={imageZoom >= 3}
                className="p-2 hover:bg-white/20 rounded-full transition-colors disabled:opacity-50"
              >
                <ZoomIn className="w-5 h-5 text-white" />
              </button>
            </div>
            <div className="relative max-w-full max-h-full overflow-auto" onClick={(e) => e.stopPropagation()}>
              <img
                src={getImageUrl()}
                alt="Loan receipt"
                className="max-w-full max-h-[90vh] object-contain"
                style={{ transform: `scale(${imageZoom})` }}
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
