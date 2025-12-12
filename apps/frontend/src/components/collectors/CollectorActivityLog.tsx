'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { collectorApi } from '../../lib/api';
import { Card, CardContent } from '../ui/card';
import { 
  Receipt, 
  DollarSign, 
  Clock, 
  CheckCircle, 
  XCircle, 
  Building2, 
  User,
  Wallet,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import { FullPageLoading } from '../ui/UnifiedLoadingSystem';
import { CollectorActivity } from '../../types';
import { useIsMobile } from '../../hooks/useMediaQuery';
import { useSocket } from '../../hooks/useSocket';
import { 
  SectionCard, 
  TimelineItem, 
  StatusPill,
  EmptyState
} from './design-primitives';
import { formatCurrency } from '../../utils/formatters';
import { cn } from '../../lib/utils';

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

    const unsubscribePayment = on('payment_recorded', (data: any) => {
      if (data.collector_id === collectorId && data.month === month && data.year === year) {
        queryClient.invalidateQueries({ queryKey: ['collector-activities', collectorId, month, year] });
      }
    });

    const unsubscribeExpenseCreated = on('expense_created', (data: any) => {
      if (data.collector_id === collectorId) {
        queryClient.invalidateQueries({ queryKey: ['collector-activities', collectorId, month, year] });
      }
    });

    const unsubscribeExpenseApproved = on('expense_approved', (data: any) => {
      if (data.collector_id === collectorId) {
        queryClient.invalidateQueries({ queryKey: ['collector-activities', collectorId, month, year] });
      }
    });

    const unsubscribeExpenseRejected = on('expense_rejected', (data: any) => {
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

  const formatShortTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'الآن';
    if (diffMins < 60) return `منذ ${diffMins} دقيقة`;
    if (diffHours < 24) return `منذ ${diffHours} ساعة`;
    if (diffDays < 7) return `منذ ${diffDays} يوم`;
    return date.toLocaleDateString('ar-IQ', { month: 'short', day: 'numeric' });
  };

  const getActivityIcon = (type: string, status?: string) => {
    if (type === 'collection') {
      return <Receipt className="w-4 h-4" />;
    }
    if (type === 'expense') {
      if (status === 'approved') return <CheckCircle className="w-4 h-4" />;
      if (status === 'rejected') return <XCircle className="w-4 h-4" />;
      return <DollarSign className="w-4 h-4" />;
    }
    return <Clock className="w-4 h-4" />;
  };

  const getActivityTone = (type: string, status?: string) => {
    if (type === 'collection') return 'success';
    if (type === 'expense') {
      if (status === 'approved') return 'success';
      if (status === 'rejected') return 'danger';
      return 'warning';
    }
    return 'neutral';
  };

  if (isLoading) {
    return <FullPageLoading text="جاري تحميل سجل الأنشطة..." />;
  }

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.05 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, x: -16 },
    visible: { 
      opacity: 1, 
      x: 0,
      transition: { duration: 0.3, ease: 'easeOut' as const }
    }
  };

  if (isMobile) {
    return (
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="space-y-3"
      >
        {activities.length === 0 ? (
          <motion.div variants={itemVariants}>
            <Card className="bg-slate-800/60 border-slate-700/50">
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 rounded-2xl bg-slate-700/50 flex items-center justify-center mx-auto mb-4">
                  <Clock className="w-8 h-8 text-slate-500" />
                </div>
                <h3 className="text-base font-semibold text-white mb-2">لا توجد أنشطة</h3>
                <p className="text-sm text-slate-400">لا توجد أنشطة مسجلة لهذا المحصل في الفترة المحددة</p>
              </CardContent>
            </Card>
          </motion.div>
        ) : (
          activities.map((activity, index) => {
            const tone = getActivityTone(activity.type, activity.details.status);
            const toneColors = {
              success: {
                bg: 'bg-emerald-500/10',
                border: 'border-emerald-500/30',
                icon: 'bg-emerald-500/20 border-emerald-400 text-emerald-400',
                text: 'text-emerald-400'
              },
              warning: {
                bg: 'bg-amber-500/10',
                border: 'border-amber-500/30',
                icon: 'bg-amber-500/20 border-amber-400 text-amber-400',
                text: 'text-amber-400'
              },
              danger: {
                bg: 'bg-rose-500/10',
                border: 'border-rose-500/30',
                icon: 'bg-rose-500/20 border-rose-400 text-rose-400',
                text: 'text-rose-400'
              },
              neutral: {
                bg: 'bg-slate-500/10',
                border: 'border-slate-500/30',
                icon: 'bg-slate-500/20 border-slate-400 text-slate-400',
                text: 'text-slate-400'
              }
            };
            const colors = toneColors[tone as keyof typeof toneColors];

            return (
              <motion.div key={activity.id} variants={itemVariants}>
                <Card className={cn('border-2 overflow-hidden', colors.bg, colors.border)}>
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <div className={cn(
                        'w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 border-2',
                        colors.icon
                      )}>
                        {getActivityIcon(activity.type, activity.details.status)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <h4 className="font-semibold text-white text-sm truncate">{activity.action_ar}</h4>
                          <span className="text-[10px] text-slate-400 whitespace-nowrap">{formatShortTime(activity.timestamp)}</span>
                        </div>

                        {/* Activity details */}
                        <div className="space-y-1.5 text-xs">
                          {activity.type === 'collection' && (
                            <>
                              {activity.details.amount && (
                                <div className="flex items-center gap-1.5">
                                  <Wallet className="w-3 h-3 text-slate-400" />
                                  <span className={cn('font-bold tabular-nums', colors.text)}>
                                    {formatCurrency(activity.details.amount)} د.ع
                                  </span>
                                </div>
                              )}
                              {activity.details.building_name_ar && (
                                <div className="flex items-center gap-1.5">
                                  <Building2 className="w-3 h-3 text-slate-400" />
                                  <span className="text-slate-300">{activity.details.building_name_ar}</span>
                                </div>
                              )}
                              {activity.details.renter_name && (
                                <div className="flex items-center gap-1.5">
                                  <User className="w-3 h-3 text-slate-400" />
                                  <span className="text-slate-300">{activity.details.renter_name}</span>
                                </div>
                              )}
                            </>
                          )}

                          {activity.type === 'expense' && (
                            <>
                              {activity.details.amount && (
                                <div className="flex items-center gap-1.5">
                                  <Wallet className="w-3 h-3 text-slate-400" />
                                  <span className={cn('font-bold tabular-nums', colors.text)}>
                                    {formatCurrency(activity.details.amount)} د.ع
                                  </span>
                                </div>
                              )}
                              {activity.details.description && (
                                <p className="text-slate-300">{activity.details.description}</p>
                              )}
                              {activity.details.status && (
                                <StatusPill 
                                  tone={
                                    activity.details.status === 'approved' ? 'success' :
                                    activity.details.status === 'rejected' ? 'danger' : 'warning'
                                  }
                                  size="sm"
                                >
                                  {activity.details.status === 'approved' ? 'معتمد' :
                                   activity.details.status === 'rejected' ? 'مرفوض' : 'قيد المراجعة'}
                                </StatusPill>
                              )}
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })
        )}
      </motion.div>
    );
  }

  // Desktop Layout
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      {activities.length === 0 ? (
        <EmptyState
          icon={<Clock className="w-10 h-10" />}
          title="لا توجد أنشطة"
          description="لا توجد أنشطة مسجلة لهذا المحصل في الفترة المحددة"
        />
      ) : (
        <SectionCard
          title="سجل الأنشطة"
          description="تتبع التحصيلات والمصروفات والأحداث المرتبطة"
          icon={<Clock className="w-5 h-5" />}
        >
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="space-y-4"
          >
            {activities.map((activity, index) => {
              const tone = getActivityTone(activity.type, activity.details.status) as 'success' | 'warning' | 'danger' | 'neutral';

              return (
                <motion.div key={activity.id} variants={itemVariants}>
                  <TimelineItem
                    icon={getActivityIcon(activity.type, activity.details.status)}
                    title={activity.action_ar}
                    timestamp={formatDateTime(activity.timestamp)}
                    tone={tone}
                    meta={
                      activity.type === 'collection'
                        ? activity.details.payment_method
                        : activity.details.status
                        ? activity.details.status === 'approved'
                          ? 'معتمد'
                          : activity.details.status === 'rejected'
                          ? 'مرفوض'
                          : 'قيد المراجعة'
                        : undefined
                    }
                    isLast={index === activities.length - 1}
                  >
                    {activity.type === 'collection' && (
                      <div className="grid grid-cols-2 gap-3 text-sm">
                        {activity.details.receipt_number && (
                          <div>
                            <span className="text-slate-500">رقم الإيصال:</span>{' '}
                            <span className="font-medium text-slate-900">{activity.details.receipt_number}</span>
                          </div>
                        )}
                        {activity.details.amount && (
                          <div>
                            <span className="text-slate-500">المبلغ:</span>{' '}
                            <span className="font-bold text-emerald-700 tabular-nums">
                              {formatCurrency(activity.details.amount)} دينار
                            </span>
                          </div>
                        )}
                        {activity.details.payment_method && (
                          <div>
                            <span className="text-slate-500">طريقة الدفع:</span>{' '}
                            <span className="font-medium text-slate-900">{activity.details.payment_method}</span>
                          </div>
                        )}
                        {activity.details.building_name_ar && (
                          <div className="flex items-center gap-1">
                            <Building2 className="w-4 h-4 text-slate-400" />
                            <span className="text-slate-700">{activity.details.building_name_ar}</span>
                          </div>
                        )}
                        {activity.details.unit_number && (
                          <div>
                            <span className="text-slate-500">الوحدة:</span>{' '}
                            <span className="font-medium text-slate-900">{activity.details.unit_number}</span>
                          </div>
                        )}
                        {activity.details.renter_name && (
                          <div className="flex items-center gap-1">
                            <User className="w-4 h-4 text-slate-400" />
                            <span className="text-slate-700">{activity.details.renter_name}</span>
                          </div>
                        )}
                        {activity.details.notes && (
                          <div className="col-span-2">
                            <span className="text-slate-500">ملاحظات:</span>{' '}
                            <span className="font-medium text-slate-900">{activity.details.notes}</span>
                          </div>
                        )}
                      </div>
                    )}

                    {activity.type === 'expense' && (
                      <div className="grid grid-cols-2 gap-3 text-sm">
                        {activity.details.amount && (
                          <div>
                            <span className="text-slate-500">المبلغ:</span>{' '}
                            <span className="font-bold text-sky-700 tabular-nums">
                              {formatCurrency(activity.details.amount)} دينار
                            </span>
                          </div>
                        )}
                        {activity.details.description && (
                          <div>
                            <span className="text-slate-500">الوصف:</span>{' '}
                            <span className="font-medium text-slate-900">{activity.details.description}</span>
                          </div>
                        )}
                        {activity.details.status && (
                          <div className="col-span-2">
                            <span className="text-slate-500 ml-2">الحالة:</span>
                            <StatusPill
                              tone={
                                activity.details.status === 'approved'
                                  ? 'success'
                                  : activity.details.status === 'rejected'
                                  ? 'danger'
                                  : 'warning'
                              }
                            >
                              {activity.details.status === 'approved'
                                ? 'معتمد'
                                : activity.details.status === 'rejected'
                                ? 'مرفوض'
                                : 'قيد المراجعة'}
                            </StatusPill>
                          </div>
                        )}
                      </div>
                    )}
                  </TimelineItem>
                </motion.div>
              );
            })}
          </motion.div>
        </SectionCard>
      )}
    </motion.div>
  );
}
