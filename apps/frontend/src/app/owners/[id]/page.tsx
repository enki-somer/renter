'use client';

import { useState } from 'react';
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, User, Phone, Mail, Building2, Edit, Trash2, Plus, Unlink, DollarSign, Eye, Hash, CalendarDays } from 'lucide-react';
import { ownerApi, buildingApi, advanceApi } from '../../../lib/api';
import { Owner, Building, OwnerAdvance } from '../../../types';
import CreateAdvanceDialog from '../../../components/admin/advances/CreateAdvanceDialog';
import AdvanceDetailsDialog from '../../../components/admin/advances/AdvanceDetailsDialog';
import { Button } from '../../../components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../../components/ui/table';
import AdminLayout from '../../../components/layout/AdminLayout';
import ProtectedRoute from '../../../components/auth/ProtectedRoute';
import { FullPageLoading } from '../../../components/ui/UnifiedLoadingSystem';
import OwnerFormModal from '../../../components/owners/OwnerFormModal';
import LinkBuildingModal from '../../../components/owners/LinkBuildingModal';
import UpdateAreaModal from '../../../components/owners/UpdateAreaModal';
import ConfirmationDialog from '../../../components/ui/confirmation-dialog';
import OwnerDocumentsView from '../../../components/owners/OwnerDocumentsView';
import { toast } from 'sonner';

const formatDisplayDate = (dateStr: string | undefined | null): string => {
  if (!dateStr) return 'غير محدد';
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return 'غير محدد';
  return `${date.getDate().toString().padStart(2, '0')}/${(date.getMonth() + 1).toString().padStart(2, '0')}/${date.getFullYear()}`;
};

