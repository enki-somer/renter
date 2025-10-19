'use client';

import React, { useState, useEffect } from 'react';
import { X, Save, Building2, MapPin } from 'lucide-react';
import { Building } from '../../types';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';

interface BuildingSettingsModalProps {
  building: Building;
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (buildingData: Partial<Building>) => void;
  isLoading?: boolean;
}

export default function BuildingSettingsModal({
  building,
  isOpen,
  onClose,
  onSubmit,
  isLoading = false
}: BuildingSettingsModalProps) {
  const [formData, setFormData] = useState({
    name: '',
    name_ar: '',
    address: '',
    address_ar: '',
    total_floors: 1,
    description: '',
    description_ar: '',
  });

  useEffect(() => {
    if (building) {
      setFormData({
        name: building.name || '',
        name_ar: building.name_ar || '',
        address: building.address || '',
        address_ar: building.address_ar || '',
        total_floors: building.total_floors || 1,
        description: building.description || '',
        description_ar: building.description_ar || '',
      });
    }
  }, [building]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const submitData = {
      ...formData,
      total_floors: parseInt(formData.total_floors.toString()),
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
              <Building2 className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                إعدادات المبنى
              </h2>
              <p className="text-gray-600">
                تعديل معلومات المبنى الأساسية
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
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      اسم المبنى بالعربية *
                    </label>
                    <Input
                      type="text"
                      value={formData.name_ar}
                      onChange={(e) => handleInputChange('name_ar', e.target.value)}
                      placeholder="مثال: برج النخيل"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      اسم المبنى بالإنجليزية *
                    </label>
                    <Input
                      type="text"
                      value={formData.name}
                      onChange={(e) => handleInputChange('name', e.target.value)}
                      placeholder="Example: Palm Tower"
                      required
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      العنوان بالعربية
                    </label>
                    <Input
                      type="text"
                      value={formData.address_ar}
                      onChange={(e) => handleInputChange('address_ar', e.target.value)}
                      placeholder="مثال: شارع الملك فهد، الرياض"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      العنوان بالإنجليزية
                    </label>
                    <Input
                      type="text"
                      value={formData.address}
                      onChange={(e) => handleInputChange('address', e.target.value)}
                      placeholder="Example: King Fahd Street, Riyadh"
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    عدد الطوابق *
                  </label>
                  <Input
                    type="number"
                    value={formData.total_floors}
                    onChange={(e) => handleInputChange('total_floors', parseInt(e.target.value))}
                    placeholder="مثال: 10"
                    min="1"
                    max="100"
                    required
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
                    placeholder="أدخل وصف المبنى باللغة العربية..."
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
                    placeholder="Enter building description in English..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                    rows={3}
                  />
                </div>
              </div>
            </div>

            {/* Building Statistics */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">إحصائيات المبنى</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="p-4 bg-blue-50 rounded-lg text-center">
                  <div className="text-2xl font-bold text-blue-600">{building.total_floors}</div>
                  <div className="text-sm text-gray-600">طابق</div>
                </div>
                <div className="p-4 bg-green-50 rounded-lg text-center">
                  <div className="text-2xl font-bold text-green-600">-</div>
                  <div className="text-sm text-gray-600">وحدة</div>
                </div>
                <div className="p-4 bg-purple-50 rounded-lg text-center">
                  <div className="text-2xl font-bold text-purple-600">-</div>
                  <div className="text-sm text-gray-600">مؤجرة</div>
                </div>
                <div className="p-4 bg-orange-50 rounded-lg text-center">
                  <div className="text-2xl font-bold text-orange-600">-</div>
                  <div className="text-sm text-gray-600">فارغة</div>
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
              {isLoading ? 'جاري الحفظ...' : 'حفظ التغييرات'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}





