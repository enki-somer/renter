'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams, useRouter } from 'next/navigation';
import { buildingApi, floorApi, unitApi } from '../../../lib/api';
import { Building, Floor, Unit, CreateFloorRequest, CreateUnitRequest, UNIT_TYPES } from '../../../types';
import { Button } from '../../../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card';
import { Input } from '../../../components/ui/input';
import BuildingOverview from '../../../components/building/BuildingOverview';
import AdminLayout from '../../../components/layout/AdminLayout';
import { 
  ArrowLeft, 
  Plus, 
  Layers, 
  Home, 
  Edit, 
  Trash2, 
  Building2,
  MapPin,
  Square,
  Users
} from 'lucide-react';

interface VisualUnit extends Unit {
  isSelected?: boolean;
  isDragging?: boolean;
}

export default function BuildingDetailPage() {
  const params = useParams();
  const router = useRouter();
  const buildingId = params.id as string;
  
  const [viewMode, setViewMode] = useState<'overview' | 'visual'>('overview');
  const [selectedFloor, setSelectedFloor] = useState<Floor | null>(null);
  const [showFloorForm, setShowFloorForm] = useState(false);
  const [showUnitForm, setShowUnitForm] = useState(false);
  const [selectedUnit, setSelectedUnit] = useState<VisualUnit | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  
  const [floorFormData, setFloorFormData] = useState({
    floor_number: 1,
    name: '',
    name_ar: '',
    total_units: 1,
  });
  
  const [unitFormData, setUnitFormData] = useState({
    unit_number: '',
    unit_type: 'apartment' as const,
    unit_type_ar: 'شقة',
    area_sqm: '',
    bedrooms: '',
    bathrooms: '',
    description: '',
    description_ar: '',
  });

  const queryClient = useQueryClient();

  // Fetch building with details
  const { data: building, isLoading } = useQuery({
    queryKey: ['building', buildingId],
    queryFn: () => buildingApi.getWithDetails(buildingId),
    enabled: !!buildingId,
  });

  // Create floor mutation
  const createFloorMutation = useMutation({
    mutationFn: floorApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['building', buildingId] });
      setShowFloorForm(false);
      resetFloorForm();
    },
  });

  // Create unit mutation
  const createUnitMutation = useMutation({
    mutationFn: unitApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['building', buildingId] });
      setShowUnitForm(false);
      resetUnitForm();
    },
  });

  // Update unit position mutation
  const updateUnitMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => unitApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['building', buildingId] });
    },
  });

  // Delete unit mutation
  const deleteUnitMutation = useMutation({
    mutationFn: unitApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['building', buildingId] });
      setSelectedUnit(null);
    },
  });

  const resetFloorForm = () => {
    setFloorFormData({
      floor_number: (building?.floors?.length || 0) + 1,
      name: '',
      name_ar: '',
      total_units: 1,
    });
  };

  const resetUnitForm = () => {
    setUnitFormData({
      unit_number: '',
      unit_type: 'apartment',
      unit_type_ar: 'شقة',
      area_sqm: '',
      bedrooms: '',
      bathrooms: '',
      description: '',
      description_ar: '',
    });
  };

  const handleCreateFloor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!building) return;

    const floorData: CreateFloorRequest = {
      building_id: building.id,
      floor_number: floorFormData.floor_number,
      name: floorFormData.name || undefined,
      name_ar: floorFormData.name_ar || undefined,
      total_units: floorFormData.total_units,
    };

    createFloorMutation.mutate(floorData);
  };

  const handleCreateUnit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFloor || !building) return;

    const unitData: CreateUnitRequest = {
      floor_id: selectedFloor.id,
      building_id: building.id,
      unit_number: unitFormData.unit_number,
      unit_type: unitFormData.unit_type,
      unit_type_ar: unitFormData.unit_type_ar,
      area_sqm: unitFormData.area_sqm ? Number(unitFormData.area_sqm) : undefined,
      bedrooms: unitFormData.bedrooms ? Number(unitFormData.bedrooms) : undefined,
      bathrooms: unitFormData.bathrooms ? Number(unitFormData.bathrooms) : undefined,
      description: unitFormData.description || undefined,
      description_ar: unitFormData.description_ar || undefined,
      position_x: Math.random() * 300 + 50, // Random initial position
      position_y: Math.random() * 200 + 50,
      width: 100,
      height: 80,
    };

    createUnitMutation.mutate(unitData);
  };

  const handleUnitMouseDown = (unit: VisualUnit, e: React.MouseEvent) => {
    e.preventDefault();
    const rect = e.currentTarget.getBoundingClientRect();
    setDragOffset({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
    setSelectedUnit({ ...unit, isDragging: true });
  };

  const handleUnitMouseMove = (e: React.MouseEvent) => {
    if (!selectedUnit?.isDragging) return;
    
    const container = e.currentTarget.getBoundingClientRect();
    const newX = e.clientX - container.left - dragOffset.x;
    const newY = e.clientY - container.top - dragOffset.y;
    
    setSelectedUnit({
      ...selectedUnit,
      position_x: Math.max(0, Math.min(newX, container.width - (selectedUnit.width || 100))),
      position_y: Math.max(0, Math.min(newY, container.height - (selectedUnit.height || 80))),
    });
  };

  const handleUnitMouseUp = () => {
    if (!selectedUnit?.isDragging) return;
    
    // Update unit position in database
    updateUnitMutation.mutate({
      id: selectedUnit.id,
      data: {
        position_x: selectedUnit.position_x,
        position_y: selectedUnit.position_y,
      },
    });
    
    setSelectedUnit({ ...selectedUnit, isDragging: false });
  };

  const handleDeleteUnit = (unitId: string) => {
    if (confirm('هل أنت متأكد من حذف هذه الوحدة؟')) {
      deleteUnitMutation.mutate(unitId);
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  if (!building) {
    return (
      <div className="container mx-auto p-6">
        <Card className="border-destructive">
          <CardContent className="pt-6">
            <p className="text-destructive">المبنى غير موجود</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <AdminLayout>
      <div className="container mx-auto px-4 py-2 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={() => router.push('/buildings')}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              {building.name_ar}
            </h1>
            <p className="text-gray-600 dark:text-gray-300 mt-1">
              {building.name}
            </p>
            {building.address_ar && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground mt-2">
                <MapPin className="h-4 w-4" />
                <span>{building.address_ar}</span>
              </div>
            )}
          </div>
        </div>
        <div className="flex items-center gap-4">
          {/* View Toggle */}
          <div className="flex bg-gray-100 rounded-lg p-1">
            <Button
              variant={viewMode === 'overview' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('overview')}
            >
              <Users className="h-4 w-4 mr-2" />
              عرض شامل
            </Button>
            <Button
              variant={viewMode === 'visual' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('visual')}
            >
              <Square className="h-4 w-4 mr-2" />
              المحرر المرئي
            </Button>
          </div>
          <Button onClick={() => setShowFloorForm(true)}>
            <Plus className="h-4 w-4 mr-2" />
            إضافة طابق
          </Button>
        </div>
      </div>

      {/* Main Content */}
      {viewMode === 'overview' ? (
        <BuildingOverview 
          building={building}
          floors={building.floors || []}
          units={building.floors?.flatMap(floor => floor.units || []) || []}
          onRefresh={() => queryClient.invalidateQueries({ queryKey: ['buildings', buildingId, 'details'] })}
        />
      ) : (
        <>
          {/* Building Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardContent className="flex items-center gap-3 p-4">
                <Layers className="h-8 w-8 text-blue-600" />
                <div>
                  <p className="text-2xl font-bold">{building.floors?.length || 0}</p>
                  <p className="text-sm text-muted-foreground">طابق</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="flex items-center gap-3 p-4">
                <Home className="h-8 w-8 text-green-600" />
                <div>
                  <p className="text-2xl font-bold">
                    {building.floors?.reduce((acc, floor) => acc + (floor.units?.length || 0), 0) || 0}
                  </p>
                  <p className="text-sm text-muted-foreground">وحدة</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="flex items-center gap-3 p-4">
                <Users className="h-8 w-8 text-purple-600" />
                <div>
                  <p className="text-2xl font-bold">
                    {building.floors?.reduce((acc, floor) => 
                      acc + (floor.units?.filter(unit => unit.lease).length || 0), 0) || 0}
                  </p>
                  <p className="text-sm text-muted-foreground">مؤجر</p>
                </div>
              </CardContent>
            </Card>
          </div>
          
          {/* Create Floor Form */}
      {showFloorForm && (
        <Card>
          <CardHeader>
            <CardTitle>إضافة طابق جديد</CardTitle>
            <CardDescription>أدخل تفاصيل الطابق الجديد</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreateFloor} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="رقم الطابق"
                  type="number"
                  value={floorFormData.floor_number}
                  onChange={(e) => setFloorFormData({ ...floorFormData, floor_number: parseInt(e.target.value) || 1 })}
                  required
                />
                <Input
                  label="عدد الوحدات المتوقع"
                  type="number"
                  min="1"
                  value={floorFormData.total_units}
                  onChange={(e) => setFloorFormData({ ...floorFormData, total_units: parseInt(e.target.value) || 1 })}
                  required
                />
                <Input
                  label="اسم الطابق (عربي)"
                  value={floorFormData.name_ar}
                  onChange={(e) => setFloorFormData({ ...floorFormData, name_ar: e.target.value })}
                  placeholder="مثل: الطابق الأرضي"
                />
                <Input
                  label="Floor Name (English)"
                  value={floorFormData.name}
                  onChange={(e) => setFloorFormData({ ...floorFormData, name: e.target.value })}
                  placeholder="e.g: Ground Floor"
                />
              </div>
              <div className="flex gap-3">
                <Button type="submit" loading={createFloorMutation.isPending}>
                  إضافة الطابق
                </Button>
                <Button type="button" variant="outline" onClick={() => setShowFloorForm(false)}>
                  إلغاء
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Floors List */}
      <div className="space-y-4">
        {building.floors?.map((floor) => (
          <Card key={floor.id} className="overflow-hidden">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Layers className="h-5 w-5" />
                    {floor.name_ar || `الطابق ${floor.floor_number}`}
                  </CardTitle>
                  <CardDescription>
                    {floor.units?.length || 0} وحدة من أصل {floor.total_units} متوقعة
                  </CardDescription>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    onClick={() => {
                      setSelectedFloor(floor);
                      setShowUnitForm(true);
                    }}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    إضافة وحدة
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {/* Visual Floor Editor */}
              <div 
                className="relative bg-gray-50 dark:bg-gray-900 border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-lg h-96 overflow-hidden"
                onMouseMove={handleUnitMouseMove}
                onMouseUp={handleUnitMouseUp}
                onMouseLeave={handleUnitMouseUp}
              >
                <div className="absolute inset-4 text-xs text-muted-foreground">
                  مخطط الطابق - اسحب الوحدات لإعادة ترتيبها
                </div>
                
                {floor.units?.map((unit) => {
                  const isCurrentlyDragging = selectedUnit?.id === unit.id && selectedUnit?.isDragging;
                  const displayUnit = isCurrentlyDragging ? selectedUnit : unit;
                  
                  return (
                    <div
                      key={unit.id}
                      className={`absolute bg-white dark:bg-gray-800 border-2 rounded-lg shadow-md cursor-move transition-all ${
                        unit.lease ? 'border-green-500 bg-green-50 dark:bg-green-900/20' : 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                      } ${selectedUnit?.id === unit.id ? 'ring-2 ring-primary' : ''} ${
                        isCurrentlyDragging ? 'z-50 shadow-lg scale-105' : 'hover:shadow-lg'
                      }`}
                      style={{
                        left: displayUnit.position_x || 50,
                        top: displayUnit.position_y || 50,
                        width: displayUnit.width || 100,
                        height: displayUnit.height || 80,
                      }}
                      onMouseDown={(e) => handleUnitMouseDown(unit, e)}
                      onClick={() => setSelectedUnit(selectedUnit?.id === unit.id ? null : unit)}
                    >
                      <div className="p-2 h-full flex flex-col justify-between text-xs">
                        <div>
                          <div className="font-semibold">{unit.unit_number}</div>
                          <div className="text-muted-foreground">{unit.unit_type_ar}</div>
                        </div>
                        {unit.lease && (
                          <div className="text-green-600 dark:text-green-400 text-xs">
                            مؤجر
                          </div>
                        )}
                      </div>
                      
                      {/* Unit Actions */}
                      {selectedUnit?.id === unit.id && (
                        <div className="absolute -top-8 right-0 flex gap-1">
                          <Button
                            size="sm"
                            variant="destructive"
                            className="h-6 w-6 p-0"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteUnit(unit.id);
                            }}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      )}
                    </div>
                  );
                })}
                
                {/* Empty Floor Message */}
                {(!floor.units || floor.units.length === 0) && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center text-muted-foreground">
                      <Square className="h-12 w-12 mx-auto mb-2 opacity-50" />
                      <p>لا توجد وحدات في هذا الطابق</p>
                      <Button 
                        size="sm" 
                        className="mt-2"
                        onClick={() => {
                          setSelectedFloor(floor);
                          setShowUnitForm(true);
                        }}
                      >
                        إضافة أول وحدة
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Create Unit Form */}
      {showUnitForm && selectedFloor && (
        <Card>
          <CardHeader>
            <CardTitle>إضافة وحدة جديدة</CardTitle>
            <CardDescription>
              إضافة وحدة جديدة في {selectedFloor.name_ar || `الطابق ${selectedFloor.floor_number}`}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreateUnit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="رقم الوحدة"
                  value={unitFormData.unit_number}
                  onChange={(e) => setUnitFormData({ ...unitFormData, unit_number: e.target.value })}
                  required
                  placeholder="مثل: 101, A1, محل 5"
                />
                <div className="space-y-2">
                  <label className="text-sm font-medium">نوع الوحدة</label>
                  <select
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    value={unitFormData.unit_type}
                    onChange={(e) => {
                      const selectedType = UNIT_TYPES.find(type => type.value === e.target.value);
                      setUnitFormData({ 
                        ...unitFormData, 
                        unit_type: e.target.value as any,
                        unit_type_ar: selectedType?.label_ar || 'شقة'
                      });
                    }}
                    required
                  >
                    {UNIT_TYPES.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.label_ar} - {type.label}
                      </option>
                    ))}
                  </select>
                </div>
                <Input
                  label="المساحة (متر مربع)"
                  type="number"
                  step="0.1"
                  value={unitFormData.area_sqm}
                  onChange={(e) => setUnitFormData({ ...unitFormData, area_sqm: e.target.value })}
                  placeholder="100"
                />
                <Input
                  label="عدد الغرف"
                  type="number"
                  min="0"
                  value={unitFormData.bedrooms}
                  onChange={(e) => setUnitFormData({ ...unitFormData, bedrooms: e.target.value })}
                  placeholder="2"
                />
                <Input
                  label="عدد الحمامات"
                  type="number"
                  min="0"
                  value={unitFormData.bathrooms}
                  onChange={(e) => setUnitFormData({ ...unitFormData, bathrooms: e.target.value })}
                  placeholder="1"
                />
                <div></div>
                <Input
                  label="الوصف (عربي)"
                  value={unitFormData.description_ar}
                  onChange={(e) => setUnitFormData({ ...unitFormData, description_ar: e.target.value })}
                  placeholder="وصف الوحدة (اختياري)"
                />
                <Input
                  label="Description (English)"
                  value={unitFormData.description}
                  onChange={(e) => setUnitFormData({ ...unitFormData, description: e.target.value })}
                  placeholder="Unit description (optional)"
                />
              </div>
              <div className="flex gap-3">
                <Button type="submit" loading={createUnitMutation.isPending}>
                  إضافة الوحدة
                </Button>
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => {
                    setShowUnitForm(false);
                    setSelectedFloor(null);
                    resetUnitForm();
                  }}
                >
                  إلغاء
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Empty Building State */}
      {(!building.floors || building.floors.length === 0) && (
        <Card className="text-center py-12">
          <CardContent>
            <Building2 className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">لا توجد طوابق</h3>
            <p className="text-muted-foreground mb-4">
              ابدأ بإضافة طابق لهذا المبنى
            </p>
            <Button onClick={() => setShowFloorForm(true)}>
              <Plus className="h-4 w-4 mr-2" />
              إضافة أول طابق
            </Button>
          </CardContent>
        </Card>
      )}
        </>
      )}
      </div>
    </AdminLayout>
  );
}
