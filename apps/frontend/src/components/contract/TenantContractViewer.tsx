'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { contractApi } from '../../lib/api';
import { Button } from '../ui/button';
import { X, Download, Loader2, FileText } from 'lucide-react';
import { toast } from 'sonner';

interface TenantContractViewerProps {
  leaseId: string;
  onClose: () => void;
}

export default function TenantContractViewer({ leaseId, onClose }: TenantContractViewerProps) {
  const [isDownloading, setIsDownloading] = useState(false);

  const { data: pdfPreview, isLoading: isLoadingPDF } = useQuery({
    queryKey: ['contract-pdf-preview', leaseId],
    queryFn: () => contractApi.getPDFPreview(leaseId),
    enabled: !!leaseId,
  });

  const handleDownloadPDF = async () => {
    try {
      setIsDownloading(true);
      const blob = await contractApi.getPDF(leaseId);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `contract-${leaseId}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      toast.success('تم تحميل العقد', {
        description: 'تم تحميل ملف PDF للعقد',
      });
    } catch (error) {
      console.error('Error downloading PDF:', error);
      toast.error('فشل في تحميل العقد', {
        description: error instanceof Error ? error.message : 'خطأ غير معروف',
      });
    } finally {
      setIsDownloading(false);
    }
  };

  if (isLoadingPDF) {
    return (
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-lg p-8 text-center max-w-md">
          <Loader2 className="w-10 h-10 animate-spin text-gray-600 mx-auto mb-4" />
          <p className="text-gray-600">جاري تحميل العقد...</p>
        </div>
      </div>
    );
  }

  if (!pdfPreview) {
    return (
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-lg p-8 text-center max-w-md">
          <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-800 font-semibold mb-2">لا يوجد عقد</p>
          <p className="text-gray-600 mb-4">لم يتم العثور على عقد الإيجار</p>
          <Button onClick={onClose} variant="outline">إغلاق</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg w-full max-w-7xl h-[90vh] flex flex-col shadow-2xl">
        {/* Header - Read-only for tenants */}
        <div className="border-b bg-gradient-to-r from-gray-50 to-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <FileText className="w-5 h-5 text-gray-600" />
            <h2 className="text-lg font-semibold text-gray-900">عقد الإيجار</h2>
          </div>
          
          <div className="flex items-center gap-2">
            {/* Download PDF Button */}
            <Button
              onClick={handleDownloadPDF}
              disabled={isDownloading}
              size="sm"
              className="gap-2 bg-green-600 hover:bg-green-700 text-white shadow-sm hover:shadow-md transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Download className="w-4 h-4" />
              {isDownloading ? 'جاري التحميل...' : 'تحميل PDF'}
            </Button>
            
            {/* Close Button */}
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="gap-2 hover:bg-gray-100 text-gray-600 transition-colors"
            >
              <X className="w-4 h-4" />
              إغلاق
            </Button>
          </div>
        </div>

        {/* PDF Content - Read-only */}
        <div className="flex-1 overflow-auto bg-gray-100 p-4">
          <iframe
            src={pdfPreview}
            className="w-full h-full min-h-[800px] border-0 rounded-lg shadow-sm bg-white"
            title="Contract PDF"
          />
        </div>
      </div>
    </div>
  );
}





