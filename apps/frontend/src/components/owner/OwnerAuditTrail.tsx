'use client';

import { DollarSign, TrendingDown, CheckCircle, XCircle, Building2, User, Home } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { FullPageLoading } from '@/components/ui/UnifiedLoadingSystem';

interface AuditTrailItem {
  id: string;
  type: 'collection' | 'admin_collection' | 'expense_approved' | 'expense_rejected';
  amount: number;
  description?: string;
  description_ar?: string;
  collector_name?: string;
  building_name?: string;
  building_name_ar?: string;
  unit_number?: string;
  renter_name?: string;
  created_at: string;
  metadata?: any;
}

interface OwnerAuditTrailProps {
  items: AuditTrailItem[];
  isLoading?: boolean;
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('ar-IQ', {
    style: 'currency',
    currency: 'IQD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatDateTime(date: string): string {
  return new Date(date).toLocaleString('ar-EG', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function getTypeIcon(type: AuditTrailItem['type']) {
  switch (type) {
    case 'collection':
      return <DollarSign className="h-5 w-5 text-green-600" />;
    case 'admin_collection':
      return <DollarSign className="h-5 w-5 text-blue-600" />;
    case 'expense_approved':
      return <CheckCircle className="h-5 w-5 text-red-600" />;
    case 'expense_rejected':
      return <XCircle className="h-5 w-5 text-gray-600" />;
  }
}

function getTypeLabel(type: AuditTrailItem['type']): string {
  switch (type) {
    case 'collection':
      return 'مجموعة من المحصل';
    case 'admin_collection':
      return 'مجموعة من الإدارة';
    case 'expense_approved':
      return 'مصروف معتمد';
    case 'expense_rejected':
      return 'مصروف مرفوض';
  }
}

function getTypeColor(type: AuditTrailItem['type']): string {
  switch (type) {
    case 'collection':
      return 'bg-green-50 border-green-200';
    case 'admin_collection':
      return 'bg-blue-50 border-blue-200';
    case 'expense_approved':
      return 'bg-red-50 border-red-200';
    case 'expense_rejected':
      return 'bg-gray-50 border-gray-200';
  }
}

export default function OwnerAuditTrail({ items, isLoading }: OwnerAuditTrailProps) {
  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <FullPageLoading text="جاري تحميل سجل التدقيق..." />
        </CardContent>
      </Card>
    );
  }

  if (items.length === 0) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center py-8 text-gray-500">
            <p>لا توجد سجلات في هذا الشهر</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="p-6">
        <div className="space-y-4">
          {items.map((item) => (
            <div
              key={item.id}
              className={`p-4 rounded-lg border-2 ${getTypeColor(item.type)} transition-all hover:shadow-md`}
            >
              <div className="flex items-start gap-4">
                {/* Icon */}
                <div className="p-2 bg-white rounded-lg shadow-sm">
                  {getTypeIcon(item.type)}
                </div>

                {/* Content */}
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <p className="font-semibold text-gray-900">{getTypeLabel(item.type)}</p>
                      <p className="text-sm text-gray-600">{formatDateTime(item.created_at)}</p>
                    </div>
                    <div className="text-left">
                      <p className={`text-lg font-bold ${
                        item.type.includes('expense') ? 'text-red-700' : 'text-green-700'
                      }`}>
                        {item.type.includes('expense') ? '-' : '+'} {formatCurrency(item.amount)}
                      </p>
                    </div>
                  </div>

                  {/* Details */}
                  <div className="space-y-1 text-sm text-gray-700">
                    {item.building_name_ar && (
                      <div className="flex items-center gap-2">
                        <Building2 className="h-4 w-4 text-gray-500" />
                        <span>{item.building_name_ar}</span>
                      </div>
                    )}
                    {item.unit_number && (
                      <div className="flex items-center gap-2">
                        <Home className="h-4 w-4 text-gray-500" />
                        <span>الوحدة {item.unit_number}</span>
                      </div>
                    )}
                    {item.renter_name && (
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4 text-gray-500" />
                        <span>المستأجر: {item.renter_name}</span>
                      </div>
                    )}
                    {item.collector_name && (
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4 text-gray-500" />
                        <span>المحصل: {item.collector_name}</span>
                      </div>
                    )}
                    {item.description_ar && (
                      <p className="mt-2 text-gray-600">{item.description_ar}</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}


