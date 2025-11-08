'use client';

import { useState, useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { Plus, Search, User, Phone, Mail, Ruler, Building2, DollarSign, TrendingUp, TrendingDown, ArrowRight, Eye, Percent } from 'lucide-react';
import { ownerApi } from '../../lib/api';
import { Owner } from '../../types';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Card } from '../../components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../components/ui/table';
import AdminLayout from '../../components/layout/AdminLayout';
import ProtectedRoute from '../../components/auth/ProtectedRoute';
import { FullPageLoading } from '../../components/ui/UnifiedLoadingSystem';
import OwnerFormModal from '../../components/owners/OwnerFormModal';

export default function OwnersPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Fetch owners
  const { data: owners = [], isLoading, error } = useQuery({
    queryKey: ['owners'],
    queryFn: ownerApi.getAll,
  });

  // Filter owners based on search term
  const filteredOwners = useMemo(() => {
    if (!searchTerm.trim()) return owners;

    const term = searchTerm.toLowerCase();
    return owners.filter((owner) => {
      const name = owner.name?.toLowerCase() || '';
      const phone = owner.phone?.toLowerCase() || '';
      const username = owner.username?.toLowerCase() || '';
      return name.includes(term) || phone.includes(term) || username.includes(term);
    });
  }, [owners, searchTerm]);

  if (isLoading) {
    return (
      <ProtectedRoute allowedRoles={['admin']}>
        <AdminLayout>
          <FullPageLoading text="جاري تحميل الملاك..." />
        </AdminLayout>
      </ProtectedRoute>
    );
  }

  if (error) {
    return (
      <ProtectedRoute allowedRoles={['admin']}>
        <AdminLayout>
          <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-6">
            <Card className="p-8 text-center">
              <p className="text-red-600 text-lg">حدث خطأ أثناء تحميل الملاك</p>
            </Card>
          </div>
        </AdminLayout>
      </ProtectedRoute>
    );
  }

  const formatCurrency = (amount: number | undefined | null): string => {
    if (amount === undefined || amount === null) return '0.00';
    return Number(amount).toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  };

  const formatNumber = (num: number | undefined | null): string => {
    if (num === undefined || num === null) return '0';
    return Number(num).toLocaleString('en-US', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    });
  };

  return (
    <ProtectedRoute allowedRoles={['admin']}>
      <AdminLayout>
        <div className="min-h-screen bg-gradient-to-br from-gray-50 via-gray-100 to-gray-50">
          {/* Header */}
          <div className="bg-gradient-to-r from-gray-800 via-gray-900 to-gray-800 shadow-2xl border-b-4 border-primary">
            <div className="max-w-full mx-auto px-6 py-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 bg-gradient-to-br from-primary to-primary/80 rounded-xl flex items-center justify-center shadow-lg ring-4 ring-primary/20">
                    <User className="w-8 h-8 text-white" />
                  </div>
                  <div>
                    <h1 className="text-3xl font-bold text-white">إدارة الملاك</h1>
                    <p className="text-gray-300 mt-1 text-lg flex items-center gap-2">
                      <span>إدارة الملاك وربطهم بالمباني وتحديد الحصص</span>
                      <span className="text-primary font-semibold">({owners.length})</span>
                    </p>
                  </div>
                </div>
                <Button
                  onClick={() => setShowCreateModal(true)}
                  className="bg-primary hover:bg-primary/90 text-white shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105"
                  size="lg"
                >
                  <Plus className="w-5 h-5 ml-2" />
                  إضافة مالك جديد
                </Button>
              </div>
            </div>
          </div>

          <div className="max-w-full mx-auto p-6">
            {/* Search Bar */}
            <div className="mb-6">
              <div className="relative max-w-2xl mx-auto">
                <Search className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <Input
                  type="text"
                  placeholder="البحث في الملاك (الاسم، الهاتف، البريد الإلكتروني...)"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pr-12 text-right text-lg h-14 bg-white border-2 border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 shadow-md transition-all"
                />
              </div>
            </div>

            {/* Owners Table */}
            {filteredOwners.length === 0 ? (
              <Card className="p-12 text-center bg-white shadow-xl border-2 border-gray-200">
                <div className="w-24 h-24 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center mx-auto mb-6">
                  <User className="w-12 h-12 text-gray-400" />
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-3">
                  {searchTerm ? 'لا توجد نتائج' : 'لا يوجد ملاك'}
                </h3>
                <p className="text-gray-600 mb-6 text-lg">
                  {searchTerm
                    ? 'لم يتم العثور على ملاك يطابقون البحث'
                    : 'ابدأ بإضافة مالك جديد لإدارة العقارات'}
                </p>
                {!searchTerm && (
                  <Button
                    onClick={() => setShowCreateModal(true)}
                    size="lg"
                    className="px-8 shadow-lg hover:shadow-xl transition-all"
                  >
                    <Plus className="w-5 h-5 ml-2" />
                    إضافة مالك جديد
                  </Button>
                )}
              </Card>
            ) : (
              <Card className="bg-white shadow-2xl border-2 border-gray-200 overflow-hidden">
                <div className="overflow-x-auto">
                  <Table className="w-full">
                    <TableHeader>
                      <TableRow className="bg-gradient-to-r from-gray-50 to-gray-100 hover:bg-gray-100 border-b-4 border-primary">
                        <TableHead className="text-center py-4 px-4 text-sm font-bold text-gray-900 border-l-2 border-gray-200 min-w-[80px]">
                          المالك
                        </TableHead>
                        <TableHead className="text-center py-4 px-4 text-sm font-bold text-gray-900 border-l-2 border-gray-200 min-w-[120px]">
                          معلومات الاتصال
                        </TableHead>
                        <TableHead className="text-center py-4 px-4 text-sm font-bold text-gray-900 border-l-2 border-gray-200 min-w-[100px]">
                          الحالة
                        </TableHead>
                        <TableHead className="text-center py-4 px-4 text-sm font-bold text-gray-900 border-l-2 border-gray-200 min-w-[100px]">
                          <div className="flex items-center justify-center gap-2">
                            <Building2 className="w-4 h-4 text-primary" />
                            <span>المباني</span>
                          </div>
                        </TableHead>
                        <TableHead className="text-center py-4 px-4 text-sm font-bold text-gray-900 border-l-2 border-gray-200 min-w-[120px]">
                          <div className="flex items-center justify-center gap-2">
                            <Ruler className="w-4 h-4 text-primary" />
                            <span>المساحة</span>
                          </div>
                        </TableHead>
                        <TableHead className="text-center py-4 px-4 text-sm font-bold text-gray-900 border-l-2 border-gray-200 min-w-[100px]">
                          <div className="flex items-center justify-center gap-2">
                            <Percent className="w-4 h-4 text-purple-600" />
                            <span>متوسط النسبة</span>
                          </div>
                        </TableHead>
                        <TableHead className="text-center py-4 px-4 text-sm font-bold text-gray-900 border-l-2 border-gray-200 min-w-[120px]">
                          <div className="flex items-center justify-center gap-2">
                            <DollarSign className="w-4 h-4 text-green-600" />
                            <span>المجموعات</span>
                          </div>
                        </TableHead>
                        <TableHead className="text-center py-4 px-4 text-sm font-bold text-gray-900 border-l-2 border-gray-200 min-w-[120px]">
                          <div className="flex items-center justify-center gap-2">
                            <TrendingDown className="w-4 h-4 text-red-600" />
                            <span>المصروفات</span>
                          </div>
                        </TableHead>
                        <TableHead className="text-center py-4 px-4 text-sm font-bold text-gray-900 border-l-2 border-gray-200 min-w-[120px]">
                          <div className="flex items-center justify-center gap-2">
                            <TrendingUp className="w-4 h-4 text-purple-600" />
                            <span>صافي المبلغ</span>
                          </div>
                        </TableHead>
                        <TableHead className="text-center py-4 px-4 text-sm font-bold text-gray-900 min-w-[100px]">
                          الإجراءات
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredOwners.map((owner, index) => (
                        <TableRow
                          key={owner.id}
                          className={`group hover:bg-gradient-to-r hover:from-primary/5 hover:to-primary/10 transition-all duration-200 cursor-pointer border-b border-gray-100 ${
                            index % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'
                          }`}
                          onClick={() => router.push(`/owners/${owner.id}`)}
                        >
                          {/* Owner Info */}
                          <TableCell className="py-4 px-4 border-l-2 border-gray-100">
                            <div className="flex items-center gap-3">
                              <div className="w-12 h-12 bg-gradient-to-br from-primary to-primary/80 rounded-lg flex items-center justify-center shadow-md ring-2 ring-primary/20 group-hover:ring-primary/40 transition-all">
                                <User className="w-6 h-6 text-white" />
                              </div>
                              <div className="text-right">
                                <div className="font-bold text-gray-900 text-sm group-hover:text-primary transition-colors">
                                  {owner.name || 'بدون اسم'}
                                </div>
                                <div className="text-xs text-gray-500 mt-0.5">
                                  ID: {owner.id.slice(0, 8)}...
                                </div>
                              </div>
                            </div>
                          </TableCell>

                          {/* Contact Info */}
                          <TableCell className="py-4 px-4 border-l-2 border-gray-100">
                            <div className="space-y-1.5">
                              {owner.phone && (
                                <div className="flex items-center justify-center gap-1.5 text-sm">
                                  <Phone className="w-3.5 h-3.5 text-gray-400" />
                                  <span dir="ltr" className="font-medium text-gray-700">{owner.phone}</span>
                                </div>
                              )}
                              {owner.username && (
                                <div className="flex items-center justify-center gap-1.5 text-sm">
                                  <Mail className="w-3.5 h-3.5 text-gray-400" />
                                  <span dir="ltr" className="font-medium text-gray-700 text-xs truncate max-w-[120px]" title={owner.username}>
                                    {owner.username}
                                  </span>
                                </div>
                              )}
                              {!owner.phone && !owner.username && (
                                <span className="text-gray-400 text-xs">لا توجد معلومات</span>
                              )}
                            </div>
                          </TableCell>

                          {/* Status */}
                          <TableCell className="py-4 px-4 border-l-2 border-gray-100">
                            <div className="flex justify-center">
                              <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${
                                owner.status === 'active'
                                  ? 'bg-green-100 text-green-800 ring-2 ring-green-200'
                                  : 'bg-gray-100 text-gray-800 ring-2 ring-gray-200'
                              }`}>
                                {owner.status === 'active' ? 'نشط' : 'غير نشط'}
                              </span>
                            </div>
                          </TableCell>

                          {/* Buildings Count */}
                          <TableCell className="py-4 px-4 border-l-2 border-gray-100">
                            <div className="flex flex-col items-center">
                              <div className="flex items-center gap-1.5">
                                <Building2 className="w-4 h-4 text-blue-600" />
                                <span className="text-lg font-bold text-gray-900">
                                  {formatNumber(owner.total_buildings_count)}
                                </span>
                              </div>
                              <span className="text-xs text-gray-500 mt-0.5">مبنى</span>
                            </div>
                          </TableCell>

                          {/* Total Area */}
                          <TableCell className="py-4 px-4 border-l-2 border-gray-100">
                            <div className="flex flex-col items-center">
                              <div className="flex items-center gap-1.5">
                                <Ruler className="w-4 h-4 text-green-600" />
                                <span className="text-lg font-bold text-gray-900">
                                  {formatCurrency(owner.total_area_owned)}
                                </span>
                              </div>
                              <span className="text-xs text-gray-500 mt-0.5">م²</span>
                            </div>
                          </TableCell>

                          {/* Average Share Percentage */}
                          <TableCell className="py-4 px-4 border-l-2 border-gray-100">
                            <div className="flex flex-col items-center">
                              <div className="flex items-center gap-1.5">
                                <Percent className="w-4 h-4 text-purple-600" />
                                <span className="text-lg font-bold text-purple-700">
                                  {owner.owner_buildings && owner.owner_buildings.length > 0
                                    ? (owner.owner_buildings.reduce((sum, ob) => sum + Number(ob.share_percentage), 0) / owner.owner_buildings.length).toFixed(2)
                                    : '0.00'}
                                </span>
                              </div>
                              <span className="text-xs text-gray-500 mt-0.5">%</span>
                            </div>
                          </TableCell>

                          {/* Collections Share */}
                          <TableCell className="py-4 px-4 border-l-2 border-gray-100">
                            <div className="flex flex-col items-center">
                              <div className="flex items-center gap-1.5">
                                <DollarSign className="w-4 h-4 text-emerald-600" />
                                <span className="text-lg font-bold text-emerald-700">
                                  {formatCurrency(owner.total_collections_share)}
                                </span>
                              </div>
                              <span className="text-xs text-gray-500 mt-0.5">دينار</span>
                            </div>
                          </TableCell>

                          {/* Expenses Share */}
                          <TableCell className="py-4 px-4 border-l-2 border-gray-100">
                            <div className="flex flex-col items-center">
                              <div className="flex items-center gap-1.5">
                                <TrendingDown className="w-4 h-4 text-red-600" />
                                <span className="text-lg font-bold text-red-700">
                                  {formatCurrency(owner.total_expenses_share)}
                                </span>
                              </div>
                              <span className="text-xs text-gray-500 mt-0.5">دينار</span>
                            </div>
                          </TableCell>

                          {/* Net Amount */}
                          <TableCell className="py-4 px-4 border-l-2 border-gray-100">
                            <div className="flex flex-col items-center">
                              <div className={`flex items-center gap-1.5 ${
                                (owner.net_amount || 0) >= 0 ? 'text-green-700' : 'text-red-700'
                              }`}>
                                <TrendingUp className={`w-4 h-4 ${
                                  (owner.net_amount || 0) >= 0 ? 'text-green-600' : 'text-red-600'
                                }`} />
                                <span className={`text-lg font-bold ${
                                  (owner.net_amount || 0) >= 0 ? 'text-green-700' : 'text-red-700'
                                }`}>
                                  {formatCurrency(owner.net_amount)}
                                </span>
                              </div>
                              <span className="text-xs text-gray-500 mt-0.5">دينار</span>
                            </div>
                          </TableCell>

                          {/* Actions */}
                          <TableCell className="py-4 px-4">
                            <div className="flex items-center justify-center gap-2" onClick={(e) => e.stopPropagation()}>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => router.push(`/owners/${owner.id}`)}
                                className="h-9 px-3 border-primary/30 text-primary hover:bg-primary hover:text-white transition-all duration-200 hover:scale-105 shadow-sm"
                                title="عرض التفاصيل"
                              >
                                <Eye className="w-4 h-4 ml-1" />
                                <span className="text-xs">عرض</span>
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => router.push(`/owners/${owner.id}`)}
                                className="h-9 w-9 p-0 text-gray-400 hover:text-primary hover:bg-primary/10 transition-all duration-200"
                                title="انتقل إلى التفاصيل"
                              >
                                <ArrowRight className="w-4 h-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </Card>
            )}

            {/* Summary Stats Bar */}
            {filteredOwners.length > 0 && (
              <div className="mt-6 grid grid-cols-1 md:grid-cols-5 gap-4">
                <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-2 border-blue-200 p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-700 mb-1">إجمالي الملاك</p>
                      <p className="text-2xl font-bold text-blue-800">{filteredOwners.length}</p>
                    </div>
                    <User className="w-10 h-10 text-blue-600 opacity-50" />
                  </div>
                </Card>
                <Card className="bg-gradient-to-br from-green-50 to-green-100 border-2 border-green-200 p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-700 mb-1">إجمالي المساحة</p>
                      <p className="text-2xl font-bold text-green-800">
                        {formatCurrency(filteredOwners.reduce((sum, o) => sum + (Number(o.total_area_owned) || 0), 0))} م²
                      </p>
                    </div>
                    <Ruler className="w-10 h-10 text-green-600 opacity-50" />
                  </div>
                </Card>
                <Card className="bg-gradient-to-br from-emerald-50 to-emerald-100 border-2 border-emerald-200 p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-700 mb-1">إجمالي المجموعات</p>
                      <p className="text-2xl font-bold text-emerald-800">
                        {formatCurrency(filteredOwners.reduce((sum, o) => sum + (Number(o.total_collections_share) || 0), 0))} د.ع
                      </p>
                    </div>
                    <DollarSign className="w-10 h-10 text-emerald-600 opacity-50" />
                  </div>
                </Card>
                <Card className="bg-gradient-to-br from-red-50 to-red-100 border-2 border-red-200 p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-700 mb-1">إجمالي المصروفات</p>
                      <p className="text-2xl font-bold text-red-800">
                        {formatCurrency(filteredOwners.reduce((sum, o) => sum + (Number(o.total_expenses_share) || 0), 0))} د.ع
                      </p>
                    </div>
                    <TrendingDown className="w-10 h-10 text-red-600 opacity-50" />
                  </div>
                </Card>
                <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-2 border-purple-200 p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-700 mb-1">إجمالي الصافي</p>
                      <p className={`text-2xl font-bold ${
                        filteredOwners.reduce((sum, o) => sum + (Number(o.net_amount) || 0), 0) >= 0
                          ? 'text-purple-800'
                          : 'text-red-800'
                      }`}>
                        {formatCurrency(filteredOwners.reduce((sum, o) => sum + (Number(o.net_amount) || 0), 0))} د.ع
                      </p>
                    </div>
                    <TrendingUp className="w-10 h-10 text-purple-600 opacity-50" />
                  </div>
                </Card>
              </div>
            )}
          </div>

          {/* Create Owner Modal */}
          {showCreateModal && (
            <OwnerFormModal
              onClose={() => setShowCreateModal(false)}
              onSuccess={() => {
                queryClient.invalidateQueries({ queryKey: ['owners'] });
                setShowCreateModal(false);
              }}
            />
          )}
        </div>
      </AdminLayout>
    </ProtectedRoute>
  );
}
