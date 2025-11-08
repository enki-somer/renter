'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { Plus, Search, Edit, Trash2, User, Phone, Mail, MapPin, Calendar, Hash, FileText, AlertCircle } from 'lucide-react';
import { renterApi } from '../../lib/api';
import { Renter } from '../../types';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Card } from '../../components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../components/ui/table';
import RenterForm from '../../components/forms/RenterForm';
import LeaseForm from '../../components/forms/LeaseForm';
import ContractViewer from '../../components/lease/ContractViewer';
import AdminLayout from '../../components/layout/AdminLayout';
import { FullPageLoading } from '../../components/ui/UnifiedLoadingSystem';
import ConfirmationDialog from '../../components/ui/confirmation-dialog';
import { useConfirm } from '../../hooks/useConfirm';
import { toast } from 'sonner';

export default function RentersPage() {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingRenter, setEditingRenter] = useState<Renter | null>(null);
  const [assigningRenter, setAssigningRenter] = useState<Renter | null>(null);
  const [viewingContract, setViewingContract] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const confirm = useConfirm();

  // Fetch renters
  const { data: renters = [], isLoading, error } = useQuery({
    queryKey: ['renters'],
    queryFn: renterApi.getAll,
  });

  // Delete renter mutation
  const deleteRenterMutation = useMutation({
    mutationFn: renterApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['renters'] });
      toast.success('تم حذف المستأجر بنجاح', {
        description: 'تم حذف بيانات المستأجر من النظام',
      });
    },
    onError: (error: any) => {
      toast.error('فشل في حذف المستأجر', {
        description: error?.response?.data?.message || 'حدث خطأ غير متوقع',
      });
    },
  });

  // Show loading spinner while fetching renters
  if (isLoading) {
    return <FullPageLoading text="جاري تحميل المستأجرين..." />;
  }

  // Show error state with loading spinner if API fails
  if (error) {
    return <FullPageLoading text="جاري إعادة المحاولة..." />;
  }

  // Filter renters based on search term
  const filteredRenters = renters.filter((renter) =>
    renter.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    renter.phone?.includes(searchTerm) ||
    renter.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleDeleteRenter = async (id: string, name: string) => {
    const confirmed = await confirm.confirm({
      title: 'تأكيد حذف المستأجر',
      description: `هل أنت متأكد من حذف المستأجر "${name}"؟ سيتم حذف جميع البيانات المرتبطة بهذا المستأجر. لا يمكن التراجع عن هذا الإجراء.`,
      confirmText: 'حذف المستأجر',
      cancelText: 'إلغاء',
      variant: 'destructive',
    });

    if (confirmed) {
      try {
        await deleteRenterMutation.mutateAsync(id);
      } catch (error) {
        console.error('Error deleting renter:', error);
      }
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-center h-64">
            <div className="text-lg text-gray-600">جاري تحميل المستأجرين...</div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-center h-64">
            <div className="text-lg text-red-600">خطأ في تحميل المستأجرين</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <AdminLayout>
      <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-gray-800 to-gray-900 shadow-2xl border-b-4 border-primary">
        <div className="max-w-full mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center ml-4 shadow-lg">
                <User className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white">إدارة المستأجرين</h1>
                <p className="text-gray-300 mt-1 text-lg">
                  إجمالي المستأجرين: <span className="font-bold text-primary">{renters.length}</span>
                </p>
              </div>
            </div>
            <Button
              onClick={() => setShowCreateForm(true)}
              size="lg"
              className="px-8 shadow-lg"
            >
              <Plus className="w-5 h-5 ml-2" />
              إضافة مستأجر جديد
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-full mx-auto p-6">
        {/* Search Bar */}
        <div className="mb-8">
          <div className="relative max-w-2xl mx-auto">
            <Search className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-500 w-6 h-6" />
            <Input
              type="text"
              placeholder="البحث في المستأجرين (الاسم، الهاتف، البريد الإلكتروني...)"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pr-12 text-right text-lg h-14 bg-white/90 border-2 border-gray-300 focus:border-primary shadow-lg"
            />
          </div>
        </div>

        {/* Renters Table */}
        {filteredRenters.length === 0 ? (
          <Card className="p-12 text-center bg-white/95 shadow-2xl border-2 border-gray-200">
            <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-6">
              <User className="w-12 h-12 text-gray-500" />
            </div>
            <h3 className="text-xl font-bold text-gray-800 mb-3">
              {searchTerm ? 'لا توجد نتائج' : 'لا يوجد مستأجرون'}
            </h3>
            <p className="text-gray-600 mb-6 text-lg">
              {searchTerm
                ? 'لم يتم العثور على مستأجرين يطابقون البحث'
                : 'ابدأ بإضافة مستأجر جديد لإدارة العقارات'}
            </p>
            {!searchTerm && (
              <Button
                onClick={() => setShowCreateForm(true)}
                size="lg"
                className="px-8 shadow-lg"
              >
                <Plus className="w-5 h-5 ml-2" />
                إضافة مستأجر جديد
              </Button>
            )}
          </Card>
        ) : (
          <Card className="bg-gray-900 shadow-2xl border-2 border-gray-700">
            <div className="overflow-hidden">
              <Table className="w-full">
                <TableHeader>
                  <TableRow className="bg-gray-800 hover:bg-gray-800 border-b-4 border-primary">
                    <TableHead className="text-center py-4 px-3 text-sm font-bold text-white border-l-2 border-gray-600">
                      الصورة
                    </TableHead>
                    <TableHead className="text-center py-4 px-3 text-sm font-bold text-white border-l-2 border-gray-600">
                      الاسم
                    </TableHead>
                    <TableHead className="text-center py-4 px-3 text-sm font-bold text-white border-l-2 border-gray-600">
                      الهاتف
                    </TableHead>
                    <TableHead className="text-center py-4 px-3 text-sm font-bold text-white border-l-2 border-gray-600">
                      البريد الإلكتروني
                    </TableHead>
                    <TableHead className="text-center py-4 px-3 text-sm font-bold text-white border-l-2 border-gray-600">
                      العنوان
                    </TableHead>
                    <TableHead className="text-center py-4 px-3 text-sm font-bold text-white border-l-2 border-gray-600">
                      رقم الهوية
                    </TableHead>
                    <TableHead className="text-center py-4 px-3 text-sm font-bold text-white border-l-2 border-gray-600">
                      الوحدة المؤجرة
                    </TableHead>
                    <TableHead className="text-center py-4 px-3 text-sm font-bold text-white border-l-2 border-gray-600">
                      تاريخ الإنشاء
                    </TableHead>
                    <TableHead className="text-center py-4 px-3 text-sm font-bold text-white">
                      الإجراءات
                    </TableHead>
                  </TableRow>
                </TableHeader>
              
                <TableBody>
                  {filteredRenters.map((renter, index) => (
                    <TableRow 
                      key={renter.id}
                      className={`hover:bg-gray-700 transition-colors duration-200 cursor-pointer ${
                        index % 2 === 0 ? 'bg-gray-900' : 'bg-gray-800'
                      }`}
                      onClick={() => router.push(`/renters/${renter.id}`)}
                    >
                      {/* Profile Picture */}
                      <TableCell className="py-3 px-3 border-l-2 border-gray-600">
                        <div className="flex justify-center">
                          {renter.profile_picture ? (
                            <img
                              src={renter.profile_picture}
                              alt={renter.name}
                              className="w-20 h-20 rounded-full border-2 border-primary/40 object-cover hover:scale-110 transition-transform duration-200"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-full border-2 border-primary/40 bg-gray-600 flex items-center justify-center">
                              <User className="w-5 h-5 text-gray-300" />
                            </div>
                          )}
                        </div>
                      </TableCell>
                      
                      {/* Name */}
                      <TableCell className="py-3 px-3 border-l-2 border-gray-600">
                        <div className="text-center">
                          <div className="text-sm font-bold text-white">
                            {renter.name}
                          </div>
                        </div>
                      </TableCell>
                      
                      {/* Phone */}
                      <TableCell className="py-3 px-3 border-l-2 border-gray-600">
                        {renter.phone ? (
                          <div className="flex items-center justify-center text-sm text-white">
                            <Phone className="w-3 h-3 text-primary ml-1" />
                            <span dir="ltr" className="font-bold text-xs">{renter.phone}</span>
                          </div>
                        ) : (
                          <span className="text-gray-400 text-xs font-bold">غير محدد</span>
                        )}
                      </TableCell>
                      
                      {/* Email */}
                      <TableCell className="py-3 px-3 border-l-2 border-gray-600">
                        {renter.email ? (
                          <div className="flex items-center justify-center text-sm text-white">
                            <Mail className="w-3 h-3 text-primary ml-1" />
                            <span 
                              dir="ltr" 
                              className="font-bold text-xs max-w-24 truncate" 
                              title={renter.email}
                            >
                              {renter.email}
                            </span>
                          </div>
                        ) : (
                          <span className="text-gray-400 text-xs font-bold">غير محدد</span>
                        )}
                      </TableCell>
                      
                      {/* Address */}
                      <TableCell className="py-3 px-3 border-l-2 border-gray-600">
                        {renter.address ? (
                          <div className="flex items-center justify-center text-sm text-white">
                            <MapPin className="w-3 h-3 text-primary ml-1" />
                            <span 
                              className="font-bold text-xs max-w-24 truncate" 
                              title={renter.address_ar || renter.address}
                            >
                              {renter.address_ar || renter.address}
                            </span>
                          </div>
                        ) : (
                          <span className="text-gray-400 text-xs font-bold">غير محدد</span>
                        )}
                      </TableCell>
                      
                      {/* National ID */}
                      <TableCell className="py-3 px-3 border-l-2 border-gray-600">
                        {renter.national_id ? (
                          <div className="flex items-center justify-center text-sm text-white">
                            <Hash className="w-3 h-3 text-primary ml-1" />
                            <span className="font-bold text-xs">{renter.national_id}</span>
                          </div>
                        ) : (
                          <span className="text-gray-400 text-xs font-bold">غير محدد</span>
                        )}
                      </TableCell>
                      
                      {/* Assigned Unit */}
                      <TableCell className="py-3 px-3 border-l-2 border-gray-600">
                        {renter.active_lease ? (
                          <div className="text-center">
                            <div className="text-sm font-bold text-green-400">
                              {renter.active_lease.unit.building_name}
                            </div>
                            <div className="text-xs text-gray-300">
                              الطابق {renter.active_lease.unit.floor_number} - وحدة {renter.active_lease.unit.unit_number}
                            </div>
                            <div className="text-xs text-gray-400">
                              {renter.active_lease.unit.unit_type_ar}
                            </div>
                            {renter.active_lease.has_unpaid_insurance && (
                              <div className="mt-2">
                                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold bg-orange-100 text-orange-800 border border-orange-300">
                                  <AlertCircle className="w-3 h-3 ml-1" />
                                  تأمين غير مدفوع
                                </span>
                              </div>
                            )}
                          </div>
                        ) : (
                          <span className="text-gray-400 text-xs font-bold">غير مؤجر</span>
                        )}
                      </TableCell>
                      
                      {/* Created Date */}
                      <TableCell className="py-3 px-3 border-l-2 border-gray-600">
                        <div className="flex items-center justify-center text-sm text-white">
                          <Calendar className="w-3 h-3 text-primary ml-1" />
                          <span className="font-bold text-xs">
                            {new Date(renter.created_at).toLocaleDateString('en-GB')}
                          </span>
                        </div>
                      </TableCell>
                      
                      {/* Actions */}
                      <TableCell className="py-3 px-3">
                        <div className="flex items-center justify-center space-x-1 space-x-reverse" onClick={(e) => e.stopPropagation()}>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setEditingRenter(renter)}
                            className="h-7 w-7 p-0 border-white text-white hover:bg-white hover:text-gray-900 transition-all duration-200 hover:scale-105"
                            title="تعديل"
                          >
                            <Edit className="w-3 h-3" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setAssigningRenter(renter)}
                            className="h-7 w-7 p-0 border-green-400 text-green-400 hover:bg-green-400 hover:text-gray-900 transition-all duration-200 hover:scale-105"
                            title="تعيين إلى وحدة"
                          >
                            <User className="w-3 h-3" />
                          </Button>
                          {renter.active_lease && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setViewingContract(renter.active_lease!.id)}
                              className="h-7 w-7 p-0 border-blue-400 text-blue-400 hover:bg-blue-400 hover:text-gray-900 transition-all duration-200 hover:scale-105"
                              title="عرض العقد"
                            >
                              <FileText className="w-3 h-3" />
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleDeleteRenter(renter.id, renter.name)}
                            className="h-7 w-7 p-0 border-red-400 text-red-400 hover:bg-red-400 hover:text-gray-900 transition-all duration-200 hover:scale-105"
                            title="حذف"
                          >
                            <Trash2 className="w-3 h-3" />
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
      </div>

      {/* Create/Edit Renter Forms */}
      {showCreateForm && (
        <RenterForm
          onClose={() => setShowCreateForm(false)}
          onSuccess={() => {
            setShowCreateForm(false);
          }}
        />
      )}

      {editingRenter && (
        <RenterForm
          renter={editingRenter}
          onClose={() => setEditingRenter(null)}
          onSuccess={() => {
            setEditingRenter(null);
          }}
        />
      )}

      {assigningRenter && (
        <LeaseForm
          renterId={assigningRenter.id}
          onClose={() => setAssigningRenter(null)}
          onSuccess={() => {
            setAssigningRenter(null);
            // Invalidate building queries to refresh building overview pages
            queryClient.invalidateQueries({ queryKey: ['building'] });
            queryClient.invalidateQueries({ queryKey: ['buildings'] });
          }}
        />
      )}

      {viewingContract && (
        <ContractViewer
          leaseId={viewingContract}
          onClose={() => setViewingContract(null)}
          onEdit={() => {
            setViewingContract(null);
            // Find the renter with this lease and open edit form
            const renterWithLease = renters.find(r => r.active_lease?.id === viewingContract);
            if (renterWithLease) {
              setAssigningRenter(renterWithLease);
            }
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
        isLoading={deleteRenterMutation.isPending}
      />
      </div>
    </AdminLayout>
  );
}
