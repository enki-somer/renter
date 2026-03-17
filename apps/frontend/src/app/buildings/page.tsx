'use client';

import React, { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { Building, Floor, Unit, BuildingFormData, BuildingWithFloors } from '../../types';
import { buildingApi, floorApi, unitApi, leaseApi, ownerApi, collectorApi, collectorSalaryApi, employeeApi } from '../../lib/api';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Input } from '../../components/ui/input';
import { Building2, Search } from 'lucide-react';
import AdminLayout from '../../components/layout/AdminLayout';
import BuildingCreationWizard from '../../components/building/BuildingCreationWizard';
import ConfirmationDialog from '../../components/ui/confirmation-dialog';
import { useConfirm } from '../../hooks/useConfirm';
import { toast } from 'sonner';
import BuildingsHeroSection from '../../components/building/BuildingsHeroSection';
import BuildingCardModern from '../../components/building/BuildingCardModern';
import BuildingContractPreviewModal from '../../components/building/BuildingContractPreviewModal';
import EmptyState from '../../components/building/EmptyState';
import { SkeletonGrid } from '../../components/ui/UnifiedLoadingSystem';
import { 
  BuildingFilters, 
  BuildingSortOption, 
  BuildingWithStats, 
  filterBuildings, 
  sortBuildings 
} from '../../utils/buildingFilters';
import { useBuildingUnreadCounts } from '../../hooks/useBuildingUnreadCounts';

