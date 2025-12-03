'use client';

import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, User, Phone, Mail, Building2, Edit, Trash2, Plus, Unlink, ChevronLeft } from 'lucide-react';
import { ownerApi, buildingApi } from '../../../lib/api';
import { Owner, Building } from '../../../types';
import { Button } from '../../../components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../../components/ui/table';
import AdminLayout from '../../../components/layout/AdminLayout';
import ProtectedRoute from '../../../components/auth/ProtectedRoute';
import { FullPageLoading } from '../../../components/ui/UnifiedLoadingSystem';
import OwnerFormModal from '../../../components/owners/OwnerFormModal';
import LinkBuildingModal from '../../../components/owners/LinkBuildingModal';
import UpdateAreaModal from '../../../components/owners/UpdateAreaModal';
import ConfirmationDialog from '../../../components/ui/confirmation-dialog';
import { toast } from 'sonner';

// Format number with commas and decimals
const formatNumberWithDecimals = (value: number | null | undefined, decimals: number = 2): string => {
  if (value === null || value === undefined || isNaN(value)) return '0.00';
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
};

// Format number with commas (no decimals)
const formatNumber = (value: number | null | undefined): string => {
  if (value === null || value === undefined || isNaN(value)) return '0';
  return new Intl.NumberFormat('en-US').format(value);
};

