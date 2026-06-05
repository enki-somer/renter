'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { X, Save, Layers } from 'lucide-react';
import { Floor } from '../../types';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import {
  FloorType,
  getDefaultFloorNameAr,
  getFloorLabel,
  getFloorNumberForType,
  hasBasement,
  hasGround,
} from '../../utils/floorSequenceUtils';

interface FloorFormModalProps {
  floor?: Floor;
  buildingId: string;
  existingFloors?: Array<{ floor_number: number }>;
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (floorData: Partial<Floor> & { building_id: string; floor_number: number; total_units: number }) => void;
  isLoading?: boolean;
}

export default function FloorFormModal({
  floor,
  buildingId,
  existingFloors = [],
  isOpen,
  onClose,
  onSubmit,
  isLoading = false,
}: FloorFormModalProps) {
  const [floorType, setFloorType] = useState<FloorType>('upper');
  const [formData, setFormData] = useState({
    floor_number: 1,
    name_ar: '',
    total_units: 1,
  });

  const availableTypes = useMemo(() => {
    const types: FloorType[] = ['upper'];
    if (!hasBasement(existingFloors)) types.unshift('basement');
    if (!hasGround(existingFloors)) types.splice(types.includes('basement') ? 1 : 0, 0, 'ground');
    return types;
  }, [existingFloors]);

  const computedFloorNumber = useMemo(() => {
    if (floor) return floor.floor_number;
    return getFloorNumberForType(floorType, existingFloors) ?? 1;
  }, [floor, floorType, existingFloors]);

  useEffect(() => {
    if (floor) {
      setFormData({
        floor_number: floor.floor_number,
        name_ar: floor.name_ar || '',
        total_units: floor.total_units || 1,
      });
    } else {
      const defaultType = availableTypes[0] ?? 'upper';
      setFloorType(defaultType);
      const num = getFloorNumberForType(defaultType, existingFloors) ?? 1;
      setFormData({
        floor_number: num,
        name_ar: getDefaultFloorNameAr(num),
        total_units: 1,
      });
    }
  }, [floor, availableTypes, existingFloors]);

  useEffect(() => {
    if (!floor) {
      const num = getFloorNumberForType(floorType, existingFloors);
      if (num !== null) {
        setFormData((prev) => ({
          ...prev,
          floor_number: num,
          name_ar: prev.name_ar || getDefaultFloorNameAr(num),
        }));
      }
    }
  }, [floorType, floor, existingFloors]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    onSubmit({
      ...formData,
      building_id: buildingId,
      floor_number: computedFloorNumber,
      total_units: parseInt(formData.total_units.toString()),
    });
  };

  const handleInputChange = (field: string, value: string | number) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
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
                {floor
                  ? getFloorLabel(floor.floor_number, floor.name_ar)
                  : 'اختر نوع الطابق وأدخل البيانات'}
              </p>
            </div>
          </div>

          <Button variant="outline" size="sm" onClick={onClose} className="flex items-center gap-2">
            <X className="w-4 h-4" />
            إغلاق
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6">
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">المعلومات الأساسية</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {!floor && (
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      نوع الطابق *
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {availableTypes.map((type) => (
                        <button
                          key={type}
                          type="button"
                          onClick={() => setFloorType(type)}
                          className={`px-4 py-2 rounded-lg border text-sm font-medium transition-colors ${
                            floorType === type
                              ? 'bg-primary text-white border-primary'
                              : 'bg-white text-gray-700 border-gray-300 hover:border-primary/50'
                          }`}
                        >
                          {type === 'basement'
                            ? 'قبو (-1)'
                            : type === 'ground'
                              ? 'طابق أرضي (0)'
                              : 'طابق علوي'}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">رقم الطابق</label>
                  <Input type="text" value={computedFloorNumber.toString()} disabled />
                  {floor && (
                    <p className="text-xs text-gray-500 mt-1">لا يمكن تعديل رقم الطابق</p>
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
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 mt-8 pt-6 border-t">
            <Button type="button" variant="outline" onClick={onClose} disabled={isLoading}>
              إلغاء
            </Button>
            <Button type="submit" disabled={isLoading} className="flex items-center gap-2">
              <Save className="w-4 h-4" />
              {isLoading ? 'جاري الحفظ...' : floor ? 'حفظ التغييرات' : 'إضافة الطابق'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
