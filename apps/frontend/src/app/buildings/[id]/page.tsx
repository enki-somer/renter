'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams, useRouter } from 'next/navigation';
import { buildingApi, unitApi, leaseApi, floorApi } from '../../../lib/api';
import { Building, Floor, Unit } from '../../../types';
import { Button } from '../../../components/ui/button';
import AdminLayout from '../../../components/layout/AdminLayout';
import { FullPageLoading } from '../../../components/ui/UnifiedLoadingSystem';
import UnifiedBuildingView from '../../../components/building/UnifiedBuildingView';
import UnitDetailsModal from '../../../components/building/UnitDetailsModal';
import UnitFormModal from '../../../components/building/UnitFormModal';
import BuildingSettingsModal from '../../../components/building/BuildingSettingsModal';
import FloorFormModal from '../../../components/building/FloorFormModal';
import RenterSelectionModal from '../../../components/building/RenterSelectionModal';
import LeaseForm from '../../../components/forms/LeaseForm';
import ConfirmationDialog from '../../../components/ui/confirmation-dialog';
import { ArrowLeft, X } from 'lucide-react';
import { toast } from 'sonner';

export default function BuildingDetailPage() {
  const params = useParams();
  const router = useRouter();
  const buildingId = params.id as string;
  const queryClient = useQueryClient();
  
  // Modal states
  const [showUnitDetails, setShowUnitDetails] = useState(false);
  const [showUnitForm, setShowUnitForm] = useState(false);
  const [showBuildingSettings, setShowBuildingSettings] = useState(false);
  const [showRenterSelection, setShowRenterSelection] = useState(false);
  const [showLeaseForm, setShowLeaseForm] = useState(false);
  const [showFloorForm, setShowFloorForm] = useState(false);
  const [selectedUnit, setSelectedUnit] = useState<Unit | null>(null);
  const [selectedRenter, setSelectedRenter] = useState<any>(null);
  const [selectedFloorId, setSelectedFloorId] = useState<string | null>(null);
  const [selectedFloor, setSelectedFloor] = useState<Floor | null>(null);
  const [unitToDelete, setUnitToDelete] = useState<Unit | null>(null);

  // Fetch building with details
  const { data: building, isLoading, error } = useQuery({
    queryKey: ['building', buildingId],
    queryFn: () => buildingApi.getWithDetails(buildingId),
    enabled: !!buildingId,
    staleTime: 0, // Always fetch fresh data
    refetchOnMount: 'always', // Refetch when component mounts
    refetchOnWindowFocus: true, // Refetch when window regains focus
  });

  // Fetch occupied units for detailed information
  const { data: occupiedUnits = [] } = useQuery({
    queryKey: ['units', 'occupied'],
    queryFn: leaseApi.getOccupiedUnits,
    staleTime: 0,
  });

  // Create floor mutation
  const createFloorMutation = useMutation({
    mutationFn: (data: any) => floorApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['building', buildingId] });
      queryClient.invalidateQueries({ queryKey: ['floors', 'all'] });
      setShowFloorForm(false);
      setSelectedFloor(null);
      toast.success('تم إنشاء الطابق بنجاح', {
        description: 'تم إضافة الطابق الجديد',
      });
    },
    onError: (error: Error) => {
      toast.error('فشل في إنشاء الطابق', {
        description: error?.message || 'حدث خطأ غير متوقع',
      });
    },
  });

  // Update floor mutation
  const updateFloorMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => 
      floorApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['building', buildingId] });
      queryClient.invalidateQueries({ queryKey: ['floors', 'all'] });
      setShowFloorForm(false);
      setSelectedFloor(null);
      toast.success('تم تحديث الطابق بنجاح', {
        description: 'تم حفظ التغييرات على بيانات الطابق',
      });
    },
    onError: (error: Error) => {
      toast.error('فشل في تحديث الطابق', {
        description: error?.message || 'حدث خطأ غير متوقع',
      });
    },
  });

  // Create unit mutation
  const createUnitMutation = useMutation({
    mutationFn: (data: any) => unitApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['building', buildingId] });
      queryClient.invalidateQueries({ queryKey: ['units', 'occupied'] });
      queryClient.invalidateQueries({ queryKey: ['units', 'all'] });
      setShowUnitForm(false);
      setSelectedUnit(null);
      setSelectedFloorId(null);
      toast.success('تم إنشاء الوحدة بنجاح', {
        description: 'تم إضافة الوحدة الجديدة',
      });
    },
    onError: (error: Error) => {
      toast.error('فشل في إنشاء الوحدة', {
        description: error?.message || 'حدث خطأ غير متوقع',
      });
    },
  });

  // Update unit mutation
  const updateUnitMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Unit> }) => 
      unitApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['building', buildingId] });
      queryClient.invalidateQueries({ queryKey: ['units', 'occupied'] });
      queryClient.invalidateQueries({ queryKey: ['units', 'all'] });
      setShowUnitForm(false);
      setSelectedUnit(null);
      toast.success('تم تحديث الوحدة بنجاح', {
        description: 'تم حفظ التغييرات على بيانات الوحدة',
      });
    },
    onError: (error: Error) => {
      toast.error('فشل في تحديث الوحدة', {
        description: error?.message || 'حدث خطأ غير متوقع',
      });
    },
  });

  // Delete unit mutation
  const deleteUnitMutation = useMutation({
    mutationFn: (id: string) => unitApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['building', buildingId] });
      queryClient.invalidateQueries({ queryKey: ['units', 'occupied'] });
      queryClient.invalidateQueries({ queryKey: ['units', 'all'] });
      toast.success('تم حذف الوحدة بنجاح', {
        description: 'تم حذف الوحدة من النظام',
      });
    },
    onError: (error: Error) => {
      toast.error('فشل في حذف الوحدة', {
        description: error?.message || 'حدث خطأ غير متوقع',
      });
    },
  });

  // Update building mutation
  const updateBuildingMutation = useMutation({
    mutationFn: (data: Partial<Building>) => 
      buildingApi.update(buildingId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['building', buildingId] });
      queryClient.invalidateQueries({ queryKey: ['buildings'] });
      queryClient.invalidateQueries({ queryKey: ['floors', 'all'] });
      queryClient.invalidateQueries({ queryKey: ['units', 'all'] });
      setShowBuildingSettings(false);
    },
  });

  const handleViewUnitDetails = (unit: Unit) => {
    setSelectedUnit(unit);
    setShowUnitDetails(true);
  };

  // Get renter and lease data for the selected unit
  const getUnitDetails = () => {
    if (!selectedUnit) return { renter: undefined, lease: undefined };
    
    // Find the occupied unit data
    const occupiedUnitData = occupiedUnits.find(ou => 
      ou.id === selectedUnit.id || 
      ou.unit_id === selectedUnit.id ||
      ou.unit_number === selectedUnit.unit_number
    );
    
    if (!occupiedUnitData) return { renter: undefined, lease: undefined };
    
    // Map the data to the expected format
    const lease = {
      id: occupiedUnitData.lease_id,
      unit_id: occupiedUnitData.id,
      renter_id: occupiedUnitData.renter_id,
      building_id: buildingId, // Add building_id
      rent_amount: occupiedUnitData.rent_amount,
      rent_type: occupiedUnitData.rent_type,
      rent_type_ar: occupiedUnitData.rent_type_ar,
      security_deposit: occupiedUnitData.security_deposit,
      lease_start_date: occupiedUnitData.lease_start_date,
      lease_end_date: occupiedUnitData.lease_end_date,
      payment_day: occupiedUnitData.payment_day,
      status: occupiedUnitData.status,
      status_ar: occupiedUnitData.status_ar,
      notes: occupiedUnitData.notes,
      notes_ar: occupiedUnitData.notes_ar,
      contract_file: occupiedUnitData.contract_file,
      created_at: occupiedUnitData.lease_created_at,
      updated_at: occupiedUnitData.lease_updated_at,
    };
    
    const renter = {
      id: occupiedUnitData.renter_id,
      name: occupiedUnitData.renter_name,
      name_ar: occupiedUnitData.renter_name_ar,
      phone: occupiedUnitData.renter_phone,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    
    return { renter, lease };
  };

  const handleEditUnit = (unit: Unit) => {
    setSelectedUnit(unit);
    setShowUnitForm(true);
  };

  const handleAddUnit = (floorId?: string) => {
    setSelectedFloorId(floorId || null);
      setSelectedUnit(null);
    setShowUnitForm(true);
  };

  const handleUnitFormSubmit = (unitData: Partial<Unit>) => {
    if (selectedUnit) {
      // Update existing unit
      updateUnitMutation.mutate({
        id: selectedUnit.id,
        data: unitData
      });
    } else {
      // Create new unit
      const floorId = (unitData as any).floor_id || selectedFloorId;
      if (!floorId) {
        toast.error('خطأ', {
          description: 'يرجى تحديد الطابق للوحدة الجديدة',
        });
        return;
      }
      
      // Find the floor to get building_id
      const floor = building?.floors?.find(f => f.id === floorId);
      if (!floor) {
        toast.error('خطأ', {
          description: 'لم يتم العثور على الطابق المحدد',
        });
        return;
      }
      
      createUnitMutation.mutate({
        ...unitData,
        floor_id: floorId,
        building_id: buildingId,
      });
    }
  };

  const handleBuildingSettingsSubmit = async (data: {
    building: Partial<Building>;
    floors: Array<{
      id?: string;
      floor_number: number;
      name_ar: string;
      total_units: number;
      units: Array<{
        id?: string;
        unit_number: string;
        unit_type: 'apartment' | 'shop' | 'office';
        unit_type_ar: string;
        area_sqm?: number;
        bedrooms?: number;
        bathrooms?: number;
        description?: string;
        description_ar?: string;
      }>;
    }>;
  }) => {
    try {
      // 1. Update building info
      await updateBuildingMutation.mutateAsync(data.building);

      // 2. Sync floors and units
      const existingFloorIds = new Set(floors.map(f => f.id).filter(Boolean));
      const newFloorIds = new Set(data.floors.map(f => f.id).filter(Boolean) as string[]);
      
      // Delete floors that were removed
      for (const floor of floors) {
        if (floor.id && !newFloorIds.has(floor.id)) {
          await floorApi.delete(floor.id);
        }
      }

      // Process each floor
      for (const floorData of data.floors) {
        if (floorData.id) {
          // Update existing floor
          await floorApi.update(floorData.id, {
            floor_number: floorData.floor_number,
            name_ar: floorData.name_ar,
            total_units: floorData.total_units,
          });

          // Sync units for this floor
          const existingUnits = units.filter(u => u.floor_id === floorData.id);
          const existingUnitIds = new Set(existingUnits.map(u => u.id));
          const newUnitIds = new Set(floorData.units.map(u => u.id).filter(Boolean) as string[]);

          // Delete units that were removed
          for (const unit of existingUnits) {
            if (!newUnitIds.has(unit.id)) {
              await unitApi.delete(unit.id);
            }
          }

          // Update or create units
          for (const unitData of floorData.units) {
            if (unitData.id) {
              // Update existing unit
              await unitApi.update(unitData.id, {
                unit_number: unitData.unit_number,
                unit_type: unitData.unit_type,
                unit_type_ar: unitData.unit_type_ar,
                area_sqm: unitData.area_sqm,
                bedrooms: unitData.bedrooms,
                bathrooms: unitData.bathrooms,
                description: unitData.description,
                description_ar: unitData.description_ar,
              });
            } else {
              // Create new unit
              await unitApi.create({
                floor_id: floorData.id,
                building_id: buildingId,
                unit_number: unitData.unit_number,
                unit_type: unitData.unit_type,
                unit_type_ar: unitData.unit_type_ar,
                area_sqm: unitData.area_sqm,
                bedrooms: unitData.bedrooms,
                bathrooms: unitData.bathrooms,
                description: unitData.description,
                description_ar: unitData.description_ar,
              });
            }
          }
        } else {
          // Create new floor
          const newFloor = await floorApi.create({
            building_id: buildingId,
            floor_number: floorData.floor_number,
            name_ar: floorData.name_ar,
            total_units: floorData.total_units,
          });

          // Create units for new floor
          for (const unitData of floorData.units) {
            await unitApi.create({
              floor_id: newFloor.id,
              building_id: buildingId,
              unit_number: unitData.unit_number,
              unit_type: unitData.unit_type,
              unit_type_ar: unitData.unit_type_ar,
              area_sqm: unitData.area_sqm,
              bedrooms: unitData.bedrooms,
              bathrooms: unitData.bathrooms,
              description: unitData.description,
              description_ar: unitData.description_ar,
            });
          }
        }
      }

      // Invalidate all queries to refresh UI
      queryClient.invalidateQueries({ queryKey: ['building', buildingId] });
      queryClient.invalidateQueries({ queryKey: ['buildings'] });
      queryClient.invalidateQueries({ queryKey: ['floors', 'all'] });
      queryClient.invalidateQueries({ queryKey: ['units', 'all'] });
      queryClient.invalidateQueries({ queryKey: ['units', 'occupied'] });

      toast.success('تم تحديث المبنى بنجاح', {
        description: 'تم حفظ جميع التغييرات على المبنى والطوابق والوحدات',
      });
    } catch (error: any) {
      toast.error('فشل في تحديث المبنى', {
        description: error?.message || 'حدث خطأ غير متوقع',
      });
      throw error;
    }
  };

  const handleManageLease = (unit: Unit, lease: any) => {
    console.log('Manage lease for unit:', unit.id, 'lease:', lease.id);
    // TODO: Implement lease management
  };

  const handleRenterDetails = (renter: any) => {
    console.log('View renter details:', renter.id);
    // TODO: Implement renter details view
  };

  const handleMoreUnitActions = (unit: Unit) => {
    console.log('More actions for unit:', unit.id);
    // TODO: Implement more actions menu
  };

  const handleDeleteUnit = (unit: Unit) => {
    setUnitToDelete(unit);
  };

  const handleConfirmDeleteUnit = () => {
    if (unitToDelete) {
      deleteUnitMutation.mutate(unitToDelete.id);
      setUnitToDelete(null);
    }
  };

  const handleAddRenter = (unit: Unit) => {
    console.log('Add renter for unit:', unit.id);
    setSelectedUnit(unit);
    setShowRenterSelection(true);
  };

  const handleSelectRenter = (renter: any, unit: Unit) => {
    console.log('Selected renter:', renter.name, 'for unit:', unit.unit_number);
    setSelectedRenter(renter);
    setSelectedUnit(unit);
    setShowRenterSelection(false);
    setShowLeaseForm(true);
  };

  const handleFloorSettings = (floorId: string) => {
    const floor = building?.floors?.find(f => f.id === floorId);
    if (floor) {
      setSelectedFloor(floor);
      setShowFloorForm(true);
    }
  };

  const handleFloorFormSubmit = (floorData: any) => {
    if (selectedFloor) {
      // Update existing floor
      updateFloorMutation.mutate({
        id: selectedFloor.id,
        data: floorData
      });
    } else {
      // Create new floor
      createFloorMutation.mutate(floorData);
    }
  };

  if (isLoading) {
    return (
      <AdminLayout>
        <FullPageLoading />
      </AdminLayout>
    );
  }

  if (error) {
    return (
      <AdminLayout>
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-red-600 mb-4">خطأ في تحميل المبنى</h1>
            <p className="text-gray-600 mb-4">{error.message}</p>
            <Button onClick={() => router.back()}>
              العودة
            </Button>
          </div>
        </div>
      </AdminLayout>
    );
  }

  if (!building) {
    return (
      <AdminLayout>
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-600 mb-4">المبنى غير موجود</h1>
            <Button onClick={() => router.back()}>
              العودة
            </Button>
          </div>
      </div>
      </AdminLayout>
    );
  }

  const floors = building.floors || [];
  const units = floors.flatMap(floor => floor.units || []);
  
  // Deduplicate units by ID to prevent React key conflicts
  const uniqueUnits = units.filter((unit, index, self) => 
    index === self.findIndex(u => u.id === unit.id)
  );

  return (
    <AdminLayout>
      <div className="h-screen flex flex-col">
      {/* Header */}
        <div className="flex items-center gap-4 p-4 border-b border-gray-200 bg-white">
          <Button
            variant="outline"
            onClick={() => router.back()}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            العودة
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{building.name_ar}</h1>
          </div>
        </div>

        {/* Unified Building View */}
        <div className="flex-1 overflow-hidden">
          <UnifiedBuildingView
            building={building}
            floors={floors}
            units={uniqueUnits}
            onRefresh={() => {
              queryClient.invalidateQueries({ queryKey: ['building', buildingId] });
            }}
            onAddUnit={handleAddUnit}
            onBuildingSettings={() => setShowBuildingSettings(true)}
            onFloorSettings={handleFloorSettings}
            onViewUnitDetails={handleViewUnitDetails}
            onEditUnit={handleEditUnit}
            onMoreUnitActions={handleMoreUnitActions}
            onManageLease={handleManageLease}
            onRenterDetails={handleRenterDetails}
            onDeleteUnit={handleDeleteUnit}
          />
          </div>
          
        {/* Modals */}
        {showUnitDetails && selectedUnit && (() => {
          const { renter, lease } = getUnitDetails();
          return (
            <UnitDetailsModal
              unit={selectedUnit}
              renter={renter}
              lease={lease}
              isOpen={showUnitDetails}
              onClose={() => {
                setShowUnitDetails(false);
                setSelectedUnit(null);
              }}
              onManageLease={handleManageLease}
              onRenterDetails={handleRenterDetails}
            />
          );
        })()}

        {showUnitForm && (
          <UnitFormModal
            unit={selectedUnit || undefined}
            floors={building?.floors || []}
            selectedFloorId={selectedFloorId}
            isOpen={showUnitForm}
            onClose={() => {
              setShowUnitForm(false);
              setSelectedUnit(null);
              setSelectedFloorId(null);
            }}
            onSubmit={handleUnitFormSubmit}
            isLoading={updateUnitMutation.isPending || createUnitMutation.isPending}
          />
        )}

        {showBuildingSettings && building && (
          <BuildingSettingsModal
            building={building}
            floors={floors}
            units={uniqueUnits}
            isOpen={showBuildingSettings}
            onClose={() => setShowBuildingSettings(false)}
            onSubmit={handleBuildingSettingsSubmit}
            isLoading={updateBuildingMutation.isPending}
          />
        )}

        {/* Floor Form Modal */}
        {showFloorForm && building && (
          <FloorFormModal
            floor={selectedFloor || undefined}
            buildingId={buildingId}
            isOpen={showFloorForm}
            onClose={() => {
              setShowFloorForm(false);
              setSelectedFloor(null);
            }}
            onSubmit={handleFloorFormSubmit}
            isLoading={updateFloorMutation.isPending || createFloorMutation.isPending}
          />
        )}

        {/* Renter Selection Modal */}
        {showRenterSelection && selectedUnit && (
          <RenterSelectionModal
            unit={selectedUnit}
            isOpen={showRenterSelection}
            onClose={() => {
              setShowRenterSelection(false);
              setSelectedUnit(null);
            }}
            onSelectRenter={handleSelectRenter}
          />
        )}

        {/* Lease Form Modal */}
        {showLeaseForm && selectedUnit && selectedRenter && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">
                      إنشاء عقد إيجار جديد
                    </h2>
                    <p className="text-gray-600 mt-1">
                      {selectedRenter.name_ar || selectedRenter.name} ← الوحدة {selectedUnit.unit_number}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setShowLeaseForm(false);
                      setSelectedUnit(null);
                      setSelectedRenter(null);
                    }}
                  >
                    <X className="w-5 h-5" />
                  </Button>
                </div>
                
                <LeaseForm
                  unitId={selectedUnit.id}
                  renterId={selectedRenter.id}
                  onClose={() => {
                    setShowLeaseForm(false);
                    setSelectedUnit(null);
                    setSelectedRenter(null);
                  }}
                  onSuccess={async () => {
                    // Add a small delay to ensure backend transaction is complete
                    await new Promise(resolve => setTimeout(resolve, 500));
                    
                    // Refresh building data after successful lease creation
                    queryClient.invalidateQueries({ queryKey: ['building', buildingId] });
                    queryClient.invalidateQueries({ queryKey: ['units', 'occupied'] });
                    console.log('Lease created successfully!');
                  }}
                />
              </div>
            </div>
          </div>
        )}

        {/* Delete Unit Confirmation Dialog */}
        <ConfirmationDialog
          isOpen={!!unitToDelete}
          onClose={() => setUnitToDelete(null)}
          onConfirm={handleConfirmDeleteUnit}
          title="حذف الوحدة"
          description={unitToDelete ? `هل أنت متأكد من حذف الوحدة "${unitToDelete.unit_number}" بشكل دائم؟ لا يمكن التراجع عن هذا الإجراء.` : ''}
          confirmText="حذف"
          cancelText="إلغاء"
          variant="destructive"
          isLoading={deleteUnitMutation.isPending}
        />
      </div>
    </AdminLayout>
  );
}