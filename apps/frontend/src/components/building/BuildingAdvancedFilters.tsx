'use client';

import React, { useState } from 'react';
import { 
  BuildingFilters, 
  BuildingSortOption, 
  FILTER_PRESETS, 
  SORT_OPTIONS,
  getSortOptionFromValue
} from '../../utils/buildingFilters';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { 
  Filter, 
  RotateCcw, 
  Check,
  Building2,
  DollarSign,
  Home,
  Layers,
  Search
} from 'lucide-react';

interface BuildingAdvancedFiltersProps {
  filters: BuildingFilters;
  sortOption: BuildingSortOption;
  onFiltersChange: (filters: BuildingFilters) => void;
  onSortChange: (sortOption: BuildingSortOption) => void;
  onApplyPreset: (preset: BuildingFilters) => void;
  onReset: () => void;
}

export default function BuildingAdvancedFilters({
  filters,
  sortOption,
  onFiltersChange,
  onSortChange,
  onApplyPreset,
  onReset
}: BuildingAdvancedFiltersProps) {
  const [localFilters, setLocalFilters] = useState<BuildingFilters>(filters);
  const [localSortOption, setLocalSortOption] = useState<BuildingSortOption>(sortOption);

  const handleFilterChange = (key: keyof BuildingFilters, value: unknown) => {
    const newFilters = { ...localFilters, [key]: value };
    setLocalFilters(newFilters);
  };

  const handleSortChange = (value: string) => {
    const newSortOption = getSortOptionFromValue(value);
    setLocalSortOption(newSortOption);
  };

  const handleApply = () => {
    onFiltersChange(localFilters);
    onSortChange(localSortOption);
  };

  const handleReset = () => {
    setLocalFilters({});
    setLocalSortOption({ field: 'name_ar', order: 'asc' });
    onReset();
  };

  const handlePresetApply = (preset: BuildingFilters) => {
    setLocalFilters(preset);
    onApplyPreset(preset);
  };

  return (
    <Card className="glass-card-dark bg-white/10 backdrop-blur-md border-white/20 rounded-xl">
      <CardHeader className="pb-3">
        <CardTitle className="text-white flex items-center gap-2 text-lg">
          <Filter className="w-5 h-5" />
          فلترة المباني
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Quick Presets */}
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Building2 className="w-4 h-4 text-white/80" />
            <span className="text-white/80 text-sm font-medium">فلتر سريع</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {FILTER_PRESETS.map((preset) => (
              <Button
                key={preset.id}
                variant="outline"
                size="sm"
                onClick={() => handlePresetApply(preset.filters)}
                className="bg-white/10 backdrop-blur-sm border-white/20 text-white hover:bg-white/20 text-xs h-8"
              >
                {preset.name_ar}
              </Button>
            ))}
          </div>
        </div>

        {/* Main Filters Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Occupancy Filter */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Building2 className="w-4 h-4 text-white/80" />
              <span className="text-white/80 text-sm font-medium">معدل الإشغال</span>
            </div>
            <Select
              value={localFilters.occupancyRange ? 
                `${localFilters.occupancyRange.min}-${localFilters.occupancyRange.max}` : 
                'all'
              }
              onValueChange={(value) => {
                if (value === 'all') {
                  handleFilterChange('occupancyRange', undefined);
                } else {
                  const [min, max] = value.split('-').map(Number);
                  handleFilterChange('occupancyRange', { min, max });
                }
              }}
            >
              <SelectTrigger className="bg-white/10 backdrop-blur-sm border-white/20 text-white h-10">
                <SelectValue placeholder="اختر معدل الإشغال" />
              </SelectTrigger>
              <SelectContent className="bg-white/95 backdrop-blur-md border-white/20 animate-none">
                <SelectItem value="all" className="text-gray-900">الكل</SelectItem>
                <SelectItem value="90-100" className="text-gray-900">عالي (90-100%)</SelectItem>
                <SelectItem value="70-89" className="text-gray-900">متوسط (70-89%)</SelectItem>
                <SelectItem value="50-69" className="text-gray-900">منخفض (50-69%)</SelectItem>
                <SelectItem value="0-49" className="text-gray-900">منخفض جداً (0-49%)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Revenue Filter */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-white/80" />
              <span className="text-white/80 text-sm font-medium">الإيراد الشهري</span>
            </div>
            <Select
              value={localFilters.revenueRange ? 
                `${localFilters.revenueRange.min}-${localFilters.revenueRange.max}` : 
                'all'
              }
              onValueChange={(value) => {
                if (value === 'all') {
                  handleFilterChange('revenueRange', undefined);
                } else {
                  const [min, max] = value.split('-').map(Number);
                  handleFilterChange('revenueRange', { min, max });
                }
              }}
            >
              <SelectTrigger className="bg-white/10 backdrop-blur-sm border-white/20 text-white h-10">
                <SelectValue placeholder="اختر الإيراد" />
              </SelectTrigger>
              <SelectContent className="bg-white/95 backdrop-blur-md border-white/20 animate-none">
                <SelectItem value="all" className="text-gray-900">الكل</SelectItem>
                <SelectItem value="10000000-999999999" className="text-gray-900">عالي (10M+)</SelectItem>
                <SelectItem value="5000000-9999999" className="text-gray-900">متوسط-عالي (5M-10M)</SelectItem>
                <SelectItem value="1000000-4999999" className="text-gray-900">متوسط (1M-5M)</SelectItem>
                <SelectItem value="0-999999" className="text-gray-900">منخفض (0-1M)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Sort */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Search className="w-4 h-4 text-white/80" />
              <span className="text-white/80 text-sm font-medium">الترتيب</span>
            </div>
            <Select
              value={SORT_OPTIONS.find(opt => 
                opt.field === localSortOption.field && opt.order === localSortOption.order
              )?.value || 'name_ar_asc'}
              onValueChange={handleSortChange}
            >
              <SelectTrigger className="bg-white/10 backdrop-blur-sm border-white/20 text-white h-10">
                <SelectValue placeholder="اختر الترتيب" />
              </SelectTrigger>
              <SelectContent className="bg-white/95 backdrop-blur-md border-white/20 animate-none">
                {SORT_OPTIONS.filter(option => 
                  !option.value.includes('name_') || option.value.includes('name_ar')
                ).slice(0, 6).map((option) => (
                  <SelectItem 
                    key={option.value} 
                    value={option.value}
                    className="text-gray-900 hover:bg-gray-100"
                  >
                    {option.label_ar}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Advanced Filters Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Unit Count Range */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Home className="w-4 h-4 text-white/80" />
              <span className="text-white/80 text-sm font-medium">عدد الوحدات</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Input
                type="number"
                min="0"
                placeholder="الحد الأدنى"
                value={localFilters.unitCountRange?.min || ''}
                onChange={(e) => {
                  const min = e.target.value ? parseInt(e.target.value) : undefined;
                  const max = localFilters.unitCountRange?.max;
                  handleFilterChange('unitCountRange', 
                    min !== undefined || max !== undefined ? { min, max } : undefined
                  );
                }}
                className="bg-white/10 backdrop-blur-sm border-white/20 text-white placeholder:text-white/60 h-10 text-sm"
              />
              <Input
                type="number"
                min="0"
                placeholder="الحد الأقصى"
                value={localFilters.unitCountRange?.max || ''}
                onChange={(e) => {
                  const max = e.target.value ? parseInt(e.target.value) : undefined;
                  const min = localFilters.unitCountRange?.min;
                  handleFilterChange('unitCountRange', 
                    min !== undefined || max !== undefined ? { min, max } : undefined
                  );
                }}
                className="bg-white/10 backdrop-blur-sm border-white/20 text-white placeholder:text-white/60 h-10 text-sm"
              />
            </div>
          </div>

          {/* Floor Count Range */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-white/80" />
              <span className="text-white/80 text-sm font-medium">عدد الطوابق</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Input
                type="number"
                min="1"
                placeholder="الحد الأدنى"
                value={localFilters.floorCountRange?.min || ''}
                onChange={(e) => {
                  const min = e.target.value ? parseInt(e.target.value) : undefined;
                  const max = localFilters.floorCountRange?.max;
                  handleFilterChange('floorCountRange', 
                    min !== undefined || max !== undefined ? { min, max } : undefined
                  );
                }}
                className="bg-white/10 backdrop-blur-sm border-white/20 text-white placeholder:text-white/60 h-10 text-sm"
              />
              <Input
                type="number"
                min="1"
                placeholder="الحد الأقصى"
                value={localFilters.floorCountRange?.max || ''}
                onChange={(e) => {
                  const max = e.target.value ? parseInt(e.target.value) : undefined;
                  const min = localFilters.floorCountRange?.min;
                  handleFilterChange('floorCountRange', 
                    min !== undefined || max !== undefined ? { min, max } : undefined
                  );
                }}
                className="bg-white/10 backdrop-blur-sm border-white/20 text-white placeholder:text-white/60 h-10 text-sm"
              />
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 pt-2">
          <Button
            onClick={handleApply}
            className="bg-white text-primary hover:bg-white/90 h-9 px-4 text-sm font-medium"
          >
            <Check className="w-4 h-4 ml-2" />
            تطبيق الفلاتر
          </Button>
          <Button
            variant="outline"
            onClick={handleReset}
            className="bg-white/10 backdrop-blur-sm border-white/20 text-white hover:bg-white/20 h-9 px-4 text-sm"
          >
            <RotateCcw className="w-4 h-4 ml-2" />
            إعادة تعيين
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
