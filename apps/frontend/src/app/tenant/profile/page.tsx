'use client';

import { useQuery } from '@tanstack/react-query';
import { tenantApi } from '@/lib/api';
import { FullPageLoading } from '@/components/ui/UnifiedLoadingSystem';
import { User, Phone, Mail, MapPin, Shield, Lock } from 'lucide-react';

export default function TenantProfilePage() {
  const { data: dashboard, isLoading } = useQuery({
    queryKey: ['tenant', 'dashboard'],
    queryFn: tenantApi.getDashboard,
  });

  if (isLoading) {
    return <FullPageLoading text="جاري تحميل الملف الشخصي..." />;
  }

  if (!dashboard) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-600">فشل في تحميل البيانات</p>
      </div>
    );
  }

  const { renter } = dashboard;

  return (
    <div className="space-y-4 md:space-y-6 max-w-2xl md:mx-auto">
      <div className="bg-white rounded-2xl p-4 md:p-6 shadow-sm border border-gray-200">
        <h2 className="text-lg md:text-xl font-bold text-gray-900 mb-4 md:mb-6">الملف الشخصي</h2>
        <div className="flex items-center gap-4 md:gap-6 mb-6">
          {renter.profile_picture ? (
            <img
              src={renter.profile_picture}
              alt={renter.name}
              className="w-20 h-20 md:w-24 md:h-24 rounded-full object-cover border-2 border-blue-100"
            />
          ) : (
            <div className="w-20 h-20 md:w-24 md:h-24 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center">
              <span className="text-white text-2xl md:text-3xl font-bold">
                {renter.name.charAt(0)}
              </span>
            </div>
          )}
          <div>
            <h3 className="text-xl md:text-2xl font-bold text-gray-900">{renter.name}</h3>
            <p className="text-sm md:text-base text-gray-500">مستأجر</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-5 md:p-6 shadow-sm border border-gray-200 space-y-4 md:space-y-5">
        <div className="flex items-center gap-3 md:gap-4">
          <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-blue-100 flex items-center justify-center flex-shrink-0">
            <Phone className="w-5 h-5 md:w-6 md:h-6 text-blue-600" />
          </div>
          <div className="flex-1">
            <p className="text-sm md:text-base text-gray-500">رقم الهاتف</p>
            <p className="font-semibold text-gray-900 md:text-lg">{renter.phone || 'غير متوفر'}</p>
          </div>
        </div>

        {renter.email && (
          <div className="flex items-center gap-3 md:gap-4 pt-4 md:pt-5 border-t border-gray-200">
            <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-blue-100 flex items-center justify-center flex-shrink-0">
              <Mail className="w-5 h-5 md:w-6 md:h-6 text-blue-600" />
            </div>
            <div className="flex-1">
              <p className="text-sm md:text-base text-gray-500">البريد الإلكتروني</p>
              <p className="font-semibold text-gray-900 md:text-lg break-all">{renter.email}</p>
            </div>
          </div>
        )}

        {renter.address_ar && (
          <div className="flex items-center gap-3 md:gap-4 pt-4 md:pt-5 border-t border-gray-200">
            <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-blue-100 flex items-center justify-center flex-shrink-0">
              <MapPin className="w-5 h-5 md:w-6 md:h-6 text-blue-600" />
            </div>
            <div className="flex-1">
              <p className="text-sm md:text-base text-gray-500">العنوان</p>
              <p className="font-semibold text-gray-900 md:text-lg">{renter.address_ar}</p>
            </div>
          </div>
        )}

        {renter.national_id && (
          <div className="flex items-center gap-3 md:gap-4 pt-4 md:pt-5 border-t border-gray-200">
            <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-blue-100 flex items-center justify-center flex-shrink-0">
              <Shield className="w-5 h-5 md:w-6 md:h-6 text-blue-600" />
            </div>
            <div className="flex-1">
              <p className="text-sm md:text-base text-gray-500">رقم البطاقة الموحدة</p>
              <p className="font-semibold text-gray-900 md:text-lg">{renter.national_id}</p>
            </div>
          </div>
        )}
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 md:p-5">
        <div className="flex items-center gap-2 mb-2">
          <Lock className="w-5 h-5 md:w-6 md:h-6 text-blue-600" />
          <p className="font-semibold text-blue-900 md:text-lg">عرض فقط</p>
        </div>
        <p className="text-sm md:text-base text-blue-700">
          هذه البوابة للعرض فقط. لتعديل معلوماتك، يرجى الاتصال بالإدارة.
        </p>
      </div>
    </div>
  );
}

