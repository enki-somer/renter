'use client';

import React, { useState } from 'react';
import {
  Layers,
  Plus,
  Trash2,
  Copy,
  Settings,
  CheckSquare,
  Square,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { Card } from '../../ui/card';
import { WizardState, WizardFloor, FloorTemplate, BulkAction } from '../../../types/wizard';
import {
  getFloorBadgeLabel,
  getSortedFloorIndices,
  hasBasement,
  hasGround,
} from '../../../utils/floorSequenceUtils';

interface FloorConfigurationStepProps {
  state: WizardState;
  updateFloors: (floors: WizardFloor[]) => void;
  updateFloor: (index: number, data: Partial<WizardFloor>) => void;
  addFloor: () => void;
  toggleSpecialFloor: (type: 'basement' | 'ground', enabled: boolean) => void;
  removeFloor: (index: number) => void;
  applyBulkAction: (action: BulkAction) => void;
  validateStep: (step: number) => any;
  setErrors: (errors: Record<string, string>) => void;
}

export default function FloorConfigurationStep({
  state,
  updateFloor,
  addFloor,
  toggleSpecialFloor,
  removeFloor,
  applyBulkAction,
  setErrors,
}: FloorConfigurationStepProps) {
  const [selectedFloors, setSelectedFloors] = useState<number[]>([]);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [showTemplate, setShowTemplate] = useState(false);
  const [template, setTemplate] = useState<FloorTemplate>({
    name_ar: '',
    unitCount: 4,
    unitType: 'apartment',
    unitTypeAr: 'شقة',
    defaultArea: 100,
    defaultBedrooms: 2,
    defaultBathrooms: 1,
  });

  const sortedIndices = getSortedFloorIndices(state.floors);
  const basementEnabled = hasBasement(state.floors);
  const groundEnabled = hasGround(state.floors);

  const handleFloorChange = (index: number, field: keyof WizardFloor, value: string | number) => {
    updateFloor(index, { [field]: value });
  };

  const handleSelectFloor = (index: number) => {
    setSelectedFloors((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
    );
  };

  const handleSelectAll = () => {
    if (selectedFloors.length === state.floors.length) {
      setSelectedFloors([]);
    } else {
      setSelectedFloors(state.floors.map((_, index) => index));
    }
  };

  const handleApplyTemplate = () => {
    if (selectedFloors.length === 0) {
      setErrors({ template: 'يرجى اختيار طابق واحد على الأقل' });
      return;
    }

    applyBulkAction({
      type: 'apply-template',
      template,
      targetFloorIndices: selectedFloors,
    });

    setSelectedFloors([]);
    setShowTemplate(false);
    setErrors({});
  };

  const handleCopyFloor = (sourceIndex: number) => {
    applyBulkAction({
      type: 'copy-floor',
      sourceFloorIndex: sourceIndex,
      targetFloorIndices: selectedFloors.filter((i) => i !== sourceIndex),
    });
    setSelectedFloors([]);
  };

  const handleClearFloor = () => {
    if (selectedFloors.length === 0) return;
    applyBulkAction({
      type: 'clear-floor',
      targetFloorIndices: selectedFloors,
    });
    setSelectedFloors([]);
  };

  const handleDuplicateFloor = (sourceIndex: number) => {
    applyBulkAction({
      type: 'duplicate-floor',
      sourceFloorIndex: sourceIndex,
    });
  };

  const handleRemoveFloor = (index: number) => {
    const floor = state.floors[index];
    if (floor.units.length > 0 || floor.id) {
      if (!confirm(`هل أنت متأكد من حذف "${floor.name_ar || getFloorBadgeLabel(floor.floor_number)}"؟`)) {
        return;
      }
    }
    removeFloor(index);
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
          <Layers className="w-8 h-8 text-primary" />
        </div>
        <h3 className="text-2xl font-bold text-gray-900 mb-2">تكوين الطوابق</h3>
        <p className="text-gray-600 text-sm max-w-lg mx-auto">
          القبو (-1) والطابق الأرضي (0) اختياريان. الطوابق العلوية تبدأ من 1.
        </p>
      </div>

      <Card className="p-4">
        <p className="text-sm font-medium text-gray-700 mb-3">طوابق خاصة (اختياري)</p>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => toggleSpecialFloor('basement', !basementEnabled)}
            className={`px-4 py-2 rounded-lg border text-sm font-medium transition-colors ${
              basementEnabled
                ? 'bg-primary text-white border-primary'
                : 'bg-white text-gray-700 border-gray-300 hover:border-primary/50'
            }`}
          >
            قبو (-1)
          </button>
          <button
            type="button"
            onClick={() => toggleSpecialFloor('ground', !groundEnabled)}
            className={`px-4 py-2 rounded-lg border text-sm font-medium transition-colors ${
              groundEnabled
                ? 'bg-primary text-white border-primary'
                : 'bg-white text-gray-700 border-gray-300 hover:border-primary/50'
            }`}
          >
            طابق أرضي (0)
          </button>
        </div>
      </Card>

      <div className="space-y-3">
        {sortedIndices.map((index) => {
          const floor = state.floors[index];
          return (
            <Card key={index} className="p-4">
              <div className="flex items-center gap-3">
                <div className="flex-shrink-0 w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                  <span className="text-sm font-bold text-primary">
                    {getFloorBadgeLabel(floor.floor_number)}
                  </span>
                </div>

                <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-3">
                  <Input
                    label="اسم الطابق (عربي)"
                    value={floor.name_ar}
                    onChange={(e) => handleFloorChange(index, 'name_ar', e.target.value)}
                    placeholder="الطابق الأرضي"
                  />
                  <Input
                    label="عدد الوحدات"
                    type="number"
                    min="0"
                    value={floor.total_units}
                    onChange={(e) =>
                      handleFloorChange(index, 'total_units', parseInt(e.target.value) || 0)
                    }
                  />
                </div>

                {state.floors.length > 1 && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleRemoveFloor(index)}
                    className="flex-shrink-0 text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                )}
              </div>
            </Card>
          );
        })}
      </div>

      <div className="flex items-center justify-between">
        <Button onClick={addFloor} className="flex items-center gap-2">
          <Plus className="w-4 h-4" />
          إضافة طابق علوي
        </Button>

        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="flex items-center gap-2"
        >
          <Settings className="w-4 h-4" />
          خيارات متقدمة
          {showAdvanced ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </Button>
      </div>

      {showAdvanced && (
        <Card className="p-4 border-dashed">
          <div className="flex items-center justify-between mb-4">
            <Button variant="outline" size="sm" onClick={handleSelectAll} className="flex items-center gap-2">
              {selectedFloors.length === state.floors.length ? (
                <CheckSquare className="w-4 h-4" />
              ) : (
                <Square className="w-4 h-4" />
              )}
              {selectedFloors.length === state.floors.length ? 'إلغاء الكل' : 'اختيار الكل'}
            </Button>
            <span className="text-sm text-gray-500">{selectedFloors.length} طابق محدد</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <Button
              variant="outline"
              onClick={() => setShowTemplate(true)}
              disabled={selectedFloors.length === 0}
              className="flex items-center gap-2"
            >
              <Settings className="w-4 h-4" />
              تطبيق قالب
            </Button>
            <Button
              variant="outline"
              onClick={handleClearFloor}
              disabled={selectedFloors.length === 0}
              className="flex items-center gap-2 text-red-600 hover:text-red-700"
            >
              <Trash2 className="w-4 h-4" />
              مسح الوحدات
            </Button>
          </div>

          {sortedIndices.map((index) => (
            <div key={`adv-${index}`} className="flex items-center gap-2 mt-3 pt-3 border-t first:mt-0 first:pt-0 first:border-t-0">
              <button type="button" onClick={() => handleSelectFloor(index)} className="flex-shrink-0">
                {selectedFloors.includes(index) ? (
                  <CheckSquare className="w-4 h-4 text-primary" />
                ) : (
                  <Square className="w-4 h-4 text-gray-400" />
                )}
              </button>
              <span className="text-sm text-gray-600 flex-1">
                {state.floors[index].name_ar || getFloorBadgeLabel(state.floors[index].floor_number)}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleCopyFloor(index)}
                disabled={selectedFloors.length === 0}
              >
                <Copy className="w-3 h-3" />
              </Button>
              <Button variant="outline" size="sm" onClick={() => handleDuplicateFloor(index)}>
                <Plus className="w-3 h-3" />
              </Button>
            </div>
          ))}

          {state.errors.template && (
            <p className="text-sm text-red-600 mt-3">{state.errors.template}</p>
          )}
        </Card>
      )}

      {showTemplate && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-md">
            <div className="p-6">
              <h4 className="text-lg font-bold mb-4">قالب الطابق</h4>
              <div className="space-y-4">
                <Input
                  label="اسم الطابق (عربي)"
                  value={template.name_ar}
                  onChange={(e) => setTemplate({ ...template, name_ar: e.target.value })}
                  placeholder="الطابق الأرضي"
                />
                <div className="grid grid-cols-2 gap-3">
                  <Input
                    label="عدد الوحدات"
                    type="number"
                    min="1"
                    value={template.unitCount}
                    onChange={(e) =>
                      setTemplate({ ...template, unitCount: parseInt(e.target.value) || 1 })
                    }
                  />
                  <div>
                    <label className="block text-sm font-medium mb-2">نوع الوحدة</label>
                    <select
                      value={template.unitType}
                      onChange={(e) => {
                        const selectedType = ['apartment', 'shop', 'office'].find(
                          (type) => type === e.target.value
                        );
                        setTemplate({
                          ...template,
                          unitType: e.target.value as FloorTemplate['unitType'],
                          unitTypeAr:
                            selectedType === 'apartment'
                              ? 'شقة'
                              : selectedType === 'shop'
                                ? 'محل'
                                : 'مكتب',
                        });
                      }}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    >
                      <option value="apartment">شقة</option>
                      <option value="shop">محل</option>
                      <option value="office">مكتب</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <Input
                    label="المساحة (م²)"
                    type="number"
                    value={template.defaultArea}
                    onChange={(e) =>
                      setTemplate({ ...template, defaultArea: parseInt(e.target.value) || 0 })
                    }
                  />
                  <Input
                    label="الغرف"
                    type="number"
                    value={template.defaultBedrooms}
                    onChange={(e) =>
                      setTemplate({ ...template, defaultBedrooms: parseInt(e.target.value) || 0 })
                    }
                  />
                  <Input
                    label="الحمامات"
                    type="number"
                    value={template.defaultBathrooms}
                    onChange={(e) =>
                      setTemplate({ ...template, defaultBathrooms: parseInt(e.target.value) || 0 })
                    }
                  />
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <Button onClick={handleApplyTemplate} className="flex-1">
                  تطبيق على {selectedFloors.length} طابق
                </Button>
                <Button variant="outline" onClick={() => setShowTemplate(false)}>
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
            <h4 className="font-bold text-gray-900">ملخص الطوابق</h4>
            <p className="text-sm text-gray-600">
              {state.floors.length} طابق • إجمالي الوحدات المتوقعة:{' '}
              {state.floors.reduce((sum, floor) => sum + floor.total_units, 0)}
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
