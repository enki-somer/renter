'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Search, Edit, Trash2, User, Phone, Mail, MapPin } from 'lucide-react';
import { renterApi } from '../../lib/api';
import { Renter } from '../../types';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Card } from '../../components/ui/card';
import RenterForm from '../../components/forms/RenterForm';
import LeaseForm from '../../components/forms/LeaseForm';
import AdminLayout from '../../components/layout/AdminLayout';

export default function RentersPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingRenter, setEditingRenter] = useState<Renter | null>(null);
  const [assigningRenter, setAssigningRenter] = useState<Renter | null>(null);
  const queryClient = useQueryClient();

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
    },
  });

  // Filter renters based on search term
  const filteredRenters = renters.filter((renter) =>
    renter.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    renter.name_ar?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    renter.phone?.includes(searchTerm) ||
    renter.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleDeleteRenter = async (id: string, name: string) => {
    if (window.confirm(`هل أنت متأكد من حذف المستأجر ${name}؟`)) {
      try {
        await deleteRenterMutation.mutateAsync(id);
      } catch (error) {
        console.error('Error deleting renter:', error);
        alert('فشل في حذف المستأجر');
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
      <div>
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">إدارة المستأجرين</h1>
              <p className="text-gray-600 mt-1">
                إجمالي المستأجرين: {renters.length}
              </p>
            </div>
            <Button
              onClick={() => setShowCreateForm(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              <Plus className="w-4 h-4 ml-2" />
              إضافة مستأجر جديد
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6">
        {/* Search Bar */}
        <div className="mb-6">
          <div className="relative">
            <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <Input
              type="text"
              placeholder="البحث في المستأجرين (الاسم، الهاتف، البريد الإلكتروني...)"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pr-10 text-right"
            />
          </div>
        </div>

        {/* Renters Grid */}
        {filteredRenters.length === 0 ? (
          <Card className="p-8 text-center">
            <User className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {searchTerm ? 'لا توجد نتائج' : 'لا يوجد مستأجرون'}
            </h3>
            <p className="text-gray-600 mb-4">
              {searchTerm
                ? 'لم يتم العثور على مستأجرين يطابقون البحث'
                : 'ابدأ بإضافة مستأجر جديد لإدارة العقارات'}
            </p>
            {!searchTerm && (
              <Button
                onClick={() => setShowCreateForm(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                <Plus className="w-4 h-4 ml-2" />
                إضافة مستأجر جديد
              </Button>
            )}
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredRenters.map((renter) => (
              <Card key={renter.id} className="p-6 hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">
                      {renter.name}
                    </h3>
                    {renter.name_ar && (
                      <p className="text-gray-600 text-sm">{renter.name_ar}</p>
                    )}
                  </div>
                  <div className="flex space-x-2 space-x-reverse">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setEditingRenter(renter)}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDeleteRenter(renter.id, renter.name)}
                      className="text-red-600 hover:text-red-700 hover:border-red-300"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                <div className="space-y-2">
                  {renter.phone && (
                    <div className="flex items-center text-sm text-gray-600">
                      <Phone className="w-4 h-4 ml-2" />
                      <span dir="ltr">{renter.phone}</span>
                    </div>
                  )}
                  {renter.email && (
                    <div className="flex items-center text-sm text-gray-600">
                      <Mail className="w-4 h-4 ml-2" />
                      <span dir="ltr">{renter.email}</span>
                    </div>
                  )}
                  {renter.address && (
                    <div className="flex items-center text-sm text-gray-600">
                      <MapPin className="w-4 h-4 ml-2" />
                      <span>{renter.address_ar || renter.address}</span>
                    </div>
                  )}
                  {renter.national_id && (
                    <div className="text-sm text-gray-600">
                      <span className="font-medium">رقم الهوية:</span> {renter.national_id}
                    </div>
                  )}
                </div>

                {renter.notes && (
                  <div className="mt-4 pt-4 border-t border-gray-100">
                    <p className="text-sm text-gray-600">
                      {renter.notes_ar || renter.notes}
                    </p>
                  </div>
                )}

                <div className="mt-4 pt-4 border-t border-gray-100">
                  <Button
                    size="sm"
                    className="w-full bg-green-600 hover:bg-green-700 text-white"
                    onClick={() => setAssigningRenter(renter)}
                  >
                    تعيين إلى وحدة
                  </Button>
                </div>
              </Card>
            ))}
          </div>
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
          }}
        />
      )}
      </div>
    </AdminLayout>
  );
}
