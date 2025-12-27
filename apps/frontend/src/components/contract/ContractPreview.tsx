'use client';

import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { contractApi } from '../../lib/api';
import { Button } from '../ui/button';
import { Download, Printer, Loader2, Edit } from 'lucide-react';
import { toast } from 'sonner';
import DOMPurify from 'dompurify';

interface ContractPreviewProps {
  leaseId: string;
  showPDFPreview?: boolean;
  hideToolbar?: boolean;
  onEdit?: () => void;
}

export default function ContractPreview({ leaseId, showPDFPreview = true, hideToolbar = false, onEdit }: ContractPreviewProps) {
  const [showPDF, setShowPDF] = useState(showPDFPreview);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [isPrinting, setIsPrinting] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  const { data: html, isLoading: isLoadingHTML } = useQuery({
    queryKey: ['contract-html', leaseId, 'edited'],
    queryFn: () => contractApi.getHTML(leaseId, 'edited'),
    enabled: !!leaseId && !showPDF,
  });

  const { data: pdfPreview, isLoading: isLoadingPDF } = useQuery({
    queryKey: ['contract-pdf-preview', leaseId],
    queryFn: () => contractApi.getPDFPreview(leaseId),
    enabled: !!leaseId && showPDF,
  });

  // Update PDF URL when preview data changes
  useEffect(() => {
    if (pdfPreview) {
      setPdfUrl(pdfPreview);
    }
  }, [pdfPreview]);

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

  const handlePrint = () => {
    setIsPrinting(true);
    setTimeout(() => {
      window.print();
      setIsPrinting(false);
    }, 100);
  };

  if (isLoadingHTML && !showPDF) {
    return (
      <div className="flex items-center justify-center min-h-[600px]">
        <Loader2 className="w-8 h-8 animate-spin text-gray-600" />
        <span className="mr-2 text-gray-600">جاري التحميل...</span>
      </div>
    );
  }

  if (showPDF && isLoadingPDF) {
    return (
      <div className="flex items-center justify-center min-h-[600px]">
        <Loader2 className="w-8 h-8 animate-spin text-gray-600" />
        <span className="mr-2 text-gray-600">جاري تحميل PDF...</span>
      </div>
    );
  }

  // Sanitize HTML before rendering - preserve all HTML structure including classes
  const sanitizedHTML = html ? DOMPurify.sanitize(html, {
    ALLOWED_TAGS: ['p', 'br', 'strong', 'em', 'u', 'h1', 'h2', 'h3', 'ul', 'ol', 'li', 'div', 'span', 'footer', 'html', 'head', 'body', 'style', 'meta', 'title'],
    ALLOWED_ATTR: ['class', 'dir', 'style', 'lang', 'charset', 'type', 'id'],
    KEEP_CONTENT: true,
  }) : '';

  return (
    <div className="flex flex-col h-full">
      {/* Unified Toolbar - All actions in one place */}
      {!hideToolbar && (
        <div className="border-b bg-white px-6 py-4 flex items-center justify-end shadow-sm">
          {/* Action Buttons - All unified */}
          <div className="flex items-center gap-3">
            {onEdit && (
              <Button
                onClick={onEdit}
                variant="outline"
                size="default"
                className="gap-2 border-2 border-blue-400 bg-white text-blue-700 hover:bg-gradient-to-r hover:from-blue-50 hover:to-blue-100 hover:border-blue-500 hover:text-blue-800 shadow-sm hover:shadow-md font-semibold min-w-[110px] transition-all duration-200 cursor-pointer"
              >
                <Edit className="w-4 h-4" />
                تعديل
              </Button>
            )}
            <Button
              onClick={handleDownloadPDF}
              disabled={isDownloading}
              size="default"
              className="gap-2 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white shadow-lg shadow-green-600/40 hover:shadow-green-700/50 border-2 border-green-600 hover:border-green-700 font-semibold min-w-[130px] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              <Download className="w-4 h-4" />
              {isDownloading ? 'جاري التحميل...' : 'تحميل PDF'}
            </Button>
            <Button
              onClick={handlePrint}
              disabled={isPrinting}
              variant="outline"
              size="default"
              className="gap-2 border-2 border-gray-300 bg-white text-gray-700 hover:bg-gray-50 hover:border-gray-400 hover:text-gray-900 shadow-sm hover:shadow-md font-semibold min-w-[110px] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              {isPrinting ? 'جاري الطباعة...' : 'طباعة'}
            </Button>
          </div>
        </div>
      )}

      {/* Content Area - Toggle between PDF and HTML inline */}
      <div className="flex-1 overflow-auto bg-gray-100 p-4">
        {showPDF && pdfUrl ? (
          <div className="w-full h-full">
            <iframe
              src={pdfUrl}
              className="w-full h-full min-h-[800px] border-0 rounded-lg shadow-sm bg-white"
              title="Contract PDF Preview"
            />
          </div>
        ) : (
          <div className="max-w-[210mm] mx-auto bg-white shadow-lg min-h-[297mm] print:shadow-none p-8">
            {html ? (
              <div
                dangerouslySetInnerHTML={{ __html: sanitizedHTML }}
                className="contract-content"
                dir="rtl"
                style={{
                  fontFamily: '"Amiri", "Noto Naskh Arabic", "Cairo", serif',
                  direction: 'rtl',
                  textAlign: 'right',
                  lineHeight: '1.9',
                  fontSize: '15px',
                  color: '#000000',
                }}
              />
            ) : (
              <div className="flex items-center justify-center min-h-[600px]">
                <p className="text-gray-600">لا يوجد عقد للعرض</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Global styles for contract content */}
      <style jsx global>{`
        .contract-content {
          color: #000000 !important;
        }
        .contract-content p,
        .contract-content h1,
        .contract-content h2,
        .contract-content h3,
        .contract-content li,
        .contract-content div,
        .contract-content span,
        .contract-content strong,
        .contract-content em {
          color: #000000 !important;
        }
      `}</style>
    </div>
  );
}
