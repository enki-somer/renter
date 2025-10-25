'use client';

import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { X, Save, Home, User, Calendar, DollarSign, FileText, AlertTriangle } from 'lucide-react';
import { leaseApi, renterApi, buildingApi, floorApi, unitApi } from '../../lib/api';
import { Lease, CreateLeaseRequest, UpdateLeaseRequest, LeaseFormData, Renter, Building, Floor, Unit, RENT_TYPES, LEASE_STATUS } from '../../types';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Card } from '../ui/card';
import { FormattedCurrencyInput } from '../ui/formatted-currency-input';

interface LeaseFormProps {
  lease?: Lease;
  unitId?: string; // Pre-select unit when creating from unit view
  renterId?: string; // Pre-select renter when creating from renter view
  onClose: () => void;
  onSuccess?: () => void;
}

export default function LeaseForm({ lease, unitId, renterId, onClose, onSuccess }: LeaseFormProps) {
  const queryClient = useQueryClient();
  const isEditing = !!lease;

  const [formData, setFormData] = useState<LeaseFormData>({
    unit_id: lease?.unit_id || unitId || '',
    renter_id: lease?.renter_id || renterId || '',
    rent_amount: lease?.rent_amount || '',
    rent_type: lease?.rent_type || 'monthly',
    rent_type_ar: lease?.rent_type_ar || 'شهري',
    security_deposit: lease?.security_deposit || '',
    lease_start_date: lease?.lease_start_date ? lease.lease_start_date.split('T')[0] : '',
    lease_end_date: lease?.lease_end_date ? lease.lease_end_date.split('T')[0] : '',
    payment_day: lease?.payment_day || 1,
    status: lease?.status || 'active',
    status_ar: lease?.status_ar || 'نشط',
    notes: lease?.notes || '',
    notes_ar: lease?.notes_ar || '',
  });

  // Hierarchical selection state
  const [selectedBuildingId, setSelectedBuildingId] = useState<string>('');
  const [selectedFloorId, setSelectedFloorId] = useState<string>('');

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Fetch all renters
  const { data: renters = [] } = useQuery({
    queryKey: ['renters'],
    queryFn: renterApi.getAll,
  });

  // Fetch all buildings
  const { data: buildings = [] } = useQuery({
    queryKey: ['buildings'],
    queryFn: buildingApi.getAll,
  });

  // Fetch floors for selected building
  const { data: floors = [] } = useQuery({
    queryKey: ['floors', selectedBuildingId],
    queryFn: () => floorApi.getByBuildingId(selectedBuildingId),
    enabled: !!selectedBuildingId,
  });

  // Fetch units for selected floor
  const { data: units = [] } = useQuery({
    queryKey: ['units', selectedFloorId],
    queryFn: () => unitApi.getByFloorId(selectedFloorId),
    enabled: !!selectedFloorId,
  });

  // Create lease mutation
  const createLeaseMutation = useMutation({
    mutationFn: leaseApi.create,
    onSuccess: async (newLease) => {
      // Add a small delay to ensure backend transaction is complete
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Invalidate all relevant queries
      queryClient.invalidateQueries({ queryKey: ['leases'] });
      queryClient.invalidateQueries({ queryKey: ['units', 'available'] });
      queryClient.invalidateQueries({ queryKey: ['units', 'occupied'] });
      queryClient.invalidateQueries({ queryKey: ['renters'] });
      queryClient.invalidateQueries({ queryKey: ['buildings'] });
      queryClient.invalidateQueries({ queryKey: ['building'] }); // Invalidate all building detail pages
      queryClient.invalidateQueries({ queryKey: ['floors'] });
      queryClient.invalidateQueries({ queryKey: ['units'] });
      
      // Invalidate specific unit lease queries
      queryClient.invalidateQueries({ queryKey: ['leases', 'unit', newLease.unit_id] });
      queryClient.invalidateQueries({ queryKey: ['renters', newLease.renter_id] });
      
      console.log('Lease created successfully, invalidated queries for unit:', newLease.unit_id);
      onSuccess?.();
      onClose();
    },
    onError: (error: any) => {
      console.error('Error creating lease:', error);
    },
  });

  // Update lease mutation
  const updateLeaseMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateLeaseRequest }) =>
      leaseApi.update(id, data),
    onSuccess: (updatedLease) => {
      // Invalidate all relevant queries
      queryClient.invalidateQueries({ queryKey: ['leases'] });
      queryClient.invalidateQueries({ queryKey: ['units', 'available'] });
      queryClient.invalidateQueries({ queryKey: ['units', 'occupied'] });
      queryClient.invalidateQueries({ queryKey: ['renters'] });
      queryClient.invalidateQueries({ queryKey: ['buildings'] });
      queryClient.invalidateQueries({ queryKey: ['building'] }); // Invalidate all building detail pages
      queryClient.invalidateQueries({ queryKey: ['floors'] });
      queryClient.invalidateQueries({ queryKey: ['units'] });
      
      // Invalidate specific unit lease queries
      queryClient.invalidateQueries({ queryKey: ['leases', 'unit', updatedLease.unit_id] });
      queryClient.invalidateQueries({ queryKey: ['renters', updatedLease.renter_id] });
      
      if (lease) {
        queryClient.invalidateQueries({ queryKey: ['leases', lease.id] });
      }
      
      console.log('Lease updated successfully, invalidated queries for unit:', updatedLease.unit_id);
      onSuccess?.();
      onClose();
    },
    onError: (error: any) => {
      console.error('Error updating lease:', error);
    },
  });

  // Update Arabic labels when rent type or status changes
  useEffect(() => {
    const rentType = RENT_TYPES.find(type => type.value === formData.rent_type);
    if (rentType) {
      setFormData(prev => ({ ...prev, rent_type_ar: rentType.label_ar }));
    }
  }, [formData.rent_type]);

  useEffect(() => {
    const status = LEASE_STATUS.find(s => s.value === formData.status);
    if (status) {
      setFormData(prev => ({ ...prev, status_ar: status.label_ar }));
    }
  }, [formData.status]);

  const handleInputChange = (field: keyof LeaseFormData, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  // Handle building selection
  const handleBuildingChange = (buildingId: string) => {
    setSelectedBuildingId(buildingId);
    setSelectedFloorId('');
    setFormData(prev => ({ ...prev, unit_id: '' }));
  };

  // Handle floor selection
  const handleFloorChange = (floorId: string) => {
    setSelectedFloorId(floorId);
    setFormData(prev => ({ ...prev, unit_id: '' }));
  };

  // Handle unit selection
  const handleUnitChange = (unitId: string) => {
    setFormData(prev => ({ ...prev, unit_id: unitId }));
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    // Required fields
    if (!selectedBuildingId) {
      newErrors.building_id = 'يجب اختيار مبنى';
    }
    if (!selectedFloorId) {
      newErrors.floor_id = 'يجب اختيار طابق';
    }
    if (!formData.unit_id) {
      newErrors.unit_id = 'يجب اختيار وحدة';
    }
    if (!formData.renter_id) {
      newErrors.renter_id = 'يجب اختيار مستأجر';
    }
    if (!formData.rent_amount || Number(formData.rent_amount) <= 0) {
      newErrors.rent_amount = 'يجب إدخال مبلغ الإيجار';
    }
    if (!formData.lease_start_date) {
      newErrors.lease_start_date = 'يجب تحديد تاريخ بداية العقد';
    }
    if (!formData.payment_day || Number(formData.payment_day) < 1 || Number(formData.payment_day) > 31) {
      newErrors.payment_day = 'يوم الدفع يجب أن يكون بين 1 و 31';
    }

    // Date validation
    if (formData.lease_start_date && formData.lease_end_date) {
      const startDate = new Date(formData.lease_start_date);
      const endDate = new Date(formData.lease_end_date);
      if (endDate <= startDate) {
        newErrors.lease_end_date = 'تاريخ نهاية العقد يجب أن يكون بعد تاريخ البداية';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    // Prepare data for API
    const apiData: CreateLeaseRequest = {
      unit_id: formData.unit_id,
      renter_id: formData.renter_id,
      rent_amount: Number(formData.rent_amount),
      rent_type: formData.rent_type,
      rent_type_ar: formData.rent_type_ar,
      security_deposit: formData.security_deposit ? Number(formData.security_deposit) : undefined,
      lease_start_date: formData.lease_start_date,
      lease_end_date: formData.lease_end_date || undefined,
      payment_day: Number(formData.payment_day),
      status: formData.status,
      status_ar: formData.status_ar,
      notes: formData.notes || undefined,
      notes_ar: formData.notes_ar || undefined,
    };

    try {
      if (isEditing && lease) {
        await updateLeaseMutation.mutateAsync({ id: lease.id, data: apiData });
      } else {
        await createLeaseMutation.mutateAsync(apiData);
      }
    } catch (error) {
      console.error('Form submission error:', error);
    }
  };

  const isLoading = createLeaseMutation.isPending || updateLeaseMutation.isPending;

  const selectedRenter = renters.find(r => r.id === formData.renter_id);
  const selectedBuilding = buildings.find(b => b.id === selectedBuildingId);
  const selectedFloor = floors.find(f => f.id === selectedFloorId);
  const selectedUnit = units.find((u: Unit) => u.id === formData.unit_id);

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-4xl max-h-[95vh] overflow-y-auto">
        <div className="p-8">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center ml-4">
                <Home className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900">
                  {isEditing ? 'تعديل عقد الإيجار' : 'إنشاء عقد إيجار جديد'}
                </h2>
                <p className="text-gray-600 mt-1">
                  {isEditing ? 'تحديث تفاصيل عقد الإيجار' : 'إدخال تفاصيل عقد الإيجار الجديد'}
                </p>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={onClose}
              disabled={isLoading}
              className="border-2 border-gray-300 hover:border-gray-400"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Unit and Renter Selection */}
            <div className="bg-gray-50 rounded-xl p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center ml-3">
                  <User className="w-4 h-4 text-white" />
                </div>
                اختيار الوحدة والمستأجر
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-bold text-gray-900 mb-3">
                    المبنى (مطلوب) *
                  </label>
                  <select
                    value={selectedBuildingId}
                    onChange={(e) => handleBuildingChange(e.target.value)}
                    className={`w-full px-4 py-3 border-2 rounded-lg text-right font-medium text-gray-900 focus:border-primary focus:ring-3 focus:ring-primary/20 transition-all duration-200 ${
                      errors.building_id ? 'border-red-500' : 'border-gray-300'
                    }`}
                    disabled={isLoading}
                  >
                    <option value="">اختر المبنى</option>
                    {buildings.map((building) => (
                      <option key={building.id} value={building.id}>
                        {building.name_ar || building.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-900 mb-3">
                    الطابق (مطلوب) *
                  </label>
                  <select
                    value={selectedFloorId}
                    onChange={(e) => handleFloorChange(e.target.value)}
                    className={`w-full px-4 py-3 border-2 rounded-lg text-right font-medium text-gray-900 focus:border-primary focus:ring-3 focus:ring-primary/20 transition-all duration-200 ${
                      errors.floor_id ? 'border-red-500' : 'border-gray-300'
                    }`}
                    disabled={isLoading || !selectedBuildingId}
                  >
                    <option value="">اختر الطابق</option>
                    {floors.map((floor) => (
                      <option key={floor.id} value={floor.id}>
                        الطابق {floor.floor_number} {floor.name_ar && `- ${floor.name_ar}`}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-bold text-gray-900 mb-3">
                    الوحدة (مطلوب) *
                  </label>
                  <select
                    value={formData.unit_id}
                    onChange={(e) => handleUnitChange(e.target.value)}
                    className={`w-full px-4 py-3 border-2 rounded-lg text-right font-medium text-gray-900 focus:border-primary focus:ring-3 focus:ring-primary/20 transition-all duration-200 ${
                      errors.unit_id ? 'border-red-500' : 'border-gray-300'
                    }`}
                    disabled={isLoading || !selectedFloorId || !!unitId}
                  >
                    <option value="">اختر الوحدة</option>
                    {units.map((unit: Unit) => (
                      <option key={unit.id} value={unit.id}>
                        وحدة {unit.unit_number} ({unit.unit_type_ar})
                      </option>
                    ))}
                  </select>
                  {errors.unit_id && (
                    <p className="mt-2 text-sm text-red-600 font-medium flex items-center">
                      <svg className="w-4 h-4 ml-1" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                      </svg>
                      {errors.unit_id}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-900 mb-3">
                    المستأجر (مطلوب) *
                  </label>
                  <select
                    value={formData.renter_id}
                    onChange={(e) => handleInputChange('renter_id', e.target.value)}
                    className={`w-full px-4 py-3 border-2 rounded-lg text-right font-medium text-gray-900 focus:border-primary focus:ring-3 focus:ring-primary/20 transition-all duration-200 ${
                      errors.renter_id ? 'border-red-500' : 'border-gray-300'
                    }`}
                    disabled={isLoading || !!renterId}
                  >
                    <option value="">اختر المستأجر</option>
                    {renters.map((renter) => (
                      <option key={renter.id} value={renter.id}>
                        {renter.name} {renter.phone && `- ${renter.phone}`}
                      </option>
                    ))}
                  </select>
                  {errors.renter_id && (
                    <p className="mt-2 text-sm text-red-600 font-medium flex items-center">
                      <svg className="w-4 h-4 ml-1" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                      </svg>
                      {errors.renter_id}
                    </p>
                  )}
                </div>
              </div>

              {/* Selected Info Display */}
              {(selectedBuilding || selectedFloor || selectedUnit || selectedRenter) && (
                <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                  <h4 className="font-medium text-gray-900 mb-2">تفاصيل الاختيار:</h4>
                  {selectedBuilding && (
                    <p className="text-sm text-gray-600">
                      <strong>المبنى:</strong> {selectedBuilding.name_ar || selectedBuilding.name}
                    </p>
                  )}
                  {selectedFloor && (
                    <p className="text-sm text-gray-600">
                      <strong>الطابق:</strong> الطابق {selectedFloor.floor_number} {selectedFloor.name_ar && `- ${selectedFloor.name_ar}`}
                    </p>
                  )}
                  {selectedUnit && (
                    <p className="text-sm text-gray-600">
                      <strong>الوحدة:</strong> وحدة {selectedUnit.unit_number} ({selectedUnit.unit_type_ar})
                    </p>
                  )}
                  {selectedRenter && (
                    <p className="text-sm text-gray-600">
                      <strong>المستأجر:</strong> {selectedRenter.name} {selectedRenter.phone && `- ${selectedRenter.phone}`}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Financial Information */}
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                <DollarSign className="w-5 h-5 ml-2 text-gray-600" />
                المعلومات المالية
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    مبلغ الإيجار (مطلوب) *
                  </label>
                  <FormattedCurrencyInput
                    value={formData.rent_amount}
                    onChange={(value) => handleInputChange('rent_amount', value)}
                    className={`text-left ${errors.rent_amount ? 'border-red-300' : ''}`}
                    placeholder="1,500"
                    disabled={isLoading}
                    dir="ltr"
                    min={0}
                    step={0.01}
                  />
                  {errors.rent_amount && (
                    <p className="mt-1 text-sm text-red-600 flex items-center">
                      <AlertTriangle className="w-4 h-4 ml-1" />
                      {errors.rent_amount}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    نوع الإيجار
                  </label>
                  <select
                    value={formData.rent_type}
                    onChange={(e) => handleInputChange('rent_type', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-right"
                    disabled={isLoading}
                  >
                    {RENT_TYPES.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.label_ar}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    مبلغ التأمين
                  </label>
                  <FormattedCurrencyInput
                    value={formData.security_deposit}
                    onChange={(value) => handleInputChange('security_deposit', value)}
                    className="text-left"
                    placeholder="3,000"
                    disabled={isLoading}
                    dir="ltr"
                    min={0}
                    step={0.01}
                  />
                </div>
              </div>
            </div>

            {/* Date and Payment Information */}
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                <Calendar className="w-5 h-5 ml-2 text-gray-600" />
                تواريخ العقد والدفع
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    تاريخ بداية العقد (مطلوب) *
                  </label>
                  <Input
                    type="date"
                    value={formData.lease_start_date}
                    onChange={(e) => handleInputChange('lease_start_date', e.target.value)}
                    className={`text-left ${errors.lease_start_date ? 'border-red-300' : ''}`}
                    disabled={isLoading}
                    dir="ltr"
                  />
                  {errors.lease_start_date && (
                    <p className="mt-1 text-sm text-red-600 flex items-center">
                      <AlertTriangle className="w-4 h-4 ml-1" />
                      {errors.lease_start_date}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    تاريخ نهاية العقد
                  </label>
                  <Input
                    type="date"
                    value={formData.lease_end_date}
                    onChange={(e) => handleInputChange('lease_end_date', e.target.value)}
                    className={`text-left ${errors.lease_end_date ? 'border-red-300' : ''}`}
                    disabled={isLoading}
                    dir="ltr"
                  />
                  {errors.lease_end_date && (
                    <p className="mt-1 text-sm text-red-600 flex items-center">
                      <AlertTriangle className="w-4 h-4 ml-1" />
                      {errors.lease_end_date}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    يوم الدفع من الشهر *
                  </label>
                  <Input
                    type="number"
                    value={formData.payment_day}
                    onChange={(e) => handleInputChange('payment_day', Number(e.target.value))}
                    className={`text-left ${errors.payment_day ? 'border-red-300' : ''}`}
                    placeholder="1"
                    disabled={isLoading}
                    dir="ltr"
                    min="1"
                    max="31"
                  />
                  {errors.payment_day && (
                    <p className="mt-1 text-sm text-red-600 flex items-center">
                      <AlertTriangle className="w-4 h-4 ml-1" />
                      {errors.payment_day}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Status and Notes */}
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                <FileText className="w-5 h-5 ml-2 text-gray-600" />
                حالة العقد والملاحظات
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    حالة العقد
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => handleInputChange('status', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-right"
                    disabled={isLoading}
                  >
                    {LEASE_STATUS.map((status) => (
                      <option key={status.value} value={status.value}>
                        {status.label_ar}
                      </option>
                    ))}
                  </select>
                </div>


                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    ملاحظات
                  </label>
                  <textarea
                    value={formData.notes}
                    onChange={(e) => handleInputChange('notes', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-right resize-none"
                    rows={3}
                    placeholder="ملاحظات إضافية حول العقد"
                    disabled={isLoading}
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    ملاحظات بالعربية
                  </label>
                  <textarea
                    value={formData.notes_ar}
                    onChange={(e) => handleInputChange('notes_ar', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-right resize-none"
                    rows={3}
                    placeholder="ملاحظات بالعربية"
                    disabled={isLoading}
                  />
                </div>
              </div>
            </div>

            {/* Form Actions */}
            <div className="flex justify-end space-x-4 space-x-reverse pt-8 border-t-2 border-gray-200">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={isLoading}
                className="px-8"
              >
                إلغاء
              </Button>
              <Button
                type="submit"
                disabled={isLoading}
                className="px-8"
                loading={isLoading}
              >
                {isLoading ? (
                  'جاري الحفظ...'
                ) : (
                  <div className="flex items-center">
                    <Save className="w-4 h-4 ml-2" />
                    {isEditing ? 'تحديث العقد' : 'إنشاء العقد'}
                  </div>
                )}
              </Button>
            </div>
          </form>
        </div>
      </Card>
    </div>
  );
}
