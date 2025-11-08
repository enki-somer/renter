'use client';

import React, { useState, useEffect } from 'react';
import { X, Save, Home } from 'lucide-react';
import { Unit, UNIT_TYPES } from '../../types';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';

interface UnitFormModalProps {
  unit?: Unit;
  floors?: Array<{ id: string; floor_number: number; name_ar?: string }>;
  selectedFloorId?: string | null;
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (unitData: Partial<Unit>) => void;
  isLoading?: boolean;
}

export default function UnitFormModal({
  unit,
  floors = [],
  selectedFloorId,
  isOpen,
  onClose,
  onSubmit,
  isLoading = false
}: UnitFormModalProps) {
  const [formData, setFormData] = useState({
    unit_number: '',
    unit_display_name: '',
    unit_type: 'apartment' as 'apartment' | 'shop' | 'office',
    unit_type_ar: 'شقة',
    area_sqm: '',
    bedrooms: '',
    bathrooms: '',
    description: '',
    description_ar: '',
    floor_id: '',
  });

  useEffect(() => {
    if (unit) {
      setFormData({
        unit_number: unit.unit_number || '',
        unit_display_name: unit.unit_display_name || '',
        unit_type: unit.unit_type || 'apartment',
        unit_type_ar: unit.unit_type_ar || 'شقة',
        area_sqm: unit.area_sqm?.toString() || '',
        bedrooms: unit.bedrooms?.toString() || '',
        bathrooms: unit.bathrooms?.toString() || '',
        description: unit.description || '',
        description_ar: unit.description_ar || '',
        floor_id: unit.floor_id || '',
      });
    } else {
      setFormData({
        unit_number: '',
        unit_display_name: '',
        unit_type: 'apartment',
        unit_type_ar: 'شقة',
        area_sqm: '',
        bedrooms: '',
        bathrooms: '',
        description: '',
        description_ar: '',
        floor_id: selectedFloorId || (floors.length > 0 ? floors[0].id : ''),
      });
    }
  }, [unit, floors, selectedFloorId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const submitData = {
      ...formData,
      area_sqm: formData.area_sqm ? parseFloat(formData.area_sqm) : undefined,
      bedrooms: formData.bedrooms ? parseInt(formData.bedrooms) : undefined,
      bathrooms: formData.bathrooms ? parseInt(formData.bathrooms) : undefined,
    };

    onSubmit(submitData);
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b bg-gradient-to-r from-primary/5 to-primary/10">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
              <Home className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                {unit ? 'تعديل الوحدة' : 'إضافة وحدة جديدة'}
              </h2>
              <p className="text-gray-600">
                {unit ? `وحدة ${unit.unit_number}` : 'أدخل بيانات الوحدة الجديدة'}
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
            {/* Basic Information */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">المعلومات الأساسية</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {!unit && floors.length > 0 && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      الطابق *
                    </label>
                    <select
                      value={formData.floor_id}
                      onChange={(e) => handleInputChange('floor_id', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                      required={!unit}
                    >
                      <option value="">اختر الطابق</option>
                      {floors.map((floor) => (
                        <option key={floor.id} value={floor.id}>
                          الطابق {floor.floor_number} {floor.name_ar ? `- ${floor.name_ar}` : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    رقم الوحدة *
                  </label>
                  <Input
                    type="text"
                    value={formData.unit_number}
                    onChange={(e) => handleInputChange('unit_number', e.target.value)}
                    placeholder="مثال: 101 أو A-1 أو أي نص"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    اسم الوحدة المخصص
                  </label>
                  <Input
                    type="text"
                    value={formData.unit_display_name}
                    onChange={(e) => handleInputChange('unit_display_name', e.target.value)}
                    placeholder="مثال: شقة العائلة أو مكتب المحاماة"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    اسم مخصص للوحدة (اختياري) - سيظهر في الواجهة بدلاً من الرقم
                  </p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    نوع الوحدة *
                  </label>
                  <select
                    value={formData.unit_type}
                    onChange={(e) => {
                      const selectedType = e.target.value;
                      const selectedUnitType = UNIT_TYPES.find(type => type.value === selectedType);
                      handleInputChange('unit_type', selectedType);
                      handleInputChange('unit_type_ar', selectedUnitType?.label_ar || '');
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                    required
                  >
                    {UNIT_TYPES.map((unitType) => (
                      <option key={unitType.value} value={unitType.value}>
                        {unitType.label_ar}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Physical Details */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">التفاصيل الفيزيائية</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    المساحة (م²)
                  </label>
                  <Input
                    type="number"
                    value={formData.area_sqm}
                    onChange={(e) => handleInputChange('area_sqm', e.target.value)}
                    placeholder="مثال: 120"
                    min="0"
                    step="0.1"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    غرف النوم
                  </label>
                  <Input
                    type="number"
                    value={formData.bedrooms}
                    onChange={(e) => handleInputChange('bedrooms', e.target.value)}
                    placeholder="مثال: 3"
                    min="0"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    الحمامات
                  </label>
                  <Input
                    type="number"
                    value={formData.bathrooms}
                    onChange={(e) => handleInputChange('bathrooms', e.target.value)}
                    placeholder="مثال: 2"
                    min="0"
                  />
                </div>
              </div>
            </div>

            {/* Description */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">الوصف</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    الوصف بالعربية
                  </label>
                  <textarea
                    value={formData.description_ar}
                    onChange={(e) => handleInputChange('description_ar', e.target.value)}
                    placeholder="أدخل وصف الوحدة باللغة العربية..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                    rows={3}
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    الوصف بالإنجليزية
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => handleInputChange('description', e.target.value)}
                    placeholder="Enter unit description in English..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                    rows={3}
                  />
                </div>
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
              {isLoading ? 'جاري الحفظ...' : (unit ? 'حفظ التغييرات' : 'إضافة الوحدة')}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
