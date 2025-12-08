'use client';

import { Building2 } from 'lucide-react';

interface Building {
  id: string;
  name_ar: string;
}

interface OwnerBuildingSelectorProps {
  buildings: Building[];
  selectedBuildingId: string | null;
  onBuildingChange: (buildingId: string | null) => void;
}

export default function OwnerBuildingSelector({
  buildings,
  selectedBuildingId,
  onBuildingChange,
}: OwnerBuildingSelectorProps) {
  // Don't show selector if only one building
  if (buildings.length <= 1) {
    return null;
  }

  return (
    <div className="mb-3">
      <label className="block text-xs text-gray-400 mb-1.5 font-medium">
        اختر المبنى
      </label>
      <select
        value={selectedBuildingId || ''}
        onChange={(e) => onBuildingChange(e.target.value || null)}
        className="w-full text-sm bg-gray-800 text-white border border-gray-600 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent touch-action-manipulation min-h-[44px]"
      >
        <option value="">جميع المباني</option>
        {buildings.map((building) => (
          <option key={building.id} value={building.id}>
            {building.name_ar}
          </option>
        ))}
      </select>
    </div>
  );
}













