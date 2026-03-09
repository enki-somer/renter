'use client';

import { useState, useMemo } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { X, Save, Building2, Square, Percent, AlertTriangle, Search, Link2, Eye, EyeOff } from 'lucide-react';
import { ownerApi, buildingApi } from '../../lib/api';
import { Building, OwnerBuilding } from '../../types';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Card } from '../ui/card';
import { toast } from 'sonner';

interface LinkBuildingModalProps {
  ownerId: string;
  ownerBuildings?: OwnerBuilding[];
  onClose: () => void;
  onSuccess?: () => void;
}

export default function LinkBuildingModal({ ownerId, ownerBuildings = [], onClose, onSuccess }: LinkBuildingModalProps) {
  const queryClient = useQueryClient();

  const [selectedBuildingId, setSelectedBuildingId] = useState<string>('');
  const [areaSqm, setAreaSqm] = useState<string>('');
  const [isVisible, setIsVisible] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [errors, setErrors] = useState<{ building?: string; area?: string }>({});

  // Fetch all buildings
  const { data: allBuildings = [] } = useQuery({
    queryKey: ['buildings'],
    queryFn: buildingApi.getAll,
  });

  // Fetch all owners to calculate real allocated area
  const { data: allOwners = [], isLoading: isLoadingOwners, error: ownersError } = useQuery({
    queryKey: ['owners'],
    queryFn: ownerApi.getAll,
    enabled: !!selectedBuildingId, // Only fetch when a building is selected
  });

  // Filter buildings that are not already linked to this owner
  const availableBuildings = useMemo(() => {
    const linkedBuildingIds = new Set(ownerBuildings.map(ob => ob.building.id));
    return allBuildings.filter(b => !linkedBuildingIds.has(b.id));
  }, [allBuildings, ownerBuildings]);

  // Filter by search term
  const filteredBuildings = useMemo(() => {
    if (!searchTerm.trim()) return availableBuildings;
    const term = searchTerm.toLowerCase();
    return availableBuildings.filter(b => 
      b.name_ar?.toLowerCase().includes(term) ||
      b.address_ar?.toLowerCase().includes(term)
    );
  }, [availableBuildings, searchTerm]);

  // Get selected building details
  const selectedBuilding = allBuildings.find(b => b.id === selectedBuildingId);

  // Calculate allocated area for selected building from ALL owners
  const allocatedArea = useMemo(() => {
    if (!selectedBuildingId || !allOwners.length) return 0;
    
    try {
      return allOwners
        .flatMap(owner => owner.owner_buildings || [])
        .filter(ob => ob.building?.id === selectedBuildingId)
        .reduce((sum, ob) => {
          const area = Number(ob.owner_area_sqm) || 0;
          return sum + area;
        }, 0);
    } catch (error) {
      console.error('Error calculating allocated area:', error);
      return 0;
    }
  }, [selectedBuildingId, allOwners]);

  // Calculate remaining area
  const remainingArea = useMemo(() => {
    if (!selectedBuilding?.total_area_sqm) return 0;
    const total = Number(selectedBuilding.total_area_sqm) || 0;
    const allocated = Number(allocatedArea) || 0;
    return Math.max(0, total - allocated);
  }, [selectedBuilding?.total_area_sqm, allocatedArea]);

  // Calculate share percentage preview
  const sharePercentage = useMemo(() => {
    if (!selectedBuilding?.total_area_sqm || !areaSqm) return 0;
    const area = parseFloat(areaSqm) || 0;
    const totalArea = Number(selectedBuilding.total_area_sqm);
    return (area / totalArea) * 100;
  }, [selectedBuilding, areaSqm]);

  const linkMutation = useMutation({
    mutationFn: ({ buildingId, area, isVisible }: { buildingId: string; area: number; isVisible?: boolean }) =>
      ownerApi.linkToBuilding(ownerId, buildingId, area, isVisible),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['owners', ownerId] });
      queryClient.invalidateQueries({ queryKey: ['owners'] });
      toast.success('تم ربط المالك بالمبنى بنجاح');
      onSuccess?.();
      onClose();
    },
    onError: (error: any) => {
      console.error('Error linking building:', error);
      const errorMessage = error.response?.data?.message_ar || error.response?.data?.error || 'فشل في ربط المبنى';
      
      // Display error in form
      setErrors({ area: errorMessage });
      
      // Show toast
      toast.error(errorMessage);
    },
  });

  const validateForm = (): boolean => {
    const newErrors: { building?: string; area?: string } = {};

    if (!selectedBuildingId) {
      newErrors.building = 'يجب اختيار مبنى';
    }

    if (!areaSqm || parseFloat(areaSqm) <= 0) {
      newErrors.area = 'يجب إدخال مساحة صحيحة أكبر من صفر';
    } else {
      const area = parseFloat(areaSqm);
      const newTotal = allocatedArea + area;
      const buildingTotalArea = selectedBuilding?.total_area_sqm ? Number(selectedBuilding.total_area_sqm) : 0;

      if (buildingTotalArea > 0 && newTotal > buildingTotalArea) {
        const remaining = Number(remainingArea) || 0;
        if (remaining <= 0) {
          newErrors.area = 'لا توجد مساحة متاحة في المبنى. جميع المساحة مخصصة للملاك الآخرين.';
        } else {
          newErrors.area = `لا يمكن زيادة المساحة. المساحة المطلوبة (${newTotal.toFixed(2)} م²) تتجاوز المساحة الإجمالية للمبنى (${buildingTotalArea.toFixed(2)} م²). المساحة المتاحة المتبقية: ${remaining.toFixed(2)} م² فقط.`;
        }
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
      await linkMutation.mutateAsync({
        buildingId: selectedBuildingId,
        area: parseFloat(areaSqm),
        isVisible,
      });
    } catch (error) {
      console.error('Form submission error:', error);
    }
  };

  const isLoading = linkMutation.isPending;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900 flex items-center">
              <Link2 className="w-6 h-6 ml-3 text-primary" />
              ربط المالك بمبنى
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
            {/* Building Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                المبنى <span className="text-red-500">*</span>
              </label>
              
              {/* Search */}
              <div className="mb-3 relative">
                <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                <Input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="ابحث عن مبنى..."
                  className="pr-10"
                  dir="rtl"
                />
              </div>

              {/* Building List */}
              <div className="border border-gray-200 rounded-lg max-h-60 overflow-y-auto bg-gray-50">
                {filteredBuildings.length === 0 ? (
                  <p className="text-gray-500 text-sm text-center py-4">
                    {searchTerm ? 'لا توجد نتائج' : 'لا توجد مباني متاحة للربط'}
                  </p>
                ) : (
                  <div className="space-y-1 p-2">
                    {filteredBuildings.map((building) => (
                      <label
                        key={building.id}
                        className={`flex items-center gap-3 p-3 rounded cursor-pointer transition-colors ${
                          selectedBuildingId === building.id
                            ? 'bg-primary/10 border-2 border-primary'
                            : 'hover:bg-gray-100 border-2 border-transparent'
                        }`}
                      >
                        <input
                          type="radio"
                          name="building"
                          value={building.id}
                          checked={selectedBuildingId === building.id}
                          onChange={(e) => {
                            setSelectedBuildingId(e.target.value);
                            setErrors({});
                          }}
                          className="w-4 h-4 text-primary border-gray-300 focus:ring-primary"
                        />
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <Building2 className="w-4 h-4 text-primary" />
                            <span className="font-semibold text-gray-900">{building.name_ar}</span>
                          </div>
                          {building.address_ar && (
                            <p className="text-xs text-gray-500 mt-1">{building.address_ar}</p>
                          )}
                          {building.total_area_sqm && (
                            <p className="text-xs text-gray-600 mt-1">
                              المساحة الإجمالية: <span className="font-semibold">{Number(building.total_area_sqm).toFixed(2)} م²</span>
                            </p>
                          )}
                        </div>
                      </label>
                    ))}
                  </div>
                )}
              </div>
              {errors.building && (
                <p className="text-red-500 text-sm mt-1 flex items-center gap-1">
                  <AlertTriangle className="h-4 w-4" />
                  {errors.building}
                </p>
              )}
            </div>

            {/* Area Input */}
            {selectedBuilding && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    مساحة المالك (م²) <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Square className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                    <Input
                      type="number"
                      step="0.01"
                      min="0.01"
                      value={areaSqm}
                      onChange={(e) => {
                        setAreaSqm(e.target.value);
                        if (errors.area) {
                          setErrors({});
                        }
                      }}
                      onBlur={() => {
                        // Validate on blur
                        validateForm();
                      }}
                      className={`pr-10 ${errors.area ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : ''}`}
                      placeholder={isLoadingOwners ? 'جاري التحميل...' : remainingArea > 0 ? `أدخل المساحة (المساحة المتاحة: ${remainingArea.toFixed(2)} م²)` : 'أدخل المساحة (لا توجد مساحة متاحة)'}
                      dir="ltr"
                      disabled={isLoadingOwners}
                    />
                  </div>
                  {errors.area && (
                    <p className="text-red-500 text-sm mt-1 flex items-center gap-1">
                      <AlertTriangle className="h-4 w-4" />
                      {errors.area}
                    </p>
                  )}
                </div>

                {/* Info Cards */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-1">
                      <Square className="w-4 h-4 text-blue-600" />
                      <p className="text-sm text-gray-700">المساحة المتبقية</p>
                    </div>
                    {isLoadingOwners ? (
                      <p className="text-sm text-gray-500">جاري التحميل...</p>
                    ) : ownersError ? (
                      <p className="text-sm text-red-500">خطأ في تحميل البيانات</p>
                    ) : (
                      <p className="text-xl font-bold text-blue-800">
                        {remainingArea.toFixed(2)} م²
                      </p>
                    )}
                  </div>

                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-1">
                      <Percent className="w-4 h-4 text-green-600" />
                      <p className="text-sm text-gray-700">النسبة المئوية</p>
                    </div>
                    <p className="text-xl font-bold text-green-800">
                      {sharePercentage.toFixed(2)}%
                    </p>
                  </div>
                </div>

                {/* Visibility in contracts - same as UpdateAreaModal */}
                <div className="flex items-center justify-between bg-gray-50 rounded-lg px-4 py-3 border border-gray-200">
                  <div>
                    <p className="text-sm font-medium text-gray-900">إظهار في العقود</p>
                    <p className="text-xs text-gray-500">لهذا المبنى فقط — عند الإخفاء لن يظهر في الطرف الأول</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsVisible(!isVisible)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                      isVisible ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                    }`}
                  >
                    {isVisible ? <><Eye className="w-4 h-4" /> ظاهر</> : <><EyeOff className="w-4 h-4" /> مخفي</>}
                  </button>
                </div>

                {/* Allocation Summary */}
                {allocatedArea > 0 && (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <p className="text-sm text-gray-700 mb-1">
                      <strong>ملاحظة:</strong> تم تخصيص {allocatedArea.toFixed(2)} م² من هذا المبنى لملاك آخرين
                    </p>
                    <p className="text-xs text-gray-600">
                      المساحة الإجمالية للمبنى: {selectedBuilding.total_area_sqm ? Number(selectedBuilding.total_area_sqm).toFixed(2) : '0'} م²
                    </p>
                  </div>
                )}
              </>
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
                disabled={isLoading || !selectedBuildingId || !areaSqm}
                className="bg-primary hover:bg-primary/90"
              >
                <Save className="w-4 h-4 ml-2" />
                {isLoading ? 'جاري الربط...' : 'ربط المبنى'}
              </Button>
            </div>
          </form>
        </div>
      </Card>
    </div>
  );
}

