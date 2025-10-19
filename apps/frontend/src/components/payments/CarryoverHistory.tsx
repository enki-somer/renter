'use client';

import React from 'react';
import { 
  History, 
  ArrowRight, 
  Calendar, 
  DollarSign, 
  AlertTriangle,
  Info,
  TrendingUp
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { paymentApi } from '../../lib/api';
import { CarryoverHistory as CarryoverHistoryType } from '../../types';

interface CarryoverHistoryProps {
  paymentId: string;
  className?: string;   
}

export function CarryoverHistory({ paymentId, className = '' }: CarryoverHistoryProps) {
  const { data: history = [], isLoading, error } = useQuery({
    queryKey: ['carryover-history', paymentId],
    queryFn: () => paymentApi.getCarryoverHistory(paymentId),
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('ar-IQ', {
      style: 'currency',
      currency: 'IQD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ar-IQ', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (isLoading) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <History className="h-5 w-5" />
            تاريخ الترحيل
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <History className="h-5 w-5" />
            تاريخ الترحيل
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-center gap-2 text-red-700">
              <AlertTriangle className="h-4 w-4" />
              <span className="font-medium">خطأ في تحميل التاريخ</span>
            </div>
            <p className="text-red-600 text-sm mt-1">
              لا يمكن تحميل تاريخ الترحيل في الوقت الحالي
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (history.length === 0) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <History className="h-5 w-5" />
            تاريخ الترحيل
          </CardTitle>
          <CardDescription>
            سجل عمليات ترحيل المتأخرات والغرامات
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <History className="h-12 w-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 text-sm">
              لا توجد عمليات ترحيل لهذه الدفعة
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <History className="h-5 w-5" />
          تاريخ الترحيل
        </CardTitle>
        <CardDescription>
          سجل عمليات ترحيل المتأخرات والغرامات ({history.length} عملية)
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {history.map((record, index) => (
            <div key={record.id} className="relative">
              {/* Timeline Line */}
              {index < history.length - 1 && (
                <div className="absolute right-4 top-12 w-0.5 h-16 bg-gray-200"></div>
              )}
              
              <div className="flex items-start gap-4">
                {/* Timeline Dot */}
                <div className="flex items-center justify-center w-8 h-8 bg-blue-100 text-blue-600 rounded-full text-xs font-medium flex-shrink-0 mt-1">
                  {index + 1}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                    {/* Header */}
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <TrendingUp className="h-4 w-4 text-orange-500" />
                        <span className="font-medium text-gray-900">
                          {record.reason_ar}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 text-gray-500 text-sm">
                        <Calendar className="h-3 w-3" />
                        {formatDate(record.carryover_date)}
                      </div>
                    </div>

                    {/* Amount Details */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                      <div className="bg-orange-50 border border-orange-200 rounded-lg p-3">
                        <div className="flex items-center gap-2 text-orange-700 mb-1">
                          <DollarSign className="h-3 w-3" />
                          <span className="text-sm font-medium">مبلغ الترحيل</span>
                        </div>
                        <div className="text-orange-900 font-semibold">
                          {formatCurrency(record.carryover_amount)}
                        </div>
                      </div>

                      {record.penalty_amount > 0 && (
                        <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                          <div className="flex items-center gap-2 text-red-700 mb-1">
                            <AlertTriangle className="h-3 w-3" />
                            <span className="text-sm font-medium">غرامة التأخير</span>
                          </div>
                          <div className="text-red-900 font-semibold">
                            {formatCurrency(record.penalty_amount)}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Period Information */}
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                      <div className="flex items-center gap-2 text-blue-700 mb-2">
                        <ArrowRight className="h-3 w-3" />
                        <span className="text-sm font-medium">تفاصيل الترحيل</span>
                      </div>
                      <div className="text-sm text-blue-800 space-y-1">
                        <div className="flex justify-between">
                          <span>من الفترة:</span>
                          <span className="font-medium">
                            {record.from_period_start && record.from_period_end && (
                              `${new Date(record.from_period_start).toLocaleDateString('ar-IQ')} - ${new Date(record.from_period_end).toLocaleDateString('ar-IQ')}`
                            )}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span>إلى الفترة:</span>
                          <span className="font-medium">
                            {record.to_period_start && record.to_period_end && (
                              `${new Date(record.to_period_start).toLocaleDateString('ar-IQ')} - ${new Date(record.to_period_end).toLocaleDateString('ar-IQ')}`
                            )}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Notes */}
                    {record.notes_ar && (
                      <div className="mt-3 bg-gray-100 border border-gray-200 rounded-lg p-3">
                        <div className="flex items-start gap-2">
                          <Info className="h-3 w-3 text-gray-500 mt-0.5" />
                          <div className="text-sm text-gray-700">
                            <div className="font-medium mb-1">ملاحظات:</div>
                            <p>{record.notes_ar}</p>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Total Impact */}
                    <div className="mt-3 pt-3 border-t border-gray-200">
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-gray-600">إجمالي الأثر المالي:</span>
                        <span className="font-semibold text-gray-900">
                          {formatCurrency(record.carryover_amount + record.penalty_amount)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="mt-6 pt-4 border-t border-gray-200">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center gap-2 text-blue-700 mb-2">
              <Info className="h-4 w-4" />
              <span className="font-medium">ملخص الترحيل</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
              <div className="text-center">
                <div className="text-lg font-bold text-orange-600">
                  {formatCurrency(history.reduce((sum, record) => sum + record.carryover_amount, 0))}
                </div>
                <div className="text-gray-600">إجمالي المترحل</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold text-red-600">
                  {formatCurrency(history.reduce((sum, record) => sum + record.penalty_amount, 0))}
                </div>
                <div className="text-gray-600">إجمالي الغرامات</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold text-gray-900">
                  {formatCurrency(history.reduce((sum, record) => sum + record.carryover_amount + record.penalty_amount, 0))}
                </div>
                <div className="text-gray-600">إجمالي الأثر</div>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default CarryoverHistory;



