'use client';

import { ExpenseReceipt } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { X, Download, ZoomIn, ZoomOut } from 'lucide-react';
import { useState } from 'react';

interface ExpenseViewerModalProps {
  expense: ExpenseReceipt;
  onClose: () => void;
}

export default function ExpenseViewerModal({ expense, onClose }: ExpenseViewerModalProps) {
  const [zoom, setZoom] = useState(1);

  const fileUrl = expense.receipt_file_url.startsWith('http')
    ? expense.receipt_file_url
    : `${process.env.NEXT_PUBLIC_API_URL || '/api'}${expense.receipt_file_url}`;

  const isImage = fileUrl.match(/\.(jpg|jpeg|png|gif|webp)$/i) || 
                  fileUrl.includes('image/') ||
                  !fileUrl.includes('.pdf');

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = fileUrl;
    link.download = `expense-receipt-${expense.id}`;
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 ios-safe-area p-4" onClick={onClose}>
      <Card 
        className="w-full max-w-4xl bg-white md:rounded-lg ios-modal-enter max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <CardHeader className="sticky top-0 bg-white z-10 border-b pb-3 md:pb-4 flex-shrink-0">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg md:text-xl">عرض إيصال المصروف</CardTitle>
            <div className="flex items-center gap-2">
              {isImage && (
                <>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setZoom(Math.max(0.5, zoom - 0.25))}
                    className="touch-target min-h-[44px]"
                    disabled={zoom <= 0.5}
                  >
                    <ZoomOut className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setZoom(Math.min(3, zoom + 0.25))}
                    className="touch-target min-h-[44px]"
                    disabled={zoom >= 3}
                  >
                    <ZoomIn className="w-4 h-4" />
                  </Button>
                </>
              )}
              <Button
                variant="outline"
                size="sm"
                onClick={handleDownload}
                className="touch-target min-h-[44px]"
              >
                <Download className="w-4 h-4 ml-2" />
                <span className="hidden md:inline">تحميل</span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={onClose}
                className="touch-target min-w-[44px] min-h-[44px]"
              >
                <X className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="flex-1 overflow-auto p-4 md:p-6 flex items-center justify-center bg-gray-50">
          {isImage ? (
            <img
              src={fileUrl}
              alt="Expense receipt"
              className="max-w-full max-h-full object-contain rounded-lg shadow-lg"
              style={{ transform: `scale(${zoom})`, transition: 'transform 0.2s' }}
            />
          ) : (
            <iframe
              src={fileUrl}
              className="w-full h-full min-h-[500px] rounded-lg border border-gray-300"
              title="Expense receipt PDF"
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}






