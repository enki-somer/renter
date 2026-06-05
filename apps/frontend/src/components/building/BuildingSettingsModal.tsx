'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { X, Save, Building2, Layers, Home, ChevronDown, ChevronUp, Plus, Trash2 } from 'lucide-react';
import { Building, Floor, Unit, UNIT_TYPES } from '../../types';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { toast } from 'sonner';
import {
  addUpperFloor,
  formatUnitNumber,
  getDefaultFloorNameAr,
  getFloorBadgeLabel,
  getSortedFloorIndices,
  hasBasement,
  hasGround,
  toggleSpecialFloor,
} from '../../utils/floorSequenceUtils';

interface BuildingEditData {
  building: Partial<Building>;
  floors: Array<{
    id?: string; // undefined for new floors
    floor_number: number;
    name_ar: string;
    total_units: number;
    units: Array<{
      id?: string; // undefined for new units
      unit_number: string;
      unit_type: 'apartment' | 'shop' | 'office';
      unit_type_ar: string;
      area_sqm?: number;
      bedrooms?: number;
      bathrooms?: number;
      description?: string;
      description_ar?: string;
    }>;
  }>;
}

interface BuildingSettingsModalProps {
  building: Building;
  floors: Floor[];
  units: Unit[];
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: BuildingEditData) => void;
  isLoading?: boolean;
}

