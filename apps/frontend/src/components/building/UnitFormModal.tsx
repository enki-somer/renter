'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { X, Save, Home } from 'lucide-react';
import { Unit, UNIT_TYPES } from '../../types';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import {
  getFloorLabel,
  getNextUnitNumber,
  sortFloors,
} from '../../utils/floorSequenceUtils';

interface FloorOption {
  id: string;
  floor_number: number;
  name_ar?: string;
  units?: Array<{ id?: string; unit_number: string }>;
}

interface UnitFormModalProps {
  unit?: Unit;
  floors?: FloorOption[];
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
  isLoading = false,
}: UnitFormModalProps) {
  const sortedFloors = useMemo(() => sortFloors(floors), [floors]);
  const lockedFloor = selectedFloorId
    ? sortedFloors.find((f) => f.id === selectedFloorId)
    : undefined;
  const needsFloorPicker = !unit && !lockedFloor;

  const [formData, setFormData] = useState({
    unit_number: '',
    unit_type: 'apartment' as 'apartment' | 'shop' | 'office',
    unit_type_ar: 'شقة',
    floor_id: '',
  });
  const [error, setError] = useState('');

  const activeFloor = useMemo(() => {
    if (unit) {
      return sortedFloors.find((f) => f.id === unit.floor_id);
    }
    if (lockedFloor) return lockedFloor;
    return sortedFloors.find((f) => f.id === formData.floor_id);
  }, [unit, lockedFloor, sortedFloors, formData.floor_id]);

  useEffect(() => {
    if (!isOpen) return;

    if (unit) {
      setFormData({
        unit_number: unit.unit_number || '',
        unit_type: unit.unit_type || 'apartment',
        unit_type_ar: unit.unit_type_ar || 'شقة',
        floor_id: unit.floor_id || '',
      });
      setError('');
      return;
    }

    const floorId = lockedFloor?.id || sortedFloors[0]?.id || '';
    const floor = sortedFloors.find((f) => f.id === floorId);
    const nextNumber = floor
      ? getNextUnitNumber(floor.floor_number, floor.units || [])
      : '';

    setFormData({
      unit_number: nextNumber,
      unit_type: 'apartment',
      unit_type_ar: 'شقة',
      floor_id: floorId,
    });
    setError('');
  }, [isOpen, unit, lockedFloor?.id, sortedFloors]);

  useEffect(() => {
    if (!isOpen || unit || !formData.floor_id || lockedFloor) return;

    const floor = sortedFloors.find((f) => f.id === formData.floor_id);
    if (!floor) return;

    setFormData((prev) => ({
      ...prev,
      unit_number: getNextUnitNumber(floor.floor_number, floor.units || []),
    }));
  }, [formData.floor_id, isOpen, unit, lockedFloor, sortedFloors]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const floorId = unit?.floor_id || lockedFloor?.id || formData.floor_id;
    if (!floorId) {
      setError('يرجى اختيار الطابق');
      return;
    }

    const trimmedNumber = formData.unit_number.trim();
    if (!trimmedNumber) {
      setError('رقم الوحدة مطلوب');
      return;
    }

    const floor = sortedFloors.find((f) => f.id === floorId);
    const duplicate = (floor?.units || []).some(
      (u) =>
        u.unit_number.trim().toUpperCase() === trimmedNumber.toUpperCase() &&
        (!unit || u.id !== unit.id)
    );
    if (duplicate) {
      setError(`الوحدة ${trimmedNumber} موجودة بالفعل في هذا الطابق`);
      return;
    }

    onSubmit({
      unit_number: trimmedNumber,
      unit_display_name: trimmedNumber,
      unit_type: formData.unit_type,
      unit_type_ar: formData.unit_type_ar,
      floor_id: floorId,
    });
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (error) setError('');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-md overflow-hidden flex flex-col">
        <div className="flex items-center justify-between p-5 border-b">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
              <Home className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                {unit ? 'تعديل الوحدة' : 'إضافة وحدة'}
              </h2>
              {activeFloor && (
                <p className="text-sm text-gray-500">
                  {getFloorLabel(activeFloor.floor_number, activeFloor.name_ar)}
                </p>
              )}
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={onClose}>
            <X className="w-4 h-4" />
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {needsFloorPicker && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">الطابق *</label>
              <select
                value={formData.floor_id}
                onChange={(e) => handleInputChange('floor_id', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                required
              >
                <option value="">اختر الطابق</option>
                {sortedFloors.map((floor) => (
                  <option key={floor.id} value={floor.id}>
                    {getFloorLabel(floor.floor_number, floor.name_ar)}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <Input
              label="رقم الوحدة *"
              type="text"
              value={formData.unit_number}
              onChange={(e) => handleInputChange('unit_number', e.target.value)}
              placeholder="مثال: B05"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">نوع الوحدة *</label>
            <select
              value={formData.unit_type}
              onChange={(e) => {
                const selectedType = e.target.value;
                const selectedUnitType = UNIT_TYPES.find((type) => type.value === selectedType);
                setFormData((prev) => ({
                  ...prev,
                  unit_type: selectedType as Unit['unit_type'],
                  unit_type_ar: selectedUnitType?.label_ar || 'شقة',
                }));
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
              required
            >
              {UNIT_TYPES.map((unitType) => (
                <option key={unitType.value} value={unitType.value}>
                  {unitType.label_ar}
                </option>
              ))}
            </select>
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <div className="flex items-center justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={onClose} disabled={isLoading}>
              إلغاء
            </Button>
            <Button type="submit" disabled={isLoading} className="flex items-center gap-2">
              <Save className="w-4 h-4" />
              {isLoading ? 'جاري الحفظ...' : unit ? 'حفظ' : 'إضافة'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
