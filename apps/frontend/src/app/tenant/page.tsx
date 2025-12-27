'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { tenantApi } from '@/lib/api';
import { FullPageLoading } from '@/components/ui/UnifiedLoadingSystem';
import TenantContractViewer from '@/components/contract/TenantContractViewer';
import { 
  Home, 
  Calendar, 
  DollarSign, 
  AlertCircle, 
  CheckCircle,
  Clock,
  MapPin,
  Building2,
  MessageSquare,
  FileText
} from 'lucide-react';
import { Button } from '@/components/ui/button';
// Date formatting helper
const formatDate = (dateStr: string): string => {
  const date = new Date(dateStr);
  const months = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
};

export default function TenantDashboardPage() {
  const [viewingContract, setViewingContract] = useState(false);
  
  const { data: dashboard, isLoading, error } = useQuery({
    queryKey: ['tenant', 'dashboard'],
    queryFn: tenantApi.getDashboard,
  });

  if (isLoading) {
    return <FullPageLoading text="جاري تحميل البيانات..." />;
  }

  if (error || !dashboard) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <p className="text-gray-600">فشل في تحميل البيانات</p>
        </div>
      </div>
    );
  }

  const { renter, lease, unit, building, current_payment, days_until_next_payment } = dashboard;

  // Calculate days remaining
  const daysRemaining = days_until_next_payment ?? 0;
  const isOverdue = daysRemaining < 0;
  const isDueSoon = daysRemaining >= 0 && daysRemaining <= 7;

  return (
    <div className="space-y-4 md:space-y-6">
      {/* Complaint Button Card */}
      <a 
        href="/tenant/complaints"
        className="block bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-5 md:p-6 shadow-lg border border-blue-400 cursor-pointer hover:shadow-xl transition-all duration-200 active:scale-[0.98]"
      >
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 md:w-14 md:h-14 bg-white/20 rounded-xl flex items-center justify-center">
            <MessageSquare className="w-6 h-6 md:w-7 md:h-7 text-white" />
          </div>
          <div className="flex-1">
            <h3 className="text-lg md:text-xl font-bold text-white mb-1">الشكاوى</h3>
            <p className="text-sm md:text-base text-blue-100">
              عرض ورفع الشكاوى
            </p>
          </div>
          <div className="text-white">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </div>
        </div>
      </a>

      {/* Profile Header */}
      <div className="bg-white rounded-2xl p-4 md:p-6 shadow-sm border border-gray-200">
        <div className="flex items-center gap-4">
          {renter.profile_picture ? (
            <img
              src={renter.profile_picture}
              alt={renter.name}
              className="w-16 h-16 md:w-20 md:h-20 rounded-full object-cover border-2 border-blue-100"
            />
          ) : (
            <div className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center">
              <span className="text-white text-xl md:text-2xl font-bold">
                {renter.name.charAt(0)}
              </span>
            </div>
          )}
          <div className="flex-1">
            <h2 className="text-lg md:text-xl font-bold text-gray-900">{renter.name}</h2>
            <p className="text-sm md:text-base text-gray-500">مستأجر</p>
          </div>
        </div>
      </div>

      {/* Rent Status Card */}
      {current_payment && (
        <div
          className={`bg-white rounded-2xl p-5 md:p-6 shadow-sm border-2 ${
            isOverdue
              ? 'border-red-200 bg-red-50'
              : isDueSoon
              ? 'border-orange-200 bg-orange-50'
              : 'border-green-200 bg-green-50'
          }`}
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              {isOverdue ? (
                <AlertCircle className="w-5 h-5 text-red-600" />
              ) : isDueSoon ? (
                <Clock className="w-5 h-5 text-orange-600" />
              ) : (
                <CheckCircle className="w-5 h-5 text-green-600" />
              )}
              <h3 className="font-bold text-gray-900">حالة الإيجار</h3>
            </div>
            <span
              className={`px-3 py-1 rounded-full text-xs font-semibold ${
                isOverdue
                  ? 'bg-red-100 text-red-700'
                  : isDueSoon
                  ? 'bg-orange-100 text-orange-700'
                  : 'bg-green-100 text-green-700'
              }`}
            >
              {current_payment.status_ar}
            </span>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-gray-600">المبلغ المستحق</span>
              <span className="font-bold text-lg text-gray-900">
                {current_payment.amount.toLocaleString()} د.ع
              </span>
            </div>

            {daysRemaining !== null && (
              <div className="flex items-center justify-between pt-2 border-t border-gray-200">
                <span className="text-gray-600">الأيام المتبقية</span>
                <span
                  className={`font-bold text-xl ${
                    isOverdue
                      ? 'text-red-600'
                      : isDueSoon
                      ? 'text-orange-600'
                      : 'text-green-600'
                  }`}
                >
                  {isOverdue ? `${Math.abs(daysRemaining)} يوم متأخر` : `${daysRemaining} يوم`}
                </span>
              </div>
            )}

            {current_payment.due_date && (
              <div className="flex items-center gap-2 text-sm text-gray-500 pt-1">
                <Calendar className="w-4 h-4" />
                <span>
                  تاريخ الاستحقاق: {formatDate(current_payment.due_date)}
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Unit and Lease Information - Grid Layout for Tablets */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
        {/* Unit Information */}
        {unit && building && (
          <div className="bg-white rounded-2xl p-5 md:p-6 shadow-sm border border-gray-200">
            <div className="flex items-center gap-2 mb-4">
              <Home className="w-5 h-5 text-blue-600" />
              <h3 className="font-bold text-gray-900 md:text-lg">الوحدة المستأجرة</h3>
            </div>
            <div className="space-y-2 md:space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-gray-600 md:text-base">رقم الوحدة</span>
                <span className="font-semibold text-gray-900 md:text-base">{unit.unit_number}</span>
              </div>
              {unit.unit_display_name && (
                <div className="flex items-center justify-between">
                  <span className="text-gray-600 md:text-base">اسم الوحدة</span>
                  <span className="font-semibold text-gray-900 md:text-base">{unit.unit_display_name}</span>
                </div>
              )}
              <div className="flex items-center justify-between">
                <span className="text-gray-600 md:text-base">نوع الوحدة</span>
                <span className="font-semibold text-gray-900 md:text-base">{unit.unit_type_ar}</span>
              </div>
              {building && (
                <div className="flex items-center gap-2 pt-2 border-t border-gray-200">
                  <Building2 className="w-4 h-4 md:w-5 md:h-5 text-gray-400" />
                  <span className="text-sm md:text-base text-gray-600">{building.name_ar}</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Lease Information */}
        {lease && (
          <div className="bg-white rounded-2xl p-5 md:p-6 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-blue-600" />
                <h3 className="font-bold text-gray-900 md:text-lg">معلومات العقد</h3>
              </div>
              <Button
                onClick={() => setViewingContract(true)}
                size="sm"
                variant="outline"
                className="gap-2 text-blue-600 hover:bg-blue-50 hover:border-blue-300"
              >
                <FileText className="w-4 h-4" />
                عرض العقد
              </Button>
            </div>
            <div className="space-y-2 md:space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-gray-600 md:text-base">مبلغ الإيجار</span>
                <span className="font-semibold text-gray-900 md:text-base">
                  {lease.rent_amount.toLocaleString()} د.ع / {lease.rent_type_ar}
                </span>
              </div>
              {lease.lease_start_date && (
                <div className="flex items-center justify-between">
                  <span className="text-gray-600 md:text-base">تاريخ البدء</span>
                  <span className="font-semibold text-gray-900 md:text-base">
                    {formatDate(lease.lease_start_date)}
                  </span>
                </div>
              )}
              {lease.lease_end_date && (
                <div className="flex items-center justify-between">
                  <span className="text-gray-600 md:text-base">تاريخ الانتهاء</span>
                  <span className="font-semibold text-gray-900 md:text-base">
                    {formatDate(lease.lease_end_date)}
                  </span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* No Active Lease Message */}
      {!lease && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-5 md:p-6 text-center">
          <AlertCircle className="w-8 h-8 md:w-10 md:h-10 text-yellow-600 mx-auto mb-2" />
          <p className="text-gray-700 font-medium md:text-lg">لا يوجد عقد نشط</p>
          <p className="text-sm md:text-base text-gray-500 mt-1">يرجى الاتصال بالإدارة</p>
        </div>
      )}

      {/* Contract Viewer Modal - Read-only PDF for tenants */}
      {lease && viewingContract && (
        <TenantContractViewer
          leaseId={lease.id}
          onClose={() => setViewingContract(false)}
        />
      )}
    </div>
  );
}