export default function BuildingsPage() {
  const router = useRouter();
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showWizard, setShowWizard] = useState(false);
  const [contractPreviewBuilding, setContractPreviewBuilding] = useState<Building | null>(null);
  const [editingBuilding, setEditingBuilding] = useState<Building | null>(null);
  const [editingBuildingDetails, setEditingBuildingDetails] = useState<BuildingWithFloors | null>(null);
  const [editingBuildingFloors, setEditingBuildingFloors] = useState<Floor[]>([]);
  const [editingBuildingUnits, setEditingBuildingUnits] = useState<Unit[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [filters, setFilters] = useState<BuildingFilters>({});
  const [sortOption, setSortOption] = useState<BuildingSortOption>({ field: 'name_ar', order: 'asc' });
  const [formData, setFormData] = useState<BuildingFormData>({
    name_ar: '',
    address_ar: '',
    total_floors: 1,
    description_ar: '',
  });

  const queryClient = useQueryClient();
  const confirm = useConfirm();

  // Fetch buildings
  const { data: buildings, isLoading, error } = useQuery({
    queryKey: ['buildings'],
    queryFn: buildingApi.getAll,
  });

  // Fetch occupied units for accurate statistics
  const { data: occupiedUnits = [] } = useQuery({
    queryKey: ['units', 'occupied'],
    queryFn: leaseApi.getOccupiedUnits,
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: false,
  });

  // Fetch all floors for buildings
  const { data: allFloors = [] } = useQuery({
    queryKey: ['floors', 'all'],
    queryFn: async () => {
      if (!buildings?.length) return [];
      
      // Fetch floors for all buildings
      const floorsPromises = buildings.map(building => 
        floorApi.getByBuildingId(building.id)
      );
      const floorsArrays = await Promise.all(floorsPromises);
      return floorsArrays.flat();
    },
    enabled: !!buildings?.length,
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: false,
  });

  // Fetch all units for buildings
  const { data: allUnits = [] } = useQuery({
    queryKey: ['units', 'all'],
    queryFn: async () => {
      if (!allFloors?.length) return [];
      
      // Fetch units for all floors
      const unitsPromises = allFloors.map(floor => 
        unitApi.getByFloorId(floor.id)
      );
      const unitsArrays = await Promise.all(unitsPromises);
      return unitsArrays.flat();
    },
    enabled: !!allFloors?.length,
    staleTime: 0,
  });

  const floorToBuilding = useMemo(() => {
    const m = new Map<string, string>();
    for (const f of allFloors) m.set(f.id, f.building_id);
    return m;
  }, [allFloors]);

  const buildingUnreadCounts = useBuildingUnreadCounts({
    buildings: buildings ?? [],
    units: allUnits,
    occupiedUnits,
    floorToBuilding,
  });

  // Filter and sort buildings based on search term, filters, and sort option
  const filteredBuildings = useMemo(() => {
    if (!buildings) return [];
    
    // First apply search term filter
    let searchFilteredBuildings = buildings;
    if (searchTerm.trim()) {
      const searchLower = searchTerm.toLowerCase();
      searchFilteredBuildings = buildings.filter(building => 
        building.name_ar.toLowerCase().includes(searchLower) ||
        (building.address_ar && building.address_ar.toLowerCase().includes(searchLower))
      );
    }

    // Convert buildings to BuildingWithStats format
    const buildingsWithStats: BuildingWithStats[] = searchFilteredBuildings.map(building => {
      // Get units for this building
      const buildingUnits = allUnits.filter(unit => unit.building_id === building.id);
      const buildingOccupiedUnits = occupiedUnits.filter(ou => 
        buildingUnits.some(unit => unit.id === ou.id)
      );
      
      // Calculate real statistics
      const totalUnits = buildingUnits.length;
      const occupiedUnitsCount = buildingOccupiedUnits.length;
      const occupancyRate = totalUnits > 0 ? (occupiedUnitsCount / totalUnits) * 100 : 0;
      
      // Calculate real monthly revenue
      const monthlyRevenue = buildingOccupiedUnits.reduce((total, unit) => {
        const monthlyAmount = unit.rent_type === 'annual' 
          ? unit.rent_amount / 12 
          : unit.rent_amount;
        return total + monthlyAmount;
      }, 0);
      
      return {
        ...building,
        stats: {
          totalUnits,
          occupiedUnits: occupiedUnitsCount,
          monthlyRevenue,
          occupancyRate: Math.round(occupancyRate)
        }
      };
    });

    // Apply advanced filters
    const filteredBuildings = filterBuildings(buildingsWithStats, filters);

    // Apply sorting
    const sortedBuildings = sortBuildings(filteredBuildings, sortOption);

    return sortedBuildings;
  }, [buildings, searchTerm, filters, sortOption, allUnits, occupiedUnits]);

  const resetForm = () => {
    setFormData({
      name_ar: '',
      address_ar: '',
      total_floors: 1,
      description_ar: '',
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const submitData = {
      ...formData,
      total_floors: Number(formData.total_floors),
    };

    if (editingBuilding) {
      updateMutation.mutate({ id: editingBuilding.id, data: submitData });
    } else {
      createMutation.mutate(submitData);
    }
  };

  const handleEdit = async (building: Building) => {
    setEditingBuilding(building);
    setShowCreateForm(false);

    try {
      const buildingDetails = await buildingApi.getWithDetails(building.id);
      setEditingBuildingDetails(buildingDetails);
      setEditingBuildingFloors(buildingDetails.floors || []);
      setEditingBuildingUnits(buildingDetails.floors?.flatMap(f => f.units || []) || []);
      setShowWizard(true);
    } catch (error) {
      toast.error('فشل في تحميل بيانات المبنى', {
        description: 'يرجى المحاولة مرة أخرى',
      });
    }
  };

  const handleDelete = async (buildingId: string) => {
    const confirmed = await confirm.confirm({
      title: 'تأكيد حذف المبنى',
      description: 'هل أنت متأكد من حذف هذا المبنى؟ سيتم حذف جميع الطوابق والوحدات المرتبطة به. لا يمكن التراجع عن هذا الإجراء.',
      confirmText: 'حذف المبنى',
      cancelText: 'إلغاء',
      variant: 'destructive',
    });

    if (confirmed) {
      deleteMutation.mutate(buildingId);
    }
  };

  const handleBuildingEditSubmit = async (data: {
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
    if (!editingBuilding) return;
    const buildingId = editingBuilding.id;

    try {
      // Update building
      await buildingApi.update(buildingId, data.building);

      // Sync owners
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

      // Sync collectors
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
            const currentCollector = await collectorApi.getById(wc.collector_id);
            const currentIds = currentCollector?.buildings?.map((b: any) => b.id) || [];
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

      // Sync employees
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

      // Sync floors and units (same logic as building detail page)
      const existingFloorIds = new Set(editingBuildingFloors.map(f => f.id).filter(Boolean));
      const newFloorIds = new Set(data.floors.map(f => f.id).filter(Boolean) as string[]);
      
      // Delete removed floors
      for (const floor of editingBuildingFloors) {
        if (floor.id && !newFloorIds.has(floor.id)) {
          await floorApi.delete(floor.id);
        }
      }

      // Process floors
      for (const floorData of data.floors) {
        if (floorData.id) {
          await floorApi.update(floorData.id, {
            floor_number: floorData.floor_number,
            name_ar: floorData.name_ar,
            total_units: floorData.total_units,
          });

          const existingUnits = editingBuildingUnits.filter(u => u.floor_id === floorData.id);
          const newUnitIds = new Set(floorData.units.map(u => u.id).filter(Boolean) as string[]);

          for (const unit of existingUnits) {
            if (!newUnitIds.has(unit.id)) {
              await unitApi.delete(unit.id);
            }
          }

          for (const unitData of floorData.units) {
            if (unitData.id) {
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
              await unitApi.create({
                floor_id: floorData.id,
                building_id: editingBuilding.id,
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
          const newFloor = await floorApi.create({
            building_id: editingBuilding.id,
            floor_number: floorData.floor_number,
            name_ar: floorData.name_ar,
            total_units: floorData.total_units,
          });

          for (const unitData of floorData.units) {
            await unitApi.create({
              floor_id: newFloor.id,
              building_id: editingBuilding.id,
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

      queryClient.invalidateQueries({ queryKey: ['buildings'] });
      queryClient.invalidateQueries({ queryKey: ['floors', 'all'] });
      queryClient.invalidateQueries({ queryKey: ['units', 'all'] });
      queryClient.invalidateQueries({ queryKey: ['units', 'occupied'] });
      queryClient.invalidateQueries({ queryKey: ['owners'] });
      queryClient.invalidateQueries({ queryKey: ['collectors'] });

      setShowWizard(false);
      setEditingBuilding(null);
      setEditingBuildingDetails(null);
      setEditingBuildingFloors([]);
      setEditingBuildingUnits([]);

      toast.success('تم تحديث المبنى بنجاح', {
        description: 'تم حفظ جميع التغييرات',
      });
    } catch (error: any) {
      toast.error('فشل في تحديث المبنى', {
        description: error?.message || 'حدث خطأ غير متوقع',
      });
    }
  };

  const handleCancel = () => {
    setShowCreateForm(false);
    setEditingBuilding(null);
    setEditingBuildingFloors([]);
    setEditingBuildingUnits([]);
    resetForm();
  };

  // Create building mutation
  const createMutation = useMutation({
    mutationFn: buildingApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['buildings'] });
      setShowCreateForm(false);
      resetForm();
      toast.success('تم إنشاء المبنى بنجاح', {
        description: 'تم إضافة المبنى الجديد إلى النظام',
      });
    },
    onError: (error: Error) => {
      toast.error('فشل في إنشاء المبنى', {
        description: error?.message || 'حدث خطأ غير متوقع',
      });
    },
  });

  // Update building mutation
  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Building> }) => buildingApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['buildings'] });
      queryClient.invalidateQueries({ queryKey: ['floors', 'all'] });
      queryClient.invalidateQueries({ queryKey: ['units', 'all'] });
      queryClient.invalidateQueries({ queryKey: ['units', 'occupied'] });
      setEditingBuilding(null);
      resetForm();
      toast.success('تم تحديث المبنى بنجاح', {
        description: 'تم حفظ التغييرات على بيانات المبنى',
      });
    },
    onError: (error: Error) => {
      toast.error('فشل في تحديث المبنى', {
        description: error?.message || 'حدث خطأ غير متوقع',
      });
    },
  });

  // Delete building mutation
  const deleteMutation = useMutation({
    mutationFn: buildingApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['buildings'] });
      toast.success('تم حذف المبنى بنجاح', {
        description: 'تم حذف المبنى وجميع البيانات المرتبطة به',
      });
    },
    onError: (error: Error) => {
      toast.error('فشل في حذف المبنى', {
        description: error?.message || 'حدث خطأ غير متوقع',
      });
    },
  });

  // Show loading spinner while fetching buildings
  if (isLoading) {
    return (
      <AdminLayout>
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
          {/* Hero Section Skeleton */}
          <div className="relative overflow-hidden">
            <div className="absolute inset-0 gradient-hero" />
            <div className="relative z-10 px-6 py-8">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                <div className="text-white">
                  <div className="h-12 skeleton rounded-lg mb-2 w-64" />
                  <div className="h-6 skeleton rounded-lg w-80" />
                </div>
                <div className="flex items-center gap-3">
                  <div className="h-10 skeleton rounded-lg w-20" />
                  <div className="h-10 skeleton rounded-lg w-20" />
                </div>
              </div>
            </div>
          </div>
          
          {/* Content Skeleton */}
          <div className="px-6 py-8">
            <SkeletonGrid count={6} />
          </div>
        </div>
      </AdminLayout>
    );
  }

  // Show error state
  if (error) {
    return (
      <AdminLayout>
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
          <Card className="glass-card p-8 text-center max-w-md mx-auto">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Building2 className="w-8 h-8 text-red-600" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">خطأ في تحميل المباني</h2>
            <p className="text-gray-600 mb-4">{error.message}</p>
            <Button onClick={() => window.location.reload()}>
              إعادة المحاولة
            </Button>
          </Card>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
        {/* Hero Section */}
        <BuildingsHeroSection
          buildings={buildings || []}
          occupiedUnits={occupiedUnits}
          allUnits={allUnits}
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          onCreateBuilding={() => setShowWizard(true)}
          filters={filters}
          onFiltersChange={setFilters}
        />

        {/* Main Content */}
        <div className="px-6 py-8">
          {filteredBuildings.length === 0 && buildings?.length === 0 ? (
            // Empty State
            <EmptyState
              onCreateBuilding={() => setShowCreateForm(true)}
              onShowWizard={() => setShowWizard(true)}
            />
          ) : filteredBuildings.length === 0 ? (
            // No Search Results
            <div className="flex flex-col items-center justify-center py-16">
              <Card className="glass-card p-8 text-center max-w-md mx-auto">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Search className="w-8 h-8 text-gray-400" />
                </div>
                <h2 className="text-xl font-bold text-gray-900 mb-2">لا توجد نتائج</h2>
                <p className="text-gray-600 mb-4">
                  لم يتم العثور على مباني تطابق المعايير المحددة
                </p>
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setSearchTerm('');
                    setFilters({});
                    setSortOption({ field: 'name_ar', order: 'asc' });
                  }}
                >
                  مسح الفلاتر
                </Button>
              </Card>
            </div>
          ) : (
            // Buildings Grid
            <div className={`grid gap-6 ${
              viewMode === 'grid' 
                ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' 
                : 'grid-cols-1 max-w-4xl mx-auto'
            }`}>
              {filteredBuildings.map((building, index) => (
                <BuildingCardModern
                  key={building.id}
                  building={building}
                  index={index}
                  stats={building.stats}
                  hasUnreadNotifications={(buildingUnreadCounts.get(building.id) ?? 0) > 0}
                  onView={(building) => window.location.href = `/buildings/${building.id}`}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                  onContractPreview={(b) => setContractPreviewBuilding(b)}
                />
              ))}
            </div>
          )}
        </div>

        {/* Create/Edit Form Modal */}
        {showCreateForm ? (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <Card className="glass-card max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <CardHeader>
                <CardTitle>
                  إضافة مبنى جديد
                </CardTitle>
                <CardDescription>
                  أدخل بيانات المبنى الجديد
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input
                      label="اسم المبنى (عربي)"
                      value={formData.name_ar}
                      onChange={(e) => setFormData({ ...formData, name_ar: e.target.value })}
                      required
                      placeholder="أدخل اسم المبنى بالعربية"
                    />
                    <Input
                      label="العنوان (عربي)"
                      value={formData.address_ar}
                      onChange={(e) => setFormData({ ...formData, address_ar: e.target.value })}
                      placeholder="أدخل عنوان المبنى بالعربية"
                    />
                    <Input
                      label="عدد الطوابق"
                      type="number"
                      min="1"
                      value={formData.total_floors}
                      onChange={(e) => setFormData({ ...formData, total_floors: parseInt(e.target.value) || 1 })}
                      required
                    />
                    <div></div>
                    <Input
                      label="الوصف (عربي)"
                      value={formData.description_ar}
                      onChange={(e) => setFormData({ ...formData, description_ar: e.target.value })}
                      placeholder="وصف المبنى بالعربية (اختياري)"
                    />
                  </div>
                  <div className="flex gap-3 pt-4">
                    <Button 
                      type="submit" 
                      loading={createMutation.isPending}
                    >
                      إضافة المبنى
                    </Button>
                    <Button type="button" variant="outline" onClick={handleCancel}>
                      إلغاء
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>
        ) : null}

        {/* Building Creation Wizard */}
        {showWizard && (
          <BuildingCreationWizard
            onClose={() => {
              setShowWizard(false);
              setEditingBuilding(null);
              setEditingBuildingDetails(null);
              setEditingBuildingFloors([]);
              setEditingBuildingUnits([]);
            }}
            onSuccess={() => {
              setShowWizard(false);
              setEditingBuilding(null);
              setEditingBuildingDetails(null);
              setEditingBuildingFloors([]);
              setEditingBuildingUnits([]);
              queryClient.invalidateQueries({ queryKey: ['buildings'] });
              if (!editingBuilding) router.push('/buildings');
            }}
            initialData={
              editingBuilding && editingBuildingDetails
                ? { buildingId: editingBuilding.id, building: editingBuildingDetails }
                : undefined
            }
            onSubmitEdit={editingBuilding ? handleBuildingEditSubmit : undefined}
          />
        )}

        {/* Building Contract Preview Modal */}
        {contractPreviewBuilding && (
          <BuildingContractPreviewModal
            building={contractPreviewBuilding}
            onClose={() => setContractPreviewBuilding(null)}
          />
        )}

        {/* Confirmation Dialog */}
        <ConfirmationDialog
          isOpen={confirm.isOpen}
          onClose={confirm.onCancel}
          onConfirm={confirm.onConfirm}
          title={confirm.title}
          description={confirm.description}
          confirmText={confirm.confirmText}
          cancelText={confirm.cancelText}
          variant={confirm.variant}
          isLoading={deleteMutation.isPending}
        />
      </div>
    </AdminLayout>
  );
}
