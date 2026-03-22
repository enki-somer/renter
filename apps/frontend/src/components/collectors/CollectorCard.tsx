'use client';

import { useState } from 'react';
import { User, Phone, Building2, DollarSign, Edit, ChevronDown, ChevronUp, Home, Users, Briefcase } from 'lucide-react';
import { Collector, UnitWithRenter } from '../../types';
import { Card } from '../ui/card';
import { Button } from '../ui/button';

interface CollectorCardProps {
  collector: Collector;
  onEdit: (collector: Collector) => void;
  onManageBuildings: (collector: Collector) => void;
}

export default function CollectorCard({ collector, onEdit, onManageBuildings }: CollectorCardProps) {
  const [isBuildingsExpanded, setIsBuildingsExpanded] = useState(false);
  const [isUnitsExpanded, setIsUnitsExpanded] = useState(false);

  const formatCurrency = (amount: number | undefined): string => {
    if (amount === undefined || amount === null) return '0';
    return amount.toLocaleString('en-US', { 
      minimumFractionDigits: 0,
      maximumFractionDigits: 0 
    });
  };

  // Group units by building
  const unitsByBuilding = collector.units?.reduce((acc, unit) => {
    const buildingName = unit.building_name_ar || 'غير محدد';
    if (!acc[buildingName]) {
      acc[buildingName] = [];
    }
    acc[buildingName].push(unit);
    return acc;
  }, {} as Record<string, UnitWithRenter[]>) || {};

  // Get unique owner names
  const ownerNames = collector.owners?.map(o => o.name).filter(Boolean).join('، ') || 'لا يوجد';

  return (
    <Card className="bg-white shadow-lg border-2 border-gray-200 hover:shadow-xl transition-shadow">
      <div className="p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-4 flex-1">
            <div className="w-16 h-16 bg-gradient-to-br from-primary to-primary/80 rounded-xl flex items-center justify-center shadow-lg">
              <User className="w-8 h-8 text-white" />
            </div>
            <div className="flex-1">
              <h3 className="text-xl font-bold text-gray-900 mb-1">{collector.name}</h3>
              <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                {collector.phone && (
                  <div className="flex items-center gap-1">
                    <Phone className="w-4 h-4" />
                    <span dir="ltr">{collector.phone}</span>
                  </div>
                )}
                <div className="flex items-center gap-1">
                  <User className="w-4 h-4" />
                  <span dir="ltr">{collector.username}</span>
                </div>
                <span className={`px-2 py-1 rounded text-xs font-semibold ${
                  collector.status === 'active' 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-gray-100 text-gray-800'
                }`}>
                  {collector.status === 'active' ? 'نشط' : 'غير نشط'}
                </span>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onEdit(collector)}
              className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
            >
              <Edit className="w-4 h-4 ml-1" />
              تعديل
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onManageBuildings(collector)}
              className="text-green-600 hover:text-green-700 hover:bg-green-50"
            >
              <Building2 className="w-4 h-4 ml-1" />
              المباني
            </Button>
          </div>
        </div>

        {/* Owner and Expected Collection */}
        <div className="grid grid-cols-2 gap-4 mb-4 p-4 bg-gradient-to-br from-purple-50 to-indigo-50 rounded-lg border border-purple-200">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Briefcase className="w-4 h-4 text-purple-600" />
              <span className="text-sm text-gray-600">المالك</span>
            </div>
            <p className="text-lg font-bold text-purple-700 truncate">
              {ownerNames}
            </p>
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <DollarSign className="w-4 h-4 text-indigo-600" />
              <span className="text-sm text-gray-600">المتوقع تحصيله</span>
            </div>
            <p className="text-lg font-bold text-indigo-700">
              {formatCurrency(collector.total_expected_collection)} دينار
            </p>
          </div>
        </div>

        {/* Collection Stats */}
        <div className="grid grid-cols-2 gap-4 mb-4 p-4 bg-gradient-to-br from-green-50 to-blue-50 rounded-lg border border-green-200">
          <div className="text-center">
            <div className="flex items-center justify-center gap-2 mb-1">
              <DollarSign className="w-5 h-5 text-green-600" />
              <span className="text-sm text-gray-600">إجمالي التحصيل</span>
            </div>
            <p className="text-2xl font-bold text-green-700">
              {formatCurrency(collector.total_collections_amount)} دينار
            </p>
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center gap-2 mb-1">
              <Building2 className="w-5 h-5 text-blue-600" />
              <span className="text-sm text-gray-600">عدد التحصيلات</span>
            </div>
            <p className="text-2xl font-bold text-blue-700">
              {collector.total_collections_count || 0}
            </p>
          </div>
        </div>

        {/* Buildings List */}
        {collector.buildings && collector.buildings.length > 0 && (
          <div className="border-t border-gray-200 pt-4 mb-4">
            <button
              onClick={() => setIsBuildingsExpanded(!isBuildingsExpanded)}
              className="w-full flex items-center justify-between text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors"
            >
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4" />
                <span>المباني المخصصة ({collector.buildings.length})</span>
              </div>
              {isBuildingsExpanded ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>

            {isBuildingsExpanded && (
              <div className="mt-3 flex flex-wrap gap-2">
                {collector.buildings.map((building) => (
                  <span
                    key={building.id}
                    className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium"
                  >
                    {building.name_ar}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Units and Renters */}
        {collector.units && collector.units.length > 0 && (
          <div className="border-t border-gray-200 pt-4">
            <button
              onClick={() => setIsUnitsExpanded(!isUnitsExpanded)}
              className="w-full flex items-center justify-between text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors mb-3"
            >
              <div className="flex items-center gap-2">
                <Home className="w-4 h-4" />
                <span>الوحدات والمستأجرين ({collector.units.length})</span>
              </div>
              {isUnitsExpanded ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>

            {isUnitsExpanded && (
              <div className="space-y-4 max-h-96 overflow-y-auto">
                {Object.entries(unitsByBuilding).map(([buildingName, units]) => (
                  <div key={buildingName} className="bg-gray-50 rounded-lg p-3">
                    <h4 className="font-semibold text-gray-800 mb-2 text-sm flex items-center gap-2">
                      <Building2 className="w-4 h-4" />
                      {buildingName}
                    </h4>
                    <div className="space-y-2">
                      {units.map((unit) => (
                        <div
                          key={unit.id}
                          className={`bg-white rounded p-3 border transition-colors ${
                            unit.payment_status === 'unpaid' 
                              ? 'border-red-300 bg-red-50 hover:border-red-400' 
                              : unit.payment_status === 'partial'
                              ? 'border-yellow-300 bg-yellow-50 hover:border-yellow-400'
                              : unit.payment_status === 'paid'
                              ? 'border-green-300 bg-green-50 hover:border-green-400'
                              : 'border-gray-200 hover:border-primary'
                          }`}
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <Home className="w-4 h-4 text-primary" />
                                <span className="font-semibold text-gray-900">
                                  {unit.unit_number} - {unit.unit_type_ar}
                                </span>
                                {unit.floor_number && (
                                  <span className="text-xs text-gray-500">
                                    (الطابق {unit.floor_number})
                                  </span>
                                )}
                                {unit.payment_status === 'unpaid' && (
                                  <span className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded font-semibold">
                                    غير محصّل
                                  </span>
                                )}
                                {unit.payment_status === 'partial' && (
                                  <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded font-semibold">
                                    جزئي
                                  </span>
                                )}
                                {unit.payment_status === 'paid' && (
                                  <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded font-semibold">
                                    محصّل
                                  </span>
                                )}
                              </div>
                              {unit.renter ? (
                                <div className="mt-2 flex items-center gap-2 text-sm text-gray-700">
                                  <Users className="w-4 h-4 text-green-600" />
                                  <span className="font-medium">{unit.renter.name}</span>
                                  {unit.renter.phone && (
                                    <span className="text-gray-500" dir="ltr">
                                      {unit.renter.phone}
                                    </span>
                                  )}
                                  {unit.lease && (
                                    <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">
                                      {formatCurrency(unit.lease.rent_amount)} دينار
                                    </span>
                                  )}
                                </div>
                              ) : (
                                <div className="mt-2 text-sm text-gray-500">
                                  <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                                    غير مستأجرة
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {(!collector.buildings || collector.buildings.length === 0) && 
         (!collector.units || collector.units.length === 0) && (
          <div className="border-t border-gray-200 pt-4">
            <p className="text-sm text-gray-500 text-center">
              لا توجد مباني أو وحدات مخصصة لهذا المحصل
            </p>
          </div>
        )}
      </div>
    </Card>
  );
}
