'use client';

import { useEffect, useState } from 'react';
import { X, FileText, Loader2 } from 'lucide-react';
import { Building } from '../../types';
import { contractApi } from '../../lib/api';
import { Button } from '../ui/button';

interface BuildingContractPreviewModalProps {
  building: Building;
  onClose: () => void;
}

export default function BuildingContractPreviewModal({
  building,
  onClose,
}: BuildingContractPreviewModalProps) {
  const [html, setHtml] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setIsLoading(true);
    setError(null);
    contractApi
      .getBuildingPreviewHTML(building.id)
      .then((data) => {
        setHtml(data);
      })
      .catch((err) => {
        setError(err?.message || 'فشل تحميل معاينة العقد');
      })
      .finally(() => setIsLoading(false));
  }, [building.id]);

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl w-full max-w-5xl h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-gray-200 bg-gray-50 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <FileText className="w-4 h-4 text-primary" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-gray-900">معاينة العقد</h2>
              <p className="text-xs text-gray-500">{building.name_ar}</p>
            </div>
            <span className="text-[10px] font-semibold bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full border border-amber-200">
              للمطورين فقط
            </span>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="rounded-lg h-8 w-8 text-gray-500 hover:text-gray-900"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-hidden">
          {isLoading && (
            <div className="flex flex-col items-center justify-center h-full gap-3 text-gray-500">
              <Loader2 className="w-7 h-7 animate-spin text-primary" />
              <p className="text-sm">جاري تحميل العقد...</p>
            </div>
          )}
          {error && (
            <div className="flex flex-col items-center justify-center h-full gap-2 text-red-500">
              <p className="text-sm font-medium">{error}</p>
            </div>
          )}
          {!isLoading && !error && html && (
            <iframe
              srcDoc={html}
              className="w-full h-full border-0"
              title="معاينة عقد المبنى"
              sandbox="allow-same-origin"
            />
          )}
        </div>
      </div>
    </div>
  );
}
