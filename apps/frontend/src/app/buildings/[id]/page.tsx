'use client';

import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { buildingApi, unitApi, leaseApi, floorApi, renterApi, ownerApi, collectorApi, collectorSalaryApi, employeeApi } from '../../../lib/api';
import { Building, Floor, OccupiedUnit, Unit } from '../../../types';
import { Button } from '../../../components/ui/button';
import { FullPageLoading } from '../../../components/ui/UnifiedLoadingSystem';
import UnifiedBuildingView from '../../../components/building/UnifiedBuildingView';
import UnitDetailsModal from '../../../components/building/UnitDetailsModal';
import UnitFormModal from '../../../components/building/UnitFormModal';
import BuildingCreationWizard from '../../../components/building/BuildingCreationWizard';
import FloorFormModal from '../../../components/building/FloorFormModal';
import ConfirmationDialog from '../../../components/ui/confirmation-dialog';
import TenantProfileModal from '../../../components/building/TenantProfileModal';
import CancelLeaseModal from '../../../components/building/CancelLeaseModal';
import { useAssignTenantFlow } from '../../../hooks/useAssignTenantFlow';
import { toast } from 'sonner';
import { sortFloors, sortUnitsByNumber } from '../../../utils/floorSequenceUtils';

export default function BuildingDetailPage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const buildingId = params.id as string;
  const queryClient = useQueryClient();
  
  // Modal states
  const [showUnitDetails, setShowUnitDetails] = useState(false);
  const [showUnitForm, setShowUnitForm] = useState(false);
  const [showBuildingSettings, setShowBuildingSettings] = useState(false);
  const [showFloorForm, setShowFloorForm] = useState(false);
  const [selectedUnit, setSelectedUnit] = useState<Unit | null>(null);
  const [selectedFloorId, setSelectedFloorId] = useState<string | null>(null);
  const [selectedFloor, setSelectedFloor] = useState<Floor | null>(null);
  const [unitToDelete, setUnitToDelete] = useState<Unit | null>(null);
  const [returnToUnitDetails, setReturnToUnitDetails] = useState<Unit | null>(null);
  const [tenantProfileModal, setTenantProfileModal] = useState<{ renterId: string; leaseId: string } | null>(null);
  const [unitDetailsInitialState, setUnitDetailsInitialState] = useState<{
    tab?: 'payments' | 'complaints' | 'insurance';
    showTenantProfile?: boolean;
  } | null>(null);
  const [vacateConfirm, setVacateConfirm] = useState<{ unit: Unit; renterId: string; renterName: string } | null>(null);
  const [cancelLeaseModal, setCancelLeaseModal] = useState<{ leaseId: string; unitNumber: string; renterName: string } | null>(null);

  const assignFlow = useAssignTenantFlow(
    buildingId,
    () => queryClient.invalidateQueries({ queryKey: ['building', buildingId] })
  );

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
    setUnitDetailsInitialState(null);
    setShowUnitDetails(true);
  };

  const handleViewUnitDetailsWithOptions = (
    unit: Unit,
    options: { tab?: 'payments' | 'complaints' | 'insurance'; showTenantProfile?: boolean }
  ) => {
    setSelectedUnit(unit);
    setUnitDetailsInitialState(options);
    setShowUnitDetails(true);
  };

  const handleOpenTenantProfile = (renterId: string, leaseId: string) => {
    setTenantProfileModal({ renterId, leaseId });
  };

  // Apply URL params from notification panel navigation
  useEffect(() => {
    const unitId = searchParams.get('unitId');
    const unitNumber = searchParams.get('unitNumber');
    const tab = searchParams.get('tab') as 'payments' | 'complaints' | 'insurance' | null;
    const showTenantProfile = searchParams.get('showTenantProfile') === '1';
    const renterId = searchParams.get('renterId');
    const leaseId = searchParams.get('leaseId');

    if (!building || (!unitId && !unitNumber && !showTenantProfile)) return;

    const floors = building.floors || [];
    const units = floors.flatMap((f: any) => f.units || []);

    if (showTenantProfile && renterId && leaseId) {
      setTenantProfileModal({ renterId, leaseId });
      router.replace(`/buildings/${buildingId}`, { scroll: false });
      return;
    }

    const unit = unitId
      ? units.find((u: Unit) => u.id === unitId)
      : unitNumber
      ? units.find((u: Unit) => u.unit_number === unitNumber || u.unit_display_name === unitNumber)
      : null;

    if (unit) {
      setSelectedUnit(unit);
      setUnitDetailsInitialState({
        tab: tab && ['payments', 'complaints', 'insurance'].includes(tab) ? tab : undefined,
        showTenantProfile: showTenantProfile || undefined,
      });
      setShowUnitDetails(true);
    }

    router.replace(`/buildings/${buildingId}`, { scroll: false });
  }, [building, buildingId, searchParams, router]);

  // Get renter and lease data for the selected unit
  const getUnitDetails = () => {
    if (!selectedUnit) return { renter: undefined, lease: undefined };
    
    const leaseFromUnit = selectedUnit.lease as any;
    const occupiedUnitData = occupiedUnits.find(ou => 
      ou.id === selectedUnit.id || 
      ou.unit_id === selectedUnit.id
    );
    
    if (!occupiedUnitData && !leaseFromUnit) return { renter: undefined, lease: undefined };
    
    const ou: Partial<OccupiedUnit> = occupiedUnitData ?? {};
    const profilePicture =
      (ou as any).renter_profile_picture ??
      (leaseFromUnit?.renter?.profile_picture && leaseFromUnit?.renter?.profile_picture_mime_type
        ? `data:${leaseFromUnit.renter.profile_picture_mime_type};base64,${leaseFromUnit.renter.profile_picture}`
        : undefined);
    
    // Map the data to the expected format
    const lease = {
      id: ou.lease_id ?? leaseFromUnit?.id,
      unit_id: ou.id ?? selectedUnit.id,
      renter_id: ou.renter_id ?? leaseFromUnit?.renter?.id,
      building_id: buildingId,
      building_name_ar: building?.name_ar || building?.name || ou.building_name_ar || '',
      rent_amount: ou.rent_amount ?? leaseFromUnit?.rent_amount,
      rent_type: ou.rent_type ?? leaseFromUnit?.rent_type,
      rent_type_ar: ou.rent_type_ar ?? leaseFromUnit?.rent_type_ar,
      security_deposit: ou.security_deposit ?? leaseFromUnit?.security_deposit,
      insurance_amount: ou.insurance_amount ?? leaseFromUnit?.insurance_amount,
      services_fee: ou.services_fee ?? leaseFromUnit?.services_fee,
      lease_start_date: ou.lease_start_date ?? leaseFromUnit?.lease_start_date,
      lease_end_date: ou.lease_end_date ?? leaseFromUnit?.lease_end_date,
      payment_day: ou.payment_day ?? leaseFromUnit?.payment_day,
      status: ou.status ?? leaseFromUnit?.status,
      status_ar: ou.status_ar ?? leaseFromUnit?.status_ar,
      notes: ou.notes ?? leaseFromUnit?.notes,
      notes_ar: ou.notes_ar ?? leaseFromUnit?.notes_ar,
      contract_file: ou.contract_file ?? leaseFromUnit?.contract_file,
      created_at: ou.lease_created_at ?? leaseFromUnit?.created_at,
      updated_at: ou.lease_updated_at ?? leaseFromUnit?.updated_at,
    };
    
    const renter = {
      id: ou.renter_id ?? leaseFromUnit?.renter?.id,
      name: ou.renter_name ?? leaseFromUnit?.renter?.name,
      name_ar: ou.renter_name_ar ?? ou.renter_name ?? leaseFromUnit?.renter?.name,
      phone: ou.renter_phone ?? leaseFromUnit?.renter?.phone,
      profile_picture: profilePicture,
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
      
      const duplicate = (floor.units || []).some(
        (u) => u.unit_number.trim().toUpperCase() === (unitData.unit_number || '').trim().toUpperCase()
      );
      if (duplicate) {
        toast.error('خطأ', {
          description: `الوحدة ${unitData.unit_number} موجودة بالفعل في هذا الطابق`,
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
    owners?: Array<{ id?: string; name: string; phone?: string; username: string; password: string; national_id?: string; area_sqm: number; is_visible: boolean; documents?: any[] }>;
    collectors?: Array<{ type: string; collector_id?: string; name?: string; username?: string; monthly_salary?: number; phone?: string; password?: string; national_id?: string; documents?: any[] }>;
    employees?: Array<{ id?: string; name: string; name_ar?: string; national_id?: string; phone?: string; role: string; role_ar?: string; monthly_salary: number; documents?: any[] }>;
  }) => {
    try {
      // 1. Update building info
      await updateBuildingMutation.mutateAsync(data.building);

      // 2. Sync owners
      if (data.owners) {
        const ownersRes = await ownerApi.getAll();
        const linkedOwnerIds = new Set(
          (ownersRes || [])
            .flatMap((o: any) => (o.owner_buildings || []).map((ob: any) => ({ owner: o, ob })))
            .filter(({ ob }: any) => ob.building?.id === buildingId)
            .map(({ owner }: any) => owner.id)
        );
        const newOwnerIds = new Set(data.owners.filter(o => o.id).map(o => o.id as string));
        for (const ownerId of linkedOwnerIds) {
          if (!newOwnerIds.has(ownerId)) {
            await ownerApi.unlinkFromBuilding(ownerId, buildingId);
          }
        }
        for (const wo of data.owners) {
          if (wo.id) {
            await ownerApi.updateBuildingArea(wo.id, buildingId, wo.area_sqm, wo.is_visible);
          } else {
            const created = await ownerApi.create({
              name: wo.name,
              phone: wo.phone,
              username: wo.username,
              password: wo.password || 'changeme123',
              national_id: wo.national_id,
              documents: wo.documents?.length ? wo.documents : undefined,
            });
            await ownerApi.linkToBuilding(created.id, buildingId, wo.area_sqm, wo.is_visible);
          }
        }
      }

      // 3. Sync collectors
      if (data.collectors) {
        const collectorsRes = await collectorApi.getAll();
        const assignedCollectorIds = new Set(
          (collectorsRes || []).filter((c: any) => (c.buildings || []).some((b: any) => b.id === buildingId)).map((c: any) => c.id)
        );
        const newCollectorIds = new Set(
          data.collectors.map(c => c.type === 'existing' ? c.collector_id : null).filter(Boolean) as string[]
        );
        for (const cid of assignedCollectorIds) {
          if (!newCollectorIds.has(cid)) {
            await collectorApi.unassignBuilding(cid, buildingId);
          }
        }
        for (const wc of data.collectors) {
          if (wc.type === 'existing' && wc.collector_id) {
            const currentIds = (await collectorApi.getById(wc.collector_id))?.buildings?.map((b: any) => b.id) || [];
            if (!currentIds.includes(buildingId)) {
              await collectorApi.assignBuildings(wc.collector_id, [...currentIds, buildingId]);
            }
            if (wc.monthly_salary != null && wc.monthly_salary > 0) {
              await collectorSalaryApi.setCollectorBuildingSalary(wc.collector_id, buildingId, wc.monthly_salary);
            }
          } else if (wc.type === 'new') {
            const created = await collectorApi.create({
              name: (wc as any).name,
              phone: (wc as any).phone,
              username: (wc as any).username,
              password: (wc as any).password || 'changeme123',
              national_id: (wc as any).national_id,
              documents: (wc as any).documents?.length ? (wc as any).documents : undefined,
            });
            await collectorApi.assignBuildings(created.id, [buildingId]);
            if ((wc as any).monthly_salary && (wc as any).monthly_salary > 0) {
              await collectorSalaryApi.setCollectorBuildingSalary(created.id, buildingId, (wc as any).monthly_salary);
            }
          }
        }
      }

      // 4. Sync employees
      if (data.employees) {
        const employeesRes = await employeeApi.list({ building_id: buildingId });
        const assignedEmployeeIds = new Set((employeesRes || []).map((e: any) => e.id));
        const newEmployeeIds = new Set(data.employees.filter(e => e.id).map(e => e.id as string));
        for (const eid of assignedEmployeeIds) {
          if (!newEmployeeIds.has(eid)) {
            await employeeApi.removeAssignment(eid, buildingId);
          }
        }
        for (const we of data.employees) {
          if (we.id) {
            await employeeApi.updateAssignment(we.id, buildingId, { monthly_salary: we.monthly_salary });
          } else {
            const created = await employeeApi.create({
              name: we.name,
              name_ar: we.name_ar,
              national_id: we.national_id,
              phone: we.phone,
              documents: we.documents?.length ? we.documents : undefined,
              role: we.role,
              role_ar: we.role_ar,
            });
            await employeeApi.assignToBuilding(created.id, { building_id: buildingId, monthly_salary: we.monthly_salary });
          }
        }
      }

      // 5. Sync floors and units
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
      queryClient.invalidateQueries({ queryKey: ['owners'] });
      queryClient.invalidateQueries({ queryKey: ['collectors'] });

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

  const vacateRenterMutation = useMutation({
    mutationFn: (renterId: string) => renterApi.delete(renterId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['building', buildingId] });
      queryClient.invalidateQueries({ queryKey: ['units', 'occupied'] });
      queryClient.invalidateQueries({ queryKey: ['renters'] });
      toast.success('تم فسح الوحدة', { description: 'تم تحديد العقد كمفسوخ وتحرير الوحدة' });
      setVacateConfirm(null);
    },
    onError: () => {
      toast.error('فشل في فسح الوحدة');
      setVacateConfirm(null);
    },
  });

  const handleVacateUnit = (unit: Unit, renterId: string, renterName: string) => {
    setVacateConfirm({ unit, renterId, renterName });
  };

  const handleRenewLease = (unit: Unit, renterId: string, leaseId: string) => {
    setTenantProfileModal({ renterId, leaseId });
  };

  const handleCancelLease = (unit: Unit, leaseId: string, renterId: string, renterName: string) => {
    setCancelLeaseModal({
      leaseId,
      unitNumber: unit.unit_display_name || unit.unit_number,
      renterName,
    });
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
      <div className="min-h-screen bg-[#F8F9FB]" dir="rtl">
        <FullPageLoading />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#F8F9FB] flex items-center justify-center" dir="rtl">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-4">خطأ في تحميل المبنى</h1>
          <p className="text-slate-500 mb-6">{error.message}</p>
          <Button onClick={() => router.back()} variant="outline">العودة</Button>
        </div>
      </div>
    );
  }

  if (!building) {
    return (
      <div className="min-h-screen bg-[#F8F9FB] flex items-center justify-center" dir="rtl">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-slate-400 mb-4">المبنى غير موجود</h1>
          <Button onClick={() => router.back()} variant="outline">العودة</Button>
        </div>
      </div>
    );
  }

  const floors = sortFloors(building.floors || []).map((floor) => ({
    ...floor,
    units: sortUnitsByNumber(floor.units || []),
  }));
  const units = floors.flatMap((floor) => floor.units || []);
  
  // Deduplicate units by ID to prevent React key conflicts
  const uniqueUnits = units.filter((unit, index, self) => 
    index === self.findIndex(u => u.id === unit.id)
  );

  return (
    <div className="h-screen flex flex-col bg-[#F8F9FB] overflow-hidden" dir="rtl">
      <UnifiedBuildingView
        building={building}
        floors={floors}
        units={uniqueUnits}
        buildingId={buildingId}
        assignFlow={assignFlow}
        onBack={() => {
          if (typeof document !== 'undefined' && 'startViewTransition' in document) {
            (document as Document & { startViewTransition: (cb: () => Promise<void> | void) => void }).startViewTransition(() => {
              return new Promise<void>((resolve) => {
                let done = false;
                const finish = () => {
                  if (done) return;
                  done = true;
                  window.removeEventListener('popstate', onPopState);
                  resolve();
                };
                const onPopState = () => finish();
                window.addEventListener('popstate', onPopState);
                router.back();
                setTimeout(finish, 500);
              });
            });
          } else {
            router.back();
          }
        }}
        onRefresh={() => queryClient.invalidateQueries({ queryKey: ['building', buildingId] })}
        onAddUnit={handleAddUnit}
        onBuildingSettings={() => setShowBuildingSettings(true)}
        onFloorSettings={handleFloorSettings}
        onViewUnitDetails={handleViewUnitDetails}
        onViewUnitDetailsWithOptions={handleViewUnitDetailsWithOptions}
        onOpenTenantProfile={handleOpenTenantProfile}
        onEditUnit={handleEditUnit}
        onMoreUnitActions={handleMoreUnitActions}
        onManageLease={handleManageLease}
        onRenterDetails={handleRenterDetails}
        onDeleteUnit={handleDeleteUnit}
        onVacateUnit={handleVacateUnit}
        onRenewLease={handleRenewLease}
        onCancelLease={handleCancelLease}
        onAssignFlowModalClosed={() => {
          if (returnToUnitDetails) {
            setSelectedUnit(returnToUnitDetails);
            setShowUnitDetails(true);
            setReturnToUnitDetails(null);
          }
        }}
        onAssignFlowLeaseSuccess={() => setReturnToUnitDetails(null)}
      />

      {/* Modals */}
        {showUnitDetails && selectedUnit && (() => {
          const { renter, lease } = getUnitDetails();
          const isPendingLease = assignFlow.pendingLease?.unitId === selectedUnit.id;
          const unitWithBuilding = {
            ...selectedUnit,
            building_name_ar: building?.name_ar || building?.name || '',
          };
          return (
            <UnitDetailsModal
              unit={unitWithBuilding}
              renter={renter}
              lease={lease}
              isOpen={showUnitDetails}
              onClose={() => {
                setShowUnitDetails(false);
                setSelectedUnit(null);
                setUnitDetailsInitialState(null);
              }}
              onManageLease={handleManageLease}
              onRenterDetails={handleRenterDetails}
              isPendingLease={isPendingLease}
              pendingRenterName={isPendingLease ? assignFlow.pendingLease?.renterName : undefined}
              onCreateLease={isPendingLease ? () => {
                setReturnToUnitDetails(selectedUnit);
                setShowUnitDetails(false);
                setSelectedUnit(null);
                assignFlow.handleCompleteLease(selectedUnit);
              } : undefined}
              onEditRenter={isPendingLease ? () => {
                setReturnToUnitDetails(selectedUnit);
                setShowUnitDetails(false);
                setSelectedUnit(null);
                assignFlow.handleEditTenant(selectedUnit);
              } : undefined}
              onAddRenter={() => {
                setReturnToUnitDetails(selectedUnit);
                setShowUnitDetails(false);
                setSelectedUnit(null);
                assignFlow.handleAddRenter(selectedUnit);
              }}
              initialActiveTab={unitDetailsInitialState?.tab}
              initialShowTenantProfile={unitDetailsInitialState?.showTenantProfile}
            />
          );
        })()}

        {showUnitForm && (
          <UnitFormModal
            key={selectedUnit?.id ?? `new-${selectedFloorId ?? 'none'}`}
            unit={selectedUnit || undefined}
            floors={floors}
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
          <BuildingCreationWizard
            onClose={() => setShowBuildingSettings(false)}
            onSuccess={() => {
              setShowBuildingSettings(false);
              queryClient.invalidateQueries({ queryKey: ['building', buildingId] });
            }}
            initialData={{ buildingId: building.id, building }}
            onSubmitEdit={handleBuildingSettingsSubmit}
          />
        )}

        {/* Floor Form Modal */}
        {showFloorForm && building && (
          <FloorFormModal
            floor={selectedFloor || undefined}
            buildingId={buildingId}
            existingFloors={building.floors || []}
            isOpen={showFloorForm}
            onClose={() => {
              setShowFloorForm(false);
              setSelectedFloor(null);
            }}
            onSubmit={handleFloorFormSubmit}
            isLoading={updateFloorMutation.isPending || createFloorMutation.isPending}
          />
        )}

        {/* Delete Unit Confirmation Dialog */}
        <ConfirmationDialog
          isOpen={!!unitToDelete}
          onClose={() => setUnitToDelete(null)}
          onConfirm={handleConfirmDeleteUnit}
          title="حذف الوحدة"
          description={
            unitToDelete
              ? (() => {
                  const hasActiveLease =
                    (unitToDelete.lease?.status === 'active' ||
                      unitToDelete.lease?.status === 'renewed') ||
                    occupiedUnits.some(
                      (ou) => ou.id === unitToDelete!.id || ou.unit_id === unitToDelete!.id
                    );
                  return hasActiveLease
                    ? `سيتم إلغاء عقد المستأجر وتحديد حالته كـ "عقد مفسوخ"، ثم حذف الوحدة "${unitToDelete.unit_number}" بشكل دائم. لا يمكن التراجع عن هذا الإجراء.`
                    : `هل أنت متأكد من حذف الوحدة "${unitToDelete.unit_number}" بشكل دائم؟ لا يمكن التراجع عن هذا الإجراء.`;
                })()
              : ''
          }
          confirmText="حذف"
          cancelText="إلغاء"
          variant="destructive"
          isLoading={deleteUnitMutation.isPending}
        />

        {/* Vacate Unit Confirmation Dialog */}
        <ConfirmationDialog
          isOpen={!!vacateConfirm}
          onClose={() => setVacateConfirm(null)}
          onConfirm={() => vacateConfirm && vacateRenterMutation.mutate(vacateConfirm.renterId)}
          title="فسح الوحدة"
          description={vacateConfirm ? `سيتم تحديد عقد "${vacateConfirm.renterName}" كـ "عقد مفسوخ" وتحرير الوحدة فوراً. سيتم الاحتفاظ ببيانات المستأجر لمدة 60 يوماً.` : ''}
          confirmText="فسح الوحدة"
          cancelText="إلغاء"
          variant="destructive"
          isLoading={vacateRenterMutation.isPending}
        />

        {/* Tenant Profile Modal — opened in edit mode for lease renewal */}
        {tenantProfileModal && (
          <TenantProfileModal
            renterId={tenantProfileModal.renterId}
            leaseId={tenantProfileModal.leaseId}
            initialEditMode
            onClose={() => {
              setTenantProfileModal(null);
              queryClient.invalidateQueries({ queryKey: ['building', buildingId] });
              queryClient.invalidateQueries({ queryKey: ['units', 'occupied'] });
            }}
          />
        )}

        {/* Cancel Lease Modal */}
        {cancelLeaseModal && (
          <CancelLeaseModal
            isOpen={!!cancelLeaseModal}
            onClose={() => setCancelLeaseModal(null)}
            leaseId={cancelLeaseModal.leaseId}
            unitNumber={cancelLeaseModal.unitNumber}
            renterName={cancelLeaseModal.renterName}
            onSuccess={() => {
              setCancelLeaseModal(null);
              queryClient.invalidateQueries({ queryKey: ['building', buildingId] });
              queryClient.invalidateQueries({ queryKey: ['units', 'occupied'] });
              queryClient.invalidateQueries({ queryKey: ['renters'] });
            }}
          />
        )}
    </div>
  );
}