'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { collectorApi } from '../../lib/api';
import { Card, CardContent } from '../ui/card';
import { Receipt, DollarSign, Clock, CheckCircle, XCircle, Building2, User } from 'lucide-react';
import { FullPageLoading } from '../ui/UnifiedLoadingSystem';
import { CollectorActivity } from '../../types';
import { useIsMobile } from '../../hooks/useMediaQuery';
import { useSocket } from '../../hooks/useSocket';

interface CollectorActivityLogProps {
  collectorId: string;
  month: number;
  year: number;
}

export default function CollectorActivityLog({
  collectorId,
  month,
  year,
}: CollectorActivityLogProps) {
  const isMobile = useIsMobile();
  const queryClient = useQueryClient();
  const { socket, isConnected, on } = useSocket();
  const { data: activities = [], isLoading } = useQuery<CollectorActivity[]>({
    queryKey: ['collector-activities', collectorId, month, year],
    queryFn: () => collectorApi.getCollectorActivities(collectorId, month, year),
  });

  // Set up socket listeners for real-time activity updates
  useEffect(() => {
    if (!socket || !isConnected) return;

    // Payment recorded event
    const unsubscribePayment = on('payment_recorded', (data: any) => {
      console.log('Payment recorded:', data);
      // Only invalidate if it's for this collector and matches the month/year
      if (data.collector_id === collectorId && data.month === month && data.year === year) {
        queryClient.invalidateQueries({ queryKey: ['collector-activities', collectorId, month, year] });
      }
    });

    // Expense created event
    const unsubscribeExpenseCreated = on('expense_created', (data: any) => {
      console.log('Expense created:', data);
      // Only invalidate if it's for this collector
      if (data.collector_id === collectorId) {
        queryClient.invalidateQueries({ queryKey: ['collector-activities', collectorId, month, year] });
      }
    });

    // Expense approved event
    const unsubscribeExpenseApproved = on('expense_approved', (data: any) => {
      console.log('Expense approved:', data);
      // Only invalidate if it's for this collector
      if (data.collector_id === collectorId) {
        queryClient.invalidateQueries({ queryKey: ['collector-activities', collectorId, month, year] });
      }
    });

    // Expense rejected event
    const unsubscribeExpenseRejected = on('expense_rejected', (data: any) => {
      console.log('Expense rejected:', data);
      // Only invalidate if it's for this collector
      if (data.collector_id === collectorId) {
        queryClient.invalidateQueries({ queryKey: ['collector-activities', collectorId, month, year] });
      }
    });

    return () => {
      unsubscribePayment();
      unsubscribeExpenseCreated();
      unsubscribeExpenseApproved();
      unsubscribeExpenseRejected();
    };
  }, [socket, isConnected, on, queryClient, collectorId, month, year]);

  const formatCurrency = (amount: number | undefined): string => {
    if (amount === undefined || amount === null) return '0';
    return amount.toLocaleString('en-US', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    });
  };

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('ar-IQ', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getActivityIcon = (type: string, isMobile?: boolean) => {
    const colorClass = isMobile ? 'text-white' : '';
    switch (type) {
      case 'collection':
        return <Receipt className={`w-5 h-5 ${isMobile ? 'text-green-400' : 'text-green-600'}`} />;
      case 'expense':
        return <DollarSign className={`w-5 h-5 ${isMobile ? 'text-blue-400' : 'text-blue-600'}`} />;
      default:
        return <Clock className={`w-5 h-5 ${isMobile ? 'text-gray-400' : 'text-gray-600'}`} />;
    }
  };

  const getActivityColor = (type: string, status?: string) => {
    if (type === 'collection') {
      return 'border-green-200 bg-green-50';
    }
    if (type === 'expense') {
      if (status === 'approved') return 'border-green-200 bg-green-50';
      if (status === 'rejected') return 'border-red-200 bg-red-50';
      return 'border-yellow-200 bg-yellow-50';
    }
    return 'border-gray-200 bg-gray-50';
  };

  if (isLoading) {
    return <FullPageLoading text="جاري تحميل سجل الأنشطة..." />;
  }

  if (isMobile) {
    return (
      <div className="space-y-4">
        {activities.length === 0 ? (
          <Card className="bg-gray-800/60 border-gray-700/50">
            <CardContent className="p-8 text-center">
              <Clock className="w-16 h-16 mx-auto mb-4 text-gray-500" />
              <h3 className="text-base font-semibold text-white mb-2">لا توجد أنشطة</h3>
              <p className="text-sm text-gray-400">لا توجد أنشطة مسجلة لهذا المحصل في الفترة المحددة</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {activities.map((activity) => {
              const getMobileActivityColor = (type: string, status?: string) => {
                if (type === 'collection') {
                  return 'border-green-500/30 bg-green-500/10';
                }
                if (type === 'expense') {
                  if (status === 'approved') return 'border-green-500/30 bg-green-500/10';
                  if (status === 'rejected') return 'border-red-500/30 bg-red-500/10';
                  return 'border-yellow-500/30 bg-yellow-500/10';
                }
                return 'border-gray-500/30 bg-gray-500/10';
              };

              return (
                <Card key={activity.id} className={`bg-gray-800/60 border-2 ${getMobileActivityColor(activity.type, activity.details.status)}`}>
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                        activity.type === 'collection'
                          ? 'bg-green-500/20 border-2 border-green-400'
                          : activity.type === 'expense'
                          ? activity.details.status === 'approved'
                            ? 'bg-green-500/20 border-2 border-green-400'
                            : activity.details.status === 'rejected'
                            ? 'bg-red-500/20 border-2 border-red-400'
                            : 'bg-yellow-500/20 border-2 border-yellow-400'
                          : 'bg-gray-500/20 border-2 border-gray-400'
                      }`}>
                        {getActivityIcon(activity.type, true)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-white mb-1 text-sm">{activity.action_ar}</h4>
                        <p className="text-xs text-gray-400 mb-3">{formatDateTime(activity.timestamp)}</p>

                        {/* Activity details */}
                        <div className="space-y-2">
                          {activity.type === 'collection' && (
                            <div className="space-y-1.5 text-xs">
                              {activity.details.receipt_number && (
                                <div>
                                  <span className="text-gray-400">رقم الإيصال:</span>{' '}
                                  <span className="font-medium text-white">{activity.details.receipt_number}</span>
                                </div>
                              )}
                              {activity.details.amount && (
                                <div>
                                  <span className="text-gray-400">المبلغ:</span>{' '}
                                  <span className="font-medium text-green-400">
                                    {formatCurrency(activity.details.amount)} د.ع
                                  </span>
                                </div>
                              )}
                              {activity.details.payment_method && (
                                <div>
                                  <span className="text-gray-400">طريقة الدفع:</span>{' '}
                                  <span className="font-medium text-white">{activity.details.payment_method}</span>
                                </div>
                              )}
                              {activity.details.building_name_ar && (
                                <div className="flex items-center gap-1">
                                  <Building2 className="w-3 h-3 text-gray-400" />
                                  <span className="text-gray-300">{activity.details.building_name_ar}</span>
                                </div>
                              )}
                              {activity.details.unit_number && (
                                <div>
                                  <span className="text-gray-400">الوحدة:</span>{' '}
                                  <span className="font-medium text-white">{activity.details.unit_number}</span>
                                </div>
                              )}
                              {activity.details.renter_name && (
                                <div className="flex items-center gap-1">
                                  <User className="w-3 h-3 text-gray-400" />
                                  <span className="text-gray-300">{activity.details.renter_name}</span>
                                </div>
                              )}
                              {activity.details.notes && (
                                <div>
                                  <span className="text-gray-400">ملاحظات:</span>{' '}
                                  <span className="font-medium text-white">{activity.details.notes}</span>
                                </div>
                              )}
                            </div>
                          )}

                          {activity.type === 'expense' && (
                            <div className="space-y-1.5 text-xs">
                              {activity.details.amount && (
                                <div>
                                  <span className="text-gray-400">المبلغ:</span>{' '}
                                  <span className="font-medium text-blue-400">
                                    {formatCurrency(activity.details.amount)} د.ع
                                  </span>
                                </div>
                              )}
                              {activity.details.description && (
                                <div>
                                  <span className="text-gray-400">الوصف:</span>{' '}
                                  <span className="font-medium text-white">{activity.details.description}</span>
                                </div>
                              )}
                              {activity.details.status && (
                                <div>
                                  <span className="text-gray-400">الحالة:</span>{' '}
                                  <span
                                    className={`font-medium ${
                                      activity.details.status === 'approved'
                                        ? 'text-green-400'
                                        : activity.details.status === 'rejected'
                                        ? 'text-red-400'
                                        : 'text-yellow-400'
                                    }`}
                                  >
                                    {activity.details.status === 'approved'
                                      ? 'معتمد'
                                      : activity.details.status === 'rejected'
                                      ? 'مرفوض'
                                      : 'قيد المراجعة'}
                                  </span>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // Desktop Layout
  return (
    <div className="space-y-6">
      {activities.length === 0 ? (
        <Card className="p-12 text-center">
          <Clock className="w-16 h-16 mx-auto mb-4 text-gray-300" />
          <h3 className="text-lg font-semibold text-gray-800 mb-2">لا توجد أنشطة</h3>
          <p className="text-gray-600">لا توجد أنشطة مسجلة لهذا المحصل في الفترة المحددة</p>
        </Card>
      ) : (
        <div className="relative">
          {/* Timeline line */}
          <div className="absolute right-6 top-0 bottom-0 w-0.5 bg-gray-200" />

          <div className="space-y-6">
            {activities.map((activity, index) => (
              <div key={activity.id} className="relative flex items-start gap-4">
                {/* Timeline dot */}
                <div className="relative z-10 flex-shrink-0">
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center border-2 ${
                      activity.type === 'collection'
                        ? 'bg-green-100 border-green-400'
                        : activity.type === 'expense'
                        ? activity.details.status === 'approved'
                          ? 'bg-green-100 border-green-400'
                          : activity.details.status === 'rejected'
                          ? 'bg-red-100 border-red-400'
                          : 'bg-yellow-100 border-yellow-400'
                        : 'bg-gray-100 border-gray-400'
                    }`}
                  >
                    {getActivityIcon(activity.type)}
                  </div>
                </div>

                {/* Activity card */}
                <Card
                  className={`flex-1 p-4 border-2 ${getActivityColor(
                    activity.type,
                    activity.details.status
                  )}`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900 mb-1">{activity.action_ar}</h4>
                      <p className="text-sm text-gray-600">{formatDateTime(activity.timestamp)}</p>
                    </div>
                  </div>

                  {/* Activity details */}
                  <div className="mt-3 space-y-2">
                    {activity.type === 'collection' && (
                      <div className="grid grid-cols-2 gap-3 text-sm">
                        {activity.details.receipt_number && (
                          <div>
                            <span className="text-gray-600">رقم الإيصال:</span>{' '}
                            <span className="font-medium">{activity.details.receipt_number}</span>
                          </div>
                        )}
                        {activity.details.amount && (
                          <div>
                            <span className="text-gray-600">المبلغ:</span>{' '}
                            <span className="font-medium text-green-700">
                              {formatCurrency(activity.details.amount)} دينار
                            </span>
                          </div>
                        )}
                        {activity.details.payment_method && (
                          <div>
                            <span className="text-gray-600">طريقة الدفع:</span>{' '}
                            <span className="font-medium">{activity.details.payment_method}</span>
                          </div>
                        )}
                        {activity.details.building_name_ar && (
                          <div className="flex items-center gap-1">
                            <Building2 className="w-4 h-4 text-gray-400" />
                            <span className="text-gray-600">{activity.details.building_name_ar}</span>
                          </div>
                        )}
                        {activity.details.unit_number && (
                          <div>
                            <span className="text-gray-600">الوحدة:</span>{' '}
                            <span className="font-medium">{activity.details.unit_number}</span>
                          </div>
                        )}
                        {activity.details.renter_name && (
                          <div className="flex items-center gap-1">
                            <User className="w-4 h-4 text-gray-400" />
                            <span className="text-gray-600">{activity.details.renter_name}</span>
                          </div>
                        )}
                        {activity.details.notes && (
                          <div className="col-span-2">
                            <span className="text-gray-600">ملاحظات:</span>{' '}
                            <span className="font-medium">{activity.details.notes}</span>
                          </div>
                        )}
                      </div>
                    )}

                    {activity.type === 'expense' && (
                      <div className="space-y-2 text-sm">
                        {activity.details.amount && (
                          <div>
                            <span className="text-gray-600">المبلغ:</span>{' '}
                            <span className="font-medium text-blue-700">
                              {formatCurrency(activity.details.amount)} دينار
                            </span>
                          </div>
                        )}
                        {activity.details.description && (
                          <div>
                            <span className="text-gray-600">الوصف:</span>{' '}
                            <span className="font-medium">{activity.details.description}</span>
                          </div>
                        )}
                        {activity.details.status && (
                          <div>
                            <span className="text-gray-600">الحالة:</span>{' '}
                            <span
                              className={`font-medium ${
                                activity.details.status === 'approved'
                                  ? 'text-green-700'
                                  : activity.details.status === 'rejected'
                                  ? 'text-red-700'
                                  : 'text-yellow-700'
                              }`}
                            >
                              {activity.details.status === 'approved'
                                ? 'معتمد'
                                : activity.details.status === 'rejected'
                                ? 'مرفوض'
                                : 'قيد المراجعة'}
                            </span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </Card>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

