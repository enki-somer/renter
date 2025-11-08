'use client';

import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, User, Phone, Mail, Building2, Square, Edit, Trash2, Plus, Percent, Link2, Unlink, DollarSign, TrendingUp, TrendingDown } from 'lucide-react';
import { ownerApi, buildingApi } from '../../../lib/api';
import { Owner, Building } from '../../../types';
import { Button } from '../../../components/ui/button';
import { Card, CardContent } from '../../../components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../../components/ui/table';
import AdminLayout from '../../../components/layout/AdminLayout';
import ProtectedRoute from '../../../components/auth/ProtectedRoute';
import { FullPageLoading } from '../../../components/ui/UnifiedLoadingSystem';
import OwnerFormModal from '../../../components/owners/OwnerFormModal';
import LinkBuildingModal from '../../../components/owners/LinkBuildingModal';
import UpdateAreaModal from '../../../components/owners/UpdateAreaModal';
import { toast } from 'sonner';

export default function OwnerDetailPage() {
  const params = useParams();
  const router = useRouter();
  const ownerId = params.id as string;
  const queryClient = useQueryClient();

  const [editingOwner, setEditingOwner] = useState(false);
  const [linkingBuilding, setLinkingBuilding] = useState(false);
  const [editingBuildingArea, setEditingBuildingArea] = useState<{ buildingId: string; ownerBuilding: any } | null>(null);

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
    if (!confirm('هل أنت متأكد من حذف هذا المالك؟ سيتم إلغاء ربطه بجميع المباني.')) {
      return;
    }

    try {
      await ownerApi.delete(ownerId);
      toast.success('تم حذف المالك بنجاح');
      router.push('/owners');
    } catch (error: any) {
      toast.error(error.response?.data?.message_ar || 'فشل في حذف المالك');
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
            <Card className="p-8 text-center">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <User className="w-8 h-8 text-red-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">خطأ في تحميل البيانات</h3>
              <p className="text-gray-600 mb-6">لم يتم العثور على المالك أو حدث خطأ في التحميل</p>
              <Button onClick={() => router.push('/owners')} variant="outline">
                <ArrowLeft className="w-4 h-4 ml-2" />
                العودة إلى قائمة الملاك
              </Button>
            </Card>
          </div>
        </AdminLayout>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute allowedRoles={['admin']}>
      <AdminLayout>
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
          {/* Header */}
          <div className="bg-gradient-to-r from-gray-800 to-gray-900 shadow-2xl border-b-4 border-primary">
            <div className="max-w-full mx-auto px-6 py-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => router.push('/owners')}
                    className="mr-4 border-white text-white hover:bg-white hover:text-gray-900"
                  >
                    <ArrowLeft className="w-4 h-4 ml-2" />
                    العودة
                  </Button>
                  <div className="w-16 h-16 bg-primary rounded-xl flex items-center justify-center ml-4 shadow-lg">
                    <User className="w-8 h-8 text-white" />
                  </div>
                  <div>
                    <h1 className="text-3xl font-bold text-white">{owner.name || 'بدون اسم'}</h1>
                    <p className="text-gray-300 mt-1 text-lg">تفاصيل المالك</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Button
                    onClick={() => setEditingOwner(true)}
                    variant="outline"
                    className="border-white text-white hover:bg-white hover:text-gray-900"
                  >
                    <Edit className="w-4 h-4 ml-2" />
                    تعديل البيانات
                  </Button>
                  <Button
                    onClick={handleDelete}
                    variant="outline"
                    className="border-red-500 text-red-500 hover:bg-red-500 hover:text-white"
                  >
                    <Trash2 className="w-4 h-4 ml-2" />
                    حذف المالك
                  </Button>
                </div>
              </div>
            </div>
          </div>

          <div className="max-w-7xl mx-auto p-6 space-y-6">
            {/* Personal Information */}
            <Card className="bg-white shadow-xl border-2 border-gray-200">
              <div className="p-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
                  <User className="w-6 h-6 ml-3 text-primary" />
                  المعلومات الشخصية
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="flex items-start">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center ml-3">
                      <User className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">الاسم الكامل</p>
                      <p className="text-lg font-bold text-gray-900">{owner.name || 'غير محدد'}</p>
                    </div>
                  </div>

                  {owner.phone && (
                    <div className="flex items-start">
                      <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center ml-3">
                        <Phone className="w-5 h-5 text-green-600" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-600 mb-1">الهاتف</p>
                        <p className="text-lg font-bold text-gray-900" dir="ltr">{owner.phone}</p>
                      </div>
                    </div>
                  )}

                  {owner.username && (
                    <div className="flex items-start">
                      <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center ml-3">
                        <Mail className="w-5 h-5 text-purple-600" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-600 mb-1">البريد الإلكتروني / اسم المستخدم</p>
                        <p className="text-lg font-bold text-gray-900" dir="ltr">{owner.username}</p>
                      </div>
                    </div>
                  )}

                  <div className="flex items-start">
                    <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center ml-3">
                      <User className="w-5 h-5 text-gray-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">الحالة</p>
                      <span className={`inline-block px-3 py-1 rounded text-sm font-semibold ${
                        owner.status === 'active' 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {owner.status === 'active' ? 'نشط' : 'غير نشط'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </Card>

            {/* Buildings Section */}
            <Card className="bg-white shadow-xl border-2 border-gray-200">
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-gray-900 flex items-center">
                    <Building2 className="w-6 h-6 ml-3 text-primary" />
                    المباني المرتبطة ({owner.owner_buildings?.length || 0})
                  </h2>
                  <Button
                    onClick={() => setLinkingBuilding(true)}
                    className="bg-primary hover:bg-primary/90 text-white"
                  >
                    <Plus className="w-4 h-4 ml-2" />
                    ربط بمبنى جديد
                  </Button>
                </div>

                {!owner.owner_buildings || owner.owner_buildings.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Building2 className="w-12 h-12 text-gray-400" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-800 mb-2">لا توجد مباني مرتبطة</h3>
                    <p className="text-gray-600 mb-6">ابدأ بربط هذا المالك بمبنى جديد</p>
                    <Button
                      onClick={() => setLinkingBuilding(true)}
                      className="bg-primary hover:bg-primary/90 text-white"
                    >
                      <Plus className="w-4 h-4 ml-2" />
                      ربط بمبنى جديد
                    </Button>
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-lg border border-gray-200">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-muted/50 border-b-2">
                          <TableHead className="text-center font-bold text-gray-900 h-12 px-4 border-r">المبنى</TableHead>
                          <TableHead className="text-center font-bold text-gray-900 h-12 px-4 border-r">المساحة الإجمالية</TableHead>
                          <TableHead className="text-center font-bold text-gray-900 h-12 px-4 border-r">مساحة المالك</TableHead>
                          <TableHead className="text-center font-bold text-gray-900 h-12 px-4 border-r">النسبة المئوية</TableHead>
                          <TableHead className="text-center font-bold text-gray-900 h-12 px-4 border-r">الإجراءات</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {owner.owner_buildings.map((ownerBuilding) => (
                          <TableRow 
                            key={ownerBuilding.building.id}
                            className="hover:bg-muted/50 border-b"
                          >
                            <TableCell className="text-center px-4 py-4 border-r">
                              <div className="flex items-center justify-center">
                                <Building2 className="w-4 h-4 text-primary ml-2" />
                                <span className="font-semibold text-gray-900">{ownerBuilding.building.name_ar}</span>
                              </div>
                              {ownerBuilding.building.address_ar && (
                                <p className="text-xs text-gray-500 mt-1">{ownerBuilding.building.address_ar}</p>
                              )}
                            </TableCell>
                            <TableCell className="text-center px-4 py-4 border-r">
                              <div className="flex items-center justify-center gap-1">
                                <Square className="w-4 h-4 text-gray-400" />
                                <span className="font-bold text-gray-900">
                                  {ownerBuilding.building.total_area_sqm ? Number(ownerBuilding.building.total_area_sqm).toFixed(2) : 'غير محدد'} م²
                                </span>
                              </div>
                            </TableCell>
                            <TableCell className="text-center px-4 py-4 border-r">
                              <span className="font-bold text-lg text-primary">
                                {Number(ownerBuilding.owner_area_sqm).toFixed(2)} م²
                              </span>
                            </TableCell>
                            <TableCell className="text-center px-4 py-4 border-r">
                              <div className="flex items-center justify-center gap-2">
                                <Percent className="w-4 h-4 text-green-600" />
                                <span className="font-bold text-lg text-green-700">
                                  {Number(ownerBuilding.share_percentage).toFixed(2)}%
                                </span>
                              </div>
                            </TableCell>
                            <TableCell className="text-center px-4 py-4 border-r">
                              <div className="flex gap-2 justify-center">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => setEditingBuildingArea({
                                    buildingId: ownerBuilding.building.id,
                                    ownerBuilding: ownerBuilding,
                                  })}
                                  className="hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 transition-colors"
                                >
                                  <Edit className="w-3 h-3 ml-1" />
                                  تعديل المساحة
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleUnlinkBuilding(ownerBuilding.building.id)}
                                  className="hover:bg-red-50 hover:border-red-300 hover:text-red-700 transition-colors"
                                >
                                  <Unlink className="w-3 h-3 ml-1" />
                                  إلغاء الربط
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </div>
            </Card>

            {/* Summary Stats */}
            {owner.owner_buildings && owner.owner_buildings.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
                <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-2 border-blue-300">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-700 mb-1">عدد المباني</p>
                        <p className="text-3xl font-bold text-blue-800">
                          {owner.total_buildings_count || 0}
                        </p>
                      </div>
                      <Building2 className="w-12 h-12 text-blue-600 opacity-50" />
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-green-50 to-green-100 border-2 border-green-300">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-700 mb-1">إجمالي المساحة المملوكة</p>
                        <p className="text-3xl font-bold text-green-800">
                          {owner.total_area_owned ? Number(owner.total_area_owned).toFixed(2) : '0.00'} م²
                        </p>
                      </div>
                      <Square className="w-12 h-12 text-green-600 opacity-50" />
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-emerald-50 to-emerald-100 border-2 border-emerald-300">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-700 mb-1">حصيلة المجموعات</p>
                        <p className="text-3xl font-bold text-emerald-800">
                          {owner.total_collections_share ? Number(owner.total_collections_share).toFixed(2) : '0.00'} دينار
                        </p>
                      </div>
                      <DollarSign className="w-12 h-12 text-emerald-600 opacity-50" />
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-red-50 to-red-100 border-2 border-red-300">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-700 mb-1">حصيلة المصروفات</p>
                        <p className="text-3xl font-bold text-red-800">
                          {owner.total_expenses_share ? Number(owner.total_expenses_share).toFixed(2) : '0.00'} دينار
                        </p>
                      </div>
                      <TrendingDown className="w-12 h-12 text-red-600 opacity-50" />
                    </div>
                  </CardContent>
                </Card>

                <Card className={`bg-gradient-to-br border-2 ${
                  (owner.net_amount || 0) >= 0 
                    ? 'from-purple-50 to-purple-100 border-purple-300' 
                    : 'from-orange-50 to-orange-100 border-orange-300'
                }`}>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-700 mb-1">صافي المبلغ</p>
                        <p className={`text-3xl font-bold ${
                          (owner.net_amount || 0) >= 0 
                            ? 'text-purple-800' 
                            : 'text-orange-800'
                        }`}>
                          {owner.net_amount ? Number(owner.net_amount).toFixed(2) : '0.00'} دينار
                        </p>
                      </div>
                      <TrendingUp className={`w-12 h-12 opacity-50 ${
                        (owner.net_amount || 0) >= 0 
                          ? 'text-purple-600' 
                          : 'text-orange-600'
                      }`} />
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Notes Section (Placeholder for future) */}
            <Card className="bg-white shadow-xl border-2 border-gray-200">
              <div className="p-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
                  <Edit className="w-6 h-6 ml-3 text-primary" />
                  الملاحظات والإجراءات الإدارية
                </h2>
                <div className="bg-gray-50 rounded-lg p-4 text-center text-gray-500">
                  <p>سيتم إضافة قسم الملاحظات والإجراءات الإدارية قريباً</p>
                </div>
              </div>
            </Card>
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
        </div>
      </AdminLayout>
    </ProtectedRoute>
  );
}

