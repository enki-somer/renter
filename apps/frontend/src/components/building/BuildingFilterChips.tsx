'use client';

import React from 'react';
import { X, ArrowUpDown, Filter } from 'lucide-react';
import { Button } from '../ui/button';
import { BuildingFilters, BuildingSortOption, SORT_OPTIONS, getActiveFilterCount } from '../../utils/buildingFilters';

interface BuildingFilterChipsProps {
  filters: BuildingFilters;
  sortOption: BuildingSortOption;
  onRemoveFilter: (filterType: keyof BuildingFilters) => void;
  onClearAllFilters: () => void;
  onSortChange: (sortOption: BuildingSortOption) => void;
}

export default function BuildingFilterChips({
  filters,
  sortOption,
  onRemoveFilter,
  onClearAllFilters,
  onSortChange
}: BuildingFilterChipsProps) {
  const activeFilterCount = getActiveFilterCount(filters);
  const hasActiveFilters = activeFilterCount > 0;

  // Get current sort option display
  const currentSortOption = SORT_OPTIONS.find(opt => 
    opt.field === sortOption.field && opt.order === sortOption.order
  );

  const handleSortToggle = () => {
    // Toggle between asc/desc for current field
    const newOrder = sortOption.order === 'asc' ? 'desc' : 'asc';
    onSortChange({ field: sortOption.field, order: newOrder });
  };

  if (!hasActiveFilters && !currentSortOption) {
    return null;
  }

  return (
    <div className="flex flex-wrap items-center gap-2 px-6 py-3 bg-white/5 backdrop-blur-sm border-b border-white/10">
      {/* Sort Chip */}
      {currentSortOption && (
        <div className="flex items-center gap-1 bg-blue-100 text-blue-800 rounded-full px-3 py-1 text-xs font-medium">
          <ArrowUpDown className="w-3 h-3" />
          <span>{currentSortOption.label_ar}</span>
          <span className="mr-1">
            {sortOption.order === 'asc' ? '↑' : '↓'}
          </span>
          <button
            onClick={handleSortToggle}
            className="hover:bg-blue-200 rounded-full p-0.5"
            title="تبديل الترتيب"
          >
            <ArrowUpDown className="w-3 h-3" />
          </button>
        </div>
      )}

      {/* Filter Chips */}
      {filters.occupancyRange && (
        <div className="flex items-center gap-1 bg-green-100 text-green-800 rounded-full px-3 py-1 text-xs font-medium">
          <Filter className="w-3 h-3" />
          <span>
            الإشغال: {filters.occupancyRange.min}% - {filters.occupancyRange.max}%
          </span>
          <button
            onClick={() => onRemoveFilter('occupancyRange')}
            className="hover:bg-green-200 rounded-full p-0.5"
            title="إزالة فلتر الإشغال"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      )}

      {filters.revenueRange && (
        <div className="flex items-center gap-1 bg-purple-100 text-purple-800 rounded-full px-3 py-1 text-xs font-medium">
          <Filter className="w-3 h-3" />
          <span>
            الإيراد: {formatCurrency(filters.revenueRange.min)} - {formatCurrency(filters.revenueRange.max)}
          </span>
          <button
            onClick={() => onRemoveFilter('revenueRange')}
            className="hover:bg-purple-200 rounded-full p-0.5"
            title="إزالة فلتر الإيراد"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      )}

      {filters.unitCountRange && (
        <div className="flex items-center gap-1 bg-orange-100 text-orange-800 rounded-full px-3 py-1 text-xs font-medium">
          <Filter className="w-3 h-3" />
          <span>
            الوحدات: {filters.unitCountRange.min} - {filters.unitCountRange.max}
          </span>
          <button
            onClick={() => onRemoveFilter('unitCountRange')}
            className="hover:bg-orange-200 rounded-full p-0.5"
            title="إزالة فلتر الوحدات"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      )}

      {filters.floorCountRange && (
        <div className="flex items-center gap-1 bg-cyan-100 text-cyan-800 rounded-full px-3 py-1 text-xs font-medium">
          <Filter className="w-3 h-3" />
          <span>
            الطوابق: {filters.floorCountRange.min} - {filters.floorCountRange.max}
          </span>
          <button
            onClick={() => onRemoveFilter('floorCountRange')}
            className="hover:bg-cyan-200 rounded-full p-0.5"
            title="إزالة فلتر الطوابق"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      )}

      {/* Clear All Button */}
      {hasActiveFilters && (
        <Button
          variant="outline"
          size="sm"
          onClick={onClearAllFilters}
          className="bg-white/10 backdrop-blur-sm border-white/20 text-white hover:bg-white/20 h-8 px-3 text-xs"
        >
          <X className="w-3 h-3 ml-1" />
          مسح الكل
        </Button>
      )}
    </div>
  );
}

// Helper functions
const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'IQD',
    minimumFractionDigits: 0,
  }).format(amount);
};
