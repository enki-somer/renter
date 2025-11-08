'use client';

import React, { useState, useEffect } from 'react';
import { X, Save, Layers } from 'lucide-react';
import { Floor } from '../../types';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';

interface FloorFormModalProps {
  floor?: Floor;
  buildingId: string;
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (floorData: Partial<Floor> & { building_id: string; floor_number: number; total_units: number }) => void;
  isLoading?: boolean;
}

export default function FloorFormModal({
  floor,
  buildingId,
  isOpen,
  onClose,
  onSubmit,
  isLoading = false
}: FloorFormModalProps) {
  const [formData, setFormData] = useState({
    floor_number: 1,
    name_ar: '',
    total_units: 1,
  });

  useEffect(() => {
    if (floor) {
      setFormData({
        floor_number: floor.floor_number || 1,
        name_ar: floor.name_ar || '',
        total_units: floor.total_units || 1,
      });
    } else {
      setFormData({
        floor_number: 1,
        name_ar: '',
        total_units: 1,
      });
    }
  }, [floor]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const submitData = {
      ...formData,
      building_id: buildingId,
      floor_number: parseInt(formData.floor_number.toString()),
      total_units: parseInt(formData.total_units.toString()),
    };

    onSubmit(submitData);
  };

  const handleInputChange = (field: string, value: string | number) => {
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
              <Layers className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                {floor ? 'تعديل الطابق' : 'إضافة طابق جديد'}
              </h2>
              <p className="text-gray-600">
                {floor ? `الطابق ${floor.floor_number}` : 'أدخل بيانات الطابق الجديد'}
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
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    رقم الطابق *
                  </label>
                  <Input
                    type="number"
                    value={formData.floor_number}
                    onChange={(e) => handleInputChange('floor_number', parseInt(e.target.value) || 1)}
                    placeholder="مثال: 1"
                    min="0"
                    required
                    disabled={!!floor} // Don't allow editing floor number for existing floors
                  />
                  {floor && (
                    <p className="text-xs text-gray-500 mt-1">
                      لا يمكن تعديل رقم الطابق
                    </p>
                  )}
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    اسم الطابق (عربي)
                  </label>
                  <Input
                    type="text"
                    value={formData.name_ar}
                    onChange={(e) => handleInputChange('name_ar', e.target.value)}
                    placeholder="مثال: الطابق الأرضي"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    عدد الوحدات المتوقعة *
                  </label>
                  <Input
                    type="number"
                    value={formData.total_units}
                    onChange={(e) => handleInputChange('total_units', parseInt(e.target.value) || 1)}
                    placeholder="مثال: 4"
                    min="0"
                    required
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    عدد الوحدات المتوقع في هذا الطابق
                  </p>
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
              {isLoading ? 'جاري الحفظ...' : (floor ? 'حفظ التغييرات' : 'إضافة الطابق')}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}

