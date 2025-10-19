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
  ChevronUp
} from 'lucide-react';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { Card } from '../../ui/card';
import { WizardState, WizardFloor, FloorTemplate, BulkAction } from '../../../types/wizard';

interface FloorConfigurationStepProps {
  state: WizardState;
  updateFloors: (floors: WizardFloor[]) => void;
  updateFloor: (index: number, data: Partial<WizardFloor>) => void;
  addFloor: () => void;
  removeFloor: (index: number) => void;
  applyBulkAction: (action: BulkAction) => void;
  validateStep: (step: number) => any;
  setErrors: (errors: Record<string, string>) => void;
}

export default function FloorConfigurationStep({
  state,
  updateFloors,
  updateFloor,
  addFloor,
  removeFloor,
  applyBulkAction,
  validateStep,
  setErrors,
}: FloorConfigurationStepProps) {
  const [selectedFloors, setSelectedFloors] = useState<number[]>([]);
  const [showBulkActions, setShowBulkActions] = useState(false);
  const [showTemplate, setShowTemplate] = useState(false);
  const [template, setTemplate] = useState<FloorTemplate>({
    name: '',
    name_ar: '',
    unitCount: 4,
    unitType: 'apartment',
    unitTypeAr: 'شقة',
    defaultArea: 100,
    defaultBedrooms: 2,
    defaultBathrooms: 1,
  });

  const handleFloorChange = (index: number, field: keyof WizardFloor, value: string | number) => {
    updateFloor(index, { [field]: value });
  };

  const handleSelectFloor = (index: number) => {
    setSelectedFloors(prev => 
      prev.includes(index) 
        ? prev.filter(i => i !== index)
        : [...prev, index]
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
      targetFloorIndices: selectedFloors.filter(i => i !== sourceIndex),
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
          <Layers className="w-8 h-8 text-primary" />
        </div>
        <h3 className="text-2xl font-bold text-gray-900 mb-2">تكوين الطوابق</h3>
        <p className="text-gray-600">قم بتكوين الطوابق وعدد الوحدات لكل طابق</p>
      </div>

      {/* Bulk Actions Toolbar */}
      <Card className="p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={handleSelectAll}
              className="flex items-center gap-2"
            >
              {selectedFloors.length === state.floors.length ? (
                <CheckSquare className="w-4 h-4" />
              ) : (
                <Square className="w-4 h-4" />
              )}
              {selectedFloors.length === state.floors.length ? 'إلغاء الكل' : 'اختيار الكل'}
            </Button>
            
            <span className="text-sm text-gray-500">
              {selectedFloors.length} طابق محدد
            </span>
          </div>
          
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowBulkActions(!showBulkActions)}
              className="flex items-center gap-2"
            >
              <Settings className="w-4 h-4" />
              إجراءات جماعية
              {showBulkActions ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </Button>
            
            <Button
              onClick={addFloor}
              className="flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              إضافة طابق
            </Button>
          </div>
        </div>

        {/* Bulk Actions Panel */}
        {showBulkActions && (
          <div className="border-t pt-4 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Button
                  variant="outline"
                  onClick={() => setShowTemplate(true)}
                  className="w-full flex items-center gap-2"
                  disabled={selectedFloors.length === 0}
                >
                  <Settings className="w-4 h-4" />
                  تطبيق قالب
                </Button>
              </div>
              
              <div>
                <Button
                  variant="outline"
                  onClick={handleClearFloor}
                  className="w-full flex items-center gap-2 text-red-600 hover:text-red-700"
                  disabled={selectedFloors.length === 0}
                >
                  <Trash2 className="w-4 h-4" />
                  مسح الوحدات
                </Button>
              </div>
            </div>
            
            {state.errors.template && (
              <p className="text-sm text-red-600">{state.errors.template}</p>
            )}
          </div>
        )}
      </Card>

      {/* Template Modal */}
      {showTemplate && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-md">
            <div className="p-6">
              <h4 className="text-lg font-bold mb-4">قالب الطابق</h4>
              
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <Input
                    label="اسم الطابق"
                    value={template.name}
                    onChange={(e) => setTemplate({ ...template, name: e.target.value })}
                    placeholder="Ground Floor"
                  />
                  <Input
                    label="اسم الطابق (عربي)"
                    value={template.name_ar}
                    onChange={(e) => setTemplate({ ...template, name_ar: e.target.value })}
                    placeholder="الطابق الأرضي"
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-3">
                  <Input
                    label="عدد الوحدات"
                    type="number"
                    min="1"
                    value={template.unitCount}
                    onChange={(e) => setTemplate({ ...template, unitCount: parseInt(e.target.value) || 1 })}
                  />
                  <div>
                    <label className="block text-sm font-medium mb-2">نوع الوحدة</label>
                    <select
                      value={template.unitType}
                      onChange={(e) => {
                        const selectedType = ['apartment', 'shop', 'office'].find(type => type === e.target.value);
                        setTemplate({ 
                          ...template, 
                          unitType: e.target.value as any,
                          unitTypeAr: selectedType === 'apartment' ? 'شقة' : 
                                     selectedType === 'shop' ? 'محل' : 'مكتب'
                        });
                      }}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    >
                      <option value="apartment">شقة - Apartment</option>
                      <option value="shop">محل - Shop</option>
                      <option value="office">مكتب - Office</option>
                    </select>
                  </div>
                </div>
                
                <div className="grid grid-cols-3 gap-3">
                  <Input
                    label="المساحة (م²)"
                    type="number"
                    value={template.defaultArea}
                    onChange={(e) => setTemplate({ ...template, defaultArea: parseInt(e.target.value) || 0 })}
                  />
                  <Input
                    label="الغرف"
                    type="number"
                    value={template.defaultBedrooms}
                    onChange={(e) => setTemplate({ ...template, defaultBedrooms: parseInt(e.target.value) || 0 })}
                  />
                  <Input
                    label="الحمامات"
                    type="number"
                    value={template.defaultBathrooms}
                    onChange={(e) => setTemplate({ ...template, defaultBathrooms: parseInt(e.target.value) || 0 })}
                  />
                </div>
              </div>
              
              <div className="flex gap-3 mt-6">
                <Button
                  onClick={handleApplyTemplate}
                  className="flex-1"
                >
                  تطبيق على {selectedFloors.length} طابق
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setShowTemplate(false)}
                >
                  إلغاء
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Floors List */}
      <div className="space-y-4">
        {state.floors.map((floor, index) => (
          <Card key={index} className={`p-4 ${selectedFloors.includes(index) ? 'ring-2 ring-primary bg-primary/5' : ''}`}>
            <div className="flex items-center gap-4">
              {/* Selection Checkbox */}
              <button
                onClick={() => handleSelectFloor(index)}
                className="flex-shrink-0"
              >
                {selectedFloors.includes(index) ? (
                  <CheckSquare className="w-5 h-5 text-primary" />
                ) : (
                  <Square className="w-5 h-5 text-gray-400" />
                )}
              </button>
              
              {/* Floor Number */}
              <div className="flex-shrink-0">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                  <span className="text-lg font-bold text-primary">{floor.floor_number}</span>
                </div>
              </div>
              
              {/* Floor Details */}
              <div className="flex-1 grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <Input
                    label="اسم الطابق"
                    value={floor.name}
                    onChange={(e) => handleFloorChange(index, 'name', e.target.value)}
                    placeholder="Ground Floor"
                  />
                </div>
                <div>
                  <Input
                    label="اسم الطابق (عربي)"
                    value={floor.name_ar}
                    onChange={(e) => handleFloorChange(index, 'name_ar', e.target.value)}
                    placeholder="الطابق الأرضي"
                  />
                </div>
                <div>
                  <Input
                    label="عدد الوحدات"
                    type="number"
                    min="0"
                    value={floor.total_units}
                    onChange={(e) => handleFloorChange(index, 'total_units', parseInt(e.target.value) || 0)}
                  />
                </div>
                <div className="flex items-end">
                  <div className="text-sm text-gray-500">
                    {floor.units.length} وحدة محددة
                  </div>
                </div>
              </div>
              
              {/* Actions */}
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleCopyFloor(index)}
                  disabled={selectedFloors.length === 0}
                  className="flex items-center gap-1"
                >
                  <Copy className="w-3 h-3" />
                  نسخ
                </Button>
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDuplicateFloor(index)}
                  className="flex items-center gap-1"
                >
                  <Plus className="w-3 h-3" />
                  تكرار
                </Button>
                
                {state.floors.length > 1 && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => removeFloor(index)}
                    className="flex items-center gap-1 text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="w-3 h-3" />
                  </Button>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Summary */}
      <Card className="p-4 bg-gradient-to-r from-primary/5 to-primary/10">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="font-bold text-gray-900">ملخص الطوابق</h4>
            <p className="text-sm text-gray-600">
              {state.floors.length} طابق • إجمالي الوحدات: {state.floors.reduce((sum, floor) => sum + floor.total_units, 0)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-500">الطوابق المحددة: {selectedFloors.length}</p>
          </div>
        </div>
      </Card>
    </div>
  );
}
