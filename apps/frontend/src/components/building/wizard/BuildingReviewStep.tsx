'use client';

import React, { useState } from 'react';
import { 
  CheckCircle, 
  Building2, 
  Layers, 
  Home, 
  Edit, 
  AlertCircle,
  Users,
  DollarSign,
  TrendingUp,
  Eye,
  EyeOff,
  UserCheck,
  Briefcase,
} from 'lucide-react';
import { Button } from '../../ui/button';
import { Card } from '../../ui/card';
import { WizardState } from '../../../types/wizard';

interface BuildingReviewStepProps {
  state: WizardState;
  validateStep: (step: number) => any;
  submitBuilding: () => void;
  isLoading: boolean;
  error: any;
}

export default function BuildingReviewStep({ 
  state, 
  validateStep, 
  submitBuilding, 
  isLoading, 
  error 
}: BuildingReviewStepProps) {
  const [expandedFloors, setExpandedFloors] = useState<number[]>([]);

  const toggleFloorExpansion = (floorIndex: number) => {
    setExpandedFloors(prev => 
      prev.includes(floorIndex)
        ? prev.filter(i => i !== floorIndex)
        : [...prev, floorIndex]
    );
  };

  const validation = validateStep(5);
  const totalUnits = state.floors.reduce((sum, floor) => sum + floor.units.length, 0);
  const unitTypes = state.floors.reduce((acc, floor) => {
    floor.units.forEach(unit => {
      acc[unit.unit_type] = (acc[unit.unit_type] || 0) + 1;
    });
    return acc;
  }, {} as Record<string, number>);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'IQD',
    }).format(amount);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle className="w-8 h-8 text-green-600" />
        </div>
        <h3 className="text-2xl font-bold text-gray-900 mb-2">مراجعة وإرسال المبنى</h3>
        <p className="text-gray-600">راجع البيانات النهائية قبل إنشاء المبنى</p>
      </div>

      {/* Validation Errors */}
      {!validation.isValid && (
        <Card className="border-red-200 bg-red-50">
          <div className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <AlertCircle className="w-5 h-5 text-red-600" />
              <h4 className="font-bold text-red-800">يوجد أخطاء يجب إصلاحها</h4>
            </div>
            <ul className="list-disc list-inside text-sm text-red-700 space-y-1">
              {Object.entries(validation.errors).map(([key, message]) => (
                <li key={key}>{String(message)}</li>
              ))}
            </ul>
          </div>
        </Card>
      )}

      {/* Building Summary */}
      <Card className="p-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
            <Building2 className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h4 className="text-xl font-bold text-gray-900">{state.building.name_ar}</h4>
            {state.building.address_ar && (
              <p className="text-sm text-gray-500 mt-1">{state.building.address_ar}</p>
            )}
          </div>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <Layers className="w-8 h-8 text-blue-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-gray-900">{state.floors.length}</div>
            <div className="text-sm text-gray-600">طابق</div>
          </div>
          
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <Home className="w-8 h-8 text-green-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-gray-900">{totalUnits}</div>
            <div className="text-sm text-gray-600">وحدة</div>
          </div>
          
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <Users className="w-8 h-8 text-purple-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-gray-900">0</div>
            <div className="text-sm text-gray-600">مستأجرة</div>
          </div>
          
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <TrendingUp className="w-8 h-8 text-orange-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-gray-900">100%</div>
            <div className="text-sm text-gray-600">متاحة</div>
          </div>
        </div>
      </Card>

      {/* Unit Types Breakdown */}
      <Card className="p-6">
        <h4 className="text-lg font-bold text-gray-900 mb-4">توزيع أنواع الوحدات</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {Object.entries(unitTypes).map(([type, count]) => {
            const typeInfo = {
              apartment: { label: 'شقق', color: 'blue', icon: Home },
              shop: { label: 'محلات', color: 'green', icon: Building2 },
              office: { label: 'مكاتب', color: 'purple', icon: Building2 },
            }[type] || { label: type, color: 'gray', icon: Home };
            
            const Icon = typeInfo.icon;
            const percentage = totalUnits > 0 ? (count / totalUnits) * 100 : 0;
            
            return (
              <div key={type} className="p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3 mb-2">
                  <Icon className={`w-6 h-6 text-${typeInfo.color}-600`} />
                  <div>
                    <div className="font-bold text-gray-900">{count}</div>
                    <div className="text-sm text-gray-600">{typeInfo.label}</div>
                  </div>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className={`bg-${typeInfo.color}-600 h-2 rounded-full transition-all duration-300`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
                <div className="text-xs text-gray-500 mt-1">{percentage.toFixed(1)}%</div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Owners Summary */}
      {state.owners.length > 0 && (
        <Card className="p-6">
          <h4 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Users className="w-5 h-5 text-primary" />
            الملاك ({state.owners.length})
          </h4>
          <div className="space-y-3">
            {state.owners.map((owner, index) => {
              const totalArea = state.building.total_area_sqm || 0;
              const sharePercent = totalArea > 0
                ? ((owner.area_sqm / totalArea) * 100).toFixed(1)
                : '0';

              return (
                <div
                  key={index}
                  className={`flex items-center justify-between p-3 rounded-lg border ${
                    owner.is_visible ? 'bg-gray-50 border-gray-200' : 'bg-gray-50 border-dashed border-gray-300 opacity-60'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      owner.is_visible ? 'bg-primary/10' : 'bg-gray-100'
                    }`}>
                      <Users className={`w-4 h-4 ${owner.is_visible ? 'text-primary' : 'text-gray-400'}`} />
                    </div>
                    <div>
                      <p className={`font-bold text-sm ${!owner.is_visible && 'line-through text-gray-400'}`}>
                        {owner.name}
                      </p>
                      <p className="text-xs text-gray-500">{owner.username}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <p className="text-sm font-bold text-gray-900">{owner.area_sqm} م²</p>
                      <p className="text-xs text-gray-500">{sharePercent}%</p>
                    </div>
                    {owner.is_visible ? (
                      <span className="flex items-center gap-1 text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">
                        <Eye className="w-3 h-3" /> ظاهر
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">
                        <EyeOff className="w-3 h-3" /> مخفي
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          {state.building.total_area_sqm && (
            <div className="mt-4 pt-4 border-t border-gray-200">
              <div className="flex items-center justify-between text-sm text-gray-600">
                <span>إجمالي المساحة المخصصة</span>
                <span className="font-bold">
                  {state.owners.reduce((s, o) => s + o.area_sqm, 0).toFixed(2)} / {state.building.total_area_sqm} م²
                </span>
              </div>
            </div>
          )}
        </Card>
      )}

      {/* Collectors Summary */}
      {state.collectors.length > 0 && (
        <Card className="p-6">
          <h4 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-primary" />
            المحصلون ({state.collectors.length})
          </h4>
          <div className="space-y-3">
            {state.collectors.map((collector, index) => {
              const isNew = collector.type === 'new';
              const name = isNew ? collector.name : (collector.name || 'محصل');
              const username = isNew ? collector.username : (collector.username || '—');

              return (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 rounded-lg border bg-gray-50 border-gray-200"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center bg-primary/10">
                      <UserCheck className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <p className="font-bold text-sm">{name}</p>
                      <p className="text-xs text-gray-500">{username}</p>
                    </div>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${isNew ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>
                    {isNew ? 'جديد' : 'موجود'}
                  </span>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* Employees Summary */}
      {state.employees.length > 0 && (
        <Card className="p-6">
          <h4 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-primary" />
            الموظفون ({state.employees.length})
          </h4>
          <div className="space-y-3">
            {state.employees.map((emp, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-3 rounded-lg border bg-gray-50 border-gray-200"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full flex items-center justify-center bg-blue-100">
                    <Briefcase className="w-4 h-4 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-bold text-sm">{emp.name}</p>
                    <p className="text-xs text-gray-500">{emp.role_ar || emp.role}</p>
                  </div>
                </div>
                <div className="text-left">
                  <p className="text-sm font-bold text-green-600">{emp.monthly_salary.toLocaleString()}</p>
                  <p className="text-xs text-gray-400">/ شهر</p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="flex items-center justify-between text-sm text-gray-600">
              <span>إجمالي الرواتب الشهرية</span>
              <span className="font-bold text-green-600">
                {state.employees.reduce((s, e) => s + e.monthly_salary, 0).toLocaleString()} / شهر
              </span>
            </div>
          </div>
        </Card>
      )}

      {/* Floors Details */}
      <Card className="p-6">
        <h4 className="text-lg font-bold text-gray-900 mb-4">تفاصيل الطوابق</h4>
        <div className="space-y-3">
          {state.floors.map((floor, floorIndex) => (
            <div key={floorIndex} className="border border-gray-200 rounded-lg">
              <div 
                className="p-4 cursor-pointer hover:bg-gray-50 transition-colors"
                onClick={() => toggleFloorExpansion(floorIndex)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                      <span className="text-lg font-bold text-primary">{floor.floor_number}</span>
                    </div>
                    <div>
                      <h5 className="font-bold text-gray-900">
                        {floor.name_ar || `${floor.floor_number}`}
                      </h5>
                      <p className="text-sm text-gray-500">
                        {floor.units.length} وحدة • {floor.total_units} متوقعة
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
                      className="flex items-center gap-2"
                    >
                      <Edit className="w-4 h-4" />
                      تعديل
                    </Button>
                  </div>
                </div>
              </div>

              {expandedFloors.includes(floorIndex) && (
                <div className="border-t p-4 bg-gray-50">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {floor.units.map((unit, unitIndex) => (
                      <div key={unitIndex} className="bg-white p-3 rounded border">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium text-gray-900">{unit.unit_number}</span>
                          <span className="text-xs bg-gray-100 px-2 py-1 rounded">
                            {unit.unit_type_ar}
                          </span>
                        </div>
                        <div className="text-xs text-gray-500 space-y-1">
                          {unit.area_sqm && <div>المساحة: {unit.area_sqm} م²</div>}
                          {unit.bedrooms && <div>الغرف: {unit.bedrooms}</div>}
                          {unit.bathrooms && <div>الحمامات: {unit.bathrooms}</div>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </Card>

      {/* Submit Section */}
      <Card className="p-6 bg-gradient-to-r from-green-50 to-green-100 border-green-200">
        <div className="text-center">
          <CheckCircle className="w-12 h-12 text-green-600 mx-auto mb-4" />
          <h4 className="text-lg font-bold text-gray-900 mb-2">جاهز للإنشاء</h4>
          <p className="text-gray-600 mb-6">
            سيتم إنشاء المبنى مع {state.floors.length} طابق و {totalUnits} وحدة
            {state.owners.length > 0 && ` و ${state.owners.length} مالك`}
            {state.collectors.length > 0 && ` و ${state.collectors.length} محصل`}
          </p>
          
          {error && (
            <div className="mb-4 p-3 bg-red-100 border border-red-300 rounded-lg">
              <p className="text-sm text-red-700">
                خطأ في إنشاء المبنى: {error.message || 'حدث خطأ غير متوقع'}
              </p>
            </div>
          )}
          
          <Button
            onClick={submitBuilding}
            disabled={!validation.isValid || isLoading}
            loading={isLoading}
            className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 text-lg"
          >
            {isLoading ? 'جاري الإنشاء...' : 'إنشاء المبنى'}
          </Button>
          
          {!validation.isValid && (
            <p className="text-sm text-red-600 mt-3">
              يرجى إصلاح الأخطاء قبل المتابعة
            </p>
          )}
        </div>
      </Card>
    </div>
  );
}
