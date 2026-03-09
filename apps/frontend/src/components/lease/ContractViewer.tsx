'use client';

import { useState } from 'react';
import { X, Edit } from 'lucide-react';
import { Button } from '../ui/button';
import ContractPreview from '../contract/ContractPreview';
import ContractManager from '../contract/ContractManager';

interface ContractViewerProps {
  leaseId: string;
  onClose: () => void;
  onEdit?: () => void;
  viewOnly?: boolean;
}

export default function ContractViewer({ leaseId, onClose, onEdit, viewOnly }: ContractViewerProps) {
  const [showEditor, setShowEditor] = useState(false);

  if (showEditor) {
    return (
      <ContractManager
        leaseId={leaseId}
        onClose={() => setShowEditor(false)}
      />
    );
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg w-full max-w-7xl h-[90vh] flex flex-col shadow-2xl">
        {/* Unified Header - Only Title and Close */}
        <div className="border-b bg-gradient-to-r from-gray-50 to-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h2 className="text-lg font-semibold text-gray-900">عقد الإيجار</h2>
          </div>
          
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

        {/* Contract Preview Content - All actions unified here including Edit */}
        <div className="flex-1 overflow-hidden">
          <ContractPreview 
            leaseId={leaseId} 
            showPDFPreview={true}
            hideToolbar={false}
            onEdit={viewOnly ? undefined : (onEdit ?? (() => setShowEditor(true)))}
          />
        </div>
      </div>
    </div>
  );
}
