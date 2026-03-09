'use client';

import { useState, useMemo } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { X, Save, Building2, Percent, AlertTriangle, Ruler, Eye, EyeOff } from 'lucide-react';
import { ownerApi } from '../../lib/api';
import { OwnerBuilding } from '../../types';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { toast } from 'sonner';

// Format number with commas and decimals
const formatNumberWithDecimals = (value: number | null | undefined, decimals: number = 2): string => {
  if (value === null || value === undefined || isNaN(value)) return '0.00';
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
};

interface UpdateAreaModalProps {
  ownerId: string;
  ownerBuilding: OwnerBuilding;
  /** Owner status from OwnerFormModal - when inactive, owner is hidden in all contracts */
  ownerStatus?: 'active' | 'inactive';
  onClose: () => void;
  onSuccess?: () => void;
}

export default function UpdateAreaModal({ ownerId, ownerBuilding, ownerStatus = 'active', onClose, onSuccess }: UpdateAreaModalProps) {
  const queryClient = useQueryClient();

  const [areaSqm, setAreaSqm] = useState<string>(ownerBuilding.owner_area_sqm.toString());
  const [isVisible, setIsVisible] = useState<boolean>(ownerBuilding.is_visible !== false);
  const [errors, setErrors] = useState<{ area?: string }>({});

  const building = ownerBuilding.building;

  // Calculate allocated area by other owners
  const allocatedByOthers = useMemo(() => {
    // This would ideally come from the API, but for now we'll use the building's total area
    // and subtract the current owner's area to estimate
    if (!building.total_area_sqm) return 0;
    const total = Number(building.total_area_sqm) || 0;
    const ownerArea = Number(ownerBuilding.owner_area_sqm) || 0;
    return total - ownerArea;
  }, [building, ownerBuilding]);

  // Calculate remaining area
  const remainingArea = useMemo(() => {
    if (!building.total_area_sqm) return 0;
    const total = Number(building.total_area_sqm) || 0;
    const allocated = Number(allocatedByOthers) || 0;
    return Math.max(0, total - allocated);
  }, [building.total_area_sqm, allocatedByOthers]);

  // Calculate share percentage preview
  const sharePercentage = useMemo(() => {
    if (!building.total_area_sqm || !areaSqm) return ownerBuilding.share_percentage;
    const area = parseFloat(areaSqm) || 0;
    const totalArea = Number(building.total_area_sqm);
    return (area / totalArea) * 100;
  }, [building, areaSqm, ownerBuilding]);

  const updateMutation = useMutation({
    mutationFn: ({ buildingId, area, isVisible }: { buildingId: string; area: number; isVisible?: boolean }) =>
      ownerApi.updateBuildingArea(ownerId, buildingId, area, isVisible),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['owners', ownerId] });
      queryClient.invalidateQueries({ queryKey: ['owners'] });
      toast.success('تم تحديث مساحة المالك بنجاح');
      onSuccess?.();
      onClose();
    },
    onError: (error: any) => {
      console.error('Error updating area:', error);
      
      // Parse backend error message
      let errorMessage = 'فشل في تحديث المساحة';
      
      if (error.response?.data?.message_ar) {
        errorMessage = error.response.data.message_ar;
      } else if (error.response?.data?.error) {
        // Parse English error message and translate key parts
        const errorText = error.response.data.error;
        if (errorText.includes('exceeds') || errorText.includes('exceed')) {
          // Extract numbers from error message
          const matches = errorText.match(/(\d+\.?\d*)/g);
          if (matches && matches.length >= 2) {
            const newTotal = parseFloat(matches[0]);
            const buildingTotal = parseFloat(matches[1]);
            const remaining = buildingTotal - (allocatedByOthers);
            errorMessage = `لا يمكن زيادة المساحة. المساحة المطلوبة (${newTotal.toFixed(2)} م²) تتجاوز المساحة الإجمالية للمبنى (${buildingTotal.toFixed(2)} م²). المساحة المتاحة المتبقية: ${remaining.toFixed(2)} م² فقط.`;
          } else {
            errorMessage = `لا يمكن زيادة المساحة. لا توجد مساحة متاحة في المبنى. جميع المساحة مخصصة للملاك الآخرين.`;
          }
        } else {
          errorMessage = errorText;
        }
      }
      
      // Display error in form
      setErrors({ area: errorMessage });
      
      // Also show toast for visibility
      toast.error(errorMessage);
    },
  });

  const validateForm = (): boolean => {
    const newErrors: { area?: string } = {};

    if (!areaSqm || parseFloat(areaSqm) <= 0) {
      newErrors.area = 'يجب إدخال مساحة صحيحة أكبر من صفر';
    } else {
      const area = parseFloat(areaSqm);
      const buildingTotalArea = building.total_area_sqm ? Number(building.total_area_sqm) : 0;
      
      // Check if trying to increase area beyond available
      const currentArea = Number(ownerBuilding.owner_area_sqm) || 0;
      const remaining = Number(remainingArea) || 0;
      
      if (area > currentArea) {
        const increaseAmount = area - currentArea;
        const newTotal = allocatedByOthers + area;
        
        if (buildingTotalArea > 0 && newTotal > buildingTotalArea) {
          const maxAllowedIncrease = Math.max(0, remaining);
           if (maxAllowedIncrease === 0) {
             newErrors.area = 'لا توجد مساحة متاحة في المبنى. جميع المساحة مخصصة للملاك الآخرين.';
           } else {
             newErrors.area = `لا يمكن زيادة المساحة. المساحة المتاحة المتبقية في المبنى: ${remaining.toFixed(2)} م² فقط.`;
           }
        }
      } else {
        // If decreasing, still check total doesn't exceed
        const newTotal = allocatedByOthers + area;
        if (buildingTotalArea > 0 && newTotal > buildingTotalArea) {
          const remaining = Number(remainingArea) || 0;
          newErrors.area = `المساحة الإجمالية (${newTotal.toFixed(2)} م²) تتجاوز المساحة الإجمالية للمبنى (${buildingTotalArea.toFixed(2)} م²). المساحة المتبقية: ${remaining.toFixed(2)} م²`;
        }
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Clear previous errors
    setErrors({});

    if (!validateForm()) {
      return;
    }

    try {
      await updateMutation.mutateAsync({
        buildingId: building.id,
        area: parseFloat(areaSqm),
        isVisible,
      });
    } catch (error) {
      // Error handling is done in onError callback
      // This catch is just to prevent unhandled promise rejection
    }
  };

  const isLoading = updateMutation.isPending;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-white border border-gray-300 w-full max-w-md shadow-xl" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-300 bg-gray-50 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <Ruler className="w-5 h-5 text-[#6d1625]" />
            تحديث مساحة المالك
          </h2>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="h-8 w-8 p-0 hover:bg-gray-200"
          >
            <X className="h-4 w-4 text-gray-600" />
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Building Info */}
          <div className="bg-gray-50 border border-gray-200 p-4">
            <div className="flex items-center gap-2 mb-2">
              <Building2 className="w-4 h-4 text-[#6d1625]" />
              <p className="text-xs font-medium text-gray-600 uppercase tracking-wide">المبنى</p>
            </div>
            <p className="font-semibold text-gray-900 mb-1">{building.name_ar}</p>
            {building.total_area_sqm && (
              <p className="text-sm text-gray-600">
                المساحة الإجمالية: <span className="text-[#3B82F6] font-semibold">{formatNumberWithDecimals(Number(building.total_area_sqm))} م²</span>
              </p>
            )}
          </div>

          {/* Current Area */}
          <div className="bg-[#3B82F6]/5 border border-[#3B82F6]/20 p-4">
            <p className="text-xs font-medium text-gray-600 uppercase tracking-wide mb-1">المساحة الحالية</p>
            <p className="text-xl font-semibold text-[#3B82F6]">
              {formatNumberWithDecimals(Number(ownerBuilding.owner_area_sqm))} م²
            </p>
            <p className="text-sm text-gray-600 mt-1">
              النسبة المئوية: <span className="text-[#10B981] font-semibold">{formatNumberWithDecimals(Number(ownerBuilding.share_percentage))}%</span>
            </p>
          </div>

          {/* Area Input */}
          <div>
            <label className="block text-xs font-medium text-gray-600 uppercase tracking-wide mb-2">
              المساحة الجديدة (م²) <span className="text-[#EF4444]">*</span>
            </label>
            <div className="relative">
              <Ruler className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4 pointer-events-none" />
              <Input
                type="number"
                step="0.01"
                min="0.01"
                value={areaSqm}
                onChange={(e) => {
                  setAreaSqm(e.target.value);
                  // Clear errors when user starts typing
                  if (errors.area) {
                    setErrors({});
                  }
                }}
                onBlur={() => {
                  // Validate on blur to show errors before submit
                  validateForm();
                }}
                className={`pr-10 text-base ${errors.area ? 'border-[#EF4444] focus:border-[#EF4444] focus:ring-[#EF4444]' : 'border-gray-300 focus:border-[#6d1625] focus:ring-[#6d1625]'}`}
                placeholder={remainingArea > 0 ? `المساحة المتاحة: ${formatNumberWithDecimals(remainingArea)} م²` : 'لا توجد مساحة متاحة'}
                dir="ltr"
              />
            </div>
            {errors.area && (
              <div className="mt-2 p-3 bg-[#EF4444]/10 border border-[#EF4444]/20 rounded flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 text-[#EF4444] mt-0.5 flex-shrink-0" />
                <p className="text-sm text-[#EF4444]">{errors.area}</p>
              </div>
            )}
          </div>

          {/* Visibility in contracts - same label as OwnerFormModal */}
          <div className={`rounded-lg px-4 py-3 border ${ownerStatus === 'inactive' ? 'bg-amber-50 border-amber-200' : 'bg-gray-50 border-gray-200'}`}>
            {ownerStatus === 'inactive' && (
              <p className="text-xs text-amber-700 mb-2 font-medium">المالك مخفي في جميع العقود (من إعدادات المالك)</p>
            )}
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-900">إظهار في العقود</p>
                <p className="text-xs text-gray-500">لهذا المبنى فقط — عند الإخفاء لن يظهر في الطرف الأول</p>
              </div>
              <button
                type="button"
                onClick={() => setIsVisible(!isVisible)}
                disabled={ownerStatus === 'inactive'}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  ownerStatus === 'inactive'
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    : isVisible
                    ? 'bg-green-100 text-green-700 hover:bg-green-200'
                    : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                }`}
              >
                {isVisible ? <><Eye className="w-4 h-4" /> ظاهر</> : <><EyeOff className="w-4 h-4" /> مخفي</>}
              </button>
            </div>
          </div>

          {/* Preview */}
          {areaSqm && parseFloat(areaSqm) > 0 && (
            <div className="bg-[#10B981]/5 border border-[#10B981]/20 p-4">
              <div className="flex items-center gap-2 mb-2">
                <Percent className="w-4 h-4 text-[#10B981]" />
                <p className="text-xs font-medium text-gray-600 uppercase tracking-wide">النسبة المئوية الجديدة</p>
              </div>
              <p className="text-xl font-semibold text-[#10B981]">
                {formatNumberWithDecimals(sharePercentage)}%
              </p>
              {parseFloat(areaSqm) !== ownerBuilding.owner_area_sqm && (
                <p className="text-xs text-gray-500 mt-1">
                  {parseFloat(areaSqm) > ownerBuilding.owner_area_sqm ? (
                    <span className="text-[#10B981]">زيادة: +{formatNumberWithDecimals(parseFloat(areaSqm) - ownerBuilding.owner_area_sqm)} م²</span>
                  ) : (
                    <span className="text-[#EF4444]">نقصان: -{formatNumberWithDecimals(ownerBuilding.owner_area_sqm - parseFloat(areaSqm))} م²</span>
                  )}
                </p>
              )}
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 justify-end pt-4 border-t border-gray-200">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isLoading}
              className="border-gray-300 text-gray-700 hover:bg-gray-50"
            >
              إلغاء
            </Button>
            <Button
              type="submit"
              disabled={isLoading || !areaSqm || (parseFloat(areaSqm) === ownerBuilding.owner_area_sqm && isVisible === (ownerBuilding.is_visible !== false)) || parseFloat(areaSqm) <= 0}
              className="bg-[#6d1625] hover:bg-[#5a121e] text-white"
            >
              <Save className="w-4 h-4 ml-2" />
              {isLoading ? 'جاري التحديث...' : 'حفظ التغييرات'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

