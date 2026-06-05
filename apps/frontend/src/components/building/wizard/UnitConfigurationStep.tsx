'use client';

import React, { useState } from 'react';
import {
  Home,
  Plus,
  Trash2,
  ChevronDown,
  ChevronUp,
  Wand2,
} from 'lucide-react';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { Card } from '../../ui/card';
import { WizardState, WizardUnit, UnitNumberingPattern } from '../../../types/wizard';
import { UNIT_TYPES } from '../../../types';
import {
  formatUnitNumber,
  getFloorBadgeLabel,
  getFloorLabel,
  getSortedFloorIndices,
} from '../../../utils/floorSequenceUtils';

interface UnitConfigurationStepProps {
  state: WizardState;
  updateFloor: (index: number, data: any) => void;
  addUnit: (floorIndex: number, unit: WizardUnit) => void;
  removeUnit: (floorIndex: number, unitIndex: number) => void;
  updateUnit: (floorIndex: number, unitIndex: number, data: Partial<WizardUnit>) => void;
  generateUnitNumbers: (floorNumber: number, unitCount: number, pattern: UnitNumberingPattern) => string[];
  validateStep: (step: number) => any;
  setErrors: (errors: Record<string, string>) => void;
}

export default function UnitConfigurationStep({
  state,
  updateFloor,
  addUnit,
  removeUnit,
  updateUnit,
  generateUnitNumbers,
}: UnitConfigurationStepProps) {
  const sortedIndices = getSortedFloorIndices(state.floors);
  const [expandedFloors, setExpandedFloors] = useState<number[]>(
    sortedIndices.length > 0 ? [sortedIndices[0]] : []
  );
  const [showPatternModal, setShowPatternModal] = useState<number | null>(null);
  const [pattern, setPattern] = useState<UnitNumberingPattern>({
    type: 'floor-unit',
    template: '{floor}{unit:2}',
  });

  const toggleFloorExpansion = (floorIndex: number) => {
    setExpandedFloors((prev) =>
      prev.includes(floorIndex)
        ? prev.filter((i) => i !== floorIndex)
        : [...prev, floorIndex]
    );
  };

  const handleAddUnit = (floorIndex: number) => {
    const floor = state.floors[floorIndex];
    const unitNumber = formatUnitNumber(floor.floor_number, floor.units.length + 1);

    const newUnit: WizardUnit = {
      unit_number: unitNumber,
      unit_type: 'apartment',
      unit_type_ar: 'شقة',
      area_sqm: 100,
      bedrooms: 2,
      bathrooms: 1,
      position_x: (floor.units.length % 4) * 120 + 50,
      position_y: Math.floor(floor.units.length / 4) * 100 + 50,
      width: 100,
      height: 80,
    };

    addUnit(floorIndex, newUnit);
  };

  const handleApplyPattern = (floorIndex: number) => {
    const floor = state.floors[floorIndex];
    const unitNumbers = generateUnitNumbers(floor.floor_number, floor.total_units, pattern);

    const units: WizardUnit[] = unitNumbers.map((unitNumber, index) => ({
      unit_number: unitNumber,
      unit_type: 'apartment',
      unit_type_ar: 'شقة',
      area_sqm: 100,
      bedrooms: 2,
      bathrooms: 1,
      position_x: (index % 4) * 120 + 50,
      position_y: Math.floor(index / 4) * 100 + 50,
      width: 100,
      height: 80,
    }));

    updateFloor(floorIndex, { units });
    setShowPatternModal(null);
  };

  const handleQuickAdd = (
    floorIndex: number,
    count: number,
    unitType: 'apartment' | 'shop' | 'office'
  ) => {
    const floor = state.floors[floorIndex];
    const unitTypeAr = UNIT_TYPES.find((t) => t.value === unitType)?.label_ar || 'شقة';

    for (let i = 0; i < count; i++) {
      const unitNumber = formatUnitNumber(floor.floor_number, floor.units.length + i + 1);

      const newUnit: WizardUnit = {
        unit_number: unitNumber,
        unit_type: unitType,
        unit_type_ar: unitTypeAr,
        area_sqm: unitType === 'apartment' ? 100 : unitType === 'shop' ? 50 : 80,
        bedrooms: unitType === 'apartment' ? 2 : 0,
        bathrooms: unitType === 'apartment' ? 1 : unitType === 'shop' ? 0 : 1,
        position_x: ((floor.units.length + i) % 4) * 120 + 50,
        position_y: Math.floor((floor.units.length + i) / 4) * 100 + 50,
        width: 100,
        height: 80,
      };

      addUnit(floorIndex, newUnit);
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
          <Home className="w-8 h-8 text-primary" />
        </div>
        <h3 className="text-2xl font-bold text-gray-900 mb-2">تكوين الوحدات</h3>
        <p className="text-gray-600">قم بتكوين الوحدات وأنماط الترقيم لكل طابق</p>
      </div>

      <div className="space-y-4">
        {sortedIndices.map((floorIndex) => {
          const floor = state.floors[floorIndex];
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

                    <div>
                      <h4 className="font-bold text-gray-900">
                        {getFloorLabel(floor.floor_number, floor.name_ar)}
                      </h4>
                      <p className="text-sm text-gray-500">
                        {floor.units.length} وحدة من أصل {floor.total_units} متوقعة
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-sm text-gray-500">
                      {floor.units.length} / {floor.total_units}
                    </div>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowPatternModal(floorIndex);
                      }}
                      className="flex items-center gap-2"
                    >
                      <Wand2 className="w-4 h-4" />
                      نمط الترقيم
                    </Button>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAddUnit(floorIndex);
                      }}
                      className="flex items-center gap-2"
                    >
                      <Plus className="w-4 h-4" />
                      إضافة وحدة
                    </Button>

                    {expandedFloors.includes(floorIndex) ? (
                      <ChevronUp className="w-5 h-5 text-gray-400" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-gray-400" />
                    )}
                  </div>
                </div>
              </div>

              {expandedFloors.includes(floorIndex) && (
                <div className="border-t p-4 bg-gray-50">
                  <div className="mb-4">
                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-sm font-medium text-gray-700">إضافة سريعة:</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleQuickAdd(floorIndex, 4, 'apartment')}
                        className="flex items-center gap-2"
                      >
                        <Plus className="w-3 h-3" />
                        4 شقق
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleQuickAdd(floorIndex, 2, 'shop')}
                        className="flex items-center gap-2"
                      >
                        <Plus className="w-3 h-3" />
                        2 محلات
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleQuickAdd(floorIndex, 1, 'office')}
                        className="flex items-center gap-2"
                      >
                        <Plus className="w-3 h-3" />
                        1 مكتب
                      </Button>
                    </div>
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
                                  const selectedType = UNIT_TYPES.find(
                                    (type) => type.value === e.target.value
                                  );
                                  updateUnit(floorIndex, unitIndex, {
                                    unit_type: e.target.value as WizardUnit['unit_type'],
                                    unit_type_ar: selectedType?.label_ar || 'شقة',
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
                                  onChange={(e) =>
                                    updateUnit(floorIndex, unitIndex, {
                                      area_sqm: parseInt(e.target.value) || undefined,
                                    })
                                  }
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
                                  onChange={(e) =>
                                    updateUnit(floorIndex, unitIndex, {
                                      bedrooms: parseInt(e.target.value) || undefined,
                                    })
                                  }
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
                                onChange={(e) =>
                                  updateUnit(floorIndex, unitIndex, {
                                    bathrooms: parseInt(e.target.value) || undefined,
                                  })
                                }
                                className="text-xs"
                                placeholder="1"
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
                        variant="outline"
                        size="sm"
                        onClick={() => handleAddUnit(floorIndex)}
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

      {showPatternModal !== null && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-md">
            <div className="p-6">
              <h4 className="text-lg font-bold mb-4">نمط ترقيم الوحدات</h4>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">نوع النمط</label>
                  <select
                    value={pattern.type}
                    onChange={(e) => {
                      const newType = e.target.value as UnitNumberingPattern['type'];
                      setPattern({
                        type: newType,
                        template:
                          newType === 'floor-unit'
                            ? '{floor}{unit:2}'
                            : newType === 'sequential'
                              ? '{unit}'
                              : '',
                        startNumber: newType === 'sequential' ? 1 : undefined,
                      });
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  >
                    <option value="floor-unit">ترقيم حسب الطابق (101, 102, 201, 202)</option>
                    <option value="sequential">ترقيم متسلسل (1, 2, 3, 4)</option>
                    <option value="custom">نمط مخصص</option>
                  </select>
                </div>

                {pattern.type === 'custom' && (
                  <div>
                    <label className="block text-sm font-medium mb-2">النمط المخصص</label>
                    <Input
                      value={pattern.template || ''}
                      onChange={(e) => setPattern({ ...pattern, template: e.target.value })}
                      placeholder="مثال: A{unit} أو Shop-{unit}"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      استخدم {'{floor}'} للرقم الطابق، {'{unit}'} لرقم الوحدة، {'{unit:2}'} لرقم مكون
                      من رقمين
                    </p>
                  </div>
                )}

                {pattern.type === 'sequential' && (
                  <div>
                    <label className="block text-sm font-medium mb-2">رقم البداية</label>
                    <Input
                      type="number"
                      value={pattern.startNumber || 1}
                      onChange={(e) =>
                        setPattern({ ...pattern, startNumber: parseInt(e.target.value) || 1 })
                      }
                    />
                  </div>
                )}

                <div className="bg-gray-50 p-3 rounded-lg">
                  <h5 className="text-sm font-medium mb-2">معاينة:</h5>
                  <div className="text-sm text-gray-600">
                    {generateUnitNumbers(
                      state.floors[showPatternModal].floor_number,
                      4,
                      pattern
                    ).join(', ')}
                  </div>
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <Button onClick={() => handleApplyPattern(showPatternModal)} className="flex-1">
                  تطبيق النمط
                </Button>
                <Button variant="outline" onClick={() => setShowPatternModal(null)}>
                  إلغاء
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}

      <Card className="p-4 bg-gradient-to-r from-primary/5 to-primary/10">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="font-bold text-gray-900">ملخص الوحدات</h4>
            <p className="text-sm text-gray-600">
              إجمالي الوحدات:{' '}
              {state.floors.reduce((sum, floor) => sum + floor.units.length, 0)}
            </p>
          </div>
          <div className="text-right">
            <div className="text-sm text-gray-500">
              {sortIndicesSummary(state.floors)}
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}

function sortIndicesSummary(floors: WizardState['floors']): string {
  return getSortedFloorIndices(floors)
    .map((i) => `${getFloorBadgeLabel(floors[i].floor_number)}: ${floors[i].units.length}`)
    .join(' • ');
}
