'use client';

import { useState, useMemo } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { X, Save, Square, Percent, AlertTriangle } from 'lucide-react';
import { ownerApi } from '../../lib/api';
import { OwnerBuilding } from '../../types';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Card } from '../ui/card';
import { toast } from 'sonner';

interface UpdateAreaModalProps {
  ownerId: string;
  ownerBuilding: OwnerBuilding;
  onClose: () => void;
  onSuccess?: () => void;
}

export default function UpdateAreaModal({ ownerId, ownerBuilding, onClose, onSuccess }: UpdateAreaModalProps) {
  const queryClient = useQueryClient();

  const [areaSqm, setAreaSqm] = useState<string>(ownerBuilding.owner_area_sqm.toString());
  const [errors, setErrors] = useState<{ area?: string }>({});

  const building = ownerBuilding.building;

  // Calculate allocated area by other owners
  const allocatedByOthers = useMemo(() => {
    // This would ideally come from the API, but for now we'll use the building's total area
    // and subtract the current owner's area to estimate
    if (!building.total_area_sqm) return 0;
    return Number(building.total_area_sqm) - ownerBuilding.owner_area_sqm;
  }, [building, ownerBuilding]);

  // Calculate remaining area
  const remainingArea = building.total_area_sqm 
    ? Number(building.total_area_sqm) - allocatedByOthers
    : 0;

  // Calculate share percentage preview
  const sharePercentage = useMemo(() => {
    if (!building.total_area_sqm || !areaSqm) return ownerBuilding.share_percentage;
    const area = parseFloat(areaSqm) || 0;
    const totalArea = Number(building.total_area_sqm);
    return (area / totalArea) * 100;
  }, [building, areaSqm, ownerBuilding]);

  const updateMutation = useMutation({
    mutationFn: ({ buildingId, area }: { buildingId: string; area: number }) =>
      ownerApi.updateBuildingArea(ownerId, buildingId, area),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['owners', ownerId] });
      queryClient.invalidateQueries({ queryKey: ['owners'] });
      toast.success('تم تحديث مساحة المالك بنجاح');
      onSuccess?.();
      onClose();
    },
    onError: (error: any) => {
      console.error('Error updating area:', error);
      toast.error(error.response?.data?.message_ar || 'فشل في تحديث المساحة');
    },
  });

  const validateForm = (): boolean => {
    const newErrors: { area?: string } = {};

    if (!areaSqm || parseFloat(areaSqm) <= 0) {
      newErrors.area = 'يجب إدخال مساحة صحيحة أكبر من صفر';
    } else {
      const area = parseFloat(areaSqm);
      const newTotal = allocatedByOthers + area;
      const buildingTotalArea = building.total_area_sqm ? Number(building.total_area_sqm) : 0;

      if (buildingTotalArea > 0 && newTotal > buildingTotalArea) {
        newErrors.area = `المساحة الإجمالية (${newTotal.toFixed(2)} م²) تتجاوز المساحة الإجمالية للمبنى (${buildingTotalArea.toFixed(2)} م²). المساحة المتبقية: ${remainingArea.toFixed(2)} م²`;
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      await updateMutation.mutateAsync({
        buildingId: building.id,
        area: parseFloat(areaSqm),
      });
    } catch (error) {
      console.error('Form submission error:', error);
    }
  };

  const isLoading = updateMutation.isPending;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-md bg-white">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900 flex items-center">
              <Square className="w-6 h-6 ml-3 text-primary" />
              تحديث مساحة المالك
            </h2>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="h-8 w-8 p-0"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Building Info */}
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-sm text-gray-600 mb-1">المبنى</p>
              <p className="font-semibold text-gray-900">{building.name_ar}</p>
              {building.total_area_sqm && (
                <p className="text-xs text-gray-500 mt-1">
                  المساحة الإجمالية: {Number(building.total_area_sqm).toFixed(2)} م²
                </p>
              )}
            </div>

            {/* Current Area */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm text-gray-700 mb-1">المساحة الحالية</p>
              <p className="text-xl font-bold text-blue-800">
                {Number(ownerBuilding.owner_area_sqm).toFixed(2)} م² ({Number(ownerBuilding.share_percentage).toFixed(2)}%)
              </p>
            </div>

            {/* Area Input */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                المساحة الجديدة (م²) <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Square className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                <Input
                  type="number"
                  step="0.01"
                  min="0.01"
                  max={remainingArea}
                  value={areaSqm}
                  onChange={(e) => {
                    setAreaSqm(e.target.value);
                    setErrors({});
                  }}
                  className={`pr-10 ${errors.area ? 'border-red-500' : ''}`}
                  placeholder={`أدخل المساحة (الحد الأقصى: ${remainingArea.toFixed(2)} م²)`}
                  dir="ltr"
                />
              </div>
              {errors.area && (
                <p className="text-red-500 text-sm mt-1 flex items-center gap-1">
                  <AlertTriangle className="h-4 w-4" />
                  {errors.area}
                </p>
              )}
            </div>

            {/* Preview */}
            {areaSqm && parseFloat(areaSqm) > 0 && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Percent className="w-4 h-4 text-green-600" />
                  <p className="text-sm text-gray-700">النسبة المئوية الجديدة</p>
                </div>
                <p className="text-xl font-bold text-green-800">
                  {sharePercentage.toFixed(2)}%
                </p>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-3 justify-end pt-4 border-t">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={isLoading}
              >
                إلغاء
              </Button>
              <Button
                type="submit"
                disabled={isLoading || !areaSqm || parseFloat(areaSqm) === ownerBuilding.owner_area_sqm}
                className="bg-primary hover:bg-primary/90"
              >
                <Save className="w-4 h-4 ml-2" />
                {isLoading ? 'جاري التحديث...' : 'حفظ التغييرات'}
              </Button>
            </div>
          </form>
        </div>
      </Card>
    </div>
  );
}

