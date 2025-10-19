'use client';

import React from 'react';
import { Building2, MapPin, FileText } from 'lucide-react';
import { Input } from '../../ui/input';
import { WizardState, WizardBuilding } from '../../../types/wizard';

interface BuildingInfoStepProps {
  state: WizardState;
  updateBuilding: (data: Partial<WizardBuilding>) => void;
  setErrors: (errors: Record<string, string>) => void;
}

export default function BuildingInfoStep({ state, updateBuilding, setErrors }: BuildingInfoStepProps) {
  const handleInputChange = (field: keyof WizardBuilding, value: string | number) => {
    updateBuilding({ [field]: value });
    
    // Clear error when user starts typing
    if (state.errors[field]) {
      setErrors({});
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
          <Building2 className="w-8 h-8 text-primary" />
        </div>
        <h3 className="text-2xl font-bold text-gray-900 mb-2">معلومات المبنى الأساسية</h3>
        <p className="text-gray-600">أدخل المعلومات الأساسية للمبنى الجديد</p>
      </div>

      {/* Building Information */}
      <div className="bg-gray-50 rounded-xl p-6">
        <h4 className="text-lg font-bold text-gray-900 mb-6 flex items-center">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center ml-3">
            <Building2 className="w-4 h-4 text-white" />
          </div>
          معلومات المبنى
        </h4>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <Input
              label="اسم المبنى (عربي) *"
              value={state.building.name_ar}
              onChange={(e) => handleInputChange('name_ar', e.target.value)}
              placeholder="أدخل اسم المبنى بالعربية"
              error={state.errors.building_name_ar}
              required
            />
          </div>
          
          <div>
            <Input
              label="Building Name (English) *"
              value={state.building.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
              placeholder="Enter building name in English"
              error={state.errors.building_name}
              required
            />
          </div>
          
          <div>
            <Input
              label="العنوان (عربي)"
              value={state.building.address_ar}
              onChange={(e) => handleInputChange('address_ar', e.target.value)}
              placeholder="أدخل عنوان المبنى بالعربية"
            />
          </div>
          
          <div>
            <Input
              label="Address (English)"
              value={state.building.address}
              onChange={(e) => handleInputChange('address', e.target.value)}
              placeholder="Enter building address in English"
            />
          </div>
          
          <div>
            <Input
              label="عدد الطوابق *"
              type="number"
              min="1"
              max="50"
              value={state.building.total_floors}
              onChange={(e) => handleInputChange('total_floors', parseInt(e.target.value) || 1)}
              error={state.errors.total_floors}
              required
            />
          </div>
        </div>
      </div>

      {/* Description */}
      <div className="bg-gray-50 rounded-xl p-6">
        <h4 className="text-lg font-bold text-gray-900 mb-6 flex items-center">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center ml-3">
            <FileText className="w-4 h-4 text-white" />
          </div>
          الوصف والملاحظات
        </h4>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-bold text-gray-900 mb-3">
              الوصف (عربي)
            </label>
            <textarea
              value={state.building.description_ar}
              onChange={(e) => handleInputChange('description_ar', e.target.value)}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg text-right resize-none font-medium text-gray-900 placeholder:text-gray-500 focus:border-primary focus:ring-3 focus:ring-primary/20 transition-all duration-200"
              rows={4}
              placeholder="وصف المبنى بالعربية (اختياري)"
            />
          </div>
          
          <div>
            <label className="block text-sm font-bold text-gray-900 mb-3">
              Description (English)
            </label>
            <textarea
              value={state.building.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg text-right resize-none font-medium text-gray-900 placeholder:text-gray-500 focus:border-primary focus:ring-3 focus:ring-primary/20 transition-all duration-200"
              rows={4}
              placeholder="Building description in English (optional)"
            />
          </div>
        </div>
      </div>

      {/* Preview */}
      <div className="bg-gradient-to-r from-primary/5 to-primary/10 rounded-xl p-6">
        <h4 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
          <MapPin className="w-5 h-5 ml-2 text-primary" />
          معاينة المبنى
        </h4>
        
        <div className="bg-white rounded-lg p-4 border border-primary/20">
          <div className="flex items-center justify-between mb-3">
            <h5 className="text-lg font-bold text-gray-900">
              {state.building.name_ar || 'اسم المبنى'}
            </h5>
            <span className="text-sm text-gray-500">
              {state.building.total_floors} طابق
            </span>
          </div>
          
          {state.building.name && (
            <p className="text-sm text-gray-600 mb-2">{state.building.name}</p>
          )}
          
          {state.building.address_ar && (
            <div className="flex items-center text-sm text-gray-500">
              <MapPin className="w-4 h-4 ml-1" />
              <span>{state.building.address_ar}</span>
            </div>
          )}
          
          {state.building.description_ar && (
            <p className="text-sm text-gray-600 mt-3 line-clamp-2">
              {state.building.description_ar}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
