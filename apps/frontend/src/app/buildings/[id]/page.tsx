'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams, useRouter } from 'next/navigation';
import { buildingApi, unitApi, leaseApi } from '../../../lib/api';
import { Building, Floor, Unit } from '../../../types';
import { Button } from '../../../components/ui/button';
import AdminLayout from '../../../components/layout/AdminLayout';
import { FullPageLoading } from '../../../components/ui/loading-spinner';
import UnifiedBuildingView from '../../../components/building/UnifiedBuildingView';
import UnitDetailsModal from '../../../components/building/UnitDetailsModal';
import UnitFormModal from '../../../components/building/UnitFormModal';
import BuildingSettingsModal from '../../../components/building/BuildingSettingsModal';
import RenterSelectionModal from '../../../components/building/RenterSelectionModal';
import LeaseForm from '../../../components/forms/LeaseForm';
import { ArrowLeft, X } from 'lucide-react';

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
  const [selectedUnit, setSelectedUnit] = useState<Unit | null>(null);
  const [selectedRenter, setSelectedRenter] = useState<any>(null);
  const [selectedFloorId, setSelectedFloorId] = useState<string | null>(null);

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

  // Update unit mutation
  const updateUnitMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Unit> }) => 
      unitApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['building', buildingId] });
      setShowUnitForm(false);
      setSelectedUnit(null);
    },
  });

  // Update building mutation
  const updateBuildingMutation = useMutation({
    mutationFn: (data: Partial<Building>) => 
      buildingApi.update(buildingId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['building', buildingId] });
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
      console.log('Create new unit:', unitData, 'for floor:', selectedFloorId);
      // TODO: Implement create unit functionality
    }
  };

  const handleBuildingSettingsSubmit = (buildingData: Partial<Building>) => {
    updateBuildingMutation.mutate(buildingData);
  };

  const handleManageLease = (unit: Unit, lease: any) => {
    console.log('Manage lease for unit:', unit.id, 'lease:', lease.id);
    // TODO: Implement lease management
  };

  const handlePaymentRecords = (unit: Unit, lease: any) => {
    console.log('View payment records for unit:', unit.id, 'lease:', lease.id);
    // TODO: Implement payment records view
  };

  const handleRenterDetails = (renter: any) => {
    console.log('View renter details:', renter.id);
    // TODO: Implement renter details view
  };

  const handleMoreUnitActions = (unit: Unit) => {
    console.log('More actions for unit:', unit.id);
    // TODO: Implement more actions menu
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
    console.log('Floor settings for floor:', floorId);
    // TODO: Implement floor settings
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
            <p className="text-gray-600">{building.name}</p>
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
            onPaymentRecords={handlePaymentRecords}
            onRenterDetails={handleRenterDetails}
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
              onPaymentRecords={handlePaymentRecords}
              onRenterDetails={handleRenterDetails}
            />
          );
        })()}

        {showUnitForm && (
          <UnitFormModal
            unit={selectedUnit || undefined}
            isOpen={showUnitForm}
            onClose={() => {
              setShowUnitForm(false);
              setSelectedUnit(null);
              setSelectedFloorId(null);
            }}
            onSubmit={handleUnitFormSubmit}
            isLoading={updateUnitMutation.isPending}
          />
        )}

        {showBuildingSettings && building && (
          <BuildingSettingsModal
            building={building}
            isOpen={showBuildingSettings}
            onClose={() => setShowBuildingSettings(false)}
            onSubmit={handleBuildingSettingsSubmit}
            isLoading={updateBuildingMutation.isPending}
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
      </div>
    </AdminLayout>
  );
}