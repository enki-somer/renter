'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Building, BuildingFormData } from '../../types';
import { buildingApi } from '../../lib/api';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Input } from '../../components/ui/input';
import { Plus, Building2, MapPin, Layers, Edit, Trash2, Eye } from 'lucide-react';
import AdminLayout from '../../components/layout/AdminLayout';
import { FullPageLoading } from '../../components/ui/loading-spinner';
import BuildingCreationWizard from '../../components/building/BuildingCreationWizard';
import ConfirmationDialog from '../../components/ui/confirmation-dialog';
import { useConfirm } from '../../hooks/useConfirm';
import { toast } from 'sonner';

export default function BuildingsPage() {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showWizard, setShowWizard] = useState(false);
  const [editingBuilding, setEditingBuilding] = useState<Building | null>(null);
  const [formData, setFormData] = useState<BuildingFormData>({
    name: '',
    name_ar: '',
    address: '',
    address_ar: '',
    total_floors: 1,
    description: '',
    description_ar: '',
  });

  const queryClient = useQueryClient();
  const confirm = useConfirm();

  // Fetch buildings
  const { data: buildings, isLoading, error } = useQuery({
    queryKey: ['buildings'],
    queryFn: buildingApi.getAll,
  });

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
    onError: (error: any) => {
      toast.error('فشل في إنشاء المبنى', {
        description: error?.response?.data?.message || 'حدث خطأ غير متوقع',
      });
    },
  });

  // Update building mutation
  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => buildingApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['buildings'] });
      setEditingBuilding(null);
      resetForm();
      toast.success('تم تحديث المبنى بنجاح', {
        description: 'تم حفظ التغييرات على بيانات المبنى',
      });
    },
    onError: (error: any) => {
      toast.error('فشل في تحديث المبنى', {
        description: error?.response?.data?.message || 'حدث خطأ غير متوقع',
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
    onError: (error: any) => {
      toast.error('فشل في حذف المبنى', {
        description: error?.response?.data?.message || 'حدث خطأ غير متوقع',
      });
    },
  });

  // Show loading spinner while fetching buildings
  if (isLoading) {
    return <FullPageLoading text="جاري تحميل المباني..." />;
  }

  // Show error state with loading spinner if API fails
  if (error) {
    return <FullPageLoading text="جاري إعادة المحاولة..." />;
  }

  const resetForm = () => {
    setFormData({
      name: '',
      name_ar: '',
      address: '',
      address_ar: '',
      total_floors: 1,
      description: '',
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

  const handleEdit = (building: Building) => {
    setEditingBuilding(building);
    setFormData({
      name: building.name,
      name_ar: building.name_ar,
      address: building.address || '',
      address_ar: building.address_ar || '',
      total_floors: building.total_floors,
      description: building.description || '',
      description_ar: building.description_ar || '',
    });
    setShowCreateForm(true);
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

  const handleCancel = () => {
    setShowCreateForm(false);
    setEditingBuilding(null);
    resetForm();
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

  if (error) {
    return (
      <div className="container mx-auto p-6">
        <Card className="border-destructive">
          <CardContent className="pt-6">
            <p className="text-destructive">حدث خطأ في تحميل المباني. يرجى المحاولة مرة أخرى.</p>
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
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">إدارة المباني</h1>
          <p className="text-gray-600 dark:text-gray-300 mt-2">
            إضافة وإدارة المباني والعقارات في النظام
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button 
            onClick={() => setShowWizard(true)} 
            className="flex items-center gap-2 bg-primary hover:bg-primary/90"
          >
            <Plus className="h-4 w-4" />
             إنشاء المبنى
          </Button>
        {/*  <Button 
            onClick={() => setShowCreateForm(true)} 
            variant="outline"
            className="flex items-center gap-2"
            disabled={showCreateForm}
          >
            <Plus className="h-4 w-4" />
            إضافة مبنى بسيط
          </Button>
          */}
        </div>
      </div>

      {/* Create/Edit Form */}
      {showCreateForm && (
        <Card>
          <CardHeader>
            <CardTitle>
              {editingBuilding ? 'تعديل المبنى' : 'إضافة مبنى جديد'}
            </CardTitle>
            <CardDescription>
              {editingBuilding ? 'قم بتعديل بيانات المبنى' : 'أدخل بيانات المبنى الجديد'}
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
                  label="Building Name (English)"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  placeholder="Enter building name in English"
                />
                <Input
                  label="العنوان (عربي)"
                  value={formData.address_ar}
                  onChange={(e) => setFormData({ ...formData, address_ar: e.target.value })}
                  placeholder="أدخل عنوان المبنى بالعربية"
                />
                <Input
                  label="Address (English)"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="Enter building address in English"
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
                <Input
                  label="Description (English)"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Building description in English (optional)"
                />
              </div>
              <div className="flex gap-3 pt-4">
                <Button 
                  type="submit" 
                  loading={createMutation.isPending || updateMutation.isPending}
                >
                  {editingBuilding ? 'تحديث المبنى' : 'إضافة المبنى'}
                </Button>
                <Button type="button" variant="outline" onClick={handleCancel}>
                  إلغاء
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Buildings Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {buildings?.map((building) => (
          <Card key={building.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <Building2 className="h-8 w-8 text-primary" />
                  <div>
                    <CardTitle className="text-lg">{building.name_ar}</CardTitle>
                    <p className="text-sm text-muted-foreground">{building.name}</p>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {(building.address_ar || building.address) && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <MapPin className="h-4 w-4" />
                  <span>{building.address_ar || building.address}</span>
                </div>
              )}
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Layers className="h-4 w-4" />
                <span>{building.total_floors} طابق</span>
              </div>
              {(building.description_ar || building.description) && (
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {building.description_ar || building.description}
                </p>
              )}
              <div className="flex gap-2 pt-3">
                <Button 
                  size="sm" 
                  variant="outline" 
                  className="flex-1"
                  onClick={() => window.location.href = `/buildings/${building.id}`}
                >
                  <Eye className="h-4 w-4 mr-2" />
                  عرض
                </Button>
                <Button 
                  size="sm" 
                  variant="outline"
                  onClick={() => handleEdit(building)}
                >
                  <Edit className="h-4 w-4" />
                </Button>
                <Button 
                  size="sm" 
                  variant="destructive"
                  onClick={() => handleDelete(building.id)}
                  loading={deleteMutation.isPending}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Empty State */}
      {buildings?.length === 0 && (
        <Card className="text-center py-12">
          <CardContent>
            <Building2 className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">لا توجد مباني</h3>
            <p className="text-muted-foreground mb-4">
              ابدأ بإضافة مبنى جديد لإدارة العقارات والوحدات
            </p>
            <Button onClick={() => setShowCreateForm(true)}>
              <Plus className="h-4 w-4 mr-2" />
              إضافة أول مبنى
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Building Creation Wizard */}
      {showWizard && (
        <BuildingCreationWizard
          onClose={() => setShowWizard(false)}
          onSuccess={() => {
            setShowWizard(false);
            // The wizard will automatically refresh the buildings list
          }}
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
