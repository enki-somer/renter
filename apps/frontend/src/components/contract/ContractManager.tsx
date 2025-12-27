'use client';

import { useState } from 'react';
import ContractEditor from './ContractEditor';

interface ContractManagerProps {
  leaseId: string;
  onClose?: () => void;
}

type ViewMode = 'preview' | 'edit';

export default function ContractManager({ leaseId, onClose }: ContractManagerProps) {
  const [refreshKey, setRefreshKey] = useState(0);

  const handleSave = () => {
    setRefreshKey(prev => prev + 1); // Force refresh
    onClose?.(); // Close and return to viewer
  };

  // Go directly to edit mode
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg w-full max-w-7xl h-[90vh] flex flex-col shadow-2xl">
        {/* Content - Direct to Editor */}
        <div className="flex-1 overflow-hidden">
          <ContractEditor
            key={refreshKey}
            leaseId={leaseId}
            onSave={handleSave}
            onCancel={onClose}
          />
        </div>
      </div>
    </div>
  );
}

