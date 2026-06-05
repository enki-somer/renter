'use client';

import React, { useState } from 'react';
import { Users, Plus, Trash2, Eye, EyeOff, Paperclip, Building2, MapPin, FileText, Pencil } from 'lucide-react';
import { Input } from '../../ui/input';
import { WizardState, WizardBuilding, WizardOwnerWithArea, WizardCollector } from '../../../types/wizard';
import WizardOwnerModal from './WizardOwnerModal';
import WizardCollectorModal from './WizardCollectorModal';

interface BuildingInfoStepProps {
  state: WizardState;
  updateBuilding: (data: Partial<WizardBuilding>) => void;
  setErrors: (errors: Record<string, string>) => void;
  addWizardOwner: (owner: WizardOwnerWithArea) => void;
  removeWizardOwner: (index: number) => void;
  updateWizardOwner: (index: number, owner: WizardOwnerWithArea) => void;
  toggleOwnerVisibility: (index: number) => void;
  addWizardCollector: (collector: WizardCollector) => void;
  removeWizardCollector: (index: number) => void;
  updateWizardCollector: (index: number, collector: WizardCollector) => void;
}

export default function BuildingInfoStep({
  state,
  updateBuilding,
  setErrors,
  addWizardOwner,
  removeWizardOwner,
  updateWizardOwner,
  toggleOwnerVisibility,
  addWizardCollector,
  removeWizardCollector,
  updateWizardCollector,
}: BuildingInfoStepProps) {
  const [showOwnerModal, setShowOwnerModal] = useState(false);
  const [showCollectorModal, setShowCollectorModal] = useState(false);
  const [editingOwnerIndex, setEditingOwnerIndex] = useState<number | null>(null);
  const [editingCollectorIndex, setEditingCollectorIndex] = useState<number | null>(null);

  const handleInputChange = (field: keyof WizardBuilding, value: string | number | undefined) => {
    updateBuilding({ [field]: value });
    if (state.errors[field as string]) {
      setErrors({});
    }
  };

  const allocatedAreaSqm = state.owners.reduce((sum, o) => sum + (Number(o.area_sqm) || 0), 0);
  const totalAreaSqm = Number(state.building.total_area_sqm) || 0;
  const remainingArea = totalAreaSqm - allocatedAreaSqm;

  return (
    <div className="space-y-3">
      {/* Building Information */}
      <div className="bg-gray-50 rounded-lg p-4">
        <h4 className="text-base font-bold text-gray-900 mb-3">معلومات المبنى</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <Input
              label="اسم المبنى *"
              value={state.building.name_ar}
              onChange={(e) => handleInputChange('name_ar', e.target.value)}
              placeholder="اسم المبنى"
              error={state.errors.building_name_ar}
              required
            />
          </div>

          <div>
            <Input
              label="العنوان"
              value={state.building.address_ar}
              onChange={(e) => handleInputChange('address_ar', e.target.value)}
              placeholder="العنوان"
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
            <p className="text-xs text-gray-500 mt-1">
              يشمل القبو والطابق الأرضي إن وُجدا. يمكن تفعيلهما لاحقاً في خطوة تكوين الطوابق.
            </p>
          </div>

          <div>
            <Input
              label="المساحة (م²) *"
              type="number"
              min="0"
              step="0.01"
              value={state.building.total_area_sqm || ''}
              onChange={(e) => handleInputChange('total_area_sqm', parseFloat(e.target.value) || undefined)}
              placeholder="م²"
              error={state.errors.total_area_sqm}
              required
            />
          </div>
        </div>
      </div>

      {/* Address Details */}
      <div className="bg-gray-50 rounded-lg p-4">
        <h4 className="text-base font-bold text-gray-900 mb-3">تفاصيل الموقع</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <Input
              label="المحلة"
              value={state.building.mahalla || ''}
              onChange={(e) => handleInputChange('mahalla', e.target.value || undefined)}
              placeholder="المحلة"
            />
          </div>

          <div>
            <Input
              label="الشارع"
              value={state.building.street || ''}
              onChange={(e) => handleInputChange('street', e.target.value || undefined)}
              placeholder="الشارع"
            />
          </div>

          <div>
            <Input
              label="الزقاق"
              value={state.building.zuqaq || ''}
              onChange={(e) => handleInputChange('zuqaq', e.target.value || undefined)}
              placeholder="الزقاق"
            />
          </div>

          <div>
            <Input
              label="رقم البناية"
              value={state.building.building_number || ''}
              onChange={(e) => handleInputChange('building_number', e.target.value || undefined)}
              placeholder="رقم"
            />
          </div>

          <div className="md:col-span-2">
            <Input
              label="قطعة ومقاطعة"
              value={state.building.qit3a || ''}
              onChange={(e) => handleInputChange('qit3a', e.target.value || undefined)}
              placeholder="رقم القطعة والمقاطعة"
            />
          </div>
        </div>
      </div>

      {/* Description */}
      <div className="bg-gray-50 rounded-lg p-4">
        <h4 className="text-base font-bold text-gray-900 mb-3">الوصف</h4>
        <textarea
          value={state.building.description_ar}
          onChange={(e) => handleInputChange('description_ar', e.target.value)}
          className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg text-right resize-none text-sm font-medium text-gray-900 placeholder:text-gray-500 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
          rows={2}
          placeholder="اختياري"
        />
      </div>

      {/* Owners Section */}
      <div className="bg-gray-50 rounded-lg p-4">
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-base font-bold text-gray-900">الملاك</h4>
          <button
            type="button"
            onClick={() => { setEditingOwnerIndex(null); setShowOwnerModal(true); }}
            disabled={!totalAreaSqm || totalAreaSqm <= 0}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            title={!totalAreaSqm ? 'أدخل المساحة الإجمالية أولاً' : ''}
          >
            <Plus className="w-4 h-4" />
            إضافة مالك
          </button>
        </div>

        {!totalAreaSqm || totalAreaSqm <= 0 ? (
          <div className="text-center py-3 text-gray-400 text-sm">أدخل المساحة الإجمالية أولاً</div>
        ) : state.owners.length === 0 ? (
          <div className="text-center py-3 text-gray-400 text-sm">لم يتم إضافة مالك</div>
        ) : (
          <div className="space-y-2">
            <div className="bg-white rounded-lg p-2 mb-2">
              <div className="flex items-center justify-between text-sm mb-2">
                <span className="text-gray-600">المساحة المخصصة</span>
                <span className="font-bold">
                  {allocatedAreaSqm.toFixed(2)} / {totalAreaSqm.toFixed(2)} م²
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-primary h-2 rounded-full transition-all"
                  style={{ width: `${Math.min((allocatedAreaSqm / totalAreaSqm) * 100, 100)}%` }}
                />
              </div>
              <p className="text-xs text-gray-500 mt-0.5">متبقي: {remainingArea.toFixed(2)} م²</p>
            </div>

            {state.owners.map((owner, index) => {
              const sharePercent = totalAreaSqm > 0
                ? ((owner.area_sqm / totalAreaSqm) * 100).toFixed(1)
                : '0';

              return (
                <div
                  key={index}
                  className={`bg-white rounded-lg p-3 border-2 transition-all ${
                    owner.is_visible
                      ? 'border-gray-200'
                      : 'border-dashed border-gray-300 opacity-60'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
                        owner.is_visible ? 'bg-primary/10' : 'bg-gray-100'
                      }`}>
                        <Users className={`w-3 h-3 ${owner.is_visible ? 'text-primary' : 'text-gray-400'}`} />
                      </div>
                      <div className="min-w-0">
                        <p className={`font-bold text-sm truncate ${!owner.is_visible && 'line-through text-gray-400'}`}>
                          {owner.name}
                        </p>
                        <div className="flex items-center gap-2">
                          <p className="text-xs text-gray-500">{owner.username}</p>
                          {owner.documents.length > 0 && (
                            <span className="flex items-center gap-0.5 text-xs text-gray-400">
                              <Paperclip className="w-3 h-3" />
                              {owner.documents.length}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 shrink-0">
                      <div className="text-right">
                        <p className="text-sm font-bold text-gray-900">{owner.area_sqm} م²</p>
                        <p className="text-xs text-gray-500">{sharePercent}%</p>
                      </div>

                      {!owner.is_visible && (
                        <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">
                          مخفي
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={() => toggleOwnerVisibility(index)}
                        className={`p-1.5 rounded-lg transition-colors ${
                          owner.is_visible
                            ? 'text-green-600 hover:bg-green-50'
                            : 'text-gray-400 hover:bg-gray-100'
                        }`}
                        title={owner.is_visible ? 'إخفاء' : 'إظهار'}
                      >
                        {owner.is_visible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                      </button>

                      <button
                        type="button"
                        onClick={() => { setEditingOwnerIndex(index); setShowOwnerModal(true); }}
                        className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors"
                        title="تعديل"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => removeWizardOwner(index)}
                        className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 transition-colors"
                        title="حذف"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Collectors Section */}
      <div className="bg-gray-50 rounded-lg p-4">
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-base font-bold text-gray-900">المحصلون</h4>
          <button
            type="button"
            onClick={() => { setEditingCollectorIndex(null); setShowCollectorModal(true); }}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors"
          >
            <Plus className="w-4 h-4" />
            إضافة محصل
          </button>
        </div>

        {state.collectors.length === 0 ? (
          <div className="text-center py-3 text-gray-400 text-sm">لم يتم إضافة محصل (مطلوب)</div>
        ) : (
          <div className="space-y-2">
            {state.collectors.map((collector, index) => {
              const isNew = collector.type === 'new';
              const name = isNew ? collector.name : (collector.name || 'محصل');
              const username = isNew ? collector.username : (collector.username || '—');

              return (
                <div
                  key={index}
                  className="bg-white rounded-lg p-3 border-2 border-gray-200 transition-all"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 bg-primary/10">
                        <Users className="w-3 h-3 text-primary" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-sm truncate">{name}</p>
                        <div className="flex items-center gap-2">
                          <p className="text-xs text-gray-500">{username}</p>
                          <span className={`text-xs px-2 py-0.5 rounded-full ${isNew ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>
                            {isNew ? 'جديد' : 'موجود'}
                          </span>
                          {isNew && collector.documents.length > 0 && (
                            <span className="flex items-center gap-0.5 text-xs text-gray-400">
                              <Paperclip className="w-3 h-3" />
                              {collector.documents.length}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => { setEditingCollectorIndex(index); setShowCollectorModal(true); }}
                        className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors cursor-pointer"
                        title="تعديل"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeWizardCollector(index)}
                        className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 transition-colors cursor-pointer"
                        title="حذف"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {showOwnerModal && (
        <WizardOwnerModal
          totalAreaSqm={totalAreaSqm}
          allocatedAreaSqm={
            editingOwnerIndex !== null
              ? allocatedAreaSqm - (Number(state.owners[editingOwnerIndex]?.area_sqm) || 0)
              : allocatedAreaSqm
          }
          onAdd={(owner) => {
            addWizardOwner(owner);
            setShowOwnerModal(false);
            setEditingOwnerIndex(null);
          }}
          onClose={() => { setShowOwnerModal(false); setEditingOwnerIndex(null); }}
          initialOwner={editingOwnerIndex !== null ? state.owners[editingOwnerIndex] : undefined}
          editIndex={editingOwnerIndex ?? -1}
          onReplace={(index, owner) => {
            updateWizardOwner(index, owner);
            setShowOwnerModal(false);
            setEditingOwnerIndex(null);
          }}
        />
      )}

      {showCollectorModal && (
        <WizardCollectorModal
          onAdd={(collector) => {
            addWizardCollector(collector);
            setShowCollectorModal(false);
            setEditingCollectorIndex(null);
          }}
          onClose={() => { setShowCollectorModal(false); setEditingCollectorIndex(null); }}
          initialCollector={editingCollectorIndex !== null ? state.collectors[editingCollectorIndex] : undefined}
          editIndex={editingCollectorIndex ?? -1}
          onReplace={(index, collector) => {
            updateWizardCollector(index, collector);
            setShowCollectorModal(false);
            setEditingCollectorIndex(null);
          }}
        />
      )}
    </div>
  );
}