function InfoField({ icon: Icon, label, value, mono = false }: {
  icon: React.ElementType;
  label: string;
  value: React.ReactNode;
  mono?: boolean;
}) {
  return (
    <div className="flex items-start gap-4">
      <div className="w-11 h-11 rounded-xl bg-gray-100 flex items-center justify-center shrink-0 mt-0.5">
        <Icon className="w-5 h-5 text-gray-500" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-xs text-gray-500 uppercase tracking-wider leading-none mb-1.5">{label}</div>
        <div className={`text-gray-900 text-base leading-snug font-medium ${mono ? 'font-mono text-sm break-all' : ''}`}>{value}</div>
      </div>
    </div>
  );
}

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
  const [isCreateAdvanceOpen, setIsCreateAdvanceOpen] = useState(false);
  const [selectedAdvance, setSelectedAdvance] = useState<OwnerAdvance | null>(null);
  const [isAdvanceDetailsOpen, setIsAdvanceDetailsOpen] = useState(false);
  const [advanceToDelete, setAdvanceToDelete] = useState<OwnerAdvance | null>(null);
  const [showDeleteAdvanceDialog, setShowDeleteAdvanceDialog] = useState(false);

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

  // Fetch owner advances
  const { data: ownerAdvances = [], refetch: refetchAdvances } = useQuery<OwnerAdvance[]>({
    queryKey: ['owner-advances', ownerId],
    queryFn: () => advanceApi.getByOwner(ownerId),
    enabled: !!ownerId,
  });

  // Fetch advances summary
  const { data: advancesSummary } = useQuery({
    queryKey: ['owner-advances-summary', ownerId],
    queryFn: () => advanceApi.getSummary(ownerId),
    enabled: !!ownerId,
  });

  // Delete advance mutation
  const deleteAdvanceMutation = useMutation({
    mutationFn: (advanceId: string) => advanceApi.delete(advanceId),
    onSuccess: () => {
      toast.success('تم حذف السلفة بنجاح');
      refetchAdvances();
      queryClient.invalidateQueries({ queryKey: ['owner-advances-summary', ownerId] });
      queryClient.invalidateQueries({ queryKey: ['owners', ownerId] });
      setShowDeleteAdvanceDialog(false);
      setAdvanceToDelete(null);
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message_ar || 'فشل في حذف السلفة');
    },
  });

  const handleDeleteAdvance = () => {
    if (advanceToDelete) {
      deleteAdvanceMutation.mutate(advanceToDelete.id);
    }
  };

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
            <div className="bg-white border border-gray-300 rounded-xl shadow-sm min-h-[420px]">
              <div className="px-8 py-5 border-b border-gray-300 bg-gray-50 rounded-t-xl">
                <h2 className="text-xl font-semibold text-gray-900">المعلومات الشخصية</h2>
              </div>
              <div className="p-8 lg:p-10">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 xl:gap-12">
                  <div className="space-y-6">
                    <InfoField icon={User} label="الاسم الكامل" value={owner.name || 'غير محدد'} />
                    <InfoField icon={Phone} label="الهاتف" value={<span dir="ltr">{owner.phone || 'غير محدد'}</span>} mono />
                    <InfoField icon={Hash} label="رقم الهوية الوطنية" value={owner.national_id || 'غير محدد'} mono />
                  </div>
                  <div className="space-y-6">
                    <InfoField icon={Mail} label="البريد الإلكتروني / اسم المستخدم" value={<span dir="ltr" className="break-all">{owner.username || 'غير محدد'}</span>} mono />
                    <InfoField
                      icon={User}
                      label="إظهار في العقود"
                      value={
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                          owner.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                        }`}>
                          {owner.status === 'active' ? 'ظاهر' : 'مخفي'}
                        </span>
                      }
                    />
                    <InfoField icon={CalendarDays} label="تاريخ التسجيل" value={formatDisplayDate(owner.created_at)} />
                  </div>
                  <div className="min-h-[200px]">
                    <OwnerDocumentsView
                      documents={owner.documents ?? []}
                      ownerName={owner.name || 'المالك'}
                      showPrintAll
                      gridCols="grid-cols-3 sm:grid-cols-4"
                    />
                  </div>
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
                      {owner.owner_buildings.map((ownerBuilding: any) => {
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

            {/* Advances Section */}
            <div className="bg-white border border-gray-300">
              <div className="px-6 py-4 border-b border-gray-300 bg-gray-50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">السلف</h2>
                  {advancesSummary && advancesSummary.total_pending_loans > 0 && (
                    <div className="flex gap-4 mt-2 text-sm">
                      <span className="text-red-600">سلف معلقة: {formatNumberWithDecimals(advancesSummary.total_pending_loans)} IQD</span>
                    </div>
                  )}
                </div>
                <button
                  onClick={() => setIsCreateAdvanceOpen(true)}
                  className="inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-[#6d1625] to-[#8a1c2f] rounded-lg shadow-sm hover:shadow-md transition-all duration-200 hover:scale-105"
                >
                  <Plus className="w-4 h-4 ml-2" />
                  <span>تسجيل معاملة جديدة</span>
                </button>
              </div>

              {!ownerAdvances || ownerAdvances.length === 0 ? (
                <div className="p-12 text-center border-t border-gray-200">
                  <DollarSign className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <h3 className="text-base font-medium text-gray-700 mb-1">لا توجد سلف مسجلة</h3>
                  <p className="text-sm text-gray-500 mb-4">ابدأ بتسجيل سلفة لهذا المالك</p>
                  <button
                    onClick={() => setIsCreateAdvanceOpen(true)}
                    className="inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-[#6d1625] to-[#8a1c2f] rounded-lg shadow-sm hover:shadow-md transition-all duration-200 hover:scale-105"
                  >
                    <Plus className="w-4 h-4 ml-2" />
                    <span>تسجيل معاملة جديدة</span>
                  </button>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-gray-50 border-b border-gray-300">
                        <TableHead className="text-right font-semibold text-gray-700 h-11 px-4 border-l border-gray-300 text-xs uppercase">المبلغ</TableHead>
                        <TableHead className="text-right font-semibold text-gray-700 h-11 px-4 border-l border-gray-300 text-xs uppercase">الواصل</TableHead>
                        <TableHead className="text-right font-semibold text-gray-700 h-11 px-4 border-l border-gray-300 text-xs uppercase">المتبقي</TableHead>
                        <TableHead className="text-right font-semibold text-gray-700 h-11 px-4 border-l border-gray-300 text-xs uppercase">التاريخ</TableHead>
                        <TableHead className="text-right font-semibold text-gray-700 h-11 px-4 border-l border-gray-300 text-xs uppercase">الملاحظات</TableHead>
                        <TableHead className="text-right font-semibold text-gray-700 h-11 px-4 border-l border-gray-300 text-xs uppercase">الحالة</TableHead>
                        <TableHead className="text-center font-semibold text-gray-700 h-11 px-4 text-xs uppercase">الإجراءات</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {ownerAdvances.map((advance: OwnerAdvance) => {
                        const totalPaid = advance.amount - advance.remaining_balance;
                        return (
                          <TableRow 
                            key={advance.id}
                            className="border-b border-gray-200 hover:bg-gray-50 transition-colors"
                          >
                            <TableCell className="px-4 py-3 border-l border-gray-200">
                              <span className="text-gray-900 font-semibold text-base">
                                {formatNumberWithDecimals(advance.amount)} <span className="text-gray-500 text-sm">IQD</span>
                              </span>
                            </TableCell>
                            <TableCell className="px-4 py-3 border-l border-gray-200">
                              <span className="text-[#10B981] font-semibold text-base">
                                {formatNumberWithDecimals(totalPaid)} <span className="text-gray-500 text-sm">IQD</span>
                              </span>
                            </TableCell>
                            <TableCell className="px-4 py-3 border-l border-gray-200">
                              <span className="text-[#EF4444] font-semibold text-base">
                                {formatNumberWithDecimals(advance.remaining_balance)} <span className="text-gray-500 text-sm">IQD</span>
                              </span>
                            </TableCell>
                            <TableCell className="px-4 py-3 border-l border-gray-200 text-gray-600 text-sm">
                              {new Date(advance.transaction_date).toLocaleDateString('ar-IQ')}
                            </TableCell>
                            <TableCell className="px-4 py-3 border-l border-gray-200 text-gray-600 text-sm max-w-[200px]">
                              {advance.notes_ar ? (
                                <span className="truncate block" title={advance.notes_ar}>
                                  {advance.notes_ar}
                                </span>
                              ) : (
                                <span className="text-gray-400 italic">لا توجد</span>
                              )}
                            </TableCell>
                            <TableCell className="px-4 py-3 border-l border-gray-200">
                              <span className={`px-2 py-1 rounded text-xs font-medium ${
                                advance.status === 'fully_settled' 
                                  ? 'bg-green-100 text-green-700' 
                                  : advance.status === 'partially_settled'
                                  ? 'bg-blue-100 text-blue-700'
                                  : 'bg-yellow-100 text-yellow-700'
                              }`}>
                                {advance.status === 'fully_settled' ? 'مسدد كلياً' : advance.status === 'partially_settled' ? 'مسدد جزئياً' : 'معلق'}
                              </span>
                            </TableCell>
                            <TableCell className="px-4 py-3">
                              <div className="flex gap-2 justify-center items-center">
                                <button
                                  onClick={() => {
                                    setSelectedAdvance(advance);
                                    setIsAdvanceDetailsOpen(true);
                                  }}
                                  className="group relative inline-flex items-center justify-center px-3 py-1.5 text-xs font-medium text-white bg-gradient-to-r from-[#6d1625] to-[#8a1c2f] rounded-lg shadow-sm hover:shadow-md transition-all duration-200 hover:scale-105"
                                >
                                  <Eye className="w-3.5 h-3.5 ml-1" />
                                  <span>عرض</span>
                                </button>
                                <button
                                  onClick={() => {
                                    setAdvanceToDelete(advance);
                                    setShowDeleteAdvanceDialog(true);
                                  }}
                                  className="group relative inline-flex items-center justify-center p-1.5 text-[#EF4444] bg-red-50 rounded-lg border border-red-200 hover:bg-red-100 hover:border-red-300 transition-all duration-200 hover:scale-105"
                                  title="حذف"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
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

            {/* Notes Section (Placeholder for future) */}
           {/* <div className="bg-white border border-gray-300">
              <div className="px-6 py-4 border-b border-gray-300 bg-gray-50">
                <h2 className="text-lg font-semibold text-gray-900">الملاحظات والإجراءات الإدارية</h2>
              </div>
              <div className="p-6">
                <div className="bg-gray-50 border border-gray-200 p-4 text-center">
                  <p className="text-sm text-gray-500">سيتم إضافة قسم الملاحظات والإجراءات الإدارية قريباً</p>
                </div>
              </div>
            </div>*/}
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
              ownerStatus={owner.status}
              onClose={() => setEditingBuildingArea(null)}
              onSuccess={() => {
                queryClient.invalidateQueries({ queryKey: ['owners', ownerId] });
                setEditingBuildingArea(null);
              }}
            />
          )}

          {/* Delete Owner Confirmation Dialog */}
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

          {/* Delete Advance Confirmation Dialog */}
          <ConfirmationDialog
            isOpen={showDeleteAdvanceDialog}
            onClose={() => {
              setShowDeleteAdvanceDialog(false);
              setAdvanceToDelete(null);
            }}
            onConfirm={handleDeleteAdvance}
            title="حذف السلفة"
            description={`هل أنت متأكد من حذف هذه السلفة بمبلغ ${advanceToDelete ? formatNumberWithDecimals(advanceToDelete.amount) : '0'} IQD؟\n\nسيتم حذف جميع سجلات التسديد المرتبطة بها. هذا الإجراء لا يمكن التراجع عنه.`}
            confirmText="حذف"
            cancelText="إلغاء"
            variant="destructive"
            isLoading={deleteAdvanceMutation.isPending}
          />

          {/* Advance Dialogs */}
          <CreateAdvanceDialog
            open={isCreateAdvanceOpen}
            onClose={() => setIsCreateAdvanceOpen(false)}
            onSuccess={() => {
              refetchAdvances();
              queryClient.invalidateQueries({ queryKey: ['owner-advances-summary', ownerId] });
              setIsCreateAdvanceOpen(false);
            }}
            preselectedOwnerId={ownerId}
          />

          {selectedAdvance && (
            <AdvanceDetailsDialog
              advance={selectedAdvance}
              open={isAdvanceDetailsOpen}
              onClose={() => {
                setIsAdvanceDetailsOpen(false);
                setSelectedAdvance(null);
              }}
              onUpdate={() => {
                refetchAdvances();
                queryClient.invalidateQueries({ queryKey: ['owner-advances-summary', ownerId] });
                queryClient.invalidateQueries({ queryKey: ['owners', ownerId] });
              }}
            />
          )}
        </div>
      </AdminLayout>
    </ProtectedRoute>
  );
}

