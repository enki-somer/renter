'use client';

import { User, Phone, Mail, MapPin, Calendar, DollarSign, Home, Building2, FileText, AlertCircle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { formatCurrency, formatDate } from '@/utils/formatters';
import { useQuery } from '@tanstack/react-query';
import { ownerApi } from '@/lib/api';

interface MobileOwnerTenantsTabProps {
  month?: number;
  year?: number;
  selectedBuildingId?: string | null;
}

interface Tenant {
  id: string;
  name: string;
  phone?: string;
  email?: string;
  national_id?: string;
  address?: string;
  address_ar?: string;
  emergency_contact_name?: string;
  emergency_contact_phone?: string;
  notes?: string;
  notes_ar?: string;
  profile_picture?: string;
  profile_picture_mime_type?: string;
  created_at: string;
  updated_at: string;
  active_lease?: {
    id: string;
    rent_amount: number;
    rent_type: 'monthly' | 'annual';
    rent_type_ar: string;
    lease_start_date: string;
    lease_end_date?: string;
    status: 'active' | 'expired' | 'terminated';
    status_ar: string;
    payment_day: number;
    unit: {
      id: string;
      unit_number: string;
      unit_display_name?: string;
      unit_type: 'apartment' | 'shop' | 'office';
      unit_type_ar: string;
      floor_number: number;
      building_id: string;
      building_name: string;
      building_name_ar: string;
    };
  } | null;
}

export default function MobileOwnerTenantsTab({ month, year, selectedBuildingId }: MobileOwnerTenantsTabProps) {
  const { data: tenants = [], isLoading } = useQuery<Tenant[]>({
    queryKey: ['owner-renters', selectedBuildingId],
    queryFn: () => ownerApi.getRenters(selectedBuildingId || undefined),
    enabled: !!selectedBuildingId,
  });

  if (!selectedBuildingId) {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-4">
        <p className="text-lg text-gray-400 mb-2 font-medium">اختر مبنى لعرض المستأجرين</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="bg-gray-800/60 border-gray-700/50 animate-pulse">
            <CardContent className="p-4">
              <div className="h-32"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (tenants.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-4">
        <User className="w-20 h-20 text-gray-600 mb-4" />
        <p className="text-lg text-gray-400 mb-2 font-medium">لا يوجد مستأجرين</p>
        <p className="text-sm text-gray-500 text-center">
          سيتم عرض المستأجرين هنا عند إضافة عقود إيجار
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-4">
      {/* Summary Card */}
      <Card className="bg-gradient-to-br from-blue-500/20 to-blue-600/10 border-blue-500/30">
        <CardContent className="p-5">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <p className="text-sm text-gray-300 mb-1">إجمالي المستأجرين</p>
              <p className="text-3xl font-bold text-blue-400">
                {tenants.length}
              </p>
              <p className="text-xs text-gray-400 mt-1">مستأجر نشط</p>
            </div>
            <div className="w-16 h-16 rounded-full bg-blue-500/20 flex items-center justify-center">
              <User className="h-8 w-8 text-blue-400" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tenants List */}
      <div className="space-y-3">
        {tenants.map((tenant) => (
          <Card
            key={tenant.id}
            className="bg-gray-800/60 border-gray-700/50 hover:bg-gray-800/80 transition-colors"
          >
            <CardContent className="p-4">
              <div className="space-y-4">
                {/* Tenant Header with Profile Picture */}
                <div className="flex items-start gap-4">
                  {tenant.profile_picture ? (
                    <img
                      src={tenant.profile_picture}
                      alt={tenant.name}
                      className="w-16 h-16 rounded-full object-cover border-2 border-primary/50 flex-shrink-0"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center border-2 border-primary/50 flex-shrink-0">
                      <User className="h-8 w-8 text-primary" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-bold text-white mb-1">{tenant.name}</h3>
                    {tenant.active_lease && (
                      <div className="flex items-center gap-2 mt-2">
                        <div className="flex items-center gap-1.5">
                          <Building2 className="h-4 w-4 text-gray-400" />
                          <span className="text-sm text-gray-300">{tenant.active_lease.unit.building_name_ar}</span>
                        </div>
                        <span className="text-gray-500">•</span>
                        <div className="flex items-center gap-1.5">
                          <Home className="h-4 w-4 text-gray-400" />
                          <span className="text-sm text-gray-300">
                            {tenant.active_lease.unit.unit_display_name || tenant.active_lease.unit.unit_number}
                          </span>
                        </div>
                        <span className="text-gray-500">•</span>
                        <span className="text-sm text-gray-400">طابق {tenant.active_lease.unit.floor_number}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Contact Information */}
                <div className="grid grid-cols-1 gap-2">
                  {tenant.phone && (
                    <div className="flex items-center gap-3 p-2 bg-gray-700/50 rounded-lg">
                      <Phone className="h-4 w-4 text-primary flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-gray-400">الهاتف</p>
                        <a href={`tel:${tenant.phone}`} className="text-sm font-medium text-white break-all">
                          {tenant.phone}
                        </a>
                      </div>
                    </div>
                  )}
                  {tenant.email && (
                    <div className="flex items-center gap-3 p-2 bg-gray-700/50 rounded-lg">
                      <Mail className="h-4 w-4 text-primary flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-gray-400">البريد الإلكتروني</p>
                        <a href={`mailto:${tenant.email}`} className="text-sm font-medium text-white break-all">
                          {tenant.email}
                        </a>
                      </div>
                    </div>
                  )}
                  {tenant.national_id && (
                    <div className="flex items-center gap-3 p-2 bg-gray-700/50 rounded-lg">
                      <FileText className="h-4 w-4 text-primary flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-gray-400">الهوية الوطنية</p>
                        <p className="text-sm font-medium text-white">{tenant.national_id}</p>
                      </div>
                    </div>
                  )}
                  {(tenant.address || tenant.address_ar) && (
                    <div className="flex items-center gap-3 p-2 bg-gray-700/50 rounded-lg">
                      <MapPin className="h-4 w-4 text-primary flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-gray-400">العنوان</p>
                        <p className="text-sm font-medium text-white">{tenant.address_ar || tenant.address}</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Lease Information */}
                {tenant.active_lease && (
                  <div className="border-t border-gray-700/50 pt-4 space-y-2">
                    <h4 className="text-sm font-semibold text-gray-300 mb-2">معلومات العقد</h4>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="p-2 bg-gray-700/50 rounded-lg">
                        <p className="text-xs text-gray-400 mb-1">مبلغ الإيجار</p>
                        <p className="text-base font-bold text-emerald-400">
                          {formatCurrency(tenant.active_lease.rent_amount)} د.ع
                        </p>
                        <p className="text-xs text-gray-400 mt-1">{tenant.active_lease.rent_type_ar}</p>
                      </div>
                      <div className="p-2 bg-gray-700/50 rounded-lg">
                        <p className="text-xs text-gray-400 mb-1">يوم الدفع</p>
                        <p className="text-base font-bold text-white">
                          {tenant.active_lease.payment_day}
                        </p>
                        <p className="text-xs text-gray-400 mt-1">من كل شهر</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 p-2 bg-gray-700/50 rounded-lg">
                      <Calendar className="h-4 w-4 text-primary flex-shrink-0" />
                      <div className="flex-1">
                        <p className="text-xs text-gray-400">تاريخ البدء</p>
                        <p className="text-sm font-medium text-white">
                          {formatDate(tenant.active_lease.lease_start_date)}
                        </p>
                      </div>
                      {tenant.active_lease.lease_end_date && (
                        <>
                          <span className="text-gray-500">-</span>
                          <div className="flex-1">
                            <p className="text-xs text-gray-400">تاريخ الانتهاء</p>
                            <p className="text-sm font-medium text-white">
                              {formatDate(tenant.active_lease.lease_end_date)}
                            </p>
                          </div>
                        </>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs px-2 py-1 rounded ${
                        tenant.active_lease.status === 'active'
                          ? 'bg-emerald-500/20 text-emerald-400'
                          : 'bg-gray-500/20 text-gray-400'
                      }`}>
                        {tenant.active_lease.status_ar}
                      </span>
                      <span className="text-xs px-2 py-1 bg-blue-500/20 text-blue-400 rounded">
                        {tenant.active_lease.unit.unit_type_ar}
                      </span>
                    </div>
                  </div>
                )}

                {/* Emergency Contact */}
                {(tenant.emergency_contact_name || tenant.emergency_contact_phone) && (
                  <div className="border-t border-gray-700/50 pt-4">
                    <h4 className="text-sm font-semibold text-gray-300 mb-2">جهة الاتصال الطارئة</h4>
                    <div className="space-y-2">
                      {tenant.emergency_contact_name && (
                        <div className="flex items-center gap-2 p-2 bg-gray-700/50 rounded-lg">
                          <User className="h-4 w-4 text-primary flex-shrink-0" />
                          <div className="flex-1 min-w-0">
                            <p className="text-xs text-gray-400">الاسم</p>
                            <p className="text-sm font-medium text-white">{tenant.emergency_contact_name}</p>
                          </div>
                        </div>
                      )}
                      {tenant.emergency_contact_phone && (
                        <div className="flex items-center gap-2 p-2 bg-gray-700/50 rounded-lg">
                          <Phone className="h-4 w-4 text-primary flex-shrink-0" />
                          <div className="flex-1 min-w-0">
                            <p className="text-xs text-gray-400">الهاتف</p>
                            <a href={`tel:${tenant.emergency_contact_phone}`} className="text-sm font-medium text-white">
                              {tenant.emergency_contact_phone}
                            </a>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Notes */}
                {(tenant.notes || tenant.notes_ar) && (
                  <div className="border-t border-gray-700/50 pt-4">
                    <h4 className="text-sm font-semibold text-gray-300 mb-2">ملاحظات</h4>
                    <div className="p-2 bg-gray-700/50 rounded-lg">
                      <p className="text-sm text-gray-300">{tenant.notes_ar || tenant.notes}</p>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