export default function OwnerDetailPage() {
  const params = useParams();
  const router = useRouter();
  const ownerId = params.id as string;
  const queryClient = useQueryClient();

  const [editingOwner, setEditingOwner] = useState(false);
  const [linkingBuilding, setLinkingBuilding] = useState(false);
  const [editingBuildingArea, setEditingBuildingArea] = useState<{ buildingId: string; ownerBuilding: any } | null>(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Fetch owner details
  const { data: owner, isLoading, error } = useQuery({
    queryKey: ['owners', ownerId],
    queryFn: () => ownerApi.getById(ownerId),
    enabled: !!ownerId,
  });

  // Fetch all buildings for linking
  const { data: allBuildings = [] } = useQuery({
    queryKey: ['buildings'],
    queryFn: buildingApi.getAll,
  });

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await ownerApi.delete(ownerId);
      toast.success('تم حذف المالك بنجاح');
      router.push('/owners');
    } catch (error: any) {
      setIsDeleting(false);
      const errorMessage = error.response?.data?.message_ar || error.response?.data?.error || 'فشل في حذف المالك';
      toast.error(errorMessage);
      setShowDeleteDialog(false);
    }
  };

  const handleUnlinkBuilding = async (buildingId: string) => {
    if (!confirm('هل أنت متأكد من إلغاء ربط هذا المبنى؟')) {
      return;
    }

    try {
      await ownerApi.unlinkFromBuilding(ownerId, buildingId);
      queryClient.invalidateQueries({ queryKey: ['owners', ownerId] });
      toast.success('تم إلغاء ربط المبنى بنجاح');
    } catch (error: any) {
      toast.error(error.response?.data?.message_ar || 'فشل في إلغاء ربط المبنى');
    }
  };

  if (isLoading) {
    return (
      <ProtectedRoute allowedRoles={['admin']}>
        <AdminLayout>
          <FullPageLoading text="جاري تحميل بيانات المالك..." />
        </AdminLayout>
      </ProtectedRoute>
    );
  }

  if (error || !owner) {
    return (
      <ProtectedRoute allowedRoles={['admin']}>
        <AdminLayout>
          <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
            <div className="bg-white border border-gray-300 p-8 text-center max-w-md w-full">
              <div className="w-12 h-12 border border-red-300 bg-red-50 flex items-center justify-center mx-auto mb-4">
                <User className="w-6 h-6 text-red-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">خطأ في تحميل البيانات</h3>
              <p className="text-sm text-gray-600 mb-6">لم يتم العثور على المالك أو حدث خطأ في التحميل</p>
              <Button onClick={() => router.push('/owners')} variant="outline" size="sm" className="border-gray-300 text-gray-700 hover:bg-gray-50">
                <ArrowLeft className="w-4 h-4 ml-2" />
                العودة إلى قائمة الملاك
              </Button>
            </div>
          </div>
        </AdminLayout>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute allowedRoles={['admin']}>
      <AdminLayout>
        <div className="min-h-screen bg-gray-50">
          {/* Header */}
          <div className="bg-white border-b border-gray-300">
            <div className="max-w-full mx-auto px-4 sm:px-6 lg:px-8">
              {/* Header Content */}
              <div className="py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <Button
                    onClick={() => router.push('/owners')}
                    variant="outline"
                    size="sm"
                    className="border-[#6d1625] text-[#6d1625] hover:bg-[#6d1625] hover:text-white transition-all shadow-sm hover:shadow-md"
                  >
                    <ArrowLeft className="w-4 h-4 ml-2" />
                    العودة
                  </Button>
                  <div className="w-12 h-12 border border-gray-300 bg-gray-50 flex items-center justify-center">
                    <User className="w-6 h-6 text-gray-700" />
                  </div>
                  <div>
                    <h1 className="text-2xl font-semibold text-gray-900">{owner.name || 'بدون اسم'}</h1>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    onClick={() => setEditingOwner(true)}
                    variant="outline"
                    size="sm"
                    className="border-[#6d1625] text-[#6d1625] hover:bg-[#6d1625]/10"
                  >
                    <Edit className="w-4 h-4 ml-2" />
                    تعديل
                  </Button>
                  <Button
                    onClick={() => setShowDeleteDialog(true)}
                    variant="outline"
                    size="sm"
                    className="border-[#EF4444] text-[#EF4444] hover:bg-[#EF4444]/10"
                  >
                    <Trash2 className="w-4 h-4 ml-2" />
                    حذف
                  </Button>
                </div>
              </div>
            </div>
          </div>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
            {/* Personal Information */}
            <div className="bg-white border border-gray-300">
              <div className="px-6 py-4 border-b border-gray-300 bg-gray-50">
                <h2 className="text-lg font-semibold text-gray-900">المعلومات الشخصية</h2>
              </div>
              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">الاسم الكامل</label>
                    <div className="flex items-center gap-2 pt-1">
                      <User className="w-4 h-4 text-gray-400" />
                      <p className="text-base text-gray-900 font-medium">{owner.name || 'غير محدد'}</p>
                    </div>
                  </div>

                  {owner.phone && (
                    <div className="space-y-1">
                      <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">الهاتف</label>
                      <div className="flex items-center gap-2 pt-1">
                        <Phone className="w-4 h-4 text-gray-400" />
                        <p className="text-base text-gray-900 font-medium" dir="ltr">{owner.phone}</p>
                      </div>
                    </div>
                  )}

                  {owner.username && (
                    <div className="space-y-1 md:col-span-2">
                      <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">البريد الإلكتروني / اسم المستخدم</label>
                      <div className="flex items-center gap-2 pt-1">
                        <Mail className="w-4 h-4 text-gray-400" />
                        <p className="text-base text-gray-900 font-medium break-all" dir="ltr">{owner.username}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Buildings Section */}
            <div className="bg-white border border-gray-300">
              <div className="px-6 py-4 border-b border-gray-300 bg-gray-50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <h2 className="text-lg font-semibold text-gray-900">
                  المباني المرتبطة ({owner.owner_buildings?.length || 0})
                </h2>
                <Button
                  onClick={() => setLinkingBuilding(true)}
                  size="sm"
                  className="bg-[#6d1625] hover:bg-[#5a121e] text-white"
                >
                  <Plus className="w-4 h-4 ml-2" />
                  ربط بمبنى جديد
                </Button>
              </div>

              {!owner.owner_buildings || owner.owner_buildings.length === 0 ? (
                <div className="p-12 text-center border-t border-gray-200">
                  <Building2 className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <h3 className="text-base font-medium text-gray-700 mb-1">لا توجد مباني مرتبطة</h3>
                  <p className="text-sm text-gray-500 mb-4">ابدأ بربط هذا المالك بمبنى جديد</p>
                  <Button
                    onClick={() => setLinkingBuilding(true)}
                    size="sm"
                    className="bg-[#6d1625] hover:bg-[#5a121e] text-white"
                  >
                    <Plus className="w-4 h-4 ml-2" />
                    ربط بمبنى جديد
                  </Button>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-gray-50 border-b border-gray-300">
                        <TableHead className="text-right font-semibold text-gray-700 h-11 px-4 border-l border-gray-300 text-xs uppercase">المبنى</TableHead>
                        <TableHead className="text-right font-semibold text-gray-700 h-11 px-4 border-l border-gray-300 text-xs uppercase">المساحة الإجمالية</TableHead>
                        <TableHead className="text-right font-semibold text-gray-700 h-11 px-4 border-l border-gray-300 text-xs uppercase">مساحة المالك</TableHead>
                        <TableHead className="text-right font-semibold text-gray-700 h-11 px-4 border-l border-gray-300 text-xs uppercase">النسبة المئوية</TableHead>
                        <TableHead className="text-center font-semibold text-gray-700 h-11 px-4 text-xs uppercase">الإجراءات</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {owner.owner_buildings.map((ownerBuilding) => {
                        const percentage = Number(ownerBuilding.share_percentage);
                        return (
                          <TableRow 
                            key={ownerBuilding.building.id}
                            className="border-b border-gray-200 hover:bg-gray-50 transition-colors"
                          >
                            <TableCell className="px-4 py-3 border-l border-gray-200">
                              <div>
                                <div className="flex items-center gap-2">
                                  <Building2 className="w-4 h-4 text-[#6d1625]" />
                                  <span className="font-medium text-gray-900">{ownerBuilding.building.name_ar}</span>
                                </div>
                                {ownerBuilding.building.address_ar && (
                                  <p className="text-xs text-gray-500 mt-1 mr-6">{ownerBuilding.building.address_ar}</p>
                                )}
                              </div>
                            </TableCell>
                            <TableCell className="px-4 py-3 border-l border-gray-200">
                              <span className="text-gray-700 text-sm font-medium">
                                {ownerBuilding.building.total_area_sqm ? formatNumberWithDecimals(Number(ownerBuilding.building.total_area_sqm)) : 'غير محدد'} <span className="text-gray-500">م²</span>
                              </span>
                            </TableCell>
                            <TableCell className="px-4 py-3 border-l border-gray-200">
                              <span className="text-[#3B82F6] text-sm font-semibold">
                                {formatNumberWithDecimals(Number(ownerBuilding.owner_area_sqm))} <span className="text-gray-500">م²</span>
                              </span>
                            </TableCell>
                            <TableCell className="px-4 py-3 border-l border-gray-200">
                              <div className="flex items-center gap-3">
                                <div className="flex-1 bg-gray-200 h-2.5 min-w-[60px] rounded-full overflow-hidden">
                                  <div 
                                    className="bg-[#10B981] h-full transition-all rounded-full"
                                    style={{ width: `${Math.min(percentage, 100)}%` }}
                                  />
                                </div>
                                <span className="text-[#10B981] text-sm font-semibold min-w-[50px] text-left">
                                  {formatNumberWithDecimals(percentage)}%
                                </span>
                              </div>
                            </TableCell>
                            <TableCell className="px-4 py-3">
                              <div className="flex gap-1 justify-center">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => setEditingBuildingArea({
                                    buildingId: ownerBuilding.building.id,
                                    ownerBuilding: ownerBuilding,
                                  })}
                                  className="h-7 px-2 text-xs border-[#6d1625] text-[#6d1625] hover:bg-[#6d1625]/10"
                                >
                                  <Edit className="w-3 h-3 ml-1" />
                                  تعديل
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleUnlinkBuilding(ownerBuilding.building.id)}
                                  className="h-7 px-2 text-xs border-[#EF4444] text-[#EF4444] hover:bg-[#EF4444]/10"
                                >
                                  <Unlink className="w-3 h-3 ml-1" />
                                  إلغاء
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              )}
            </div>

            {/* Summary Stats */}
            {owner.owner_buildings && owner.owner_buildings.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                <div className="bg-white border border-gray-300">
                  <div className="px-4 py-3 border-b border-gray-200 bg-gray-50">
                    <p className="text-xs font-medium text-gray-600 uppercase tracking-wide">عدد المباني</p>
                  </div>
                  <div className="px-4 py-4">
                    <p className="text-2xl font-semibold text-[#3B82F6]">
                      {formatNumber(owner.total_buildings_count || 0)}
                    </p>
                  </div>
                </div>

                <div className="bg-white border border-gray-300">
                  <div className="px-4 py-3 border-b border-gray-200 bg-gray-50">
                    <p className="text-xs font-medium text-gray-600 uppercase tracking-wide">إجمالي المساحة المملوكة</p>
                  </div>
                  <div className="px-4 py-4">
                    <p className="text-2xl font-semibold text-[#3B82F6]">
                      {formatNumberWithDecimals(owner.total_area_owned)} <span className="text-gray-500 text-lg">م²</span>
                    </p>
                  </div>
                </div>

                <div className="bg-white border border-gray-300">
                  <div className="px-4 py-3 border-b border-gray-200 bg-gray-50">
                    <p className="text-xs font-medium text-gray-600 uppercase tracking-wide">حصيلة المجموعات</p>
                  </div>
                  <div className="px-4 py-4">
                    <p className="text-2xl font-semibold text-[#10B981]">
                      {formatNumberWithDecimals(owner.total_collections_share)} <span className="text-gray-500 text-lg">IQD</span>
                    </p>
                  </div>
                </div>

                <div className="bg-white border border-gray-300">
                  <div className="px-4 py-3 border-b border-gray-200 bg-gray-50">
                    <p className="text-xs font-medium text-gray-600 uppercase tracking-wide">حصيلة المصروفات</p>
                  </div>
                  <div className="px-4 py-4">
                    <p className="text-2xl font-semibold text-[#EF4444]">
                      {formatNumberWithDecimals(owner.total_expenses_share)} <span className="text-gray-500 text-lg">IQD</span>
                    </p>
                  </div>
                </div>

                <div className={`bg-white border ${
                  (owner.net_amount || 0) >= 0 
                    ? 'border-[#10B981]' 
                    : 'border-[#EF4444]'
                }`}>
                  <div className={`px-4 py-3 border-b ${
                    (owner.net_amount || 0) >= 0 
                      ? 'border-[#10B981]/20 bg-[#10B981]/5' 
                      : 'border-[#EF4444]/20 bg-[#EF4444]/5'
                  }`}>
                    <p className="text-xs font-medium text-gray-600 uppercase tracking-wide">صافي المبلغ</p>
                  </div>
                  <div className="px-4 py-4">
                    <p className={`text-2xl font-semibold ${
                      (owner.net_amount || 0) >= 0 
                        ? 'text-[#10B981]' 
                        : 'text-[#EF4444]'
                    }`}>
                      {formatNumberWithDecimals(owner.net_amount)} <span className="text-gray-500 text-lg">IQD</span>
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Notes Section (Placeholder for future) */}
            <div className="bg-white border border-gray-300">
              <div className="px-6 py-4 border-b border-gray-300 bg-gray-50">
                <h2 className="text-lg font-semibold text-gray-900">الملاحظات والإجراءات الإدارية</h2>
              </div>
              <div className="p-6">
                <div className="bg-gray-50 border border-gray-200 p-4 text-center">
                  <p className="text-sm text-gray-500">سيتم إضافة قسم الملاحظات والإجراءات الإدارية قريباً</p>
                </div>
              </div>
            </div>
          </div>

          {/* Modals */}
          {editingOwner && owner && (
            <OwnerFormModal
              owner={owner}
              onClose={() => setEditingOwner(false)}
              onSuccess={() => {
                queryClient.invalidateQueries({ queryKey: ['owners', ownerId] });
                setEditingOwner(false);
              }}
            />
          )}

          {linkingBuilding && owner && (
            <LinkBuildingModal
              ownerId={ownerId}
              ownerBuildings={owner.owner_buildings || []}
              onClose={() => setLinkingBuilding(false)}
              onSuccess={() => {
                queryClient.invalidateQueries({ queryKey: ['owners', ownerId] });
                setLinkingBuilding(false);
              }}
            />
          )}

          {editingBuildingArea && owner && editingBuildingArea.ownerBuilding && (
            <UpdateAreaModal
              ownerId={ownerId}
              ownerBuilding={editingBuildingArea.ownerBuilding}
              onClose={() => setEditingBuildingArea(null)}
              onSuccess={() => {
                queryClient.invalidateQueries({ queryKey: ['owners', ownerId] });
                setEditingBuildingArea(null);
              }}
            />
          )}

          {/* Delete Confirmation Dialog */}
          <ConfirmationDialog
            isOpen={showDeleteDialog}
            onClose={() => setShowDeleteDialog(false)}
            onConfirm={handleDelete}
            title="حذف المالك"
            description={`هل أنت متأكد من حذف المالك "${owner.name}"؟${owner.owner_buildings && owner.owner_buildings.length > 0 ? '\n\nتحذير: هذا المالك مرتبط بمباني. يجب إلغاء ربطه بجميع المباني أولاً قبل الحذف.' : '\n\nسيتم حذف هذا المالك بشكل نهائي ولا يمكن التراجع عن هذه العملية.'}`}
            confirmText="حذف"
            cancelText="إلغاء"
            variant="destructive"
            isLoading={isDeleting}
          />
        </div>
      </AdminLayout>
    </ProtectedRoute>
  );
}

