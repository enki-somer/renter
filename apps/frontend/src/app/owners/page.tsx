'use client';

import { useState, useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { Plus, Search, User, Phone, Mail } from 'lucide-react';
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
          <div className="bg-gradient-to-r from-gray-800 via-gray-900 to-gray-800 shadow-lg border-b border-primary/20">
            <div className="max-w-full mx-auto px-6 py-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-gradient-to-br from-primary to-primary/80 rounded-lg flex items-center justify-center shadow-md">
                    <User className="w-7 h-7 text-white" />
                  </div>
                  <div>
                    <h1 className="text-2xl font-bold text-white">إدارة الملاك</h1>
                    <p className="text-gray-300 mt-1 text-sm flex items-center gap-2">
                      <span>إدارة الملاك وربطهم بالمباني وتحديد الحصص</span>
                      <span className="text-primary font-semibold">({owners.length})</span>
                    </p>
                  </div>
                </div>
                <Button
                  onClick={() => setShowCreateModal(true)}
                  className="bg-primary hover:bg-primary/90 text-white shadow-md hover:shadow-lg transition-all duration-200"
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
                  className="pr-12 text-right h-12 bg-white border border-gray-200 focus:border-primary focus:ring-1 focus:ring-primary/20 shadow-sm transition-all"
                />
              </div>
            </div>

            {/* Owners Table */}
            {filteredOwners.length === 0 ? (
              <Card className="p-12 text-center bg-white shadow-sm border border-gray-200">
                <div className="w-20 h-20 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center mx-auto mb-5">
                  <User className="w-10 h-10 text-gray-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">
                  {searchTerm ? 'لا توجد نتائج' : 'لا يوجد ملاك'}
                </h3>
                <p className="text-gray-600 mb-6 text-sm">
                  {searchTerm
                    ? 'لم يتم العثور على ملاك يطابقون البحث'
                    : 'ابدأ بإضافة مالك جديد لإدارة العقارات'}
                </p>
                {!searchTerm && (
                  <Button
                    onClick={() => setShowCreateModal(true)}
                    size="lg"
                    className="px-6 shadow-sm hover:shadow-md transition-all"
                  >
                    <Plus className="w-5 h-5 ml-2" />
                    إضافة مالك جديد
                  </Button>
                )}
              </Card>
            ) : (
              <Card className="bg-white shadow-md border border-gray-200 overflow-hidden">
                <div className="overflow-x-auto">
                  <Table className="w-full">
                    <TableHeader>
                      <TableRow className="bg-gray-50/80 hover:bg-gray-100 border-b border-gray-200">
                        <TableHead className="text-center py-3 px-4 text-xs font-semibold text-gray-700 uppercase tracking-wider border-l border-gray-200 min-w-[80px]">
                          المالك
                        </TableHead>
                        <TableHead className="text-center py-3 px-4 text-xs font-semibold text-gray-700 uppercase tracking-wider border-l border-gray-200 min-w-[120px]">
                          معلومات الاتصال
                        </TableHead>
                        <TableHead className="text-center py-3 px-4 text-xs font-semibold text-gray-700 uppercase tracking-wider border-l border-gray-200 min-w-[100px]">
                          المباني
                        </TableHead>
                        <TableHead className="text-center py-3 px-4 text-xs font-semibold text-gray-700 uppercase tracking-wider border-l border-gray-200 min-w-[120px]">
                          المساحة
                        </TableHead>
                        <TableHead className="text-center py-3 px-4 text-xs font-semibold text-gray-700 uppercase tracking-wider border-l border-gray-200 min-w-[100px]">
                          متوسط النسبة
                        </TableHead>
                        <TableHead className="text-center py-3 px-4 text-xs font-semibold text-gray-700 uppercase tracking-wider border-l border-gray-200 min-w-[120px]">
                          المجموعات
                        </TableHead>
                        <TableHead className="text-center py-3 px-4 text-xs font-semibold text-gray-700 uppercase tracking-wider border-l border-gray-200 min-w-[120px]">
                          المصروفات
                        </TableHead>
                        <TableHead className="text-center py-3 px-4 text-xs font-semibold text-gray-700 uppercase tracking-wider border-l border-gray-200 min-w-[120px]">
                          صافي المبلغ
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredOwners.map((owner, index) => (
                        <TableRow
                          key={owner.id}
                          className={`group hover:bg-primary/5 transition-colors duration-150 cursor-pointer border-b border-gray-100 ${
                            index % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'
                          }`}
                          onClick={() => router.push(`/owners/${owner.id}`)}
                        >
                          {/* Owner Info */}
                          <TableCell className="py-4 px-4 border-l border-gray-100">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-gradient-to-br from-primary to-primary/80 rounded-lg flex items-center justify-center shadow-sm">
                                <User className="w-5 h-5 text-white" />
                              </div>
                              <div className="text-right">
                                <div className="font-semibold text-gray-900 text-sm group-hover:text-primary transition-colors">
                                  {owner.name || 'بدون اسم'}
                                </div>
                                <div className="text-xs text-gray-500 mt-0.5">
                                  ID: {owner.id.slice(0, 8)}...
                                </div>
                              </div>
                            </div>
                          </TableCell>

                          {/* Contact Info */}
                          <TableCell className="py-4 px-4 border-l border-gray-100">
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

                          {/* Buildings Count */}
                          <TableCell className="py-4 px-4 border-l border-gray-100">
                            <div className="flex flex-col items-center">
                              <span className="text-base font-semibold text-gray-900">
                                {formatNumber(owner.total_buildings_count)}
                              </span>
                              <span className="text-xs text-gray-500 mt-0.5">مبنى</span>
                            </div>
                          </TableCell>

                          {/* Total Area */}
                          <TableCell className="py-4 px-4 border-l border-gray-100">
                            <div className="flex flex-col items-center">
                              <span className="text-base font-semibold text-gray-900">
                                {formatCurrency(owner.total_area_owned)}
                              </span>
                              <span className="text-xs text-gray-500 mt-0.5">م²</span>
                            </div>
                          </TableCell>

                          {/* Average Share Percentage */}
                          <TableCell className="py-4 px-4 border-l border-gray-100">
                            <div className="flex flex-col items-center">
                              <span className="text-base font-semibold text-purple-700">
                                {owner.owner_buildings && owner.owner_buildings.length > 0
                                  ? (owner.owner_buildings.reduce((sum, ob) => sum + Number(ob.share_percentage), 0) / owner.owner_buildings.length).toFixed(2)
                                  : '0.00'}
                              </span>
                              <span className="text-xs text-gray-500 mt-0.5">%</span>
                            </div>
                          </TableCell>

                          {/* Collections Share */}
                          <TableCell className="py-4 px-4 border-l border-gray-100">
                            <div className="flex flex-col items-center">
                              <span className="text-base font-semibold text-emerald-700">
                                {formatCurrency(owner.total_collections_share)}
                              </span>
                              <span className="text-xs text-gray-500 mt-0.5">دينار</span>
                            </div>
                          </TableCell>

                          {/* Expenses Share */}
                          <TableCell className="py-4 px-4 border-l border-gray-100">
                            <div className="flex flex-col items-center">
                              <span className="text-base font-semibold text-red-700">
                                {formatCurrency(owner.total_expenses_share)}
                              </span>
                              <span className="text-xs text-gray-500 mt-0.5">دينار</span>
                            </div>
                          </TableCell>

                          {/* Net Amount */}
                          <TableCell className="py-4 px-4 border-l border-gray-100">
                            <div className="flex flex-col items-center">
                              <span className={`text-base font-semibold ${
                                (owner.net_amount || 0) >= 0 ? 'text-green-700' : 'text-red-700'
                              }`}>
                                {formatCurrency(owner.net_amount)}
                              </span>
                              <span className="text-xs text-gray-500 mt-0.5">دينار</span>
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
              <div className="mt-8 grid grid-cols-1 md:grid-cols-5 gap-4">
                <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200/50 p-5 shadow-sm hover:shadow-md transition-shadow">
                  <div>
                    <p className="text-xs text-gray-600 mb-2 font-medium">إجمالي الملاك</p>
                    <p className="text-2xl font-bold text-blue-800">{filteredOwners.length}</p>
                  </div>
                </Card>
                <Card className="bg-gradient-to-br from-green-50 to-green-100 border border-green-200/50 p-5 shadow-sm hover:shadow-md transition-shadow">
                  <div>
                    <p className="text-xs text-gray-600 mb-2 font-medium">إجمالي المساحة</p>
                    <p className="text-2xl font-bold text-green-800">
                      {formatCurrency(filteredOwners.reduce((sum, o) => sum + (Number(o.total_area_owned) || 0), 0))} م²
                    </p>
                  </div>
                </Card>
                <Card className="bg-gradient-to-br from-emerald-50 to-emerald-100 border border-emerald-200/50 p-5 shadow-sm hover:shadow-md transition-shadow">
                  <div>
                    <p className="text-xs text-gray-600 mb-2 font-medium">إجمالي المجموعات</p>
                    <p className="text-2xl font-bold text-emerald-800">
                      {formatCurrency(filteredOwners.reduce((sum, o) => sum + (Number(o.total_collections_share) || 0), 0))} د.ع
                    </p>
                  </div>
                </Card>
                <Card className="bg-gradient-to-br from-red-50 to-red-100 border border-red-200/50 p-5 shadow-sm hover:shadow-md transition-shadow">
                  <div>
                    <p className="text-xs text-gray-600 mb-2 font-medium">إجمالي المصروفات</p>
                    <p className="text-2xl font-bold text-red-800">
                      {formatCurrency(filteredOwners.reduce((sum, o) => sum + (Number(o.total_expenses_share) || 0), 0))} د.ع
                    </p>
                  </div>
                </Card>
                <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border border-purple-200/50 p-5 shadow-sm hover:shadow-md transition-shadow">
                  <div>
                    <p className="text-xs text-gray-600 mb-2 font-medium">إجمالي الصافي</p>
                    <p className={`text-2xl font-bold ${
                      filteredOwners.reduce((sum, o) => sum + (Number(o.net_amount) || 0), 0) >= 0
                        ? 'text-purple-800'
                        : 'text-red-800'
                    }`}>
                      {formatCurrency(filteredOwners.reduce((sum, o) => sum + (Number(o.net_amount) || 0), 0))} د.ع
                    </p>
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
