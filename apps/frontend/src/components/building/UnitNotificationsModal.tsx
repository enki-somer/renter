'use client';

import React from 'react';
import { X, DollarSign, MessageSquareWarning, CalendarClock, Home } from 'lucide-react';
import { Unit } from '../../types';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import type { UnitNotification } from '../../hooks/useUnitNotifications';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';

interface UnitNotificationsModalProps {
  unit: Unit;
  notifications: UnitNotification[];
  open: boolean;
  onClose: () => void;
  onViewUnitDetails?: (unit: Unit) => void;
  onViewUnitDetailsWithOptions?: (
    unit: Unit,
    options: { tab?: 'payments' | 'complaints' | 'insurance'; showTenantProfile?: boolean }
  ) => void;
  onOpenTenantProfile?: (renterId: string, leaseId: string) => void;
  onManageLease?: (unit: Unit, lease: any) => void;
  onMarkFcmAsRead?: (notificationId: string) => void;
  /** Mark notification as read when view is clicked (FCM: API; complaints/lease: local) */
  onMarkAsRead?: (notification: UnitNotification) => void;
}

const typeConfig: Record<
  UnitNotification['type'],
  { icon: React.ElementType; label_ar: string; color: string }
> = {
  collection: { icon: DollarSign, label_ar: 'قبض', color: '#dc2626' },
  complaint: { icon: MessageSquareWarning, label_ar: 'شكوى جديدة', color: '#d97706' },
  complaint_resolved: { icon: MessageSquareWarning, label_ar: 'شكوى بانتظار موافقة المستأجر', color: '#0ea5e9' },
  lease_ending: { icon: CalendarClock, label_ar: 'انتهاء عقد', color: '#059669' },
};

export default function UnitNotificationsModal({
  unit,
  notifications,
  open,
  onClose,
  onViewUnitDetails,
  onViewUnitDetailsWithOptions,
  onOpenTenantProfile,
  onManageLease,
  onMarkFcmAsRead,
  onMarkAsRead,
}: UnitNotificationsModalProps) {
  if (!open) return null;

  const handleAction = (n: UnitNotification) => {
    onMarkAsRead?.(n);
    if (n.fcmNotificationId && onMarkFcmAsRead) {
      onMarkFcmAsRead(n.fcmNotificationId);
    }
    onClose();
    if (n.type === 'collection' && onViewUnitDetailsWithOptions) {
      onViewUnitDetailsWithOptions(unit, { tab: 'payments' });
    } else if ((n.type === 'complaint' || n.type === 'complaint_resolved') && onViewUnitDetailsWithOptions) {
      onViewUnitDetailsWithOptions(unit, { tab: 'complaints' });
    } else if (n.type === 'lease_ending') {
      if (n.renterId && n.leaseId && onOpenTenantProfile) {
        onOpenTenantProfile(n.renterId, n.leaseId);
      } else if (onViewUnitDetailsWithOptions) {
        onViewUnitDetailsWithOptions(unit, { showTenantProfile: true });
      } else if (onViewUnitDetails) {
        onViewUnitDetails(unit);
      }
    } else if (onViewUnitDetails) {
      onViewUnitDetails(unit);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-md overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b bg-slate-50">
          <div className="flex items-center gap-2">
            <Home className="w-5 h-5 text-slate-500" />
            <h2 className="text-lg font-semibold text-slate-800">
              إشعارات وحدة {unit.unit_display_name || unit.unit_number}
            </h2>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose} className="rounded-lg h-9 w-9">
            <X className="w-5 h-5" />
          </Button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-4 space-y-2">
          {notifications.map((n) => {
            const config = typeConfig[n.type];
            const Icon = config.icon;
            return (
              <div
                key={n.id}
                className="flex items-start gap-3 p-3 rounded-lg border transition-colors hover:bg-slate-50"
                style={{ borderColor: n.isRead ? '#e2e8f0' : `${config.color}40` }}
              >
                <div
                  className="flex-shrink-0 w-9 h-9 rounded-lg flex items-center justify-center"
                  style={{ background: `${config.color}20`, color: config.color }}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-800">{n.title_ar}</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {format(new Date(n.created_at), 'd MMM yyyy', { locale: ar })}
                    {n.isRead && ' · مقروء'}
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-shrink-0 text-xs"
                  onClick={() => handleAction(n)}
                >
                  عرض
                </Button>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