export default function BuildingSettingsModal({
  building,
  floors,
  units,
  isOpen,
  onClose,
  onSubmit,
  isLoading = false
}: BuildingSettingsModalProps) {
  const [expandedFloors, setExpandedFloors] = useState<Set<number>>(new Set());
  const [formData, setFormData] = useState<BuildingEditData>({
    building: {
      name_ar: '',
      address_ar: '',
      total_area_sqm: undefined,
      description_ar: '',
    },
    floors: [],
  });

  // Initialize form data from building, floors, and units
  useEffect(() => {
    if (building && floors && units) {
      // Group units by floor
      const unitsByFloor = new Map<string, Unit[]>();
      units.forEach(unit => {
        if (!unitsByFloor.has(unit.floor_id)) {
          unitsByFloor.set(unit.floor_id, []);
        }
        unitsByFloor.get(unit.floor_id)!.push(unit);
      });

      // Convert floors and units to edit format
      const floorsData = floors.map(floor => ({
        id: floor.id,
        floor_number: floor.floor_number,
        name_ar: floor.name_ar || '',
        total_units: floor.total_units,
        units: (unitsByFloor.get(floor.id) || []).map(unit => ({
          id: unit.id,
          unit_number: unit.unit_number,
          unit_type: unit.unit_type,
          unit_type_ar: unit.unit_type_ar,
          area_sqm: unit.area_sqm,
          bedrooms: unit.bedrooms,
          bathrooms: unit.bathrooms,
          description: unit.description,
          description_ar: unit.description_ar,
        })),
      }));

      setFormData({
        building: {
          name_ar: building.name_ar || '',
          address_ar: building.address_ar || '',
          total_area_sqm: building.total_area_sqm,
          description_ar: building.description_ar || '',
        },
        floors: floorsData,
      });

      // Expand first floor by default
      if (floorsData.length > 0) {
        setExpandedFloors(new Set([0]));
      }
    }
  }, [building, floors, units]);

  const toggleFloorExpansion = (index: number) => {
    setExpandedFloors(prev => {
      const newSet = new Set(prev);
      if (newSet.has(index)) {
        newSet.delete(index);
      } else {
        newSet.add(index);
      }
      return newSet;
    });
  };

  const addFloor = () => {
    setFormData((prev) => {
      const newFloors = addUpperFloor(prev.floors, (n) => ({
        floor_number: n,
        name_ar: getDefaultFloorNameAr(n),
        total_units: 0,
        units: [],
      }));
      return { ...prev, floors: newFloors };
    });
    setExpandedFloors((prev) => new Set([...prev, formData.floors.length]));
  };

  const handleToggleSpecialFloor = (type: 'basement' | 'ground', enabled: boolean) => {
    setFormData((prev) => ({
      ...prev,
      floors: toggleSpecialFloor(prev.floors, type, enabled, (n) => ({
        floor_number: n,
        name_ar: getDefaultFloorNameAr(n),
        total_units: 0,
        units: [],
      })),
    }));
  };

  const removeFloor = (index: number) => {
    const floor = formData.floors[index];
    if (floor.id) {
      if (
        !confirm(
          `هل أنت متأكد من حذف الطابق ${getFloorBadgeLabel(floor.floor_number)}؟ سيتم حذف جميع الوحدات المرتبطة به.`
        )
      ) {
        return;
      }
    }
    setFormData((prev) => ({
      ...prev,
      floors: prev.floors.filter((_, i) => i !== index),
    }));
  };

  const updateFloor = (index: number, data: Partial<typeof formData.floors[0]>) => {
    setFormData(prev => ({
      ...prev,
      floors: prev.floors.map((floor, i) => 
        i === index ? { ...floor, ...data } : floor
      ),
    }));
  };

  const addUnit = (floorIndex: number) => {
    const floor = formData.floors[floorIndex];
    const unitNumber = formatUnitNumber(floor.floor_number, floor.units.length + 1);
    
    setFormData(prev => ({
      ...prev,
      floors: prev.floors.map((f, i) => 
        i === floorIndex 
          ? {
              ...f,
              units: [
                ...f.units,
                {
                  unit_number: unitNumber,
                  unit_type: 'apartment',
                  unit_type_ar: 'شقة',
                  area_sqm: undefined,
                  bedrooms: undefined,
                  bathrooms: undefined,
                },
              ],
            }
          : f
      ),
    }));
  };

  const removeUnit = (floorIndex: number, unitIndex: number) => {
    const unit = formData.floors[floorIndex].units[unitIndex];
    if (unit.id) {
      // Existing unit - confirm deletion
      if (!confirm(`هل أنت متأكد من حذف الوحدة ${unit.unit_number}؟`)) {
        return;
      }
    }
    setFormData(prev => ({
      ...prev,
      floors: prev.floors.map((floor, i) => 
        i === floorIndex 
          ? { ...floor, units: floor.units.filter((_, ui) => ui !== unitIndex) }
          : floor
      ),
    }));
  };

  const updateUnit = (floorIndex: number, unitIndex: number, data: Partial<typeof formData.floors[0]['units'][0]>) => {
    setFormData(prev => ({
      ...prev,
      floors: prev.floors.map((floor, i) => 
        i === floorIndex 
          ? {
              ...floor,
              units: floor.units.map((unit, ui) => 
                ui === unitIndex ? { ...unit, ...data } : unit
              ),
            }
          : floor
      ),
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Update total_units for each floor based on actual units
    const floorsWithUpdatedTotals = formData.floors.map(floor => ({
      ...floor,
      total_units: floor.units.length,
    }));

    onSubmit({
      building: {
        ...formData.building,
        total_floors: floorsWithUpdatedTotals.length,
      },
      floors: floorsWithUpdatedTotals,
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-6xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b bg-gradient-to-r from-primary/5 to-primary/10">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
              <Building2 className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                تعديل المبنى
              </h2>
              <p className="text-gray-600">
                تعديل معلومات المبنى والطوابق والوحدات
              </p>
            </div>
          </div>
          
          <Button
            variant="outline"
            size="sm"
            onClick={onClose}
            className="flex items-center gap-2"
          >
            <X className="w-4 h-4" />
            إغلاق
          </Button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6">
          <div className="space-y-6">
            {/* Building Information */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">معلومات المبنى</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    اسم المبنى بالعربية *
                  </label>
                  <Input
                    type="text"
                    value={formData.building.name_ar}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      building: { ...prev.building, name_ar: e.target.value },
                    }))}
                    placeholder="مثال: برج النخيل"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    العنوان بالعربية
                  </label>
                  <Input
                    type="text"
                    value={formData.building.address_ar || ''}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      building: { ...prev.building, address_ar: e.target.value },
                    }))}
                    placeholder="مثال: شارع الملك فهد، الرياض"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    المساحة الإجمالية (م²)
                  </label>
                  <Input
                    type="number"
                    value={formData.building.total_area_sqm || ''}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      building: { ...prev.building, total_area_sqm: e.target.value ? parseFloat(e.target.value) : undefined },
                    }))}
                    placeholder="أدخل المساحة الإجمالية بالمتر المربع"
                    min="0"
                    step="0.01"
                  />
                </div>
              </div>
              
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  الوصف بالعربية
                </label>
                <textarea
                  value={formData.building.description_ar || ''}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    building: { ...prev.building, description_ar: e.target.value },
                  }))}
                  placeholder="أدخل وصف المبنى باللغة العربية..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  rows={3}
                />
              </div>
            </div>

            {/* Floors and Units */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">الطوابق والوحدات</h3>
                <Button
                  type="button"
                  onClick={addFloor}
                  className="flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  إضافة طابق علوي
                </Button>
              </div>

              <div className="flex flex-wrap gap-3 mb-4">
                <button
                  type="button"
                  onClick={() => handleToggleSpecialFloor('basement', !hasBasement(formData.floors))}
                  className={`px-4 py-2 rounded-lg border text-sm font-medium transition-colors ${
                    hasBasement(formData.floors)
                      ? 'bg-primary text-white border-primary'
                      : 'bg-white text-gray-700 border-gray-300 hover:border-primary/50'
                  }`}
                >
                  قبو (-1)
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleSpecialFloor('ground', !hasGround(formData.floors))}
                  className={`px-4 py-2 rounded-lg border text-sm font-medium transition-colors ${
                    hasGround(formData.floors)
                      ? 'bg-primary text-white border-primary'
                      : 'bg-white text-gray-700 border-gray-300 hover:border-primary/50'
                  }`}
                >
                  طابق أرضي (0)
                </button>
              </div>

              <div className="space-y-4">
                {getSortedFloorIndices(formData.floors).map((floorIndex) => {
                  const floor = formData.floors[floorIndex];
                  return (
                  <Card key={floorIndex} className="overflow-hidden">
                    <div
                      className="p-4 cursor-pointer hover:bg-gray-50 transition-colors"
                      onClick={() => toggleFloorExpansion(floorIndex)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                            <span className="text-sm font-bold text-primary">
                              {getFloorBadgeLabel(floor.floor_number)}
                            </span>
                          </div>
                          
                          <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                              <Input
                                label="اسم الطابق (عربي)"
                                value={floor.name_ar}
                                onChange={(e) => updateFloor(floorIndex, { name_ar: e.target.value })}
                                placeholder="الطابق الأرضي"
                                onClick={(e) => e.stopPropagation()}
                              />
                            </div>
                            <div>
                              <Input
                                label="عدد الوحدات المتوقع"
                                type="number"
                                min="0"
                                value={floor.total_units}
                                onChange={(e) => updateFloor(floorIndex, { total_units: parseInt(e.target.value) || 0 })}
                                onClick={(e) => e.stopPropagation()}
                              />
                            </div>
                            <div className="flex items-end">
                              <div className="text-sm text-gray-500">
                                {floor.units.length} وحدة محددة
                              </div>
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              removeFloor(floorIndex);
                            }}
                            className="text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                          {expandedFloors.has(floorIndex) ? (
                            <ChevronUp className="w-5 h-5 text-gray-400" />
                          ) : (
                            <ChevronDown className="w-5 h-5 text-gray-400" />
                          )}
                        </div>
                      </div>
                    </div>

                    {expandedFloors.has(floorIndex) && (
                      <div className="border-t p-4 bg-gray-50">
                        <div className="flex items-center justify-between mb-4">
                          <h4 className="font-semibold text-gray-900">الوحدات</h4>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => addUnit(floorIndex)}
                            className="flex items-center gap-2"
                          >
                            <Plus className="w-3 h-3" />
                            إضافة وحدة
                          </Button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          {floor.units.map((unit, unitIndex) => (
                            <Card key={unitIndex} className="p-4">
                              <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center gap-2">
                                    <Home className="w-4 h-4 text-gray-500" />
                                    <span className="font-medium text-gray-900">{unit.unit_number}</span>
                                  </div>
                                  
                                  <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => removeUnit(floorIndex, unitIndex)}
                                    className="text-red-600 hover:text-red-700 p-1"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </Button>
                                </div>

                                <div className="space-y-2">
                                  <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">
                                      نوع الوحدة
                                    </label>
                                    <select
                                      value={unit.unit_type}
                                      onChange={(e) => {
                                        const selectedType = UNIT_TYPES.find(type => type.value === e.target.value);
                                        updateUnit(floorIndex, unitIndex, {
                                          unit_type: e.target.value as any,
                                          unit_type_ar: selectedType?.label_ar || 'شقة'
                                        });
                                      }}
                                      className="w-full px-2 py-1 text-sm border border-gray-300 rounded"
                                    >
                                      {UNIT_TYPES.map((type) => (
                                        <option key={type.value} value={type.value}>
                                          {type.label_ar}
                                        </option>
                                      ))}
                                    </select>
                                  </div>

                                  <div className="grid grid-cols-2 gap-2">
                                    <div>
                                      <label className="block text-xs font-medium text-gray-700 mb-1">
                                        المساحة (م²)
                                      </label>
                                      <Input
                                        type="number"
                                        value={unit.area_sqm || ''}
                                        onChange={(e) => updateUnit(floorIndex, unitIndex, { 
                                          area_sqm: e.target.value ? parseFloat(e.target.value) : undefined 
                                        })}
                                        className="text-xs"
                                        placeholder="100"
                                      />
                                    </div>
                                    
                                    <div>
                                      <label className="block text-xs font-medium text-gray-700 mb-1">
                                        الغرف
                                      </label>
                                      <Input
                                        type="number"
                                        value={unit.bedrooms || ''}
                                        onChange={(e) => updateUnit(floorIndex, unitIndex, { 
                                          bedrooms: e.target.value ? parseInt(e.target.value) : undefined 
                                        })}
                                        className="text-xs"
                                        placeholder="2"
                                      />
                                    </div>
                                  </div>

                                  <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">
                                      الحمامات
                                    </label>
                                    <Input
                                      type="number"
                                      value={unit.bathrooms || ''}
                                      onChange={(e) => updateUnit(floorIndex, unitIndex, { 
                                        bathrooms: e.target.value ? parseInt(e.target.value) : undefined 
                                      })}
                                      className="text-xs"
                                      placeholder="1"
                                    />
                                  </div>

                                  <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">
                                      رقم الوحدة
                                    </label>
                                    <Input
                                      type="text"
                                      value={unit.unit_number}
                                      onChange={(e) => updateUnit(floorIndex, unitIndex, { 
                                        unit_number: e.target.value 
                                      })}
                                      className="text-xs"
                                      placeholder="101"
                                    />
                                  </div>
                                </div>
                              </div>
                            </Card>
                          ))}
                        </div>

                        {floor.units.length === 0 && (
                          <div className="text-center py-8 text-gray-500">
                            <Home className="w-12 h-12 mx-auto mb-3 opacity-50" />
                            <p>لا توجد وحدات في هذا الطابق</p>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => addUnit(floorIndex)}
                              className="mt-3"
                            >
                              إضافة أول وحدة
                            </Button>
                          </div>
                        )}
                      </div>
                    )}
                  </Card>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 mt-8 pt-6 border-t">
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
              disabled={isLoading}
              className="flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              {isLoading ? 'جاري الحفظ...' : 'حفظ جميع التغييرات'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
