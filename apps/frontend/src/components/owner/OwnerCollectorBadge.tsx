'use client';

import { User } from 'lucide-react';

interface Collector {
  id: string;
  name: string;
  phone?: string;
}

interface OwnerCollectorBadgeProps {
  collectors: Collector[];
}

export default function OwnerCollectorBadge({ collectors }: OwnerCollectorBadgeProps) {
  if (collectors.length === 0) {
    return (
      <div className="text-sm text-gray-500">
        لا يوجد محصلين مخصصين
      </div>
    );
  }

  return (
    <div className="flex flex-wrap gap-2">
      {collectors.map((collector) => (
        <div
          key={collector.id}
          className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 border border-blue-200 rounded-lg text-sm"
        >
          <User className="h-4 w-4 text-blue-600" />
          <span className="font-medium text-blue-900">{collector.name}</span>
          {collector.phone && (
            <span className="text-blue-600 text-xs">({collector.phone})</span>
          )}
        </div>
      ))}
    </div>
  );
}


