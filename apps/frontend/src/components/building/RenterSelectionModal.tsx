'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { X, User, Phone, Mail, Plus, ArrowRight, Search, Hash } from 'lucide-react';
import { renterApi } from '../../lib/api';
import { Renter, Unit } from '../../types';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Card } from '../ui/card';
import { FullPageLoading } from '../ui/UnifiedLoadingSystem';

interface RenterSelectionModalProps {
  unit: Unit;
  isOpen: boolean;
  onClose: () => void;
  onSelectRenter: (renter: Renter, unit: Unit) => void;
}

export default function RenterSelectionModal({ 
  unit, 
  isOpen, 
  onClose, 
  onSelectRenter 
}: RenterSelectionModalProps) {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState('');

  // Fetch renters
  const { data: renters = [], isLoading, error } = useQuery({
    queryKey: ['renters'],
    queryFn: renterApi.getAll,
    enabled: isOpen, // Only fetch when modal is open
  });

  // Filter renters based on search term
  const filteredRenters = renters.filter((renter) =>
    renter.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    renter.name_ar?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    renter.phone?.includes(searchTerm) ||
    renter.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSelectRenter = (renter: Renter) => {
    onSelectRenter(renter, unit);
    onClose();
  };

  const handleNavigateToRenters = () => {
    onClose();
    router.push('/renters');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                إضافة مستأجر للوحدة
              </h2>
              <p className="text-gray-600 mt-1">
                الوحدة {unit.unit_number} - {unit.unit_type_ar}
              </p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
            >
              <X className="w-5 h-5" />
            </Button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <FullPageLoading text="جاري تحميل المستأجرين..." />
            </div>
          ) : error ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <X className="w-8 h-8 text-red-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                خطأ في تحميل المستأجرين
              </h3>
              <p className="text-gray-600 mb-4">
                حدث خطأ أثناء تحميل قائمة المستأجرين
              </p>
              <Button onClick={onClose}>
                إغلاق
              </Button>
            </div>
          ) : renters.length === 0 ? (
            // No renters exist
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <User className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                لا يوجد مستأجرين مسجلين
              </h3>
              <p className="text-gray-600 mb-6">
                يجب إنشاء مستأجر جديد أولاً قبل إضافته للوحدة
              </p>
              <div className="flex gap-3 justify-center">
                <Button onClick={handleNavigateToRenters} className="flex items-center gap-2">
                  <Plus className="w-4 h-4" />
                  إنشاء مستأجر جديد
                </Button>
                <Button variant="outline" onClick={onClose}>
                  إلغاء
                </Button>
              </div>
            </div>
          ) : (
            // Show renters list
            <>
              {/* Search */}
              <div className="mb-6">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    placeholder="البحث في المستأجرين..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              {/* Renter count */}
              <div className="mb-4">
                <p className="text-sm text-gray-600">
                  {filteredRenters.length} من {renters.length} مستأجر
                </p>
              </div>

              {/* Renter list */}
              {filteredRenters.length === 0 ? (
                <div className="text-center py-8">
                  <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <User className="w-6 h-6 text-gray-400" />
                  </div>
                  <p className="text-gray-600">
                    لا توجد نتائج للبحث
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-h-96 overflow-y-auto">
                  {filteredRenters.map((renter) => (
                    <Card 
                      key={renter.id} 
                      className="p-4 hover:shadow-md transition-shadow cursor-pointer border-2 hover:border-blue-200"
                      onClick={() => handleSelectRenter(renter)}
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                          {renter.profile_picture ? (
                            <img 
                              src={renter.profile_picture} 
                              alt={renter.name}
                              className="w-10 h-10 rounded-full object-cover"
                            />
                          ) : (
                            <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                              <User className="w-5 h-5 text-gray-500" />
                            </div>
                          )}
                          <div>
                            <h3 className="font-semibold text-gray-900">
                              {renter.name_ar || renter.name}
                            </h3>
                            {renter.name_ar && renter.name !== renter.name_ar && (
                              <p className="text-sm text-gray-500">{renter.name}</p>
                            )}
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-gray-400" />
                      </div>

                      <div className="space-y-2">
                        {renter.phone && (
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <Phone className="w-3 h-3" />
                            {renter.phone}
                          </div>
                        )}
                        {renter.email && (
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <Mail className="w-3 h-3" />
                            {renter.email}
                          </div>
                        )}
                        {renter.national_id && (
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <Hash className="w-3 h-3" />
                            {renter.national_id}
                          </div>
                        )}
                      </div>

                      <div className="mt-3 pt-3 border-t border-gray-100">
                        <Button 
                          size="sm" 
                          className="w-full"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSelectRenter(renter);
                          }}
                        >
                          اختيار هذا المستأجر
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>
              )}

              {/* Footer actions */}
              <div className="mt-6 pt-6 border-t border-gray-200 flex justify-between">
                <Button variant="outline" onClick={handleNavigateToRenters}>
                  <Plus className="w-4 h-4 mr-2" />
                  إنشاء مستأجر جديد
                </Button>
                <Button variant="ghost" onClick={onClose}>
                  إلغاء
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
