'use client';

import { X } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import LegalDocumentBody, { type LegalDocKind } from '@/components/legal/LegalDocumentBody';

export type { LegalDocKind };

interface LegalDocumentModalProps {
  open: boolean;
  onClose: () => void;
  document: LegalDocKind;
}

export default function LegalDocumentModal({ open, onClose, document: docKind }: LegalDocumentModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/50 p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden bg-white border-gray-200 shadow-xl">
        <div className="flex justify-end p-2 border-b border-gray-100 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center w-9 h-9 text-gray-500 rounded-lg hover:bg-gray-100 hover:text-gray-800"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="overflow-y-auto flex-1 p-4 md:p-6">
          <LegalDocumentBody document={docKind} />
        </div>
        <div className="p-4 border-t border-gray-100 shrink-0 flex justify-end">
          <Button type="button" variant="secondary" onClick={onClose}>
            إغلاق · Close
          </Button>
        </div>
      </Card>
    </div>
  );
}
